import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../jsui/polaris.rotate.fine.js", import.meta.url), "utf8");

// Run the shipped legacy script with explicit native feedback, without claiming
// these checks exercise the Live/Max GUI runtime.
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
    box: { rect: [0, 0, 92, 16] },
    outlet: (index, value) => {
      assert.equal(index, 0);
      assert(Number.isFinite(value));
      outputs.push(value);
      if (echo) ui.set(value);
      if (onOutput) onOutput(index, value);
    },
  });
  vm.runInContext(source, ui, { filename: "polaris.rotate.fine.js" });
  return {
    ui, outputs, drawing,
    click(x, shift = 0) { ui.onclick(x, 8, 1, 0, shift, 0, 0, 0); },
    drag(y, shift = 0, button = 1) { ui.ondrag(43, y, button, 0, shift, 0, 0, 0); },
  };
}

test("fine Rotate stays silent until native initialization and owns no saved value", () => {
  const c = control();
  c.ui.paint();
  assert(c.drawing.some(([name, value]) => name === "show_text" && value === "FINE"));
  c.click(77);
  c.click(43);
  c.drag(0);
  assert.deepEqual(c.outputs, []);
  assert.equal(c.ui.getvalueof, undefined);
  assert.equal(c.ui.setvalueof, undefined);
  c.ui.set(0);
  assert.deepEqual(c.outputs, []);
  c.click(77);
  assert.deepEqual(c.outputs, [1]);
});

test("fine Rotate buttons use 1 Hz or Shift 0.1 Hz across negative values and zero", () => {
  const c = control();
  c.ui.set(-1.1);
  c.click(77);
  c.click(77, 1);
  c.click(77, 1);
  c.click(9);
  c.click(9, 1);
  assert.deepEqual(c.outputs, [-0.1, 0, 0.1, -0.9, -1]);
  c.drag(-100);
  assert.equal(c.outputs.length, 5, "a button click must not start a center drag");
  c.ui.set(1000.1);
  c.click(77, 1);
  c.click(9);
  assert.deepEqual(c.outputs.slice(-2), [1000.2, 999.2], "steps stay in Hz above 1 kHz");
});

test("fine Rotate drag uses incremental pixels and switches Shift without a jump", () => {
  const c = control();
  c.ui.set(-0.1);
  c.click(43);
  c.drag(7, 1);
  c.drag(6);
  c.drag(6, 1);
  c.drag(7, 1);
  c.drag(8);
  assert.deepEqual(c.outputs, [0, 1, 0.9, -0.1]);
  c.drag(-100, 0, 0);
  c.drag(-101);
  assert.equal(c.outputs.length, 4, "mouse release ends the gesture without output");
});

test("fine Rotate clamps to ±12000 Hz and reverses immediately after a drag reaches either limit", () => {
  const c = control();
  c.ui.set(12000);
  c.click(77);
  c.click(43);
  c.drag(-500);
  assert.deepEqual(c.outputs, []);
  c.drag(-499, 1);
  assert.deepEqual(c.outputs, [11999.9]);
  c.ui.set(-12000);
  c.drag(500);
  c.drag(499, 1);
  assert.deepEqual(c.outputs, [11999.9, -11999.9]);
  c.click(9);
  c.click(9);
  assert.deepEqual(c.outputs, [11999.9, -11999.9, -12000]);
});

test("native Rotate sync is silent, preserves incoming precision and anchors the next edit", () => {
  const c = control({ echo: true });
  c.ui.set(-123.456789);
  assert.equal(c.ui.current, -123.456789);
  assert.deepEqual(c.outputs, []);
  c.click(43);
  c.drag(7, 1);
  c.drag(6, 1);
  assert.deepEqual(c.outputs, [-123.4, -123.3]);
  c.ui.set(50.25);
  assert.equal(c.ui.current, 50.25);
  c.drag(5);
  assert.deepEqual(c.outputs, [-123.4, -123.3, 51.3]);
  c.ui.set(13000);
  c.drag(6, 1);
  assert.equal(c.outputs.at(-1), 11999.9);
  c.ui.set(-13000);
  c.drag(5, 1);
  assert.equal(c.outputs.at(-1), -11999.9);
});

