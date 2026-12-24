// Reproducible FFT Mirage routing and device shell. Audio runs in MSP / Gen.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { palette } from "./ui-theme.mjs";
import { createMirageUI, MIRAGE_DEVICE_WIDTH } from "./fft-mirage-ui.mjs";

const check = process.argv.includes("--check");
const sizes = [1024, 2048, 4096, 8192];
const latency = 8192;
function patch(namespace = "box") {
  return { fileversion: 1, appversion: { major: 9, minor: 0, revision: 0, architecture: "x64", modernui: 1 },
    classnamespace: namespace, rect: [30, 60, 1250, 950], default_fontname: "Arial", default_fontsize: 12,
    boxes: [], lines: [] };
}
function object(p, id, text, x, y, ni = 1, no = 1, extra = {}) {
  p.boxes.push({ box: { id, maxclass: "newobj", text, patching_rect: [x, y, Math.max(80, text.length * 6), 22],
    numinlets: ni, numoutlets: no, ...extra } });
}
function wire(p, s, so, d, di = 0, order) {
  p.lines.push({ patchline: { source: [s, so], destination: [d, di], ...(order === undefined ? {} : { order }) } });
}
function dependency(name, folder, type) { return { name, patcherrelativepath: `../${folder}`, type, implicit: 1 }; }
async function save(file, p) {
  const url = new URL(`../${file}`, import.meta.url);
  const text = JSON.stringify({ patcher: p }, null, 2) + "\n";
  if (check) {
    if (await readFile(url, "utf8") !== text) throw new Error(`${file} is stale; run make build`);
  } else { await mkdir(new URL(".", url), { recursive: true }); await writeFile(url, text); }
}

// Keep the readable DSP source synchronized with the embedded Gen codebox.
// The .gendsp scaffold is checked in and can be opened directly in Max.
const kernel = JSON.parse(await readFile(new URL("../code/fft.mirage.kernel.gendsp", import.meta.url), "utf8")).patcher;
const kernelBox = kernel.boxes.find(({ box }) => box.maxclass === "codebox").box;
kernelBox.code = await readFile(new URL("../code/fft.mirage.kernel.genexpr", import.meta.url), "utf8");
await save("code/fft.mirage.kernel.gendsp", kernel);

// Full-spectrum mode makes DC and Nyquist explicit. Two kernels keep stereo
// state independent; #1 is supplied by each pfft~ object's args list.
const spectral = patch();
spectral.description = "FFT Mirage stereo full-spectrum analysis / resynthesis; overlap 4";
for (let channel = 0; channel < 2; channel++) {
  const x = 30 + channel * 560;
  object(spectral, `fft-in-${channel}`, `fftin~ ${channel + 1}`, x, 40, 1, 3);
  object(spectral, `kernel-${channel}`, "gen~ fft.mirage.kernel @fftsize #1", x, 145, 3, 2);
  object(spectral, `fft-out-${channel}`, `fftout~ ${channel + 1}`, x, 250, 2, 0);
  for (let k = 0; k < 3; k++) wire(spectral, `fft-in-${channel}`, k, `kernel-${channel}`, k);
  for (let k = 0; k < 2; k++) wire(spectral, `kernel-${channel}`, k, `fft-out-${channel}`, k);
}
object(spectral, "control", "in 3", 390, 80, 0, 1);
wire(spectral, "control", 0, "kernel-0", 0, 0);
wire(spectral, "control", 0, "kernel-1", 0, 1);
spectral.dependency_cache = [dependency("fft.mirage.kernel.gendsp", "code", "gDSP")];
await save("patchers/fft.mirage.spectral.maxpat", spectral);

