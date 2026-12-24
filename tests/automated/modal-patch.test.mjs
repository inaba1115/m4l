import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import Poles from "../../javascript/polaris.poles.js";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";

// Interpret the actual signal patchlines in the frequency domain. This checks
// stereo, topology and mix wiring; it does not run Max or emulate its scheduler.
const { patcher } = JSON.parse(await readFile(new URL("../../source/Polaris-Modal.maxpat", import.meta.url)));
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const incoming = (id, inlet) => patcher.lines.map(({ patchline }) => patchline)
  .filter((line) => line.destination[0] === id && line.destination[1] === inlet);
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const scale = (a, s) => [a[0] * s, a[1] * s];
function biquad(c, w) {
  const delay = [Math.cos(w), -Math.sin(w)];
  const delay2 = mul(delay, delay);
  const n = add(add([c[0], 0], scale(delay, c[1])), scale(delay2, c[2]));
  const d = add(add([1, 0], scale(delay, c[3])), scale(delay2, c[4]));
  return scale(mul(n, [d[0], -d[1]]), 1 / (d[0] ** 2 + d[1] ** 2));
}
function render({ modes, sr, frequency, filterMode, mix, output, input }) {
  const transformed = Poles.transformModes(modes, 0.997, 123, 7, sr);
  const coefficients = Poles.coefficients(transformed);
  const w = 2 * Math.PI * frequency / sr;
  const cache = new Map();
  function inlet(id, index) {
    const signals = incoming(id, index).filter((line) =>
      /signal/.test(boxes.get(line.source[0]).outlettype?.[line.source[1]] ?? ""));
    assert.equal(signals.length, 1, `${id} inlet ${index} needs one signal driver`);
    return outlet(...signals[0].source);
  }
  function outlet(id, index) {
    const key = `${id}:${index}`;
    if (cache.has(key)) return cache.get(key);
    const box = boxes.get(id);
    const kind = box.text?.split(" ")[0];
    let result;
    if (kind === "plugin~") result = input[index];
    else if (kind === "mc.biquad~") result = Array.from({ length: 16 }, (_, i) =>
      mul(inlet(id, 0), biquad(coefficients.modal[i] ?? [0, 0, 0, 0, 0], w)));
    else if (kind === "mc.mixdown~") result = [inlet(id, 0).reduce(add, [0, 0])];
    else if (kind === "mc.unpack~") result = inlet(id, 0)[index];
    else if (kind === "cascade~") result = coefficients.allpass.reduce((signal, c) => mul(signal, biquad(c, w)), inlet(id, 0));
    else if (kind === "line~") {
      const message = boxes.get(incoming(id, 0)[0].source[0]);
      assert.equal(message.text, "$1 20");
      const source = boxes.get(incoming(message.id, 0)[0].source[0]);
      const name = source.saved_attribute_attributes?.valueof?.parameter_longname;
      const value = name === "Filter Mode" ? filterMode : undefined;
      if (value !== undefined) result = [value, 0];
      else if (source.text === "/ 100.") {
        const parameter = boxes.get(incoming(source.id, 0)[0].source[0]);
        assert.equal(parameter.saved_attribute_attributes.valueof.parameter_longname, "Dry Wet");
        assert.equal(parameter.saved_attribute_attributes.valueof.parameter_mmax, 100);
        result = [mix * 100 / Number(source.text.split(" ")[1]), 0];
      }
      else {
        assert.equal(source.text, "expr pow(10., $f1 / 20.)");
        const parameter = boxes.get(incoming(source.id, 0)[0].source[0]);
        assert.equal(parameter.saved_attribute_attributes.valueof.parameter_longname, "Output");
        result = [10 ** (output / 20), 0];
      }
    } else if (kind === "!-~") result = add([Number(box.text.split(" ")[1]), 0], scale(inlet(id, 0), -1));
    else if (kind === "*~") result = mul(inlet(id, 0), inlet(id, 1));
    else if (kind === "+~") result = add(inlet(id, 0), inlet(id, 1));
    else throw new Error(`Unsupported signal object ${box.text}`);
    cache.set(key, result);
    return result;
  }
  const destination = [...boxes.values()].find((box) => box.text === "plugout~");
  return { output: [inlet(destination.id, 0), inlet(destination.id, 1)], transformed };
}
function close(actual, expected) {
  assert.ok(Math.abs(actual[0] - expected[0]) < 2e-8 && Math.abs(actual[1] - expected[1]) < 2e-8,
    `${actual} differs from ${expected}`);
}
test("actual stereo patch implements parallel/modal or series/AP with linear dry/wet and output gain", () => {
  for (const sr of [44100, 48000, 96000]) for (const filterMode of [0, 1]) {
    for (const mix of [0, 0.35, 1]) for (const frequency of [60, 443, 1777, 11000]) {
      const input = [[0.7, -0.2], [-0.13, 0.43]];
      const result = render({ modes: Poles.defaultModes(), sr, frequency, filterMode, mix, output: -3, input });
      const coefficients = Poles.coefficients(result.transformed);
      const h = Poles.response(filterMode ? coefficients.allpass : coefficients.modal, filterMode, sr, frequency);
      const combined = scale(add([1 - mix, 0], scale([h.re, h.im], mix)), 10 ** (-3 / 20));
      input.forEach((signal, i) => close(result.output[i], mul(signal, combined)));
    }
  }
});
test("empty layout and one-sided input preserve dry routing without crossfeed", () => {
  for (const filterMode of [0, 1]) for (const side of [0, 1]) {
    const input = side === 0 ? [[1, 0], [0, 0]] : [[0, 0], [1, 0]];
    const result = render({ modes: [], sr: 48000, frequency: 1000, filterMode, mix: 0.7, output: 0, input });
    close(result.output[1 - side], [0, 0]);
    close(result.output[side], [filterMode ? 1 : 0.3, 0]);
  }
});

