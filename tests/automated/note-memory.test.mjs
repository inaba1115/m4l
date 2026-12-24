import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/note.memory.js", import.meta.url), "utf8");
const bits = (...pitches) => Array.from({ length: 128 }, (_, pitch) => Number(pitches.includes(pitch)));
const notes = (status, pitches, velocity) => pitches.flatMap((pitch) => [status, pitch, velocity]);

// Execute the actual ES5 engine with virtual Max Task time. This verifies MIDI
// ownership and scheduling behavior, not Live/Max's real-world timing accuracy.
function device() {
  let now = 0, sequence = 0;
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
      assert(Number.isFinite(delay) && delay > 0, "Task delay must be finite and positive");
      scheduled.push({ at: now, delay, task: this });
      queue.push({ task: this, at: now + delay, sequence: sequence++ });
    }
    cancel() {
      for (let i = queue.length - 1; i >= 0; i--) if (queue[i].task === this) queue.splice(i, 1);
    }
    freepeer() { this.cancel(); this.valid = false; }
    fire() { this.callback.call(this.receiver); }
  }
  const context = vm.createContext({
    Math, Task,
    arrayfromargs(args) { return Array.from(args); },
    outlet(index, ...values) {
      const flattened = values.flat();
      if (index === 1) { status.push({ at: now, values: flattened }); return; }
      assert.equal(index, 0);
      assert.equal(flattened.length, 1, "MIDI outlet must emit one raw byte per message");
      const [byte] = flattened;
      assert(Number.isInteger(byte) && byte >= 0 && byte <= 255);
      output.push({ at: now, byte });
    },
  });
  vm.runInContext(source, context, { filename: "note.memory.js" });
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
    select(...pitches) { context.selection(...bits(...pitches)); },
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    advance(milliseconds) {
      const end = now + milliseconds;
      while (true) {
        queue.sort((a, b) => a.at - b.at || a.sequence - b.sequence);
        if (!queue.length || queue[0].at > end) break;
        next();
      }
      now = end;
    },
    clear() { output.length = 0; status.length = 0; },
    get now() { return now; },
    get bytes() { return output.map(({ byte }) => byte); },
    get remembered() { return status.filter(({ values }) => values[0] === "remember").map(({ values }) => values[1]); },
    get pending() { return queue.length; },
    get pendingTasks() { return queue.map(({ task }) => task); },
  };
}

function allPeersFreed(d) {
  assert(d.tasks.every((task) => !task.valid), "all completed/cancelled Task peers must be freed");
}

test("Note Memory starts empty; PLAY uses default velocity 100 and length 500 ms", () => {
  const d = device();
  d.context.play();
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 0);
  d.select(60, 64, 67);
  d.context.play();
  assert.deepEqual(d.bytes, notes(144, [60, 64, 67], 100));
  assert.equal(d.pending, 1, "a chord shares one release Task");
  assert(d.output.every(({ at }) => at === 0), "all pitches sound in the same scheduler turn");
  assert.deepEqual(d.remembered, [], "generated notes are not fed back into selection");
  d.advance(499);
  assert.equal(d.bytes.length, 9);
  d.advance(1);
  assert.deepEqual(d.bytes.slice(9), notes(128, [60, 64, 67], 0));
  assert(d.output.slice(9).every(({ at }) => at === 500));
  assert.equal(d.pending, 0);
  allPeersFreed(d);
});

test("input remembers every positive Note On across all channels; releases do not remember", () => {
  const d = device();
  const expected = [];
  for (let channel = 0; channel < 16; channel++) {
    const input = [144 + channel, 60, 100, 60, 100, 60, 0, 128 + channel, 60, 29];
    d.send(input);
    expected.push(144 + channel, 60, 100, 144 + channel, 60, 100, 144 + channel, 60, 0, 128 + channel, 60, 29);
  }
  assert.deepEqual(d.bytes, expected);
  assert.deepEqual(d.remembered, Array(32).fill(60));
  d.clear();
  d.context.play();
  assert.deepEqual(d.bytes, [], "UI owns the persistent selection, not the MIDI parser");
  d.context.list(144, 0, 1, 127, 127);
  assert.deepEqual(d.remembered, [0, 127]);
});

