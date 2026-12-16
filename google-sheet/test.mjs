// Runs Code.gs against a small in-memory copy of Google Sheets.
//   node google-sheet/test.mjs              checks everything once
//   node google-sheet/test.mjs --serve      pretend sheet on http://localhost:5171 to try the site without Google
//                                           (build with SHEET_URL=http://localhost:5171; GET /rows shows the data)
import assert from 'node:assert/strict';
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import vm from 'node:vm';

function load() {
  const sheets = {};
  const sheet = () => {
    const data = []; let max = 1000;
    return {
      data,
      getDataRange() { return this.getRange(1, 1, Math.max(1, data.length), Math.max(1, ...data.map((r) => r.length))); },
      getLastRow: () => data.length, getLastColumn: () => Math.max(...data.map((r) => r.length)), getMaxRows: () => max,
      insertRowsAfter: (_, n) => { max += n; }, setFrozenRows() {}, clear() { data.length = 0; },
      getRange(row, col, rows = 1, cols = 1) {
        assert(rows > 0 && cols > 0 && row + rows - 1 <= max, 'range outside the sheet');
        const range = {
          getValues: () => Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => data[row - 1 + i]?.[col - 1 + j] ?? '')),
          setValues(v) {
            assert.equal(v.length, rows);
            v.forEach((r, i) => { assert.equal(r.length, cols); data[row - 1 + i] ??= []; r.forEach((x, j) => { data[row - 1 + i][col - 1 + j] = typeof x === 'string' ? x.replace(/^'/, '') : x; }); });
            return range;
          },
          setValue: (v) => range.setValues([[v]]),
          clearContent() { data.length = Math.min(data.length, row - 1); return range; },
          setFontWeight: () => range, setNumberFormat: () => range,
        };
        return range;
      },
    };
  };
  const ss = { getSheetByName: (n) => sheets[n] ?? null, insertSheet: (n) => (sheets[n] = sheet()), setSpreadsheetTimeZone() {} };
  const props = {}, cache = new Map();
  const ctx = vm.createContext({
    console, Date, // the same Date, so "instanceof Date" works on rows made out here
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, flush() {} },
    ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyHours: () => ({ create() {} }) }) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: (t) => ({ setMimeType: () => t }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; } }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: (k) => cache.delete(k) }) },
    Utilities: { Charset: { UTF_8: 'utf8' }, getUuid: randomUUID, base64Encode: (b) => Buffer.from(b).toString('base64'),
      computeHmacSha256Signature: (v, k) => [...createHmac('sha256', k).update(v, 'utf8').digest()], formatDate: (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(d) },
  });
  vm.runInContext(readFileSync(new URL('Code.gs', import.meta.url), 'utf8'), ctx);
  ctx.setup();
  sheets.Classes.data.push(['ZPHS Gurajanapalli', 10, 'A', 45], ['ZPHS Gurajanapalli', 9, 'B', 30]);
  return { sheets, ctx, cache, post: (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === 'string' ? o : JSON.stringify(o) } })) };
}

