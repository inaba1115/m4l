import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";

const uiSource = readFileSync(new URL("../../jsui/polaris.modal.ui.js", import.meta.url), "utf8");
const modelSource = readFileSync(new URL("../../javascript/polaris.poles.js", import.meta.url), "utf8");
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected, tolerance = 1e-8) => {
  assert(Number.isFinite(actual));
  assert(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
};

// One octave of linear travel below 20 Hz joins the logarithmic audio range.
// Express expected pointer/step positions independently of the UI helpers.
const frequencyPosition = (frequency) => frequency <= 20 ? frequency / 20 : 1 + Math.log2(frequency / 20);

// Execute the shipped ES5 files in a separate Max-like global for each device.
// This checks jsui message/gesture behavior; it is not a Max GUI or MSP host.
function device() {
  const packets = [];
  const drawing = [];
  let notifications = 0;
  const mgraphics = { relative_coords: 0, autofill: 0 };
  mgraphics.text_measure = text => [text.length * 6, 10];
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "fill", "stroke", "set_line_width", "move_to", "line_to", "ellipse",
    "set_source_rgba", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const argument of args) {
        if (typeof argument === "number") assert(Number.isFinite(argument), `${name} received a nonfinite coordinate`);
      }
      drawing.push([name, ...args]);
    };
  }
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 720, 169] },
    outlet: (...args) => packets.push(plain(args)),
    notifyclients: () => { notifications++; },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });
  return {
    ui, packets, drawing,
    get notifications() { return notifications; },
    empty() { packets.length = 0; drawing.length = 0; },
    click(x, y, { shift = 0, cmd = 0 } = {}) { ui.onclick(x, y, 1, cmd, shift, 0, 0, 0); },
    control(id, end) {
      ui.buildControls();
      const control = ui.controls.find((item) => item.id === id);
      assert(control, `Missing control ${id}`);
      const x = end === "-" ? control.x + 5 : end === "+" ? control.x + control.w - 5 : control.x + control.w / 2;
      this.click(x, control.y + control.h / 2);
    },
    key(note, options) {
      ui.buildKeys();
      const key = ui.keyRects.find((item) => item.note === note);
      assert(key, `Missing piano key ${note}`);
      this.click(key.x + key.w / 2, key.y + key.h - 2, options);
    },
  };
}

function assertReplacement(packets, { clear = false, active = 1 } = {}) {
  packets = packets.filter(([port]) => port !== 5); // Independent staged-generator persistence.
  assert.equal(packets.length, clear ? 18 : 17);
  if (clear) assert.deepEqual(packets[0], [2, "bang"], "clear must precede replacement coefficients");
  const start = clear ? 1 : 0;
  for (let channel = 1; channel <= 16; channel++) {
    const packet = packets[start + channel - 1];
    assert.deepEqual(packet.slice(0, 4), [0, "setvalue", channel, "list"]);
    assert.equal(packet.length, 9);
    assert(packet.slice(4).every(Number.isFinite));
    if (channel > active) assert.deepEqual(packet.slice(4), [0, 0, 0, 0, 0]);
  }
  const [outlet, coefficients] = packets[start + 16];
  assert.equal(outlet, 1);
  assert.equal(coefficients.length, 80);
  assert(coefficients.every(Number.isFinite));
  for (let section = active; section < 16; section++) {
    assert.deepEqual(coefficients.slice(section * 5, section * 5 + 5), [1, 0, 0, 0, 0]);
  }
}

test("UI emits explicit MC list selectors and pads both engines to 16 sections", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 440, 1);
  assertReplacement(d.packets, { clear: true });
  d.empty();
  d.ui.bang();
  assertReplacement(d.packets);
  d.empty();
  d.ui.setvalueof(1, 0);
  assertReplacement(d.packets, { clear: true, active: 0 });
});

test("adding, deleting, clearing, and resetting request clear before replacements", () => {
  const d = device();
  const defaultCount = d.ui.modes.length;
  d.click(73, 60);
  assert.equal(d.ui.modes.length, defaultCount + 1);
  assertReplacement(d.packets, { clear: true, active: defaultCount + 1 });
  d.empty();
  d.control("delete");
  assertReplacement(d.packets, { clear: true, active: defaultCount });
  d.empty();
  d.control("clear");
  assertReplacement(d.packets, { clear: true, active: 0 });
  d.empty();
  d.control("reset");
  assertReplacement(d.packets, { clear: true, active: defaultCount });
  assert.equal(d.notifications, 4);
});

