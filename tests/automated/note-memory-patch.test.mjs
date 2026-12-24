import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { font, layout } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(await readFile(new URL("../../source/Note-Memory.maxpat", import.meta.url), "utf8"));
const [engineSource, uiSource] = await Promise.all([
  "../../javascript/note.memory.js", "../../jsui/note.memory.ui.js",
].map((path) => readFile(new URL(path, import.meta.url), "utf8")));
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const controls = ["velocity", "length"];
const selectedState = (...pitches) => [1, ...Array.from({ length: 128 }, (_, pitch) => pitches.includes(pitch) ? 1 : 0)];
const noteOn = (...pitches) => pitches.flatMap((pitch) => [0x90, pitch, 100]);
const noteOff = (...pitches) => pitches.flatMap((pitch) => [0x80, pitch, 0]);
const outgoing = (id, port = 0) => lines.filter((line) => line.source[0] === id && line.source[1] === port)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

// Execute the actual engine and jsui through the shipped patch graph. Model
// only the relevant native Max message, pattr notification and Task contracts.
// These checks cannot prove Live's native rendering, parameter-restore timing,
// mouse dispatch, or storage implementation; the manual checklist covers those.
function device(restored = {}, host = { active: 1, transport: 0 }, deferNative = false) {
  const parameters = new Map(controls.map((id) => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const midi = [], engineMessages = [], displayMessages = [], notifications = [], trace = [], deferred = [], queue = [];
  const bindings = new Map();
  let now = 0, sequence = 0;
  class Task {
    constructor(callback, receiver) { this.callback = callback; this.receiver = receiver; this.valid = true; }
    schedule(delay) {
      assert.ok(this.valid && Number.isFinite(delay) && delay > 0);
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    cancel() { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].task === this) queue.splice(i, 1); }
    freepeer() { this.cancel(); this.valid = false; }
  }
  const normalize = (args) => args.length === 1 ? (Array.isArray(args[0]) ? Array.from(args[0]) : args[0]) : args;
  const engine = vm.createContext({ Task, arrayfromargs: (args) => Array.from(args),
    outlet: (port, ...args) => emit("engine", port, normalize(args)),
  });
  vm.runInContext(engineSource, engine, { filename: "note.memory.js" });
  const [x, y, width, height] = boxes.get("piano").presentation_rect;
  const ui = vm.createContext({
    mgraphics: { init() {}, redraw() {} }, box: { rect: [x, y, x + width, y + height] },
    arrayfromargs: (args) => Array.from(args),
    outlet: (port, ...args) => emit("piano", port, normalize(args)),
    notifyclients: () => notifications.push(Array.from(ui.getvalueof())),
  });
  vm.runInContext(uiSource, ui, { filename: "note.memory.ui.js" });
  function dispatch(context, value) {
    const args = typeof value === "string" ? [value] : typeof value === "number" ? ["msg_int", value] : value;
    assert.ok(Array.isArray(args), "script messages must retain their selector");
    assert.equal(typeof context[args[0]], "function", `missing script selector ${args[0]}`);
    assert.notEqual(context[args[0]].local, 1, `private helper ${args[0]} cannot receive Max messages`);
    context[args[0]](...args.slice(1));
  }
  function emit(id, port, value) { for (const line of outgoing(id, port)) receive(...line.destination, value); }
  function receive(id, inlet, value) {
    const box = boxes.get(id);
    assert.ok(box, `missing patch node ${id}`);
    trace.push({ id, inlet, value });
    if (id === "engine") { engineMessages.push(value); dispatch(engine, value); }
    else if (id === "piano") {
      assert.ok(value === "bang" || Array.isArray(value), "UI cannot receive raw MIDI");
      if (Array.isArray(value)) assert.ok(!["hidden", "presentation", "rect", "ignoreclick", "filename"].includes(value[0]),
        "native jsui attributes must not consume display selectors");
      displayMessages.push(value); dispatch(ui, value);
    } else if (box.text === "midiout") midi.push(value);
    else if (box.maxclass === "live.numbox") {
      if (Array.isArray(value)) assert.deepEqual(value, ["outputvalue"], "recall must request saved native values");
      else { assert.equal(typeof value, "number"); parameters.set(id, value); }
      const current = parameters.get(id);
      if (deferNative) deferred.push(() => emit(id, 0, current));
      else emit(id, 0, current);
    } else if (box.maxclass === "live.text") {
      assert.ok(["play", "clear"].includes(id));
      assert.equal(box.mode, 0, "actions must use momentary button mode");
      emit(id, 0, "bang");
    } else if (box.maxclass === "message") emit(id, 0, /^-?\d+(?:\.\d+)?$/.test(box.text) ? Number(box.text) : [box.text]);
    else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text === "sel 0") emit(id, value === 0 ? 0 : 1, value === 0 ? "bang" : value);
    else if (box.text.startsWith("prepend ")) emit(id, 0, [box.text.slice(8), ...(Array.isArray(value) ? value : [value])]);
    else if (box.text.startsWith("t ")) {
      const tokens = box.text.split(" ").slice(1);
      for (let port = tokens.length - 1; port >= 0; port--) { assert.equal(tokens[port], "b"); emit(id, port, "bang"); }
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
  function restoreSelection(value) {
    // Host parameter restoration calls the bound object's setvalueof rather
    // than treating the Blob as an inlet list or replaying an action button.
    assert.match(boxes.get("selection-state").text, new RegExp(`@bindto ${boxes.get("piano").varname}\\b`));
    ui.setvalueof(...value);
  }
  if (restored.selection) restoreSelection(restored.selection);
  return {
    parameters, midi, engineMessages, displayMessages, notifications, trace, bindings, engine, ui, emit,
    input: (id, value) => receive(id, 0, value),
    click: (id) => receive(id, 0, "bang"),
    send: (...bytes) => bytes.flat().forEach((value) => emit("midi-in", 0, value)),
    ready: () => emit("device-ready", 0, "bang"), restoreSelection,
    state: () => Array.from(ui.getvalueof()),
    snapshot: () => ({ ...Object.fromEntries(parameters), selection: Array.from(ui.getvalueof()) }),
    flush() {
      let remaining = 10000;
      while (deferred.length) { assert.ok(remaining-- > 0, "message feedback must settle"); deferred.shift()(); }
    },
    advance(milliseconds) {
      const end = now + milliseconds;
      let callbacks = 0;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        const next = queue.shift(); now = next.at;
        assert.ok(++callbacks < 10000, "scheduler must settle");
        next.task.callback.call(next.task.receiver);
      }
      now = end;
    },
    get pending() { return queue.length; },
  };
}

test("Note Memory packages a MIDI Effect with one serialized input/output route and valid dependencies/ports", () => {
  const spec = devices.find(({ name }) => name === "Note Memory");
  assert.deepEqual(spec, { name: "Note Memory", source: "Note-Memory.maxpat", type: "mmmm", kind: "MIDI Effect" });
  assert.equal(patcher.project.name, spec.name);
  assert.equal(patcher.project.amxdtype, Buffer.from(spec.type).readUInt32BE());
  assert.equal(boxes.get("midi-in").text, "midiin");
  assert.equal(boxes.get("engine").text, "js note.memory.js");
  assert.equal(boxes.get("piano").filename, "note.memory.ui.js");
  assert.equal(boxes.get("midi-out").text, "midiout");
  assert.deepEqual(outgoing("midi-in").map((line) => line.destination), [["engine", 0]]);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["engine", 0]],
    "a direct bypass would duplicate messages and corrupt running status after generated notes");
  assert.deepEqual(new Map(patcher.dependency_cache.map((entry) => [entry.name, entry.patcherrelativepath])),
    new Map([["note.memory.ui.js", "../jsui"], ["note.memory.js", "../javascript"]]));
  assert.equal(boxes.size, patcher.boxes.length);
  for (const line of lines) {
    const from = boxes.get(line.source[0]), to = boxes.get(line.destination[0]);
    assert.ok(from && to);
    assert.ok(line.source[1] >= 0 && line.source[1] < from.numoutlets, from.id);
    assert.ok(line.destination[1] >= 0 && line.destination[1] < to.numinlets, to.id);
  }
  for (const box of boxes.values()) assert.doesNotMatch(box.text ?? "", /\b(?:plugin|plugout|gen)~/);
});

