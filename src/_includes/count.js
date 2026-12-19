<script>
  // Included by index.njk; runs in the browser to update the reunion countdown.
  const MILLISECONDS_PER_SECOND = 1000;
  const SECONDS_PER_MINUTE = 60;
  const MINUTES_PER_HOUR = 60;
  const HOURS_PER_DAY = 24;
  const MILLISECONDS_PER_MINUTE = MILLISECONDS_PER_SECOND * SECONDS_PER_MINUTE;
  const MILLISECONDS_PER_HOUR = MILLISECONDS_PER_MINUTE * MINUTES_PER_HOUR;
  const MILLISECONDS_PER_DAY = MILLISECONDS_PER_HOUR * HOURS_PER_DAY;
  const COUNTDOWN_FIELD_WIDTH = 2;
  const MIDNIGHT_SUFFIX = "T00:00:00";

  const countdownElement = document.getElementById("countdown");
  const timeZoneOffset = countdownElement.dataset.timeZoneOffset;
  const reunionStartsAt = Date.parse(`${countdownElement.dataset.startDate}${MIDNIGHT_SUFFIX}${timeZoneOffset}`);
  const reunionEndsAt = Date.parse(`${countdownElement.dataset.endDate}${MIDNIGHT_SUFFIX}${timeZoneOffset}`)
    + MILLISECONDS_PER_DAY;

  function tick() {
    const currentTimestamp = Date.now();

    if (currentTimestamp >= reunionEndsAt) {
      countdownElement.textContent = "Reunion week has ended.";
      countdownElement.setAttribute("aria-label", "Reunion week has ended");
      return;
    }

    if (currentTimestamp >= reunionStartsAt) {
      countdownElement.textContent = "Reunion week is underway!";
      countdownElement.setAttribute("aria-label", "Reunion week is underway");
      setTimeout(tick, reunionEndsAt - currentTimestamp);
      return;
    }

    const millisecondsUntilReunion = reunionStartsAt - currentTimestamp;
    const days = Math.floor(millisecondsUntilReunion / MILLISECONDS_PER_DAY);
    const hours = Math.floor(
      (millisecondsUntilReunion % MILLISECONDS_PER_DAY) / MILLISECONDS_PER_HOUR
    );
    const minutes = Math.floor(
      (millisecondsUntilReunion % MILLISECONDS_PER_HOUR) / MILLISECONDS_PER_MINUTE
    );
    const seconds = Math.floor(
      (millisecondsUntilReunion % MILLISECONDS_PER_MINUTE) / MILLISECONDS_PER_SECOND
    );

    countdownElement.textContent = [
      `${days}d`,
      `${String(hours).padStart(COUNTDOWN_FIELD_WIDTH, "0")}h`,
      `${String(minutes).padStart(COUNTDOWN_FIELD_WIDTH, "0")}m`,
      `${String(seconds).padStart(COUNTDOWN_FIELD_WIDTH, "0")}s`
    ].join(" ");
    countdownElement.setAttribute(
      "aria-label",
      `${days} days, ${hours} hours, ${minutes} minutes, and ${seconds} seconds until reunion`
    );
    setTimeout(tick, MILLISECONDS_PER_SECOND);
  }

  tick();
</script>

