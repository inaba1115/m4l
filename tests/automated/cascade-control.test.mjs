import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/polaris.cascade.js", import.meta.url), "utf8");

// Exercise the shipped Max js script with a deterministic Task queue.
// This checks its message sequencing and coefficient math, not Max scheduling,
// cascade~ DSP, audible transitions, or the audio device's real-time behavior.
function controller() {
  let now = 0;
  let sequence = 0;
  const queue = [];
  const output = [];
  const errors = [];
  const tasks = [];
  class Task {
    constructor(callback, receiver) {
      this.callback = callback;
      this.receiver = receiver;
      this.valid = true;
      tasks.push(this);
    }
    schedule(delay = 0) {
      assert(this.valid, "invalid Task was scheduled");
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
  }
  const context = vm.createContext({
    Task,
    arrayfromargs: (args) => Array.from(args),
    outlet: (index, message) => {
      assert.equal(index, 0);
      output.push({ at: now, message: Array.isArray(message) ? Array.from(message) : message });
    },
    error: (message) => errors.push(message),
  });
  vm.runInContext(source, context, { filename: "polaris.cascade.js" });
  return {
    context, output, errors, tasks,
    list: (values) => context.list(...values),
    advance(milliseconds) {
      const until = now + milliseconds;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > until) break;
        const event = queue.shift();
        now = event.at;
        event.task.callback.call(event.task.receiver);
      }
      now = until;
    },
    get pending() { return queue.length; },
  };
}

const identity = () => Array.from({ length: 16 }, () => [1, 0, 0, 0, 0]).flat();
const allpass = (radius, angle) => Array.from({ length: 16 }, (_, i) => {
  const r = radius - i * 0.002;
  const b1 = -2 * r * Math.cos(angle + i * 0.1);
  const b2 = r * r;
  return [b2, b1, 1, b1, b2];
}).flat();
const interpolate = (a, b, fraction) => a.map((value, i) => (1 - fraction) * value + fraction * b[i]);
const latest = (control) => control.output.at(-1).message;

function assertStable(values) {
  assert.equal(values.length, 80);
  assert(values.every(Number.isFinite));
  for (let i = 0; i < values.length; i += 5) {
    const b1 = values[i + 3], b2 = values[i + 4];
    assert(Math.abs(b2) < 1, "second-order pole product must be inside unit circle");
    assert(1 + b1 + b2 > 0, "Schur condition at z = 1");
    assert(1 - b1 + b2 > 0, "Schur condition at z = -1");
  }
}

test("first identity installs immediately; later targets arrive in four nominal 5 ms steps", () => {
  const control = controller();
  const first = identity(), target = allpass(0.985, 0.12);
  control.context.bang();
  assert.equal(control.output.length, 0);
  control.list(first);
  assert.deepEqual(control.output, [{ at: 0, message: first }]);
  assert.equal(control.pending, 0);
  control.list(target);
  control.advance(4);
  assert.equal(control.output.length, 1);
  for (let step = 1; step <= 4; step++) {
    control.advance(step === 1 ? 1 : 5);
    assertStable(latest(control));
    assert.deepEqual(latest(control), step === 4 ? target : interpolate(first, target, step / 4));
  }
  assert.deepEqual(control.output.map(({ at }) => at), [0, 5, 10, 15, 20]);
  assert.equal(control.pending, 0);
});

test("interpolation of active all-pass stages preserves reversed numerators and stable denominators", () => {
  const control = controller();
  control.list(allpass(0.999, 0.001));
  control.list(allpass(0.99, 3.0));
  control.advance(20);
  for (const { message } of control.output) {
    assertStable(message);
    for (let i = 0; i < message.length; i += 5) {
      assert.equal(message[i], message[i + 4]);
      assert.equal(message[i + 1], message[i + 3]);
      assert.equal(message[i + 2], 1);
    }
  }
});

test("retarget cancels old callbacks and starts from the last emitted list", () => {
  const control = controller();
  const first = allpass(0.95, 0.2), oldTarget = allpass(0.9, 1), target = allpass(0.98, 2.4);
  control.list(first);
  control.list(oldTarget);
  control.advance(5);
  const midway = latest(control);
  control.advance(2);
  control.list(target);
  assert.equal(control.pending, 1);
  control.advance(3); // Old ramp's second callback was due at t = 10.
  assert.equal(control.output.length, 2);
  control.advance(2);
  assert.deepEqual(latest(control), interpolate(midway, target, 0.25));
  control.advance(15);
  assert.deepEqual(latest(control), target);
  assert.equal(control.pending, 0);
  for (const { message } of control.output) assertStable(message);
});

test("clear cancels the ramp and next target installs immediately after cascade~ clear", () => {
  const control = controller();
  control.list(identity());
  control.list(allpass(0.98, 0.3));
  control.advance(5);
  control.context.clear();
  assert.equal(latest(control), "clear");
  assert.equal(control.pending, 0);
  const count = control.output.length;
  control.context.bang();
  control.advance(50);
  assert.equal(control.output.length, count);
  const target = allpass(0.9, 2);
  control.list(target);
  assert.deepEqual(latest(control), target);
  assert.equal(control.output.at(-1).at, 55);
  assert.equal(control.pending, 0);
});

test("invalid lists preserve the installed coefficients and any pending valid ramp", () => {
  const control = controller();
  const first = identity(), target = allpass(0.98, 0.5);
  control.list(first);
  control.list(target);
  const malformed = [[], first.slice(0, 79), [...first, 0]];
  for (const bad of [NaN, Infinity, -Infinity, "0", null, undefined]) {
    const values = first.slice();
    values[17] = bad;
    malformed.push(values);
  }
  for (const values of malformed) control.list(values);
  assert.equal(control.errors.length, malformed.length);
  assert.deepEqual(latest(control), first);
  assert.equal(control.pending, 1);
  control.advance(20);
  assert.deepEqual(latest(control), target);
});

test("bang re-emits current coefficients; deletion cancels and releases the Task", () => {
  const control = controller();
  control.list(identity());
  control.list(allpass(0.98, 0.5));
  control.advance(5);
  const current = latest(control);
  control.context.bang();
  assert.deepEqual(latest(control), current);
  assert.equal(control.pending, 1);
  control.context.notifydeleted();
  assert.equal(control.pending, 0);
  assert(control.tasks.every((task) => !task.valid));
  const count = control.output.length;
  control.advance(50);
  assert.equal(control.output.length, count);
});
