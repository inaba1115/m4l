import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/exp.dist.trigger.js", import.meta.url), "utf8");
const halfWait = Math.LN2 * 1000;
const close = (actual, expected, message = "") => assert(Math.abs(actual - expected) <= 1e-7 * Math.max(1, Math.abs(expected)), `${message}: ${actual} != ${expected}`);

// Execute the real ES5 Max engine, including raw MIDI parsing and Task ownership.
// Time is virtual: these tests cannot assert Max/Live's real scheduling precision.
function device(randomValues = []) {
  let now = 0, sequence = 0, randomCalls = 0;
  const queue = [], tasks = [], output = [], status = [], scheduled = [];
  class Task {
    constructor(callback, receiver) {
      this.callback = callback;
      this.receiver = receiver;
      this.valid = true;
      tasks.push(this);
    }
    schedule(delay) {
      assert(this.valid, "a freed Task peer cannot be scheduled again");
      assert(Number.isFinite(delay) && delay > 0, `Task delay must be finite and positive: ${delay}`);
      scheduled.push({ at: now, delay, task: this });
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    cancel() {
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].task === this) queue.splice(i, 1);
    }
    freepeer() { this.cancel(); this.valid = false; }
    fire() { this.callback.call(this.receiver); }
  }
  const math = Object.create(Math);
  math.random = () => {
    const index = randomCalls++;
    return typeof randomValues === "function" ? randomValues(index) : (index < randomValues.length ? randomValues[index] : 0.5);
  };
  const context = vm.createContext({
    Math: math, Task,
    arrayfromargs(args) { return Array.from(args); },
    outlet(index, ...values) {
      const flattened = values.flat();
      if (index === 1) { status.push({ at: now, values: flattened }); return; }
      assert.equal(index, 0);
      assert.equal(flattened.length, 1, "MIDI outlet must emit individual raw bytes");
      const [byte] = flattened;
      assert(Number.isInteger(byte) && byte >= 0 && byte <= 255, "output must be raw MIDI bytes");
      output.push({ at: now, byte });
    },
  });
  vm.runInContext(source, context, { filename: "exp.dist.trigger.js" });
  function next() {
    queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
    const item = queue.shift();
    assert(item, "expected a scheduled Task");
    now = item.at;
    item.task.fire();
    return item;
  }
  return {
    context, output, status, tasks, scheduled, next,
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    advance(milliseconds) {
      const end = now + milliseconds;
      let iterations = 0;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        assert(++iterations <= 200000, "scheduler must not enter a zero-delay busy loop");
        next();
      }
      now = end;
    },
    clear() { output.length = 0; status.length = 0; },
    get now() { return now; },
    get bytes() { return output.map(({ byte }) => byte); },
    get pending() { return queue.length; },
    get pendingTasks() { return queue.map(({ task }) => task); },
    get randomCalls() { return randomCalls; },
    get attacks() { return output.filter(({ byte }) => byte === 144).map(({ at }) => at); },
  };
}

function startAndSound(d) { d.context.run(1); d.next(); assert.deepEqual(d.bytes.slice(-3), [144, 60, 100]); }
function allPeersFreed(d) { assert(d.tasks.every((task) => !task.valid), "all completed/cancelled Task peers must be freed"); }

test("Exp Dist Trigger defaults to stopped; first event also waits an exponential interval", () => {
  const d = device();
  assert.equal(d.pending, 0);
  assert.equal(d.randomCalls, 0);
  assert.deepEqual(d.bytes, []);
  d.context.run(1);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 1);
  assert.equal(d.randomCalls, 1);
  close(d.scheduled[0].delay, halfWait);
  d.advance(halfWait - 0.001);
  assert.deepEqual(d.bytes, []);
  d.advance(0.002);
  assert.deepEqual(d.bytes, [144, 60, 100]);
  close(d.attacks[0], halfWait);
  d.advance(250);
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 0]);
  close(d.output[3].at - d.output[0].at, 250);
  d.context.run(0);
  assert.equal(d.pending, 0);
  allPeersFreed(d);
});

