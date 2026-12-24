import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { palette } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";
import { validateDeviceProject } from "../../scripts/validate-project.mjs";

const patchURL = new URL("../../source/N-Circles.maxpat", import.meta.url);
const { patcher } = JSON.parse(await readFile(patchURL, "utf8"));
const source = await readFile(new URL("../../javascript/n.circles.midi.js", import.meta.url), "utf8");
const uiSource = await readFile(new URL("../../jsui/n.circles.ui.js", import.meta.url), "utf8");
const transposeSource = await readFile(new URL("../../jsui/n.circles.transpose.js", import.meta.url), "utf8");
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const controls = ["order", ...[1, 2, 3].flatMap((slot) => [`scale-${slot}`, `transpose-${slot}`, `hide-${slot}`])];
const noteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Follow the shipped graph, implementing only the documented Max message
// contracts needed here. The actual observer runs in a VM, and jsui is a
// recording display sink by default, optionally using the shipped UI and a
// modeled host dispatcher. This verifies wiring and restore ordering, not Live's
// native renderer, OS mouse dispatch, persistence implementation or scheduling.
function messageGraph(restored = {}, host = { active: 1, transport: 0 }, displayDevice = null) {
  const parameters = new Map(controls.map((id) => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const midi = [], monitor = [], display = [], trace = [], deferred = [];
  const labels = new Map(), bindings = new Map();
  const editors = new Map(), editorOutput = [], dialogs = new Map();
  const context = vm.createContext({
    outlet(port, selector, ...args) { emit("monitor", port, [selector, ...args]); },
  });
  vm.runInContext(source, context, { filename: "n.circles.midi.js" });
  for (const slot of [1, 2, 3]) {
    const id = `transpose-${slot}-editor`;
    const editor = vm.createContext({
      mgraphics: { init() {}, redraw() {} },
      box: { rect: [0, 0, 64, 23] },
      outlet(port, ...args) {
        const value = args.length === 1 ? args[0] : args;
        editorOutput.push({ id, port, value });
        emit(id, port, value);
      },
    });
    vm.runInContext(transposeSource, editor, { filename: "n.circles.transpose.js" });
    editors.set(slot, editor);
  }
  function emit(id, port, value) {
    for (const line of lines.filter((line) => line.source[0] === id && line.source[1] === port)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) receive(...line.destination, value);
  }
  function receive(id, inlet, value) {
    const box = boxes.get(id);
    trace.push({ id, inlet, value });
    if (id === "monitor") {
      monitor.push(value);
      if (typeof value === "number") context.msg_int(value);
      else {
        assert.ok(Array.isArray(value), "observer must receive a selector message");
        assert.equal(typeof context[value[0]], "function", `unknown observer selector ${value[0]}`);
        context[value[0]](...value.slice(1));
      }
    } else if (box.filename === "n.circles.transpose.js") {
      assert.ok(Array.isArray(value), "editor feedback must use an explicit selector");
      const editor = editors.get(Number(id.match(/^transpose-(\d)-editor$/)[1]));
      assert.equal(typeof editor[value[0]], "function", `unknown editor selector ${value[0]}`);
      editor[value[0]](...value.slice(1));
    } else if (box.text === "midiout") midi.push(value);
    else if (id === "circle") {
      assert.ok(Array.isArray(value), "display must never receive raw MIDI bytes");
      if (displayDevice) displayDevice.receive(value);
      else assert.ok(["order", "scale", "transpose", "slot_hidden", "held", "clear"].includes(value[0]));
      display.push(value);
    } else if (["live.menu", "live.numbox", "live.text"].includes(box.maxclass)) {
      if (Array.isArray(value)) {
        assert.deepEqual(value, ["outputvalue"], "recall must replay native values without resetting or toggling them");
      } else if (value === "bang" && box.maxclass === "live.text") {
        assert.equal(box.mode, 1);
        parameters.set(id, 1 - parameters.get(id));
      } else {
        assert.equal(typeof value, "number");
        parameters.set(id, value);
      }
      emit(id, 0, parameters.get(id));
    } else if (box.maxclass === "comment") {
      assert.ok(Array.isArray(value) && value[0] === "set", "root readouts update silently");
      labels.set(id, value.slice(1));
    } else if (box.maxclass === "message") {
      emit(id, 0, /^-?\d+$/.test(box.text) ? Number(box.text) : [box.text]);
    } else if (box.text.startsWith("dialog ")) {
      assert.match(box.text, /@mode\s+0\b/, "text entry must return the symbol form routed below");
      dialogs.set(id, value);
    } else if (box.text === "route symbol") {
      assert.ok(Array.isArray(value));
      if (value[0] === "symbol") emit(id, 0, value[1]);
      else emit(id, 1, value);
    } else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text === "sel 0") emit(id, value === 0 ? 0 : 1, value === 0 ? "bang" : value);
    else if (box.text.startsWith("t ")) {
      const tokens = box.text.split(" ").slice(1);
      for (let port = tokens.length - 1; port >= 0; port--) {
        assert.equal(tokens[port], "b");
        emit(id, port, "bang");
      }
    } else if (box.text.startsWith("prepend ")) {
      const prefix = box.text.split(" ").slice(1).map((token) => /^-?\d+$/.test(token) ? Number(token) : token);
      emit(id, 0, [...prefix, ...(Array.isArray(value) ? value : [value])]);
    } else if (box.text.startsWith("zl.lookup ")) {
      assert.equal(inlet, 0);
      const values = box.text.split(" ").slice(1);
      assert.ok(Number.isInteger(value) && value >= 0 && value < values.length);
      emit(id, 0, values[value]);
    } else if (box.text.startsWith("live.path ")) {
      assert.equal(value, "bang");
      const path = box.text.slice(10);
      assert.ok(path === "this_device" || path === "live_set");
      emit(id, 0, ["id", path === "this_device" ? 101 : 102]);
    } else if (box.text.startsWith("live.observer ")) {
      assert.equal(inlet, 1, "observer object IDs must bind through the right inlet");
      const property = box.text.slice(14);
      assert.ok(property === "is_active" || property === "is_playing");
      assert.deepEqual(value, ["id", property === "is_active" ? 101 : 102]);
      bindings.set(id, property);
      emit(id, 0, property === "is_active" ? host.active : host.transport);
    } else throw new Error(`Unsupported graph node ${id}: ${box.text}`);
  }
  return {
    parameters, midi, monitor, display, trace, labels, bindings, context, emit,
    editors, editorOutput, dialogs,
    input: (id, value) => receive(id, 0, value),
    send: (...bytes) => bytes.flat().forEach((value) => emit("midi-in", 0, value)),
    ready: () => emit("device-ready", 0, "bang"),
    flush: () => { while (deferred.length) deferred.shift()(); },
  };
}

// Max consumes the native box attribute `hidden` before jsui dispatch. Model
// that boundary as well as the shipped UI so a working JavaScript function
// cannot conceal a selector collision in the actual patch control path.
function circleDisplay() {
  let boxHidden = false;
  const drawing = [];
  const mgraphics = { text_measure: (text) => [text.length * 6, 12] };
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle", "ellipse",
    "fill", "stroke", "set_source_rgba", "set_line_width", "move_to", "line_to", "close_path",
    "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => drawing.push([name, ...args]);
  }
  const ui = vm.createContext({
    mgraphics, box: { rect: [0, 0, 184, 169] },
    Task: class { cancel() {} schedule() {} },
  });
  vm.runInContext(uiSource, ui, { filename: "n.circles.ui.js" });
  return {
    ui,
    get boxHidden() { return boxHidden; },
    receive([selector, ...args]) {
      if (selector === "hidden") boxHidden = Boolean(args[0]);
      else {
        assert.equal(typeof ui[selector], "function", `unknown jsui selector ${selector}`);
        ui[selector](...args);
      }
    },
    paint() {
      drawing.length = 0;
      if (!boxHidden) ui.paint();
      return drawing;
    },
  };
}

