import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const uiSource = readFileSync(new URL("../../jsui/polaris.modal.ui.js", import.meta.url), "utf8");
const modelSource = readFileSync(new URL("../../javascript/polaris.poles.js", import.meta.url), "utf8");
const patcher = JSON.parse(readFileSync(new URL("../../source/Polaris-Modal.maxpat", import.meta.url), "utf8")).patcher;
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-8,
  `${actual} differs from ${expected}`);

// Run the shipped UI and follow its actual patchlines. Only native route,
// prepend and mode-0 dialog semantics are simulated; this is not a Max GUI test.
function device() {
  const packets = [];
  const drawing = [];
  const dialogs = new Map();
  let notifications = 0;
  let deliveries = 0;
  const mgraphics = {};
  mgraphics.text_measure = text => [text.length * 6, 10];
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "fill", "stroke", "set_line_width", "move_to", "line_to", "ellipse",
    "set_source_rgba", "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const value of args) {
        if (typeof value === "number") assert(Number.isFinite(value), `${name} received a nonfinite coordinate`);
      }
      drawing.push([name, ...args]);
    };
  }
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 720, 169] },
    outlet: (port, ...message) => {
      packets.push(plain([port, ...message]));
      if (port === 3) forward("pole-editor", port, message);
    },
    notifyclients: () => { notifications++; },
  });
  ui.include = (filename) => {
    assert.equal(filename, "polaris.poles.js");
    vm.runInContext(modelSource, ui, { filename });
  };
  vm.runInContext(uiSource, ui, { filename: "polaris.modal.ui.js" });

  function forward(source, port, message) {
    const outputs = lines.filter((line) => line.source[0] === source && line.source[1] === port);
    for (const { destination: [target, inlet] } of outputs) receive(target, inlet, message);
  }
  function receive(target, inlet, message) {
    assert(++deliveries < 1000, "dialog messages must not feed back indefinitely");
    assert.equal(inlet, 0);
    if (target === "pole-editor") {
      assert.equal(message[0], "linearinput");
      ui.linearinput(...message.slice(1));
      return;
    }
    const text = boxes.get(target)?.text;
    assert.equal(typeof text, "string", `missing dialog routing object ${target}`);
    if (/^dialog\b/.test(text)) {
      assert.match(text, /@mode\s+0\b/, "mode 0 preserves the complete input as one symbol");
      assert.equal(message.length, 2);
      assert.equal(message[0], "symbol", "a symbol message must both open and prefill the dialog");
      assert.equal(typeof message[1], "string");
      dialogs.set(target, message[1]);
    } else if (text.startsWith("route ")) {
      const selectors = text.slice(6).split(/\s+/);
      const index = selectors.indexOf(message[0]);
      forward(target, index < 0 ? selectors.length : index, index < 0 ? message : message.slice(1));
    } else if (text.startsWith("prepend ")) {
      forward(target, 0, [...text.slice(8).split(/\s+/), ...message]);
    } else {
      assert.fail(`unexpected Lo/Hi route through ${target}: ${text}`);
    }
  }
  return {
    ui, packets, drawing, dialogs,
    get notifications() { return notifications; },
    get dsp() { return packets.filter((packet) => packet[0] < 3); },
    empty() { packets.length = 0; drawing.length = 0; },
    point(id, side) {
      ui.buildControls();
      const control = ui.controls.find((item) => item.id === id);
      assert(control, `missing control ${id}`);
      const x = side === "-" ? control.x + 5 : side === "+" ? control.x + control.w - 5 : control.x + control.w / 2;
      return { x: x * (ui.box.rect[2] - ui.box.rect[0]) / 720,
        y: (control.y + control.h / 2) * (ui.box.rect[3] - ui.box.rect[1]) / 169 };
    },
    click(id, { alt = 0, side } = {}) {
      const { x, y } = this.point(id, side);
      ui.onclick(x, y, 1, 0, 0, 0, alt, 0);
      return { x, y };
    },
    submit(which, text) {
      const id = `${which}-dialog`;
      assert(dialogs.has(id), `${which} dialog must be opened first`);
      dialogs.delete(id);
      forward(id, 0, ["symbol", text]);
    },
    cancel(which) {
      assert(dialogs.delete(`${which}-dialog`));
      // Native Cancel closes the dialog without an outlet message.
    },
  };
}