test("fine Rotate rejects invalid input and repeated tenths do not accumulate drift", () => {
  const c = control();
  const invalid = [NaN, Infinity, -Infinity, undefined, null, "0", "bad"];
  for (const value of invalid) c.ui.set(value);
  c.click(77);
  assert.deepEqual(c.outputs, []);
  c.ui.set(0);
  for (const value of invalid) c.ui.set(value);
  assert.equal(c.ui.current, 0);
  c.click(43);
  c.drag(NaN);
  c.drag(Infinity);
  c.drag(7, 1);
  assert.deepEqual(c.outputs, [0.1]);
  for (let index = 0; index < 100; index++) c.click(9, 1);
  assert.equal(c.outputs.at(-1), -9.9);
  for (let index = 0; index < 100; index++) c.click(77, 1);
  assert.equal(c.outputs.at(-1), 0.1);
  c.ui.set(-0.11);
  c.click(77, 1);
  assert.equal(c.outputs.at(-1), 0, "an edit crossing zero must not output negative zero");
});

test("actual patch routes fine Rotate edits through the existing native parameter with silent feedback", () => {
  const patcher = JSON.parse(readFileSync(new URL("../../source/Polaris-Modal.maxpat", import.meta.url), "utf8")).patcher;
  const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
  const lines = patcher.lines.map(({ patchline }) => patchline);
  const rotate = boxes.get("rotate");
  const parameter = rotate.saved_attribute_attributes.valueof;
  assert.equal(rotate.maxclass, "live.numbox");
  assert.equal(rotate.varname, "Rotate");
  assert.equal(rotate.parameter_enable, 1);
  assert.equal(parameter.parameter_longname, "Rotate");
  assert.equal(parameter.parameter_type, 0);
  assert.equal(parameter.parameter_mmin, -12000);
  assert.equal(parameter.parameter_mmax, 12000);
  assert.deepEqual(parameter.parameter_initial, [0]);
  assert.equal(parameter.parameter_unitstyle, 9);
  assert.equal(parameter.parameter_units, "%.1f Hz");
  assert.equal(boxes.get("rotate-fine").filename, "polaris.rotate.fine.js");
  assert.equal(boxes.get("rotate-fine").parameter_enable, 0);

  let stored = parameter.parameter_initial[0];
  let deliveries = 0;
  const dspMessages = [];
  const writes = [];
  const c = control({ onOutput: (port, value) => forward("rotate-fine", port, value) });
  function forward(source, outlet, message) {
    const outputs = lines.filter((line) => line.source[0] === source && line.source[1] === outlet)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    for (const { destination: [target, inlet] } of outputs) receive(target, inlet, message);
  }
  function receive(target, inlet, message) {
    assert(++deliveries < 100, "patch feedback must not loop");
    assert.equal(inlet, 0);
    if (target === "rotate") {
      if (message !== "bang") {
        assert.equal(typeof message, "number", "native parameter must receive a storing float, not assign/set");
        stored = Math.max(parameter.parameter_mmin, Math.min(parameter.parameter_mmax, message));
        writes.push(stored);
      }
      forward(target, 0, stored);
    } else if (target === "rotate-fine") {
      assert.deepEqual(message.slice(0, 1), ["set"]);
      c.ui.set(message[1]);
    } else if (target === "pole-editor") {
      assert.deepEqual(message.slice(0, 1), ["rotate"]);
      dspMessages.push(message[1]);
    } else {
      const match = /^prepend (set|rotate)$/.exec(boxes.get(target)?.text);
      assert(match, `unexpected Rotate route through ${target}`);
      forward(target, 0, [match[1], message]);
    }
  }
  // The existing live.thisdevice initialization eventually bangs this parameter.
  receive("rotate", 0, "bang");
  assert.deepEqual(c.outputs, []);
  assert.equal(c.ui.current, 0);
  c.click(9, 1);
  assert.deepEqual(writes, [-0.1]);
  assert.equal(stored, -0.1);
  assert.equal(c.ui.current, stored);
  assert.deepEqual(dspMessages, [0, -0.1]);
  receive("rotate", 0, 220.5);
  c.click(43);
  c.drag(7);
  assert.deepEqual(c.outputs, [-0.1, 221.5]);
  assert.equal(stored, 221.5);
  assert.equal(c.ui.current, stored);
  assert.deepEqual(dspMessages, [0, -0.1, 220.5, 221.5]);
});
