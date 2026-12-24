import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { palette } from "../../scripts/ui-theme.mjs";

const source = readFileSync(new URL("../../jsui/scatter.brain.ui.js", import.meta.url), "utf8");
const model = readFileSync(new URL("../../javascript/scatter.brain.model.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
function device(width = 225, height = 156) {
  const drawing = [], events = [], mgraphics = {}, captions = [];
  // Official MGraphics API allowlist: notably no undocumented clip() call.
  for (const name of ["init", "save", "restore", "rectangle", "ellipse", "fill", "stroke", "move_to", "line_to",
    "set_source_rgba", "set_line_width", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const value of args) if (typeof value === "number") assert.ok(Number.isFinite(value), `${name}: ${value}`);
      drawing.push([name, ...args]);
    };
  }
  mgraphics.redraw = () => events.push("redraw");
  mgraphics.text_measure = (text) => [text.length * 5, 9];
  const ui = vm.createContext({ mgraphics, box: { rect: [12, 8, 12 + width, 8 + height] },
    outlet(port, selector, text) {
      assert.equal(port, 0);
      assert.equal(selector, "set");
      captions.push(text.trim());
    },
    include(name) { assert.equal(name, "scatter.brain.model.js"); vm.runInContext(model, ui); } });
  vm.runInContext(source, ui, { filename: "scatter.brain.ui.js" });
  return { ui, drawing, events, captions, paint() { drawing.length = 0; ui.paint(); return drawing; } };
}

test("golden geometry and circle radius keep equal x/y distances even after nonuniform resizing", () => {
  for (const [width, height] of [[225, 156], [450, 312], [400, 139], [225, 300]]) {
    const d = device(width, height), g = d.ui.geometry(), phi = (1 + Math.sqrt(5)) / 2;
    close(g.width / g.height, phi);
    close(g.unit, g.height);
    assert.ok(g.x >= 4 && g.y >= 4);
    assert.ok(g.x + g.width <= width - 3.999999);
    assert.ok(g.y + g.height <= height - 3.999999);
    d.ui.voice_on(1, 0.7, 0.4, 25, 1, 60);
    const circles = d.paint().filter(([name, , , w, h]) => name === "ellipse" && w > 10 && h > 10);
    assert.equal(circles.length, 2, "one circle fill and one outline");
    for (const [, x, y, w, h] of circles) {
      close(w, g.unit * 0.5); close(w, h);
      close(x + w / 2, g.x + 0.7 * g.unit); close(y + h / 2, g.y + 0.4 * g.unit);
    }
  }
});

test("all 128 points retain positions through every range/root/scale change", () => {
  const d = device(), before = plain(d.ui.points);
  assert.equal(before.length, 128);
  for (let scale = 0; scale < 8; scale++) for (let root = 0; root < 12; root++) {
    d.ui.scale(scale); d.ui.root(root); d.ui.low(60); d.ui.high(72);
    for (let pitch = 0; pitch < 128; pitch++) {
      const data = d.ui.pointData(pitch), allowed = d.ui.ScatterBrainModel.SCALES[scale];
      const expected = pitch >= 60 && pitch <= 72 && allowed.includes((pitch - root + 120) % 12);
      assert.equal(data.eligible, expected, `pitch${pitch}, scale${scale}, root${root}`);
      assert.equal(data.x, before[pitch].x); assert.equal(data.y, before[pitch].y);
    }
  }
  d.ui.seed(999999); assert.notDeepEqual(plain(d.ui.points), before);
  d.ui.seed(1); assert.deepEqual(plain(d.ui.points), before);
  d.ui.seed(123.6); assert.equal(d.ui.seedValue, 124, "Float parameter + integer units uses the engine's seed rounding");
  d.ui.seed(Infinity); assert.equal(d.ui.seedValue, 124);
  d.ui.seed(1000001); assert.equal(d.ui.seedValue, 999999);
});

test("overlapping owners stay highlighted until the last matching voice releases, independent of filters", () => {
  const d = device();
  d.ui.voice_on(1, 0.4, 0.4, 20, 1, 60, 64);
  d.ui.voice_on(2, 0.8, 0.2, 35, 1, 60, 67);
  assert.equal(d.ui.pointData(60).owners, 2);
  d.ui.low(100); d.ui.root(3); d.ui.radius(0); d.ui.mode(2);
  assert.equal(d.ui.pointData(60).eligible, false);
  assert.equal(d.ui.pointData(60).held, true, "parameter changes do not retroactively change a chord");
  assert.equal(d.ui.voices.v1.radius, 20);
  d.ui.voice_off(1);
  assert.equal(d.ui.pointData(60).held, true);
  assert.equal(d.ui.pointData(64).held, false);
  assert.equal(d.ui.pointData(67).held, true);
  d.ui.voice_off(2); assert.equal(d.ui.pointData(60).held, false);
  d.ui.voice_off(2); assert.equal(d.ui.heldCounts[60], 0, "duplicate release cannot underflow");
});

test("seed changes retain original held snapshots and distinguish them from the new map", () => {
  const d = device(), first = plain(d.ui.points);
  d.ui.voice_on(1, first[60].x, first[60].y, 20, 1, 60, 64);
  d.ui.seed(7);
  assert.equal(d.ui.heldCounts[60], 1);
  assert.equal(d.ui.pointData(60).held, false, "the newly scattered position has no owner yet");
  assert.deepEqual(plain(d.ui.voices.v1.points), first);
  assert.equal(d.captions.at(-1), "HELD FROM PREVIOUS SEED");
  d.ui.voice_on(2, 0.8, 0.5, 5, 7, 60);
  assert.equal(d.ui.heldCounts[60], 2); assert.equal(d.ui.pointData(60).owners, 1);
  d.ui.voice_off(1); assert.equal(d.ui.pointData(60).held, true);
  assert.equal(d.captions.at(-1), "");
  d.ui.clearvoices();
  assert.deepEqual(plain(d.ui.heldCounts), Array(128).fill(0));
  assert.deepEqual(plain(d.ui.voices), {});
});

test("filtered, eligible and held points use distinct fills and old notes keep their original ring centers", () => {
  const d = device(), g = d.ui.geometry();
  const original = d.ui.position(d.ui.points[60], g);
  d.ui.voice_on(1, 0.5, 0.5, 20, 1, 60);
  d.ui.seed(7);
  d.ui.low(60); d.ui.high(62); // C major admits only C3 and D3 in this range.
  d.ui.voice_on(2, 0.6, 0.4, 10, 7, 60);
  const dots = [], legend = [];
  let color, ellipse;
  for (const [op, ...args] of d.paint()) {
    if (op === "set_source_rgba") color = args;
    if (op === "ellipse") ellipse = args;
    if (op === "fill" || op === "stroke") {
      if (ellipse && ellipse[2] < 10) {
        const [x, y, width, height] = ellipse;
        const group = y > g.y + g.height ? legend : dots;
        group.push({ op, color, x: x + width / 2, y: y + height / 2, width });
      }
      ellipse = null;
    }
  }
  assert.equal(dots.length, 129);
  const filtered = dots.slice(0, 126);
  assert.ok(filtered.every((dot) => dot.op === "fill" && dot.color.join() === plain(d.ui.C.muted).join()));
  const [eligible, held, ring] = dots.slice(-3);
  assert.ok(filtered[0].width < eligible.width && eligible.width < held.width);
  for (const [dot, pitch, expected] of [[eligible, 62, palette.accent], [held, 60, palette.highlight]]) {
    const p = d.ui.position(d.ui.points[pitch], g);
    assert.equal(dot.op, "fill");
    assert.deepEqual(dot.color, expected);
    close(dot.x, p.x); close(dot.y, p.y);
  }
  assert.deepEqual(legend.map(({ color, width }) => [color, width]),
    [filtered[0], eligible, held].map(({ color, width }) => [color, width]));
  assert.equal(ring.op, "stroke");
  assert.deepEqual(ring.color, plain(d.ui.C.previous));
  close(ring.x, original.x); close(ring.y, original.y);
  d.ui.voice_off(1);
  assert.equal(d.paint().filter(([op, , y]) => op === "ellipse" && y < g.y + g.height).length, 130, "128 points and the current circle fill and outline");
});

test("the three legend labels stay gray and regular below the plot during hover and seed changes", () => {
  const d = device(), g = d.ui.geometry();
  close(g.height, 131);
  close(g.y, 4);
  d.ui.voice_on(1, 0.5, 0.5, 20, 1, 60);
  d.ui.seed(7);
  const p = d.ui.position(d.ui.points[126], g);
  d.ui.onidle(p.x, p.y);
  assert.equal(d.captions.at(-1), "HELD FROM PREVIOUS SEED");
  const count = d.captions.length;
  const labels = [];
  let color, face, size, pos, marker, end = g.x;
  for (const [op, ...args] of d.paint()) {
    if (op === "set_source_rgba") color = args;
    if (op === "select_font_face") face = args;
    if (op === "set_font_size") size = args[0];
    if (op === "move_to") pos = args;
    if (op === "ellipse") marker = args;
    if (op === "show_text") {
      const [x, y] = pos;
      assert.deepEqual(face, ["Arial"]);
      assert.equal(size, 9);
      assert.deepEqual(color, palette.muted);
      assert.ok(y - size > g.y + g.height && y < g.canvasHeight);
      if (labels.length < 3) {
        assert.ok(marker[0] >= end && marker[0] + marker[2] < x && marker[1] > g.y + g.height);
        if (!labels.length) assert.ok(marker[0] - g.x <= 2);
        else assert.ok(marker[0] - end >= 8 && marker[0] - end <= 10);
      } else {
        assert.ok(x >= end + 8, "leave a gap between Held and the pitch");
      }
      labels.push(args[0]);
      end = x + args[0].length * 5;
    }
  }
  assert.deepEqual(labels, ["Filtered", "Eligible", "Held", "F#8  [126]"]);
  close(end, g.x + g.width);
  assert.equal(d.captions.length, count, "painting cannot emit messages");
  d.ui.onidle(p.x, g.canvasHeight - 5);
  assert.equal(d.ui.hoverPitch, -1);
  assert.equal(d.captions.at(-1), "HELD FROM PREVIOUS SEED");
  d.ui.clearvoices();
  assert.equal(d.captions.at(-1), "");
});

test("all 128 hover readouts share a right edge without moving or overlapping the legend", () => {
  const d = device(), g = d.ui.geometry();
  function footer() {
    const text = [];
    let x, y;
    for (const [op, a, b] of d.paint()) {
      if (op === "move_to") [x, y] = [a, b];
      if (op === "show_text") text.push({ label: a, x, y, end: x + d.ui.mgraphics.text_measure(a)[0] });
    }
    return text;
  }
  const idle = footer();
  assert.deepEqual(idle.map(t => t.label), ["Filtered", "Eligible", "Held"]);
  for (let pitch = 0; pitch < 128; pitch++) {
    const p = d.ui.position(d.ui.points[pitch], g);
    d.ui.onidle(p.x, p.y);
    const row = footer(), note = row.pop();
    assert.deepEqual(row, idle);
    assert.equal(note.label, `${d.ui.noteName(pitch)}  [${pitch}]`);
    assert.equal(note.y, idle[0].y);
    assert.ok(note.x >= idle.at(-1).end + 8);
    close(note.end, g.x + g.width);
  }
  d.ui.onidleout();
  assert.deepEqual(footer(), idle);
  assert.deepEqual(d.captions, []);
});

test("tile alone draws exactly 15 vertical and 7 horizontal internal grid boundaries", () => {
  const d = device();
  for (const mode of [0, 1, 2]) {
    d.ui.mode(mode); const lines = d.paint().filter(([name]) => name === "line_to");
    assert.equal(lines.length, mode === 2 ? 22 : 0);
    if (mode === 2) {
      const g = d.ui.geometry();
      for (let index = 0; index < 15; index++) {
        close(lines[index][1], g.x + g.width * (index + 1) / 16); close(lines[index][2], g.y + g.height);
      }
      for (let index = 0; index < 7; index++) {
        close(lines[15 + index][1], g.x + g.width); close(lines[15 + index][2], g.y + g.height * (index + 1) / 8);
      }
    }
  }
});

test("drawing clips edge circles with four opaque masks after geometry and before border/labels", () => {
  const d = device(); d.ui.voice_on(1, 0, 0, 200, 1, 60);
  const commands = d.paint(), g = d.ui.geometry();
  const lastEllipse = commands.findLastIndex(([name, , y]) => name === "ellipse" && y < g.y + g.height);
  const masks = commands.slice(lastEllipse + 1).filter(([name]) => name === "rectangle");
  assert.equal(masks.length, 5, "four outer masks followed by the plot border");
  assert.deepEqual(masks[0], ["rectangle", 0, 0, 225, g.y]);
  assert.deepEqual(masks[1], ["rectangle", 0, g.y + g.height, 225, 156 - g.y - g.height]);
  assert.deepEqual(masks[2], ["rectangle", 0, g.y, g.x, g.height]);
  assert.deepEqual(masks[3], ["rectangle", g.x + g.width, g.y, 225 - g.x - g.width, g.height]);
  assert.deepEqual(masks[4], ["rectangle", g.x, g.y, g.width, g.height]);
  d.ui.clearvoices();
  const dots = d.paint().filter(([name, , y]) => name === "ellipse" && y < g.y + g.height);
  assert.equal(dots.length, 128);
});

test("hover identifies exact notes at any display size and the passive UI never generates MIDI", () => {
  for (const [width, height] of [[225, 156], [450, 312], [400, 139]]) {
    const d = device(width, height), g = d.ui.geometry();
    assert.equal(d.ui.outlets, 1);
    for (const pitch of [0, 60, 127]) {
      const p = d.ui.position(d.ui.points[pitch], g);
      assert.equal(d.ui.pointAt(p.x, p.y), pitch);
      d.ui.onidle(p.x, p.y); assert.equal(d.ui.hoverPitch, pitch);
      assert.deepEqual(d.paint().findLast(([op]) => op === "show_text"), ["show_text", `${d.ui.noteName(pitch)}  [${pitch}]`]);
      assert.deepEqual(d.captions, []);
    }
    assert.equal(d.ui.noteName(60), "C3");
    assert.equal(d.ui.onclick, undefined);
    d.ui.onidleout(); assert.equal(d.ui.hoverPitch, -1);
    d.ui.voice_on(1, 0.2, 0.2, 20, 1, 60, 60);
    d.ui.voice_on(1, NaN, 0.2, 20, 1, 60);
    assert.deepEqual(plain(d.ui.voices), {}, "invalid voice messages are rejected atomically");
    for (const name of ["geometry", "position", "pointData", "pointAt", "recount", "drawVoice", "drawGrid", "drawLegend"])
      assert.equal(d.ui[name].local, 1, `${name} is not exposed as a Max selector`);
  }
});
