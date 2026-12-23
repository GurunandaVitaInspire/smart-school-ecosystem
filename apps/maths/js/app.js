'use strict';
/* ============ Math Trail app: screens, router, settings ============ */
const app = $('#app');
let introTorn = false;
Games.forEach(g => { g.te = TE_GAMES[g.id]; g.hi = HI_GAMES[g.id]; });

/* reveal-on-scroll for long pages (map, wall, notebook) */
const revealer = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealer.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
function scrollReveal(nodes) { [...nodes].forEach((n, i) => { n.classList.add('sr'); n.style.setProperty('--d', (i % 3) * 70 + 'ms'); revealer ? revealer.observe(n) : n.classList.add('in'); }); setTimeout(checkReveal, 700); }
/* backup for browsers/frames where the observer doesn't fire */
function checkReveal() { $$('.sr:not(.in)').forEach(n => { if (n.getBoundingClientRect().top < innerHeight * .95) n.classList.add('in'); }); }
addEventListener('scroll', checkReveal, { passive: true });

/* ---------- HOME ---------- */
function viewHome() {
  const done = Games.filter(g => State.best[g.id]).length, stars = Object.values(State.best).reduce((a, b) => a + b, 0);
  const next = Games.find(g => !State.best[g.id]) || Games[0];
  app.innerHTML = `
  <section class="hero">
    <div class="hero-text">
      <span class="chip sunny">${t('home_chip')}</span>
      <h1>${t('home_h1')}</h1>
      <p class="lead">${t('home_lead')}</p>
      <div class="stats">
        <div class="stat"><b data-count="${done}">0</b><span>/${Games.length} ${t('stat_stops')}</span></div>
        <div class="stat"><b data-count="${stars}">0</b><span>⭐ ${t('stat_stars')}</span></div>
        <div class="stat"><b data-count="${State.mistakes.filter(m => m.fixed).length}">0</b><span>${t('stat_mastered')}</span></div>
      </div>
      <div class="cta-row">
        <a class="btn primary big" href="#/map">🗺️ ${done ? t('btn_continue') : t('btn_start')}</a>
        <a class="btn big" href="#/play/${next.id}">${next.icon} ${t('btn_jump')}: ${gt(next, 'title')}</a>
      </div>
    </div>
    <div class="hero-art">
      ${bulbo('happy', 190)}
      <span class="floaty" style="left:8%;top:12%">a² + b² = c²</span>
      <span class="floaty" style="right:7%;top:20%;animation-delay:-1.5s">tan θ</span>
      <span class="floaty" style="left:10%;bottom:14%;animation-delay:-3s">Σx / n</span>
      <span class="floaty" style="right:9%;bottom:10%;animation-delay:-4.5s">aₙ = a + (n−1)d</span>
    </div>
  </section>
  <div id="rackMount"></div>
  <section class="steps">
    ${[1, 2, 3].map(i => `<div class="step paper torn"><span class="tape"></span><div class="num">${i}.</div><h3>${t('step' + i + '_h')}</h3><p>${t('step' + i + '_p')}</p></div>`).join('')}
  </section>`;
  mountRail($('#rackMount', app), Games);
  scrollReveal([$('.rack', app)]);
  $$('.step', app).forEach(s => tornClip(s, { amp: 10 }));
  stagger([...$$('.hero-text > *', app), $('.hero-art', app)], 90);
  scrollReveal($$('.step', app));
  $$('[data-count]', app).forEach(b => { const n = +b.dataset.count; tween(900, k => b.textContent = Math.round(n * k)); });
  if (!introTorn) tearIntro();
}

/* tearIntro() lives in js/fx.js */

