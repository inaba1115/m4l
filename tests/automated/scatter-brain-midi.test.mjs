import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/scatter.brain.js", import.meta.url), "utf8");
const model = readFileSync(new URL("../../javascript/scatter.brain.model.js", import.meta.url), "utf8");
const notes = (status, pitches, velocity) => pitches.flatMap((pitch) => [status, pitch, velocity]);
const cleanup = (channel) => [176 + channel, 64, 0, 176 + channel, 120, 0, 176 + channel, 123, 0];

function device(randomValues = [0.5]) {
  let now = 0, randomIndex = 0;
  const output = [], ui = [];
  const math = Object.create(Math);
  math.random = () => randomValues[randomIndex++ % randomValues.length];
  const context = vm.createContext({
    Math: math,
    arrayfromargs(args) { return Array.from(args); },
    include(filename) {
      assert.equal(filename, "scatter.brain.model.js");
      vm.runInContext(model, context, { filename });
    },
    outlet(index, ...values) {
      const flattened = values.flat();
      if (index === 1) { ui.push({ at: now, values: flattened }); return; }
      assert.equal(index, 0);
      assert.equal(flattened.length, 1, "the MIDI outlet emits individual bytes");
      const [byte] = flattened;
      assert(Number.isInteger(byte) && byte >= 0 && byte <= 255);
      output.push({ at: now, byte });
    },
  });
  vm.runInContext(source, context, { filename: "scatter.brain.js" });
  return {
    context, output, ui,
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    chord(low, high = low) { context.radius(200); context.scale(4); context.low(low); context.high(high); },
    identity() { context.mode(1); context.radius(0); context.scale(4); },
    clear() { output.length = 0; ui.length = 0; },
    advance(time) { now += time; },
    get bytes() { return output.map(({ byte }) => byte); },
    get attacks() { return ui.filter(({ values }) => values[0] === "voice_on").map(({ values }) => values); },
    get releases() { return ui.filter(({ values }) => values[0] === "voice_off").map(({ values }) => values[1]); },
    get randomCalls() { return randomIndex; },
  };
}

test("defaults and seed controls are finite, bounded and independent from random center draws", () => {
  const d = device([0.1, 0.9, 0.3, 0.7]);
  const c = d.context;
  assert.deepEqual([c._seed, c._mode, c._radius, c._low, c._high, c._root, c._scale], [1, 0, 20, 0, 127, 0, 0]);
  assert.equal(d.randomCalls, 0, "seeded placement does not consume Math.random");
  const before = JSON.stringify(c._points);
  c.seed(99); c.seed(1);
  assert.equal(JSON.stringify(c._points), before);
  assert.equal(d.randomCalls, 0);
  d.send(144, 60, 90, 61, 70);
  assert.equal(d.randomCalls, 4);
  assert.equal(d.attacks[0][2], c.ScatterBrainModel.WIDTH * 0.1);
  assert.equal(d.attacks[0][3], 0.9);
  assert.equal(d.attacks[1][2], c.ScatterBrainModel.WIDTH * 0.3);
  c.seed(3e9); c.mode(99); c.radius(999); c.low(-9); c.high(888); c.root(14); c.scale(-9);
  assert.deepEqual([c._seed, c._mode, c._radius, c._low, c._high, c._root, c._scale], [999999, 2, 200, 0, 127, 11, 0]);
  for (const value of [NaN, Infinity, -Infinity, "2", null, undefined]) {
    for (const name of ["seed", "mode", "radius", "low", "high", "root", "scale", "active", "transport"]) c[name](value);
  }
  assert.deepEqual([c._seed, c._mode, c._radius, c._low, c._high, c._root, c._scale], [999999, 2, 200, 0, 127, 11, 0]);
  c.seed(-2); c.mode(-1); c.radius(-2); c.root(-2); c.scale(99);
  assert.deepEqual([c._seed, c._mode, c._radius, c._root, c._scale], [0, 0, 0, 0, 7]);
});

test("note mode at zero radius reproduces all 128 pitches, preserves channel, velocity and exact release time", () => {
  const d = device();
  d.identity();
  for (let pitch = 0; pitch < 128; pitch++) {
    const channel = pitch % 16, velocity = pitch % 127 + 1;
    d.send(144 + channel, pitch, velocity);
    assert.deepEqual(d.bytes, [144 + channel, pitch, velocity]);
    const voice = d.attacks[0];
    const point = d.context._points[pitch];
    assert.deepEqual(voice.slice(2), [point.x, point.y, 0, 1, pitch]);
    d.advance(13);
    d.send(128 + channel, pitch, 31);
    assert.deepEqual(d.bytes.slice(3), [128 + channel, pitch, 31]);
    assert.equal(d.output[3].at - d.output[0].at, 13);
    assert.deepEqual(d.releases, [voice[1]]);
    d.clear();
  }
  assert.equal(d.context._pendingRecords, 0);
  assert.deepEqual(Object.keys(d.context._counts), []);
  assert.equal(d.randomCalls, 0);
});

