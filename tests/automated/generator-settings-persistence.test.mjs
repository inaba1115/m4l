import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const root = new URL("../../", import.meta.url);
const uiSource = readFileSync(new URL("jsui/polaris.modal.ui.js", root), "utf8");
const modelSource = readFileSync(new URL("javascript/polaris.poles.js", root), "utf8");
const patcher = JSON.parse(readFileSync(new URL("source/Polaris-Modal.maxpat", root), "utf8")).patcher;
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const defaults = [1, 0, 8, 5, 2, 48, 0, 3, 48];
const plain = (value) => JSON.parse(JSON.stringify(value));
const settings = (ui) => [1, ui.generator, ui.generateCount, ui.circleCount,
  ui.circleLinkMode, ui.rootMidi, ui.scaleIndex, ui.octaveRange, ui.keyboardBase];

function devicePatcher() {
  const bytes = readFileSync(new URL("devices/Polaris Modal.amxd", root));
  for (let offset = 0; offset + 8 <= bytes.length;) {
    const tag = bytes.toString("ascii", offset, offset + 4);
    const length = bytes.readUInt32LE(offset + 4);
    const end = offset + 8 + length;
    assert(end <= bytes.length, "AMXD chunk must fit inside the container");
    if (tag === "ptch") return JSON.parse(bytes.toString("utf8", offset + 8, end).replace(/\0$/, "")).patcher;
    offset = end;
  }
  assert.fail("AMXD must contain a patcher chunk");
}

// Follow the actual patchlines. The unbound pattr model implements thru 2:
// inlet lists are captured silently; explicit bang and host recall output the
// stored list. Save reads this captured parameter, not a UI serializer. This
// exercises JS/patch contracts, without claiming to execute Ableton's host.
function device() {
  const stored = new Map([
    ["generator-settings-state", plain(boxes.get("generator-settings-state")?.restore ?? defaults)],
    ["linear-range-state", plain(boxes.get("linear-range-state")?.restore ?? [1, 220, 1760])],
  ]);
  const writes = new Map([...stored.keys()].map((id) => [id, 0]));
  let notifications = 0;
  let deliveries = 0;
  const packets = [];
  const ui = vm.createContext({
    mgraphics: { init() {}, redraw() {} },
    box: { rect: [0, 0, 720, 169] },
    outlet(port, ...message) {
      const atoms = message.length === 1 && Array.isArray(message[0]) ? message[0] : message;
      packets.push(plain([port, ...atoms]));
      if (port === 4 || port === 5) forward("pole-editor", port, atoms);
    },
    notifyclients() { notifications++; },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });

  function forward(source, port, atoms) {
    for (const { destination: [target, inlet] } of lines.filter((line) => line.source[0] === source && line.source[1] === port)) {
      receive(target, inlet, atoms);
    }
  }
  function receive(target, inlet, atoms) {
    assert(++deliveries < 1000, "state routing must not echo indefinitely");
    assert.equal(inlet, 0);
    if (target === "pole-editor") {
      assert(["generatorsettings", "linearrange", "samplerate", "bang"].includes(atoms[0]), `unexpected editor message ${atoms[0]}`);
      ui[atoms[0]](...atoms.slice(1));
      return;
    }
    const object = boxes.get(target);
    assert(object, `missing routing object ${target}`);
    if (stored.has(target)) {
      assert.equal(object.saved_object_attributes?.thru, 2);
      if (atoms.length === 1 && atoms[0] === "bang") forward(target, 0, stored.get(target));
      else { stored.set(target, plain(atoms)); writes.set(target, writes.get(target) + 1); }
    } else if (object.text?.startsWith("prepend ")) {
      forward(target, 0, [...object.text.slice(8).split(/\s+/), ...atoms]);
    } else if (object.text === "t b b") {
      forward(target, 1, ["bang"]);
      forward(target, 0, ["bang"]);
    } else assert.fail(`unexpected state routing through ${target}: ${object.text}`);
  }
  return {
    ui, packets,
    get notifications() { return notifications; },
    get writes() { return writes.get("generator-settings-state"); },
    get rangeWrites() { return writes.get("linear-range-state"); },
    get settingsPackets() { return packets.filter(([port]) => port === 5); },
    get dsp() { return packets.filter(([port]) => port < 3); },
    save() { return plain(stored.get("generator-settings-state")); },
    saveRange() { return plain(stored.get("linear-range-state")); },
    empty() { packets.length = 0; },
    restore(payload, output = true, id = "generator-settings-state") {
      stored.set(id, plain(payload));
      if (output) forward(id, 0, stored.get(id));
    },
    sampleRate(value) { forward("dsp-state", 1, [value]); },
    ready() { forward("init-order", 0, ["bang"]); },
    point(id, side) {
      ui.buildControls();
      const c = ui.controls.find((item) => item.id === id);
      assert(c, `missing control ${id}`);
      return { x: side === "+" ? c.x + c.w - 5 : side === "-" ? c.x + 5 : c.x + c.w / 2,
        y: c.y + c.h / 2 };
    },
    click(id, side) {
      const p = this.point(id, side);
      ui.onclick(p.x, p.y, 1, 0, 0, 0, 0, 0);
      return p;
    },
    dragTo(point, delta, pressed = true, shift = false) {
      ui.ondrag(point.x, point.y - delta, Number(pressed), 0, Number(shift), 0, 0, 0);
    },
  };
}

