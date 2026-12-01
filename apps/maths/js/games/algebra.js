'use strict';
/* =================== CLASS 10: numbers & algebra =================== */
const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };

/* ---------- 4. Factor Tree (Real Numbers) ---------- */
addGame({
  id: 'factor', stage: 'class10', icon: '🌳', color: '#a7e07a', title: 'Factor Tree Forest', chapter: 'Real Numbers',
  learn: {
    big: 'Every number has a prime “DNA”', formula: '360 = 2³ × 3² × 5',
    html: `<p><b>Fundamental Theorem of Arithmetic:</b> every composite number can be written as a product of primes in exactly <b>one</b> way (ignoring order). It’s the number’s unique fingerprint.</p>
           <p>Keep splitting by a prime until every leaf is prime. Then <b>HCF</b> = product of the <i>smallest</i> powers of common primes; <b>LCM</b> = product of the <i>greatest</i> powers. And <b>HCF × LCM = a × b</b>.</p>`,
    real: '🔐 Online security (RSA) relies on how hard it is to split huge numbers into primes!',
    back: 'HCF × LCM = a × b<br>Even → 2 · digit-sum ÷3 → 3 · ends 0/5 → 5'
  },
  coach: () => 'Pick a prime “axe” that divides the glowing number. Grow the tree till every leaf is a red prime!',
  round(api, r) {
    let N, pf;
    do { pf = Array.from({ length: R.int(3, r < 2 ? 3 : 5) }, () => R.pick([2, 2, 2, 3, 3, 3, 5, 5, 7, 11, 13])); N = pf.reduce((a, b) => a * b, 1); } while (N < 24 || N > 1200);
    api.prompt(`Break <b>${N}</b> into primes`);
    const root = { v: N, kids: [] };
    const tree = h('<div class="tree"></div>'); api.stage.appendChild(tree);
    const firstComposite = n => { if (!n.kids.length) return isPrime(n.v) ? null : n; for (const k of n.kids) { const f = firstComposite(k); if (f) return f; } return null; };
    const render = () => {
      const act = firstComposite(root);
      const html = n => `<div class="tnode"><div class="tval ${!n.kids.length && isPrime(n.v) ? 'prime' : ''} ${n === act ? 'active' : ''}">${n.v}</div>${n.kids.length ? `<div class="tkids">${n.kids.map(html).join('')}</div>` : ''}</div>`;
      tree.innerHTML = html(root); return act;
    };
    render();
    [2, 3, 5, 7, 11, 13].forEach(p => {
      const b = h(`<button class="btn axe">${p}</button>`);
      b.onclick = () => {
        const act = firstComposite(root); if (!act) return;
        if (act.v % p === 0) {
          act.kids = [{ v: p, kids: [] }, { v: act.v / p, kids: [] }]; Sound.pop();
          if (!render()) {
            $$('button', api.controls).forEach(x => x.disabled = true);
            const counts = {}; pf.forEach(q => counts[q] = (counts[q] || 0) + 1);
            const form = Object.keys(counts).map(Number).sort((a, b) => a - b).map(q => q + (counts[q] > 1 ? `<sup>${counts[q]}</sup>` : '')).join(' × ');
            api.finish(true, { explain: `<b>${N} = ${form}</b><br>No matter which prime you start with, you always end up with the same primes. That’s the Fundamental Theorem of Arithmetic! 🌳` });
          }
        } else {
          const v = act.v, ds = String(v).split('').reduce((a, c) => a + +c, 0);
          const tip = v % 2 === 0 ? `${v} is even, so 2 works.` : ds % 3 === 0 ? `Its digits add to ${ds}, which is divisible by 3, so 3 works.` : v % 5 === 0 ? `It ends in ${v % 10}, so 5 works.` : `Try 7, 11 or 13.`;
          api.mistake(`Factorise ${N}`, `Tried ${p} on ${v}`, `${p} doesn’t divide ${v} (${v} ÷ ${p} = ${fmtNum(v / p)}). ${tip}`);
        }
      };
      api.controls.appendChild(b);
    });
  }
});