test("unit time and expected count define rate N/T, not a fixed event quota", () => {
  const d = device([0.5, 0.75, 0.25]);
  d.context.unit_time(20);
  d.context.events(5);
  d.context.run(1);
  close(d.scheduled[0].delay, 4000 * Math.LN2);
  d.next();
  close(d.scheduled.at(-1).delay, 4000 * Math.log(4));
  d.next(); // Length expiry, not the next onset.
  d.next();
  close(d.attacks[1] - d.attacks[0], 4000 * Math.log(4));
  close(d.scheduled.at(-1).delay, -4000 * Math.log(0.75));
  assert.equal(d.randomCalls, 3, "first and following intervals use independent draws");
  assert(d.status.some(({ values }) => values[0] === "rate" && values[1] === 0.25));
  d.context.run(0);
});

test("rate changes redraw immediately from the edit time and invalidate the previous callback", () => {
  const d = device();
  d.context.run(1);
  const firstTask = d.pendingTasks[0];
  d.advance(100);
  d.context.unit_time(5);
  assert.equal(d.randomCalls, 2);
  close(d.scheduled.at(-1).at, 100);
  close(d.scheduled.at(-1).delay, halfWait / 2);
  firstTask.fire();
  assert.deepEqual(d.bytes, []);
  const secondTask = d.pendingTasks[0];
  d.advance(20);
  d.context.events(20);
  assert.equal(d.randomCalls, 3);
  close(d.scheduled.at(-1).at, 120);
  close(d.scheduled.at(-1).delay, halfWait / 4);
  secondTask.fire();
  assert.deepEqual(d.bytes, []);
  d.next();
  close(d.attacks[0], 120 + halfWait / 4);
  assert.equal(d.randomCalls, 4);
  d.context.run(0);
  allPeersFreed(d);
});

test("repeated RUN ON and unchanged rate settings do not reset the pending interval", () => {
  const d = device();
  d.context.run(1);
  const initial = d.pendingTasks[0];
  d.advance(100);
  d.context.run(1);
  d.context.unit_time(10);
  d.context.events(10);
  assert.equal(d.randomCalls, 1);
  assert.equal(d.pendingTasks[0], initial);
  d.next();
  close(d.attacks[0], halfWait);
  d.context.run(0);
});

test("overlapping generated events send old Note Off before new Note On", () => {
  const d = device();
  d.context.length(10000);
  startAndSound(d);
  const firstOff = d.pendingTasks.find((task) => d.scheduled.findLast((entry) => entry.task === task).delay === 10000);
  assert(firstOff);
  d.next();
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 0, 144, 60, 100]);
  close(d.output[3].at, 2 * halfWait);
  assert.equal(d.output[3].at, d.output[6].at);
  d.clear();
  firstOff.fire();
  assert.deepEqual(d.bytes, [], "a stale release cannot end the replacement note");
  assert.equal(d.pending, 2);
  d.context.run(0);
  assert.deepEqual(d.bytes, [128, 60, 0]);
  allPeersFreed(d);
});

test("pitch, velocity and length edits affect the next event and preserve the old pitch release", () => {
  const d = device();
  d.context.length(10000);
  startAndSound(d);
  d.context.pitch(72);
  d.context.velocity(11);
  d.context.length(50);
  d.advance(100);
  assert.deepEqual(d.bytes, [144, 60, 100]);
  assert.equal(d.randomCalls, 2, "non-rate edits must not redraw the interval");
  d.next();
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 0, 144, 72, 11]);
  d.context.pitch(90);
  d.context.length(10000);
  d.next();
  assert.deepEqual(d.bytes.slice(-3), [128, 72, 0]);
  close(d.output.at(-1).at - d.output[6].at, 50, "the active event keeps its length snapshot");
  d.context.run(0);
});

