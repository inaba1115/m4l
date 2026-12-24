/* Polaris Modal — legacy Max jsui controller. ES5 only. */
autowatch = 1;
inlets = 1;
outlets = 6;

include("polaris.poles.js");

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 720;
var H = 169;
var MAX = PolarisPoles.MAX_MODES;
var sampleRate = 48000;
var sampleRateKnown = false;
var activeMode = 0;
var globalRadius = 0.9995;
var rotateHz = 0;
var transposeSt = 0;
var modes = PolarisPoles.defaultModes();
var poles = [];
var sections = { modal: [], allpass: [] };
var curve = [];
var selected = -1;
var generator = 0;
var generateCount = 8;
var circleCount = 5;
var circleLinkMode = 2;
var DEFAULT_LINEAR_LOW = 220;
var DEFAULT_LINEAR_HIGH = 1760;
var linearLow = DEFAULT_LINEAR_LOW;
var linearHigh = DEFAULT_LINEAR_HIGH;
var pendingLinearRange = null;
var rootMidi = 48;
var scaleIndex = 0;
var octaveRange = 3;
var keyboardBase = 48;
var controls = [];
var keyRects = [];
var drag = null;
var hoverText = "";

// Panel coordinates shared by drawing and pointer handling.
var frequencyField = { x: 152, y: 120, w: 128, h: 20 };
var radiusField = { x: 288, y: 120, w: 120, h: 20 };
var pageField = { x: 152, y: 144, w: 40, h: 24 };

var C = {
    bg: [0.055, 0.066, 0.075, 1],
    panel: [0.090, 0.106, 0.118, 1],
    edge: [0.19, 0.23, 0.25, 1],
    plot: [0.036, 0.046, 0.055, 1],
    secondary: [0.59, 0.67, 0.70, 1],
    text: [0.83, 0.88, 0.90, 1],
    muted: [0.47, 0.56, 0.59, 1],
    cyan: [0.22, 0.88, 0.89, 1],
    phase: [0.50, 0.70, 0.74, 1],
    white: [232 / 255, 247 / 255, 250 / 255, 1]
};

function finiteNumber(v, fallback) {
    v = Number(v);
    return isFinite(v) ? v : fallback;
}

function bound(v, low, high) { return Math.max(low, Math.min(high, v)); }
function log2(v) { return Math.log(v) / Math.LN2; }
// Linear from DC to 20 Hz, then logarithmic. Zero stays finite and editable;
// above 20 Hz, one position unit still represents one octave.
function frequencyPosition(hz) {
    hz = Math.max(0, hz);
    return hz <= 20 ? hz / 20 : 1 + log2(hz / 20);
}
function frequencyFromPosition(position) {
    return position <= 1 ? 20 * Math.max(0, position) : 20 * Math.pow(2, position - 1);
}
function color(c) { mgraphics.set_source_rgba(c[0], c[1], c[2], c[3]); }
function redraw() { mgraphics.redraw(); }

function textAt(s, x, y, size, c, bold, align) {
    color(c || C.text);
    mgraphics.select_font_face("Arial", "normal", bold ? "bold" : "normal");
    mgraphics.set_font_size(size || 10);
    if (align) { x -= mgraphics.text_measure(String(s))[0] * (align === "center" ? 0.5 : 1); }
    mgraphics.move_to(x, y);
    mgraphics.show_text(String(s));
}

function line(x1, y1, x2, y2, c, width) {
    color(c);
    mgraphics.set_line_width(width || 1);
    mgraphics.move_to(x1, y1);
    mgraphics.line_to(x2, y2);
    mgraphics.stroke();
}

function rect(x, y, w, h, fill, stroke) {
    mgraphics.rectangle(x, y, w, h);
    color(fill);
    mgraphics.fill();
    if (stroke) {
        mgraphics.rectangle(x + 0.5, y + 0.5, w - 1, h - 1);
        color(stroke);
        mgraphics.set_line_width(1);
        mgraphics.stroke();
    }
}

function disk(x, y, radius, c, filled, width) {
    mgraphics.ellipse(x - radius, y - radius, radius * 2, radius * 2);
    color(c);
    mgraphics.set_line_width(width || 1);
    if (filled) { mgraphics.fill(); } else { mgraphics.stroke(); }
}

function hzLabel(f) {
    if (Math.abs(f) >= 10000) { return (f / 1000).toFixed(2) + "k"; }
    if (Math.abs(f) >= 1000) { return (f / 1000).toFixed(3) + "k"; }
    return f.toFixed(1);
}

function noteLabel(midi) {
    var names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    midi = Math.round(midi);
    // Live labels MIDI 60 as C3. Keep the octave offset local to display.
    return names[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 2);
}

function coords(x, y) {
    var width = W;
    var height = H;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    return { x: x * W / width, y: y * H / height };
}

function recalculate() {
    poles = PolarisPoles.transformModes(modes, globalRadius, rotateHz, transposeSt, sampleRate);
    sections = PolarisPoles.coefficients(poles);
    if (selected >= modes.length) { selected = modes.length - 1; }
    buildCurve();
}

