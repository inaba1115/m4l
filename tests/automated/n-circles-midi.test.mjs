import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/n.circles.midi.js", import.meta.url), "utf8");

// Execute the actual Max observer and interpret only its documented display
// output. MIDI pass-through belongs to the patch's separate direct wire.
function device() {
  const output = [];
  const held = Array(12).fill(0);
  const context = vm.createContext({
    outlet(index, selector, ...args) {
      assert.equal(index, 0);
      assert(["held", "clear"].includes(selector), "observer must never emit raw MIDI bytes");
      if (selector === "clear") {
        assert.equal(args.length, 0);
        held.fill(0);
      } else {
        assert.equal(args.length, 2);
        const [pc, count] = args;
        assert(Number.isInteger(pc) && pc >= 0 && pc < 12);
        assert(Number.isSafeInteger(count) && count >= 0);
        held[pc] = count;
      }
      output.push([selector, ...args]);
    },
  });
  vm.runInContext(source, context, { filename: "n.circles.midi.js" });
  return {
    context, output, held,
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    on(pitch = 60, velocity = 100, channel = 0) { this.send(144 + channel, pitch, velocity); },
    off(pitch = 60, channel = 0) { this.send(128 + channel, pitch, 0); },
    clearOutput() { output.length = 0; },
  };
}

test("all pitches and channels map to twelve labels and release independently", () => {
  const d = device();
  const expected = Array(12).fill(0);
  for (let channel = 0; channel < 16; channel++) {
    for (let pitch = 0; pitch < 128; pitch++) {
      d.on(pitch, 1 + pitch % 127, channel);
      expected[pitch % 12]++;
    }
  }
  assert.deepEqual(d.held, expected);
  for (let channel = 15; channel >= 0; channel--) {
    for (let pitch = 127; pitch >= 0; pitch--) {
      d.off(pitch, channel);
      expected[pitch % 12]--;
      assert.equal(d.held[pitch % 12], expected[pitch % 12]);
    }
  }
  assert.deepEqual(d.held, Array(12).fill(0));
});

test("overlapping attacks, octaves and channels keep a label held until the final matching release", () => {
  const d = device();
  d.on(60); d.on(60); d.on(72); d.on(60, 100, 15);
  assert.equal(d.held[0], 4);
  d.off(60, 1); d.off(48); // Same pitch class is not sufficient ownership.
  assert.equal(d.held[0], 4);
  d.off(60); d.off(60); d.off(60); // Extra release must not affect other owners.
  assert.equal(d.held[0], 2);
  d.off(72);
  assert.equal(d.held[0], 1);
  d.off(60, 15);
  assert.equal(d.held[0], 0);
  assert.deepEqual(d.output, [
    ["held", 0, 1], ["held", 0, 2], ["held", 0, 3], ["held", 0, 4],
    ["held", 0, 3], ["held", 0, 2], ["held", 0, 1], ["held", 0, 0],
  ]);
});

test("Note On velocity zero releases exactly one instance, including under running status", () => {
  const d = device();
  d.send(153, 61, 100, 61, 90, 61, 0, 61, 0, 61, 0);
  assert.deepEqual(d.output, [["held", 1, 1], ["held", 1, 2], ["held", 1, 1], ["held", 1, 0]]);
});

test("channel messages have correct lengths and realtime interleaving preserves note boundaries", () => {
  const d = device();
  d.send(144, 60, 248, 100, 64, 254, 80, 67, 250, 90);
  assert.deepEqual(d.output, [["held", 0, 1], ["held", 4, 1], ["held", 7, 1]]);
  d.clearOutput();
  d.send(160, 60, 90, 61, 91, 176, 64, 127, 7, 90,
    192, 60, 61, 62, 208, 100, 101, 224, 60, 100, 61, 101);
  assert.deepEqual(d.output, [], "pressure, CC, program and bend are not notes");
  d.send(128, 60, 251, 0, 64, 249, 0, 67, 253, 0);
  assert.deepEqual(d.output, [["held", 0, 0], ["held", 4, 0], ["held", 7, 0]]);
});

test("system common cancels running status and interrupted/orphan messages never create notes", () => {
  for (const message of [[240, 125, 60, 90, 247], [241, 17], [242, 1, 2], [243, 7], [244], [245], [246], [247]]) {
    const d = device();
    d.on();
    d.clearOutput();
    d.send(message, 61, 90, 62, 100);
    assert.deepEqual(d.output, [], `orphan bytes after ${message[0]}`);
    d.send(144, 63, 176, 1, 20); // New status aborts the incomplete note.
    assert.deepEqual(d.output, []);
    d.on(64);
    assert.deepEqual(d.output, [["held", 4, 1]]);
  }
});

