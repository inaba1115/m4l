import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const uiSource = readFileSync(new URL("../../jsui/polaris.modal.ui.js", import.meta.url), "utf8");
const modelSource = readFileSync(new URL("../../javascript/polaris.poles.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected, tolerance = 1e-7) => {
  assert(Number.isFinite(actual));
  assert(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
};

// Execute the shipped ES5 UI and model together. This checks messages and
// gestures with Max-like callbacks; Max/Live drawing and audio still need a host.
function device() {
  const packets = [];
  const drawing = [];
  let notifications = 0;
  const mgraphics = { relative_coords: 0, autofill: 0 };
  mgraphics.text_measure = text => [text.length * 6, 10];
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "fill", "stroke", "set_line_width", "move_to", "line_to", "ellipse",
    "set_source_rgba", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const argument of args) {
        if (typeof argument === "number") assert(Number.isFinite(argument), `${name} received a nonfinite coordinate`);
      }
      drawing.push([name, ...args]);
    };
  }
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 720, 169] },
    outlet: (...args) => packets.push(plain(args)),
    notifyclients: () => { notifications++; },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });
  return {
    ui, packets, drawing,
    get notifications() { return notifications; },
    empty() { packets.length = 0; drawing.length = 0; },
    click(x, y, { shift = 0, option = 0 } = {}) { ui.onclick(x, y, 1, 0, shift, 0, option, 0); },
    control(id, end) {
      ui.buildControls();
      const control = ui.controls.find((item) => item.id === id);
      assert(control, `Missing control ${id}`);
      const x = end === "-" ? control.x + 5 : end === "+" ? control.x + control.w - 5 : control.x + control.w / 2;
      this.click(x, control.y + control.h / 2);
      return control;
    },
    circle() {
      for (let attempt = 0; attempt < 4 && ui.generator !== 3; attempt++) this.control("generator");
      assert.equal(ui.generator, 3, "CIRCLE must be reachable without changing earlier generator indexes");
    },
  };
}

function samePoint(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) < 1e-7;
}

// Expand the actual DSP poles independently of the guide helper. Endpoint
// conjugates and truly coincident pairs must share one visible position.
function actualPositions(ui) {
  const result = [];
  for (const pole of ui.poles) {
    for (const sign of [1, -1]) {
      const point = {
        x: 73 + Math.cos(sign * pole.theta) * pole.radius * 46,
        y: 88 - Math.sin(sign * pole.theta) * pole.radius * 46,
      };
      if (!result.some((existing) => samePoint(existing, point))) result.push(point);
    }
  }
  return result;
}

function assertActualGuide(ui) {
  const actual = actualPositions(ui);
  const vertices = Array.from(ui.circleVertices());
  assert.equal(vertices.length, actual.length);
  for (const point of actual) assert(vertices.some((vertex) => samePoint(point, vertex)), "guide must use current pole coordinates");
  for (let index = 1; index < vertices.length; index++) {
    assert(vertices[index].angle >= vertices[index - 1].angle, "guide vertices must be ordered around the circle");
  }
  return vertices;
}

function assertReplacement(packets, active) {
  assert.equal(packets.length, 18);
  assert.deepEqual(packets[0], [2, "bang"], "clear precedes every replacement coefficient");
  for (let index = 0; index < 16; index++) {
    const packet = packets[index + 1];
    assert.deepEqual(packet.slice(0, 4), [0, "setvalue", index + 1, "list"]);
    assert.equal(packet.length, 9);
    const coefficients = packet.slice(4);
    assert(coefficients.every(Number.isFinite));
    if (index >= active) assert.deepEqual(coefficients, [0, 0, 0, 0, 0]);
    else {
      const [, , , b1, b2] = coefficients;
      assert(b2 > 0 && b2 < 1, "every emitted section stays inside the unit circle");
      assert(Math.abs(b1) <= 2 * Math.sqrt(b2) + 1e-12);
    }
  }
  const [outlet, allpass] = packets[17];
  assert.equal(outlet, 1);
  assert.equal(allpass.length, 80);
  assert(allpass.every(Number.isFinite));
  for (let index = 0; index < 16; index++) {
    const coefficients = allpass.slice(index * 5, index * 5 + 5);
    if (index >= active) assert.deepEqual(coefficients, [1, 0, 0, 0, 0]);
    else {
      close(coefficients[0], coefficients[4]);
      close(coefficients[1], coefficients[3]);
      assert.equal(coefficients[2], 1);
    }
  }
}

function guideSegments(d) {
  d.drawing.length = 0;
  d.ui.drawCircleLinks();
  const segments = [];
  let previous;
  for (const [name, x, y] of d.drawing) {
    if (name === "move_to") previous = { x, y };
    if (name === "line_to") {
      assert(previous, "a guide segment must start at a defined point");
      segments.push([previous, { x, y }]);
      previous = { x, y };
    }
  }
  return segments;
}

