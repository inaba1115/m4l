import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { font, layout, liveTextColors, palette } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(await readFile(new URL("../../source/MIDI-Chance.maxpat", import.meta.url)));
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const controls = ["chance", "repeats", "interval", "velocity"];

// Follow actual patchlines using the documented Max message semantics. The JS
// engine is a recording sink here; its note ownership and scheduler have their
// own tests. This does not execute Live's parameter restore or native UI.
function messageGraph(restored = {}, host = { active: 1, transport: 0 }) {
  const parameters = new Map(controls.map((id) => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const engine = [];
  const midi = [];
  const deferred = [];
  const labels = new Map();
  const bindings = new Map();
  function emit(id, port, value) {
    for (const line of lines.filter((line) => line.source[0] === id && line.source[1] === port)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) {
      receive(...line.destination, value);
    }
  }
  function receive(id, inlet, value) {
    const box = boxes.get(id);
    if (id === "engine") {
      engine.push(value);
      if (typeof value === "number") emit(id, 0, value);
    } else if (box.text === "midiout") midi.push(value);
    else if (box.maxclass === "live.dial") {
      if (value !== "bang") parameters.set(id, value);
      emit(id, 0, parameters.get(id));
    } else if (box.maxclass === "live.text") {
      assert.equal(box.mode, 0);
      assert.equal(value, "click");
      emit(id, 0, "bang");
    } else if (box.maxclass === "comment") {
      assert.ok(Array.isArray(value) && value[0] === "set", `${id} must receive set, never a unit symbol`);
      labels.set(id, value.slice(1));
    } else if (box.maxclass === "message") emit(id, 0, [box.text]);
    else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text.startsWith("t ")) {
      const tokens = box.text.split(" ").slice(1);
      for (let port = tokens.length - 1; port >= 0; port--) {
        assert.equal(tokens[port], "b");
        emit(id, port, "bang");
      }
    } else if (box.text.startsWith("prepend ")) {
      emit(id, 0, [box.text.slice(8), ...(Array.isArray(value) ? value : [value])]);
    } else if (box.text === "int") emit(id, 0, Math.trunc(value));
    else if (box.text.startsWith("live.path ")) {
      assert.equal(value, "bang");
      const path = box.text.slice(10);
      assert.ok(path === "this_device" || path === "live_set");
      emit(id, 0, ["id", path === "this_device" ? 101 : 102]);
    } else if (box.text.startsWith("live.observer ")) {
      assert.equal(inlet, 1, "object IDs must bind the observer's right inlet");
      assert.equal(value[0], "id");
      const property = box.text.slice(14);
      assert.equal(value[1], property === "is_active" ? 101 : 102);
      bindings.set(id, property);
      emit(id, 0, property === "is_active" ? host.active : host.transport);
    } else throw new Error(`Unsupported graph node ${id}: ${box.text}`);
  }
  return { parameters, engine, midi, labels, bindings, emit,
    input: (id, value) => receive(id, 0, value),
    ready: () => emit("device-ready", 0, "bang"),
    flush: () => { while (deferred.length) deferred.shift()(); },
  };
}

test("MIDI Chance is a named MIDI Effect with valid MIDI-only wiring and package dependency", () => {
  const spec = devices.find(({ name }) => name === "MIDI Chance");
  assert.deepEqual(spec, { name: "MIDI Chance", source: "MIDI-Chance.maxpat", type: "mmmm", kind: "MIDI Effect" });
  assert.equal(patcher.project.name, spec.name);
  assert.equal(patcher.project.amxdtype, Buffer.from(spec.type).readUInt32BE());
  assert.equal(boxes.get("midi-in").text, "midiin");
  assert.equal(boxes.get("engine").text, "js midi.chance.js");
  assert.equal(boxes.get("midi-out").text, "midiout");
  assert.equal(patcher.dependency_cache.find(({ name }) => name === "midi.chance.js").patcherrelativepath, "../javascript");
  assert.equal(new Set(patcher.boxes.map(({ box }) => box.id)).size, patcher.boxes.length);
  for (const line of lines) {
    const source = boxes.get(line.source[0]);
    const destination = boxes.get(line.destination[0]);
    assert.ok(source && destination);
    assert.ok(line.source[1] >= 0 && line.source[1] < source.numoutlets, source.id);
    assert.ok(line.destination[1] >= 0 && line.destination[1] < destination.numinlets, destination.id);
  }
  for (const box of boxes.values()) {
    assert.doesNotMatch(box.text ?? "", /\b(?:plugin|plugout|gen)~/);
    if (box.presentation) {
      const [x, y, width, height] = box.presentation_rect;
      assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0);
      assert.ok(x + width <= patcher.devicewidth && y + height <= 169, box.id);
    }
  }
});