test("pole dragging inverts Rotate and Transpose into a signed base, without clearing tails", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 440, 1);
  d.ui.radius(0.5);
  d.ui.rotate(12000);
  d.ui.transpose(12);
  const from = d.ui.polePoint(d.ui.poles[0], false, false);
  d.click(from.x, from.y);
  d.empty();
  const theta = 2 * Math.PI * 440 / 48000;
  const x = 73 + Math.cos(theta) * 0.9 * 46;
  const y = 88 - Math.sin(theta) * 0.9 * 46;
  d.ui.ondrag(x, y, 1, 0, 0, 0, 0, 0);
  assertReplacement(d.packets);
  assert(d.ui.modes[0].frequency < 0);
  assert(Math.abs(d.ui.poles[0].frequency - 440) < 1e-7);
  assert(Math.abs(d.ui.poles[0].radius - 0.9) < 1e-12);
  assert(Math.abs(d.ui.modes[0].radiusRatio - 1.8) < 1e-12);
  assert.equal(d.notifications, 0, "continuous drag must not notify pattr for each frame");
  d.ui.ondrag(x, y, 0, 0, 0, 0, 0, 0);
  assert.equal(d.notifications, 1, "completed pole edit notifies pattr once");
});

test("Hz and radius inspector drags support Shift precision", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 440, 1);
  d.click(122, 28); // select the first pair with the caption arrow
  d.click(210, 130);
  d.ui.ondrag(210, 118, 1, 0, 1, 0, 0, 0);
  d.ui.ondrag(210, 118, 0, 0, 1, 0, 0, 0);
  assert(Math.abs(d.ui.poles[0].frequency - 440 * 2 ** 0.01) < 1e-8);
  const before = d.ui.poles[0].radius;
  d.empty();
  d.click(340, 130);
  d.ui.ondrag(340, 140, 1, 0, 1, 0, 0, 0);
  d.ui.ondrag(340, 140, 0, 0, 1, 0, 0, 0);
  assert(Math.abs(d.ui.poles[0].radius - (before - 0.00001)) < 1e-12);
  assertReplacement(d.packets);
});

test("inspector sensitivity changes affect only new motion and follow updated effective values", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 440, 1);
  d.ui.radius(0.8);
  d.click(122, 28);
  for (const x of [210, 340]) {
    const move = (y, shift = 0, held = 1) => d.ui.ondrag(x, y, held, 0, shift, 0, 0, 0);
    d.click(x, 130);
    move(118);
    const before = plain(d.ui.getvalueof());
    d.empty();
    move(118, 1);
    assert.deepEqual(plain(d.ui.getvalueof()), before);
    assert.deepEqual(d.packets, []);
    move(106, 1);
    if (x === 210) {
      close(d.ui.poles[0].frequency, 440 * 2 ** 0.11);
      d.ui.rotate(50);
    } else {
      close(d.ui.poles[0].radius, 0.8 + 0.0012 + 0.000012);
      d.ui.radius(0.7);
    }
    const current = d.ui.poles[0];
    move(112);
    if (x === 210) close(d.ui.poles[0].frequency, current.frequency * 2 ** -0.05);
    else close(d.ui.poles[0].radius, current.radius - 0.0006);
    move(112, 0, 0);
  }
  assert.equal(d.notifications, 2);
});

test("inspector drags reverse at the limits without changing an already clamped pole", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 0, 2); // Radius is clipped but its saved ratio must survive an outward drag.
  d.click(122, 28);
  d.empty();
  d.click(340, 130);
  d.ui.ondrag(340, 30, 1, 0, 0, 0, 0, 0);
  assert.equal(d.ui.modes[0].radiusRatio, 2);
  d.ui.ondrag(340, 31, 1, 0, 1, 0, 0, 0);
  close(d.ui.poles[0].radius, d.ui.PolarisPoles.MAX_RADIUS - 0.000001);
  d.ui.ondrag(340, 31, 0, 0, 1, 0, 0, 0);
  d.click(210, 130);
  d.empty();
  d.ui.ondrag(210, 230, 1, 0, 0, 0, 0, 0);
  assert.deepEqual(d.packets, []);
  d.ui.ondrag(210, 229, 1, 0, 1, 0, 0, 0);
  close(d.ui.poles[0].frequency, 20 / 1200);
});

test("recalling poles ends an inspector drag without writing back stale edits", () => {
  const d = device();
  d.ui.setvalueof(1, 1, 440, 1);
  d.click(122, 28);
  d.click(210, 130);
  d.ui.ondrag(210, 126, 1, 0, 0, 0, 0, 0);
  d.ui.setvalueof(1, 1, 880, 1);
  d.empty();
  d.ui.ondrag(210, 100, 1, 0, 1, 0, 0, 0);
  d.ui.ondrag(210, 100, 0, 0, 1, 0, 0, 0);
  assert.deepEqual(plain(d.ui.getvalueof()), [1, 1, 880, 1]);
  assert.deepEqual(d.packets, []);
  assert.equal(d.notifications, 0);
});

