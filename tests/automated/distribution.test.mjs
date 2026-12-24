import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { devices } from "../../scripts/devices.mjs";
import { validateFrozenDevice } from "../../scripts/validate-frozen-device.mjs";

const root = new URL("../../", import.meta.url);
const chance = devices.find(spec => spec.name === "MIDI Chance");

// Minimal test records. Only Max can create the actual release devices.
function uint32(n) {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(n);
  return bytes;
}

function record(tag, data, outer = false) {
  const size = Buffer.alloc(4);
  if (outer) size.writeUInt32LE(data.length);
  else size.writeUInt32BE(data.length + 8);
  return Buffer.concat([Buffer.from(tag), size, data]);
}

function fixture(spec, dependencies, patch = '{"patcher":{"boxes":[]}}') {
  const data = [Buffer.from(patch + "\0"), ...dependencies.map(() => Buffer.from("test"))];
  const header = Buffer.alloc(16);
  header.write("mx@c");
  header.writeUInt32BE(16, 4);
  let offset = header.length;
  const entries = [spec.name + ".amxd", ...dependencies].map((name, i) => {
    const entry = record("dire", Buffer.concat([
      record("fnam", Buffer.from(name + "\0")), record("of32", uint32(offset)),
      record("sz32", uint32(data[i].length)),
    ]));
    offset += data[i].length;
    return entry;
  });
  header.writeBigUInt64BE(BigInt(offset), 8);
  const archive = Buffer.concat([header, ...data, record("dlst", Buffer.concat(entries))]);
  return Buffer.concat([record("ampf", Buffer.from(spec.type), true), record("meta", uint32(0), true),
    record("ptch", archive, true)]);
}

test("Git allows the registered distribution filenames and README", async () => {
  const rules = (await readFile(new URL(".gitignore", root), "utf8")).split("\n");
  assert.ok(rules.includes("/dist/*"));
  assert.deepEqual(rules.filter(line => line.startsWith("!/dist/")).sort(),
    ["!/dist/README.md", ...devices.map(spec => `!/dist/${spec.name}.amxd`)].sort());
});

test("rejects development copies, wrong types and missing dependencies", async () => {
  for (const spec of devices) {
    const dev = await readFile(new URL(`devices/${spec.name}.amxd`, root));
    assert.throws(() => validateFrozenDevice(dev, spec, []), /Unfrozen/);
  }
  const bytes = fixture(chance, ["midi.chance.js"]);
  assert.throws(() => validateFrozenDevice(bytes, { type: "aaaa", kind: "Audio Effect" }, []), /Audio Effect/);
  assert.throws(() => validateFrozenDevice(bytes, chance, ["missing.js"]), /missing\.js/);
});

test("invalid record lengths, directory offsets, file bounds and main patches fail", () => {
  const bytes = fixture(chance, []);
  const check = input => validateFrozenDevice(input, chance, []);
  assert.throws(() => check(Buffer.alloc(0)), /Expected/);
  assert.throws(() => check(bytes.subarray(0, -1)), /record size/);
  assert.throws(() => check(fixture(chance, [], "{}")), /main patcher/);
  for (const [tag, delta, value, message] of [
    ["mx@c", 8, 1, /directory offset/],
    ["dlst", 4, 8, /Invalid frozen directory/],
    ["dire", 4, 0, /record size/],
    ["of32", 8, 0, /data bounds/],
    ["sz32", 8, 99999, /data bounds/],
  ]) {
    const copy = Buffer.from(bytes);
    copy.writeUInt32BE(value, copy.indexOf(tag) + delta);
    assert.throws(() => check(copy), message);
  }
});

test("the CLI checks one device during preparation and requires the exact set for release", async t => {
  const dir = await mkdtemp(join(tmpdir(), "m4l-dist-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  for (const folder of ["scripts", "source", "dist"]) await mkdir(join(dir, folder));
  for (const file of ["check-dist.mjs", "devices.mjs", "validate-frozen-device.mjs"]) {
    await copyFile(new URL("scripts/" + file, root), join(dir, "scripts", file));
  }
  const run = (...args) => spawnSync(process.execPath, [join(dir, "scripts/check-dist.mjs"), ...args],
    { encoding: "utf8" });
  const missing = run();
  assert.equal(missing.status, 1);
  for (const spec of devices) assert.ok(missing.stderr.includes(spec.name + ".amxd"));
  assert.equal(run("Unregistered").status, 1);
  for (const spec of devices) {
    const source = new URL("source/" + spec.source, root);
    await copyFile(source, join(dir, "source", spec.source));
    const { patcher } = JSON.parse(await readFile(source, "utf8"));
    const file = join(dir, "dist", spec.name + ".amxd");
    await writeFile(file, fixture(spec, patcher.dependency_cache.map(dep => dep.name)));
    if (spec === chance) {
      const single = run(spec.name);
      assert.equal(single.status, 0, single.stderr);
      assert.equal(run().status, 1);
    }
  }
  const complete = run();
  assert.equal(complete.status, 0, complete.stderr);
  await writeFile(join(dir, "dist", "Backup.amxd"), "extra");
  const extra = run();
  assert.equal(extra.status, 1);
  assert.match(extra.stderr, /Unexpected device: dist\/Backup.amxd/);
});
