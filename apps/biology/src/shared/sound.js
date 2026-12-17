// Synthesised sound effects (no files to download) and spoken explanations.
const KEY = 'bio-sound';
let on = true;
try {
  on = localStorage.getItem(KEY) !== 'off';
} catch (_) {}
let ctx = null;

const ac = () => {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

export const soundOn = () => on;
export function setSound(v) {
  on = v;
  try {
    localStorage.setItem(KEY, v ? 'on' : 'off');
  } catch (_) {}
  // the speaker button is the master switch: muting also silences spoken explanations
  if (!v) stopSpeak();
}

function tone(freq, { type = 'triangle', dur = 0.2, vol = 0.16, at = 0, slide = 0 } = {}) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise(dur = 0.35, vol = 0.12, from = 1800, to = 300) {
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 1.2;
  const t = a.currentTime;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export function sfx(kind) {
  if (!on) return;
  try {
    switch (kind) {
      case 'good':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.08, dur: 0.22 }));
        break;
      case 'bad':
        tone(320, { type: 'sawtooth', dur: 0.22, vol: 0.1, slide: -120 });
        tone(220, { type: 'sawtooth', dur: 0.3, vol: 0.1, at: 0.12, slide: -80 });
        break;
      case 'tap':
        tone(660, { dur: 0.07, vol: 0.08 });
        break;
      case 'pop':
        tone(880, { type: 'sine', dur: 0.12, vol: 0.12, slide: 500 });
        break;
      case 'whoosh':
        noise(0.45, 0.1, 2400, 260);
        break;
      case 'beat':
        tone(70, { type: 'sine', dur: 0.14, vol: 0.4, slide: -25 });
        tone(58, { type: 'sine', dur: 0.16, vol: 0.32, at: 0.2, slide: -20 });
        break;
      case 'drop':
        tone(1200, { type: 'sine', dur: 0.16, vol: 0.14, slide: -900 });
        break;
      case 'level':
        [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.3, vol: 0.12 }));
        break;
      case 'tick':
        tone(1400, { type: 'square', dur: 0.03, vol: 0.04 });
        break;
      case 'zap':
        tone(1500, { type: 'square', dur: 0.12, vol: 0.06, slide: -1300 });
        break;
      case 'breath':
        noise(1.2, 0.05, 500, 900);
        break;
    }
  } catch (_) {}
}

/** Read text aloud with the device's voice, if it has one for the language. */
export function speak(text, l) {
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const want = l === 'te' ? 'te' : 'en';
    const v = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(want));
    if (!v && want === 'te') return false;
    if (v) u.voice = v;
    u.lang = want === 'te' ? 'te-IN' : 'en-IN';
    u.rate = 0.95;
    s.speak(u);
    return true;
  } catch (_) {
    return false;
  }
}
export const stopSpeak = () => {
  stopClips();
  try {
    window.speechSynthesis && window.speechSynthesis.cancel();
  } catch (_) {}
};

/* ---------------- Spoken explanations ---------------- */
// Telugu explanations play recorded clips from /voice/te/. English, and any clip that fails to load,
// is read with the device's own voice. If the device has no Telugu voice, the English version is read
// instead and a one-time notice is sent.
let clipRun = 0; // goes up whenever playback is stopped or replaced
let clipSrcs = [];
let clipBusy = false;
function stopClips() {
  clipRun++;
  clipBusy = false;
  clipSrcs.forEach((s) => s.stop());
  clipSrcs = [];
}
export const clipUrl = (key) => `${import.meta.env.BASE_URL}voice/te/${key.replace('+', '-pos').replace('−', '-neg')}.mp3`;
async function playClips(keys, onFail) {
  const run = ++clipRun;
  clipBusy = true;
  try {
    const a = ac();
    const bufs = await Promise.all(
      keys.map(async (k) => {
        const r = await fetch(clipUrl(k));
        if (!r.ok) throw new Error('missing clip ' + k);
        return a.decodeAudioData(await r.arrayBuffer());
      })
    );
    if (run !== clipRun) return;
    let at = a.currentTime + 0.03;
    clipSrcs = bufs.map((b) => {
      const s = a.createBufferSource();
      s.buffer = b;
      s.connect(a.destination);
      s.start(at);
      at += b.duration + 0.25;
      return s;
    });
    clipSrcs.at(-1).onended = () => {
      if (run === clipRun) clipBusy = false;
    };
  } catch (_) {
    if (run !== clipRun) return;
    clipBusy = false;
    onFail();
  }
}
/** True while an explanation is loading or being spoken. */
export const isSpeaking = () => clipBusy || !!window.speechSynthesis?.speaking;

const VKEY = 'bio-voice';
let voiceOn = true;
try {
  voiceOn = localStorage.getItem(VKEY) !== 'off';
} catch (_) {}
let voices = [];
const loadVoices = () => {
  try {
    voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  } catch (_) {}
};
if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}
const findVoice = (l) => {
  const norm = (v) => v.lang.toLowerCase().replace('_', '-');
  if (l === 'te') return voices.find((v) => norm(v).startsWith('te'));
  return voices.find((v) => norm(v) === 'en-in') || voices.find((v) => norm(v).startsWith('en'));
};
export const voiceEnabled = () => voiceOn;
export function setVoice(v) {
  voiceOn = v;
  try {
    localStorage.setItem(VKEY, v ? 'on' : 'off');
  } catch (_) {}
  if (!v) stopSpeak();
}
let warnedTe = false;
let last = null;
/** Read an explanation aloud. text: string or { en, te, clips }. force: play even if explanations are switched off. */
export function narrate(text, l, { force = false } = {}) {
  if (!text) return false;
  last = { text, l };
  if ((!voiceOn || !on) && !force) return false;
  stopSpeak();
  if (l === 'te' && text.clips) {
    playClips(text.clips, () => readAloud(text, l));
    return true;
  }
  return readAloud(text, l);
}
function readAloud(text, l) {
  if (!window.speechSynthesis) return false;
  if (!voices.length) loadVoices();
  let say = typeof text === 'string' ? text : text[l] ?? text.en;
  let useL = l;
  if (l === 'te' && !findVoice('te') && voices.length) {
    if (typeof text === 'object' && text.en) {
      say = text.en;
      useL = 'en';
    }
    if (!warnedTe) {
      warnedTe = true;
      window.dispatchEvent(new CustomEvent('bio-no-telugu-voice'));
    }
  }
  try {
    const s = window.speechSynthesis;
    s.cancel();
    const u = new SpeechSynthesisUtterance(String(say).replace(/<[^>]+>/g, ' '));
    const v = findVoice(useL);
    if (v) u.voice = v;
    u.lang = useL === 'te' ? 'te-IN' : 'en-IN';
    u.rate = 0.94;
    s.speak(u);
    return true;
  } catch (_) {
    return false;
  }
}
/** Replay the last explanation (used by "Listen again" buttons). */
export const replay = () => last && narrate(last.text, last.l, { force: true });
