/*
 * Fingerboard: passive coordinator for native, persistent Live parameters.
 *
 * Native controls own all saved state. Their outputvalue messages may arrive
 * in any order, so parameter observation must never recall a tuning preset.
 * Only choose_preset writes native parameters. The derived preset menu is
 * nonpersistent and receives "set" in the patch, preventing feedback actions.
 * String slots are numbered from the highest string (slot 0) downwards.
 */

inlets = 1;
outlets = 3;

var _strings = 6;
var _frets = 15;
var _root = 0;
var _scale = 0;
var _tunings = [64, 59, 55, 50, 45, 40, 35, 30];
var _deleted = false;
var _presets = [
    null,
    [64, 59, 55, 50, 45, 40, 35, 30], // 8-string guitar
    [64, 59, 55, 50, 45, 40, 35],     // 7-string guitar
    [64, 59, 55, 50, 45, 40],         // 6-string guitar
    [43, 38, 33, 28, 23],             // 5-string bass
    [43, 38, 33, 28]                  // 4-string bass
];

function _valid(value, low, high) {
    return typeof value === "number" && isFinite(value) &&
        value === Math.floor(value) && value >= low && value <= high;
}
_valid.local = 1;

function _presetIndex() {
    var index;
    var slot;
    var matches;
    for (index = 1; index < _presets.length; index++) {
        if (_presets[index].length !== _strings) continue;
        matches = true;
        for (slot = 0; slot < _strings; slot++) {
            if (_tunings[slot] !== _presets[index][slot]) {
                matches = false;
                break;
            }
        }
        if (matches) return index;
    }
    return 0;
}
_presetIndex.local = 1;

function _updatePreset() {
    outlet(1, "preset", _presetIndex());
}
_updatePreset.local = 1;

function _showTunings() {
    var slot;
    for (slot = 0; slot < 8; slot++) {
        outlet(2, "script", slot < _strings ? "show" : "hide",
            "Fingerboard_tuning_" + (slot + 1));
    }
}
_showTunings.local = 1;

function string_count(value) {
    if (_deleted || !_valid(value, 1, 8)) return;
    _strings = value;
    outlet(0, "string_count", value);
    _showTunings();
    _updatePreset();
}

function fret_count(value) {
    if (_deleted || !_valid(value, 12, 24)) return;
    _frets = value;
    outlet(0, "fret_count", value);
}

function root(value) {
    if (_deleted || !_valid(value, 0, 11)) return;
    _root = value;
    outlet(0, "root", value);
}

function scale(value) {
    if (_deleted || !_valid(value, 0, 7)) return;
    _scale = value;
    outlet(0, "scale", value);
}

function tuning(slot, value) {
    if (_deleted || !_valid(slot, 0, 7) || !_valid(value, 0, 127)) return;
    _tunings[slot] = value;
    outlet(0, "tuning", slot, value);
    _updatePreset();
}

function choose_preset(index) {
    if (_deleted || !_valid(index, 0, _presets.length - 1)) return;
    if (index === 0) {
        _updatePreset();
        return;
    }
    // Capture the selected values independently of parameter callbacks.
    // Native echoes may be synchronous or deferred; observing those echoes
    // is the only way this coordinator changes its cached parameter state.
    var selected = _presets[index].slice(0);
    var slot;
    outlet(1, "strings", selected.length);
    for (slot = 0; slot < selected.length; slot++) {
        outlet(1, "tuning-" + (slot + 1), selected[slot]);
    }
}

function refresh() {
    if (_deleted) return;
    var slot;
    outlet(0, "string_count", _strings);
    outlet(0, "fret_count", _frets);
    outlet(0, "root", _root);
    outlet(0, "scale", _scale);
    for (slot = 0; slot < 8; slot++) {
        outlet(0, "tuning", slot, _tunings[slot]);
    }
    _showTunings();
    _updatePreset();
}

function loadbang() {
    refresh();
}

function notifydeleted() {
    _deleted = true;
}
