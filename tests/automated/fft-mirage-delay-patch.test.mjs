import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { devices } from "../../scripts/devices.mjs";
import { processor } from "../helpers/fft-mirage-delay-gen.mjs";

const p = JSON.parse(await readFile(new URL("../../source/FFT-Mirage-Delay.maxpat", import.meta.url), "utf8")).patcher;
const original = JSON.parse(await readFile(new URL("../../source/FFT-Mirage.maxpat", import.meta.url), "utf8")).patcher;
const tapsGen = JSON.parse(await readFile(new URL("../../code/fft.mirage.delay.taps.gendsp", import.meta.url), "utf8")).patcher;
const mixGen = JSON.parse(await readFile(new URL("../../code/fft.mirage.delay.mix.gendsp", import.meta.url), "utf8")).patcher;
const repeatGen = JSON.parse(await readFile(new URL("../../code/fft.mirage.delay.repeat-time.gendsp", import.meta.url), "utf8")).patcher;
const boxes = new Map(p.boxes.map(({ box }) => [box.id, box]));
const lines = p.lines.map(({ patchline }) => patchline);
const edges = (id, port) => lines.filter(l => l.source[0] === id && l.source[1] === port)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map(l => l.destination);
const connected = (source, outlet, dest, inlet = 0) => assert.ok(edges(source, outlet).some(d => d[0] === dest && d[1] === inlet), `${source}:${outlet} -> ${dest}:${inlet}`);
const sizes = [1024, 2048, 4096, 8192];

test("Delay is a separate zero-added-latency stereo device with complete loader metadata", () => {
  assert.equal(devices.find(d => d.name === "FFT Mirage Delay").type, "aaaa");
  assert.equal(p.latency, 0); assert.equal(original.latency, 8192);
  assert.deepEqual(p.project, { ...original.project, name: "FFT Mirage Delay" });
  assert.equal([...boxes.values()].filter(b => b.text?.startsWith("delay~")).length, 0);
  for (let ch = 0; ch < 2; ch++) {
    connected("audio-in", ch, "mixer", 8 + ch);
    connected("mixer", ch, "audio-out", ch);
    connected("audio-in", ch, `buffer-${ch}`);
    assert(!boxes.has(`write-sum-${ch}`), "feedback must not be mixed into raw input storage");
    assert.equal(boxes.get(`buffer-${ch}`).text, "tapin~ 16000.");
    connected("mixer", 4 + ch, `repeat-buffer-${ch}`);
    assert.equal(boxes.get(`repeat-buffer-${ch}`).text, "tapin~ 16000.");
    connected(`repeat-buffer-${ch}`, 0, `repeat-read-${ch}`);
    assert.equal(boxes.get(`repeat-read-${ch}`).text, "tapout~ 250.");
    connected(`repeat-read-${ch}`, 0, "mixer", 10 + ch);
    connected("repeat-time", 0, `repeat-read-${ch}`);
    assert.deepEqual(edges(`repeat-buffer-${ch}`, 0), [[`repeat-read-${ch}`, 0]]);
    assert.deepEqual(edges(`repeat-read-${ch}`, 0), [["mixer", 10 + ch]]);
    assert.deepEqual(edges("mixer", 4 + ch), [[`repeat-buffer-${ch}`, 0]]);
    const rawSources = lines.filter(l => l.destination[0] === `buffer-${ch}`)
      .map(l => l.source[0]).filter(id => id !== "lifecycle-clear");
    assert.deepEqual(rawSources, ["audio-in"], "only fresh input may enter the reverse/FFT path");
  }
});