test("tile centers follow 16 columns and 8 rows in row-major order", () => {
  const d = device();
  d.context.mode(2); d.context.radius(0);
  for (const pitch of [0, 15, 16, 63, 64, 127]) {
    d.send(144, pitch, 90);
    const voice = d.attacks.at(-1);
    assert.equal(voice[2], (pitch % 16 + 0.5) * d.context.ScatterBrainModel.WIDTH / 16);
    assert.equal(voice[3], (Math.floor(pitch / 16) + 0.5) / 8);
    assert.equal(voice.length, 6, "empty chords still show their circle");
    d.send(128, pitch, 0);
  }
  assert.deepEqual(d.bytes, []);
  assert.equal(d.randomCalls, 0);
});

test("full radius selects all 128 chromatic pitches and replaces the source note", () => {
  const d = device();
  d.chord(0, 127);
  d.send(151, 52, 77);
  const pitches = Array.from({ length: 128 }, (_, pitch) => pitch);
  assert.deepEqual(d.bytes, notes(151, pitches, 77));
  d.clear();
  d.send(135, 52, 19);
  assert.deepEqual(d.bytes, notes(135, pitches, 19));
});

test("overlapping chords retain their first velocity and release shared pitches only at the last owner's off", () => {
  const d = device();
  d.chord(60, 64); d.send(144, 40, 22);
  d.advance(10);
  d.chord(62, 67); d.send(144, 41, 119);
  assert.deepEqual(d.bytes, [...notes(144, [60, 61, 62, 63, 64], 22), ...notes(144, [65, 66, 67], 119)]);
  d.clear();
  d.advance(20); d.send(128, 40, 11);
  assert.deepEqual(d.bytes, notes(128, [60, 61], 11));
  d.advance(40); d.send(128, 41, 23);
  assert.deepEqual(d.bytes.slice(6), notes(128, [62, 63, 64, 65, 66, 67], 23));
  assert(d.output.slice(6).every(({ at }) => at === 70));
  assert.deepEqual(Object.keys(d.context._counts), []);
});

test("release order can reverse and separate MIDI channels own independent pitches", () => {
  const d = device();
  d.chord(60, 61);
  d.send(144, 40, 80, 144, 41, 20, 145, 40, 90);
  assert.deepEqual(d.bytes, [...notes(144, [60, 61], 80), ...notes(145, [60, 61], 90)]);
  d.clear();
  d.send(128, 41, 0, 129, 40, 17);
  assert.deepEqual(d.bytes, notes(129, [60, 61], 17));
  d.send(128, 40, 13);
  assert.deepEqual(d.bytes.slice(6), notes(128, [60, 61], 13));
});

test("repeated input keys release FIFO including empty chords and velocity-zero Note Ons", () => {
  const d = device();
  d.context.mode(1); d.context.radius(0); d.context.scale(4);
  d.context.low(60); d.context.high(60); d.send(144, 40, 55); // Empty attack.
  d.chord(60); d.send(144, 40, 66);
  d.chord(61); d.send(144, 40, 77);
  assert.deepEqual(d.bytes, [144, 60, 66, 144, 61, 77]);
  const ids = d.attacks.map((voice) => voice[1]);
  d.clear();
  d.send(144, 40, 0);
  assert.deepEqual(d.bytes, []);
  assert.deepEqual(d.releases, [ids[0]]);
  d.send(128, 40, 12, 144, 40, 0);
  assert.deepEqual(d.bytes, [128, 60, 12, 144, 61, 0]);
  assert.deepEqual(d.releases, ids);
});

test("all configuration edits affect the next attack without changing held chord releases or circles", () => {
  const d = device();
  d.chord(60, 62); d.context.mode(1); d.send(144, 40, 70);
  const first = d.attacks[0].slice();
  d.context.seed(654321); d.context.mode(2); d.context.radius(0);
  d.context.low(100); d.context.high(105); d.context.root(5); d.context.scale(2);
  assert.deepEqual(d.attacks[0], first);
  d.send(144, 41, 90);
  assert.equal(d.attacks[1][4], 0);
  assert.equal(d.attacks[1][5], 654321);
  d.clear();
  d.send(128, 40, 19, 128, 41, 0);
  assert.deepEqual(d.bytes, notes(128, [60, 61, 62], 19));
});

