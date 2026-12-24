import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../javascript/fingerboard.controls.js", import.meta.url), "utf8");
const defaultTunings = [64, 59, 55, 50, 45, 40, 35, 30];
const presets = [null, defaultTunings, defaultTunings.slice(0, 7), defaultTunings.slice(0, 6),
  [43, 38, 33, 28, 23], [43, 38, 33, 28]];

// Native parameters own persistence. Preset writes update their values and
// echo back through exactly the same messages as a user edit or Live recall.
function device({ deferred = false } = {}) {
  const events = [];
  const pending = [];
  const parameters = { strings: 6, frets: 15, root: 0, scale: 0 };
  defaultTunings.forEach((pitch, slot) => { parameters[`tuning-${slot + 1}`] = pitch; });
  const view = { tunings: [], visible: [] };
  let menu;
  let context;
  function echo(selector, value) {
    if (selector.startsWith("tuning-")) context.tuning(Number(selector.slice(7)) - 1, value);
    else context[selector === "strings" ? "string_count" : selector === "frets" ? "fret_count" : selector](value);
  }
  context = vm.createContext({
    outlet(index, selector, ...args) {
      events.push([index, selector, ...args]);
      if (index === 0) {
        if (selector === "tuning") view.tunings[args[0]] = args[1];
        else view[selector] = args[0];
      } else if (index === 1) {
        assert.equal(args.length, 1);
        if (selector === "preset") {
          // The patch maps IDs 1–5 to menu indices 0–4 and shows a separate
          // Custom label for ID 0. Neither operation writes a parameter.
          menu = args[0];
        } else {
          assert(selector === "strings" || /^tuning-[1-8]$/.test(selector));
          parameters[selector] = args[0];
          if (deferred) pending.push([selector, args[0]]);
          else echo(selector, args[0]);
        }
      } else {
        assert.equal(index, 2);
        assert.equal(selector, "script");
        assert(["show", "hide"].includes(args[0]));
        assert.match(args[1], /^Fingerboard_tuning_[1-8]$/);
        view.visible[Number(args[1].slice(-1)) - 1] = args[0] === "show";
      }
    },
  });
  vm.runInContext(source, context, { filename: "fingerboard.controls.js" });
  return {
    context, parameters, events, view, pending,
    get menu() { return menu; },
    get writes() { return events.filter(([index, selector]) => index === 1 && selector !== "preset"); },
    flush() { while (pending.length) echo(...pending.shift()); },
    edit(selector, value) { parameters[selector] = value; echo(selector, value); },
    clearOutput() { events.length = 0; },
  };
}

test("initialization displays defaults without writing or recalling any native parameter", () => {
  const d = device();
  d.context.loadbang();
  assert.deepEqual(d.writes, []);
  assert.equal(d.menu, 3);
  assert.deepEqual(d.view, {
    tunings: defaultTunings, visible: [true, true, true, true, true, true, false, false],
    string_count: 6, fret_count: 15, root: 0, scale: 0,
  });
});

for (const deferred of [false, true]) {
  test(`all presets set the approved pitches and preserve hidden tunings (${deferred ? "deferred" : "synchronous"} echoes)`, () => {
    for (let index = 1; index < presets.length; index++) {
      const d = device({ deferred });
      const customTunings = [12, 24, 36, 48, 60, 72, 84, 96];
      customTunings.forEach((pitch, slot) => d.edit(`tuning-${slot + 1}`, pitch));
      d.clearOutput();
      d.context.choose_preset(index);
      assert.deepEqual(d.writes, [
        [1, "strings", presets[index].length],
        ...presets[index].map((pitch, slot) => [1, `tuning-${slot + 1}`, pitch]),
      ]);
      d.flush();
      assert.equal(d.menu, index);
      assert.equal(d.parameters.strings, presets[index].length);
      assert.deepEqual(d.view.tunings, [...presets[index], ...customTunings.slice(presets[index].length)]);
      assert.deepEqual(d.view.visible, Array.from({ length: 8 }, (_, slot) => slot < presets[index].length));
    }
  });

  test(`manual edits followed by preset recall do not replay stale custom state (${deferred ? "deferred" : "synchronous"} echoes)`, () => {
    const d = device({ deferred });
    d.context.choose_preset(1);
    d.flush();
    d.edit("tuning-1", 65);
    assert.equal(d.menu, 0);
    d.context.choose_preset(3);
    d.flush();
    assert.deepEqual(d.view.tunings, defaultTunings);
    assert.equal(d.menu, 3);
    d.edit("tuning-6", 38);
    assert.equal(d.menu, 0);
    d.clearOutput();
    d.context.refresh();
    assert.equal(d.view.tunings[5], 38);
    assert.deepEqual(d.writes, []);
  });
}