test("global setters preserve base layout, do not clear, and do not feed pattr back", () => {
  const d = device();
  const initial = plain(d.ui.getvalueof());
  for (const [method, value] of [["radius", 0.95], ["rotate", -1000], ["transpose", -12], ["samplerate", 96000]]) {
    d.empty();
    d.ui[method](value);
    assertReplacement(d.packets, { active: d.ui.modes.length });
    assert.deepEqual(plain(d.ui.getvalueof()), initial);
  }
  d.empty();
  d.ui.mode(1);
  assert.equal(d.packets.length, 0);
  assert.equal(d.notifications, 0);
});

test("serialized signed layouts restore, survive loadbang, and accept an empty layout", () => {
  const d = device();
  const state = [1, 3, -5780, 1.8, 0, 0.25, 880, 1];
  d.ui.setvalueof(...state);
  assert.deepEqual(plain(d.ui.getvalueof()), state);
  d.empty();
  d.ui.loadbang();
  assert.deepEqual(plain(d.ui.getvalueof()), state, "loadbang must not reset restored state");
  assertReplacement(d.packets, { active: 3 });
  d.ui.clear();
  d.ui.setvalueof(state);
  assert.deepEqual(plain(d.ui.getvalueof()), state, "array-valued pattr restore is supported");
  d.ui.setvalueof(1, 0);
  assert.deepEqual(plain(d.ui.getvalueof()), [1, 0]);
});

test("malformed serialized states are ignored without emitting or changing layout", () => {
  const d = device();
  const initial = plain(d.ui.getvalueof());
  for (const invalid of [[2, 1, 440, 1], [1, 17], [1, 1, NaN, 1], [1, 1, 440], [1, -1]]) {
    d.ui.setvalueof(...invalid);
    assert.deepEqual(plain(d.ui.getvalueof()), initial);
    assert.equal(d.packets.length, 0);
  }
});

// Capture key fills and selection outlines from the same drawing path as paint().
function litKeys(ui) {
  const lit = [];
  const rect = ui.rect;
  ui.rect = (x, y, w, h, fill, stroke) => {
    if (fill !== ui.C.cyan) return;
    const key = ui.keyRects.find((item) => item.x === x && item.y === y);
    lit.push({ note: key.note, selected: stroke === ui.C.white });
  };
  try {
    ui.drawKeys();
  } finally {
    ui.rect = rect;
  }
  return lit;
}

function pianoLabels(d) {
  d.drawing.length = 0;
  d.ui.drawKeys();
  return d.drawing.filter(([op, text]) => op === "show_text" && /^C-?\d+$/.test(text))
    .map(([, text]) => text);
}

test("the keyboard page, C keys and SCALE root use Live octaves at the original pitches", () => {
  const d = device();
  for (const [midi, name] of [[0, "C-2"], [11, "B-2"], [12, "C-1"], [48, "C2"],
    [60, "C3"], [61, "C#3"], [69, "A3"], [83, "B4"], [127, "G8"]]) {
    assert.equal(d.ui.noteLabel(midi), name);
  }
  d.control("generator"); // KEYBOARD
  assert.deepEqual(pianoLabels(d), ["C2", "C2", "C3", "C4"]); // Page label, then the three C keys.
  assert.deepEqual(Array.from(d.ui.keyRects, key => key.note), Array.from({ length: 36 }, (_, i) => 48 + i));
  d.ui.buildControls();
  assert.equal(d.ui.controls.find(c => c.id === "keyboardbase").label, "C2");
  d.control("clear");
  d.key(60);
  close(d.ui.modes[0].frequency, 261.6255653005986);
  d.control("generator"); // SCALE
  d.ui.buildControls();
  assert.equal(d.ui.controls.find(c => c.id === "root").label, "C2");
  d.control("generate");
  close(d.ui.modes[0].frequency, 130.8127826502993);
});

test("recalling a saved root and page only relabels their stored MIDI numbers", () => {
  const d = device();
  const saved = [1, 2, 8, 5, 2, 61, 0, 3, 60];
  const poles = plain(d.ui.getvalueof());
  d.ui.generatorsettings(...saved);
  d.ui.buildControls();
  assert.equal(d.ui.controls.find(c => c.id === "root").label, "C#3");
  assert.deepEqual(pianoLabels(d), ["C3", "C3", "C4", "C5"]);
  assert.deepEqual(plain(d.ui.generatorSettingsValue()), saved);
  assert.deepEqual(plain(d.ui.getvalueof()), poles);
  assert.deepEqual(d.packets, []);
  assert.equal(d.notifications, 0);
});