/* ---------- 5. Zero Hunter (Polynomials) ---------- */
addGame({
  id: 'zeros', stage: 'class10', icon: '🎯', color: '#ffd36b', title: 'Zero Hunter', chapter: 'Polynomials',
  learn: {
    big: 'Zeros are where the graph touches the x-axis', formula: 'α + β = −b/a ,  αβ = c/a',
    html: `<p>A <b>zero</b> of p(x) is a value of x that makes p(x) = 0. On the graph, it’s where the curve <b>crosses the x-axis</b>.</p>
           <p>For ax² + bx + c, find two numbers that <b>multiply to c</b> and <b>add to b</b> (when a = 1). Then x² + bx + c = (x − α)(x − β).</p>`,
    real: '🏀 A ball’s height is a quadratic in time. Its zeros tell you when it leaves and hits the ground.',
    back: 'x² − 5x + 6 = (x−2)(x−3)<br>zeros: 2 and 3'
  },
  coach: () => 'The graph is hidden! Use algebra, then click the TWO spots on the x-axis where it will cross.',
  round(api, r) {
    let r1, r2; do { r1 = R.int(-5, 5); r2 = R.int(-5, 5); } while (r1 === r2 || Math.abs(r1 - r2) > 6 || (r < 2 && (r1 < 0 && r2 < 0)));
    const b = -(r1 + r2), c = r1 * r2, f = x => (x - r1) * (x - r2);
    const poly = `p(x) = ${fmtTerms([[1, 'x²'], [b, 'x'], [c, '']])}`;
    api.prompt(poly);
    const P = Plane({ xmin: -6, xmax: 6, ymin: -10, ymax: 10, w: 460, h: 460 });
    api.stage.appendChild(P.svg);
    const picks = new Set();
    const drawPicks = () => { P.marks.innerHTML = [...picks].map(x => `<g transform="translate(${P.sx(x)},${P.sy(0)})"><circle r="9" fill="#4C6FFF" stroke="#1E1B3A" stroke-width="2.5"/><text y="-16" text-anchor="middle" font-size="22">📍</text></g>`).join(''); };
    let locked = false;
    P.svg.addEventListener('click', e => {
      if (locked) return; const p = svgPt(P.svg, e), v = P.inv(p.x, p.y), x = Math.round(v.x);
      if (Math.abs(v.y) > 2.2 || x < -6 || x > 6) return api.hint('Zeros live ON the x-axis (where y = 0). Click on that line!');
      picks.has(x) ? picks.delete(x) : picks.size < 2 && picks.add(x); Sound.click(); drawPicks();
      check.disabled = picks.size !== 2;
    });
    const peek = h('<button class="btn small">🔍 Peek at a few values</button>');
    peek.onclick = () => { peek.disabled = true; const xs = [-3, -1, 0, 1, 3]; api.hint('p(x) values: ' + xs.map(x => `p(${minus(x)}) = ${minus(f(x))}`).join(', ') + '. Zeros are where p(x) = 0!', 9000); };
    const check = h('<button class="btn primary big" disabled>✏️ Draw the graph!</button>');
    api.controls.append(peek, check);
    check.onclick = async () => {
      locked = true; check.disabled = true;
      const path = h(`<svg><path d="${curvePath(P, f, -6, 6)}" fill="none" stroke="#FF5A5F" stroke-width="4" stroke-linecap="round"/></svg>`).firstElementChild;
      P.plot.appendChild(path); Sound.whoosh(); await animateStroke(path, 1400);
      [r1, r2].forEach(z => P.marks.insertAdjacentHTML('beforeend', `<circle cx="${P.sx(z)}" cy="${P.sy(0)}" r="13" fill="none" stroke="#16A06A" stroke-width="4"/>`));
      const ok = picks.has(r1) && picks.has(r2);
      api.finish(ok, {
        question: `Find the zeros of ${poly}`, wrong: `You chose ${[...picks].map(minus).join(' and ')}. The curve crosses at ${minus(r1)} and ${minus(r2)}.`,
        explain: `Two numbers that multiply to <b>${minus(c)}</b> and add to <b>${minus(b)}</b>: <b>${minus(-r1)}</b> and <b>${minus(-r2)}</b>.<br>
          So ${poly} = <b>(x ${r1 < 0 ? '+ ' + -r1 : '− ' + r1})(x ${r2 < 0 ? '+ ' + -r2 : '− ' + r2})</b> → zeros <b>${minus(r1)}, ${minus(r2)}</b>.<br>
          Check: sum = ${minus(r1 + r2)} = −b/a ✔ · product = ${minus(c)} = c/a ✔`
      });
    };
  }
});

