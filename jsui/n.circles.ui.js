/* N Circles — display-only Max jsui. ES5 for Max's legacy JavaScript engine.
 * Native Live controls own persistent parameters; MIDI highlights are transient.
 */
autowatch = 1;
inlets = 1;
outlets = 0;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 184;
var H = 169;
var CENTER_X = 92;
var CENTER_Y = 84.5;
var RADIUS = 52;
var LABEL_RADIUS = 69;
var MIN_FLASH_MS = 90;
var FADE_MS = 160;
var FRAME_MS = 16;
var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var SCALE_NAMES = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic",
    "Whole", "Diminished", "Messiaen 3"];
/* Kept identical to javascript/polaris.poles.js; covered by the scale parity test. */
var SCALES = [
    [0, 2, 4, 5, 7, 9, 11],
    [0, 2, 3, 5, 7, 8, 10],
    [0, 2, 3, 5, 7, 9, 10],
    [0, 2, 4, 7, 9],
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    [0, 2, 4, 6, 8, 10],
    [0, 1, 3, 4, 6, 7, 9, 10],
    [0, 2, 3, 4, 6, 7, 8, 10, 11]
];
var C = {
    bg: [0.055, 0.066, 0.075, 1],
    ring: [0.24, 0.30, 0.33, 1],
    point: [0.43, 0.51, 0.55, 1],
    text: [0.65, 0.73, 0.76, 1],
    lit: [0.55, 1.0, 1.0, 1],
    shapes: [
        [0.22, 0.88, 0.89, 1],
        [0.30, 0.59, 1.00, 1],
        [0.70, 0.52, 1.00, 1]
    ]
};
var orderIndex = 0;
var scaleIndices = [0, 0, 0];
var transposes = [0, 0, 0];
var hiddenSlots = [false, true, true];
var heldCounts = [];
var onsets = [];
var fadeStarts = [];
var timerScheduled = false;
var fadeTask = new Task(fadeTick, this);
var initialPc;
for (initialPc = 0; initialPc < 12; initialPc += 1) {
    heldCounts[initialPc] = 0;
    onsets[initialPc] = 0;
    fadeStarts[initialPc] = -1;
}

function boundedInteger(value, low, high, fallback) {
    value = Number(value);
    return isFinite(value) ? Math.max(low, Math.min(high, Math.round(value))) : fallback;
}

function validIndex(value, limit) {
    value = Number(value);
    return isFinite(value) && value === Math.floor(value) && value >= 0 && value < limit;
}

function pitchClass(value) { return ((value % 12) + 12) % 12; }

/* Seven is its own inverse modulo twelve. Position zero is always C. */
function positionIndex(pc, ordering) {
    return pitchClass(pc * (ordering === 1 ? 1 : 7));
}

function circlePoint(pc, ordering, radius) {
    var index = positionIndex(pc, ordering);
    var angle = -Math.PI / 2 + index * Math.PI / 6;
    return {
        pc: pitchClass(pc),
        index: index,
        x: CENTER_X + radius * Math.cos(angle),
        y: CENTER_Y + radius * Math.sin(angle)
    };
}

/* Sorting by position joins adjacent selected points around the circle.
 * Transposition changes only the pitch classes: the polygon therefore rotates.
 */
function polygonPoints(scaleNumber, root, ordering) {
    var intervals = SCALES[boundedInteger(scaleNumber, 0, 7, 0)];
    var points = [];
    var i;
    root = boundedInteger(root, 0, 11, 0);
    for (i = 0; i < intervals.length; i += 1) {
        points.push(circlePoint(pitchClass(intervals[i] + root), ordering, RADIUS));
    }
    points.sort(function (a, b) { return a.index - b.index; });
    return points;
}

function flashAlpha(count, fadeStart, now) {
    if (count > 0) { return 1; }
    if (fadeStart < 0) { return 0; }
    return Math.max(0, Math.min(1, 1 - (now - fadeStart) / FADE_MS));
}

function needsAnimation(now) {
    var pc;
    for (pc = 0; pc < 12; pc += 1) {
        if (!heldCounts[pc] && fadeStarts[pc] >= 0 && now < fadeStarts[pc] + FADE_MS) {
            return true;
        }
    }
    return false;
}

function updateTimer(now) {
    if (needsAnimation(now)) {
        if (!timerScheduled) {
            timerScheduled = true;
            fadeTask.schedule(FRAME_MS);
        }
    } else if (timerScheduled) {
        fadeTask.cancel();
        timerScheduled = false;
    }
}

function fadeTick() {
    timerScheduled = false;
    mgraphics.redraw();
    updateTimer(Date.now());
}

function order(value) {
    orderIndex = boundedInteger(value, 0, 1, orderIndex);
    mgraphics.redraw();
}

function scale(slot, value) {
    if (!validIndex(slot, 3)) { return; }
    slot = Number(slot);
    scaleIndices[slot] = boundedInteger(value, 0, 7, scaleIndices[slot]);
    mgraphics.redraw();
}

function transpose(slot, value) {
    if (!validIndex(slot, 3)) { return; }
    slot = Number(slot);
    transposes[slot] = boundedInteger(value, 0, 11, transposes[slot]);
    mgraphics.redraw();
}

