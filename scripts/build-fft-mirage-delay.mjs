// FFT Mirage Delay: reproducible native MSP routing; no JavaScript audio path.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { palette } from "./ui-theme.mjs";
import { createMirageDelayUI, MIRAGE_DELAY_DEVICE_WIDTH } from "./fft-mirage-delay-ui.mjs";

const check = process.argv.includes("--check");
const sizes = [1024, 2048, 4096, 8192];
function patch(namespace = "box") {
  return { fileversion: 1, appversion: { major: 9, minor: 0, revision: 0, architecture: "x64", modernui: 1 },
    classnamespace: namespace, rect: [30, 60, 1400, 1000], default_fontname: "Arial", default_fontsize: 12,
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
  const contents = JSON.stringify({ patcher: p }, null, 2) + "\n";
  if (check) {
    if (await readFile(url, "utf8") !== contents) throw new Error(`${file} is stale; run make build`);
  } else { await mkdir(new URL(".", url), { recursive: true }); await writeFile(url, contents); }
}

for (const [name, inputs, outputs] of [["taps", 4, 7], ["mix", 12, 6], ["repeat-time", 5, 1]]) {
  const g = patch("dsp.gen");
  const code = await readFile(new URL(`../code/fft.mirage.delay.${name}.genexpr`, import.meta.url), "utf8");
  g.boxes.push({ box: { id: "code", maxclass: "codebox", code, numinlets: inputs, numoutlets: outputs,
    patching_rect: [20, 80, 1100, 550] } });
  for (let i = 1; i <= inputs; i++) {
    object(g, `in-${i}`, `in ${i}`, i * 90, 20, 0, 1); wire(g, `in-${i}`, 0, "code", i - 1);
  }
  for (let i = 1; i <= outputs; i++) {
    object(g, `out-${i}`, `out ${i}`, i * 120, 660, 1, 0); wire(g, "code", i - 1, `out-${i}`);
  }
  await save(`code/fft.mirage.delay.${name}.gendsp`, g);
}

const p = patch();
Object.assign(p, { openinpresentation: 1, devicewidth: MIRAGE_DELAY_DEVICE_WIDTH, latency: 0,
  bgcolor: palette.background, description: "Stereo delay with one-time FFT Mirage and reverse processing, followed by plain repeats",
  digest: "Direct dry path; spectral echoes with millisecond or Live tempo timing", tags: "FFT Mirage Delay reverse spectral audio effect",
  // Keep the complete project shape proven to load in Live. Empty dictionaries
  // are required by Max's AMXD project loader, including searchpath.
  project: { name: "FFT Mirage Delay", version: 1, viewrect: [25, 106, 300, 500],
    autoorganize: 1, hideprojectwindow: 1, showdependencies: 1, autolocalize: 0,
    contents: { patchers: {} }, layout: {}, searchpath: {}, detailsvisible: 0,
    amxdtype: 0x61616161, readonly: 0, devpathtype: 0, devpath: ".",
    sortmode: 0, viewmode: 0, includepackages: 1 } });
const ui = createMirageDelayUI(); p.boxes.push(...ui.boxes); p.parameters = ui.parameters;
object(p, "audio-in", "plugin~", 30, 230, 0, 2);
object(p, "audio-out", "plugout~", 1000, 890, 2, 0);
object(p, "mixer", "gen~ fft.mirage.delay.mix", 650, 790, 12, 6);
object(p, "repeat-time", "gen~ fft.mirage.delay.repeat-time", 30, 840, 5, 1);

for (let ch = 0; ch < 2; ch++) {
  // Raw input alone feeds the reverse/FFT path. Processed repeats have their
  // own forward-only storage and never undergo either transformation again.
  object(p, `buffer-${ch}`, "tapin~ 16000.", 30 + ch * 200, 315, 1, 1);
  wire(p, "audio-in", ch, `buffer-${ch}`);
  object(p, `repeat-buffer-${ch}`, "tapin~ 16000.", 470 + ch * 250, 275, 1, 1);
  object(p, `repeat-read-${ch}`, "tapout~ 250.", 470 + ch * 250, 315, 1, 1);
  wire(p, "mixer", 4 + ch, `repeat-buffer-${ch}`);
  // tapin~ -> tapout~ is a shared-memory link, not an audio dependency;
  // this native delay pair breaks the MSP feedback graph. Time comes from
  // an independent control-only Gen so the tap's control adds no cycle.
  wire(p, `repeat-buffer-${ch}`, 0, `repeat-read-${ch}`);
  wire(p, "repeat-time", 0, `repeat-read-${ch}`);
  wire(p, `repeat-read-${ch}`, 0, "mixer", 10 + ch);
  wire(p, "audio-in", ch, "mixer", 8 + ch);
  wire(p, "mixer", ch, "audio-out", ch);
  object(p, `display-select-${ch}`, "selector~ 3 2", 600 + ch * 320, 860, 4, 1);
  wire(p, "audio-in", ch, `display-select-${ch}`, 1);
  wire(p, "mixer", 2 + ch, `display-select-${ch}`, 2);
  wire(p, "mixer", ch, `display-select-${ch}`, 3);
  wire(p, `display-select-${ch}`, 0, ch ? "spectrogram-r" : "spectrogram-l");
}
for (const [i, size] of sizes.entries()) {
  const x = 20 + i * 340;
  // Real Gen in 1..4 operators define these ports. JSON numinlets alone
  // cannot create them. Carry time, reverse, vector and FFT length as signals
  // so the controller cannot silently retain its old Param defaults.
  object(p, `taps-${size}`, "gen~ fft.mirage.delay.taps", x, 390, 4, 7);
  object(p, `fft-length-${size}`, `sig~ ${size}`, x, 350, 1, 1);
  wire(p, `fft-length-${size}`, 0, `taps-${size}`, 3);
  object(p, `engine-${size}`, `pfft~ fft.mirage.spectral ${size} 4 0 1 args ${size}`, x, 730, 3, 2);
  wire(p, `taps-${size}`, 6, "repeat-time", i);
  for (let ch = 0; ch < 2; ch++) {
    const tap = `read-${size}-${ch}`;
    object(p, tap, "tapout~ 200. 200. 200.", x + ch * 160, 445, 3, 3);
    wire(p, `buffer-${ch}`, 0, tap);
    for (let head = 0; head < 3; head++) {
      const gain = `head-${size}-${ch}-${head}`;
      wire(p, `taps-${size}`, head, tap, head);
      object(p, gain, "*~", x + ch * 160, 485 + head * 35, 2, 1);
      wire(p, tap, head, gain); wire(p, `taps-${size}`, 3 + head, gain, 1);
    }
    object(p, `reverse-sum-${size}-${ch}`, "+~", x + ch * 160, 605, 2, 1);
    object(p, `read-sum-${size}-${ch}`, "+~", x + ch * 160, 645, 2, 1);
    wire(p, `head-${size}-${ch}-1`, 0, `reverse-sum-${size}-${ch}`);
    wire(p, `head-${size}-${ch}-2`, 0, `reverse-sum-${size}-${ch}`, 1);
    wire(p, `head-${size}-${ch}-0`, 0, `read-sum-${size}-${ch}`);
    wire(p, `reverse-sum-${size}-${ch}`, 0, `read-sum-${size}-${ch}`, 1);
    wire(p, `read-sum-${size}-${ch}`, 0, `engine-${size}`, ch);
    wire(p, `engine-${size}`, ch, "mixer", i * 2 + ch);
  }
}

object(p, "n-map", "expr pow(2\\, $i1)", 20, 950);
object(p, "n-message", "prepend divisions", 190, 950);
wire(p, "divisions", 0, "n-map"); wire(p, "n-map", 0, "n-message");
object(p, "size-message", "prepend engine", 370, 950);
wire(p, "size", 0, "size-message"); wire(p, "size-message", 0, "mixer");
object(p, "size-signal", "sig~ 1", 540, 950);
wire(p, "size", 0, "size-signal"); wire(p, "size-signal", 0, "repeat-time", 4);
object(p, "reverse-signal", "sig~ 0", 660, 950);
wire(p, "reverse", 0, "reverse-signal");
for (const [id, param] of [["mix", "wet"], ["feedback", "feedback"]]) {
  object(p, `${id}-scale`, "/ 100.", 840, id === "mix" ? 950 : 990, 2, 1);
  object(p, `${id}-message`, `prepend ${param}`, 970, id === "mix" ? 950 : 990);
  wire(p, id, 0, `${id}-scale`); wire(p, `${id}-scale`, 0, `${id}-message`); wire(p, `${id}-message`, 0, "mixer");
}
object(p, "display-index", "+ 1", 1150, 950, 2, 1);
wire(p, "display", 0, "display-index");
for (let ch = 0; ch < 2; ch++) wire(p, "display-index", 0, `display-select-${ch}`, 0, ch);

// The host supplies SAMPLES per quarter-note, not BPM. Convert using the
// actual DSP sample rate before applying note length and dotted/triplet feel.
object(p, "host-sync", "plugsync~", 20, 1040, 1, 9);
object(p, "tempo-valid-bit", "& 8", 180, 1040, 2, 1);
object(p, "tempo-valid", "!= 0", 290, 1040, 2, 1);
object(p, "tempo-positive", "split 1. 1.e+12", 410, 1040, 3, 2);
object(p, "tempo-gate", "gate 1 0", 590, 1040, 2, 1);
wire(p, "host-sync", 8, "tempo-valid-bit"); wire(p, "tempo-valid-bit", 0, "tempo-valid");
wire(p, "tempo-valid", 0, "tempo-gate"); wire(p, "host-sync", 5, "tempo-positive");
wire(p, "tempo-positive", 0, "tempo-gate", 1);
object(p, "beat-pack", "pak 24000. 48000.", 20, 1090, 2, 1);
object(p, "beat-ms", "expr 1000. * $f1 / max(1.\\, $f2)", 240, 1090, 2, 1);
object(p, "beat-change", "change 0.", 640, 1090);
wire(p, "tempo-gate", 0, "beat-pack"); wire(p, "beat-pack", 0, "beat-ms"); wire(p, "beat-ms", 0, "beat-change");
object(p, "timing-pack", "pak 0 250. 3 0 500.", 20, 1140, 5, 1);
// Use Max expr's documented arithmetic/comparison functions. Do not assume
// another expression language's if(condition, yes, no) function exists here.
object(p, "timing-ms", "expr ($i1 == 0) * $f2 + ($i1 != 0) * $f5 * pow(2.\\, $i3 - 3) * (($i4 == 0) + 1.5 * ($i4 == 1) + (2./3.) * ($i4 == 2))", 250, 1140, 5, 1);
for (const [i, id] of ["mode", "time", "note", "feel"].entries()) wire(p, id, 0, "timing-pack", i);
wire(p, "beat-change", 0, "timing-pack", 4); wire(p, "timing-pack", 0, "timing-ms");
object(p, "time-clip", "clip 1. 8000.", 20, 1190, 3, 1);
object(p, "time-signal", "sig~ 250.", 200, 1190);
wire(p, "timing-ms", 0, "time-clip"); wire(p, "time-clip", 0, "time-signal");
object(p, "ms-active", "== 0", 440, 1190, 2, 1);
object(p, "ms-active-message", "prepend active", 550, 1190);
object(p, "sync-active-message", "prepend active", 740, 1190);
wire(p, "mode", 0, "ms-active"); wire(p, "ms-active", 0, "ms-active-message"); wire(p, "ms-active-message", 0, "time");
wire(p, "mode", 0, "sync-active-message"); wire(p, "sync-active-message", 0, "note", 0, 0); wire(p, "sync-active-message", 0, "feel", 0, 1);
object(p, "actual-snapshot", "snapshot~ 100", 950, 1190, 2, 1);
object(p, "actual-format", "sprintf set %.1f ms", 1110, 1190);
wire(p, "repeat-time", 0, "actual-snapshot"); wire(p, "actual-snapshot", 0, "actual-format"); wire(p, "actual-format", 0, "actual-time");

object(p, "device-ready", "live.thisdevice", 20, 1260, 1, 3);
object(p, "ready-defer", "deferlow", 190, 1260);
object(p, "ready-order", "t b b b", 310, 1260, 1, 3);
object(p, "dsp-state", "dspstate~", 460, 1260, 1, 4);
wire(p, "device-ready", 0, "ready-defer"); wire(p, "ready-defer", 0, "ready-order");
wire(p, "ready-order", 2, "dsp-state"); wire(p, "ready-order", 1, "host-sync"); wire(p, "ready-order", 0, "lifecycle");
object(p, "nyquist", "* 0.5", 620, 1260, 2, 1);
object(p, "domain", "prepend domain 0.", 770, 1260);
wire(p, "dsp-state", 1, "nyquist"); wire(p, "nyquist", 0, "domain");
wire(p, "dsp-state", 1, "beat-pack", 1);
wire(p, "domain", 0, "spectrogram-l", 0, 0); wire(p, "domain", 0, "spectrogram-r", 0, 1);
object(p, "vector-order", "t i i", 1000, 1260, 1, 2);
object(p, "vector-cache", "i 64", 1130, 1260, 2, 1);
object(p, "vector-signal", "sig~ 64", 1000, 1310);
wire(p, "dsp-state", 2, "vector-order"); wire(p, "vector-order", 1, "vector-cache", 1);
wire(p, "vector-order", 0, "vector-signal"); wire(p, "vector-cache", 0, "vector-signal");

// Clear native storage and Gen histories before replaying parameters. FFT
// sizes are fixed constructors; explicitly replay their kernel parameters
// after reset. Tap lengths arrive on constant signal inputs. Banging the
// cached vector avoids a DSP-state feedback loop.
object(p, "lifecycle", "t b b b b", 20, 1350, 1, 4);
object(p, "reset-buffers", "t b b", 190, 1350, 1, 2);
object(p, "lifecycle-clear", "clear", 340, 1350, 2, 1, { maxclass: "message" });
object(p, "lifecycle-reset", "reset", 450, 1350, 2, 1, { maxclass: "message" });
object(p, "restore-sizes", "t b b b b", 590, 1350, 1, 4);
const controls = ["divisions", "size", "mode", "time", "note", "feel", "reverse", "feedback", "mix", "display"];
object(p, "restore-controls", `t ${controls.map(() => "b").join(" ")}`, 20, 1410, 1, controls.length);
wire(p, "lifecycle", 3, "reset-buffers"); wire(p, "lifecycle", 2, "restore-sizes");
wire(p, "lifecycle", 1, "vector-cache"); wire(p, "lifecycle", 0, "restore-controls");
wire(p, "reset-buffers", 1, "lifecycle-clear"); wire(p, "reset-buffers", 0, "lifecycle-reset");
// A bang would invert the live.text toggle on each recall or DSP restart.
// https://docs.cycling74.com/reference/live.text/#outputvalue
object(p, "restore-reverse", "outputvalue", 220, 1410, 2, 1, { maxclass: "message" });
controls.forEach((id, i) => wire(p, "restore-controls", controls.length - 1 - i,
  id === "reverse" ? "restore-reverse" : id));
wire(p, "restore-reverse", 0, "reverse");
for (const [i, size] of sizes.entries()) {
  wire(p, "n-message", 0, `engine-${size}`, 2, i);
  for (const [port, id] of ["time-signal", "reverse-signal", "vector-signal"].entries()) wire(p, id, 0, `taps-${size}`, port, i);
  wire(p, "lifecycle-clear", 0, `engine-${size}`, 0, i);
  wire(p, "lifecycle-reset", 0, `engine-${size}`, 2, i);
  wire(p, "lifecycle-reset", 0, `taps-${size}`, 0, i + 4);
  object(p, `restore-size-${size}`, `fftsize ${size}`, 380 + i * 220, 1410, 2, 1, { maxclass: "message" });
  wire(p, "restore-sizes", 3 - i, `restore-size-${size}`);
  wire(p, `restore-size-${size}`, 0, `engine-${size}`, 2);
}
wire(p, "lifecycle-reset", 0, "mixer", 0, 8);
wire(p, "lifecycle-reset", 0, "repeat-time", 0, 9);
for (let ch = 0; ch < 2; ch++) wire(p, "lifecycle-clear", 0, `buffer-${ch}`, 0, ch + 4);
for (let ch = 0; ch < 2; ch++) wire(p, "lifecycle-clear", 0, `repeat-buffer-${ch}`, 0, ch + 6);
object(p, "enabled", "sel 1", 20, 1480, 2, 2);
object(p, "dsp-started", "sel 1", 160, 1480, 2, 2);
object(p, "lifecycle-defer", "deferlow", 300, 1480);
wire(p, "device-ready", 1, "enabled"); wire(p, "dsp-state", 0, "dsp-started");
wire(p, "enabled", 0, "lifecycle-defer"); wire(p, "dsp-started", 0, "lifecycle-defer"); wire(p, "lifecycle-defer", 0, "lifecycle");
// Transport stop does not clear the delay: live playing and finite tails work
// with the transport stopped, and tempo updates remain connected.
p.dependency_cache = [dependency("fft.mirage.spectral.maxpat", "patchers", "JSON"),
  dependency("fft.mirage.kernel.gendsp", "code", "gDSP"), dependency("fft.mirage.delay.taps.gendsp", "code", "gDSP"),
  dependency("fft.mirage.delay.mix.gendsp", "code", "gDSP"), dependency("fft.mirage.delay.repeat-time.gendsp", "code", "gDSP")];
await save("source/FFT-Mirage-Delay.maxpat", p);
console.log(check ? "FFT Mirage Delay routing and UI match their generators." : "Built FFT Mirage Delay routing and UI.");
