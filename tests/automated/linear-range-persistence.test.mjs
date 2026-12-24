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
const plain = (value) => JSON.parse(JSON.stringify(value));
const bounds = (ui) => [ui.linearLow, ui.linearHigh];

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

// Follow the shipped patchlines and model the documented unbound pattr
// contract: thru 2 stores incoming lists silently; bang/host restore outputs
// the stored list. Saving reads that captured value, never the UI variables.
// This checks patch + JS message contracts, not Ableton's host implementation.
function device() {
  let stored = plain(boxes.get("linear-range-state")?.restore ?? [1, 220, 1760]);
  let generatorStored = plain(boxes.get("generator-settings-state").restore);
  let notifications = 0;
  let writes = 0;
  let capturedLayout;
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
    notifyclients() {
      capturedLayout = plain(ui.getvalueof());
      notifications++;
    },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });

  function forward(source, port, atoms) {
    const outputs = lines.filter((line) => line.source[0] === source && line.source[1] === port);
    for (const { destination: [target, inlet] } of outputs) receive(target, inlet, atoms);
  }
  function receive(target, inlet, atoms) {
    assert(++deliveries < 1000, "state restoration must not echo indefinitely");
    assert.equal(inlet, 0);
    if (target === "pole-editor") {
      assert(["linearrange", "generatorsettings", "samplerate", "bang"].includes(atoms[0]), `unexpected editor message ${atoms[0]}`);
      ui[atoms[0]](...atoms.slice(1));
      return;
    }
    const object = boxes.get(target);
    assert(object, `missing routing object ${target}`);
    if (target === "linear-range-state") {
      assert.equal(object.saved_object_attributes?.thru, 2);
      if (atoms.length === 1 && atoms[0] === "bang") forward(target, 0, stored);
      else { stored = plain(atoms); writes++; }
    } else if (target === "generator-settings-state") {
      assert.equal(object.saved_object_attributes?.thru, 2);
      if (atoms.length === 1 && atoms[0] === "bang") forward(target, 0, generatorStored);
      else generatorStored = plain(atoms);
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
    get writes() { return writes; },
    get dsp() { return packets.filter(([port]) => port < 3); },
    get rangePackets() { return packets.filter(([port]) => port === 4); },
    save() { return plain(stored); },
    saveLayout() { return capturedLayout && plain(capturedLayout); },
    empty() { packets.length = 0; },
    restore(payload, output = true) {
      stored = plain(payload);
      if (output) forward("linear-range-state", 0, stored);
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
      const { x, y } = this.point(id, side);
      ui.onclick(x, y, 1, 0, 0, 0, 0, 0);
      return { x, y };
    },
  };
}

test("source and shipped AMXD store LINEAR bounds as an independent Blob with a non-echoing restore path", () => {
  for (const p of [patcher, devicePatcher()]) {
    const objects = new Map(p.boxes.map(({ box }) => [box.id, box]));
    const state = objects.get("linear-range-state");
    assert(state);
    assert.equal(state.text, "pattr LinearRange");
    assert.equal(state.varname, "LinearRange");
    assert.equal(state.saved_object_attributes?.parameter_enable, 1);
    assert.equal(state.saved_object_attributes?.parameter_mappable, 0);
    assert.equal(state.saved_object_attributes?.thru, 2, "stores edits without sending them back during a drag");
    assert.deepEqual(state.restore, [1, 220, 1760]);
    const parameter = state.saved_attribute_attributes?.valueof;
    assert.equal(parameter?.parameter_type, 3);
    assert.equal(parameter?.parameter_invisible, 1);
    assert.equal(parameter?.parameter_initial_enable, 0);
    assert.equal(parameter?.parameter_longname, "Linear Range");
    assert.equal(parameter?.parameter_shortname, "Range");
    assert.deepEqual(p.parameters[state.id], ["Linear Range", "Range", 0]);
    assert(!Object.values(p.parameters.parameterbanks).some((bank) => bank.parameters.includes(state.id)));
    assert.equal(objects.get("pole-editor").numoutlets, 6);
    assert.equal(objects.get("linear-range-restore").text, "prepend linearrange");
    assert.equal(objects.get("linear-range-ready").text, "t b b");
    const wires = p.lines.map(({ patchline }) => JSON.stringify([patchline.source, patchline.destination]));
    for (const edge of [
      [["pole-editor", 4], [state.id, 0]],
      [[state.id, 0], ["linear-range-restore", 0]],
      [["linear-range-restore", 0], ["pole-editor", 0]],
      [["init-order", 0], ["linear-range-ready", 0]],
      [["linear-range-ready", 1], [state.id, 0]],
      [["linear-range-ready", 0], ["generator-settings-ready", 0]],
      [["generator-settings-ready", 0], ["pole-editor", 0]],
      [["init-order", 7], ["dsp-state", 0]],
    ]) assert(wires.includes(JSON.stringify(edge)), `missing state wire ${JSON.stringify(edge)}`);
    assert(!wires.includes(JSON.stringify([["init-order", 0], ["pole-editor", 0]])), "restore precedes the final editor bang");
  }
  assert.equal(device().ui.outlets, 6);
});

