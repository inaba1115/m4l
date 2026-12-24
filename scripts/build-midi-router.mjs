// Canonical MIDI Router shell. Native Live controls own every persistent
// routing value; thispatcher only changes which mode-specific controls are
// visible and never deletes or recreates parameters.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, liveTextColors, midiLabel, midiSlider, palette as C } from "./ui-theme.mjs";

const check = process.argv.includes("--check");
const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1400, 980], devicewidth: 720,
  description: "Route one input MIDI note by drop, unicast, multicast, or broadcast rules",
  digest: "Route one pitch while all other MIDI passes through unchanged",
  tags: "MIDI note router drop unicast multicast broadcast random",
  boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "MIDI Router" },
  dependency_cache: [{ name: "midi.router.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 }],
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
  p.lines.push({ patchline: { source: [s, so], destination: [d, di],
    ...(order === undefined ? {} : { order }) } });
}
function msg(id, text, x, y, width = 110) {
  box(id, "message", [x, y, width, 22], { text, numinlets: 2, numoutlets: 1 });
}

const modes = ["drop", "unicast", "multicast", "broadcast"];
const initialMode = "unicast";
const views = Object.fromEntries(modes.map((mode) => [mode, []]));
const controls = [];
function scriptingName(id) {
  return `MIDIRouter_${id.replace(/[^A-Za-z0-9_]/g, "_")}`;
}
function viewProperties(view, id) {
  views[view].push(id);
  return { varname: scriptingName(id), hidden: view === initialMode ? 0 : 1 };
}
function viewLabel(view, id, text, rect, properties = {}) {
  label(id, text, rect, { ...viewProperties(view, id), ...properties });
}

function parameter({ id, maxclass, rect, long, short, min = 0, max = 127, initial,
  type = 1, style = 0, enumValues, view, annotation, properties = {} }) {
  const outlettype = maxclass === "live.menu" ? ["", "", "float"]
    : maxclass === "live.text" ? ["", ""] : ["", "float"];
  const common = { numoutlets: outlettype.length, outlettype,
    parameter_enable: 1, parameter_mappable: 1, varname: scriptingName(id),
    active: 1, appearance: 0, ...font.value, fontname: font.family,
    activebgcolor: C.surface, textcolor: C.text,
    bordercolor: C.border, focusbordercolor: C.accent,
    ...(maxclass === "live.numbox" ? { activeslidercolor: midiSlider } : {}),
    ...(maxclass === "live.menu" ? {
      items: enumValues.flatMap((value, index) => index ? [",", value] : [value]),
      hltcolor: C.accent, hlttextcolor: C.background, tricolor: C.secondary,
    } : {}),
    saved_attribute_attributes: { valueof: {
      parameter_longname: long, parameter_shortname: short,
      parameter_mmin: min, parameter_mmax: max,
      parameter_initial: [initial], parameter_initial_enable: 1,
      parameter_type: enumValues ? 2 : type, parameter_unitstyle: style,
      parameter_defer: 1,
      ...(enumValues ? { parameter_enum: enumValues } : {}),
    } }, ...properties, annotation };
  if (view) Object.assign(common, viewProperties(view, id));
  ui(id, maxclass, rect, common);
  p.parameters[id] = [long, short, 0];
  controls.push(id);
}

function connectParameter(id, selector, x, y, sourceOrder) {
  obj(`${id}-message`, `prepend ${selector}`, x, y);
  wire(id, 0, `${id}-message`, 0, sourceOrder);
  wire(`${id}-message`, 0, "engine");
}

const contentWidth = p.devicewidth - 2 * layout.margin;
const inputWidth = 104;
const dividerX = layout.margin + inputWidth + layout.sectionGap;
const viewX = dividerX + layout.sectionGap;
const viewWidth = p.devicewidth - layout.margin - viewX;
const slotWidth = 52;
const firstSlotX = viewX + 80 + layout.controlGap;
const buttonWidth = 80;
const rule = { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.border };
ui("background", "panel", [0, 0, p.devicewidth, layout.panelHeight], {
  background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.background,
});
label("title", "MIDI ROUTER", [layout.margin, layout.margin, 124, 24], { ...font.title, textcolor: C.text });
label("subtitle", "SELECTIVE NOTE ROUTING", [144, 16, 196, 16], { ...font.heading, textcolor: C.accent });
label("input-note-label", "INPUT NOTE", [layout.margin, 52, inputWidth, 16]);
parameter({ id: "input-note", maxclass: "live.numbox", rect: [layout.margin, 72, inputWidth, layout.fieldHeight.large],
  long: "Input Note", short: "Input", initial: 60, style: 8,
  annotation: "Only this MIDI pitch is routed. C3 is MIDI note 60 in Live; every other pitch passes through unchanged." });
label("mode-label", "MODE", [layout.margin, 104, inputWidth, 16]);
parameter({ id: "mode", maxclass: "live.menu", rect: [layout.margin, 124, inputWidth, layout.fieldHeight.large],
  long: "Mode", short: "Mode", max: 3, initial: 1,
  enumValues: ["Drop", "Unicast", "Multicast", "Broadcast"],
  annotation: "Drop removes the selected note; Unicast changes it to one note; Multicast and Broadcast can emit all targets or one random target." });
const panicAnnotation = "Release tracked routed and pass-through notes, clear ownership, and send Sustain Off / All Sound Off / All Notes Off on every seen channel.";
ui("panic-button", "live.text", [p.devicewidth - layout.margin - buttonWidth, layout.margin, buttonWidth, layout.buttonHeight], {
  numoutlets: 2, outlettype: ["", ""], mode: 0, text: "PANIC", texton: "PANIC",
  parameter_enable: 0, parameter_mappable: 0, varname: "MIDIRouter_panic",
  active: 1, appearance: 0, ...font.button,
  ...liveTextColors, textoffcolor: C.text,
  bordercolor: C.border, focusbordercolor: C.accent, annotation: panicAnnotation,
});
ui("header-rule", "panel", [layout.margin, 44, contentWidth, layout.divider], rule);
ui("view-divider", "panel", [dividerX, 52, layout.divider, 104], rule);

// Drop view.
viewLabel("drop", "drop-title", "DROP MATCHING NOTES", [viewX, 72, viewWidth, 24], {
  ...font.heading, textcolor: C.accent,
});
viewLabel("drop", "drop-caption", "The matching Note On and its Note Off are both discarded.", [viewX, 104, viewWidth, 16], {
  ...font.help,
});

// Unicast view.
viewLabel("unicast", "unicast-note-label", "OUTPUT NOTE", [viewX, 52, inputWidth, 16]);
parameter({ id: "unicast-note", maxclass: "live.numbox", rect: [viewX, 72, inputWidth, layout.fieldHeight.large],
  long: "Unicast Note", short: "Uni Note", initial: 60, style: 8, view: "unicast",
  annotation: "Replace the selected input pitch with this one pitch. Velocity, channel, and Note On/Off timing are preserved." });
viewLabel("unicast", "unicast-caption", "ONE INPUT  →  ONE OUTPUT", [viewX + inputWidth + layout.sectionGap, 76, 220, 16], {
  ...font.heading, textcolor: C.accent,
});

// Multicast view. Each of the eight targets keeps a separate native enable
// parameter and pitch parameter even while another mode is visible.
viewLabel("multicast", "multicast-random-label", "OUTPUT", [viewX, 52, 80, 16]);
parameter({ id: "multicast-random", maxclass: "live.text", rect: [viewX, 72, 80, layout.buttonHeight],
  long: "Multicast Random", short: "MC Random", max: 1, initial: 0,
  enumValues: ["Off", "On"], view: "multicast",
  annotation: "Off emits every enabled unique target. On chooses one enabled unique target uniformly for each Note On.",
  properties: { mode: 1, outputmode: 0, text: "ALL", texton: "RANDOM", ...font.button,
    ...liveTextColors, textoffcolor: C.text } });
viewLabel("multicast", "multicast-random-caption", "PER NOTE", [viewX, 108, 80, 16], { ...font.help, textcolor: C.muted });
for (let slot = 0; slot < 8; slot++) {
  const n = slot + 1, x = firstSlotX + slot * (slotWidth + layout.controlGap);
  viewLabel("multicast", `multicast-${n}-label`, String(n), [x, 52, slotWidth, 16], {
    ...font.heading, textcolor: C.accent, textjustification: 1,
  });
  parameter({ id: `mc${n}_enable`, maxclass: "live.text", rect: [x, 72, slotWidth, layout.buttonHeight],
    long: `Multicast ${n} Enable`, short: `MC${n} On`, max: 1, initial: slot === 0 ? 1 : 0,
    enumValues: ["Off", "On"], view: "multicast",
    annotation: `Enable multicast target ${n}. Disabled targets retain their saved pitch.`,
    properties: { mode: 1, outputmode: 0, text: "OFF", texton: "ON", ...font.button,
      ...liveTextColors, textoffcolor: C.text } });
  parameter({ id: `mc${n}_note`, maxclass: "live.numbox", rect: [x, 104, slotWidth, layout.fieldHeight.large],
    long: `Multicast ${n} Note`, short: `MC${n} Note`, initial: 60 + slot, style: 8,
    view: "multicast", annotation: `Output pitch for multicast target ${n}. Duplicate enabled pitches sound only once.` });
}

// Broadcast view.
const highX = viewX + inputWidth + 32;
const selectionX = highX + inputWidth + layout.sectionGap;
viewLabel("broadcast", "broadcast-low-label", "LOW", [viewX, 52, inputWidth, 16]);
parameter({ id: "broadcast-low", maxclass: "live.numbox", rect: [viewX, 72, inputWidth, layout.fieldHeight.large],
  long: "Broadcast Low", short: "BC Low", initial: 60, style: 8, view: "broadcast",
  annotation: "Inclusive lower broadcast endpoint. The engine normalizes reversed endpoints defensively." });
viewLabel("broadcast", "broadcast-range-mark", "→", [viewX + inputWidth, 72, 32, layout.fieldHeight.large], {
  fontsize: 16, fontface: 1, textcolor: C.accent, textjustification: 1,
});
viewLabel("broadcast", "broadcast-high-label", "HIGH", [highX, 52, inputWidth, 16]);
parameter({ id: "broadcast-high", maxclass: "live.numbox", rect: [highX, 72, inputWidth, layout.fieldHeight.large],
  long: "Broadcast High", short: "BC High", initial: 72, style: 8, view: "broadcast",
  annotation: "Inclusive upper broadcast endpoint. The engine normalizes reversed endpoints defensively." });
viewLabel("broadcast", "broadcast-random-label", "OUTPUT", [selectionX, 52, inputWidth, 16]);
parameter({ id: "broadcast-random", maxclass: "live.text", rect: [selectionX, 72, inputWidth, layout.buttonHeight],
  long: "Broadcast Random", short: "BC Random", max: 1, initial: 0,
  enumValues: ["Off", "On"], view: "broadcast",
  annotation: "Off emits every pitch in the inclusive range. On chooses one pitch uniformly for each Note On.",
  properties: { mode: 1, outputmode: 0, text: "ALL NOTES", texton: "RANDOM", ...font.button,
    ...liveTextColors, textoffcolor: C.text } });
viewLabel("broadcast", "broadcast-caption", "INCLUSIVE RANGE", [selectionX + inputWidth + layout.sectionGap, 76, 160, 16], {
  ...font.heading, textcolor: C.accent,
});

label("footer", "Other pitches pass through. Note Off follows the original routing.", [viewX, 140, viewWidth, 16], {
  ...font.help, textcolor: C.muted,
});

// One raw-MIDI path preserves non-note messages and unmatched notes exactly.
obj("midi-in", "midiin", 20, 260);
obj("engine", "js midi.router.js", 20, 315, 1, 1);
obj("midi-out", "midiout", 20, 370, 1, 0);
wire("midi-in", 0, "engine");
wire("engine", 0, "midi-out");

connectParameter("input-note", "input_note", 210, 260);
// Update the engine before changing presentation visibility. Both branches are
// explicitly ordered so Max never has to resolve a mixed ordered/unordered fan-out.
connectParameter("mode", "mode", 390, 260, 0);
connectParameter("unicast-note", "unicast_note", 570, 260);
connectParameter("multicast-random", "multicast_random", 770, 260);
for (let slot = 0; slot < 8; slot++) {
  const n = slot + 1, x = 210 + (slot % 4) * 265, y = 330 + Math.floor(slot / 4) * 90;
  connectParameter(`mc${n}_enable`, `multicast_enable ${slot}`, x, y);
  connectParameter(`mc${n}_note`, `multicast_note ${slot}`, x, y + 38);
}
connectParameter("broadcast-low", "broadcast_low", 210, 535);
connectParameter("broadcast-high", "broadcast_high", 430, 535);
connectParameter("broadcast-random", "broadcast_random", 650, 535);
msg("panic-message", "panic", 20, 425);
wire("panic-button", 0, "panic-message");
wire("panic-message", 0, "engine");

// thispatcher hide/show targets scripting names, not parameter IDs. Hidden
// controls remain registered native Live parameters, so changing modes does
// not reset values or remove automation. https://docs.cycling74.com/reference/thispatcher/
obj("mode-select", "sel 0 1 2 3", 20, 610, 1, 5);
obj("view-patcher", "thispatcher", 20, 720, 1, 2);
wire("mode", 0, "mode-select", 0, 1);
for (let modeIndex = 0; modeIndex < modes.length; modeIndex++) {
  const activeMode = modes[modeIndex];
  const commands = [];
  for (const mode of modes) {
    if (mode === activeMode) continue;
    for (const id of views[mode]) commands.push(`script hide ${scriptingName(id)}`);
  }
  for (const id of views[activeMode]) commands.push(`script show ${scriptingName(id)}`);
  msg(`view-${activeMode}`, commands.join(", "), 170, 610 + modeIndex * 28, 1090);
  wire("mode-select", modeIndex, `view-${activeMode}`);
  wire(`view-${activeMode}`, 0, "view-patcher");
}

p.parameters.parameterbanks = {
  0: { index: 0, name: "Routing", parameters: [
    "input-note", "mode", "unicast-note", "multicast-random",
    "broadcast-low", "broadcast-high", "broadcast-random", "-",
  ] },
  1: { index: 1, name: "Multicast 1-4", parameters: [
    "mc1_enable", "mc1_note", "mc2_enable", "mc2_note",
    "mc3_enable", "mc3_note", "mc4_enable", "mc4_note",
  ] },
  2: { index: 2, name: "Multicast 5-8", parameters: [
    "mc5_enable", "mc5_note", "mc6_enable", "mc6_note",
    "mc7_enable", "mc7_note", "mc8_enable", "mc8_note",
  ] },
};
p.parameters.inherited_shortname = 1;

// Panic ownership first, then replay every restored parameter. Replaying the
// hidden mode controls is what preserves each mode's independent saved state.
obj("device-ready", "live.thisdevice", 20, 805, 1, 3);
obj("ready-defer", "deferlow", 20, 845);
obj("init-order", "t b b b b", 20, 885, 1, 4);
wire("device-ready", 0, "ready-defer");
wire("ready-defer", 0, "init-order");
msg("reset-message", "panic", 210, 805);
wire("init-order", 3, "reset-message");
wire("reset-message", 0, "engine");
msg("recall-values", "outputvalue", 350, 805);
wire("init-order", 2, "recall-values");
controls.forEach((id, index) => wire("recall-values", 0, id, 0, index));

obj("device-path", "live.path this_device", 560, 805, 1, 3);
obj("active-observer", "live.observer is_active", 560, 845, 2, 2);
obj("active-message", "prepend active", 560, 885);
wire("init-order", 1, "device-path");
wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message");
wire("active-message", 0, "engine");
// Parent rack state is authoritative for reactivation. Local disable only
// forces cleanup and must not re-enable a still-bypassed containing rack.
obj("local-disable", "sel 0", 790, 805, 1, 2);
msg("local-inactive", "0", 790, 845);
wire("device-ready", 1, "local-disable");
wire("local-disable", 0, "local-inactive");
wire("local-inactive", 0, "active-message");

obj("song-path", "live.path live_set", 1010, 805, 1, 3);
obj("transport-observer", "live.observer is_playing", 1010, 845, 2, 2);
obj("transport-message", "prepend transport", 1010, 885);
wire("init-order", 0, "song-path");
wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message");
wire("transport-message", 0, "engine");

const target = new URL("../source/MIDI-Router.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (check) {
  if (await readFile(target, "utf8") !== content) throw new Error("MIDI-Router.maxpat is stale; run make build");
} else await writeFile(target, content);
