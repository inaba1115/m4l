import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(await readFile(new URL("../../source/Exp-Dist-Trigger.maxpat", import.meta.url)));
const source = await readFile(new URL("../../javascript/exp.dist.trigger.js", import.meta.url), "utf8");
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const controls = ["unit_time", "events", "pitch", "velocity", "length"];

// Run the real engine and patchlines with simulated Max controls and Tasks.
// https://docs.cycling74.com/reference/live.text/
// Live must still verify native latching, rendering, recall and timing.
function messageGraph(restored = {}, host = { active: 1, transport: 0 }) {
  const parameters = new Map(controls.map((id) => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const engine = [], midi = [], status = [], trace = [], deferred = [], queue = [];
  const labels = new Map(), bindings = new Map(), pressed = new Set();
  let now = 0, sequence = 0;
  let runState = boxes.get("run").saved_attribute_attributes.valueof.parameter_initial[0];
  class Task {
    constructor(callback, receiver) { this.callback = callback; this.receiver = receiver; this.valid = true; }
    schedule(delay) {
      assert.ok(this.valid && Number.isFinite(delay) && delay > 0);
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    cancel() {
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].task === this) queue.splice(i, 1);
    }
    freepeer() { this.cancel(); this.valid = false; }
  }
  const math = Object.create(Math);
  math.random = () => 1 - Math.exp(-1); // One mean wait, deterministically.
  const context = vm.createContext({
    Math: math, Task, arrayfromargs: (args) => Array.from(args),
    outlet(port, value) {
      const local = Array.isArray(value) ? Array.from(value) : value;
      if (port === 1) status.push(local);
      emit("engine", port, local);
    },
  });
  vm.runInContext(source, context, { filename: "exp.dist.trigger.js" });
  function emit(id, port, value) {
    for (const line of lines.filter((line) => line.source[0] === id && line.source[1] === port)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))) receive(...line.destination, value);
  }
  function receive(id, inlet, value) {
    const box = boxes.get(id);
    trace.push({ id, inlet, value });
    if (id === "engine") {
      engine.push(value);
      if (typeof value === "number") context.msg_int(value);
      else {
        assert.ok(Array.isArray(value), "engine messages must retain their selector");
        assert.equal(typeof context[value[0]], "function", `unknown engine message: ${value[0]}`);
        context[value[0]](...value.slice(1));
      }
    } else if (box.text === "midiout") midi.push(value);
    else if (box.maxclass === "live.numbox") {
      if (Array.isArray(value)) {
        assert.deepEqual(value, ["outputvalue"], "recall must output the current saved value without resetting it");
      } else {
        assert.equal(typeof value, "number");
        parameters.set(id, value);
      }
      emit(id, 0, parameters.get(id));
    } else if (box.maxclass === "live.text" && box.mode === 1) {
      assert.equal(id, "run");
      if (Array.isArray(value) && value[0] === "set") {
        runState = value[1] === 0 ? 0 : 1;
        return; // Silent feedback must never toggle the engine again.
      }
      assert.ok(value === "bang" || value === 0 || value === 1);
      runState = value === "bang" ? 1 - runState : value;
      emit(id, 1, runState ? box.texton : box.text);
      emit(id, 0, runState);
    } else if (box.maxclass === "live.text") {
      assert.equal(id, "panic-button");
      assert.equal(box.mode, 0);
      emit(id, 0, "bang");
    } else if (box.maxclass === "comment") {
      assert.ok(Array.isArray(value) && value[0] === "set", `${id} requires a silent label update`);
      labels.set(id, value.slice(1));
    } else if (box.maxclass === "message") emit(id, 0, /^-?\d+(?:\.\d+)?$/.test(box.text) ? Number(box.text) : [box.text]);
    else if (box.text === "deferlow") deferred.push(() => emit(id, 0, value));
    else if (box.text === "sel 0") emit(id, value === 0 ? 0 : 1, value === 0 ? "bang" : value);
    else if (box.text.startsWith("t ")) {
      const tokens = box.text.split(" ").slice(1);
      for (let port = tokens.length - 1; port >= 0; port--) {
        assert.equal(tokens[port], "b");
        emit(id, port, "bang");
      }
    } else if (box.text.startsWith("prepend ")) {
      emit(id, 0, [box.text.slice(8), ...(Array.isArray(value) ? value : [value])]);
    } else if (box.text.startsWith("route ")) {
      const selectors = box.text.split(" ").slice(1);
      const port = Array.isArray(value) ? selectors.indexOf(value[0]) : -1;
      if (port === -1) emit(id, selectors.length, value);
      else emit(id, port, value.length === 2 ? value[1] : value.slice(1));
    } else if (box.text === "expr 1. / $f1") emit(id, 0, 1 / value);
    else if (box.text === "sprintf %.4g") {
      assert.equal(typeof value, "number");
      // Numeric formatting details are Max-owned; retain the four-significant-
      // digit value while checking which branch and units reach each readout.
      emit(id, 0, String(Number(value.toPrecision(4))));
    } else if (box.text.startsWith("live.path ")) {
      assert.equal(value, "bang");
      const path = box.text.slice(10);
      assert.ok(path === "this_device" || path === "live_set");
      emit(id, 0, ["id", path === "this_device" ? 101 : 102]);
    } else if (box.text.startsWith("live.observer ")) {
      assert.equal(inlet, 1, "observer IDs must bind through the right inlet");
      const property = box.text.slice(14);
      assert.deepEqual(value, ["id", property === "is_active" ? 101 : 102]);
      bindings.set(id, property);
      emit(id, 0, property === "is_active" ? host.active : host.transport);
    } else throw new Error(`Unsupported graph node ${id}: ${box.text}`);
  }
  function mouseDown(id) {
    const box = boxes.get(id);
    assert.equal(box.maxclass, "live.text");
    assert.equal(box.mode, 1);
    if (box.active === 0 || box.ignoreclick === 1) return;
    assert.ok(!pressed.has(id), "a mouse-down must be paired with a mouse-up");
    pressed.add(id);
    if (box.outputmode === 0) receive(id, 0, "bang");
  }
  function mouseUp(id) {
    if (!pressed.delete(id)) return;
    if (boxes.get(id).outputmode === 1) receive(id, 0, "bang");
  }
  return { parameters, engine, midi, status, trace, labels, bindings, context, emit, mouseDown, mouseUp,
    click(id = "run") { mouseDown(id); mouseUp(id); },
    input: (id, value) => receive(id, 0, value),
    ready: () => emit("device-ready", 0, "bang"),
    flush: () => { while (deferred.length) deferred.shift()(); },
    advance(milliseconds) {
      const end = now + milliseconds;
      let callbacks = 0;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        const next = queue.shift();
        now = next.at;
        assert.ok(++callbacks < 10000, "patch must not produce an unbounded task loop");
        next.task.callback.call(next.task.receiver);
      }
      now = end;
    },
    get runState() { return runState; },
    get runLabel() { return runState ? boxes.get("run").texton : boxes.get("run").text; },
    get runBackground() {
      const box = boxes.get("run");
      return runState ? box.activebgoncolor : box.activebgcolor;
    },
    get pending() { return queue.length; },
  };
}

