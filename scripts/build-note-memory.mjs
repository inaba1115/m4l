// Note Memory: native Live controls, a stored piano selection and MIDI engine.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, liveTextColors, midiLabel, midiSlider, palette as C } from "./ui-theme.mjs";

const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1100, 850], devicewidth: 840,
  description: "Remember MIDI pitches on a two-row piano and audition the selected chord",
  digest: "Persistent note memory with MIDI passthrough and chord playback",
  tags: "MIDI piano keyboard note memory chord utility",
  boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "Note Memory" },
  dependency_cache: [
    { name: "note.memory.ui.js", patcherrelativepath: "../jsui", type: "TEXT", implicit: 1 },
    { name: "note.memory.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
  ],
};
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
function obj(id, text, x, y, ni = 1, no = 1, properties = {}) {
  box(id, "newobj", [x, y, Math.max(85, text.length * 6), 22], { text, numinlets: ni, numoutlets: no, ...properties });
}
function msg(id, text, x, y) {
  box(id, "message", [x, y, 100, 22], { text, numinlets: 2, numoutlets: 1 });
}
function wire(s, so, d, di = 0) {
  p.lines.push({ patchline: { source: [s, so], destination: [d, di] } });
}
// No opaque background panel overlaps the interactive jsui canvas.
const contentWidth = p.devicewidth - 2 * layout.margin;
const stripY = layout.margin;
const pianoY = stripY + layout.buttonHeight + layout.controlGap;
const pianoHeight = 2 * 48 + layout.controlGap;
ui("header", "panel", [0, 0, p.devicewidth, pianoY], { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.background });
label("title", "NOTE MEMORY", [layout.margin, stripY, 136, layout.buttonHeight], { ...font.title, textcolor: C.text });
label("subtitle", "REMEMBER / EDIT / AUDITION", [156, stripY + 4, 160, 16], { ...font.heading, textcolor: C.accent });
ui("piano", "jsui", [layout.margin, pianoY, contentWidth, pianoHeight], {
  filename: "note.memory.ui.js", varname: "NoteMemory_Piano", numoutlets: 1, outlettype: [""],
  parameter_enable: 0, border: 0, ignoreclick: 0, background: 0,
  annotation: "Click to select or deselect. Incoming Note On remembers the exact pitch; Note Off leaves it selected. Upper row 0-59, lower row 60-127. C3 = MIDI 60.",
});
const controls = [
  { id: "velocity", x: 332, labelWidth: 56, w: 72, long: "Velocity", short: "Velocity", min: 1, max: 127, initial: 100, type: 1, style: 0,
    annotation: "Velocity 1-127 for the next PLAY. Drag vertically or type a value." },
  { id: "length", x: 480, labelWidth: 48, w: 112, long: "Note Length", short: "Length", min: 1, max: 10000, initial: 500, type: 0, style: 9,
    annotation: "Gate length 1-10000 ms for the next PLAY. Sustain and instrument release tails may sound longer." },
];
controls.forEach((c, i) => {
  label(`${c.id}-label`, c.id.toUpperCase(), [c.x, stripY + 4, c.labelWidth, 16]);
  const fieldX = c.x + c.labelWidth + layout.grid;
  ui(c.id, "live.numbox", [fieldX, stripY, c.w, layout.fieldHeight.large], { numoutlets: 2, outlettype: ["", "float"],
    parameter_enable: 1, parameter_mappable: 1, varname: `NoteMemory_${c.id}`,
    active: 1, appearance: 0, ...font.value, fontname: font.family, activebgcolor: C.surface,
    textcolor: C.text, activeslidercolor: midiSlider, bordercolor: C.border, focusbordercolor: C.accent,
    annotation: c.annotation, saved_attribute_attributes: { valueof: {
      parameter_longname: c.long, parameter_shortname: c.short, parameter_mmin: c.min, parameter_mmax: c.max,
      parameter_initial: [c.initial], parameter_initial_enable: 1, parameter_type: c.type, parameter_unitstyle: c.style,
      parameter_defer: 1, ...(c.id === "length" ? { parameter_units: "%.1f ms" } : {}),
    } } });
  p.parameters[c.id] = [c.long, c.short, 0];
  obj(`${c.id}-message`, `prepend ${c.id}`, 210 + i * 170, 240);
  wire(c.id, 0, `${c.id}-message`); wire(`${c.id}-message`, 0, "engine");
  msg(`${c.id}-recall`, "outputvalue", 210 + i * 170, 200);
  wire("init-order", 4 - i, `${c.id}-recall`); wire(`${c.id}-recall`, 0, c.id);
});
for (const [id, x, title, annotation] of [
  ["play", 660, "PLAY", "Play the selected chord on channel 1. A new PLAY releases the previous generated chord. Empty selection does nothing."],
  ["clear", 748, "CLEAR", "Forget all selected pitches. Input MIDI and already generated note lengths remain unchanged."],
]) {
  // In button mode live.text emits a bang on click, with no stored latch.
  // https://docs.cycling74.com/reference/live.text/
  ui(id, "live.text", [x, stripY, 80, layout.buttonHeight], { numoutlets: 2, outlettype: ["", ""], mode: 0,
    text: title, texton: title, parameter_enable: 0, parameter_mappable: 0, varname: `NoteMemory_${id}`,
    active: 1, appearance: 0, ...font.button,
    ...liveTextColors, bordercolor: C.border, focusbordercolor: C.accent,
    annotation });
}
const footerY = pianoY + pianoHeight + layout.grid;
label("footer", "Click keys to edit silently. PLAY auditions the selection.", [layout.margin, footerY, 320, 16],
  { ...font.help, textcolor: C.muted });
