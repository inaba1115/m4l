import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(readFileSync(new URL("../../source/Scatter-Brain.maxpat", import.meta.url), "utf8"));
const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const uiSource = source("../../jsui/scatter.brain.ui.js"), engineSource = source("../../javascript/scatter.brain.js");
const modelSource = source("../../javascript/scatter.brain.model.js");
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const ids = ["seed", "mode", "radius", "low", "high", "root", "scale"];
const defaults = { seed: 1, mode: 0, radius: 20, low: 0, high: 127, root: 0, scale: 0 };
const plain = (value) => JSON.parse(JSON.stringify(value));

// Follow the shipped graph and execute the real engine and UI. Native objects
// use their relevant message contracts; this does not emulate Live rendering.
function device(saved = {}, host = { active: 1, transport: 0 }, nativeDefer = false) {
  const parameters = new Map(ids.map((id) => [id, saved[id] ?? defaults[id]]));
  const midi = [], display = [], trace = [], deferred = [], bindings = [];
  function context(code, extra) {
    const c = vm.createContext({ ...extra, include(name) { assert.equal(name, "scatter.brain.model.js"); vm.runInContext(modelSource, c); } });
    vm.runInContext(code, c); return c;
  }
  const [x, y, w, h] = boxes.get("field").presentation_rect;
  let status = boxes.get("field-status").text;
  const ui = context(uiSource, {
    mgraphics: { init() {}, redraw() {} }, box: { rect: [x, y, x + w, y + h] },
    outlet(port, ...args) { emit("field", port, args); },
  });
  const engine = context(engineSource, { outlet(port, ...args) {
    const v = args.length === 1 ? args[0] : args;
    emit("engine", port, typeof v === "object" ? plain(v) : v);
  } });
  function dispatch(c, value) {
    if (typeof value === "number") { c.msg_int(value); return; }
    assert.ok(Array.isArray(value));
    assert.equal(typeof c[value[0]], "function", `missing public selector ${value[0]}`);
    assert.notEqual(c[value[0]].local, 1, `private selector ${value[0]}`);
    c[value[0]](...value.slice(1));
  }
  function emit(id, port, value) {
    for (const line of lines.filter((line) => line.source[0] === id && line.source[1] === port)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) receive(...line.destination, value);
  }
  function receive(id, inlet, value) {
    const box = boxes.get(id); assert.ok(box, id); trace.push({ id, inlet, value });
    if (id === "engine") dispatch(engine, value);
    else if (id === "field") {
      assert.ok(!["hidden", "presentation", "rect", "filename", "ignoreclick"].includes(value[0]));
      display.push(value); dispatch(ui, value);
    } else if (id === "field-status") {
      assert.equal(value[0], "set");
      status = value[1].trim();
    } else if (box.text === "midiout") midi.push(value);
    else if (box.maxclass === "live.numbox") {
      if (Array.isArray(value)) assert.deepEqual(value, ["outputvalue"]);
      else parameters.set(id, value);
      const current = parameters.get(id);
      if (nativeDefer) deferred.push(() => emit(id, 0, current)); else emit(id, 0, current);
    } else if (box.maxclass === "live.text") {
      assert.equal(box.mode, 0); emit(id, 0, "bang");
    } else if (box.maxclass === "message") emit(id, 0, /^\d+$/.test(box.text) ? Number(box.text) : [box.text]);
    else if (box.text.startsWith("prepend ")) emit(id, 0, [box.text.slice(8), ...(Array.isArray(value) ? value : [value])]);
    else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text === "sel 0") emit(id, value === 0 ? 0 : 1, value === 0 ? "bang" : value);
    else if (box.text.startsWith("t ")) {
      for (let port = box.text.split(" ").length - 2; port >= 0; port--) emit(id, port, "bang");
    } else if (box.text.startsWith("live.path ")) {
      assert.equal(value, "bang"); emit(id, 0, ["id", box.text.endsWith("this_device") ? 101 : 102]);
    } else if (box.text.startsWith("live.observer ")) {
      assert.equal(inlet, 1); const active = box.text.endsWith("is_active");
      assert.deepEqual(value, ["id", active ? 101 : 102]); bindings.push(active ? "is_active" : "is_playing");
      emit(id, 0, active ? host.active : host.transport);
    } else throw Error(`Unhandled node ${id} ${box.text}`);
  }
  return { parameters, midi, display, trace, bindings, ui, engine, emit,
    get status() { return status; },
    ready() { emit("device-ready", 0, "bang"); },
    input(id, value) { receive(id, 0, value); },
    send(...bytes) { bytes.flat().forEach((byte) => emit("midi-in", 0, byte)); },
    flush() { let budget = 10000; while (deferred.length) { assert.ok(budget-- > 0); deferred.shift()(); } },
  };
}
function assertValues(d, expected) {
  assert.deepEqual(Object.fromEntries(d.parameters), expected);
  for (const [id, value] of Object.entries(expected)) {
    assert.equal(d.engine[`_${id}`], value, `engine ${id}`);
    assert.equal(d.ui[`${id}${["mode", "root", "scale"].includes(id) ? "Index" : "Value"}`], value, `UI ${id}`);
  }
}

