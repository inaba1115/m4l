import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/midi.router.js", import.meta.url), "utf8");

function device(randomValues = []) {
  const output = [];
  let randomCalls = 0;
  const math = Object.create(Math);
  math.random = () => {
    const value = randomValues[randomCalls++] ?? 0.5;
    assert(value >= 0 && value < 1);
    return value;
  };
  const context = vm.createContext({
    Math: math,
    outlet(index, ...args) {
      assert.equal(index, 0);
      assert.equal(args.length, 1);
      assert(Number.isInteger(args[0]) && args[0] >= 0 && args[0] <= 255);
      output.push(args[0]);
    },
  });
  vm.runInContext(source, context, { filename: "midi.router.js" });
  return {
    context,
    output,
    send(...bytes) { bytes.flat().forEach((byte) => context.msg_int(byte)); },
    on(pitch = 60, velocity = 90, channel = 0) { this.send(144 + channel, pitch, velocity); },
    off(pitch = 60, velocity = 0, channel = 0) { this.send(128 + channel, pitch, velocity); },
    zeroOff(pitch = 60, channel = 0) { this.send(144 + channel, pitch, 0); },
    clear() { output.length = 0; },
    get randomCalls() { return randomCalls; },
  };
}

const cleanup = (channel = 0) => [176 + channel, 64, 0, 176 + channel, 120, 0, 176 + channel, 123, 0];

function configureMulticast(d, notes, random = 0) {
  for (let i = 0; i < 8; i++) {
    d.context.multicast_enable(i, i < notes.length ? 1 : 0);
    if (i < notes.length) d.context.multicast_note(i, notes[i]);
  }
  d.context.multicast_random(random);
  d.context.mode(2);
}

test("defaults are a transparent C3 unicast and non-input pitches pass on every channel", () => {
  const d = device();
  for (let channel = 0; channel < 16; channel++) {
    d.on(60, 1 + channel, channel);
    d.off(60, 20 + channel, channel);
    d.on(61, 40 + channel, channel);
    d.off(61, 60 + channel, channel);
    assert.deepEqual(d.output.slice(-12), [
      144 + channel, 60, 1 + channel, 128 + channel, 60, 20 + channel,
      144 + channel, 61, 40 + channel, 128 + channel, 61, 60 + channel,
    ]);
  }
  assert.equal(d.randomCalls, 0);
  assert.equal(Object.keys(d.context._keys).length, 0);
});

test("drop suppresses both halves of a matching note but not other messages or unmatched releases", () => {
  const d = device();
  d.context.mode(0);
  d.on(60, 127); d.off(60, 45);
  d.on(61, 70); d.off(61, 23);
  d.off(60, 9);
  assert.deepEqual(d.output, [144, 61, 70, 128, 61, 23, 128, 60, 9]);
});

test("unicast changes only pitch and preserves channel, attack velocity and both release encodings", () => {
  const d = device();
  d.context.unicast_note(73);
  d.on(60, 109, 9);
  d.off(60, 37, 9);
  d.on(60, 81, 9);
  d.zeroOff(60, 9);
  assert.deepEqual(d.output, [153, 73, 109, 137, 73, 37, 153, 73, 81, 153, 73, 0]);
});

test("multicast uses enabled slots, removes duplicate pitches and drops when every slot is disabled", () => {
  const d = device();
  configureMulticast(d, [64, 67, 64, 72]);
  d.on(60, 101); d.off(60, 17);
  assert.deepEqual(d.output, [
    144, 64, 101, 144, 67, 101, 144, 72, 101,
    128, 64, 17, 128, 67, 17, 128, 72, 17,
  ]);
  d.clear();
  for (let i = 0; i < 8; i++) d.context.multicast_enable(i, 0);
  d.on(); d.off();
  assert.deepEqual(d.output, []);
});

test("multicast random samples once per Note On from unique enabled destinations", () => {
  const d = device([0, 0.499, 0.999]);
  configureMulticast(d, [64, 64, 67, 72], 1);
  for (let i = 0; i < 3; i++) { d.on(60, 80 + i); d.off(60, 10 + i); }
  assert.deepEqual(d.output, [
    144, 64, 80, 128, 64, 10,
    144, 67, 81, 128, 67, 11,
    144, 72, 82, 128, 72, 12,
  ]);
  assert.equal(d.randomCalls, 3);
  d.clear();
  configureMulticast(d, [75], 1);
  d.on(); d.off();
  assert.deepEqual(d.output, [144, 75, 90, 128, 75, 0]);
  assert.equal(d.randomCalls, 3, "a single candidate needs no random draw");
});

