import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const P = require("../../javascript/polaris.poles.js");
const TAU = 2 * Math.PI;
const counts = [1, 2, 3, 4, 5, 6, 30, 31];
const rates = [44100, 48000, 96000, 768000];
const close = (actual, expected, tolerance = 1e-10) => {
  assert(Number.isFinite(actual));
  assert(Math.abs(actual - expected) <= tolerance,
    `${actual} differs from ${expected} by more than ${tolerance}`);
};

test("circle layouts produce N distinct, evenly spaced vertices including conjugates", () => {
  assert.equal(P.MAX_CIRCLE_VERTICES, 31);
  assert.equal(P.MAX_CIRCLE_VERTICES, 2 * P.MAX_MODES - 1);
  for (const rate of rates) {
    for (const count of counts) {
      const modes = P.circleModes(count, rate);
      assert.equal(modes.length, Math.floor(count / 2) + 1);
      assert(modes.length <= P.MAX_MODES);
      assert.equal(new Set(modes.map((mode) => mode.frequency)).size, modes.length);
      assert.equal(modes[0].frequency, 0);
      if (count % 2 === 0) assert.equal(modes.at(-1).frequency, rate / 2);
      else assert(modes.at(-1).frequency < rate / 2);
      for (const mode of modes) {
        assert.equal(mode.radiusRatio, 1);
        assert(mode.frequency >= 0 && mode.frequency <= rate / 2);
      }

      const poles = P.transformModes(modes, .91, 0, 0, rate);
      // The display mirrors conjugates; the two real-axis positions are each
      // one distinct coordinate even though DSP retains repeated real poles.
      const angles = poles.flatMap((pole) => {
        close(pole.radius, .91);
        return pole.frequency === 0 || pole.frequency === rate / 2
          ? [pole.theta] : [pole.theta, TAU - pole.theta];
      }).sort((a, b) => a - b);
      assert.equal(angles.length, count);
      const positions = new Set(angles.map((angle) =>
        `${Math.cos(angle).toFixed(10)},${Math.sin(angle).toFixed(10)}`));
      assert.equal(positions.size, count);
      for (let i = 0; i < count; i++) {
        close(angles[i], TAU * i / count);
        close((i + 1 === count ? TAU : angles[i + 1]) - angles[i], TAU / count);
      }
    }
  }
});

test("circle counts reject invalid input, floor and cap positive values, and use the shared rate fallback", () => {
  for (const value of [undefined, null, false, true, "5", {}, [], NaN, Infinity, -Infinity, -2, 0, .9]) {
    assert.deepEqual(P.circleModes(value, 48000), []);
  }
  assert.deepEqual(P.circleModes(5.9, 48000), P.circleModes(5, 48000));
  for (const value of [32, 1000, Number.MAX_VALUE]) {
    assert.deepEqual(P.circleModes(value, 48000), P.circleModes(31, 48000));
  }
  for (const rate of [undefined, null, 0, 99, -100, "48000", NaN, Infinity]) {
    assert.deepEqual(P.circleModes(6, rate), P.circleModes(6, 48000));
  }
  assert.equal(P.circleModes(2, 100).at(-1).frequency, 50);
  // Multiplication by an angular fraction avoids an unnecessary intermediate
  // overflow even when the helper receives a very large finite sample rate.
  assert(P.circleModes(31, Number.MAX_VALUE).every((mode) => Number.isFinite(mode.frequency)));
  const first = P.circleModes(5, 48000);
  first[0].frequency = 100;
  first[1].radiusRatio = .5;
  assert.equal(P.circleModes(5, 48000)[0].frequency, 0);
  assert.equal(P.circleModes(5, 48000)[1].radiusRatio, 1);
});

test("circle layouts use the existing saved state and standard global transforms", () => {
  for (const rate of rates) {
    for (const count of counts) {
      const modes = P.circleModes(count, rate);
      const serialized = P.serialize(modes);
      assert.equal(serialized[0], 1);
      assert.equal(serialized[1], modes.length);
      assert.equal(serialized.length, 2 + 2 * modes.length);
      assert.deepEqual(P.deserialize(serialized), modes);
      const transformed = P.transformModes(modes, .83, 230, 12, rate);
      for (let i = 0; i < modes.length; i++) {
        const frequency = (modes[i].frequency * 2 + 230) % rate;
        close(transformed[i].frequency, Math.min(frequency, rate - frequency));
        close(transformed[i].radius, .83);
      }
    }
  }
});

test("circle modal and all-pass filters retain stable poles and normalized finite responses at the real axes", () => {
  for (const rate of rates) {
    for (const count of counts) {
      for (const radius of [P.MIN_RADIUS, .9, P.MAX_RADIUS]) {
        const poles = P.transformModes(P.circleModes(count, rate), radius, 0, 0, rate);
        const coefficients = P.coefficients(poles);
        const frequencies = [0, rate / 2, ...poles.map((pole) => pole.frequency)];
        for (let i = 1; i < 128; i++) frequencies.push(rate * i / 256);
        for (const mode of [0, 1]) {
          const sections = mode === 0 ? coefficients.modal : coefficients.allpass;
          assert.equal(sections.length, poles.length);
          for (const section of sections) {
            assert(section.every(Number.isFinite));
            const b1 = section[3], b2 = section[4];
            const discriminant = b1 * b1 - 4 * b2;
            if (discriminant <= 0) assert(Math.sqrt(b2) < 1);
            else {
              for (const sign of [-1, 1]) {
                assert(Math.abs((-b1 + sign * Math.sqrt(discriminant)) / 2) < 1);
              }
            }
          }
          for (const frequency of frequencies) {
            const response = P.response(sections, mode, rate, frequency);
            assert(Object.values(response).every(Number.isFinite));
            if (mode === 1) close(response.magnitude, 1, 2e-13);
            else assert(response.magnitude <= 1 + 2e-10);
          }
        }
      }
    }
  }
});
