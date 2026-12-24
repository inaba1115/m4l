import assert from "node:assert/strict";

// Container layout used by Ableton's maxdiff. AMXD chunk sizes exclude the
// header. Inside mx@c, directory record sizes include it and are big-endian.
// https://github.com/Ableton/maxdevtools/tree/5b39dec9a203d2747ff1d08e10c849742a4e654a/maxdiff
function* records(bytes, directory = false) {
  for (let offset = 0; offset < bytes.length;) {
    assert(bytes.length - offset >= 8, "Truncated record header");
    const tag = bytes.toString("latin1", offset, offset + 4);
    const size = directory ? bytes.readUInt32BE(offset + 4) : 8 + bytes.readUInt32LE(offset + 4);
    assert(size >= 8 && size <= bytes.length - offset, `Invalid ${tag} record size`);
    yield [tag, bytes.subarray(offset + 8, offset + size)];
    offset += size;
  }
}

function fields(bytes, directory) {
  const result = new Map();
  for (const [tag, payload] of records(bytes, directory)) {
    assert(!result.has(tag), `Duplicate ${tag} field`);
    result.set(tag, payload);
  }
  return result;
}

export function validateFrozenDevice(bytes, spec, dependencies) {
  const chunks = fields(bytes, false);
  assert(chunks.get("ampf")?.equals(Buffer.from(spec.type)), `Expected a Max for Live ${spec.kind}`);
  assert(!chunks.has("ciph"), "Cannot inspect encrypted devices");
  const archive = chunks.get("ptch");
  assert(archive?.toString("latin1", 0, 4) === "mx@c", "Unfrozen or missing patch. Freeze and save the copy in Max.");
  assert(archive.length >= 24, "Truncated frozen patch");
  const footer = Number(archive.readBigUInt64BE(8));
  assert(footer >= 16 && footer <= archive.length - 8, "Invalid frozen directory offset");
  assert(archive.toString("latin1", footer, footer + 4) === "dlst" &&
    archive.readUInt32BE(footer + 4) === archive.length - footer, "Invalid frozen directory");

  const bundled = new Set();
  let first = true;
  for (const [tag, entry] of records(archive.subarray(footer + 8), true)) {
    assert.equal(tag, "dire", "Expected a frozen file entry");
    const file = fields(entry, true);
    const name = file.get("fnam")?.toString("utf8").replace(/\0+$/, "");
    assert(name && file.get("of32")?.length === 4 && file.get("sz32")?.length === 4,
      "Incomplete frozen file entry");
    const offset = file.get("of32").readUInt32BE();
    const length = file.get("sz32").readUInt32BE();
    assert(offset >= 16 && offset + length <= footer, `Invalid data bounds for ${name}`);
    if (first) {
      const json = archive.toString("utf8", offset, offset + length).replace(/\0+$/, "");
      assert(Array.isArray(JSON.parse(json).patcher?.boxes), "Missing main patcher");
      first = false;
    } else if (length > 0) {
      bundled.add(name.split("/").at(-1));
    }
  }
  assert(!first, "Empty frozen directory");
  const missing = dependencies.filter(name => !bundled.has(name));
  assert(!missing.length, `Missing bundled dependencies: ${missing.join(", ")}`);
}
