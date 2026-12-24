import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = readFileSync(new URL("../../code/fft.mirage.kernel.genexpr", import.meta.url), "utf8");
const patch = JSON.parse(readFileSync(new URL("../../code/fft.mirage.kernel.gendsp", import.meta.url), "utf8")).patcher;
const embedded = patch.boxes.find(({ box }) => box.maxclass === "codebox").box.code;

// Execute the SHIPPED GenExpr scalar equations, loops, and Data operations.
// This is neither a Gen compiler nor a Max/MSP scheduler: host compilation,
// CPU use, and actual Live PDC still require the documented manual checks.
function kernel(size, initial = {}) {
  const params = {}, histories = [], data = {};
  let code = source.replace(/\/\/[^\n]*/g, "");
  code = code.replace(/Param (\w+)\(([-\d.]+), min=([-\d.]+), max=([-\d.]+)\);/g,
    (_, name, value) => { params[name] = Number(value); return ""; });
  code = code.replace(/History (\w+)\(([-\d.]+)\);/g,
    (_, name, value) => { histories.push([name, Number(value)]); return ""; });
  code = code.replace(/Data (\w+)\((\d+)(?:, (\d+))?\);/g,
    (_, name, length, channels = "1") => {
      data[name] = { length: Number(length), channels: Number(channels), values: new Float64Array(Number(length) * Number(channels)) };
      return "";
    });
  assert(!/\b(Param|History|Data)\b/.test(code), "unsupported declaration");
  const called = [...code.matchAll(/\b(\w+)\s*\(/g)].map((match) => match[1]);
  const supported = new Set(["if", "for", "pow", "floor", "log2", "clamp", "peek", "poke", "min", "max", "atan2", "cos", "sin", "sqrt"]);
  for (const name of called) assert(supported.has(name), `unsupported Gen operation ${name}`);
  const historyNames = new Set(histories.map(([name]) => name));
  const assigned = [...code.matchAll(/\b(\w+)\s*=(?!=)/g)].map((match) => match[1]);
  const locals = [...new Set(assigned)].filter((name) => !historyNames.has(name));
  function index(buffer, position, channel = 0) {
    assert(Number.isInteger(position) && position >= 0 && position < buffer.length, `Data index ${position}`);
    assert(Number.isInteger(channel) && channel >= 0 && channel < buffer.channels, `Data channel ${channel}`);
    return position * buffer.channels + channel;
  }
  const helpers = {
    ...Object.fromEntries(["pow", "floor", "log2", "min", "max", "atan2", "cos", "sin", "sqrt"].map((name) => [name, Math[name]])),
    clamp: (value, low, high) => Math.max(low, Math.min(high, value)),
    peek: (buffer, position, channel = 0) => buffer.values[index(buffer, position, channel)],
    poke: (buffer, value, position, channel = 0) => {
      assert(Number.isFinite(value), "non-finite Data write");
      buffer.values[index(buffer, position, channel)] = value;
    },
  };
  const execution = new Function("helpers", "data", `
    "use strict";
    const {${Object.keys(helpers).join(",")}} = helpers;
    const {${Object.keys(data).join(",")}} = data;
    ${histories.map(([name, value]) => `let ${name} = ${value};`).join("\n")}
    return {
      sample: (in1, in2, in3, {${Object.keys(params).join(",")}}) => {
        let ${locals.join(",")};
        ${code}
        return [out1, out2];
      },
      resetHistory: () => {
        ${histories.map(([name, value]) => `${name} = ${value};`).join("\n")}
      },
    };
  `)(helpers, data);
  const run = execution.sample;
  const current = { ...params, fftsize: size, ...initial };
  return {
    // Deliberately retain every Data sample. This models the conservative
    // interpretation of gen~ reset: parameters and History reset only.
    reset: (restored = {}) => {
      execution.resetHistory();
      Object.assign(current, params, restored);
    },
    sample: (real, imaginary, bin, changes = {}) => {
      Object.assign(current, changes);
      return run(real, imaginary, bin, current);
    },
    frame: (frame, changes = {}) => {
      Object.assign(current, changes);
      const output = { re: new Float64Array(size), im: new Float64Array(size) };
      for (let k = 0; k < size; k++) [output.re[k], output.im[k]] = run(frame.re[k], frame.im[k], k, current);
      return output;
    },
  };
}

function empty(size) { return { re: new Float64Array(size), im: new Float64Array(size) }; }
function hermitian(size, seed = 1) {
  const result = empty(size);
  for (let k = 0; k <= size / 2; k++) {
    result.re[k] = Math.sin(seed * 1.713 + k * 0.739);
    result.im[k] = (k === 0 || k === size / 2) ? 0 : Math.cos(seed * 0.812 + k * 0.337);
    if (k > 0 && k < size / 2) {
      result.re[size - k] = result.re[k];
      result.im[size - k] = -result.im[k];
    }
  }
  return result;
}

function fft(frame, inverse = false) {
  const { re, im } = frame, length = re.length;
  for (let i = 1, j = 0; i < length; i++) {
    let bit = length >> 1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let span = 2; span <= length; span *= 2) {
    const angle = (inverse ? 2 : -2) * Math.PI / span;
    const stepRe = Math.cos(angle), stepIm = Math.sin(angle);
    for (let start = 0; start < length; start += span) {
      let rotationRe = 1, rotationIm = 0;
      for (let j = 0; j < span / 2; j++) {
        const low = start + j, high = low + span / 2;
        const highRe = re[high] * rotationRe - im[high] * rotationIm;
        const highIm = re[high] * rotationIm + im[high] * rotationRe;
        re[high] = re[low] - highRe;
        im[high] = im[low] - highIm;
        re[low] += highRe;
        im[low] += highIm;
        [rotationRe, rotationIm] = [rotationRe * stepRe - rotationIm * stepIm, rotationRe * stepIm + rotationIm * stepRe];
      }
    }
  }
  if (inverse) for (let i = 0; i < length; i++) { re[i] /= length; im[i] /= length; }
  return frame;
}

function render(input, size = 2048, params = {}) {
  const process = kernel(size, params);
  const hop = size / 4;
  const window = Float64Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
  const output = new Float64Array(input.length + size * 3);
  // Model the DOCUMENTED pfft intrinsic delay; the kernel must contribute
  // exactly the remaining hop. This is not an actual Live latency measurement.
  const intrinsicDelay = size - hop;
  for (let start = 0; start < input.length + size; start += hop) {
    const spectrum = empty(size);
    for (let i = 0; i < size; i++) spectrum.re[i] = (input[start + i] ?? 0) * window[i];
    fft(spectrum);
    const transformed = fft(process.frame(spectrum), true);
    for (let i = 0; i < size; i++) {
      output[start + intrinsicDelay + i] += transformed.re[i] * window[i] * (2 / 3);
      assert(Math.abs(transformed.im[i]) < 1e-9, "IFFT must produce real audio");
    }
  }
  return output;
}

function rms(samples) { return Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length); }
function tone(hz, length, sampleRate = 48000) { return Float64Array.from({ length }, (_, i) => 0.3 * Math.cos(2 * Math.PI * hz * i / sampleRate + 0.371)); }
function stableAudio(input, size, divisions) {
  const output = render(input, size, { divisions });
  return output.slice(size * 3, input.length - size);
}
function powerSpectrum(samples) {
  const spectrum = empty(samples.length);
  for (let i = 0; i < samples.length; i++) spectrum.re[i] = samples[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / samples.length));
  fft(spectrum);
  return spectrum.re.slice(0, samples.length / 2 + 1).map((value, k) => value * value + spectrum.im[k] * spectrum.im[k]);
}

