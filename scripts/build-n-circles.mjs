// Canonical N Circles shell. Native Live parameters own all persistent state;
// jsui owns only the display and transient note highlights.
import { readFile, writeFile } from "node:fs/promises";
import { font, layout, midiLabel, palette as C } from "./ui-theme.mjs";

const check = process.argv.includes("--check");
const template = JSON.parse(await readFile(new URL("../source/MIDI-Chance.maxpat", import.meta.url), "utf8")).patcher;
const p = { ...template, rect: [80, 80, 1280, 920], devicewidth: 590,
  description: "Three scale polygons on a circle of fifths or chromatic circle, with incoming MIDI note highlights",
  digest: "Compare scales and monitor notes while MIDI passes through unchanged",
  tags: "MIDI scale circle fifths chromatic visualizer theory", boxes: [], lines: [], parameters: {},
  project: { ...structuredClone(template.project), name: "N Circles" },
  dependency_cache: [
    { name: "n.circles.ui.js", patcherrelativepath: "../jsui", type: "TEXT", implicit: 1 },
    { name: "n.circles.transpose.js", patcherrelativepath: "../jsui", type: "TEXT", implicit: 1 },
    { name: "n.circles.midi.js", patcherrelativepath: "../javascript", type: "TEXT", implicit: 1 },
  ],
};
const colors = [C.accent, [0.30, 0.59, 1, 1], [0.70, 0.52, 1, 1]];
const scales = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"];
const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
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
  box(id, "message", [x, y, 95, 22], { text, numinlets: 2, numoutlets: 1 });
}
const controls = [];
function parameter(id, maxclass, rect, long, short, initial, max, properties = {}, enumValues) {
  ui(id, maxclass, rect, { numoutlets: maxclass === "live.menu" ? 3 : 2,
    outlettype: maxclass === "live.menu" ? ["", "", "float"] : ["", "float"],
    parameter_enable: 1, parameter_mappable: 1, varname: `NCircles_${id}`,
    active: 1, appearance: 0, ...font.value, fontname: font.family,
    activebgcolor: C.surface, textcolor: C.text, bordercolor: C.border, focusbordercolor: C.accent,
    ...(maxclass === "live.menu" ? { items: enumValues.flatMap((value, i) => i ? [",", value] : [value]),
      hltcolor: C.accent, hlttextcolor: C.background, tricolor: C.secondary } : {}),
    saved_attribute_attributes: { valueof: {
      parameter_longname: long, parameter_shortname: short, parameter_mmin: 0, parameter_mmax: max,
      parameter_initial: [initial], parameter_initial_enable: 1, parameter_type: enumValues ? 2 : 1,
      parameter_unitstyle: 0, parameter_defer: 1, ...(enumValues ? { parameter_enum: enumValues } : {}),
    } }, ...properties });
  p.parameters[id] = [long, short, 0];
  controls.push(id);
}
ui("background", "panel", [0, 0, p.devicewidth, layout.panelHeight], { background: 1, ignoreclick: 1, border: 0, rounded: 0, bgcolor: C.background });
ui("circle", "jsui", [0, 0, 184, layout.panelHeight], { filename: "n.circles.ui.js", varname: "NCircles_Display",
  numinlets: 1, numoutlets: 0, outlettype: [], parameter_enable: 0, border: 0, ignoreclick: 1,
  annotation: "C is at the top. Polygons follow the selected scales. Incoming notes light up regardless of scale; octaves share a label." });
ui("divider", "panel", [184, layout.margin, layout.divider, layout.panelHeight - 2 * layout.margin], { background: 1, ignoreclick: 1, border: 0, bgcolor: C.border });
label("title", "N CIRCLES", [200, layout.margin, 108, 24], { ...font.title, textcolor: C.text });
label("subtitle", "MIDI VISUALIZER", [316, 16, 120, 16], { ...font.heading, textcolor: C.accent });
parameter("order", "live.menu", [452, layout.margin, 126, layout.fieldHeight.large], "Circle Order", "Order", 0, 1,
  { annotation: "Choose clockwise fifths (C G D...) or semitones (C C# D...). C stays at the top." }, ["FIFTHS", "CHROMATIC"]);
