import { readFile, writeFile } from "node:fs/promises";
import { devices } from "./devices.mjs";
import { validateDeviceProject } from "./validate-project.mjs";

// Unfrozen AMXD containers use little-endian length-prefixed chunks.
// The format and device type are documented by Ableton's own parser:
// https://github.com/Ableton/maxdevtools/blob/5b39dec9a203d2747ff1d08e10c849742a4e654a/maxdiff/amxd_textconv.py
function chunk(tag, payload) {
  const header = Buffer.alloc(8);
  header.write(tag, 0, 4, "ascii");
  header.writeUInt32LE(payload.length, 4);
  return Buffer.concat([header, payload]);
}

for (const spec of devices) {
  const sourcePath = new URL(`../source/${spec.source}`, import.meta.url);
  const devicePath = new URL(`../devices/${spec.name}.amxd`, import.meta.url);
  const source = await readFile(sourcePath);
  const document = JSON.parse(source.toString("utf8"));
  if (!document.patcher) {
    throw new Error(`${spec.source} must contain a Max patcher`);
  }
  // Do not emit a loadable container whose project metadata can crash Max.
  validateDeviceProject(document.patcher.project, spec, spec.source);
  const device = Buffer.concat([
    chunk("ampf", Buffer.from(spec.type, "ascii")),
    chunk("meta", Buffer.alloc(4)),
    chunk("ptch", Buffer.concat([source, Buffer.from([0])])),
  ]);
  if (process.argv.includes("--check")) {
    const existing = await readFile(devicePath);
    if (!existing.equals(device)) {
      throw new Error(`${spec.name}.amxd is stale; run npm run build`);
    }
    console.log(`${spec.name}.amxd matches its source.`);
  } else {
    await writeFile(devicePath, device);
    console.log(`Built ${spec.name}.amxd (${spec.kind}).`);
  }
}