test("Exp Dist Trigger is a named MIDI Effect with valid MIDI-only ports and packaged JS", () => {
  const spec = devices.find(({ name }) => name === "Exp Dist Trigger");
  assert.deepEqual(spec, { name: "Exp Dist Trigger", source: "Exp-Dist-Trigger.maxpat", type: "mmmm", kind: "MIDI Effect" });
  assert.equal(patcher.project.name, spec.name);
  assert.equal(patcher.project.amxdtype, Buffer.from(spec.type).readUInt32BE());
  assert.equal(boxes.get("midi-in").text, "midiin");
  assert.equal(boxes.get("engine").text, "js exp.dist.trigger.js");
  assert.equal(boxes.get("midi-out").text, "midiout");
  assert.equal(boxes.get("engine").numoutlets, 2);
  assert.equal(patcher.dependency_cache.find(({ name }) => name === "exp.dist.trigger.js").patcherrelativepath, "../javascript");
  assert.equal(boxes.size, patcher.boxes.length);
  for (const line of lines) {
    const from = boxes.get(line.source[0]), to = boxes.get(line.destination[0]);
    assert.ok(from && to);
    assert.ok(line.source[1] >= 0 && line.source[1] < from.numoutlets, from.id);
    assert.ok(line.destination[1] >= 0 && line.destination[1] < to.numinlets, to.id);
  }
  for (const box of boxes.values()) assert.doesNotMatch(box.text ?? "", /\b(?:plugin|plugout|gen)~/);
});

