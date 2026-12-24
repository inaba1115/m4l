import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/midi.chance.js", import.meta.url), "utf8");

// Run the actual legacy Max script. This verifies MIDI ownership and message
// order with deterministic random values and virtual time, not Max/Live timing.
function device(randomValues = []) {
  let now = 0;
  let sequence = 0;
  let randomCalls = 0;
  const queue = [], tasks = [], output = [];
  class Task {
    constructor(callback, receiver) {
      this.callback = callback;
      this.receiver = receiver;
      this.valid = true;
      tasks.push(this);
    }
    schedule(delay) {
      assert(this.valid, "freed task cannot be rescheduled");
      assert(delay >= 10 && delay <= 500);
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    cancel() {
      for (let i = queue.length - 1; i >= 0; i--) {
        if (queue[i].task === this) queue.splice(i, 1);
      }
    }
    freepeer() {
      this.cancel();
      this.valid = false;
    }
    fire() { this.callback.call(this.receiver); }
  }
  const math = Object.create(Math);
  math.random = () => {
    const value = randomValues[randomCalls++] ?? 0.5;
    assert(value >= 0 && value < 1);
    return value;
  };
  const context = vm.createContext({
    Math: math, Task,
    outlet(index, byte) {
      assert.equal(index, 0);
      assert(Number.isInteger(byte) && byte >= 0 && byte <= 255, "output must be raw MIDI bytes");
      output.push({ at: now, byte });
    },
  });
  vm.runInContext(source, context, { filename: "midi.chance.js" });
  return {
    context, output, tasks,
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    on(pitch = 60, velocity = 90, channel = 0) { this.send(144 + channel, pitch, velocity); },
    off(pitch = 60, velocity = 0, channel = 0) { this.send(128 + channel, pitch, velocity); },
    advance(milliseconds) {
      const end = now + milliseconds;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        const next = queue.shift();
        now = next.at;
        next.task.fire();
      }
      now = end;
    },
    clear() { output.length = 0; },
    get bytes() { return output.map(({ byte }) => byte); },
    get pending() { return queue.length; },
    get randomCalls() { return randomCalls; },
  };
}

const cleanup = (channel = 0) => [176 + channel, 64, 0, 176 + channel, 120, 0, 176 + channel, 123, 0];

test("default settings preserve velocity and normal note-off release velocity on all channels", () => {
  const d = device();
  for (let channel = 0; channel < 16; channel++) {
    d.on(42 + channel, 7 + channel, channel);
    d.off(42 + channel, 25 + channel, channel);
    assert.deepEqual(d.bytes.slice(-6), [144 + channel, 42 + channel, 7 + channel, 128 + channel, 42 + channel, 25 + channel]);
  }
  assert.equal(d.randomCalls, 0);
  assert.equal(d.pending, 0);
});

test("chance is decided once per input attack, with exact 0 and 100 percent endpoints", () => {
  const d = device([0.49, 0.5]);
  d.context.chance(0);
  d.on(); d.off();
  assert.deepEqual(d.bytes, []);
  assert.equal(d.randomCalls, 0);
  d.context.chance(50);
  d.context.repeats(3);
  d.on();
  d.advance(200);
  d.off();
  assert.equal(d.randomCalls, 1, "repeats reuse the original acceptance decision");
  assert.deepEqual(d.bytes, [144, 60, 90, 128, 60, 0, 144, 60, 90, 128, 60, 0, 144, 60, 90, 128, 60, 0]);
  d.clear();
  d.on(); d.off();
  assert.deepEqual(d.bytes, []);
  d.context.chance(100);
  d.on();
  assert.deepEqual(d.bytes, [144, 60, 90]);
  assert.equal(d.randomCalls, 2);
});

