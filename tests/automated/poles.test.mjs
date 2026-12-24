import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import test from "node:test";

const require = createRequire(import.meta.url);
const P = require("../../javascript/polaris.poles.js");
const TAU = 2 * Math.PI;
const close = (actual, expected, tolerance = 1e-10) => {
  assert(Number.isFinite(actual), `Non-finite value: ${actual}`);
  assert(Math.abs(actual - expected) <= tolerance,
    `${actual} differs from ${expected} by more than ${tolerance}`);
};

// Independent, literal z^-1/z^-2 evaluation. Kept away from cancellation-prone
// poles when used as the reference for the production's stable evaluator.
function literalSection(c, omega) {
  const nr = c[0] + c[1] * Math.cos(omega) + c[2] * Math.cos(2 * omega);
  const ni = -c[1] * Math.sin(omega) - c[2] * Math.sin(2 * omega);
  const dr = 1 + c[3] * Math.cos(omega) + c[4] * Math.cos(2 * omega);
  const di = -c[3] * Math.sin(omega) - c[4] * Math.sin(2 * omega);
  const norm = dr * dr + di * di;
  return { re: (nr * dr + ni * di) / norm, im: (ni * dr - nr * di) / norm };
}

// Execute the actual shipped coefficients through the documented difference
// equation. This validates numerical behavior, not Max compilation or audio I/O.
function impulse(sections, parallel, length) {
  const memories = sections.map(() => [0, 0, 0, 0]);
  const output = new Float64Array(length);
  for (let n = 0; n < length; n++) {
    const input = Number(n === 0);
    let total = parallel ? 0 : input;
    for (let i = 0; i < sections.length; i++) {
      const c = sections[i], state = memories[i];
      const x = parallel ? input : total;
      const y = c[0] * x + c[1] * state[0] + c[2] * state[1]
        - c[3] * state[2] - c[4] * state[3];
      state[1] = state[0]; state[0] = x;
      state[3] = state[2]; state[2] = y;
      total = parallel ? total + y : y;
    }
    output[n] = total;
  }
  return output;
}

function dft(samples, omega) {
  let re = 0, im = 0;
  for (let n = 0; n < samples.length; n++) {
    re += samples[n] * Math.cos(omega * n);
    im -= samples[n] * Math.sin(omega * n);
  }
  return { re, im };
}

test("legacy include exposes PolarisPoles without CommonJS or Max dependencies", () => {
  const context = vm.createContext({});
  const source = readFileSync(new URL("../../javascript/polaris.poles.js", import.meta.url), "utf8");
  vm.runInContext(source, context);
  assert.equal(context.PolarisPoles.MAX_MODES, 16);
  assert.equal(context.PolarisPoles.defaultModes().length, 4);
  assert.equal(context.PolarisPoles.MIN_RADIUS, .05);
  assert.equal(context.PolarisPoles.MAX_RADIUS, .99999);
});

test("MIDI conversion and T60 use amplitude decay in seconds", () => {
  close(P.midiToHz(69), 440);
  close(P.midiToHz(81), 880);
  for (const note of [0, 36, 60, 60.25, 69, 127]) close(P.hzToMidi(P.midiToHz(note)), note);
  for (const rate of [44100, 48000, 96000]) {
    for (const radius of [P.MIN_RADIUS, .95, P.MAX_RADIUS]) {
      close(Math.pow(radius, P.radiusToT60(radius, rate) * rate), .001, 1e-14);
    }
  }
  assert(P.radiusToT60(.99, 48000) > P.radiusToT60(.9, 48000));
  close(P.radiusToT60(.99, 96000) * 2, P.radiusToT60(.99, 48000));
  assert(Number.isNaN(P.hzToMidi(0)));
  assert(Number.isNaN(P.hzToMidi(-1)));
  assert(Number.isNaN(P.midiToHz(NaN)));
  assert(Number.isFinite(P.radiusToT60(NaN, 0)));
});

