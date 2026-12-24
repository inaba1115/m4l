// Scatter Brain: native saved controls, passive geometry and a MIDI chord core.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, liveTextColors, midiLabel, midiSlider, palette as C } from "./ui-theme.mjs";

const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1180, 920], devicewidth: 680,
  description: "Scatter 128 notes into a seeded golden rectangle and play spatial chords",
  digest: "Random, note-centered and tiled spatial MIDI chords",
  tags: "MIDI spatial chord seed random scale generator",
  boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "Scatter Brain" },
  dependency_cache: [
    { name: "scatter.brain.ui.js", patcherrelativepath: "../jsui", type: "TEXT", implicit: 1 },
    { name: "scatter.brain.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
    { name: "scatter.brain.model.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
  ],
};
const scales = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"];
const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const noteNames = Array.from({ length: 128 }, (_, midi) => `${notes[midi % 12]}${Math.floor(midi / 12) - 2}`);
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
function msg(id, text, x, y) {
  box(id, "message", [x, y, 100, 22], { text, numinlets: 2, numoutlets: 1 });
}
function wire(s, so, d, di = 0, order) {
  p.lines.push({ patchline: { source: [s, so], destination: [d, di], ...(order === undefined ? {} : { order }) } });
}

// Reserve the bottom of the canvas for the same footer row as the controls.
const right = p.devicewidth - layout.margin;
const buttonWidth = 80;
const fieldHeight = layout.fieldHeight.large;
const topY = 64, bottomY = topY + fieldHeight + layout.controlGap + 20;
const footerY = bottomY + fieldHeight + layout.controlGap;
const canvasY = layout.margin - layout.grid;
ui("field", "jsui", [layout.margin, canvasY, 225, footerY + 16 - canvasY], {
  filename: "scatter.brain.ui.js", varname: "ScatterBrain_Field", numoutlets: 1, outlettype: [""],
  parameter_enable: 0, border: 0, ignoreclick: 0, background: 0,
  annotation: "Hover over a point to see its note and MIDI number below the plot. Cyan points pass both filters. Bright points are held on this map. Gray rings mark held notes from earlier seeds. Tile uses 16 columns and 8 rows.",
});
label("title", "SCATTER BRAIN", [256, layout.margin, 144, layout.buttonHeight], { ...font.title, textcolor: C.text });
label("subtitle", "SPATIAL CHORD GENERATOR", [408, 16, 168, 16], { ...font.heading, textcolor: C.accent });

const controls = [
  { id: "seed", rect: [256, topY, 136, fieldHeight], long: "Seed", short: "Seed", min: 0, max: 999999, initial: 1, type: 0,
    annotation: "Choose 0-999999. The same seed restores the same 128 points. Random-mode center choices use an independent random stream." },
  { id: "mode", rect: [400, topY, 112, fieldHeight], long: "Mode", short: "Mode", min: 0, max: 2, initial: 0,
    enumValues: ["Random", "Note", "Tile"], annotation: "Drag up/down: Random chooses any center; Note centers on the input pitch's point even if filtered; Tile maps MIDI 0-127 to a 16 by 8 grid." },
  { id: "radius", rect: [520, topY, 148, fieldHeight], long: "Radius", short: "Radius", min: 0, max: 200, initial: 20, type: 0,
    annotation: "Circle radius as a percentage of the rectangle's short side (0-200%). Changes apply to the next Note On. Points on the boundary are included." },
  { id: "low", rect: [256, bottomY, 64, fieldHeight], long: "Low Note", short: "Low", min: 0, max: 127, initial: 0, enumValues: noteNames,
    annotation: "Lowest permitted output note, inclusive. C3 = MIDI 60. Reversed LOW/HIGH are interpreted as the same inclusive range. Filtering never moves the points." },
  { id: "high", rect: [328, bottomY, 64, fieldHeight], long: "High Note", short: "High", min: 0, max: 127, initial: 127, enumValues: noteNames,
    annotation: "Highest permitted output note, inclusive. C3 = MIDI 60. Existing chords retain their original pitches until released." },
  { id: "root", rect: [400, bottomY, 112, fieldHeight], long: "Root", short: "Root", min: 0, max: 11, initial: 0, enumValues: notes,
    annotation: "Drag up/down to choose the scale root. Changes apply to the next input Note On." },
  { id: "scale", rect: [520, bottomY, 148, fieldHeight], long: "Scale", short: "Scale", min: 0, max: 7, initial: 0, enumValues: scales,
    annotation: "Drag up/down to choose the same scales as N Circles. Minor is natural minor, Pentatonic is major, and Diminished is half-whole." },
];
controls.forEach((c, index) => {
  const [x, y, w, h] = c.rect;
  label(`${c.id}-label`, c.id === "radius" ? "RADIUS / SHORT SIDE (%)" : c.id.toUpperCase(), [x, y - 20, w, 16]);
  ui(c.id, "live.numbox", [x, y, w, h], { numoutlets: 2, outlettype: ["", "float"],
    parameter_enable: 1, parameter_mappable: 1, varname: `ScatterBrain_${c.id}`,
    active: 1, appearance: 0, ...font.value, fontname: font.family, activebgcolor: C.surface,
    textcolor: C.text, activeslidercolor: midiSlider, bordercolor: C.border, focusbordercolor: C.accent,
    annotation: c.annotation, saved_attribute_attributes: { valueof: {
      parameter_longname: c.long, parameter_shortname: c.short, parameter_mmin: c.min, parameter_mmax: c.max,
      parameter_initial: [c.initial], parameter_initial_enable: 1, parameter_type: c.enumValues ? 2 : c.type ?? 1,
      // Keep % in the label so radius uses native Float display without a custom formatter.
      parameter_unitstyle: c.id === "radius" ? 1 : 0, parameter_defer: 1,
      ...(c.enumValues ? { parameter_enum: c.enumValues } : {}),
      ...(c.id === "seed" ? { parameter_steps: 1000000 } : {}),
    } } });
  p.parameters[c.id] = [c.long, c.short, 0];
  obj(`${c.id}-message`, `prepend ${c.id}`, 20 + index % 4 * 225, 250 + Math.floor(index / 4) * 50);
  wire(c.id, 0, `${c.id}-message`);
  wire(`${c.id}-message`, 0, "engine", 0, 0);
  wire(`${c.id}-message`, 0, "field", 0, 1);
});
const panicAnnotation = "Release tracked notes and send Sustain Off, All Sound Off and All Notes Off on used channels.";
ui("panic", "live.text", [right - buttonWidth, layout.margin, buttonWidth, layout.buttonHeight], {
  numoutlets: 2, outlettype: ["", ""], mode: 0, text: "PANIC", texton: "PANIC",
  parameter_enable: 0, parameter_mappable: 0, varname: "ScatterBrain_Panic",
  active: 1, appearance: 0, ...font.button,
  ...liveTextColors, bordercolor: C.border, focusbordercolor: C.accent,
  annotation: panicAnnotation,
});
// The field can only update this read-only caption. It has no MIDI or control path.
label("field-status", "", [256, footerY, 256, 16], { ...font.help, textcolor: C.muted });
wire("field", 0, "field-status");
label("octave-label", "MIDI 60 = C3", [520, footerY, 148, 16], { ...font.help, textcolor: C.muted, textjustification: 2 });
p.parameters.parameterbanks = { 0: { index: 0, name: "Scatter Brain", parameters: [...controls.map(({ id }) => id), "-"] } };
p.parameters.inherited_shortname = 1;

obj("midi-in", "midiin", 20, 360);
obj("engine", "js scatter.brain.js", 20, 405, 1, 2);
obj("midi-out", "midiout", 20, 450, 1, 0);
obj("display-defer", "deferlow", 220, 450);
wire("midi-in", 0, "engine"); wire("engine", 0, "midi-out");
wire("engine", 1, "display-defer"); wire("display-defer", 0, "field");
msg("panic-message", "panic", 410, 405); wire("panic", 0, "panic-message"); wire("panic-message", 0, "engine");

obj("device-ready", "live.thisdevice", 20, 540, 1, 3);
obj("ready-defer", "deferlow", 20, 580);
obj("init-order", "t b b b b", 20, 620, 1, 4);
wire("device-ready", 0, "ready-defer"); wire("ready-defer", 0, "init-order");
msg("reset-message", "reset", 210, 540); wire("init-order", 3, "reset-message"); wire("reset-message", 0, "engine");
// The host owns all seven stored values. Replay them after cleanup instead of
// issuing defaults, so arbitrary native parameter recall order converges.
msg("recall-values", "outputvalue", 210, 590); wire("init-order", 2, "recall-values");
controls.forEach(({ id }, index) => wire("recall-values", 0, id, 0, index));
obj("device-path", "live.path this_device", 460, 540, 1, 3);
obj("active-observer", "live.observer is_active", 460, 580, 2, 2);
obj("active-message", "prepend active", 460, 620);
wire("init-order", 1, "device-path"); wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message"); wire("active-message", 0, "engine");
// Enabling this device locally cannot override a disabled containing rack.
obj("local-disable", "sel 0", 710, 540, 1, 2);
msg("local-inactive", "0", 710, 580);
wire("device-ready", 1, "local-disable"); wire("local-disable", 0, "local-inactive"); wire("local-inactive", 0, "active-message");
obj("song-path", "live.path live_set", 460, 700, 1, 3);
obj("transport-observer", "live.observer is_playing", 460, 740, 2, 2);
obj("transport-message", "prepend transport", 460, 780);
wire("init-order", 0, "song-path"); wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message"); wire("transport-message", 0, "engine");

const target = new URL("../source/Scatter-Brain.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== content) throw new Error("Scatter-Brain.maxpat is stale; run make build");
} else await writeFile(target, content);
