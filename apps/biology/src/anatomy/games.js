// Anatomy quiz (timed, with streaks) and the organ puzzle (drag organs into the body).
import { gsap } from 'gsap';
import { lang, both, L } from '../shared/i18n.js';
import { sfx, narrate, stopSpeak, prefetchClips } from '../shared/sound.js';
import { listenBtn, sayBtn } from '../shared/voiceui.js';
import { confetti, burst, shuffle, reduceMotion } from '../shared/fx.js';
import { addXP, unlock } from '../shared/xp.js';
import { QUIZ, ORGANS, PLACE, HOWTO } from './data.js';
import { icon } from '../shared/ink.js';

const QN = 10;
const QSEC = 20;

export function openQuiz(box, t) {
  const st = { stage: 'intro' };
  let tick = 0;
  let run = null; // scripts/track.js
  function start() {
    run = window.ssGame?.start('Body Quiz', 'Test', QN);
    Object.assign(st, {
      stage: 'q',
      list: shuffle(QUIZ).slice(0, QN).map((q) => ({ q, perm: shuffle([0, 1, 2, 3]) })),
      idx: 0,
      score: 0,
      streak: 0,
      best: 0,
      xp: 0,
    });
    next();
  }
  function next() {
    const qi = QUIZ.indexOf(st.list[st.idx].q);
    prefetchClips(['common.correct', 'bq.ans.' + qi, 'bq.why.' + qi]); // the answer's voice is ready the moment it is needed
    st.chosen = null;
    st.timedOut = false;
    st.deadline = performance.now() + QSEC * 1000;
    clearInterval(tick);
    tick = setInterval(() => {
      if (st.stage !== 'q' || st.chosen !== null) return clearInterval(tick);
      const left = Math.max(0, st.deadline - performance.now());
      const ring = box.querySelector('.g-ring');
      if (ring) {
        ring.style.setProperty('--p', (left / (QSEC * 10)).toFixed(1));
        ring.querySelector('span').textContent = Math.ceil(left / 1000);
      }
      if (left <= 5000 && left > 0 && Math.ceil(left / 1000) !== st.lastTick) {
        st.lastTick = Math.ceil(left / 1000);
        sfx('tick');
      }
      if (left <= 0) {
        clearInterval(tick);
        st.chosen = -1;
        st.timedOut = true;
        st.streak = 0;
        run?.answer(0, st.list[st.idx].q.en[0]);
        sfx('bad');
        render();
        explain();
      }
    }, 100);
    render();
  }
  // Say whether the answer was right, what the right answer is, and why.
  function explain() {
    const it = st.list[st.idx];
    const ok = st.chosen === 0;
    narrate(
      both((l) => {
        const ans = it.q[l][1][0];
        const head = ok
          ? { en: 'Correct! ', te: 'సరైనది! ', hi: 'सही जवाब! ' }[l]
          : { en: `The correct answer is ${ans}. `, te: `సరైన జవాబు ${ans}. `, hi: `सही जवाब है: ${ans}। ` }[l];
        return head + it.q.why[l];
      }, [ok ? 'common.correct' : 'bq.ans.' + QUIZ.indexOf(it.q), 'bq.why.' + QUIZ.indexOf(it.q)]),
      lang
    );
  }
  function render() {
    if (st.stage === 'intro') {
      box.innerHTML = `<div class="g-center"><div class="g-big">${icon('quiz')}</div><h3>${t('qTitle')}</h3><p class="muted" style="margin:6px 0 16px">${t('qDesc')}</p><button class="btn" id="gStart">${t('qStart')}</button><div id="gHow"></div></div>`;
      box.querySelector('#gHow').appendChild(sayBtn({ ...HOWTO.quiz, clips: ['howto.bodyquiz'] }));
      box.querySelector('#gStart').onclick = () => {
        sfx('tap');
        start();
      };
      return;
    }
    if (st.stage === 'end') {
      const stars = st.score >= 8 ? 3 : st.score >= 5 ? 2 : 1;
      box.innerHTML = `<div class="g-center"><div class="g-big">${icon(stars === 3 ? 'star' : stars === 2 ? 'sun' : 'tree')}</div>
        <h3>${t('result', { s: st.score, t: QN })}</h3>
        <div class="g-stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'off'}" style="animation-delay:${i * 0.2}s"></span>`).join('')}</div>
        <p style="margin:6px 0 4px;font-size:18px">${t('r' + stars)}</p>
        <p class="muted">+${st.xp} ${t('stars')} · ${t('streak', { n: st.best })}</p>
        <button class="btn" id="gAgain" style="margin-top:14px">${t('again')}</button></div>`;
      box.querySelector('#gAgain').onclick = () => {
        sfx('tap');
        start();
      };
      return;
    }
    const it = st.list[st.idx];
    const [q, opts] = it.q[lang];
    const done = st.chosen !== null;
    const left = Math.max(0, st.deadline - performance.now());
    const ok = st.chosen === 0;
    box.innerHTML = `<div class="g-hud"><span class="g-ring" style="--p:${(left / (QSEC * 10)).toFixed(1)}"><span>${Math.ceil(left / 1000)}</span></span>
      <span>${t('question', { n: st.idx + 1, t: QN })}</span><span>${t('score')}: ${st.score}</span>${st.streak >= 2 ? `<span class="g-streak">${t('streak', { n: st.streak })}</span>` : ''}
      <span style="margin-left:auto;color:${ORGANS[it.q.o].color}">${icon(ORGANS[it.q.o].icon)}</span></div>
      <p class="g-q">${q}</p>
      <div class="g-opts">${it.perm
        .map((i) => {
          let cls = '';
          if (done) cls = i === 0 ? 'ok' : i === st.chosen ? 'no' : '';
          return `<button data-i="${i}" class="${cls}" ${done ? 'disabled' : ''}>${opts[i]}</button>`;
        })
        .join('')}</div>
      ${done ? `<div class="g-fb ${ok ? 'good' : 'bad'}"><b>${st.timedOut ? t('timeUp') + ' ' : ''}${L(ok ? { en: 'Correct', te: 'సరైనది', hi: 'सही' } : { en: 'Correct answer', te: 'సరైన జవాబు', hi: 'सही जवाब' })}: ${opts[0]}</b><span class="why">${it.q.why[lang]}</span>${listenBtn()}</div>
      <div style="margin-top:12px;text-align:right"><button class="btn" id="gNext">${st.idx + 1 >= QN ? t('finish') : t('next')}</button></div>` : ''}`;
    if (!done && !reduceMotion) gsap.from(box.querySelectorAll('.g-opts button'), { y: 16, opacity: 0, stagger: 0.06, duration: 0.35, ease: 'power3.out' });
    box.querySelector('.g-opts').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || st.chosen !== null) return;
      clearInterval(tick);
      st.chosen = +b.dataset.i;
      run?.answer(st.chosen === 0 ? 1 : 0, it.q.en[0]);
      if (st.chosen === 0) {
        st.score++;
        st.streak++;
        st.best = Math.max(st.best, st.streak);
        const bonus = Math.round((Math.max(0, st.deadline - performance.now()) / 1000) / 4);
        const gain = 5 + bonus + (st.streak >= 3 ? 3 : 0);
        st.xp += gain;
        addXP(gain);
        sfx('good');
        const r = b.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12 });
      } else {
        st.streak = 0;
        sfx('bad');
        if (!reduceMotion) gsap.fromTo(b, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,.3)' });
      }
      render();
      explain();
    };
    const nx = box.querySelector('#gNext');
    if (nx)
      nx.onclick = () => {
        sfx('tap');
        st.idx++;
        if (st.idx >= QN) {
          st.stage = 'end';
          run?.finish();
          if (st.score >= 8) {
            confetti();
            unlock('anatomyQuiz');
          }
          render();
        } else next();
      };
  }
  render();
  return {
    destroy: () => {
      clearInterval(tick);
      stopSpeak();
      run?.quit();
    },
    relang: render,
  };
}

/* ---------------- Organ puzzle ---------------- */
const ICONS = {
  heart: '<svg viewBox="0 0 48 48"><path d="M24 42 C10 32 4 24 4 16 a10 10 0 0 1 20 -4 a10 10 0 0 1 20 4 c0 8 -6 16 -20 26Z" fill="#f2453d" stroke="#1c1b18" stroke-width="2"/></svg>',
  lung: '<svg viewBox="0 0 48 48"><path d="M22 6 v16 M22 22 c-4 0 -6 2 -9 4" stroke="#1c1b18" stroke-width="3" fill="none"/><path d="M20 12 C10 10 4 22 4 34 c0 6 4 8 10 7 c6 -1 7 -4 7 -10Z" fill="#3f6b4a"/><path d="M26 12 C36 10 44 22 44 34 c0 6 -4 8 -10 7 c-6 -1 -7 -4 -7 -10Z" fill="#3f6b4a"/></svg>',
  liver: '<svg viewBox="0 0 48 48"><path d="M3 18 C4 10 16 8 30 9 C40 10 46 12 45 16 C42 24 26 32 14 36 C6 38 2 28 3 18Z" fill="#c8742b" stroke="#1c1b18" stroke-width="2"/><ellipse cx="17" cy="33" rx="4" ry="6" fill="#5fae4a"/></svg>',
  kidney: '<svg viewBox="0 0 48 48"><path d="M14 8 c-8 0 -11 10 -10 18 c1 9 8 14 13 10 c3 -3 0 -6 3 -9 c3 -3 2 -7 0 -10 c-1 -5 -2 -9 -6 -9Z" fill="#2e4a7a"/><path d="M34 8 c8 0 11 10 10 18 c-1 9 -8 14 -13 10 c-3 -3 0 -6 -3 -9 c-3 -3 -2 -7 0 -10 c1 -5 2 -9 6 -9Z" fill="#2e4a7a"/></svg>',
};
// slot centres in the body outline (viewBox 300 x 560)
const SLOTS = {
  lung: { x: 150, y: 172, rx: 70, ry: 46, s: 1.7 },
  heart: { x: 160, y: 226, rx: 22, ry: 20, s: 0.85 },
  liver: { x: 128, y: 268, rx: 46, ry: 22, s: 1.3 },
  kidney: { x: 150, y: 316, rx: 56, ry: 18, s: 1.3 },
};

export function openPuzzle(box, t) {
  let placed;
  let mistakes;
  let t0;
  let sel = null;
  let timer = 0;
  let run = null;
  let missed = {}; // wrong drops per organ
  const secs = (n) => n + (lang === 'hi' ? ' से' : 's');
  function start() {
    run = window.ssGame?.start('Organ Puzzle', 'Learn', Object.keys(SLOTS).length);
    missed = {};
    placed = new Set();
    mistakes = 0;
    t0 = performance.now();
    sel = null;
    render();
    clearInterval(timer);
    timer = setInterval(() => {
      const c = box.querySelector('#pzTime');
      if (c) c.textContent = secs(((performance.now() - t0) / 1000).toFixed(0));
    }, 250);
  }
  function render() {
    const order = shuffle(Object.keys(SLOTS));
    box.innerHTML = `<h3>${t('pzTitle')}</h3><p class="muted" style="margin:4px 0 8px;font-size:15px">${t('pzDesc')} <span id="pzHow"></span></p>
      <div class="g-hud"><span>${icon('timer')} <b id="pzTime">${secs(0)}</b></span><span>${icon('check')} <b id="pzDone">${placed.size}</b>/4</span><span>${icon('close')} <b id="pzMiss">${mistakes}</b></span></div>
      <div class="pz-wrap">
        <svg class="pz-body" viewBox="0 0 300 560" id="pzBody">
          <circle cx="190" cy="120" r="90" fill="var(--sun)" opacity=".9"/>
          <path d="M150 14c22 0 36 17 36 40s-14 42-36 42-36-19-36-42 14-40 36-40Zm-20 86h40l6 12c30 4 52 10 62 24 8 14 12 50 16 86 2 20 3 50-7 54-8 2-10-10-12-24l-10-74h-6l4 100-6 128c0 16-4 24-14 24s-14-6-15-20l-10-118h-6l-10 118c-1 14-5 20-15 20s-14-8-14-24l-6-128 4-100h-6l-10 74c-2 14-4 26-12 24-10-4-9-34-7-54 4-36 8-72 16-86 10-14 32-20 62-24Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.5"/>
          ${Object.entries(SLOTS)
            .map(([k, s]) => (placed.has(k) ? '' : `<ellipse class="pz-slot" data-slot="${k}" cx="${s.x}" cy="${s.y}" rx="${s.rx}" ry="${s.ry}"/>`))
            .join('')}
          <g id="pzPlaced">${[...placed].map((k) => placedIcon(k)).join('')}</g>
        </svg>
        <div class="pz-tray">${order
          .map((k) => `<button class="pz-piece ${placed.has(k) ? 'placed' : ''} ${sel === k ? 'sel' : ''}" data-k="${k}" aria-label="${ORGANS[k].name[lang]}">${ICONS[k]}</button>`)
          .join('')}</div>
      </div>`;
    box.querySelector('#pzHow').appendChild(sayBtn({ ...HOWTO.puzzle, clips: ['howto.puzzle'] }));
    wire();
  }
  const placedIcon = (k) => {
    const s = SLOTS[k];
    const size = 48 * s.s;
    return `<g transform="translate(${s.x - size / 2},${s.y - size / 2}) scale(${s.s})">${ICONS[k].replace('<svg viewBox="0 0 48 48">', '').replace('</svg>', '')}</g>`;
  };
  function slotAt(x, y) {
    const svgEl = box.querySelector('#pzBody');
    const r = svgEl.getBoundingClientRect();
    const sx = ((x - r.left) / r.width) * 300;
    const sy = ((y - r.top) / r.height) * 560;
    let best = null;
    let bd = 1e9;
    for (const [k, s] of Object.entries(SLOTS)) {
      if (placed.has(k)) continue;
      const d = Math.hypot((sx - s.x) / (s.rx + 18), (sy - s.y) / (s.ry + 18));
      if (d < 1 && d < bd) {
        bd = d;
        best = k;
      }
    }
    return best;
  }
  function tryPlace(piece, slot, x, y) {
    if (!slot) return;
    if (piece === slot) {
      placed.add(piece);
      run?.answer([1, 0.5][missed[piece] || 0] ?? 0, ORGANS[piece].name.en);
      sfx('good');
      narrate({ ...PLACE[piece], clips: ['place.' + piece] }, lang);
      burst(x, y, { n: 12 });
      addXP(3);
      sel = null;
      render();
      if (placed.size === 4) finish();
    } else {
      mistakes++;
      missed[piece] = (missed[piece] || 0) + 1;
      sfx('bad');
      narrate(both((l) => ({
        en: `Not there. The ${ORGANS[piece].name.en.toLowerCase()} lives somewhere else. Try again.`,
        te: `అక్కడ కాదు. ${ORGANS[piece].name.te} ఇంకో చోట ఉంటుంది. మళ్ళీ ప్రయత్నించండి.`,
        hi: `यहाँ नहीं। ${ORGANS[piece].name.hi} की जगह कहीं और है। फिर से कोशिश कीजिए।`,
      })[l], ['miss.' + piece]), lang);
      const el = box.querySelector(`[data-slot="${slot}"]`);
      if (el && !reduceMotion) gsap.fromTo(el, { x: -6 }, { x: 0, duration: 0.45, ease: 'elastic.out(1,.3)' });
      box.querySelector('#pzMiss').textContent = mistakes;
    }
  }
  function finish() {
    clearInterval(timer);
    run?.finish();
    const secs = Math.round((performance.now() - t0) / 1000);
    const stars = mistakes === 0 && secs < 30 ? 3 : mistakes <= 2 ? 2 : 1;
    confetti();
    narrate(both((l) => t.in(l, 'pzDone', { s: secs }), ['puzzle.done']), lang);
    addXP(10 + stars * 5);
    unlock('puzzle');
    const msg = document.createElement('div');
    msg.className = 'g-center';
    msg.innerHTML = `<div class="g-stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? '' : 'off'}" style="animation-delay:${i * 0.2}s"></span>`).join('')}</div>
      <p style="font-size:18px;font-weight:700">${t('pzDone', { s: secs })}</p><button class="btn" id="pzAgain" style="margin-top:10px">${t('again')}</button>`;
    box.appendChild(msg);
    msg.querySelector('#pzAgain').onclick = () => {
      sfx('tap');
      start();
    };
  }
  function wire() {
    box.querySelectorAll('.pz-piece').forEach((p) => {
      p.onpointerdown = (e) => {
        if (p.classList.contains('placed')) return;
        e.preventDefault();
        const k = p.dataset.k;
        const sx = e.clientX;
        const sy = e.clientY;
        let ghost = null;
        p.setPointerCapture(e.pointerId);
        p.onpointermove = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
            ghost = document.createElement('div');
            ghost.className = 'pz-ghost';
            ghost.innerHTML = ICONS[k];
            document.body.appendChild(ghost);
          }
          if (ghost) {
            ghost.style.left = ev.clientX + 'px';
            ghost.style.top = ev.clientY + 'px';
            const s = slotAt(ev.clientX, ev.clientY);
            box.querySelectorAll('.pz-slot').forEach((el) => el.classList.toggle('hot', el.dataset.slot === s));
          }
        };
        p.onpointerup = (ev) => {
          p.onpointermove = p.onpointerup = null;
          box.querySelectorAll('.pz-slot').forEach((el) => el.classList.remove('hot'));
          if (ghost) {
            ghost.remove();
            tryPlace(k, slotAt(ev.clientX, ev.clientY), ev.clientX, ev.clientY);
          } else {
            sel = sel === k ? null : k;
            sfx('tap');
            box.querySelectorAll('.pz-piece').forEach((b) => b.classList.toggle('sel', b.dataset.k === sel));
          }
        };
      };
    });
    box.querySelector('#pzBody').onclick = (e) => {
      if (!sel) return;
      tryPlace(sel, slotAt(e.clientX, e.clientY), e.clientX, e.clientY);
    };
  }
  start();
  return {
    destroy: () => {
      clearInterval(timer);
      stopSpeak();
      run?.quit();
    },
    relang: render,
  };
}