/* ---------- 6. Where Lines Meet (Pair of linear equations) ---------- */
addGame({
  id: 'lines', stage: 'class10', icon: '✖️', color: '#9ee6e6', title: 'Where Lines Meet', chapter: 'Pair of Linear Equations',
  learn: {
    big: 'Two equations = two lines', formula: 'a₁/a₂ ≠ b₁/b₂ → one meeting point',
    html: `<p>Each linear equation in x and y draws a <b>straight line</b>. Solving the pair means finding the point that lies on <b>both</b> lines, where they cross.</p>
           <p>• Cross once → <b>unique solution</b><br>• Parallel (a₁/a₂ = b₁/b₂ ≠ c₁/c₂) → <b>no solution</b><br>• Same line → <b>infinitely many</b></p>`,
    real: '🎟️ 2 adult + 1 child tickets = ₹250 and 1 adult + 2 child = ₹200: the crossing point gives both prices.',
    back: 'Substitution · Elimination<br>Check by plugging back in'
  },
  coach: r => r === 0 ? 'Solve, then click the grid point where both lines cross.' : 'Hmm, could these lines even meet? Check the ratios!',
  round(api, r) {
    let a1, b1, a2, b2, c1, c2, x0, y0, parallel = r >= 2 && Math.random() < .35;
    do { a1 = R.int(-3, 3); b1 = R.int(-3, 3); a2 = R.int(-3, 3); b2 = R.int(-3, 3); } while ((!a1 && !b1) || (!a2 && !b2) || a1 * b2 - a2 * b1 === 0 || !b1);
    x0 = R.int(-4, 4); y0 = R.int(-4, 4); c1 = a1 * x0 + b1 * y0; c2 = a2 * x0 + b2 * y0;
    const k = R.pick([1, 2, -1]);
    if (parallel) { a2 = k * a1; b2 = k * b1; c2 = k * c1 + R.pick([-3, -2, 2, 3, 4]); }
    const e1 = `${fmtTerms([[a1, 'x'], [b1, 'y']])} = ${minus(c1)}`, e2 = `${fmtTerms([[a2, 'x'], [b2, 'y']])} = ${minus(c2)}`;
    api.prompt(`${e1}<br>${e2}`);
    const P = Plane({ xmin: -6, xmax: 6, ymin: -6, ymax: 6 }); api.stage.appendChild(P.svg);
    let pick = null, locked = false;
    P.svg.addEventListener('click', e => {
      if (locked) return; const p = svgPt(P.svg, e), v = P.inv(p.x, p.y);
      pick = { x: Math.round(v.x), y: Math.round(v.y) }; Sound.click();
      P.marks.innerHTML = `<g transform="translate(${P.sx(pick.x)},${P.sy(pick.y)})"><circle r="9" fill="#4C6FFF" stroke="#1E1B3A" stroke-width="2.5"/><text x="12" y="-10" font-size="14" font-weight="800">(${minus(pick.x)}, ${minus(pick.y)})</text></g>`;
      chk.disabled = false;
    });
    const lineD = (a, b, c) => b ? `M${P.sx(-7)} ${P.sy((c + 7 * a) / b)} L${P.sx(7)} ${P.sy((c - 7 * a) / b)}` : `M${P.sx(c / a)} ${P.sy(-7)} L${P.sx(c / a)} ${P.sy(7)}`;
    const chk = h('<button class="btn primary big" disabled>📍 They meet here</button>');
    const none = h('<button class="btn red">🚫 Never meet</button>');
    api.controls.append(chk, none);
    const reveal = async (ans) => {
      locked = true; chk.disabled = none.disabled = true;
      for (const [a, b, c, col] of [[a1, b1, c1, '#FF5A5F'], [a2, b2, c2, '#4C6FFF']]) {
        const p = h(`<svg><path d="${lineD(a, b, c)}" stroke="${col}" stroke-width="4" fill="none"/></svg>`).firstElementChild; P.plot.appendChild(p); Sound.whoosh(); await animateStroke(p, 700);
      }
      if (!parallel) P.marks.insertAdjacentHTML('beforeend', `<circle cx="${P.sx(x0)}" cy="${P.sy(y0)}" r="14" fill="none" stroke="#16A06A" stroke-width="4"/>`);
      const ok = parallel ? ans === 'none' : (ans !== 'none' && ans.x === x0 && ans.y === y0);
      const ratio = `the second equation’s x and y coefficients are exactly <b>${minus(k)}×</b> the first’s (a₂ = ${minus(k)}·a₁, b₂ = ${minus(k)}·b₁), so a₁/a₂ = b₁/b₂`;
      api.finish(ok, {
        question: `${e1} and ${e2}`,
        wrong: parallel ? 'These lines are parallel: they never cross, so there is no solution.' : ans === 'none' ? `These lines do cross, at (${minus(x0)}, ${minus(y0)}).` : `(${minus(ans.x)}, ${minus(ans.y)}) isn’t on both lines.`,
        explain: parallel ? `Compare: ${ratio}. But c₂ = ${minus(c2)} ≠ ${minus(k)}×${paren(c1)} = ${minus(k * c1)}. Same slope, different position → <b>parallel</b>, <b>no solution</b>.`
          : `The lines cross at <b>(${minus(x0)}, ${minus(y0)})</b>.<br>Check: ${a1}(${minus(x0)}) + ${b1}(${minus(y0)}) = ${minus(c1)} ✔ and ${a2}(${minus(x0)}) + ${b2}(${minus(y0)}) = ${minus(c2)} ✔<br><i>Tip:</i> elimination: multiply to match a coefficient, then subtract the equations.`
      });
    };
    chk.onclick = () => reveal(pick); none.onclick = () => reveal('none');
  }
});

