/** @OnlyCurrentDoc Google then asks for access to this one sheet, not to every sheet in the account. */
// Smart School: saves student logins and game results in this Google Sheet.
// Setup steps are in README.md next to this file.

const TIME_ZONE = 'Asia/Kolkata';
const HEADERS = {
  Schools: ['School', 'Show in list'],
  Classes: ['School', 'Class', 'Section', 'Number of students'],
  Accounts: ['Created', 'School', 'Class', 'Section', 'Roll No', 'Student name', 'Last login', 'Salt', 'Password code'],
  Settings: ['Setting', 'Value'],
  Results: ['Date and time', 'School', 'Class', 'Section', 'Roll No', 'App', 'Game', 'Mode', 'Status', 'Questions', 'Answered', 'Right first time', 'Accuracy %', 'Seconds', 'Missed', 'ID'],
  Time: ['Date and time', 'School', 'Class', 'Section', 'Roll No', 'App', 'Seconds', 'ID'],
  'Student report': ['School', 'Class', 'Section', 'Roll No', 'Minutes', 'Days active', 'Last active', 'Games finished', 'Games quit', 'Average accuracy %', 'Perfect games', 'Fails', 'Tried again after a fail', 'Improvement (best - first)', 'Strongest app', 'Weakest app', 'Pattern'],
  'Game report': ['App', 'Game', 'Students', 'Finished', 'Quit', 'Quit %', 'Average accuracy %', 'Fail %', 'Perfect on first play %', 'Average minutes', 'Level'],
  'Class report': ['School', 'Class', 'Section', 'Students in class', 'Active in last 7 days', 'Minutes per active student (7 days)', 'Games finished (7 days)', 'Average accuracy % (7 days)'],
  'Missed report': ['School', 'Class', 'Section', 'App', 'Game', 'Question', 'Times missed'],
};
const DEFAULT_SETTINGS = [['Fail below %', 35], ['Good from %', 60]];
const FIRST_ROWS = { Schools: [['ZPHS Gurajanapalli', 'Yes']], Settings: DEFAULT_SETTINGS };

/** Run this once. Running it again is safe: it never deletes results. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TIME_ZONE);
  Object.keys(HEADERS).forEach((name) => {
    let sh = ss.getSheetByName(name);
    if (sh) {
      if (sh.getRange(1, 1, 1, HEADERS[name].length).getValues()[0].join('|') === HEADERS[name].join('|')) return;
      // a tab from an older version of this script: its columns are in other places
      if (sh.getLastRow() > 1 && !/report$/.test(name)) throw new Error('The "' + name + '" tab has data in an older layout. Rename that tab to "' + name + ' old", then run setup again.');
      sh.clear();
    } else sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
    const first = FIRST_ROWS[name];
    if (first) sh.getRange(2, 1, first.length, first[0].length).setValues(first);
  });
  ScriptApp.getProjectTriggers().forEach((t) => { if (t.getHandlerFunction() === 'refreshReports') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('refreshReports').timeBased().everyHours(1).create();
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Smart School').addItem('Refresh reports now', 'refreshReports').addToUi();
}

/* ---------- requests from the app ---------- */

/** Opened by the login page to fill its school list. */
function doGet() {
  const schools = rowsOf('Schools').filter((r) => schoolKey(r[0]) && norm(r[1]) !== 'NO').map((r) => String(r[0]).trim());
  return reply({ ok: true, message: 'Smart School sheet is working', schools: schools });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.action === 'signup') return reply(signup(data));
    if (data.action === 'login') return reply(login(data));
    if (data.action === 'save') return reply(save(data));
    return reply({ ok: false, error: 'Unknown request' });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'The sheet is busy. Please try again.' });
  }
}
function reply(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

const norm = (v) => String(v == null ? '' : v).trim().toUpperCase();
function rowsOf(name) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  return sh ? sh.getDataRange().getValues().slice(1) : []; // one call: each call to the sheet makes the student wait
}