test("five native parameters save the approved defaults, ranges and pitch display; RUN and PANIC do not save", () => {
  const ranges = [[0.1, 120, 10], [0.1, 128, 10], [0, 127, 60], [1, 127, 100], [1, 10000, 250]];
  controls.forEach((id, index) => {
    const box = boxes.get(id), attr = box.saved_attribute_attributes.valueof;
    assert.equal(box.maxclass, "live.numbox");
    assert.equal(box.parameter_enable, 1);
    assert.ok(box.varname);
    assert.notEqual(attr.parameter_invisible, 1);
    assert.equal(attr.parameter_initial_enable, 1);
    assert.equal(attr.parameter_defer, 1);
    assert.deepEqual([attr.parameter_mmin, attr.parameter_mmax, attr.parameter_initial[0]], ranges[index]);
    assert.deepEqual(patcher.parameters[id], [attr.parameter_longname, attr.parameter_shortname, 0]);
  });
  assert.equal(boxes.get("pitch").saved_attribute_attributes.valueof.parameter_unitstyle, 8);
  assert.equal(boxes.get("pitch").saved_attribute_attributes.valueof.parameter_type, 1);
  assert.equal(boxes.get("velocity").saved_attribute_attributes.valueof.parameter_type, 1);
  for (const id of ["unit_time", "events", "length"]) assert.equal(boxes.get(id).saved_attribute_attributes.valueof.parameter_type, 0);
  assert.deepEqual(patcher.parameters.parameterbanks[0].parameters, [...controls, "-", "-", "-"]);
  const panic = boxes.get("panic-button");
  assert.equal(panic.parameter_enable, 0);
  assert.equal(panic.parameter_mappable, 0);
  assert.ok(!patcher.parameters[panic.id]);
  const run = boxes.get("run");
  assert.equal(run.parameter_enable, 1);
  assert.equal(run.parameter_mappable, 0);
  const attr = run.saved_attribute_attributes.valueof;
  assert.equal(attr.parameter_invisible, 2, "Hidden excludes RUN from save and recall");
  assert.equal(attr.parameter_type, 2);
  assert.deepEqual(attr.parameter_enum, ["Off", "On"]);
  assert.deepEqual([attr.parameter_mmin, attr.parameter_mmax], [0, 1]);
  assert.equal(attr.parameter_initial_enable, 1);
  assert.deepEqual(attr.parameter_initial, [0]);
  assert.deepEqual(patcher.parameters.run, [attr.parameter_longname, attr.parameter_shortname, 0]);
});

