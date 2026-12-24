import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { font, layout, liveTextColors, palette } from "../../scripts/ui-theme.mjs";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const patch = read("../../source/Polaris-Exciter.maxpat").patcher;
const gen = read("../../code/polaris.exciter.gendsp").patcher;
const boxes = patch.boxes.map(({ box }) => box);

const control = (name) => boxes.find((box) => box.varname === name);
const byId = (id) => boxes.find((box) => box.id === id);

// A small synchronous message-path harness, not a Max scheduler or MSP engine.
// Follow the actual patch cords and the documented right-to-left trigger order.
// Unsupported objects on an exercised route fail instead of silently passing.
function messageRoute(restored = {}) {
  const values = Object.fromEntries(boxes.filter((box) => box.parameter_enable)
    .map((box) => [box.varname, restored[box.varname] ?? box.saved_attribute_attributes.valueof.parameter_initial[0]]));
  const labels = {};
  const params = {};
  let durationActive = true;
  let velocity = 0;
  const triggers = [];
  const boxFor = (text) => boxes.find((box) => box.text === text);
  function emit(id, outlet, message) {
    const lines = patch.lines.map(({ patchline }) => patchline)
      .filter((line) => line.source[0] === id && line.source[1] === outlet)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    for (const line of lines) receive(line.destination[0], message);
  }
  function receive(id, message) {
    const box = byId(id);
    const [operation, ...args] = (box.text ?? "").split(" ");
    if (box.maxclass === "live.menu" || box.maxclass === "live.dial") {
      if (message === "bang") return emit(id, 0, values[box.varname]);
      assert.equal(box.varname, "Duration");
      assert.equal(message[0], "active");
      durationActive = Boolean(message[1]);
    } else if (box.maxclass === "comment") {
      assert.equal(message[0], "set");
      labels[id] = message.slice(1).join(" ");
    } else if (box.maxclass === "message") {
      assert.equal(message, "bang");
      emit(id, 0, [operation, ...args]);
    } else if (operation === "deferlow") {
      emit(id, 0, message);
    } else if (operation === "prepend") {
      emit(id, 0, [args[0], message]);
    } else if (operation === "gen~") {
      params[message[0]] = message[1];
    } else if (operation === "*") {
      emit(id, 0, message * Number(args[0]));
    } else if (operation === "round") {
      assert.equal(args[0], "1");
      emit(id, 0, Math.round(message));
    } else if (operation === "int") {
      emit(id, 0, Math.trunc(message));
    } else if (operation === "sprintf") {
      assert.equal(box.text, "sprintf set %.1f ms");
      emit(id, 0, ["set", message.toFixed(1), "ms"]);
    } else if (operation === "sel") {
      const match = args.map(Number).indexOf(message);
      emit(id, match < 0 ? args.length : match, match < 0 ? message : "bang");
    } else if (operation === "t") {
      for (let outlet = args.length - 1; outlet >= 0; outlet--) {
        const arg = args[outlet];
        const value = arg === "b" ? "bang" : arg === "i" ? Math.trunc(message) : Number(arg);
        assert(value === "bang" || Number.isFinite(value), "Unsupported trigger argument");
        emit(id, outlet, value);
      }
    } else if (operation === "/") {
      emit(id, 0, message / Number(args[0]));
    } else if (operation === ">") {
      emit(id, 0, Number(message > Number(args[0])));
    } else if (operation === "sig~") {
      velocity = message;
    } else if (operation === "click~") {
      assert.equal(message, "bang");
      triggers.push(velocity);
    } else {
      assert.fail(`Unsupported route object: ${box.maxclass} ${box.text}`);
    }
  }
  return {
    midi: (value) => emit(boxFor("notein").id, 1, value),
    manual: () => emit(control("ManualTrigger").id, 0, "bang"),
    recall: () => emit(boxFor("live.thisdevice").id, 0, "bang"),
    automate(name, value) {
      values[name] = value;
      emit(control(name).id, 0, value);
    },
    get durationActive() { return durationActive; },
    labels, params,
    get velocity() { return velocity; },
    triggers,
  };
}