// Avoid Max's native "hidden" selector, which hides this whole jsui box.
function slot_hidden(slot, value) {
    if (!validIndex(slot, 3)) { return; }
    slot = Number(slot);
    hiddenSlots[slot] = boundedInteger(value, 0, 1, hiddenSlots[slot] ? 1 : 0) === 1;
    mgraphics.redraw();
}

/* The MIDI observer aggregates voices across all channels and octaves.
 * Releasing one of several matching pitch classes never starts a fade.
 */
function held(pc, count) {
    var now;
    var previous;
    if (!validIndex(pc, 12) || !isFinite(Number(count))) { return; }
    pc = Number(pc);
    count = Math.max(0, Math.floor(Number(count)));
    now = Date.now();
    previous = heldCounts[pc];
    heldCounts[pc] = count;
    if (count > 0) {
        if (count > previous) { onsets[pc] = now; }
        fadeStarts[pc] = -1;
    } else if (previous > 0) {
        fadeStarts[pc] = Math.max(now, onsets[pc] + MIN_FLASH_MS);
    }
    mgraphics.redraw();
    updateTimer(now);
}

function clear() {
    var pc;
    fadeTask.cancel();
    timerScheduled = false;
    for (pc = 0; pc < 12; pc += 1) {
        heldCounts[pc] = 0;
        onsets[pc] = 0;
        fadeStarts[pc] = -1;
    }
    mgraphics.redraw();
}

function color(c, alpha) {
    mgraphics.set_source_rgba(c[0], c[1], c[2], alpha === undefined ? c[3] : alpha);
}

function disk(x, y, radius, c, alpha) {
    color(c, alpha);
    mgraphics.ellipse(x - radius, y - radius, radius * 2, radius * 2);
    mgraphics.fill();
}

function polygonPath(points) {
    var i;
    mgraphics.move_to(points[0].x, points[0].y);
    for (i = 1; i < points.length; i += 1) {
        mgraphics.line_to(points[i].x, points[i].y);
    }
    mgraphics.close_path();
}

function centeredLabel(text, point, c) {
    var measured;
    color(c);
    mgraphics.select_font_face("Arial", "normal", "bold");
    mgraphics.set_font_size(11);
    measured = mgraphics.text_measure(text);
    mgraphics.move_to(point.x - measured[0] / 2, point.y + 4);
    mgraphics.show_text(text);
}

function paint() {
    var width = W;
    var height = H;
    var polygons = [];
    var now = Date.now();
    var slot;
    var pc;
    var point;
    var labelPoint;
    var alpha;
    var labelColor;
    var i;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    mgraphics.save();
    mgraphics.scale(width / W, height / H);
    color(C.bg);
    mgraphics.rectangle(0, 0, W, H);
    mgraphics.fill();
    color(C.ring);
    mgraphics.set_line_width(1);
    mgraphics.ellipse(CENTER_X - RADIUS, CENTER_Y - RADIUS, RADIUS * 2, RADIUS * 2);
    mgraphics.stroke();
    for (pc = 0; pc < 12; pc += 1) {
        point = circlePoint(pc, orderIndex, RADIUS);
        disk(point.x, point.y, 1.8, C.point);
    }
    /* Complete every fill before drawing any outlines, so an overlapping fill
     * never obscures a previously rendered outline or scale point.
     */
    for (slot = 0; slot < 3; slot += 1) {
        if (hiddenSlots[slot]) { continue; }
        polygons[slot] = polygonPoints(scaleIndices[slot], transposes[slot], orderIndex);
        polygonPath(polygons[slot]);
        color(C.shapes[slot], 0.14);
        mgraphics.fill();
    }
    for (slot = 0; slot < 3; slot += 1) {
        if (hiddenSlots[slot]) { continue; }
        polygonPath(polygons[slot]);
        color(C.shapes[slot], 0.90);
        mgraphics.set_line_width(1.5);
        mgraphics.stroke();
        for (i = 0; i < polygons[slot].length; i += 1) {
            point = polygons[slot][i];
            disk(point.x, point.y, 2.8, C.shapes[slot]);
        }
    }
    for (pc = 0; pc < 12; pc += 1) {
        labelPoint = circlePoint(pc, orderIndex, LABEL_RADIUS);
        alpha = flashAlpha(heldCounts[pc], fadeStarts[pc], now);
        labelColor = [
            C.text[0] + (C.lit[0] - C.text[0]) * alpha,
            C.text[1] + (C.lit[1] - C.text[1]) * alpha,
            C.text[2] + (C.lit[2] - C.text[2]) * alpha,
            1
        ];
        if (alpha > 0) {
            disk(labelPoint.x, labelPoint.y, 11, C.shapes[0], 0.06 * alpha);
            disk(labelPoint.x, labelPoint.y, 8, C.shapes[0], 0.09 * alpha);
        }
        centeredLabel(NOTE_NAMES[pc], labelPoint, labelColor);
    }
    mgraphics.restore();
}

function bang() { mgraphics.redraw(); }
function onresize() { mgraphics.redraw(); }
// Max invokes notifydeleted when this jsui is freed.
function notifydeleted() { fadeTask.cancel(); timerScheduled = false; }
