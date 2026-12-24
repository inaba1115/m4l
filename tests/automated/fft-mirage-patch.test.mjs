import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { devices } from "../../scripts/devices.mjs";

const read = async path => JSON.parse(await readFile(new URL(`../../${path}`, import.meta.url), "utf8")).patcher;
const p = await read("source/FFT-Mirage.maxpat");
const boxes = new Map(p.boxes.map(({ box }) => [box.id, box]));
const lines = p.lines.map(({ patchline }) => patchline);
const edges = (id, port) => lines.filter(l => l.source[0] === id && l.source[1] === port).map(l => l.destination);
const sizes = [1024, 2048, 4096, 8192];

test("FFT Mirage registers a stereo Audio Effect with matching fixed dry / engine delays", () => {
  assert.equal(devices.find(d => d.name === "FFT Mirage").type, "aaaa");
  assert.equal(p.project.amxdtype, 0x61616161);
  assert.equal(p.latency, 8192);
  for (let channel = 0; channel < 2; channel++) {
    assert.equal(boxes.get(`dry-${channel}`).text, "delay~ 8192 8192");
    assert.ok(edges("audio-in", channel).some(d => d[0] === `dry-${channel}`));
    assert.ok(edges(`dry-${channel}`, 0).some(d => d[0] === "mixer" && d[1] === 8 + channel));
    assert.ok(edges("mixer", channel).some(d => d[0] === "audio-out" && d[1] === channel));
    for (const [i, size] of sizes.entries()) {
      assert.equal(boxes.get(`engine-${size}`).text, `pfft~ fft.mirage.spectral ${size} 4 0 1 args ${size}`);
      assert.ok(edges("audio-in", channel).some(d => d[0] === `engine-${size}` && d[1] === channel));
      if (size < 8192) {
        const align = `align-${size}-${channel}`;
        assert.equal(boxes.get(align).text, `delay~ 8192 ${8192 - size}`);
        assert.deepEqual(edges(`engine-${size}`, channel), [[align, 0]]);
        assert.deepEqual(edges(align, 0), [["mixer", 2 * i + channel]]);
      } else assert.deepEqual(edges(`engine-${size}`, channel), [["mixer", 2 * i + channel]]);
    }
  }
  assert.equal(lines.filter(l => l.destination[0] === "audio-out").length, 2, "no undelayed dry bypass");
});

test("sonograms select the aligned IN / WET / OUT of each channel without summing L and R", () => {
  for (let channel = 0; channel < 2; channel++) {
    const sel = `display-select-${channel}`;
    assert.equal(boxes.get(sel).text, "selector~ 3 2");
    for (const [source, port, inlet] of [[`dry-${channel}`, 0, 1], ["mixer", channel + 2, 2], ["mixer", channel, 3]]) {
      assert.ok(edges(source, port).some(d => d[0] === sel && d[1] === inlet));
    }
    assert.deepEqual(edges(sel, 0), [[channel ? "spectrogram-r" : "spectrogram-l", 0]]);
  }
  assert.equal(boxes.get("nyquist").text, "* 0.5");
  assert.deepEqual(edges("dsp-state", 1), [["nyquist", 0]]);
  assert.equal(boxes.get("domain").text, "prepend domain 0.");
  assert.deepEqual(edges("domain", 0), [["spectrogram-l", 0], ["spectrogram-r", 0]]);
});

// A small message runner follows the generated routing, including restored UI
// values and real trigger outlet order. Max/Live parameter persistence itself
// must still be verified in the host.
function runControls(restored) {
  const values = new Map(["divisions", "size", "mix", "display"].map(id => [id,
    restored[id] ?? boxes.get(id).saved_attribute_attributes.valueof.parameter_initial[0]]));
  const sent = []; const cleared = []; const queue = [];
  function emit(id, port, value) {
    for (const d of edges(id, port)) receive(d[0], d[1], value);
  }
  function receive(id, inlet, value) {
    const b = boxes.get(id); const text = b.text ?? "";
    if (id.startsWith("engine-") || id === "mixer" || id.startsWith("display-select-")) sent.push([id, inlet, value]);
    else if (values.has(id)) { if (value !== "bang") values.set(id, value); emit(id, 0, values.get(id)); }
    else if (text === "deferlow") queue.push(() => emit(id, 0, value));
    else if (text.startsWith("t ")) { for (let i = text.split(" ").length - 2; i >= 0; i--) emit(id, i, "bang"); }
    else if (b.maxclass === "message") emit(id, 0, text);
    else if (text.startsWith("delay~")) { assert.equal(value, "clear"); cleared.push(id); }
    else if (text === "sel 1") { if (value === 1) emit(id, 0, "bang"); }
    else if (text.startsWith("expr pow")) emit(id, 0, 2 ** value);
    else if (text === "/ 100.") emit(id, 0, value / 100);
    else if (text === "+ 1") emit(id, 0, value + 1);
    else if (text.startsWith("prepend ")) emit(id, 0, [text.slice(8), value]);
    else if (text === "dspstate~") return;
    else throw new Error(`Unmodelled control node ${id}: ${text}`);
  }
  return { sent, cleared, edit: (id, value) => receive(id, 0, value), ready: () => emit("device-ready", 0, "bang"), emit,
    flush: () => { while (queue.length) queue.shift()(); } };
}