// Evaluate this codebox's scalar arithmetic in JS with fixed noise. This tests
// the shipped equations, not a separately reimplemented exciter. It cannot
// validate Gen compilation, MSP timing, floating-point noise, or GUI behavior.
function dsp(sampleRate = 48000) {
  let code = gen.boxes.find(({ box }) => box.maxclass === "codebox").box.code;
  const params = {}, history = [];
  code = code.replace(/Param (\w+)\(([-\d.]+), min=([-\d.]+), max=([-\d.]+)\);/g,
    (_, name, value) => { params[name] = Number(value); return ""; });
  code = code.replace(/History (\w+)\(([-\d.]+)\);/g,
    (_, name, value) => { history.push([name, Number(value)]); return ""; });
  code = code.replace(/\/\/[^\n]*/g, "");
  assert(!/\b(Param|History)\b/.test(code), "Unsupported Gen declaration");
  // This adapter accepts only scalar assignment statements and familiar math.
  const statements = code.split(";").map((line) => line.trim()).filter(Boolean);
  for (const line of statements) assert.match(line, /^\w+\s*=\s*[\w\s.()+*/<>=!?:,|&-]+$/);
  const assigned = statements.map((line) => line.match(/^(\w+)\s*=/)[1]);
  const historyNames = new Set(history.map(([name]) => name));
  const locals = [...new Set(assigned)].filter((name) => !historyNames.has(name));
  const run = new Function("samplerate", "max", "clamp", "mix", "noise", `
    "use strict";
    ${history.map(([name, value]) => `let ${name} = ${value};`).join("\n")}
    return (in1, in2, {${Object.keys(params).join(",")}}) => {
      let ${locals.join(",")};
      ${code}
      return Number(out1);
    };
  `)(sampleRate, Math.max, (x, low, high) => Math.min(Math.max(x, low), high),
    (a, b, amount) => a * (1 - amount) + b * amount, () => 1);
  return (trigger = 0, velocity = 1, overrides = {}) => run(trigger, velocity, {...params, ...overrides});
}

test("Exciter fits the shared control layout with aligned labels and separate readouts", () => {
  assert.deepEqual(patch.bgcolor, palette.background);
  const visible = boxes.filter((box) => box.presentation);
  for (const [index, box] of visible.entries()) {
    const [x, y, w, h] = box.presentation_rect;
    assert(x >= layout.margin && x + w <= patch.devicewidth - layout.margin, box.id);
    assert(y >= layout.margin && y + h <= layout.panelHeight - layout.margin, box.id);
    for (const other of visible.slice(index + 1)) {
      const [left, top, width, height] = other.presentation_rect;
      assert(x + w <= left || left + width <= x || y + h <= top || top + height <= y,
        `${box.id} overlaps ${other.id}`);
    }
  }
  const menu = control("Excitation");
  assert.deepEqual(menu.activebgcolor, palette.surface);
  assert.equal(menu.presentation_rect[3], layout.fieldHeight.large);
  for (const name of ["Level", "Duration", "VelocityAmount"]) {
    const dial = control(name);
    assert.equal(dial.maxclass, "live.dial");
    assert.equal(dial.shownumber, 0);
    assert.equal(dial.valuepopup, 0, name);
    assert.equal(dial.showname, 0);
    for (const attr of ["activedialcolor", "activefgdialcolor", "activeneedlecolor"]) {
      assert.equal(dial[attr], undefined, "keep native dial contrast");
    }
  }
  for (const id of ["obj-25", "obj-26", "obj-27", "obj-28"]) {
    assert.equal(byId(id).presentation_rect[1], byId("obj-25").presentation_rect[1]);
    assert.equal(byId(id).fontsize, font.label.fontsize);
    assert.deepEqual(byId(id).textcolor, palette.secondary);
  }
  for (const id of ["obj-34", "obj-37", "obj-39", "obj-42", "obj-43"]) {
    assert.equal(byId(id).presentation_rect[1], byId("obj-34").presentation_rect[1]);
    assert.equal(byId(id).fontsize, font.value.fontsize);
    assert.equal(byId(id).ignoreclick, 1);
  }
});

test("TRIGGER is momentary with distinct pressed colors and only its bang outlet wired", () => {
  const button = control("ManualTrigger");
  assert.equal(button.maxclass, "live.text");
  assert.equal(button.mode, 0);
  assert.equal(button.parameter_enable, 0);
  assert.equal(button.text, "TRIGGER");
  assert.equal(button.texton, button.text);
  assert.equal(button.presentation_rect[3], layout.buttonHeight);
  for (const [key, color] of Object.entries(liveTextColors)) assert.deepEqual(button[key], color, key);
  const outputs = patch.lines.filter(({ patchline }) => patchline.source[0] === button.id);
  assert.deepEqual(outputs.map(({ patchline }) => patchline.source[1]), [0]);
});

