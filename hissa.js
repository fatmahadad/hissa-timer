(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Hissa = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function pad(n) { return String(n).padStart(2, '0'); }

  function formatClock(totalSeconds) {
    var seconds = Math.max(0, Math.round(Number(totalSeconds) || 0));
    var h = Math.floor(seconds / 3600);
    var m = Math.floor((seconds % 3600) / 60);
    var s = seconds % 60;
    if (h > 0) return h + ':' + pad(m) + ':' + pad(s);
    return pad(m) + ':' + pad(s);
  }

  function formatMinutes(minutes) {
    var value = Math.max(0, Math.round(Number(minutes) || 0));
    if (value < 60) return value + ' دقيقة';
    var h = Math.floor(value / 60);
    var m = value % 60;
    return m ? h + ' س ' + m + ' د' : h + ' ساعة';
  }

  // Local calendar day, so a session at 11 pm counts on that day and not the UTC one.
  function dayKey(date) {
    var d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function addDays(date, days) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function makeSession(subject, seconds, endedAt, id) {
    var name = String(subject || '').trim() || 'بدون مادة';
    return {
      id: id || String(Date.now()) + '-' + Math.random().toString(36).slice(2, 7),
      subject: name,
      seconds: Math.max(0, Math.round(Number(seconds) || 0)),
      endedAt: new Date(endedAt || Date.now()).toISOString()
    };
  }

  function totalSeconds(sessions) {
    return (sessions || []).reduce(function (sum, s) { return sum + (Number(s.seconds) || 0); }, 0);
  }

  function summarize(sessions, now) {
    var at = now instanceof Date ? now : new Date(now || Date.now());
    var today = dayKey(at);
    var list = sessions || [];
    var todaySessions = list.filter(function (s) { return dayKey(s.endedAt) === today; });
    var bySubject = {};
    list.forEach(function (s) {
      var name = s.subject || 'بدون مادة';
      bySubject[name] = (bySubject[name] || 0) + (Number(s.seconds) || 0);
    });
    var subjects = Object.keys(bySubject).map(function (name) {
      return { subject: name, seconds: bySubject[name], minutes: Math.round(bySubject[name] / 60) };
    }).sort(function (a, b) { return b.seconds - a.seconds; });

    var days = [];
    for (var i = 6; i >= 0; i -= 1) {
      var day = addDays(at, -i);
      var key = dayKey(day);
      var seconds = list
        .filter(function (s) { return dayKey(s.endedAt) === key; })
        .reduce(function (sum, s) { return sum + (Number(s.seconds) || 0); }, 0);
      days.push({ key: key, label: DAY_NAMES[day.getDay()], seconds: seconds, minutes: Math.round(seconds / 60) });
    }

    return {
      totalSeconds: totalSeconds(list),
      totalMinutes: Math.round(totalSeconds(list) / 60),
      todaySeconds: totalSeconds(todaySessions),
      todayMinutes: Math.round(totalSeconds(todaySessions) / 60),
      todayCount: todaySessions.length,
      subjects: subjects,
      days: days,
      bestDay: days.reduce(function (best, day) { return day.seconds > best.seconds ? day : best; }, days[0])
    };
  }

  // Consecutive days with at least one finished session, counting back from today (or yesterday).
  function streakDays(sessions, now) {
    var at = now instanceof Date ? now : new Date(now || Date.now());
    var keys = {};
    (sessions || []).forEach(function (s) { keys[dayKey(s.endedAt)] = true; });
    var streak = 0;
    var cursor = at;
    if (!keys[dayKey(cursor)]) {
      cursor = addDays(cursor, -1);
      if (!keys[dayKey(cursor)]) return 0;
    }
    while (keys[dayKey(cursor)]) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function toCsv(sessions) {
    var rows = [['المادة', 'المدة بالدقائق', 'التاريخ والوقت']];
    (sessions || []).forEach(function (s) {
      var when = new Date(s.endedAt);
      var stamp = isNaN(when.getTime()) ? '' :
        dayKey(when) + ' ' + pad(when.getHours()) + ':' + pad(when.getMinutes());
      rows.push([s.subject || 'بدون مادة', String(Math.round((Number(s.seconds) || 0) / 60)), stamp]);
    });
    return rows.map(function (row) {
      return row.map(function (cell) {
        return /[",\n]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;
      }).join(',');
    }).join('\n');
  }

  function clampMinutes(value) {
    var n = Number(value);
    if (!Number.isFinite(n)) return 25;
    return Math.min(240, Math.max(1, Math.round(n)));
  }

  return {
    DAY_NAMES: DAY_NAMES,
    formatClock: formatClock,
    formatMinutes: formatMinutes,
    dayKey: dayKey,
    addDays: addDays,
    makeSession: makeSession,
    totalSeconds: totalSeconds,
    summarize: summarize,
    streakDays: streakDays,
    toCsv: toCsv,
    clampMinutes: clampMinutes
  };
});