function geometryMessages(parameters) {
  return [["order", parameters.order], ...[1, 2, 3].flatMap((slot) => [
    ["scale", slot - 1, parameters[`scale-${slot}`]],
    ["transpose", slot - 1, parameters[`transpose-${slot}`]],
    ["slot_hidden", slot - 1, parameters[`hide-${slot}`]],
  ])];
}

function clickTranspose(graph, slot, direction) {
  const editor = graph.editors.get(slot), x = direction > 0 ? 56 : 8;
  editor.onclick(x, 11, 1, 0, 0, 0, 0, 0);
  editor.ondrag(x, 11, 0, 0, 0, 0, 0, 0);
}

function polygonPositions(display, slot) {
  return Array.from(display.ui.polygonPoints(display.ui.scaleIndices[slot - 1],
    display.ui.transposes[slot - 1], display.ui.orderIndex), ({ index }) => index);
}

test("N Circles has complete MIDI Effect project metadata, valid ports and resolvable script dependencies", async () => {
  const spec = devices.find(({ name }) => name === "N Circles");
  assert.deepEqual(spec, { name: "N Circles", source: "N-Circles.maxpat", type: "mmmm", kind: "MIDI Effect" });
  validateDeviceProject(patcher.project, spec);
  assert.equal(boxes.get("monitor").text, "js n.circles.midi.js");
  assert.equal(boxes.get("circle").filename, "n.circles.ui.js");
  assert.equal(boxes.get("midi-in").text, "midiin");
  assert.equal(boxes.get("midi-out").text, "midiout");
  assert.equal(boxes.get("circle").numoutlets, 0);
  assert.equal(boxes.get("monitor").numoutlets, 1);
  assert.equal(boxes.size, patcher.boxes.length);
  for (const line of lines) {
    const from = boxes.get(line.source[0]), to = boxes.get(line.destination[0]);
    assert.ok(from && to, "all patchline endpoints must exist");
    assert.ok(line.source[1] >= 0 && line.source[1] < from.numoutlets, from.id);
    assert.ok(line.destination[1] >= 0 && line.destination[1] < to.numinlets, to.id);
  }
  for (const box of boxes.values()) assert.doesNotMatch(box.text ?? "", /\b(?:plugin|plugout|gen)~/);
  for (const name of ["n.circles.ui.js", "n.circles.transpose.js", "n.circles.midi.js"]) {
    const dependency = patcher.dependency_cache.find((item) => item.name === name);
    assert.ok(dependency, `${name} must be included for packaging`);
    assert.equal(dependency.type, "TEXT");
    assert.ok((await readFile(new URL(`${dependency.patcherrelativepath}/${name}`, patchURL))).length > 0);
  }
});

