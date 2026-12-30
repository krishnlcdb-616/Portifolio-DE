// Node's built-in test runner verifies the shared data that both publishing modes use.
import { test } from "node:test"; // Declares named test cases.
import assert from "node:assert/strict"; // Strict assertions fail the test process on mismatch.
import { readFile } from "node:fs/promises"; // Async file reads.
import { fileURLToPath } from "node:url"; // Resolves paths relative to this module.

const profilePath = fileURLToPath(new URL("../../backend/data/profile.json", import.meta.url)); // Same backend source.
const pdfPath = fileURLToPath(new URL("../../backend/data/resume.pdf", import.meta.url)); // Original PDF source.

test("corrected portfolio data contains six employers and all 70 bullets", async () => {
  const profile = JSON.parse(await readFile(profilePath, "utf8")); // Decode the source.
  assert.equal(profile.name, "Krish K"); // Correct display name.
  assert.deepEqual(profile.projects.map((item) => item.id), ["comcast", "hcl", "bnsf", "accenture", "nokia", "capgemini"]);
  assert.equal(profile.projects.reduce((count, p) => count + p.responsibilities.length, 0), 70); // No lost bullets.
  assert.equal(Object.keys(profile.skills).length, 8); // Matching résumé skill categories.
});
test("original résumé is a PDF", async () => {
  const bytes = await readFile(pdfPath); // Read actual binary file.
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-"); // Check official PDF file signature.
});