test("equal event and release deadlines produce one release per note and never release the new note", () => {
  const d = device();
  d.context.length(halfWait);
  startAndSound(d);
  d.advance(halfWait + 0.0001);
  assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 0, 144, 60, 100]);
  d.context.run(0);
  assert.deepEqual(d.bytes.slice(-3), [128, 60, 0]);
  allPeersFreed(d);
});

test("RUN OFF, panic and recall reset cancel onset/release tasks, reject stale callbacks, and allow restart", () => {
  for (const name of ["run", "panic", "reset"]) {
    const d = device();
    d.context.length(10000);
    startAndSound(d);
    const oldTasks = d.tasks.slice();
    d.clear();
    d.context[name](0);
    assert.deepEqual(d.bytes, [128, 60, 0], name);
    assert.equal(d.pending, 0, name);
    assert(d.status.some(({ values }) => values[0] === "run" && values[1] === 0), name);
    allPeersFreed(d);
    d.clear();
    oldTasks.forEach((task) => task.fire());
    d.advance(10000);
    assert.deepEqual(d.bytes, [], name);
    startAndSound(d);
    oldTasks.forEach((task) => task.fire());
    assert.deepEqual(d.bytes, [144, 60, 100], name);
    d.context.run(0);
    allPeersFreed(d);
  }
});

test("reset preserves restored numeric controls but never restores RUN", () => {
  const d = device();
  d.context.unit_time(2);
  d.context.events(4);
  d.context.pitch(75);
  d.context.velocity(23);
  d.context.length(17);
  d.context.run(1);
  const oldTask = d.pendingTasks[0];
  d.context.reset();
  assert.equal(d.pending, 0);
  oldTask.fire();
  assert.deepEqual(d.bytes, []);
  d.context.run(1);
  close(d.scheduled.at(-1).delay, halfWait / 2);
  d.next();
  assert.deepEqual(d.bytes, [144, 75, 23]);
  d.next();
  assert.deepEqual(d.bytes.slice(-3), [128, 75, 0]);
  close(d.output.at(-1).at - d.output[0].at, 17);
  d.context.run(0);
});

test("manual RUN works with transport stopped, and only the playing-to-stopped edge cancels it", () => {
  const d = device();
  d.context.transport(0);
  d.context.run(1);
  d.context.transport(0);
  d.next();
  assert.deepEqual(d.bytes, [144, 60, 100]);
  d.context.transport(1);
  assert.equal(d.pending, 2);
  const oldTasks = d.tasks.slice();
  d.clear();
  d.context.transport(0);
  assert.deepEqual(d.bytes, [128, 60, 0]);
  assert.equal(d.pending, 0);
  d.clear();
  d.context.transport(0);
  oldTasks.forEach((task) => task.fire());
  assert.deepEqual(d.bytes, []);
  startAndSound(d);
  d.context.transport(0);
  assert.equal(d.pending, 2);
  d.context.run(0);
});

test("bypass stops the generator, passes incoming MIDI, and does not auto-resume when re-enabled", () => {
  const d = device();
  startAndSound(d);
  const oldTasks = d.tasks.slice();
  d.clear();
  d.context.active(0);
  assert.deepEqual(d.bytes, [128, 60, 0]);
  assert.equal(d.pending, 0);
  d.clear();
  d.context.run(1);
  d.send(145, 62, 111, 129, 62, 19);
  oldTasks.forEach((task) => task.fire());
  d.advance(5000);
  assert.deepEqual(d.bytes, [145, 62, 111, 129, 62, 19]);
  assert.equal(d.pending, 0);
  d.context.active(1);
  assert.equal(d.pending, 0);
  d.clear();
  startAndSound(d);
  d.context.run(0);
  allPeersFreed(d);
});