test("repeat count includes the immediate attack; every retrigger has its own preceding note-off", () => {
  const d = device();
  d.context.repeats(4);
  d.context.interval(25);
  d.on();
  d.advance(24);
  assert.deepEqual(d.bytes, [144, 60, 90]);
  d.advance(51);
  assert.deepEqual(d.output.filter(({ byte }) => byte === 144).map(({ at }) => at), [0, 25, 50, 75]);
  assert.deepEqual(d.bytes, [144, 60, 90, 128, 60, 0, 144, 60, 90, 128, 60, 0, 144, 60, 90, 128, 60, 0, 144, 60, 90]);
  assert.equal(d.pending, 0);
  assert(d.tasks.every((task) => !task.valid), "finished Task peers must be freed");
  d.off();
  assert.deepEqual(d.bytes.slice(-3), [128, 60, 0]);
});

test("release cancels remaining repeats, including a callback delivered after cancellation", () => {
  const d = device();
  d.context.repeats(8);
  d.on();
  const oldTask = d.tasks[0];
  d.advance(50);
  d.off(60, 15);
  d.clear();
  oldTask.fire();
  d.advance(1000);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 0);
  assert(!oldTask.valid);
});

test("controls are snapshotted for each accepted note, including velocity randomization", () => {
  const d = device([0, 0.5, 0.999]);
  d.context.repeats(3);
  d.context.interval(50);
  d.context.velocity(100);
  d.on(60, 64);
  d.context.chance(0);
  d.context.repeats(1);
  d.context.interval(500);
  d.context.velocity(0);
  d.advance(100);
  assert.deepEqual(d.bytes, [144, 60, 1, 128, 60, 0, 144, 60, 64, 128, 60, 0, 144, 60, 127]);
  assert.deepEqual(d.output.filter(({ byte }) => byte === 144).map(({ at }) => at), [0, 50, 100]);
  d.off();
  d.clear();
  d.on(61); d.off(61);
  assert.deepEqual(d.bytes, []);
});

test("zero-velocity note-on is a release and preserves its MIDI encoding", () => {
  const d = device();
  d.context.repeats(3);
  d.on(60, 1, 7);
  d.send(151, 60, 0);
  assert.deepEqual(d.bytes, [151, 60, 1, 151, 60, 0]);
  assert.equal(d.pending, 0);
});

test("accepted same-pitch overlap retires the old owner; its late release cannot cut the new one", () => {
  const d = device();
  d.context.repeats(3);
  d.on(60, 40);
  const oldTask = d.tasks[0];
  d.on(60, 100);
  assert.deepEqual(d.bytes, [144, 60, 40, 128, 60, 0, 144, 60, 100]);
  d.clear();
  d.off(60, 20); // FIFO: release the older input instance.
  oldTask.fire();
  assert.deepEqual(d.bytes, []);
  d.advance(100);
  assert.deepEqual(d.bytes, [128, 60, 0, 144, 60, 100]);
  d.off(60, 50);
  assert.deepEqual(d.bytes.slice(-3), [128, 60, 50]);
  assert.equal(d.pending, 0);
});

test("rejected same-pitch attacks keep their FIFO slot without cutting accepted notes", () => {
  const d = device();
  d.context.chance(0);
  d.on(); // Rejected older input.
  d.context.chance(100);
  d.on(60, 110);
  d.clear();
  d.off(); // Release rejected older input.
  assert.deepEqual(d.bytes, []);
  d.off(60, 17);
  assert.deepEqual(d.bytes, [128, 60, 17]);
  d.clear();
  d.on(60, 80);
  d.context.chance(0);
  d.on(60, 90); // Rejected younger input must not interrupt the owner.
  assert.deepEqual(d.bytes, [144, 60, 80]);
  d.off(); d.off();
  assert.deepEqual(d.bytes, [144, 60, 80, 128, 60, 0]);
});

test("equal pitches on different channels have independent release and repeat ownership", () => {
  const d = device();
  d.context.repeats(2);
  d.on(60, 70, 0);
  d.on(60, 80, 15);
  d.off(60, 0, 0);
  d.clear();
  d.advance(100);
  assert.deepEqual(d.bytes, [143, 60, 0, 159, 60, 80]);
  d.off(60, 10, 15);
  assert.deepEqual(d.bytes.slice(-3), [143, 60, 10]);
});

