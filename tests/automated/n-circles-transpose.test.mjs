import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../jsui/n.circles.transpose.js", import.meta.url), "utf8");
const FIFTHS = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];

// Execute the shipped script with native parameter echoes. These are behavior
// checks of the JavaScript, not substitutes for Max/Live mouse interaction QA.
function control({ echo = false } = {}) {
  const outputs = [];
  const dialogs = [];
  const drawing = [];
  const mgraphics = {};
  for (const name of ["init", "redraw", "save", "restore", "scale", "rectangle",
    "fill", "stroke", "set_line_width", "move_to", "line_to", "set_source_rgba",
    "select_font_face", "set_font_size", "show_text"]) {
    mgraphics[name] = (...args) => {
      for (const argument of args) {
        if (typeof argument === "number") assert(Number.isFinite(argument));
      }
      drawing.push([name, ...args]);
    };
  }
  const ui = vm.createContext({
    mgraphics,
    box: { rect: [0, 0, 64, 23] },
    outlet(index, ...args) {
      if (index === 0) {
        assert.equal(args.length, 1);
        assert(Number.isInteger(args[0]) && args[0] >= 0 && args[0] <= 11);
        outputs.push(args[0]);
        if (echo) ui.setroot(args[0]);
      } else {
        assert.equal(index, 1);
        assert.deepEqual(args, ["symbol", String(ui.current)]);
        dialogs.push(args[1]);
      }
    },
  });
  vm.runInContext(source, ui, { filename: "n.circles.transpose.js" });
  return {
    ui, outputs, dialogs, drawing,
    init(root = 0, order = 0) { ui.setroot(root); ui.setorder(order); },
    click(x = 32, { y = 11, shift = 0, alt = 0, button = 1 } = {}) {
      ui.onclick(x, y, button, 0, shift, 0, alt, 0);
    },
    drag(y, { shift = 0, button = 1 } = {}) { ui.ondrag(32, y, button, 0, shift, 0, 0, 0); },
    double(x = 32, { y = 11, alt = 0 } = {}) { ui.ondblclick(x, y, 1, 0, 0, 0, alt, 0); },
  };
}

test("transpose waits for both native root and order and never owns saved state", () => {
  for (const first of ["root", "order"]) {
    const c = control();
    c.ui.paint();
    assert(c.drawing.some(([name, value]) => name === "show_text" && value === "--"));
    if (first === "root") c.ui.setroot(4);
    else c.ui.setorder(0);
    c.click(56);
    c.click();
    c.drag(-100);
    c.double();
    c.click(32, { alt: 1 });
    c.ui.typedroot(9);
    assert.deepEqual(c.outputs, []);
    assert.deepEqual(c.dialogs, []);
    assert.equal(c.ui.getvalueof, undefined);
    assert.equal(c.ui.setvalueof, undefined);
    if (first === "root") c.ui.setorder(0);
    else c.ui.setroot(4);
    assert.deepEqual(c.outputs, []);
    c.click(56);
    assert.deepEqual(c.outputs, [11]);
  }
});

test("FIFTHS buttons follow every circle position in both directions and wrap", () => {
  const c = control({ echo: true });
  c.init();
  for (let i = 0; i < 12; i++) c.click(56);
  assert.deepEqual(c.outputs, [...FIFTHS.slice(1), 0]);
  for (let i = 0; i < 12; i++) c.click(8, { shift: 1 });
  assert.deepEqual(c.outputs.slice(12), [...FIFTHS.slice(1).reverse(), 0]);
  c.ui.setroot(6);
  c.click(56);
  assert.equal(c.outputs.at(-1), 1, "manual stepping starts from the actual restored semitone");
});