test("Scatter Brain is a MIDI Effect with seven saved, mappable controls and correct native enums", () => {
  assert.deepEqual(devices.find(({ name }) => name === "Scatter Brain"), {
    name: "Scatter Brain", source: "Scatter-Brain.maxpat", type: "mmmm", kind: "MIDI Effect",
  });
  assert.deepEqual([...boxes.values()].filter((box) => box.parameter_enable === 1).map(({ id }) => id), ids);
  for (const id of ids) {
    const box = boxes.get(id), value = box.saved_attribute_attributes.valueof;
    assert.equal(box.maxclass, "live.numbox"); assert.equal(box.parameter_mappable, 1);
    assert.equal(box.varname, `ScatterBrain_${id}`);
    assert.equal(value.parameter_initial_enable, 1); assert.deepEqual(value.parameter_initial, [defaults[id]]);
    assert.equal(value.parameter_defer, 1);
    assert.deepEqual(patcher.parameters[id], [value.parameter_longname, value.parameter_shortname, 0]);
  }
  for (const id of ["mode", "root", "scale"]) assert.equal(boxes.get(id).saved_attribute_attributes.valueof.parameter_type, 2);
  assert.deepEqual(boxes.get("mode").saved_attribute_attributes.valueof.parameter_enum, ["Random", "Note", "Tile"]);
  assert.deepEqual(boxes.get("scale").saved_attribute_attributes.valueof.parameter_enum,
    ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"]);
  const seed = boxes.get("seed").saved_attribute_attributes.valueof;
  assert.equal(seed.parameter_type, 0, "Max Int type has only 256 values; use Float with integer units for seed");
  assert.equal(seed.parameter_unitstyle, 0); assert.equal(seed.parameter_mmax, 999999);
  assert.equal(seed.parameter_steps, 1000000, "all one million seed values are discrete steps");
  const radius = boxes.get("radius").saved_attribute_attributes.valueof;
  assert.equal(radius.parameter_type, 0); assert.equal(radius.parameter_mmax, 200);
  assert.equal(radius.parameter_unitstyle, 1); assert.equal(radius.parameter_units, undefined);
  for (const id of ["low", "high"]) assert.equal(boxes.get(id).saved_attribute_attributes.valueof.parameter_enum[60], "C3");
  assert.equal(boxes.get("panic").mode, 0); assert.equal(boxes.get("panic").parameter_enable, 0);
  assert.equal(boxes.get("field").parameter_enable, 0); assert.equal(boxes.get("field").numoutlets, 1);
});

test("native recall converges in any order and ready resets voices before replaying saved values and binding observers", () => {
  const saved = { seed: 912345, mode: 2, radius: 32.5, low: 90, high: 40, root: 11, scale: 7 };
  for (const nativeDefer of [false, true]) for (const order of [ids, [...ids].reverse(), ["scale", "root", "high", "seed", "radius", "low", "mode"]]) {
    const d = device(saved, undefined, nativeDefer);
    for (const id of order) d.input(id, ["outputvalue"]);
    d.flush(); assertValues(d, saved);
    d.ready(); d.flush(); assertValues(d, saved);
    assert.deepEqual(d.bindings, ["is_active", "is_playing"]);
    const reset = d.trace.findIndex(({ id, value }) => id === "engine" && value[0] === "reset");
    const recall = d.trace.findIndex((entry, index) => index > reset && entry.id === "recall-values");
    const bind = d.trace.findIndex(({ id }) => id === "active-observer");
    assert.ok(reset >= 0 && reset < recall && recall < bind);
    assert.deepEqual(d.midi, [], "configuration and empty startup cannot produce MIDI");
    assert.deepEqual(plain(d.ui.voices), {});
  }
});

test("actual patch transforms notes, defers display, and keeps overlapped notes lit until the last owner", () => {
  const d = device({ mode: 1, radius: 200, low: 60, high: 60, scale: 4 }); d.ready(); d.flush();
  d.send(144, 60, 99, 144, 61, 30);
  assert.deepEqual(d.midi, [144, 60, 99]);
  assert.equal(d.ui.heldCounts[60], 0, "note display runs through deferlow");
  d.flush(); assert.equal(d.ui.heldCounts[60], 2);
  d.input("seed", 9); assert.equal(d.engine._seed, 9); assert.equal(d.ui.seedValue, 9);
  assert.equal(d.ui.heldCounts[60], 2, "seed does not release existing voices");
  d.send(128, 60, 10); d.flush();
  assert.equal(d.ui.heldCounts[60], 1); assert.deepEqual(d.midi, [144, 60, 99]);
  d.send(128, 61, 20); d.flush();
  assert.equal(d.ui.heldCounts[60], 0); assert.deepEqual(d.midi, [144, 60, 99, 128, 60, 20]);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["engine", 0]]);
  assert.deepEqual(lines.filter((line) => line.source[0] === "midi-in").map((line) => line.destination), [["engine", 0]]);
});

