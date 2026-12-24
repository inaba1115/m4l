/* Scatter Brain — passive spatial chord display. ES5 for Max's legacy jsui.
 * Native Live parameters own configuration. Voice snapshots keep the original
 * geometry while notes are held, including across changes of seed or filters.
 */
autowatch = 1;
inlets = 1;
outlets = 1; // Read-only status caption under the controls.
include("scatter.brain.model.js");

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 225;
var H = 156;
// Leave the original 225 x 139 drawing area above the legend.
var FOOTER_HEIGHT = 17;
var seedValue = 1;
var modeIndex = 0;
var radiusValue = 20;
var lowValue = 0;
var highValue = 127;
var rootIndex = 0;
var scaleIndex = 0;
var points = ScatterBrainModel.makePoints(seedValue);
var voices = {};
var heldCounts = [];
var currentHeldCounts = [];
var hoverPitch = -1;
var showingPrevious = false;
var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var C = {
    bg: [0.055, 0.066, 0.075, 1],
    caption: [0.47, 0.56, 0.59, 1],
    field: [0.036, 0.046, 0.055, 1],
    border: [0.19, 0.23, 0.25, 1],
    grid: [0.19, 0.23, 0.25, 1],
    muted: [0.32, 0.40, 0.43, 1],
    cyan: [0.22, 0.88, 0.89, 1],
    held: [232 / 255, 247 / 255, 250 / 255, 1],
    previous: [0.61, 0.76, 0.79, 0.75]
};
// The plot and its legend use the same markers in drawing order.
var markers = [
    { label: "Filtered", radius: 1.15, color: C.muted },
    { label: "Eligible", radius: 1.7, color: C.cyan },
    { label: "Held", radius: 2.6, color: C.held }
];
recount();

function finite(value) { return typeof value === "number" && isFinite(value); }
function integer(value, minimum, maximum) {
    return finite(value) && value === Math.floor(value) && value >= minimum && value <= maximum;
}
function seed(value) {
    if (!finite(value)) { return; }
    value = Math.max(0, Math.min(999999, Math.round(value)));
    if (value === seedValue) { return; }
    seedValue = value;
    points = ScatterBrainModel.makePoints(seedValue);
    hoverPitch = -1;
    recount();
    mgraphics.redraw();
}
function mode(value) {
    if (!integer(value, 0, 2)) { return; }
    modeIndex = value; mgraphics.redraw();
}
function radius(value) {
    if (!finite(value) || value < 0 || value > 200) { return; }
    radiusValue = value; mgraphics.redraw();
}
function low(value) {
    if (!integer(value, 0, 127)) { return; }
    lowValue = value; mgraphics.redraw();
}
function high(value) {
    if (!integer(value, 0, 127)) { return; }
    highValue = value; mgraphics.redraw();
}
function root(value) {
    if (!integer(value, 0, 11)) { return; }
    rootIndex = value; mgraphics.redraw();
}
function scale(value) {
    if (!integer(value, 0, 7)) { return; }
    scaleIndex = value; mgraphics.redraw();
}

function voice_on(id, x, y, r, voiceSeed) {
    var notes = Array.prototype.slice.call(arguments, 5);
    var seen = {};
    var i;
    if (!integer(id, 0, 9007199254740991) || !finite(x) || !finite(y)
            || x < 0 || x > ScatterBrainModel.WIDTH || y < 0 || y > ScatterBrainModel.HEIGHT
            || !finite(r) || r < 0 || r > 200 || !integer(voiceSeed, 0, 999999)) { return; }
    for (i = 0; i < notes.length; i += 1) {
        if (!integer(notes[i], 0, 127) || seen[notes[i]]) { return; }
        seen[notes[i]] = 1;
    }
    voices["v" + id] = { id: id, x: x, y: y, radius: r, seed: voiceSeed, notes: notes,
        points: voiceSeed === seedValue ? points : ScatterBrainModel.makePoints(voiceSeed) };
    recount();
    mgraphics.redraw();
}
function voice_off(id) {
    if (!integer(id, 0, 9007199254740991) || !voices["v" + id]) { return; }
    delete voices["v" + id];
    recount();
    mgraphics.redraw();
}
function clearvoices() { voices = {}; recount(); mgraphics.redraw(); }
function recount() {
    var i;
    var key;
    var voice;
    var hasPrevious = false;
    for (i = 0; i < 128; i += 1) { heldCounts[i] = 0; currentHeldCounts[i] = 0; }
    for (key in voices) {
        if (!voices.hasOwnProperty(key)) { continue; }
        voice = voices[key];
        if (voice.seed !== seedValue) { hasPrevious = true; }
        for (i = 0; i < voice.notes.length; i += 1) {
            heldCounts[voice.notes[i]] += 1;
            if (voice.seed === seedValue) { currentHeldCounts[voice.notes[i]] += 1; }
        }
    }
    // Only changes to the previous-seed notice leave the plot.
    if (showingPrevious !== hasPrevious) {
        showingPrevious = hasPrevious;
        outlet(0, "set", hasPrevious ? "HELD FROM PREVIOUS SEED" : " ");
    }
}

