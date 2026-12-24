import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { font, layout } from "../../scripts/ui-theme.mjs";
import { devices } from "../../scripts/devices.mjs";

const { patcher } = JSON.parse(await readFile(new URL("../../source/MIDI-Router.maxpat", import.meta.url)));
const boxes = new Map(patcher.boxes.map(({ box }) => [box.id, box]));
const lines = patcher.lines.map(({ patchline }) => patchline);

const modes = ["drop", "unicast", "multicast", "broadcast"];
const sharedControls = ["input-note", "mode"];
const unicastControls = ["unicast-note"];
const multicastControls = ["multicast-random", ...Array.from({ length: 8 }, (_, index) => [
  `mc${index + 1}_enable`, `mc${index + 1}_note`,
]).flat()];
const broadcastControls = ["broadcast-low", "broadcast-high", "broadcast-random"];
const controls = [...sharedControls, ...unicastControls, ...multicastControls, ...broadcastControls];
const viewIds = {
  drop: ["drop-title", "drop-caption"],
  unicast: ["unicast-note-label", "unicast-note", "unicast-caption"],
  multicast: ["multicast-random-label", "multicast-random", "multicast-random-caption",
    ...Array.from({ length: 8 }, (_, index) => [
      `multicast-${index + 1}-label`, `mc${index + 1}_enable`, `mc${index + 1}_note`,
    ]).flat()],
  broadcast: ["broadcast-low-label", "broadcast-low", "broadcast-range-mark",
    "broadcast-high-label", "broadcast-high", "broadcast-random-label",
    "broadcast-random", "broadcast-caption"],
};

const expectedMessages = new Map([
  ["input-note", "prepend input_note"], ["mode", "prepend mode"],
  ["unicast-note", "prepend unicast_note"],
  ["multicast-random", "prepend multicast_random"],
  ...Array.from({ length: 8 }, (_, index) => [
    [`mc${index + 1}_enable`, `prepend multicast_enable ${index}`],
    [`mc${index + 1}_note`, `prepend multicast_note ${index}`],
  ]).flat(),
  ["broadcast-low", "prepend broadcast_low"],
  ["broadcast-high", "prepend broadcast_high"],
  ["broadcast-random", "prepend broadcast_random"],
]);

function destinations(id, outlet = 0) {
  return lines.filter((line) => line.source[0] === id && line.source[1] === outlet)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((line) => line.destination);
}