test("panic flushes held and sustain-held notes and clears ownership before fresh playing", () => {
  const d = device();
  d.context.repeats(3);
  d.send(178, 64, 127);
  d.on(60, 70, 2);
  const oldTask = d.tasks[0];
  d.clear();
  d.context.panic();
  assert.deepEqual(d.bytes, [130, 60, 0, ...cleanup(2)]);
  assert.equal(d.pending, 0);
  assert.equal(Object.keys(d.context._keys).length, 0);
  d.clear();
  d.on(60, 100, 2);
  oldTask.fire();
  assert.deepEqual(d.bytes, [146, 60, 100]);
  // The upstream source may never send the pre-panic individual note-off.
  d.off(60, 0, 2);
  assert.deepEqual(d.bytes, [146, 60, 100, 130, 60, 0]);
  assert.equal(d.pending, 0);
  d.clear();
  d.context.panic();
  assert.deepEqual(d.bytes, cleanup(2), "panic also releases sustained keys already removed from the key ledger");
});

test("transport stop flushes once while live input is usable with the transport stopped", () => {
  const d = device();
  d.context.repeats(3);
  d.context.transport(0);
  d.on();
  d.advance(100);
  assert.deepEqual(d.bytes.slice(-6), [128, 60, 0, 144, 60, 90]);
  d.context.transport(1);
  d.clear();
  d.context.transport(0);
  assert.deepEqual(d.bytes, [128, 60, 0, ...cleanup()]);
  d.clear();
  d.context.transport(0);
  d.advance(500);
  assert.deepEqual(d.bytes, []);
  d.on(60);
  d.advance(100);
  assert.deepEqual(d.bytes.slice(-6), [128, 60, 0, 144, 60, 90]);
  d.off(60);
  assert.equal(d.pending, 0, "the first new off ends a same-pitch note even if no old off arrives after stop");
});

test("active bypass accepts every note unchanged, and transitions cancel old processing safely", () => {
  const d = device([0]);
  d.context.repeats(8);
  d.on(60, 45);
  d.context.chance(0);
  d.context.velocity(100);
  d.context.active(0);
  assert.equal(d.pending, 0);
  d.clear();
  d.on(60, 115);
  d.context.active(0);
  d.advance(1000);
  assert.deepEqual(d.bytes, [144, 60, 115]);
  d.off(60, 12);
  assert.deepEqual(d.bytes, [144, 60, 115, 128, 60, 12]);
  assert.equal(Object.keys(d.context._keys).length, 0);
  d.context.active(1);
  d.clear();
  d.on(61); d.off(61);
  assert.deepEqual(d.bytes, []);
});

test("CC, pressure, program and bend pass at chance zero; channel messages expand running status", () => {
  const d = device();
  d.context.chance(0);
  d.send(179, 1, 50, 7, 90, 163, 60, 44, 195, 23, 24, 211, 111, 112, 227, 0, 64, 127, 127);
  assert.deepEqual(d.bytes, [179, 1, 50, 179, 7, 90, 163, 60, 44, 195, 23, 195, 24, 211, 111, 211, 112, 227, 0, 64, 227, 127, 127]);
});

test("realtime interleaving preserves incomplete messages and running status", () => {
  const d = device();
  d.send(145, 60, 248, 90, 61, 254, 80, 129, 60, 0, 61, 0);
  assert.deepEqual(d.bytes, [248, 145, 60, 90, 254, 145, 61, 80, 129, 60, 0, 129, 61, 0]);
  assert.equal(Object.keys(d.context._keys).length, 0);
});