test("source and shipped AMXD register an independent Generator Settings Blob and restore it before final refresh", () => {
  for (const p of [patcher, devicePatcher()]) {
    const objects = new Map(p.boxes.map(({ box }) => [box.id, box]));
    const state = objects.get("generator-settings-state");
    assert(state);
    assert.equal(state.text, "pattr GeneratorSettings");
    assert.equal(state.varname, "GeneratorSettings");
    assert.equal(state.saved_object_attributes?.parameter_enable, 1);
    assert.equal(state.saved_object_attributes?.parameter_mappable, 0);
    assert.equal(state.saved_object_attributes?.thru, 2);
    assert.deepEqual(state.restore, defaults);
    const parameter = state.saved_attribute_attributes?.valueof;
    assert.equal(parameter?.parameter_type, 3);
    assert.equal(parameter?.parameter_invisible, 1);
    assert.equal(parameter?.parameter_initial_enable, 0);
    assert.deepEqual(p.parameters[state.id], [parameter.parameter_longname, parameter.parameter_shortname, 0]);
    assert(!Object.values(p.parameters.parameterbanks).some((bank) => bank.parameters.includes(state.id)));
    assert.equal(objects.get("pole-editor").numoutlets, 6);
    assert.equal(objects.get("generator-settings-restore").text, "prepend generatorsettings");
    assert.equal(objects.get("generator-settings-ready").text, "t b b");
    const wires = p.lines.map(({ patchline }) => JSON.stringify([patchline.source, patchline.destination]));
    for (const edge of [
      [["pole-editor", 5], [state.id, 0]],
      [[state.id, 0], ["generator-settings-restore", 0]],
      [["generator-settings-restore", 0], ["pole-editor", 0]],
      [["init-order", 0], ["linear-range-ready", 0]],
      [["linear-range-ready", 1], ["linear-range-state", 0]],
      [["linear-range-ready", 0], ["generator-settings-ready", 0]],
      [["generator-settings-ready", 1], [state.id, 0]],
      [["generator-settings-ready", 0], ["pole-editor", 0]],
      [["init-order", 7], ["dsp-state", 0]],
    ]) assert(wires.includes(JSON.stringify(edge)), `missing state wire ${JSON.stringify(edge)}`);
    assert(!wires.includes(JSON.stringify([["linear-range-ready", 0], ["pole-editor", 0]])), "final bang must follow both state restores");
  }
  assert.equal(device().ui.outlets, 6);
});