test("crossed LOW/HIGH is restore-order independent and an excluded source still determines a note-mode center", () => {
  const a = device(), b = device();
  for (const d of [a, b]) { d.context.mode(1); d.context.radius(200); d.context.scale(4); }
  a.context.low(65); a.context.high(60);
  b.context.high(60); b.context.low(65);
  a.send(144, 40, 80); b.send(144, 40, 80);
  assert.deepEqual(a.bytes, notes(144, [60, 61, 62, 63, 64, 65], 80));
  assert.deepEqual(b.bytes, a.bytes);
  assert.equal(a.attacks[0][2], a.context._points[40].x);
  assert.equal(a.attacks[0][3], a.context._points[40].y);
});

test("unmatched source releases are ignored and cannot silence another input's pitch", () => {
  const d = device();
  d.chord(60); d.send(144, 40, 90); d.clear();
  d.send(128, 60, 44, 144, 60, 0);
  assert.deepEqual(d.bytes, []);
  d.send(128, 61, 45);
  assert.deepEqual(d.bytes, []);
  d.send(128, 40, 33);
  assert.deepEqual(d.bytes, [128, 60, 33]);
});

test("panic, reset, recall, transport stop and realtime cleanup permit immediate fresh notes", () => {
  for (const method of ["panic", "reset", "recall", "transport", "stop-byte", "reset-byte"]) {
    const d = device();
    d.chord(60); d.context.transport(1); d.send(144, 40, 20, 144, 41, 30); d.clear();
    if (method === "stop-byte") d.send(252);
    else if (method === "reset-byte") d.send(255);
    else if (method === "transport") d.context.transport(0);
    else d.context[method]();
    const realtime = method === "stop-byte" ? [252] : method === "reset-byte" ? [255] : [];
    assert.deepEqual(d.bytes, [...realtime, 128, 60, 0, ...cleanup(0)], method);
    assert(d.ui.some(({ values }) => values[0] === "clearvoices"));
    d.clear();
    d.send(128, 40, 0, 128, 41, 0);
    assert.deepEqual(d.bytes, [], `${method}: unowned old releases are ignored`);
    d.send(144, 40, 100, 128, 40, 24);
    assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 24]);
    assert.equal(d.context._pendingRecords, 0);
  }
});

test("bypass cleans up, tracks identity notes and restarts ownership on activation changes", () => {
  const d = device();
  d.chord(60); d.send(144, 40, 10); d.context.active(0); d.clear();
  d.send(144, 40, 90, 128, 40, 11);
  assert.deepEqual(d.bytes, [144, 40, 90, 128, 40, 11]);
  assert.deepEqual(d.attacks, []);
  d.send(144, 40, 80); d.clear();
  d.context.active(1);
  assert.deepEqual(d.bytes, [128, 40, 0, ...cleanup(0)]);
  d.clear();
  d.send(144, 40, 100, 128, 40, 22);
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 22]);
});

test("stopped transport permits playing; only a playing-to-stopped transition flushes", () => {
  const d = device();
  d.chord(60); d.context.transport(0); d.send(144, 40, 50); d.clear();
  d.context.transport(0);
  assert.deepEqual(d.bytes, []);
  d.context.transport(1); d.context.transport(0);
  assert.deepEqual(d.bytes, [128, 60, 0, ...cleanup(0)]);
  d.clear(); d.send(144, 41, 60); d.context.transport(0);
  assert.deepEqual(d.bytes, [144, 60, 60]);
});

test("sustain passes to the instrument; channel modes flush only their channel and CC121 retains notes", () => {
  for (const controller of [120, 123, 124, 125, 126, 127]) {
    const d = device();
    d.chord(60); d.send(144, 40, 50, 145, 40, 60); d.clear();
    d.send(176, 64, 127, 176, 121, 0);
    assert.deepEqual(d.bytes, [176, 64, 127, 176, 121, 0]);
    d.clear(); d.send(176, controller, 0);
    assert.deepEqual(d.bytes, [128, 60, 0, 176, controller, 0]);
    assert.equal(d.releases.length, 1);
    assert(!d.ui.some(({ values }) => values[0] === "clearvoices"));
    d.clear(); d.send(144, 40, 70, 128, 40, 0, 129, 40, 0);
    assert.deepEqual(d.bytes, [144, 60, 70, 128, 60, 0, 129, 60, 0]);
  }
});