test("RUN uses a live.text toggle with a dark OFF state and a cyan ON state", () => {
  const run = boxes.get("run");
  assert.equal(run.maxclass, "live.text");
  assert.equal(run.mode, 1);
  assert.equal(run.outputmode, 1);
  assert.equal(run.numoutlets, 2);
  assert.deepEqual(run.outlettype, ["", ""]);
  assert.equal(run.text, "RUN OFF");
  assert.equal(run.texton, "RUN ON");
  assert.equal(run.appearance, 0);
  assert.deepEqual(run.bordercolor, palette.border);
  assert.deepEqual(run.focusbordercolor, palette.accent);
  assert.deepEqual(run.activebgcolor, palette.surface);
  assert.deepEqual(run.activebgoncolor, palette.accent);
  assert.deepEqual(run.activetextcolor, palette.text);
  assert.deepEqual(run.activetextoncolor, palette.background);
  assert.deepEqual(lines.filter((line) => line.source[0] === "run").map((line) => [line.source, line.destination]),
    [[["run", 0], ["run-message", 0]]], "only the numeric outlet may start or stop the engine");
  assert.equal(boxes.get("panic-button").maxclass, "live.text");
  assert.equal(boxes.get("panic-button").mode, 0);
});

test("deferred ready resets RUN, recalls five saved values with outputvalue, then binds host observers", () => {
  const saved = { unit_time: 20, events: 5, pitch: 67, velocity: 88, length: 500 };
  const graph = messageGraph(saved);
  graph.ready();
  assert.deepEqual(graph.engine, [], "ready must defer until host parameter restoration has completed");
  graph.flush();
  assert.deepEqual(graph.engine, [["reset"], ...Object.entries(saved), ["active", 1], ["transport", 0]]);
  assert.deepEqual([...graph.bindings.values()], ["is_active", "is_playing"]);
  assert.deepEqual(graph.trace.filter(({ id }) => controls.includes(id)).map(({ value }) => value), controls.map(() => ["outputvalue"]));
  assert.ok(graph.trace.filter(({ id }) => id === "run").every(({ value }) => Array.isArray(value) && value[0] === "set"));
  assert.equal(graph.runState, 0);
  assert.equal(graph.pending, 0);
  assert.equal(graph.context._unitTime, 20);
  assert.equal(graph.context._events, 5);
  assert.equal(graph.context._pitch, 67);
  assert.equal(graph.context._velocity, 88);
  assert.equal(graph.context._length, 500);
  assert.deepEqual(graph.labels.get("rate-readout"), ["0.25"]);
  assert.deepEqual(graph.labels.get("mean-readout"), ["4"]);
});

test("recall while waiting silently clears RUN and the next click starts a fresh wait", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush();
  graph.click(); graph.advance(500);
  assert.equal(graph.runLabel, "RUN ON");
  graph.engine.length = 0;
  graph.ready(); graph.flush();
  assert.equal(graph.runLabel, "RUN OFF");
  assert.deepEqual(graph.runBackground, palette.surface);
  assert.equal(graph.pending, 0);
  assert.ok(!graph.engine.some(([selector]) => selector === "run"));
  graph.advance(1500);
  assert.deepEqual(graph.midi, []);
  graph.click();
  assert.equal(graph.runLabel, "RUN ON");
  assert.equal(graph.pending, 1);
  graph.click();
  assert.equal(graph.pending, 0);
});

test("preset reinitialization releases a running note and preserves recalled numeric settings without toggling RUN", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush();
  graph.input("run", 1); graph.advance(1001);
  assert.deepEqual(graph.midi, [144, 60, 100]);
  const saved = { unit_time: 12, events: 24, pitch: 48, velocity: 71, length: 80 };
  for (const [id, value] of Object.entries(saved)) graph.parameters.set(id, value);
  graph.engine.length = 0;
  graph.ready(); graph.flush();
  assert.deepEqual(graph.engine.slice(0, 6), [["reset"], ...Object.entries(saved)]);
  assert.deepEqual(graph.midi, [144, 60, 100, 128, 60, 0]);
  assert.deepEqual(Object.fromEntries(graph.parameters), saved);
  assert.equal(graph.runState, 0);
  assert.equal(graph.pending, 0);
  assert.ok(!graph.engine.some((value) => Array.isArray(value) && value[0] === "run"));
});