test("piano follows effective pitch across the midpoint without retuning the pole", () => {
  const d = device();
  const hz = d.ui.PolarisPoles.midiToHz;
  d.ui.setvalueof(1, 1, hz(48), 1);
  d.ui.transpose(12);
  const saved = plain(d.ui.getvalueof());
  for (const [pitch, note] of [[60.4, 60], [60.49999, 60], [60.5, 61], [60.50001, 61], [60.6, 61]]) {
    d.ui.rotate(hz(pitch) - hz(60));
    d.empty();
    assert.deepEqual(litKeys(d.ui), [{ note, selected: false }]);
    close(d.ui.poles[0].frequency, hz(pitch));
    assert.deepEqual(plain(d.ui.getvalueof()), saved);
    assert.equal(d.packets.length, 0);
  }
  d.key(61, { shift: 1 });
  assert.deepEqual(litKeys(d.ui), [{ note: 61, selected: true }]);
  assert.equal(d.packets.length, 0);
  assert.equal(d.notifications, 0);
  d.key(61);
  assertReplacement(d.packets, { clear: true, active: 0 });
  assert.equal(d.ui.modes.length, 0);
});

test("piano skips DC and off-page notes and rounds half steps up across octaves", () => {
  const d = device();
  const hz = d.ui.PolarisPoles.midiToHz;
  d.ui.setvalueof(1, 3, 0, 1, hz(47.49), 1, hz(83.5), 1);
  assert.deepEqual(litKeys(d.ui), []);
  d.click(184, 155); // C3–B5 now includes MIDI 84.
  assert.deepEqual(litKeys(d.ui), [{ note: 84, selected: false }]);
  d.ui.setControlValue("keyboardbase", 0);
  // This midpoint can land just below 4.5 after the logarithmic conversion.
  d.ui.setvalueof(1, 1, hz(4.5), 1);
  assert.deepEqual(litKeys(d.ui), [{ note: 5, selected: false }]);
});

test("a shared key targets the selected pair first, then the closest effective pitch", () => {
  const d = device();
  const hz = d.ui.PolarisPoles.midiToHz;
  const layout = [1, 3, hz(60.3), 1, hz(59.95), 1, hz(60.4), 1];
  d.ui.setvalueof(...layout);
  d.empty();
  d.key(60, { shift: 1 });
  assert.equal(d.ui.selected, 1);
  d.click(122, 28); // Select the third pair with the next arrow.
  assert.equal(d.ui.selected, 2);
  assert.deepEqual(litKeys(d.ui), [{ note: 60, selected: true }]);
  d.key(60, { shift: 1 });
  assert.equal(d.ui.selected, 2);
  assert.equal(d.packets.length, 0);
  d.key(60);
  assert.deepEqual(plain(d.ui.getvalueof()), [1, 2, hz(60.3), 1, hz(59.95), 1]);
  assert.deepEqual(litKeys(d.ui), [{ note: 60, selected: true }]);

  d.ui.setvalueof(...layout);
  d.key(60);
  assert.deepEqual(plain(d.ui.getvalueof()), [1, 2, hz(60.3), 1, hz(60.4), 1]);
});

test("piano gestures toggle notes, Shift selects, and the 16-pair limit rejects extras", () => {
  const d = device();
  const count = d.ui.modes.length;
  d.key(69);
  assert.equal(d.ui.modes.length, count + 1);
  assertReplacement(d.packets, { clear: true, active: count + 1 });
  d.empty();
  d.key(69, { shift: 1 });
  assert.equal(d.ui.selected, d.ui.keyMatch(69));
  assert.equal(d.packets.length, 0);
  d.key(69);
  assert.equal(d.ui.modes.length, count);
  assert.equal(d.ui.keyMatch(69), -1);
  d.empty();
  d.key(61); // A black key must take hit-test precedence over adjacent whites.
  assert(d.ui.keyMatch(61) >= 0);
  d.ui.setvalueof(1, 16, ...Array.from({ length: 16 }, (_, index) => [4000 + index * 500, 1]).flat());
  d.empty();
  d.key(69);
  assert.equal(d.ui.modes.length, 16);
  assert.equal(d.packets.length, 0);
});

