'use strict';
/* ============ Math Trail core: helpers, state, sound, mascot, level engine ============ */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* builds an element from HTML; in Hindi mode its game text is translated here (js/hindi.js) */
function h(html) { const t = document.createElement('template'); t.innerHTML = hiT(html).trim(); return t.content.firstElementChild; }
const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  nonzero: (a, b) => { let v = 0; while (v === 0) v = R.int(a, b); return v; }
};
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const minus = s => String(s).replace(/-/g, '−');
function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; n /= g; d /= g; return d === 1 ? minus(n) : `${minus(n)}/${d}`; }
function fmtNum(v) { const r = Math.round(v * 100) / 100; return minus(Number.isInteger(r) ? r : r.toFixed(2).replace(/0$/, '')); }
const paren = n => n < 0 ? `(${minus(n)})` : String(n);
/* format a linear expression: fmtTerms([[2,'x'],[-3,'y'],[5,'']]) -> "2x − 3y + 5" */
function fmtTerms(pairs) {
  let s = '';
  pairs.forEach(([c, v]) => {
    if (c === 0) return;
    const abs = Math.abs(c), cs = (abs === 1 && v) ? '' : abs;
    if (!s) s = (c < 0 ? '−' : '') + cs + v; else s += (c < 0 ? ' − ' : ' + ') + cs + v;
  });
  return s || '0';
}
function tween(ms, fn, ease = t => 1 - Math.pow(1 - t, 3)) {
  return new Promise(res => {
    const t0 = performance.now();
    function step(now) { const t = Math.min(1, (now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(step); else res(); }
    requestAnimationFrame(step);
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function svgPt(svg, evt) {
  const e = evt.touches ? evt.touches[0] : evt;
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
}

/* ---------- persistent state ---------- */
const KEY = 'mathtrail.v1';
const State = Object.assign({ xp: 0, best: {}, mistakes: [], sound: true, music: true, voice: true, lang: 'en', plays: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
function save() { try { localStorage.setItem(KEY, JSON.stringify(State)); } catch (e) { } refreshHud(); }
let _shownXp = null;
function refreshHud() {
  const xp = $('#xp');
  if (xp) { // count up smoothly
    const from = _shownXp ?? State.xp, to = State.xp; _shownXp = to;
    if (from === to) xp.textContent = '⭐ ' + to; else tween(700, k => xp.textContent = '⭐ ' + Math.round(from + (to - from) * k));
  }
  const b = $('#mbadge'); if (b) { const n = State.mistakes.filter(m => !m.fixed).length; b.textContent = n ? n : ''; }
  [['musicBtn', 'music'], ['soundBtn', 'sound'], ['voiceBtn', 'voice']].forEach(([id, k]) => { const el = $('#' + id); if (el) { el.classList.toggle('off', !State[k]); el.setAttribute('aria-pressed', State[k]); } });
  $$('.lang-switch button').forEach(el => el.classList.toggle('on', el.dataset.lang === State.lang));
  const ls = $('.lang-switch'); if (ls) ls.dataset.active = State.lang;
}
/* motion helpers: stagger children in, type text into a bubble */
function stagger(nodes, step = 60, base = 0) { [...nodes].forEach((n, i) => { n.style.setProperty('--d', (base + i * step) + 'ms'); n.classList.add('rise'); }); }
function typeInto(el, html) {
  clearInterval(el._ty); el.classList.remove('typing'); void el.offsetWidth;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = html; return; }
  el.innerHTML = html; const full = el.innerHTML, text = el.textContent; el.classList.add('typing');
  const words = State.lang === 'hi' && text.match(/\S+\s*/g); // Hindi types word by word: cutting inside a word breaks its matras
  let i = 0; el.textContent = '';
  el._ty = setInterval(() => { i += words ? 1 : 2; if (i >= (words || text).length) { clearInterval(el._ty); el.innerHTML = full; el.classList.remove('typing'); } else el.textContent = words ? words.slice(0, i).join('') : text.slice(0, i); }, words ? 60 : 18);
}

/* ---------- sound (Web Audio, no files) ---------- */
const Sound = {
  ctx: null,
  ac() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); return this.ctx; },
  tone(freq, dur = .15, type = 'sine', when = 0, vol = .12) {
    if (!State.sound) return;
    try {
      const c = this.ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
    } catch (e) { }
  },
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .2, 'triangle', i * .08)); },
  bad() { this.tone(260, .22, 'sawtooth', 0, .06); this.tone(196, .3, 'sawtooth', .13, .06); },
  click() { this.tone(900, .05, 'square', 0, .04); },
  pop() { this.tone(620, .09, 'sine', 0, .12); this.tone(930, .07, 'sine', .05, .08); },
  hop() { this.tone(400, .1, 'triangle', 0, .1); this.tone(700, .08, 'triangle', .05, .08); },
  whoosh() {
    if (!State.sound) return;
    try {
      const c = this.ac(), len = c.sampleRate * .5, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.frequency.value = 1800; g.gain.value = .25;
      src.buffer = buf; src.connect(f).connect(g).connect(c.destination); src.start();
    } catch (e) { }
  }
};

/* ---------- confetti (paper bits) ---------- */
const Confetti = (() => {
  let parts = [], raf = null;
  const cols = ['#FFB627', '#FF5A5F', '#4C6FFF', '#16A06A', '#ff7aa8', '#7d55e0'];
  function burst(n = 120) {
    const cv = $('#confetti'); cv.width = innerWidth; cv.height = innerHeight;
    for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, w: 8 + Math.random() * 8, h: 5 + Math.random() * 6, c: R.pick(cols), life: 140 });
    if (!raf) loop();
  }
  function loop() {
    const cv = $('#confetti'), ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.vy += .4; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life--; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); ctx.restore(); });
    parts = parts.filter(p => p.life > 0 && p.y < cv.height + 40);
    raf = parts.length ? requestAnimationFrame(loop) : (ctx.clearRect(0, 0, cv.width, cv.height), null);
  }
  return { burst };
})();

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2200); }