test("sanitization permits signed base frequencies, rejects invalid values, and does not mutate", () => {
  const modes = [{frequency: -100, radiusRatio: .5}, {frequency: 0},
    {frequency: 1e9, radiusRatio: 100}, {frequency: -1e9, radiusRatio: -2},
    null, {frequency: NaN}, {frequency: Infinity}, {frequency: "440"},
    {frequency: 440, radiusRatio: NaN}, {frequency: 440, radiusRatio: null}];
  const clean = P.sanitizeModes(modes);
  assert.deepEqual(clean, [
    {frequency: -100, radiusRatio: .5}, {frequency: 0, radiusRatio: 1},
    {frequency: P.MAX_BASE_FREQUENCY, radiusRatio: 20},
    {frequency: -P.MAX_BASE_FREQUENCY, radiusRatio: .00001}
  ]);
  clean[0].frequency = 200;
  assert.equal(modes[0].frequency, -100);
  assert.deepEqual(P.sanitizeModes(null), []);
  assert.equal(P.sanitizeModes(Array.from({length: 30}, () => ({frequency: 440}))).length, 16);
  const defaults = P.defaultModes();
  assert.deepEqual(defaults.map((mode) => Math.round(P.hzToMidi(mode.frequency))), [48, 55, 60, 64]);
  defaults[0].frequency = 0;
  assert(P.defaultModes()[0].frequency > 0);
});

test("transposition precedes rotation, folds alias frequencies, and preserves radius ratios", () => {
  const original = [{frequency: 1000, radiusRatio: .5}, {frequency: 2000, radiusRatio: 2}];
  const transformed = P.transformModes(original, .8, 200, 12, 48000);
  assert.deepEqual(transformed.map((pole) => pole.frequency), [2200, 4200]);
  assert.deepEqual(transformed.map((pole) => pole.sourceIndex), [0, 1]);
  close(transformed[0].radius, .4);
  close(transformed[1].radius, P.MAX_RADIUS);
  close(transformed[0].theta, TAU * 2200 / 48000);
  assert.equal(original[0].frequency, 1000);
  for (const [base, rotate, expected] of [
    [0, 0, 0], [1, 0, 1], [.000001, 0, .000001], [100, -1100, 1000], [-1000, 0, 1000],
    [25000, 0, 23000], [49000, 0, 1000], [1000, 96000, 1000],
    [1000, -96000, 1000], [24000, 0, 24000], [48000, 0, 0]
  ]) {
    close(P.transformModes([{frequency: base}], .9, rotate, 0, 48000)[0].frequency, expected);
  }
  const dragged = P.transformModes([{frequency: (330 - 5000) / 2}], .9, 5000, 12, 48000);
  close(dragged[0].frequency, 330);
});

test("transformed poles remain finite and strictly stable at control boundaries", () => {
  for (const rate of [44100, 48000, 96000, 192000, 768000, NaN, 0]) {
    const effectiveRate = Number.isFinite(rate) && rate >= 100 ? rate : 48000;
    for (const radius of [-100, 0, .05, .99999, 100, NaN]) {
      for (const transpose of [-1e9, -96, 0, 96, 1e9, NaN]) {
        const poles = P.transformModes([
          {frequency: -P.MAX_BASE_FREQUENCY, radiusRatio: .00001},
          {frequency: P.MAX_BASE_FREQUENCY, radiusRatio: 20}
        ], radius, Number.MAX_VALUE, transpose, rate);
        assert.equal(poles.length, 2);
        for (const pole of poles) {
          assert(pole.frequency >= 0 && pole.frequency <= .5 * effectiveRate);
          assert(pole.radius >= P.MIN_RADIUS && pole.radius <= P.MAX_RADIUS);
          assert(Number.isFinite(pole.theta));
        }
      }
    }
  }
});