test("only fresh input passes through stereo reverse reads and a fixed spectral engine", () => {
  for (const [i, size] of sizes.entries()) {
    assert.equal(boxes.get(`engine-${size}`).text, `pfft~ fft.mirage.spectral ${size} 4 0 1 args ${size}`);
    assert.equal(boxes.get(`taps-${size}`).text, "gen~ fft.mirage.delay.taps");
    for (let ch = 0; ch < 2; ch++) {
      const tap = `read-${size}-${ch}`;
      assert.equal(boxes.get(tap).text, "tapout~ 200. 200. 200.");
      connected(`buffer-${ch}`, 0, tap);
      for (let head = 0; head < 3; head++) {
        connected(`taps-${size}`, head, tap, head);
        connected(tap, head, `head-${size}-${ch}-${head}`);
        connected(`taps-${size}`, head + 3, `head-${size}-${ch}-${head}`, 1);
      }
      connected(`head-${size}-${ch}-1`, 0, `reverse-sum-${size}-${ch}`);
      connected(`head-${size}-${ch}-2`, 0, `reverse-sum-${size}-${ch}`, 1);
      connected(`head-${size}-${ch}-0`, 0, `read-sum-${size}-${ch}`);
      connected(`reverse-sum-${size}-${ch}`, 0, `read-sum-${size}-${ch}`, 1);
      connected(`read-sum-${size}-${ch}`, 0, `engine-${size}`, ch);
      assert.deepEqual(edges(`engine-${size}`, ch), [["mixer", i * 2 + ch]]);
    }
  }
});

test("the audio graph is acyclic after removing only native tap shared-memory links", () => {
  const signal = new Set([...boxes.values()].filter(b => /^(plugin~|gen~|pfft~|tapout~|selector~|sig~|[+*]~)/.test(b.text ?? "")).map(b => b.id));
  const graph = new Map([...signal].map(id => [id, lines.filter(l => l.source[0] === id && signal.has(l.destination[0])).map(l => l.destination[0])]));
  const active = new Set(), done = new Set();
  function visit(id) {
    assert(!active.has(id), `instantaneous signal feedback at ${id}`);
    if (done.has(id)) return;
    active.add(id); for (const next of graph.get(id)) visit(next);
    active.delete(id); done.add(id);
  }
  for (const id of signal) visit(id);
  for (let ch = 0; ch < 2; ch++) {
    assert.equal(edges(`buffer-${ch}`, 0).length, 4);
    assert.equal(edges(`repeat-buffer-${ch}`, 0).length, 1);
  }
  // Do not derive repeat time from an audio mixer outlet: any outlet creates
  // an MSP dependency, even if the value carried by that outlet is control.
  const incoming = lines.filter(l => l.destination[0] === "repeat-time").map(l => l.source[0]);
  assert.deepEqual(new Set(incoming), new Set(["size-signal", "lifecycle-reset", ...sizes.map(size => `taps-${size}`)]));
});