test("TYPE and recall update duration availability without overwriting its automation", () => {
  const route = messageRoute({ Excitation: 0, Duration: 250.5 });
  route.recall();
  assert.equal(route.durationActive, false);
  assert.equal(route.labels["obj-27"], "DURATION OFF");
  assert.equal(route.labels["obj-39"], "250.5 ms");
  route.automate("Duration", 2000);
  for (const mode of [1, 0, 2]) {
    route.automate("Excitation", mode);
    assert.equal(route.durationActive, mode !== 0);
    assert.equal(route.labels["obj-27"], mode ? "DURATION" : "DURATION OFF");
    assert.equal(route.params.mode, mode);
    assert.equal(route.params.duration_ms, 2000);
    assert.equal(route.labels["obj-39"], "2000.0 ms");
  }
  assert.deepEqual(route.triggers, []);
});

test("percentage readouts round independently while Gen keeps the original fractions", () => {
  const route = messageRoute();
  route.recall();
  assert.deepEqual(route.params, { mode: 2, level: 0.5, duration_ms: 10, velocity_amount: 1 });
  assert.equal(route.labels["obj-34"], "50");
  assert.equal(route.labels["obj-37"], "100");
  route.automate("Level", 1);
  route.automate("VelocityAmount", 0.126);
  assert.equal(route.labels["obj-34"], "100");
  assert.equal(route.labels["obj-37"], "13");
  assert.equal(route.params.velocity_amount, 0.126);
  assert.equal(byId("obj-42").text, "%");
  assert.equal(byId("obj-43").text, "%");
});

test("manual trigger works before MIDI, after a quiet note, and after Note Off", () => {
  const route = messageRoute();
  route.manual();
  route.midi(32);
  route.manual();
  route.midi(0);
  route.manual();
  assert.deepEqual(route.triggers, [1, 32 / 127, 1, 1]);
});

test("MIDI sets velocity before each trigger; Note Off leaves it untouched", () => {
  const route = messageRoute();
  route.midi(32);
  route.midi(0);
  assert.equal(route.velocity, 32 / 127);
  assert.deepEqual(route.triggers, [32 / 127]);
  route.midi(127);
  route.midi(127);
  assert.deepEqual(route.triggers, [32 / 127, 1, 1]);
});

test("velocity sensitivity changes quiet notes; Level scales every trigger", () => {
  for (const amount of [0, 0.5, 1]) {
    for (const level of [0, 0.25, 0.5, 1]) {
      const route = messageRoute();
      route.midi(32);
      route.midi(127);
      route.manual();
      const sample = dsp();
      const peaks = route.triggers.map((velocity) => sample(1, velocity, {mode: 0, level, velocity_amount: amount}));
      const expectedLow = level * (1 - amount + amount * 32 / 127);
      assert(Math.abs(peaks[0] - expectedLow) < 1e-12);
      assert.deepEqual(peaks.slice(1), [level, level]);
    }
  }
});

test("Gen holds onset velocity even when its velocity input later changes", () => {
  for (const mode of [1, 2]) {
    const sample = dsp();
    const params = {mode, level: 1, duration_ms: 1000, velocity_amount: 1};
    const first = sample(1, 32 / 127, params);
    const second = sample(0, 0, params);
    const expected = first * (mode === 1 ? 1 : 1 - 1 / 48000);
    assert(Math.abs(second - expected) < 1e-12);
    assert.equal(sample(1, 1, params), 1, "retrigger captures the new velocity");
  }
});

test("all three excitation envelopes finish; Impulse stays one sample", () => {
  for (const rate of [44100, 48000, 96000]) {
    for (const mode of [0, 1, 2]) {
      const sample = dsp(rate);
      const length = rate / 100; // 10 ms, integral at these rates.
      const output = Array.from({length: length + 3}, (_, i) =>
        sample(Number(i === 0), 1, {mode, level: 1, duration_ms: 10}));
      for (let i = 0; i < output.length; i++) {
        const expected = mode === 0 ? Number(i === 0)
          : mode === 1 ? Number(i < length) : Math.max(1 - i / length, 0);
        assert(Math.abs(output[i] - expected) < 1e-11, `rate ${rate}, mode ${mode}, sample ${i}`);
      }
    }
  }
});