/* ---------- MAP ---------- */
function viewMap() {
  const W = 760, gap = 150, basics = Games.filter(g => g.stage === 'basics').length;
  const pos = Games.map((g, i) => ({ x: i % 2 ? 470 : 290, y: 170 + i * gap + (i >= basics ? 110 : 0) }));
  const H = pos[pos.length - 1].y + 200;
  let d = `M380 30 C380 100 ${pos[0].x} ${pos[0].y - 80} ${pos[0].x} ${pos[0].y}`;
  for (let i = 1; i < pos.length; i++) { const p = pos[i - 1], q = pos[i]; d += ` C${p.x} ${p.y + gap * .55} ${q.x} ${q.y - gap * .55} ${q.x} ${q.y}`; }
  const L = pos[pos.length - 1]; d += ` C${L.x} ${L.y + 80} 380 ${H - 90} 380 ${H - 40}`;
  const nextIdx = Math.max(0, Games.findIndex(g => !State.best[g.id]));
  let city = ''; for (let i = 0; i < 40; i++) { const x = R.int(0, W), y = R.int(0, H); city += `<path d="M${x} ${y} l${R.int(-160, 160)} ${R.int(-40, 40)}" stroke="#e4ddce" stroke-width="${R.int(2, 5)}" stroke-linecap="round"/>`; }
  app.innerHTML = `
  <div class="map-head"><div><span class="chip sunny">${t('map_chip')}</span><h1>${t('map_h1')}</h1>
    <p class="sub">${t('map_p', { n: Games.length })}</p></div>
    <a class="btn primary" href="#/play/${Games[nextIdx].id}">${t('map_continue')}</a></div>
  <div class="map-wrap">
    <svg class="road" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <g>${city}</g>
      <path class="road-shadow" d="${d}"/><path class="road-edge" d="${d}"/><path class="road-base" d="${d}"/><path class="road-line" d="${d}"/>
      <text x="380" y="${H - 6}" text-anchor="middle" font-size="40">🏁</text>
    </svg>
    <div class="zone-banner base" style="left:50%;top:${(60 / H) * 100}%">${t('basecamp')}</div>
    <div class="zone-banner summit" style="left:50%;top:${((pos[basics].y - 95) / H) * 100}%">${t('summit')}</div>
    ${Games.map((g, i) => {
      const p = pos[i], st = State.best[g.id] || 0, side = p.x < 380 ? 'left' : 'right';
      return `<a class="station ${i === nextIdx ? 'next' : ''}" href="#/play/${g.id}" style="left:${p.x / W * 100}%;top:${(p.y + 6) / H * 100}%" aria-label="${gt(g, 'title')}">
        ${i === nextIdx ? `<span class="youare">${t('next_stop')}</span>` : ''}
        <svg class="pinmark" viewBox="0 0 46 60"><path d="M23 2C11 2 3 10.5 3 21.5 3 36 23 58 23 58s20-22 20-36.5C43 10.5 35 2 23 2z" fill="${st ? '#16A06A' : '#FF5A5F'}" stroke="#1E1B3A" stroke-width="3"/><circle cx="23" cy="21" r="12" fill="#fff" stroke="#1E1B3A" stroke-width="2.5"/></svg>
        <span class="pin-ico">${g.icon}</span>
        <span class="st-card paper ${side}" style="--r:${(i % 3 - 1) * 1.5}deg"><span class="chap">${chapterLabel(g)}</span><h4>${gt(g, 'topic')}</h4><span class="gname">🎮 ${gt(g, 'title')}</span>
          <span class="stars">${[0, 1, 2].map(k => `<span class="${k < st ? '' : 'off'}">⭐</span>`).join('')}</span></span></a>`;
    }).join('')}
  </div>`;
  stagger($$('.map-head > *', app), 90);
  scrollReveal($$('.station, .zone-banner', app));
  const base = $('.road-base', app), len = base.getTotalLength();
  base.style.strokeDasharray = len; base.style.strokeDashoffset = len; base.getBoundingClientRect();
  base.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.65,0,.35,1)';
  requestAnimationFrame(() => requestAnimationFrame(() => base.style.strokeDashoffset = 0));
}

