import test from "node:test";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";
import assert from "node:assert/strict";
import { createMirageUI, MIRAGE_DEVICE_WIDTH, MIRAGE_DEVICE_HEIGHT } from "../../scripts/fft-mirage-ui.mjs";

function ui() {
  const result = createMirageUI();
  return { ...result, byId: new Map(result.boxes.map(({ box }) => [box.id, box])) };
}

test("FFT Mirage exposes the agreed enum values and new-device defaults to Live", () => {
  const { byId } = ui();
  for (const [id, values, initial] of [
    ["divisions", ["1", "2", "4", "8", "16", "32", "64"], 2],
    ["size", ["1024", "2048", "4096", "8192"], 1],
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
    assert.equal(attributes.parameter_mmin, 0);
    assert.equal(attributes.parameter_mmax, values.length - 1);
    assert.deepEqual(attributes.parameter_initial, [initial]);
  }
  const mix = byId.get("mix").saved_attribute_attributes.valueof;
  assert.deepEqual([mix.parameter_mmin, mix.parameter_mmax, mix.parameter_initial[0]], [0, 100, 50]);
  assert.equal(mix.parameter_unitstyle, 5, "Live must display percent units");
  assert.equal(byId.get("mix").shownumber, 1, "dry/wet is visible without hovering");
  assert.equal(byId.get("mix").valuepopup, 0, "show the percentage only once");
});

test("DRY / WET uses the native dial arc and needle colors like Polaris Exciter", () => {
  const dial = ui().byId.get("mix");
  assert.equal(dial.maxclass, "live.dial");
  assert.equal(dial.appearance, 3);
  for (const attr of ["activedialcolor", "activefgdialcolor", "activeneedlecolor"]) {
    assert.equal(dial[attr], undefined, attr);
  }
});

test("all user controls are named, saved Live parameters and accessible in the device bank", () => {
  const { boxes, parameters } = ui();
  const controls = boxes.map(({ box }) => box).filter((box) => box.parameter_enable === 1);
  assert.deepEqual(controls.map(({ id }) => id).sort(), ["display", "divisions", "mix", "size"]);
  assert.equal(new Set(controls.map(({ varname }) => varname)).size, controls.length);
  for (const control of controls) {
    const attributes = control.saved_attribute_attributes.valueof;
    assert.ok(control.varname);
    assert.equal(attributes.parameter_initial_enable, 1);
    assert.notEqual(attributes.parameter_invisible, 1);
    assert.deepEqual(parameters[control.id], [attributes.parameter_longname, attributes.parameter_shortname, 0]);
    assert.ok(parameters.parameterbanks[0].parameters.includes(control.id));
  }
  assert.deepEqual(parameters.parameterbanks[0].parameters,
    ["divisions", "size", "mix", "display", "-", "-", "-", "-"]);
  assert.equal(parameters.parameterbanks[0].name, "FFT Mirage");
});

test("spectrogram shows scrolling time history and a linear full-band frequency axis", () => {
  const { byId } = ui();
  for (const channel of ["l", "r"]) {
    const graph = byId.get(`spectrogram-${channel}`);
    assert.equal(graph.maxclass, "spectroscope~");
    assert.equal(graph.sono, 1, "Max's sonogram mode is the time-frequency display");
    assert.equal(graph.orientation, 0, "time runs horizontally");
    assert.equal(graph.scroll, 2, "history must scroll, not periodically overwrite in place");
    assert.equal(graph.logfreq, 0, "equal mirrored bands need equal visual heights");
    assert.equal(graph.logamp, 1);
    assert.equal(graph.domain[0], 0);
    assert.equal(graph.numinlets, 2);
    assert.equal(graph.parameter_enable, 0);
    assert.equal(graph.ignoreclick, 1, "clicking the display must not change graph settings");
    assert.match(byId.get(`frequency-zero-${channel}`).text, /0 Hz/);
    assert.ok(byId.get(`nyquist-label-${channel}`));
    assert.equal(byId.get(`channel-label-${channel}`).text, channel.toUpperCase());
  }
  assert.match(byId.get("axis-caption").text, /LINEAR.*0–NYQUIST/);
  assert.match(byId.get("axis-caption").text, /STEREO L \/ R/);
});

test("FFT Mirage aligns the menus and dial in two columns using the shared theme", () => {
  const { byId } = ui();
  const rect = id => byId.get(id).presentation_rect;
  for (const [id, style] of [["title", font.title], ["control-title", font.heading]]) {
    assert.equal(byId.get(id).fontsize, style.fontsize);
    assert.equal(byId.get(id).fontface, style.fontface);
  }
  const [left, top, width, height] = rect("divisions");
  const right = left + width + layout.controlGap;
  const lower = rect("display")[1];
  assert.equal(height, layout.fieldHeight.large);
  assert.deepEqual(rect("size"), [right, top, width, height]);
  assert.deepEqual(rect("display"), [left, lower, width, height]);
  assert.equal(right + width, MIRAGE_DEVICE_WIDTH - layout.margin);
  assert.equal(rect("mix")[1], lower);
  assert.equal(rect("mix")[0] + rect("mix")[2] / 2, right + width / 2);
  assert.equal(byId.get("mix-label").text, "DRY / WET");
  for (const id of ["divisions", "size", "display", "mix"]) {
    const label = byId.get(id + "-label");
    const [x, y, w, h] = label.presentation_rect;
    assert.equal(x, id === "size" || id === "mix" ? right : left);
    assert.equal(w, width);
    assert.equal(y + h + layout.grid, rect(id)[1]);
    assert.equal(label.fontsize, font.label.fontsize);
    assert.deepEqual(label.textcolor, palette.secondary);
    assert.equal(byId.get(id).fontsize, font.value.fontsize);
  }
});

test("both channels use matching plot frames and readable frequency axes", () => {
  const { byId } = ui();
  const rect = id => byId.get(id).presentation_rect;
  const [left, top, width, height] = rect("plot-frame-l");
  assert.deepEqual(rect("plot-frame-r"), [left, top + height + layout.controlGap, width, height]);
  assert.equal(rect("control-divider")[0] - left - width, layout.sectionGap);
  for (const channel of ["l", "r"]) {
    const y = rect("plot-frame-" + channel)[1];
    const border = layout.divider;
    assert.deepEqual(rect("spectrogram-" + channel),
      [left + border, y + border, width - 2 * border, height - 2 * border]);
    const nyquist = byId.get("nyquist-label-" + channel);
    const zero = byId.get("frequency-zero-" + channel);
    assert.equal(nyquist.text, "NYQ");
    assert.equal(nyquist.presentation_rect[1], y);
    assert.equal(zero.presentation_rect[1] + zero.presentation_rect[3], y + height);
    for (const label of [nyquist, zero]) {
      assert.ok(label.fontsize >= font.axis.min && label.fontsize <= font.axis.max);
      assert.equal(label.ignoreclick, 1);
    }
  }
});

function intersects(a, b) {
  return a[0] < b[0] + b[2] && a[0] + a[2] > b[0]
    && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
}

test("presentation fits Live's device height, with labels clear of controls and graph", () => {
  const { boxes, byId } = ui();
  assert.equal(new Set(boxes.map(({ box }) => box.id)).size, boxes.length);
  assert.equal(MIRAGE_DEVICE_HEIGHT, 169);
  const controls = ["divisions", "size", "mix", "display", "spectrogram-l", "spectrogram-r"]
    .map((id) => byId.get(id));
  for (const { box } of boxes) {
    assert.equal(box.presentation, 1);
    const [x, y, w, h] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0, box.id);
    assert.ok(x + w <= MIRAGE_DEVICE_WIDTH && y + h <= MIRAGE_DEVICE_HEIGHT, box.id);
    if (box.maxclass === "comment") {
      for (const control of controls) {
        assert.ok(!intersects(box.presentation_rect, control.presentation_rect), `${box.id} overlaps ${control.id}`);
      }
    }
  }
  controls.forEach((control, index) => controls.slice(index + 1).forEach((other) => {
    assert.ok(!intersects(control.presentation_rect, other.presentation_rect), `${control.id} overlaps ${other.id}`);
  }));
  assert.ok(byId.get("spectrogram-l").presentation_rect[2] > MIRAGE_DEVICE_WIDTH / 2);
});

test("UI generation is deterministic and does not share mutable state between devices", () => {
  const first = createMirageUI();
  const second = createMirageUI();
  assert.deepEqual(first, second);
  first.boxes.find(({ box }) => box.id === "size").box.saved_attribute_attributes.valueof.parameter_enum[0] = "changed";
  first.boxes[0].box.bgcolor[0] = 1;
  first.parameters.parameterbanks[0].parameters[0] = "changed";
  assert.deepEqual(second, createMirageUI());
});