// Execute the actual generated message routes and expr equations. This models
// native message ordering, not Max's DSP scheduler or Live's parameter store.
function controls(restored = {}) {
  const values = new Map([...boxes.values()].filter(b => b.parameter_enable === 1)
    .map(b => [b.id, restored[b.id] ?? b.saved_attribute_attributes.valueof.parameter_initial[0]]));
  const sent = [], queue = [], state = new Map(), active = new Map(), signals = new Map();
  const constant = s => Number.isNaN(Number(s)) ? s : Number(s);
  for (const b of boxes.values()) {
    if (b.text?.startsWith("pak ")) state.set(b.id, b.text.split(" ").slice(1).map(Number));
    if (b.text?.startsWith("sig~ ")) signals.set(b.id, Number(b.text.split(" ")[1]));
  }
  state.set("vector-cache", 64); state.set("tempo-gate", 0);
  function emit(id, port, value) { for (const [dest, inlet] of edges(id, port)) receive(dest, inlet, value); }
  function receive(id, inlet, value) {
    const b = boxes.get(id), text = b.text ?? "";
    if (text.startsWith("sig~ ")) { assert.equal(typeof value, "number"); signals.set(id, value); return; }
    if (id.startsWith("taps-")) assert.equal(value, "reset", "tap controls must arrive through real signal inlets");
    if (text.startsWith("gen~") || text.startsWith("pfft~") || text.startsWith("tapin~") || text.startsWith("selector~")) { sent.push([id, inlet, value]); return; }
    if (values.has(id)) {
      if (Array.isArray(value) && value[0] === "active") { active.set(id, value[1]); return; }
      // A bang inverts a live.text toggle. Only outputvalue reads it unchanged.
      if (b.maxclass === "live.text" && value === "bang") values.set(id, 1 - values.get(id));
      else if (value !== "bang" && value !== "outputvalue") values.set(id, value);
      emit(id, 0, values.get(id)); return;
    }
    if (text === "deferlow") queue.push(() => emit(id, 0, value));
    else if (text.startsWith("t ")) {
      const args = text.split(" ").slice(1);
      for (let i = args.length - 1; i >= 0; i--) emit(id, i, args[i] === "b" ? "bang" : Number(value));
    } else if (b.maxclass === "message") emit(id, 0, text.includes(" ") ? text.split(" ").map(constant) : text);
    else if (text.startsWith("prepend ")) emit(id, 0, [...text.slice(8).split(" ").map(constant), ...(Array.isArray(value) ? value : [value])]);
    else if (text.startsWith("pak ")) { const a = state.get(id); if (value !== "bang") a[inlet] = value; emit(id, 0, [...a]); }
    else if (text.startsWith("expr ")) {
      const args = Array.isArray(value) ? value : [value];
      // Do not emulate an undocumented Max function as JavaScript: the old
      // harness's invented choose() let an unverified if() expression pass.
      for (const [, fn] of text.slice(5).matchAll(/\b([a-z]\w*)\s*\(/g)) assert(["pow", "max"].includes(fn), `unsupported Max expr function ${fn}`);
      const code = text.slice(5).replaceAll("\\,", ",").replace(/\$[if](\d+)/g, (_, n) => `args[${n - 1}]`);
      const evaluate = new Function("args", "pow", "max", `return ${code}`);
      emit(id, 0, evaluate(args, Math.pow, Math.max));
    } else if (text === "i 64") { if (value !== "bang") state.set(id, Number(value)); if (inlet === 0) emit(id, 0, state.get(id)); }
    else if (text === "sel 1") { if (value === 1) emit(id, 0, "bang"); }
    else if (text === "gate 1 0") { if (inlet === 0) state.set(id, value); else if (state.get(id)) emit(id, 0, value); }
    else if (text.startsWith("split ")) { if (value >= 1 && value <= 1e12) emit(id, 0, value); }
    else if (text.startsWith("change ")) { if (state.get(id) !== value) { state.set(id, value); emit(id, 0, value); } }
    else if (text === "clip 1. 8000.") emit(id, 0, Math.max(1, Math.min(8000, value)));
    else if (text === "/ 100.") emit(id, 0, value / 100);
    else if (text === "* 0.5") emit(id, 0, value * 0.5);
    else if (text === "+ 1") emit(id, 0, value + 1);
    else if (text === "== 0") emit(id, 0, Number(value === 0));
    else if (text === "!= 0") emit(id, 0, Number(value !== 0));
    else if (text === "& 8") emit(id, 0, value & 8);
    else if (["dspstate~", "plugsync~"].includes(text) || b.maxclass === "spectroscope~") return;
    else throw new Error(`Unmodelled node ${id}: ${text}`);
  }
  return { sent, active, values, signals, emit, edit: (id, value) => receive(id, 0, value),
    tapInputs: size => Array.from({ length: 4 }, (_, port) => {
      const incoming = lines.filter(l => l.destination[0] === `taps-${size}` && l.destination[1] === port && signals.has(l.source[0]));
      assert.equal(incoming.length, 1, `one real control signal for tap ${size} inlet ${port}`);
      return signals.get(incoming[0].source[0]);
    }),
    ready: () => emit("device-ready", 0, "bang"), flush: () => { let count = 0; while (queue.length) { assert(++count < 100, "lifecycle recursion"); queue.shift()(); } },
    tempo: (bpm, rate = 48000, valid = 8) => { emit("dsp-state", 1, rate); emit("host-sync", 8, valid); emit("host-sync", 5, rate * 60 / bpm); } };
}
const lastParam = (g, id, name) => g.sent.filter(s => s[0] === id && Array.isArray(s[2]) && s[2][0] === name).at(-1)?.[2][1];

test("MS and Live samples-per-beat timing follow saved mode, note and dotted/triplet feel", () => {
  const g = controls({ mode: 1, time: 321.5, note: 2, feel: 1 });
  g.tempo(90, 44100); g.ready(); g.flush();
  for (const size of sizes) assert.equal(g.tapInputs(size)[0], 500);
  assert.equal(g.active.get("time"), 0); assert.equal(g.active.get("note"), 1); assert.equal(g.active.get("feel"), 1);
  for (const bpm of [20, 120, 999]) for (let note = 0; note < 6; note++) for (let feel = 0; feel < 3; feel++) {
    g.tempo(bpm); g.edit("note", note); g.edit("feel", feel);
    const expected = Math.max(1, Math.min(8000, 60000 / bpm * 2 ** (note - 3) * [1, 1.5, 2 / 3][feel]));
    assert(Math.abs(g.tapInputs(2048)[0] - expected) < 1e-8);
  }
  g.edit("mode", 0); g.tempo(200);
  assert.equal(g.tapInputs(2048)[0], 321.5);
  assert.equal(g.active.get("time"), 1); assert.equal(g.active.get("note"), 0);
  g.edit("mode", 1); g.edit("note", 3); g.edit("feel", 0); g.tempo(100);
  g.emit("host-sync", 8, 0); g.emit("host-sync", 5, 12000);
  assert.equal(g.tapInputs(2048)[0], 600, "invalid host tempo is ignored");
});

test("MS and SYNC keep their separate values through mode changes and recall", () => {
  const g = controls();
  g.ready(); g.flush();
  g.edit("time", 321.5);
  g.edit("mode", 1);
  g.edit("note", 2);
  g.edit("feel", 1);
  g.edit("mode", 0);
  assert.equal(g.signals.get("time-signal"), 321.5);
  const recalled = controls(Object.fromEntries(g.values));
  recalled.ready(); recalled.flush();
  for (const mode of [0, 1, 0]) {
    recalled.edit("mode", mode);
    assert.deepEqual(["time", "note", "feel"].map(id => recalled.active.get(id)), [1 - mode, mode, mode]);
    assert.deepEqual(["time", "note", "feel"].map(id => recalled.values.get(id)), [321.5, 2, 1]);
    assert.equal(recalled.signals.get("time-signal"), mode ? 375 : 321.5);
  }
});

test("REVERSE replays the saved toggle without inverting it on load, re-enable or DSP restart", () => {
  for (const reverse of [0, 1]) {
    const g = controls({ reverse });
    for (const [id, port, message] of [["device-ready", 0, "bang"], ["device-ready", 1, 1], ["dsp-state", 0, 1]]) {
      g.emit(id, port, message);
      g.flush();
      assert.equal(g.values.get("reverse"), reverse);
      for (const size of sizes) assert.equal(g.tapInputs(size)[1], reverse);
    }
  }
});

test("DISPLAY switches both channel selectors independently of delay and audio controls", () => {
  const g = controls();
  g.ready(); g.flush();
  const signals = new Map(g.signals);
  for (const source of [0, 1, 2, 0]) {
    g.sent.length = 0;
    g.edit("display", source); g.flush();
    assert.deepEqual(g.sent, [["display-select-0", 0, source + 1], ["display-select-1", 0, source + 1]]);
    assert.deepEqual(g.signals, signals);
  }
});

test("lifecycle clears all audio state then restores fixed sizes, actual vector and all saved parameters", () => {
  const restored = { divisions: 6, size: 3, mode: 1, time: 97, note: 1, feel: 2, reverse: 1, feedback: 73, mix: 100, display: 2 };
  const g = controls(restored);
  g.emit("dsp-state", 2, 256); g.emit("dsp-state", 3, 1024); g.sent.length = 0;
  g.ready(); assert.equal(g.sent.length, 0); g.flush();
  const firstRestore = g.sent.findIndex(s => Array.isArray(s[2]));
  assert.equal(firstRestore, 18, "eight native clears and ten Gen resets precede restoration");
  for (const size of sizes) {
    assert(g.sent.some(s => s[0] === `engine-${size}` && s[1] === 0 && s[2] === "clear"));
    assert.equal(lastParam(g, `engine-${size}`, "fftsize"), size);
    assert.equal(lastParam(g, `engine-${size}`, "divisions"), 64);
    assert.deepEqual(g.tapInputs(size), [500 / 4 * 2 / 3, 1, 256, size], "time/reverse/signal vector/fixed FFT length");
  }
  assert.equal(lastParam(g, "mixer", "engine"), 3); assert.equal(lastParam(g, "mixer", "feedback"), 0.73);
  assert.equal(lastParam(g, "mixer", "wet"), 1);
  assert.equal(g.signals.get("size-signal"), 3);
  assert(g.sent.some(s => s[0] === "repeat-time" && s[2] === "reset"));
  for (let ch = 0; ch < 2; ch++) {
    for (const prefix of ["buffer", "repeat-buffer"]) assert(g.sent.some(s => s[0] === `${prefix}-${ch}` && s[2] === "clear"));
  }
  assert(g.sent.some(s => s[0] === "display-select-0" && s[2] === 3));
  assert.deepEqual(Object.fromEntries(g.values), restored);
  for (const [source, port] of [["device-ready", 1], ["dsp-state", 0]]) {
    g.sent.length = 0; g.emit(source, port, 0); g.flush(); assert.equal(g.sent.length, 0);
    g.emit(source, port, 1); g.flush(); assert.equal(g.tapInputs(8192)[2], 256);
    assert.equal(lastParam(g, "mixer", "wet"), 1);
  }
  g.sent.length = 0; g.emit("host-sync", 0, 0); g.flush(); assert.equal(g.sent.length, 0, "transport stop preserves the tail");
});

test("every generated tap port exists in Gen and reaches the corresponding codebox input", () => {
  const genBoxes = tapsGen.boxes.map(({ box }) => box);
  const codebox = genBoxes.find(b => b.maxclass === "codebox");
  assert.equal(codebox.numinlets, 4);
  for (let index = 1; index <= 4; index++) {
    const input = genBoxes.find(b => b.text === `in ${index}`);
    assert(input, `missing native Gen in ${index}; parent numinlets is only metadata`);
    assert(tapsGen.lines.some(({ patchline: l }) => l.source[0] === input.id && l.destination[0] === codebox.id && l.destination[1] === index - 1));
    assert(new RegExp(`\\bin${index}\\b`).test(codebox.code), `codebox must use real inlet ${index}`);
  }
  for (const size of sizes) assert.equal(boxes.get(`taps-${size}`).numinlets, 4);
});

test("UI edits reach shipped Gen equations and change actual time and reverse readheads", () => {
  const g = controls({ mode: 0, time: 250, reverse: 0 }); g.ready(); g.flush();
  const engines = new Map(sizes.map(size => [size, processor("taps", 48000)]));
  function settle(size) {
    const input = g.tapInputs(size); let output;
    for (let sample = 0; sample < 36000; sample++) output = engines.get(size).sample(input);
    return output;
  }
  for (const requested of [250, 500, 1000]) {
    g.edit("time", requested);
    for (const [index, size] of sizes.entries()) {
      g.edit("size", index);
      const output = settle(size);
      assert(Math.abs(output[6] - requested) < 1e-6, "ACTUAL output follows TIME at each selected FFT size");
      assert(Math.abs(output[0] + size / 48 - requested) < 1e-6, "tap + FFT length gives the requested forward time");
      assert.deepEqual(output.slice(3, 6), [1, 0, 0]);
    }
  }
  g.edit("mode", 1); g.edit("note", 3); g.edit("feel", 1); g.tempo(120);
  assert(Math.abs(settle(2048)[6] - 750) < 1e-6, "SYNC dotted quarter at 120 BPM reaches DSP");
  g.edit("reverse", 1);
  const reversed = settle(2048);
  assert.equal(reversed[3], 0); assert(Math.abs(reversed[4] + reversed[5] - 1) < 1e-9);
  assert.notEqual(reversed[1], reversed[2], "two reverse heads read distinct history");
  const next = engines.get(2048).sample(g.tapInputs(2048));
  assert(Math.abs((next[1] - reversed[1]) * 48 - 2) < 1e-6, "reverse tap age advances by two samples per sample");
  g.edit("reverse", 0); assert.deepEqual(settle(2048).slice(3, 6), [1, 0, 0]);
});

test("N and size automation retain fixed pfft instances; ACTUAL and plots track selected signals", () => {
  const g = controls({});
  for (let n = 0; n < 7; n++) { g.edit("divisions", n); for (const size of sizes) assert.equal(lastParam(g, `engine-${size}`, "divisions"), 2 ** n); }
  g.sent.length = 0;
  for (let index = 0; index < 4; index++) {
    g.edit("size", index);
    assert.equal(lastParam(g, "mixer", "engine"), index);
    assert.equal(g.signals.get("size-signal"), index);
    connected(`taps-${sizes[index]}`, 6, "repeat-time", index);
  }
  assert(!g.sent.some(s => s[0].startsWith("engine-")), "size changes do not rebuild or retime pfft~");
  assert(!boxes.has("actual-select"), "ACTUAL must show the same interpolated time used by repeat playback");
  connected("size-signal", 0, "repeat-time", 4);
  connected("repeat-time", 0, "actual-snapshot"); connected("actual-snapshot", 0, "actual-format"); connected("actual-format", 0, "actual-time");
  for (let ch = 0; ch < 2; ch++) {
    connected("audio-in", ch, `display-select-${ch}`, 1);
    connected("mixer", ch + 2, `display-select-${ch}`, 2); connected("mixer", ch, `display-select-${ch}`, 3);
    connected(`display-select-${ch}`, 0, ch ? "spectrogram-r" : "spectrogram-l");
  }
});


test("repeat and mixer ports are real Gen inputs, including the separate stereo repeat return", () => {
  for (const [name, gen, inputs, outputs] of [["mixer", mixGen, 12, 6], ["repeat-time", repeatGen, 5, 1]]) {
    const genBoxes = gen.boxes.map(({ box }) => box), code = genBoxes.find(b => b.maxclass === "codebox");
    assert.equal(boxes.get(name).numinlets, inputs);
    assert.equal(code.numinlets, inputs); assert.equal(code.numoutlets, outputs);
    for (let port = 1; port <= inputs; port++) {
      const input = genBoxes.find(b => b.text === `in ${port}`);
      assert(input, `${name} lacks native Gen in ${port}`);
      assert(gen.lines.some(({ patchline: l }) => l.source[0] === input.id && l.destination[0] === code.id && l.destination[1] === port - 1));
      assert(new RegExp(`\\bin${port}\\b`).test(code.code), `${name} does not use input ${port}`);
    }
  }
  assert(p.dependency_cache.some(d => d.name === "fft.mirage.delay.repeat-time.gendsp"));
});

test("50 percent defaults reach DSP on load and existing saved levels are retained", () => {
  const defaults = controls(); defaults.ready(); defaults.flush();
  for (const [control, parameter] of [["feedback", "feedback"], ["mix", "wet"]]) {
    assert.equal(defaults.values.get(control), 50);
    assert.equal(lastParam(defaults, "mixer", parameter), 0.5);
  }
  const restored = controls({ feedback: 35, mix: 35 }); restored.ready(); restored.flush();
  assert.equal(lastParam(restored, "mixer", "feedback"), 0.35);
  assert.equal(lastParam(restored, "mixer", "wet"), 0.35);
});
