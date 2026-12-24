/*
 * Scatter Brain: legacy Max js (ES5), raw MIDI bytes in/out.
 *
 * Each attack snapshots a spatial chord. Output ownership is counted per
 * channel/pitch: overlaps keep the first velocity and emit no new attack;
 * only the last owner's release emits Note Off. Repeated input keys release
 * FIFO because MIDI 1.0 carries no voice IDs.
 *
 * Forced cleanup starts a new ownership epoch and discards pending input
 * releases. Release held keys before replaying after cleanup: MIDI 1.0 cannot
 * identify a late old release once the same key has sounded again. Streams
 * are bounded: at most 64 pending attacks per source key and 4096 FIFO slots
 * per device. Overflow
 * silences that key and quarantines it until its pending releases drain.
 *
 * Raw parsing expands running status. Realtime and SysEx stream untouched;
 * channel cleanup is deferred while SysEx is open. No scheduling Tasks are
 * needed: the incoming Note Off defines every chord's duration.
 */

inlets = 1;
outlets = 2;
include("scatter.brain.model.js");

var _seed = 1;
var _mode = 0;
var _radius = 20;
var _low = 0;
var _high = 127;
var _root = 0;
var _scale = 0;
var _points = ScatterBrainModel.makePoints(_seed);
var _active = true;
var _playing = false;
var _deleted = false;
var _keys = {};
var _counts = {};
var _voices = {};
var _channels = {};
var _voiceId = 0;
var _pendingRecords = 0;
var _maxPending = 64;
var _maxRecords = 4096;
var _running = 0;
var _status = 0;
var _needed = 0;
var _data = [];
var _sysex = false;
var _deferredOffs = {};
var _deferredPanic = {};

function _valid(value) {
    return !_deleted && typeof value === "number" && isFinite(value);
}
_valid.local = 1;

function _bound(value, minimum, maximum) {
    return Math.max(minimum, Math.min(maximum, value));
}
_bound.local = 1;

function seed(value) {
    if (!_valid(value)) return;
    var next = Math.round(_bound(value, 0, 999999));
    if (next !== _seed) {
        _seed = next;
        _points = ScatterBrainModel.makePoints(_seed);
    }
}

function mode(value) {
    if (_valid(value)) _mode = Math.round(_bound(value, 0, 2));
}

function radius(value) {
    if (_valid(value)) _radius = _bound(value, 0, 200);
}

function low(value) {
    if (_valid(value)) _low = Math.round(_bound(value, 0, 127));
}

function high(value) {
    if (_valid(value)) _high = Math.round(_bound(value, 0, 127));
}

function root(value) {
    if (_valid(value)) _root = Math.round(_bound(value, 0, 11));
}

function scale(value) {
    if (_valid(value)) _scale = Math.round(_bound(value, 0, 7));
}

function _bytes(values) {
    var i;
    for (i = 0; i < values.length; i++) outlet(0, values[i]);
}
_bytes.local = 1;

function _off(channel, pitch, status, velocity) {
    var values = [status, pitch, velocity];
    if (_sysex) _deferredOffs[channel * 128 + pitch] = values;
    else _bytes(values);
}
_off.local = 1;

function _panicChannel(channel) {
    if (_sysex) _deferredPanic[channel] = true;
    else _bytes([176 + channel, 64, 0, 176 + channel, 120, 0, 176 + channel, 123, 0]);
}
_panicChannel.local = 1;

function _drainDeferred() {
    var id;
    for (id in _deferredOffs) {
        if (_deferredOffs.hasOwnProperty(id)) _bytes(_deferredOffs[id]);
    }
    _deferredOffs = {};
    for (id in _deferredPanic) {
        if (_deferredPanic.hasOwnProperty(id)) _panicChannel(Number(id));
    }
    _deferredPanic = {};
}
_drainDeferred.local = 1;

function _nextVoiceId() {
    do {
        _voiceId = _voiceId >= 2147483647 ? 1 : _voiceId + 1;
    } while (_voices.hasOwnProperty(_voiceId));
    return _voiceId;
}
_nextVoiceId.local = 1;

function _releaseRecord(record, status, velocity) {
    var i;
    var id;
    for (i = 0; i < record.pitches.length; i++) {
        id = record.channel * 128 + record.pitches[i];
        _counts[id] -= 1;
        if (_counts[id] === 0) {
            delete _counts[id];
            _off(record.channel, record.pitches[i], status, velocity);
        }
    }
    if (record.shown) outlet(1, ["voice_off", record.id]);
    delete _voices[record.id];
}
_releaseRecord.local = 1;

function _silenceKey(key) {
    var i;
    var record;
    for (i = 0; i < key.queue.length; i++) {
        record = key.queue[i];
        if (record) {
            _releaseRecord(record, 128 + record.channel, 0);
            key.queue[i] = null;
        }
    }
}
_silenceKey.local = 1;