test("native parameter edits reach the actual engine, and rate/reciprocal mean reach their own readouts", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush();
  for (const [id, value] of [["unit_time", 2.5], ["events", 10.5], ["pitch", 72], ["velocity", 127], ["length", 125.5]]) {
    graph.input(id, value);
    assert.deepEqual(graph.engine.at(-1), [id, value]);
  }
  assert.equal(graph.context._unitTime, 2.5);
  assert.equal(graph.context._events, 10.5);
  assert.equal(graph.context._pitch, 72);
  assert.equal(graph.context._velocity, 127);
  assert.equal(graph.context._length, 125.5);
  assert.deepEqual(graph.labels.get("rate-readout"), ["4.2"]);
  assert.deepEqual(graph.labels.get("mean-readout"), ["0.2381"]);
  assert.equal(boxes.get("rate-unit").text, "events / s");
  assert.equal(boxes.get("mean-unit").text, "s");
  for (const id of ["rate-unit", "mean-unit"]) assert.ok(!lines.some((line) => line.destination[0] === id));
});

test("RUN reaches the scheduler and engine feedback silently updates live.text state without a loop", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush(); graph.engine.length = 0;
  graph.input("run", 1);
  assert.deepEqual(graph.engine, [["run", 1]]);
  assert.equal(graph.runState, 1);
  assert.equal(graph.pending, 1);
  graph.advance(1001);
  assert.deepEqual(graph.midi, [144, 60, 100]);
  graph.input("run", 0);
  assert.deepEqual(graph.engine, [["run", 1], ["run", 0]]);
  assert.deepEqual(graph.midi, [144, 60, 100, 128, 60, 0]);
  assert.equal(graph.runState, 0);
  assert.equal(graph.pending, 0);
  graph.emit("engine", 1, ["run", 1]);
  graph.emit("engine", 1, ["run", 0]);
  assert.equal(graph.engine.length, 2, "status messages must not feed back into the engine");
  assert.equal(graph.runState, 0);
});

test("two complete RUN click cycles start and stop while waiting and sounding, with no MIDI after stop", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush(); graph.engine.length = 0;
  for (const wait of [500, 1001]) {
    const beforeStart = graph.engine.length;
    graph.mouseDown("run");
    assert.equal(graph.engine.length, beforeStart, "mouse-down must not emit with outputmode 1");
    graph.mouseUp("run");
    assert.deepEqual(graph.engine.slice(beforeStart), [["run", 1]]);
    assert.equal(graph.runState, 1);
    assert.equal(graph.runLabel, "RUN ON");
    assert.deepEqual(graph.runBackground, palette.accent);
    assert.equal(graph.pending, 1);
    graph.advance(wait);
    assert.equal(graph.runLabel, "RUN ON");
    assert.deepEqual(graph.runBackground, palette.accent);
    const beforeStop = graph.engine.length;
    graph.mouseDown("run");
    assert.equal(graph.engine.length, beforeStop);
    graph.mouseUp("run");
    assert.deepEqual(graph.engine.slice(beforeStop), [["run", 0]]);
    assert.equal(graph.runState, 0);
    assert.equal(graph.runLabel, "RUN OFF");
    assert.deepEqual(graph.runBackground, palette.surface);
    assert.equal(graph.pending, 0);
    const stoppedMidi = [...graph.midi];
    graph.advance(10000);
    assert.deepEqual(graph.midi, stoppedMidi, "stale callbacks cannot emit MIDI after the second click");
  }
  assert.deepEqual(graph.engine, [["run", 1], ["run", 0], ["run", 1], ["run", 0]]);
  assert.deepEqual(graph.midi, [144, 60, 100, 128, 60, 0], "only the sounding cycle produces a complete note");
});

