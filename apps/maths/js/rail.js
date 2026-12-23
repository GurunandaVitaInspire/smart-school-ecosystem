'use strict';
/* ============ Chapter Rack ============
   Inspired by a hanging skate-deck rail: every chapter hangs from a hook like a deck.
   Brush along the rail to turn a deck to the front (neighbours swing), click to lift it out
   and flip it over: the "grip side" carries the chapter's formula. */

const DECK_D = 'M3,150 C3,46 53,4 119,4 C185,4 235,46 235,150 L235,850 C235,954 185,996 119,996 C53,996 3,954 3,850 Z';
const BOLTS = [174, 229, 748, 804].flatMap(y => [96, 142].map(x => [x, y]));

function tint(hex, f) { // f < 0 darkens, f > 0 lightens
  const n = parseInt(hex.slice(1), 16), ch = [n >> 16, (n >> 8) & 255, n & 255];
  return 'rgb(' + ch.map(c => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f)).join(',') + ')';
}
const restAngle = i => -8 - ((i * 5 + 3) % 7);
const glyphs = s => State.lang === 'hi' ? s.replace(/\p{M}/gu, '').length * 1.15 : s.length; // Hindi: vowel signs take no width of their own, letters are a little wider
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* graphic side: generated art in the game's colour, one of five print styles */
function deckArt(g, i, id) {
  const c = g.color, dk = tint(c, -.62), lt = tint(c, .55);
  let pat = '';
  switch (i % 5) {
    case 0: pat = `<rect width="238" height="1000" fill="${dk}"/>` + Array.from({ length: 12 }, (_, k) => `<rect y="${k * 84}" width="238" height="86" fill="${k % 2 ? c : lt}" opacity="${(1 - k / 12) * .95}"/>`).join(''); break;
    case 1: pat = `<rect width="238" height="1000" fill="${lt}"/>` + Array.from({ length: 25 * 6 }, (_, k) => { const r = Math.floor(k / 6), q = k % 6; return (r + q) % 2 ? `<rect x="${q * 40}" y="${r * 40}" width="40" height="40" fill="${dk}" opacity="${(.25 + r / 30).toFixed(2)}"/>` : ''; }).join(''); break;
    case 2: pat = `<rect width="238" height="1000" fill="${dk}"/>` + Array.from({ length: 14 }, (_, k) => { const y = 60 + k * 70; return `<path d="M-20 ${y} Q40 ${y - 46} 100 ${y} T220 ${y} T340 ${y}" stroke="${k % 3 ? c : lt}" stroke-width="20" fill="none" opacity=".85"/>`; }).join(''); break;
    case 3: pat = `<rect width="238" height="1000" fill="${lt}"/>` + Array.from({ length: 22 * 7 }, (_, k) => { const r = Math.floor(k / 7), q = k % 7, x = 17 + q * 34 + (r % 2) * 17, y = 20 + r * 46, d = Math.hypot(x - 119, y - 640); const rad = Math.max(0, 15 * (1 - d / 520)); return rad > .5 ? `<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}" fill="${dk}"/>` : ''; }).join(''); break;
    default: pat = `<rect width="238" height="1000" fill="${dk}"/>` + Array.from({ length: 13 }, (_, k) => `<circle cx="119" cy="720" r="${40 + k * 48}" stroke="${k % 2 ? c : lt}" stroke-width="18" fill="none" opacity="${(1 - k / 16).toFixed(2)}"/>`).join('');
  }
  const title = gt(g, 'topic') || gt(g, 'title'), num = g.ch ? String(g.ch).padStart(2, '0') : 'R' + (i + 1);
  return `<svg class="deck-svg" viewBox="0 0 238 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs><clipPath id="${id}c"><path d="${DECK_D}"/></clipPath>
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".46"/><stop offset=".45" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".04"/></linearGradient>
      <linearGradient id="${id}v" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".4"/><stop offset=".15" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".14"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient>
      <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <g clip-path="url(#${id}c)">
      ${pat}
      <circle cx="119" cy="270" r="74" fill="#FFFDF8" stroke="#1E1B3A" stroke-width="8"/>
      <text x="119" y="300" text-anchor="middle" font-size="84">${g.icon}</text>
      <g transform="translate(119 585) rotate(-90)"><text text-anchor="middle" y="17" font-family="Fredoka, 'Noto Sans Telugu', sans-serif" font-weight="700" font-size="${glyphs(title) > 18 ? 50 : 60}" fill="#FFFDF8" stroke="#1E1B3A" stroke-width="10" paint-order="stroke" ${glyphs(title) > 12 ? 'textLength="480" lengthAdjust="spacingAndGlyphs"' : ''}>${title}</text></g>
      <text x="119" y="818" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="30" letter-spacing="${State.lang === 'hi' ? 0 : 4}" fill="#FFFDF8" stroke="#1E1B3A" stroke-width="6" paint-order="stroke">${State.lang === 'hi' ? t(g.ch ? 's_ch' : 'rail_review') : g.ch ? 'CH' : 'REVIEW'}</text>
      <text x="119" y="905" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="96" fill="#FFFDF8" stroke="#1E1B3A" stroke-width="10" paint-order="stroke">${num}</text>
      <rect width="238" height="1000" fill="url(#${id}v)"/>
      <rect class="d-shade" width="238" height="1000" fill="url(#${id}s)"/>
      <rect class="d-glint" x="-170" width="170" height="1000" fill="url(#${id}g)"/>
    </g>
    <path d="${DECK_D}" fill="none" stroke="#1E1B3A" stroke-opacity=".35" stroke-width="5"/>
    <circle cx="119" cy="34" r="6" fill="#1E1B3A"/>
  </svg>`;
}

