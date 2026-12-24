/*
 * Polaris cascade~ control-rate coefficient interpolation (Max ES5 js).
 * Connect this outlet to both stereo cascade~ coefficient inlets.
 *
 * Four Task callbacks, nominally 5 ms apart, soften updates over 20 ms.
 * Task runs at low priority: this is neither sample-accurate smoothing nor
 * a guarantee of a click-free transition under scheduler load.
 * https://docs.cycling74.com/legacy/max8/vignettes/jstaskobject
 *
 * A stable second-order denominator stays Schur-stable under this linear
 * interpolation when both endpoint denominators are stable. Interpolating
 * active all-pass sections preserves their reversed numerator relation.
 * Identity padding [1, 0, 0, 0, 0] uses a reduced-order representation:
 * identity-to-active transitions need not be all-pass during the ramp.
 *
 * cascade~ clear erases its coefficients as well as its delay memory.
 * Accordingly, clear is forwarded before the next list installs immediately.
 * https://docs.cycling74.com/reference/cascade~/
 */

inlets = 1;
outlets = 1;

var _coefficientCount = 80;
var _rampSteps = 4;
var _stepMilliseconds = 5;
var _emitted = null;
var _start = null;
var _target = null;
var _step = 0;
var _rampTask = new Task(_tick, this);

function list() {
    var values = arrayfromargs(arguments);
    var i;
    if (values.length !== _coefficientCount) {
        error("polaris.cascade: expected exactly 80 numeric coefficients\n");
        return;
    }
    for (i = 0; i < values.length; i++) {
        if (typeof values[i] !== "number" || !isFinite(values[i])) {
            error("polaris.cascade: coefficients must be finite numbers\n");
            return;
        }
    }

    // Validate before cancellation so a bad message cannot interrupt a ramp.
    _rampTask.cancel();
    _target = values.slice(0);
    _step = 0;
    if (_emitted === null) {
        _emit(_target);
        _start = _emitted.slice(0);
        return;
    }
    // Retarget from what cascade~ has actually received, not the old target.
    _start = _emitted.slice(0);
    _rampTask.schedule(_stepMilliseconds);
}

function _tick() {
    var values = [];
    var fraction;
    var i;
    if (_target === null || _start === null) {
        return;
    }
    _step += 1;
    if (_step >= _rampSteps) {
        _emit(_target);
        return;
    }
    fraction = _step / _rampSteps;
    for (i = 0; i < _coefficientCount; i++) {
        // Weighted sum avoids overflow in (target - start) for finite inputs.
        values[i] = (1 - fraction) * _start[i] + fraction * _target[i];
    }
    _emit(values);
    _rampTask.schedule(_stepMilliseconds);
}
_tick.local = 1;

function _emit(values) {
    _emitted = values.slice(0);
    outlet(0, _emitted);
}
_emit.local = 1;

function bang() {
    // Reinstall the last emitted coefficients without jumping an active ramp.
    if (_emitted !== null) {
        outlet(0, _emitted);
    }
}

function clear() {
    _rampTask.cancel();
    _emitted = null;
    _start = null;
    _target = null;
    _step = 0;
    outlet(0, "clear");
}

function notifydeleted() {
    _rampTask.cancel();
    _rampTask.freepeer();
}
