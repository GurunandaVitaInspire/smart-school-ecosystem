'use strict';
/* ============ Math Trail FX: maths-desk cover, drag-to-tear intro, pleated cloth curtain ============ */

/* ---------- a maths desk drawn on the yellow paper (SVG + SMIL so it's GPU-light and silky) ---------- */
function mathDeskSVG() {
  const enter = (begin, dy = -34) => `<animate attributeName="opacity" from="0" to="1" begin="${begin}s" dur=".7s" fill="freeze"/>
    <animateTransform attributeName="transform" type="translate" additive="sum" from="0 ${dy}" to="0 0" begin="${begin}s" dur=".9s" fill="freeze" calcMode="spline" keySplines=".22 1 .36 1" keyTimes="0;1"/>`;
  const drift = (dur, dy = 8) => `<animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 ${-dy};0 0" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" keyTimes="0;.5;1"/>`;
  // ruler ticks
  let ruler = '';
  for (let mm = 0; mm <= 150; mm++) { const x = 20 + mm * 4.8, L = mm % 10 === 0 ? 26 : mm % 5 === 0 ? 18 : 10; ruler += `<line x1="${x}" y1="0" x2="${x}" y2="${L}" stroke="#5a4320" stroke-width="${mm % 10 ? 1 : 1.6}"/>`; if (mm % 10 === 0) ruler += `<text x="${x}" y="44" text-anchor="middle" font-size="15" font-weight="700" fill="#5a4320" font-family="Nunito">${mm / 10}</text>`; }
  // protractor ticks
  let prot = '';
  for (let d = 0; d <= 180; d += 5) { const a = Math.PI - d * Math.PI / 180, r1 = 190, r2 = d % 10 ? 176 : 164; prot += `<line x1="${r1 * Math.cos(a)}" y1="${-r1 * Math.sin(a)}" x2="${r2 * Math.cos(a)}" y2="${-r2 * Math.sin(a)}" stroke="#1E1B3A" stroke-width="${d % 30 ? 1.2 : 2}" opacity=".75"/>`; if (d % 30 === 0) prot += `<text x="${146 * Math.cos(a)}" y="${-146 * Math.sin(a) + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="#1E1B3A" opacity=".75" font-family="Nunito">${d}</text>`; }
  // graph-paper grid
  let grid = '';
  for (let k = 0; k <= 15; k++) grid += `<line x1="${k * 22}" y1="0" x2="${k * 22}" y2="264" stroke="#9cc3ff" stroke-width="${k % 5 ? .7 : 1.4}"/>`;
  for (let k = 0; k <= 12; k++) grid += `<line x1="0" y1="${k * 22}" x2="330" y2="${k * 22}" stroke="#9cc3ff" stroke-width="${k % 5 ? .7 : 1.4}"/>`;
  const pip = (x, y) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#1E1B3A"/>`;
  const die = (pips) => `<rect x="-40" y="-40" width="80" height="80" rx="16" fill="#fffdf8" stroke="#d8d2c3" stroke-width="2"/><rect x="-40" y="-40" width="80" height="80" rx="16" fill="url(#dieShade)"/>${pips}`;
  const chalk = [['π', 590, 120, 96, -8], ['√2', 760, 300, 64, 6], ['∑', 1490, 420, 90, 10], ['θ', 70, 830, 80, -6], ['∞', 1560, 560, 70, 0], ['x²', 1520, 880, 74, -10], ['sin', 880, 860, 60, 8], ['%', 1050, 40, 70, 12], ['÷', 560, 600, 70, -4], ['≠', 1430, 640, 60, 6], ['∠', 40, 470, 70, 0], ['△', 960, 880, 60, -8]];
  return `<svg class="desk" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <filter id="dsh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="8" dy="12" stdDeviation="9" flood-color="#5a3c00" flood-opacity=".28"/></filter>
    <filter id="dsh2" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="5" stdDeviation="4" flood-color="#5a3c00" flood-opacity=".3"/></filter>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e2b5"/><stop offset=".55" stop-color="#ecc985"/><stop offset="1" stop-color="#d9ab5f"/></linearGradient>
    <linearGradient id="pencilBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd54d"/><stop offset=".35" stop-color="#ffc21a"/><stop offset=".36" stop-color="#f2ae00"/><stop offset=".7" stop-color="#ffcd38"/><stop offset=".71" stop-color="#e09b00"/><stop offset="1" stop-color="#c98700"/></linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d8ba0"/><stop offset=".45" stop-color="#f4f4f8"/><stop offset=".7" stop-color="#a4a2b5"/><stop offset="1" stop-color="#6d6b80"/></linearGradient>
    <radialGradient id="dieShade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#b8ad96" stop-opacity=".45"/></radialGradient>
    <clipPath id="writeClip"><rect x="0" y="-80" width="0" height="120"><animate attributeName="width" from="0" to="420" begin="1.3s" dur="2.8s" fill="freeze" calcMode="spline" keySplines=".4 0 .6 1" keyTimes="0;1"/></rect></clipPath>
  </defs>

  <!-- faint chalk symbols -->
  ${chalk.map(([s, x, y, fs, r], k) => `<g class="px" data-d="${(k % 3) * 3 + 3}"><g transform="translate(${x} ${y}) rotate(${r})" opacity="0"><text font-family="Caveat, cursive" font-weight="700" font-size="${fs}" fill="#1E1B3A" fill-opacity=".14" text-anchor="middle">${s}</text>${enter(.15 + k * .06, -12)}${drift(5 + (k % 4), 6)}</g></g>`).join('')}

  <!-- graph paper with a parabola being drawn -->
  <g class="px" data-d="16"><g transform="translate(1020 70) rotate(6)" opacity="0" filter="url(#dsh)">
    ${enter(.35)}
    <rect width="330" height="264" fill="#ffffff"/>${grid}
    <line x1="0" y1="198" x2="330" y2="198" stroke="#1E1B3A" stroke-width="2.2"/><line x1="66" y1="0" x2="66" y2="264" stroke="#1E1B3A" stroke-width="2.2"/>
    <path d="M22 18 Q176 360 330 18" fill="none" stroke="#FF5A5F" stroke-width="4.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"><animate attributeName="stroke-dashoffset" from="1" to="0" begin="1.1s" dur="1.8s" fill="freeze" calcMode="spline" keySplines=".45 0 .25 1" keyTimes="0;1"/></path>
    <circle cx="110" cy="198" r="0" fill="#4C6FFF"><animate attributeName="r" values="0;9;6" begin="2.6s" dur=".5s" fill="freeze"/></circle>
    <circle cx="242" cy="198" r="0" fill="#4C6FFF"><animate attributeName="r" values="0;9;6" begin="2.8s" dur=".5s" fill="freeze"/></circle>
    <text x="250" y="40" font-family="Caveat, cursive" font-size="30" font-weight="700" fill="#FF5A5F" opacity="0">y = x² − 5x + 6<animate attributeName="opacity" from="0" to="1" begin="2.9s" dur=".6s" fill="freeze"/></text>
    <rect x="120" y="-16" width="96" height="30" fill="#fff3b0" opacity=".85" transform="rotate(-4 168 0)"/>
  </g></g>

  <!-- sticky note -->
  <g class="px" data-d="12"><g transform="translate(1390 300) rotate(-8)" opacity="0" filter="url(#dsh2)">
    ${enter(.55)}${drift(6, 5)}
    <path d="M0 0 H170 V150 L140 170 H0 Z" fill="#ff9ec4"/><path d="M140 170 L170 150 H140 Z" fill="#e57ea8"/>
    <text x="85" y="72" text-anchor="middle" font-family="Caveat, cursive" font-size="44" font-weight="700" fill="#1E1B3A">x = ?</text>
    <text x="85" y="120" text-anchor="middle" font-family="Caveat, cursive" font-size="28" font-weight="700" fill="#1E1B3A" opacity=".75">find me!</text>
  </g></g>

  <!-- protractor -->
  <g class="px" data-d="10"><g transform="translate(1270 640) rotate(-10)" opacity="0" filter="url(#dsh2)">
    ${enter(.7)}
    <path d="M-200 0 A200 200 0 0 1 200 0 Z" fill="#bfe3ff" fill-opacity=".42" stroke="#4C6FFF" stroke-opacity=".6" stroke-width="3"/>
    <path d="M-120 0 A120 120 0 0 1 120 0" fill="none" stroke="#4C6FFF" stroke-opacity=".45" stroke-width="2"/>
    ${prot}
    <circle r="7" fill="none" stroke="#1E1B3A" stroke-width="2"/>
    <line x1="0" y1="0" x2="0" y2="-200" stroke="#FF5A5F" stroke-width="2.5" opacity=".8"><animateTransform attributeName="transform" type="rotate" values="-60;55;-30;20;0" begin="1.6s" dur="3.4s" fill="freeze" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1" keyTimes="0;.3;.6;.85;1"/></line>
  </g></g>

  <!-- wooden ruler across the tear -->
  <g class="px" data-d="8"><g transform="translate(60 690) rotate(-7)" opacity="0" filter="url(#dsh)">
    ${enter(.5)}
    <rect width="760" height="78" rx="8" fill="url(#wood)" stroke="#b88a3e" stroke-width="2"/>
    <g transform="translate(0 4)">${ruler}</g>
    <text x="700" y="66" text-anchor="end" font-family="Fredoka" font-size="14" font-weight="700" fill="#5a4320" opacity=".7">cm · MATH TRAIL</text>
  </g></g>

  <!-- set square -->
  <g class="px" data-d="11"><g transform="translate(860 560) rotate(14)" opacity="0" filter="url(#dsh2)">
    ${enter(.8)}
    <path d="M0 0 L0 230 L230 230 Z M34 84 L34 196 L146 196 Z" fill="#9ef0d8" fill-opacity=".45" fill-rule="evenodd" stroke="#12B5A6" stroke-opacity=".7" stroke-width="3"/>
    <path d="M0 210 h20 v20" fill="none" stroke="#12B5A6" stroke-width="2"/>
    <text x="70" y="222" font-family="Nunito" font-size="15" font-weight="800" fill="#0b7e73" opacity=".8">45°</text>
  </g></g>

  <!-- compass drawing a circle -->
  <g class="px" data-d="14"><g transform="translate(470 760)" opacity="0">
    ${enter(.95, -20)}
    <path d="M110 0 A110 110 0 1 1 -110 0 A110 110 0 1 1 110 0" fill="none" stroke="#4B4867" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" opacity=".85"><animate attributeName="stroke-dashoffset" from="1" to=".1667" begin="1.4s" dur="3.2s" fill="freeze" calcMode="spline" keySplines=".45 0 .4 1" keyTimes="0;1"/></path>
    <circle r="4" fill="#1E1B3A"/>
    <g filter="url(#dsh2)"><animateTransform attributeName="transform" type="rotate" from="0" to="300" begin="1.4s" dur="3.2s" fill="freeze" calcMode="spline" keySplines=".45 0 .4 1" keyTimes="0;1"/>
      <line x1="0" y1="0" x2="55" y2="-150" stroke="url(#metal)" stroke-width="11" stroke-linecap="round"/>
      <line x1="110" y1="0" x2="55" y2="-150" stroke="url(#metal)" stroke-width="11" stroke-linecap="round"/>
      <rect x="103" y="-46" width="16" height="40" rx="3" fill="#ffc21a" stroke="#8a6300" stroke-width="1.5"/>
      <path d="M106 -6 L111 6 L116 -6 Z" fill="#3a3a4a"/>
      <circle cx="55" cy="-150" r="15" fill="url(#metal)" stroke="#5d5b70" stroke-width="2"/>
      <rect x="48" y="-190" width="14" height="30" rx="5" fill="#FF5A5F" stroke="#a8262b" stroke-width="1.5"/>
    </g>
  </g></g>

  <!-- handwritten formula with a pencil writing it -->
  <g class="px" data-d="6"><g transform="translate(700 455) rotate(-4)">
    <g clip-path="url(#writeClip)"><text font-family="Caveat, cursive" font-size="68" font-weight="700" fill="#2b2a3a" fill-opacity=".88">a² + b² = c²</text></g>
    <g opacity="0">${enter(1.1, -10)}
      <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;70 -5;135 3;205 -6;275 2;345 -3;400 0" begin="1.3s" dur="2.8s" fill="freeze" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1" keyTimes="0;.17;.33;.5;.67;.84;1"/>
      <g transform="translate(6 6) rotate(-38)" filter="url(#dsh2)">
        <path d="M0 0 L26 -9 L26 9 Z" fill="#f2d3a0"/><path d="M0 0 L9 -3 L9 3 Z" fill="#2b2a3a"/>
        <rect x="26" y="-9" width="250" height="18" fill="url(#pencilBody)"/>
        <rect x="276" y="-10" width="22" height="20" fill="url(#metal)"/>
        <rect x="298" y="-10" width="26" height="20" rx="5" fill="#ff8fb1"/>
      </g>
    </g>
  </g></g>

  <!-- dice -->
  <g class="px" data-d="18"><g transform="translate(1110 800)" opacity="0" filter="url(#dsh)">
    ${enter(1.0, -120)}<animateTransform attributeName="transform" type="rotate" additive="sum" values="-200;12;-4;0" begin="1.0s" dur="1.1s" fill="freeze" keyTimes="0;.6;.85;1"/>
    ${die(pip(-20, -20) + pip(20, 20) + pip(0, 0))}
  </g></g>
  <g class="px" data-d="20"><g transform="translate(1215 760) rotate(18)" opacity="0" filter="url(#dsh)">
    ${enter(1.15, -140)}<animateTransform attributeName="transform" type="rotate" additive="sum" values="160;-14;5;0" begin="1.15s" dur="1.2s" fill="freeze" keyTimes="0;.6;.85;1"/>
    ${die(pip(-20, -20) + pip(20, -20) + pip(-20, 20) + pip(20, 20) + pip(-20, 0) + pip(20, 0))}
  </g></g>

  <!-- sparkles -->
  ${[[640, 70], [930, 210], [180, 420], [1500, 220], [760, 820]].map(([x, y], k) => `<g transform="translate(${x} ${y})"><path d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z" fill="#fffdf8"><animateTransform attributeName="transform" type="scale" values="0;1.2;0" dur="2.4s" begin="${1.5 + k * .45}s" repeatCount="indefinite"/></path></g>`).join('')}
</svg>`;
}

/* ---------- yellow cover: drag the curl (or click) to tear it open ---------- */
function tearIntro() {
  introTorn = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pts = []; for (let x = 0; x < 100; x += 1.4 + Math.random() * 2.2) pts.push([x, 64 + (x - 50) * .12 + (Math.random() - .5) * 4.5]); pts.push([100, 70 + (Math.random() - .5) * 3]);
  const poly = (arr, dy, top) => { const e = arr.map(([x, y]) => `${x.toFixed(1)}% ${(y + dy).toFixed(1)}%`); return `polygon(${top ? ['0% 0%', '100% 0%', ...e.reverse()] : [...e, '100% 100%', '0% 100%']})`; };
  const desk = mathDeskSVG();
  const c = h(`<div class="tear-cover" role="button" tabindex="0" aria-label="${t('tear_h')}">
    <div class="half top"><div class="fringe" style="clip-path:${poly(pts, 1.4, true)}"></div><div class="face" style="clip-path:${poly(pts, 0, true)}">${desk}</div></div>
    <div class="half bottom"><div class="fringe" style="clip-path:${poly(pts, -1.4, false)}"></div><div class="face" style="clip-path:${poly(pts, 0, false)}">${desk}</div></div>
    <div class="tear-msg"><span class="tear-chip">Class 10 · ${Games.length} games</span><h1>${t('tear_h')}</h1><p>${t('tear_p')}</p></div>
    <div class="curl"><span class="curl-hint">← pull</span></div></div>`);
  document.body.appendChild(c);
  c.focus({ preventScroll: true });
  const top = $('.half.top', c), bot = $('.half.bottom', c), curl = $('.curl', c), pxs = $$('.px', c);
  const tearY = pts[pts.length - 1][1]; curl.style.top = `calc(${tearY}% - 95px)`;

  /* parallax: desk objects drift with the pointer like they're lying at different heights */
  let mx = 0, my = 0, tx = 0, ty = 0, praf = 0;
  const par = () => { mx += (tx - mx) * .08; my += (ty - my) * .08; pxs.forEach(g => { const d = +g.dataset.d; g.style.transform = `translate(${(mx * d).toFixed(2)}px,${(my * d).toFixed(2)}px)`; }); praf = Math.abs(tx - mx) + Math.abs(ty - my) > .001 && c.isConnected ? requestAnimationFrame(par) : 0; };
  c.addEventListener('pointermove', e => { if (reduced) return; tx = (e.clientX / innerWidth - .5) * -1.4; ty = (e.clientY / innerHeight - .5) * -1.4; if (!praf) praf = requestAnimationFrame(par); });

  /* tearing */
  let state = 'idle', sx = 0, prog = 0;
  const setProg = p => {
    prog = p; const gap = p * 18;
    top.style.transform = `translateY(${-gap}px) rotate(${-p * .8}deg)`; bot.style.transform = `translateY(${gap}px) rotate(${p * .5}deg)`;
    curl.style.transform = `translateX(${-p * innerWidth * .55}px) rotate(${-p * 8}deg) scaleY(${1 - p * .15})`;
  };
  const finish = () => {
    if (state === 'done') return; state = 'done'; Sound.whoosh(); setTimeout(() => Sound.whoosh(), 260);
    c.classList.add('open');
    if (reduced) { c.remove(); return; }
    const from = prog, ease = 'cubic-bezier(.55,.05,.2,1)';
    curl.animate([{ transform: curl.style.transform, opacity: 1 }, { transform: `translateX(${-innerWidth * 1.05}px) rotate(-30deg) scaleY(.7)`, opacity: 0 }], { duration: 900 * (1 - from * .5), easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    top.animate([{ transform: top.style.transform }, { transform: `translate(-1%, -9%) rotate(-2.5deg)`, offset: .3 }, { transform: 'translate(-5%, -122%) rotate(-11deg)' }], { duration: 1600, delay: 220, easing: ease, fill: 'forwards' });
    bot.animate([{ transform: bot.style.transform }, { transform: `translate(1%, 7%) rotate(2deg)`, offset: .3 }, { transform: 'translate(5%, 122%) rotate(9deg)' }], { duration: 1650, delay: 300, easing: ease, fill: 'forwards' })
      .onfinish = () => c.remove();
  };
  c.addEventListener('pointerdown', e => { if (state !== 'idle') return; state = 'drag'; sx = e.clientX; c.setPointerCapture(e.pointerId); c.classList.add('grabbing'); });
  c.addEventListener('pointermove', e => { if (state !== 'drag') return; setProg(clamp((sx - e.clientX) / (innerWidth * .5), 0, 1)); if (prog > .45) finish(); });
  c.addEventListener('pointerup', () => { if (state !== 'drag') return; c.classList.remove('grabbing'); state = 'idle'; finish(); });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } });
}

/* ---------- pleated cloth curtain driven by a soft spring ---------- */
function mountCloth(th, msgHTML, onOpen) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 18, GATHER = .07;
  const cloth = h(`<div class="cloth"><div class="rod"><i class="cap l"></i><i class="cap r"></i></div>
    <div class="pleats">${Array.from({ length: N }, (_, i) => `<span class="pleat" style="--k:${i}"><b class="ring"></b><i class="fold"></i></span>`).join('')}</div>
    <div class="cloth-msg">${msgHTML}</div></div>`);
  const pull = h(`<div class="puller" role="button" tabindex="0" aria-label="Open curtain">🤚<small>${t('pull')}</small></div>`);
  th.append(cloth, pull);
  const pleats = $$('.pleat', cloth), folds = $$('.fold', cloth), msg = $('.cloth-msg', cloth);
  let p = 0, v = 0, target = 0, raf = 0, last = 0, dragging = false, opened = false, settleUntil = 0;
  const smooth = x => x * x * (3 - 2 * x);

  const layout = now => {
    const W = th.clientWidth, pw = W / N, gw = W * GATHER;
    const time = now / 1000, motion = Math.min(1, Math.abs(v) * 1.6);
    for (let i = 0; i < N; i++) {
      // the leading (right) pleats start moving first; the rest are dragged along
      const lag = (N - 1 - i) / (N - 1) * .38, pi = smooth(clamp((p - lag * (1 - p)) / (1 - lag * .2), 0, 1.04));
      const x0 = i * pw, xg = i * (gw / N), x = x0 + (xg - x0) * pi;
      const sxs = 1 - .62 * clamp(pi, 0, 1);
      const sway = Math.sin(time * 2.1 + i * .7) * (.35 + motion * 2.2) * (1 - .5 * clamp(pi, 0, 1));
      const skew = clamp(v * 9 * (.35 + i / N), -16, 16) + sway;
      pleats[i].style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${skew.toFixed(2)}deg) scaleX(${sxs.toFixed(3)})`;
      folds[i].style.opacity = (.12 + .55 * clamp(pi, 0, 1)).toFixed(3);
    }
    msg.style.opacity = clamp(1 - p * 2.6, 0, 1).toFixed(3);
    msg.style.transform = `translateX(${(-p * 120).toFixed(1)}px)`;
    const edge = (N - 1) * pw + ((N - 1) * (gw / N) - (N - 1) * pw) * smooth(clamp(p, 0, 1)) + pw * (1 - .62 * clamp(p, 0, 1));
    pull.style.left = `${(edge - 104).toFixed(1)}px`;
  };
  const step = now => {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now;
    if (!dragging) {
      const k = 11, c = 2 * Math.sqrt(k) * .78; // slow, soft, a little overshoot like heavy fabric
      for (let s = 0; s < 3; s++) { v += (k * (target - p) - c * v) * dt / 3; p += v * dt / 3; }
    }
    layout(now);
    const moving = dragging || Math.abs(target - p) > .0008 || Math.abs(v) > .0008 || now < settleUntil;
    raf = moving && th.isConnected ? requestAnimationFrame(step) : (last = 0, 0);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  const open = () => {
    if (opened) return; opened = true; target = 1; settleUntil = performance.now() + 4200;
    th.classList.add('open'); cloth.classList.add('opening'); Sound.whoosh();
    if (reduced) { p = 1; v = 0; layout(performance.now()); } else kick();
    onOpen && onOpen();
  };
  let sx = 0, sp = 0, lx = 0, lt = 0;
  pull.addEventListener('pointerdown', e => { if (opened) return; dragging = true; sx = lx = e.clientX; lt = performance.now(); sp = p; pull.setPointerCapture(e.pointerId); pull.classList.add('held'); kick(); });
  pull.addEventListener('pointermove', e => {
    if (!dragging) return; const now = performance.now();
    const np = clamp(sp + (sx - e.clientX) / (th.clientWidth * .75), 0, 1);
    v = v * .6 + ((np - p) / Math.max(.008, (now - lt) / 1000)) * .4; p = np; lx = e.clientX; lt = now;
  });
  pull.addEventListener('pointerup', e => {
    if (!dragging) return; dragging = false; pull.classList.remove('held');
    if (p > .22 || Math.abs(sx - e.clientX) < 6) open(); else { target = 0; kick(); }
  });
  pull.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  cloth.addEventListener('click', open);
  /* an idle breeze so the cloth feels alive before it's pulled */
  settleUntil = performance.now() + 2500; layout(performance.now()); if (!reduced) kick();
  return { open };
}
