import test from "node:test";
import assert from "node:assert/strict";
import { createMirageUI } from "../../scripts/fft-mirage-ui.mjs";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";
import {
  createMirageDelayUI, MIRAGE_DELAY_DEVICE_WIDTH, MIRAGE_DELAY_DEVICE_HEIGHT,
} from "../../scripts/fft-mirage-delay-ui.mjs";

function ui() {
  const result = createMirageDelayUI();
  return { ...result, byId: new Map(result.boxes.map(({ box }) => [box.id, box])) };
}

test("Mirage Delay exposes musical enums and usable initial delay settings", () => {
  const { byId } = ui();
  for (const [id, values, initial] of [
    ["divisions", ["1", "2", "4", "8", "16", "32", "64"], 2],
    ["size", ["1024", "2048", "4096", "8192"], 1],
    ["mode", ["MS", "SYNC"], 0],
    ["note", ["1/32", "1/16", "1/8", "1/4", "1/2", "1/1"], 3],
    ["feel", ["STRAIGHT", "DOTTED", "TRIPLET"], 0],
    ["display", ["IN", "WET", "OUT"], 1],
  ]) {
    const control = byId.get(id);
    const attributes = control.saved_attribute_attributes.valueof;
    assert.equal(control.maxclass, "live.menu");
    assert.equal(control.numinlets, 1);
    assert.equal(control.numoutlets, 3);
    assert.deepEqual(control.outlettype, ["int", "", "float"]);
    assert.deepEqual(attributes.parameter_enum, values);
    assert.equal(attributes.parameter_type, 2);
    assert.deepEqual([attributes.parameter_mmin, attributes.parameter_mmax], [0, values.length - 1]);
    assert.deepEqual(attributes.parameter_initial, [initial]);
  }
  for (const [id, min, max, initial, units] of [
    ["time", 1, 8000, 250, 2],
    ["feedback", 0, 95, 50, 5],
    ["mix", 0, 100, 50, 5],
  ]) {
    const attributes = byId.get(id).saved_attribute_attributes.valueof;
    assert.deepEqual([attributes.parameter_mmin, attributes.parameter_mmax, attributes.parameter_initial[0]], [min, max, initial]);
    assert.equal(attributes.parameter_type, 0, "fractional values and times above 255 require float parameters");
    assert.equal(attributes.parameter_unitstyle, units);
  }
  assert.equal(byId.get("time").maxclass, "live.numbox", "time supports direct numerical entry");
  for (const id of ["time", "feedback", "mix"]) {
    assert.equal(byId.get(id).valuepopup, 0, id);
  }
  for (const id of ["feedback", "mix"]) {
    assert.equal(byId.get(id).shownumber, 1, id);
  }
});

test("REVERSE displays the original enum as a two-state button", () => {
  const reverse = ui().byId.get("reverse");
  assert.equal(reverse.maxclass, "live.text");
  assert.equal(reverse.mode, 1);
  assert.deepEqual([reverse.text, reverse.texton], ["OFF", "ON"]);
  assert.deepEqual(reverse.activebgcolor, palette.surface);
  assert.deepEqual(reverse.activebgoncolor, palette.accent);
  assert.deepEqual(reverse.activetextoncolor, palette.background);
  assert.equal(reverse.varname, "MirageDelayReverse");
  const value = reverse.saved_attribute_attributes.valueof;
  assert.deepEqual(value.parameter_enum, ["OFF", "ON"]);
  assert.deepEqual([value.parameter_type, value.parameter_mmin, value.parameter_mmax], [2, 0, 1]);
  assert.deepEqual(value.parameter_initial, [0]);
});

test("Delay matches FFT Mirage plot alignment, control rows and native dial colors", () => {
  const { byId } = ui();
  const mirage = new Map(createMirageUI().boxes.map(({ box }) => [box.id, box]));
  const rect = id => byId.get(id).presentation_rect;
  for (const id of ["spectrogram-l", "spectrogram-r", "divisions", "size", "display"]) {
    const [x, y, , h] = rect(id);
    const [mx, my, , mh] = mirage.get(id).presentation_rect;
    assert.deepEqual([y, h], [my, mh], id);
    if (id.startsWith("spectrogram")) assert.equal(x, mx);
  }
  for (const [upper, lower] of [["divisions", "display"], ["size", "reverse"], ["mode", "note"], ["time", "feel"]]) {
    const [x, y, w, h] = rect(upper);
    assert.equal(y, rect("divisions")[1]);
    assert.equal(h, layout.fieldHeight.large);
    assert.deepEqual(rect(lower), [x, rect("display")[1], w, h]);
  }
  for (const id of ["feedback", "mix"]) {
    const dial = byId.get(id);
    assert.equal(dial.appearance, mirage.get("mix").appearance);
    assert.equal(dial.fontsize, font.value.fontsize);
    for (const key of ["activedialcolor", "activefgdialcolor", "activeneedlecolor"]) {
      assert.equal(dial[key], undefined);
    }
    const [x, , w] = rect(id);
    const [lx, , lw] = rect(id + "-label");
    assert.equal(x + w / 2, lx + lw / 2);
  }
});