// All engines stay warm, and are time-aligned before this mixer. A common
// smoothing coefficient preserves sum(weights)=1 even during rapid automation.
const mixer = patch("dsp.gen");
const code = `Param engine(1, min=0, max=3);
Param wet(0.5, min=0, max=1);
History w0(0);
History w1(1);
History w2(0);
History w3(0);
History wet_state(0.5);
c = 1 - exp(-1 / (0.020 * samplerate));
selected = clamp(floor(engine + 0.5), 0, 3);
a0 = w0 + c * ((selected == 0) - w0);
a1 = w1 + c * ((selected == 1) - w1);
a2 = w2 + c * ((selected == 2) - w2);
a3 = w3 + c * ((selected == 3) - w3);
m = wet_state + c * (clamp(wet, 0, 1) - wet_state);
left = a0 * in1 + a1 * in3 + a2 * in5 + a3 * in7;
right = a0 * in2 + a1 * in4 + a2 * in6 + a3 * in8;
out1 = (1 - m) * in9 + m * left;
out2 = (1 - m) * in10 + m * right;
out3 = left;
out4 = right;
w0 = a0;
w1 = a1;
w2 = a2;
w3 = a3;
wet_state = m;`;
for (let i = 1; i <= 10; i++) object(mixer, `in-${i}`, `in ${i}`, i * 70, 20, 0, 1);
mixer.boxes.push({ box: { id: "mix-code", maxclass: "codebox", code, patching_rect: [20, 80, 950, 420], numinlets: 10, numoutlets: 4 } });
for (let i = 1; i <= 10; i++) wire(mixer, `in-${i}`, 0, "mix-code", i - 1);
for (let i = 1; i <= 4; i++) { object(mixer, `out-${i}`, `out ${i}`, i * 100, 530, 1, 0); wire(mixer, "mix-code", i - 1, `out-${i}`); }
await save("code/fft.mirage.mix.gendsp", mixer);

const p = patch();
Object.assign(p, { openinpresentation: 1, devicewidth: MIRAGE_DEVICE_WIDTH, latency,
  bgcolor: palette.background,
  description: "Stereo FFT spectral compression and alternating frequency mirrors",
  digest: "Compress, mirror and repeat the spectrum; live FFT size switching",
  tags: "FFT Mirage spectral mirror audio effect",
  // Preserve the complete project dictionary emitted by the working devices.
  // Max's AMXD loader deserializes searchpath even when there are no entries;
  // omitting it can reach dictionary_getkeys_ordered with a null dictionary.
  project: { name: "FFT Mirage", version: 1, viewrect: [25, 106, 300, 500],
    autoorganize: 1, hideprojectwindow: 1, showdependencies: 1, autolocalize: 0,
    contents: { patchers: {} }, layout: {}, searchpath: {}, detailsvisible: 0,
    amxdtype: 0x61616161, readonly: 0, devpathtype: 0, devpath: ".",
    sortmode: 0, viewmode: 0, includepackages: 1 } });
