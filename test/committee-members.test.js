const assert = require("node:assert/strict");
const test = require("node:test");

const committeeMembers = require("../src/_data/committeeMembers.json");

const SUPPORTED_FIELDS = [
  "id",
  "name",
  "schoolProgram",
  "schoolRole",
  "executiveRole"
];
const OPTIONAL_TEXT_FIELDS = ["schoolProgram", "schoolRole", "executiveRole"];

test("committee members use a consistent supported field shape", () => {
  for (const member of committeeMembers) {
    assert.deepEqual(
      Object.keys(member),
      SUPPORTED_FIELDS,
      `Member ${member.id} should include every supported field in order`
    );
    assert.ok(typeof member.id === "string" && member.id.length > 0);
    assert.ok(typeof member.name === "string" && member.name.length > 0);

    for (const field of OPTIONAL_TEXT_FIELDS) {
      assert.ok(
        member[field] === null || (typeof member[field] === "string" && member[field].length > 0),
        `Member ${member.id} has an invalid ${field}`
      );
    }
  }
});

test("committee members use a supported school program or null", () => {
  const supportedPrograms = new Set(["Science", "Engineering", "Visual Arts", "Business"]);

  for (const member of committeeMembers) {
    assert.ok(
      member.schoolProgram === null || supportedPrograms.has(member.schoolProgram),
      `Member ${member.id} has an unsupported school program: ${member.schoolProgram}`
    );
  }
});
