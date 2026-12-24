import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../jsui/polaris.radius.fine.js", import.meta.url), "utf8");

// Execute the actual shipped script. Native feedback is simulated explicitly;
// these checks do not claim a Max or Live GUI runtime.
function control({ echo = false, onOutput } = {}) {
  const outputs = [];
  const drawing = [];
  const mgraphics = {};
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "fill", "stroke", "set_line_width", "move_to", "line_to", "set_source_rgba",
    "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const argument of args) {
        if (typeof argument === "number") assert(Number.isFinite(argument));
      }
      drawing.push([name, ...args]);
    };
  }
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 86, 16] },
    outlet: (index, value) => {
      assert.equal(index, 0);
      assert(Number.isFinite(value));
      outputs.push(value);
      if (echo) ui.set(value);
      if (onOutput) onOutput(index, value);
    },
  });
  vm.runInContext(source, ui, { filename: "polaris.radius.fine.js" });
  return {
    ui, outputs, drawing,
    click(x, shift = 0) { ui.onclick(x, 8, 1, 0, shift, 0, 0, 0); },
    drag(y, shift = 0, button = 1) { ui.ondrag(43, y, button, 0, shift, 0, 0, 0); },
  };
}

test("fine Radius stays silent and disabled until the native parameter initializes it", () => {
  const c = control();
  c.ui.paint();
  c.click(77);
  c.click(43);
  c.drag(0);
  assert.deepEqual(c.outputs, []);
  assert.equal(c.ui.getvalueof, undefined, "fine input must not own a saved value");
  c.ui.set(0.8);
  assert.deepEqual(c.outputs, []);
  c.click(77);
  assert.deepEqual(c.outputs, [0.80001]);
});

test("fine Radius buttons use 0.00001 steps and Shift uses 0.000001", () => {
  const c = control();
  c.ui.set(0.99999);
  c.click(9);
  c.click(9, 1);
  c.click(77, 1);
  c.click(77);
  assert.deepEqual(c.outputs, [0.99998, 0.999979, 0.99998, 0.99999]);
  c.drag(-100);
  c.drag(100);
  assert.equal(c.outputs.length, 4, "a button click must not start a center drag");
});

test("fine Radius clamps buttons and drag, with immediate reversal at either boundary", () => {
  const c = control();
  c.ui.set(0.99999);
  c.click(77);
  assert.deepEqual(c.outputs, []);
  c.click(43);
  c.drag(-500);
  c.drag(-499, 1);
  assert.deepEqual(c.outputs, [0.999989]);
  c.ui.set(0.05);
  c.drag(500);
  c.drag(499, 1);
  assert.deepEqual(c.outputs, [0.999989, 0.050001]);
  c.click(9);
  c.click(9);
  assert.deepEqual(c.outputs, [0.999989, 0.050001, 0.05]);
});

test("center drag uses incremental pixels and can switch Shift without jumping", () => {
  const c = control();
  c.ui.set(0.9);
  c.click(43);
  c.drag(7);
  c.drag(6, 1);
  c.drag(6, 0);
  c.drag(5, 0);
  c.drag(6, 1);
  assert.deepEqual(c.outputs, [0.90001, 0.900011, 0.900021, 0.90002]);
  c.drag(-100, 0, 0);
  c.drag(-101);
  assert.equal(c.outputs.length, 4, "mouse release ends the gesture without output");
});

test("native restore and synchronous feedback preserve precision and replace the drag anchor", () => {
  const c = control({ echo: true });
  c.ui.set(0.987654321);
  assert.equal(c.ui.current, 0.987654321, "feedback must not quantize automation or restoration");
  assert.deepEqual(c.outputs, []);
  c.click(43);
  c.drag(7, 1);
  c.drag(6, 1);
  assert.deepEqual(c.outputs, [0.987655, 0.987656]);
  c.ui.set(0.8);
  c.drag(5, 1);
  assert.deepEqual(c.outputs, [0.987655, 0.987656, 0.800001]);
  c.ui.set(1.1);
  c.drag(6, 1);
  assert.equal(c.outputs.at(-1), 0.999989);
  c.ui.set(-1);
  c.drag(5, 1);
  assert.equal(c.outputs.at(-1), 0.050001);
});