test("incoming notes, channel messages and running status remain intact across generated messages", () => {
  const d = device();
  d.send(146, 55, 40);
  d.context.run(1);
  d.next();
  d.send(56, 41, 130, 55, 23, 56, 24);
  assert.deepEqual(d.bytes, [146, 55, 40, 144, 60, 100, 146, 56, 41, 130, 55, 23, 130, 56, 24]);
  d.context.run(0);
  d.clear();
  d.send(179, 1, 50, 7, 90, 163, 60, 44, 195, 23, 24, 211, 111, 112, 227, 0, 64, 127, 127);
  assert.deepEqual(d.bytes, [179, 1, 50, 179, 7, 90, 163, 60, 44, 195, 23, 195, 24, 211, 111, 211, 112, 227, 0, 64, 227, 127, 127]);
});

test("all source channels and zero-velocity releases pass unchanged; stopping touches only the generated gate", () => {
  const d = device();
  for (let channel = 0; channel < 16; channel++) {
    d.send(144 + channel, 40 + channel, 25 + channel, 144 + channel, 40 + channel, 0);
    assert.deepEqual(d.bytes.slice(-6), [144 + channel, 40 + channel, 25 + channel, 144 + channel, 40 + channel, 0]);
  }
  d.clear();
  d.context.list(145, 71, 110);
  d.context.run(1);
  d.next();
  d.context.panic();
  assert.deepEqual(d.bytes, [145, 71, 110, 144, 60, 100, 128, 60, 0], "no channel-wide CC reset may terminate upstream notes");
  d.send(129, 71, 22);
  assert.deepEqual(d.bytes.slice(-3), [129, 71, 22]);
});

test("an incomplete incoming MIDI message cannot be corrupted by a generated onset or release", () => {
  const d = device();
  d.send(147, 64);
  d.context.run(1);
  d.next();
  d.send(248, 75);
  assert.deepEqual(d.bytes, [144, 60, 100, 248, 147, 64, 75]);
  d.send(65);
  d.next();
  d.send(80);
  assert.deepEqual(d.bytes.slice(-6), [128, 60, 0, 147, 65, 80]);
  d.context.run(0);
});

test("realtime interleaving preserves input parsing; system-common clears input running status", () => {
  const d = device();
  d.send(145, 60, 248, 90, 61, 254, 80, 129, 60, 0, 61, 0);
  assert.deepEqual(d.bytes, [248, 145, 60, 90, 254, 145, 61, 80, 129, 60, 0, 129, 61, 0]);
  d.clear();
  d.send(242, 1, 248, 2, 61, 90, 241, 17, 243, 8, 246, 244, 245, 247);
  assert.deepEqual(d.bytes, [248, 242, 1, 2, 241, 17, 243, 8, 246, 244, 245, 247]);
  d.clear();
  for (const bad of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(bad);
  d.send(144, 60, 176, 1, 20);
  assert.deepEqual(d.bytes, [176, 1, 20]);
});

test("streaming SysEx defers one generated onset without busy-waiting or corrupting the payload", () => {
  const d = device();
  d.context.run(1);
  d.send(240, 125, 1, 248, 2);
  d.advance(5000);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2]);
  assert.equal(d.randomCalls, 1, "the blocked onset must not spin or accumulate extra events");
  assert.equal(d.pending, 0);
  d.send(3, 247);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2, 3, 247, 144, 60, 100]);
  assert.equal(d.randomCalls, 2);
  close(d.attacks[0], 5000);
  assert.equal(d.pending, 2);
  d.context.run(0);
  d.clear();
  const payload = Array.from({ length: 4096 }, (_, i) => i % 128);
  d.send(240, payload, 247);
  assert.deepEqual(d.bytes, [240, ...payload, 247]);
  allPeersFreed(d);
});

test("stopping inside SysEx cancels queued onset and defers the owned release until EOX", () => {
  const d = device();
  d.context.length(10000);
  startAndSound(d);
  d.clear();
  d.send(240, 125, 4);
  d.advance(2000);
  const oldTasks = d.tasks.slice();
  d.context.run(0);
  assert.equal(d.pending, 0);
  d.advance(10000);
  oldTasks.forEach((task) => task.fire());
  assert.deepEqual(d.bytes, [240, 125, 4]);
  d.send(5, 247);
  assert.deepEqual(d.bytes, [240, 125, 4, 5, 247, 128, 60, 0]);
  assert.equal(d.pending, 0);
  allPeersFreed(d);
});