test("all Generator settings save from real controls without GEN and recall without changing sound or poles", () => {
  const d = device();
  d.sampleRate(48000);
  d.empty();
  const layout = plain(d.ui.getvalueof());
  const edits = [
    ["count", "+"], ["generator"], ["count", "+"], ["keyboardbase", "+"],
    ["generator"], ["root", "+"], ["scale", "+"], ["octaves", "+"],
    ["generator"], ["count", "+"], ["circlelink"],
  ];
  for (const [id, side] of edits) {
    const before = d.writes;
    d.click(id, side);
    assert.equal(d.writes, before + 1, `${id} writes one complete settings value`);
    assert.deepEqual(d.save(), settings(d.ui));
  }
  const saved = [1, 3, 10, 6, 0, 49, 1, 4, 60];
  assert.deepEqual(d.save(), saved);
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
  assert.equal(d.rangeWrites, 0);

  const restored = device();
  restored.sampleRate(48000);
  restored.empty();
  restored.restore(saved);
  assert.deepEqual(settings(restored.ui), saved);
  assert.deepEqual(restored.packets, [], "host recall only redraws the controls");
  assert.deepEqual(plain(restored.ui.getvalueof()), layout);
  assert.equal(restored.notifications, 0);
  assert.equal(restored.writes, 0);
  restored.click("generate");
  assert.notDeepEqual(plain(restored.ui.getvalueof()), layout);
  assert.equal(restored.notifications, 1);
  assert.deepEqual(restored.save(), saved, "GEN leaves the independent settings value intact");
  assert.equal(restored.writes, 0);
});

test("Generator control drags save only a changed final value, including Shift and return-to-start gestures", () => {
  for (const [id, generator] of [["count", 0], ["count", 3], ["root", 2], ["scale", 2], ["octaves", 2], ["keyboardbase", 1]]) {
    const d = device();
    const initial = [...defaults];
    initial[1] = generator;
    d.restore(initial);
    d.empty();
    const p = d.click(id);
    d.dragTo(p, 6);
    d.dragTo(p, 12);
    assert.notDeepEqual(settings(d.ui), initial, `${id} must change while dragging`);
    assert.deepEqual(d.save(), initial, "intermediate values do not create saved edits");
    assert.equal(d.writes, 0);
    d.dragTo(p, 12, false);
    assert.equal(d.writes, 1);
    assert.deepEqual(d.save(), settings(d.ui));
    const saved = d.save();

    const stationary = d.click(id);
    d.dragTo(stationary, 0);
    d.dragTo(stationary, 0, false);
    assert.equal(d.writes, 1, "a click/release is not a saved edit");
    const returnToStart = d.click(id);
    d.dragTo(returnToStart, -12);
    d.dragTo(returnToStart, 0);
    d.dragTo(returnToStart, 0, false);
    assert.deepEqual(settings(d.ui), saved);
    assert.equal(d.writes, 1, "returning to the original value is not a saved edit");

    const fine = d.click(id);
    d.dragTo(fine, -17, true, true);
    assert.deepEqual(settings(d.ui), saved, "Shift uses the finer drag threshold");
    d.dragTo(fine, -18, true, true);
    assert.notDeepEqual(settings(d.ui), saved);
    assert.equal(d.writes, 1);
    d.dragTo(fine, -18, false, true);
    assert.equal(d.writes, 2);
    assert.deepEqual(d.save(), settings(d.ui));
    assert.equal(d.notifications, 0);
    assert.deepEqual(d.dsp, []);
  }
});

test("stepper drags retain fractional motion when Shift changes in either direction", () => {
  const d = device();
  const p = d.click("count");
  for (let i = 1; i <= 12; i++) {
    d.dragTo(p, i);
    assert.equal(d.ui.generateCount, 8 + Math.floor(i / 6));
  }
  d.dragTo(p, 12, true, true);
  assert.equal(d.ui.generateCount, 10, "pressing Shift cannot reinterpret the first 12 px");
  d.dragTo(p, 21, true, true); // Half a step.
  d.dragTo(p, 21);
  assert.equal(d.ui.generateCount, 10, "releasing Shift without moving keeps the current value");
  d.dragTo(p, 24);
  assert.equal(d.ui.generateCount, 11);
  d.dragTo(p, 21);
  d.dragTo(p, 13, true, true);
  assert.equal(d.ui.generateCount, 11);
  d.dragTo(p, 12, true, true);
  assert.equal(d.ui.generateCount, 10);
  assert.equal(d.writes, 0);
  d.dragTo(p, 12, false);
  assert.equal(d.writes, 1);
  assert.equal(d.save()[2], 10);
  assert.deepEqual(d.dsp, []);
});