/* grip side: gritty grip tape, bolts and a sticker with the formula */
function gripArt(g, i, id) {
  const f = gt(g, 'formula');
  return `<svg class="deck-svg" viewBox="0 0 238 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs><clipPath id="${id}k"><path d="${DECK_D}"/></clipPath>
      <filter id="${id}n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${i + 3}"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 .3 .6 1"/></feComponentTransfer></filter></defs>
    <path d="${DECK_D}" fill="#E2C79B"/>
    <g clip-path="url(#${id}k)">
      <rect x="5" y="5" width="228" height="990" rx="110" fill="#26243A"/>
      <rect width="238" height="1000" filter="url(#${id}n)" opacity=".45"/>
      ${BOLTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5" fill="#0d0c16" stroke="#555" stroke-width="1.5"/>`).join('')}
      <g transform="translate(119 488) rotate(-90)">
        <rect x="-235" y="-62" width="470" height="124" rx="16" fill="#FFFDF8" stroke="#1E1B3A" stroke-width="5" transform="rotate(1.5)"/>
        <rect x="-80" y="-76" width="160" height="26" fill="#FFD873" opacity=".85" transform="rotate(-3)"/>
        <text text-anchor="middle" y="14" font-family="Fredoka, sans-serif" font-weight="700" font-size="40" fill="#1E1B3A" ${glyphs(f) > 18 ? 'textLength="430" lengthAdjust="spacingAndGlyphs"' : ''}>${f}</text>
      </g>
      <text x="119" y="140" text-anchor="middle" font-size="62">${g.icon}</text>
      <text x="119" y="925" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="58" fill="#FFD873">${State.lang === 'hi' ? (g.ch ? t('s_ch') + ' ' + g.ch : t('rail_review')) : g.ch ? 'Ch ' + g.ch : 'Review'}</text>
    </g>
    <circle cx="119" cy="34" r="6" fill="#0d0c16"/>
  </svg>`;
}

const HOOK = `<svg class="d-hook" viewBox="0 0 26 44" aria-hidden="true"><path d="M7 44 V14 A6 6 0 0 1 19 14 V19" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="3.4" stroke-linecap="round" transform="translate(1 1.5)"/><path d="M7 44 V14 A6 6 0 0 1 19 14 V19" fill="none" stroke="url(#hookMetal)" stroke-width="3.2" stroke-linecap="round"/></svg>`;

function mountRail(root, games) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = games.length;
  root.innerHTML = `<section class="rack" aria-label="${t('rail_h')}">
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="hookMetal" x1="0" x2="1"><stop offset="0" stop-color="#5d5b70"/><stop offset=".45" stop-color="#fff"/><stop offset=".75" stop-color="#4B4867"/><stop offset="1" stop-color="#a9a7bb"/></linearGradient></defs></svg>
    <header class="rack-head"><p class="eyebrow">${t('rail_eyebrow', { n: games.length })}</p><h2>${t('rail_h')}</h2></header>
    <div class="rack-scroll"><div class="rack-track" role="group" aria-roledescription="deck rail">
      <div class="rack-bar" aria-hidden="true"><i class="br l"></i><i class="br r"></i></div>
      ${games.map((g, i) => { const st = State.best[g.id] || 0; return `<button class="deck" data-i="${i}" tabindex="${i ? -1 : 0}" aria-label="${gt(g, 'topic')}: ${gt(g, 'title')}" style="--rest:${restAngle(i)}deg">
        <span class="d-swing">${HOOK}
          <span class="d-turn">${deckArt(g, i, 'rk' + i)}</span>
          <span class="d-tag"><i></i><b>${st ? '★'.repeat(st) + '☆'.repeat(3 - st) : t('rail_new')}</b></span>
        </span><span class="d-open">${t('rail_open')}</span></button>`; }).join('')}
    </div></div>
    <div class="rack-cap" aria-live="polite"><p class="cap-name">${t('rail_caption')}</p><p class="cap-sub"></p></div>
    <div class="rack-act"><a class="btn primary" href="#/map">🗺️ ${t('btn_start')}</a></div>
  </section>`;

  const decks = $$('.deck', root), swings = $$('.d-swing', root), tags = $$('.d-tag', root), track = $('.rack-track', root), scroller = $('.rack-scroll', root);
  const cap = $('.cap-name', root), sub = $('.cap-sub', root), act = $('.rack-act a', root);
  let front = null, playing = !reduced, autoTimer = 0;

  /* swing physics: damped pendulum per deck */
  const sim = { a: Array(n).fill(0), v: Array(n).fill(0), raf: 0, last: 0 };
  const paint = i => { swings[i].style.transform = `rotate(${sim.a[i].toFixed(2)}deg)`; tags[i].style.transform = `rotate(${(-9 - sim.a[i] * .9).toFixed(2)}deg)`; };
  const step = now => {
    const dt = sim.last ? Math.min(.1, (now - sim.last) / 1000) : 1 / 60; sim.last = now;
    const sub = Math.max(2, Math.ceil(dt / .016)), h = dt / sub; let busy = false;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < sub; k++) { sim.v[i] += (-26 * sim.a[i] - 2.3 * sim.v[i]) * h; sim.a[i] = clamp(sim.a[i] + sim.v[i] * h, -12, 12); }
      paint(i); if (Math.abs(sim.a[i]) > .02 || Math.abs(sim.v[i]) > .05) busy = true;
    }
    sim.raf = busy && root.isConnected ? requestAnimationFrame(step) : (sim.last = 0, 0);
  };
  const impulse = (i, amt) => { if (reduced || i < 0 || i >= n) return; sim.v[i] += amt; if (!sim.raf) sim.raf = requestAnimationFrame(step); };

  const choose = i => {
    if (i === front) return;
    const old = front; front = i;
    decks.forEach((d, k) => { d.classList.toggle('front', k === i); d.classList.toggle('nudge-l', i !== null && k === i - 1); d.classList.toggle('nudge-r', i !== null && k === i + 1); d.tabIndex = k === (i ?? 0) ? 0 : -1; });
    if (old !== null) { impulse(old - 1, 12); impulse(old + 1, -12); }
    if (i !== null) {
      impulse(i - 1, -26); impulse(i + 1, 26); Sound.tone(520 + i * 18, .06, 'triangle', 0, .05);
      const g = games[i], st = State.best[g.id] || 0;
      cap.textContent = `${g.ch ? g.ch + '. ' : ''}${gt(g, 'chapter')}`; sub.textContent = `${chapterLabel(g)} · 🎮 ${t('rail_game')}: ${gt(g, 'title')} · ${st ? '⭐'.repeat(st) : t('rail_new')}`;
      act.href = `#/play/${g.id}`; act.innerHTML = `▶ ${t('f_play')}: ${g.icon} ${gt(g, 'title')}`;
      if (playing) { const d = decks[i]; scroller.scrollTo({ left: d.offsetLeft - scroller.clientWidth / 2 + d.offsetWidth / 2, behavior: 'smooth' }); }
    } else { cap.textContent = t('rail_caption'); sub.textContent = ''; act.href = '#/map'; act.innerHTML = `🗺️ ${t('btn_start')}`; }
  };
  const stop = () => { playing = false; clearTimeout(autoTimer); };

  /* autoplay: turn decks one by one until the visitor touches the rack */
  const advance = () => { if (!playing || !root.isConnected) return; if (!document.querySelector('.deck-detail')) choose(front === null ? 0 : (front + 1) % n); autoTimer = setTimeout(advance, 2400); };
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); decks.forEach((_, i) => setTimeout(() => impulse(i, 34 - i), 80 + i * 55)); autoTimer = setTimeout(advance, 1600); } }, { threshold: .35 });
    io.observe(track);
  }

  decks.forEach((d, i) => {
    d.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { stop(); choose(i); } });
    d.addEventListener('focus', () => { stop(); choose(i); });
    d.addEventListener('click', e => {
      stop();
      if (e.pointerType && e.pointerType !== 'mouse' && front !== i) { choose(i); return; } // first tap faces, second opens
      choose(i); openDeck(games, i, d, decks);
    });
  });
  track.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !document.querySelector('.deck-detail')) choose(null); });
  track.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault(); stop();
    const from = front ?? 0, to = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : clamp(from + (e.key === 'ArrowRight' ? 1 : -1), 0, n - 1);
    decks[to].focus();
  });
  /* drag the rack sideways (mouse) like sliding decks along the rail */
  let drag = null;
  scroller.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') drag = { x: e.clientX, left: scroller.scrollLeft, moved: false }; });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 5) { drag.moved = true; stop(); scroller.scrollLeft = drag.left - dx; decks.forEach((_, i) => impulse(i, clamp(-e.movementX * .5, -6, 6))); } });
  addEventListener('pointerup', () => { if (drag?.moved) { const blocker = ev => { ev.stopPropagation(); ev.preventDefault(); }; scroller.addEventListener('click', blocker, { capture: true, once: true }); setTimeout(() => scroller.removeEventListener('click', blocker, true), 50); } drag = null; });
  ['wheel', 'touchstart'].forEach(ev => scroller.addEventListener(ev, stop, { passive: true }));
}

