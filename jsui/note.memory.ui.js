/* Note Memory — latched 128-note keyboard. ES5 for Max's legacy jsui engine.
 * Row 1: MIDI 0–59; row 2: MIDI 60–127. Live's MIDI note 60 is C3.
 * The UI only publishes selection state: playback belongs to the MIDI core.
 */
autowatch = 1;
inlets = 1;
outlets = 1;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 816;
var KEY_HEIGHT = 48;
var BLACK_WIDTH = 12;
var BLACK_HEIGHT = 29;
var ROW_Y = [0, KEY_HEIGHT + 8];
var H = ROW_Y[1] + KEY_HEIGHT;
var LOWER_WHITES = 40;
var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var C = {
    bg: [0.036, 0.046, 0.055, 1],
    surface: [0.09, 0.106, 0.118, 1],
    white: [0.29, 0.34, 0.37, 1],
    black: [0.025, 0.035, 0.045, 1],
    selectedWhite: [0.22, 0.88, 0.89, 1],
    selectedBlack: [0.055, 0.47, 0.54, 1],
    text: [0.83, 0.88, 0.90, 1],
    selectedText: [0.055, 0.066, 0.075, 1],
    secondary: [0.59, 0.67, 0.70, 1],
    hover: [232 / 255, 247 / 255, 250 / 255, 1]
};
var selectedNotes = [];
var keys = [];
var hoverNote = -1;
// Round shared edges once so adjacent keys meet exactly. The upper row
// uses the first 35 white-key positions of the lower row.
function whiteEdge(index) { return Math.round(index * W / LOWER_WHITES); }
whiteEdge.local = 1;

var initialNote;
var initialWhite = 0;
for (initialNote = 0; initialNote < 128; initialNote += 1) {
    if (initialNote === 60) { initialWhite = 0; }
    selectedNotes[initialNote] = 0;
    var black = isBlack(initialNote);
    var edge = whiteEdge(initialWhite);
    keys[initialNote] = {
        x: black ? edge - BLACK_WIDTH / 2 : edge,
        y: ROW_Y[initialNote < 60 ? 0 : 1],
        width: black ? BLACK_WIDTH : whiteEdge(initialWhite + 1) - edge,
        height: black ? BLACK_HEIGHT : KEY_HEIGHT,
        black: black
    };
    if (!black) { initialWhite += 1; }
}

var statusX = keys[59].x + keys[59].width + 8;

function validPitch(value) {
    return typeof value === "number" && isFinite(value) && value === Math.floor(value)
        && value >= 0 && value < 128;
}