test("rate editing while an onset is blocked replaces it instead of producing a catch-up burst", () => {
  const d = device();
  d.context.run(1);
  d.send(240, 125);
  d.advance(1000);
  assert.equal(d.pending, 0);
  d.context.events(20);
  assert.equal(d.randomCalls, 2);
  d.send(247);
  assert.deepEqual(d.bytes, [240, 125, 247]);
  d.next();
  close(d.attacks[0], 1000 + halfWait / 2);
  assert.deepEqual(d.bytes.slice(-3), [144, 60, 100]);
  d.context.run(0);
});

test("SysEx defers length expiry and drains it before the next generated attack", () => {
  const d = device();
  startAndSound(d);
  d.clear();
  d.send(240, 125);
  d.advance(300);
  assert.deepEqual(d.bytes, [240, 125]);
  d.advance(1000);
  assert.equal(d.pending, 0);
  d.send(247);
  assert.deepEqual(d.bytes, [240, 125, 247, 128, 60, 0, 144, 60, 100]);
  assert.equal(d.pending, 2);
  d.context.run(0);
  allPeersFreed(d);
});

test("MIDI realtime stop and reset stop generation while preserving partial source messages", () => {
  for (const byte of [252, 255]) {
    const d = device();
    startAndSound(d);
    const oldTasks = d.tasks.slice();
    d.clear();
    d.send(145, 62, byte, 100);
    assert.deepEqual(d.bytes, [byte, 128, 60, 0, 145, 62, 100]);
    assert.equal(d.pending, 0);
    d.clear();
    oldTasks.forEach((task) => task.fire());
    d.advance(5000);
    assert.deepEqual(d.bytes, []);
    allPeersFreed(d);
  }
});

test("random endpoints and non-finite samples cannot schedule zero, negative or infinite delays", () => {
  for (const random of [0, 1, 1 - Number.EPSILON, Number.MIN_VALUE, NaN, Infinity, -Infinity]) {
    const d = device([random]);
    d.context.run(1);
    assert.equal(d.pending, 1, `sample ${random}`);
    const { delay } = d.scheduled[0];
    assert(Number.isFinite(delay) && delay > 0, `sample ${random}`);
    d.next();
    assert.deepEqual(d.bytes, [144, 60, 100], `sample ${random}`);
    d.context.run(0);
    allPeersFreed(d);
  }
});

test("finite controls clamp to documented bounds and invalid values cannot overwrite them", () => {
  for (const values of [
    { unit_time: -1, events: 999, pitch: -1, velocity: 0, length: 0, wait: Math.LN2 * 1000 * 0.1 / 128, note: [144, 0, 1], duration: 1 },
    { unit_time: 999, events: -1, pitch: 999, velocity: 999, length: 99999, wait: Math.LN2 * 1000 * 120 / 0.1, note: [144, 127, 127], duration: 10000 },
  ]) {
    const d = device();
    for (const name of ["unit_time", "events", "pitch", "velocity", "length"]) {
      d.context[name](values[name]);
      for (const invalid of [NaN, Infinity, -Infinity, "10", null, undefined]) d.context[name](invalid);
    }
    d.context.run(1);
    close(d.scheduled[0].delay, values.wait);
    d.next();
    assert.deepEqual(d.bytes, values.note);
    assert(d.scheduled.some(({ delay }) => delay === values.duration));
    d.context.run(0);
    allPeersFreed(d);
  }
});

