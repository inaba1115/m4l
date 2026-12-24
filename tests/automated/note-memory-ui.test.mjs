import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { palette } from "../../scripts/ui-theme.mjs";

const source = readFileSync(new URL("../../jsui/note.memory.ui.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);

function device(width = 816, height = 104) {
  const events = [];
  const drawing = [];
  const mgraphics = {};
  // Explicit Max MGraphics API allowlist catches unsupported drawing calls.
  for (const name of ["init", "save", "restore", "scale", "rectangle", "fill", "stroke",
    "move_to", "set_source_rgba", "set_line_width", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const value of args) if (typeof value === "number") assert(Number.isFinite(value), `${name}: ${value}`);
      drawing.push([name, ...args]);
    };
  }
  mgraphics.redraw = () => events.push(["redraw"]);
  mgraphics.text_measure = (text) => [String(text).length * 5.2, 10];
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [12, 44, 12 + width, 44 + height] },
    outlet(index, ...args) { events.push(["outlet", index, ...plain(args.length === 1 && Array.isArray(args[0]) ? args[0] : args)]); },
    notifyclients() { events.push(["notify", plain(ui.getvalueof())]); },
  });
  vm.runInContext(source, ui, { filename: "note.memory.ui.js" });
  events.length = 0;
  return {
    ui, events, drawing,
    paint() { drawing.length = 0; ui.paint(); return drawing; },
    state() { return plain(ui.getvalueof()); },
    messages() { return events.filter(([kind]) => kind === "outlet").map((event) => event.slice(2)); },
    resetEvents() { events.length = 0; },
  };
}

const stateWith = (...notes) => [1, ...Array.from({ length: 128 }, (_, note) => Number(notes.includes(note)))];
const isBlack = (note) => [1, 3, 6, 8, 10].includes(note % 12);

// Independent layout oracle: position each black key at the boundary between
// adjacent whites; whites are clicked in their unobstructed lower portion.
function target(note) {
  const rowStart = note < 60 ? 0 : 60;
  const precedingWhite = Array.from({ length: note - rowStart }, (_, offset) => rowStart + offset)
    .filter((pitch) => !isBlack(pitch)).length;
  return {
    x: Math.round(precedingWhite * 20.4) + (isBlack(note) ? 0 : 10),
    y: (note < 60 ? 0 : 56) + (isBlack(note) ? 14 : 40),
  };
}

test("Note Memory exposes every MIDI pitch in two aligned piano rows", () => {
  const d = device();
  assert.equal(d.ui.outlets, 1);
  assert.deepEqual(d.state(), stateWith());
  for (let note = 0; note < 128; note++) {
    const { x, y } = target(note);
    assert.equal(d.ui.keyAt(x, y), note, `click target for MIDI ${note}`);
    d.ui.onclick(x, y, 1);
    assert.deepEqual(d.state(), stateWith(note), `only MIDI ${note} changes`);
    assert.deepEqual(d.messages(), [["selection", ...stateWith(note).slice(1)]]);
    assert.equal(d.events.filter(([name]) => name === "notify").length, 1);
    d.resetEvents();
    d.ui.onclick(x, y, 1);
    assert.deepEqual(d.state(), stateWith(), `second click deselects MIDI ${note}`);
    assert.equal(d.messages().length, 1);
    d.resetEvents();
  }
  for (let note = 0; note < 60; note++) {
    assert.equal(d.ui.keys[note].x, d.ui.keys[note + 60].x);
    assert.equal(d.ui.keys[note].width, d.ui.keys[note + 60].width);
  }
  close(d.ui.keys[59].x + d.ui.keys[59].width, 714);
  close(d.ui.keys[127].x + d.ui.keys[127].width, 816);
  assert.equal(d.ui.noteName(0), "C-2");
  assert.equal(d.ui.noteName(60), "C3");
  assert.equal(d.ui.noteName(127), "G8");
});