function buildCurve() {
    var low = 0;
    var high = sampleRate / 2;
    var highPosition = frequencyPosition(high);
    var frequencies = [];
    var responseSections = activeMode ? sections.allpass : sections.modal;
    var i, j, f, bandwidth, response;
    var offsets = [-12, -5, -2, -1, -0.5, -0.1, 0, 0.1, 0.5, 1, 2, 5, 12];
    for (i = 0; i <= 180; i++) {
        frequencies.push(i === 180 ? high : frequencyFromPosition(highPosition * i / 180));
    }
    /* Include exact pole frequencies: a fixed log grid misses narrow modes. */
    for (i = 0; i < poles.length; i++) {
        bandwidth = Math.max(0.005, (1 - poles[i].radius) * sampleRate / (2 * Math.PI));
        for (j = 0; j < offsets.length; j++) {
            f = poles[i].frequency + offsets[j] * bandwidth;
            if (f >= low && f <= high) { frequencies.push(f); }
        }
    }
    frequencies.sort(function (a, b) { return a - b; });
    curve = [];
    for (i = 0; i < frequencies.length; i++) {
        f = frequencies[i];
        response = PolarisPoles.response(responseSections, activeMode, sampleRate, f);
        curve.push({
            x: frequencyPosition(f) / highPosition,
            db: 20 * Math.log(Math.max(1e-12, response.magnitude)) / Math.LN10,
            phase: response.phase
        });
    }
}

function emitCoefficients(clearEngines) {
    var i, c;
    var flat = [];
    if (clearEngines) { outlet(2, "bang"); }
    for (i = 0; i < MAX; i++) {
        c = sections.modal[i] || [0, 0, 0, 0, 0];
        outlet(0, "setvalue", i + 1, "list", c[0], c[1], c[2], c[3], c[4]);
        c = sections.allpass[i] || [1, 0, 0, 0, 0];
        flat.push(c[0], c[1], c[2], c[3], c[4]);
    }
    outlet(1, flat);
}

function changed(clearEngines, notify) {
    modes = PolarisPoles.sanitizeModes(modes);
    recalculate();
    emitCoefficients(clearEngines);
    if (notify && typeof notifyclients === "function") { notifyclients(); }
    redraw();
}

function mode(v) {
    activeMode = bound(Math.round(finiteNumber(v, activeMode)), 0, 1);
    buildCurve();
    redraw();
}

function radius(v) {
    globalRadius = bound(finiteNumber(v, globalRadius), PolarisPoles.MIN_RADIUS, PolarisPoles.MAX_RADIUS);
    changed(false, false);
}

function rotate(v) {
    rotateHz = finiteNumber(v, rotateHz);
    changed(false, false);
}

function transpose(v) {
    transposeSt = bound(finiteNumber(v, transposeSt), -96, 96);
    changed(false, false);
}

function samplerate(v) {
    if (!isFinite(Number(v)) || Number(v) <= 0) { return; }
    sampleRate = bound(finiteNumber(v, sampleRate), 8000, 768000);
    sampleRateKnown = true;
    if (pendingLinearRange) {
        linearLow = pendingLinearRange[1];
        linearHigh = pendingLinearRange[2];
        pendingLinearRange = null;
    }
    linearLow = bound(linearLow, 0, sampleRate / 2);
    linearHigh = bound(linearHigh, 0, sampleRate / 2);
    drag = null;
    changed(false, false);
}

function bang() { recalculate(); emitCoefficients(false); redraw(); }
function loadbang() { bang(); }

function getvalueof() { return PolarisPoles.serialize(modes); }

function setvalueof() {
    var data;
    var restored;
    if (arguments.length === 1 && Object.prototype.toString.call(arguments[0]) === "[object Array]") {
        data = arguments[0];
    } else {
        data = Array.prototype.slice.call(arguments);
    }
    restored = PolarisPoles.deserialize(data);
    if (restored === null || typeof restored === "undefined") { return; }
    if (drag && drag.type !== "control") { drag = null; }
    modes = restored;
    selected = -1;
    changed(true, false);
}

// LinearRange is an independent Stored Only Blob. Restore never regenerates
// poles or echoes back to the parameter. Keep raw early recall values until
// dspstate~ reports the actual rate (the 48 kHz startup value is only a guess).
function linearrange() {
    var data = arguments.length === 1 && Object.prototype.toString.call(arguments[0]) === "[object Array]"
        ? arguments[0] : Array.prototype.slice.call(arguments);
    if (data.length !== 3 || data[0] !== 1
            || typeof data[1] !== "number" || !isFinite(data[1])
            || typeof data[2] !== "number" || !isFinite(data[2])) { return; }
    pendingLinearRange = sampleRateKnown ? null : data.slice(0);
    linearLow = bound(data[1], 0, sampleRate / 2);
    linearHigh = bound(data[2], 0, sampleRate / 2);
    drag = null;
    hoverText = "";
    redraw();
}

function publishLinearRange() {
    pendingLinearRange = null;
    outlet(4, [1, linearLow, linearHigh]);
}

