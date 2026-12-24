import assert from "node:assert/strict";

// Validate the serialized project shape used by the host-checked devices.
// This is a loader preflight, not a claim to implement Max's entire schema.
// In particular, a missing searchpath crashed Live in
// project_deserialize_searchpath -> dictionary_getkeys_ordered on first load.
export function validateDeviceProject(project, spec, label = spec.name) {
  function dictionary(value, path) {
    assert(value !== null && typeof value === "object" && !Array.isArray(value),
      `${label}: ${path} must be a serialized dictionary, including when empty`);
  }
  dictionary(project, "project");
  for (const key of ["contents", "layout", "searchpath"]) dictionary(project[key], `project.${key}`);
  dictionary(project.contents.patchers, "project.contents.patchers");
  assert.equal(project.name, spec.name, `${label}: project.name`);
  assert.equal(project.amxdtype, Buffer.from(spec.type, "ascii").readUInt32BE(), `${label}: project.amxdtype`);
  assert(Array.isArray(project.viewrect) && project.viewrect.length === 4
    && project.viewrect.every(Number.isFinite) && project.viewrect[2] > 0 && project.viewrect[3] > 0,
  `${label}: project.viewrect must contain a finite window rectangle`);
  for (const key of ["version", "autoorganize", "hideprojectwindow", "showdependencies", "autolocalize",
    "detailsvisible", "readonly", "devpathtype", "sortmode", "viewmode", "includepackages"]) {
    assert(Number.isInteger(project[key]), `${label}: project.${key} must be present and integer`);
  }
  assert.equal(typeof project.devpath, "string", `${label}: project.devpath must be present`);
}