test("fractional rate controls work at the full 1280-per-second limit without millisecond quantization", () => {
  const d = device();
  d.context.unit_time(0.1);
  d.context.events(128);
  d.context.run(1);
  close(d.scheduled[0].delay, halfWait / 1280);
  assert(d.scheduled[0].delay < 1);
  d.advance(10);
  assert.equal(d.attacks.length, Math.floor(10 / (halfWait / 1280)));
  assert.equal(d.pending, 2);
  assert(d.tasks.filter((task) => task.valid).length <= 2, "only the current onset/release peers may remain alive");
  d.context.run(0);
  allPeersFreed(d);
  const slow = device();
  slow.context.unit_time(2.5);
  slow.context.events(0.25);
  slow.context.run(1);
  close(slow.scheduled[0].delay, halfWait * 10);
  slow.context.run(0);
});

test("seeded actual-engine intervals have exponential mean, variance and CDF", () => {
  let seed = 0x51f15e;
  const d = device(() => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; });
  d.context.length(1);
  d.context.run(1);
  const intervals = [];
  let lastAt = 0, cursor = 0;
  for (let iterations = 0; intervals.length < 25000; iterations++) {
    assert(iterations < 75000);
    d.next();
    for (; cursor < d.output.length; cursor++) {
      const { at, byte } = d.output[cursor];
      if (byte === 144) { intervals.push(at - lastAt); lastAt = at; }
    }
    assert(d.pending <= 2);
  }
  const mean = intervals.reduce((sum, value) => sum + value, 0) / intervals.length;
  const variance = intervals.reduce((sum, value) => sum + (value - mean) ** 2, 0) / intervals.length;
  assert(Math.abs(mean / 1000 - 1) < 0.025, `exponential mean: ${mean}`);
  assert(Math.abs(variance / 1e6 - 1) < 0.07, `exponential variance: ${variance}`);
  for (const x of [250, 1000, 2000]) {
    const empirical = intervals.filter((value) => value <= x).length / intervals.length;
    assert(Math.abs(empirical - (1 - Math.exp(-x / 1000))) < 0.012, `CDF at ${x}: ${empirical}`);
  }
  assert.equal(d.randomCalls, intervals.length + 1);
  assert(d.tasks.filter((task) => task.valid).length <= 2);
  d.context.run(0);
  allPeersFreed(d);
});

test("two instances keep random draws, notes, settings, Tasks and lifecycle independent", () => {
  const a = device([0.5]), b = device([0.75]);
  a.context.pitch(48);
  b.context.pitch(72);
  a.context.run(1); b.context.run(1);
  a.next();
  assert.deepEqual(a.bytes, [144, 48, 100]);
  assert.deepEqual(b.bytes, []);
  assert.equal(b.randomCalls, 1);
  a.context.notifydeleted();
  b.next();
  assert.deepEqual(b.bytes, [144, 72, 100]);
  close(b.attacks[0], Math.log(4) * 1000);
  a.tasks.forEach((task) => task.fire());
  assert.deepEqual(b.bytes, [144, 72, 100]);
  assert.equal(b.pending, 2);
  b.context.run(0);
  allPeersFreed(a); allPeersFreed(b);
});

test("deletion releases the owned note and frees peers; late callbacks and future input do nothing", () => {
  const d = device();
  startAndSound(d);
  d.clear();
  d.context.notifydeleted();
  assert.deepEqual(d.bytes, [128, 60, 0]);
  assert.equal(d.pending, 0);
  allPeersFreed(d);
  d.clear();
  d.tasks.forEach((task) => task.fire());
  d.context.notifydeleted();
  d.context.run(1);
  d.context.reset();
  d.send(144, 61, 90, 128, 61, 0);
  d.advance(10000);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 0);
});

test("deletion during SysEx closes the stream and releases the owned note without future input", () => {
  const d = device();
  startAndSound(d);
  d.clear();
  d.send(240, 125, 4);
  d.context.notifydeleted();
  assert.deepEqual(d.bytes, [240, 125, 4, 247, 128, 60, 0]);
  assert.equal(d.pending, 0);
  allPeersFreed(d);
  d.clear();
  d.tasks.forEach((task) => task.fire());
  d.send(5, 247);
  d.context.run(1);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 0);
});