test("ten native parameters persist with valid ranges, unique identities and complete control-surface mappings", () => {
  const saved = [...boxes.values()].filter((box) => box.parameter_enable === 1);
  assert.deepEqual(saved.map((box) => box.id), controls);
  assert.equal(new Set(saved.map((box) => box.varname)).size, 10);
  const mapped = Object.values(patcher.parameters.parameterbanks).flatMap((bank) => bank.parameters).filter((id) => id !== "-");
  assert.deepEqual(new Set(mapped), new Set(controls));
  for (const box of saved) {
    const attributes = box.saved_attribute_attributes.valueof;
    assert.ok(box.varname);
    assert.equal(box.parameter_mappable, 1);
    assert.notEqual(attributes.parameter_invisible, 1);
    assert.equal(attributes.parameter_initial_enable, 1);
    assert.equal(attributes.parameter_mmin, 0);
    assert.equal(attributes.parameter_mmax, box.id.startsWith("scale-") ? 7 : box.id.startsWith("transpose-") ? 11 : 1);
    assert.deepEqual(patcher.parameters[box.id], [attributes.parameter_longname, attributes.parameter_shortname, 0]);
    if (box.id.startsWith("transpose-")) assert.equal(attributes.parameter_type, 1);
    else assert.equal(attributes.parameter_enum.length, attributes.parameter_mmax + 1);
  }
  assert.equal(boxes.get("circle").parameter_enable, 0, "held MIDI labels are transient");
  for (const slot of [1, 2, 3]) {
    const native = boxes.get(`transpose-${slot}`), editor = boxes.get(`transpose-${slot}-editor`);
    assert.equal(native.maxclass, "live.numbox");
    assert.equal(native.varname, `NCircles_transpose-${slot}`, "existing Sets retain their parameter identity");
    assert.equal(native.presentation, 0);
    assert.equal(editor.maxclass, "jsui");
    assert.equal(editor.filename, "n.circles.transpose.js");
    assert.equal(editor.presentation, 1);
    assert.equal(editor.parameter_enable, 0, "the editor must not introduce an independently persisted root");
    assert.equal(editor.numinlets, 1);
    assert.equal(editor.numoutlets, 2);
  }
});