test("a seed edit before the deferred display update preserves both maps and shared releases", () => {
  for (const oldFirst of [true, false]) {
    const d = device({ mode: 1, radius: 200, low: 60, high: 62, scale: 4 });
    d.ready(); d.flush();
    const original = plain(d.ui.points);
    d.send(144, 48, 90);
    d.input("seed", 7);
    d.input("low", 61);
    d.input("high", 63);
    d.send(144, 52, 80);
    d.flush();
    const [old, current] = Object.values(d.ui.voices);
    assert.deepEqual(plain(old.points), original);
    assert.deepEqual([old.x, old.y], [original[48].x, original[48].y]);
    assert.deepEqual(plain(current.points), plain(d.ui.points));
    assert.deepEqual([current.x, current.y], [d.ui.points[52].x, d.ui.points[52].y]);
    assert.deepEqual(plain(old.notes), [60, 61, 62]);
    assert.deepEqual(plain(current.notes), [61, 62, 63]);
    assert.deepEqual(d.midi, [144, 60, 90, 144, 61, 90, 144, 62, 90, 144, 63, 80]);
    d.midi.length = 0;
    d.send(128, oldFirst ? 48 : 52, 10); d.flush();
    assert.deepEqual(d.midi, [128, oldFirst ? 60 : 63, 10]);
    assert.equal(d.ui.heldCounts[61], 1);
    assert.equal(d.ui.pointData(61).held, oldFirst);
    d.send(128, oldFirst ? 52 : 48, 20); d.flush();
    const finalNotes = oldFirst ? [61, 62, 63] : [60, 61, 62];
    assert.deepEqual(d.midi.slice(3), finalNotes.flatMap((note) => [128, note, 20]));
    assert.deepEqual(plain(d.ui.voices), {});
    assert.ok(d.ui.heldCounts.every((count) => count === 0));
  }
});

test("the plot and controls provide Info View annotations without hover tooltips", () => {
  for (const box of boxes.values()) assert.ok(!box.hint, box.id);
  for (const id of ["field", ...ids, "panic"]) assert.ok(boxes.get(id).annotation?.trim(), id);
  assert.match(boxes.get("field").annotation, /hover/i);
});

test("only the previous-seed notice reaches the read-only status below the controls", () => {
  const status = boxes.get("field-status");
  assert.equal(status.maxclass, "comment");
  assert.equal(status.ignoreclick, 1);
  assert.equal(status.numoutlets, 0);
  assert.deepEqual(lines.filter((line) => line.source[0] === "field").map((line) => line.destination),
    [["field-status", 0]]);
  const d = device({ mode: 1, radius: 0 });
  d.ready(); d.flush();
  assert.equal(d.status, "");
  function hover() {
    const pos = d.ui.position(d.ui.points[60], d.ui.geometry());
    d.ui.onidle(pos.x, pos.y);
  }
  hover();
  assert.equal(d.ui.hoverPitch, 60);
  assert.equal(d.status, "");
  d.ui.onidleout();
  assert.equal(d.status, "");
  assert.deepEqual(d.midi, []);
  d.send(144, 60, 90); d.flush();
  hover();
  d.input("seed", 2);
  assert.equal(d.ui.hoverPitch, -1);
  assert.equal(d.status, "HELD FROM PREVIOUS SEED");
  hover();
  assert.equal(d.ui.hoverPitch, 60);
  assert.equal(d.status, "HELD FROM PREVIOUS SEED");
  d.send(128, 60, 10); d.flush();
  assert.equal(d.ui.hoverPitch, 60);
  assert.equal(d.status, "");
  d.ui.onidleout();
  assert.equal(d.status, "");
  assert.deepEqual(d.midi, [144, 60, 90, 128, 60, 10]);
});