/* ---------- 7. Parabola Cannon (Quadratic equations) ---------- */
addGame({
  id: 'cannon', stage: 'class10', icon: '🚀', color: '#ff9e9e', title: 'Parabola Cannon', chapter: 'Quadratic Equations',
  learn: {
    big: 'Roots = where the flight starts and lands', formula: 'x = (−b ± √(b² − 4ac)) / 2a',
    html: `<p>A ball’s path is a <b>parabola</b>. The roots of ax² + bx + c = 0 are the points where the path meets the ground (y = 0).</p>
           <p>Find them by <b>factorising</b> (split the middle term) or the <b>quadratic formula</b>. The <b>discriminant D = b² − 4ac</b> tells you the story: D &gt; 0 → two roots, D = 0 → one (touches), D &lt; 0 → never hits ground.</p>`,
    real: '⛲ Fountains, basketball shots and bridges all follow parabolas.',
    back: 'D = b² − 4ac<br>D>0 two · D=0 one · D<0 none'
  },
  coach: () => 'Solve the equation. Place the 🚩 launch pad and the 🧺 basket on the ground where the ball starts and lands, then FIRE!',
  round(api, r) {
    let r1 = R.int(1, 4), r2 = R.int(r1 + 2, 9); const a = r >= 3 ? 2 : 1;
    const eq = `${fmtTerms([[a, 'x²'], [-a * (r1 + r2), 'x'], [a * r1 * r2, '']])} = 0`;
    api.prompt(eq);
    const P = Plane({ xmin: 0, xmax: 10, ymin: 0, ymax: 8, w: 560, h: 380 }); api.stage.appendChild(P.svg);
    P.svg.insertAdjacentHTML('afterbegin', `<rect x="0" y="${P.sy(0)}" width="560" height="40" fill="#9bd17a"/>`);
    const picks = []; let locked = false;
    const draw = () => P.marks.innerHTML = picks.map((x, i) => `<text x="${P.sx(x)}" y="${P.sy(0) - 4}" text-anchor="middle" font-size="30">${i ? '🧺' : '🚩'}</text>`).join('');
    P.svg.addEventListener('click', e => {
      if (locked) return; const p = svgPt(P.svg, e), v = P.inv(p.x, p.y), x = Math.round(v.x);
      if (v.y > 2.5 || x < 0 || x > 10) return api.hint('Place them on the ground (y = 0).');
      const i = picks.indexOf(x); if (i >= 0) picks.splice(i, 1); else if (picks.length < 2) picks.push(x); else { picks.shift(); picks.push(x); }
      Sound.click(); draw(); fire.disabled = picks.length !== 2;
    });
    const fire = h('<button class="btn red big" disabled>🔥 FIRE!</button>'); api.controls.appendChild(fire);
    fire.onclick = async () => {
      locked = true; fire.disabled = true;
      const k = 6.5 / Math.pow((r2 - r1) / 2, 2), f = x => -k * (x - r1) * (x - r2);
      const path = h(`<svg><path d="${curvePath(P, f, r1, r2)}" fill="none" stroke="#FF5A5F" stroke-width="3" stroke-dasharray="6 7"/></svg>`).firstElementChild;
      P.plot.appendChild(path);
      const ball = h(`<svg><circle r="11" fill="#ff8a00" stroke="#1E1B3A" stroke-width="3"/></svg>`).firstElementChild; P.marks.appendChild(ball);
      Sound.whoosh();
      await tween(1500, t => { const x = r1 + (r2 - r1) * t; ball.setAttribute('cx', P.sx(x)); ball.setAttribute('cy', P.sy(f(x)) - 8); }, t => t);
      const ok = picks.includes(r1) && picks.includes(r2);
      P.marks.insertAdjacentHTML('beforeend', `<text x="${P.sx(r2)}" y="${P.sy(0) - 40}" text-anchor="middle" font-size="34">${ok ? '🎯' : '💨'}</text>`);
      const B = -a * (r1 + r2), C = a * r1 * r2, D = B * B - 4 * a * C;
      api.finish(ok, {
        question: `Roots of ${eq}`, wrong: `You placed them at ${picks.join(' and ')}; the ball flew from ${r1} to ${r2}.`,
        explain: `${a > 1 ? `Divide by ${a} first: x² − ${r1 + r2}x + ${r1 * r2} = 0.<br>` : ''}Split the middle: two numbers with product <b>${r1 * r2}</b> and sum <b>${r1 + r2}</b> → ${r1} and ${r2}.<br>
          (x − ${r1})(x − ${r2}) = 0 → <b>x = ${r1} or x = ${r2}</b>.<br>Formula check: D = (${minus(B)})² − 4(${a})(${C}) = <b>${D}</b> &gt; 0, so two real roots ✔`
      });
    };
  }
});

