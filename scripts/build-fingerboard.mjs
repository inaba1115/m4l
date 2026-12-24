// Fingerboard shell: native Live parameters own settings; the display is passive.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, midiLabel, midiSlider, palette as C } from "./ui-theme.mjs";

const check = process.argv.includes("--check");
const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1400, 1050], devicewidth: 1090,
  description: "Guitar and bass fingerboard with scale colors and octave-specific MIDI note highlights",
  digest: "Explore scales and tunings while MIDI passes through unchanged",
  tags: "MIDI guitar bass fingerboard fretboard scale tuning visualizer",
  boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "Fingerboard" },
  dependency_cache: [
    { name: "fingerboard.ui.js", patcherrelativepath: "../jsui", type: "TEXT", implicit: 1 },
    { name: "fingerboard.controls.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
    { name: "fingerboard.midi.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
  ],
};
const scales = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"];
const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const noteNames = Array.from({ length: 128 }, (_, midi) => `${notes[midi % 12]}${Math.floor(midi / 12) - 2}`);
const defaultTuning = [64, 59, 55, 50, 45, 40, 35, 30];
const presets = ["8 String Guitar", "7 String Guitar", "6 String Guitar", "5 String Bass", "4 String Bass"];
p.bgcolor = C.background;
function box(id, maxclass, rect, properties = {}) {
  p.boxes.push({ box: { id, maxclass, patching_rect: rect, numinlets: 1, numoutlets: 0, ...properties } });
}
function ui(id, maxclass, rect, properties = {}) {
  box(id, maxclass, rect, { presentation: 1, presentation_rect: rect, ...properties });
}
function label(id, text, rect, properties = {}) {
  ui(id, "comment", rect, { text, ...midiLabel, ...font.label, ...properties });
}
function obj(id, text, x, y, ni = 1, no = 1) {
  box(id, "newobj", [x, y, Math.max(85, text.length * 6), 22], { text, numinlets: ni, numoutlets: no });
}
function wire(s, so, d, di = 0, order) {
  p.lines.push({ patchline: { source: [s, so], destination: [d, di], ...(order === undefined ? {} : { order }) } });
}
function msg(id, text, x, y) {
  box(id, "message", [x, y, Math.max(110, text.length * 7), 22], { text, numinlets: 2, numoutlets: 1 });
}
const controls = [];
function parameter({ id, rect, long, short, min = 0, max, initial, enumValues, annotation, properties = {} }) {
  // Native number boxes support named enums with the same vertical-drag
  // gesture as Strings/Last Fret. Preserve enum indices and parameter identity.
  const named = Boolean(enumValues);
  ui(id, "live.numbox", rect, {
    numoutlets: 2, outlettype: ["", "float"],
    parameter_enable: 1, parameter_mappable: 1, varname: `Fingerboard_${id.replaceAll("-", "_")}`,
    active: 1, appearance: 0, ...font.value, fontname: font.family,
    activebgcolor: C.surface, textcolor: C.text, bordercolor: C.border, focusbordercolor: C.accent,
    activeslidercolor: midiSlider,
    saved_attribute_attributes: { valueof: {
      parameter_longname: long, parameter_shortname: short, parameter_mmin: min, parameter_mmax: max,
      parameter_initial: [initial], parameter_initial_enable: 1, parameter_type: named ? 2 : 1,
      parameter_unitstyle: 0, parameter_defer: 1, ...(named ? { parameter_enum: enumValues } : {}),
    } }, ...properties, annotation,
  });
  p.parameters[id] = [long, short, 0];
  controls.push(id);
}
// The canvas paints its own background. Keep the header panel outside its
// bounds so two opaque objects in the background layer cannot obscure it.
const headerHeight = 36;
ui("background", "panel", [0, 0, p.devicewidth, headerHeight], { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.background });
ui("fingerboard", "jsui", [0, headerHeight, p.devicewidth, layout.panelHeight - headerHeight], { filename: "fingerboard.ui.js", varname: "Fingerboard_Display",
  numinlets: 1, numoutlets: 0, outlettype: [], parameter_enable: 0, border: 0, ignoreclick: 1, background: 1,
  annotation: "String 1 is at the top. Fret 0 is open. Cyan marks roots and darker cyan marks scale tones. Held MIDI notes light every matching pitch and octave." });
label("title", "FINGERBOARD", [layout.margin, (headerHeight - layout.buttonHeight) / 2, 132, layout.buttonHeight], { ...font.title, textcolor: C.text });
// Inline labels leave the full eight-row canvas available at every string count.
const strip = {};
for (const [id, text, x, labelWidth, width] of [
  ["strings", "STRINGS", 160, 52, 40], ["frets", "LAST FRET", 264, 64, 44],
  ["root", "ROOT", 392, 36, 48], ["scale", "SCALE", 488, 40, 104],
  ["preset", "TUNING PRESET", 652, 92, 128],
]) {
  label(`${id}-label`, text, [x, 11, labelWidth, 16]);
  strip[id] = [x + labelWidth + layout.grid, 8, width, layout.fieldHeight.compact];
}
parameter({ id: "strings", rect: strip.strings, long: "Strings", short: "Strings", min: 1, max: 8, initial: 6,
  annotation: "Show 1-8 strings. String 1 stays at the top; hidden lower-string tunings are retained." });
parameter({ id: "frets", rect: strip.frets, long: "Last Fret", short: "Frets", min: 12, max: 24, initial: 15,
  annotation: "Show frets 0 through this number, inclusive. Open strings are always visible." });
parameter({ id: "root", rect: strip.root, long: "Root", short: "Root", max: 11, initial: 0, enumValues: notes,
  annotation: "Drag up/down to choose the root pitch class. Shift-drag for finer control. Changes scale colors only, not MIDI." });
parameter({ id: "scale", rect: strip.scale, long: "Scale", short: "Scale", max: 7, initial: 0, enumValues: scales,
  annotation: "Drag up/down to choose a named scale. Shift-drag for finer control. Minor is natural minor; Pentatonic is major; Diminished is half-whole." });
// umenu stores its item list independently of Live parameter mode. live.menu
// uses a parameter enum and is unsuitable for this non-parameter action menu.
// Derived selection uses silent set; recall never reapplies a tuning preset.
ui("preset", "umenu", strip.preset, {
  varname: "Fingerboard_Preset", numoutlets: 3, outlettype: ["int", "", ""],
  parameter_enable: 0, parameter_mappable: 0, ...font.value, fontname: font.family,
  menumode: 0, arrow: 1, allowdrag: 0, autopopulate: 0, applycolors: 1,
  items: presets.flatMap((value, i) => i ? [",", value] : [value]),
  bgfillcolor: C.surface, textcolor: C.text, color: C.accent, elementcolor: C.secondary,
  annotation: "Apply a guitar or bass tuning. Custom means the active strings do not match any preset.",
});
// Cover only the closed menu text for unmatched tunings. Keep the arrow
// exposed and pass clicks anywhere on the status through to the menu.
const [px, py, pw, ph] = strip.preset;
label("preset-custom", "Custom", [px + 2, py + 2, pw - 22, ph - 4], {
  varname: "Fingerboard_Custom", hidden: 1, ignoreclick: 1, ...font.value,
  bgcolor: C.surface, textcolor: C.text,
});
// Match the fills and outline drawn by fingerboard.ui.js. Keep the
// markers in front of the header background and outside the preset menu.
const legendText = { ...font.help, textcolor: C.muted };
const centerY = py + ph / 2;
const markerSize = 8;
let legendX = px + pw + layout.sectionGap;
for (const [id, text, width, fill] of [
  ["root", "Root", 26, [0.08, 0.41, 0.45, 1]],
  ["scale", "Scale", 30, [0.085, 0.25, 0.28, 1]],
  ["held", "Held", 26, C.background],
]) {
  ui(`legend-${id}-marker`, "panel", [legendX, centerY - markerSize / 2, markerSize, markerSize], {
    background: 0, ignoreclick: 1, rounded: 0, bgcolor: fill,
    border: id === "held" ? 1 : 0, bordercolor: C.highlight,
  });
  legendX += markerSize + 2;
  label(`legend-${id}`, text, [legendX, centerY - 8, width, 16], legendText);
  legendX += width + layout.grid;
}
label("octave-label", "MIDI 60 = C3", [legendX, centerY - 8, p.devicewidth - layout.margin - legendX, 16],
  { ...legendText, textjustification: 2 });

// Keep these dimensions in sync with the passive grid in fingerboard.ui.js.
const tuningX = 28, tuningWidth = 56, fretHeader = 16, rowHeight = 14;
label("tuning-label", "TUNING", [tuningX, headerHeight, tuningWidth, fretHeader]);
for (let slot = 0; slot < 8; slot++) {
  const y = headerHeight + fretHeader + slot * rowHeight;
  parameter({ id: `tuning-${slot + 1}`, rect: [tuningX, y, tuningWidth, rowHeight],
    long: `String ${slot + 1} Tuning`, short: `String ${slot + 1}`, max: 127, initial: defaultTuning[slot], enumValues: noteNames,
    properties: { fontsize: font.axis.max, hidden: slot >= 6 ? 1 : 0 },
    annotation: `Drag up/down to tune string ${slot + 1}; Shift-drag for finer control. Sharp-only note names, C3 = MIDI 60. Hidden strings retain their tuning.` });
}
obj("controls", "js fingerboard.controls.js", 20, 230, 1, 3);
obj("view-patcher", "thispatcher", 1060, 680, 1, 2);
wire("controls", 0, "fingerboard");
wire("controls", 2, "view-patcher");
for (const [id, selector, index] of [["strings", "string_count", 0], ["frets", "fret_count", 1],
  ["root", "root", 2], ["scale", "scale", 3]]) {
  obj(`${id}-message`, `prepend ${selector}`, 20 + index * 225, 290);
  wire(id, 0, `${id}-message`); wire(`${id}-message`, 0, "controls");
}
// Preserve the coordinator protocol used by older Sets. Its indices 1–5
// select real presets, while 0 reports an unmatched tuning.
obj("preset-id", "+ 1", 920, 250, 2);
obj("preset-message", "prepend choose_preset", 920, 290);
wire("preset", 0, "preset-id");
wire("preset-id", 0, "preset-message");
wire("preset-message", 0, "controls");
for (let slot = 0; slot < 8; slot++) {
  obj(`tuning-${slot + 1}-message`, `prepend tuning ${slot}`, 20 + (slot % 4) * 225, 345 + Math.floor(slot / 4) * 45);
  wire(`tuning-${slot + 1}`, 0, `tuning-${slot + 1}-message`);
  wire(`tuning-${slot + 1}-message`, 0, "controls");
}
const targets = ["strings", ...Array.from({ length: 8 }, (_, slot) => `tuning-${slot + 1}`)];
obj("parameter-writes", `route ${targets.join(" ")} preset`, 20, 445, 1, targets.length + 2);
wire("controls", 1, "parameter-writes");
targets.forEach((id, index) => wire("parameter-writes", index, id));

// Custom changes only the readout. For a match, silently select the
// zero-based menu item before revealing it. Neither path applies a tuning.
obj("preset-match", "sel 0", 870, 495, 2, 2);
msg("custom-show", "hidden 0", 750, 540);
msg("custom-hide", "hidden 1", 990, 540);
obj("preset-index", "- 1", 870, 540, 2);
obj("preset-set", "prepend set", 870, 585);
wire("parameter-writes", targets.length, "preset-match");
wire("preset-match", 0, "custom-show");
wire("preset-match", 1, "preset-index", 0, 0);
wire("preset-index", 0, "preset-set");
wire("preset-set", 0, "preset");
wire("preset-match", 1, "custom-hide", 0, 1);
wire("custom-show", 0, "preset-custom");
wire("custom-hide", 0, "preset-custom");
p.parameters.parameterbanks = {
  0: { index: 0, name: "Fingerboard", parameters: ["strings", "frets", "root", "scale", "-", "-", "-", "-"] },
  1: { index: 1, name: "Tuning", parameters: Array.from({ length: 8 }, (_, slot) => `tuning-${slot + 1}`) },
};
p.parameters.inherited_shortname = 1;

obj("midi-in", "midiin", 20, 525);
obj("midi-out", "midiout", 20, 580, 1, 0);
obj("monitor", "js fingerboard.midi.js", 240, 580);
obj("display-defer", "deferlow", 240, 620);
// Forward the original byte first. Observer/settings cannot feed midiout.
wire("midi-in", 0, "midi-out", 0, 0); wire("midi-in", 0, "monitor", 0, 1);
wire("monitor", 0, "display-defer"); wire("display-defer", 0, "fingerboard");

obj("device-ready", "live.thisdevice", 20, 720, 1, 3);
obj("ready-defer", "deferlow", 20, 760);
obj("init-order", "t b b b b", 20, 800, 1, 4);
wire("device-ready", 0, "ready-defer"); wire("ready-defer", 0, "init-order");
msg("reset-message", "reset", 240, 720);
wire("init-order", 3, "reset-message"); wire("reset-message", 0, "monitor");
// Replay all native saved values, including hidden strings, with no init or
// preset action. Any recall order converges to the host's saved parameters.
msg("recall-values", "outputvalue", 400, 720);
msg("custom-front", "script bringtofront Fingerboard_Custom", 1060, 635);
wire("init-order", 2, "custom-front", 0, 0);
wire("custom-front", 0, "view-patcher");
wire("init-order", 2, "recall-values", 0, 1);
controls.forEach((id, index) => wire("recall-values", 0, id, 0, index));
obj("device-path", "live.path this_device", 570, 720, 1, 3);
obj("active-observer", "live.observer is_active", 570, 760, 2, 2);
obj("active-message", "prepend active", 570, 800);
wire("init-order", 1, "device-path"); wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message"); wire("active-message", 0, "monitor");
obj("local-disable", "sel 0", 800, 720, 1, 2);
msg("local-inactive", "0", 800, 760);
wire("device-ready", 1, "local-disable"); wire("local-disable", 0, "local-inactive"); wire("local-inactive", 0, "active-message");
obj("song-path", "live.path live_set", 1030, 720, 1, 3);
obj("transport-observer", "live.observer is_playing", 1030, 760, 2, 2);
obj("transport-message", "prepend transport", 1030, 800);
wire("init-order", 0, "song-path"); wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message"); wire("transport-message", 0, "monitor");

const target = new URL("../source/Fingerboard.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (check) {
  if (await readFile(target, "utf8") !== content) throw new Error("Fingerboard.maxpat is stale; run make build");
} else await writeFile(target, content);