test("linear and scale generators honor count, range, ordering, and musical scale", () => {
  assert.deepEqual(P.linearModes(3, 100, 500).map((m) => m.frequency), [100, 300, 500]);
  assert.deepEqual(P.linearModes(3, 500, 100).map((m) => m.frequency), [100, 300, 500]);
  assert.deepEqual(P.linearModes(1, 100, 500), [{frequency: 100, radiusRatio: 1}]);
  assert.equal(P.linearModes(100, 0, 1e9).length, 16);
  assert.equal(P.linearModes(100, 0, 1e9)[0].frequency, 0);
  assert.equal(P.linearModes(100, 0, 1e9).at(-1).frequency, 24000);
  for (const count of [0, -1, NaN, Infinity]) assert.deepEqual(P.linearModes(count), []);
  const scales = [
    [0, 2, 4, 5, 7, 9, 11, 12], [0, 2, 3, 5, 7, 8, 10, 12],
    [0, 2, 3, 5, 7, 9, 10, 12], [0, 2, 4, 7, 9, 12, 14, 16],
    [0, 1, 2, 3, 4, 5, 6, 7]
  ];
  assert.deepEqual(P.SCALE_NAMES, ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic",
    "Whole", "Diminished", "Messiaen 3"]);
  for (let index = 0; index < scales.length; index++) {
    assert.deepEqual(P.scaleModes(8, 60, index, 100)
      .map((m) => Math.round(P.hzToMidi(m.frequency)) - 60), scales[index]);
  }
  assert.deepEqual(P.scaleModes(16, 60, 0, 64)
    .map((m) => Math.round(P.hzToMidi(m.frequency))), [60, 62, 64]);
  assert.deepEqual(P.scaleModes(16, 60, 0, 59), []);
  assert.deepEqual(P.scaleModes(0, 60, 0, 127), []);
  assert.equal(P.scaleModes(100, 0, 4, 127).length, 16);
  assert.equal(P.scaleModes(16, 127, 0, 127).length, 1);
});

test("linear layout includes DC/Nyquist, adapts to sample rate, and survives native transforms and state", () => {
  assert.deepEqual(P.linearModes(8, 220, 1760).map((mode) => mode.frequency),
    [220, 440, 660, 880, 1100, 1320, 1540, 1760]);
  for (const rate of [44100, 48000, 96000, 192000, 768000]) {
    const expected = [0, rate / 8, rate / 4, 3 * rate / 8, rate / 2];
    const modes = P.linearModes(5, -100, 1e9, rate);
    assert.deepEqual(modes.map((mode) => mode.frequency), expected);
    assert.deepEqual(P.linearModes(5, rate / 2, 0, rate), modes);
    assert.deepEqual(P.deserialize(P.serialize(modes)), modes);
    const transformed = P.transformModes(modes, P.MAX_RADIUS, 0, 0, rate);
    assert.deepEqual(transformed.map((pole) => pole.frequency), expected);
    close(transformed[0].theta, 0);
    close(transformed.at(-1).theta, Math.PI);
    assert.deepEqual(P.linearModes(1, 0, rate / 2, rate), [{frequency: 0, radiusRatio: 1}]);
    assert.deepEqual(P.linearModes(2, rate / 2, rate / 2, rate), [
      {frequency: rate / 2, radiusRatio: 1}, {frequency: rate / 2, radiusRatio: 1}
    ]);
    // A pointer position is converted back to a base frequency under active
    // global controls. Sanitization/serialization must not truncate that base.
    for (const transpose of [-24, 0, 24]) {
      for (const rotate of [-12000, 0, 12000]) {
        for (const frequency of [0, 10, rate / 2]) {
          const base = (frequency - rotate) / 2 ** (transpose / 12);
          assert(Math.abs(base) <= P.MAX_BASE_FREQUENCY);
          const restored = P.deserialize(P.serialize([{frequency: base, radiusRatio: 1}]));
          close(restored[0].frequency, base);
          close(P.transformModes(restored, .99, rotate, transpose, rate)[0].frequency, frequency);
        }
      }
    }
  }
  for (const invalid of [undefined, 0, NaN, Infinity]) {
    assert.equal(P.linearModes(2, 0, 1e9, invalid).at(-1).frequency, 24000);
  }
});

test("whole-tone generator includes six notes and repeats every octave", () => {
  const notes = (count, root, limit) => P.scaleModes(count, root, 5, limit)
    .map((m) => Math.round(P.hzToMidi(m.frequency)));
  assert.deepEqual(notes(16, 60, 71), [60, 62, 64, 66, 68, 70]);
  assert.deepEqual(notes(9, 60, 127), [60, 62, 64, 66, 68, 70, 72, 74, 76]);
  assert.deepEqual(notes(16, 61, 72), [61, 63, 65, 67, 69, 71]);
});

