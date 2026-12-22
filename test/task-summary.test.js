const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const eleventy = path.join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs");

test("task summary reflects task statuses, including zero counts", () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-tasks-"));
  try {
    const input = path.join(temporaryDirectory, "src");
    const output = path.join(temporaryDirectory, "output");
    fs.cpSync(path.join(root, "src"), input, { recursive: true });
    const tasksPath = path.join(input, "_data", "tasks.json");
    const tasks = ["Complete", "Complete", "In Progress", "In Progress", "Pending", "Pending", "Pending"]
      .map((status, index) => ({
        task: `Task ${index + 1}`,
        description: "Test task",
        status,
        completedDate: null
      }));

    for (const [fixture, expected] of [
      [tasks, [2, 2, 3]],
      [tasks.filter((task) => task.status === "Complete"), [2, 0, 0]],
      [[], [0, 0, 0]]
    ]) {
      fs.writeFileSync(tasksPath, JSON.stringify(fixture));
      const result = spawnSync(process.execPath, [
        eleventy,
        `--input=${input}`,
        `--output=${output}`,
        `--config=${path.join(root, ".eleventy.js")}`
      ], { cwd: root, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr);
      const html = fs.readFileSync(path.join(output, "tasks", "index.html"), "utf8");
      for (const [index, label] of ["Completed", "In Progress", "Pending"].entries()) {
        assert.match(html, new RegExp(`${label}: ${expected[index]}<`));
      }
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
