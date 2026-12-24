/*
 * MIDI Router: legacy Max js (ES5), raw MIDI bytes in/out.
 *
 * One source pitch is routed on every MIDI channel.  Every physical attack
 * snapshots its destinations, including pass-through and dropped attacks, so
 * later configuration changes cannot redirect its release.  MIDI 1.0 has no
 * note IDs; repeated attacks on the same channel/pitch therefore release FIFO.
 *
 * Mode values:
 *   0 drop, 1 unicast, 2 multicast, 3 broadcast
 *
 * Raw MIDI parsing deliberately expands running status.  Realtime bytes may
 * occur between any bytes.  SysEx is streamed untouched; lifecycle cleanup is
 * deferred until EOX because channel messages must not split a SysEx stream.
 */

inlets = 1;
outlets = 1;

var _MODE_DROP = 0;
var _MODE_UNICAST = 1;
var _MODE_MULTICAST = 2;
var _MODE_BROADCAST = 3;

var _inputNote = 60;
var _mode = _MODE_UNICAST;
var _unicastNote = 60;
var _multicastNotes = [60, 61, 62, 63, 64, 65, 66, 67];
var _multicastEnabled = [true, false, false, false, false, false, false, false];
var _multicastRandom = false;
var _broadcastLow = 60;
var _broadcastHigh = 72;
var _broadcastRandom = false;

var _active = true;
var _playing = false;
var _deleted = false;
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

function _finite(value) {
    return typeof value === "number" && isFinite(value);
}
_finite.local = 1;

function _noteValue(value) {
    return Math.round(_bound(value, 0, 127));
}
_noteValue.local = 1;

function input_note(value) {
    if (_finite(value)) _inputNote = _noteValue(value);
}

function mode(value) {
    if (_finite(value)) _mode = Math.round(_bound(value, _MODE_DROP, _MODE_BROADCAST));
}

function unicast_note(value) {
    if (_finite(value)) _unicastNote = _noteValue(value);
}

// Slot is zero-based at the Max patch boundary: 0..7.
function multicast_note(slot, value) {
    if (!_finite(slot) || !_finite(value)) return;
    slot = Math.round(slot);
    if (slot < 0 || slot > 7) return;
    _multicastNotes[slot] = _noteValue(value);
}

function multicast_enable(slot, value) {
    if (!_finite(slot) || !_finite(value)) return;
    slot = Math.round(slot);
    if (slot < 0 || slot > 7) return;
    _multicastEnabled[slot] = value !== 0;
}

function multicast_random(value) {
    if (_finite(value)) _multicastRandom = value !== 0;
}

function broadcast_low(value) {
    if (_finite(value)) _broadcastLow = _noteValue(value);
}

function broadcast_high(value) {
    if (_finite(value)) _broadcastHigh = _noteValue(value);
}

function broadcast_random(value) {
    if (_finite(value)) _broadcastRandom = value !== 0;
}

function _bytes(values) {
    var i;
    for (i = 0; i < values.length; i++) outlet(0, values[i]);
}
_bytes.local = 1;

function _off(channel, pitch, status, releaseVelocity) {
    var id = channel * 128 + pitch;
    var values = [status, pitch, releaseVelocity];
    // Lifecycle changes can arrive while a streamed SysEx message is open.
    // Coalescing by output key keeps repeated panic requests bounded.
    if (_sysex) _deferredOffs[id] = values;
    else _bytes(values);
}
_off.local = 1;