test("broadcast is inclusive and random mode chooses one uniform range member", () => {
  const d = device([0, 0.999]);
  d.context.mode(3);
  d.context.broadcast_low(62);
  d.context.broadcast_high(65);
  d.on(60, 77); d.off(60, 19);
  assert.deepEqual(d.output, [
    144, 62, 77, 144, 63, 77, 144, 64, 77, 144, 65, 77,
    128, 62, 19, 128, 63, 19, 128, 64, 19, 128, 65, 19,
  ]);
  d.clear();
  d.context.broadcast_random(1);
  d.on(); d.off(); d.on(); d.off();
  assert.deepEqual(d.output, [144, 62, 90, 128, 62, 0, 144, 65, 90, 128, 65, 0]);
  assert.equal(d.randomCalls, 2);
});

test("broadcast sorts crossed endpoints at attack time without mutating saved controls", () => {
  const d = device();
  d.context.mode(3);
  d.context.broadcast_low(70);
  d.context.broadcast_high(68);
  d.on(); d.off();
  assert.deepEqual(d.output, [
    144, 68, 90, 144, 69, 90, 144, 70, 90,
    128, 68, 0, 128, 69, 0, 128, 70, 0,
  ]);
  assert.equal(d.context._broadcastLow, 70);
  assert.equal(d.context._broadcastHigh, 68);
});

test("destinations are snapshotted and same-source releases are assigned FIFO across edits", () => {
  const d = device();
  d.context.input_note(61);
  d.on(60, 40);
  d.context.input_note(60);
  d.context.unicast_note(70);
  d.on(60, 50);
  d.context.mode(0);
  d.on(60, 60);
  d.context.mode(3);
  d.context.broadcast_low(80);
  d.context.broadcast_high(81);
  d.on(60, 70);
  d.clear();
  d.off(60, 1);
  d.off(60, 2);
  d.off(60, 3);
  d.off(60, 4);
  assert.deepEqual(d.output, [
    128, 60, 1,
    128, 70, 2,
    128, 80, 4, 128, 81, 4,
  ]);
  assert.equal(Object.keys(d.context._keys).length, 0);
});

test("hidden slot edits apply to the next attack without redirecting a held note's release", () => {
  const d = device();
  configureMulticast(d, [62, 65]);
  d.on(60, 90, 2);
  d.context.mode(1);
  d.context.multicast_note(0, 72);
  d.context.multicast_enable(1, 0);
  d.off(60, 33, 2);
  d.context.mode(2);
  d.on(60, 80, 2);
  d.off(60, 10, 2);
  assert.deepEqual(d.output, [
    146, 62, 90, 146, 65, 90,
    130, 62, 33, 130, 65, 33,
    146, 72, 80, 130, 72, 10,
  ]);
});

test("each mode retains its own values across mode changes", () => {
  const d = device([0.999]);
  d.context.unicast_note(71);
  configureMulticast(d, [62, 65], 1);
  d.context.mode(3);
  d.context.broadcast_low(80);
  d.context.broadcast_high(82);
  d.context.broadcast_random(1);
  d.context.mode(1); d.on(); d.off();
  d.context.mode(2); d.on(); d.off();
  d.context.mode(3); d.on(); d.off();
  assert.deepEqual(d.output, [
    144, 71, 90, 128, 71, 0,
    144, 65, 90, 128, 65, 0,
    144, 81, 90, 128, 81, 0,
  ]);
});

test("running status expands correctly and realtime bytes never disturb a partial message", () => {
  const d = device();
  d.context.unicast_note(72);
  d.send(145, 60, 248, 90, 60, 254, 80, 129, 60, 251, 13, 60, 249, 17);
  assert.deepEqual(d.output, [
    248, 145, 72, 90,
    254, 145, 72, 80,
    251, 129, 72, 13,
    249, 129, 72, 17,
  ]);
});

test("CC, pressure, program, bend and system common pass while malformed data is ignored", () => {
  const d = device();
  d.context.mode(0);
  d.send(179, 1, 50, 7, 90, 163, 60, 44, 195, 23, 24, 211, 111, 112, 227, 0, 64, 127, 127);
  assert.deepEqual(d.output, [179, 1, 50, 179, 7, 90, 163, 60, 44, 195, 23, 195, 24, 211, 111, 211, 112, 227, 0, 64, 227, 127, 127]);
  d.send(246);
  d.clear();
  d.send(1, 2, 145, 60, 90, 242, 1, 248, 2, 61, 90, 241, 17, 243, 8, 246, 244, 245, 247);
  assert.deepEqual(d.output, [248, 242, 1, 2, 241, 17, 243, 8, 246, 244, 245, 247]);
  for (const bad of [NaN, Infinity, -1, 256, 3.4, "144", null, undefined]) d.context.msg_int(bad);
});

