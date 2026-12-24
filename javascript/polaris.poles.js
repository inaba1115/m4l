/* Polaris pole mathematics. ES5 syntax for Max's legacy js/jsui engine.
 * Coefficients use Max biquad~/cascade~ order [a0, a1, a2, b1, b2]:
 * H(z) = (a0 + a1 z^-1 + a2 z^-2) / (1 + b1 z^-1 + b2 z^-2).
 * This file has no Max side effects and can also be required by Node.
 */
var PolarisPoles = (function () {
    "use strict";

    var MAX_MODES = 16;
    var MAX_CIRCLE_VERTICES = 2 * MAX_MODES - 1;
    var MIN_RADIUS = 0.05;
    var MAX_RADIUS = 0.99999;
    // Includes the full Nyquist range at the UI's maximum sample rate (768 kHz)
    // after undoing +/-24 semitones and +/-12 kHz of global rotation.
    var MAX_BASE_FREQUENCY = 3072000;
    var MIN_RATIO = 0.00001;
    var MAX_RATIO = 20;
    var TWO_PI = 2 * Math.PI;
    var SCALE_NAMES = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic",
        "Whole", "Diminished", "Messiaen 3"];
    var SCALES = [
        [0, 2, 4, 5, 7, 9, 11],
        [0, 2, 3, 5, 7, 8, 10],
        [0, 2, 3, 5, 7, 9, 10],
        [0, 2, 4, 7, 9],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        [0, 2, 4, 6, 8, 10],
        [0, 1, 3, 4, 6, 7, 9, 10], // Half-whole diminished.
        [0, 2, 3, 4, 6, 7, 8, 10, 11] // Messiaen's third mode.
    ];

    function finite(value) {
        return typeof value === "number" && isFinite(value);
    }

    // Keep the rounding residue when adding coefficients that nearly cancel.
    function sum3(a, b, c) {
        var sum = a + b;
        var recovered = sum - a;
        var residue = (a - (sum - recovered)) + (b - recovered);
        return (sum + c) + residue;
    }

    function shiftedReal(a0, a1, a2, omega) {
        var half;
        if (Math.cos(omega) >= 0) {
            half = Math.sin(omega / 2);
            return sum3(a0, a2, a1) - 2 * (a0 + a2) * half * half;
        }
        half = Math.cos(omega / 2);
        return sum3(-a0, -a2, a1) + 2 * (a0 + a2) * half * half;
    }

    function clamp(value, low, high) {
        return Math.max(low, Math.min(high, value));
    }

    function sampleRate(value) {
        return finite(value) && value >= 100 ? value : 48000;
    }

    function midiToHz(note) {
        return finite(note) ? 440 * Math.pow(2, (note - 69) / 12) : NaN;
    }

    function hzToMidi(frequency) {
        return finite(frequency) && frequency > 0
            ? 69 + 12 * Math.log(frequency / 440) / Math.LN2 : NaN;
    }

    // Seconds to decay by 60 dB for the pole's amplitude envelope r^n.
    function radiusToT60(radius, sr) {
        radius = clamp(finite(radius) ? radius : 0.98, MIN_RADIUS, MAX_RADIUS);
        return -3 * Math.LN10 / (sampleRate(sr) * Math.log(radius));
    }

    function defaultModes() {
        var notes = [48, 55, 60, 64];
        var result = [];
        var i;
        for (i = 0; i < notes.length; i += 1) {
            result.push({ frequency: midiToHz(notes[i]), radiusRatio: 1 });
        }
        return result;
    }

    // Missing ratios mean the global radius. Non-numeric entries are omitted;
    // finite out-of-range values are clamped. Always return independent objects.
    function sanitizeModes(modes) {
        var result = [];
        var i;
        var mode;
        var ratio;
        if (Object.prototype.toString.call(modes) !== "[object Array]") {
            return result;
        }
        for (i = 0; i < modes.length && result.length < MAX_MODES; i += 1) {
            mode = modes[i];
            if (!mode || !finite(mode.frequency)) { continue; }
            ratio = mode.radiusRatio === undefined ? 1 : mode.radiusRatio;
            if (!finite(ratio)) { continue; }
            result.push({
                frequency: clamp(mode.frequency, -MAX_BASE_FREQUENCY, MAX_BASE_FREQUENCY),
                radiusRatio: clamp(ratio, MIN_RATIO, MAX_RATIO)
            });
        }
        return result;
    }

    function transformModes(modes, radius, rotateHz, transpose, sr) {
        var result = [];
        var clean = sanitizeModes(modes);
        var i;
        var frequency;
        var factor;
        sr = sampleRate(sr);
        radius = clamp(finite(radius) ? radius : 0.98, MIN_RADIUS, MAX_RADIUS);
        rotateHz = finite(rotateHz) ? rotateHz : 0;
        // Eight octaves either way comfortably exceeds the device's UI range;
        // bounding this helper also prevents overflow on malformed messages.
        transpose = clamp(finite(transpose) ? transpose : 0, -96, 96);
        factor = Math.pow(2, transpose / 12);
        for (i = 0; i < clean.length; i += 1) {
            frequency = clean[i].frequency * factor + rotateHz;
            // Modulo sr, then conjugate negative-frequency poles into the upper
            // half-plane. Preserve the sign until after additive rotation.
            frequency = frequency % sr;
            if (frequency < 0) { frequency += sr; }
            if (frequency > sr / 2) { frequency = sr - frequency; }
            // Include the repeated real poles at DC and Nyquist. Radius, not
            // angle, determines stability; normalize negative zero as well.
            frequency = Math.max(0, frequency);
            result.push({
                frequency: frequency,
                radius: clamp(radius * clean[i].radiusRatio, MIN_RADIUS, MAX_RADIUS),
                theta: TWO_PI * frequency / sr,
                sourceIndex: i
            });
        }
        return result;
    }

    function countOf(count) {
        return finite(count) ? clamp(Math.floor(count), 0, MAX_MODES) : 0;
    }

    function linearModes(count, lowHz, highHz, sr) {
        var result = [];
        var i;
        var swap;
        count = countOf(count);
        sr = sampleRate(sr);
        lowHz = clamp(finite(lowHz) ? lowHz : 100, 0, sr / 2);
        highHz = clamp(finite(highHz) ? highHz : 2000, 0, sr / 2);
        if (lowHz > highHz) { swap = lowHz; lowHz = highHz; highHz = swap; }
        for (i = 0; i < count; i += 1) {
            result.push({
                frequency: count === 1 ? lowHz : lowHz + (highHz - lowHz) * i / (count - 1),
                radiusRatio: 1
            });
        }
        return result;
    }

    // N distinct, equally spaced positions around the full circle, starting
    // at +r. Store only upper-half representatives; conjugation supplies the
    // others. Real-axis positions retain the existing repeated-pole sections.
    function circleModes(vertices, sr) {
        var result = [];
        var i;
        vertices = finite(vertices) ? clamp(Math.floor(vertices), 0, MAX_CIRCLE_VERTICES) : 0;
        sr = sampleRate(sr);
        if (vertices === 0) { return result; }
        for (i = 0; i <= Math.floor(vertices / 2); i += 1) {
            result.push({
                frequency: sr * (i / vertices),
                radiusRatio: 1
            });
        }
        return result;
    }

    function scaleModes(count, rootMidi, scaleIndex, maxMidi) {
        var result = [];
        var scale;
        var index = 0;
        var note;
        count = countOf(count);
        rootMidi = clamp(Math.round(finite(rootMidi) ? rootMidi : 48), 0, 127);
        maxMidi = clamp(Math.floor(finite(maxMidi) ? maxMidi : 127), 0, 127);
        scaleIndex = clamp(Math.floor(finite(scaleIndex) ? scaleIndex : 0), 0, SCALES.length - 1);
        scale = SCALES[scaleIndex];
        while (result.length < count) {
            note = rootMidi + 12 * Math.floor(index / scale.length) + scale[index % scale.length];
            if (note > maxMidi) { break; }
            result.push({ frequency: midiToHz(note), radiusRatio: 1 });
            index += 1;
        }
        return result;
    }

    function cleanPoles(poles) {
        var result = [];
        var i;
        var pole;
        if (Object.prototype.toString.call(poles) !== "[object Array]") { return result; }
        for (i = 0; i < poles.length && result.length < MAX_MODES; i += 1) {
            pole = poles[i];
            if (!pole || !finite(pole.radius) || !finite(pole.theta)) { continue; }
            result.push({
                radius: clamp(pole.radius, MIN_RADIUS, MAX_RADIUS),
                theta: pole.theta % TWO_PI
            });
        }
        return result;
    }

    function coefficients(poles) {
        var modal = [];
        var allpass = [];
        var clean = cleanPoles(poles);
        var i;
        var r;
        var theta;
        var b1;
        var b2;
        var sum;
        var gap;
        var dc;
        var halfSquared;
        var real;
        var numerator;
        for (i = 0; i < clean.length; i += 1) {
            r = clean[i].radius;
            theta = clean[i].theta;
            b1 = -2 * r * Math.cos(theta);
            b2 = r * r;
            // |D|^2 is quadratic in h=sin^2(w/2). Reflect negative cos(theta)
            // first: the minimum magnitude is symmetric around pi/2. Work
            // from emitted coefficients so quantization near DC is included.
            sum = 1 + b2;
            gap = 1 - b2;
            dc = sum3(1, b2, -Math.abs(b1));
            halfSquared = clamp((sum * dc - gap * gap) / (8 * b2), 0, 0.5);
            real = dc - 2 * sum * halfSquared;
            // Sum squares of small real/imaginary terms, avoiding cancellation
            // of O(1) terms. Each section peaks at 1/N; the parallel sum <=1.
            numerator = Math.sqrt(real * real
                + 4 * gap * gap * halfSquared * (1 - halfSquared)) / clean.length;
            modal.push([numerator, 0, 0, b1, b2]);
            allpass.push([b2, b1, 1, b1, b2]);
        }
        return { modal: modal, allpass: allpass };
    }

    function response(sections, mode, sr, frequency) {
        var parallel = mode !== 1;
        var real = parallel ? 0 : 1;
        var imaginary = 0;
        var omega;
        var sin;
        var i;
        var section;
        var nr;
        var ni;
        var dr;
        var di;
        var denominator;
        var rr;
        var ri;
        var next;
        sr = sampleRate(sr);
        frequency = finite(frequency) ? frequency : 0;
        omega = TWO_PI * (frequency % sr) / sr;
        sin = Math.sin(omega);
        sections = Object.prototype.toString.call(sections) === "[object Array]" ? sections : [];
        for (i = 0; i < sections.length; i += 1) {
            section = sections[i];
            // Multiply numerator and denominator by e^(jw) before dividing.
            // For all-pass sections their reals are identical and their
            // imaginaries are opposite, preserving unity near high-Q poles.
            nr = shiftedReal(section[0], section[1], section[2], omega);
            ni = (section[0] - section[2]) * sin;
            dr = shiftedReal(1, section[3], section[4], omega);
            di = (1 - section[4]) * sin;
            denominator = dr * dr + di * di;
            rr = (nr * dr + ni * di) / denominator;
            ri = (ni * dr - nr * di) / denominator;
            if (parallel) {
                real += rr;
                imaginary += ri;
            } else {
                next = real * rr - imaginary * ri;
                imaginary = real * ri + imaginary * rr;
                real = next;
            }
        }
        return {
            re: real,
            im: imaginary,
            magnitude: Math.sqrt(real * real + imaginary * imaginary),
            phase: Math.atan2(imaginary, real)
        };
    }

    // Each conjugate pole contributes a Poisson kernel; all-pass delays add.
    // Return samples (multiply by 1000 / sr when displaying milliseconds).
    function groupDelay(poles, sr, frequency) {
        var clean = cleanPoles(poles);
        var omega = TWO_PI * ((finite(frequency) ? frequency : 0) % sampleRate(sr)) / sampleRate(sr);
        var result = 0;
        var i;
        var r;
        var gap;
        var plus;
        var minus;
        for (i = 0; i < clean.length; i += 1) {
            r = clean[i].radius;
            gap = (1 - r) * (1 - r);
            plus = Math.sin((omega + clean[i].theta) / 2);
            minus = Math.sin((omega - clean[i].theta) / 2);
            result += (1 - r * r) / (gap + 4 * r * plus * plus)
                + (1 - r * r) / (gap + 4 * r * minus * minus);
        }
        return result;
    }

    function serialize(modes) {
        var clean = sanitizeModes(modes);
        var result = [1, clean.length];
        var i;
        for (i = 0; i < clean.length; i += 1) {
            result.push(clean[i].frequency, clean[i].radiusRatio);
        }
        return result;
    }

    function deserialize(list) {
        var result = [];
        var count;
        var i;
        if (Object.prototype.toString.call(list) !== "[object Array]" || list[0] !== 1) { return null; }
        count = list[1];
        if (!finite(count) || count !== Math.floor(count) || count < 0 || count > MAX_MODES
                || list.length !== 2 + 2 * count) { return null; }
        for (i = 0; i < count; i += 1) {
            if (!finite(list[2 + 2 * i])
                    || !finite(list[3 + 2 * i]) || list[3 + 2 * i] <= 0) { return null; }
            result.push({ frequency: list[2 + 2 * i], radiusRatio: list[3 + 2 * i] });
        }
        return sanitizeModes(result);
    }

    return {
        MAX_MODES: MAX_MODES,
        MAX_CIRCLE_VERTICES: MAX_CIRCLE_VERTICES,
        MIN_RADIUS: MIN_RADIUS,
        MAX_RADIUS: MAX_RADIUS,
        MAX_BASE_FREQUENCY: MAX_BASE_FREQUENCY,
        SCALE_NAMES: SCALE_NAMES,
        clamp: clamp,
        midiToHz: midiToHz,
        hzToMidi: hzToMidi,
        radiusToT60: radiusToT60,
        defaultModes: defaultModes,
        sanitizeModes: sanitizeModes,
        transformModes: transformModes,
        linearModes: linearModes,
        circleModes: circleModes,
        scaleModes: scaleModes,
        coefficients: coefficients,
        response: response,
        groupDelay: groupDelay,
        serialize: serialize,
        deserialize: deserialize
    };
}());

if (typeof module !== "undefined" && module.exports) {
    module.exports = PolarisPoles;
}