test("PANIC, transport stop and effective rack bypass reach cleanup without local enable overriding rack state", () => {
  const d = device({ mode: 1, radius: 0, scale: 4 }, { active: 0, transport: 1 }); d.ready(); d.flush();
  d.emit("device-ready", 1, 1); assert.equal(d.engine._active, false);
  d.emit("active-observer", 0, 1); d.send(144, 60, 100); d.flush(); assert.equal(d.ui.heldCounts[60], 1);
  d.input("panic", "bang"); d.flush(); assert.equal(d.ui.heldCounts[60], 0);
  d.send(144, 64, 100); d.flush(); assert.equal(d.ui.heldCounts[64], 1);
  d.emit("transport-observer", 0, 0); d.flush(); assert.equal(d.ui.heldCounts[64], 0);
  d.send(144, 67, 100); d.flush(); assert.equal(d.ui.heldCounts[67], 1);
  d.emit("device-ready", 1, 0); d.flush(); assert.equal(d.ui.heldCounts[67], 0);
  assert.equal(d.engine._active, false);
  d.emit("device-ready", 1, 1); assert.equal(d.engine._active, false);
});

test("pitch and scale filters align below the spatial controls with PANIC at the top right", () => {
  const rect = (id) => boxes.get(id).presentation_rect;
  const right = patcher.devicewidth - layout.margin;
  const { ui } = device();
  assert.deepEqual(rect("field").slice(2), [ui.W, ui.H]);
  assert.equal(ui.geometry().height, 131, "the footer must not shrink the golden rectangle");
  assert.deepEqual(rect("panic"), [right - 80, layout.margin, 80, layout.buttonHeight]);
  assert.equal(boxes.get("panic").parameter_mappable, 0);
  assert.equal(rect("title")[1], rect("panic")[1]);
  assert.equal(boxes.get("title").fontsize, font.title.fontsize);
  for (const row of [["seed", "mode", "radius"], ["low", "high", "root", "scale"]]) {
    let edge = rect("title")[0] - layout.controlGap;
    for (const id of row) {
      const [x, y, w, h] = rect(id);
      assert.equal(x, edge + layout.controlGap);
      assert.equal(y, rect(row[0])[1]);
      assert.equal(h, layout.fieldHeight.large);
      const [lx, ly, lw, lh] = rect(`${id}-label`);
      assert.deepEqual([lx, ly + lh + layout.grid, lw], [x, y, w]);
      edge = x + w;
    }
    assert.equal(edge, right);
  }
  assert.equal(rect("root")[0], rect("mode")[0]);
  assert.equal(rect("scale")[0], rect("radius")[0]);
  const [sx, sy, sw] = rect("field-status");
  assert.equal(sx, rect("low")[0]);
  assert.equal(sy, rect("octave-label")[1]);
  assert.ok(sy >= rect("low")[1] + rect("low")[3] + layout.controlGap);
  assert.ok(sx + sw <= rect("octave-label")[0]);
  assert.equal(boxes.get("octave-label").text, "MIDI 60 = C3");
  assert.deepEqual(boxes.get("field-status").textcolor, palette.muted);
});

test("all visible controls fit Live's 169px device panel without overlapping the canvas or each other", () => {
  const visible = [...boxes.values()].filter((box) => box.presentation);
  for (const box of visible) {
    const [x, y, w, h] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0, box.id);
    assert.ok(x + w <= patcher.devicewidth && y + h <= 169, box.id);
  }
  const overlaps = (a, b) => {
    const [ax, ay, aw, ah] = a.presentation_rect, [bx, by, bw, bh] = b.presentation_rect;
    return Math.min(ax + aw, bx + bw) > Math.max(ax, bx) && Math.min(ay + ah, by + bh) > Math.max(ay, by);
  };
  for (let i = 0; i < visible.length; i++) for (let j = i + 1; j < visible.length; j++)
    assert.ok(!overlaps(visible[i], visible[j]), `${visible[i].id} overlaps ${visible[j].id}`);
  assert.deepEqual(patcher.dependency_cache.map(({ name }) => name), ["scatter.brain.ui.js", "scatter.brain.js", "scatter.brain.model.js"]);
  assert.equal(boxes.get("field").filename, "scatter.brain.ui.js");
});
