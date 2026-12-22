const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const eleventy = path.join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs");

function build(theme, output) {
  const env = { ...process.env };
  delete env.SITE_THEME;
  if (theme !== undefined) {
    env.SITE_THEME = theme;
  }
  return spawnSync(process.execPath, [eleventy, `--output=${output}`], {
    cwd: root,
    env,
    encoding: "utf8"
  });
}

for (const [setting, name, color] of [
  [undefined, "deep-purple", "#2D104B"],
  ["forest-green", "forest-green", "#12372a"],
  ["deep-purple", "deep-purple", "#2D104B"]
]) {
  test(`builds the ${setting ?? "default"} theme`, () => {
    const output = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-theme-"));
    try {
      const result = build(setting, output);
      assert.equal(result.status, 0, result.stderr);
      for (const page of ["index.html", "events/index.html", "giving-back/index.html", "updates/index.html", "committee/index.html", "tasks/index.html"]) {
        const html = fs.readFileSync(path.join(output, page), "utf8");
        assert.match(
          html,
          new RegExp(`<html lang="en" data-theme="${name}" style="--theme-primary: ${color}">`)
        );
        assert.match(html, new RegExp(`<meta name="theme-color" content="${color}">`));
        assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, `${page} should have one primary heading`);
        if (page === "index.html") {
          assert.match(html, /3 days together/);
        }
      }
      const css = fs.readFileSync(path.join(output, "styles.css"), "utf8");
      assert.match(css, /--marigold:\s*#F2C438/i);
      assert.match(css, /--school-purple:\s*#2D104B/i);
      const purpleOverrides = css.match(/:root\[data-theme="deep-purple"\]\s*\{([^}]*)\}/);
      assert.ok(purpleOverrides, "Deep purple theme overrides should exist");
      assert.doesNotMatch(
        purpleOverrides[1],
        /--theme-(?:hero-glow|date-overlay|text-accent|text-soft|text-subtle|text-kicker|button-text)\s*:/
      );
      const favicon = fs.readFileSync(path.join(output, "favicon.svg"), "utf8");
      assert.match(favicon, /fill="#2D104B" stroke="#F2C438"/i);
    } finally {
      fs.rmSync(output, { recursive: true, force: true });
    }
  });
}

for (const setting of ["purple", "royal-purple", ""]) {
  test(`rejects invalid theme ${JSON.stringify(setting)}`, () => {
    const output = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-theme-"));
    try {
      const result = build(setting, output);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /Unknown SITE_THEME/);
    } finally {
      fs.rmSync(output, { recursive: true, force: true });
    }
  });
}