test("system common messages pass and clear running status; malformed or orphan data is ignored", () => {
  const d = device();
  d.send(1, 2, 3, 145, 60, 90, 242, 1, 248, 2, 61, 90, 241, 17, 243, 8, 246, 244, 245, 247);
  assert.deepEqual(d.bytes, [145, 60, 90, 248, 242, 1, 2, 241, 17, 243, 8, 246, 244, 245, 247]);
  d.clear();
  for (const bad of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(bad);
  d.send(144, 60, 176, 1, 20); // Interrupted note is discarded.
  assert.deepEqual(d.bytes, [176, 1, 20]);
});

test("SysEx streams without truncation and realtime passes inside it; repeats wait until EOX", () => {
  const d = device();
  d.context.repeats(2);
  d.on();
  d.clear();
  d.send(240, 125, 1, 248, 2);
  d.advance(100);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2]);
  d.send(3, 247);
  d.advance(100);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2, 3, 247, 128, 60, 0, 144, 60, 90]);
  d.clear();
  const payload = Array.from({ length: 4096 }, (_, i) => i % 128);
  d.send(240, payload, 247);
  assert.deepEqual(d.bytes, [240, ...payload, 247]);
});

test("panic inside SysEx cancels immediately and defers/coalesces channel cleanup until EOX", () => {
  const d = device();
  d.context.repeats(8);
  d.on();
  d.clear();
  d.send(240, 125, 4);
  for (let i = 0; i < 100; i++) d.context.panic();
  assert.equal(d.pending, 0);
  d.advance(1000);
  assert.deepEqual(d.bytes, [240, 125, 4]);
  assert.equal(Object.keys(d.context._deferredOffs).length, 1);
  assert.equal(Object.keys(d.context._deferredPanic).length, 1);
  d.send(5, 247);
  assert.deepEqual(d.bytes, [240, 125, 4, 5, 247, 128, 60, 0, ...cleanup()]);
});

test("all notes/sound off and channel mode changes cancel repeats on only their own channel", () => {
  for (const controller of [120, 123, 124, 125, 126, 127]) {
    const d = device();
    d.context.repeats(3);
    d.on(60, 70, 0); d.on(60, 80, 1);
    const oldTask = d.tasks[0];
    d.clear();
    d.send(176, controller, 0);
    assert.deepEqual(d.bytes, [128, 60, 0, 176, controller, 0]);
    d.clear();
    oldTask.fire();
    d.advance(100);
    assert.deepEqual(d.bytes, [129, 60, 0, 145, 60, 80]);
    d.on(60, 100, 0);
    d.clear();
    d.off(60, 0, 0); // Fresh release; channel cleanup need not have individual old offs.
    assert.deepEqual(d.bytes, [128, 60, 0]);
    assert.equal(d.context._keys[60], undefined);
    assert.equal(d.pending, 1, "only the other channel may continue repeating");
  }
});

test("reset controllers preserves held keys; MIDI realtime stop/reset flush owned notes and Tasks", () => {
  const d = device();
  d.context.repeats(3);
  d.on();
  d.clear();
  d.send(176, 121, 0);
  assert.deepEqual(d.bytes, [176, 121, 0]);
  assert.equal(d.pending, 1);
  d.clear();
  d.send(252);
  assert.deepEqual(d.bytes, [252, 128, 60, 0, ...cleanup()]);
  assert.equal(d.pending, 0);
  d.off();
  d.on(61);
  d.clear();
  d.send(255);
  assert.deepEqual(d.bytes, [255, 128, 61, 0, ...cleanup()]);
  assert.equal(d.pending, 0);
});

test("unmatched attacks cannot grow bookkeeping indefinitely; quarantine drains before that pitch resumes", () => {
  const d = device();
  d.context.repeats(8);
  for (let i = 0; i < 1000; i++) d.on();
  const key = d.context._keys[60];
  assert.equal(key.queue.length, 0);
  assert.equal(key.overflow, 1000);
  assert.equal(key.owner, null);
  assert.equal(d.pending, 0);
  assert(d.tasks.every((task) => !task.valid));
  d.clear();
  for (let i = 0; i < 999; i++) d.off();
  assert.deepEqual(d.bytes, []);
  assert.equal(key.overflow, 1);
  d.off();
  d.on(60, 80);
  assert.deepEqual(d.bytes, [144, 60, 80]);
  assert.equal(d.pending, 1);
});