test("velocity, length and bound selection persist without saving PLAY/CLEAR actions or an empty Blob initial value", () => {
  for (const [id, min, max, initial] of [["velocity", 1, 127, 100], ["length", 1, 10000, 500]]) {
    const box = boxes.get(id), attr = box.saved_attribute_attributes.valueof;
    assert.equal(box.maxclass, "live.numbox"); assert.equal(box.parameter_enable, 1);
    assert.ok(box.varname); assert.equal(attr.parameter_initial_enable, 1); assert.equal(attr.parameter_defer, 1);
    assert.deepEqual([attr.parameter_mmin, attr.parameter_mmax, attr.parameter_initial[0]], [min, max, initial]);
    assert.deepEqual(patcher.parameters[id], [attr.parameter_longname, attr.parameter_shortname, 0]);
  }
  const state = boxes.get("selection-state"), attr = state.saved_attribute_attributes.valueof;
  assert.equal(state.saved_object_attributes.parameter_enable, 1);
  assert.equal(state.saved_object_attributes.parameter_mappable, 0);
  assert.equal(attr.parameter_type, 3); assert.equal(attr.parameter_invisible, 1);
  assert.equal(attr.parameter_initial_enable, 0, "an initial empty Blob must never override saved keys");
  assert.deepEqual(patcher.parameters["selection-state"], [attr.parameter_longname, attr.parameter_shortname, 0]);
  assert.equal(boxes.get("piano").parameter_enable, 0, "pattr is the single persistence owner");
  for (const id of ["play", "clear"]) {
    const button = boxes.get(id);
    assert.equal(button.maxclass, "live.text"); assert.equal(button.mode, 0);
    assert.equal(button.parameter_enable, 0); assert.equal(button.parameter_mappable, 0);
    assert.equal(patcher.parameters[id], undefined);
    assert.equal(button.saved_attribute_attributes, undefined);
  }
  assert.deepEqual(patcher.parameters.parameterbanks[0].parameters.filter((id) => id !== "-"), controls);
});

