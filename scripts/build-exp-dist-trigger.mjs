// Canonical shell/UI for the real-time exponential MIDI generator.
// Native controls follow the host-checked MIDI Chance/Polaris parameter model.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, liveTextColors, midiLabel, midiSlider, palette as C } from "./ui-theme.mjs";

const check = process.argv.includes("--check");
const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1120, 860], devicewidth: 560,
  description: "Independent exponential waiting times; lambda = expected events / unit time",
  digest: "Poisson MIDI generator for a following instrument", tags: "MIDI exponential Poisson trigger generator",
  boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "Exp Dist Trigger" },
  dependency_cache: [{ name: "exp.dist.trigger.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 }],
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
function obj(id, text, x, y, ni = 1, no = 1) {
  box(id, "newobj", [x, y, Math.max(85, text.length * 6), 22], { text, numinlets: ni, numoutlets: no });
}
function wire(s, so, d, di = 0, order) {
  p.lines.push({ patchline: { source: [s, so], destination: [d, di], ...(order === undefined ? {} : { order }) } });
}
function msg(id, text, x, y) {
  box(id, "message", [x, y, 90, 22], { text, numinlets: 2, numoutlets: 1 });
}
ui("background", "panel", [0, 0, p.devicewidth, layout.panelHeight], { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.background });
const contentWidth = p.devicewidth - 2 * layout.margin;
const buttonWidth = 80;
const panicX = p.devicewidth - layout.margin - buttonWidth;
const rule = { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.border };
label("title", "EXP DIST TRIGGER", [layout.margin, layout.margin, 172, 24], { ...font.title, textcolor: C.text });
label("subtitle", "POISSON MIDI GENERATOR", [192, 16, 172, 16], { ...font.heading, textcolor: C.accent });
ui("header-rule", "panel", [layout.margin, 44, contentWidth, layout.divider], rule);
// Use the same native toggle as N Circles VISIBILITY. Hidden (2) lets the
// button latch locally without recalling a running generator from a Set.
// Engine feedback uses silent set 0/1. Only the left outlet sends RUN.
ui("run", "live.text", [panicX - layout.controlGap - buttonWidth, layout.margin, buttonWidth, layout.buttonHeight], {
  numoutlets: 2, outlettype: ["", ""], mode: 1, outputmode: 1, text: "RUN OFF", texton: "RUN ON",
  parameter_enable: 1, parameter_mappable: 0, varname: "ExpDist_run",
  active: 1, appearance: 0, ...font.button, fontname: font.family,
  ...liveTextColors, textoncolor: C.background, bordercolor: C.border, focusbordercolor: C.accent,
  annotation: "Click to start/stop independently of Live playback. RUN ON stays cyan until stopped. First event follows an exponential wait. Live stop turns RUN off.",
  saved_attribute_attributes: { valueof: {
    parameter_longname: "Run", parameter_shortname: "Run", parameter_mmin: 0, parameter_mmax: 1,
    parameter_initial: [0], parameter_initial_enable: 1, parameter_type: 2, parameter_unitstyle: 0,
    parameter_enum: ["Off", "On"], parameter_invisible: 2,
  } },
});
const panicAnnotation = "Stop generation and release this generator's held note. Input MIDI remains independent.";
ui("panic-button", "live.text", [panicX, layout.margin, buttonWidth, layout.buttonHeight], { numoutlets: 2, outlettype: ["", ""], mode: 0,
    text: "PANIC", texton: "PANIC", parameter_enable: 0, parameter_mappable: 0, varname: "ExpDist_panic-button",
    active: 1, appearance: 0, ...font.button,
    ...liveTextColors, textoffcolor: C.text,
    bordercolor: C.border, focusbordercolor: C.accent, annotation: panicAnnotation });
const controls = [
  { id: "unit_time", title: "UNIT TIME", long: "Unit Time", short: "Unit Time", min: 0.1, max: 120, initial: 10, type: 0, style: 9, units: "%.2f s", caption: "REFERENCE TIME", annotation: "Reference duration in seconds, not a repeating window. Changing T redraws the next wait." },
  { id: "events", title: "EVENTS / UNIT", long: "Events Per Unit", short: "Events", min: 0.1, max: 128, initial: 10, type: 0, style: 9, units: "%.2f", caption: "EXPECTED COUNT", annotation: "Expected events per unit time, fractional values allowed. Actual counts fluctuate; lambda=N/T. Changing N redraws the next wait." },
  { id: "pitch", title: "PITCH", long: "Pitch", short: "Pitch", min: 0, max: 127, initial: 60, type: 1, style: 8, caption: "CHANNEL 1", annotation: "Pitch of generated notes. C3 is MIDI 60 in Live. Applied at the next event; any old pitch is released first." },
  { id: "velocity", title: "VELOCITY", long: "Velocity", short: "Velocity", min: 1, max: 127, initial: 100, type: 1, style: 0, caption: "NOTE ON", annotation: "Velocity 1-127 of each generated Note On. Applied at the next event." },
  { id: "length", title: "LENGTH", long: "Note Length", short: "Length", min: 1, max: 10000, initial: 250, type: 0, style: 9, units: "%.1f ms", caption: "MAXIMUM GATE", annotation: "Maximum note gate in ms. An earlier next event sends Note Off before retriggering. Release/reverb tails belong to the following instrument." },
];
// Leave a section gap between the two rate inputs and the three note settings.
const fields = [[layout.margin, 100], [120, 100], [236, 92], [336, 96], [440, 108]];
controls.forEach((c, i) => {
  const [x, width] = fields[i];
  label(`${c.id}-label`, c.title, [x, 52, width, 16]);
  ui(c.id, "live.numbox", [x, 72, width, layout.fieldHeight.large], { numoutlets: 2, outlettype: ["", "float"],
    parameter_enable: 1, varname: `ExpDist_${c.id}`, appearance: 0, ...font.value,
    activebgcolor: C.surface, textcolor: C.text, activeslidercolor: midiSlider,
    bordercolor: C.border, focusbordercolor: C.accent, annotation: c.annotation,
    saved_attribute_attributes: { valueof: {
      parameter_longname: c.long, parameter_shortname: c.short,
      parameter_mmin: c.min, parameter_mmax: c.max, parameter_initial: [c.initial],
      parameter_initial_enable: 1, parameter_type: c.type, parameter_unitstyle: c.style,
      parameter_defer: 1, ...(c.units ? { parameter_units: c.units } : {}),
    } } });
  label(`${c.id}-caption`, c.caption, [x, 100, width, 16], { ...font.help, textcolor: C.muted });
  p.parameters[c.id] = [c.long, c.short, 0];
  obj(`${c.id}-message`, `prepend ${c.id}`, 20 + i * 195, 240);
  wire(c.id, 0, `${c.id}-message`); wire(`${c.id}-message`, 0, "engine");
  // Replay saved values without resetting them or toggling RUN.
  msg(`${c.id}-recall`, "outputvalue", 20 + i * 195, 200);
  wire("init-order", 6 - i, `${c.id}-recall`); wire(`${c.id}-recall`, 0, c.id);
});
p.parameters.run = ["Run", "Run", 0];
p.parameters.parameterbanks = { 0: { index: 0, name: "Exp Dist Trigger", parameters: [...controls.map(c => c.id), "-", "-", "-"] } };
p.parameters.inherited_shortname = 1;
// Derived values are passive comments. Keep units separate from numeric updates.
ui("footer-rule", "panel", [layout.margin, 124, contentWidth, layout.divider], rule);
const readout = { ...font.value, textcolor: C.accent, textjustification: 2 };
label("rate-label", "RATE", [layout.margin, 136, 44, 16], font.heading);
label("rate-readout", "1", [56, 134, 72, 20], readout);
label("rate-unit", "events / s", [128, 136, 80, 16]);
label("mean-label", "MEAN WAIT", [236, 136, 76, 16], font.heading);
label("mean-readout", "1", [312, 134, 72, 20], readout);
label("mean-unit", "s", [384, 136, 20, 16]);

obj("midi-in", "midiin", 20, 300);
obj("engine", "js exp.dist.trigger.js", 20, 355, 1, 2);
obj("midi-out", "midiout", 20, 415, 1, 0);
wire("midi-in", 0, "engine"); wire("engine", 0, "midi-out");
obj("run-message", "prepend run", 240, 300); wire("run", 0, "run-message"); wire("run-message", 0, "engine");
msg("panic-message", "panic", 410, 300); wire("panic-button", 0, "panic-message"); wire("panic-message", 0, "engine");
obj("status-route", "route run rate event", 250, 415, 1, 4); wire("engine", 1, "status-route");
obj("run-set", "prepend set", 250, 455); wire("status-route", 0, "run-set"); wire("run-set", 0, "run");
obj("rate-format", "sprintf %.4g", 410, 455); obj("rate-set", "prepend set", 410, 495);
wire("status-route", 1, "rate-format", 0, 0); wire("rate-format", 0, "rate-set"); wire("rate-set", 0, "rate-readout");
obj("mean-calc", "expr 1. / $f1", 580, 455); obj("mean-format", "sprintf %.4g", 580, 495); obj("mean-set", "prepend set", 580, 535);
wire("status-route", 1, "mean-calc", 0, 1); wire("mean-calc", 0, "mean-format"); wire("mean-format", 0, "mean-set"); wire("mean-set", 0, "mean-readout");

obj("device-ready", "live.thisdevice", 780, 300, 1, 3);
obj("ready-defer", "deferlow", 780, 340);
obj("init-order", "t b b b b b b b b", 780, 380, 1, 8);
msg("reset-message", "reset", 20, 565);
wire("device-ready", 0, "ready-defer"); wire("ready-defer", 0, "init-order");
wire("init-order", 7, "reset-message"); wire("reset-message", 0, "engine");
obj("device-path", "live.path this_device", 780, 440, 1, 3);
obj("active-observer", "live.observer is_active", 780, 480, 2, 2);
obj("active-message", "prepend active", 780, 520);
wire("init-order", 1, "device-path"); wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message"); wire("active-message", 0, "engine");
// Only is_active authorizes reactivation: it also includes parent rack state.
// Local device-enable notifications must not override a still-bypassed rack.
obj("local-disable", "sel 0", 970, 340, 1, 2);
msg("local-inactive", "0", 970, 380);
wire("device-ready", 1, "local-disable"); wire("local-disable", 0, "local-inactive");
wire("local-inactive", 0, "active-message");
obj("song-path", "live.path live_set", 780, 590, 1, 3);
obj("transport-observer", "live.observer is_playing", 780, 630, 2, 2);
obj("transport-message", "prepend transport", 780, 670);
wire("init-order", 0, "song-path"); wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message"); wire("transport-message", 0, "engine");

const target = new URL("../source/Exp-Dist-Trigger.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (check) {
  if (await readFile(target, "utf8") !== content) throw new Error("Exp-Dist-Trigger.maxpat is stale; run make build");
} else await writeFile(target, content);
