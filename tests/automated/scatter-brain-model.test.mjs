import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../../javascript/scatter.brain.model.js', import.meta.url), 'utf8');
const context = vm.createContext({ Math, Number, isFinite });
vm.runInContext(source, context);
const m = context.ScatterBrainModel;
const plain = value => JSON.parse(JSON.stringify(value));

test('one reproducible position per pitch, including zero seed, without global randomness', () => {
  const isolated = vm.createContext({ Math: Object.assign(Object.create(Math), { random() { throw Error('global random'); } }) });
  vm.runInContext(source, isolated);
  for (const seed of [0, 1, 7, 999999]) {
    const points = isolated.ScatterBrainModel.makePoints(seed);
    assert.equal(points.length, 128);
    assert.deepEqual(plain(points), plain(m.makePoints(seed)));
    points.forEach((p, i) => {
      assert.equal(p.pitch, i);
      assert(p.x >= 0 && p.x < m.WIDTH && p.y >= 0 && p.y < 1);
    });
    assert.equal(new Set(points.map(p => `${p.x},${p.y}`)).size, 128);
  }
  assert.notDeepEqual(plain(m.makePoints(0)), plain(m.makePoints(1)));
  assert.deepEqual(plain(m.makePoints(1)), plain(m.makePoints(1)));
});

test('scale definitions match N Circles, and ranges/root apply inclusively without moving points', () => {
  const circles = readFileSync(new URL('../../jsui/n.circles.ui.js', import.meta.url), 'utf8');
  const scales = vm.runInNewContext(circles.match(/var SCALES = (\[[\s\S]*?\n\]);/)[1]);
  assert.deepEqual(plain(m.SCALES), plain(scales));
  const points = m.makePoints(42), before = plain(points);
  assert(m.isEligible(60, 60, 72, 0, 0));
  assert(m.isEligible(72, 60, 72, 0, 0));
  assert(!m.isEligible(61, 60, 72, 0, 0));
  assert(!m.isEligible(59, 60, 72, 0, 0));
  assert(m.isEligible(61, 60, 72, 1, 0));
  assert(m.isEligible(60, 72, 60, 0, 0));
  for (let i = 0; i < 128; i++) assert(m.isEligible(i, 0, 127, 0, 4));
  m.choose(60, 1, points, 20, 48, 72, 3, 6);
  assert.deepEqual(plain(points), before);
});

test('tile numbering is left-to-right, top-to-bottom in a 16 by 8 grid', () => {
  assert.deepEqual(plain(m.tileCenter(0)), { x: m.WIDTH / 32, y: 1 / 16 });
  assert.deepEqual(plain(m.tileCenter(15)), { x: 31 * m.WIDTH / 32, y: 1 / 16 });
  assert.deepEqual(plain(m.tileCenter(16)), { x: m.WIDTH / 32, y: 3 / 16 });
  assert.deepEqual(plain(m.tileCenter(127)), { x: 31 * m.WIDTH / 32, y: 15 / 16 });
  assert.equal(new Set(Array.from({ length: 128 }, (_, n) => JSON.stringify(m.tileCenter(n)))).size, 128);
});

test('circle uses equal-axis Euclidean distance, includes its boundary and never wraps', () => {
  const points = [
    { pitch: 60, x: 0, y: 0 }, { pitch: 61, x: 0.3, y: 0.4 },
    { pitch: 62, x: 0.4, y: 0.3 }, { pitch: 63, x: 0.5, y: 0.5 },
    { pitch: 64, x: m.WIDTH - 0.01, y: 0 },
  ];
  const result = m.choose(0, 0, points, 50, 0, 127, 0, 4, () => 0);
  assert.deepEqual(plain(result), { x: 0, y: 0, pitches: [60, 61, 62] });
});

test('note center survives filtering, radius zero and empty selections are literal', () => {
  const points = m.makePoints(17);
  const result = m.choose(61, 1, points, 0, 0, 127, 0, 0);
  assert.deepEqual(plain(result), { x: points[61].x, y: points[61].y, pitches: [] });
  assert.deepEqual(plain(m.choose(60, 1, points, 0, 0, 127, 0, 0).pitches), [60]);
  assert.deepEqual(plain(m.choose(60, 1, points, 200, 61, 61, 0, 0).pitches), []);
});

test('random centers consume two independent draws; maximum radius covers the entire map from corners', () => {
  const points = m.makePoints(1);
  const draws = [0.25, 0.75];
  const result = m.choose(60, 0, points, 20, 0, 127, 0, 4, () => draws.shift());
  assert.equal(result.x, m.WIDTH * 0.25); assert.equal(result.y, 0.75);
  assert.equal(draws.length, 0);
  for (const n of [0, 1]) assert.equal(m.choose(0, 0, points, 200, 0, 127, 0, 4, () => n).pitches.length, 128);
  assert.deepEqual(plain(m.choose(127, 2, points, 200, 0, 127, 0, 4)), {
    ...plain(m.tileCenter(127)), pitches: Array.from({ length: 128 }, (_, i) => i),
  });
});
