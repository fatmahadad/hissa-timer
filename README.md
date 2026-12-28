# Hissa — حصة

![hissa-timer screenshot](hissa-screenshot.png)

A study timer that keeps the record. Start a session on a subject, and the app saves every finished session, then tells you the minutes today, the days in a row, the last seven days and which subject has taken the most of your time.

- **Tech:** HTML, CSS, JavaScript, Electron (localStorage for the log, Web Audio for the end-of-session chime)
- **Live demo:** https://fatmahadad.github.io/hissa-timer/
- **Code:** this repository
- **Tests:** `npm test` (the clock, the day boundary, the weekly report, the streak, the CSV export)

## What it does

- Presets of 25, 45, 50 and 90 minutes, or any length up to 240.
- The clock is worked out from the end time, so a slow tick or a minimised window does not lose seconds.
- A session is saved when the time is up; ending early saves what actually passed, and anything under five minutes asks first.
- Today's minutes and session count, the streak of days with at least one session, the last seven days as bars, and a per-subject breakdown.
- Export the whole log as CSV (with a BOM, so Excel opens the Arabic correctly), or clear it.
- Everything stays on the machine; there is no account and no network call.

## Run it

```bash
npm install
npm start
```

Built by Fatma Hadad as a portfolio project. The demo above is the app itself, running in the browser.