test("fine Radius ignores invalid input and rounds user edits without cumulative drift", () => {
  const c = control();
  for (const invalid of [NaN, Infinity, -Infinity, undefined, null, "0.9", "bad"]) c.ui.set(invalid);
  c.click(77);
  assert.deepEqual(c.outputs, []);
  c.ui.set(0.9);
  for (const invalid of [NaN, Infinity, -Infinity, undefined, null, "bad"]) c.ui.set(invalid);
  assert.equal(c.ui.current, 0.9);
  c.click(43);
  c.drag(NaN);
  c.drag(Infinity);
  c.drag(7, 1);
  assert.deepEqual(c.outputs, [0.900001]);
  for (let index = 0; index < 100; index++) c.click(77, 1);
  for (let index = 0; index < 100; index++) c.click(9, 1);
  assert.equal(c.outputs.at(-1), 0.900001);
});

test("fine Radius drawing uses finite coordinates and shows its input affordances", () => {
  const c = control();
  c.ui.set(0.9995);
  c.ui.paint();
  assert(c.drawing.some(([name, value]) => name === "show_text" && value === "FINE"));
  assert(c.drawing.some(([name]) => name === "stroke"));
  assert.deepEqual(c.outputs, []);
});

test("actual patch routes fine edits through the original Radius parameter with silent feedback", () => {
  const patcher = JSON.parse(readFileSync(new URL("../../source/Polaris-Modal.maxpat", import.meta.url), "utf8")).patcher;
  const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
  const lines = patcher.lines.map(({ patchline }) => patchline);
  const radius = boxes.get("radius");
  const parameter = radius.saved_attribute_attributes.valueof;
  assert.equal(radius.maxclass, "live.numbox");
  assert.equal(radius.varname, "Radius");
  assert.equal(radius.parameter_enable, 1);
  assert.equal(parameter.parameter_longname, "Radius");
  assert.equal(parameter.parameter_type, 0);
  assert.equal(parameter.parameter_mmin, 0.05);
  assert.equal(parameter.parameter_mmax, 0.99999);
  assert.deepEqual(parameter.parameter_initial, [0.9995]);
  assert.equal(boxes.get("radius-fine").filename, "polaris.radius.fine.js");
  assert.equal(boxes.get("radius-fine").parameter_enable, 0);

  let stored = parameter.parameter_initial[0];
  let deliveries = 0;
  const dspMessages = [];
  const writes = [];
  const c = control({ onOutput: (port, value) => forward("radius-fine", port, value) });
  function forward(source, outlet, message) {
    const outputs = lines.filter((line) => line.source[0] === source && line.source[1] === outlet)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    for (const { destination: [target, inlet] } of outputs) receive(target, inlet, message);
  }
  function receive(target, inlet, message) {
    assert(++deliveries < 100, "patch feedback must not loop");
    assert.equal(inlet, 0);
    if (target === "radius") {
      if (message !== "bang") {
        assert.equal(typeof message, "number", "native parameter must receive a storing float, not assign/set");
        stored = Math.max(parameter.parameter_mmin, Math.min(parameter.parameter_mmax, message));
        writes.push(stored);
      }
      forward(target, 0, stored);
    } else if (target === "radius-fine") {
      assert.deepEqual(message.slice(0, 1), ["set"]);
      c.ui.set(message[1]);
    } else if (target === "pole-editor") {
      assert.deepEqual(message.slice(0, 1), ["radius"]);
      dspMessages.push(message[1]);
    } else {
      const match = /^prepend (set|radius)$/.exec(boxes.get(target)?.text);
      assert(match, `unexpected Radius route through ${target}`);
      forward(target, 0, [match[1], message]);
    }
  }
  // The existing live.thisdevice initialization eventually bangs this parameter.
  receive("radius", 0, "bang");
  assert.deepEqual(c.outputs, []);
  assert.equal(c.ui.current, 0.9995);
  c.click(9, 1);
  assert.deepEqual(writes, [0.999499]);
  assert.equal(stored, 0.999499);
  assert.equal(c.ui.current, stored);
  assert.deepEqual(dspMessages, [0.9995, 0.999499]);
  receive("radius", 0, 0.98);
  c.click(43);
  c.drag(7, 1);
  assert.deepEqual(c.outputs, [0.999499, 0.980001]);
  assert.equal(stored, 0.980001);
  assert.equal(c.ui.current, stored);
  assert.deepEqual(dspMessages, [0.9995, 0.999499, 0.98, 0.980001]);
});