/** "Z.P.H.S. gurajanapalli" and "ZPHS Gurajanapalli" are one school: only letters and numbers count. */
const schoolKey = (v) => norm(v).replace(/[^\p{L}\p{M}\p{N}]/gu, '');

/** The student as written in the sheet, or an error the student can act on. isNew: the school is not in the Schools tab yet. */
function findStudent(who, schools, classes) {
  const typed = String(who.school == null ? '' : who.school).replace(/\s+/g, ' ').trim(), key = schoolKey(typed);
  const listed = schools.find((r) => key && schoolKey(r[0]) === key);
  // \u200c and \u200d are invisible joiners used in Telugu words
  if (!listed && (key.length < 3 || typed.length > 80 || !/^[\p{L}\p{M}\p{N}\u200c\u200d .,'’&()\/-]+$/u.test(typed))) return { error: 'Choose your school, or write its full name.' };
  const school = listed ? String(listed[0]).trim() : typed, isNew = !listed;
  const roll = /^\d{1,4}$/.test(norm(who.roll)) ? Number(norm(who.roll)) : 0;
  const ours = classes.filter((r) => schoolKey(r[0]) === key && norm(r[1]));
  if (!ours.length) { // a school with no lines in the Classes tab: accept any sensible class
    if (!/^([1-9]|1[0-2])$/.test(norm(who.cls))) return { error: 'Write the class as a number from 1 to 12.' };
    if (!/^[\p{L}\p{M}\p{N}]{1,10}$/u.test(norm(who.section))) return { error: 'Write the section in letters or numbers, like A.' };
    if (roll < 1) return { error: 'Write the roll number in numbers, like 23.' };
    return { isNew: isNew, me: { school: school, cls: norm(who.cls), section: norm(who.section), roll: roll } };
  }
  const c = ours.find((r) => norm(r[1]) === norm(who.cls) && norm(r[2]) === norm(who.section));
  if (!c) return { error: 'This class and section is not in the list. Check it, or ask your teacher.' };
  if (roll < 1 || roll > Number(c[3])) return { error: 'This roll number is not in the list. Check it, or ask your teacher.' };
  return { isNew: isNew, me: { school: school, cls: norm(c[1]), section: norm(c[2]), roll: roll } };
}

/* ---------- accounts ---------- */
// Passwords are never stored: only a code made from the password, a random salt and a secret kept outside the sheet.
// Forgot the password: the teacher deletes the student's line in the Accounts tab and the student signs up again.

const MIN_PASSWORD = 6, MAX_TRIES = 5, LOCK_MINUTES = 10;

function secret() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('secret')) props.setProperty('secret', Utilities.getUuid() + Utilities.getUuid());
  return props.getProperty('secret');
}
function sign(s) { return Utilities.base64Encode(Utilities.computeHmacSha256Signature(s, secret(), Utilities.Charset.UTF_8)); }
const keyOf = (me) => [schoolKey(me.school), me.cls, me.section, me.roll].join('|');
const passwordCode = (salt, password) => sign('password|' + salt + '|' + password);
/** Proves to save() that this device logged in. A new account has a new salt, so old devices must log in again. */
const tokenOf = (me, salt) => sign('token|' + keyOf(me) + '|' + salt);

/** key -> { salt, code, row } */
function accounts() {
  return new Map(rowsOf('Accounts').map((r, i) => [keyOf({ school: r[1], cls: norm(r[2]), section: norm(r[3]), roll: Number(r[4]) }), { salt: String(r[7]), code: String(r[8]), row: i + 2 }]));
}

function signup(data) {
  const password = String(data.password || ''), name = String(data.name || '').replace(/\s+/g, ' ').trim();
  if (!name) return { ok: false, error: 'Write your name.' };
  if (password.length < MIN_PASSWORD || password.length > 100) return { ok: false, error: 'The password needs at least ' + MIN_PASSWORD + ' letters or numbers.' };
  const salt = Utilities.getUuid(), now = new Date(), lock = LockService.getScriptLock();
  lock.waitLock(20000); // two students must not create the same account, or add the same school, at once
  let me;
  try {
    const found = findStudent(data, rowsOf('Schools'), rowsOf('Classes'));
    me = found.me;
    if (!me) return { ok: false, error: found.error };
    if (accounts().has(keyOf(me))) return { ok: false, error: 'This roll number already has an account. Log in, or ask your teacher if it was not you.' };
    if (found.isNew) {
      const list = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Schools');
      list.getRange(list.getLastRow() + 1, 1, 1, 2).setValues([[text(me.school), 'Yes']]);
    }
    append('Accounts', [[now, text(me.school), text(me.cls), text(me.section), me.roll, text(name, 60), now, text(salt), text(passwordCode(salt, password))]]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return { ok: true, me: Object.assign(me, { token: tokenOf(me, salt) }) };
}

function login(data) {
  const found = findStudent(data, rowsOf('Schools'), rowsOf('Classes')), me = found.me;
  if (!me) return { ok: false, error: found.error };
  const account = accounts().get(keyOf(me));
  if (!account) return { ok: false, error: 'No account yet for this roll number in this school. Create one first.' };
  // the link is public, so stop anyone from guessing a password again and again
  const cache = CacheService.getScriptCache(), key = 'tries|' + keyOf(me), tries = Number(cache.get(key)) || 0;
  if (tries >= MAX_TRIES) return { ok: false, error: 'Too many wrong passwords. Wait ' + LOCK_MINUTES + ' minutes and try again.' };
  if (passwordCode(account.salt, String(data.password || '')) !== account.code) {
    cache.put(key, String(tries + 1), LOCK_MINUTES * 60);
    return { ok: false, error: 'Wrong password. If you forgot it, ask your teacher.' };
  }
  cache.remove(key);
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Accounts').getRange(account.row, HEADERS.Accounts.indexOf('Last login') + 1).setValue(new Date());
  return { ok: true, me: Object.assign(me, { token: tokenOf(me, account.salt) }) };
}

function save(data) {
  const schools = rowsOf('Schools'), classes = rowsOf('Classes'), known = accounts(), now = Date.now(), games = [], times = [], unknown = [];
  const checked = {}; // one batch is nearly always one student: check each login once
  const isLoggedIn = (me, token) => {
    const k = keyOf(me) + '|' + token, account = known.get(keyOf(me));
    if (!(k in checked)) checked[k] = !!account && tokenOf(me, account.salt) === token;
    return checked[k];
  };
  (Array.isArray(data.rows) ? data.rows : []).slice(0, 50).forEach((r) => {
    const who = r.me || {}, me = findStudent(who, schools, classes).me;
    if (!me || !isLoggedIn(me, who.token)) { unknown.push(String(who.token)); return; }
    // the age of the row, not the phone's clock, gives the time: phone clocks can be wrong
    const start = [new Date(now - Math.max(0, num(data.sent) - num(r.at))), text(me.school), text(me.cls), text(me.section), me.roll, text(r.app)];
    const id = text(r.id, 40);
    if (r.type === 'time') times.push(start.concat([num(r.sec, 86400), id]));
    else if (r.type === 'game') games.push(start.concat([text(r.game), text(r.mode), r.status === 'Quit' ? 'Quit' : 'Finished', num(r.questions, 1000), num(r.answered, 1000), num(r.first, 1000),
      r.accuracy == null ? '' : num(r.accuracy, 100), num(r.sec, 86400), text(r.missed, 500), id]));
  });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // throws when the sheet is too busy: the app keeps the rows and sends them again
  try {
    append('Results', games);
    append('Time', times);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  return { ok: true, unknown: unknown };
}

function num(v, max) { const n = Math.round(Number(v)); return isFinite(n) ? Math.min(Math.max(n, 0), max || Infinity) : 0; }
// The leading quote keeps Sheets from turning "3/4" into a date or running "=..." as a formula. It is not shown.
function text(v, max) { const s = String(v == null ? '' : v).slice(0, max || 100); return !s || /^[A-Za-z]/.test(s) ? s : "'" + s; }

/** Adds rows, skipping any the sheet already has (the app sends again when a reply gets lost). */
function append(name, rows) {
  if (!rows.length) return;
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name), cols = HEADERS[name].length, end = sh.getLastRow();
  // shortcut: checks the newest 5,000 rows only, check all of them if repeats ever show up
  const from = Math.max(2, end - 4999);
  const seen = new Set(end > 1 ? sh.getRange(from, cols, end - from + 1, 1).getValues().map((r) => String(r[0])) : []);
  const fresh = rows.filter((r) => { const id = String(r[cols - 1]).replace(/^'/, ''); return !seen.has(id) && seen.add(id); });
  if (!fresh.length) return;
  const short = end + fresh.length - sh.getMaxRows();
  if (short > 0) sh.insertRowsAfter(sh.getMaxRows(), short + 500);
  sh.getRange(end + 1, 1, fresh.length, cols).setValues(fresh);
  sh.getRange(end + 1, 1, fresh.length, 1).setNumberFormat('dd mmm yyyy, h:mm am/pm');
}

/* ---------- reports ---------- */

function refreshReports() {
  const settings = {};
  rowsOf('Settings').forEach((r) => { settings[r[0]] = r[1]; });
  const limit = ([name, normal]) => (settings[name] === '' || isNaN(settings[name]) ? normal : Number(settings[name]));
  const day = (d) => Utilities.formatDate(d, TIME_ZONE, 'yyyy-MM-dd');
  const reports = buildReports(rowsOf('Classes'), rowsOf('Results'), rowsOf('Time'), limit(DEFAULT_SETTINGS[0]), limit(DEFAULT_SETTINGS[1]), day, new Date());
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(reports).forEach((name) => {
    const sh = ss.getSheetByName(name), rows = reports[name];
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).clearContent();
    const short = rows.length + 1 - sh.getMaxRows();
    if (short > 0) sh.insertRowsAfter(sh.getMaxRows(), short);
    if (rows.length) sh.getRange(2, 1, rows.length, HEADERS[name].length).setValues(rows.map((r) => r.map((v) => (typeof v === 'string' ? text(v, 200) : v))));
  });
}

/** Works out every report from the raw rows. No Google calls, so it can be tested (google-sheet/test.mjs). */
function buildReports(classes, results, times, failBelow, goodFrom, day, now) {
  const avg = (a) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : '');
  const pct = (part, all) => (all ? Math.round((part / all) * 100) : '');
  const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const group = (list, key) => { const m = new Map(); list.forEach((x) => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };
  const order = (a, b) => String(a).localeCompare(String(b), 'en', { numeric: true });
  const byFirst = (n) => (a, b) => { for (let i = 0; i < n; i++) { const c = order(a[i], b[i]); if (c) return c; } return 0; };

  const plays = results.filter((r) => r[0] instanceof Date).map((r) => ({
    at: r[0], school: String(r[1]), cls: String(r[2]), section: String(r[3]), roll: r[4], app: r[5], game: r[6], done: r[8] === 'Finished',
    answered: r[10], acc: r[12], sec: r[13], missed: String(r[14]).split(' | ').filter(Boolean),
  })).sort((a, b) => a.at - b.at);
  const visits = times.filter((r) => r[0] instanceof Date).map((r) => ({ at: r[0], school: String(r[1]), cls: String(r[2]), section: String(r[3]), roll: r[4], sec: r[6] }));
  const room = (x) => [schoolKey(x.school), norm(x.cls), norm(x.section)].join('|'), who = (x) => room(x) + '|' + x.roll, what = (p) => p.app + '|' + p.game;
  const done = plays.filter((p) => p.done);
  const failed = (p) => p.acc < failBelow;

  // normal seconds per question for each game, so a slow game does not make every student look slow
  const pace = (p) => p.sec / Math.max(1, p.answered), usual = new Map();
  group(done, what).forEach((list, k) => usual.set(k, median(list.map(pace)) || 1));

  const playsOf = group(plays, who), visitsOf = group(visits, who);
  const students = [...new Set([...playsOf.keys(), ...visitsOf.keys()])].map((k) => {
    const mine = playsOf.get(k) || [], seen = visitsOf.get(k) || [], fin = mine.filter((p) => p.done), all = mine.concat(seen);
    const byGame = [...group(fin, what).values()], again = byGame.filter((g) => g.length > 1);
    const apps = [...group(fin, (p) => p.app)].map(([app, l]) => [app, avg(l.map((p) => p.acc))]).sort((a, b) => b[1] - a[1]);
    const mean = avg(fin.map((p) => p.acc));
    const slow = fin.reduce((s, p) => s + pace(p) / usual.get(what(p)), 0) / fin.length >= 1;
    const pattern = fin.length < 3 ? 'Not enough games yet'
      : mean >= goodFrom ? (slow ? 'Careful worker' : 'Knows it well') : slow ? 'Trying hard, needs help' : 'Probably guessing';
    return [all[0].school, all[0].cls, all[0].section, all[0].roll, Math.round(seen.reduce((s, v) => s + v.sec, 0) / 60), new Set(all.map((x) => day(x.at))).size,
      day(new Date(Math.max(...all.map((x) => x.at.getTime())))), fin.length, mine.length - fin.length, mean, fin.filter((p) => p.acc === 100).length, fin.filter(failed).length,
      byGame.reduce((n, g) => n + g.filter((p, i) => failed(p) && i < g.length - 1).length, 0),
      avg(again.map((g) => Math.max(...g.map((p) => p.acc)) - g[0].acc)),
      apps.length ? apps[0][0] : '', apps.length > 1 ? apps[apps.length - 1][0] : '', pattern];
  }).sort(byFirst(4));

  const games = [...group(plays, what).values()].map((list) => {
    const fin = list.filter((p) => p.done), firsts = [...group(fin, who).values()].map((l) => l[0]);
    const quit = pct(list.length - fin.length, list.length), fail = pct(fin.filter(failed).length, fin.length), perfect = pct(firsts.filter((p) => p.acc === 100).length, firsts.length);
    const level = list.length < 5 ? 'Not enough games yet' : fail >= 40 || quit >= 40 ? 'Too hard' : perfect >= 80 ? 'Too easy' : 'OK';
    return [list[0].app, list[0].game, new Set(list.map(who)).size, fin.length, list.length - fin.length, quit, avg(fin.map((p) => p.acc)), fail, perfect,
      fin.length ? Math.round(fin.reduce((s, p) => s + p.sec, 0) / fin.length / 6) / 10 : '', level];
  }).sort(byFirst(2));

  const week = (x) => now - x.at < 7 * 86400e3;
  // every class in the Classes tab, and every other class that has played
  const rooms = new Map(classes.filter((c) => schoolKey(c[0]) && norm(c[1])).map((c) => ({ school: String(c[0]), cls: String(c[1]), section: String(c[2]), size: c[3] })).map((c) => [room(c), c]));
  plays.concat(visits).forEach((x) => { if (!rooms.has(room(x))) rooms.set(room(x), { school: x.school, cls: x.cls, section: x.section, size: '' }); });
  const classRows = [...rooms].map(([k, c]) => {
    const mine = (x) => room(x) === k && week(x);
    const p = done.filter(mine), v = visits.filter(mine), active = new Set(plays.filter(mine).concat(v).map(who)).size;
    return [c.school, c.cls, c.section, c.size, active, active ? Math.round(v.reduce((s, x) => s + x.sec, 0) / 60 / active) : 0, p.length, avg(p.map((x) => x.acc))];
  }).sort(byFirst(3));

  const missed = [...group(plays.flatMap((p) => p.missed.map((q) => [p.school, p.cls, p.section, p.app, p.game, q])), (r) => r.join('|')).values()]
    .map((l) => l[0].concat(l.length)).sort((a, b) => b[6] - a[6]).slice(0, 1000);

  return { 'Student report': students, 'Game report': games, 'Class report': classRows, 'Missed report': missed };
}