test("diminished generator starts with a half step and alternates half-whole", () => {
  const notes = (count, root, limit) => P.scaleModes(count, root, 6, limit)
    .map((m) => Math.round(P.hzToMidi(m.frequency)));
  assert.deepEqual(notes(16, 60, 71), [60, 61, 63, 64, 66, 67, 69, 70]);
  assert.deepEqual(notes(11, 60, 127), [60, 61, 63, 64, 66, 67, 69, 70, 72, 73, 75]);
  assert.deepEqual(notes(16, 62, 73), [62, 63, 65, 66, 68, 69, 71, 72]);
});

test("Messiaen mode 3 repeats whole-half-half groups with nine notes per octave", () => {
  const notes = (count, root, limit) => P.scaleModes(count, root, 7, limit)
    .map((m) => Math.round(P.hzToMidi(m.frequency)));
  assert.deepEqual(notes(16, 60, 71), [60, 62, 63, 64, 66, 67, 68, 70, 71]);
  assert.deepEqual(notes(12, 60, 127), [60, 62, 63, 64, 66, 67, 68, 70, 71, 72, 74, 75]);
  assert.deepEqual(notes(16, 65, 76), [65, 67, 68, 69, 71, 72, 73, 75, 76]);
});

test("serialized state round-trips signed/zero modes and rejects malformed payloads", () => {
  const modes = [{frequency: -220, radiusRatio: .3}, {frequency: 0, radiusRatio: 1},
    {frequency: 440.125, radiusRatio: 1.1}];
  const encoded = P.serialize(modes);
  assert.deepEqual(encoded, [1, 3, -220, .3, 0, 1, 440.125, 1.1]);
  assert.deepEqual(P.deserialize(encoded), modes);
  assert.deepEqual(P.deserialize(P.serialize([])), []);
  assert.deepEqual(P.deserialize(P.serialize(P.defaultModes())), P.defaultModes());
  for (const payload of [null, {}, [], [1], [2, 0], [1, -1], [1, .5], [1, 17],
    [1, "0"], [1, 1, 440], [1, 0, 440, 1], [1, 1, "440", 1],
    [1, 1, Infinity, 1], [1, 1, NaN, 1], [1, 1, 440, 0], [1, 1, 440, -1],
    [1, 1, 440, NaN], [1, 1, 440, "1"]]) assert.equal(P.deserialize(payload), null);
  assert.deepEqual(P.deserialize([1, 1, 1e9, 100]),
    [{frequency: P.MAX_BASE_FREQUENCY, radiusRatio: 20}]);
});

test("emitted denominator roots match pole locations and stay inside the unit circle", () => {
  for (const radius of [P.MIN_RADIUS, .4, .9, .99, P.MAX_RADIUS]) {
    for (const theta of [0, .00001, .01, .4, Math.PI / 2, Math.PI - .00001, Math.PI]) {
      const {modal, allpass} = P.coefficients([{radius, theta}]);
      const [gain, a1, a2, b1, b2] = modal[0];
      assert(gain > 0 && Number.isFinite(gain));
      assert.equal(a1, 0); assert.equal(a2, 0);
      close(b1, -2 * radius * Math.cos(theta));
      close(b2, radius * radius);
      assert.deepEqual(allpass[0], [b2, b1, 1, b1, b2]);
      const discriminant = b1 * b1 - 4 * b2;
      const real = -b1 / 2;
      if (discriminant <= 0) {
        const imaginary = Math.sqrt(-discriminant) / 2;
        close(Math.hypot(real, imaginary), radius);
        assert(Math.hypot(real, imaginary) < 1);
      } else {
        // A repeated real root can split by a few ulps after coefficient rounding.
        for (const sign of [-1, 1]) {
          const root = real + sign * Math.sqrt(discriminant) / 2;
          close(Math.abs(root), radius, 2e-8);
          assert(Math.abs(root) < 1);
        }
      }
    }
  }
});