function luminance(color) {
  return color.slice(0, 3).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function overlaps(a, b) {
  const [ax, ay, aw, ah] = a.presentation_rect;
  const [bx, by, bw, bh] = b.presentation_rect;
  return !(ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay);
}

test("MIDI Router is registered as a named MIDI Effect with one raw-MIDI path and packaged JS", () => {
  const spec = devices.find(({ name }) => name === "MIDI Router");
  assert.deepEqual(spec, { name: "MIDI Router", source: "MIDI-Router.maxpat", type: "mmmm", kind: "MIDI Effect" });
  assert.equal(patcher.project.name, spec.name);
  assert.equal(patcher.project.amxdtype, Buffer.from(spec.type).readUInt32BE());
  assert.equal(boxes.get("midi-in").text, "midiin");
  assert.equal(boxes.get("engine").text, "js midi.router.js");
  assert.equal(boxes.get("engine").numoutlets, 1);
  assert.equal(boxes.get("midi-out").text, "midiout");
  assert.equal(patcher.dependency_cache.find(({ name }) => name === "midi.router.js").patcherrelativepath, "../javascript");
  assert.deepEqual(destinations("midi-in"), [["engine", 0]]);
  assert.deepEqual(lines.filter((line) => line.destination[0] === "midi-out").map((line) => line.source), [["engine", 0]]);
  assert.equal(boxes.size, patcher.boxes.length);
  for (const line of lines) {
    const from = boxes.get(line.source[0]), to = boxes.get(line.destination[0]);
    assert.ok(from && to);
    assert.ok(line.source[1] >= 0 && line.source[1] < from.numoutlets, from.id);
    assert.ok(line.destination[1] >= 0 && line.destination[1] < to.numinlets, to.id);
  }
  for (const box of boxes.values()) assert.doesNotMatch(box.text ?? "", /\b(?:plugin|plugout|gen)~/);
});

test("all 23 independent routing values are visible saved parameters with approved defaults and ranges", () => {
  assert.equal(controls.length, 23);
  assert.equal(new Set(controls).size, controls.length);
  for (const id of controls) {
    const box = boxes.get(id), attr = box?.saved_attribute_attributes?.valueof;
    assert.ok(box && attr, id);
    assert.equal(box.parameter_enable, 1, id);
    assert.equal(box.parameter_mappable, 1, id);
    assert.equal(attr.parameter_initial_enable, 1, id);
    assert.equal(attr.parameter_defer, 1, id);
    assert.notEqual(attr.parameter_invisible, 1, id);
    assert.deepEqual(patcher.parameters[id], [attr.parameter_longname, attr.parameter_shortname, 0], id);
  }
  const value = (id) => boxes.get(id).saved_attribute_attributes.valueof;
  assert.deepEqual([value("input-note").parameter_mmin, value("input-note").parameter_mmax,
    value("input-note").parameter_initial[0], value("input-note").parameter_unitstyle], [0, 127, 60, 8]);
  assert.deepEqual(value("mode").parameter_enum, ["Drop", "Unicast", "Multicast", "Broadcast"]);
  assert.deepEqual([value("mode").parameter_mmin, value("mode").parameter_mmax, value("mode").parameter_initial[0]], [0, 3, 1]);
  assert.deepEqual([value("unicast-note").parameter_initial[0], value("unicast-note").parameter_unitstyle], [60, 8]);
  for (let index = 0; index < 8; index++) {
    assert.equal(value(`mc${index + 1}_enable`).parameter_initial[0], index === 0 ? 1 : 0);
    assert.deepEqual(value(`mc${index + 1}_enable`).parameter_enum, ["Off", "On"]);
    assert.equal(value(`mc${index + 1}_note`).parameter_initial[0], 60 + index);
    assert.equal(value(`mc${index + 1}_note`).parameter_unitstyle, 8);
  }
  assert.equal(value("multicast-random").parameter_initial[0], 0);
  assert.deepEqual(value("multicast-random").parameter_enum, ["Off", "On"]);
  assert.deepEqual([value("broadcast-low").parameter_initial[0], value("broadcast-high").parameter_initial[0],
    value("broadcast-random").parameter_initial[0]], [60, 72, 0]);
  assert.equal(value("broadcast-low").parameter_unitstyle, 8);
  assert.equal(value("broadcast-high").parameter_unitstyle, 8);
  assert.deepEqual(value("broadcast-random").parameter_enum, ["Off", "On"]);
  assert.equal(boxes.get("panic-button").parameter_enable, 0);
  assert.equal(boxes.get("panic-button").parameter_mappable, 0);
  assert.match(boxes.get("panic-button").annotation, /Sustain Off.*All Sound Off.*All Notes Off/);
  assert.ok(!patcher.parameters["panic-button"]);

  const bankIds = Object.values(patcher.parameters.parameterbanks).flatMap(({ parameters }) => parameters)
    .filter((id) => id !== "-");
  assert.equal(new Set(bankIds).size, bankIds.length);
  assert.deepEqual(new Set(bankIds), new Set(controls));
});

test("every native control reaches its runtime selector without resetting another mode's values", () => {
  for (const [id, text] of expectedMessages) {
    const messageId = `${id}-message`;
    assert.equal(boxes.get(messageId).text, text, id);
    assert.ok(destinations(id).some(([target]) => target === messageId), id);
    assert.deepEqual(destinations(messageId), [["engine", 0]], id);
  }
  assert.equal(boxes.get("panic-message").text, "panic");
  assert.ok(destinations("panic-button").some(([target]) => target === "panic-message"));
  assert.deepEqual(destinations("panic-message"), [["engine", 0]]);
  for (const id of controls) {
    const outgoingTargets = destinations(id).map(([target]) => target);
    assert.ok(!outgoingTargets.some((target) => controls.includes(target)), `${id} must not overwrite another parameter`);
  }
});

test("mode views start at Unicast and thispatcher hides other groups before showing only the selected group", () => {
  assert.deepEqual([...viewIds.drop].sort(), ["drop-caption", "drop-title"]);
  assert.deepEqual([...viewIds.unicast].sort(), ["unicast-caption", "unicast-note", "unicast-note-label"]);
  assert.equal(viewIds.multicast.length, 27);
  assert.equal(viewIds.broadcast.length, 8);
  for (const mode of modes) for (const id of viewIds[mode]) {
    assert.equal(boxes.get(id).hidden, mode === "unicast" ? 0 : 1, `${mode}:${id}`);
  }
  assert.equal(boxes.get("mode-select").text, "sel 0 1 2 3");
  const modeFanout = lines.filter((line) => line.source[0] === "mode" && line.source[1] === 0)
    .sort((a, b) => a.order - b.order);
  assert.deepEqual(modeFanout.map(({ destination, order }) => ({ destination, order })), [
    { destination: ["mode-message", 0], order: 0 },
    { destination: ["mode-select", 0], order: 1 },
  ]);
  const scriptName = (id) => boxes.get(id).varname;
  for (const mode of modes) {
    const commands = boxes.get(`view-${mode}`).text.split(/,\s*/);
    const expected = [];
    for (const other of modes) if (other !== mode) {
      for (const id of viewIds[other]) expected.push(`script hide ${scriptName(id)}`);
    }
    for (const id of viewIds[mode]) expected.push(`script show ${scriptName(id)}`);
    assert.deepEqual(new Set(commands), new Set(expected), mode);
    assert.equal(commands.length, expected.length, `${mode} must contain no duplicate/missing commands`);
    const firstShow = commands.findIndex((command) => command.startsWith("script show "));
    assert.ok(firstShow >= 0 && commands.slice(0, firstShow).every((command) => command.startsWith("script hide ")), mode);
    assert.ok(commands.slice(firstShow).every((command) => command.startsWith("script show ")), mode);
    assert.deepEqual(destinations(`view-${mode}`), [["view-patcher", 0]]);
  }
});

test("ready/preset recall panics first, restores all parameters, then binds device and transport observers", () => {
  assert.equal(boxes.get("init-order").text, "t b b b b");
  assert.deepEqual(destinations("init-order", 3), [["reset-message", 0]]);
  assert.equal(boxes.get("reset-message").text, "panic", "runtime exposes panic(), not reset()");
  assert.deepEqual(destinations("reset-message"), [["engine", 0]]);
  assert.deepEqual(destinations("init-order", 2), [["recall-values", 0]]);
  assert.equal(boxes.get("recall-values").text, "outputvalue");
  const recallLines = lines.filter((line) => line.source[0] === "recall-values");
  assert.equal(recallLines.length, controls.length);
  assert.deepEqual(new Set(recallLines.map((line) => line.destination[0])), new Set(controls));
  assert.deepEqual(recallLines.map((line) => line.order).sort((a, b) => a - b), controls.map((_, index) => index));
  assert.equal(boxes.get("active-observer").text, "live.observer is_active");
  assert.equal(boxes.get("transport-observer").text, "live.observer is_playing");
  assert.equal(boxes.get("active-message").text, "prepend active");
  assert.equal(boxes.get("transport-message").text, "prepend transport");
  assert.deepEqual(destinations("active-message"), [["engine", 0]]);
  assert.deepEqual(destinations("transport-message"), [["engine", 0]]);
  assert.equal(boxes.get("local-disable").text, "sel 0");
});

test("MIDI Router keeps shared controls fixed and pairs each multicast toggle with its note", () => {
  const rect = id => boxes.get(id).presentation_rect;
  const [px, py, pw, ph] = rect("panic-button");
  assert.deepEqual([px + pw, py, ph], [patcher.devicewidth - layout.margin, layout.margin, layout.buttonHeight]);
  assert.equal(boxes.get("panic-button").mode, 0);
  assert.equal(boxes.get("panic-button").text, "PANIC");
  const [divider] = rect("view-divider");
  for (const id of sharedControls) {
    const [x, , w] = rect(id);
    assert.equal(x, layout.margin);
    assert.equal(x + w + layout.sectionGap, divider);
  }
  for (const id of controls) {
    const box = boxes.get(id);
    const [x, , , h] = rect(id);
    if (!sharedControls.includes(id)) assert(x >= divider + layout.sectionGap, id);
    if (box.maxclass === "live.text") {
      assert.equal(box.mode, 1);
      assert.notEqual(box.text, box.texton);
      assert.equal(box.fontsize, font.button.fontsize);
      assert.equal(h, layout.buttonHeight);
    } else {
      assert.equal(h, layout.fieldHeight.large);
      assert.equal(box.fontsize, font.value.fontsize);
    }
  }
  let [left, row, width] = rect("multicast-random");
  for (let slot = 1; slot <= 8; slot++) {
    const [x, y, w, h] = rect("mc" + slot + "_enable");
    assert.equal(x, left + width + layout.controlGap);
    assert.equal(y, row);
    assert.deepEqual(rect("mc" + slot + "_note"), [x, y + h + layout.controlGap, w, layout.fieldHeight.large]);
    left = x;
    width = w;
  }
});

test("720 x 169 presentation stays in bounds, each mode is collision-free, and action text has contrast", () => {
  assert.equal(patcher.devicewidth, 720);
  const presentation = [...boxes.values()].filter((box) => box.presentation);
  assert.deepEqual(boxes.get("background").presentation_rect, [0, 0, 720, 169]);
  for (const box of presentation) {
    const [x, y, width, height] = box.presentation_rect;
    assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0, box.id);
    assert.ok(x + width <= 720 && y + height <= 169, box.id);
  }
  const excluded = new Set(["background"]);
  for (const mode of modes) {
    const visible = presentation.filter((box) => {
      if (excluded.has(box.id)) return false;
      const ownView = modes.find((candidate) => viewIds[candidate].includes(box.id));
      return ownView === undefined || ownView === mode;
    });
    for (let i = 0; i < visible.length; i++) for (let j = i + 1; j < visible.length; j++) {
      assert.ok(!overlaps(visible[i], visible[j]), `${mode}: ${visible[i].id} must not overlap ${visible[j].id}`);
    }
  }
  for (const id of ["panic-button", "multicast-random", "broadcast-random",
    ...Array.from({ length: 8 }, (_, index) => `mc${index + 1}_enable`)]) {
    const box = boxes.get(id);
    assert.ok(contrast(box.activetextcolor, box.activebgcolor) >= 4.5, `${id} Off`);
    assert.ok(contrast(box.activetextoncolor, box.activebgoncolor) >= 4.5, `${id} On`);
  }
});
