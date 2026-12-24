import { readdir, readFile } from "node:fs/promises";
import { devices } from "./devices.mjs";
import { validateFrozenDevice } from "./validate-frozen-device.mjs";

const dist = new URL("../dist/", import.meta.url);
const expected = new Map(devices.map(spec => [spec.name + ".amxd", spec]));

async function check(names) {
  const selected = names.length ? names.map(name => name + ".amxd") : [...expected.keys()];
  const entries = new Map((await readdir(dist, { withFileTypes: true })).map(entry => [entry.name, entry]));
  const errors = [];
  if (!names.length) {
    for (const name of entries.keys()) {
      if (/\.amxd$/i.test(name) && !expected.has(name)) errors.push(`Unexpected device: dist/${name}`);
    }
  }
  for (const filename of selected) {
    const spec = expected.get(filename);
    if (!spec) {
      errors.push(`Unknown device: ${filename}. Use a registered name without the .amxd extension.`);
      continue;
    }
    const entry = entries.get(filename);
    if (!entry?.isFile()) {
      errors.push(`dist/${filename}: ${entry ? "Expected a regular file" : "Missing"}`);
      continue;
    }
    try {
      const source = await readFile(new URL("../source/" + spec.source, import.meta.url), "utf8");
      const dependencies = JSON.parse(source).patcher.dependency_cache.map(item => item.name);
      const bytes = await readFile(new URL(filename, dist));
      validateFrozenDevice(bytes, spec, dependencies);
      console.log(`OK  ${filename} (${spec.kind}, ${dependencies.length} required files)`);
    } catch (error) {
      errors.push(`dist/${filename}: ${error.message}`);
    }
  }
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`Checked ${selected.length} of ${expected.size} devices. Verify standalone loading in Live and Max separately.`);
}

check(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
