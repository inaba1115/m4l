/*
 * MIDI Chance: legacy Max js (ES5), raw MIDI bytes in/out.
 *
 * Chance is sampled once per physical note-on. Repeats is the total number
 * of attacks, including the immediate attack; releasing the key cancels it.
 * Task callbacks run at low priority, so this is an exploratory performance
 * utility, not a sample-accurate or tempo-synchronised arpeggiator.
 * https://docs.cycling74.com/apiref/js/task/
 *
 * MIDI 1.0 has no note IDs. Same channel/pitch releases are assigned FIFO.
 * A new accepted attack closes the previous sounding owner; rejected attacks
 * still reserve a release slot. Explicit panic/stop/bypass/channel resets
 * close voices and clear ownership: sources need not send individual offs
 * after an All Notes Off. Release physical keys before PANIC; MIDI 1.0 cannot
 * distinguish a late pre-reset release from a new same-pitch note's release.
 * At 64 unmatched attacks on one pitch we silence/quarantine that pitch until
 * its outstanding releases drain or an explicit cleanup resets the ledger.
 */

inlets = 1;
outlets = 1;

var _chance = 100;
var _repeats = 1;
var _interval = 100;
var _velocity = 0;
var _active = true;
var _playing = false;
var _deleted = false;
var _context = this;
var _keys = {};
var _channels = {};
var _maxPending = 64;
var _running = 0;
var _status = 0;
var _needed = 0;
var _data = [];
var _sysex = false;
var _deferredOffs = {};
var _deferredPanic = {};

function _bound(value, low, high) {
    return Math.max(low, Math.min(high, value));
}
_bound.local = 1;

function chance(value) {
    if (typeof value === "number" && isFinite(value)) _chance = _bound(value, 0, 100);
}
function repeats(value) {
    if (typeof value === "number" && isFinite(value)) _repeats = Math.round(_bound(value, 1, 8));
}
function interval(value) {
    if (typeof value === "number" && isFinite(value)) _interval = _bound(value, 10, 500);
}
function velocity(value) {
    if (typeof value === "number" && isFinite(value)) _velocity = _bound(value, 0, 100);
}

function _bytes(values) {
    var i;
    for (i = 0; i < values.length; i++) outlet(0, values[i]);
}
_bytes.local = 1;

function _off(channel, pitch, status, releaseVelocity) {
    var values = [status, pitch, releaseVelocity];
    if (_sysex) _deferredOffs[channel * 128 + pitch] = values;
    else _bytes(values);
}
_off.local = 1;

function _panicChannel(channel) {
    if (_sysex) {
        _deferredPanic[channel] = true;
        return;
    }
    // Sustain release, all sound off, and all notes off cover external
    // instruments that continue sounding after their physical key release.
    _bytes([176 + channel, 64, 0, 176 + channel, 120, 0, 176 + channel, 123, 0]);
}
_panicChannel.local = 1;

function _drainDeferred() {
    var key;
    for (key in _deferredOffs) {
        if (_deferredOffs.hasOwnProperty(key)) _bytes(_deferredOffs[key]);
    }
    _deferredOffs = {};
    for (key in _deferredPanic) {
        if (_deferredPanic.hasOwnProperty(key)) _panicChannel(Number(key));
    }
    _deferredPanic = {};
}
_drainDeferred.local = 1;

function _cancel(record) {
    var task = record.task;
    record.task = null;
    if (task) {
        task.cancel();
        task.freepeer();
    }
}
_cancel.local = 1;

function _close(key, status, releaseVelocity) {
    var record = key.owner;
    if (!record) return;
    key.owner = null;
    _cancel(record);
    _off(record.channel, record.pitch, status === undefined ? 128 + record.channel : status,
        releaseVelocity === undefined ? 0 : releaseVelocity);
}
_close.local = 1;

function _flush(channel, controllers) {
    var id;
    for (id in _keys) {
        if (_keys.hasOwnProperty(id) && (channel === undefined || Math.floor(Number(id) / 128) === channel)) {
            _close(_keys[id]);
            // Cleanup establishes a fresh ownership epoch. An upstream stop or
            // All Notes Off may omit all old individual releases; retaining
            // their FIFO slots would then swallow a fresh note's real release.
            delete _keys[id];
        }
    }
    if (controllers) {
        for (id in _channels) {
            if (_channels.hasOwnProperty(id) && (channel === undefined || Number(id) === channel)) {
                _panicChannel(Number(id));
            }
        }
    }
}
_flush.local = 1;