test("editing numeric parameters during generation retains RUN state and the next click still stops", () => {
  const graph = messageGraph();
  graph.ready(); graph.flush(); graph.click();
  const runMessagesBeforeEdits = graph.engine.filter((value) => value[0] === "run").length;
  for (const [id, value] of [["unit_time", 8], ["events", 16], ["pitch", 72], ["velocity", 90], ["length", 500]]) {
    graph.input(id, value);
    assert.equal(graph.runState, 1, id);
    assert.equal(graph.runLabel, "RUN ON", id);
    assert.equal(graph.context._run, true, id);
  }
  assert.equal(graph.engine.filter((value) => value[0] === "run").length, runMessagesBeforeEdits);
  graph.advance(501);
  assert.deepEqual(graph.midi, [144, 72, 90]);
  graph.click();
  assert.equal(graph.runLabel, "RUN OFF");
  assert.equal(graph.context._run, false);
  assert.equal(graph.pending, 0);
  assert.deepEqual(graph.midi, [144, 72, 90, 128, 72, 0]);
  graph.advance(10000);
  assert.equal(graph.midi.length, 6);
});

test("device/rack deactivation, transport stop and momentary PANIC close the generated gate through real patchlines", () => {
  for (const stop of [
    (graph) => graph.emit("device-ready", 1, 0),
    (graph) => graph.emit("active-observer", 0, 0),
    (graph) => graph.emit("transport-observer", 0, 0),
    (graph) => graph.input("panic-button", "bang"),
  ]) {
    const graph = messageGraph({}, { active: 1, transport: 1 });
    graph.ready(); graph.flush();
    graph.click(); graph.advance(1001);
    stop(graph);
    assert.deepEqual(graph.midi, [144, 60, 100, 128, 60, 0]);
    assert.equal(graph.runState, 0);
    assert.equal(graph.pending, 0);
    graph.advance(10000);
    assert.equal(graph.midi.length, 6, "stopped callbacks must not restart generation");
    assert.equal(graph.runLabel, "RUN OFF");
    graph.emit("active-observer", 0, 1);
    graph.click();
    assert.equal(graph.runLabel, "RUN ON", "first fresh click after lifecycle stop must start, not toggle an obsolete UI state");
    assert.equal(graph.pending, 1);
    graph.advance(1001);
    assert.deepEqual(graph.midi.slice(-3), [144, 60, 100]);
    graph.click();
    assert.equal(graph.runLabel, "RUN OFF");
    assert.equal(graph.pending, 0);
    assert.deepEqual(graph.midi.slice(-3), [128, 60, 0]);
  }
  const graph = messageGraph({}, { active: 0, transport: 0 });
  graph.ready(); graph.flush(); graph.input("run", 1);
  assert.equal(graph.runState, 0, "inactive device must reject RUN and reflect that state in native UI");
  assert.equal(graph.pending, 0);
  const messagesBeforeLocalEnable = graph.engine.length;
  graph.emit("device-ready", 1, 1);
  assert.equal(graph.engine.length, messagesBeforeLocalEnable, "local enable must not override an inactive parent rack");
  graph.input("run", 1);
  assert.equal(graph.runState, 0);
  assert.equal(graph.pending, 0);
  graph.emit("active-observer", 0, 1); graph.input("run", 1);
  assert.equal(graph.pending, 1, "RUN can start while the host transport is stopped");
  graph.emit("device-ready", 1, 0);
  assert.equal(graph.pending, 0, "local disable stops immediately");
  assert.equal(graph.runState, 0);
  graph.emit("device-ready", 1, 1); graph.input("run", 1);
  assert.equal(graph.pending, 0, "only a new effective is_active observation can authorize reactivation");
  graph.emit("active-observer", 0, 1); graph.input("run", 1);
  assert.equal(graph.pending, 1);
});

test("raw input MIDI has exactly one route through the real engine and stays available with generation stopped", () => {
  const graph = messageGraph();
  const bytes = [0x90, 60, 100, 0xb0, 64, 127, 0xe0, 0, 64, 0x80, 60, 0, 0xf8];
  for (const byte of bytes) graph.emit("midi-in", 0, byte);
  assert.deepEqual(graph.engine, bytes);
  assert.deepEqual(graph.midi, bytes);
  assert.equal(lines.filter((line) => line.source[0] === "midi-in").length, 1);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["engine", 0]]);
});

