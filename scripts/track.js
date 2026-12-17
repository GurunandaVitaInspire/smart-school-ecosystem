// Student login and play tracking, added by build.mjs to the landing page and every student app.
// Results are saved on the device first and sent to the Google Sheet in the background (google-sheet/Code.gs),
// so a game never waits for the network. With no sheet link (__SHEET_URL__ empty) nothing here runs.
//
// Games use one shared scale, whatever points they show on screen:
//   var run = ssGame.start('Ions', 'Learn', 14);   // game, mode, number of questions (0 = no fixed end)
//   run.answer(1);                                 // right first time
//   run.answer(0.5, 'Na+');                        // corrected by the student, without being shown the answer
//   run.answer(0, 'Na+');                          // wrong, timed out, skipped or answer shown
//   run.finish();  run.quit();                     // only the first of these counts
(function () {
  var SHEET = '__SHEET_URL__', APP = '__APP__';
  if (!SHEET) return;
  var ME = 'ss.student', QUEUE = 'ss.queue', OPEN = 'ss.open';
  var IDLE = 3 * 60e3, BATCH = 40;
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function post(data) { // a plain string body keeps this a "simple" request: Apps Script cannot answer a CORS preflight
    return fetch(SHEET, { method: 'POST', body: JSON.stringify(data), keepalive: true }).then(function (r) { return r.json(); });
  }

  var me = read(ME);
  window.ssStudent = {
    me: me,
    // action: 'signup' or 'login'
    enter: function (action, fields) { // fields: school, cls, section, roll, password, and name for signup
      return post(Object.assign({ action: action }, fields)).then(function (res) {
        if (res.ok && !write(ME, res.me)) return { ok: false, error: 'This browser is blocking storage. Turn off private mode and try again.' };
        return res;
      });
    },
    schools: function () { return fetch(SHEET).then(function (r) { return r.json(); }).then(function (res) { return res.schools || []; }); },
    logout: function () { write(ME, null); }
  };
  // a page restored by the Back button would carry on as the old student, with its games already closed
  addEventListener('pageshow', function (e) { // the landing page has no game: it reloads only if someone else logged in meanwhile
    if (e.persisted && (APP || JSON.stringify(read(ME)) !== JSON.stringify(me))) location.reload();
  });
  if (APP && !me) { location.replace('/#student'); return; }

  /* ---------- sending ---------- */
  var sending = false;
  function push(row) {
    if (!me) return;
    row.id = row.id || uid(); row.at = Date.now(); row.me = me; row.app = APP;
    write(QUEUE, (read(QUEUE) || []).concat(row).slice(-1000));
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 9); }
  function flush(force) {
    var rows = (read(QUEUE) || []).slice(0, BATCH), more = false;
    if (!rows.length || (sending && force !== true) || navigator.onLine === false) return;
    sending = true;
    post({ action: 'save', sent: Date.now(), rows: rows }).then(function (res) {
      if (!res.ok) return; // sheet busy: the rows stay and go out again later; the sheet skips ids it already has
      var sent = rows.map(function (r) { return r.id; });
      var left = (read(QUEUE) || []).filter(function (r) { return sent.indexOf(r.id) < 0; });
      write(QUEUE, left); more = left.length > 0;
      // the sheet no longer accepts this login (account or class removed): ask the student to log in again
      if (me && (res.unknown || []).indexOf(String(me.token)) >= 0) write(ME, null);
    }).catch(function () {}).then(function () { sending = false; if (more) flush(); });
  }
  setInterval(flush, 45e3 + Math.random() * 30e3); // spread out, so a whole class does not retry together
  addEventListener('online', flush);

  /* ---------- time on screen ---------- */
  // counts only while the page is visible and was touched in the last 3 minutes
  var runs = [], visit = 0, last = Date.now(), touched = last, shown = !document.hidden;
  function tick() {
    var now = Date.now();
    if (shown && now - touched < IDLE) {
      var d = Math.min(now - last, 10e3); // a sleeping phone must not add hours
      visit += d;
      runs.forEach(function (r) { if (!r.paused) r.ms += d; });
    }
    last = now;
  }
  setInterval(tick, 5000);
  ['pointerdown', 'pointermove', 'keydown', 'scroll'].forEach(function (n) {
    addEventListener(n, function () { touched = Date.now(); }, { passive: true, capture: true });
  });
  function saveVisit() {
    if (APP && visit >= 5000) { push({ type: 'time', sec: Math.round(visit / 1000) }); visit = 0; }
  }
  document.addEventListener('visibilitychange', function () {
    tick(); shown = !document.hidden;
    if (shown) return write(OPEN, null);
    saveVisit();
    // a phone may close a hidden page without warning: keep unfinished games so the next visit can report them
    var open = runs.map(function (r) { return r.row('Quit'); }).filter(Boolean);
    if (open.length) write(OPEN, { at: Date.now(), me: me, app: APP, rows: open });
    flush();
  });
  addEventListener('pagehide', function () {
    tick(); saveVisit();
    runs.slice().forEach(function (r) { r.end('Quit'); });
    write(OPEN, null);
    flush(true);
  });
  var lost = read(OPEN);
  if (lost && Date.now() - lost.at > 30 * 60e3) { // long enough that its page is gone, not just in another tab
    write(OPEN, null);
    write(QUEUE, (read(QUEUE) || []).concat(lost.rows.map(function (r) { r.at = lost.at; r.me = lost.me; r.app = lost.app; return r; })));
  }

  /* ---------- games ---------- */
  function clean(html) { // question text for the "Missed" column
    var d = new DOMParser().parseFromString(String(html || '').replace(/<sup>/g, '^'), 'text/html');
    return d.body.textContent.replace(/\|/g, '/').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  window.ssGame = {
    start: function (game, mode, total) {
      tick();
      var n = 0, sum = 0, first = 0, missed = [], id = uid();
      var run = {
        ms: 0, paused: false,
        row: function (status) {
          if (!total) { if (!n) return null; status = 'Finished'; } // no fixed end: leaving is how it ends
          else if (status === 'Quit' && !n && run.ms < 5000) return null; // opened by mistake
          var of = status === 'Finished' ? total || n : n; // questions never reached (out of lives) count as wrong
          return { id: id, type: 'game', game: clean(game), mode: mode, status: status, questions: total || n, answered: n, first: first,
            accuracy: of ? Math.round(sum / of * 100) : null, sec: Math.round(run.ms / 1000), missed: missed.join(' | ').slice(0, 500) };
        },
        end: function (status) {
          var i = runs.indexOf(run); if (i < 0) return;
          tick(); runs.splice(i, 1);
          var row = run.row(status); if (row) push(row);
        },
        // right: only for drawing and placing games, where "close enough" is below 100%
        answer: function (credit, label, right) {
          if (runs.indexOf(run) < 0) return;
          n++; sum += credit;
          if (right === undefined ? credit >= 1 : right) first++;
          else { label = clean(label); if (label) missed.push(label); }
        },
        finish: function () { run.end('Finished'); flush(); },
        quit: function () { run.end('Quit'); flush(); },
        pause: function (p) { tick(); run.paused = p; }
      };
      runs.push(run);
      return run;
    }
  };
  addEventListener('load', flush); // the game's own files come first
})();