test("Lo/Hi Option clicks open their own prefilled native dialogs without DSP or dragging", () => {
  const d = device();
  const state = plain(d.ui.getvalueof());
  assert.equal(d.ui.outlets, 6);
  assert.equal(boxes.get("pole-editor").numoutlets, 6);
  d.ui.linearLow = 220.123456789;
  d.ui.linearHigh = 1760.567890123;
  d.ui.box.rect = [0, 0, 1440, 338]; // Native resizing must preserve the input hit areas.
  for (const [which, expected] of [["low", "220.123456789"], ["high", "1760.567890123"]]) {
    const { x, y } = d.click(which, { alt: 1 });
    assert.equal(d.dialogs.get(`${which}-dialog`), expected, "prefill must retain precision hidden by the compact label");
    assert.deepEqual(d.packets.at(-1), [3, which, "symbol", expected]);
    d.ui.ondrag(x, y - 60, 1, 0, 0, 0, 1, 0);
    d.ui.ondrag(x, y - 60, 0, 0, 0, 0, 1, 0);
    assert.equal(d.ui.drag, null);
    d.cancel(which);
  }
  assert.equal(d.ui.linearLow, 220.123456789);
  assert.equal(d.ui.linearHigh, 1760.567890123);
  assert.deepEqual(plain(d.ui.getvalueof()), state);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
});

test("typed decimal Hz and kHz traverse the patch unchanged and affect poles only after GEN", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  d.click("low", { alt: 1 });
  d.submit("low", "220.5");
  assert.equal(d.ui.linearLow, 220.5);
  assert.equal(d.ui.linearHigh, 1760);
  d.click("high", { alt: 1 });
  d.submit("high", "1.76 kHz");
  assert.equal(d.ui.linearHigh, 1760);
  assert.equal(d.ui.linearLow, 220.5);
  assert.equal(d.ui.drag, null);
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
  d.empty();
  d.click("generate");
  assert.equal(d.ui.modes.length, 8);
  for (let index = 0; index < 8; index++) {
    close(d.ui.modes[index].frequency, 220.5 + index * (1760 - 220.5) / 7);
    close(d.ui.poles[index].frequency, d.ui.modes[index].frequency);
  }
  assert.deepEqual(d.dsp[0], [2, "bang"], "GEN still clears before replacing sections");
  assert.equal(d.notifications, 1);
  for (const mode of [0, 1]) { d.ui.mode(mode); d.ui.paint(); }
});

test("typed bounds accept strict decimal/scientific values and supported units while clamping to Nyquist", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  for (const [text, expected] of [["0", 0], [".5", .5], ["+220.5 Hz", 220.5],
    ["  2.205e2 hZ  ", 220.5], ["1.76k", 1760], ["1.76 K", 1760],
    ["1.76e0 KhZ", 1760], ["-3", 0], ["25 kHz", 24000], ["1e100", 24000]]) {
    d.click("low", { alt: 1 });
    d.submit("low", text);
    close(d.ui.linearLow, expected);
    assert.equal(d.ui.linearHigh, 1760);
    assert.equal(d.ui.drag, null);
  }
  d.ui.linearinput("high", 1234.56789);
  assert.equal(d.ui.linearHigh, 1234.56789, "numeric Max atoms also retain fractional Hz");
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
});