/* ---------- LEVEL ---------- */
function viewLevel(id) {
  const g = Games.find(x => x.id === id); if (!g) return location.hash = '#/map';
  app.innerHTML = `<section class="level" style="--accent:${g.color}">
    <div class="level-head"><a class="back" href="#/map">${t('back_map')}</a>
      <div><span class="chip">${g.stage === 'basics' ? t('stage_basics') : t('stage_c10')} · ${gt(g, 'chapter')}</span><h1>${g.icon} ${gt(g, 'title')}</h1></div><div class="dots"></div></div>
    <div class="level-body">
      <div class="theatre">
        <div class="behind-label">${g.icon}</div>
        <div class="stage-card"><div class="concept">
            <span class="chip">${t('big_idea')}</span><h2 style="margin-top:10px">${gt(g, 'big')}</h2>
            <div class="formula">${gt(g, 'formula')}</div>${gt(g, 'html')}
            <div class="reallife">${gt(g, 'real')}</div>
            <button class="btn primary big go">${t('lets_play')}</button></div>
          <div class="mascot">${bulbo('wow', 130)}</div></div>
      </div>
      <p style="text-align:center"><button class="btn small ghost skip">${t('skip')}</button></p>
    </div></section>`;
  const root = $('.level', app), th = $('.theatre', root);
  stagger([$('.level-head', root), th], 110);
  Voice.prefetch([`${g.id}.big`, `${g.id}.real`]); // downloads while the curtain is up
  mountCloth(th, `<h2>${g.icon} ${gt(g, 'topic') || gt(g, 'title')}</h2><p class="cm-game">🎮 ${gt(g, 'title')}</p><p>${t('curtain_p')}</p>`, () => {
    stagger($$('.concept > *', root), 90, 650);
    setTimeout(() => $('.mascot .bulbo', root)?.classList.add('bounce'), 1300);
    Voice.play([`${g.id}.big`, `${g.id}.real`]);
  });
  const play = () => { Sound.click(); Voice.stop(); playLevel(g, root); };
  $('.go', root).onclick = play; $('.skip', root).onclick = play;
}

/* ---------- FORMULA WALL ---------- */
function viewFormulas() {
  app.innerHTML = `<div class="map-head"><div><span class="chip sunny">${t('f_chip')}</span><h1>${t('f_h1')}</h1>
    <p class="sub">${t('f_p')}</p></div></div>
    <div class="wall">${Games.map((g, i) => `<div class="fcard" tabindex="0"><div class="inner">
      <div class="side front paper" style="--r:${(i % 3 - 1) * 2}deg"><span class="pin"></span><div style="font-size:34px">${g.icon}</div><div class="ftitle">${gt(g, 'chapter')}</div><div class="fbig">${gt(g, 'formula')}</div><a class="btn small" style="align-self:center" href="#/play/${g.id}" onclick="event.stopPropagation()">${t('f_play')}: ${gt(g, 'title')}</a></div>
      <div class="side back paper"><span class="pin"></span><div class="ftitle">${t('f_example')}</div><div class="fbig" style="font-size:19px">${gt(g, 'back')}</div></div></div></div>`).join('')}</div>`;
  stagger($$('.map-head > *', app), 90);
  scrollReveal($$('.fcard', app));
  $$('.fcard', app).forEach(c => { tornClip($('.front', c), { amp: 8 }); c.onclick = () => { c.classList.toggle('flip'); Sound.click(); }; c.onkeydown = e => { if (e.key === 'Enter') c.click(); }; });
}