test("FFT Mirage .gendsp embeds the reviewed source exactly", () => {
  assert.equal(embedded, source);
  assert.equal(patch.classnamespace, "dsp.gen");
});

test("complete-frame identity buffering is exact at every supported FFT size", () => {
  for (const size of [1024, 2048, 4096, 8192]) {
    const process = kernel(size, { identity: 1 });
    let previous = empty(size);
    for (let frame = 0; frame < 3; frame++) {
      const input = hermitian(size, frame + 1), output = process.frame(input);
      // Signed zero is immaterial for a real/imaginary audio coefficient.
      assert(output.re.every((value, k) => value === previous.re[k]), `real, size ${size}, frame ${frame}`);
      assert(output.im.every((value, k) => value === previous.im[k]), `imaginary, size ${size}, frame ${frame}`);
      previous = input;
    }
  }
});

test("N=1 exactly conjugates reversed positive bins without current-frame contamination", () => {
  for (const size of [1024, 2048, 4096, 8192]) {
    const process = kernel(size, { divisions: 1 });
    const input = hermitian(size, 12);
    process.frame(input);
    const output = process.frame(hermitian(size, 99));
    for (let k = 0; k <= size / 2; k++) {
      assert.equal(output.re[k], input.re[size / 2 - k]);
      assert(Math.abs(output.im[k] + input.im[size / 2 - k]) < 1e-14);
    }
  }
});

test("Hann overlap-add identity impulse peaks at exactly L samples in the pfft model", () => {
  const size = 1024, input = new Float64Array(size * 8), position = size * 2 + 37;
  input[position] = 1;
  const output = render(input, size, { identity: 1 });
  for (let i = 0; i < output.length; i++) {
    assert(Math.abs(output[i] - Number(i === position + size)) < 1e-11, `sample ${i}`);
  }
});

test("N=1 renders exact Nyquist modulation of a mixed waveform", () => {
  const size = 1024, input = tone(1073, size * 12);
  for (let i = 0; i < input.length; i++) input[i] += 0.1 * Math.sin(2 * Math.PI * 7931 * i / 48000);
  const output = render(input, size, { divisions: 1 });
  for (let i = size * 2; i < input.length - size; i++) {
    assert(Math.abs(output[i + size] - input[i] * (i % 2 ? -1 : 1)) < 1e-10, `sample ${i}`);
  }
});