test("generator gestures edit count, cycle modes/scales, and honor the octave limit", () => {
  const d = device();
  d.control("count", "+");
  assert.equal(d.ui.generateCount, 9);
  d.control("generate");
  assert.equal(d.ui.modes.length, 9);
  assertReplacement(d.packets, { clear: true, active: 9 });
  const frequencies = Array.from(d.ui.modes, (item) => item.frequency);
  for (let i = 2; i < frequencies.length; i++) {
    assert(Math.abs((frequencies[i] - frequencies[i - 1]) - (frequencies[1] - frequencies[0])) < 1e-9);
  }
  d.empty();
  d.control("generator"); // Keyboard: generation is deliberately manual.
  d.control("generate");
  assert.equal(d.packets.filter(([port]) => port !== 5).length, 0,
    "selecting KEYBOARD only saves the editing view; GEN emits no coefficients");
  d.control("keyboardbase", "+");
  assert.equal(d.ui.keyboardBase, 60);
  d.control("generator"); // Scale
  for (let i = 0; i < 3; i++) d.control("scale", "+");
  assert.equal(d.ui.PolarisPoles.SCALE_NAMES[d.ui.scaleIndex], "Pentatonic");
  d.control("octaves", "-");
  d.control("octaves", "-");
  d.control("root", "+");
  d.control("generate");
  assert.equal(d.ui.modes.length, 6);
  assertReplacement(d.packets, { clear: true, active: 6 });
  assert(Math.abs(d.ui.modes[0].frequency - d.ui.PolarisPoles.midiToHz(49)) < 1e-9);
});

test("LINEAR keeps harmonic defaults and generates/restores exact DC and Nyquist across sample rates", () => {
  const initial = device();
  assert.equal(initial.ui.linearLow, 220);
  assert.equal(initial.ui.linearHigh, 1760);
  initial.control("generate");
  assert.deepEqual(Array.from(initial.ui.modes, (mode) => mode.frequency),
    [220, 440, 660, 880, 1100, 1320, 1540, 1760]);
  for (const rate of [44100, 48000, 96000, 768000]) {
    const d = device();
    d.ui.samplerate(rate);
    d.ui.setControlValue("count", 5);
    d.ui.setControlValue("low", -1000);
    d.ui.setControlValue("high", 1000);
    assert.equal(d.ui.linearLow, 0);
    assert.equal(d.ui.linearHigh, rate / 2);
    d.empty();
    d.control("generate");
    const expected = [0, rate / 8, rate / 4, 3 * rate / 8, rate / 2];
    assert.deepEqual(Array.from(d.ui.modes, (mode) => mode.frequency), expected);
    assert.deepEqual(Array.from(d.ui.poles, (pole) => pole.frequency), expected);
    assertReplacement(d.packets, { clear: true, active: 5 });
    const restored = device();
    restored.ui.samplerate(rate);
    restored.empty();
    restored.ui.setvalueof(...plain(d.ui.getvalueof()));
    restored.ui.loadbang();
    assert.deepEqual(plain(restored.ui.getvalueof()), plain(d.ui.getvalueof()));
    assert.deepEqual(Array.from(restored.ui.poles, (pole) => pole.frequency), expected);
  }
});

test("Lo/Hi controls reach and leave zero while preserving semitone steps above 20 Hz", () => {
  const d = device();
  const state = plain(d.ui.getvalueof());
  for (const id of ["low", "high"]) {
    const property = id === "low" ? "linearLow" : "linearHigh";
    d.ui.setControlValue(id, -1000);
    assert.equal(d.ui[property], 0);
    assert.equal(d.ui.controlValue(id), 0, "zero must have a finite control coordinate");
    d.control(id, "+");
    close(d.ui[property], 20 / 12);
    d.control(id, "-");
    assert.equal(d.ui[property], 0);
    d.control(id, "-");
    assert.equal(d.ui[property], 0);
    d.control(id); // A one-step central drag must also escape zero.
    const control = d.ui.controls.find((item) => item.id === id);
    const x = control.x + control.w / 2;
    const y = control.y + control.h / 2;
    d.ui.ondrag(x, y - 6, 1, 0, 0, 0, 0, 0);
    d.ui.ondrag(x, y - 6, 0, 0, 0, 0, 0, 0);
    close(d.ui[property], 20 / 12);
    d.ui.setControlValue(id, 12 * frequencyPosition(440));
    d.control(id, "+");
    close(d.ui[property], 440 * 2 ** (1 / 12));
    d.control(id, "-");
    close(d.ui[property], 440);
    d.ui.setControlValue(id, 1000);
    d.control(id, "+");
    assert.equal(d.ui[property], 24000);
    d.control(id, "-");
    close(d.ui[property], 24000 / 2 ** (1 / 12));
  }
  assert.deepEqual(plain(d.ui.getvalueof()), state, "editing generation bounds does not edit existing poles");
  assert(d.packets.length > 0 && d.packets.every((packet) => packet[0] === 4),
    "bounds publish storage updates, without DSP or dialog output");
  assert.equal(d.notifications, 0);
});