const { sheets, ctx, cache, post } = load();
if (process.argv[2] === '--serve') {
  createServer((req, res) => {
    let body = '';
    req.on('data', (c) => (body += c)).on('end', () => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      if (req.method === 'GET' && req.url === '/') return res.end(ctx.doGet());
      if (req.method === 'GET') { ctx.refreshReports(); return res.end(JSON.stringify(Object.fromEntries(Object.entries(sheets).map(([k, s]) => [k, s.data])), null, 1)); }
      res.end(JSON.stringify(post(body)));
    });
  }).listen(5171, () => console.log('Pretend sheet on http://localhost:5171'));
} else {
  // accounts
  const ZPHS = 'ZPHS Gurajanapalli';
  const enter = (action, o) => post({ action, school: ZPHS, name: 'Ravi', cls: '10', section: 'A', roll: '23', password: 'మామిడి-1', ...o });
  assert.match(enter('login').error, /No account/);
  assert.match(enter('signup', { password: '12345' }).error, /at least 6/);
  const made = enter('signup', { cls: ' 10 ', section: 'a', roll: '023' });
  assert.deepEqual({ ...made.me, token: '' }, { school: ZPHS, cls: '10', section: 'A', roll: 23, token: '' });
  assert.match(enter('signup', { password: 'another1' }).error, /already has an account/);
  assert.equal(enter('login').me.token, made.me.token, 'a second device gets the same access');
  assert(!JSON.stringify(sheets.Accounts.data).includes('మామిడి'), 'the password itself is not in the sheet');
  for (let i = 0; i < 5; i++) assert.match(enter('login', { password: 'wrong' + i }).error, /Wrong password/);
  assert.match(enter('login').error, /Too many/);
  cache.clear();
  assert.equal(enter('login').ok, true);
  for (const bad of [{ roll: '46' }, { roll: '0' }, { roll: '2.5' }, { roll: '' }, { section: 'C' }, { cls: '' }, { name: ' ' }, { school: '' }, { school: 'ab' }, { school: '<b>School</b>' }])
    assert.equal(enter('signup', bad).ok, false, JSON.stringify(bad));
  assert.equal(post('not json').ok, false);

  // schools: same class and roll number in another school is another student; spelling differences are not another school
  const schools = () => JSON.parse(ctx.doGet()).schools;
  assert.deepEqual(schools(), [ZPHS]);
  const KGBV = { school: ' KGBV  Kakinada ' };
  assert.match(enter('login', KGBV).error, /No account/);
  assert.deepEqual(schools(), [ZPHS], 'only creating an account adds a school');
  const other = enter('signup', { ...KGBV, password: 'other-1' }).me;
  assert.equal(other.school, 'KGBV Kakinada'); assert.notEqual(other.token, made.me.token);
  assert.equal(enter('login', { school: 'k.g.b.v. kakinada', password: 'other-1' }).me.token, other.token);
  assert.match(enter('login', KGBV).error, /Wrong password/, 'the first school\'s password does not open the second');
  assert.match(enter('signup', { school: 'z.p.h.s gurajanapalli' }).error, /already has an account/);
  for (const bad of [{ cls: 'X' }, { cls: '13' }, { section: '|' }, { roll: '0' }]) assert.equal(enter('signup', { ...KGBV, ...bad }).ok, false, JSON.stringify(bad));
  assert.equal(enter('signup', { school: 'జిల్లా పరిషత్ పాఠశాల', roll: 5 }).ok, true);
  assert.equal(schools().length, 3);
  sheets.Schools.data[2][1] = 'no';
  assert.equal(schools().length, 2); assert.equal(enter('login', { ...KGBV, password: 'other-1' }).ok, true, 'a hidden school can still log in');

  // save: clock age, repeats, unknown students, unsafe text
  const tokens = Object.fromEntries([1, 2, 3, 4].map((roll) => [roll, enter('signup', { roll }).me.token]));
  const me = (roll) => ({ school: ZPHS, cls: '10', section: 'A', roll, token: tokens[roll] ?? 'none' });
  let n = 0;
  const game = (o) => ({ id: 'r' + n++, type: 'game', at: 1000, me: me(1), app: 'Maths', game: 'Integer Frog', mode: 'Learn', status: 'Finished', questions: 5, answered: 5, first: 5, accuracy: 100, sec: 60, missed: '', ...o });
  const save = (...rows) => post({ action: 'save', sent: 61_000, rows });
  const a = game({ missed: '=1+1 | 3/4', accuracy: 20 });
  assert.deepEqual(save(a, a, game({ me: me(99) }), game({ me: { ...me(2), token: 'forged' } })), { ok: true, unknown: ['none', 'forged'] });
  assert.deepEqual(save(game({ me: { ...me(1), school: other.school } })).unknown, [tokens[1]], 'a login works for its own school only');
  save(a);
  const R = sheets.Results.data;
  assert.equal(R.length, 2, 'a repeated row is stored once');
  assert.equal(Math.round((Date.now() - R[1][0]) / 1000), 60);
  assert.equal(ctx.text('=1+1'), "'=1+1"); assert.equal(ctx.text('3/4'), "'3/4"); assert.equal(ctx.text('Na+'), 'Na+');

  // reports: student 1 fails, tries again and reaches 100; student 2 is fast and wrong; student 3 slow and wrong
  save(game({ accuracy: 100, at: 2000 }), game({ game: 'Pizza Fractions', app: 'Maths' }), game({ status: 'Quit', answered: 2, accuracy: 50 }),
    { id: 't1', type: 'time', at: 1000, me: me(1), app: 'Maths', sec: 600 },
    ...[1, 2, 3].flatMap(() => [game({ me: me(2), accuracy: 10, sec: 10 }), game({ me: me(3), accuracy: 10, sec: 300 })]),
    game({ me: me(4), accuracy: null, status: 'Quit', answered: 0 }));
  ctx.refreshReports(); ctx.refreshReports();
  const report = (name) => sheets[name].data.slice(1).map((r) => Object.fromEntries(sheets[name].data[0].map((h, i) => [h, r[i]])));
  const [s1, s2, s3, s4] = report('Student report');
  assert.equal(report('Student report').length, 4);
  assert.deepEqual([s1.Minutes, s1['Games finished'], s1['Games quit'], s1['Perfect games'], s1.Fails, s1['Tried again after a fail'], s1['Improvement (best - first)']], [10, 3, 1, 2, 1, 1, 80]);
  assert.equal(s1['Average accuracy %'], 73);
  assert.equal(s2.Pattern, 'Probably guessing'); assert.equal(s3.Pattern, 'Trying hard, needs help'); assert.equal(s4.Pattern, 'Not enough games yet');
  const frog = report('Game report').find((g) => g.Game === 'Integer Frog');
  assert.deepEqual([frog.Students, frog.Finished, frog.Quit, frog['Fail %'], frog.Level], [4, 8, 2, 88, 'Too hard']);
  assert.deepEqual(report('Class report').map((c) => [c.Class, c['Active in last 7 days']]), [['9', 0], ['10', 4]]);
  save(game({ me: other, accuracy: 50 })); ctx.refreshReports();
  assert.deepEqual(report('Student report').filter((s) => s['Roll No'] === 23).map((s) => [s.School, s['Average accuracy %']]), [['KGBV Kakinada', 50]]);
  assert.deepEqual(report('Class report').map((c) => [c.School, c['Students in class'], c['Active in last 7 days']]), [['KGBV Kakinada', '', 1], [ZPHS, 30, 0], [ZPHS, 45, 4]]);
  assert.deepEqual(report('Missed report').map((m) => m.Question).sort(), ['3/4', '=1+1']);
  // forgotten password: the teacher deletes the line, the student signs up again, old logins stop working
  sheets.Accounts.data.splice(sheets.Accounts.data.findIndex((r) => r[4] === 1), 1);
  assert.deepEqual(save(game()).unknown, [tokens[1]]);
  assert.notEqual(enter('signup', { roll: 1, password: 'new-one' }).me.token, tokens[1]);
  // setup again: keeps everything, and refuses to mix in rows from an older layout
  const before = JSON.stringify(sheets); ctx.setup(); assert.equal(JSON.stringify(sheets), before);
  sheets.Time.data[0] = ['Date and time', 'Class']; assert.throws(() => ctx.setup(), /older layout/);
  sheets.Time.data.length = 1; ctx.setup(); assert.equal(sheets.Time.data[0][1], 'School');
  console.log('All checks passed');
}