test("resized controls use pointer pixels and ignore invalid samples during a drag", () => {
  const d = device();
  d.ui.box.rect = [0, 0, 1440, 338];
  const { x, y } = d.point("count");
  const p = { x: x * 2, y: y * 2 };
  d.ui.onclick(p.x, p.y, 1, 0, 0, 0, 0, 0);
  d.dragTo(p, 5);
  d.dragTo(p, NaN);
  d.dragTo(p, Infinity);
  assert.equal(d.ui.generateCount, 8);
  d.dragTo(p, 6);
  assert.equal(d.ui.generateCount, 9);
  for (let i = 1; i <= 18; i++) {
    d.dragTo(p, 6 + i, true, true);
    assert.equal(d.ui.generateCount, i === 18 ? 10 : 9);
  }
  d.dragTo(p, 24, false);
  assert.equal(d.writes, 1);
});

test("clamped steppers discard outward motion, including incomplete steps at both limits", () => {
  for (const [id, generator, min, max] of [
    ["count", 0, 1, 16], ["count", 3, 1, 31], ["root", 2, 0, 115],
    ["scale", 2, 0, 7], ["octaves", 2, 1, 8], ["keyboardbase", 1, 0, 7],
  ]) {
    const d = device();
    d.restore([1, generator, ...defaults.slice(2)]);
    const p = d.click(id);
    d.dragTo(p, 1001);
    assert.equal(d.ui.controlValue(id), max, id);
    d.dragTo(p, 1002, true, true);
    d.dragTo(p, 996);
    assert.equal(d.ui.controlValue(id), max - 1, id);
    d.dragTo(p, -1001);
    assert.equal(d.ui.controlValue(id), min, id);
    d.dragTo(p, -1003);
    d.dragTo(p, -985, true, true);
    assert.equal(d.ui.controlValue(id), min + 1, id);
    assert.equal(d.writes, 0);
    assert.deepEqual(d.dsp, []);
  }
});

test("keyboard paging persists while clamped steppers and pole operations do not write Generator settings", () => {
  const d = device();
  d.ui.onclick(160, 155, 1, 0, 0, 0, 0, 0);
  assert.equal(d.save()[8], 36);
  d.ui.onclick(182, 155, 1, 0, 0, 0, 0, 0);
  assert.equal(d.save()[8], 48);
  assert.equal(d.writes, 2);

  const cases = [
    { payload: [1, 0, 1, 5, 2, 48, 0, 3, 48], id: "count", side: "-" },
    { payload: [1, 0, 16, 5, 2, 48, 0, 3, 48], id: "count", side: "+" },
    { payload: [1, 3, 8, 1, 2, 48, 0, 3, 48], id: "count", side: "-" },
    { payload: [1, 3, 8, 31, 2, 48, 0, 3, 48], id: "count", side: "+" },
    { payload: [1, 2, 8, 5, 2, 0, 0, 1, 48], id: "root", side: "-" },
    { payload: [1, 2, 8, 5, 2, 48, 0, 1, 48], id: "scale", side: "-" },
    { payload: [1, 2, 8, 5, 2, 48, 0, 1, 48], id: "octaves", side: "-" },
    { payload: [1, 1, 8, 5, 2, 48, 0, 3, 0], id: "keyboardbase", side: "-" },
    { payload: [1, 1, 8, 5, 2, 48, 0, 3, 84], id: "keyboardbase", side: "+" },
  ];
  for (const { payload, id, side } of cases) {
    d.restore(payload);
    d.click(id, side);
    assert.deepEqual(d.save(), payload);
    assert.equal(d.writes, 2, `clamped ${id} ${side} must not create an edit`);
  }
  d.restore([1, 0, 8, 5, 2, 48, 0, 3, 0]);
  d.ui.onclick(160, 155, 1, 0, 0, 0, 0, 0);
  assert.equal(d.writes, 2, "paging below C-2 is a no-op");
  const saved = d.save();
  d.empty();
  d.ui.toggleKey(60);
  d.ui.generate();
  d.ui.clear();
  d.ui.reset();
  d.ui.linearinput("low", 123);
  d.ui.linearinput("high", 9876);
  assert.deepEqual(d.save(), saved);
  assert.deepEqual(d.settingsPackets, []);
  assert.equal(d.writes, 2);
  assert.equal(d.rangeWrites, 2);
});