test("SCALE fields use native drag with the original names, indices and bank positions", () => {
  assert.equal(boxes.get("order").maxclass, "live.menu");
  assert.deepEqual(patcher.parameters.parameterbanks[0].parameters,
    ["order", "scale-1", "transpose-1", "scale-2", "transpose-2", "scale-3", "transpose-3", "-"]);
  for (const slot of [1, 2, 3]) {
    const id = `scale-${slot}`, field = boxes.get(id);
    assert.equal(field.maxclass, "live.numbox");
    assert.equal(field.presentation, 1);
    assert.equal(field.active, 1);
    assert.equal(field.varname, `NCircles_${id}`);
    assert.deepEqual(patcher.parameters[id], [`Scale ${slot}`, `Scale ${slot}`, 0]);
    assert.equal(field.numoutlets, 2);
    assert.deepEqual(field.outlettype, ["", "float"]);
    assert.equal(field.items, undefined);
    const attributes = field.saved_attribute_attributes.valueof;
    assert.equal(attributes.parameter_type, 2);
    assert.deepEqual(attributes.parameter_initial, [0]);
    assert.deepEqual(attributes.parameter_enum,
      ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"]);
  }
});

test("editing a hidden SCALE preserves semitone offsets and reveals only the edited polygon on request", () => {
  const display = circleDisplay();
  const graph = messageGraph({ "transpose-2": 7, "scale-3": 3 }, undefined, display);
  graph.ready(); graph.flush();
  const before = display.paint().slice();
  graph.input("scale-2", 7);
  assert.deepEqual(display.paint(), before);
  graph.input("order", 1);
  graph.ready(); graph.flush();
  assert.deepEqual(Array.from(display.ui.hiddenSlots), [false, true, true]);
  graph.input("hide-2", "bang");
  assert.deepEqual(Array.from(display.ui.hiddenSlots), [false, false, true]);
  assert.deepEqual(Array.from(display.ui.scaleIndices), [0, 7, 3]);
  assert.deepEqual(Array.from(display.ui.transposes), [0, 7, 0]);
  assert.equal(polygonPositions(display, 2).length, 9);
  assert.deepEqual(graph.midi, []);
});

test("ready and preset recall replay restored values through outputvalue without toggling visibility or applying defaults", () => {
  const restored = { order: 1, "scale-1": 7, "transpose-1": 11, "hide-1": 1,
    "scale-2": 5, "transpose-2": 6, "hide-2": 0, "scale-3": 3, "transpose-3": 1, "hide-3": 0 };
  const graph = messageGraph(restored);
  graph.ready();
  assert.deepEqual(graph.display, [], "restore must defer until native saved values are ready");
  graph.flush();
  assert.deepEqual(Object.fromEntries(graph.parameters), restored);
  assert.deepEqual(graph.display.filter((value) => value[0] !== "clear"), geometryMessages(restored));
  assert.deepEqual(graph.monitor, [["reset"], ["active", 1], ["transport", 0]]);
  assert.deepEqual([...graph.bindings.values()], ["is_active", "is_playing"]);
  const resetAt = graph.trace.findIndex(({ id }) => id === "monitor");
  const firstControlAt = graph.trace.findIndex(({ id }) => controls.includes(id));
  const bindAt = graph.trace.findIndex(({ id }) => id === "active-observer");
  assert.ok(resetAt < firstControlAt && firstControlAt < bindAt);
  for (const slot of [1, 2, 3]) assert.deepEqual(graph.labels.get(`root-${slot}`), [noteNames[restored[`transpose-${slot}`]]]);
  for (const slot of [1, 2, 3]) {
    assert.equal(graph.editors.get(slot).current, restored[`transpose-${slot}`]);
    assert.equal(graph.editors.get(slot).orderIndex, restored.order);
  }
  assert.deepEqual(graph.editorOutput, [], "restoring native parameters synchronizes editors without writing them back");

  graph.send(144, 60, 100); graph.flush();
  const recalled = { order: 0, "scale-1": 4, "transpose-1": 2, "hide-1": 0,
    "scale-2": 6, "transpose-2": 4, "hide-2": 1, "scale-3": 2, "transpose-3": 9, "hide-3": 1 };
  for (const [id, value] of Object.entries(recalled)) graph.parameters.set(id, value);
  graph.display.length = 0;
  graph.ready(); graph.flush();
  assert.deepEqual(Object.fromEntries(graph.parameters), recalled);
  assert.deepEqual(graph.display.filter((value) => value[0] !== "clear"), geometryMessages(recalled));
  assert.ok(graph.display.some((value) => value[0] === "clear"), "preset recall removes stale note highlights");
  assert.deepEqual(graph.midi, [144, 60, 100], "recall must not inject note-offs or any other MIDI");
  assert.deepEqual(graph.editorOutput, []);
  for (const slot of [1, 2, 3]) {
    assert.equal(graph.editors.get(slot).current, recalled[`transpose-${slot}`]);
    assert.equal(graph.editors.get(slot).orderIndex, recalled.order);
  }
});

test("native controls target the matching zero-based polygon and every transpose updates the correct root name", () => {
  const graph = messageGraph();
  for (const value of [0, 1]) {
    graph.input("order", value);
    assert.deepEqual(graph.display.at(-1), ["order", value]);
  }
  for (const slot of [1, 2, 3]) {
    for (let value = 0; value < 8; value++) {
      graph.input(`scale-${slot}`, value);
      assert.deepEqual(graph.display.at(-1), ["scale", slot - 1, value]);
    }
    for (let value = 0; value < 12; value++) {
      graph.input(`transpose-${slot}`, value);
      assert.deepEqual(graph.display.at(-1), ["transpose", slot - 1, value]);
      assert.deepEqual(graph.labels.get(`root-${slot}`), [noteNames[value]]);
    }
    graph.input(`hide-${slot}`, 0);
    graph.input(`hide-${slot}`, "bang");
    assert.deepEqual(graph.display.at(-1), ["slot_hidden", slot - 1, 1]);
    graph.input(`hide-${slot}`, "bang");
    assert.deepEqual(graph.display.at(-1), ["slot_hidden", slot - 1, 0]);
  }
  assert.deepEqual(graph.midi, [], "geometry controls must never transpose, filter or generate MIDI");
});

test("each transpose editor follows the selected circle in complete forward and reverse cycles", () => {
  const display = circleDisplay(), graph = messageGraph({}, undefined, display);
  graph.ready(); graph.flush();
  for (const order of [0, 1]) {
    graph.input("order", order);
    const roots = order === 0 ? [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5] : [...Array(12).keys()];
    for (const slot of [1, 2, 3]) {
      for (const direction of [1, -1]) {
        for (let step = 1; step <= 12; step++) {
          const previous = polygonPositions(display, slot);
          const otherRoots = [1, 2, 3].filter((other) => other !== slot)
            .map((other) => [other, graph.parameters.get(`transpose-${other}`)]);
          const before = graph.editorOutput.length;
          clickTranspose(graph, slot, direction);
          const root = roots[(direction * step + 12) % 12];
          assert.equal(graph.parameters.get(`transpose-${slot}`), root);
          assert.equal(graph.editors.get(slot).current, root, "native parameter feedback keeps the editor synchronized");
          assert.equal(display.ui.transposes[slot - 1], root);
          assert.deepEqual(graph.labels.get(`root-${slot}`), [noteNames[root]]);
          assert.deepEqual(graph.editorOutput.slice(before), [{ id: `transpose-${slot}-editor`, port: 0, value: root }],
            "one gesture writes one actual semitone value, without a feedback loop");
          assert.deepEqual(polygonPositions(display, slot), previous.map((index) => (index + direction + 12) % 12).sort((a, b) => a - b),
            "each gesture rotates the polygon by one adjacent circle position");
          for (const [other, value] of otherRoots) assert.equal(graph.parameters.get(`transpose-${other}`), value);
        }
      }
    }
  }
  assert.deepEqual(graph.midi, []);
});

test("order changes preserve actual roots and automation remains a semitone value in either order", () => {
  const display = circleDisplay(), graph = messageGraph({ "transpose-1": 11, "transpose-2": 4, "transpose-3": 6 }, undefined, display);
  graph.ready(); graph.flush();
  for (const order of [1, 0, 1]) {
    const before = Object.fromEntries(graph.parameters), outputCount = graph.editorOutput.length;
    graph.input("order", order);
    assert.deepEqual(Object.fromEntries(graph.parameters), { ...before, order });
    assert.equal(graph.editorOutput.length, outputCount, "changing order must not rewrite any native transpose parameter");
    for (const slot of [1, 2, 3]) {
      const value = (slot * 3 + order) % 12;
      graph.input(`transpose-${slot}`, value);
      assert.equal(graph.editors.get(slot).current, value);
      assert.equal(display.ui.transposes[slot - 1], value);
      assert.deepEqual(graph.labels.get(`root-${slot}`), [noteNames[value]]);
      assert.equal(graph.editorOutput.length, outputCount + slot - 1, "automation feedback must be silent");
      clickTranspose(graph, slot, 1);
      assert.equal(graph.parameters.get(`transpose-${slot}`), (value + (order === 0 ? 7 : 1)) % 12);
    }
  }
});

test("root and order restore in either arrival sequence without converting or emitting values", () => {
  for (const rootFirst of [false, true]) {
    const graph = messageGraph();
    const roots = [2, 9, 11];
    const restoreRoots = () => roots.forEach((root, index) => graph.input(`transpose-${index + 1}`, root));
    if (rootFirst) restoreRoots();
    graph.input("order", 1);
    graph.input("order", 0);
    if (!rootFirst) restoreRoots();
    assert.deepEqual(graph.editorOutput, []);
    graph.ready(); graph.flush();
    assert.deepEqual(graph.editorOutput, [], "the initialization replay cannot replace restored values");
    roots.forEach((root, index) => {
      const slot = index + 1;
      assert.equal(graph.parameters.get(`transpose-${slot}`), root);
      assert.equal(graph.editors.get(slot).current, root);
      clickTranspose(graph, slot, 1);
      assert.equal(graph.parameters.get(`transpose-${slot}`), (root + 7) % 12);
    });
  }
});

test("direct semitone entry follows the real dialog route and updates only its native parameter and polygon", () => {
  const display = circleDisplay(), graph = messageGraph({}, undefined, display);
  graph.ready(); graph.flush();
  for (const order of [0, 1]) {
    graph.input("order", order);
    for (const slot of [1, 2, 3]) {
      const editor = graph.editors.get(slot), before = Object.fromEntries(graph.parameters);
      editor.ondblclick(32, 11, 1, 0, 0, 0, 0, 0);
      const dialog = lines.find((line) => line.source[0] === `transpose-${slot}-editor` && line.source[1] === 1).destination[0];
      assert.deepEqual(graph.dialogs.get(dialog), ["symbol", String(before[`transpose-${slot}`])]);
      assert.deepEqual(Object.fromEntries(graph.parameters), before, "opening or cancelling a dialog must not change the root");
      const value = slot * 2 + order;
      graph.emit(dialog, 0, ["symbol", String(value)]);
      assert.deepEqual(Object.fromEntries(graph.parameters), { ...before, [`transpose-${slot}`]: value });
      assert.equal(editor.current, value);
      assert.equal(display.ui.transposes[slot - 1], value);
      assert.deepEqual(graph.labels.get(`root-${slot}`), [noteNames[value]]);
      for (const invalid of ["12", "-1", "2.5", "oops", ""]) {
        const count = graph.editorOutput.length;
        graph.emit(dialog, 0, ["symbol", invalid]);
        assert.equal(graph.editorOutput.length, count, "invalid dialog text must not change a parameter");
        assert.equal(graph.parameters.get(`transpose-${slot}`), value);
      }
      clickTranspose(graph, slot, 1);
      assert.equal(graph.parameters.get(`transpose-${slot}`), (value + (order === 0 ? 7 : 1)) % 12);
    }
  }
  assert.deepEqual(graph.midi, []);
});

test("fresh native parameters and jsui both start with three C Major scales", () => {
  const display = circleDisplay();
  const graph = messageGraph({}, undefined, display);
  for (const slot of [1, 2, 3]) {
    assert.equal(graph.parameters.get(`scale-${slot}`), 0);
    assert.equal(graph.parameters.get(`transpose-${slot}`), 0);
  }
  assert.deepEqual(Array.from(display.ui.scaleIndices), [0, 0, 0]);
  assert.deepEqual(Array.from(display.ui.transposes), [0, 0, 0]);
  graph.ready(); graph.flush();
  assert.deepEqual(Array.from(display.ui.scaleIndices), [0, 0, 0]);
  assert.deepEqual(Array.from(display.ui.transposes), [0, 0, 0]);
  assert.deepEqual(Array.from(display.ui.hiddenSlots), [false, true, true]);
  for (const slot of [1, 2, 3]) assert.deepEqual(graph.labels.get(`root-${slot}`), ["C"]);
});

test("VISIBILITY lights ON in the polygon color for Shown (0) and dims OFF for Hidden (1)", () => {
  const { shapes } = circleDisplay().ui.C;
  assert.equal(boxes.get("visibility-label").text, "VISIBILITY");
  for (const slot of [1, 2, 3]) {
    const button = boxes.get(`hide-${slot}`);
    assert.deepEqual(button.saved_attribute_attributes.valueof.parameter_enum, ["Shown", "Hidden"]);
    assert.equal(button.text, "ON");
    assert.deepEqual(button.activebgcolor, Array.from(shapes[slot - 1]));
    assert.equal(button.texton, "OFF");
    assert.deepEqual(button.activebgoncolor, palette.surface);
  }
});

test("visibility clicks through the actual patch only toggle their polygon and never hide the jsui circle", () => {
  const restored = { order: 1, "scale-1": 0, "transpose-1": 2, "hide-1": 0,
    "scale-2": 3, "transpose-2": 5, "hide-2": 1, "scale-3": 5, "transpose-3": 9, "hide-3": 1 };
  const display = circleDisplay();
  const graph = messageGraph(restored, undefined, display);
  const expectedHidden = [false, true, true];
  function checkDisplay() {
    assert.equal(display.boxHidden, false, "VISIBILITY must never set the jsui box's native hidden attribute");
    assert.deepEqual(Array.from(display.ui.hiddenSlots), expectedHidden);
    assert.deepEqual(Array.from(display.ui.scaleIndices), [0, 3, 5], "hiding must retain the scale choice");
    assert.deepEqual(Array.from(display.ui.transposes), [2, 5, 9], "hiding must retain the root choice");
    assert.equal(display.ui.orderIndex, 1);
    const commands = display.paint();
    const ring = ["ellipse", 40, 32.5, 104, 104];
    const ringIndex = commands.findIndex((command) => JSON.stringify(command) === JSON.stringify(ring));
    assert.ok(ringIndex >= 0, "the background circle remains drawn");
    assert.deepEqual(commands[ringIndex + 1], ["stroke"]);
    assert.deepEqual(commands.filter(([name]) => name === "show_text").map(([, text]) => text), noteNames,
      "all twelve note labels remain drawn");
    const fills = [];
    let color, polygon = false;
    for (const [name, ...args] of commands) {
      if (name === "set_source_rgba") color = args;
      if (name === "close_path") polygon = true;
      if (name === "fill" || name === "stroke") {
        if (polygon && name === "fill") fills.push(color.slice(0, 3));
        polygon = false;
      }
    }
    assert.deepEqual(fills, Array.from(display.ui.C.shapes)
      .filter((_, slot) => !expectedHidden[slot]).map((color) => Array.from(color).slice(0, 3)),
      "only the selected visible polygons are filled");
    for (const [id, value] of Object.entries(restored)) {
      if (!id.startsWith("hide-")) assert.equal(graph.parameters.get(id), value);
    }
  }
  graph.ready(); graph.flush();
  checkDisplay();
  // Includes all-hidden, all-shown and returning every button to its starting
  // state, with slots 2 and 3 operated before slot 1.
  for (const slot of [2, 3, 1, 2, 3, 1, 3, 2, 3, 2, 1, 1]) {
    graph.input(`hide-${slot}`, "bang");
    expectedHidden[slot - 1] = !expectedHidden[slot - 1];
    assert.equal(graph.parameters.get(`hide-${slot}`), Number(expectedHidden[slot - 1]));
    checkDisplay();
  }
  assert.deepEqual(graph.midi, []);
});

test("each raw byte reaches midiout first, exactly once, with deferred observer output confined to jsui", () => {
  const graph = messageGraph();
  const bytes = [144, 60, 100, 64, 90, 176, 64, 127, 224, 0, 64, 128, 60, 0,
    240, 125, 1, 248, 2, 247, 241, 17, 242, 1, 2, 252, 255];
  for (const byte of bytes) {
    const previous = graph.trace.length;
    graph.send(byte);
    assert.deepEqual(graph.trace.slice(previous, previous + 2).map(({ id, value }) => [id, value]),
      [["midi-out", byte], ["monitor", byte]], "raw output must run before observation");
  }
  assert.deepEqual(graph.midi, bytes);
  assert.deepEqual(graph.monitor, bytes);
  assert.deepEqual(graph.display, [], "monitor-to-display work is deferred off the immediate byte route");
  graph.flush();
  assert.deepEqual(graph.display, [["held", 0, 1], ["held", 4, 1], ["held", 0, 0], ["clear"]]);
  assert.deepEqual(graph.midi, bytes);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["midi-in", 0]]);
  assert.deepEqual(lines.filter((line) => line.source[0] === "midi-in").map((line) => [line.destination[0], line.order]),
    [["midi-out", 0], ["monitor", 1]]);
});

