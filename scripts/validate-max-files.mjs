import { readFile, readdir } from "node:fs/promises";
import { basename, dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { devices } from "./devices.mjs";
import { validateDeviceProject } from "./validate-project.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const maxExtensions = new Set([".amxd", ".gendsp", ".maxpat"]);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    // scripts/check-dist.mjs checks frozen copies separately.
    if ([".git", "node_modules", "dist"].includes(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else files.push(path);
  }

  return files;
}

function boxesOf(document) {
  return document.patcher?.boxes?.map(({ box }) => box) ?? [];
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function parseAmxd(bytes, type) {
  let offset = 0;
  const fields = new Map();
  for (const tag of ["ampf", "meta", "ptch"]) {
    assert(offset + 8 <= bytes.length, `Truncated AMXD ${tag} header`);
    assert(bytes.toString("ascii", offset, offset + 4) === tag, `Missing AMXD ${tag} chunk`);
    const length = bytes.readUInt32LE(offset + 4);
    offset += 8;
    assert(offset + length <= bytes.length, `Truncated AMXD ${tag} payload`);
    fields.set(tag, bytes.subarray(offset, offset + length));
    offset += length;
  }
  assert(offset === bytes.length, "Unexpected data after AMXD patcher");
  assert(fields.get("ampf").equals(Buffer.from(type)), `AMXD must have type ${type}`);
  assert(fields.get("meta").equals(Buffer.alloc(4)), "Unexpected AMXD metadata");
  const patch = fields.get("ptch");
  assert(patch.at(-1) === 0, "Missing patcher terminator");
  return JSON.parse(patch.subarray(0, -1).toString("utf8"));
}

const files = await walk(root);
const maxFiles = files.filter((file) => maxExtensions.has(extname(file)));

assert(maxFiles.length > 0, "No Max files found");

for (const file of maxFiles) {
  const source = await readFile(file);
  const spec = devices.find((item) => `${item.name}.amxd` === basename(file));
  if (extname(file) === ".amxd") assert(spec, `Unregistered device: ${file}`);
  const document = extname(file) === ".amxd" ? parseAmxd(source, spec.type) : JSON.parse(source.toString("utf8"));
  assert(document.patcher, `${relative(root, file)} has no patcher root`);
  assert(Array.isArray(document.patcher.boxes), `${file} has no boxes array`);
  assert(Array.isArray(document.patcher.lines), `${file} has no lines array`);
  const deviceSpec = spec ?? devices.find((item) => item.source === basename(file));
  if (deviceSpec) validateDeviceProject(document.patcher.project, deviceSpec, relative(root, file));

  const boxes = boxesOf(document);
  const boxesById = new Map(boxes.map((box) => [box.id, box]));
  assert(boxesById.size === boxes.length, `${file} contains duplicate box IDs`);

  for (const dependency of document.patcher.dependency_cache ?? []) {
    const path = join(dirname(file), dependency.patcherrelativepath, dependency.name);
    assert(files.includes(path), `${file} is missing dependency ${dependency.name}`);
  }

  for (const { patchline } of document.patcher.lines) {
    const [sourceId, sourceOutlet] = patchline.source;
    const [destinationId, destinationInlet] = patchline.destination;
    const source = boxesById.get(sourceId);
    const destination = boxesById.get(destinationId);

    assert(source, `${file} has a patchline from missing box ${sourceId}`);
    assert(destination, `${file} has a patchline to missing box ${destinationId}`);
    assert(
      Number.isInteger(sourceOutlet) && sourceOutlet >= 0 &&
        (source.numoutlets === undefined || sourceOutlet < source.numoutlets),
      `${file} connects missing outlet ${sourceOutlet} on ${sourceId}`,
    );
    assert(
      Number.isInteger(destinationInlet) && destinationInlet >= 0 &&
        (destination.numinlets === undefined || destinationInlet < destination.numinlets),
      `${file} connects missing inlet ${destinationInlet} on ${destinationId}`,
    );
  }
}

const devicePath = new URL("../devices/Polaris Exciter.amxd", import.meta.url);
const device = parseAmxd(await readFile(devicePath), "iiii");
const deviceBoxes = boxesOf(device);
const objectTexts = deviceBoxes.map((box) => box.text ?? "");

assert(device.patcher.project?.name === "Polaris Exciter", "Missing device project name");
assert(device.patcher.project.amxdtype === 0x69696969, "Project must describe an Instrument");

for (const required of [
  "notein",
  "click~",
  "gen~ polaris.exciter",
  "plugout~",
  "live.thisdevice",
  "t b 1.",
]) {
  assert(objectTexts.includes(required), `Polaris Exciter is missing ${required}`);
}

for (const name of ["Excitation", "Level", "Duration", "Velocity Amount"]) {
  const found = deviceBoxes.some(
    (box) => box.saved_attribute_attributes?.valueof?.parameter_longname === name,
  );
  assert(found, `Polaris Exciter is missing the ${name} Live parameter`);
}

const genPath = new URL("../code/polaris.exciter.gendsp", import.meta.url);
const gen = JSON.parse(await readFile(genPath, "utf8"));
const code = boxesOf(gen).find((box) => box.maxclass === "codebox")?.code ?? "";

for (const token of [
  "Param mode",
  "Param level",
  "Param duration_ms",
  "Param velocity_amount",
  "impulse_signal",
  "noise_signal",
  "pluck_signal",
]) {
  assert(code.includes(token), `Exciter Gen code is missing ${token}`);
}

const modal = parseAmxd(await readFile(new URL("../devices/Polaris Modal.amxd", import.meta.url)), "aaaa");
const modalBoxes = boxesOf(modal);
const modalTexts = modalBoxes.map((box) => box.text ?? "");
assert(modal.patcher.project?.name === "Polaris Modal", "Missing Modal project name");
assert(modal.patcher.project.amxdtype === 0x61616161, "Modal project must describe an Audio Effect");
for (const required of [
  "plugin~", "plugout~", "live.thisdevice", "dspstate~", "js polaris.cascade.js",
  "pattr PoleLayout @bindto PoleEditor", "pattr LinearRange", "prepend linearrange",
  "pattr GeneratorSettings", "prepend generatorsettings",
]) {
  assert(modalTexts.includes(required), `Polaris Modal is missing ${required}`);
}
for (const required of [
  "mc.biquad~ 0 0 0 0 0 @chans 16 @replicate 1 @smooth 1",
  "mc.mixdown~ 1 @autogain 0", "mc.unpack~ 1", "cascade~",
]) {
  assert(modalTexts.filter((text) => text === required).length === 2, `Modal needs separate stereo ${required}`);
}
for (const name of ["Filter Mode", "Radius", "Rotate", "Transpose", "Dry Wet", "Output", "Pole Layout", "Linear Range", "Generator Settings"]) {
  assert(modalBoxes.some((box) => box.saved_attribute_attributes?.valueof?.parameter_longname === name),
    `Modal is missing Live parameter ${name}`);
}
assert(modalBoxes.some((box) => box.maxclass === "jsui" && box.filename === "polaris.modal.ui.js"
  && box.varname === "PoleEditor" && box.numoutlets === 6), "Missing pole editor and its persistence binding");
// pattr is a newobj: parameter_enable belongs to saved_object_attributes.
// Enabling it in object text can register a scalar parameter before the saved
// Blob metadata is applied. Checking the name alone misses that load-time bug.
const poleState = modalBoxes.find((box) => box.id === "pole-state");
const poleParameter = poleState?.saved_attribute_attributes?.valueof;
assert(poleState?.saved_object_attributes?.parameter_enable === 1,
  "Pole Layout must enable parameter mode through saved object attributes");
assert(!poleState.text.includes("@parameter_enable"),
  "Pole Layout must not enable parameter mode before its Blob metadata loads");
assert(poleParameter?.parameter_type === 3 && poleParameter.parameter_invisible === 1,
  "Pole Layout must be a Stored Only Blob, not a scalar or Hidden parameter");
assert(poleParameter.parameter_initial_enable === 0,
  "Pole Layout must restore saved state rather than a forced parameter initial value");
assert(modal.patcher.parameters?.[poleState.id]?.[0] === poleParameter.parameter_longname,
  "Pole Layout must remain registered in the device parameter inventory");
const rangeState = modalBoxes.find((box) => box.id === "linear-range-state");
const rangeParameter = rangeState?.saved_attribute_attributes?.valueof;
assert(rangeState?.saved_object_attributes?.parameter_enable === 1
  && rangeState.saved_object_attributes.thru === 2,
  "Linear Range must store edits without echoing them back into an active drag");
assert(rangeParameter?.parameter_type === 3 && rangeParameter.parameter_invisible === 1
  && rangeParameter.parameter_initial_enable === 0,
  "Linear Range must be a Stored Only Blob without forced parameter initialization");
assert(JSON.stringify(rangeState.restore) === JSON.stringify([1, 220, 1760])
  && modal.patcher.parameters?.[rangeState.id]?.[0] === rangeParameter.parameter_longname,
  "Linear Range must register the 220/1760 Hz default payload");
const generatorState = modalBoxes.find((box) => box.id === "generator-settings-state");
const generatorParameter = generatorState?.saved_attribute_attributes?.valueof;
assert(generatorState?.saved_object_attributes?.parameter_enable === 1
  && generatorState.saved_object_attributes.thru === 2,
  "Generator Settings must store editing choices without echoing into gestures");
assert(generatorParameter?.parameter_type === 3 && generatorParameter.parameter_invisible === 1
  && generatorParameter.parameter_initial_enable === 0,
  "Generator Settings must be a Stored Only Blob without forced initialization");
assert(JSON.stringify(generatorState.restore) === JSON.stringify([1, 0, 8, 5, 2, 48, 0, 3, 48])
  && modal.patcher.parameters?.[generatorState.id]?.[0] === generatorParameter.parameter_longname,
  "Generator Settings must register its versioned default payload");

const chance = parseAmxd(await readFile(new URL("../devices/MIDI Chance.amxd", import.meta.url)), "mmmm");
const chanceBoxes = boxesOf(chance);
assert(chance.patcher.project?.name === "MIDI Chance"
  && chance.patcher.project.amxdtype === 0x6d6d6d6d, "MIDI Chance must have a named MIDI Effect project");
for (const text of ["midiin", "midiout", "js midi.chance.js", "live.thisdevice"]) {
  assert(chanceBoxes.some((box) => box.text === text), `MIDI Chance is missing ${text}`);
}
assert(chance.patcher.dependency_cache.some((item) => item.name === "midi.chance.js"),
  "MIDI Chance must declare its JS dependency for freezing");
console.log(`Validated ${maxFiles.length} Max files, ${devices.length} AMXD devices, dependencies, and device structures.`);