test("black keys own their overlapping region, with half-open boundaries and harmless gaps", () => {
  const d = device();
  for (let note = 0; note < 128; note++) {
    if (!isBlack(note)) continue;
    const center = target(note);
    const left = center.x - 6;
    const right = center.x + 6;
    const top = note < 60 ? 0 : 56;
    assert.equal(d.ui.keyAt(left + 0.0001, top), note);
    assert.equal(d.ui.keyAt(right - 0.0001, top + 28.999), note);
    assert.equal(d.ui.keyAt(left - 0.0001, top + 10), note - 1);
    assert.equal(d.ui.keyAt(right + 0.0001, top + 10), note + 1);
    assert.equal(d.ui.keyAt(center.x - 1, top + 29), note - 1);
    assert.equal(d.ui.keyAt(center.x + 1, top + 29), note + 1);
  }
  for (const [x, y] of [[-1, 20], [0, -1], [4, 48], [4, 55.99], [4, 104],
    [714, 40], [750, 20], [816, 90], [900, 90], [NaN, 20], [20, Infinity]]) {
    assert.equal(d.ui.keyAt(x, y), -1, `empty area ${x},${y}`);
    d.ui.onclick(x, y, 1);
  }
  assert.deepEqual(d.state(), stateWith());
  assert.deepEqual(d.events, []);
  assert.equal(d.ui.keyAt(0, 0), 0);
  assert.equal(d.ui.keyAt(0, 56), 60);
  assert.equal(d.ui.keyAt(815.9999, 103.9999), 127);
});

test("painted black keys win on both sides of each seam and hover follows the same bounds", () => {
  const d = device();
  const blackKeys = d.paint().filter(([name, , , , h]) => name === "rectangle" && h === 29);
  const notes = Array.from({ length: 128 }, (_, i) => i).filter(isBlack);
  assert.equal(blackKeys.length, notes.length);
  for (const [i, [, x, y, w, h]] of blackKeys.entries()) {
    const note = notes[i];
    for (const point of [[x, y], [x + w - 1, y + h - 1]]) {
      d.ui.onidle(...point);
      assert.equal(d.ui.hoverNote, note);
      d.ui.onclick(...point, 1);
      assert.equal(d.ui.hoverNote, note);
    }
    assert.deepEqual(d.state(), stateWith());
    assert.equal(d.ui.keyAt(x, y + h), note - 1);
    assert.equal(d.ui.keyAt(x + w - 1, y + h), note + 1);
  }
});

test("input notes latch, duplicate note-ons are idempotent, and clear never emits playback", () => {
  const d = device();
  for (const note of [0, 60, 127]) d.ui.remember(note);
  assert.deepEqual(d.state(), stateWith(0, 60, 127));
  assert.equal(d.messages().length, 3);
  d.resetEvents();
  for (const note of [0, 60, 127, -1, 128, 60.5, NaN, Infinity, "60", null, undefined]) d.ui.remember(note);
  assert.deepEqual(d.events, []);
  const p = target(60);
  d.ui.onclick(p.x, p.y, 1);
  assert.deepEqual(d.state(), stateWith(0, 127));
  d.ui.remember(60);
  assert.deepEqual(d.state(), stateWith(0, 60, 127));
  d.resetEvents();
  d.ui.forgetall();
  assert.deepEqual(d.state(), stateWith());
  assert.deepEqual(d.messages(), [["selection", ...stateWith().slice(1)]]);
  assert.equal(d.events.filter(([name]) => name === "notify").length, 1);
  d.resetEvents();
  d.ui.forgetall();
  assert.deepEqual(d.events, [], "clearing an empty memory is a no-op");
});

test("Blob restoration is atomic, copied, and sends recall before selection without notification", () => {
  const d = device();
  const restored = stateWith(0, 1, 60, 127);
  d.ui.setvalueof(restored);
  assert.deepEqual(d.state(), restored);
  assert.deepEqual(d.events, [["outlet", 0, "recall"], ["outlet", 0, "selection", ...restored.slice(1)], ["redraw"]]);
  restored[1] = 0;
  const exported = d.ui.getvalueof();
  exported[2] = 0;
  assert.deepEqual(d.state(), stateWith(0, 1, 60, 127), "caller mutations cannot change the live selection");
  d.resetEvents();
  d.ui.setvalueof(...stateWith(12, 64));
  assert.deepEqual(d.state(), stateWith(12, 64));
  assert.deepEqual(d.messages(), [["recall"], ["selection", ...stateWith(12, 64).slice(1)]]);
  assert(!d.events.some(([name]) => name === "notify"));
  d.resetEvents();
  const invalid = [[], [1], stateWith(9).slice(1), [...stateWith(9), 0], [2, ...stateWith(9).slice(1)],
    ["1", ...stateWith(9).slice(1)], [1, ...Array(127).fill(0), 2], [1, ...Array(127).fill(0), -1],
    [1, ...Array(127).fill(0), "1"], [1, ...Array(127).fill(0), NaN],
    [1, ...Array(127).fill(0), null], [1, ...Array(127).fill(0), true]];
  for (const data of invalid) d.ui.setvalueof(data);
  d.ui.setvalueof();
  d.ui.setvalueof(null);
  assert.deepEqual(d.state(), stateWith(12, 64));
  assert.deepEqual(d.events, [], "invalid state is rejected without partial changes or side effects");
});