test("sample-rate changes preserve in-range Lo/Hi Hz, clamp to Nyquist, and cancel stale drags", () => {
  const d = device();
  d.ui.samplerate(96000);
  d.ui.linearLow = 30000;
  d.ui.linearHigh = 48000;
  const state = plain(d.ui.getvalueof());
  d.control("high");
  d.ui.ondrag(463, 9, 1, 0, 0, 0, 0, 0);
  d.ui.samplerate(44100);
  assert.equal(d.ui.linearLow, 22050);
  assert.equal(d.ui.linearHigh, 22050);
  d.empty();
  d.ui.ondrag(463, 160, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(463, 160, 0, 0, 0, 0, 0, 0);
  assert.equal(d.ui.linearHigh, 22050, "an old gesture must not overwrite the newly clamped value");
  assert.equal(d.packets.length, 0);
  assert.equal(d.notifications, 0);
  d.ui.linearLow = 0;
  d.ui.samplerate(768000);
  assert.equal(d.ui.linearLow, 0);
  assert.equal(d.ui.linearHigh, 22050, "a higher sample rate preserves absolute Hz");
  assert.deepEqual(plain(d.ui.getvalueof()), state);
});

test("double-clicking only the Lo/Hi center restores its default without GEN or a lingering drag", () => {
  const d = device();
  const state = plain(d.ui.getvalueof());
  for (const [id, property, other, value, expected] of [
    ["low", "linearLow", "linearHigh", 123.45, 220],
    ["high", "linearHigh", "linearLow", 9876.5, 1760],
  ]) {
    d.ui[property] = value;
    const otherValue = d.ui[other];
    d.control(id);
    const control = d.ui.controls.find((item) => item.id === id);
    const x = control.x + control.w / 2;
    const y = control.y + control.h / 2;
    // Max's first click/release and second click precede its double-click callback.
    d.ui.ondrag(x, y, 0, 0, 0, 0, 0, 0);
    d.click(x, y);
    d.ui.ondblclick(x, y, 1, 0, 0, 0, 0, 0);
    assert.equal(d.ui[property], expected);
    assert.equal(d.ui[other], otherValue, "reset each bound independently");
    d.ui.ondrag(x, y - 60, 1, 0, 0, 0, 0, 0);
    d.ui.ondrag(x, y - 60, 0, 0, 0, 0, 0, 0);
    assert.equal(d.ui[property], expected, "post-double-click movement must not restore the old drag baseline");
    d.ui[property] = value;
    for (const edge of [control.x + 5, control.x + control.w - 5]) {
      d.ui.ondblclick(edge, y, 1, 0, 0, 0, 0, 0);
      assert.equal(d.ui[property], value, "the minus/plus areas must not reset the bound");
    }
    for (const generator of [1, 2]) {
      d.ui.generator = generator;
      d.ui.ondblclick(x, y, 1, 0, 0, 0, 0, 0);
      assert.equal(d.ui[property], value, "hidden LINEAR controls must not receive double-clicks");
    }
    d.ui.generator = 0;
    d.ui[property] = expected;
  }
  assert.deepEqual(plain(d.ui.getvalueof()), state);
  assert.deepEqual(d.packets, [[4, [1, 220, 1760]], [4, [1, 220, 1760]]],
    "each changed bound reset publishes its default range, without regenerating poles");
  assert.equal(d.notifications, 0);
  d.empty();
  d.control("generate");
  assert.deepEqual(Array.from(d.ui.modes, (mode) => mode.frequency),
    [220, 440, 660, 880, 1100, 1320, 1540, 1760]);
  assertReplacement(d.packets, { clear: true, active: 8 });
});

test("the frequency inspector reaches both endpoints, escapes DC, and marks endpoint T60 as unavailable", () => {
  for (const rate of [44100, 48000, 96000, 768000]) {
    const d = device();
    d.ui.samplerate(rate);
    d.ui.setvalueof(1, 1, 440, 1);
    d.ui.selected = 0;
    for (const frequency of [0, rate / 2]) {
      d.ui.setSelectedFrequency(frequency);
      d.ui.bang();
      assert.equal(d.ui.poles[0].frequency, frequency);
      d.empty();
      d.ui.drawInspector();
      assert(d.drawing.some((call) => call[0] === "show_text" && call[1] === "T60 n/a"));
    }
    d.ui.setSelectedFrequency(0);
    d.ui.bang();
    d.empty();
    d.click(210, 130);
    d.ui.ondrag(210, 118, 1, 0, 1, 0, 0, 0);
    d.ui.ondrag(210, 118, 0, 0, 1, 0, 0, 0);
    close(d.ui.poles[0].frequency, .2, 1e-8);
    assertReplacement(d.packets);
    assert.equal(d.notifications, 1);
    d.empty();
    d.ui.drawInspector();
    assert(d.drawing.some((call) => call[0] === "show_text" && /^T60 [\d.]+s$/.test(call[1])));
    assert(!d.drawing.some((call) => call[0] === "show_text" && call[1] === "T60 n/a"));
  }
});

test("both response plots include DC/Nyquist and exact narrow peaks with finite geometry", () => {
  for (const rate of [44100, 48000, 96000, 768000]) {
    const d = device();
    const frequencies = [0, .001, 10, 20, 440, rate / 2 - .001, rate / 2];
    d.ui.samplerate(rate);
    d.ui.setvalueof(1, frequencies.length, ...frequencies.flatMap((frequency) => [frequency, 1]));
    d.ui.radius(.99999);
    for (const mode of [0, 1]) {
      d.ui.mode(mode);
      d.empty();
      d.ui.paint(); // The mgraphics harness rejects every nonfinite numeric argument.
      close(d.ui.curve[0].x, 0);
      close(d.ui.curve[d.ui.curve.length - 1].x, 1);
      assert(d.ui.curve.every((point) => point.x >= 0 && point.x <= 1
        && Number.isFinite(point.db) && Number.isFinite(point.phase)));
      for (const frequency of frequencies) {
        const x = frequencyPosition(frequency) / frequencyPosition(rate / 2);
        assert(d.ui.curve.some((point) => Math.abs(point.x - x) < 1e-12), `missing plot point at ${frequency} Hz`);
      }
      if (mode === 1) assert(d.ui.curve.every((point) => Math.abs(point.db) < 1e-7));
      const labels = d.drawing.filter((call) => call[0] === "show_text").map((call) => call[1]);
      assert(labels.includes("0"));
      assert.equal(labels.filter(label => label === "NYQ").length, 2);
    }
  }
});

test("scale selector steps both ways and drags vertically without regenerating until GEN", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  d.control("generator");
  d.control("generator");
  const names = ["Major", "Minor", "Dorian", "Pentatonic", "Chromatic", "Whole", "Diminished", "Messiaen 3"];
  d.control("scale", "-");
  assert.equal(d.ui.scaleIndex, 0);
  for (let i = 1; i < names.length; i++) {
    d.control("scale", "+");
    d.ui.buildControls();
    assert.equal(d.ui.controls.find((control) => control.id === "scale").label, names[i]);
  }
  d.control("scale", "+");
  assert.equal(d.ui.scaleIndex, 7, "last scale clamps instead of wrapping");
  for (let i = 6; i >= 0; i--) {
    d.control("scale", "-");
    assert.equal(d.ui.scaleIndex, i);
  }
  d.control("scale"); // Center: six pixels upward per choice.
  const control = d.ui.controls.find((item) => item.id === "scale");
  const x = control.x + control.w / 2;
  const y = control.y + control.h / 2;
  d.ui.ondrag(x, y - 42, 1, 0, 0, 0, 0, 0);
  d.ui.ondrag(x, y - 42, 0, 0, 0, 0, 0, 0);
  assert.equal(d.ui.scaleIndex, 7);
  d.control("scale");
  d.ui.ondrag(x, y + 18, 1, 0, 1, 0, 0, 0); // Shift: eighteen pixels per choice.
  d.ui.ondrag(x, y + 18, 0, 0, 1, 0, 0, 0);
  assert.equal(d.ui.scaleIndex, 6);
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.equal(d.packets.filter(([port]) => port !== 5).length, 0, "only generator state changes before GEN");
  d.empty();
  assert.equal(d.notifications, 0);
  d.control("generate");
  const notes = Array.from(d.ui.modes, (item) => Math.round(d.ui.PolarisPoles.hzToMidi(item.frequency)));
  assert.deepEqual(notes, [48, 49, 51, 52, 54, 55, 57, 58]);
  assertReplacement(d.packets, { clear: true, active: 8 });
});