// GeneratorSettings stores the editor's staged choices independently from
// PoleLayout and LinearRange. Recalling choices must never press GEN for the
// user: the saved poles may have been edited by hand after generation.
function generatorSettingsValue() {
    return [1, generator, generateCount, circleCount, circleLinkMode,
        rootMidi, scaleIndex, octaveRange, keyboardBase];
}

function generatorsettings() {
    var data = arguments.length === 1 && Object.prototype.toString.call(arguments[0]) === "[object Array]"
        ? arguments[0] : Array.prototype.slice.call(arguments);
    var i;
    if (data.length !== 9 || data[0] !== 1) { return; }
    for (i = 1; i < data.length; i++) {
        if (typeof data[i] !== "number" || !isFinite(data[i])) { return; }
    }
    generator = bound(Math.round(data[1]), 0, 3);
    generateCount = bound(Math.round(data[2]), 1, MAX);
    circleCount = bound(Math.round(data[3]), 1, PolarisPoles.MAX_CIRCLE_VERTICES);
    circleLinkMode = bound(Math.round(data[4]), 0, 2);
    rootMidi = bound(Math.round(data[5]), 0, 115);
    scaleIndex = bound(Math.round(data[6]), 0, PolarisPoles.SCALE_NAMES.length - 1);
    octaveRange = bound(Math.round(data[7]), 1, 8);
    keyboardBase = bound(Math.round(data[8] / 12) * 12, 0, 84);
    drag = null;
    hoverText = "";
    redraw();
}

function generatorSettingsChanged(previous) {
    return previous.join(",") !== generatorSettingsValue().join(",");
}

function publishGeneratorSettings() { outlet(5, generatorSettingsValue()); }

function reset() {
    modes = PolarisPoles.defaultModes();
    selected = -1;
    changed(true, true);
}

function clear() {
    if (!modes.length) { return; }
    modes = [];
    selected = -1;
    changed(true, true);
}

function removeSelected() {
    if (selected < 0 || selected >= modes.length) { return; }
    modes.splice(selected, 1);
    selected = Math.min(selected, modes.length - 1);
    changed(true, true);
}

/* Unfold the effective frequency using the nearest existing base-frequency
   preimage. This keeps edits continuous through Rotate/Transpose aliasing. */
function inverseFrequency(targetHz, referenceHz) {
    var factor = Math.pow(2, transposeSt / 12);
    var previous = finiteNumber(referenceHz, targetHz / factor);
    var best = previous;
    var bestDistance = Infinity;
    var signs = [1, -1];
    var i, k, nearestK, candidate, distance;
    for (i = 0; i < signs.length; i++) {
        nearestK = Math.round((previous * factor + rotateHz - signs[i] * targetHz) / sampleRate);
        for (k = nearestK - 1; k <= nearestK + 1; k++) {
            candidate = (signs[i] * targetHz + k * sampleRate - rotateHz) / factor;
            if (candidate < -PolarisPoles.MAX_BASE_FREQUENCY || candidate > PolarisPoles.MAX_BASE_FREQUENCY) { continue; }
            distance = Math.abs(candidate - previous);
            if (distance < bestDistance) { best = candidate; bestDistance = distance; }
        }
    }
    return best;
}

function effectiveSelected() {
    var i;
    for (i = 0; i < poles.length; i++) {
        if (poles[i].sourceIndex === selected) { return poles[i]; }
    }
    return selected >= 0 && selected < poles.length ? poles[selected] : null;
}

function setSelectedFrequency(hz) {
    if (selected < 0 || selected >= modes.length) { return; }
    hz = bound(hz, 0, sampleRate / 2);
    modes[selected].frequency = inverseFrequency(hz, modes[selected].frequency);
}

function setSelectedRadius(r) {
    if (selected < 0 || selected >= modes.length) { return; }
    modes[selected].radiusRatio = bound(r, PolarisPoles.MIN_RADIUS, PolarisPoles.MAX_RADIUS) / globalRadius;
}

function generate() {
    if (generator === 1) {
        hoverText = "Click keys to add or remove modes";
        redraw();
        return;
    }
    if (generator === 2) {
        modes = PolarisPoles.scaleModes(generateCount, rootMidi, scaleIndex, Math.min(127, rootMidi + octaveRange * 12));
    } else if (generator === 3) {
        modes = PolarisPoles.circleModes(circleCount, sampleRate);
    } else {
        modes = PolarisPoles.linearModes(generateCount, Math.min(linearLow, linearHigh), Math.max(linearLow, linearHigh), sampleRate);
    }
    selected = modes.length ? 0 : -1;
    changed(true, true);
}

// Dialog replies arrive asynchronously, with a fixed low/high target in the
// patch. Validate text as data; never evaluate a Max message or JS expression.
function linearinput(which, value) {
    var match, hz, previous;
    if (arguments.length !== 2 || (which !== "low" && which !== "high")) { return; }
    if (typeof value !== "string" && typeof value !== "number") { return; }
    match = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*(hz|k|khz)?\s*$/i.exec(String(value));
    hz = match ? Number(match[1]) * (match[2] && match[2].toLowerCase() !== "hz" ? 1000 : 1) : NaN;
    if (!isFinite(hz)) {
        hoverText = "Enter Hz, e.g. 220 or 1.76k";
        redraw();
        return;
    }
    hz = bound(hz, 0, sampleRate / 2);
    previous = which === "low" ? linearLow : linearHigh;
    if (which === "low") { linearLow = hz; }
    else { linearHigh = hz; }
    drag = null;
    hoverText = (which === "low" ? "Lo" : "Hi") + " set / press GEN";
    if (hz !== previous) { publishLinearRange(); }
    redraw();
}