test("DC and Nyquist modal impulses follow the repeated-real-pole response", () => {
  for (const rate of [44100, 48000, 96000]) {
    for (const radius of [.05, .95, P.MAX_RADIUS]) {
      const poles = P.transformModes(P.linearModes(2, 0, rate / 2, rate), radius, 0, 0, rate);
      const sections = P.coefficients(poles).modal;
      for (let endpoint = 0; endpoint < 2; endpoint++) {
        const section = sections[endpoint];
        const samples = impulse([section], true, 2048);
        const signedRadius = endpoint === 0 ? radius : -radius;
        // At an endpoint H(z)=g/(1-p z^-1)^2, so the envelope includes
        // (n+1). It is not the simple r^n envelope used for the T60 label.
        for (let n = 0; n < samples.length; n++) {
          close(samples[n], section[0] * (n + 1) * signedRadius ** n, 2e-12);
        }
        close(P.response([section], 0, rate, endpoint * rate / 2).magnitude, .5, 1e-10);
        if (radius <= .95) assert(Math.abs(samples.at(-1)) < 1e-40);
      }
    }
  }
});

test("complex response matches the literal parallel sum and serial product", () => {
  const poles = P.transformModes(P.defaultModes(), .82, 70, 5, 48000);
  const coefficients = P.coefficients(poles);
  for (const mode of [0, 1]) {
    const sections = mode === 0 ? coefficients.modal : coefficients.allpass;
    for (const frequency of [0, 20, 110, 440, 1030, 8000, 23520, 24000]) {
      let re = mode === 0 ? 0 : 1, im = 0;
      for (const section of sections) {
        const value = literalSection(section, TAU * frequency / 48000);
        if (mode === 0) { re += value.re; im += value.im; }
        else { [re, im] = [re * value.re - im * value.im, re * value.im + im * value.re]; }
      }
      const actual = P.response(sections, mode, 48000, frequency);
      close(actual.re, re); close(actual.im, im);
      close(actual.magnitude, Math.hypot(re, im));
      close(Math.cos(actual.phase), Math.cos(Math.atan2(im, re)));
    }
  }
});

test("all-pass cascades retain unit magnitude across rates, high-Q poles, and band edges", () => {
  for (const rate of [44100, 48000, 96000, 192000, 768000]) {
    for (const radius of [P.MIN_RADIUS, .9, .999, P.MAX_RADIUS]) {
      const poles = P.transformModes(P.linearModes(16, 0, rate / 2, rate), radius, 0, 0, rate);
      const sections = P.coefficients(poles).allpass;
      const frequencies = [0, rate / 2, ...poles.flatMap((p) => [p.frequency - .001, p.frequency, p.frequency + .001])];
      for (let i = 0; i <= 512; i++) frequencies.push(rate * i / 1024);
      for (const frequency of frequencies) {
        const value = P.response(sections, 1, rate, frequency);
        close(value.magnitude, 1, 2e-13);
        assert(Number.isFinite(value.phase));
      }
    }
  }
});

test("all-pass impulse has unit energy and its DFT matches the complex response", () => {
  const rate = 48000;
  for (const count of [1, 4, 16]) {
    const poles = P.transformModes(P.linearModes(count, 500, 18000), .96, 0, 0, rate);
    const sections = P.coefficients(poles).allpass;
    const samples = impulse(sections, false, 12000);
    const energy = samples.reduce((sum, value) => sum + value * value, 0);
    close(energy, 1, 5e-12);
    assert(Math.abs(samples.at(-1)) < 1e-30);
    for (const frequency of [0, 500, 1720, 8000, 18000, 24000]) {
      const actual = dft(samples, TAU * frequency / rate);
      const expected = P.response(sections, 1, rate, frequency);
      close(actual.re, expected.re, 2e-11); close(actual.im, expected.im, 2e-11);
    }
  }
});

