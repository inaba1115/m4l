/* N Circles transpose input. Legacy Max jsui, ES5 only.
 * The native Live number parameter owns the actual semitone value, persistence
 * and automation. This view only changes the order of manual gestures.
 */
autowatch = 1;
inlets = 1;
outlets = 2;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 64;
var H = 23;
var SIDE = 16;
var current = 0;
var orderIndex = 0;
var rootReady = false;
var orderReady = false;
var drag = null;
var inputError = false;

function _finite(v) { return typeof v === "number" && isFinite(v); }
_finite.local = 1;

function _root(v) { return _finite(v) && v === Math.floor(v) && v >= 0 && v <= 11; }
_root.local = 1;

function _ready() { return rootReady && orderReady; }
_ready.local = 1;

function _size() {
    if (typeof box !== "undefined" && box.rect) {
        return [Math.max(1, box.rect[2] - box.rect[0]), Math.max(1, box.rect[3] - box.rect[1])];
    }
    return [W, H];
}
_size.local = 1;

function _hit(x, y) {
    var dimensions;
    if (!_finite(x) || !_finite(y)) { return -1; }
    dimensions = _size();
    if (x < 0 || x >= dimensions[0] || y < 0 || y >= dimensions[1]) { return -1; }
    x = x * W / dimensions[0];
    return x < SIDE ? 0 : (x >= W - SIDE ? 2 : 1);
}
_hit.local = 1;

// Feedback is silent. The same-value echo after an edit keeps its partial drag;
// a different external value takes ownership and cancels the current gesture.
function setroot(v) {
    if (!_root(v)) { return; }
    if (!rootReady || v !== current) { drag = null; }
    current = v === 0 ? 0 : v;
    rootReady = true;
    inputError = false;
    mgraphics.redraw();
}

function setorder(v) {
    if (v !== 0 && v !== 1) { return; }
    orderIndex = v;
    orderReady = true;
    drag = null;
    inputError = false;
    mgraphics.redraw();
}

function _commit(v) {
    inputError = false;
    if (v === current) { mgraphics.redraw(); return; }
    // Update before output: the native parameter can echo synchronously.
    current = v;
    mgraphics.redraw();
    outlet(0, current);
}
_commit.local = 1;

function _step(steps) {
    var stride = orderIndex === 0 ? 7 : 1;
    _commit(((current + (steps % 12) * stride) % 12 + 12) % 12);
}
_step.local = 1;

function _dialog() {
    drag = null;
    inputError = false;
    mgraphics.redraw();
    // A symbol both opens and prefills the native mode-0 dialog.
    outlet(1, "symbol", String(current));
}
_dialog.local = 1;

function typedroot(value) {
    var valid = false;
    drag = null;
    if (!_ready()) { return; }
    if (arguments.length === 1) {
        if (typeof value === "string") {
            // Do not let empty text, decimals, exponents or extra atoms become
            // valid roots through Number() coercion or a clipping number box.
            valid = /^\s*(?:0|[1-9][0-9]*)\s*$/.test(value);
            if (valid) { value = Number(value); }
        } else { valid = typeof value === "number"; }
        valid = valid && _root(value);
    }
    if (!valid) {
        inputError = true;
        mgraphics.redraw();
        return;
    }
    _commit(value === 0 ? 0 : value);
}

function onclick(x, y, button, mod1, shift, caps, opt, mod2) {
    var hit;
    drag = null;
    if (!_ready() || !button) { return; }
    hit = _hit(x, y);
    if (hit < 0) { return; }
    inputError = false;
    if (hit === 0) { _step(-1); }
    else if (hit === 2) { _step(1); }
    else if (opt) { _dialog(); }
    else { drag = { lastY: y, remainder: 0 }; mgraphics.redraw(); }
}

function ondrag(x, y, button, mod1, shift, caps, opt, mod2) {
    var delta, steps;
    if (!button) { drag = null; return; }
    if (!_ready() || !drag || !_finite(y)) { return; }
    delta = drag.lastY - y;
    if (!_finite(delta)) { return; }
    drag.lastY = y;
    // Accumulate fine-sensitivity pixels: three per normal pixel, one per
    // Shift pixel. Integer mouse deltas stay exact, including six separate
    // one-pixel moves. Modifier changes and synchronous echoes keep progress.
    drag.remainder += delta * (shift ? 1 : 3);
    steps = drag.remainder < 0 ? Math.ceil(drag.remainder / 18) : Math.floor(drag.remainder / 18);
    if (!steps) { return; }
    drag.remainder -= steps * 18;
    _step(steps);
}

function ondblclick(x, y, button, mod1, shift, caps, opt, mod2) {
    drag = null;
    if (!_ready() || !button || _hit(x, y) !== 1 || opt) { return; }
    _dialog();
}

function paint() {
    var dimensions = _size();
    var label = rootReady ? String(current) : "--";
    mgraphics.save();
    mgraphics.scale(dimensions[0] / W, dimensions[1] / H);
    mgraphics.set_source_rgba(0.055, 0.066, 0.075, 1);
    mgraphics.rectangle(0, 0, W, H);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.19, 0.23, 0.25, 1);
    mgraphics.set_line_width(1);
    mgraphics.rectangle(0.5, 0.5, W - 1, H - 1);
    mgraphics.move_to(SIDE + 0.5, 0);
    mgraphics.line_to(SIDE + 0.5, H);
    mgraphics.move_to(W - SIDE - 0.5, 0);
    mgraphics.line_to(W - SIDE - 0.5, H);
    mgraphics.stroke();
    if (_ready()) { mgraphics.set_source_rgba(0.22, 0.88, 0.89, 1); }
    else { mgraphics.set_source_rgba(0.47, 0.56, 0.59, 1); }
    mgraphics.move_to(5, 11.5);
    mgraphics.line_to(11, 11.5);
    mgraphics.move_to(W - 11, 11.5);
    mgraphics.line_to(W - 5, 11.5);
    mgraphics.move_to(W - 8, 8.5);
    mgraphics.line_to(W - 8, 14.5);
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.89, 0.94, 0.95, 1);
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(11);
    mgraphics.move_to(W / 2 - label.length * 3.1, 15.5);
    mgraphics.show_text(label);
    if (inputError) {
        mgraphics.set_source_rgba(0.82, 0.40, 0.72, 1);
        mgraphics.move_to(SIDE + 4, H - 3);
        mgraphics.line_to(W - SIDE - 4, H - 3);
        mgraphics.stroke();
    }
    mgraphics.restore();
}

function onresize() { mgraphics.redraw(); }

function notifydeleted() { drag = null; }
