const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const eleventy = path.join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs");

test("giving back page displays project details and pending information", () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-projects-"));
  try {
    const input = path.join(temporaryDirectory, "src");
    const output = path.join(temporaryDirectory, "output");
    fs.cpSync(path.join(root, "src"), input, { recursive: true });
    const projectsPath = path.join(input, "_data", "projects.json");

    for (const projects of [
      [],
      [
        {
          title: "Books & supplies",
          description: "Support <students>.",
          estimatedCost: "JMD 100,000",
          waysToHelp: ["Donate books & supplies"],
          image: { src: "/images/books.jpg", alt: "Books & supplies" }
        },
        {
          title: "Future project",
          description: "Details are pending.",
          estimatedCost: null,
          waysToHelp: [],
          image: null
        }
      ]
    ]) {
      fs.writeFileSync(projectsPath, JSON.stringify(projects));
      const result = spawnSync(process.execPath, [
        eleventy,
        `--input=${input}`,
        `--output=${output}`,
        `--config=${path.join(root, ".eleventy.js")}`
      ], { cwd: root, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      const html = fs.readFileSync(path.join(output, "giving-back", "index.html"), "utf8");
      assert.match(html, /href="\/giving-back\/">Giving Back<\/a>/);
      assert.match(html, /href="mailto:[^"]+">Contact the reunion team<\/a>/);

      if (projects.length === 0) {
        assert.match(html, /projects are being planned/);
        assert.doesNotMatch(html, /class="project-card"/);
      } else {
        assert.doesNotMatch(html, /projects are being planned/);
        assert.match(html, /Books &amp; supplies/);
        assert.match(html, /Support &lt;students&gt;\./);
        assert.match(html, /Estimated cost:<\/strong> JMD 100,000/);
        assert.match(html, /Donate books &amp; supplies/);
        assert.match(html, /src="\/images\/books.jpg" alt="Books &amp; supplies"/);
        assert.equal((html.match(/class="project-image"/g) || []).length, 1);
        assert.match(html, /Estimated cost:<\/strong> To be determined/);
        assert.match(html, /Ways to contribute will be shared as plans develop/);
      }
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