test("effective activity controls monitoring while local enable cannot override a bypassed device or rack", () => {
  const graph = messageGraph({}, { active: 0, transport: 0 });
  graph.ready(); graph.flush();
  graph.display.length = 0;
  graph.send(144, 60, 100); graph.flush();
  assert.deepEqual(graph.display, []);
  const before = graph.monitor.length;
  graph.emit("device-ready", 1, 1);
  assert.equal(graph.monitor.length, before, "local enable must not imply effective rack activation");
  graph.send(128, 60, 0); graph.flush();
  assert.deepEqual(graph.display, []);
  graph.emit("active-observer", 0, 1);
  graph.send(144, 64, 100); graph.flush();
  assert.deepEqual(graph.display.at(-1), ["held", 4, 1]);
  graph.emit("device-ready", 1, 0); graph.flush();
  assert.deepEqual(graph.display.at(-1), ["clear"]);
  graph.display.length = 0;
  graph.emit("device-ready", 1, 1);
  graph.send(144, 67, 100); graph.flush();
  assert.deepEqual(graph.display, [], "only effective is_active observation can restart monitoring");
  graph.emit("active-observer", 0, 1);
  graph.send(144, 69, 100); graph.flush();
  assert.deepEqual(graph.display.at(-1), ["held", 9, 1]);
  assert.deepEqual(graph.midi, [144, 60, 100, 128, 60, 0, 144, 64, 100, 144, 67, 100, 144, 69, 100]);
});