test("per-key overflow silences that key while shared owners survive and quarantines until all releases drain", () => {
  const d = device();
  d.chord(60); d.send(144, 41, 100);
  for (let i = 0; i < 64; i++) d.send(144, 40, 20);
  assert.equal(d.context._maxPending, 64);
  assert.equal(d.context._pendingRecords, 65);
  d.clear(); d.send(144, 40, 50);
  assert.deepEqual(d.bytes, [], "another source still owns the shared pitch");
  assert.equal(d.releases.length, 64);
  assert.equal(d.context._pendingRecords, 1);
  assert.equal(d.context._keys[40].debt, 65);
  for (let i = 0; i < 100; i++) d.send(144, 40, 50);
  assert.equal(d.context._keys[40].queue.length, 0);
  assert.equal(d.context._keys[40].debt, 165);
  d.send(128, 41, 0);
  assert.deepEqual(d.bytes, [128, 60, 0]);
  d.clear();
  for (let i = 0; i < 165; i++) d.send(128, 40, 0);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.context._keys[40], undefined);
  d.send(144, 40, 33, 128, 40, 44);
  assert.deepEqual(d.bytes, [144, 60, 33, 128, 60, 44]);
});

test("global FIFO cap bounds ownership, and forced cleanup clears queue and quarantine debt", () => {
  const d = device();
  assert.equal(d.context._maxRecords, 4096);
  d.context._maxRecords = 3; // Exercise the production cap branch with a small queue.
  d.chord(60); d.send(144, 40, 50, 144, 41, 50, 144, 42, 50);
  assert.equal(d.context._pendingRecords, 3);
  d.clear(); d.send(144, 43, 50);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.context._pendingRecords, 3);
  assert.equal(d.context._keys[43].debt, 1);
  d.context.panic();
  assert.equal(d.context._pendingRecords, 0);
  assert.deepEqual(Object.keys(d.context._keys), []);
  d.clear();
  for (let i = 0; i < 20; i++) d.context.panic();
  assert.deepEqual(d.bytes, []);
  d.send(144, 43, 66, 128, 43, 17);
  assert.deepEqual(d.bytes, [144, 60, 66, 128, 60, 17]);
});

test("running status expands around chord output and realtime bytes do not consume partial input", () => {
  const d = device();
  d.identity();
  d.send(146, 55, 248, 40, 56, 254, 41, 130, 55, 23, 56, 24);
  assert.deepEqual(d.bytes, [248, 146, 55, 40, 254, 146, 56, 41, 130, 55, 23, 130, 56, 24]);
  d.clear();
  d.send(147, 70); d.context.panic(); d.send(248, 80);
  assert.deepEqual(d.bytes.slice(-4), [248, 147, 70, 80]);
  d.clear();
  d.send(242, 1, 248, 2, 61, 90, 241, 17, 243, 8, 246, 244, 245, 247);
  assert.deepEqual(d.bytes, [248, 242, 1, 2, 241, 17, 243, 8, 246, 244, 245, 247]);
});

test("System Reset discards partial input and running status; realtime Stop preserves source parsing", () => {
  const d = device();
  d.identity();
  d.send(144, 60, 80, 61, 255, 90, 62, 90);
  assert.deepEqual(d.bytes, [144, 60, 80, 255, 128, 60, 0, ...cleanup(0)]);
  assert.equal(d.context._status, 0);
  assert.equal(d.context._running, 0);
  d.clear();
  d.send(144, 61, 252, 70);
  assert.deepEqual(d.bytes, [252, 144, 61, 70]);
  d.send(128, 61, 12);
  assert.deepEqual(d.bytes.slice(-3), [128, 61, 12]);
});

test("controllers, pressure, programs and pitch bend pass intact; malformed bytes and interrupted inputs are ignored", () => {
  const d = device();
  d.send(179, 1, 50, 7, 90, 163, 60, 44, 195, 23, 24, 211, 111, 112, 227, 0, 64, 127, 127);
  assert.deepEqual(d.bytes, [179, 1, 50, 179, 7, 90, 163, 60, 44, 195, 23, 195, 24, 211, 111, 211, 112, 227, 0, 64, 227, 127, 127]);
  d.clear();
  for (const bad of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(bad);
  d.send(144, 60, 176, 1, 20);
  assert.deepEqual(d.bytes, [176, 1, 20]);
  d.clear(); d.identity(); d.context.list(144, 60, 100, 128, 60, 12);
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 12]);
});