test("deferred ready restores defaults and host observers without playing or clearing the piano", () => {
  const d = device(); d.ready();
  assert.deepEqual(d.engineMessages, [], "native ready must defer until host restore can complete");
  d.flush();
  assert.deepEqual(d.engineMessages.map((value) => value[0]), ["reset", "velocity", "length", "selection", "active", "transport"]);
  assert.deepEqual(d.state(), selectedState());
  assert.deepEqual(Object.fromEntries(d.parameters), { velocity: 100, length: 500 });
  assert.deepEqual([...d.bindings.values()], ["is_active", "is_playing"]);
  assert.deepEqual(d.midi, []); assert.equal(d.pending, 0);
  assert.ok(d.trace.filter(({ id }) => controls.includes(id)).every(({ value }) => Array.isArray(value) && value[0] === "outputvalue"));
  assert.ok(!d.trace.some(({ id }) => ["play", "play-message", "clear", "clear-message"].includes(id)));
});

test("incoming exact pitches persist once across channels while Note Off and zero velocity never remove selection", () => {
  const d = device(); d.ready(); d.flush();
  const bytes = [0x90, 0, 90, 0x91, 60, 100, 0x9f, 127, 1, 0x91, 60, 70, 0x80, 0, 0, 0x91, 60, 0, 0xb0, 64, 127, 0xe2, 0, 64];
  d.send(bytes);
  assert.deepEqual(d.midi, bytes);
  assert.deepEqual(d.state(), selectedState(0, 60, 127));
  assert.equal(d.notifications.length, 3, "duplicate notes and releases do not dirty persistent state again");
  assert.deepEqual(d.notifications.at(-1), selectedState(0, 60, 127));
  assert.equal(d.pending, 0, "remembering never generates an audition");
});

test("saved native parameters and all 128 selection bits round-trip before or after deferred ready without autoplay", () => {
  const original = device(); original.ready(); original.flush();
  original.send(noteOn(0, 11, 59, 60, 64, 127));
  original.input("velocity", 73); original.input("length", 175.5);
  const saved = original.snapshot();
  for (const late of [false, true]) for (const deferNative of [false, true]) {
    const d = device(late ? { velocity: saved.velocity, length: saved.length } : saved, undefined, deferNative);
    d.ready();
    if (late) d.restoreSelection(saved.selection);
    d.flush();
    assert.deepEqual(d.snapshot(), saved);
    assert.deepEqual(d.midi, []); assert.equal(d.pending, 0);
    d.click("play");
    assert.deepEqual(d.midi, [0, 11, 59, 60, 64, 127].flatMap((pitch) => [0x90, pitch, 73]));
    d.advance(175); assert.equal(d.midi.length, 18);
    d.advance(0.5); assert.deepEqual(d.midi.slice(18), noteOff(0, 11, 59, 60, 64, 127));
  }
});