/* ---------- torn paper clip-path ---------- */
function tornClip(el, { top = true, bottom = true, amp = 9 } = {}) {
  const pts = [];
  const edge = (y0, flip) => { const a = []; for (let x = 0; x <= 100; x += 2 + Math.random() * 3) a.push(`${Math.min(x, 100).toFixed(1)}% ${flip ? `calc(100% - ${(Math.random() * amp).toFixed(1)}px)` : (Math.random() * amp).toFixed(1) + 'px'}`); a.push(`100% ${flip ? `calc(100% - ${(Math.random() * amp).toFixed(1)}px)` : (Math.random() * amp).toFixed(1) + 'px'}`); return a; };
  if (top) pts.push(...edge(0, false)); else pts.push('0% 0%', '100% 0%');
  if (bottom) pts.push(...edge(100, true).reverse()); else pts.push('100% 100%', '0% 100%');
  el.style.clipPath = `polygon(${pts.join(',')})`;
}

/* ---------- Bulbo, the lightbulb guide ---------- */
let _bid = 0;
function bulbo(mood = 'happy', size = 120) {
  const id = 'bg' + (++_bid);
  const rays = [...Array(9)].map((_, i) => { const a = (-180 + 22.5 * i) * Math.PI / 180; const c = Math.cos(a), s = Math.sin(a); return `<line x1="${60 + 50 * c}" y1="${58 + 50 * s}" x2="${60 + 64 * c}" y2="${58 + 64 * s}" style="animation-delay:${i * .1}s"/>`; }).join('');
  const mouths = {
    happy: '<path d="M46 68 Q60 82 74 68" fill="none" stroke="#1E1B3A" stroke-width="4" stroke-linecap="round"/>',
    wow: '<ellipse cx="60" cy="72" rx="8" ry="10" fill="#1E1B3A"/><ellipse cx="60" cy="76" rx="5" ry="4" fill="#FF5A5F"/>',
    think: '<path d="M48 72 Q56 68 72 72" fill="none" stroke="#1E1B3A" stroke-width="4" stroke-linecap="round"/>',
    sad: '<path d="M47 76 Q60 66 73 76" fill="none" stroke="#1E1B3A" stroke-width="4" stroke-linecap="round"/>'
  };
  const brows = mood === 'think' ? '<path d="M40 42 l12 -4 M68 38 l12 4" stroke="#1E1B3A" stroke-width="3.5" stroke-linecap="round"/>' : '';
  return `<svg class="bulbo ${mood}" viewBox="0 0 120 150" width="${size}" height="${size * 1.25}" aria-hidden="true">
    <defs><radialGradient id="${id}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#FFE066"/><stop offset="1" stop-color="#FFB627"/></radialGradient></defs>
    <g class="rays">${rays}</g>
    <path class="glass" d="M60 14 C35 14 18 32 18 56 C18 72 28 82 38 92 C42 96 43 100 43 104 L77 104 C77 100 78 96 82 92 C92 82 102 72 102 56 C102 32 85 14 60 14 Z" fill="url(#${id})" stroke="#1E1B3A" stroke-width="4"/>
    <ellipse cx="42" cy="38" rx="7" ry="11" fill="#fff" opacity=".8" transform="rotate(30 42 38)"/>
    <rect x="42" y="104" width="36" height="9" rx="3" fill="#bdbdbd" stroke="#1E1B3A" stroke-width="3.5"/>
    <rect x="44" y="113" width="32" height="9" rx="3" fill="#9a9a9a" stroke="#1E1B3A" stroke-width="3.5"/>
    <rect x="47" y="122" width="26" height="8" rx="3" fill="#bdbdbd" stroke="#1E1B3A" stroke-width="3.5"/>
    <path d="M54 130 Q60 140 66 130" fill="#1E1B3A"/>
    ${brows}
    <ellipse cx="47" cy="54" rx="5" ry="${mood === 'wow' ? 7 : 6}" fill="#1E1B3A"/><ellipse cx="73" cy="54" rx="5" ry="${mood === 'wow' ? 7 : 6}" fill="#1E1B3A"/>
    <circle cx="49" cy="52" r="1.8" fill="#fff"/><circle cx="75" cy="52" r="1.8" fill="#fff"/>
    <ellipse cx="36" cy="66" rx="6" ry="3.5" fill="#ff7aa8" opacity=".6"/><ellipse cx="84" cy="66" rx="6" ry="3.5" fill="#ff7aa8" opacity=".6"/>
    ${mouths[mood] || mouths.happy}
  </svg>`;
}