test("settings, Lo/Hi, and pole layouts restore independently in either callback order and in separate instances", () => {
  const saved = [1, 2, 13, 11, 1, 61, 6, 5, 24];
  const range = [1, 123.45, 9876];
  const layout = [1, 3, 330, 1, 500, 0.95, 1440, 0.92];
  for (const order of ["settings-first", "settings-last", "stored-until-ready"]) {
    const d = device();
    if (order === "settings-first") d.restore(saved);
    if (order === "stored-until-ready") d.restore(saved, false);
    d.restore(range, order !== "stored-until-ready", "linear-range-state");
    d.ui.setvalueof(layout);
    d.sampleRate(48000);
    if (order === "settings-last") d.restore(saved);
    d.ready();
    assert.deepEqual(settings(d.ui), saved, order);
    assert.deepEqual([d.ui.linearLow, d.ui.linearHigh], range.slice(1));
    assert.deepEqual(plain(d.ui.getvalueof()), layout);
    assert.deepEqual(d.save(), saved);
    assert.deepEqual(d.saveRange(), range);
    assert.equal(d.writes, 0);
    assert.equal(d.rangeWrites, 0);
    assert.equal(d.notifications, 0);
    const other = device();
    other.ready();
    assert.deepEqual(settings(other.ui), defaults, "another device keeps its own default settings");
    other.click("count", "+");
    assert.equal(other.save()[2], 9);
    assert.deepEqual(d.save(), saved, "editing another instance cannot replace the first one's state");
  }
});

test("Generator recall validates version and finite numeric atoms, clamps fields, and cancels obsolete gestures", () => {
  const d = device();
  const saved = [1, 2, 13, 11, 1, 61, 6, 5, 24];
  d.restore(saved);
  d.empty();
  for (const malformed of [
    [], [1], saved.slice(0, -1), [...saved, 0],
    [2, ...saved.slice(1)], ["1", ...saved.slice(1)],
    [1, "2", ...saved.slice(2)], [1, NaN, ...saved.slice(2)],
    [1, Infinity, ...saved.slice(2)], [1, null, ...saved.slice(2)],
  ]) {
    d.ui.generatorsettings(...malformed);
    assert.deepEqual(settings(d.ui), saved, `malformed value ${String(malformed)} must be ignored`);
  }
  d.ui.generatorsettings([1, 99, 0, 999, -8, 999, 999, 0, 999]);
  assert.deepEqual(settings(d.ui), [1, 3, 1, 31, 0, 115, d.ui.PolarisPoles.SCALE_NAMES.length - 1, 1, 84]);
  d.ui.generatorsettings(1, 1.7, 8.6, 5.2, 1.7, 48.6, 1.6, 2.6, 43);
  assert.deepEqual(settings(d.ui), [1, 2, 9, 5, 2, 49, 2, 3, 48]);
  const point = d.click("count");
  d.dragTo(point, 12);
  assert(d.ui.drag);
  d.ui.hoverText = "old gesture";
  d.restore(saved);
  assert.equal(d.ui.drag, null);
  assert.equal(d.ui.hoverText, "");
  d.dragTo(point, 12, false);
  assert.deepEqual(settings(d.ui), saved);
  assert.deepEqual(d.packets, [], "restore and cancelled gestures cannot send DSP or saved-state messages");
  assert.equal(d.writes, 0);
  assert.equal(d.notifications, 0);
});

test("legacy pole-only state keeps Generator defaults and first settings edit leaves the legacy layout unchanged", () => {
  const d = device();
  const layout = [1, 2, 220, 1, 880, 0.9];
  d.ui.setvalueof(layout);
  d.sampleRate(44100);
  d.ready();
  assert.deepEqual(settings(d.ui), defaults);
  assert.deepEqual(d.save(), defaults);
  assert.deepEqual([d.ui.linearLow, d.ui.linearHigh], [220, 1760]);
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
  assert.equal(d.writes, 0);
  d.click("generator");
  assert.deepEqual(d.save(), [1, 1, 8, 5, 2, 48, 0, 3, 48]);
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
  assert.equal(d.notifications, 0);
});