test("the compact header keeps the repeat explanation in Info View", () => {
  assert.equal(patcher.devicewidth, 416);
  const [x, y, width] = boxes.get("header-rule").presentation_rect;
  assert.equal(x, layout.margin);
  assert.equal(x + width, patcher.devicewidth - layout.margin);
  const header = [...boxes.values()].filter(box => box.presentation && box.presentation_rect[1] < y);
  assert.deepEqual(header.map(box => box.id).sort(), ["panic-button", "title"]);
  assert.match(boxes.get("repeats").annotation, /total attacks.*including the first/i);
});

test("MIDI Chance uses aligned dials with one readout each and an upper-right PANIC button", () => {
  const rect = id => boxes.get(id).presentation_rect;
  const panic = boxes.get("panic-button");
  assert.deepEqual(patcher.bgcolor, palette.background);
  assert.equal(boxes.get("title").fontsize, font.title.fontsize);
  assert.equal(panic.maxclass, "live.text");
  assert.equal(panic.mode, 0);
  assert.equal(panic.parameter_mappable, 0);
  assert.deepEqual([panic.text, panic.texton], ["PANIC", "PANIC"]);
  const [x, y, w, h] = rect("panic-button");
  assert.deepEqual([x + w, y, h], [patcher.devicewidth - layout.margin, layout.margin, layout.buttonHeight]);
  for (const [key, color] of Object.entries(liveTextColors)) assert.deepEqual(panic[key], color);
  assert.equal(boxes.get("repeats-unit").text, "×");
  let left = layout.margin;
  for (const id of controls) {
    const dial = boxes.get(id);
    assert.equal(dial.maxclass, "live.dial");
    assert.deepEqual([dial.appearance, dial.shownumber, dial.valuepopup], [3, 0, 0]);
    for (const key of ["activedialcolor", "activefgdialcolor", "activeneedlecolor"]) assert.equal(dial[key], undefined);
    const [dx, dy, dw, dh] = rect(id);
    const [lx, ly, lw, lh] = rect(id + "-label");
    assert.equal(lx, left);
    assert.equal(lw, 92);
    assert.deepEqual([dw, dh], [56, 56]);
    assert.equal(dx + dw / 2, lx + lw / 2);
    assert.equal(ly + lh + layout.controlGap, dy);
    assert.equal(boxes.get(id + "-label").fontsize, font.label.fontsize);
    for (const suffix of ["-readout", "-unit"]) {
      const label = boxes.get(id + suffix);
      assert.equal(label.fontsize, font.value.fontsize);
      assert.equal(label.presentation_rect[1], dy + dh + layout.grid);
      assert.equal(label.ignoreclick, 1);
    }
    const [valueX, , valueW] = rect(id + "-readout");
    const [unitX, , unitW] = rect(id + "-unit");
    assert.equal(valueX + valueW, unitX);
    assert.ok(valueX >= lx && unitX + unitW <= lx + lw, id);
    left += lw + layout.controlGap;
  }
  assert.equal(left - layout.controlGap, patcher.devicewidth - layout.margin);
});