test("transport observation clears a stop edge while stopped live input still highlights and always passes MIDI", () => {
  const graph = messageGraph({}, { active: 1, transport: 1 });
  graph.ready(); graph.flush();
  graph.display.length = 0;
  graph.send(144, 60, 100); graph.flush();
  graph.emit("transport-observer", 0, 0); graph.flush();
  assert.deepEqual(graph.display, [["held", 0, 1], ["clear"]]);
  graph.send(60, 100); graph.flush();
  graph.emit("transport-observer", 0, 0); graph.flush();
  assert.deepEqual(graph.display.at(-1), ["held", 0, 1]);
  graph.send(128, 60, 0); graph.flush();
  assert.deepEqual(graph.display.at(-1), ["held", 0, 0]);
  assert.deepEqual(graph.midi, [144, 60, 100, 60, 100, 128, 60, 0]);
});

test("590 by 169 presentation keeps controls, transpose editors and labels separate, with readable VISIBILITY states", () => {
  assert.equal(patcher.devicewidth, 590);
  const presentation = [...boxes.values()].filter((box) => box.presentation);
  assert.deepEqual(boxes.get("background").presentation_rect, [0, 0, 590, 169]);
  for (const box of presentation) {
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, box.id);
    assert.ok(x + width <= 590 && y + height <= 169, box.id);
  }
  const foreground = presentation.filter((box) => !box.background);
  for (let i = 0; i < foreground.length; i++) for (let j = i + 1; j < foreground.length; j++) {
    const a = foreground[i], b = foreground[j];
    const [ax, ay, aw, ah] = a.presentation_rect, [bx, by, bw, bh] = b.presentation_rect;
    assert.ok(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay,
      `${a.id} must not overlap ${b.id}`);
  }
  const luminance = (color) => color.slice(0, 3).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  for (const slot of [1, 2, 3]) {
    const box = boxes.get(`hide-${slot}`);
    assert.equal(box.active, 1);
    assert.equal(box.mode, 1);
    assert.notEqual(box.text, box.texton);
    for (const [textAttribute, backgroundAttribute] of [["activetextcolor", "activebgcolor"], ["activetextoncolor", "activebgoncolor"]]) {
      const text = luminance(box[textAttribute]), background = luminance(box[backgroundAttribute]);
      assert.ok((Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05) >= 4.5, `${box.id} ${textAttribute}`);
    }
  }
});
