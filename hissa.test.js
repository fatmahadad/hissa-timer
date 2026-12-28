'use strict';

const test = require('node:test');
const assert = require('node:assert');
const Hissa = require('./hissa');

const at = new Date(2026, 11, 28, 18, 0, 0); // Monday 28 December 2026, local time

function session(subject, minutes, when) {
  return Hissa.makeSession(subject, minutes * 60, when, subject + minutes);
}

test('the clock reads like a clock', () => {
  assert.strictEqual(Hissa.formatClock(0), '00:00');
  assert.strictEqual(Hissa.formatClock(59), '00:59');
  assert.strictEqual(Hissa.formatClock(1500), '25:00');
  assert.strictEqual(Hissa.formatClock(3900), '1:05:00');
  assert.strictEqual(Hissa.formatClock(-5), '00:00');
});

test('durations are said the way a person says them', () => {
  assert.strictEqual(Hissa.formatMinutes(25), '25 دقيقة');
  assert.strictEqual(Hissa.formatMinutes(60), '1 ساعة');
  assert.strictEqual(Hissa.formatMinutes(95), '1 س 35 د');
});

test('a day is the local day, not the UTC one', () => {
  assert.strictEqual(Hissa.dayKey(new Date(2026, 0, 5, 23, 30)), '2026-01-05');
  assert.strictEqual(Hissa.dayKey(new Date(2026, 0, 6, 0, 30)), '2026-01-06');
});

test('today is counted separately from the whole history', () => {
  const sessions = [
    session('Flutter', 25, new Date(2026, 11, 28, 10, 0)),
    session('Flutter', 50, new Date(2026, 11, 28, 15, 0)),
    session('شبكات', 30, new Date(2026, 11, 27, 20, 0))
  ];
  const report = Hissa.summarize(sessions, at);
  assert.strictEqual(report.todayMinutes, 75);
  assert.strictEqual(report.todayCount, 2);
  assert.strictEqual(report.totalMinutes, 105);
  assert.strictEqual(report.subjects[0].subject, 'Flutter');
  assert.strictEqual(report.subjects[0].minutes, 75);
});

test('the last seven days always end today', () => {
  const sessions = [
    session('Flutter', 25, new Date(2026, 11, 28, 10, 0)),
    session('قواعد بيانات', 40, new Date(2026, 11, 22, 10, 0))
  ];
  const report = Hissa.summarize(sessions, at);
  assert.strictEqual(report.days.length, 7);
  assert.strictEqual(report.days[6].key, '2026-12-28');
  assert.strictEqual(report.days[6].minutes, 25);
  assert.strictEqual(report.days[0].key, '2026-12-22');
  assert.strictEqual(report.days[0].minutes, 40);
  assert.strictEqual(report.days[1].minutes, 0);
});

test('a streak counts back from today, and survives a quiet today', () => {
  const sessions = [
    session('أ', 10, new Date(2026, 11, 26, 9, 0)),
    session('ب', 10, new Date(2026, 11, 27, 9, 0)),
    session('ج', 10, new Date(2026, 11, 28, 9, 0))
  ];
  assert.strictEqual(Hissa.streakDays(sessions, at), 3);
  const quietToday = sessions.slice(0, 2);
  assert.strictEqual(Hissa.streakDays(quietToday, at), 2);
  assert.strictEqual(Hissa.streakDays([], at), 0);
});

test('a subject with no name still lands somewhere', () => {
  const s = Hissa.makeSession('   ', 60, at, 'x');
  assert.strictEqual(s.subject, 'بدون مادة');
  assert.strictEqual(s.seconds, 60);
});

test('the export is a CSV a spreadsheet opens', () => {
  const csv = Hissa.toCsv([Hissa.makeSession('Flutter, UI', 25 * 60, new Date(2026, 11, 28, 9, 5), 'a')]);
  const lines = csv.split('\n');
  assert.strictEqual(lines[0], 'المادة,المدة بالدقائق,التاريخ والوقت');
  assert.ok(lines[1].startsWith('"Flutter, UI",25,2026-12-28 09:05'));
});

test('minutes stay inside what a session can be', () => {
  assert.strictEqual(Hissa.clampMinutes(25), 25);
  assert.strictEqual(Hissa.clampMinutes(0), 1);
  assert.strictEqual(Hissa.clampMinutes(999), 240);
  assert.strictEqual(Hissa.clampMinutes('x'), 25);
});