const ui = createMirageUI(); p.boxes.push(...ui.boxes); p.parameters = ui.parameters;
object(p, "audio-in", "plugin~", 30, 230, 0, 2);
object(p, "audio-out", "plugout~", 700, 850, 2, 0);
for (let i = 0; i < sizes.length; i++) {
  const size = sizes[i]; const x = 30 + i * 290;
  object(p, `engine-${size}`, `pfft~ fft.mirage.spectral ${size} 4 0 1 args ${size}`, x, 330, 3, 2);
  for (let ch = 0; ch < 2; ch++) {
    wire(p, "audio-in", ch, `engine-${size}`, ch);
    // A zero-delay engine is wired directly; avoid delay~ minimum-delay quirks.
    if (size < latency) {
      object(p, `align-${size}-${ch}`, `delay~ ${latency} ${latency - size}`, x, 375 + ch * 30, 2, 1);
      wire(p, `engine-${size}`, ch, `align-${size}-${ch}`);
      wire(p, `align-${size}-${ch}`, 0, "mixer", i * 2 + ch);
    } else wire(p, `engine-${size}`, ch, "mixer", i * 2 + ch);
  }
}
object(p, "mixer", "gen~ fft.mirage.mix", 500, 610, 10, 4);
for (let ch = 0; ch < 2; ch++) {
  object(p, `dry-${ch}`, `delay~ ${latency} ${latency}`, 30 + ch * 220, 500, 2, 1);
  wire(p, "audio-in", ch, `dry-${ch}`);
  wire(p, `dry-${ch}`, 0, "mixer", 8 + ch);
  wire(p, "mixer", ch, "audio-out", ch);
  object(p, `display-select-${ch}`, "selector~ 3 2", 400 + ch * 300, 710, 4, 1);
  wire(p, `dry-${ch}`, 0, `display-select-${ch}`, 1);
  wire(p, "mixer", 2 + ch, `display-select-${ch}`, 2);
  wire(p, "mixer", ch, `display-select-${ch}`, 3);
  wire(p, `display-select-${ch}`, 0, ch ? "spectrogram-r" : "spectrogram-l");
}
object(p, "n-map", "expr pow(2\\, $i1)", 30, 900, 1, 1);
object(p, "n-message", "prepend divisions", 200, 900, 1, 1);
wire(p, "divisions", 0, "n-map"); wire(p, "n-map", 0, "n-message");
for (let i = 0; i < sizes.length; i++) wire(p, "n-message", 0, `engine-${sizes[i]}`, 2, i);
object(p, "size-message", "prepend engine", 390, 900, 1, 1);
wire(p, "size", 0, "size-message"); wire(p, "size-message", 0, "mixer");
object(p, "mix-scale", "/ 100.", 590, 900, 2, 1);
object(p, "mix-message", "prepend wet", 700, 900, 1, 1);
wire(p, "mix", 0, "mix-scale"); wire(p, "mix-scale", 0, "mix-message"); wire(p, "mix-message", 0, "mixer");
object(p, "display-index", "+ 1", 880, 900, 2, 1);
wire(p, "display", 0, "display-index");
wire(p, "display-index", 0, "display-select-0", 0, 0); wire(p, "display-index", 0, "display-select-1", 0, 1);
object(p, "device-ready", "live.thisdevice", 20, 980, 1, 3);
object(p, "ready-defer", "deferlow", 180, 980, 1, 1);
object(p, "restore-controls", "t b b b b", 300, 980, 1, 4);
wire(p, "device-ready", 0, "ready-defer"); wire(p, "ready-defer", 0, "lifecycle");
["divisions", "size", "mix", "display"].forEach((id, i) => wire(p, "restore-controls", 3 - i, id));
object(p, "dsp-state", "dspstate~", 500, 980, 1, 3);
object(p, "nyquist", "* 0.5", 650, 980, 2, 1);
object(p, "domain", "prepend domain 0.", 780, 980, 1, 1);
wire(p, "ready-defer", 0, "dsp-state"); wire(p, "dsp-state", 1, "nyquist"); wire(p, "nyquist", 0, "domain");
wire(p, "domain", 0, "spectrogram-l", 0, 0); wire(p, "domain", 0, "spectrogram-r", 0, 1);
// Host suspension can leave stale audio in all three kinds of storage. Clear
// native FFT/delay buffers and reset Gen histories before replaying saved UI.
// Transport stop deliberately keeps the finite tail; it is not a lifecycle reset.
object(p, "lifecycle", "t b b", 20, 1040, 1, 2);
object(p, "reset-buffers", "t b b", 180, 1040, 1, 2);
object(p, "lifecycle-clear", "clear", 340, 1040, 2, 1, { maxclass: "message" });
object(p, "lifecycle-reset", "reset", 450, 1040, 2, 1, { maxclass: "message" });
wire(p, "lifecycle", 1, "reset-buffers"); wire(p, "lifecycle", 0, "restore-controls");
wire(p, "reset-buffers", 1, "lifecycle-clear"); wire(p, "reset-buffers", 0, "lifecycle-reset");
for (let i = 0; i < sizes.length; i++) {
  wire(p, "lifecycle-clear", 0, `engine-${sizes[i]}`, 0, i);
  wire(p, "lifecycle-reset", 0, `engine-${sizes[i]}`, 2, i);
}
wire(p, "lifecycle-reset", 0, "mixer", 0, 4);
const delays = p.boxes.filter(({ box }) => box.text?.startsWith("delay~"));
delays.forEach(({ box }, i) => wire(p, "lifecycle-clear", 0, box.id, 0, 4 + i));
object(p, "enabled", "sel 1", 600, 1040, 2, 2);
object(p, "dsp-started", "sel 1", 700, 1040, 2, 2);
object(p, "lifecycle-defer", "deferlow", 820, 1040, 1, 1);
wire(p, "device-ready", 1, "enabled"); wire(p, "dsp-state", 0, "dsp-started");
wire(p, "enabled", 0, "lifecycle-defer"); wire(p, "dsp-started", 0, "lifecycle-defer");
wire(p, "lifecycle-defer", 0, "lifecycle");
p.dependency_cache = [dependency("fft.mirage.spectral.maxpat", "patchers", "JSON"),
  dependency("fft.mirage.kernel.gendsp", "code", "gDSP"), dependency("fft.mirage.mix.gendsp", "code", "gDSP")];
await save("source/FFT-Mirage.maxpat", p);
console.log(check ? "FFT Mirage routing and UI match their generators." : "Built FFT Mirage routing and UI.");