test("modal sections have unit/N peak, including near-real high-radius poles", () => {
  const rate = 48000;
  for (const radius of [P.MIN_RADIUS, .5, .9, .999, P.MAX_RADIUS]) {
    const poles = [0, .00001, .0001, .001, .1, 1, Math.PI / 2, Math.PI - .00001, Math.PI]
      .map((theta) => ({radius, theta}));
    const sections = P.coefficients(poles).modal;
    for (let i = 0; i < poles.length; i++) {
      const {theta} = poles[i];
      // Analytic stationary point of the ideal pole denominator. Emitted
      // coefficient quantization can shift the precise maximum imperceptibly.
      const peakOmega = Math.acos(Math.max(-1, Math.min(1,
        (1 + radius * radius) * Math.cos(theta) / (2 * radius))));
      const peak = P.response([sections[i]], 0, rate, peakOmega * rate / TAU).magnitude;
      close(peak, 1 / poles.length, 2e-9);
      for (let k = 0; k <= 128; k++) {
        const magnitude = P.response([sections[i]], 0, rate, rate * k / 256).magnitude;
        assert(magnitude <= 1 / poles.length + 2e-10);
      }
    }
    for (let k = 0; k <= 1024; k++) {
      assert(P.response(sections, 0, rate, rate * k / 2048).magnitude <= 1 + 2e-10);
    }
  }
  const repeated = Array.from({length: 16}, () => ({radius: .95, theta: .4}));
  const omega = Math.acos((1 + .95 ** 2) * Math.cos(.4) / (2 * .95));
  close(P.response(P.coefficients(repeated).modal, 0, rate, omega * rate / TAU).magnitude, 1);
});

test("modal parallel impulse DFT matches response without accidentally cascading modes", () => {
  const rate = 48000;
  const poles = P.transformModes(P.linearModes(8, 200, 6000), .93, 0, 0, rate);
  const sections = P.coefficients(poles).modal;
  const samples = impulse(sections, true, 6000);
  close(samples[0], sections.reduce((sum, c) => sum + c[0], 0));
  for (const frequency of [0, 200, 550, 1400, 3300, 6000, 24000]) {
    const actual = dft(samples, TAU * frequency / rate);
    const expected = P.response(sections, 0, rate, frequency);
    close(actual.re, expected.re, 1e-11); close(actual.im, expected.im, 1e-11);
    assert(Math.hypot(actual.re, actual.im) <= 1 + 1e-11);
  }
});

test("analytic all-pass group delay agrees with phase differentiation and adds per section", () => {
  const rate = 48000;
  const poles = P.transformModes(P.defaultModes(), .9, 230, 7, rate);
  const sections = P.coefficients(poles).allpass;
  const delta = 1e-6;
  for (const frequency of [20, 300, 800, 2000, 10000, 23520]) {
    const low = P.response(sections, 1, rate, frequency - delta * rate / TAU);
    const high = P.response(sections, 1, rate, frequency + delta * rate / TAU);
    const phaseChange = Math.atan2(high.im * low.re - high.re * low.im,
      high.re * low.re + high.im * low.im);
    const measured = -phaseChange / (2 * delta);
    const expected = P.groupDelay(poles, rate, frequency);
    close(measured, expected, 2e-7);
    assert(expected > 0);
    close(expected, poles.reduce((sum, pole) => sum + P.groupDelay([pole], rate, frequency), 0));
  }
  const nearUnit = [{radius: P.MAX_RADIUS, theta: .3}];
  assert(Number.isFinite(P.groupDelay(nearUnit, rate, .3 * rate / TAU)));
  assert(P.groupDelay(nearUnit, rate, .3 * rate / TAU) > 199000);
});

test("empty mode state means modal silence, all-pass identity, and zero delay", () => {
  assert.deepEqual(P.transformModes([], .9, 0, 0, 48000), []);
  assert.deepEqual(P.coefficients([]), {modal: [], allpass: []});
  assert.deepEqual(P.coefficients([null, {radius: NaN, theta: 0}]), {modal: [], allpass: []});
  assert.deepEqual(P.response([], 0, 48000, 440), {re: 0, im: 0, magnitude: 0, phase: 0});
  assert.deepEqual(P.response([], 1, 48000, 440), {re: 1, im: 0, magnitude: 1, phase: 0});
  assert.equal(P.groupDelay([], 48000, 440), 0);
});