test("pair-selection arrows and double-click deletion work for clustered poles", () => {
  const d = device();
  d.click(122, 28);
  assert.equal(d.ui.selected, 0);
  d.click(122, 28);
  assert.equal(d.ui.selected, 1);
  d.click(82, 28);
  assert.equal(d.ui.selected, 0);
  assert.equal(d.packets.length, 0);
  d.ui.setvalueof(1, 1, 12000, 0.7);
  d.empty();
  const point = d.ui.polePoint(d.ui.poles[0], false, false);
  d.ui.ondblclick(point.x, point.y, 1, 0, 0, 0, 0, 0);
  assertReplacement(d.packets, { clear: true, active: 0 });
});

test("separate jsui instances keep independent layouts, automation, and selection", () => {
  const a = device();
  const b = device();
  const original = plain(b.ui.getvalueof());
  a.ui.radius(0.6);
  a.ui.rotate(1000);
  a.ui.mode(1);
  a.control("clear");
  a.key(69);
  assert.equal(a.ui.modes.length, 1);
  assert.deepEqual(plain(b.ui.getvalueof()), original);
  assert.equal(b.ui.globalRadius, 0.9995);
  assert.equal(b.ui.rotateHz, 0);
  assert.equal(b.ui.activeMode, 0);
  assert.equal(b.ui.selected, -1);
  assert.equal(b.packets.length, 0);
});