test("explicit cleanup clears quarantine and unmatched history even when old releases never arrive", () => {
  const cases = [
    { name: "panic", reset: (d) => d.context.panic() },
    { name: "transport stop", setup: (d) => d.context.transport(1), reset: (d) => d.context.transport(0) },
    { name: "disable", reset: (d) => d.context.active(0) },
    { name: "enable", setup: (d) => d.context.active(0), reset: (d) => d.context.active(1) },
    { name: "all sound off", reset: (d) => d.send(176, 120, 0) },
    { name: "all notes off", reset: (d) => d.send(176, 123, 0) },
    { name: "MIDI stop", reset: (d) => d.send(252) },
    { name: "MIDI reset", reset: (d) => d.send(255) },
  ];
  for (const { name, setup, reset } of cases) {
    const d = device();
    d.context.repeats(3);
    setup?.(d);
    for (let i = 0; i < 65; i++) d.on(60);
    assert.equal(d.context._keys[60].overflow, 65, name);
    d.on(61); // Include an ordinary sounding owner as well as quarantine.
    const oldTasks = d.tasks.slice();
    reset(d);
    assert.equal(Object.keys(d.context._keys).length, 0, name);
    assert.equal(d.pending, 0, name);
    assert(oldTasks.every((task) => !task.valid), name);
    d.clear();
    d.on(60, 100);
    d.off(60, 15); // No individual releases for any of the old attacks.
    assert.deepEqual(d.bytes, [144, 60, 100, 128, 60, 15], name);
    assert.equal(d.pending, 0, name);
    d.clear();
    oldTasks.forEach((task) => task.fire());
    d.advance(1000);
    assert.deepEqual(d.bytes, [], name);
  }
});

test("finite control inputs clamp to documented bounds; invalid values do not overwrite settings", () => {
  const d = device();
  d.context.chance(-1); d.context.repeats(100); d.context.interval(-10); d.context.velocity(200);
  assert.equal(d.context._chance, 0);
  assert.equal(d.context._repeats, 8);
  assert.equal(d.context._interval, 10);
  assert.equal(d.context._velocity, 100);
  for (const value of [NaN, Infinity, "10", null]) {
    for (const name of ["chance", "repeats", "interval", "velocity"]) d.context[name](value);
  }
  assert.equal(d.context._chance, 0);
  assert.equal(d.context._repeats, 8);
  assert.equal(d.context._interval, 10);
  assert.equal(d.context._velocity, 100);
  d.context.chance(110); d.context.repeats(-1); d.context.interval(501); d.context.velocity(-1);
  assert.equal(d.context._chance, 100);
  assert.equal(d.context._repeats, 1);
  assert.equal(d.context._interval, 500);
  assert.equal(d.context._velocity, 0);
});

test("deletion releases notes and frees every Task; late callbacks cannot emit further MIDI", () => {
  const d = device();
  d.context.repeats(8);
  d.on(60); d.on(61);
  d.clear();
  d.context.notifydeleted();
  assert.deepEqual(d.bytes, [128, 60, 0, 128, 61, 0, ...cleanup()]);
  assert.equal(d.pending, 0);
  assert(d.tasks.every((task) => !task.valid));
  d.clear();
  d.tasks.forEach((task) => task.fire());
  d.context.notifydeleted();
  d.on(62);
  d.advance(1000);
  assert.deepEqual(d.bytes, []);
});

test("deletion during SysEx closes the stream and delivers final cleanup without waiting for future input", () => {
  const d = device();
  d.context.repeats(8);
  d.on();
  d.clear();
  d.send(240, 125, 4);
  d.context.notifydeleted();
  assert.deepEqual(d.bytes, [240, 125, 4, 247, 128, 60, 0, ...cleanup()]);
  assert.equal(d.pending, 0);
  assert(d.tasks.every((task) => !task.valid));
  assert.equal(Object.keys(d.context._deferredOffs).length, 0);
  d.clear();
  d.tasks.forEach((task) => task.fire());
  d.send(5, 247);
  assert.deepEqual(d.bytes, []);
});
