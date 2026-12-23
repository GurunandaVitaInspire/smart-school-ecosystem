'use strict';
/* =================== CLASS 10: geometry, trig & mensuration =================== */
const sqrtLabel = n => { const s = Math.sqrt(n); if (Number.isInteger(s)) return String(s); let k = 1, m = n; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; m = n / (i * i); break; } return (k > 1 ? k : '') + '√' + m; };

/* ---------- 9. Treasure Map (Coordinate geometry) ---------- */
addGame({
  id: 'treasure', stage: 'class10', icon: '🏴‍☠️', color: '#e3c38f', title: 'Treasure Map', chapter: 'Coordinate Geometry',
  learn: {
    big: 'Every place has an address (x, y)', formula: 'd = √((x₂−x₁)² + (y₂−y₁)²)',
    html: `<p><b>Distance</b> between two points is just Pythagoras on the grid: walk across, walk up, the straight path is the hypotenuse.</p>
           <p><b>Midpoint</b> = average of the coordinates: ((x₁+x₂)/2, (y₁+y₂)/2).<br><b>Section formula</b> (ratio m : n): ((mx₂ + nx₁)/(m+n), (my₂ + ny₁)/(m+n)).</p>`,
    real: '📱 GPS apps use coordinates to compute distances between you and every shop around you.',
    back: 'Midpoint = ((x₁+x₂)/2, (y₁+y₂)/2)<br>Section: (mx₂+nx₁)/(m+n)'
  },
  coach: r => ['Dig where the treasure is buried. Click a grid point!', 'Dig where the treasure is buried. Click a grid point!', 'Ratio clue! Split the path in the right ratio.', 'How far is the walk, as the crow flies?', 'Final treasure. Read the clue carefully!'][r],
  round(api, r) {
    const mode = ['mid', 'mid', 'sec', 'dist', R.pick(['mid', 'sec'])][r];
    const P = Plane({ xmin: 0, xmax: 10, ymin: 0, ymax: 10, w: 460, h: 460 });
    P.svg.insertAdjacentHTML('afterbegin', `<rect width="460" height="460" fill="#f3e2bf"/>`);
    api.stage.appendChild(P.svg);
    let A, B, T, m = 1, n = 2;
    if (mode === 'mid') { A = [R.int(0, 10), R.int(0, 10)]; do { B = [R.int(0, 10), R.int(0, 10)]; } while ((B[0] - A[0]) % 2 || (B[1] - A[1]) % 2 || (A[0] === B[0] && A[1] === B[1])); T = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; }
    if (mode === 'sec') { [m, n] = R.pick([[1, 2], [2, 1]]); A = [R.int(0, 4), R.int(0, 4)]; B = [A[0] + 3 * R.int(1, 2), A[1] + 3 * R.int(0, 2)]; if (Math.random() < .5) B[1] = A[1] + 3 * R.int(1, 2); T = [(m * B[0] + n * A[0]) / (m + n), (m * B[1] + n * A[1]) / (m + n)]; }
    if (mode === 'dist') { const [dx, dy] = R.pick([[3, 4], [4, 3], [6, 8], [8, 6], [2, 3], [1, 2], [5, 5], [4, 4]]); A = [R.int(0, 10 - dx), R.int(0, 10 - dy)]; B = [A[0] + dx, A[1] + dy]; }
    const mk = (p, e, lab) => `<g transform="translate(${P.sx(p[0])},${P.sy(p[1])})"><text y="8" text-anchor="middle" font-size="30">${e}</text><text x="18" y="-14" font-size="13" font-weight="800">${lab}(${p[0]}, ${p[1]})</text></g>`;
    P.svg.querySelector('.grid').insertAdjacentHTML('afterend', `<g>${mk(A, '🌴', 'A')}${mk(B, '🪨', 'B')}</g>`);
    if (mode === 'dist') {
      api.prompt(`How far is 🌴 A(${A}) from 🪨 B(${B})?`);
      const d2 = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2, dx = B[0] - A[0], dy = B[1] - A[1];
      const right = sqrtLabel(d2);
      const opts = optionSet({ label: right, ok: true }, [
        { label: String(dx + dy), why: `${dx + dy} is the walk along the grid lines (${dx} across + ${dy} up). The straight path is shorter: the hypotenuse!` },
        { label: String(d2), why: `You forgot the square root at the end: d² = ${d2}, so d = √${d2}.` },
        { label: sqrtLabel(Math.abs(dx * dx - dy * dy) || 2), why: `Pythagoras <b>adds</b> the squares: (Δx)² <b>+</b> (Δy)².` },
        { label: sqrtLabel(dx + dy), why: `Square each difference first, then add.` }
      ]);
      choices(api.stage, opts, async (o, b, wrap) => {
        lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        const tri = h(`<svg><g><path d="M${P.sx(A[0])} ${P.sy(A[1])} L${P.sx(B[0])} ${P.sy(A[1])} L${P.sx(B[0])} ${P.sy(B[1])}" stroke="#4C6FFF" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
          <path class="hyp" d="M${P.sx(A[0])} ${P.sy(A[1])} L${P.sx(B[0])} ${P.sy(B[1])}" stroke="#FF5A5F" stroke-width="4" fill="none"/>
          <text x="${(P.sx(A[0]) + P.sx(B[0])) / 2}" y="${P.sy(A[1]) + 18}" text-anchor="middle" font-weight="800" fill="#4C6FFF">${dx}</text>
          <text x="${P.sx(B[0]) + 10}" y="${(P.sy(A[1]) + P.sy(B[1])) / 2}" font-weight="800" fill="#4C6FFF">${dy}</text></g></svg>`).firstElementChild;
        P.marks.appendChild(tri); await animateStroke($('.hyp', tri), 700);
        api.finish(!!o.ok, { question: `Distance between (${A}) and (${B})`, wrong: o.why, explain: `d = √((${B[0]}−${A[0]})² + (${B[1]}−${A[1]})²) = √(${dx * dx} + ${dy * dy}) = √${d2} = <b>${right}</b>` });
      });
      return;
    }
    api.prompt(mode === 'mid' ? `Treasure is exactly <b>halfway</b> between 🌴 and 🪨` : `Treasure divides 🌴A → 🪨B in the ratio <b>${m} : ${n}</b>`);
    let locked = false;
    P.svg.addEventListener('click', async e => {
      if (locked) return; locked = true;
      const p = svgPt(P.svg, e), v = P.inv(p.x, p.y), g = [Math.round(v.x), Math.round(v.y)];
      Sound.click();
      P.marks.innerHTML = `<text x="${P.sx(g[0])}" y="${P.sy(g[1]) + 8}" text-anchor="middle" font-size="26">⛏️</text>`;
      await wait(400);
      const line = h(`<svg><path d="M${P.sx(A[0])} ${P.sy(A[1])} L${P.sx(B[0])} ${P.sy(B[1])}" stroke="#FF5A5F" stroke-width="3" stroke-dasharray="7 6" fill="none"/></svg>`).firstElementChild;
      P.marks.appendChild(line); await animateStroke(line, 600);
      P.marks.insertAdjacentHTML('beforeend', `<text x="${P.sx(T[0])}" y="${P.sy(T[1]) + 10}" text-anchor="middle" font-size="34">💰</text>`);
      const ok = g[0] === T[0] && g[1] === T[1];
      api.finish(ok, {
        question: mode === 'mid' ? `Midpoint of (${A}) and (${B})` : `Point dividing (${A})→(${B}) in ratio ${m}:${n}`,
        wrong: `You dug at (${g}), but the treasure was at (${T}).` + (mode === 'sec' && g[0] === (n * B[0] + m * A[0]) / (m + n) && g[1] === (n * B[1] + m * A[1]) / (m + n) ? ' You swapped m and n: m goes with the far point B.' : ''),
        explain: mode === 'mid' ? `Midpoint = ((${A[0]} + ${B[0]})/2, (${A[1]} + ${B[1]})/2) = <b>(${T})</b>. It’s just the average!`
          : `Section formula: x = (${m}·${B[0]} + ${n}·${A[0]})/${m + n} = ${T[0]}, y = (${m}·${B[1]} + ${n}·${A[1]})/${m + n} = ${T[1]} → <b>(${T})</b>.<br>${m} : ${n} means the treasure is <b>${m}/${m + n}</b> of the way from A to B.`
      });
    });
  }
});