test("ready and preset reload send saved N / FFT SIZE / mix / display without resetting defaults", () => {
  for (const restored of [ { divisions: 6, size: 3, mix: 100, display: 2 }, { divisions: 0, size: 0, mix: 0, display: 0 } ]) {
    const g = runControls(restored); g.ready(); assert.equal(g.sent.length, 0); g.flush();
    assert.deepEqual(g.sent.slice(0, 9), [ ...sizes.map(s => [`engine-${s}`, 0, "clear"]),
      ...sizes.map(s => [`engine-${s}`, 2, "reset"]), ["mixer", 0, "reset"] ]);
    assert.equal(g.cleared.length, 8, "all six wet delays and both dry delays are cleared");
    assert.deepEqual(g.sent.slice(9), [ ...sizes.map(s => [`engine-${s}`, 2, ["divisions", 2 ** restored.divisions]]),
      ["mixer", 0, ["engine", restored.size]], ["mixer", 0, ["wet", restored.mix / 100]],
      ["display-select-0", 0, restored.display + 1], ["display-select-1", 0, restored.display + 1] ]);
    g.sent.length = 0; g.ready(); g.flush(); assert.equal(g.sent.length, 17);
  }
});

test("host re-enable and DSP restart clear stale buffers then restore controls, without reacting to disable", () => {
  const g = runControls({ divisions: 5, size: 2, mix: 21, display: 0 });
  for (const source of ["device-ready", "dsp-state"]) {
    const port = source === "device-ready" ? 1 : 0;
    g.sent.length = 0; g.emit(source, port, 0); g.flush(); assert.equal(g.sent.length, 0);
    g.emit(source, port, 1); assert.equal(g.sent.length, 0); g.flush();
    assert.deepEqual(g.sent.slice(9, 13), sizes.map(s => [`engine-${s}`, 2, ["divisions", 32]]));
    assert.deepEqual(g.sent[13], ["mixer", 0, ["engine", 2]]);
    assert.deepEqual(g.sent[14], ["mixer", 0, ["wet", 0.21]]);
  }
});

test("switching DISPLAY updates only the two channel selectors", () => {
  const g = runControls({});
  for (const source of [0, 1, 2, 0]) {
    g.sent.length = 0;
    g.edit("display", source);
    g.flush();
    assert.deepEqual(g.sent, [
      ["display-select-0", 0, source + 1],
      ["display-select-1", 0, source + 1],
    ]);
    assert.deepEqual(g.cleared, []);
  }
});

test("every allowed N reaches all engines, with no mutation of FFT sizes during playback", () => {
  const g = runControls({});
  for (let n = 0; n < 7; n++) {
    g.sent.length = 0; g.edit("divisions", n);
    assert.deepEqual(g.sent, sizes.map(s => [`engine-${s}`, 2, ["divisions", 2 ** n]]));
  }
  for (let size = 0; size < 4; size++) {
    g.sent.length = 0; g.edit("size", size);
    assert.deepEqual(g.sent, [["mixer", 0, ["engine", size]]]);
  }
});

test("spectral wrapper retains independent stereo histories and explicit Nyquist bins", async () => {
  const sp = await read("patchers/fft.mirage.spectral.maxpat");
  const b = new Map(sp.boxes.map(({ box }) => [box.id, box]));
  for (let c = 0; c < 2; c++) {
    assert.equal(b.get(`fft-in-${c}`).text, `fftin~ ${c + 1}`);
    assert.equal(b.get(`kernel-${c}`).text, "gen~ fft.mirage.kernel @fftsize #1");
    const inputLines = sp.lines.map(l => l.patchline).filter(l => l.source[0] === `fft-in-${c}`);
    assert.deepEqual(inputLines.map(l => l.destination), [0, 1, 2].map(i => [`kernel-${c}`, i]));
  }
});

// Execute the scalar mixer code embedded in the shipped .gendsp, rather than
// writing a separate look-alike mixer implementation.
const mixPatch = await read("code/fft.mirage.mix.gendsp");
const source = mixPatch.boxes.find(({ box }) => box.maxclass === "codebox").box.code;
const histories = [...source.matchAll(/History (\w+)\(([^)]+)\);/g)].map(m => [m[1], Number(m[2])]);
const js = source.replace(/Param (\w+)\(([^,]+)[^;]*;/g, (_, n, v) => `var ${n} = params.${n} ?? ${v};`)
  .replace(/History (\w+)\(([^)]+)\);/g, (_, n, v) => `var ${n} = state.${n} ?? ${v};`)
  .replace(/^(\w+) =/gm, "var $1 =");
const step = new Function("state", "params", "input", "samplerate", `
  const {exp, floor} = Math; const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const [in1,in2,in3,in4,in5,in6,in7,in8,in9,in10] = input;
  ${js}
  return {state:{${histories.map(h => h[0]).join(",")}}, out:[out1,out2,out3,out4]};`);

test("rapid size and wet automation remains a bounded convex stereo mix", () => {
  let state = {};
  const input = [0.1, -0.1, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 0.25, -0.25];
  for (let i = 0; i < 24000; i++) {
    const r = step(state, { engine: Math.floor(i / 73) % 4, wet: i % 281 < 140 ? 0 : 1 }, input, 48000);
    state = r.state;
    assert.ok(Math.abs(state.w0 + state.w1 + state.w2 + state.w3 - 1) < 1e-12);
    assert.ok(r.out[0] >= 0.1 && r.out[0] <= 0.9);
    assert.equal(r.out[0], -r.out[1]);
    assert.equal(r.out[2], -r.out[3]);
  }
});

test("mixer reaches dry-only and selected wet-only, without stereo crosstalk", () => {
  for (const rate of [44100, 48000, 96000]) for (const wet of [0, 1]) for (let engine = 0; engine < 4; engine++) {
    let result = { state: {} };
    const input = [1, 0, 2, 0, 3, 0, 4, 0, 7, 0];
    for (let i = 0; i < rate; i++) result = step(result.state, { engine, wet }, input, rate);
    assert.ok(Math.abs(result.out[0] - (wet ? engine + 1 : 7)) < 1e-10);
    assert.equal(result.out[1], 0); assert.equal(result.out[3], 0);
  }
});