/* ---------- choice buttons ---------- */
function choices(container, opts, onPick) {
  const wrap = h('<div class="choices"></div>');
  R.shuffle(opts).forEach(o => {
    const b = h(`<button class="choice">${o.label}</button>`);
    b.onclick = () => { Sound.click(); onPick(o, b, wrap); };
    wrap.appendChild(b);
  });
  container.appendChild(wrap);
  stagger(wrap.children, 60, 120);
  return wrap;
}
function lockChoices(wrap, rightLabel) { $$('.choice', wrap).forEach(b => { b.disabled = true; if (b.innerHTML === rightLabel) b.classList.add('right'); }); }
/* build options list with a correct one + distractors (with "why" text), deduped */
function optionSet(correct, distractors) {
  const seen = new Set([correct.label]); const out = [correct];
  distractors.forEach(d => { if (!seen.has(d.label) && out.length < 4) { seen.add(d.label); out.push(d); } });
  return out;
}

/* ---------- coordinate plane helper ---------- */
function Plane({ xmin = -6, xmax = 6, ymin = -6, ymax = 6, w = 460, h: hh = 460, pad = 28, step = 1, labels = true, cls = '' }) {
  const sx = x => pad + (x - xmin) / (xmax - xmin) * (w - 2 * pad);
  const sy = y => hh - pad - (y - ymin) / (ymax - ymin) * (hh - 2 * pad);
  let g = '';
  for (let x = Math.ceil(xmin); x <= xmax; x += step) g += `<line x1="${sx(x)}" y1="${sy(ymin)}" x2="${sx(x)}" y2="${sy(ymax)}" stroke="${x === 0 ? '#1E1B3A' : '#dcd4c2'}" stroke-width="${x === 0 ? 2.5 : 1}"/>`;
  for (let y = Math.ceil(ymin); y <= ymax; y += step) g += `<line x1="${sx(xmin)}" y1="${sy(y)}" x2="${sx(xmax)}" y2="${sy(y)}" stroke="${y === 0 ? '#1E1B3A' : '#dcd4c2'}" stroke-width="${y === 0 ? 2.5 : 1}"/>`;
  if (labels) {
    for (let x = Math.ceil(xmin); x <= xmax; x += step) if (x !== 0 && xmin < 0) g += `<text x="${sx(x)}" y="${sy(0) + 16}" font-size="11" text-anchor="middle" fill="#7a7366" font-weight="700">${minus(x)}</text>`; else if (ymin >= 0) g += `<text x="${sx(x)}" y="${sy(ymin) + 18}" font-size="11" text-anchor="middle" fill="#7a7366" font-weight="700">${x}</text>`;
    for (let y = Math.ceil(ymin); y <= ymax; y += step) if (y !== 0 && ymin < 0) g += `<text x="${sx(0) - 8}" y="${sy(y) + 4}" font-size="11" text-anchor="end" fill="#7a7366" font-weight="700">${minus(y)}</text>`; else if (ymin >= 0 && y !== 0) g += `<text x="${sx(xmin) - 8}" y="${sy(y) + 4}" font-size="11" text-anchor="end" fill="#7a7366" font-weight="700">${y}</text>`;
  }
  const cid = 'clip' + (++_bid);
  const svg = h(`<svg class="${cls}" viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}">
    <defs><clipPath id="${cid}"><rect x="${sx(xmin)}" y="${sy(ymax)}" width="${sx(xmax) - sx(xmin)}" height="${sy(ymin) - sy(ymax)}"/></clipPath></defs>
    <g class="grid">${g}</g><g class="plot" clip-path="url(#${cid})"></g><g class="marks"></g></svg>`);
  const inv = (px, py) => ({ x: xmin + (px - pad) / (w - 2 * pad) * (xmax - xmin), y: ymin + (hh - pad - py) / (hh - 2 * pad) * (ymax - ymin) });
  return { svg, sx, sy, inv, plot: $('.plot', svg), marks: $('.marks', svg), xmin, xmax, ymin, ymax };
}
function animateStroke(path, ms = 1200) {
  const L = path.getTotalLength(); path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
  return tween(ms, t => path.style.strokeDashoffset = L * (1 - t), t => t);
}
function curvePath(P, f, x0, x1, n = 120) {
  let d = ''; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += (i ? 'L' : 'M') + P.sx(x).toFixed(1) + ' ' + P.sy(f(x)).toFixed(1); } return d;
}