/* ---------- 8. AP Staircase (Arithmetic Progressions) ---------- */
addGame({
  id: 'stairs', stage: 'class10', icon: '🪜', color: '#c9b3ff', title: 'AP Staircase', chapter: 'Arithmetic Progressions',
  learn: {
    big: 'Same jump, every step', formula: 'aₙ = a + (n − 1)d ,  Sₙ = n/2 [2a + (n − 1)d]',
    html: `<p>An <b>AP</b> grows by the same amount <b>d</b> each time. To reach step n from step 1 you make only <b>n − 1</b> jumps, so aₙ = a + (n − 1)d.</p>
           <p>For the total, young Gauss’s trick: pair the first and last, the second and second-last… each pair has the same sum! So <b>Sₙ = n/2 × (first + last)</b>.</p>`,
    real: '💰 Saving ₹50 in week 1, then ₹10 more each week: week 20 → 50 + 19×10 = ₹240.',
    back: 'd = a₂ − a₁<br>Sₙ = n/2 (a + l)'
  },
  coach: r => [2, 4].includes(r) ? 'Find the TOTAL height of all the steps.' : 'How tall will that far-away step be?',
  round(api, r) {
    const mode = [2, 4].includes(r) ? 'sum' : 'nth';
    let a, d, n;
    if (r === 3) { a = R.int(60, 90); d = -R.int(2, 5); n = R.int(8, 12); } else { a = R.int(2, 9); d = R.int(2, 6); n = mode === 'sum' ? R.int(6, 12) : R.int(8, 18); }
    const term = k => a + (k - 1) * d, last = term(n), S = n * (2 * a + (n - 1) * d) / 2;
    const seq = `${a}, ${minus(term(2))}, ${minus(term(3))}, …`;
    api.prompt(mode === 'nth' ? `${seq}  ·  find step <b>${n}</b>` : `${seq}  ·  sum of the first <b>${n}</b> steps`);
    const W = 660, H = 300, bw = Math.min(46, (W - 40) / n - 4), maxV = Math.max(a, last);
    const svg = h(`<svg viewBox="0 0 ${W} ${H + 40}" width="${W}" height="${H + 40}"><line x1="10" y1="${H}" x2="${W - 10}" y2="${H}" stroke="#1E1B3A" stroke-width="3"/>
      ${Array.from({ length: n }, (_, i) => { const v = term(i + 1), hh = v / maxV * (H - 40), x = 20 + i * (bw + 4);
      return `<g class="bar" data-i="${i}"><rect x="${x}" y="${H - hh}" width="${bw}" height="${hh}" rx="4" fill="${i < 3 ? '#c9b3ff' : 'transparent'}" stroke="#1E1B3A" stroke-width="2" stroke-dasharray="${i < 3 ? 0 : '5 5'}"/>
        <text x="${x + bw / 2}" y="${H - hh - 6}" text-anchor="middle" font-size="${bw < 30 ? 10 : 13}" font-weight="800">${i < 3 ? minus(v) : (i === n - 1 ? '?' : '')}</text>
        <text x="${x + bw / 2}" y="${H + 18}" text-anchor="middle" font-size="11" fill="#7a7366" font-weight="700">${i + 1}</text></g>`; }).join('')}</svg>`);
    api.stage.appendChild(svg);
    api.stage.appendChild(h(`<div class="readout"><span class="tag">a = <b>${a}</b></span><span class="tag">d = ${a}→${term(2)} = <b>${minus(d)}</b></span><span class="tag">n = <b>${n}</b></span></div>`));
    const correct = mode === 'nth' ? last : S;
    const opts = mode === 'nth' ? optionSet({ label: minus(last), ok: true }, [
      { label: minus(a + n * d), why: `You made <b>n</b> jumps. But step 1 is already there: reaching step ${n} takes only <b>${n - 1}</b> jumps.` },
      { label: minus(n * d), why: `You forgot the starting height <b>a = ${a}</b>.` },
      { label: minus(a + (n - 2) * d), why: `One jump short: it’s n − 1 = ${n - 1} jumps, not ${n - 2}.` }
    ]) : optionSet({ label: fmtNum(S), ok: true }, [
      { label: fmtNum(2 * S), why: `You forgot to halve: Sₙ = <b>n/2</b> × […].` },
      { label: fmtNum(n * (a + (n - 1) * d) / 2), why: `Inside the bracket it’s <b>2a</b> (first + last), not a.` },
      { label: minus(last), why: `That’s only the <b>last step</b> (a${n}), not the total of all steps.` }
    ]);
    choices(api.stage, opts, async (o, b, wrap) => {
      lockChoices(wrap, mode === 'nth' ? minus(last) : fmtNum(S)); if (!o.ok) b.classList.add('wrong');
      const bars = $$('.bar', svg);
      for (let i = 3; i < n; i++) { const rc = $('rect', bars[i]), tx = $$('text', bars[i])[0]; rc.setAttribute('fill', i === n - 1 ? '#FFB627' : '#c9b3ff'); rc.setAttribute('stroke-dasharray', 0); tx.textContent = minus(term(i + 1)); Sound.tone(300 + i * 30, .06, 'triangle'); await wait(70); }
      api.finish(!!o.ok, {
        question: mode === 'nth' ? `AP ${seq}: find a${n}` : `AP ${seq}: find S${n}`, wrong: o.why,
        explain: mode === 'nth' ? `a${n} = a + (n − 1)d = ${a} + (${n} − 1)(${minus(d)}) = ${a} + ${minus((n - 1) * d)} = <b>${minus(last)}</b>`
          : `S${n} = n/2 × (first + last) = ${n}/2 × (${a} + ${minus(last)}) = <b>${fmtNum(S)}</b><br>Gauss’s trick: ${Math.floor(n / 2)} pairs each adding to ${a + last}${n % 2 ? ', plus the middle step' : ''}.`
      });
    });
  }
});