test("CHROMATIC buttons retain semitone order in both directions and wrap", () => {
  const c = control({ echo: true });
  c.init(0, 1);
  for (let i = 0; i < 12; i++) c.click(56, { shift: 1 });
  assert.deepEqual(c.outputs, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0]);
  for (let i = 0; i < 12; i++) c.click(8);
  assert.deepEqual(c.outputs.slice(12), [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
});

test("center drag accumulates six pixels per slot, preserves echo residual and reverses", () => {
  const c = control({ echo: true });
  c.init();
  c.click();
  c.drag(9);
  c.drag(7);
  assert.deepEqual(c.outputs, []);
  c.drag(5);
  c.drag(-4); // One step plus half a step retained across the synchronous echo.
  c.drag(-7);
  assert.deepEqual(c.outputs, [7, 2, 9]);
  c.drag(-1);
  c.drag(11);
  assert.deepEqual(c.outputs, [7, 2, 9, 2, 0]);
  c.drag(11 + 6 * 13);
  assert.equal(c.outputs.at(-1), 5, "a multi-turn backwards movement wraps");
  c.drag(-100, { button: 0 });
  c.drag(-200);
  assert.equal(c.outputs.length, 6, "release cancels the gesture");
});

test("Shift drag uses eighteen pixels per slot and changing sensitivity does not jump", () => {
  const c = control({ echo: true });
  c.init(0, 1);
  c.click();
  c.drag(2, { shift: 1 });
  assert.deepEqual(c.outputs, []);
  c.drag(-7, { shift: 1 });
  assert.deepEqual(c.outputs, [1]);
  c.drag(-16, { shift: 1 }); // Half a slot at fine sensitivity.
  c.drag(-16);
  assert.deepEqual(c.outputs, [1], "a stationary Shift change must not move the value");
  c.drag(-19);
  assert.deepEqual(c.outputs, [1, 2]);
  c.drag(-1, { shift: 1 });
  assert.deepEqual(c.outputs, [1, 2, 1]);
});

test("one-pixel mouse events reach each step exactly without fractional drift", () => {
  for (const [shift, pixels] of [[0, 6], [1, 18]]) {
    const c = control({ echo: true });
    c.init();
    c.click();
    for (let i = 1; i <= pixels * 24; i++) {
      c.drag(11 - i, { shift });
      assert.equal(c.outputs.length, Math.floor(i / pixels));
      assert.equal(c.ui.current, FIFTHS[Math.floor(i / pixels) % 12]);
    }
  }
});

test("native feedback and order changes stay silent and cancel stale manual gestures", () => {
  const c = control({ echo: true });
  c.init(4, 0);
  c.click();
  c.drag(8);
  c.ui.setroot(4);
  c.drag(5);
  assert.deepEqual(c.outputs, [11], "identical native feedback keeps a partial gesture");
  c.ui.setroot(8);
  c.drag(-100);
  assert.deepEqual(c.outputs, [11], "external root changes cancel the drag");
  assert.equal(c.ui.current, 8);
  c.click();
  c.drag(8);
  c.ui.setorder(1);
  c.drag(-100);
  assert.deepEqual(c.outputs, [11]);
  assert.equal(c.ui.current, 8, "switching order must not transpose the scale");
  c.click(56);
  assert.deepEqual(c.outputs, [11, 9]);
  c.ui.setorder(0);
  c.click(56);
  assert.deepEqual(c.outputs, [11, 9, 4]);
  c.ui.setroot(10);
  c.ui.setorder(1);
  c.ui.paint();
  assert.deepEqual(c.outputs, [11, 9, 4], "restoration and painting must not write parameters");
  assert(c.drawing.some(([name, value]) => name === "show_text" && value === "10"));
});

test("center double-click and Alt-click open a prefilled dialog without first changing root", () => {
  const c = control();
  c.init(7);
  c.click();
  c.double();
  c.drag(-100);
  assert.deepEqual(c.outputs, []);
  assert.deepEqual(c.dialogs, ["7"]);
  c.click(32, { alt: 1 });
  c.double(32, { alt: 1 });
  c.drag(-100);
  assert.deepEqual(c.dialogs, ["7", "7"], "Option double-click must not open an additional dialog");
  assert.deepEqual(c.outputs, []);
  c.double(8);
  c.double(56);
  assert.equal(c.dialogs.length, 2, "double-click hit target is only the number");
  c.click(56, { alt: 1 });
  c.click(8, { alt: 1 });
  assert.deepEqual(c.outputs, [2, 7], "Option preserves the side buttons");
  assert.equal(c.dialogs.length, 2);
});

test("typed roots are actual semitones in both orders and invalid dialog text never wraps", () => {
  const invalid = [undefined, null, true, false, {}, [], NaN, Infinity, -Infinity,
    -1, 12, 2.5, "", "  ", "-1", "-0", "+1", "12", "1.0", "1.5", "1e1", "0xA",
    "1 2", "1foo", "1\n2", "01"];
  for (const order of [0, 1]) {
    const c = control({ echo: true });
    c.init(0, order);
    c.ui.typedroot("7");
    c.ui.typedroot(" 11 ");
    c.ui.typedroot(2);
    assert.deepEqual(c.outputs, [7, 11, 2]);
    for (const value of invalid) {
      c.click();
      c.ui.typedroot(value);
      c.drag(-100);
      assert.equal(c.ui.current, 2);
      assert.equal(c.ui.inputError, true);
    }
    c.ui.typedroot(1, 2);
    assert.deepEqual(c.outputs, [7, 11, 2]);
    c.ui.paint();
    c.ui.typedroot("2");
    assert.equal(c.ui.inputError, false);
    assert.deepEqual(c.outputs, [7, 11, 2], "accepting the unchanged root is silent");
    c.ui.typedroot("0");
    assert.equal(c.outputs.at(-1), 0);
    c.click(56);
    assert.equal(c.outputs.at(-1), order === 0 ? 7 : 1);
  }
});

test("invalid feedback and hit positions are ignored; resized controls retain logical regions", () => {
  const c = control();
  for (const value of [null, undefined, "0", NaN, Infinity, -1, 12, 1.5]) c.ui.setroot(value);
  for (const value of [null, undefined, "0", NaN, Infinity, -1, 2, 0.5]) c.ui.setorder(value);
  c.click(56);
  assert.deepEqual(c.outputs, []);
  c.init();
  for (const x of [-1, 64, NaN, Infinity]) c.click(x);
  for (const y of [-1, 23, NaN, Infinity]) c.click(56, { y });
  c.click(56, { button: 0 });
  assert.deepEqual(c.outputs, []);
  c.click();
  c.drag(NaN);
  c.drag(Infinity);
  c.drag(5);
  assert.deepEqual(c.outputs, [7]);
  c.ui.box.rect = [20, 40, 148, 86];
  c.click(112, { y: 22 });
  assert.deepEqual(c.outputs, [7, 2]);
  c.ui.paint();
  c.ui.notifydeleted();
  c.drag(-100);
  assert.deepEqual(c.outputs, [7, 2]);
});

test("private helpers are local Max functions and there are no attribute-colliding selectors", () => {
  const c = control();
  for (const name of Object.keys(c.ui).filter(name => /^_/.test(name))) {
    if (typeof c.ui[name] === "function") assert.equal(c.ui[name].local, 1, name);
  }
  for (const name of ["hidden", "color", "size", "value", "getvalueof", "setvalueof"]) {
    assert.equal(c.ui[name], undefined);
  }
});