test("SysEx streams without buffering and defers panic channel messages until EOX", () => {
  const d = device();
  d.chord(60, 62); d.send(144, 40, 80); d.clear();
  d.send(240, 125, 1, 248, 2);
  d.context.panic(); d.context.panic(); d.send(3);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2, 3]);
  d.send(247);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2, 3, 247, ...notes(128, [60, 61, 62], 0), ...cleanup(0)]);
  d.clear();
  const payload = Array.from({ length: 4096 }, (_, i) => i % 128);
  d.send(240, payload, 247);
  assert.deepEqual(d.bytes, [240, ...payload, 247]);
});

test("realtime cleanup inside SysEx leaves payload intact; abort drains releases before new notes", () => {
  for (const realtime of [252, 255]) {
    const d = device();
    d.chord(60); d.send(144, 40, 80); d.clear();
    d.send(240, 125, realtime, 1);
    assert.deepEqual(d.bytes, [240, 125, realtime, 1]);
    d.send(145, 41, 55);
    assert.deepEqual(d.bytes, [240, 125, realtime, 1, 128, 60, 0, ...cleanup(0), 145, 60, 55]);
  }
});

test("deletion closes SysEx, releases pending/active notes, and rejects future callbacks and configuration", () => {
  for (const deferred of [false, true]) {
    const d = device();
    d.chord(60); d.send(144, 40, 80); d.clear();
    d.send(240, 125, 1);
    if (deferred) d.context.panic();
    d.context.notifydeleted();
    assert.deepEqual(d.bytes, [240, 125, 1, 247, 128, 60, 0, ...cleanup(0)]);
    assert.equal(d.context._pendingRecords, 0);
    assert.deepEqual(Object.keys(d.context._counts), []);
    d.clear();
    d.context.notifydeleted(); d.context.panic(); d.context.reset(); d.context.recall();
    d.context.active(0); d.context.transport(1); d.context.seed(17);
    d.send(247, 144, 40, 99, 128, 40, 0);
    assert.deepEqual(d.bytes, []);
    assert.deepEqual(d.ui, []);
    assert.equal(d.context._seed, 1);
  }
});

test("instances isolate parser state, configuration, held chords and UI identifiers", () => {
  const a = device(), b = device();
  a.chord(60); b.chord(70);
  a.send(144, 40, 80); b.send(144, 40, 90);
  a.send(145, 41); b.send(42, 70);
  assert.deepEqual(b.bytes, [144, 70, 90], "b's running status can add an overlapping chord without a second attack");
  assert.equal(b.attacks.length, 2);
  a.context.notifydeleted();
  b.clear(); b.send(128, 40, 0, 128, 42, 0);
  assert.deepEqual(b.bytes, [128, 70, 0]);
  assert.equal(b.context._pendingRecords, 0);
});

test("mixed overlapping performance agrees with an independent ownership oracle", () => {
  const d = device();
  const queues = new Map(), refs = new Map();
  let state = 0x12345678;
  const random = (limit) => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state % limit; };
  function on(channel, pitch, velocity, low, high) {
    const key = channel * 128 + pitch, chord = Array.from({ length: high - low + 1 }, (_, i) => low + i);
    const queue = queues.get(key) || []; queue.push(chord); queues.set(key, queue);
    const expected = [];
    for (const note of chord) {
      const out = channel * 128 + note;
      if (!refs.has(out)) expected.push(144 + channel, note, velocity);
      refs.set(out, (refs.get(out) || 0) + 1);
    }
    d.chord(low, high); d.send(144 + channel, pitch, velocity);
    assert.deepEqual(d.bytes, expected); d.clear();
  }
  function off(key) {
    const channel = Math.floor(key / 128), pitch = key % 128;
    const queue = queues.get(key), chord = queue.shift(), expected = [];
    if (!queue.length) queues.delete(key);
    const velocity = random(128);
    for (const note of chord) {
      const out = channel * 128 + note, count = refs.get(out) - 1;
      if (!count) { refs.delete(out); expected.push(128 + channel, note, velocity); }
      else refs.set(out, count);
    }
    d.send(128 + channel, pitch, velocity);
    assert.deepEqual(d.bytes, expected); d.clear();
  }
  for (let i = 0; i < 600; i++) {
    if (queues.size && random(100) < 48) off([...queues.keys()][random(queues.size)]);
    else { const low = 60 + random(8); on(random(4), 40 + random(8), 1 + random(127), low, low + random(4)); }
  }
  while (queues.size) off([...queues.keys()][random(queues.size)]);
  assert.equal(refs.size, 0);
  assert.deepEqual(Object.keys(d.context._counts), []);
  assert.deepEqual(Object.keys(d.context._voices), []);
  assert.equal(d.context._pendingRecords, 0);
});
