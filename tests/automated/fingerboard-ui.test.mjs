import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { layout, palette } from "../../scripts/ui-theme.mjs";

const source = readFileSync(new URL("../../jsui/fingerboard.ui.js", import.meta.url), "utf8");
const circlesSource = readFileSync(new URL("../../jsui/n.circles.ui.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

// Explicit documented MGraphics methods, not names inferred from the source.
// In particular rectangle_rounded is the Max API; rounded_rectangle is not.
// https://docs.cycling74.com/apiref/js/mgraphics/#rectangle_rounded
// These tests still do not execute Max's native renderer or overlaid controls.
function device() {
  const drawing = [];
  const mgraphics = {};
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "rectangle_rounded", "fill", "stroke", "move_to", "line_to", "set_source_rgba",
    "set_line_width", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      if (name === "select_font_face") {
        assert(args.length >= 1 && args.length <= 3);
        assert.equal(typeof args[0], "string");
        if (args.length > 1) assert.equal(args[1], "bold");
        if (args.length > 2) assert.equal(args[2], "italic");
      }
      for (const value of args) if (typeof value === "number") assert(Number.isFinite(value), `${name}: ${value}`);
      drawing.push([name, ...args]);
    };
  }
  mgraphics.text_measure = (text) => [String(text).length * 6.2, 10];
  const ui = vm.createContext({ mgraphics, box: { rect: [0, 36, 1090, 169] } });
  vm.runInContext(source, ui, { filename: "fingerboard.ui.js" });
  return { ui, drawing, paint() { drawing.length = 0; ui.paint(); return drawing; } };
}

function labelsMatching(commands, pattern) {
  const result = [];
  let position, color, size;
  for (const [name, ...args] of commands) {
    if (name === "move_to") position = args;
    if (name === "set_source_rgba") color = args;
    if (name === "set_font_size") size = args[0];
    if (name === "show_text" && pattern.test(args[0])) {
      result.push({ label: args[0], x: position[0], baseline: position[1], color: [...color], size });
    }
  }
  return result;
}