/* Fit the same normalized golden rectangle at every jsui size. A single
 * pixels-per-unit factor guarantees true circles even if the object resizes.
 */
function geometry() {
    var width = W;
    var height = H;
    var unit;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    var plotHeight = Math.max(1, height - FOOTER_HEIGHT);
    unit = Math.max(0.1, Math.min(Math.max(0.1, width - 8) / ScatterBrainModel.WIDTH,
        Math.max(0.1, plotHeight - 8) / ScatterBrainModel.HEIGHT));
    return { x: (width - unit * ScatterBrainModel.WIDTH) / 2,
        y: (plotHeight - unit * ScatterBrainModel.HEIGHT) / 2,
        width: unit * ScatterBrainModel.WIDTH, height: unit * ScatterBrainModel.HEIGHT,
        unit: unit, canvasWidth: width, canvasHeight: height };
}
function position(point, g) { return { x: g.x + point.x * g.unit, y: g.y + point.y * g.unit }; }
function pointData(pitch) {
    return { pitch: pitch, x: points[pitch].x, y: points[pitch].y,
        eligible: ScatterBrainModel.isEligible(pitch, lowValue, highValue, rootIndex, scaleIndex),
        held: currentHeldCounts[pitch] > 0, owners: currentHeldCounts[pitch] };
}
function noteName(pitch) { return NOTE_NAMES[pitch % 12] + String(Math.floor(pitch / 12) - 2); }
function pointAt(x, y) {
    var g = geometry();
    var closest = 36;
    var selected = -1;
    var i;
    var p;
    var distance;
    if (!finite(x) || !finite(y) || x < g.x || x > g.x + g.width || y < g.y || y > g.y + g.height) { return -1; }
    for (i = 0; i < 128; i += 1) {
        p = position(points[i], g);
        distance = (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y);
        if (distance < closest) { closest = distance; selected = i; }
    }
    return selected;
}
function onidle(x, y) {
    var selected = pointAt(x, y);
    if (selected !== hoverPitch) { hoverPitch = selected; mgraphics.redraw(); }
}
function onidleout() {
    if (hoverPitch !== -1) { hoverPitch = -1; mgraphics.redraw(); }
}
function color(c) { mgraphics.set_source_rgba(c[0], c[1], c[2], c[3]); }
function rect(x, y, w, h, c) {
    if (w <= 0 || h <= 0) { return; }
    color(c); mgraphics.rectangle(x, y, w, h); mgraphics.fill();
}
function dot(p, marker) {
    var r = marker.radius;
    color(marker.color);
    mgraphics.ellipse(p.x - r, p.y - r, r * 2, r * 2);
    mgraphics.fill();
}
function drawLegend(g) {
    var y = g.canvasHeight - 8;
    var x = g.x;
    var gap = 8;
    var i;
    var marker;
    var pitch;
    mgraphics.select_font_face("Arial"); mgraphics.set_font_size(9);
    for (i = 0; i < markers.length; i += 1) {
        marker = markers[i];
        dot({ x: x + 3, y: y }, marker);
        x += 10;
        color(C.caption);
        mgraphics.move_to(x, y + 3);
        mgraphics.show_text(marker.label);
        x += mgraphics.text_measure(marker.label)[0] + gap;
    }
    if (hoverPitch >= 0) {
        pitch = noteName(hoverPitch) + "  [" + String(hoverPitch) + "]";
        mgraphics.move_to(g.x + g.width - mgraphics.text_measure(pitch)[0], y + 3);
        mgraphics.show_text(pitch);
    }
}
function drawGrid(g) {
    var i;
    color(C.grid); mgraphics.set_line_width(0.6);
    for (i = 1; i < 16; i += 1) {
        mgraphics.move_to(g.x + g.width * i / 16, g.y);
        mgraphics.line_to(g.x + g.width * i / 16, g.y + g.height);
    }
    for (i = 1; i < 8; i += 1) {
        mgraphics.move_to(g.x, g.y + g.height * i / 8);
        mgraphics.line_to(g.x + g.width, g.y + g.height * i / 8);
    }
    mgraphics.stroke();
}
function drawVoice(voice, g) {
    var p = position(voice, g);
    var r = voice.radius / 100 * g.unit;
    var previous = voice.seed !== seedValue;
    var tint = previous ? [0.61, 0.76, 0.79, 0.35] : [0.22, 0.88, 0.89, 0.6];
    if (r > 0) {
        color(previous ? [0.61, 0.76, 0.79, 0.025] : [0.22, 0.88, 0.89, 0.055]);
        mgraphics.ellipse(p.x - r, p.y - r, r * 2, r * 2); mgraphics.fill();
        color(tint); mgraphics.set_line_width(0.8);
        mgraphics.ellipse(p.x - r, p.y - r, r * 2, r * 2); mgraphics.stroke();
    }
    color(tint); mgraphics.set_line_width(0.8);
    mgraphics.move_to(p.x - 3, p.y); mgraphics.line_to(p.x + 3, p.y);
    mgraphics.move_to(p.x, p.y - 3); mgraphics.line_to(p.x, p.y + 3); mgraphics.stroke();
}
function paint() {
    var g = geometry();
    var key;
    var i;
    var pass;
    var data;
    var p;
    var voice;
    mgraphics.save();
    rect(0, 0, g.canvasWidth, g.canvasHeight, C.bg);
    rect(g.x, g.y, g.width, g.height, C.field);
    if (modeIndex === 2) { drawGrid(g); }
    for (key in voices) {
        if (voices.hasOwnProperty(key)) { drawVoice(voices[key], g); }
    }
    // Dim points first, then eligible and held points so overlaps stay legible.
    for (pass = 0; pass < markers.length; pass += 1) {
        for (i = 0; i < 128; i += 1) {
            data = pointData(i);
            if ((data.held ? 2 : data.eligible ? 1 : 0) !== pass) { continue; }
            p = position(data, g);
            dot(p, markers[pass]);
        }
    }
    for (key in voices) {
        if (!voices.hasOwnProperty(key)) { continue; }
        voice = voices[key];
        if (voice.seed === seedValue) { continue; }
        for (i = 0; i < voice.notes.length; i += 1) {
            // A ring preserves the old position without covering a new point at its center.
            p = position(voice.points[voice.notes[i]], g);
            color(C.previous); mgraphics.set_line_width(1);
            mgraphics.ellipse(p.x - 3, p.y - 3, 6, 6); mgraphics.stroke();
        }
    }
    if (hoverPitch >= 0) {
        p = position(points[hoverPitch], g);
        color(C.held); mgraphics.set_line_width(0.8);
        mgraphics.ellipse(p.x - 4, p.y - 4, 8, 8); mgraphics.stroke();
    }
    // Max's documented MGraphics API has no clip() method. Opaque masks clip
    // circles and edge dots to the plot without unsupported drawing calls.
    rect(0, 0, g.canvasWidth, g.y, C.bg);
    rect(0, g.y + g.height, g.canvasWidth, g.canvasHeight - g.y - g.height, C.bg);
    rect(0, g.y, g.x, g.height, C.bg);
    rect(g.x + g.width, g.y, g.canvasWidth - g.x - g.width, g.height, C.bg);
    color(C.border); mgraphics.set_line_width(1);
    mgraphics.rectangle(g.x, g.y, g.width, g.height); mgraphics.stroke();
    drawLegend(g);
    mgraphics.restore();
}
function bang() { mgraphics.redraw(); }
function loadbang() { mgraphics.redraw(); }
function onresize() { mgraphics.redraw(); }

finite.local = 1;
integer.local = 1;
recount.local = 1;
geometry.local = 1;
position.local = 1;
pointData.local = 1;
noteName.local = 1;
pointAt.local = 1;
color.local = 1;
rect.local = 1;
dot.local = 1;
drawLegend.local = 1;
drawGrid.local = 1;
drawVoice.local = 1;