test("startup and bang synchronize existing selection without defaults, playback, or dirtying state", () => {
  const d = device();
  d.ui.setvalueof(stateWith(10, 50, 70, 120));
  d.resetEvents();
  d.ui.loadbang();
  d.ui.bang();
  assert.deepEqual(d.messages(), Array.from({ length: 2 }, () => ["selection", ...stateWith(10, 50, 70, 120).slice(1)]));
  assert(!d.events.some(([name]) => name === "notify"));
  d.resetEvents();
  const { x, y } = target(80);
  d.ui.onclick(x, y, 1);
  assert.deepEqual(d.events.map(([name]) => name), ["outlet", "notify", "redraw"]);
  assert.deepEqual(d.events[1][1], stateWith(10, 50, 70, 80, 120), "pattr sees the completed new selection");
  assert(d.messages().every(([selector]) => selector === "selection"), "clicking never requests notes or playback");
  assert.equal(d.ui.ondrag, undefined, "holding or dragging cannot repeatedly toggle a key");
});

test("rendering uses supported MGraphics calls, white-before-black ordering, and visible octave labels", () => {
  const d = device();
  d.ui.remember(60);
  d.ui.remember(61);
  const p = target(127);
  d.ui.onidle(p.x, p.y);
  const commands = d.paint();
  const labels = commands.filter(([name]) => name === "show_text").map(([, text]) => text);
  for (const octave of Array.from({ length: 11 }, (_, index) => `C${index - 2}`)) assert(labels.includes(octave));
  assert(labels.includes("SELECTED"));
  assert(labels.includes("2 / 128"));
  assert(labels.includes("G8  [127]"));
  const rectangles = [];
  let color;
  for (const [name, ...args] of commands) {
    if (name === "set_source_rgba") color = args;
    if (name === "rectangle") rectangles.push({ args, color });
  }
  assert.deepEqual(rectangles[0], { args: [0, 0, 816, 104], color: palette.plot });
  assert.deepEqual(rectangles.at(-1), { args: [722, 0, 94, 48], color: palette.surface });
  assert.deepEqual(rectangles.filter(({ args }) => args[3] === 2),
    [{ args: [16, 81, 8, 2], color: palette.accent }], "selected C#3 has a bright edge");
  const fills = rectangles.slice(1, -1).filter(({ args }) => args[3] === 48 || args[3] === 29);
  assert.equal(fills.length, 128);
  assert(fills.slice(0, 75).every(({ args }) => args[3] === 48));
  assert(fills.slice(75).every(({ args }) => args[3] === 29));
  assert.equal(fills.filter(({ color }) => color.join() === palette.accent.join()).length, 1);
  assert.equal(fills.filter(({ color }) => color.join() === plain(d.ui.C.selectedBlack).join()).length, 1);
  for (const { args: [x, y, w, h] } of rectangles) {
    assert(x >= 0 && y >= 0 && x + w <= 816.001 && y + h <= 104);
  }
  d.resetEvents();
  d.ui.onidleout();
  assert.equal(d.ui.hoverNote, -1);
  assert.deepEqual(d.events, [["redraw"]]);
  assert(!d.paint().some(([name, text]) => name === "show_text" && text === "G8  [127]"));
});

test("resized UI keeps all 128 click targets aligned with drawing", () => {
  for (const [width, height] of [[408, 52], [1224, 156], [1000, 104]]) {
    const d = device(width, height);
    for (let note = 0; note < 128; note++) {
      const p = target(note);
      d.ui.onclick(p.x * width / 816, p.y * height / 104, 1);
      assert.equal(d.state()[note + 1], 1);
    }
    assert.deepEqual(d.state(), [1, ...Array(128).fill(1)]);
    assert.deepEqual(d.paint().find(([name]) => name === "scale"), ["scale", width / 816, height / 104]);
  }
});

test("internal helpers stay private to jsui message dispatch", () => {
  const d = device();
  for (const name of ["whiteEdge", "validPitch", "isBlack", "noteName", "countSelected", "emitSelection", "changed",
    "inside", "keyAt", "localPoint", "color", "label", "drawKey"]) assert.equal(d.ui[name].local, 1, name);
});