test("clicks across B2/C3 and the first lower black key edit memory silently, even during PLAY", () => {
  const d = device(); d.ready(); d.flush();
  d.ui.onclick(713, 47, 1); // Last pixel of the upper row, B2.
  d.ui.onclick(0, 56, 1); // First pixel of the lower row, C3.
  d.ui.onclick(19, 60, 1); // C#3 overlaps C3.
  assert.deepEqual(d.state(), selectedState(59, 60, 61));
  assert.deepEqual(d.midi, []);
  assert.equal(d.notifications.length, 3);
  d.ui.onclick(714, 47, 1); // Beyond B2.
  d.ui.onclick(0, 55, 1); // Between rows.
  d.ui.onclick(760, 20, 1); // Selection count.
  assert.equal(d.notifications.length, 3);
  d.click("play");
  d.ui.onclick(19, 60, 1);
  assert.deepEqual(d.state(), selectedState(59, 60));
  d.click("clear");
  assert.deepEqual(d.state(), selectedState());
  d.advance(499);
  assert.deepEqual(d.midi, noteOn(59, 60, 61));
  d.advance(1);
  assert.deepEqual(d.midi, [...noteOn(59, 60, 61), ...noteOff(59, 60, 61)]);
  assert.equal(d.pending, 0);
});

test("CLEAR forgets selected notes without truncating the sounding snapshot; parameter edits apply to the next PLAY", () => {
  const d = device({ selection: selectedState(60, 64, 67) }); d.ready(); d.flush();
  d.click("play"); d.advance(200); d.click("clear");
  d.input("velocity", 33); d.input("length", 50);
  assert.deepEqual(d.state(), selectedState());
  assert.deepEqual(d.midi, noteOn(60, 64, 67));
  assert.equal(d.pending, 1);
  d.click("play"); assert.deepEqual(d.midi, noteOn(60, 64, 67), "empty PLAY does nothing, including no premature releases");
  d.advance(299); assert.equal(d.midi.length, 9);
  d.advance(1); assert.deepEqual(d.midi.slice(9), noteOff(60, 64, 67));
  d.send(0x91, 72, 90); d.click("play");
  assert.deepEqual(d.midi.slice(-3), [0x90, 72, 33]);
  d.advance(50); assert.deepEqual(d.midi.slice(-3), noteOff(72));
  assert.deepEqual(d.state(), selectedState(72));
});

test("PLAY retriggers the current selection and canceled callbacks cannot stop a newer chord", () => {
  const d = device({ selection: selectedState(60, 64), length: 200 }); d.ready(); d.flush();
  d.click("play"); d.advance(150); d.click("clear"); d.send(0x92, 67, 100);
  const offset = d.midi.length;
  d.click("play");
  assert.deepEqual(d.midi.slice(offset), [...noteOff(60, 64), ...noteOn(67)]);
  assert.equal(d.pending, 1);
  d.advance(50); assert.deepEqual(d.midi.slice(-3), noteOn(67), "old chord's due time must not release the newer chord");
  d.advance(150); assert.deepEqual(d.midi.slice(-3), noteOff(67));
  assert.equal(d.pending, 0);
});

test("preset and device reinitialization release owned notes, preserve recalled values and never replay PLAY", () => {
  for (const readyFirst of [false, true]) {
    const d = device({ selection: selectedState(60), velocity: 88, length: 1000 }); d.ready(); d.flush();
    d.click("play");
    d.parameters.set("velocity", 44); d.parameters.set("length", 80);
    if (readyFirst) { d.ready(); d.flush(); }
    d.restoreSelection(selectedState(12, 72, 127));
    if (!readyFirst) { d.ready(); d.flush(); }
    assert.deepEqual(d.midi, [0x90, 60, 88, ...noteOff(60)]);
    assert.equal(d.pending, 0);
    assert.deepEqual(d.snapshot(), { velocity: 44, length: 80, selection: selectedState(12, 72, 127) });
    d.advance(2000); assert.equal(d.midi.length, 6);
    d.click("play");
    assert.deepEqual(d.midi.slice(-9), [12, 72, 127].flatMap((pitch) => [0x90, pitch, 44]));
  }
});