test("typed Lo/Hi values save without GEN and restore in a fresh instance without changing the pole layout", () => {
  const d = device();
  d.sampleRate(48000);
  d.empty();
  const layout = plain(d.ui.getvalueof());
  d.ui.linearinput("low", "330.125 Hz");
  assert.deepEqual(d.save(), [1, 330.125, 1760]);
  d.ui.linearinput("high", "2.64k");
  const saved = d.save();
  assert.deepEqual(saved, [1, 330.125, 2640]);
  assert.equal(d.writes, 2);
  assert.equal(d.notifications, 0, "the bound PoleLayout client has no new poles to capture");
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
  assert.deepEqual(d.dsp, []);

  const restored = device();
  restored.sampleRate(48000);
  restored.empty();
  restored.restore(saved);
  assert.deepEqual(bounds(restored.ui), saved.slice(1));
  assert.deepEqual(restored.packets, [], "host recall must not update DSP or echo back to the Blob");
  assert.equal(restored.writes, 0);
  assert.equal(restored.notifications, 0);
  assert.deepEqual(plain(restored.ui.getvalueof()), layout);
  restored.click("generate");
  assert.equal(restored.ui.modes[0].frequency, saved[1]);
  assert.equal(restored.ui.modes.at(-1).frequency, saved[2]);
  assert.equal(restored.notifications, 1);
  assert.deepEqual(restored.save(), saved, "GEN does not replace the independently saved controls");
});