/* ---------- 10. Shadow Detective (Triangles: similarity & BPT) ---------- */
addGame({
  id: 'shadow', stage: 'class10', icon: '🌞', color: '#ffe066', title: 'Shadow Detective', chapter: 'Triangles',
  learn: {
    big: 'Same shape, different size', formula: 'Similar △s: AB/DE = BC/EF = CA/FD',
    html: `<p>At the same moment, the sun’s rays hit everything at the <b>same angle</b>. So a stick and its shadow form a triangle <b>similar</b> to a tower and its shadow: same angles, proportional sides.</p>
           <p><b>Basic Proportionality Theorem (Thales):</b> a line parallel to one side of a triangle divides the other two sides in the <b>same ratio</b>: AD/DB = AE/EC.</p>`,
    real: '🏛️ Thales measured the height of an Egyptian pyramid using just a stick and shadows!',
    back: 'Ratios of matching sides are equal<br>DE ∥ BC ⇒ AD/DB = AE/EC'
  },
  coach: r => r % 2 === 0 ? 'Use the stick’s shadow to measure the tower, no climbing allowed!' : 'The red line is parallel to the base. Use Thales’ theorem!',
  round(api, r) {
    const W = 640, H = 300, G = 260;
    if (r % 2 === 0) {
      const h1 = R.pick([2, 3, 4, 6]), s1 = R.pick([1, 2, 3, 4, 5].filter(s => s !== h1)), k = R.pick([3, 4, 5, 6, 7]), s2 = s1 * k, h2 = h1 * k;
      api.prompt(`Stick: ${h1} m tall, shadow ${s1} m. Tower’s shadow: ${s2} m. Tower height?`);
      const sc = Math.min(200 / h2, 330 / s2), sc1 = 24;
      const svg = h(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
        <circle cx="590" cy="40" r="26" fill="#FFB627" stroke="#1E1B3A" stroke-width="3"/>
        <rect x="0" y="${G}" width="${W}" height="40" fill="#9bd17a"/>
        <g transform="translate(${30 + s1 * sc1},0)"><line x1="0" y1="${G}" x2="0" y2="${G - h1 * sc1}" stroke="#6b4f2a" stroke-width="6"/>
          <path d="M0 ${G} L${-s1 * sc1} ${G}" stroke="#555" stroke-width="7"/><path d="M0 ${G - h1 * sc1} L${-s1 * sc1} ${G}" stroke="#FFB627" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="8" y="${G - h1 * sc1 / 2}" font-weight="800">${h1} m</text><text x="${-s1 * sc1 / 2}" y="${G + 20}" text-anchor="middle" font-weight="800" font-size="12">${s1} m</text></g>
        <g transform="translate(${180 + s2 * sc},0)"><rect x="-14" y="${G - h2 * sc}" width="28" height="${h2 * sc}" fill="#c9b3ff" stroke="#1E1B3A" stroke-width="3"/>
          <path d="M-14 ${G} L${-14 - s2 * sc} ${G}" stroke="#555" stroke-width="7"/><path d="M0 ${G - h2 * sc} L${-14 - s2 * sc} ${G}" stroke="#FFB627" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="20" y="${G - h2 * sc / 2}" font-weight="800" font-size="22">?</text><text x="${-14 - s2 * sc / 2}" y="${G + 20}" text-anchor="middle" font-weight="800">${s2} m</text></g></svg>`);
      api.stage.appendChild(svg);
      const opts = optionSet({ label: `${h2} m`, ok: true }, [
        { label: `${fmtNum(s2 * s1 / h1)} m`, why: `Ratio flipped. Match height-to-shadow on both: h/${s2} = ${h1}/${s1}.` },
        { label: `${h1 + s2 - s1} m`, why: `Similar triangles scale by <b>multiplying</b>, not by adding the difference.` },
        { label: `${s2} m`, why: `Height = shadow only when the sun is at 45°. Here height/shadow = ${h1}/${s1}.` }
      ]);
      choices(api.stage, opts, (o, b, wrap) => { lockChoices(wrap, `${h2} m`); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `Stick ${h1} m, shadow ${s1} m; tower shadow ${s2} m`, wrong: o.why, explain: `Same sun angle → similar triangles:<br>tower/${s2} = ${h1}/${s1} → tower = ${s2} × ${h1}/${s1} = <b>${h2} m</b>. (Everything is ${k}× bigger.)` }); });
    } else {
      const AD = R.int(2, 6), k = R.pick([2, 3]), DB = R.pick([2, 3, 4, 5, 6].filter(v => v !== AD)), AE = AD * k, EC = DB * k;
      api.prompt(`DE ∥ BC. AD = ${AD}, DB = ${DB}, AE = ${AE}. Find EC.`);
      const svg = h(`<svg viewBox="0 0 520 300" width="520" height="300">
        <path d="M260 20 L60 270 L460 270 Z" fill="#fff6cf" stroke="#1E1B3A" stroke-width="3"/>
        <line x1="${260 - 200 * .45}" y1="${20 + 250 * .45}" x2="${260 + 200 * .45}" y2="${20 + 250 * .45}" stroke="#FF5A5F" stroke-width="4"/>
        <g font-weight="800" font-size="18"><text x="252" y="14">A</text><text x="40" y="285">B</text><text x="466" y="285">C</text><text x="${260 - 200 * .45 - 26}" y="${20 + 250 * .45}">D</text><text x="${260 + 200 * .45 + 8}" y="${20 + 250 * .45}">E</text></g>
        <g font-weight="800" fill="#4C6FFF"><text x="175" y="80">${AD}</text><text x="100" y="210">${DB}</text><text x="330" y="80">${AE}</text><text x="400" y="210">?</text></g></svg>`);
      api.stage.appendChild(svg);
      const opts = optionSet({ label: String(EC), ok: true }, [
        { label: fmtNum(AE * AD / DB), why: `Ratio upside-down. It’s AD/DB = AE/EC, so EC = AE × DB / AD.` },
        { label: String(AE + DB - AD), why: `Sides are <b>proportional</b> (multiply), not just shifted by adding.` },
        { label: String(DB), why: `EC equals DB only if AD = AE. Use the ratio!` },
        { label: String(AE * DB), why: `You multiplied AE × DB but forgot to divide by AD.` },
        { label: String(EC + AD), why: `Check with the ratio: AD/DB must equal AE/EC.` }
      ]);
      choices(api.stage, opts, (o, b, wrap) => { lockChoices(wrap, String(EC)); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `DE ∥ BC, AD=${AD}, DB=${DB}, AE=${AE}; EC=?`, wrong: o.why, explain: `BPT: AD/DB = AE/EC → ${AD}/${DB} = ${AE}/EC → EC = ${AE} × ${DB} / ${AD} = <b>${EC}</b>.` }); });
    }
  }
});

/* ---------- 11. Trig Tower (Trigonometry + applications) ---------- */
addGame({
  id: 'trig', stage: 'class10', icon: '🔭', color: '#8fd3ff', title: 'Trig Telescope', chapter: 'Trigonometry & Heights',
  learn: {
    big: 'Angles + one distance = any height', formula: 'tan θ = Opposite / Adjacent',
    html: `<p>In a right triangle, <b>SOH-CAH-TOA</b>: sin θ = Opp/Hyp, cos θ = Adj/Hyp, tan θ = Opp/Adj.</p>
           <p>Standing a known distance from a tower and measuring the <b>angle of elevation</b>, you get: <b>height = distance × tan θ</b>.<br>Remember: tan 30° = 1/√3 ≈ 0.577, tan 45° = 1, tan 60° = √3 ≈ 1.732.</p>`,
    real: '🛩️ Pilots, surveyors and engineers measure heights of mountains and buildings this way.',
    back: 'sin 30° = ½ · cos 60° = ½<br>tan 45° = 1 · tan 60° = √3'
  },
  coach: () => 'Drag the slider to aim the telescope at the TOP of the tower. Watch the ratios change!',
  round(api, r) {
    const th = R.pick([30, 45, 60]), d = R.pick(th === 60 ? [10, 20, 30] : [20, 30, 40, 50]), ht = d * Math.tan(th * Math.PI / 180);
    api.prompt(`Tower is <b>${d} m</b> away. Find its height.`);
    const W = 620, H = 340, G = 300, ox = 60, sc = Math.min(440 / d, 260 / ht), tx = ox + d * sc;
    const svg = h(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <rect x="0" y="${G}" width="${W}" height="40" fill="#9bd17a"/>
      <rect x="${tx - 3}" y="${G - ht * sc}" width="34" height="${ht * sc}" fill="#ff9e9e" stroke="#1E1B3A" stroke-width="3"/>
      ${Array.from({ length: Math.floor(ht * sc / 30) }, (_, i) => `<rect x="${tx + 6}" y="${G - 22 - i * 30}" width="16" height="12" fill="#fff6cf" stroke="#1E1B3A" stroke-width="1.5"/>`).join('')}
      <text x="${tx + 14}" y="${G - ht * sc - 8}" text-anchor="middle" font-size="22">🚩</text>
      <line x1="${ox}" y1="${G + 16}" x2="${tx}" y2="${G + 16}" stroke="#1E1B3A" stroke-width="2"/>
      <text x="${(ox + tx) / 2}" y="${G + 32}" text-anchor="middle" font-weight="800">${d} m</text>
      <path class="tri" fill="rgba(47,111,222,.12)" stroke="none"/>
      <line class="ray" x1="${ox}" y1="${G}" stroke="#FF5A5F" stroke-width="4" stroke-linecap="round"/>
      <path class="arc" fill="none" stroke="#1E1B3A" stroke-width="2"/>
      <text class="ang" font-weight="800" font-size="16"></text>
      <text x="${ox - 6}" y="${G + 4}" text-anchor="end" font-size="30">🧍</text></svg>`);
    api.stage.appendChild(svg);
    const slider = h('<input type="range" min="5" max="80" value="15" aria-label="angle of elevation">');
    const read = h('<div class="readout"></div>');
    api.stage.append(slider, read);
    const L = 700; let locked = false;
    const upd = () => {
      const a = +slider.value, rad = a * Math.PI / 180, ex = ox + L * Math.cos(rad), ey = G - L * Math.sin(rad);
      const ray = $('.ray', svg); ray.setAttribute('x2', ex); ray.setAttribute('y2', ey);
      const hy = Math.tan(rad) * d * sc;
      $('.tri', svg).setAttribute('d', `M${ox} ${G} L${tx} ${G} L${tx} ${G - hy} Z`);
      $('.arc', svg).setAttribute('d', `M${ox + 50} ${G} A50 50 0 0 0 ${ox + 50 * Math.cos(rad)} ${G - 50 * Math.sin(rad)}`);
      const at = $('.ang', svg); at.setAttribute('x', ox + 58); at.setAttribute('y', G - 10); at.textContent = a + '°';
      read.innerHTML = `<span class="tag">θ = <b>${a}°</b></span><span class="tag">sin θ = <b>${Math.sin(rad).toFixed(3)}</b></span><span class="tag">cos θ = <b>${Math.cos(rad).toFixed(3)}</b></span><span class="tag">tan θ = <b>${Math.tan(rad).toFixed(3)}</b></span>`;
      if (Math.abs(a - th) === 0 && !locked) lock();
    };
    const lock = () => {
      locked = true; slider.disabled = true; Sound.good(); $('.ray', svg).setAttribute('stroke', '#16A06A');
      api.say(`🎯 Locked on! The angle of elevation is <b>${th}°</b>. Now, how tall is the tower?`);
      const right = `${fmtNum(ht)} m`;
      const opts = optionSet({ label: right, ok: true }, [
        { label: `${fmtNum(d * Math.sin(th * Math.PI / 180))} m`, why: `sin uses the <b>hypotenuse</b> (the slanted line of sight), which we don’t know. We know the adjacent side, so use <b>tan</b>.` },
        { label: `${fmtNum(d / Math.tan(th * Math.PI / 180))} m`, why: `You divided. tan θ = height/distance, so height = distance <b>×</b> tan θ.` },
        { label: `${fmtNum(d * Math.cos(th * Math.PI / 180))} m`, why: `cos θ = Adj/Hyp. It links the distance to the line of sight, not the height.` }
      ]);
      choices(api.stage, opts, (o, b, wrap) => { lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        const exact = th === 45 ? `${d}` : th === 60 ? `${d}√3` : `${d}/√3`;
        api.finish(!!o.ok, { question: `Tower ${d} m away, angle of elevation ${th}°: height?`, wrong: o.why, explain: `Opposite = height, Adjacent = ${d} m → <b>tan ${th}° = h / ${d}</b><br>h = ${d} × tan ${th}° = ${exact} ≈ <b>${fmtNum(ht)} m</b>` }); });
    };
    slider.oninput = () => { Sound.tone(300 + slider.value * 8, .03, 'square', 0, .03); upd(); };
    upd();
  }
});

/* ---------- 12. Pizza Sector (Areas related to circles) ---------- */
addGame({
  id: 'sector', stage: 'class10', icon: '🥧', color: '#ffc4a3', title: 'Slice the Pie', chapter: 'Areas Related to Circles',
  learn: {
    big: 'A slice is a fraction of the whole circle', formula: 'Sector area = (θ/360) × πr²',
    html: `<p>A full turn is <b>360°</b>. A slice (sector) with angle θ is just <b>θ/360</b> of the whole circle.</p>
           <p>So: <b>Area</b> = (θ/360) × πr² and <b>Arc length</b> = (θ/360) × 2πr. Don’t mix them up: area is in square units, length isn’t!</p>`,
    real: '⏰ The area a clock’s minute hand sweeps in 15 minutes = a 90° sector.',
    back: 'Area = θ/360 × πr²<br>Arc = θ/360 × 2πr'
  },
  coach: () => 'Drag the red handle around the pie to cut the right angle. Then work out the area!',
  round(api, r) {
    const rr = R.pick([7, 14, 21]), th = R.pick([30, 45, 60, 90, 120, 135, 180, 270]);
    const area = th / 360 * 22 / 7 * rr * rr;
    api.prompt(`Cut a <b>${th}°</b> slice from a pie of radius <b>${rr} cm</b>`);
    const C = 170, Rp = 130;
    const svg = h(`<svg viewBox="0 0 340 340" width="340" height="340">
      <circle cx="${C}" cy="${C}" r="${Rp + 10}" fill="#d9a35a" stroke="#1E1B3A" stroke-width="4"/>
      <circle cx="${C}" cy="${C}" r="${Rp}" fill="#ffe7a3" stroke="#b07a2a" stroke-width="2"/>
      <path class="sec" fill="#FF5A5F" opacity=".8" stroke="#1E1B3A" stroke-width="3"/>
      <line x1="${C}" y1="${C}" x2="${C + Rp}" y2="${C}" stroke="#1E1B3A" stroke-width="3"/>
      <text class="lab" x="${C}" y="${C + 40}" text-anchor="middle" font-weight="800" font-size="22"></text>
      <circle class="hdl" r="14" fill="#FF5A5F" stroke="#1E1B3A" stroke-width="3" style="cursor:grab"/></svg>`);
    api.stage.appendChild(svg);
    let ang = 15, drag = false, stage = 'cut';
    const upd = () => {
      const a = ang * Math.PI / 180, ex = C + Rp * Math.cos(a), ey = C - Rp * Math.sin(a);
      $('.sec', svg).setAttribute('d', `M${C} ${C} L${C + Rp} ${C} A${Rp} ${Rp} 0 ${ang > 180 ? 1 : 0} 0 ${ex} ${ey} Z`);
      const hd = $('.hdl', svg); hd.setAttribute('cx', ex); hd.setAttribute('cy', ey); $('.lab', svg).textContent = ang + '°';
    };
    const move = e => { if (!drag || stage !== 'cut') return; e.preventDefault(); const p = svgPt(svg, e); let a = Math.atan2(C - p.y, p.x - C) * 180 / Math.PI; if (a < 0) a += 360; const na = Math.max(15, Math.round(a / 15) * 15) % 360 || 360; if (na !== ang) { ang = na; Sound.tone(500 + ang, .03, 'square', 0, .03); upd(); } };
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); });
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', () => drag = false);
    upd();
    const cut = h('<button class="btn primary big">🔪 Cut!</button>'); api.controls.appendChild(cut);
    cut.onclick = () => {
      if (ang !== th) return api.mistake(`Cut a ${th}° sector`, `Cut ${ang}°`, `That slice is ${ang}°. You need ${th}°. A right angle (90°) is a quarter turn; 180° is a straight line.`);
      stage = 'area'; cut.remove(); Sound.pop();
      api.say(`Perfect ${th}° slice! It’s <b>${th}/360 = ${frac(th, 360)}</b> of the pie. Now its area? (π = 22/7)`);
      const right = `${fmtNum(area)} cm²`;
      const opts = optionSet({ label: right, ok: true }, [
        { label: `${fmtNum(th / 360 * 2 * 22 / 7 * rr)} cm²`, why: `That’s the <b>arc length</b> formula (2πr). Area uses <b>πr²</b>.` },
        { label: `${fmtNum(th / 180 * 22 / 7 * rr * rr)} cm²`, why: `A full circle is <b>360°</b>, not 180°.` },
        { label: `${fmtNum(22 / 7 * rr * rr)} cm²`, why: `That’s the <b>whole</b> pie. You need only ${frac(th, 360)} of it.` }
      ]);
      choices(api.stage, opts, (o, b, wrap) => { lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `Area of ${th}° sector, r = ${rr} cm`, wrong: o.why, explain: `Area = (${th}/360) × (22/7) × ${rr}² = ${frac(th, 360)} × ${fmtNum(22 / 7 * rr * rr)} = <b>${right}</b>` }); });
    };
  }
});