function _flush(channel, controllers) {
    var id;
    for (id in _keys) {
        if (_keys.hasOwnProperty(id) && (channel === undefined || Math.floor(Number(id) / 128) === channel)) {
            _silenceKey(_keys[id]);
            _pendingRecords -= _keys[id].queue.length;
            delete _keys[id];
        }
    }
    if (channel === undefined) outlet(1, ["clearvoices"]);
    if (controllers) {
        for (id in _channels) {
            if (_channels.hasOwnProperty(id) && (channel === undefined || Number(id) === channel)) {
                _panicChannel(Number(id));
                delete _channels[id];
            }
        }
    }
}
_flush.local = 1;

function panic() {
    if (!_deleted) _flush(undefined, true);
}

function reset() {
    panic();
}

function recall() {
    panic();
}

function active(value) {
    if (!_valid(value)) return;
    var next = value !== 0;
    if (next !== _active) {
        _flush(undefined, true);
        _active = next;
    }
}

function transport(value) {
    if (!_valid(value)) return;
    var next = value !== 0;
    if (_playing && !next) _flush(undefined, true);
    _playing = next;
}

function _noteOn(channel, pitch, velocity) {
    var id = channel * 128 + pitch;
    var key = _keys[id];
    var choice;
    var record;
    var outputId;
    var i;
    if (!key) key = _keys[id] = { queue: [], debt: 0 };
    if (key.debt) {
        // This scalar also bounds storage for a permanently malformed stream.
        key.debt = Math.min(9007199254740991, key.debt + 1);
        return;
    }
    if (key.queue.length >= _maxPending || _pendingRecords >= _maxRecords) {
        _silenceKey(key);
        key.debt = key.queue.length + 1;
        _pendingRecords -= key.queue.length;
        key.queue = [];
        return;
    }
    choice = _active ? ScatterBrainModel.choose(pitch, _mode, _points, _radius,
        _low, _high, _root, _scale, Math.random) : { pitches: [pitch] };
    record = {
        id: _nextVoiceId(),
        channel: channel,
        pitches: choice.pitches.slice(0),
        shown: _active
    };
    key.queue.push(record);
    _pendingRecords += 1;
    _voices[record.id] = record;
    for (i = 0; i < record.pitches.length; i++) {
        outputId = channel * 128 + record.pitches[i];
        if (!_counts[outputId]) {
            _counts[outputId] = 1;
            _bytes([144 + channel, record.pitches[i], velocity]);
        } else _counts[outputId] += 1;
    }
    if (record.shown) {
        outlet(1, ["voice_on", record.id, choice.x, choice.y, _radius, _seed].concat(record.pitches));
    }
}
_noteOn.local = 1;

function _noteOff(channel, pitch, status, velocity) {
    var id = channel * 128 + pitch;
    var key = _keys[id];
    var record;
    if (key && key.debt) {
        key.debt -= 1;
        if (!key.debt) delete _keys[id];
        return;
    }
    if (key && key.queue.length) {
        record = key.queue.shift();
        _pendingRecords -= 1;
        if (record) _releaseRecord(record, status, velocity);
        if (!key.queue.length) delete _keys[id];
    }
    // Unmatched source releases do not own an output and must not stop one.

}
_noteOff.local = 1;

function _message(status, data) {
    var channel = status & 15;
    var type = status & 240;
    if (status >= 240) {
        _bytes([status].concat(data));
        return;
    }
    _channels[channel] = true;
    if (type === 144 && data[1] > 0) _noteOn(channel, data[0], data[1]);
    else if (type === 128 || type === 144) _noteOff(channel, data[0], status, data[1]);
    else {
        // CC121 resets controllers, without releasing still-held input keys.
        if (type === 176 && (data[0] === 120 || data[0] >= 123)) {
            _flush(channel, false);
            if (data[0] === 120) delete _channels[channel];
        }
        _bytes([status].concat(data));
    }
}
_message.local = 1;

function _clearInput() {
    _status = 0;
    _needed = 0;
    _data = [];
}
_clearInput.local = 1;

function msg_int(value) {
    var type;
    if (!_valid(value) || value !== Math.floor(value) || value < 0 || value > 255) return;
    if (value >= 248) {
        outlet(0, value);
        if (value === 252 || value === 255) _flush(undefined, true);
        if (value === 255) {
            _clearInput();
            _running = 0;
        }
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
            _drainDeferred();
            return;
        }
        // A new non-realtime status aborts the unfinished SysEx.
        _drainDeferred();
    }
    if (value >= 128) {
        _clearInput();
        _running = value < 240 ? value : 0;
        if (value === 240) {
            _sysex = true;
            outlet(0, value);
            return;
        }
        type = value & 240;
        _needed = value < 240 ? (type === 192 || type === 208 ? 1 : 2) :
            (value === 242 ? 2 : (value === 241 || value === 243 ? 1 : 0));
        if (!_needed) {
            outlet(0, value);
            return;
        }
        _status = value;
        return;
    }
    if (!_status) {
        if (!_running) return;
        _status = _running;
        type = _running & 240;
        _needed = type === 192 || type === 208 ? 1 : 2;
    }
    _data.push(value);
    if (_data.length === _needed) {
        var status = _status;
        var data = _data;
        _clearInput();
        _message(status, data);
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
        _drainDeferred();
    }
    _flush(undefined, true);
    _deleted = true;
    _clearInput();
    _running = 0;
    _keys = {};
    _pendingRecords = 0;
}
