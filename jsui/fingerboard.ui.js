/* Fingerboard — display-only Max jsui. ES5 for Max's legacy JavaScript engine.
 * Native Live controls own persistent settings; held MIDI notes are transient.
 * Strings run high to low, with open strings at the left. C3 is MIDI note 60.
 */
autowatch = 1;
inlets = 1;
outlets = 0;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 1090;
var H = 133;
var GRID_X = 92;
var GRID_Y = 16;
var GRID_WIDTH = W - GRID_X - 12;
var ROW_HEIGHT = 14;
var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var SCALE_NAMES = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic",
    "Whole", "Diminished", "Messiaen 3"];
/* Same pitch-class sets as N Circles and Polaris Modal; parity is tested. */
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
    row: [0.067, 0.081, 0.092, 1],
    grid: [0.19, 0.23, 0.25, 1],
    nut: [0.45, 0.55, 0.58, 1],
    header: [0.59, 0.67, 0.70, 1],
    text: [0.49, 0.57, 0.61, 1],
    scaleFill: [0.085, 0.25, 0.28, 1],
    scaleText: [0.54, 0.82, 0.84, 1],
    rootFill: [0.08, 0.41, 0.45, 1],
    rootText: [0.71, 1.0, 1.0, 1],
    held: [232 / 255, 247 / 255, 250 / 255, 1],
    marker: [0.22, 0.88, 0.89, 1],
    overflow: [0.35, 0.42, 0.45, 1]
};
var stringCount = 6;
var fretCount = 15;
var rootIndex = 0;
var scaleIndex = 0;
var tunings = [64, 59, 55, 50, 45, 40, 35, 30];
var heldCounts = [];
var initialNote;
for (initialNote = 0; initialNote < 128; initialNote += 1) { heldCounts[initialNote] = 0; }

function boundedInteger(value, low, high, fallback) {
    value = Number(value);
    return isFinite(value) ? Math.max(low, Math.min(high, Math.round(value))) : fallback;
}

function validIndex(value, limit) {
    value = Number(value);
    return isFinite(value) && value === Math.floor(value) && value >= 0 && value < limit;
}

function pitchClass(note) { return ((note % 12) + 12) % 12; }

function noteName(note) {
    return NOTE_NAMES[pitchClass(note)] + String(Math.floor(note / 12) - 2);
}

function scaleIncludes(note) {
    var interval = pitchClass(note - rootIndex);
    var intervals = SCALES[scaleIndex];
    var i;
    for (i = 0; i < intervals.length; i += 1) {
        if (intervals[i] === interval) { return true; }
    }
    return false;
}

function cellBounds(slot, fret) {
    var width = GRID_WIDTH / (fretCount + 1);
    return {
        x: GRID_X + fret * width,
        y: GRID_Y + slot * ROW_HEIGHT,
        width: width,
        height: ROW_HEIGHT
    };
}

function cellData(slot, fret) {
    var note = tunings[slot] + fret;
    var midiValid = note <= 127;
    return {
        note: note,
        label: noteName(note),
        isRoot: pitchClass(note) === rootIndex,
        inScale: scaleIncludes(note),
        midiValid: midiValid,
        isHeld: midiValid && heldCounts[note] > 0
    };
}

function string_count(value) {
    var next = boundedInteger(value, 1, 8, stringCount);
    if (next !== stringCount) { stringCount = next; mgraphics.redraw(); }
}

function fret_count(value) {
    var next = boundedInteger(value, 12, 24, fretCount);
    if (next !== fretCount) { fretCount = next; mgraphics.redraw(); }
}

function root(value) {
    var next = boundedInteger(value, 0, 11, rootIndex);
    if (next !== rootIndex) { rootIndex = next; mgraphics.redraw(); }
}

function scale(value) {
    var next = boundedInteger(value, 0, 7, scaleIndex);
    if (next !== scaleIndex) { scaleIndex = next; mgraphics.redraw(); }
}

function tuning(slot, value) {
    var next;
    if (!validIndex(slot, 8)) { return; }
    slot = Number(slot);
    next = boundedInteger(value, 0, 127, tunings[slot]);
    if (next !== tunings[slot]) { tunings[slot] = next; mgraphics.redraw(); }
}

/* Counts are aggregated by exact MIDI pitch across channels. Multiple unison
 * fingerings light together, while a different octave remains independent.
 * No fade or minimum flash duration: the display follows held notes exactly.
 */