function makeControl(id, x, w, label, stepper) {
    controls.push({ id: id, x: x, y: 4, w: w, h: 24, label: label, stepper: stepper });
}

function buildControls() {
    controls = [];
    makeControl("generator", 152, 80, ["LINEAR", "KEYBOARD", "SCALE", "CIRCLE"][generator], false);
    makeControl("count", 236, 56, "N " + (generator === 3 ? circleCount : generateCount), true);
    if (generator === 2) {
        makeControl("root", 296, 56, noteLabel(rootMidi), true);
        makeControl("scale", 356, 96, PolarisPoles.SCALE_NAMES[scaleIndex], true);
        makeControl("octaves", 456, 60, octaveRange + " oct", true);
    } else if (generator === 1) {
        makeControl("keyboardbase", 296, 80, noteLabel(keyboardBase), true);
        makeControl("keyboardhint", 380, 136, "TOGGLE KEYS BELOW", false);
    } else if (generator === 3) {
        makeControl("circlelink", 296, 108, "LINK " + ["OFF", "POLY", "STAR"][circleLinkMode], false);
        makeControl("circlehint", 408, 108, "BASE VERTICES", false);
    } else {
        makeControl("low", 296, 108, "Lo " + hzLabel(linearLow), true);
        makeControl("high", 408, 108, "Hi " + hzLabel(linearHigh), true);
    }
    makeControl("generate", 520, 44, "GEN", false);
    makeControl("delete", 568, 40, "DEL", false);
    makeControl("clear", 612, 40, "CLR", false);
    makeControl("reset", 656, 56, "RESET", false);
}

function drawControls() {
    var i, c, center;
    buildControls();
    for (i = 0; i < controls.length; i++) {
        c = controls[i];
        center = c.x + c.w / 2;
        if (c.id === "keyboardhint" || c.id === "circlehint") {
            textAt(c.label, center, 19, 9, C.muted, false, "center");
            continue;
        }
        rect(c.x, c.y, c.w, c.h, C.panel, C.edge);
        textAt(c.label, center, 20, 10, c.id === "generate" ? C.cyan : C.text, !c.stepper, "center");
        if (c.stepper) {
            textAt("-", c.x + 7, 20, 10, C.secondary, true, "center");
            textAt("+", c.x + c.w - 7, 20, 10, C.secondary, true, "center");
        }
    }
}

function polePoint(pole, conjugate, reciprocal) {
    var r = reciprocal ? 1 / pole.radius : pole.radius;
    var theta = conjugate ? -pole.theta : pole.theta;
    return { x: 73 + Math.cos(theta) * r * 46, y: 88 - Math.sin(theta) * r * 46 };
}

// Guides follow the actual edited poles. Coincident conjugates on the real
// axis are one visible vertex; distinct radii at the same angle remain apart.
function circleVertices() {
    var vertices = [];
    var i, j, k, point, dx, dy, duplicate, angle;
    for (i = 0; i < poles.length; i++) {
        for (j = 0; j < 2; j++) {
            point = polePoint(poles[i], j === 1, false);
            duplicate = false;
            for (k = 0; k < vertices.length; k++) {
                dx = point.x - vertices[k].x;
                dy = point.y - vertices[k].y;
                if (dx * dx + dy * dy < 1e-12) { duplicate = true; break; }
            }
            if (!duplicate) {
                angle = Math.atan2(88 - point.y, point.x - 73);
                if (Math.abs(angle) < 1e-12) { angle = 0; }
                if (angle < 0) { angle += 2 * Math.PI; }
                vertices.push({ x: point.x, y: point.y, angle: angle });
            }
        }
    }
    vertices.sort(function (a, b) { return a.angle - b.angle; });
    return vertices;
}

function drawCircleLinks() {
    var vertices, count, step, i, next;
    if (generator !== 3 || circleLinkMode === 0) { return; }
    vertices = circleVertices();
    count = vertices.length;
    if (count < 2) { return; }
    step = circleLinkMode === 2 ? Math.max(1, Math.floor((count - 1) / 2)) : 1;
    for (i = 0; i < (count === 2 ? 1 : count); i++) {
        next = vertices[(i + step) % count];
        line(vertices[i].x, vertices[i].y, next.x, next.y, C.muted, 0.8);
    }
}

