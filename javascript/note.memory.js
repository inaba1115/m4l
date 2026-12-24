/*
 * Note Memory: legacy Max js (ES5), raw MIDI in/out.
 * The UI owns the persistent 128-bit selection and sends a complete selection
 * whenever it changes. Incoming positive-velocity Note Ons emit `remember`
 * only while active. Generated notes never feed the remembered selection.
 *
 * PLAY snapshots selection, velocity and duration. One owned chord and one
 * release Task exist at a time; a retrigger releases every old pitch first.
 * Selection edits/CLEAR cannot change an already sounding chord's release.
 * MIDI 1.0 cannot distinguish an upstream and generated voice with the same
 * channel/pitch. Cleanup sends only owned Note Offs, never channel-wide panic.
 *
 * Complete input messages are reserialized with explicit status so generated
 * channel-1 traffic cannot corrupt the input's running status. Realtime bytes
 * and SysEx stream through. SysEx defers chord release and at most one PLAY
 * snapshot until EOX/abort; newer PLAYs replace the pending snapshot. Cleanup
 * cancels pending PLAY. Deletion ends an unfinished SysEx before Note Offs.
 * Max Tasks run at low priority; note timing is not sample accurate.
 */

inlets = 1;
outlets = 2;

var _selection = [];
var _velocity = 100;
var _length = 500;
var _active = true;
var _playing = false;
var _deleted = false;
var _context = this;
var _owner = null;
var _pendingPlay = null;
var _pendingOff = null;
var _inputRunning = 0;
var _inputStatus = 0;
var _inputNeeded = 0;
var _inputData = [];
var _sysex = false;

function _valid(value) {
    return !_deleted && typeof value === "number" && isFinite(value);
}
_valid.local = 1;

function _bound(value, low, high) {
    return Math.max(low, Math.min(high, value));
}
_bound.local = 1;

function _bytes(values) {
    var i;
    for (i = 0; i < values.length; i++) outlet(0, values[i]);
}
_bytes.local = 1;

function _notes(status, pitches, velocityValue) {
    var i;
    for (i = 0; i < pitches.length; i++) _bytes([status, pitches[i], velocityValue]);
}
_notes.local = 1;

function _dispose(task) {
    if (task) {
        task.cancel();
        task.freepeer();
    }
}
_dispose.local = 1;

function _release() {
    var record = _owner;
    if (!record) return;
    _owner = null;
    var task = record.task;
    record.task = null;
    _dispose(task);
    if (_sysex) _pendingOff = record.pitches;
    else _notes(128, record.pitches, 0);
}
_release.local = 1;

function _drainOff() {
    if (_sysex || !_pendingOff) return;
    var pitches = _pendingOff;
    _pendingOff = null;
    _notes(128, pitches, 0);
}
_drainOff.local = 1;

function _scheduleOff(record) {
    if (_deleted || _owner !== record) return;
    var task = new Task(function () {
        if (_deleted || _owner !== record || record.task !== task) return;
        // Identity checks prevent a cancelled Task releasing a newer chord.
        _release();
    }, _context);
    record.task = task;
    task.schedule(record.length);
}
_scheduleOff.local = 1;

function _onset(record) {
    if (_deleted || !_active) return;
    _drainOff();
    _release();
    _owner = record;
    _notes(144, record.pitches, record.velocity);
    _scheduleOff(record);
}
_onset.local = 1;

function _drain() {
    if (_sysex) return;
    _drainOff();
    var record = _pendingPlay;
    _pendingPlay = null;
    if (record && _active && !_deleted) _onset(record);
}
_drain.local = 1;

function _stop() {
    _pendingPlay = null;
    _release();
    _drainOff();
}
_stop.local = 1;

function selection() {
    if (_deleted) return;
    var values = arrayfromargs(arguments);
    if (values.length !== 128) return;
    var i;
    for (i = 0; i < values.length; i++) {
        if (values[i] !== 0 && values[i] !== 1) return;
    }
    // Atomic replacement: malformed/partial input cannot erase the selection.
    _selection = values;
}

function velocity(value) {
    if (_valid(value)) _velocity = Math.round(_bound(value, 1, 127));
}

function length(value) {
    if (_valid(value)) _length = _bound(value, 1, 10000);
}

function play() {
    if (_deleted || !_active) return;
    var pitches = [];
    var i;
    for (i = 0; i < 128; i++) if (_selection[i] === 1) pitches.push(i);
    if (!pitches.length) return;
    var record = { pitches: pitches, velocity: _velocity, length: _length, task: null };
    if (_sysex) {
        _pendingPlay = record;
        _release();
        return;
    }
    _pendingPlay = null;
    _onset(record);
}

function reset() {
    if (!_deleted) _stop();
}

function recall() {
    // UI calls this before restoring its selection; parameter restore order
    // must not erase recalled values or retrigger the remembered chord.
    if (!_deleted) _stop();
}

function active(value) {
    if (!_valid(value)) return;
    _active = value !== 0;
    if (!_active) _stop();
}

function transport(value) {
    if (!_valid(value)) return;
    var next = value !== 0;
    if (_playing && !next) _stop();
    _playing = next;
}

function _clearInput() {
    _inputStatus = 0;
    _inputNeeded = 0;
    _inputData = [];
}
_clearInput.local = 1;

function msg_int(value) {
    if (!_valid(value) || value !== Math.floor(value) || value < 0 || value > 255) return;
    // Realtime does not consume data or alter the source running status.
    if (value >= 248) {
        outlet(0, value);
        if (value === 252 || value === 255) _stop();
        return;
    }
    if (_sysex) {
        if (value < 128) {
            outlet(0, value);
            return;
        }
        _sysex = false;
        if (value === 247) {
            outlet(0, value);
            _drain();
            return;
        }
        // A non-realtime status aborts SysEx. Generated messages may now
        // safely terminate it before processing the next input message.
        _drain();
    }
    if (value >= 128) {
        _clearInput();
        _inputRunning = value < 240 ? value : 0;
        if (value === 240) {
            _sysex = true;
            outlet(0, value);
            return;
        }
        var type = value & 240;
        var needed = value < 240 ? (type === 192 || type === 208 ? 1 : 2) :
            (value === 242 ? 2 : (value === 241 || value === 243 ? 1 : 0));
        if (!needed) {
            outlet(0, value);
            return;
        }
        _inputStatus = value;
        _inputNeeded = needed;
        return;
    }
    if (!_inputStatus) {
        // Orphan bytes must not acquire a generated message's running status.
        if (!_inputRunning) return;
        _inputStatus = _inputRunning;
        var runningType = _inputRunning & 240;
        _inputNeeded = runningType === 192 || runningType === 208 ? 1 : 2;
    }
    _inputData.push(value);
    if (_inputData.length === _inputNeeded) {
        var message = [_inputStatus].concat(_inputData);
        _clearInput();
        _bytes(message);
        if (_active && (message[0] & 240) === 144 && message[2] > 0) {
            outlet(1, ["remember", message[1]]);
        }
    }
}

function list() {
    var values = arrayfromargs(arguments);
    var i;
    for (i = 0; i < values.length; i++) msg_int(values[i]);
}

function notifydeleted() {
    if (_deleted) return;
    if (_sysex) {
        _sysex = false;
        outlet(0, 247);
    }
    _stop();
    _deleted = true;
    _clearInput();
    _inputRunning = 0;
}