test("inputs and derived readouts occupy separate rows below RUN and PANIC", () => {
  const rect = id => boxes.get(id).presentation_rect;
  const [px, py, pw, ph] = rect("panic-button");
  assert.deepEqual([px + pw, py, ph], [patcher.devicewidth - layout.margin, layout.margin, layout.buttonHeight]);
  assert.deepEqual(rect("run"), [px - pw - layout.controlGap, py, pw, ph]);
  const divider = rect("footer-rule")[1];
  let next = layout.margin;
  for (const id of controls) {
    const [x, y, w, h] = rect(id);
    assert.equal(x, next);
    assert.equal(y, rect("unit_time")[1]);
    assert.equal(h, layout.fieldHeight.large);
    assert.equal(boxes.get(id).fontsize, font.value.fontsize);
    assert.deepEqual(rect(id + "-label"), [x, y - layout.grid - 16, w, 16]);
    assert(y + h < divider);
    next = x + w + (id === "events" ? layout.sectionGap : layout.controlGap);
  }
  assert.equal(next - layout.controlGap, patcher.devicewidth - layout.margin);
  for (const id of ["rate-readout", "mean-readout"]) {
    const value = boxes.get(id);
    assert.equal(value.maxclass, "comment");
    assert.equal(value.ignoreclick, 1);
    assert.notEqual(value.parameter_enable, 1);
    assert.deepEqual(value.textcolor, palette.accent);
    assert(rect(id)[1] > divider);
  }
});

test("PANIC while waiting or sounding leaves the upstream note alone", () => {
  for (const elapsed of [500, 1001]) {
    const graph = messageGraph();
    graph.ready(); graph.flush();
    const on = [145, 71, 110], off = [129, 71, 42];
    for (const byte of on) graph.emit("midi-in", 0, byte);
    graph.click(); graph.advance(elapsed);
    assert.equal(graph.runLabel, "RUN ON");
    graph.input("panic-button", "bang");
    assert.equal(graph.runLabel, "RUN OFF");
    assert.equal(graph.pending, 0);
    graph.advance(10000);
    for (const byte of off) graph.emit("midi-in", 0, byte);
    const generated = elapsed === 500 ? [] : [144, 60, 100, 128, 60, 0];
    assert.deepEqual(graph.midi, [...on, ...generated, ...off]);
  }
});

test("560 by 169 presentation keeps controls and labels separate, with high-contrast OFF/ON button text", () => {
  assert.equal(patcher.devicewidth, 560);
  const presentation = [...boxes.values()].filter((box) => box.presentation);
  assert.deepEqual(boxes.get("background").presentation_rect, [0, 0, 560, 169]);
  for (const box of presentation) {
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, box.id);
    assert.ok(x + width <= 560 && y + height <= 169, box.id);
  }
  const foreground = presentation.filter((box) => box.id !== "background");
  for (let i = 0; i < foreground.length; i++) for (let j = i + 1; j < foreground.length; j++) {
    const a = foreground[i], b = foreground[j];
    const [ax, ay, aw, ah] = a.presentation_rect, [bx, by, bw, bh] = b.presentation_rect;
    assert.ok(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay,
      `${a.id} must not overlap ${b.id}`);
  }
  const luminance = (color) => color.slice(0, 3).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
  for (const [id, state, textAttribute, backgroundAttribute] of [
    ["run", "OFF", "activetextcolor", "activebgcolor"],
    ["run", "ON", "activetextoncolor", "activebgoncolor"],
    ["panic-button", "OFF", "activetextcolor", "activebgcolor"],
  ]) {
    const box = boxes.get(id);
    assert.equal(box.active, 1);
    assert.ok(Array.isArray(box[textAttribute]), `${id} must provide its documented ${state} text attribute`);
    assert.ok(Array.isArray(box[backgroundAttribute]));
    const text = luminance(box[textAttribute]), background = luminance(box[backgroundAttribute]);
    assert.ok((Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05) >= 4.5, `${id} ${state}`);
  }
});
