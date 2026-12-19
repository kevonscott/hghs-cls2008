const assert = require("node:assert/strict");
const test = require("node:test");

const events = require("../src/_data/events.json");
const tasks = require("../src/_data/tasks.json");

const TASK_FIELDS = ["task", "description", "status", "completedDate"];
const EVENT_FIELDS = ["date", "startTime", "endTime", "title", "location", "details"];
const OPTIONAL_EVENT_TEXT_FIELDS = ["startTime", "endTime", "location"];

test("tasks use a consistent supported field shape", () => {
  for (const task of tasks) {
    assert.deepEqual(Object.keys(task), TASK_FIELDS);
    assert.ok(typeof task.task === "string" && task.task.length > 0);
    assert.ok(typeof task.description === "string" && task.description.length > 0);
    assert.ok(typeof task.status === "string" && task.status.length > 0);
    assert.ok(
      task.completedDate === null
      || (typeof task.completedDate === "string" && task.completedDate.length > 0)
    );
  }
});

test("events use a consistent supported field shape", () => {
  for (const event of events) {
    assert.deepEqual(Object.keys(event), EVENT_FIELDS);
    assert.ok(typeof event.date === "string" && event.date.length > 0);
    assert.ok(typeof event.title === "string" && event.title.length > 0);
    assert.ok(Array.isArray(event.details));
    assert.ok(event.details.every((detail) => typeof detail === "string" && detail.length > 0));

    for (const field of OPTIONAL_EVENT_TEXT_FIELDS) {
      assert.ok(
        event[field] === null || (typeof event[field] === "string" && event[field].length > 0),
        `Event ${event.title} has an invalid ${field}`
      );
    }
  }
});