/* lift a deck off the rail, fly it to centre and flip it to the grip (formula) side */
function openDeck(games, i, deckEl, decks) {
  const g = games[i], n = games.length, st = State.best[g.id] || 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = $('.d-turn', deckEl);
  const m = h(`<div class="deck-detail" role="dialog" aria-modal="true" aria-label="${gt(g, 'title')}">
    <div class="dd-bg"></div>
    <button class="dd-close">${t('rail_close')} ✕</button>
    <div class="dd-grid">
      <div class="dd-fig"><span class="dd-shadow"></span><div class="dd-spin"><div class="dd-face art">${deckArt(g, i, 'dd' + i)}</div><div class="dd-face grip">${gripArt(g, i, 'dg' + i)}</div></div></div>
      <div class="dd-info">
        <p class="dd-count">${chapterLabel(g)} · 🎮 ${t('rail_game')}: ${gt(g, 'title')}</p>
        <h3>${g.icon} ${gt(g, 'chapter')}</h3>
        <p class="dd-stars">${st ? '⭐'.repeat(st) + ' <span>' + st + '/3</span>' : `<span class="chip sunny">${t('rail_new')}</span>`}</p>
        <p class="dd-big">💡 ${gt(g, 'big')}</p>
        <div class="formula">${gt(g, 'formula')}</div>
        <p class="dd-real">${gt(g, 'real')}</p>
        <div class="dd-seg" role="group"><span class="seg-thumb"></span><button data-side="art" aria-pressed="true">${t('rail_art')}</button><button data-side="grip">${t('rail_formula')}</button></div>
        <div class="dd-acts"><a class="btn primary big" href="#/play/${g.id}">${t('lets_play')}</a></div>
      </div></div></div>`);
  document.body.appendChild(m);
  const fig = $('.dd-fig', m), spin = $('.dd-spin', m), seg = $('.dd-seg', m);
  const prevOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => m.classList.add('show'));
  $('.dd-close', m).focus({ preventScroll: true });
  Sound.whoosh();

  /* FLIP from the rail position */
  const from = src.getBoundingClientRect(), to = fig.getBoundingClientRect();
  if (!reduced && from.width) {
    deckEl.classList.add('lifted');
    const sc = from.height / to.height, dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top - to.top, lift = Math.min(90, Math.abs(dy) * .25 + 30);
    fig.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sc})` }, { transform: `translate(${dx * .4}px,${dy * .4 - lift}px) scale(${(sc + 1) / 2 * 1.03}) rotate(${dx > 0 ? -3 : 3}deg)`, offset: .5 }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,.85,.3,1)' });
  }

  /* spinning */
  let angle = 0, side = 'art';
  const setAngle = (a, anim = true) => { angle = a; spin.style.transition = anim ? 'transform .9s cubic-bezier(.34,1.4,.5,1)' : 'none'; spin.style.transform = `rotateY(${a}deg)`; };
  const turnTo = s => {
    side = s; const base = Math.round(angle / 360) * 360; let target = base + (s === 'grip' ? 180 : 0);
    if (Math.abs(target - angle) > 180) target -= 360 * Math.sign(target - angle);
    setAngle(target); seg.dataset.side = s;
    $$('button', seg).forEach(b => b.setAttribute('aria-pressed', b.dataset.side === s)); Sound.tone(s === 'grip' ? 700 : 520, .08, 'triangle', 0, .06);
  };
  let auto = setTimeout(() => turnTo('grip'), reduced ? 0 : 950);
  $$('button', seg).forEach(b => b.onclick = () => { clearTimeout(auto); turnTo(b.dataset.side); });
  let dr = null;
  fig.addEventListener('pointerdown', e => { clearTimeout(auto); dr = { x: e.clientX, a: angle }; fig.setPointerCapture(e.pointerId); spin.style.transition = 'none'; });
  fig.addEventListener('pointermove', e => { if (!dr) return; setAngle(dr.a + (e.clientX - dr.x) * .6, false); });
  fig.addEventListener('pointerup', () => { if (!dr) return; dr = null; const f = ((angle % 360) + 360) % 360; turnTo(f > 90 && f < 270 ? 'grip' : 'art'); });
  Voice.play([`${g.id}.title`, `${g.id}.big`]);

  /* close: fly back onto the hook */
  let closing = false;
  const close = () => {
    if (closing) return; closing = true; clearTimeout(auto); Voice.stop();
    turnTo('art'); m.classList.remove('show');
    const back = src.getBoundingClientRect(), now = fig.getBoundingClientRect();
    const done = () => { m.remove(); deckEl.classList.remove('lifted'); document.body.style.overflow = prevOverflow; document.removeEventListener('keydown', onKey); deckEl.focus({ preventScroll: true }); };
    if (reduced || !back.width) return done();
    const sc = back.height / now.height, dx = back.left + back.width / 2 - (now.left + now.width / 2), dy = back.top - now.top;
    fig.animate([{ transform: 'none' }, { transform: `translate(${dx * .6}px,${dy * .6 - 30}px) scale(${(sc + 1) / 2})`, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})` }], { duration: 560, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }).onfinish = done;
  };
  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { clearTimeout(auto); turnTo(side === 'art' ? 'grip' : 'art'); }
    else if (e.key === 'Tab') { const f = $$('button, a[href]', m), first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }
  };
  document.addEventListener('keydown', onKey);
  $('.dd-bg', m).onclick = close; $('.dd-close', m).onclick = close;
  $('.dd-acts a', m).addEventListener('click', () => { Voice.stop(); m.remove(); deckEl.classList.remove('lifted'); document.body.style.overflow = prevOverflow; document.removeEventListener('keydown', onKey); });
}
