import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { devices } from "../../scripts/devices.mjs";
import { font, layout, palette } from "../../scripts/ui-theme.mjs";

const design = await readFile(new URL("../../DESIGN.md", import.meta.url), "utf8");
const rows = design.split("\n").filter(line => line.startsWith("|"))
  .map(line => line.split("|").slice(1, -1).map(cell => cell.trim().replaceAll("`", "")));

test("Max colors match the DESIGN.md palette at eight-bit precision", () => {
  const roles = {
    Background: palette.background, Surface: palette.surface, "Plot background": palette.plot,
    Border: palette.border, "Primary text": palette.text, "Secondary text": palette.secondary,
    "Muted text": palette.muted, Accent: palette.accent, Highlight: palette.highlight,
  };
  for (const [role, rgba] of Object.entries(roles)) {
    assert.equal(rgba.length, 4, role);
    assert.equal(rgba[3], 1, role);
    const hex = rgba.slice(0, 3).map(channel => Math.round(channel * 255).toString(16).padStart(2, "0")).join("");
    assert.equal("#" + hex.toUpperCase(), rows.find(([name]) => name === role)?.[1], role);
  }
});

test("presentation type sizes and weights match DESIGN.md", () => {
  assert.equal(font.family, "Arial");
  const styles = {
    "Device title": font.title, "Section heading": font.heading, "Parameter label": font.label,
    Value: font.value, Button: font.button, "Axis or tick": font.axis, "Help text": font.help,
  };
  for (const [name, style] of Object.entries(styles)) {
    const size = style.fontsize ?? `${style.min}–${style.max}`;
    const weight = ["Regular", "Bold"][style.fontface ?? 0];
    assert.deepEqual(rows.find(([label]) => label === name), [name, String(size), weight], name);
  }
});

test("presentation geometry follows the DESIGN.md layout defaults", () => {
  assert.equal(layout.panelHeight, 169);
  assert.equal(layout.margin, 12);
  assert.equal(layout.grid, 4);
  assert.equal(layout.controlGap, 8);
  assert.equal(layout.sectionGap, 16);
  assert.deepEqual(layout.fieldHeight, { compact: 22, standard: 23, large: 24 });
  assert.equal(layout.buttonHeight, 24);
  assert.equal(layout.divider, 1);
});

test("presentation boxes fit the shared panel height and each device's width", async () => {
  for (const { name, source } of devices) {
    const file = new URL(`../../source/${source}`, import.meta.url);
    const { patcher } = JSON.parse(await readFile(file, "utf8"));
    for (const { box } of patcher.boxes) {
      if (!box.presentation) continue;
      const [x, y, width, height] = box.presentation_rect;
      assert.ok(x >= 0 && x + width <= patcher.devicewidth, `${name} / ${box.id} horizontal bounds`);
      assert.ok(y >= 0 && y + height <= layout.panelHeight, `${name} / ${box.id} vertical bounds`);
    }
  }
});

test("devices omit hover tooltips and keep Info View help on plots and controls", async () => {
  const helpClasses = new Set(["jsui", "spectroscope~", "umenu", "live.text", "textbutton", "live.dial", "live.numbox"]);
  for (const { name, source } of devices) {
    const file = new URL(`../../source/${source}`, import.meta.url);
    const { patcher } = JSON.parse(await readFile(file, "utf8"));
    for (const { box } of patcher.boxes) {
      const target = `${name} / ${box.id}`;
      assert.ok(!box.hint, `${target} has a hover tooltip`);
      if (box.presentation && helpClasses.has(box.maxclass)) {
        assert.ok(box.annotation?.trim(), `${target} needs Info View help`);
      }
    }
  }
});
