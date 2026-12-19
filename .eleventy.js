// Eleventy loads this config to register passthrough copies and template filters.
const MILLISECONDS_PER_SECOND = 1000;
const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const UTC_MIDNIGHT_SUFFIX = "T00:00:00Z";
const MILLISECONDS_PER_DAY = MILLISECONDS_PER_SECOND
  * SECONDS_PER_MINUTE
  * MINUTES_PER_HOUR
  * HOURS_PER_DAY;
const INCLUSIVE_DATE_COUNT_OFFSET = 1;
const TASK_STATUS_PRIORITY = {
  Pending: 0,
  "In Progress": 1,
  Complete: 2
};

module.exports = function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "public": "/" });
  eleventyConfig.addPassthroughCopy("src/favicon.svg");
  eleventyConfig.addPassthroughCopy("src/styles.css");
  eleventyConfig.addFilter("eventDateLabel", (dateValue) => {
    const date = new Date(`${dateValue}${UTC_MIDNIGHT_SUFFIX}`);
    const weekday = new Intl.DateTimeFormat("en", {
      weekday: "long",
      timeZone: "UTC"
    }).format(date);
    const monthDay = new Intl.DateTimeFormat("en", {
      month: "long",
      day: "numeric",
      timeZone: "UTC"
    }).format(date);

    return `${weekday} · ${monthDay}`;
  });
  eleventyConfig.addFilter("reunionDuration", (startDate, endDate) => {
    const start = Date.parse(`${startDate}${UTC_MIDNIGHT_SUFFIX}`);
    const end = Date.parse(`${endDate}${UTC_MIDNIGHT_SUFFIX}`);
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
      throw new Error("Reunion start and end dates must be valid, with the end date on or after the start date.");
    }

    return Math.floor((end - start) / MILLISECONDS_PER_DAY) + INCLUSIVE_DATE_COUNT_OFFSET;
  });
  eleventyConfig.addFilter("findCommitteeMember", (members, memberId) => {
    const member = members.find((candidate) => candidate.id === memberId);
    if (!member) {
      throw new Error(`Unknown committee member ID: ${memberId}`);
    }

    return member;
  });
  eleventyConfig.addFilter("sortTasksByStatus", (tasks) => {
    for (const task of tasks) {
      if (!Object.hasOwn(TASK_STATUS_PRIORITY, task.status)) {
        throw new Error(`Unknown task status: ${task.status}`);
      }
    }

    return [...tasks].sort(
      (left, right) => TASK_STATUS_PRIORITY[left.status] - TASK_STATUS_PRIORITY[right.status]
    );
  });
  eleventyConfig.addFilter("completionDateLabel", (dateValue) => {
    const date = new Date(`${dateValue}${UTC_MIDNIGHT_SUFFIX}`);
    return new Intl.DateTimeFormat("en", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC"
    }).format(date);
  });

  return {
    dir: {
      input: "src",
      output: "_site"
    }
  };
};