test("one chord covers all 128 pitches including both boundaries and releases every pitch", () => {
  const d = device();
  const pitches = Array.from({ length: 128 }, (_, pitch) => pitch);
  d.select(...pitches);
  d.context.play();
  assert.deepEqual(d.bytes, notes(144, pitches, 100));
  assert.equal(d.pending, 1);
  d.next();
  assert.deepEqual(d.bytes.slice(384), notes(128, pitches, 0));
  allPeersFreed(d);
});

test("retrigger releases the complete old chord before the replacement; stale Tasks cannot release it", () => {
  const d = device();
  d.select(60, 64, 67);
  d.context.play();
  const firstOff = d.pendingTasks[0];
  d.advance(100);
  d.select(62, 65, 69);
  d.context.play();
  assert.deepEqual(d.bytes, [
    ...notes(144, [60, 64, 67], 100),
    ...notes(128, [60, 64, 67], 0),
    ...notes(144, [62, 65, 69], 100),
  ]);
  assert(d.output.slice(9).every(({ at }) => at === 100));
  d.clear();
  firstOff.fire();
  d.advance(400);
  assert.deepEqual(d.bytes, []);
  assert.equal(d.pending, 1);
  d.advance(100);
  assert.deepEqual(d.bytes, notes(128, [62, 65, 69], 0));
  allPeersFreed(d);
});

test("selection edits and CLEAR preserve the owned pitches and duration; empty PLAY is a no-op", () => {
  const d = device();
  d.select(60, 64);
  d.context.play();
  const off = d.pendingTasks[0];
  d.advance(100);
  d.select(72);
  d.context.velocity(12);
  d.context.length(10);
  d.select(); // UI CLEAR sends an all-zero selection.
  d.context.play();
  assert.equal(d.pendingTasks[0], off);
  assert.deepEqual(d.bytes, notes(144, [60, 64], 100));
  d.advance(400);
  assert.deepEqual(d.bytes.slice(6), notes(128, [60, 64], 0));
  d.clear();
  d.select(72);
  d.context.play();
  assert.deepEqual(d.bytes, [144, 72, 12]);
  d.next();
  assert.equal(d.now, 510);
  assert.deepEqual(d.bytes.slice(-3), [128, 72, 0]);
  allPeersFreed(d);
});

test("invalid selections are rejected atomically; finite controls clamp and invalid controls are ignored", () => {
  for (const values of [
    { velocity: -1, length: 0, expectedVelocity: 1, expectedLength: 1 },
    { velocity: 500, length: 99999, expectedVelocity: 127, expectedLength: 10000 },
    { velocity: 20.6, length: 12.5, expectedVelocity: 21, expectedLength: 12.5 },
  ]) {
    const d = device();
    d.select(0, 127);
    for (const invalid of [[], [1], [...bits(12), 0], bits(12).map((x, i) => i === 17 ? 2 : x), bits(12).map((x, i) => i === 17 ? "1" : x)]) {
      d.context.selection(...invalid);
    }
    d.context.velocity(values.velocity);
    d.context.length(values.length);
    for (const invalid of [NaN, Infinity, -Infinity, "10", null, undefined]) {
      d.context.velocity(invalid);
      d.context.length(invalid);
      d.context.active(invalid);
      d.context.transport(invalid);
    }
    d.context.play();
    assert.deepEqual(d.bytes, notes(144, [0, 127], values.expectedVelocity));
    assert.equal(d.scheduled[0].delay, values.expectedLength);
    d.next();
    allPeersFreed(d);
  }
});

test("reset and recall stop owned sound while retaining selection and parameters without autoplay", () => {
  for (const method of ["reset", "recall"]) {
    const d = device();
    d.select(61, 68);
    d.context.velocity(33);
    d.context.length(17);
    d.context.play();
    const oldOff = d.pendingTasks[0];
    d.clear();
    d.context[method]();
    assert.deepEqual(d.bytes, notes(128, [61, 68], 0), method);
    assert.equal(d.pending, 0);
    d.clear();
    oldOff.fire();
    d.advance(1000);
    assert.deepEqual(d.bytes, [], method);
    d.context.play();
    assert.deepEqual(d.bytes, notes(144, [61, 68], 33), method);
    assert.equal(d.scheduled.at(-1).delay, 17);
    d.context.reset();
    allPeersFreed(d);
  }
});

