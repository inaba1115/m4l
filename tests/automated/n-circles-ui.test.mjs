import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import PolarisPoles from "../../javascript/polaris.poles.js";

const source = readFileSync(new URL("../../jsui/n.circles.ui.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => {
  assert(Number.isFinite(actual));
  assert(Math.abs(actual - expected) < 1e-7, `${actual} differs from ${expected}`);
};

// Run the shipped ES5 UI. The clock, scheduler and drawing recorder stand in
// for Max; they do not claim to verify Live's native rendering or real timing.
function device() {
  let now = 1000, sequence = 0;
  const queue = [], tasks = [], drawing = [], output = [];
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  class Task {
    constructor(callback, receiver) {
      this.callback = callback;
      this.receiver = receiver;
      this.valid = true;
      this.interval = 0;
      this.repeating = false;
      tasks.push(this);
    }
    schedule(delay) {
      assert(this.valid, "a freed Task peer cannot be reused");
      assert(Number.isFinite(delay) && delay > 0, "animation needs a positive finite delay");
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    repeat() { this.repeating = true; this.schedule(this.interval); }
    cancel() {
      this.repeating = false;
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].task === this) queue.splice(i, 1);
    }
    freepeer() { this.cancel(); this.valid = false; }
  }
  const mgraphics = {};
  for (const name of ["init", "redraw", "save", "restore", "scale", "translate",
    "rectangle", "rounded_rectangle", "ellipse", "arc", "fill", "fill_preserve",
    "stroke", "stroke_preserve", "new_path", "close_path", "move_to", "line_to",
    "set_source_rgba", "set_line_width", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const value of args) {
        if (typeof value === "number") assert(Number.isFinite(value), `${name} received a nonfinite value`);
      }
      drawing.push([name, ...args]);
    };
  }
  mgraphics.text_measure = (text) => [String(text).length * 6, 12];
  const ui = vm.createContext({
    mgraphics, Task, Date: Clock, box: { rect: [0, 0, 184, 169] },
    arrayfromargs: (args) => Array.from(args),
    outlet: (...args) => output.push(plain(args)),
  });
  vm.runInContext(source, ui, { filename: "n.circles.ui.js" });
  return {
    ui, drawing, tasks, output,
    get now() { return now; },
    get pending() { return queue.length; },
    advance(milliseconds) {
      const end = now + milliseconds;
      let iterations = 0;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        assert(++iterations < 10000, "animation timer entered a busy loop");
        const item = queue.shift();
        now = item.at;
        item.task.callback.call(item.task.receiver);
        if (item.task.repeating) item.task.schedule(item.task.interval);
      }
      now = end;
    },
    paint() { drawing.length = 0; ui.paint(); return drawing; },
  };
}

function polygons(commands) {
  const result = [];
  let path = [], color = [];
  for (const [name, ...args] of commands) {
    if (name === "set_source_rgba") color = args;
    if (name === "new_path") path = [];
    if (["move_to", "line_to", "close_path", "ellipse", "rectangle", "arc"].includes(name)) path.push([name, ...args]);
    if (["fill", "fill_preserve", "stroke", "stroke_preserve"].includes(name)) {
      if (path.some(([command]) => command === "close_path") && path.filter(([command]) => command === "line_to").length >= 2) {
        result.push({ kind: name.split("_")[0], color: [...color], path: plain(path) });
      }
      if (!name.endsWith("_preserve")) path = [];
    }
  }
  return result;
}