function edgeKey(a, b) {
  return [a, b].sort((x, y) => x - y).join(":");
}

function guideEdges(d, vertices) {
  return guideSegments(d).map(([a, b]) => {
    const first = vertices.findIndex((point) => samePoint(point, a));
    const second = vertices.findIndex((point) => samePoint(point, b));
    assert(first >= 0 && second >= 0, "links must terminate at visible poles");
    assert.notEqual(first, second, "links must not draw zero-length edges");
    return edgeKey(first, second);
  }).sort();
}

test("CIRCLE is appended to the generator cycle and stages its own N without changing poles", () => {
  const d = device();
  const layout = plain(d.ui.getvalueof());
  d.control("count", "+");
  assert.equal(d.ui.generateCount, 9);
  for (const [index, label] of [[1, "KEYBOARD"], [2, "SCALE"], [3, "CIRCLE"]]) {
    d.control("generator");
    d.ui.buildControls();
    assert.equal(d.ui.generator, index);
    assert.equal(d.ui.controls.find((control) => control.id === "generator").label, label);
  }
  assert.equal(d.ui.circleCount, 5);
  assert.equal(d.ui.controlValue("count"), 5);
  assert.equal(d.ui.controls.find((control) => control.id === "count").label, "N 5");
  assert(d.ui.controls.some((control) => control.label === "BASE VERTICES"));
  d.control("count", "+");
  const control = d.control("count");
  const x = control.x + control.w / 2;
  const y = control.y + control.h / 2;
  d.ui.ondrag(x, y - 12, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(x, y - 12, 0, 0, 0, 0, 0, 0);
  assert.equal(d.ui.circleCount, 8);
  assert.equal(d.ui.generateCount, 9);
  d.ui.setControlValue("count", 1000);
  assert.equal(d.ui.circleCount, 31);
  d.control("count", "+");
  assert.equal(d.ui.circleCount, 31);
  d.ui.setControlValue("count", -1000);
  assert.equal(d.ui.circleCount, 1);
  d.control("count", "-");
  assert.equal(d.ui.circleCount, 1);
  d.control("generator");
  assert.equal(d.ui.generator, 0);
  assert.equal(d.ui.controlValue("count"), 9);
  d.ui.setControlValue("count", 1000);
  assert.equal(d.ui.generateCount, 16, "other generators retain the 16-pair count limit");
  d.circle();
  assert.equal(d.ui.controlValue("count"), 1);
  assert.deepEqual(plain(d.ui.getvalueof()), layout);
  assert.equal(d.packets.filter(([port]) => port !== 5).length, 0, "only GeneratorSettings may be published");
  assert.equal(d.notifications, 0);
});

test("CIRCLE GEN spaces odd and even vertex counts evenly at zero Rotate and Transpose", () => {
  for (const rate of [44100, 48000, 96000, 768000]) {
    for (const vertices of [1, 2, 5, 6, 30, 31]) {
      const d = device();
      d.ui.samplerate(rate);
      d.ui.radius(.81);
      d.circle();
      d.ui.setControlValue("count", vertices);
      d.empty();
      d.control("generate");
      const pairCount = Math.floor(vertices / 2) + 1;
      assert.equal(d.ui.modes.length, pairCount);
      assert.equal(d.ui.poles.length, pairCount);
      const positions = assertActualGuide(d.ui);
      assert.equal(positions.length, vertices, `N=${vertices} must count visible positions, not pairs`);
      for (let index = 0; index < vertices; index++) {
        const theta = index * 2 * Math.PI / vertices;
        const expected = { x: 73 + .81 * 46 * Math.cos(theta), y: 88 - .81 * 46 * Math.sin(theta) };
        assert(positions.some((point) => samePoint(point, expected)), `missing vertex ${index} at ${rate} Hz`);
      }
      for (let index = 0; index < pairCount; index++) {
        close(d.ui.poles[index].frequency, rate * index / vertices);
        close(d.ui.poles[index].radius, .81);
        assert.equal(d.ui.modes[index].radiusRatio, 1);
      }
      assertReplacement(d.packets, pairCount);
      assert.equal(d.notifications, 1);
    }
  }
});

test("setting Rotate and Transpose before or after CIRCLE GEN gives the same layout and filters", () => {
  for (const [rate, count, rotate, transpose] of [
    [48000, 5, 100, 0],
    [48000, 5, 0, -12],
    [48000, 5, 100, -12],
    [44100, 6, -713.25, 7],
    [48000, 1, -100, 0],
    [48000, 2, 0, 12], // Nyquist folds onto DC.
    [96000, 30, -12000, 24],
    [768000, 31, 12000, -24],
  ]) {
    const d = device();
    d.ui.samplerate(rate);
    d.circle();
    d.ui.setControlValue("count", count);
    d.control("generate");
    const base = plain(d.ui.getvalueof());
    const regular = plain(assertActualGuide(d.ui));

    d.ui.rotate(rotate);
    d.ui.transpose(transpose);
    const poles = plain(d.ui.poles);
    const vertices = plain(assertActualGuide(d.ui));
    const sections = plain(d.ui.sections);

    d.empty();
    d.control("generate");
    assertReplacement(d.packets, Math.floor(count / 2) + 1);
    assert.deepEqual(plain(d.ui.getvalueof()), base, "GEN must store the untransformed layout");
    assert.deepEqual(plain(d.ui.poles), poles);
    assert.deepEqual(plain(assertActualGuide(d.ui)), vertices);
    assert.deepEqual(plain(d.ui.sections), sections);

    d.ui.rotate(0);
    d.ui.transpose(0);
    assert.deepEqual(plain(assertActualGuide(d.ui)), regular);
  }
});

test("recall keeps a compensated CIRCLE layout until GEN applies Transpose then Rotate", () => {
  const d = device();
  d.ui.samplerate(48000);
  d.ui.transpose(-12);
  d.ui.rotate(100);
  // Layout saved by the previous generator with these same globals.
  const saved = [1, 3, -200, 1, 19000, 1, 38200, 1];
  d.ui.setvalueof(...saved);
  d.ui.loadbang();
  d.circle();
  assert.deepEqual(plain(d.ui.getvalueof()), saved);
  assert.deepEqual(Array.from(d.ui.poles, (pole) => pole.frequency), [0, 9600, 19200]);
  assert.equal(assertActualGuide(d.ui).length, 5);

  d.control("generate");
  assert.deepEqual(plain(d.ui.getvalueof()), [1, 3, 0, 1, 9600, 1, 19200, 1]);
  assert.deepEqual(Array.from(d.ui.poles, (pole) => pole.frequency), [100, 4900, 9700]);
  assert.equal(assertActualGuide(d.ui).length, 6, "the DC vertex splits into a conjugate pair");
});

test("CIRCLE POLY/STAR links use all visible vertices, including both cycles of a six-point star", () => {
  for (const count of [5, 6]) {
    const d = device();
    d.circle();
    d.ui.setControlValue("count", count);
    d.control("generate");
    const state = plain(d.ui.getvalueof());
    const coefficients = plain(d.ui.sections);
    const notifications = d.notifications;
    const vertices = assertActualGuide(d.ui);
    assert.equal(d.ui.circleLinkMode, 2, "STAR is the initial guide choice");
    d.empty();
    const expectedEdges = (step) => Array.from({ length: count }, (_, index) => edgeKey(index, (index + step) % count)).sort();
    assert.deepEqual(guideEdges(d, vertices), expectedEdges(2));
    const starSegments = guideSegments(d);
    d.drawing.length = 0;
    d.ui.drawPlane();
    const firstPole = d.ui.polePoint(d.ui.poles[0], false, false);
    const firstCross = d.drawing.findIndex(([name, x, y]) => name === "move_to"
      && samePoint({ x, y }, { x: firstPole.x - 2.7, y: firstPole.y - 2.7 }));
    assert(firstCross >= 0);
    for (const [start, end] of starSegments) {
      const rendered = d.drawing.findIndex(([name, x, y], index, calls) => name === "move_to"
        && samePoint({ x, y }, start) && calls[index + 1]?.[0] === "line_to"
        && samePoint({ x: calls[index + 1][1], y: calls[index + 1][2] }, end));
      assert(rendered >= 0 && rendered < firstCross, "drawPlane must render every guide edge behind the pole markers");
    }
    d.control("circlelink");
    assert.equal(d.ui.circleLinkMode, 0);
    assert.deepEqual(guideSegments(d), []);
    d.control("circlelink");
    assert.equal(d.ui.circleLinkMode, 1);
    assert.deepEqual(guideEdges(d, vertices), expectedEdges(1));
    d.control("circlelink");
    assert.equal(d.ui.circleLinkMode, 2);
    assert.deepEqual(guideEdges(d, vertices), expectedEdges(2));
    d.control("count", "+");
    assert.deepEqual(guideEdges(d, vertices), expectedEdges(2), "staged N must not alter existing links");
    d.control("generator");
    assert.deepEqual(guideSegments(d), [], "links are hidden outside CIRCLE");
    assert.deepEqual(plain(d.ui.getvalueof()), state);
    assert.deepEqual(plain(d.ui.sections), coefficients);
    assert.equal(d.notifications, notifications);
    assert.equal(d.packets.filter(([port]) => port !== 5).length, 0, "only GeneratorSettings may be published");
  }
});

test("CIRCLE guides deduplicate coincident physical poles without losing different radii", () => {
  const d = device();
  d.ui.setvalueof(1, 6, 0, 1, 0, 1, 24000, 1, 12000, 1, 12000, 1, 12000, .5);
  d.circle();
  const positions = assertActualGuide(d.ui);
  assert.equal(positions.length, 6, "DC, Nyquist, and the two distinct radii give six positions");
  d.empty();
  const edges = guideEdges(d, positions);
  assert.equal(new Set(edges).size, 6);
  assert.equal(d.packets.length, 0);
});

test("CIRCLE links follow later pole/global edits and restored layouts without regenerating a hidden shape", () => {
  const d = device();
  d.circle();
  d.control("generate");
  const initial = plain(d.ui.circleVertices());
  d.ui.radius(.73);
  d.ui.rotate(713.25);
  d.ui.transpose(7);
  d.ui.selected = 1;
  d.click(210, 130);
  d.ui.ondrag(210, 112, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(210, 112, 0, 0, 0, 0, 0, 0);
  d.click(340, 130);
  d.ui.ondrag(340, 140, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(340, 140, 0, 0, 0, 0, 0, 0);
  const edited = assertActualGuide(d.ui);
  assert.notDeepEqual(plain(edited), initial);
  const state = plain(d.ui.getvalueof());
  d.ui.setControlValue("count", 11);
  d.control("circlelink");
  const restored = device();
  restored.ui.radius(.73);
  restored.ui.rotate(713.25);
  restored.ui.transpose(7);
  restored.ui.setvalueof(...state);
  restored.ui.loadbang();
  assert.deepEqual(plain(restored.ui.getvalueof()), state);
  assert.equal(restored.ui.generator, 0, "generator selection is a tool choice, not saved pole state");
  restored.empty();
  restored.circle();
  assert.equal(restored.ui.circleCount, 5);
  assert.equal(restored.ui.circleLinkMode, 2);
  assert.deepEqual(plain(assertActualGuide(restored.ui)), plain(edited));
  assert.deepEqual(plain(restored.ui.getvalueof()), state, "selecting CIRCLE must retain restored edits");
  assert.equal(restored.packets.filter(([port]) => port !== 5).length, 0, "only GeneratorSettings may be published");
  assert.equal(restored.notifications, 0);
  restored.control("clear");
  assert.deepEqual(plain(restored.ui.circleVertices()), []);
  assert.deepEqual(guideSegments(restored), []);
});

test("CIRCLE has no hidden Lo/Hi number-dialog or double-click-reset hit targets", () => {
  const d = device();
  d.ui.buildControls();
  const linearControls = Array.from(d.ui.controls).filter((control) => control.id === "low" || control.id === "high");
  d.ui.linearLow = 123.45;
  d.ui.linearHigh = 9876.5;
  const state = plain(d.ui.getvalueof());
  d.circle();
  d.ui.buildControls();
  assert(!d.ui.controls.some((control) => control.id === "low" || control.id === "high"));
  for (const control of linearControls) {
    const x = control.x + control.w / 2;
    const y = control.y + control.h / 2;
    d.click(x, y, { option: 1 });
    d.ui.ondblclick(x, y, 1, 0, 0, 0, 0, 0);
  }
  assert.equal(d.ui.linearLow, 123.45);
  assert.equal(d.ui.linearHigh, 9876.5);
  assert.deepEqual(plain(d.ui.getvalueof()), state);
  assert.equal(d.packets.filter(([port]) => port !== 5).length, 0, "only GeneratorSettings may be published");
  assert.equal(d.notifications, 0);
});

test("CIRCLE paints finite geometry in both DSP modes at count/radius limits and after clearing", () => {
  const d = device();
  d.circle();
  for (const count of [1, 2, 5, 6, 31]) {
    d.ui.setControlValue("count", count);
    d.control("generate");
    for (const radius of [.05, .99999]) {
      d.ui.radius(radius);
      for (const mode of [0, 1]) {
        d.ui.mode(mode);
        for (let link = 0; link < 3; link++) {
          d.control("circlelink");
          d.empty();
          d.ui.paint();
          assert(d.drawing.some((call) => call[0] === "show_text" && call[1] === "CIRCLE"));
          assert(d.drawing.some((call) => call[0] === "show_text" && call[1] === "BASE VERTICES"));
          assert.equal(d.packets.length, 0);
        }
        if (mode === 1) assert(d.ui.curve.every((point) => Math.abs(point.db) < 1e-7));
      }
    }
  }
  d.control("clear");
  d.ui.box.rect = [0, 0, 1440, 338];
  d.empty();
  d.ui.paint();
  assert(d.drawing.some((call) => call[0] === "scale" && call[1] === 2 && call[2] === 2));
  assert.equal(d.packets.length, 0);
});
