/*
 * Fingerboard: passive raw-MIDI observer for legacy Max js (ES5).
 *
 * The patch sends midiin directly to midiout BEFORE this observer. This
 * outlet carries display messages only: held <MIDI pitch> <instance count>
 * and clear. It must never be connected to midiout.
 *
 * MIDI 1.0 has no note IDs. Repeated Note Ons for the same channel/pitch are
 * counted and each matching Note Off releases one instance. Channels share
 * a display pitch but retain independent release ownership. Octaves remain
 * separate; the UI illuminates all positions for the exact MIDI pitch.
 * Highlights describe incoming key events, not sustain-pedal sound duration.
 */

inlets = 1;
outlets = 1;

var _active = true;
var _playing = false;
var _deleted = false;
var _keys = {};
var _held = _emptyHeld();
var _running = 0;
var _status = 0;
var _needed = 0;
var _data = [];
var _sysex = false;

function _emptyHeld() {
    var values = [];
    for (var pitch = 0; pitch < 128; pitch++) values[pitch] = 0;
    return values;
}
_emptyHeld.local = 1;

function _clearHeld() {
    _keys = {};
    _held = _emptyHeld();
    outlet(0, "clear");
}
_clearHeld.local = 1;

function _clearParser() {
    _running = 0;
    _status = 0;
    _needed = 0;
    _data = [];
    _sysex = false;
}
_clearParser.local = 1;

function clear() {
    if (_deleted) return;
    _clearHeld();
    _clearParser();
}

function reset() {
    clear();
}

function active(value) {
    if (_deleted || typeof value !== "number" || !isFinite(value)) return;
    var next = value !== 0;
    if (next !== _active) {
        _active = next;
        _clearHeld();
    }
}

function transport(value) {
    if (_deleted || typeof value !== "number" || !isFinite(value)) return;
    var next = value !== 0;
    // Stopped transport still allows live keyboard input. Only an actual
    // playing -> stopped transition ends the previous display epoch.
    if (_playing && !next) _clearHeld();
    _playing = next;
}

function _note(channel, pitch, on) {
    var id = channel * 128 + pitch;
    var count = _keys[id] || 0;
    if (on) {
        // Fixed-size key space and scalar counters avoid allocating an
        // ever-growing queue for a malformed stream without Note Offs.
        if (count >= 2147483647) return;
        _keys[id] = count + 1;
        _held[pitch] += 1;
    } else {
        if (!count) return;
        if (count === 1) delete _keys[id];
        else _keys[id] = count - 1;
        _held[pitch] -= 1;
    }
    outlet(0, "held", pitch, _held[pitch]);
}
_note.local = 1;

function _clearChannel(channel) {
    var id;
    var pitch;
    var changed = {};
    for (id in _keys) {
        if (_keys.hasOwnProperty(id) && Math.floor(Number(id) / 128) === channel) {
            pitch = Number(id) % 128;
            _held[pitch] -= _keys[id];
            delete _keys[id];
            changed[pitch] = true;
        }
    }
    for (pitch = 0; pitch < 128; pitch++) {
        if (changed[pitch]) outlet(0, "held", pitch, _held[pitch]);
    }
}
_clearChannel.local = 1;

function _message(status, data) {
    if (!_active || status >= 240) return;
    var type = status & 240;
    var channel = status & 15;
    if (type === 144) _note(channel, data[0], data[1] > 0);
    else if (type === 128) _note(channel, data[0], false);
    else if (type === 176 && (data[0] === 120 || data[0] >= 123)) _clearChannel(channel);
}
_message.local = 1;

function msg_int(value) {
    var type;
    if (_deleted || typeof value !== "number" || !isFinite(value) ||
        value !== Math.floor(value) || value < 0 || value > 255) return;

    // Real-time bytes can interrupt any message, including SysEx, without
    // changing its boundaries or the channel running status.
    if (value >= 248) {
        if (value === 255 && _active) _clearHeld();
        return;
    }
    if (_sysex) {
        if (value < 128) return;
        _sysex = false;
        if (value === 247) return;
        // A new non-real-time status aborts a truncated SysEx and is parsed
        // normally; payload data is never interpreted as note messages.
    }
    if (value >= 128) {
        _status = value;
        _data = [];
        if (value < 240) {
            _running = value;
            type = value & 240;
            _needed = type === 192 || type === 208 ? 1 : 2;
        } else {
            _running = 0;
            if (value === 240) {
                _sysex = true;
                _status = 0;
                _needed = 0;
            } else if (value === 241 || value === 243) _needed = 1;
            else if (value === 242) _needed = 2;
            else {
                _status = 0;
                _needed = 0;
            }
        }
        return;
    }
    if (!_status && _running) {
        _status = _running;
        type = _status & 240;
        _needed = type === 192 || type === 208 ? 1 : 2;
    }
    if (!_status || !_needed) return;
    _data.push(value);
    if (_data.length === _needed) {
        _message(_status, _data);
        _status = 0;
        _needed = 0;
        _data = [];
    }
}

function notifydeleted() {
    if (_deleted) return;
    _clearHeld();
    _clearParser();
    _deleted = true;
}
