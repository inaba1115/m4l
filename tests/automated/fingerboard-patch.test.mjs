import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(await readFile(new URL("../../source/Fingerboard.maxpat", import.meta.url), "utf8"));
const [controlsSource, midiSource, uiSource] = await Promise.all([
  "../../javascript/fingerboard.controls.js", "../../javascript/fingerboard.midi.js", "../../jsui/fingerboard.ui.js",
].map((path) => readFile(new URL(path, import.meta.url), "utf8")));
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const varnames = new Map(patcher.boxes.filter(({ box }) => box.varname).map(({ box }) => [box.varname, box.id]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const parameterIDs = ["strings", "frets", "root", "scale", ...Array.from({ length: 8 }, (_, i) => `tuning-${i + 1}`)];
const initial = { strings: 6, frets: 15, root: 0, scale: 0,
  "tuning-1": 64, "tuning-2": 59, "tuning-3": 55, "tuning-4": 50,
  "tuning-5": 45, "tuning-6": 40, "tuning-7": 35, "tuning-8": 30 };
const presetTunings = [[64, 59, 55, 50, 45, 40, 35, 30], [64, 59, 55, 50, 45, 40, 35],
  [64, 59, 55, 50, 45, 40], [43, 38, 33, 28, 23], [43, 38, 33, 28]];

// Follow the shipped patch graph and execute its three actual JS sources.
// Only the relevant documented native Max message contracts are modeled.
// These checks cover routing/recall, not Live's renderer or persistence engine.
function device(restored = {}, host = { active: 1, transport: 0 }, deferNative = false) {
  const parameters = new Map(parameterIDs.map((id) => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const nativeHidden = new Map([...boxes].map(([id, box]) => [id, Boolean(box.hidden)]));
  const midi = [], display = [], monitorMessages = [], trace = [], deferred = [], writes = [], scripts = [];
  const bindings = new Map();
  let preset = 0; // Nonpersistent action menu is derived from native tuning values.
  const [x, y, w, h] = boxes.get("fingerboard").presentation_rect;
  const ui = vm.createContext({ mgraphics: { init() {}, redraw() {} }, box: { rect: [x, y, x + w, y + h] } });
  vm.runInContext(uiSource, ui, { filename: "fingerboard.ui.js" });
  const controls = vm.createContext({ outlet: (port, ...args) => {
    if (port === 1 && args[0] !== "preset") writes.push(args);
    emit("controls", port, args);
  } });
  vm.runInContext(controlsSource, controls, { filename: "fingerboard.controls.js" });
  const monitor = vm.createContext({ outlet: (port, ...args) => emit("monitor", port, args) });
  vm.runInContext(midiSource, monitor, { filename: "fingerboard.midi.js" });
  function dispatch(context, value) {
    assert.ok(Array.isArray(value), "JavaScript receives named messages");
    assert.equal(typeof context[value[0]], "function", `missing selector ${value[0]}`);
    assert.notEqual(context[value[0]].local, 1, `helper ${value[0]} is not a public Max selector`);
    context[value[0]](...value.slice(1));
  }
  function emit(id, port, value) {
    for (const line of lines.filter((line) => line.source[0] === id && line.source[1] === port)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) receive(...line.destination, value);
  }
  function receive(id, inlet, value) {
    const box = boxes.get(id);
    assert.ok(box, `missing graph node ${id}`);
    trace.push({ id, inlet, value });
    if (id === "controls") dispatch(controls, value);
    else if (id === "monitor") {
      monitorMessages.push(value);
      if (typeof value === "number") monitor.msg_int(value);
      else dispatch(monitor, value);
    } else if (box.text === "midiout") midi.push(value);
    else if (id === "fingerboard") {
      assert.ok(Array.isArray(value), "the display must never receive raw MIDI");
      assert.ok(!["hidden", "presentation", "rect", "ignoreclick", "filename"].includes(value[0]),
        "native jsui attributes must not consume a display selector");
      dispatch(ui, value);
      display.push(value);
    } else if (box.text === "thispatcher") {
      assert.ok(Array.isArray(value) && value.length === 3 && value[0] === "script");
      if (value[1] === "bringtofront") {
        assert.equal(varnames.get(value[2]), "preset-custom");
        scripts.push(value);
        return;
      }
      assert.ok(["show", "hide"].includes(value[1]));
      const target = varnames.get(value[2]);
      assert.ok(target, `thispatcher target ${value[2]} must exist`);
      assert.ok(/^tuning-[1-8]$/.test(target), "only tuning controls may be hidden");
      nativeHidden.set(target, value[1] === "hide");
      scripts.push(value);
    } else if (id === "preset-custom") {
      assert.equal(value[0], "hidden");
      assert.ok([0, 1].includes(value[1]));
      nativeHidden.set(id, Boolean(value[1]));
    } else if (box.maxclass === "umenu") {
      // umenu's documented item store is independent of Live parameters.
      // Model the serialized items instead of inventing a working enum for
      // the former live.menu with disabled parameter mode.
      assert.equal(id, "preset");
      const items = box.items.filter((item) => item !== ",");
      const silent = Array.isArray(value) && value[0] === "set";
      const index = silent ? value[1] : value;
      assert.ok(Number.isInteger(index) && index >= 0 && index < items.length);
      preset = index;
      if (!silent) {
        if (deferNative) deferred.push(() => emit(id, 0, index));
        else emit(id, 0, index);
      }
    } else if (["live.menu", "live.numbox"].includes(box.maxclass)) {
      assert.ok(parameters.has(id), "Live controls must have registered native parameter state");
      if (Array.isArray(value)) {
        assert.deepEqual(value, ["outputvalue"], "recall must request saved native values");
        assert.ok(parameters.has(id), "the preset action must never be replayed on recall");
      } else {
        assert.equal(typeof value, "number");
        parameters.set(id, value);
      }
      const current = parameters.get(id);
      if (deferNative) deferred.push(() => emit(id, 0, current));
      else emit(id, 0, current);
    } else if (box.maxclass === "message") {
      const parts = box.text.split(" ").map((item) => /^-?\d+$/.test(item) ? Number(item) : item);
      emit(id, 0, parts.length === 1 && typeof parts[0] === "number" ? parts[0] : parts);
    } else if (box.text === "+ 1" || box.text === "- 1") {
      assert.equal(inlet, 0);
      assert.ok(Number.isInteger(value));
      emit(id, 0, value + (box.text === "+ 1" ? 1 : -1));
    } else if (box.text.startsWith("route ")) {
      assert.ok(Array.isArray(value));
      const names = box.text.split(" ").slice(1), index = names.indexOf(value[0]);
      const rest = value.slice(1);
      emit(id, index < 0 ? names.length : index, index < 0 ? value : rest.length === 1 ? rest[0] : rest);
    } else if (box.text.startsWith("prepend ")) {
      const prefix = box.text.split(" ").slice(1).map((item) => /^-?\d+$/.test(item) ? Number(item) : item);
      emit(id, 0, [...prefix, ...(Array.isArray(value) ? value : [value])]);
    } else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text === "sel 0") emit(id, value === 0 ? 0 : 1, value === 0 ? "bang" : value);
    else if (box.text.startsWith("t ")) {
      const types = box.text.split(" ").slice(1);
      for (let port = types.length - 1; port >= 0; port--) {
        assert.equal(types[port], "b");
        emit(id, port, "bang");
      }
    } else if (box.text.startsWith("live.path ")) {
      assert.equal(value, "bang");
      const path = box.text.slice(10);
      assert.ok(["this_device", "live_set"].includes(path));
      emit(id, 0, ["id", path === "this_device" ? 101 : 102]);
    } else if (box.text.startsWith("live.observer ")) {
      assert.equal(inlet, 1, "Live object IDs bind through the right inlet");
      const property = box.text.slice(14);
      assert.ok(["is_active", "is_playing"].includes(property));
      assert.deepEqual(value, ["id", property === "is_active" ? 101 : 102]);
      bindings.set(id, property);
      emit(id, 0, property === "is_active" ? host.active : host.transport);
    } else throw new Error(`Unsupported graph node ${id}: ${box.text}`);
  }
  return {
    parameters, nativeHidden, midi, display, monitorMessages, trace, writes, scripts, bindings, ui, controls, emit,
    get preset() { return preset; },
    get presetText() {
      if (!nativeHidden.get("preset-custom")) return boxes.get("preset-custom").text;
      return boxes.get("preset").items.filter((item) => item !== ",")[preset];
    },
    input: (id, value) => receive(id, 0, value),
    send: (...bytes) => bytes.flat().forEach((byte) => emit("midi-in", 0, byte)),
    ready: () => emit("device-ready", 0, "bang"),
    flush: () => { let remaining = 10000; while (deferred.length) {
      assert.ok(remaining-- > 0, "message feedback must settle"); deferred.shift()();
    } },
  };
}

function assertState(d, expected) {
  assert.deepEqual(Object.fromEntries(d.parameters), expected);
  assert.equal(d.ui.stringCount, expected.strings);
  assert.equal(d.ui.fretCount, expected.frets);
  assert.equal(d.ui.rootIndex, expected.root);
  assert.equal(d.ui.scaleIndex, expected.scale);
  assert.deepEqual(Array.from(d.ui.tunings), Array.from({ length: 8 }, (_, i) => expected[`tuning-${i + 1}`]));
  for (let i = 1; i <= 8; i++) assert.equal(d.nativeHidden.get(`tuning-${i}`), i > expected.strings);
  assert.equal(d.nativeHidden.get("fingerboard"), false);
}

test("Fingerboard registers as a MIDI Effect and persists twelve native parameters with the agreed defaults", () => {
  assert.deepEqual(devices.find(({ name }) => name === "Fingerboard"), {
    name: "Fingerboard", source: "Fingerboard.maxpat", type: "mmmm", kind: "MIDI Effect",
  });
  assert.deepEqual([...boxes.values()].filter((box) => box.parameter_enable === 1).map(({ id }) => id), parameterIDs);
  const pitches = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  for (const id of parameterIDs) {
    const box = boxes.get(id), saved = box.saved_attribute_attributes.valueof;
    assert.ok(box.varname && varnames.get(box.varname) === id);
    assert.equal(saved.parameter_initial_enable, 1);
    assert.deepEqual(saved.parameter_initial, [initial[id]]);
    assert.deepEqual(patcher.parameters[id], [saved.parameter_longname, saved.parameter_shortname, 0]);
    if (id.startsWith("tuning-")) {
      assert.equal(saved.parameter_mmin, 0); assert.equal(saved.parameter_mmax, 127);
      assert.equal(saved.parameter_type, 2);
      assert.deepEqual(saved.parameter_enum, Array.from({ length: 128 }, (_, midi) => `${pitches[midi % 12]}${Math.floor(midi / 12) - 2}`));
      assert.equal(saved.parameter_enum[60], "C3");
    }
  }
  assert.equal(boxes.get("strings").saved_attribute_attributes.valueof.parameter_mmin, 1);
  assert.equal(boxes.get("strings").saved_attribute_attributes.valueof.parameter_mmax, 8);
  assert.equal(boxes.get("frets").saved_attribute_attributes.valueof.parameter_mmin, 12);
  assert.equal(boxes.get("frets").saved_attribute_attributes.valueof.parameter_mmax, 24);
  assert.equal(boxes.get("preset").parameter_enable, 0);
  assert.equal(boxes.get("preset").maxclass, "umenu", "action items must not depend on disabled Live parameters");
  assert.equal(boxes.get("preset").menumode, 0, "the preset menu must be visible and selectable");
  assert.equal(boxes.get("preset").saved_attribute_attributes, undefined,
    "the preset action must not have Live enum/initial-value metadata");
  assert.deepEqual(boxes.get("preset").items.filter((item) => item !== ","),
    ["8 String Guitar", "7 String Guitar", "6 String Guitar", "5 String Bass", "4 String Bass"]);
  assert.equal(patcher.parameters.preset, undefined, "the tuning menu is an action, never competing saved state");
  assert.equal(boxes.get("fingerboard").parameter_enable, 0, "held notes are transient");
  const d = device(); d.ready(); d.flush();
  assertState(d, initial); assert.equal(d.preset, 2); assert.deepEqual(d.writes, []);
  assert.equal(d.presetText, "6 String Guitar", "fresh initialization displays the derived preset name");
});

test("restore replays all hidden slots and converges in arbitrary arrival order without applying a preset", () => {
  const saved = { strings: 4, frets: 24, root: 11, scale: 7,
    "tuning-1": 70, "tuning-2": 62, "tuning-3": 55, "tuning-4": 40,
    "tuning-5": 17, "tuning-6": 12, "tuning-7": 5, "tuning-8": 0 };
  const orders = [parameterIDs, [...parameterIDs].reverse(), [...parameterIDs.slice(4), ...parameterIDs.slice(0, 4)],
    ["root", "tuning-8", "strings", "tuning-3", "frets", "tuning-2", "tuning-7", "tuning-1", "scale", "tuning-4", "tuning-6", "tuning-5"]];
  for (const deferNative of [false, true]) for (const order of orders) {
    const d = device(saved, undefined, deferNative);
    for (const id of order) d.input(id, ["outputvalue"]);
    d.flush(); assertState(d, saved); assert.equal(d.presetText, "Custom"); assert.deepEqual(d.writes, []);
    d.send(144, 70, 100); d.flush();
    d.ready(); d.flush(); assertState(d, saved);
    assert.deepEqual(d.writes, [], "ready cannot replace custom values with defaults or presets");
    assert.equal(d.ui.heldCounts[70], 0, "ready clears previous held-note state");
    assert.deepEqual(d.midi, [144, 70, 100], "recall cannot inject cleanup MIDI");
    const requests = d.trace.filter(({ value }) => Array.isArray(value) && value[0] === "outputvalue");
    assert.ok(requests.every(({ id }) => parameterIDs.includes(id)));
    for (const id of parameterIDs) assert.ok(requests.some((entry) => entry.id === id));
    d.input("strings", 8); d.flush(); assertState(d, { ...saved, strings: 8 });
  }
});

test("Custom is a passive status and all five presets can be applied from it", () => {
  const menu = boxes.get("preset"), status = boxes.get("preset-custom");
  const [x, y, w, h] = menu.presentation_rect;
  const [sx, sy, sw, sh] = status.presentation_rect;
  assert.equal(status.maxclass, "comment");
  assert.equal(status.ignoreclick, 1);
  assert.equal(status.numoutlets, 0);
  assert.deepEqual(status.bgcolor, menu.bgfillcolor);
  assert.ok(sx > x && sy > y && sy + sh < y + h && sx + sw <= x + w - 16, "leave the arrow exposed");
  const names = menu.items.filter((item) => item !== ",");
  for (const deferNative of [false, true]) {
    const d = device({}, undefined, deferNative); d.ready(); d.flush();
    assert.ok(d.scripts.some((args) => args[1] === "bringtofront" && args[2] === status.varname));
    for (const index of [2, 0, 1, 3, 4]) {
      d.writes.length = 0;
      d.input("tuning-1", 65); d.flush();
      assert.equal(d.presetText, "Custom");
      assert.equal(d.nativeHidden.get("preset"), false);
      assert.deepEqual(d.writes, []);
      d.input("preset", index); d.flush();
      const tuning = presetTunings[index];
      assert.equal(d.presetText, names[index]);
      assert.deepEqual(d.writes, [["strings", tuning.length], ...tuning.map((n, i) => [`tuning-${i + 1}`, n])]);
    }
    assert.deepEqual(d.midi, []);
  }
});

test("the native preset action reaches each tuning through the real route and derived set cannot recurse", () => {
  for (const deferNative of [false, true]) {
    const d = device({}, undefined, deferNative); d.ready(); d.flush();
    d.input("root", 9); d.input("scale", 6); d.input("frets", 23); d.flush();
    for (const index of [0, 3, 1, 4, 2]) {
      const before = Object.fromEntries(d.parameters), selected = presetTunings[index];
      d.writes.length = 0;
      d.input("preset", index); d.flush();
      const expected = { ...before, strings: selected.length };
      selected.forEach((value, slot) => { expected[`tuning-${slot + 1}`] = value; });
      assertState(d, expected); assert.equal(d.preset, index);
      assert.equal(d.writes.length, selected.length + 1, "one preset writes only its count and visible strings");
      d.writes.length = 0;
      d.input("tuning-1", selected[0] + 1); d.flush();
      assert.equal(d.presetText, "Custom"); assert.deepEqual(d.writes, []);
      d.input("tuning-1", selected[0]); d.flush();
      assert.equal(d.nativeHidden.get("preset-custom"), true);
      assert.equal(d.preset, index);
      assert.deepEqual(d.writes, []);
    }
    assert.deepEqual(d.midi, []);
  }
});

test("every raw byte reaches midiout first once and observer messages only reach the deferred display", () => {
  const d = device();
  const bytes = [144, 60, 100, 72, 90, 176, 64, 127, 224, 0, 64, 128, 60, 0,
    240, 125, 1, 248, 2, 247, 241, 17, 242, 1, 2, 252, 255];
  for (const byte of bytes) {
    const start = d.trace.length; d.send(byte);
    assert.deepEqual(d.trace.slice(start, start + 2).map(({ id, value }) => [id, value]), [["midi-out", byte], ["monitor", byte]]);
  }
  assert.deepEqual(d.midi, bytes); assert.deepEqual(d.monitorMessages, bytes); assert.deepEqual(d.display, []);
  d.flush();
  assert.deepEqual(d.display, [["held", 60, 1], ["held", 72, 1], ["held", 60, 0], ["clear"]]);
  assert.deepEqual(d.midi, bytes);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["midi-in", 0]]);
  assert.deepEqual(lines.filter((line) => line.source[0] === "midi-in").map((line) => [line.destination[0], line.order]), [["midi-out", 0], ["monitor", 1]]);
});

test("MIDI through the patch lights every matching fingering while leaving other octaves independent", () => {
  const d = device(); d.ready(); d.flush();
  d.send(144, 64, 100, 145, 64, 90); d.flush();
  assert.equal(d.ui.cellData(0, 0).isHeld, true);
  assert.equal(d.ui.cellData(1, 5).isHeld, true);
  assert.equal(d.ui.cellData(2, 9).isHeld, true);
  assert.equal(d.ui.cellData(0, 12).isHeld, false);
  d.send(128, 64, 0); d.flush(); assert.equal(d.ui.cellData(1, 5).isHeld, true);
  d.send(129, 64, 0); d.flush(); assert.equal(d.ui.cellData(1, 5).isHeld, false);
});

test("Live effective activity and transport bind correctly and only a stop transition clears live input", () => {
  const d = device({}, { active: 0, transport: 1 }); d.ready(); d.flush();
  assert.deepEqual([...d.bindings.values()], ["is_active", "is_playing"]);
  assert.deepEqual(d.monitorMessages, [["reset"], ["active", 0], ["transport", 1]]);
  const resetAt = d.trace.findIndex(({ id }) => id === "monitor");
  const recallAt = d.trace.findIndex(({ id }) => parameterIDs.includes(id));
  const bindAt = d.trace.findIndex(({ id }) => id === "active-observer");
  assert.ok(resetAt < recallAt && recallAt < bindAt);
  d.emit("device-ready", 1, 1); d.send(144, 64, 100); d.flush();
  assert.equal(d.ui.heldCounts[64], 0, "local enable cannot override an inactive rack");
  d.emit("active-observer", 0, 1); d.send(64, 100); d.flush(); assert.equal(d.ui.heldCounts[64], 1);
  d.emit("transport-observer", 0, 0); d.flush(); assert.equal(d.ui.heldCounts[64], 0);
  d.send(64, 100); d.emit("transport-observer", 0, 0); d.flush(); assert.equal(d.ui.heldCounts[64], 1);
  d.emit("device-ready", 1, 0); d.flush(); assert.equal(d.ui.heldCounts[64], 0);
  d.emit("device-ready", 1, 1); d.send(64, 100); d.flush(); assert.equal(d.ui.heldCounts[64], 0);
  d.emit("active-observer", 0, 1); d.send(64, 100); d.flush(); assert.equal(d.ui.heldCounts[64], 1);
  assert.deepEqual(d.midi, [144, 64, 100, 64, 100, 64, 100, 64, 100, 64, 100]);
});

test("the five inline fields and legend fit one strip above the passive board", () => {
  const board = boxes.get("fingerboard");
  const top = board.presentation_rect[1];
  const fields = ["strings", "frets", "root", "scale", "preset"];
  const [, y, , height] = boxes.get("strings").presentation_rect;
  assert.equal(height, layout.fieldHeight.compact);
  assert.equal(board.numoutlets, 0);
  for (const id of fields) {
    const [x, fieldY, , h] = boxes.get(id).presentation_rect;
    const label = boxes.get(`${id}-label`);
    const [lx, ly, lw, lh] = label.presentation_rect;
    assert.equal(label.fontsize, font.label.fontsize);
    assert.equal(lx + lw + layout.grid, x);
    assert.equal(ly + lh / 2, y + height / 2);
    assert.deepEqual([fieldY, h], [y, height]);
    assert.ok(fieldY + h <= top);
  }
  const title = boxes.get("title");
  const [tx, ty, tw, th] = title.presentation_rect;
  assert.equal(title.fontsize, font.title.fontsize);
  assert.equal(ty + th / 2, top / 2);
  assert.ok(tx + tw + layout.sectionGap <= boxes.get("strings-label").presentation_rect[0]);
  const visible = [...boxes.values()].filter((box) => box.presentation && !box.background);
  for (let i = 0; i < visible.length; i++) {
    const [x, y, w, h] = visible[i].presentation_rect;
    for (const other of visible.slice(i + 1)) {
      // The click-through Custom status intentionally covers the menu text.
      if (visible[i].id === "preset" && other.id === "preset-custom") continue;
      const [ox, oy, ow, oh] = other.presentation_rect;
      assert.ok(x + w <= ox || ox + ow <= x || y + h <= oy || oy + oh <= y,
        `${visible[i].id} overlaps ${other.id}`);
    }
  }
});

test("the passive legend matches the board fills and held outline beside the octave reminder", () => {
  const { C } = device().ui;
  const [x, y, width, height] = boxes.get("preset").presentation_rect;
  const center = y + height / 2;
  let end = x + width + layout.sectionGap;
  for (const [id, text, fill] of [
    ["root", "Root", C.rootFill], ["scale", "Scale", C.scaleFill], ["held", "Held", palette.background],
  ]) {
    const marker = boxes.get(`legend-${id}-marker`);
    assert.equal(marker.maxclass, "panel");
    assert.equal(marker.ignoreclick, 1);
    assert.deepEqual(marker.bgcolor, [...fill]);
    assert.equal(marker.border, id === "held" ? 1 : 0);
    if (id === "held") assert.deepEqual(marker.bordercolor, [...C.held]);
    const [mx, my, mw, mh] = marker.presentation_rect;
    assert.ok(mx >= end && mw === mh && mh < height);
    assert.equal(my + mh / 2, center);
    const label = boxes.get(`legend-${id}`);
    assert.equal(label.text, text);
    const [lx, ly, lw, lh] = label.presentation_rect;
    assert.ok(lx >= mx + mw && lx <= mx + mw + layout.grid);
    assert.equal(ly + lh / 2, center);
    end = lx + lw;
  }
  const octave = boxes.get("octave-label");
  const [ox, oy, ow, oh] = octave.presentation_rect;
  assert.equal(octave.text, "MIDI 60 = C3");
  assert.ok(ox >= end);
  assert.equal(ox + ow, patcher.devicewidth - layout.margin);
  assert.equal(oy + oh / 2, center);
  assert.equal(octave.textjustification, 2);
  for (const id of ["legend-root", "legend-scale", "legend-held", "octave-label"]) {
    const label = boxes.get(id);
    assert.equal(label.ignoreclick, 1);
    assert.equal(label.fontsize, font.help.fontsize);
    assert.equal(label.fontface ?? 0, 0);
    assert.deepEqual(label.textcolor, palette.muted);
  }
});

test("native tuning controls align with their rendered string rows for every supported string count", () => {
  const d = device(); d.ready(); d.flush();
  const displayRect = boxes.get("fingerboard").presentation_rect;
  assert.equal(displayRect[2], d.ui.W); assert.equal(displayRect[3], d.ui.H);
  const [dx, dy] = displayRect;
  const [tx, ty, tw, th] = boxes.get("tuning-label").presentation_rect;
  assert.equal(ty, dy);
  assert.equal(th, d.ui.GRID_Y);
  for (const box of [...boxes.values()].filter((box) => box.presentation)) {
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, box.id);
    assert.ok(x + width <= patcher.devicewidth && y + height <= 169, box.id);
  }
  for (let count = 1; count <= 8; count++) {
    d.input("strings", count);
    for (let slot = 0; slot < 8; slot++) {
      const id = `tuning-${slot + 1}`, box = boxes.get(id), [x, y, width, height] = box.presentation_rect;
      const row = d.ui.cellBounds(slot, 0);
      assert.equal(d.nativeHidden.get(id), slot >= count);
      assert.equal(y + height / 2, dy + row.y + row.height / 2, `${id} aligns with its string row`);
      assert.deepEqual([x, width, height], [tx, tw, row.height]);
      assert.equal(x + width + layout.controlGap, dx + d.ui.GRID_X);
    }
  }
  assert.equal(boxes.get("fingerboard").background, 1, "native tuning controls render in front of the passive canvas");
  assert.equal(boxes.get("fingerboard").ignoreclick, 1);
  for (const panel of [...boxes.values()].filter((box) => box.presentation && box.maxclass === "panel" && box.background === 1)) {
    const [x, y, w, h] = panel.presentation_rect;
    const [dx, dy, dw, dh] = displayRect;
    assert.ok(Math.min(x + w, dx + dw) <= Math.max(x, dx) || Math.min(y + h, dy + dh) <= Math.max(y, dy),
      "opaque panels must not overlap the fingerboard in the same background layer");
  }
});
