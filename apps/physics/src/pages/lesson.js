import { findLesson, lessons, credit } from '../data/lessons.js';
import { loadProgress } from '../progress.js';
import { icon } from './icons.js';
import { languageLabel } from '../engine/audio.js';
import { localise, switchLanguage } from '../i18n.js';

export async function renderLesson(app, slug) {
  const l = findLesson(slug);
  if (!l) { location.hash = '#/'; return; }
  const prog = loadProgress();
  const i = lessons.indexOf(l);
  const prev = lessons[i - 1], next = lessons[i + 1];
  app.innerHTML = `
  <div class="lesson-page" style="--accent:${l.color}">
    <header class="site-head">
      <a class="brand" href="#/"><img src="favicon.svg" alt="" width="34" height="34"><span><b>Smart Physics Lab</b><small>${credit}</small></span></a>
      <div class="play-head-actions"><button class="btn ghost sm lang" title="Language: English, తెలుగు or हिन्दी">${languageLabel()}</button><a class="btn ghost sm" href="#/" data-t>← All lessons</a></div>
    </header>
    <section class="lesson-hero">
      <div class="lh-icon">${icon(l.icon, 40)}</div>
      <div class="lh-text"><div class="eyebrow" data-t>Lesson ${l.no} · ${l.subject === 'physics' ? 'Physics' : 'Chemistry'}</div><h1 data-t>${l.title}</h1><p data-t>${l.blurb}</p>
        <div class="lh-actions"><a class="btn primary" href="#/lab/${l.experiments[0].id}" data-t>🔬 Digital Lab</a><a class="btn ghost" href="#/play/${l.slug}" data-t>🎮 Play &amp; Learn</a></div></div>
      <img class="lh-board" src="boards/lesson${l.no}.webp" alt="Chalkboard summary of ${l.title}" width="960" height="540">
    </section>
    <section class="exp-list">
      ${l.experiments.map((e, k) => {
        const s = prog[e.id] || 0;
        return `<a class="exp-card" href="#/lab/${e.id}">
          <div class="ec-thumb"><img src="thumbs/${e.id}.webp" alt="${e.title} — 3D lab" loading="lazy" width="640" height="400"><span class="ec-num">${String(k + 1).padStart(2, '0')}</span></div>
          <div class="ec-body">
            <div class="ec-tag"><span data-t>${e.activity}</span></div>
            <h3 data-t>${e.title}</h3>
            <p class="ec-short" data-t>${e.short}</p>
            <p class="ec-aim"><b data-t>Aim:</b> <span data-t>${e.aim}</span></p>
            <div class="ec-mat">${e.materials.slice(0, 5).map((m) => `<span data-t>${m}</span>`).join('')}${e.materials.length > 5 ? `<span>+${e.materials.length - 5}</span>` : ''}</div>
          </div>
          <div class="ec-side"><div class="stars sm">${[1, 2, 3].map((x) => `<span class="${x <= s ? 'on' : ''}">★</span>`).join('')}</div><span class="btn primary" data-t>Enter lab ▸</span></div>
        </a>`;
      }).join('')}
    </section>
    <nav class="lesson-nav">${prev ? `<a href="#/lesson/${prev.slug}" data-t>← Lesson ${prev.no}: ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#/lesson/${next.slug}" data-t>Lesson ${next.no}: ${next.title} →</a>` : ''}</nav>
  </div>`;
  localise(app);
  app.querySelector('.lang').onclick = (e) => { switchLanguage(); e.currentTarget.textContent = languageLabel(); };
  return () => {};
}