label("octaves", "Upper 0–59  /  Lower 60–127  /  MIDI 60 = C3", [p.devicewidth - layout.margin - 240, footerY, 240, 16],
  { ...font.help, textcolor: C.muted, textjustification: 2 });

obj("selection-state", "pattr NoteMemory_Selection @bindto NoteMemory_Piano", 20, 290, 1, 3, {
  varname: "NoteMemory_Selection", outlettype: ["", "", ""],
  saved_object_attributes: { parameter_enable: 1, parameter_mappable: 0 },
  saved_attribute_attributes: { valueof: { parameter_longname: "Remembered Notes", parameter_shortname: "Notes",
    parameter_type: 3, parameter_invisible: 1, parameter_initial_enable: 0 } },
});
p.parameters["selection-state"] = ["Remembered Notes", "Notes", 0];
p.parameters.parameterbanks = { 0: { index: 0, name: "Note Memory", parameters: ["velocity", "length", "-", "-", "-", "-", "-", "-"] } };
p.parameters.inherited_shortname = 1;

obj("midi-in", "midiin", 20, 340);
obj("engine", "js note.memory.js", 20, 400, 1, 2);
obj("midi-out", "midiout", 20, 455, 1, 0);
wire("midi-in", 0, "engine"); wire("engine", 0, "midi-out");
wire("engine", 1, "piano"); wire("piano", 0, "engine");
msg("play-message", "play", 210, 345); wire("play", 0, "play-message"); wire("play-message", 0, "engine");
msg("clear-message", "forgetall", 350, 345); wire("clear", 0, "clear-message"); wire("clear-message", 0, "piano");

obj("device-ready", "live.thisdevice", 620, 300, 1, 3);
obj("ready-defer", "deferlow", 620, 340);
obj("init-order", "t b b b b b b", 620, 380, 1, 6);
wire("device-ready", 0, "ready-defer"); wire("ready-defer", 0, "init-order");
msg("reset-message", "reset", 20, 510); wire("init-order", 5, "reset-message"); wire("reset-message", 0, "engine");
wire("init-order", 2, "piano");
obj("device-path", "live.path this_device", 620, 435, 1, 3);
obj("active-observer", "live.observer is_active", 620, 475, 2, 2);
obj("active-message", "prepend active", 620, 515);
wire("init-order", 1, "device-path"); wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message"); wire("active-message", 0, "engine");
// A local enable must not override a bypassed parent rack's is_active.
obj("local-disable", "sel 0", 840, 340, 1, 2);
msg("local-inactive", "0", 840, 380);
wire("device-ready", 1, "local-disable"); wire("local-disable", 0, "local-inactive"); wire("local-inactive", 0, "active-message");
obj("song-path", "live.path live_set", 620, 580, 1, 3);
obj("transport-observer", "live.observer is_playing", 620, 620, 2, 2);
obj("transport-message", "prepend transport", 620, 660);
wire("init-order", 0, "song-path"); wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message"); wire("transport-message", 0, "engine");

const target = new URL("../source/Note-Memory.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== content) throw new Error("Note-Memory.maxpat is stale; run make build");
} else await writeFile(target, content);