function drawPlane() {
    var i, j, p, point, zero, d, dx, dy, boundary;
    textAt("POLARIS", 12, 18, 16, C.text, true);
    textAt(activeMode ? "ALLPASS" : "MODAL", 12, 31, 10, C.cyan, true);
    textAt("< " + (selected < 0 ? "--" : (selected + 1 < 10 ? "0" : "") + (selected + 1)) + "/" + (modes.length < 10 ? "0" : "") + modes.length + " >", 106, 31, 10, C.text, false, "center");
    disk(73, 88, 46, C.plot, true);
    line(16, 88, 130, 88, C.edge, 1);
    line(73, 34, 73, 142, C.edge, 1);
    disk(73, 88, 46, C.edge, false, 1);
    disk(73, 88, 23, C.edge, false, 1);
    textAt("0", 131, 100, 10, C.secondary);
    textAt("π", 10, 100, 10, C.secondary);
    drawCircleLinks();
    for (i = 0; i < poles.length; i++) {
        p = poles[i];
        for (j = 0; j < 2; j++) {
            point = polePoint(p, j === 1, false);
            if (activeMode) {
                zero = polePoint(p, j === 1, true);
                dx = zero.x - 73;
                dy = zero.y - 88;
                d = Math.sqrt(dx * dx + dy * dy);
                if (d <= 53) {
                    disk(zero.x, zero.y, 3.1, C.phase, false, 1);
                } else {
                    boundary = { x: 73 + dx * 53 / d, y: 88 + dy * 53 / d };
                    line(boundary.x - dx * 4 / d, boundary.y - dy * 4 / d, boundary.x, boundary.y, C.phase, 1);
                    line(boundary.x, boundary.y, boundary.x - dx * 3 / d - dy * 2 / d, boundary.y - dy * 3 / d + dx * 2 / d, C.phase, 1);
                    line(boundary.x, boundary.y, boundary.x - dx * 3 / d + dy * 2 / d, boundary.y - dy * 3 / d - dx * 2 / d, C.phase, 1);
                }
            }
            if (p.sourceIndex === selected || (typeof p.sourceIndex === "undefined" && i === selected)) {
                disk(point.x, point.y, 5.6, C.white, false, 1);
            }
            line(point.x - 2.7, point.y - 2.7, point.x + 2.7, point.y + 2.7, C.cyan, 1.4);
            line(point.x - 2.7, point.y + 2.7, point.x + 2.7, point.y - 2.7, C.cyan, 1.4);
        }
    }
    textAt("click: add / drag: tune", 12, 152, 9, C.muted);
    textAt("double-click: delete", 12, 164, 9, C.muted);
}

function drawResponse(phase) {
    var x = phase ? 436 : 152;
    var y = 44;
    var w = 276;
    var h = 60;
    var plotX = x + 24;
    var plotW = w - 28;
    var high = sampleRate / 2;
    var highPosition = frequencyPosition(high);
    var frequencies = [0, 100, 1000, 10000, high];
    var labels = ["0", "100", "1k", "10k", "NYQ"];
    var ticks = phase ? [Math.PI, 0, -Math.PI] : [0, -24, -48];
    var i, px, py, previousPhase, tickY;
    textAt(phase ? "WET PHASE / WRAPPED" : "WET MAGNITUDE / dB", x, 40, 10, phase ? C.phase : C.cyan, true);
    rect(x, y, w, h, C.plot);
    for (i = 0; i < ticks.length; i++) {
        tickY = phase ? y + (Math.PI - ticks[i]) / (2 * Math.PI) * h : y + (6 - ticks[i]) / 78 * h;
        line(plotX, tickY + 0.5, plotX + plotW, tickY + 0.5, C.edge, 1);
        textAt(phase ? ["+π", "0", "-π"][i] : String(ticks[i]), x + 4, bound(tickY + 3, y + 10, y + h - 2), 9, C.secondary);
    }
    for (i = 0; i < frequencies.length; i++) {
        if (i < frequencies.length - 1 && frequencies[i] >= high) { continue; }
        px = plotX + frequencyPosition(frequencies[i]) / highPosition * plotW;
        // Leave room for the Nyquist label at the right edge on low-rate hosts.
        if (i > 0 && i < frequencies.length - 1 && plotX + plotW - px < 32) { continue; }
        line(px, y, px, y + h, C.edge, 1);
        textAt(labels[i], px, 116, 9, C.secondary, false,
            i === 0 ? null : (i === frequencies.length - 1 ? "right" : "center"));
    }
    color(phase ? C.phase : C.cyan);
    mgraphics.set_line_width(1.2);
    for (i = 0; i < curve.length; i++) {
        px = plotX + curve[i].x * plotW;
        py = phase ? y + (Math.PI - curve[i].phase) / (2 * Math.PI) * h : y + (6 - bound(curve[i].db, -72, 6)) / 78 * h;
        if (i === 0 || (phase && Math.abs(curve[i].phase - previousPhase) > Math.PI)) {
            mgraphics.move_to(px, py);
        } else {
            mgraphics.line_to(px, py);
        }
        previousPhase = curve[i].phase;
    }
    mgraphics.stroke();
}

function drawField(field, label, enabled) {
    rect(field.x, field.y, field.w, field.h, enabled ? C.panel : C.bg, C.edge);
    textAt(label, field.x + 8, field.y + 14, 11, enabled ? C.text : C.muted);
}