function noteLabels(commands) {
  const result = new Map();
  let position, color;
  for (const [name, ...args] of commands) {
    if (name === "move_to") position = args;
    if (name === "set_source_rgba") color = args;
    if (name === "show_text" && /^(?:[A-G](?:#|b)?)$/.test(args[0])) {
      assert(!result.has(args[0]), `duplicate note label ${args[0]}`);
      result.set(args[0], { position: [...position], color: [...color] });
    }
  }
  return result;
}

function brightness(d, pc) {
  return d.ui.flashAlpha(d.ui.heldCounts[pc], d.ui.fadeStarts[pc], d.now);
}

function expectedPoint(index, radius = 52) {
  const angle = -Math.PI / 2 + index * Math.PI / 6;
  return { x: 92 + radius * Math.cos(angle), y: 84.5 + radius * Math.sin(angle) };
}

function checkPoint(actual, expected) { close(actual.x, expected.x); close(actual.y, expected.y); }

test("all eight N Circles scales retain exact Polaris Modal pitch-class parity", () => {
  const { ui } = device();
  assert.equal(ui.SCALES.length, 8);
  assert.deepEqual(plain(ui.SCALE_NAMES), PolarisPoles.SCALE_NAMES);
  // Derive the reference pitches from the existing model's public generator;
  // this catches drift without maintaining a second copy of either scale table.
  for (let index = 0; index < 8; index++) {
    const expected = PolarisPoles.scaleModes(16, 60, index, 71)
      .map(({ frequency }) => Math.round(PolarisPoles.hzToMidi(frequency)) - 60);
    assert.deepEqual(plain(ui.SCALES[index]), expected, ui.SCALE_NAMES[index]);
    for (const ordering of [0, 1]) {
      const pcs = Array.from(ui.polygonPoints(index, 0, ordering), ({ pc }) => pc).sort((a, b) => a - b);
      assert.deepEqual(pcs, expected);
    }
  }
});

test("C sits at the top and C Major joins adjacent selected notes in either circle order", () => {
  const { ui } = device();
  for (const [ordering, aroundCircle, majorPcs] of [
    [0, [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5], [0, 7, 2, 9, 4, 11, 5]],
    [1, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [0, 2, 4, 5, 7, 9, 11]],
  ]) {
    aroundCircle.forEach((pc, index) => {
      assert.equal(ui.positionIndex(pc, ordering), index);
      checkPoint(ui.circlePoint(pc, ordering, 52), expectedPoint(index));
    });
    const vertices = Array.from(ui.polygonPoints(0, 0, ordering));
    assert.deepEqual(vertices.map(({ pc }) => pc), majorPcs);
    assert.deepEqual(vertices.map(({ index }) => index), majorPcs.map((pc) => aroundCircle.indexOf(pc)));
    for (const vertex of vertices) checkPoint(vertex, expectedPoint(aroundCircle.indexOf(vertex.pc)));
  }
});

test("transposing any scale rotates its geometry while the twelve note labels stay fixed", () => {
  const d = device();
  for (const ordering of [0, 1]) {
    d.ui.order(ordering);
    const labels = noteLabels(d.paint());
    assert.equal(labels.size, 12);
    assert.deepEqual([...labels.keys()].sort(), ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].sort());
    for (let scaleIndex = 0; scaleIndex < 8; scaleIndex++) {
      const base = Array.from(d.ui.polygonPoints(scaleIndex, 0, ordering));
      for (let root = 0; root < 12; root++) {
        const shifted = Array.from(d.ui.polygonPoints(scaleIndex, root, ordering));
        assert.equal(shifted.length, base.length);
        const rotation = root * (ordering === 0 ? 7 : 1) * Math.PI / 6;
        for (const before of base) {
          const after = shifted.find(({ pc }) => pc === (before.pc + root) % 12);
          assert(after, `missing transposed pitch class for ${scaleIndex}/${root}`);
          const x = before.x - 92, y = before.y - 84.5;
          checkPoint(after, {
            x: 92 + Math.cos(rotation) * x - Math.sin(rotation) * y,
            y: 84.5 + Math.sin(rotation) * x + Math.cos(rotation) * y,
          });
        }
      }
      d.ui.scale(0, scaleIndex);
      d.ui.transpose(0, 11);
      assert.deepEqual(noteLabels(d.paint()), labels, "scale and transpose must not rotate the note lettering");
    }
  }
});

test("paint fills all three translucent polygons before drawing their outlines", () => {
  const d = device();
  for (let slot = 0; slot < 3; slot++) {
    d.ui.slot_hidden(slot, 0);
    d.ui.scale(slot, [0, 3, 5][slot]);
    d.ui.transpose(slot, [2, 5, 9][slot]);
  }
  const shapes = polygons(d.paint());
  assert.deepEqual(shapes.map(({ kind }) => kind), ["fill", "fill", "fill", "stroke", "stroke", "stroke"]);
  assert.deepEqual(shapes.map(({ path }) => path.filter(([command]) => command === "line_to").length), [6, 4, 5, 6, 4, 5]);
  assert.equal(new Set(shapes.slice(0, 3).map(({ color }) => color.slice(0, 3).join(","))).size, 3);
  for (let slot = 0; slot < 3; slot++) {
    const fill = shapes[slot], outline = shapes[slot + 3];
    assert(fill.color[3] > 0 && fill.color[3] < 0.5, "fills must be translucent");
    assert(outline.color[3] > fill.color[3], "outlines must stand out through overlaps");
    assert.deepEqual(fill.color.slice(0, 3), outline.color.slice(0, 3));
    assert.deepEqual(fill.path, outline.path);
  }
  // C Major transposed to D: assert the actual rendered path uses the controls,
  // not merely that the geometry helper can calculate the right answer.
  const dMajorPositions = [1, 2, 3, 4, 5, 6, 7];
  const vertices = shapes[0].path.filter(([command]) => command === "move_to" || command === "line_to");
  vertices.forEach(([, x, y], index) => checkPoint({ x, y }, expectedPoint(dMajorPositions[index])));
  assert.deepEqual(d.output, [], "the display never generates MIDI or control packets");
});

test("hiding a polygon retains its settings and keeps out-of-scale MIDI lettering active", () => {
  const d = device();
  d.ui.scale(1, 7);
  d.ui.transpose(1, 8);
  d.ui.slot_hidden(1, 0);
  const shown = polygons(d.paint());
  assert.equal(shown.length, 4);
  d.ui.slot_hidden(1, 1);
  assert.equal(polygons(d.paint()).length, 2);
  assert.equal(d.ui.scaleIndices[1], 7);
  assert.equal(d.ui.transposes[1], 8);
  d.ui.slot_hidden(1, 0);
  assert.deepEqual(polygons(d.paint()), shown);
  for (let slot = 0; slot < 3; slot++) d.ui.slot_hidden(slot, 1);
  const dark = noteLabels(d.paint());
  d.ui.held(1, 1); // C# is outside the default C Major scale.
  const lit = noteLabels(d.paint());
  assert.equal(polygons(d.drawing).length, 0);
  assert.notDeepEqual(lit.get("C#").color, dark.get("C#").color);
  assert.deepEqual(lit.get("D").color, dark.get("D").color);
  assert.equal(brightness(d, 1), 1);
});

test("a very short note stays bright for 90 ms then fades over 160 ms and stops the timer", () => {
  const d = device();
  assert.equal(d.pending, 0);
  d.ui.held(0, 1);
  assert.equal(brightness(d, 0), 1);
  d.advance(5);
  d.ui.held(0, 0);
  assert.equal(d.pending, 1);
  d.advance(85);
  assert.equal(brightness(d, 0), 1);
  d.advance(80);
  close(brightness(d, 0), 0.5);
  const midColor = noteLabels(d.paint()).get("C").color;
  d.advance(80);
  assert.equal(brightness(d, 0), 0);
  assert.notDeepEqual(noteLabels(d.paint()).get("C").color, midColor);
  d.advance(16);
  assert.equal(d.pending, 0, "finished fades must not leave a continuously running redraw timer");
});

test("chords and overlapping counts stay lit until the last release; a new attack cancels fading", () => {
  const d = device();
  d.ui.held(0, 2);
  d.ui.held(4, 1);
  d.advance(1000);
  assert.equal(d.pending, 0, "sustained static highlights do not need animation");
  d.ui.held(0, 1);
  d.ui.held(4, 0);
  d.advance(80);
  assert.equal(brightness(d, 0), 1, "one remaining octave/channel voice keeps C lit");
  close(brightness(d, 4), 0.5);
  d.ui.held(4, 1);
  assert.equal(brightness(d, 4), 1);
  assert.equal(d.pending, 0, "a retrigger replaces the only fading note");
  d.ui.held(0, 0);
  d.advance(80);
  close(brightness(d, 0), 0.5); // A long note fades immediately on its last release.
  assert.equal(brightness(d, 4), 1);
  d.ui.held(4, 0);
  d.advance(250);
  assert.equal(brightness(d, 0), 0);
  assert.equal(brightness(d, 4), 0);
  assert.equal(d.pending, 0);
});

test("clear and notifydeleted cancel animation; clearing MIDI leaves the chosen scales unchanged", () => {
  const d = device();
  d.ui.order(1);
  d.ui.scale(2, 6);
  d.ui.transpose(2, 11);
  d.ui.slot_hidden(2, 0);
  const configuration = plain([d.ui.orderIndex, d.ui.scaleIndices, d.ui.transposes, d.ui.hiddenSlots]);
  d.ui.held(0, 1);
  d.ui.held(0, 0);
  assert.equal(d.pending, 1);
  d.ui.clear();
  assert.equal(d.pending, 0);
  for (let pc = 0; pc < 12; pc++) assert.equal(brightness(d, pc), 0);
  assert.deepEqual(plain([d.ui.orderIndex, d.ui.scaleIndices, d.ui.transposes, d.ui.hiddenSlots]), configuration);
  d.ui.held(7, 1);
  d.ui.held(7, 0);
  assert.equal(d.pending, 1);
  d.ui.notifydeleted();
  assert.equal(d.pending, 0);
  const redraws = d.drawing.filter(([name]) => name === "redraw").length;
  d.advance(1000);
  assert.equal(d.drawing.filter(([name]) => name === "redraw").length, redraws);
});