test("device/rack disable and transport stop release only generated notes without erasing remembered keys", () => {
  for (const stop of [
    (d) => d.emit("device-ready", 1, 0),
    (d) => d.emit("active-observer", 0, 0),
    (d) => d.emit("transport-observer", 0, 0),
  ]) {
    const d = device({ selection: selectedState(60, 67) }, { active: 1, transport: 1 }); d.ready(); d.flush();
    d.click("play"); stop(d);
    assert.deepEqual(d.midi, [...noteOn(60, 67), ...noteOff(60, 67)]);
    assert.deepEqual(d.state(), selectedState(60, 67)); assert.equal(d.pending, 0);
    d.advance(1000); assert.equal(d.midi.length, 12);
  }
  const d = device({ selection: selectedState(60) }, { active: 0, transport: 0 }); d.ready(); d.flush();
  d.click("play"); d.emit("device-ready", 1, 1); d.click("play");
  assert.deepEqual(d.midi, [], "local enable cannot override an inactive parent rack");
  d.send(0x90, 61, 90); assert.deepEqual(d.midi, [0x90, 61, 90]);
  assert.deepEqual(d.state(), selectedState(60), "inactive passthrough must not mutate memory");
  d.emit("active-observer", 0, 1); d.click("play");
  assert.deepEqual(d.midi.slice(-3), noteOn(60), "PLAY works while transport is stopped");
});

test("serialized running-status input remains correct around generated MIDI and never feeds auditions back to memory", () => {
  const d = device({ selection: selectedState(60), length: 10 }); d.ready(); d.flush();
  d.send(0x92, 67, 90, 68); // Next source Note On is incomplete when PLAY inserts channel-1 traffic.
  d.click("play"); d.send(91); d.advance(10); d.send(69, 92);
  assert.deepEqual(d.midi, [0x92, 67, 90, ...noteOn(60, 67), 0x92, 68, 91, ...noteOff(60, 67), 0x92, 69, 92]);
  assert.deepEqual(d.state(), selectedState(60, 67, 68, 69));
  assert.deepEqual(d.displayMessages.filter((value) => Array.isArray(value) && value[0] === "remember"),
    [["remember", 67], ["remember", 68], ["remember", 69]], "generated notes must not return to the recording inlet");
});

function overlaps(a, b) {
  const [ax, ay, aw, ah] = a.presentation_rect, [bx, by, bw, bh] = b.presentation_rect;
  return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
}
function luminance(color) {
  return color.slice(0, 3).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

test("fields and actions share one strip aligned to the two-row keyboard", () => {
  const { ui } = device();
  const [x, y, width, height] = boxes.get("piano").presentation_rect;
  assert.deepEqual([width, height], [ui.W, ui.H]);
  assert.equal(x, layout.margin);
  assert.equal(x + width, patcher.devicewidth - layout.margin);
  assert.equal(y, layout.margin + layout.buttonHeight + layout.controlGap);
  assert.equal(ui.ROW_Y[1] - ui.KEY_HEIGHT, layout.controlGap);
  for (const id of [...controls, "play", "clear"]) {
    const [left, top, , h] = boxes.get(id).presentation_rect;
    assert.equal(top, layout.margin);
    assert.equal(h, layout.buttonHeight);
    if (controls.includes(id)) {
      const label = boxes.get(`${id}-label`);
      const [lx, ly, lw, lh] = label.presentation_rect;
      assert.equal(label.fontsize, font.label.fontsize);
      assert.equal(lx + lw + layout.grid, left);
      assert.equal(ly + lh / 2, top + h / 2);
    }
  }
  const [cx, , cw] = boxes.get("clear").presentation_rect;
  assert.equal(cx + cw, x + width);
});

test("all UI fits Live's 169-pixel device view with readable action controls and an unobscured interactive piano", () => {
  const presentation = [...boxes.values()].filter((box) => box.presentation);
  for (const box of presentation) {
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= patcher.devicewidth && y + height <= 169, box.id);
  }
  const foreground = presentation.filter((box) => box.maxclass !== "panel");
  for (let i = 0; i < foreground.length; i++) for (let j = i + 1; j < foreground.length; j++)
    assert.ok(!overlaps(foreground[i], foreground[j]), `${foreground[i].id} must not overlap ${foreground[j].id}`);
  const piano = boxes.get("piano");
  assert.equal(piano.ignoreclick, 0); assert.notEqual(piano.hidden, 1);
  for (const panel of presentation.filter((box) => box.maxclass === "panel"))
    assert.ok(!overlaps(panel, piano), `${panel.id} cannot cover the piano canvas`);
  for (const id of ["play", "clear"]) {
    const button = boxes.get(id);
    assert.equal(button.active, 1);
    const a = luminance(button.activetextcolor), b = luminance(button.activebgcolor);
    assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${id} needs readable resting text`);
  }
});