test("invalid text and malformed linearinput messages preserve both bounds and report feedback", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  for (const text of ["", "   ", "NaN", "Infinity", "-Infinity", "1e309", "220oops",
    "220 Hz extra", "220 440", "1,760", "0x100", "1/2", "1.2.3", "Hz", "1  k Hz"]) {
    d.click("low", { alt: 1 });
    const before = d.drawing.length;
    d.submit("low", text);
    assert.equal(d.ui.linearLow, 220, `reject ${JSON.stringify(text)}`);
    assert.equal(d.ui.linearHigh, 1760);
    assert(d.ui.hoverText.length > 0, "show feedback instead of silently coercing bad input");
    assert(d.drawing.slice(before).some(([name]) => name === "redraw"));
  }
  for (const args of [[], ["low"], ["low", "330", "Hz"], ["high", "880", "ignored"],
    ["other", "330"], ["low", NaN], ["high", Infinity], ["low", null], ["low", true]]) {
    d.ui.linearinput(...args);
    assert.equal(d.ui.linearLow, 220);
    assert.equal(d.ui.linearHigh, 1760);
  }
  d.ui.paint();
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
});

test("dialog cancellation leaves bounds untouched and delayed acceptance uses its fixed target and current rate", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  d.click("low", { alt: 1 });
  d.empty();
  d.cancel("low");
  assert.equal(d.ui.linearLow, 220);
  assert.deepEqual(d.packets, []);
  d.ui.samplerate(96000);
  d.click("high", { alt: 1 });
  d.ui.samplerate(44100);
  d.click("generator"); // Keyboard while a response from the Hi dialog is pending.
  assert.equal(d.ui.generator, 1);
  d.empty();
  d.submit("high", "40k");
  assert.equal(d.ui.linearHigh, 22050, "clamp against the rate at acceptance, not dialog opening");
  assert.equal(d.ui.linearLow, 220, "the dialog target must not follow another visible control");
  assert.equal(d.ui.generator, 1);
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.deepEqual(d.packets, [[4, [1, 220, 22050]]], "only the accepted range is published for storage");
  assert.equal(d.notifications, 0);
});

test("numeric dialogs remain independent across two device instances", () => {
  const first = device();
  const second = device();
  first.ui.samplerate(96000);
  first.empty();
  first.click("low", { alt: 1 });
  second.click("high", { alt: 1 });
  first.submit("low", "30k");
  second.submit("high", "880.25");
  assert.equal(first.ui.linearLow, 30000);
  assert.equal(first.ui.linearHigh, 1760);
  assert.equal(second.ui.linearLow, 220);
  assert.equal(second.ui.linearHigh, 880.25);
  assert.equal(first.dialogs.size, 0);
  assert.equal(second.dialogs.size, 0);
  assert.deepEqual(first.dsp, []);
  assert.deepEqual(second.dsp, []);
});

test("Option clicks preserve Lo/Hi steppers and ordinary double-click reset gestures", () => {
  const d = device();
  const original = plain(d.ui.getvalueof());
  for (const [which, property, originalValue] of [["low", "linearLow", 220], ["high", "linearHigh", 1760]]) {
    d.click(which, { side: "+", alt: 1 });
    close(d.ui[property], originalValue * 2 ** (1 / 12));
    assert.equal(d.dialogs.size, 0, "Option on plus/minus must not open the input dialog");
    d.click(which, { side: "-", alt: 1 });
    close(d.ui[property], originalValue);
    d.ui[property] = originalValue + 12.34;
    const { x, y } = d.click(which, { alt: 1 });
    d.ui.ondblclick(x, y, 1, 0, 0, 0, 1, 0);
    assert.equal(d.ui[property], originalValue + 12.34, "an Option double-click must not reset");
    d.cancel(which);
    d.click(which);
    d.ui.ondblclick(x, y, 1, 0, 0, 0, 0, 0);
    assert.equal(d.ui[property], originalValue);
    d.ui.ondrag(x, y - 60, 1, 0, 0, 0, 0, 0);
    assert.equal(d.ui[property], originalValue, "reset must leave no stale central drag");
  }
  assert.deepEqual(plain(d.ui.getvalueof()), original);
  assert.deepEqual(d.dsp, []);
  assert.equal(d.notifications, 0);
});