obj("order-message", "prepend order", 20, 210);
wire("order", 0, "order-message", 0, 0); wire("order-message", 0, "circle");
obj("transpose-order-message", "prepend setorder", 220, 210);
wire("order", 0, "transpose-order-message", 0, 1);
label("scale-label", "SCALE", [224, 44, 140, 16]);
label("transpose-label", "TRANSPOSE", [372, 44, 72, 16]);
label("root-label", "ROOT", [452, 44, 48, 16]);
label("visibility-label", "VISIBILITY", [508, 44, 70, 16]);
for (let slot = 0; slot < 3; slot++) {
  const n = slot + 1, y = 64 + slot * (layout.buttonHeight + layout.controlGap), patchX = 20 + slot * 400, color = colors[slot];
  label(`slot-${n}`, String(n), [200, y, 16, layout.fieldHeight.standard], { ...font.value, fontface: 1, textcolor: color });
  parameter(`scale-${n}`, "live.numbox", [224, y, 140, layout.fieldHeight.standard], `Scale ${n}`, `Scale ${n}`, 0, scales.length - 1,
    { textcolor: color, activeslidercolor: C.surface,
      annotation: `Drag up or down to choose scale ${n}, even while the polygon is hidden. Minor is natural minor, Pentatonic is major and Diminished is half-whole.` }, scales);
  parameter(`transpose-${n}`, "live.numbox", [372, y, 64, layout.fieldHeight.standard], `Transpose ${n}`, `Trans ${n}`, 0, 11,
    { presentation: 0, patching_rect: [patchX, 465, 64, layout.fieldHeight.standard],
      activeslidercolor: [color[0] * 0.3, color[1] * 0.3, color[2] * 0.3, 1],
      annotation: `Transpose scale ${n} by 0-11 semitones from C. Changes only the polygon; MIDI passes through unchanged.` });
  // Keep the existing native parameter's identity and actual semitone values.
  // The presentation-only editor changes manual stepping to follow the circle;
  // restore, automation and order changes must never reinterpret saved roots.
  ui(`transpose-${n}-editor`, "jsui", [372, y, 64, layout.fieldHeight.standard], {
    filename: "n.circles.transpose.js", varname: `NCircles_TransposeEditor${n}`,
    numinlets: 1, numoutlets: 2, outlettype: ["", ""], parameter_enable: 0, border: 0,
    annotation: "Click -/+ or drag the number vertically to move one circle position (fifths or semitones). Shift-drag for finer control. Double-click or Option/Alt-click the number to enter 0-11 semitones directly." });
  wire(`transpose-${n}-editor`, 0, `transpose-${n}`);
  obj(`transpose-${n}-sync`, "prepend setroot", patchX, 510);
  wire(`transpose-${n}`, 0, `transpose-${n}-sync`, 0, 2);
  wire(`transpose-${n}-sync`, 0, `transpose-${n}-editor`);
  wire("transpose-order-message", 0, `transpose-${n}-editor`, 0, slot);
  // Reuse the host-checked Polaris numeric-dialog protocol. Cancel emits no
  // value; validation in jsui precedes any update to the native parameter.
  obj(`transpose-${n}-dialog`, `dialog @mode 0 @label "Transpose ${n} (0-11 semitones)"`, patchX, 785, 2, 3);
  obj(`transpose-${n}-dialog-symbol`, "route symbol", patchX, 820, 1, 2);
  obj(`transpose-${n}-typed`, "prepend typedroot", patchX, 855);
  wire(`transpose-${n}-editor`, 1, `transpose-${n}-dialog`);
  wire(`transpose-${n}-dialog`, 0, `transpose-${n}-dialog-symbol`);
  wire(`transpose-${n}-dialog-symbol`, 0, `transpose-${n}-typed`);
  wire(`transpose-${n}-typed`, 0, `transpose-${n}-editor`);
  label(`root-${n}`, "C", [452, y, 48, layout.fieldHeight.standard], { ...font.value, textcolor: color });
  // Hide stores 0 for Shown and 1 for Hidden. VISIBILITY describes the polygon,
  // so the native zero state gets the lit ON label and the slot color.
  parameter(`hide-${n}`, "live.text", [508, y, 70, layout.buttonHeight], `Hide ${n}`, `Hide ${n}`, slot ? 1 : 0, 1,
    { mode: 1, outputmode: 0, outlettype: ["", ""], text: "ON", texton: "OFF", ...font.button,
      activebgcolor: color, activebgoncolor: C.surface, activetextcolor: C.background, activetextoncolor: C.text,
      bgcolor: color, bgoncolor: C.surface, textcolor: C.background, textoncolor: C.text,
      annotation: `Show or hide polygon ${n}. ON shows the polygon in its slot color. OFF keeps its scale and transpose.` }, ["Shown", "Hidden"]);
  // "hidden" is a native Max box selector: its first argument would hide
  // the entire jsui instead of selecting a polygon. Use a distinct message.
  for (const [control, command, offset] of [["scale", "scale", 0], ["transpose", "transpose", 38], ["hide", "slot_hidden", 76]]) {
    obj(`${control}-${n}-message`, `prepend ${command} ${slot}`, patchX, 260 + offset);
    wire(`${control}-${n}`, 0, `${control}-${n}-message`, 0, 0);
    wire(`${control}-${n}-message`, 0, "circle");
  }
  // zl.lookup uses zero-based indices, matching the transpose parameter.
  // https://docs.cycling74.com/reference/zl.lookup/
  obj(`root-${n}-lookup`, `zl.lookup ${notes.join(" ")}`, patchX, 390, 2, 2);
  obj(`root-${n}-set`, "prepend set", patchX, 428);
  wire(`transpose-${n}`, 0, `root-${n}-lookup`, 0, 1);
  wire(`root-${n}-lookup`, 0, `root-${n}-set`); wire(`root-${n}-set`, 0, `root-${n}`);
}
p.parameters.parameterbanks = {
  0: { index: 0, name: "Scales", parameters: ["order", "scale-1", "transpose-1", "scale-2", "transpose-2", "scale-3", "transpose-3", "-"] },
  1: { index: 1, name: "Visibility", parameters: ["hide-1", "hide-2", "hide-3", "-", "-", "-", "-", "-"] },
};
p.parameters.inherited_shortname = 1;