test("SysEx and interleaved realtime stream untouched; panic waits for EOX", () => {
  const d = device();
  d.context.unicast_note(70);
  d.on();
  d.clear();
  d.send(240, 125, 1, 248, 2);
  d.context.panic();
  assert.deepEqual(d.output, [240, 125, 1, 248, 2]);
  assert.equal(Object.keys(d.context._keys).length, 0);
  assert.equal(Object.keys(d.context._deferredOffs).length, 1);
  d.send(3, 247);
  assert.deepEqual(d.output, [240, 125, 1, 248, 2, 3, 247, 128, 70, 0, ...cleanup()]);
});

test("panic, active transitions and transport stop close voices before starting a fresh epoch", () => {
  const d = device();
  d.context.unicast_note(70);
  d.on();
  d.clear();
  d.context.panic();
  assert.deepEqual(d.output, [128, 70, 0, ...cleanup()]);
  d.clear();
  d.off();
  d.context.active(0);
  d.on(60, 55);
  d.context.active(1);
  assert.deepEqual(d.output, [128, 60, 0, ...cleanup(), 144, 60, 55, 128, 60, 0, ...cleanup()]);
  d.clear();
  d.context.transport(0);
  d.on();
  d.context.transport(1);
  d.context.transport(0);
  assert.deepEqual(d.output, [144, 70, 90, 128, 70, 0, ...cleanup()]);
});

test("channel-mode cleanup affects only its channel and the original controller still passes", () => {
  const d = device();
  d.context.unicast_note(70);
  d.on(60, 70, 0);
  d.on(60, 80, 1);
  d.clear();
  d.send(176, 123, 0);
  assert.deepEqual(d.output, [128, 70, 0, 176, 123, 0]);
  d.clear();
  d.off(60, 11, 1);
  assert.deepEqual(d.output, [129, 70, 11]);
});

test("MIDI reset and deletion clean up; deletion during SysEx closes it first", () => {
  const d = device();
  d.context.unicast_note(70);
  d.on();
  d.clear();
  d.send(255);
  assert.deepEqual(d.output, [255, 128, 70, 0, ...cleanup()]);
  d.on();
  d.clear();
  d.send(240, 125, 4);
  d.context.notifydeleted();
  assert.deepEqual(d.output, [240, 125, 4, 247, 128, 70, 0, ...cleanup()]);
  d.clear();
  d.on(); d.off(); d.context.panic(); d.context.notifydeleted();
  assert.deepEqual(d.output, []);
});

test("unmatched attacks are bounded and a quarantined pitch resumes after releases drain", () => {
  const d = device();
  d.context.mode(0);
  for (let i = 0; i < 1000; i++) d.on();
  const key = d.context._keys[60];
  assert.equal(key.queue.length, 0);
  assert.equal(key.overflow, 1000);
  assert.deepEqual(d.output, []);
  for (let i = 0; i < 1000; i++) d.off();
  assert.equal(d.context._keys[60], undefined);
  d.context.mode(1);
  d.on(60, 80); d.off(60, 20);
  assert.deepEqual(d.output, [144, 60, 80, 128, 60, 20]);
});

test("finite controls clamp to bounds and invalid values cannot overwrite state", () => {
  const d = device();
  d.context.input_note(-5);
  d.context.mode(99);
  d.context.unicast_note(200);
  d.context.multicast_note(0, -3);
  d.context.broadcast_low(200);
  d.context.broadcast_high(-8);
  assert.deepEqual([
    d.context._inputNote, d.context._mode, d.context._unicastNote,
    d.context._multicastNotes[0], d.context._broadcastLow, d.context._broadcastHigh,
  ], [0, 3, 127, 0, 127, 0]);
  for (const bad of [NaN, Infinity, "60", null, undefined]) {
    d.context.input_note(bad);
    d.context.mode(bad);
    d.context.unicast_note(bad);
    d.context.multicast_note(0, bad);
    d.context.multicast_enable(0, bad);
    d.context.multicast_random(bad);
    d.context.broadcast_low(bad);
    d.context.broadcast_high(bad);
    d.context.broadcast_random(bad);
    d.context.active(bad);
    d.context.transport(bad);
  }
  assert.deepEqual([
    d.context._inputNote, d.context._mode, d.context._unicastNote,
    d.context._multicastNotes[0], d.context._broadcastLow, d.context._broadcastHigh,
  ], [0, 3, 127, 0, 127, 0]);
  d.context.multicast_note(-1, 60);
  d.context.multicast_note(8, 60);
  assert.equal(d.context._multicastNotes.length, 8);
});