test("all N values preserve real symmetry, stay finite, and clear prior audio after silence", () => {
  const size = 1024;
  for (const divisions of [1, 2, 4, 8, 16, 32, 64]) {
    const process = kernel(size, { divisions });
    process.frame(hermitian(size, divisions));
    const output = process.frame(hermitian(size, divisions + 1));
    assert.equal(output.im[0], 0);
    assert.equal(output.im[size / 2], 0);
    for (let k = 1; k < size / 2; k++) {
      assert(Number.isFinite(output.re[k]) && Number.isFinite(output.im[k]));
      assert.equal(output.re[size - k], output.re[k]);
      assert.equal(output.im[size - k], -output.im[k]);
    }
    process.frame(empty(size));
    const silent = process.frame(empty(size));
    assert(silent.re.every((value) => value === 0));
    assert(silent.im.every((value) => value === 0));
  }
});

test("N changes latch at frame boundaries and do not splice two transforms into one frame", () => {
  const size = 1024, process = kernel(size, { divisions: 2 }), reference = kernel(size, { divisions: 2 });
  const input = hermitian(size, 3);
  process.frame(input);
  reference.frame(input);
  const expected = reference.frame(input);
  for (let k = 0; k < size; k++) {
    const output = process.sample(input.re[k], input.im[k], k, k === 100 ? { divisions: 64 } : {});
    assert.deepEqual(output, [expected.re[k], expected.im[k]]);
  }
  assert.deepEqual(process.frame(input), reference.frame(input, { divisions: 64 }));
});

test("off-grid 1 kHz tone produces the four specified images at N=4", () => {
  const output = stableAudio(tone(1000, 65536), 2048, 4);
  const power = powerSpectrum(output.slice(0, 32768));
  const expected = [250, 11750, 12250, 23750];
  let selectedPower = 0;
  for (const hz of expected) {
    const target = hz * 32768 / 48000;
    let peak = Math.round(target);
    for (let k = Math.floor(target) - 3; k <= Math.ceil(target) + 3; k++) {
      selectedPower += power[k];
      if (power[k] > power[peak]) peak = k;
    }
    assert(Math.abs(peak - target) < 1.1, `expected image ${hz} Hz, got ${peak * 48000 / 32768} Hz`);
  }
  assert(selectedPower / power.reduce((sum, value) => sum + value, 0) > 0.95, "energy belongs in the requested images");
});

test("N=64 retains a narrow off-grid tone that every-Nth-bin sampling would miss", () => {
  const input = tone(1000, 32768), output = stableAudio(input, 2048, 64);
  const gain = rms(output) / rms(input);
  assert(gain > 0.85 && gain < 1.1, `tone RMS ratio ${gain}`);
  const power = powerSpectrum(output.slice(0, 16384));
  const expectedFirst = 1000 / 64;
  let peak = 1;
  for (let k = 2; k < 30; k++) if (power[k] > power[peak]) peak = k;
  assert(Math.abs(peak * 48000 / 16384 - expectedFirst) < 4);
});

test("DC and Nyquist input do not double in level when images meet at folds", () => {
  for (const hz of [0, 24000]) {
    const input = tone(hz, 16384);
    for (const divisions of [2, 64]) {
      const output = stableAudio(input, 1024, divisions);
      const gain = rms(output) / rms(input);
      assert(gain > 0.65 && gain < 1.15, `${hz} Hz, N=${divisions}, RMS ratio ${gain}`);
    }
  }
});

test("History reset cannot replay stale Data or reuse pre-reset phase stamps", () => {
  for (const size of [1024, 8192]) {
    for (const mode of [{ identity: 1 }, { divisions: 1 }, { divisions: 4 }, { divisions: 64 }]) {
      const process = kernel(size, mode);
      // Fill both raw-frame banks and every compressed phase bin, including
      // stamps whose small frame numbers could collide after a reset.
      for (let frame = 0; frame < 2; frame++) process.frame(hermitian(size, frame + 90));
      process.reset({ fftsize: size, ...mode });
      const fresh = kernel(size, mode);
      // The old phase stamps equal 2. New frame 2 processes silence, so it
      // must invalidate them before audio activates bins again in frame 3.
      const frames = [empty(size), hermitian(size, 1), hermitian(size, 2), empty(size), hermitian(size, 3)];
      for (let frame = 0; frame < frames.length; frame++) {
        const actual = process.frame(frames[frame]), expected = fresh.frame(frames[frame]);
        assert(actual.re.every((value, k) => value === expected.re[k]), `real: size ${size}, mode ${JSON.stringify(mode)}, frame ${frame}`);
        assert(actual.im.every((value, k) => value === expected.im[k]), `imaginary: size ${size}, mode ${JSON.stringify(mode)}, frame ${frame}`);
      }
    }
  }
});