function drawInspector() {
    var p = effectiveSelected();
    var t60;
    drawField(frequencyField, "Hz  " + (p ? p.frequency.toFixed(1) : "select a pole"), !!p);
    drawField(radiusField, "r  " + (p ? p.radius.toFixed(6) : "select a pole"), !!p);
    if (p) {
        if (p.frequency === 0 || p.frequency === sampleRate / 2) {
            // At either endpoint the conjugates coincide: the repeated-pole
            // response has an extra (n+1) factor, not just the r^n envelope.
            textAt("T60 n/a", 416, 134, 10, C.secondary);
        } else {
            t60 = PolarisPoles.radiusToT60(p.radius, sampleRate);
            textAt("T60 " + (t60 < 10 ? t60.toFixed(2) : t60.toFixed(1)) + "s", 416, 134, 10, C.secondary);
        }
    }
    textAt(hoverText || (generator === 0 ? "Alt-click Lo/Hi: type Hz" :
        (generator === 3 ? "GEN uses Rotate / Transpose" :
        (p ? "drag values / Shift: fine" : "16 conjugate pairs max / keys toggle notes"))),
        p ? 496 : 416, 133, 9, C.muted);
}

// Drawing and clicks must resolve a shared key to the same effective pole.
function keyMatch(note) {
    var best = -1;
    var bestDistance = Infinity;
    var i, pitch, index, distance;
    for (i = 0; i < poles.length; i++) {
        pitch = PolarisPoles.hzToMidi(poles[i].frequency);
        // Allow for log roundoff at exact half steps so ties go to the higher key.
        if (!isFinite(pitch) || Math.round(pitch + 1e-12) !== note) { continue; }
        index = typeof poles[i].sourceIndex === "number" ? poles[i].sourceIndex : i;
        if (index === selected) { return index; }
        distance = Math.abs(pitch - note);
        if (distance < bestDistance) {
            best = index;
            bestDistance = distance;
        }
    }
    return best;
}

function isBlack(note) {
    var pc = ((note % 12) + 12) % 12;
    return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

function buildKeys() {
    var x = pageField.x + pageField.w + 4;
    var width = (W - 8 - x) / 21;
    var whiteIndex = 0;
    var note, black, key;
    keyRects = [];
    for (note = keyboardBase; note < keyboardBase + 36; note++) {
        black = isBlack(note);
        key = { note: note, black: black, x: x + whiteIndex * width, y: pageField.y, w: width - 1, h: pageField.h };
        if (black) {
            key.x -= width * 0.31;
            key.w = width * 0.58;
            key.h = 14;
        } else {
            whiteIndex++;
        }
        keyRects.push(key);
    }
}

function drawKeys() {
    var pass, i, key, match, fill;
    buildKeys();
    rect(pageField.x, pageField.y, pageField.w, pageField.h, C.panel, C.edge);
    textAt(noteLabel(keyboardBase), pageField.x + pageField.w / 2, pageField.y + 10, 10, C.text, false, "center");
    textAt("-", pageField.x + 10, pageField.y + 21, 10, C.secondary, true, "center");
    textAt("+", pageField.x + 30, pageField.y + 21, 10, C.secondary, true, "center");
    for (pass = 0; pass < 2; pass++) {
        for (i = 0; i < keyRects.length; i++) {
            key = keyRects[i];
            if (key.black !== (pass === 1)) { continue; }
            match = keyMatch(key.note);
            fill = match >= 0 ? C.cyan : (key.black ? C.plot : C.panel);
            rect(key.x, key.y, key.w, key.h, fill, match === selected && selected >= 0 ? C.white : C.edge);
            if (!key.black && key.note % 12 === 0) {
                textAt(noteLabel(key.note), key.x + 3, key.y + key.h - 2, 9, match >= 0 ? C.bg : C.secondary);
            }
        }
    }
}

function paint() {
    var width = W;
    var height = H;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    mgraphics.save();
    mgraphics.scale(width / W, height / H);
    rect(0, 0, W, H, C.bg);
    line(144.5, 8, 144.5, H - 8, C.edge, 1);
    line(W - 0.5, 8, W - 0.5, H - 8, C.edge, 1);
    drawControls();
    drawPlane();
    drawResponse(false);
    drawResponse(true);
    drawInspector();
    drawKeys();
    mgraphics.restore();
}

function inside(x, y, r) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }

function hitPole(x, y) {
    var closest = -1;
    var distance = 64;
    var i, j, p, dx, dy, d;
    for (i = 0; i < poles.length; i++) {
        for (j = 0; j < 2; j++) {
            p = polePoint(poles[i], j === 1, false);
            dx = x - p.x;
            dy = y - p.y;
            d = dx * dx + dy * dy;
            if (d < distance) {
                distance = d;
                closest = typeof poles[i].sourceIndex === "number" ? poles[i].sourceIndex : i;
            }
        }
    }
    return closest;
}

function movePole(x, y) {
    var dx = (x - 73) / 46;
    var dy = (88 - y) / 46;
    setSelectedFrequency(Math.abs(Math.atan2(dy, dx)) * sampleRate / (2 * Math.PI));
    setSelectedRadius(Math.sqrt(dx * dx + dy * dy));
}