test("Lo/Hi steppers and resets commit once while dragging commits only its final changed value", () => {
  const d = device();
  d.sampleRate(48000);
  d.empty();
  d.click("low", "+");
  assert.equal(d.writes, 1);
  assert.deepEqual(d.save().slice(1), bounds(d.ui));
  const start = d.save();
  const point = d.click("high");
  d.ui.ondrag(point.x, point.y - 12, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(point.x, point.y - 24, 1, 0, 0, 0, 0, 0);
  assert.notEqual(d.ui.linearHigh, start[2]);
  assert.deepEqual(d.save(), start, "intermediate drag values are not saved");
  assert.equal(d.writes, 1);
  d.ui.ondrag(point.x, point.y - 24, 0, 0, 0, 0, 0, 0);
  assert.equal(d.writes, 2);
  assert.deepEqual(d.save().slice(1), bounds(d.ui));

  const still = d.click("high");
  d.ui.ondrag(still.x, still.y, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(still.x, still.y, 0, 0, 0, 0, 0, 0);
  assert.equal(d.writes, 2, "a stationary click/release is not an edit");
  for (const [id, expected] of [["low", 220], ["high", 1760]]) {
    const p = d.click(id);
    const before = d.writes;
    d.ui.ondblclick(p.x, p.y, 1, 0, 0, 0, 0, 0);
    assert.equal(d.writes, before + 1);
    assert.equal(d.ui[id === "low" ? "linearLow" : "linearHigh"], expected);
    assert.deepEqual(d.save().slice(1), bounds(d.ui));
    d.ui.ondblclick(p.x, p.y, 1, 0, 0, 0, 0, 0);
    assert.equal(d.writes, before + 1, "resetting a default value is a no-op");
  }
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
});

test("Lo/Hi keep exact typed Hz on a mixed-sensitivity round trip and rebase at the limits", () => {
  for (const id of ["low", "high"]) {
    const d = device();
    d.sampleRate(48000);
    d.empty();
    d.ui.linearinput(id, "330.125");
    const start = bounds(d.ui);
    const { x, y } = d.click(id);
    const move = (pixels, shift = 0, held = 1) => d.ui.ondrag(x, y - pixels, held, 0, shift, 0, 0, 0);
    move(3);
    move(11, 1);
    assert.deepEqual(bounds(d.ui), start);
    move(12, 1);
    const hz = () => id === "low" ? d.ui.linearLow : d.ui.linearHigh;
    assert(Math.abs(hz() - 330.125 * 2 ** (1 / 12)) < 1e-9);
    move(6);
    move(6, 0, 0);
    assert.deepEqual(bounds(d.ui), start);
    assert.equal(d.writes, 1, "only the typed edit is saved");

    d.click(id);
    move(2000);
    assert.equal(hz(), 24000);
    move(1994);
    assert(Math.abs(hz() - 24000 / 2 ** (1 / 12)) < 1e-8);
    move(-2000);
    assert.equal(hz(), 0);
    move(-1982, 1);
    assert(Math.abs(hz() - 20 / 12) < 1e-12);
    assert.equal(d.writes, 1);
    move(-1982, 1, 0);
    assert.equal(d.writes, 2);
    assert.deepEqual(d.dsp, []);

    d.click(id);
    move(5);
    d.restore([1, 110, 880]);
    move(100);
    move(100, 0, 0);
    assert.deepEqual(bounds(d.ui), [110, 880]);
    assert.equal(d.writes, 2);
  }
});

test("generator staging and pole edits cannot overwrite saved Lo/Hi bounds", () => {
  const d = device();
  d.sampleRate(48000);
  d.ui.linearinput("low", 880);
  d.ui.linearinput("high", 110);
  const saved = d.save();
  assert.deepEqual(saved, [1, 880, 110], "independent reversed bounds retain their entered order");
  d.empty();
  for (let generator = 1; generator <= 3; generator++) {
    d.click("generator");
    assert.equal(d.ui.generator, generator);
    d.click("count", "+");
  }
  assert.equal(d.notifications, 0);
  d.click("generate");
  assert.equal(d.notifications, 1);
  const layout = d.saveLayout();
  assert(layout && layout[1] > 0);
  assert.deepEqual(d.rangePackets, []);
  assert.deepEqual(d.save(), saved);
  const restored = device();
  restored.restore(saved);
  restored.ui.setvalueof(layout);
  restored.sampleRate(48000);
  restored.ready();
  assert.deepEqual(bounds(restored.ui), [880, 110]);
  assert.deepEqual(plain(restored.ui.getvalueof()), layout);
  assert.equal(restored.notifications, 0);
  assert.equal(restored.writes, 0);
});

test("96 kHz bounds survive recall before or after DSP sample rate and a deferred pattr bang", () => {
  const saved = [1, 30000, 48000];
  for (const ordering of ["before-rate", "after-rate", "stored-until-ready"]) {
    const d = device();
    if (ordering === "before-rate") d.restore(saved);
    if (ordering === "stored-until-ready") d.restore(saved, false);
    d.sampleRate(96000);
    if (ordering === "after-rate") d.restore(saved);
    if (ordering !== "stored-until-ready") {
      assert.deepEqual(bounds(d.ui), saved.slice(1), `${ordering} must recover values above the temporary 24 kHz default`);
    }
    d.ready();
    assert.deepEqual(bounds(d.ui), saved.slice(1), `${ordering} must be correct after the actual ready wiring`);
    assert.deepEqual(d.save(), saved);
    assert.equal(d.writes, 0, "initialization must not replace host state with temporary Nyquist-clamped values");
    assert.equal(d.notifications, 0);
    assert.deepEqual(d.rangePackets, []);
  }
  const arrayRestore = device();
  arrayRestore.ui.linearrange(saved);
  arrayRestore.sampleRate(96000);
  assert.deepEqual(bounds(arrayRestore.ui), saved.slice(1), "single-array callback form preserves the pending original payload");
});

test("malformed range recalls are ignored without feedback, DSP updates, or loss of the last valid range", () => {
  const d = device();
  d.sampleRate(48000);
  d.restore([1, 880.125, 17600.5]);
  const layout = plain(d.ui.getvalueof());
  d.empty();
  for (const payload of [[], [1], [1, 220], [1, 220, 1760, 4], [2, 220, 1760],
    ["1", 220, 1760], [1, "220", 1760], [1, 220, "1760"], [1, NaN, 1760],
    [1, 220, Infinity], [1, null, 1760], [1, true, 1760], [1, {}, 1760]]) {
    d.ui.linearrange(...payload);
    assert.deepEqual(bounds(d.ui), [880.125, 17600.5]);
    d.ui.linearrange(payload);
    assert.deepEqual(bounds(d.ui), [880.125, 17600.5]);
  }
  assert.deepEqual(d.packets, []);
  assert.equal(d.writes, 0);
  assert.equal(d.notifications, 0);
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
});

test("older pole-only state gains default LINEAR bounds without altering its layout", () => {
  const d = device();
  const oldLayout = [1, 3, -733.25, 0.7, 880, 1, 12000, 0.3];
  d.ui.setvalueof(oldLayout);
  d.sampleRate(48000);
  d.ready();
  assert.deepEqual(bounds(d.ui), [220, 1760]);
  assert.deepEqual(d.save(), [1, 220, 1760]);
  assert.deepEqual(plain(d.ui.getvalueof()), oldLayout);
  assert.equal(d.writes, 0);
  assert.equal(d.notifications, 0);
});