test("four native controls are saved, automatable, mapped and constrained to engine ranges", () => {
  const ranges = [[0, 100, 100], [1, 8, 1], [10, 500, 100], [0, 100, 0]];
  controls.forEach((id, i) => {
    const box = boxes.get(id);
    const attributes = box.saved_attribute_attributes.valueof;
    assert.equal(box.parameter_enable, 1);
    assert.ok(box.varname);
    assert.notEqual(attributes.parameter_invisible, 1);
    assert.deepEqual([attributes.parameter_mmin, attributes.parameter_mmax, attributes.parameter_initial[0]], ranges[i]);
    assert.deepEqual(patcher.parameters[id], [attributes.parameter_longname, attributes.parameter_shortname, 0]);
  });
  // Live integer parameters support at most 256 values, so the 491 interval
  // steps use a Float parameter with time units rather than Int storage.
  assert.equal(boxes.get("interval").saved_attribute_attributes.valueof.parameter_type, 0);
  assert.equal(boxes.get("interval").saved_attribute_attributes.valueof.parameter_steps, 491);
  assert.deepEqual(patcher.parameters.parameterbanks[0].parameters.slice(0, 4), controls);
  assert.equal(boxes.get("panic-button").parameter_enable, 0);
  assert.ok(!patcher.parameters["panic-button"]);
});

test("ready and preset reload flush notes then resend current controls before binding host observers", () => {
  const graph = messageGraph({ chance: 33, repeats: 4, interval: 125, velocity: 25 });
  graph.ready();
  assert.deepEqual(graph.engine, [], "ready must defer until the saved controls are available");
  graph.flush();
  assert.deepEqual(graph.engine, [
    ["panic"], ["chance", 33], ["repeats", 4], ["interval", 125], ["velocity", 25],
    ["active", 1], ["transport", 0],
  ]);
  assert.deepEqual([...graph.bindings.values()], ["is_active", "is_playing"]);
  for (const id of controls) assert.deepEqual(graph.labels.get(`${id}-readout`), [graph.parameters.get(id)]);
  for (const [id, value] of Object.entries({ chance: 80, repeats: 2, interval: 300, velocity: 0 })) graph.parameters.set(id, value);
  graph.engine.length = 0;
  graph.ready();
  graph.flush();
  assert.deepEqual(graph.engine.slice(0, 5), [["panic"], ["chance", 80], ["repeats", 2], ["interval", 300], ["velocity", 0]]);
});

test("control edits update engine and numeric labels without sending percent symbols", () => {
  const graph = messageGraph();
  for (const [id, value] of [["chance", 47], ["repeats", 8], ["interval", 500], ["velocity", 72]]) {
    graph.input(id, value);
    assert.deepEqual(graph.engine.at(-1), [id, value]);
    assert.deepEqual(graph.labels.get(`${id}-readout`), [value]);
  }
  for (const id of ["chance", "velocity"]) {
    assert.equal(boxes.get(`${id}-unit`).text, "%");
    assert.ok(!lines.some((line) => line.destination[0] === `${id}-unit`));
  }
});

test("device state, parent rack state, transport and manual panic reach the engine", () => {
  const graph = messageGraph({}, { active: 0, transport: 1 });
  graph.ready(); graph.flush();
  assert.deepEqual(graph.engine.slice(-2), [["active", 0], ["transport", 1]]);
  graph.engine.length = 0;
  graph.emit("device-ready", 1, 0);
  graph.emit("active-observer", 0, 1);
  graph.emit("transport-observer", 0, 0);
  graph.input("panic-button", "click");
  assert.deepEqual(graph.engine, [["active", 0], ["active", 1], ["transport", 0], ["panic"]]);
  assert.deepEqual([...graph.parameters.values()], [100, 1, 100, 0]);
});

test("raw MIDI has one route through the engine, without a parallel probability bypass", () => {
  const graph = messageGraph();
  const bytes = [0x90, 60, 100, 0xb0, 64, 127, 0xe0, 0, 64, 0x80, 60, 0, 0xf8];
  for (const byte of bytes) graph.emit("midi-in", 0, byte);
  assert.deepEqual(graph.engine, bytes);
  assert.deepEqual(graph.midi, bytes);
  assert.equal(lines.filter((line) => line.source[0] === "midi-in").length, 1);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["engine", 0]]);
});