test("save/recall restores selection and numeric controls silently, independent of restore order", () => {
  const d = device();
  d.select(60, 64, 67);
  const saved = bits(60, 64, 67);
  d.context.play();
  d.select(72);
  d.context.recall();
  d.context.selection(...saved);
  d.context.velocity(77);
  d.context.length(25);
  d.context.reset();
  assert.deepEqual(d.bytes, [...notes(144, [60, 64, 67], 100), ...notes(128, [60, 64, 67], 0)]);
  assert.equal(d.pending, 0);
  d.clear();
  d.context.play();
  assert.deepEqual(d.bytes, notes(144, [60, 64, 67], 77));
  d.next();
  assert.equal(d.now, 25);
  allPeersFreed(d);
});

test("bypass preserves passthrough and selection, stops generated notes, and suppresses remembering and PLAY", () => {
  const d = device();
  d.select(60, 64);
  d.context.play();
  const oldOff = d.pendingTasks[0];
  d.clear();
  d.context.active(0);
  assert.deepEqual(d.bytes, notes(128, [60, 64], 0));
  d.clear();
  d.context.play();
  d.send(145, 69, 110, 129, 69, 19, 176, 64, 127);
  oldOff.fire();
  d.advance(10000);
  assert.deepEqual(d.bytes, [145, 69, 110, 129, 69, 19, 176, 64, 127]);
  assert.deepEqual(d.remembered, []);
  assert.equal(d.pending, 0);
  d.context.active(1);
  assert.equal(d.pending, 0, "re-enabling must not autoplay");
  d.clear();
  d.context.play();
  assert.deepEqual(d.bytes, notes(144, [60, 64], 100));
  d.send(144, 72, 90);
  assert.deepEqual(d.remembered, [72]);
  d.context.reset();
  allPeersFreed(d);
});

test("manual PLAY works while transport is stopped; only a true-to-false transport edge cleans up", () => {
  const d = device();
  d.select(60);
  d.context.transport(0);
  d.context.play();
  d.context.transport(0);
  assert.equal(d.pending, 1);
  d.context.transport(1);
  assert.equal(d.pending, 1);
  d.clear();
  d.context.transport(0);
  assert.deepEqual(d.bytes, [128, 60, 0]);
  assert.equal(d.pending, 0);
  d.clear();
  d.context.play();
  d.context.transport(0);
  assert.deepEqual(d.bytes, [144, 60, 100]);
  assert.equal(d.pending, 1);
  d.context.reset();
  allPeersFreed(d);
});

test("input running status and partial messages remain correct around generated chord messages", () => {
  const d = device();
  d.select(60, 64);
  d.send(146, 55, 40);
  d.context.play();
  d.send(56, 41, 130, 55, 23, 56, 24);
  assert.deepEqual(d.bytes, [146, 55, 40, ...notes(144, [60, 64], 100), 146, 56, 41, 130, 55, 23, 130, 56, 24]);
  d.clear();
  d.send(147, 70);
  d.next();
  d.send(248, 80);
  assert.deepEqual(d.bytes, [...notes(128, [60, 64], 0), 248, 147, 70, 80]);
  assert.deepEqual(d.remembered, [70]);
  d.send(71);
  d.context.play();
  d.send(90);
  assert.deepEqual(d.bytes.slice(-9), [...notes(144, [60, 64], 100), 147, 71, 90]);
  d.context.reset();
  allPeersFreed(d);
});