/* ---------- MISTAKE NOTEBOOK ---------- */
function viewNotebook(showAll) {
  const list = State.mistakes.filter(m => showAll || !m.fixed);
  app.innerHTML = `<div class="map-head"><div><span class="chip sunny">${t('n_chip')}</span><h1>${t('n_h1')}</h1>
    <p class="sub">${t('n_p')}</p></div>
    <button class="btn small" id="toggleAll">${showAll ? t('n_hide') : t('n_showall')}</button></div>
    <div class="notebook">${list.length ? list.map(m => { const g = Games.find(x => x.id === m.game); return `<div class="note" data-id="${m.id}">
      <div class="meta">${g?.icon || ''} ${g ? gt(g, 'title') : m.title} · ${new Date(m.at).toLocaleDateString({ te: 'te-IN', hi: 'hi-IN' }[State.lang] || 'en-IN')}</div>
      ${m.q ? `<div class="nq">Q: ${hiT(m.q)}</div>` : ''}
      ${m.wrong ? `<div class="nw">✗ ${hiT(m.wrong)}</div>` : ''}
      <div class="nfix">✓ ${hiT(m.fix)}</div>
      <div class="note-actions">${m.fixed ? `<span class="tag">${t('n_mastered')}</span>` : `<button class="btn small got">${t('n_got')}</button>`} ${Voice.ok ? `<button class="btn small ghost listen">${t('n_listen')}</button>` : ''} <a class="btn small" href="#/play/${m.game}">${t('n_practice')}</a></div></div>`; }).join('')
      : `<div class="empty">${bulbo('happy', 90)}<br>${t('n_empty')}</div>`}</div>`;
  stagger($$('.map-head > *', app), 90);
  scrollReveal($$('.note', app));
  $('#toggleAll').onclick = () => viewNotebook(!showAll);
  $$('.listen', app).forEach(b => b.onclick = () => { const m = State.mistakes.find(x => x.id === +b.closest('.note').dataset.id); const v = State.voice; State.voice = true; Voice.say(`${m.wrong} ${m.fix}`); State.voice = v; });
  $$('.got', app).forEach(b => b.onclick = () => {
    const note = b.closest('.note'), id = +note.dataset.id; const m = State.mistakes.find(x => x.id === id); if (m) m.fixed = true;
    State.xp += 2; save(); Sound.good(); toast(t('n_xp'));
    note.classList.add('done'); setTimeout(() => viewNotebook(showAll), 450);
  });
}

/* ---------- router with smooth page transitions ---------- */
function render() {
  const [, page, arg] = (location.hash || '#/home').split('/');
  $('#sheetWrap').classList.remove('show'); $('#sheetWrap').innerHTML = '';
  window.inGame = false;
  window.run?.quit();
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.nav === page || (page === 'play' && a.dataset.nav === 'map')));
  ({ map: viewMap, play: () => viewLevel(arg), formulas: viewFormulas, notebook: () => viewNotebook(false), syllabus: viewSyllabus }[page] || viewHome)();
  scrollTo(0, 0);
}
function route() {
  Voice.stop();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce && document.visibilityState === 'visible') {
    let done = false;
    const vt = document.startViewTransition(() => { done = true; render(); });
    vt.ready.catch(() => { }); vt.finished.catch(() => { });
    vt.updateCallbackDone.catch(() => { if (!done) { done = true; render(); } }); // aborted transition: still show the page
    setTimeout(() => { if (done) return; try { vt.skipTransition(); } catch (e) { } setTimeout(() => { if (!done) { done = true; render(); } }, 60); }, 450);
  }
  else { app.classList.remove('page-in'); render(); void app.offsetWidth; app.classList.add('page-in'); }
}
addEventListener('hashchange', route);

/* ---------- settings: language + audio toggles ---------- */
$$('.lang-switch button').forEach(b => b.onclick = () => {
  if (State.lang === b.dataset.lang) return;
  State.lang = b.dataset.lang; save(); applyStaticI18n(); Sound.click(); toast(t('lang_changed'));
  if (window.inGame) toast(t('in_game')); else route();
});
$('#musicBtn').onclick = () => { State.music = !State.music; save(); State.music ? Music.start() : Music.stop(); toast(t(State.music ? 'music_on' : 'music_off')); };
$('#soundBtn').onclick = () => { State.sound = !State.sound; save(); Sound.click(); toast(t(State.sound ? 'sfx_on' : 'sfx_off')); };
$('#voiceBtn').onclick = () => {
  State.voice = !State.voice; save();
  if (State.voice) { toast(t('voice_on')); Voice.say('Voice explanations are on. I will explain every mistake.'); } else { Voice.stop(); toast(t('voice_off')); }
};

applyStaticI18n(); refreshHud(); render(); app.classList.add('page-in');
