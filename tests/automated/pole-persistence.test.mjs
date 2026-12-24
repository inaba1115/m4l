import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const root = new URL("../../", import.meta.url);
const uiSource = readFileSync(new URL("jsui/polaris.modal.ui.js", root), "utf8");
const modelSource = readFileSync(new URL("javascript/polaris.poles.js", root), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));

function devicePatcher() {
  const bytes = readFileSync(new URL("devices/Polaris Modal.amxd", root));
  for (let offset = 0; offset + 8 <= bytes.length;) {
    const tag = bytes.toString("ascii", offset, offset + 4);
    const length = bytes.readUInt32LE(offset + 4);
    const end = offset + 8 + length;
    assert(end <= bytes.length, "AMXD chunk must fit inside the container");
    if (tag === "ptch") {
      return JSON.parse(bytes.toString("utf8", offset + 8, end).replace(/\0$/, "")).patcher;
    }
    offset = end;
  }
  assert.fail("AMXD must contain a patcher chunk");
}

// A bound pattr client pulls getvalueof() when jsui notifies it. Saving below
// copies that captured payload: it must not bypass missing notifications by
// reading the editor at save time. This is a callback contract test, not Live.
function device() {
  let captured;
  let notifications = 0;
  const mgraphics = {};
  for (const name of ["init", "redraw"]) mgraphics[name] = () => {};
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 720, 169] },
    outlet() {},
    notifyclients() {
      captured = plain(ui.getvalueof());
      notifications++;
    },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });
  return {
    ui,
    get notifications() { return notifications; },
    save() {
      assert(captured, "an edit must publish a layout to the bound client before saving");
      return { payload: plain(captured), poles: plain(ui.poles) };
    },
    click(x, y) { ui.onclick(x, y, 1, 0, 0, 0, 0, 0); },
    control(id) {
      ui.buildControls();
      const control = ui.controls.find((item) => item.id === id);
      assert(control, `Missing control ${id}`);
      this.click(control.x + control.w / 2, control.y + control.h / 2);
    },
  };
}

const globals = { samplerate: 48000, radius: 0.8, rotate: 12000, transpose: 12 };
function applyGlobals(ui) {
  for (const [method, value] of Object.entries(globals)) ui[method](value);
}

function assertRestores(saved) {
  const { payload } = saved;
  assert.equal(payload[0], 1, "persist the existing version-1 format");
  assert(Number.isInteger(payload[1]) && payload[1] >= 0 && payload[1] <= 16);
  assert.equal(payload.length, 2 + 2 * payload[1]);
  assert(payload.every(Number.isFinite));
  const expectedModes = Array.from({ length: payload[1] }, (_, i) => ({
    frequency: payload[2 + 2 * i], radiusRatio: payload[3 + 2 * i],
  }));
  for (const arrayArgument of [false, true]) for (const globalsFirst of [false, true]) {
    const restored = device();
    if (globalsFirst) applyGlobals(restored.ui);
    if (arrayArgument) restored.ui.setvalueof(plain(payload));
    else restored.ui.setvalueof(...payload);
    restored.ui.loadbang();
    if (!globalsFirst) applyGlobals(restored.ui);
    restored.ui.loadbang();
    assert.deepEqual(plain(restored.ui.modes), expectedModes, "restore/load ordering must preserve base layout");
    assert.deepEqual(plain(restored.ui.poles), saved.poles, "the same globals must recover the same visible poles");
    assert.equal(restored.notifications, 0, "host restore must not publish defaults or feed state back to pattr");
  }
}

test("source and shipped AMXD register the bound pole layout as a stored Blob parameter", () => {
  const source = JSON.parse(readFileSync(new URL("source/Polaris-Modal.maxpat", root), "utf8")).patcher;
  for (const patcher of [source, devicePatcher()]) {
    const boxes = patcher.boxes.map(({ box }) => box);
    const state = boxes.find((box) => box.id === "pole-state");
    const editor = boxes.find((box) => box.id === "pole-editor");
    assert(state && editor);
    assert.equal(editor.varname, "PoleEditor");
    assert.equal(state.varname, "PoleLayout");
    assert.equal(state.saved_object_attributes?.parameter_enable, 1,
      "pattr parameter registration must be serialized as an object attribute");
    assert.equal(state.text, "pattr PoleLayout @bindto PoleEditor");
    const parameter = state.saved_attribute_attributes?.valueof;
    assert.equal(parameter?.parameter_type, 3, "the whole variable-length layout is one Blob");
    assert.equal(parameter?.parameter_invisible, 1, "layout is stored without becoming an automatable knob");
    assert.equal(parameter?.parameter_initial_enable, 0, "initial defaults must not overwrite a restored layout");
    assert.deepEqual(patcher.parameters[state.id], ["Pole Layout", "Poles", 0]);
    assert(!Object.values(patcher.parameters.parameterbanks).some((bank) => bank.parameters.includes(state.id)));
  }
});

test("CIRCLE generation and a completed pole drag publish layouts that survive device recreation", () => {
  const d = device();
  applyGlobals(d.ui);
  for (let i = 0; i < 3; i++) d.control("generator");
  assert.equal(d.ui.generator, 3);
  assert.equal(d.notifications, 0, "selecting an editing tool does not replace saved poles");
  d.control("generate");
  assert.equal(d.notifications, 1);
  const circle = d.save();
  assert.deepEqual(circle.payload, [1, 3, 0, 1, 9600, 1, 19200, 1], "save base frequencies even with nonzero globals");
  assertRestores(circle);

  const from = d.ui.polePoint(d.ui.poles[0], false, false);
  d.click(from.x, from.y);
  const theta = 2 * Math.PI * 733 / globals.samplerate;
  const x = 73 + Math.cos(theta) * 0.9 * 46;
  const y = 88 - Math.sin(theta) * 0.9 * 46;
  d.ui.ondrag(x, y, 1, 0, 0, 0, 0, 0);
  assert.equal(d.notifications, 1, "the drag publishes on release");
  d.ui.ondrag(x, y, 0, 0, 0, 0, 0, 0);
  assert.equal(d.notifications, 2);
  const edited = d.save();
  assert.notDeepEqual(edited.payload, circle.payload);
  assertRestores(edited);
});

test("an inspector gesture preserves all sixteen signed base frequencies in the saved Blob", () => {
  const d = device();
  const seed = [1, 16, ...Array.from({ length: 16 }, (_, i) => [
    i % 2 ? -1000 - i * 113 : i * 257, 0.1 + i * 0.1,
  ]).flat()];
  d.ui.setvalueof(seed);
  applyGlobals(d.ui);
  assert.equal(d.notifications, 0);
  d.click(122, 28); // Select the first pair with the caption arrow.
  d.click(340, 130); // Drag its radius inspector with Shift precision.
  d.ui.ondrag(340, 120, 1, 0, 1, 0, 0, 0);
  d.ui.ondrag(340, 120, 0, 0, 1, 0, 0, 0);
  assert.equal(d.notifications, 1);
  const saved = d.save();
  assert.equal(saved.payload[1], 16);
  assert.notEqual(saved.payload[3], seed[3]);
  for (let i = 0; i < 16; i++) assert.equal(saved.payload[2 + 2 * i], seed[2 + 2 * i]);
  assertRestores(saved);
});

test("CLEAR publishes an empty layout that restoration does not replace with default poles", () => {
  const d = device();
  applyGlobals(d.ui);
  d.control("clear");
  assert.equal(d.notifications, 1);
  const saved = d.save();
  assert.deepEqual(saved.payload, [1, 0]);
  assertRestores(saved);
});