test("changing string count preserves every tuning, including hidden slots", () => {
  const d = device();
  d.context.loadbang();
  const pitches = [0, 127, 12, 103, 27, 61, 35, 30];
  pitches.forEach((pitch, slot) => d.edit(`tuning-${slot + 1}`, pitch));
  d.clearOutput();
  for (const count of [1, 8, 3, 7, 4, 6, 2, 5]) {
    d.edit("strings", count);
    assert.deepEqual(d.view.tunings, pitches);
    assert.deepEqual(d.view.visible, Array.from({ length: 8 }, (_, slot) => slot < count));
    assert.equal(d.menu, 0);
  }
  assert.deepEqual(d.writes, []);
});

test("preset detection ignores inactive strings, scale, root, and fret count", () => {
  const d = device();
  d.context.loadbang();
  d.edit("tuning-7", 11);
  d.edit("tuning-8", 12);
  d.edit("root", 11);
  d.edit("scale", 7);
  d.edit("frets", 24);
  assert.equal(d.menu, 3);
  d.edit("strings", 7);
  assert.equal(d.menu, 0);
  d.edit("tuning-7", 35);
  assert.equal(d.menu, 2);
  d.edit("strings", 8);
  assert.equal(d.menu, 0);
  d.edit("tuning-8", 30);
  assert.equal(d.menu, 1);
  assert.deepEqual(d.writes, []);
});

test("native restore is passive in any order, even through an intermediate preset match", () => {
  const targets = [
    { strings: 5, frets: 24, root: 11, scale: 7, pitches: [43, 38, 33, 28, 23, 39, 34, 29], menu: 4 },
    { strings: 6, frets: 12, root: 2, scale: 3, pitches: [64, 59, 55, 50, 45, 38, 34, 29], menu: 0 },
  ];
  for (const target of targets) {
    const values = [
      ["strings", target.strings], ["frets", target.frets], ["root", target.root], ["scale", target.scale],
      ...target.pitches.map((pitch, slot) => [`tuning-${slot + 1}`, pitch]),
    ];
    // Rotate every possible first message and reverse every ordering. A
    // temporary native preset match must never overwrite saved custom pitches.
    for (let shift = 0; shift < values.length; shift++) {
      for (const reverse of [false, true]) {
        const d = device();
        d.context.choose_preset(1);
        d.clearOutput();
        const order = [...values.slice(shift), ...values.slice(0, shift)];
        if (reverse) order.reverse();
        order.forEach(([selector, value]) => d.edit(selector, value));
        d.context.refresh();
        assert.deepEqual(d.writes, []);
        assert.deepEqual(d.view.tunings, target.pitches);
        assert.equal(d.view.string_count, target.strings);
        assert.equal(d.view.fret_count, target.frets);
        assert.equal(d.view.root, target.root);
        assert.equal(d.view.scale, target.scale);
        assert.equal(d.menu, target.menu);
      }
    }
  }
});

test("legacy choose_preset 0 only refreshes the derived status", () => {
  const d = device();
  d.context.choose_preset(0);
  assert.equal(d.menu, 3);
  assert.deepEqual(d.writes, []);
  d.edit("tuning-2", 60);
  d.context.choose_preset(0);
  assert.equal(d.menu, 0);
  assert.equal(d.view.tunings[1], 60);
  assert.deepEqual(d.writes, []);
});

test("invalid values are ignored and deletion stops every public action", () => {
  const d = device();
  const methods = { string_count: [1, 8], fret_count: [12, 24], root: [0, 11], scale: [0, 7], choose_preset: [0, 5] };
  for (const [method, [low, high]] of Object.entries(methods)) {
    for (const value of [NaN, Infinity, -Infinity, null, undefined, String(low), low - 1, high + 1, low + 0.5]) {
      d.context[method](value);
    }
  }
  for (const value of [NaN, Infinity, -1, 128, 1.5, "60", null, undefined]) d.context.tuning(0, value);
  for (const slot of [NaN, Infinity, -1, 8, 1.5, "0", null, undefined]) d.context.tuning(slot, 60);
  assert.deepEqual(d.events, []);
  d.context.notifydeleted();
  d.context.loadbang();
  d.context.refresh();
  d.context.string_count(8);
  d.context.fret_count(24);
  d.context.root(11);
  d.context.scale(7);
  d.context.tuning(0, 60);
  d.context.choose_preset(1);
  d.context.notifydeleted();
  assert.deepEqual(d.events, []);
});