function toggleKey(note, shift) {
    var existing = keyMatch(note);
    var hz;
    if (existing >= 0) {
        selected = existing;
        if (shift) { redraw(); }
        else { removeSelected(); }
        return;
    }
    if (modes.length >= MAX) { hoverText = "16 pairs maximum / delete a pole first"; redraw(); return; }
    hz = PolarisPoles.midiToHz(note);
    modes.push({ frequency: inverseFrequency(hz, hz), radiusRatio: 1 });
    selected = modes.length - 1;
    hoverText = "";
    changed(true, true);
}

function controlValue(id) {
    if (id === "count") { return generator === 3 ? circleCount : generateCount; }
    if (id === "root") { return rootMidi; }
    if (id === "scale") { return scaleIndex; }
    if (id === "octaves") { return octaveRange; }
    if (id === "low") { return frequencyPosition(linearLow) * 12; }
    if (id === "high") { return frequencyPosition(linearHigh) * 12; }
    if (id === "keyboardbase") { return keyboardBase / 12; }
    return 0;
}

function controlLimits(id) {
    if (id === "count") { return [1, generator === 3 ? PolarisPoles.MAX_CIRCLE_VERTICES : MAX]; }
    if (id === "root") { return [0, 115]; }
    if (id === "scale") { return [0, PolarisPoles.SCALE_NAMES.length - 1]; }
    if (id === "octaves") { return [1, 8]; }
    if (id === "keyboardbase") { return [0, 7]; }
    return [0, frequencyPosition(sampleRate / 2) * 12];
}

function setControlValue(id, value) {
    var oldLow = linearLow;
    var oldHigh = linearHigh;
    var oldSettings = generatorSettingsValue();
    var limits = controlLimits(id);
    var hz;
    value = bound(value, limits[0], limits[1]);
    if (id === "count") {
        if (generator === 3) { circleCount = Math.round(value); }
        else { generateCount = Math.round(value); }
    }
    if (id === "root") { rootMidi = Math.round(value); }
    if (id === "scale") { scaleIndex = Math.round(value); }
    if (id === "octaves") { octaveRange = Math.round(value); }
    if (id === "keyboardbase") { keyboardBase = Math.round(value) * 12; }
    if (id === "low" || id === "high") {
        hz = value === limits[1] ? sampleRate / 2 : frequencyFromPosition(value / 12);
        if (id === "low") { linearLow = hz; }
        else { linearHigh = hz; }
    }
    if ((linearLow !== oldLow || linearHigh !== oldHigh)
            && !(drag && drag.type === "control" && drag.id === id)) { publishLinearRange(); }
    if (generatorSettingsChanged(oldSettings)
            && !(drag && drag.type === "control" && drag.id === id)) { publishGeneratorSettings(); }
    hoverText = "";
    redraw();
}

function activateControl(c, x, y) {
    var value;
    if (c.stepper) {
        value = controlValue(c.id);
        if (x < c.x + 15) { setControlValue(c.id, value - 1); }
        else if (x > c.x + c.w - 15) { setControlValue(c.id, value + 1); }
        else {
            drag = { type: "control", id: c.id, lastY: y, remainder: 0, initial: value,
                low: linearLow, high: linearHigh, settings: generatorSettingsValue() };
        }
        return;
    }
    if (c.id === "generator") { generator = (generator + 1) % 4; publishGeneratorSettings(); hoverText = ""; redraw(); }
    if (c.id === "circlelink") { circleLinkMode = (circleLinkMode + 1) % 3; publishGeneratorSettings(); redraw(); }
    if (c.id === "generate") { generate(); }
    if (c.id === "delete") { removeSelected(); }
    if (c.id === "clear") { clear(); }
    if (c.id === "reset") { reset(); }
}

function onclick(x, y, button, cmd, shift, capslock, option, ctrl) {
    var point = coords(x, y);
    var i, pass, hit, field;
    // Hit-test in panel coordinates, but measure relative drags in pointer pixels.
    var pointerY = y;
    x = point.x;
    y = point.y;
    drag = null;
    hoverText = "";
    buildControls();
    buildKeys();
    if (x >= 73 && x < 139 && y >= 21 && y < 34 && modes.length) {
        if (selected < 0) { selected = x < 106 ? modes.length - 1 : 0; }
        else { selected = (selected + (x < 106 ? modes.length - 1 : 1)) % modes.length; }
        redraw();
        return;
    }
    for (i = 0; i < controls.length; i++) {
        if (inside(x, y, controls[i])) {
            if (option && (controls[i].id === "low" || controls[i].id === "high")
                    && x >= controls[i].x + 15 && x <= controls[i].x + controls[i].w - 15) {
                outlet(3, controls[i].id, "symbol", String(controls[i].id === "low" ? linearLow : linearHigh));
                return;
            }
            activateControl(controls[i], x, pointerY);
            return;
        }
    }
    if (inside(x, y, pageField)) {
        setControlValue("keyboardbase", keyboardBase / 12 + (x < pageField.x + pageField.w / 2 ? -1 : 1));
        return;
    }
    for (pass = 1; pass >= 0; pass--) {
        for (i = 0; i < keyRects.length; i++) {
            if (keyRects[i].black === (pass === 1) && inside(x, y, keyRects[i])) {
                toggleKey(keyRects[i].note, shift);
                return;
            }
        }
    }
    field = inside(x, y, frequencyField) ? "frequency" : (inside(x, y, radiusField) ? "radius" : null);
    if (field && effectiveSelected()) {
        drag = { type: field, lastY: pointerY, changed: false };
        return;
    }
    if (x >= 10 && x <= 136 && y >= 34 && y <= 141) {
        hit = hitPole(x, y);
        if (hit >= 0) {
            selected = hit;
            if (cmd || ctrl) { removeSelected(); return; }
        } else {
            if (modes.length >= MAX) { hoverText = "16 pairs maximum / delete a pole first"; redraw(); return; }
            modes.push({ frequency: 440, radiusRatio: 1 });
            selected = modes.length - 1;
            movePole(x, y);
            changed(true, true);
        }
        drag = { type: "pole", changed: false };
        redraw();
    }
}

