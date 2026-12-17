// node scripts/attendance.test.mjs: a month whose working days are still blank must not push attendance over 100%.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

globalThis.window = globalThis;
globalThis.location = { pathname: '/', hash: '', search: '' };
const load = (f) => (0, eval)(readFileSync(new URL('../apps/teacher/' + f, import.meta.url), 'utf8'));
load('vendor/xlsx.full.min.js'); load('ssat-sheet.js');

const attendance = (june, july) => {
  const ws = XLSX.utils.aoa_to_sheet([
    ['S.NO', 'CLASS', 'SECTION', 'STUDENT NAME', 'FA-1', null, 'ATTENDANCE', null, null],
    [null, null, null, null, 'TELUGU (/20)', 'GRADE', 'JUNE', 'JULY', 'TOTAL'],
    [null, null, null, 'WORKING DAYS', null, null, june, july, null],
    [1, 10, 'A', 'Anil', 18, 'A1', 22, 20, 42],
  ]);
  const { ta, tw } = SSAT.fromWorkbook({ SheetNames: ['DATA'], Sheets: { DATA: ws } }).stu[0].att;
  return [ta, tw];
};
assert.deepEqual(attendance(24, 25), [42, 49], 'both months count');
assert.deepEqual(attendance(24, null), [22, 24], 'July has no working days yet: left out');
console.log('ok');