/* ---------- 13. Pour Lab (Surface areas & volumes) ---------- */
addGame({
  id: 'pour', stage: 'class10', icon: '🥤', color: '#a8e6cf', title: 'The Pour Lab', chapter: 'Surface Areas & Volumes',
  learn: {
    big: 'Shapes share secret ratios', formula: 'Cone = ⅓ πr²h · Sphere = ⁴⁄₃ πr³',
    html: `<p>Take a cylinder and a cone with the <b>same radius and height</b>. Pour the cone into the cylinder: it takes exactly <b>3</b> cones to fill it! That’s where the ⅓ comes from.</p>
           <p>Archimedes found that a sphere fills <b>⅔</b> of the cylinder that just wraps around it. He was so proud he wanted it carved on his tomb!</p>`,
    real: '🍦 An ice-cream cone holds only ⅓ of a cup with the same top and height.',
    back: 'Cylinder πr²h · Hemisphere ⅔πr³<br>CSA cone = πrl'
  },
  coach: () => 'Predict first, then watch the pour to test your guess!',
  round(api, r) {
    const kind = ['cone', 'sphere', 'hemi', 'calc', R.pick(['cone', 'sphere', 'hemi'])][r];
    const W = 560, H = 300, G = 270, cr = 60;
    const cylH = kind === 'sphere' ? 2 * cr : kind === 'hemi' ? cr : 150;
    const shape = kind === 'cone' || kind === 'calc' ? `<path d="M${130 - cr} ${G - cylH} L${130 + cr} ${G - cylH} L130 ${G} Z" fill="#fff" stroke="#1E1B3A" stroke-width="3"/>`
      : kind === 'sphere' ? `<circle cx="130" cy="${G - cr}" r="${cr}" fill="#fff" stroke="#1E1B3A" stroke-width="3"/>`
        : `<path d="M${130 - cr} ${G - cr} A${cr} ${cr} 0 0 0 ${130 + cr} ${G - cr} Z" fill="#fff" stroke="#1E1B3A" stroke-width="3"/>`;
    const svg = h(`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      <defs><clipPath id="cyl${r}"><rect x="${400 - cr}" y="${G - cylH}" width="${2 * cr}" height="${cylH}"/></clipPath></defs>
      ${shape}
      <rect class="liq" x="${400 - cr}" y="${G}" width="${2 * cr}" height="0" fill="#5fb8ff" clip-path="url(#cyl${r})"/>
      <rect x="${400 - cr}" y="${G - cylH}" width="${2 * cr}" height="${cylH}" fill="none" stroke="#1E1B3A" stroke-width="3"/>
      <ellipse cx="400" cy="${G - cylH}" rx="${cr}" ry="10" fill="none" stroke="#1E1B3A" stroke-width="2"/>
      <text x="130" y="${G + 24}" text-anchor="middle" font-weight="800">${kind === 'sphere' ? 'Sphere' : kind === 'hemi' ? 'Hemisphere' : 'Cone'}</text>
      <text x="400" y="${G + 24}" text-anchor="middle" font-weight="800">Cylinder</text>
      <text class="cnt" x="275" y="60" text-anchor="middle" font-size="30" font-weight="800"></text></svg>`);
    api.stage.appendChild(svg);
    let q, right, opts, fillFrac, pours, explain;
    if (kind === 'cone') { q = 'Same radius, same height. How many cones of water fill the cylinder?'; right = '3'; fillFrac = 1 / 3; pours = 3;
      opts = [{ label: '3', ok: true }, { label: '2', why: 'Looks like half, right? But the cone narrows to a point, so it holds much less.' }, { label: '4', why: 'Close, but it’s exactly 3: V(cone) = ⅓ πr²h.' }, { label: '1½', why: 'The cone holds less than half: it’s exactly a third.' }];
      explain = 'V(cylinder) = πr²h and V(cone) = <b>⅓</b> πr²h, so <b>3 cones</b> fill one cylinder.'; }
    if (kind === 'sphere') { q = 'The cylinder wraps the sphere exactly (height = 2r). What fraction does the sphere fill?'; right = '⅔'; fillFrac = 2 / 3; pours = 1;
      opts = [{ label: '⅔', ok: true }, { label: '½', why: 'A sphere is chunkier than you think!' }, { label: '¾', why: 'A bit too much. Compute ⁴⁄₃πr³ ÷ 2πr³.' }, { label: '⅓', why: 'That’s the cone’s ratio, not the sphere’s.' }];
      explain = 'Sphere = ⁴⁄₃πr³, cylinder = πr²(2r) = 2πr³. Ratio = (4/3) ÷ 2 = <b>⅔</b>. Archimedes’ favourite result!'; }
    if (kind === 'hemi') { q = 'Cylinder with height = r. What fraction does the hemisphere fill?'; right = '⅔'; fillFrac = 2 / 3; pours = 1;
      opts = [{ label: '⅔', ok: true }, { label: '½', why: 'Hemisphere = ⅔πr³ and the cylinder is πr³.' }, { label: '⅓', why: 'That’s the cone ratio. A hemisphere bulges more.' }, { label: '1', why: 'The hemisphere misses the corners of the cylinder.' }];
      explain = 'Hemisphere = ⅔πr³, cylinder = πr²·r = πr³ → fraction = <b>⅔</b>.'; }
    if (kind === 'calc') { const rr = 7, hh = R.pick([6, 9, 12, 15]), v = 22 / 7 * rr * rr * hh / 3; q = `Cone: r = ${rr} cm, h = ${hh} cm. Its volume? (π = 22/7)`; right = `${fmtNum(v)} cm³`; fillFrac = 1 / 3; pours = 1;
      opts = [{ label: right, ok: true }, { label: `${fmtNum(v * 3)} cm³`, why: 'That’s the cylinder. A cone is <b>⅓</b> of it.' }, { label: `${fmtNum(22 / 7 * rr * hh / 3)} cm³`, why: 'Radius must be <b>squared</b>: r² = 49.' }, { label: `${fmtNum(22 / 7 * rr * hh)} cm³`, why: 'Use πr²h, then take ⅓.' }];
      explain = `V = ⅓ × 22/7 × ${rr}² × ${hh} = ⅓ × 154 × ${hh} = <b>${right}</b>`; }
    api.prompt(q);
    const lab = opts.find(o => o.ok).label;
    choices(api.stage, opts, async (o, b, wrap) => {
      lockChoices(wrap, lab); if (!o.ok) b.classList.add('wrong');
      const liq = $('.liq', svg); let level = 0;
      for (let i = 0; i < pours; i++) {
        $('.cnt', svg).textContent = hiT(pours > 1 ? `Pour ${i + 1}…` : 'Pouring…'); Sound.whoosh();
        const from = level, to = level + fillFrac; await tween(900, t => { const L = (from + (to - from) * t) * cylH; liq.setAttribute('y', G - L); liq.setAttribute('height', L); });
        level = to; await wait(200);
      }
      $('.cnt', svg).textContent = hiT(kind === 'cone' ? 'Full after 3! 🎉' : `Filled ${right === '⅔' ? '⅔' : '⅓ of the cylinder'}`);
      api.finish(!!o.ok, { question: q, wrong: o.why, explain });
    });
  }
});