function _panicChannel(channel) {
    if (_sysex) {
        _deferredPanic[channel] = true;
        return;
    }
    // Release sustain, then cover instruments whose duplicate-note semantics
    // do not consider a single Note Off sufficient during forced cleanup.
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

function _unique(values) {
    var seen = {};
    var result = [];
    var i;
    var value;
    for (i = 0; i < values.length; i++) {
        value = values[i];
        if (!seen[value]) {
            seen[value] = true;
            result.push(value);
        }
    }
    return result;
}
_unique.local = 1;

function _choose(values) {
    if (values.length <= 1) return values.slice(0);
    return [values[Math.floor(Math.random() * values.length)]];
}
_choose.local = 1;

function _configuredDestinations() {
    var destinations = [];
    var low;
    var high;
    var i;
    if (_mode === _MODE_DROP) return destinations;
    if (_mode === _MODE_UNICAST) return [_unicastNote];
    if (_mode === _MODE_MULTICAST) {
        for (i = 0; i < 8; i++) {
            if (_multicastEnabled[i]) destinations.push(_multicastNotes[i]);
        }
        destinations = _unique(destinations);
        return _multicastRandom ? _choose(destinations) : destinations;
    }
    // Keep the saved parameters independent: canonicalising one setter by
    // writing the other can corrupt Live's still-unreplayed saved value during
    // preset recall.  Sorting only in the per-attack snapshot is order-safe.
    low = Math.min(_broadcastLow, _broadcastHigh);
    high = Math.max(_broadcastLow, _broadcastHigh);
    if (_broadcastRandom) {
        if (low === high) return [low];
        return [low + Math.floor(Math.random() * (high - low + 1))];
    }
    for (i = low; i <= high; i++) destinations.push(i);
    return destinations;
}
_configuredDestinations.local = 1;

function _destinations(pitch) {
    if (!_active || pitch !== _inputNote) return [pitch];
    return _configuredDestinations();
}
_destinations.local = 1;

function _emitAttack(channel, pitch, velocity) {
    _bytes([144 + channel, pitch, velocity]);
}
_emitAttack.local = 1;

function _emitRelease(record, status, velocity) {
    var i;
    for (i = 0; i < record.destinations.length; i++) {
        _off(record.channel, record.destinations[i], status, velocity);
    }
}
_emitRelease.local = 1;

function _silenceKey(key) {
    var i;
    for (i = 0; i < key.queue.length; i++) {
        _emitRelease(key.queue[i], 128 + key.queue[i].channel, 0);
    }
    key.queue = [];
}
_silenceKey.local = 1;

function _flush(channel, controllers) {
    var id;
    var key;
    for (id in _keys) {
        if (_keys.hasOwnProperty(id) && (channel === undefined || Math.floor(Number(id) / 128) === channel)) {
            key = _keys[id];
            if (!key.overflow) _silenceKey(key);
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
    var next;
    if (!_finite(value)) return;
    next = value !== 0;
    if (next !== _active) {
        _flush(undefined, true);
        _active = next;
    }
}

function transport(value) {
    var next;
    if (!_finite(value)) return;
    next = value !== 0;
    if (_playing && !next) _flush(undefined, true);
    _playing = next;
}

function _noteOn(channel, pitch, velocity) {
    var id = channel * 128 + pitch;
    var key = _keys[id];
    var record;
    var i;
    if (!key) key = _keys[id] = { queue: [], overflow: 0 };
    if (key.overflow) {
        key.overflow = Math.min(9007199254740991, key.overflow + 1);
        return;
    }
    if (key.queue.length >= _maxPending) {
        // Malformed streams must not grow the FIFO forever.  Silence everything
        // emitted for this source key, then quarantine until all releases drain.
        _silenceKey(key);
        key.overflow = _maxPending + 1;
        return;
    }
    record = {
        channel: channel,
        destinations: _destinations(pitch)
    };
    key.queue.push(record);
    for (i = 0; i < record.destinations.length; i++) {
        _emitAttack(channel, record.destinations[i], velocity);
    }
}
_noteOn.local = 1;

function _noteOff(channel, pitch, status, velocity) {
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
        _emitRelease(record, status, velocity);
        if (!key.queue.length) delete _keys[id];
    } else {
        // A note can already be held when the device loads, or its ownership
        // epoch may have been cleared by panic.  Pass the unmatched release so
        // a downstream pre-existing voice has a chance to stop.
        _off(channel, pitch, status, velocity);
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
        // Channel Mode CC120 and CC123..127 terminate notes; CC121 merely
        // resets controllers and does not release physical keys.
        if (type === 176 && (data[0] === 120 || data[0] >= 123)) _flush(channel, false);
        _bytes([status].concat(data));
    }
}
_message.local = 1;

function msg_int(value) {
    var type;
    if (_deleted || !_finite(value) || value !== Math.floor(value) || value < 0 || value > 255) return;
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
        _sysex = false;
        outlet(0, 247);
        _drainDeferred();
    }
    _deleted = true;
}