test("CC, pressure, program change and pitch bend pass semantically intact with explicit statuses", () => {
  const d = device();
  d.send(179, 1, 50, 7, 90, 163, 60, 44, 195, 23, 24, 211, 111, 112, 227, 0, 64, 127, 127);
  assert.deepEqual(d.bytes, [179, 1, 50, 179, 7, 90, 163, 60, 44, 195, 23, 195, 24, 211, 111, 211, 112, 227, 0, 64, 227, 127, 127]);
  assert.deepEqual(d.remembered, []);
});

test("realtime interleaving does not disturb parsing; system common clears running status", () => {
  const d = device();
  d.send(145, 60, 248, 90, 61, 254, 80, 129, 60, 0, 61, 0);
  assert.deepEqual(d.bytes, [248, 145, 60, 90, 254, 145, 61, 80, 129, 60, 0, 129, 61, 0]);
  assert.deepEqual(d.remembered, [60, 61]);
  d.clear();
  d.send(242, 1, 248, 2, 61, 90, 241, 17, 243, 8, 246, 244, 245, 247);
  assert.deepEqual(d.bytes, [248, 242, 1, 2, 241, 17, 243, 8, 246, 244, 245, 247]);
  assert.deepEqual(d.remembered, []);
  d.clear();
  for (const invalid of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(invalid);
  d.send(144, 60, 176, 1, 20);
  assert.deepEqual(d.bytes, [176, 1, 20], "an interrupted partial input is discarded");
});

test("realtime Stop and Reset release only owned pitches and preserve partial source messages", () => {
  for (const byte of [252, 255]) {
    const d = device();
    d.select(60, 64);
    d.context.play();
    const oldOff = d.pendingTasks[0];
    d.clear();
    d.send(145, 62, byte, 100);
    assert.deepEqual(d.bytes, [byte, ...notes(128, [60, 64], 0), 145, 62, 100]);
    assert.deepEqual(d.remembered, [62]);
    assert.equal(d.pending, 0);
    d.clear();
    oldOff.fire();
    d.advance(10000);
    assert.deepEqual(d.bytes, []);
    d.context.play();
    assert.deepEqual(d.bytes, notes(144, [60, 64], 100), "cleanup preserves remembered selection");
    d.context.reset();
    allPeersFreed(d);
  }
});

test("SysEx defers PLAY with an immediate snapshot and starts its length at actual onset", () => {
  const d = device();
  d.select(60, 64);
  d.context.velocity(30);
  d.context.length(25);
  d.send(240, 125, 1, 248, 2);
  d.context.play();
  d.select(72);
  d.context.velocity(100);
  d.context.length(900);
  d.advance(1000);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2]);
  assert.equal(d.pending, 0);
  d.send(3, 247);
  assert.deepEqual(d.bytes, [240, 125, 1, 248, 2, 3, 247, ...notes(144, [60, 64], 30)]);
  assert.equal(d.scheduled[0].at, 1000);
  assert.equal(d.scheduled[0].delay, 25);
  d.next();
  assert.equal(d.now, 1025);
  assert.deepEqual(d.bytes.slice(-6), notes(128, [60, 64], 0));
  assert.deepEqual(d.remembered, []);
  allPeersFreed(d);
});

test("SysEx retains only latest deferred PLAY; an empty PLAY does not cancel it", () => {
  const d = device();
  d.select(60, 64);
  d.context.play();
  const oldOff = d.pendingTasks[0];
  d.clear();
  d.send(240, 125);
  d.select(61, 65);
  d.context.play();
  d.select(62, 66);
  d.context.velocity(42);
  d.context.length(10);
  d.context.play();
  d.select();
  d.context.play();
  oldOff.fire();
  d.advance(10000);
  assert.deepEqual(d.bytes, [240, 125]);
  assert.equal(d.pending, 0);
  d.send(247);
  assert.deepEqual(d.bytes, [240, 125, 247, ...notes(128, [60, 64], 0), ...notes(144, [62, 66], 42)]);
  assert.equal(d.pending, 1);
  assert.equal(d.scheduled.at(-1).delay, 10);
  d.next();
  assert.deepEqual(d.bytes.slice(-6), notes(128, [62, 66], 0));
  allPeersFreed(d);
});