test("Modal aligns the two GLOBAL rows, labels and FINE strips with the editor", () => {
  const rect = id => boxes.get(id).presentation_rect;
  const [, , editorWidth, height] = rect("pole-editor");
  assert.equal(height, layout.panelHeight);
  assert.equal(boxes.get("global-title").fontface, font.heading.fontface);
  assert.equal(rect("global-title")[0], editorWidth + layout.margin);
  assert.equal(rect("control-help")[0], rect("global-title")[0]);
  const rows = [["mode", "radius", "rotate"], ["transpose", "mix", "output"]];
  for (const row of rows) {
    let left = rect("global-title")[0];
    for (const id of row) {
      const [x, y, w, h] = rect(id);
      const label = id + "-label";
      assert.deepEqual([x, y, h], [left, rect(row[0])[1], layout.fieldHeight.large]);
      assert.deepEqual(rect(label), [x, y - rect(label)[3], w, rect(label)[3]]);
      assert.deepEqual(boxes.get(label).textcolor, palette.secondary);
      assert.equal(boxes.get(label).fontsize, font.label.fontsize);
      assert.equal(boxes.get(id).fontsize, font.value.fontsize);
      left = x + w + layout.controlGap;
    }
    assert.equal(left - layout.controlGap, patcher.devicewidth - layout.margin);
  }
  for (const [i, id] of rows[0].entries()) {
    const [x, y, w, h] = rect(id);
    assert.deepEqual(rect(rows[1][i]).slice(0, 3), [x, rect("transpose")[1], w]);
    if (id === "mode") continue;
    const [left, top, width, height] = rect(id + "-fine");
    assert.deepEqual([left, top, width], [x, y + h + layout.grid, w]);
    assert(top + height + layout.controlGap <= rect("transpose-label")[1]);
  }
  assert.equal(boxes.get("radius").saved_attribute_attributes.valueof.parameter_units, "%.6f");
  assert.equal(boxes.get("rotate").saved_attribute_attributes.valueof.parameter_units, "%.1f Hz");
});
