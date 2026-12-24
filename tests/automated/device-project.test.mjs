import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { devices } from "../../scripts/devices.mjs";
import { validateDeviceProject } from "../../scripts/validate-project.mjs";

const projects = new Map(await Promise.all(devices.map(async spec => [spec.name,
  JSON.parse(await readFile(new URL(`../../source/${spec.source}`, import.meta.url), "utf8")).patcher.project])));
const mirage = devices.find(spec => spec.name === "FFT Mirage");

test("FFT Mirage uses the complete host-checked Audio Effect project metadata", () => {
  const expected = { ...projects.get("Polaris Modal"), name: "FFT Mirage" };
  assert.deepEqual(projects.get("FFT Mirage"), expected);
  for (const spec of devices) validateDeviceProject(projects.get(spec.name), spec);
});

test("AMXD project payloads preserve the validated source dictionaries", async () => {
  for (const spec of devices) {
    const bytes = await readFile(new URL(`../../devices/${spec.name}.amxd`, import.meta.url));
    let offset = 0; let project;
    while (offset < bytes.length) {
      const tag = bytes.toString("ascii", offset, offset + 4);
      const length = bytes.readUInt32LE(offset + 4);
      if (tag === "ptch") project = JSON.parse(bytes.toString("utf8", offset + 8, offset + 8 + length - 1)).patcher.project;
      offset += 8 + length;
    }
    validateDeviceProject(project, spec, `${spec.name}.amxd`);
    assert.deepEqual(project, projects.get(spec.name));
  }
});

test("loader preflight rejects absent or malformed dictionary fields before host loading", () => {
  for (const key of ["contents", "layout", "searchpath"]) {
    for (const value of [undefined, null, [], "", 0]) {
      const project = structuredClone(projects.get("FFT Mirage"));
      if (value === undefined) delete project[key]; else project[key] = value;
      assert.throws(() => validateDeviceProject(project, mirage), new RegExp(`project\\.${key} must be`));
    }
  }
  const project = structuredClone(projects.get("FFT Mirage"));
  delete project.contents.patchers;
  assert.throws(() => validateDeviceProject(project, mirage), /project\.contents\.patchers must be/);
});

test("loader preflight detects the original truncated FFT Mirage project shape", () => {
  const original = { name: "FFT Mirage", version: 1, amxdtype: 0x61616161, autoorganize: 1,
    hideprojectwindow: 1, showdependencies: 1, autolocalize: 0, includepackages: 1, contents: { patchers: {} } };
  assert.throws(() => validateDeviceProject(original, mirage), /project\.layout must be/);
  original.layout = {};
  assert.throws(() => validateDeviceProject(original, mirage), /project\.searchpath must be/);
});