function panic() {
    if (!_deleted) _flush(undefined, true);
}
function active(value) {
    if (typeof value !== "number" || !isFinite(value)) return;
    var next = value !== 0;
    if (next !== _active) {
        _flush(undefined, true);
        _active = next;
    }
}
function transport(value) {
    if (typeof value !== "number" || !isFinite(value)) return;
    var next = value !== 0;
    if (_playing && !next) _flush(undefined, true);
    _playing = next;
}

function _attack(record) {
    var amount = record.amount;
    var value = record.velocity;
    if (amount > 0) value = Math.round(value + (Math.random() * 2 - 1) * 127 * amount / 100);
    _bytes([144 + record.channel, record.pitch, _bound(value, 1, 127)]);
}
_attack.local = 1;

function _schedule(record, key) {
    var task = new Task(function () {
        if (_deleted || record.task !== task || key.owner !== record) return;
        // Channel messages must never split a streamed SysEx message.
        if (_sysex) {
            task.schedule(record.interval);
            return;
        }
        _off(record.channel, record.pitch, 128 + record.channel, 0);
        _attack(record);
        record.remaining -= 1;
        if (record.remaining > 0) task.schedule(record.interval);
        else _cancel(record);
    }, _context);
    record.task = task;
    task.schedule(record.interval);
}
_schedule.local = 1;

function _noteOn(channel, pitch, value) {
    var id = channel * 128 + pitch;
    var key = _keys[id];
    var accepted;
    var record;
    if (!key) key = _keys[id] = { queue: [], owner: null, overflow: 0 };
    if (key.overflow) {
        // A scalar counter, not an ever-growing list. Saturating only at the
        // largest exact ES5 integer also keeps malformed streams finite.
        key.overflow = Math.min(9007199254740991, key.overflow + 1);
        return;
    }
    if (key.queue.length >= _maxPending) {
        _close(key);
        key.overflow = key.queue.length + 1;
        key.queue = [];
        return;
    }
    accepted = !_active || _chance >= 100 || (_chance > 0 && Math.random() * 100 < _chance);
    record = { accepted: accepted, task: null };
    key.queue.push(record);
    if (!accepted) return;
    _close(key);
    record.channel = channel;
    record.pitch = pitch;
    record.velocity = value;
    record.amount = _active ? _velocity : 0;
    record.interval = _interval;
    record.remaining = _active ? _repeats - 1 : 0;
    key.owner = record;
    _attack(record);
    if (record.remaining > 0) _schedule(record, key);
}
_noteOn.local = 1;

function _noteOff(channel, pitch, status, value) {
    var id = channel * 128 + pitch;
    var key = _keys[id];
    var record;
    if (key && key.overflow) {
        key.overflow -= 1;
        if (!key.overflow) delete _keys[id];
        return;
    }
    if (key && key.queue.length) {
        record = key.queue.shift();
        if (key.owner === record) _close(key, status, value);
        if (!key.queue.length) delete _keys[id];
    } else {
        // An upstream note may already have been held when this device loaded.
        _off(channel, pitch, status, value);
    }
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
        // MIDI channel mode messages 120/123/124..127 terminate notes. CC121
        // resets controllers but not held keys, and therefore passes unchanged.
        if (type === 176 && (data[0] === 120 || data[0] >= 123)) _flush(channel, false);
        _bytes([status].concat(data));
    }
}
_message.local = 1;

function msg_int(value) {
    var type;
    if (_deleted || typeof value !== "number" || !isFinite(value) || value !== Math.floor(value) || value < 0 || value > 255) return;
    // Realtime bytes may appear between any two bytes, even inside SysEx or
    // an incomplete running-status message. They never reset the parser.
    if (value >= 248) {
        outlet(0, value);
        if (value === 252 || value === 255) _flush(undefined, true);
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
        // An unexpected non-realtime status aborts an unfinished SysEx.
        _drainDeferred();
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
                outlet(0, value);
            } else if (value === 241 || value === 243) _needed = 1;
            else if (value === 242) _needed = 2;
            else {
                outlet(0, value);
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
        _data = [];
        _status = 0;
        _needed = 0;
    }
}

function notifydeleted() {
    if (_deleted) return;
    _flush(undefined, true);
    if (_sysex) {
        // There will be no future input/EOX after deletion. Close the outgoing
        // stream now so deferred note cleanup cannot remain stranded forever.
        _sysex = false;
        outlet(0, 247);
        _drainDeferred();
    }
    _deleted = true;
}
