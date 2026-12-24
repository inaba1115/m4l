/* Scatter Brain geometry and scale model, shared by MIDI and jsui.
 * ES5 only: Max legacy js and jsui load this through include().
 * Coordinates have equal horizontal/vertical units; the short side is 1.
 * The point generator is deliberately independent of performance randomness.
 */
var ScatterBrainModel = (function () {
    var WIDTH = (1 + Math.sqrt(5)) / 2;
    var HEIGHT = 1;
    var SCALES = [
        [0, 2, 4, 5, 7, 9, 11],
        [0, 2, 3, 5, 7, 8, 10],
        [0, 2, 3, 5, 7, 9, 10],
        [0, 2, 4, 7, 9],
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        [0, 2, 4, 6, 8, 10],
        [0, 1, 3, 4, 6, 7, 9, 10],
        [0, 2, 3, 4, 6, 7, 8, 10, 11]
    ];
    function integer(value, low, high, fallback) {
        value = Number(value);
        return isFinite(value) ? Math.max(low, Math.min(high, Math.round(value))) : fallback;
    }
    function makePoints(seed) {
        // xorshift32: bitwise operations behave identically in Node and Max.
        // The xor avoids the all-zero state for the supported seed range.
        var state = ((Number(seed) >>> 0) ^ 0x9e3779b9) >>> 0;
        if (!state) state = 0x6d2b79f5;
        function next() {
            state ^= state << 13;
            state ^= state >>> 17;
            state ^= state << 5;
            return (state >>> 0) / 4294967296;
        }
        var points = [];
        var pitch;
        for (pitch = 0; pitch < 128; pitch += 1) {
            points.push({ pitch: pitch, x: next() * WIDTH, y: next() * HEIGHT });
        }
        return points;
    }
    function isEligible(pitch, low, high, root, scale) {
        low = integer(low, 0, 127, 0);
        high = integer(high, 0, 127, 127);
        if (pitch < Math.min(low, high) || pitch > Math.max(low, high)) return false;
        root = integer(root, 0, 11, 0);
        scale = integer(scale, 0, SCALES.length - 1, 0);
        var pc = ((pitch - root) % 12 + 12) % 12;
        var intervals = SCALES[scale];
        var i;
        for (i = 0; i < intervals.length; i += 1) if (intervals[i] === pc) return true;
        return false;
    }
    function tileCenter(pitch) {
        pitch = integer(pitch, 0, 127, 0);
        return { x: (pitch % 16 + 0.5) * WIDTH / 16,
            y: (Math.floor(pitch / 16) + 0.5) * HEIGHT / 8 };
    }
    function choose(pitch, mode, points, radiusPercent, low, high, root, scale, randomFn) {
        pitch = integer(pitch, 0, 127, 0);
        mode = integer(mode, 0, 2, 0);
        var center;
        if (mode === 1) center = points[pitch];
        else if (mode === 2) center = tileCenter(pitch);
        else {
            randomFn = randomFn || Math.random;
            center = { x: randomFn() * WIDTH, y: randomFn() * HEIGHT };
        }
        var radius = Number(radiusPercent);
        radius = isFinite(radius) ? Math.max(0, Math.min(200, radius)) / 100 : 0.2;
        var result = { x: center.x, y: center.y, pitches: [] };
        var i, point, dx, dy;
        for (i = 0; i < points.length; i += 1) {
            point = points[i];
            if (!isEligible(point.pitch, low, high, root, scale)) continue;
            dx = point.x - center.x;
            dy = point.y - center.y;
            if (dx * dx + dy * dy <= radius * radius) result.pitches.push(point.pitch);
        }
        return result;
    }
    return { WIDTH: WIDTH, HEIGHT: HEIGHT, SCALES: SCALES,
        makePoints: makePoints, isEligible: isEligible, tileCenter: tileCenter, choose: choose };
}());