test("SysEx payload and realtime bytes are ignored; channel status recovers a truncated SysEx", () => {
  const d = device();
  d.send(240, Array.from({ length: 4096 }, (_, i) => i % 128), 248, 254, 247, 60, 100);
  assert.deepEqual(d.output, []);
  d.send(240, 125, 1, 248, 144, 60, 100);
  assert.deepEqual(d.output, [["held", 0, 1]]);
  d.send(128, 60, 0);
  assert.equal(d.held[0], 0);
});

test("channel cleanup removes all that channel's overlapping notes without clearing other channels", () => {
  for (const controller of [120, 123, 124, 125, 126, 127]) {
    const d = device();
    d.on(60); d.on(60); d.on(72); d.on(61);
    d.on(60, 100, 1); d.on(62, 100, 1);
    d.clearOutput();
    d.send(176, controller, 0);
    assert.deepEqual(d.output, [["held", 0, 1], ["held", 1, 0]], `CC${controller}`);
    assert.equal(d.held[2], 1);
    d.on(60); d.off(60); // No stale releases are required after channel cleanup.
    assert.equal(d.held[0], 1);
    d.off(60, 1);
    assert.equal(d.held[0], 0);
  }
});

test("sustain and reset-all-controllers do not change the incoming key lifetime", () => {
  const d = device();
  d.on();
  d.clearOutput();
  d.send(176, 64, 127, 121, 0, 122, 0);
  assert.deepEqual(d.output, []);
  d.off();
  assert.deepEqual(d.output, [["held", 0, 0]]);
});

test("system reset clears all labels while preserving realtime-interrupted parsing", () => {
  const d = device();
  d.on(60); d.on(61, 100, 15);
  d.clearOutput();
  d.send(144, 64, 255, 100, 67, 90);
  assert.deepEqual(d.output, [["clear"], ["held", 4, 1], ["held", 7, 1]]);
  assert.equal(d.held[0], 0);
  assert.equal(d.held[1], 0);
  d.send(240, 125, 255, 60, 90, 247);
  assert.deepEqual(d.output.slice(-1), [["clear"]]);
  assert.deepEqual(d.held, Array(12).fill(0));
});

test("transport stop clears once; notes remain usable while Live is stopped", () => {
  const d = device();
  d.context.transport(0);
  d.on();
  d.context.transport(0);
  assert.equal(d.held[0], 1);
  d.context.transport(1);
  d.clearOutput();
  d.context.transport(0);
  assert.deepEqual(d.output, [["clear"]]);
  d.send(60, 100); // The direct MIDI path never lost its running status.
  d.context.transport(0);
  assert.equal(d.held[0], 1);
  d.off();
  assert.equal(d.held[0], 0);
});

test("disabling clears and suppresses monitoring; re-enabling resumes current running status", () => {
  const d = device();
  d.on();
  d.clearOutput();
  d.context.active(0);
  assert.deepEqual(d.output, [["clear"]]);
  d.clearOutput();
  d.on(61); d.context.active(0); d.send(255); d.off(61);
  assert.deepEqual(d.output, []);
  d.send(147, 65, 100);
  d.context.active(1);
  d.clearOutput();
  d.send(65, 100); // No new status byte is required after enable.
  assert.deepEqual(d.output, [["held", 5, 1]]);
  d.off(65, 3);
  assert.equal(d.held[5], 0);
});

test("explicit cleanup resets parser and ledger, allowing fresh same-pitch notes to release", () => {
  for (const method of ["clear", "reset"]) {
    const d = device();
    d.on(); d.on(); d.send(144, 61);
    d.clearOutput();
    d.context[method]();
    assert.deepEqual(d.output, [["clear"]]);
    d.send(100, 62, 90); // Pre-reset partial message and status are discarded.
    assert.deepEqual(d.output, [["clear"]]);
    d.on(); d.off();
    assert.equal(d.held[0], 0);
    d.send(240, 125);
    d.context[method]();
    d.on(61);
    assert.equal(d.held[1], 1);
  }
});

test("invalid bytes/control values are ignored and deletion permanently stops output", () => {
  const d = device();
  d.send(144, 60);
  for (const value of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(value);
  for (const value of [NaN, Infinity, "0", null, undefined]) {
    d.context.active(value);
    d.context.transport(value);
  }
  d.send(100);
  assert.deepEqual(d.output, [["held", 0, 1]]);
  d.clearOutput();
  d.context.notifydeleted();
  assert.deepEqual(d.output, [["clear"]]);
  d.clearOutput();
  d.on(); d.context.clear(); d.context.reset();
  d.context.active(0); d.context.transport(1); d.context.transport(0);
  d.context.notifydeleted();
  assert.deepEqual(d.output, []);
});