/* ---------- game registry ---------- */
const Games = [];
function addGame(g) { Games.push(g); }

/* ---------- feedback sheet ---------- */
function showSheet({ ok, title, html, btn = 'Next ➜', onNext, speech }) {
  const wrap = $('#sheetWrap');
  wrap.innerHTML = '';
  const s = h(`<div class="sheet torn ${ok ? 'good' : 'oops'}"><div class="row">
      <div>${bulbo(ok ? 'wow' : 'think', 90)}</div>
      <div style="flex:1"><h2>${title}</h2><div class="body">${html}${!ok && t('en_note') ? `<p class="en-note">${t('en_note')}</p>` : ''}</div></div></div>
      <div class="actions">${speech ? `<button class="btn small ghost replay">${t('fb_replay')}</button>` : ''}<button class="btn ${ok ? 'green' : 'primary'} big go">${btn}</button></div></div>`);
  tornClip(s, { top: true, bottom: false, amp: 12 });
  wrap.appendChild(s); requestAnimationFrame(() => wrap.classList.add('show'));
  $('.bulbo', s).classList.add('bounce');
  stagger($$('.body > *', s), 70, 180);
  const b = $('.go', s); b.focus({ preventScroll: true });
  const rp = $('.replay', s); if (rp) rp.onclick = () => { const v = State.voice; State.voice = true; Voice.say(speech); State.voice = v; };
  b.onclick = () => {
    Sound.click(); Voice.stop(); wrap.classList.add('leaving');
    setTimeout(() => { wrap.classList.remove('show', 'leaving'); wrap.innerHTML = ''; onNext && onNext(); }, 260);
  };
}

