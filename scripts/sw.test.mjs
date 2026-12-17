// node scripts/sw.test.mjs: the offline worker saves a voice clip once and answers byte ranges from it.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

const handlers = {}, store = new Map();
let downloads = 0;
globalThis.self = { registration: { scope: 'http://x/maths/' }, addEventListener: (k, f) => (handlers[k] = f) };
globalThis.location = { origin: 'http://x' };
globalThis.caches = { open: async () => ({ match: async (u) => store.get(u)?.clone(), put: async (r, res) => store.set(r.url, res) }) };
globalThis.fetch = async () => {
  downloads++;
  const res = new Response('0123456789', { headers: { 'Content-Type': 'audio/mpeg' } });
  Object.defineProperty(res, 'type', { value: 'basic' });
  return res;
};
(0, eval)(readFileSync(new URL('./sw.js', import.meta.url), 'utf8'));

const ask = async (path, range) => {
  let reply;
  handlers.fetch({ request: new Request('http://x' + path, { headers: { range } }), respondWith: (p) => (reply = p) });
  const res = await reply;
  return res && [res.status, res.headers.get('content-range'), await res.text()];
};
assert.deepEqual(await ask('/maths/a.mp3', 'bytes=0-'), [206, 'bytes 0-9/10', '0123456789']);
assert.deepEqual(await ask('/maths/a.mp3', 'bytes=2-4'), [206, 'bytes 2-4/10', '234']);
assert.deepEqual(await ask('/maths/a.mp3', 'bytes=10-'), [416, 'bytes */10', '']);
assert.equal(downloads, 1);
assert.equal(await ask('/maths/a.mp4', 'bytes=0-'), undefined); // video still goes straight to the network
assert.equal(await ask('/teacher/a.mp3', 'bytes=0-'), undefined); // other apps are left alone
console.log('ok');
