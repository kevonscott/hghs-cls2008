const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const eleventy = path.join(root, "node_modules", "@11ty", "eleventy", "cmd.cjs");

function runScript(html, timestamp, document) {
  const script = html.match(/<script>([\s\S]*?)<\/script>/);
  assert.ok(script, "Expected an inline script");
  class Clock extends Date {
    static now() {
      return Date.parse(timestamp);
    }
  }
  const timers = [];
  vm.runInNewContext(script[1], {
    Date: Clock,
    document,
    setTimeout: (callback, delay) => timers.push(delay)
  });
  return timers;
}

test("event times and date boundaries use Jamaica time", () => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "hghs-time-"));
  try {
    const input = path.join(temporaryDirectory, "src");
    const output = path.join(temporaryDirectory, "output");
    fs.cpSync(path.join(root, "src"), input, { recursive: true });
    const eventsPath = path.join(input, "_data", "events.json");
    const events = [
      { date: "2028-07-28", startTime: "18:30", endTime: "21:00", title: "Event 1", location: null, details: [] },
      { date: "2028-07-29", startTime: "09:00", endTime: null, title: "Event 2", location: null, details: [] },
      { date: "2028-07-29", startTime: null, endTime: "17:00", title: "Event 3", location: null, details: [] }
    ];
    fs.writeFileSync(eventsPath, JSON.stringify(events));
    const sitePath = path.join(input, "_data", "site.json");
    const site = JSON.parse(fs.readFileSync(sitePath, "utf8"));
    site.timeZone = { offset: "-05:00", label: "Jamaica time (UTC-05:00)" };
    site.reunionDates = { startDate: "2028-07-28", endDate: "2028-07-30", label: "July 28–30, 2028" };
    fs.writeFileSync(sitePath, JSON.stringify(site));

    const result = spawnSync(process.execPath, [
      eleventy,
      `--input=${input}`,
      `--output=${output}`,
      `--config=${path.join(root, ".eleventy.js")}`
    ], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);

    const eventsHtml = fs.readFileSync(path.join(output, "events", "index.html"), "utf8");
    assert.match(eventsHtml, /All times are Jamaica time \(UTC-05:00\)/);
    assert.match(eventsHtml, /datetime="2028-07-28T18:30-05:00">18:30/);
    assert.match(eventsHtml, /datetime="2028-07-28T21:00-05:00">21:00/);
    assert.match(eventsHtml, /datetime="2028-07-29T09:00-05:00">09:00/);
    assert.match(eventsHtml, /datetime="2028-07-29T17:00-05:00">17:00/);

    for (const [timestamp, removed] of [
      ["2028-07-29T04:59:59Z", false],
      ["2028-07-29T05:00:00Z", true]
    ]) {
      const card = {
        dataset: { eventDate: "2028-07-28" },
        removed: false,
        remove() { this.removed = true; }
      };
      const emptyMessage = { hidden: true };
      runScript(eventsHtml, timestamp, {
        querySelectorAll: () => [card],
        querySelector: () => ({ dataset: { timeZoneOffset: "-05:00" } }),
        getElementById: () => emptyMessage
      });
      assert.equal(card.removed, removed);
      assert.equal(emptyMessage.hidden, !removed);
    }

    const homeHtml = fs.readFileSync(path.join(output, "index.html"), "utf8");
    assert.match(homeHtml, /data-time-zone-offset="-05:00"/);
    for (const [timestamp, expected] of [
      ["2028-07-28T04:59:59Z", "0d 00h 00m 01s"],
      ["2028-07-28T05:00:00Z", "Reunion week is underway!"],
      ["2028-07-31T04:59:59Z", "Reunion week is underway!"],
      ["2028-07-31T05:00:00Z", "Reunion week has ended."]
    ]) {
      const element = {
        dataset: { startDate: "2028-07-28", endDate: "2028-07-30", timeZoneOffset: "-05:00" },
        setAttribute() {}
      };
      runScript(homeHtml, timestamp, { getElementById: () => element });
      assert.equal(element.textContent, expected);
    }
  } finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
  }
});