/* ---------- level engine ---------- */
const ROUNDS = 5;
function playLevel(g, root) {
  const sess = { round: 0, score: 0, results: [], mistakes: [] };
  window.run = window.ssGame?.start(g.title, 'Learn', ROUNDS); // scripts/track.js; app.js quits it when the page changes
  const dots = $('.dots', root);
  dots.innerHTML = Array.from({ length: ROUNDS }, () => '<i></i>').join('');
  const body = $('.level-body', root);

  function startRound() {
    $$('i', dots).forEach((d, i) => d.classList.toggle('cur', i === sess.round));
    body.innerHTML = `<div class="play">
      <div class="coach">${bulbo('happy', 64)}<div class="bubble">…</div></div>
      <div class="prompt"></div><div class="stage"></div><div class="controls"></div></div>`;
    let flawed = false, finished = false, slip = '', intro = []; // Telugu instructions given while the round is set up, spoken together below
    window.inGame = true;
    const api = {
      round: sess.round,
      stage: $('.stage', body), controls: $('.controls', body), promptEl: $('.prompt', body),
      say(t) { typeInto($('.bubble', body), hiT(t)); const ids = teClips(t); intro ? intro.push(...ids) : Voice.play(ids); },
      prompt(t) { $('.prompt', body).innerHTML = `<span class="q">${hiT(t)}</span>`; },
      hint(t, ms = 4200) { const old = $('.inline-hint', api.stage); old && old.remove(); const n = h(`<div class="inline-hint">💡 ${t}</div>`); api.stage.appendChild(n); setTimeout(() => n.remove(), ms); },
      /* a slip inside the round: logged to notebook, round no longer "perfect" */
      mistake(question, wrongNote, fix) {
        flawed = true; slip = question; Sound.bad(); api.stage.classList.remove('shake'); void api.stage.offsetWidth; api.stage.classList.add('shake');
        logMistake(g, question, wrongNote, fix, sess);
        api.hint(fix, 5200);
        Voice.say(fix);
      },
      /* end of round */
      finish(ok, { question = '', wrong = '', explain = '', title } = {}) {
        if (finished) return; finished = true;
        const pts = ok ? (flawed ? 5 : 10) : 0;
        sess.score += pts;
        window.run?.answer(pts / 10, question || slip);
        const dot = $$('i', dots)[sess.round];
        dot.classList.remove('cur'); dot.classList.add(ok ? (flawed ? 'half' : 'ok') : 'bad');
        if (!ok) logMistake(g, question, wrong, explain, sess);
        if (ok) { Sound.good(); if (!flawed) Confetti.burst(70); } else Sound.bad();
        State.xp += pts; save(); const xp = $('#xp'); xp.classList.add('bump'); setTimeout(() => xp.classList.remove('bump'), 300);
        const v = VARIANTS[State.lang] || VARIANTS.en;
        const speech = ok ? null : [R.pick(WHY.slice(0, v.why)), wrong, explain, v.next ? R.pick(NEXT.slice(0, v.next)) : ''].join(' ').trim();
        const cheer = ok ? [`good_${R.int(1, v.good)}`, ...(v.right && Math.random() < .6 ? [`${g.id}.right_${R.int(1, v.right)}`] : [])] : null;
        Voice.prefetch(ok ? cheer : teClips(speech)); // downloads during the pause before the sheet
        setTimeout(() => {
          showSheet({
            ok, speech,
            title: title || R.pick(ok ? t('fb_good') : t('fb_bad')),
            html: (ok ? '' : (wrong ? `<div class="whybox">❌ ${wrong}</div>` : '')) + `<div class="${ok ? 'rightbox' : 'explain'}">${explain}</div>` + `<p>${ok && flawed ? t('fb_half') : ok ? t('fb_full') : t('fb_saved')}</p>`,
            btn: sess.round + 1 < ROUNDS ? t('fb_next') : t('fb_score'),
            onNext: () => { sess.round++; sess.round < ROUNDS ? startRound() : results(); }
          });
          ok ? Voice.play(cheer) : Voice.say(speech, { rate: .95 });
        }, ok ? 650 : 900);
      }
    };
    const coach = g.coach ? g.coach(sess.round) : 'Let’s go!';
    api.say(State.lang === 'te' && g.te?.coach ? g.te.coach : coach);
    g.round(api, sess.round);
    const cids = teClips(coach), lines = [...new Set([...cids, ...intro])].filter(i => coach !== sess.coach || !cids.includes(i)); // the same coach tip is not repeated round after round
    sess.coach = coach; if (lines.length) Voice.play(lines);
    intro = null;
    stagger([$('.coach', body), $('.prompt', body), api.stage, api.controls], 90);
  }

  function results() {
    const max = ROUNDS * 10, sc = sess.score;
    window.run?.finish();
    const stars = sc >= 45 ? 3 : sc >= 30 ? 2 : sc >= 15 ? 1 : 0;
    const prev = State.best[g.id] || 0; if (stars > prev) State.best[g.id] = stars;
    State.plays++; save();
    const idx = Games.indexOf(g), next = Games[idx + 1];
    window.inGame = false;
    const msg = t('res_msgs')[stars];
    Voice.say(['Keep going, every expert was once a beginner.', 'Good start!', 'Great run!', 'Perfect trail! Amazing work!'][stars] + ` You scored ${sc} out of ${max}.`);
    body.innerHTML = `<div class="results paper torn">
      ${bulbo(stars >= 2 ? 'wow' : 'happy', 110)}
      <h1>${sc} / ${max} ${t('res_points')}</h1>
      <div class="bigstars">${[0, 1, 2].map(i => `<span>⭐</span>`).join('')}</div>
      <p style="font-size:20px;font-weight:700">${msg}</p>
      ${sess.mistakes.length ? `<div class="mini-mistakes"><h3>${t('res_learned')}</h3>${sess.mistakes.map(m => `<div class="whybox" style="background:#fff">${m.q ? `<div>${hiT(m.q)}</div>` : ''}<div style="font-weight:600">${hiT(m.fix)}</div></div>`).join('')}</div>` : `<p class="hand" style="font-size:28px">${t('res_zero')}</p>`}
      <div class="res-actions">
        <button class="btn" id="again">${t('res_again')}</button>
        ${next ? `<a class="btn primary" href="#/play/${next.id}">${t('res_next')}: ${next.icon} ${gt(next, 'title')} ➜</a>` : ''}
        <a class="btn" href="#/map">${t('res_map')}</a>
      </div></div>`;
    tornClip($('.results', body), { amp: 12 });
    stagger($$('.results > *', body), 80);
    $$('.bigstars span', body).forEach((s, i) => setTimeout(() => { if (i < stars) { s.classList.add('on'); Sound.pop(); } }, 400 + i * 350));
    if (stars === 3) setTimeout(() => Confetti.burst(200), 1300);
    $('#again', body).onclick = () => { playLevel(g, root); };
  }
  startRound();
}

function logMistake(g, q, wrong, fix, sess) {
  const m = { id: Date.now() + Math.random(), game: g.id, title: g.title, q: stripTags(q), wrong: stripTags(wrong), fix: stripTags(fix), at: new Date().toISOString(), fixed: false };
  State.mistakes.unshift(m); State.mistakes = State.mistakes.slice(0, 80);
  sess && sess.mistakes.push(m); save();
}
function stripTags(s) { const d = document.createElement('div'); d.innerHTML = s || ''; return d.textContent.replace(/\s+/g, ' ').trim(); }
