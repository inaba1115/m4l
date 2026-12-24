import assert from "node:assert/strict";
import test from "node:test";

import { processor } from "../helpers/fft-mirage-delay-gen.mjs";

function near(actual, expected, tolerance = 1e-9) {
  assert(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected} (+/- ${tolerance})`);
}

test("explicit control signals update the delay time and preserve timing across FFT sizes", () => {
  for (const fftsize of [1024, 2048, 4096, 8192]) {
    // Deliberately contradictory shorthand values must not override connected
    // Gen inputs: this catches a regression back to unconnected Param controls.
    const taps = processor("taps", 48000, { time_ms: 1, reverse: 1, vector_size: 8192, fftsize: 8192 });
    let output = taps.sample([250, 0, 64, fftsize]);
    near(output[6], 250);
    near(output[0] * 48 + fftsize, 12000);
    assert.deepEqual(output.slice(3, 6), [1, 0, 0]);
    for (let index = 0; index < 24000; index++) output = taps.sample([750, 0, 64, fftsize]);
    near(output[6], 750, 1e-6);
    near(output[0] * 48 + fftsize, 36000, 1e-5);
  }
});

test("explicit reverse input changes the audible readhead weights and returns to forward", () => {
  const taps = processor("taps");
  assert.deepEqual(taps.sample([500, 0, 128, 2048]).slice(3, 6), [1, 0, 0]);
  let output;
  for (let index = 0; index < 24000; index++) output = taps.sample([500, 1, 128, 2048]);
  assert.equal(output[3], 0);
  near(output[4] + output[5], 1);
  const next = taps.sample([500, 1, 128, 2048]);
  for (let head = 1; head <= 2; head++) near(1 - (next[head] - output[head]) * 48, -1, 1e-8);
  for (let index = 0; index < 24000; index++) output = taps.sample([500, 0, 128, 2048]);
  assert.deepEqual(output.slice(3, 6), [1, 0, 0]);
  near(output[6], 500);
});

test("forward delay includes each engine's FFT latency without padding the dry path", () => {
  for (const rate of [44100, 48000, 96000, 192000]) {
    for (const fftsize of [1024, 2048, 4096, 8192]) {
      const taps = processor("taps", rate, { fftsize, time_ms: 250, vector_size: 64 });
      const output = taps.sample();
      near(output[0] * rate / 1000 + fftsize, 0.250 * rate, 1e-8);
      near(output[6], 250);
      assert.deepEqual(output.slice(3, 6), [1, 0, 0]);
      // Model the fixed FFT engine latency as its established L-sample FIFO.
      // The extra tap has exactly the complementary length, independent of L.
      const arrival = Math.round(output[0] * rate / 1000) + fftsize;
      assert.equal(arrival, Math.round(0.250 * rate));
    }
  }
});

test("short echo requests expose the causal FFT/vector minimum immediately", () => {
  for (const rate of [44100, 48000, 96000, 192000]) {
    for (const fftsize of [1024, 2048, 4096, 8192]) {
      for (const reverse of [0, 1]) {
        const taps = processor("taps", rate, { fftsize, time_ms: 1, vector_size: 128, reverse });
        const output = taps.sample();
        near(output[0] * rate / 1000, 128 + reverse * 0.010 * rate, 1e-8);
        near(output[6], (fftsize + 128) * 1000 / rate + reverse * 10);
        for (const delay of output.slice(0, 3)) assert(delay * rate / 1000 >= 128 - 1e-9);
      }
    }
  }
});

test("delay/reverse/vector changes keep every readhead causal and every crossfade at unity", () => {
  for (const rate of [8000, 44100, 48000, 192000]) {
    const taps = processor("taps", rate);
    let vectorSize = 64;
    for (let index = 0; index < 18000; index++) {
      let changes = {};
      if (index % 1200 === 0) {
        const step = index / 1200;
        vectorSize = [1, 64, 1024, 8192][step % 4];
        changes = {
          time_ms: [1, 8000, 21, 500][step % 4],
          reverse: step % 2,
          fftsize: [1024, 2048, 4096, 8192][step % 4],
          vector_size: vectorSize,
        };
      }
      const output = taps.sample([], changes);
      for (const value of output) assert(Number.isFinite(value));
      for (const delay of output.slice(0, 3)) {
        assert(delay * rate / 1000 >= vectorSize - 1e-8, "head read before the legal tap minimum");
        assert(delay <= 12000 + 1e-8, "head read exceeds reserved delay buffer");
      }
      for (const gain of output.slice(3, 6)) assert(gain >= 0 && gain <= 1);
      near(output[3] + output[4] + output[5], 1, 1e-12);
    }
  }
});

test("reverse heads play backwards at original speed and reset only at a closed window", () => {
  const rate = 48000;
  const taps = processor("taps", rate, { time_ms: 500, reverse: 1 });
  let previous, resets = 0;
  for (let index = 0; index < 96000; index++) {
    const output = taps.sample();
    if (previous) {
      for (let head = 1; head <= 2; head++) {
        const readVelocity = 1 - (output[head] - previous[head]) * rate / 1000;
        if (readVelocity > 0) {
          resets++;
          assert(output[head + 3] < 1e-5 && previous[head + 3] < 1e-5,
            "a reverse head jumped while audible");
        } else {
          near(readVelocity, -1, 1e-8);
        }
      }
    }
    near(output[3], 0);
    near(output[4] + output[5], 1);
    previous = output;
  }
  assert(resets >= 6, "both readheads must wrap during this test");
});

test("enabling reverse at the minimum time does not jump the audible forward head", () => {
  const rate = 48000;
  const taps = processor("taps", rate, { time_ms: 1, vector_size: 64 });
  let previous = taps.sample();
  near(previous[0] * rate / 1000, 64);
  for (let index = 0; index < 9600; index++) {
    const output = taps.sample([], { reverse: 1 });
    const forwardStep = (output[0] - previous[0]) * rate / 1000;
    assert(forwardStep >= 0 && forwardStep < 1, "forward head jumped to the reverse minimum");
    for (const delay of output.slice(0, 3)) assert(delay * rate / 1000 >= 64 - 1e-9);
    near(output[3] + output[4] + output[5], 1, 1e-12);
    previous = output;
  }
  near(previous[6], (2048 + 64) * 1000 / rate + 10, 1e-6);
});

test("reverse phrases grow with the delay time and the longest setting fits tap memory", () => {
  for (const rate of [44100, 48000, 96000, 192000]) {
    for (const fftsize of [1024, 2048, 4096, 8192]) {
      let previousGrain = 0;
      for (const time_ms of [500, 1000, 4000, 8000]) {
        const taps = processor("taps", rate, { fftsize, time_ms, reverse: 1, vector_size: 64 });
        const output = taps.sample();
        // On reset, head A is at phase zero and head B at phase one half.
        // Their delay separation is therefore exactly one grain length.
        const grainMs = output[2] - output[1];
        assert(grainMs > 100, "long echoes must reverse phrases longer than 100 ms");
        assert(grainMs > previousGrain, "reverse phrase did not grow with echo time");
        near(grainMs, (output[0] - 64 * 1000 / rate) * 0.5, 1e-9);
        assert(output[0] + grainMs < 12000, "maximum reverse excursion exceeds tap memory");
        near(output[6], time_ms);
        previousGrain = grainMs;
      }
    }
  }
});

test("time changes slew smoothly and reset restores the requested time without a startup glide", () => {
  const rate = 48000;
  const taps = processor("taps", rate, { time_ms: 300, reverse: 1 });
  near(taps.sample()[6], 300);
  const changed = taps.sample([], { time_ms: 700 });
  assert(changed[6] > 300 && changed[6] < 301);
  let settled;
  for (let index = 0; index < rate; index++) settled = taps.sample();
  near(settled[6], 700, 1e-8);
  taps.reset({ time_ms: 125, reverse: 0 });
  const restored = taps.sample();
  near(restored[6], 125);
  assert.deepEqual(restored.slice(3, 6), [1, 0, 0]);
});

test("settled dry is the same input sample, even while FFT engines contain unrelated audio", () => {
  const mixer = processor("mix", 48000, { wet: 0, feedback: 0.95 });
  for (let index = 0; index < 1000; index++) {
    const left = index === 1 ? 0.75 : 0;
    const right = index === 3 ? -0.25 : 0;
    const output = mixer.sample([100, -20, 3, 9, -12, 7, 42, -15, left, right]);
    assert.equal(output[0], left);
    assert.equal(output[1], right);
  }
  mixer.sample([], { wet: 1 });
  for (let index = 0; index < 48000; index++) mixer.sample();
  mixer.sample([], { wet: 0 });
  for (let index = 0; index < 48000; index++) mixer.sample();
  assert.deepEqual(mixer.sample([1, 2, 3, 4, 5, 6, 7, 8, 0.125, -0.375]).slice(0, 2), [0.125, -0.375]);
});

test("feedback zero preserves the first echo and the wet output is not limited", () => {
  for (const engine of [0, 1, 2, 3]) {
    const mixer = processor("mix", 48000, { engine, wet: 1, feedback: 0 });
    const inputs = [0.1, -0.1, 0.5, -0.5, 2, -2, 100, -100, 9, 9];
    const output = mixer.sample(inputs);
    assert.deepEqual(output.slice(0, 4), [inputs[engine * 2], inputs[engine * 2 + 1], inputs[engine * 2], inputs[engine * 2 + 1]]);
    near(output[4], 0);
    near(output[5], 0);
  }
});

test("engine crossfades preserve unity gain and keep stereo channels independent", () => {
  const mixer = processor("mix", 48000, { wet: 1 });
  for (let index = 0; index < 96000; index++) {
    const engine = Math.floor(index / 1000) % 4;
    const output = mixer.sample([0.2, -0.8, 0.2, -0.8, 0.2, -0.8, 0.2, -0.8], { engine });
    near(output[0], 0.2, 1e-12);
    near(output[1], -0.8, 1e-12);
  }
  const isolated = processor("mix", 48000, { wet: 1, feedback: 0.95 });
  for (let index = 0; index < 10000; index++) {
    const output = isolated.sample([1, 0, 1, 0, 1, 0, 1, 0]);
    assert.equal(output[1], 0);
    assert.equal(output[3], 0);
    assert.equal(output[5], 0);
  }
});

test("new instances start with 50 percent wet and feedback while restored values still win", () => {
  const dry = [0.25, -0.75], firstEcho = [0.6, -0.2], repeat = [-0.1, 0.3];
  const inputs = [0, 0, ...firstEcho, 0, 0, 0, 0, ...dry, ...repeat];
  const defaults = processor("mix").sample(inputs);
  near(defaults[0], (dry[0] + firstEcho[0] + repeat[0]) * 0.5);
  near(defaults[1], (dry[1] + firstEcho[1] + repeat[1]) * 0.5);
  near(defaults[4], (firstEcho[0] + repeat[0]) * 0.5);
  near(defaults[5], (firstEcho[1] + repeat[1]) * 0.5);
  const restored = processor("mix", 48000, { wet: 0, feedback: 0.73 });
  const output = restored.sample(inputs);
  assert.deepEqual(output.slice(0, 2), dry);
  near(output[4], (firstEcho[0] + repeat[0]) * 0.73);
  restored.reset({ wet: 1, feedback: 0.25 });
  const reset = restored.sample(inputs);
  near(reset[0], firstEcho[0] + repeat[0]);
  near(reset[4], (firstEcho[0] + repeat[0]) * 0.25);
});

test("the ordinary feedback path preserves waveforms and clamps its gain below unity", () => {
  for (const requested of [-0.5, 0, 0.5, 0.9, 0.95, 1.5]) {
    const mixer = processor("mix", 48000, { wet: 1, feedback: requested });
    const gain = Math.max(0, Math.min(0.95, requested));
    // Sustained DC and large peaks deliberately catch the old DC-block/tanh
    // loop: repeated echoes now need to preserve the first processed timbre.
    for (let index = 0; index < 10000; index++) {
      const left = index % 5 === 0 ? 1000 : 0.25, right = -left * 0.3;
      const output = mixer.sample([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, left, right]);
      assert.deepEqual(output.slice(0, 4), [left, right, left, right]);
      near(output[4], left * gain);
      near(output[5], right * gain);
    }
    mixer.reset();
    assert.deepEqual(mixer.sample(), [0, 0, 0, 0, 0, 0]);
  }
});

test("repeat timing matches the first echo at every FFT/vector minimum and normal delay", () => {
  for (const rate of [44100, 48000, 96000, 192000]) {
    for (const time of [1, 250, 8000]) for (const vector of [64, 8192]) for (const reverse of [0, 1]) {
      const actualTimes = [1024, 2048, 4096, 8192].map(size =>
        processor("taps", rate).sample([time, reverse, vector, size])[6]);
      for (let engine = 0; engine < 4; engine++) {
        const actual = processor("repeat-time", rate).sample([...actualTimes, engine])[0];
        near(actual, actualTimes[engine]);
        assert(actual * rate / 1000 >= vector, "ordinary repeat tap must also remain causal");
        assert(actual <= 16000, "ordinary repeat tap exceeds its reserved memory");
      }
    }
  }
});

test("repeat timing uses the same engine crossfade as audible first echoes and resets immediately", () => {
  const rate = 48000;
  const mixer = processor("mix", rate, { wet: 1 });
  const timing = processor("repeat-time", rate);
  const taps = [1024, 2048, 4096, 8192].map(() => processor("taps", rate));
  for (let sample = 0; sample < 36000; sample++) {
    const step = Math.floor(sample / 1200);
    const engine = step % 4;
    const actualTimes = [1024, 2048, 4096, 8192].map((size, index) =>
      taps[index].sample([[1, 500, 750][step % 3], step % 2, 64, size])[6]);
    // Feeding the four time values as an audio fixture exposes the mixer's
    // actual interpolation weights without reading or duplicating its code.
    const audible = mixer.sample(actualTimes.flatMap(time => [time, -time]), { engine });
    const interval = timing.sample([...actualTimes, engine])[0];
    near(interval, audible[2], 1e-9);
    assert(interval >= Math.min(...actualTimes) - 1e-9);
    assert(interval <= Math.max(...actualTimes) + 1e-9);
  }
  mixer.reset({ engine: 3 }); timing.reset();
  const times = [25, 50, 100, 200];
  assert.equal(timing.sample([...times, 3])[0], 200, "reset must not glide from a previous engine");
  assert.equal(mixer.sample(times.flatMap(time => [time, -time]))[2], 200);
});

// The source is intentionally asymmetric in time. Multiplication by (-1)^n
// supplies an ideal N=1 high-band fixture; optional reversal changes its
// envelope direction. This is a first-echo fixture, not a substitute for the
// separately tested spectral kernel or an assertion about Max FFT execution.
function preparedEcho(reverse, length = 240) {
  const original = Float64Array.from({ length }, (_, n) =>
    0.3 * Math.exp(-n / 35) * Math.cos(2 * Math.PI * 0.04 * n + 0.17));
  if (reverse) original.reverse();
  return Float64Array.from(original, (value, n) => value * (n % 2 ? -1 : 1));
}

function renderRepeats({ engine = 1, rate = 8000, time = 350, reverse = 0, feedback = 0.5, automate = false }) {
  const sizes = [1024, 2048, 4096, 8192];
  const actualTimes = sizes.map(size => processor("taps", rate).sample([time, reverse, 64, size])[6]);
  const actual = processor("repeat-time", rate).sample([...actualTimes, engine])[0];
  if (automate) for (const engineTime of actualTimes) near(engineTime, actual, 1e-9);
  const distance = Math.round(actual * rate / 1000);
  // This renderer deliberately tests stationary integer-sample taps. Native
  // tapout~ interpolation at fractional/automated times is a host check.
  near(actual * rate / 1000, distance, 1e-9);
  const first = preparedEcho(reverse);
  const mixer = processor("mix", rate, { engine, wet: 1, feedback });
  const rings = [new Float64Array(distance), new Float64Array(distance)];
  const rendered = [new Float64Array(distance * 7), new Float64Array(distance * 7)];
  for (let sample = 0; sample < rendered[0].length; sample++) {
    const position = sample % distance, firstIndex = sample - distance;
    const incoming = new Array(12).fill(0);
    if (firstIndex >= 0 && firstIndex < first.length) {
      incoming[engine * 2] = first[firstIndex];
      incoming[engine * 2 + 1] = first[first.length - 1 - firstIndex] * -0.4;
    }
    incoming[10] = rings[0][position]; incoming[11] = rings[1][position];
    // Once the prepared phrase has entered the loop, changing the selected
    // FFT engine must not silence or transform that existing repeat memory.
    const selected = automate && sample >= 2 * distance ? (engine + 1) % 4 : engine;
    const output = mixer.sample(incoming, { engine: selected });
    for (let channel = 0; channel < 2; channel++) {
      rendered[channel][sample] = output[2 + channel];
      rings[channel][position] = output[4 + channel];
    }
  }
  return { rendered, first, distance };
}

test("every odd and even repeat retains the first high-band/reversed phrase and stereo polarity", () => {
  for (const engine of [0, 1, 2, 3]) for (const reverse of [0, 1]) {
    const { rendered, first, distance } = renderRepeats({ engine, reverse });
    for (let repeat = 1; repeat <= 6; repeat++) {
      const gain = 0.5 ** (repeat - 1);
      for (let n = 0; n < first.length; n++) {
        near(rendered[0][repeat * distance + n], first[n] * gain, 1e-12);
        near(rendered[1][repeat * distance + n], first[first.length - 1 - n] * -0.4 * gain, 1e-12);
      }
      for (let n = first.length; n < distance; n++) {
        assert.equal(rendered[0][repeat * distance + n], 0, "unexpected audio between repeats");
        assert.equal(rendered[1][repeat * distance + n], 0, "unexpected stereo bleed between repeats");
      }
    }
  }
});

test("existing repeats survive engine changes and decay geometrically even at maximum feedback", () => {
  const { rendered, first, distance } = renderRepeats({ time: 2000, reverse: 1, feedback: 0.95, automate: true });
  for (let repeat = 1; repeat <= 6; repeat++) {
    const gain = 0.95 ** (repeat - 1);
    for (let n = 0; n < first.length; n++) {
      near(rendered[0][repeat * distance + n], first[n] * gain, 1e-12);
      near(rendered[1][repeat * distance + n], first[first.length - 1 - n] * -0.4 * gain, 1e-12);
    }
  }
});
