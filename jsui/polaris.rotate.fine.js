/* Fine input for the native Rotate parameter. Legacy Max jsui, ES5 only. */
autowatch = 1;
inlets = 1;
outlets = 1;

mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var W = 92;
var H = 16;
var MIN_ROTATE = -12000;
var MAX_ROTATE = 12000;
var current = 0;
var ready = false;
var drag = null;

function finite(v) { return typeof v === "number" && isFinite(v); }
function bound(v) { return Math.max(MIN_ROTATE, Math.min(MAX_ROTATE, v)); }

// The existing native parameter owns initialization, persistence and automation.
// Its feedback must not emit again or quantize a restored/automated value.
function set(v) {
    if (!finite(v)) { return; }
    current = bound(v);
    ready = true;
    mgraphics.redraw();
}

function change(delta) {
    if (!ready || !finite(delta) || delta === 0) { return; }
    var next = bound(Math.round(bound(current + delta) * 10) / 10);
    if (next === 0) { next = 0; } // Normalize negative zero at the center.
    if (next === current) { return; }
    // Store first: native output may synchronously return through set().
    current = next;
    mgraphics.redraw();
    outlet(0, next);
}

function size() {
    if (typeof box !== "undefined" && box.rect) {
        return [Math.max(1, box.rect[2] - box.rect[0]), Math.max(1, box.rect[3] - box.rect[1])];
    }
    return [W, H];
}

function onclick(x, y, button, mod1, shift, caps, opt, mod2) {
    if (!ready || !button || !finite(x) || !finite(y)) { return; }
    var dimensions = size();
    if (x < 0 || x >= dimensions[0] || y < 0 || y >= dimensions[1]) { return; }
    var logicalX = x * W / dimensions[0];
    var step = shift ? 0.1 : 1;
    drag = null;
    if (logicalX < 18) {
        change(-step);
    } else if (logicalX >= W - 18) {
        change(step);
    } else {
        drag = { lastY: y };
    }
}

function ondrag(x, y, button, mod1, shift, caps, opt, mod2) {
    if (!button) { drag = null; return; }
    if (!ready || !drag || !finite(y)) { return; }
    var delta = drag.lastY - y;
    // Incremental deltas make modifier changes and reversal at a limit immediate.
    // Keep raw mouse pixels so the sensitivity does not depend on box height.
    drag.lastY = y;
    change(delta * (shift ? 0.1 : 1));
}

function paint() {
    var dimensions = size();
    mgraphics.save();
    mgraphics.scale(dimensions[0] / W, dimensions[1] / H);
    mgraphics.set_source_rgba(0.09, 0.106, 0.118, 1);
    mgraphics.rectangle(0, 0, W, H);
    mgraphics.fill();
    mgraphics.set_source_rgba(0.19, 0.23, 0.25, 1);
    mgraphics.set_line_width(1);
    mgraphics.rectangle(0.5, 0.5, W - 1, H - 1);
    mgraphics.move_to(18.5, 0);
    mgraphics.line_to(18.5, H);
    mgraphics.move_to(W - 18.5, 0);
    mgraphics.line_to(W - 18.5, H);
    mgraphics.stroke();
    if (ready) { mgraphics.set_source_rgba(0.22, 0.88, 0.89, 1); }
    else { mgraphics.set_source_rgba(0.47, 0.56, 0.59, 1); }
    mgraphics.move_to(6, 8);
    mgraphics.line_to(12, 8);
    mgraphics.move_to(W - 12, 8);
    mgraphics.line_to(W - 6, 8);
    mgraphics.move_to(W - 9, 5);
    mgraphics.line_to(W - 9, 11);
    mgraphics.stroke();
    mgraphics.set_source_rgba(0.47, 0.56, 0.59, 1);
    mgraphics.select_font_face("Arial", "normal", "normal");
    mgraphics.set_font_size(9);
    mgraphics.move_to(W / 2 - 10, 11);
    mgraphics.show_text("FINE");
    mgraphics.restore();
}