obj("midi-in", "midiin", 20, 495);
obj("midi-out", "midiout", 20, 545, 1, 0);
obj("monitor", "js n.circles.midi.js", 220, 545);
obj("display-defer", "deferlow", 220, 585);
// Forward the original byte first. Display work never sits in the MIDI path.
wire("midi-in", 0, "midi-out", 0, 0); wire("midi-in", 0, "monitor", 0, 1);
wire("monitor", 0, "display-defer"); wire("display-defer", 0, "circle");

obj("device-ready", "live.thisdevice", 620, 495, 1, 3);
obj("ready-defer", "deferlow", 620, 535);
obj("init-order", "t b b b b", 620, 575, 1, 4);
wire("device-ready", 0, "ready-defer"); wire("ready-defer", 0, "init-order");
msg("reset-message", "reset", 20, 660); wire("init-order", 3, "reset-message"); wire("reset-message", 0, "monitor");
// outputvalue replays restored native parameters without forcing defaults or
// toggling Hide. All ten saved values reach jsui on load and preset recall.
msg("recall-values", "outputvalue", 180, 660); wire("init-order", 2, "recall-values");
controls.forEach((id, index) => wire("recall-values", 0, id, 0, index));
obj("device-path", "live.path this_device", 620, 650, 1, 3);
obj("active-observer", "live.observer is_active", 620, 690, 2, 2);
obj("active-message", "prepend active", 620, 730);
wire("init-order", 1, "device-path"); wire("device-path", 0, "active-observer", 1);
wire("active-observer", 0, "active-message"); wire("active-message", 0, "monitor");
// Parent rack state is authoritative for reactivation; local disable only
// clears highlights quickly and must never re-enable a bypassed parent rack.
obj("local-disable", "sel 0", 870, 535, 1, 2);
msg("local-inactive", "0", 870, 575);
wire("device-ready", 1, "local-disable"); wire("local-disable", 0, "local-inactive"); wire("local-inactive", 0, "active-message");
obj("song-path", "live.path live_set", 950, 650, 1, 3);
obj("transport-observer", "live.observer is_playing", 950, 690, 2, 2);
obj("transport-message", "prepend transport", 950, 730);
wire("init-order", 0, "song-path"); wire("song-path", 0, "transport-observer", 1);
wire("transport-observer", 0, "transport-message"); wire("transport-message", 0, "monitor");

const target = new URL("../source/N-Circles.maxpat", import.meta.url);
const content = JSON.stringify({ patcher: p }, null, 2) + "\n";
if (check) {
  if (await readFile(target, "utf8") !== content) throw new Error("N-Circles.maxpat is stale; run make build");
} else await writeFile(target, content);
