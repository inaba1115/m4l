/*
 * Exp Dist Trigger: legacy Max js (ES5), raw MIDI in/out.
 * lambda = events / unit_time (seconds); every wait, including the first,
 * is -log(1-U) / lambda. Fractional milliseconds are preserved. Max Tasks
 * run at low priority: timing is not sample accurate, particularly at very
 * high rates. There are at most two tasks, no catch-up loop or event queue.
 * https://docs.cycling74.com/apiref/js/task/
 *
 * Generated channel-1 notes own one gate; each retrigger closes that gate
 * before opening the next. MIDI 1.0 has no source/note identity: upstream
 * notes of the same channel/pitch and sustain may affect the same voice.
 * We do not send channel-wide panic controllers that could kill input notes.
 *
 * Complete channel/system-common messages are reserialized with explicit
 * status, preserving their meaning when generated messages change running
 * status. Incomplete messages are buffered, never partially forwarded.
 * Realtime bytes and SysEx stream through. A SysEx defers owned Note Off and
 * at most ONE due onset until EOX/abort; no delayed-event burst accumulates.
 * Deletion ends an unfinished SysEx before best-effort Note Off delivery.
 */

inlets = 1;
outlets = 2;

var _unitTime = 10;
var _events = 10;
var _pitch = 60;
var _velocity = 100;
var _length = 250;
var _run = false;
var _active = true;
var _playing = false;
var _deleted = false;
var _context = this;
var _waitTask = null;
var _owner = null;
var _pendingEvent = false;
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

function _rateStatus() {
    outlet(1, ["rate", _events / _unitTime]);
}
_rateStatus.local = 1;

function _runStatus() {
    outlet(1, ["run", _run ? 1 : 0]);
}
_runStatus.local = 1;

function _bytes(values) {
    var i;
    for (i = 0; i < values.length; i++) outlet(0, values[i]);
}
_bytes.local = 1;

function _dispose(task) {
    if (task) {
        task.cancel();
        task.freepeer();
    }
}
_dispose.local = 1;

function _cancelWait() {
    var task = _waitTask;
    _waitTask = null;
    _pendingEvent = false;
    _dispose(task);
}
_cancelWait.local = 1;

function _release() {
    var record = _owner;
    if (!record) return;
    _owner = null;
    var task = record.task;
    record.task = null;
    _dispose(task);
    if (_sysex) _pendingOff = record.pitch;
    else _bytes([128, record.pitch, 0]);
}
_release.local = 1;

function _drainOff() {
    if (_sysex || _pendingOff === null) return;
    var note = _pendingOff;
    _pendingOff = null;
    _bytes([128, note, 0]);
}
_drainOff.local = 1;

function _waitMilliseconds() {
    var u = Math.random();
    // Clamp to the open floating-point interval, not to a minimum wait.
    // Exact RNG endpoints must not produce zero-delay loops or Infinity.
    if (typeof u !== "number" || !isFinite(u)) u = 0.5;
    u = _bound(u, 1.1102230246251565e-16, 0.9999999999999999);
    return -Math.log(1 - u) * 1000 * _unitTime / _events;
}
_waitMilliseconds.local = 1;

function _scheduleNext() {
    if (!_run || !_active || _deleted) return;
    var task = new Task(function () {
        if (_deleted || !_run || !_active || _waitTask !== task) return;
        _waitTask = null;
        task.freepeer();
        if (_sysex) _pendingEvent = true;
        else _onset();
    }, _context);
    _waitTask = task;
    task.schedule(_waitMilliseconds());
}
_scheduleNext.local = 1;

function _scheduleOff(record) {
    if (_deleted || _owner !== record) return;
    var task = new Task(function () {
        if (_deleted || _owner !== record || record.task !== task) return;
        // _release clears ownership before sending MIDI; a stale callback
        // from a cancelled/retriggered note can never release its successor.
        _release();
    }, _context);
    record.task = task;
    task.schedule(record.length);
}
_scheduleOff.local = 1;

function _onset() {
    if (_deleted || !_run || !_active) return;
    if (_sysex) {
        _pendingEvent = true;
        return;
    }
    _pendingEvent = false;
    _drainOff();
    _release();
    var record = { pitch: _pitch, velocity: _velocity, length: _length, task: null };
    _owner = record;
    _bytes([144, record.pitch, record.velocity]);
    _scheduleOff(record);
    // Draw from the actual onset, with no busy catch-up after scheduler lag.
    _scheduleNext();
    outlet(1, ["event", 1]);
}
_onset.local = 1;

function _drain() {
    if (_sysex) return;
    _drainOff();
    if (_pendingEvent && _run && _active && !_deleted) _onset();
}
_drain.local = 1;

function _stop() {
    _run = false;
    _cancelWait();
    _release();
    _drainOff();
    _runStatus();
}
_stop.local = 1;

function unit_time(value) {
    if (!_valid(value)) return;
    var next = _bound(value, 0.1, 120);
    if (next !== _unitTime) {
        _unitTime = next;
        _cancelWait();
        _scheduleNext();
    }
    _rateStatus();
}

function events(value) {
    if (!_valid(value)) return;
    var next = _bound(value, 0.1, 128);
    if (next !== _events) {
        _events = next;
        _cancelWait();
        _scheduleNext();
    }
    _rateStatus();
}

function pitch(value) {
    if (_valid(value)) _pitch = Math.round(_bound(value, 0, 127));
}

function velocity(value) {
    if (_valid(value)) _velocity = Math.round(_bound(value, 1, 127));
}

function length(value) {
    if (_valid(value)) _length = _bound(value, 1, 10000);
}

function run(value) {
    if (!_valid(value)) return;
    if (value === 0 || !_active) {
        _stop();
        return;
    }
    if (!_run) {
        _run = true;
        _scheduleNext();
    }
    _runStatus();
}

function panic() {
    if (!_deleted) _stop();
}

function reset() {
    if (_deleted) return;
    // Host parameter recall restores numeric controls separately. Never
    // restore the RUN state or accidentally revert recalled numeric values.
    _stop();
    _rateStatus();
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
    // Realtime status neither consumes message data nor clears running status.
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
        // A non-realtime status aborts an unfinished SysEx. A queued channel
        // message may now safely terminate it before the new input message.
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
        // Orphan data has no MIDI meaning and must not acquire the generated
        // stream's running status by being forwarded without a source status.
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
    }
}

function list() {
    var values = arrayfromargs(arguments);
    var i;
    for (i = 0; i < values.length; i++) msg_int(values[i]);
}

function notifydeleted() {
    if (_deleted) return;
    // No future source bytes can complete a streamed SysEx after deletion.
    // Close the stream before cleanup instead of injecting channel data in it.
    if (_sysex) {
        _sysex = false;
        outlet(0, 247);
    }
    _stop();
    _deleted = true;
    _clearInput();
    _inputRunning = 0;
}