test("all ten controls persist in Live and remain accessible through eight-slot banks", () => {
  const { boxes, parameters } = ui();
  const controls = boxes.map(({ box }) => box).filter((box) => box.parameter_enable === 1);
  assert.deepEqual(controls.map(({ id }) => id).sort(), [
    "display", "divisions", "feedback", "feel", "mix", "mode", "note", "reverse", "size", "time",
  ]);
  assert.equal(new Set(controls.map(({ varname }) => varname)).size, controls.length);
  const banks = Object.values(parameters.parameterbanks);
  assert.deepEqual(banks.map(bank => bank.parameters), [
    ["time", "note", "mode", "feedback", "mix", "reverse", "divisions", "size"],
    ["mode", "time", "note", "feel", "display", "-", "-", "-"],
  ]);
  for (const bank of banks) {
    assert.equal(bank.parameters.length, 8);
    assert.ok(bank.name);
    for (const id of bank.parameters) {
      assert.ok(id === "-" || controls.some((control) => control.id === id), `unknown bank parameter ${id}`);
    }
  }
  for (const control of controls) {
    const attributes = control.saved_attribute_attributes.valueof;
    assert.ok(control.varname.startsWith("MirageDelay"));
    assert.equal(attributes.parameter_initial_enable, 1);
    assert.notEqual(attributes.parameter_invisible, 1);
    assert.deepEqual(parameters[control.id], [attributes.parameter_longname, attributes.parameter_shortname, 0]);
    assert.ok(banks.some((bank) => bank.parameters.includes(control.id)), control.id);
    assert.ok(control.annotation.length > 20);
  }
});

test("ACTUAL and its millisecond readout share a row below NOTE and FEEL", () => {
  const { byId } = ui();
  const rect = id => byId.get(id).presentation_rect;
  const [, y, , height] = rect("actual-label");
  for (const [id, column] of [["actual-label", "note"], ["actual-time", "feel"]]) {
    const [x, , width] = rect(column);
    assert.deepEqual(rect(id), [x, y, width, height], id);
  }
});

test("actual time is read-only and Info View explains the direct dry path and reverse timing", () => {
  const { byId } = ui();
  const actual = byId.get("actual-time");
  assert.equal(actual.maxclass, "comment");
  assert.equal(actual.text, "250.0 ms");
  assert.match(actual.annotation, /Effective delay time/);
  const [, inputY, , inputHeight] = byId.get("feel").presentation_rect;
  const [, dividerY] = byId.get("actual-divider").presentation_rect;
  assert(inputY + inputHeight < dividerY && dividerY < actual.presentation_rect[1]);
  assert.deepEqual(actual.textcolor, palette.text);
  assert.equal(actual.fontsize, font.value.fontsize);
  assert.equal(actual.ignoreclick, 1);
  assert.notEqual(actual.parameter_enable, 1, "derived timing must not become a stale stored parameter");
  assert.equal(byId.get("actual-label").text, "ACTUAL");
  assert.match(byId.get("time").annotation, /minimum/);
  assert.match(byId.get("mix").annotation, /no added FFT delay/);
  assert.match(byId.get("reverse").annotation, /grain-center delay/);
});

test("separate stereo sonograms show scrolling full-band frequency histories", () => {
  const { byId } = ui();
  for (const channel of ["l", "r"]) {
    const graph = byId.get(`spectrogram-${channel}`);
    assert.equal(graph.maxclass, "spectroscope~");
    assert.equal(graph.sono, 1);
    assert.equal(graph.orientation, 0);
    assert.equal(graph.scroll, 2);
    assert.equal(graph.logfreq, 0);
    assert.equal(graph.logamp, 1);
    assert.equal(graph.domain[0], 0);
    assert.equal(graph.numinlets, 2);
    assert.equal(graph.parameter_enable, 0);
    assert.equal(graph.ignoreclick, 1);
    assert.match(byId.get(`frequency-zero-${channel}`).text, /0 Hz/);
    assert.ok(byId.get(`nyquist-label-${channel}`));
    assert.equal(byId.get(`channel-label-${channel}`).text, channel.toUpperCase());
    assert.ok(graph.presentation_rect[2] >= 300, "history remains readable alongside delay controls");
  }
  assert.match(byId.get("axis-caption").text, /LINEAR.*0–NYQUIST/);
  assert.match(byId.get("axis-caption").text, /STEREO L \/ R/);
});

function intersects(a, b) {
  return a[0] < b[0] + b[2] && a[0] + a[2] > b[0]
    && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
}

test("device fits Live's 169-pixel height with usable controls and no overlapping labels", () => {
  const { boxes } = ui();
  assert.equal(MIRAGE_DELAY_DEVICE_HEIGHT, 169);
  assert.ok(MIRAGE_DELAY_DEVICE_WIDTH <= 1050);
  assert.equal(new Set(boxes.map(({ box }) => box.id)).size, boxes.length);
  const controls = boxes.map(({ box }) => box)
    .filter((box) => box.parameter_enable === 1 || box.maxclass === "spectroscope~");
  for (const { box } of boxes) {
    assert.equal(box.presentation, 1);
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, box.id);
    assert.ok(x + width <= MIRAGE_DELAY_DEVICE_WIDTH && y + height <= MIRAGE_DELAY_DEVICE_HEIGHT, box.id);
    if (box.parameter_enable === 1) {
      assert.ok(width >= 60 && height >= 22, `small click target ${box.id}`);
    }
    if (box.maxclass === "comment") {
      for (const control of controls) {
        assert.ok(!intersects(box.presentation_rect, control.presentation_rect), `${box.id} overlaps ${control.id}`);
      }
    }
  }
  controls.forEach((control, index) => controls.slice(index + 1).forEach((other) => {
    assert.ok(!intersects(control.presentation_rect, other.presentation_rect), `${control.id} overlaps ${other.id}`);
  }));
});

test("UI generation has no shared mutable state or nondeterministic values", () => {
  const first = createMirageDelayUI();
  const second = createMirageDelayUI();
  assert.deepEqual(first, second);
  first.boxes.find(({ box }) => box.id === "size").box.saved_attribute_attributes.valueof.parameter_enum[0] = "changed";
  first.boxes[0].box.bgcolor[0] = 1;
  first.parameters.parameterbanks[0].parameters[0] = "changed";
  assert.deepEqual(second, createMirageDelayUI());
});