test("SysEx defers an expiring chord's Note Off and drains it before the next onset", () => {
  const d = device();
  d.select(60, 64, 67);
  d.context.play();
  d.clear();
  d.send(240, 125, 0);
  d.advance(600);
  assert.deepEqual(d.bytes, [240, 125, 0]);
  assert.equal(d.pending, 0);
  d.select(72);
  d.context.play();
  d.send(247);
  assert.deepEqual(d.bytes, [240, 125, 0, 247, ...notes(128, [60, 64, 67], 0), 144, 72, 100]);
  d.context.reset();
  allPeersFreed(d);
});

test("every cleanup cancels deferred onset while retaining deferred owned Note Offs", () => {
  for (const method of ["reset", "recall", "active", "transport", "stop-byte", "reset-byte"]) {
    const d = device();
    d.select(60, 64);
    d.context.transport(1);
    d.context.play();
    d.clear();
    d.send(240, 125, 4);
    d.select(72);
    d.context.play();
    if (method === "stop-byte") d.send(252);
    else if (method === "reset-byte") d.send(255);
    else d.context[method](0);
    const expectedRealtime = method === "stop-byte" ? [252] : method === "reset-byte" ? [255] : [];
    d.tasks.forEach((task) => task.fire());
    d.advance(10000);
    assert.deepEqual(d.bytes, [240, 125, 4, ...expectedRealtime], method);
    d.send(5, 247);
    assert.deepEqual(d.bytes, [240, 125, 4, ...expectedRealtime, 5, 247, ...notes(128, [60, 64], 0)], method);
    assert.equal(d.pending, 0, method);
    allPeersFreed(d);
  }
});

test("a status aborting SysEx safely drains pending MIDI before parsing the new input", () => {
  const d = device();
  d.select(60);
  d.context.play();
  d.clear();
  d.send(240, 125, 1);
  d.select(72);
  d.context.play();
  d.send(145, 62, 90);
  assert.deepEqual(d.bytes, [240, 125, 1, 128, 60, 0, 144, 72, 100, 145, 62, 90]);
  assert.deepEqual(d.remembered, [62]);
  d.context.reset();
  d.clear();
  const payload = Array.from({ length: 4096 }, (_, i) => i % 128);
  d.send(240, payload, 247);
  assert.deepEqual(d.bytes, [240, ...payload, 247]);
  allPeersFreed(d);
});

test("deletion closes unfinished SysEx, drops pending PLAY, releases owned chord and rejects future callbacks/input", () => {
  const d = device();
  d.select(60, 64, 67);
  d.context.play();
  d.clear();
  d.send(240, 125, 4);
  d.select(72);
  d.context.play();
  d.context.notifydeleted();
  assert.deepEqual(d.bytes, [240, 125, 4, 247, ...notes(128, [60, 64, 67], 0)]);
  assert.equal(d.pending, 0);
  allPeersFreed(d);
  d.clear();
  d.tasks.forEach((task) => task.fire());
  d.context.notifydeleted();
  d.context.reset();
  d.context.recall();
  d.context.active(1);
  d.select(75);
  d.context.play();
  d.send(5, 247, 144, 60, 100);
  d.advance(10000);
  assert.deepEqual(d.bytes, []);
  assert.deepEqual(d.remembered, []);
  assert.equal(d.pending, 0);
});

test("instances keep selection, chord ownership, Tasks and input status independent", () => {
  const a = device(), b = device();
  a.select(48, 52);
  b.select(72, 76);
  a.context.velocity(12);
  b.context.velocity(34);
  a.context.play();
  b.context.play();
  a.send(145, 60);
  b.send(61, 90);
  assert.deepEqual(b.remembered, [], "one instance's partial message cannot leak into another");
  a.context.notifydeleted();
  assert.deepEqual(a.bytes, [...notes(144, [48, 52], 12), ...notes(128, [48, 52], 0)]);
  assert.deepEqual(b.bytes, notes(144, [72, 76], 34));
  assert.equal(b.pending, 1);
  b.next();
  assert.deepEqual(b.bytes.slice(-6), notes(128, [72, 76], 0));
  allPeersFreed(a);
  allPeersFreed(b);
});
