const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const eleventy = path.join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs");

test("updates page handles empty and newest-first announcements", () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-updates-"));
  try {
    const input = path.join(temporaryDirectory, "src");
    const output = path.join(temporaryDirectory, "output");
    fs.cpSync(path.join(root, "src"), input, { recursive: true });
    const updatesPath = path.join(input, "_data", "updates.json");

    for (const updates of [
      [],
      [
        { date: "2027-01-15", title: "Earlier news", message: "Earlier message." },
        { date: "2028-07-01", title: "Recent news", message: "News & <details>." }
      ]
    ]) {
      fs.writeFileSync(updatesPath, JSON.stringify(updates));
      const result = spawnSync(process.execPath, [
        eleventy,
        `--input=${input}`,
        `--output=${output}`,
        `--config=${path.join(root, ".eleventy.js")}`
      ], { cwd: root, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      const html = fs.readFileSync(path.join(output, "updates", "index.html"), "utf8");
      assert.match(html, /href="\/updates\/">Updates<\/a>/);

      if (updates.length === 0) {
        assert.match(html, /No updates yet/);
        assert.doesNotMatch(html, /class="update-card"/);
      } else {
        assert.doesNotMatch(html, /No updates yet/);
        assert.ok(html.indexOf("Recent news") < html.indexOf("Earlier news"));
        assert.match(html, /datetime="2028-07-01">July 1, 2028<\/time>/);
        assert.match(html, /News &amp; &lt;details&gt;\./);
      }
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