function noteLabels(commands) {
  return labelsMatching(commands, /^[A-G]#?-?\d+$/);
}

function heldLabels(d) {
  return noteLabels(d.paint()).filter(({ color }) => color.join() === palette.highlight.join());
}

test("Fingerboard defaults show all six standard-tuned strings including the open and 15th frets", () => {
  const d = device();
  assert.equal(d.ui.stringCount, 6);
  assert.equal(d.ui.fretCount, 15);
  assert.equal(d.ui.rootIndex, 0);
  assert.equal(d.ui.scaleIndex, 0);
  assert.deepEqual(plain(d.ui.tunings), [64, 59, 55, 50, 45, 40, 35, 30]);
  const labels = noteLabels(d.paint());
  assert.equal(labels.length, 6 * 16, "every position must show a note, including notes outside the scale");
  assert.deepEqual(Array.from({ length: 6 }, (_, slot) => labels[slot * 16].label), ["E3", "B2", "G2", "D2", "A1", "E1"]);
  assert.equal(labels[15].label, "G4");
  assert.equal(d.ui.noteName(60), "C3");
  assert.equal(d.ui.noteName(61), "C#3");
  assert.equal(d.ui.noteName(0), "C-2");
  assert.equal(d.ui.noteName(127), "G8");
  assert(!labels.some(({ label }) => label.includes("b")), "note labels use sharps only");
  const ordinary = labels.filter(({ label }) => label === "F#3");
  assert(ordinary.length > 0);
  assert(ordinary.every(({ color }) => color.join() === plain(d.ui.C.text).join()));
  assert.equal(d.ui.outlets, 0, "the display must not emit MIDI or control messages");
});

test("all eight scales and every root match the existing N Circles display", () => {
  const d = device();
  const circles = vm.createContext({ mgraphics: { init() {} }, Task: function () {} });
  vm.runInContext(circlesSource, circles, { filename: "n.circles.ui.js" });
  assert.deepEqual(plain(d.ui.SCALE_NAMES), plain(circles.SCALE_NAMES));
  assert.deepEqual(plain(d.ui.SCALES), plain(circles.SCALES));
  d.ui.tuning(0, 60);
  for (let scale = 0; scale < 8; scale++) {
    d.ui.scale(scale);
    for (let root = 0; root < 12; root++) {
      d.ui.root(root);
      const expected = new Set(Array.from(circles.polygonPoints(scale, root, 1), ({ pc }) => pc));
      for (let fret = 0; fret <= 24; fret++) {
        const cell = d.ui.cellData(0, fret);
        assert.equal(cell.inScale, expected.has(fret % 12), `scale ${scale} root ${root} fret ${fret}`);
        assert.equal(cell.isRoot, fret % 12 === root);
      }
    }
  }
  d.ui.root(0);
  d.ui.scale(0);
  const labels = noteLabels(d.paint());
  assert.deepEqual(labels.find(({ label }) => label === "C3").color, plain(d.ui.C.rootText));
  assert.deepEqual(labels.find(({ label }) => label === "D3").color, plain(d.ui.C.scaleText));
  assert(d.ui.C.rootFill.slice(0, 3).reduce((a, b) => a + b) > d.ui.C.scaleFill.slice(0, 3).reduce((a, b) => a + b));
});

test("MIDI lights every matching unison position and keeps other octaves independent", () => {
  const d = device();
  d.ui.held(64, 2);
  const lit = heldLabels(d);
  assert.equal(lit.length, 4, "E3 occurs at frets 0, 5, 9 and 14 in the default view");
  assert(lit.every(({ label }) => label === "E3"));
  assert(noteLabels(d.drawing).filter(({ label }) => label === "E2").every(({ color }) => color.join() !== palette.highlight.join()));
  d.ui.held(64, 1);
  assert.deepEqual(heldLabels(d), lit, "one remaining unison voice retains every E3 highlight");
  d.ui.held(52, 1);
  assert.equal(heldLabels(d).filter(({ label }) => label === "E2").length, 3);
  d.ui.held(64, 0);
  assert(heldLabels(d).every(({ label }) => label === "E2"), "E3 returns to its scale color immediately on note off");
  d.ui.held(52, 0);
  assert.equal(heldLabels(d).length, 0);
});

test("held E3 follows the visible fret range and restored strings without lighting other octaves", () => {
  const d = device();
  d.ui.string_count(8);
  d.ui.fret_count(24);
  d.ui.held(64, 1);
  function litPositions() {
    const labels = noteLabels(d.paint());
    return labels.flatMap(({ label, color }, index) => {
      if (color.join() !== palette.highlight.join()) return [];
      const columns = d.ui.fretCount + 1;
      return [[Math.floor(index / columns) + 1, index % columns, label]];
    });
  }
  const positions = [0, 5, 9, 14, 19, 24].map((fret, i) => [i + 1, fret, "E3"]);
  assert.deepEqual(litPositions(), positions);
  d.ui.string_count(1);
  assert.deepEqual(litPositions(), positions.slice(0, 1));
  d.ui.fret_count(12);
  d.ui.string_count(8);
  assert.deepEqual(litPositions(), positions.slice(0, 3));
  d.ui.fret_count(24);
  assert.deepEqual(litPositions(), positions);
  d.ui.held(64, 0);
  assert.deepEqual(litPositions(), []);
});

test("out-of-scale notes use the shared highlight while root and scale backgrounds retain their identities", () => {
  const d = device();
  const baseline = noteLabels(d.paint());
  d.ui.held(61, 1); // C#3 is outside C Major.
  d.ui.held(60, 1); // C3 is the root.
  const labels = noteLabels(d.paint());
  assert(labels.filter(({ label }) => label === "C#3").every(({ color }) => color.join() === palette.highlight.join()));
  assert(labels.filter(({ label }) => label === "C3").every(({ color }) => color.join() === palette.highlight.join()));
  assert.deepEqual(labels.filter(({ label }) => !["C3", "C#3"].includes(label)), baseline.filter(({ label }) => !["C3", "C#3"].includes(label)));
  // An outline must accompany each highlighted label; no reliance on a subtle color change.
  assert.equal(d.drawing.filter(([name]) => name === "rectangle_rounded").length,
    baseline.filter(({ color }) => [plain(d.ui.C.rootText).join(), plain(d.ui.C.scaleText).join()].includes(color.join())).length + heldLabels(d).length);
  d.ui.held(61, 0);
  d.ui.held(60, 0);
  assert.deepEqual(noteLabels(d.paint()), baseline);
});

test("fret numbers follow column centers and string numbers stay aligned with their notes", () => {
  const d = device();
  d.ui.string_count(8);
  for (let last = 12; last <= 24; last++) {
    d.ui.fret_count(last);
    const commands = d.paint();
    const numbers = labelsMatching(commands, /^\d+$/);
    const notes = noteLabels(commands);
    const width = (d.ui.W - layout.margin - d.ui.GRID_X) / (last + 1);
    assert.equal(numbers.length, last + 1 + 8);
    for (let fret = 0; fret <= last; fret++) {
      const { label, x, baseline, color } = numbers[fret];
      assert.equal(label, String(fret));
      close(x + label.length * 6.2 / 2, d.ui.GRID_X + (fret + 0.5) * width);
      assert.ok(baseline >= 10 && baseline < d.ui.GRID_Y);
      const marker = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(fret);
      assert.deepEqual(color, marker ? palette.accent : palette.secondary);
    }
    for (let slot = 0; slot < 8; slot++) {
      const number = numbers[last + 1 + slot];
      assert.equal(number.label, String(slot + 1));
      assert.ok(number.x >= layout.margin && number.x + 6.2 < 28);
      close(number.baseline, notes[slot * (last + 1)].baseline);
    }
  }
});

test("eight strings and 24 frets fit the fixed grid with readable labels and no tuning overlap", () => {
  const d = device();
  d.ui.string_count(8);
  d.ui.fret_count(24);
  const labels = noteLabels(d.paint());
  assert.equal(labels.length, 8 * 25);
  assert.equal(labels[7 * 25].label, "F#0");
  const columnWidth = (1090 - 92 - layout.margin) / 25;
  for (let slot = 0; slot < 8; slot++) {
    for (let fret = 0; fret <= 24; fret++) {
      const label = labels[slot * 25 + fret];
      const left = 92 + fret * columnWidth;
      const top = 16 + slot * 14;
      assert(label.x > left + 2, `${slot}/${fret}: left padding`);
      assert(label.x + label.label.length * 6.2 < left + columnWidth - 2, `${slot}/${fret}: right padding`);
      assert(label.baseline - label.size >= top);
      assert(label.baseline < top + 14);
      close(label.x + label.label.length * 6.2 / 2, left + columnWidth / 2);
      assert(label.x > 84, "note text must not intrude into native tuning controls");
      assert(label.baseline < 133);
    }
  }
  assert(d.drawing.some(([name, x, y]) => name === "line_to" && Math.abs(x - (92 + columnWidth)) < 1e-7 && y === 128), "nut divides the open column from fret 1");
  d.ui.string_count(1);
  assert.equal(noteLabels(d.paint()).length, 25, "hidden lower rows must contain no stale notes");
});

test("custom tunings persist across hidden strings and handle MIDI limits without wrapping", () => {
  const d = device();
  d.ui.tuning(7, 23);
  d.ui.string_count(1);
  d.ui.string_count(8);
  assert.equal(noteLabels(d.paint())[7 * 16].label, "B-1");
  d.ui.tuning(0, 127);
  d.ui.held(127, 1);
  d.ui.held(128, 1);
  assert.equal(d.ui.cellData(0, 0).isHeld, true);
  assert.equal(d.ui.cellData(0, 1).label, "G#8");
  assert.equal(d.ui.cellData(0, 1).midiValid, false);
  assert.equal(d.ui.cellData(0, 1).isHeld, false);
  assert.equal(d.ui.heldCounts.length, 128);
  const labels = noteLabels(d.paint());
  assert.deepEqual(labels[1].color, plain(d.ui.C.overflow));
  assert(labels.slice(1, 16).every(({ color }) => color.join() !== palette.highlight.join()));
  d.ui.tuning(0, 0);
  assert.equal(noteLabels(d.paint())[0].label, "C-2");
});

test("clear preserves settings and unchanged input does not schedule repeated redraws", () => {
  const d = device();
  d.ui.root(8);
  d.ui.scale(7);
  d.ui.fret_count(24);
  d.ui.string_count(8);
  d.ui.tuning(7, 23);
  d.ui.held(61, 1);
  const settings = plain([d.ui.rootIndex, d.ui.scaleIndex, d.ui.fretCount, d.ui.stringCount, d.ui.tunings]);
  d.ui.clear();
  assert.equal(heldLabels(d).length, 0);
  assert.deepEqual(plain([d.ui.rootIndex, d.ui.scaleIndex, d.ui.fretCount, d.ui.stringCount, d.ui.tunings]), settings);
  d.drawing.length = 0;
  d.ui.root(8);
  d.ui.scale(7);
  d.ui.fret_count(24);
  d.ui.string_count(8);
  d.ui.tuning(7, 23);
  d.ui.held(61, 0);
  d.ui.clear();
  d.ui.held(-1, 1);
  d.ui.held(64, NaN);
  d.ui.tuning(8, 64);
  d.ui.fret_count(NaN);
  assert.deepEqual(d.drawing, []);
});