test("both modes paint finite geometry, readable labels, and a unity allpass target", () => {
  const d = device();
  for (const mode of [0, 1]) {
    d.ui.mode(mode);
    d.ui.paint();
    assert(d.drawing.some((call) => call[0] === "show_text" && call[1] === "POLARIS"));
    assert(d.drawing.some((call) => call[0] === "show_text" && call[1] === "WET PHASE / WRAPPED"));
    assert(d.drawing.some((call) => call[0] === "ellipse"));
    assert(d.drawing.filter((call) => call[0] === "set_font_size").every((call) => call[1] >= font.help.fontsize));
  }
  assert(d.ui.curve.every((point) => Math.abs(point.db) < 1e-7));
  d.ui.clear();
  d.ui.paint();
  d.ui.box.rect = [0, 0, 1440, 338];
  d.ui.paint();
  assert(d.drawing.some((call) => call[0] === "scale" && call[1] === 2 && call[2] === 2));
});

test("Modal uses the shared colors and aligns each generator with the plots and keyboard", () => {
  const { ui } = device();
  for (const [name, role] of Object.entries({
    bg: "background", panel: "surface", plot: "plot", edge: "border", text: "text",
    secondary: "secondary", muted: "muted", cyan: "accent", white: "highlight",
  })) assert.deepEqual(plain(ui.C[name]), palette[role]);

  const plots = [];
  const drawRect = ui.rect;
  ui.rect = (x, y, w, h, fill) => { if (fill === ui.C.plot) plots.push({ x, y, w, h }); };
  ui.drawResponse(false);
  ui.drawResponse(true);
  ui.rect = drawRect;
  const [magnitude, phase] = plots;
  assert.deepEqual(phase, { ...magnitude, x: magnitude.x + magnitude.w + layout.controlGap });
  for (let generator = 0; generator < 4; generator++) {
    ui.generator = generator;
    ui.buildControls();
    let left = magnitude.x;
    for (const c of ui.controls) {
      assert.equal(c.x, left);
      assert.equal(c.y, layout.grid);
      assert.equal(c.h, layout.buttonHeight);
      assert(c.y + c.h < magnitude.y);
      left += c.w + layout.grid;
    }
    assert.equal(left - layout.grid, phase.x + phase.w);
  }
  ui.buildKeys();
  assert.equal(ui.pageField.x, magnitude.x);
  const last = ui.keyRects.at(-1);
  close(last.x + last.w + 1, phase.x + phase.w);
  assert(last.y + last.h <= layout.panelHeight);
});

test("only the drawn inspector fields start drags at normal and double size", () => {
  for (const scale of [1, 2]) {
    const d = device();
    d.ui.box.rect = [0, 0, 720 * scale, layout.panelHeight * scale];
    d.click(122 * scale, 28 * scale);
    const fields = [];
    d.ui.rect = (x, y, w, h) => fields.push({ x, y, w, h });
    d.ui.drawInspector();
    const [hz, radius] = fields;
    assert.equal(radius.x - hz.x - hz.w, layout.controlGap);
    for (const [field, type] of [[hz, "frequency"], [radius, "radius"]]) {
      const { x, y, w, h } = field;
      for (const [px, py, expected] of [[x, y, type], [x + w - 1, y + h - 1, type],
        [x - 1, y, null], [x + w, y, null], [x, y - 1, null], [x, y + h, null]]) {
        d.click(px * scale, py * scale);
        assert.equal(d.ui.drag?.type ?? null, expected);
      }
    }
  }
});