function isBlack(note) {
    var pc = note % 12;
    return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

function noteName(note) { return NOTE_NAMES[note % 12] + String(Math.floor(note / 12) - 2); }

function countSelected() {
    var total = 0;
    var note;
    for (note = 0; note < 128; note += 1) { total += selectedNotes[note]; }
    return total;
}

function emitSelection() { outlet(0, ["selection"].concat(selectedNotes)); }

function changed() {
    emitSelection();
    if (typeof notifyclients === "function") { notifyclients(); }
    mgraphics.redraw();
}

function remember(note) {
    if (!validPitch(note) || selectedNotes[note] === 1) { return; }
    selectedNotes[note] = 1;
    changed();
}

function forgetall() {
    var note;
    if (countSelected() === 0) { return; }
    for (note = 0; note < 128; note += 1) { selectedNotes[note] = 0; }
    changed();
}

/* A Stored Only Blob bound to this jsui calls these two functions. Recall is
 * atomic and tells the core to stop any generated voices before replacing
 * its selection. Neither recall nor startup can echo a parameter change.
 */
function getvalueof() { return [1].concat(selectedNotes); }

function setvalueof() {
    var data = arguments.length === 1 && Object.prototype.toString.call(arguments[0]) === "[object Array]"
        ? arguments[0] : Array.prototype.slice.call(arguments);
    var note;
    if (data.length !== 129 || data[0] !== 1) { return; }
    for (note = 1; note <= 128; note += 1) {
        if (data[note] !== 0 && data[note] !== 1) { return; }
    }
    selectedNotes = data.slice(1);
    outlet(0, "recall");
    emitSelection();
    mgraphics.redraw();
}

function inside(x, y, key) {
    return x >= key.x && x < key.x + key.width && y >= key.y && y < key.y + key.height;
}

/* Black keys overlap adjacent white keys and must win the hit test. */
function keyAt(x, y) {
    var note;
    var pass;
    for (pass = 0; pass < 2; pass += 1) {
        for (note = 0; note < 128; note += 1) {
            if (keys[note].black === (pass === 0) && inside(x, y, keys[note])) { return note; }
        }
    }
    return -1;
}

function localPoint(x, y) {
    var width = W;
    var height = H;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    return { x: x * W / width, y: y * H / height };
}

function onclick(x, y) {
    var point = localPoint(x, y);
    var note = keyAt(point.x, point.y);
    if (note < 0) { return; }
    selectedNotes[note] = selectedNotes[note] === 1 ? 0 : 1;
    hoverNote = note;
    changed();
}

function onidle(x, y) {
    var point = localPoint(x, y);
    var note = keyAt(point.x, point.y);
    if (note !== hoverNote) { hoverNote = note; mgraphics.redraw(); }
}

function onidleout() {
    if (hoverNote !== -1) { hoverNote = -1; mgraphics.redraw(); }
}

function color(c) { mgraphics.set_source_rgba(c[0], c[1], c[2], c[3]); }

function label(text, x, baseline, c, size) {
    color(c);
    mgraphics.select_font_face("Arial");
    mgraphics.set_font_size(size);
    mgraphics.move_to(x, baseline);
    mgraphics.show_text(text);
}

function drawKey(note) {
    var key = keys[note];
    var active = selectedNotes[note] === 1;
    // Reserve a one-pixel divider between white keys. The black keys
    // cover that seam and use their full hit width.
    var width = key.width - (key.black || note === 59 || note === 127 ? 0 : 1);
    var name;
    var textWidth;
    color(key.black ? (active ? C.selectedBlack : C.black) : (active ? C.selectedWhite : C.white));
    mgraphics.rectangle(key.x, key.y, width, key.height);
    mgraphics.fill();
    // A bright edge keeps a selected black key distinct on either white-key fill.
    if (key.black && active) {
        color(C.selectedWhite);
        mgraphics.rectangle(key.x + 2, key.y + key.height - 4, width - 4, 2);
        mgraphics.fill();
    }
    if (note === hoverNote) {
        color(active && !key.black ? C.selectedText : C.hover);
        mgraphics.set_line_width(1);
        mgraphics.rectangle(key.x + 0.5, key.y + 0.5, width - 1, key.height - 1);
        mgraphics.stroke();
    }
    if (note % 12 === 0) {
        name = noteName(note);
        mgraphics.select_font_face("Arial");
        mgraphics.set_font_size(9);
        textWidth = mgraphics.text_measure(name)[0];
        label(name, key.x + (width - textWidth) / 2, key.y + key.height - 5,
            active ? C.selectedText : C.text, 9);
    }
}

function paint() {
    var width = W;
    var height = H;
    var pass;
    var note;
    if (typeof box !== "undefined" && box.rect) {
        width = Math.max(1, box.rect[2] - box.rect[0]);
        height = Math.max(1, box.rect[3] - box.rect[1]);
    }
    mgraphics.save();
    mgraphics.scale(width / W, height / H);
    color(C.bg);
    mgraphics.rectangle(0, 0, W, H);
    mgraphics.fill();
    for (pass = 0; pass < 2; pass += 1) {
        for (note = 0; note < 128; note += 1) {
            if (keys[note].black === (pass === 1)) { drawKey(note); }
        }
    }
    color(C.surface);
    mgraphics.rectangle(statusX, 0, W - statusX, KEY_HEIGHT);
    mgraphics.fill();
    label("SELECTED", statusX + 8, 12, C.secondary, 10);
    label(String(countSelected()) + " / 128", statusX + 8, 28, C.text, 11);
    if (hoverNote >= 0) {
        label(noteName(hoverNote) + "  [" + String(hoverNote) + "]", statusX + 8, 43, C.hover, 10);
    }
    mgraphics.restore();
}

function bang() { emitSelection(); mgraphics.redraw(); }
function loadbang() { bang(); }
function onresize() { mgraphics.redraw(); }

/* Private helpers must not be callable as incoming Max message selectors. */
validPitch.local = 1;
isBlack.local = 1;
noteName.local = 1;
countSelected.local = 1;
emitSelection.local = 1;
changed.local = 1;
inside.local = 1;
keyAt.local = 1;
localPoint.local = 1;
color.local = 1;
label.local = 1;
drawKey.local = 1;