function held(note, count) {
    if (!validIndex(note, 128) || !isFinite(Number(count))) { return; }
    note = Number(note);
    count = Math.max(0, Math.floor(Number(count)));
    if (count !== heldCounts[note]) { heldCounts[note] = count; mgraphics.redraw(); }
}

function clear() {
    var note;
    var changed = false;
    for (note = 0; note < 128; note += 1) {
        if (heldCounts[note] !== 0) { heldCounts[note] = 0; changed = true; }
    }
    if (changed) { mgraphics.redraw(); }
}

function color(c, alpha) {
    mgraphics.set_source_rgba(c[0], c[1], c[2], alpha === undefined ? c[3] : alpha);
}

function centeredLabel(text, x, centerY, c, bold) {
    var measured;
    color(c);
    if (bold) { mgraphics.select_font_face("Arial", "bold"); }
    else { mgraphics.select_font_face("Arial"); }
    mgraphics.set_font_size(10);
    measured = mgraphics.text_measure(text);
    mgraphics.move_to(x - measured[0] / 2, centerY + 3.4);
    mgraphics.show_text(text);
}

function paint() {
    var width = W;
    var height = H;
    var slot;
    var fret;
    var bounds;
    var cell;
    var textColor;
    var marker;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    mgraphics.save();
    mgraphics.scale(width / W, height / H);
    color(C.bg);
    mgraphics.rectangle(0, 0, W, H);
    mgraphics.fill();
    for (fret = 0; fret <= fretCount; fret += 1) {
        bounds = cellBounds(0, fret);
        marker = fret > 0 && (fret % 12 === 0 || fret % 12 === 3 ||
            fret % 12 === 5 || fret % 12 === 7 || fret % 12 === 9);
        centeredLabel(String(fret), bounds.x + bounds.width / 2, GRID_Y / 2,
            marker ? C.marker : C.header, marker);
    }
    for (slot = 0; slot < stringCount; slot += 1) {
        bounds = cellBounds(slot, 0);
        color(slot % 2 === 0 ? C.row : C.bg);
        mgraphics.rectangle(GRID_X, bounds.y, GRID_WIDTH, ROW_HEIGHT);
        mgraphics.fill();
        centeredLabel(String(slot + 1), 16, bounds.y + ROW_HEIGHT / 2, C.header, false);
        /* The x=28..84 tuning column is drawn by native Live note controls. */
        for (fret = 0; fret <= fretCount; fret += 1) {
            bounds = cellBounds(slot, fret);
            cell = cellData(slot, fret);
            if (cell.inScale) {
                color(cell.isRoot ? C.rootFill : C.scaleFill, cell.midiValid ? 1 : 0.35);
                mgraphics.rectangle_rounded(bounds.x + 2, bounds.y + 1,
                    bounds.width - 4, bounds.height - 2, 3, 3);
                mgraphics.fill();
            }
            if (cell.isHeld) {
                color(C.held);
                mgraphics.set_line_width(1);
                mgraphics.rectangle_rounded(bounds.x + 2.5, bounds.y + 1.5,
                    bounds.width - 5, bounds.height - 3, 3, 3);
                mgraphics.stroke();
            }
            /* A high custom tuning can exceed MIDI 127 at the upper frets.
             * Keep those pitch labels and subdued scale colors, never wrap
             * their MIDI highlights back into the valid note range.
             */
            textColor = cell.isHeld ? C.held : (!cell.midiValid ? C.overflow :
                (cell.isRoot ? C.rootText : (cell.inScale ? C.scaleText : C.text)));
            centeredLabel(cell.label, bounds.x + bounds.width / 2,
                bounds.y + ROW_HEIGHT / 2, textColor, cell.isRoot || cell.isHeld);
        }
    }
    for (fret = 0; fret <= fretCount + 1; fret += 1) {
        bounds = cellBounds(0, fret);
        color(fret === 1 ? C.nut : C.grid);
        mgraphics.set_line_width(fret === 1 ? 2 : 1);
        mgraphics.move_to(bounds.x, GRID_Y);
        mgraphics.line_to(bounds.x, GRID_Y + stringCount * ROW_HEIGHT);
        mgraphics.stroke();
    }
    mgraphics.restore();
}

function bang() { mgraphics.redraw(); }
function onresize() { mgraphics.redraw(); }

/* Model/drawing helpers are not Max message selectors. */
boundedInteger.local = 1;
validIndex.local = 1;
pitchClass.local = 1;
noteName.local = 1;
scaleIncludes.local = 1;
cellBounds.local = 1;
cellData.local = 1;
color.local = 1;
centeredLabel.local = 1;