function dragStepper(delta, shift) {
    var id = drag.id;
    var limits = controlLimits(id);
    var steps, next;
    // Count in Shift pixels, as in N Circles. Only new motion uses the
    // current sensitivity. Keep partial steps when changing modifiers.
    drag.remainder += delta * (shift ? 1 : 3);
    steps = drag.remainder < 0 ? Math.ceil(drag.remainder / 18) : Math.floor(drag.remainder / 18);
    drag.remainder -= steps * 18;
    next = controlValue(id) + steps;
    // Even a partial push against a limit must not delay reversal.
    if ((next <= limits[0] && drag.remainder < 0) || (next >= limits[1] && drag.remainder > 0)) {
        drag.remainder = 0;
    }
    if (!steps) { return; }
    if ((id === "low" || id === "high") && Math.abs(next - drag.initial) < 1e-10) {
        // A log/exp round trip must not turn a return to the original step
        // into a saved edit of a precisely typed frequency.
        if (id === "low") { linearLow = drag.low; }
        else { linearHigh = drag.high; }
        redraw();
    } else { setControlValue(id, next); }
}

function ondrag(x, y, button, cmd, shift, capslock, option, ctrl) {
    var point, delta, p;
    if (!drag) { return; }
    if (!button) {
        if (drag.type === "control" && (drag.id === "low" || drag.id === "high")
                && (drag.low !== linearLow || drag.high !== linearHigh)) { publishLinearRange(); }
        if (drag.type === "control" && generatorSettingsChanged(drag.settings)) { publishGeneratorSettings(); }
        if (drag.changed && drag.type !== "control" && typeof notifyclients === "function") { notifyclients(); }
        drag = null;
        return;
    }
    if (!isFinite(y)) { return; }
    if (drag.type === "pole") {
        if (!isFinite(x)) { return; }
        point = coords(x, y);
        movePole(point.x, point.y);
    } else {
        delta = drag.lastY - y;
        if (!isFinite(delta) || !delta) { return; }
        drag.lastY = y;
        if (drag.type === "control") { dragStepper(delta, shift); return; }
        // Start each inspector delta at the current effective value, even
        // when automation changed the global transform during the gesture.
        p = effectiveSelected();
        if (!p) { drag = null; return; }
        if (drag.type === "frequency") {
            if (delta > 0 ? p.frequency >= sampleRate / 2 : p.frequency <= 0) { return; }
            setSelectedFrequency(frequencyFromPosition(frequencyPosition(p.frequency) + delta / (shift ? 1200 : 120)));
        } else {
            // A clipped effective radius can represent many stored ratios.
            // Leave that ratio intact until the pointer actually moves inward.
            if (delta > 0 ? p.radius >= PolarisPoles.MAX_RADIUS : p.radius <= PolarisPoles.MIN_RADIUS) { return; }
            setSelectedRadius(p.radius + delta * (shift ? 0.000001 : 0.0001));
        }
    }
    drag.changed = true;
    changed(false, false);
}

function ondblclick(x, y, button, cmd, shift, capslock, option, ctrl) {
    var point = coords(x, y);
    var hit, i, c, previous;
    buildControls();
    for (i = 0; i < controls.length; i++) {
        c = controls[i];
        if ((c.id === "low" || c.id === "high") && inside(point.x, point.y, c)
                && point.x >= c.x + 15 && point.x <= c.x + c.w - 15) {
            if (option) { drag = null; return; }
            previous = c.id === "low" ? linearLow : linearHigh;
            if (c.id === "low") { linearLow = DEFAULT_LINEAR_LOW; }
            else { linearHigh = DEFAULT_LINEAR_HIGH; }
            drag = null;
            hoverText = (c.id === "low" ? "Lo" : "Hi") + " reset / press GEN";
            if (previous !== (c.id === "low" ? linearLow : linearHigh)) { publishLinearRange(); }
            redraw();
            return;
        }
    }
    if (point.x < 10 || point.x > 136 || point.y < 34 || point.y > 141) { return; }
    hit = hitPole(point.x, point.y);
    if (hit >= 0) { selected = hit; removeSelected(); }
    drag = null;
}

function onresize() { redraw(); }

recalculate();
