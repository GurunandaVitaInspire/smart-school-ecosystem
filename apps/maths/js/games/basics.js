'use strict';
/* =================== BASECAMP: foundations =================== */

/* ---------- 1. Integer Frog: number-line hops ---------- */
addGame({
  id: 'frog', stage: 'basics', icon: '🐸', color: '#7bd389', title: 'Integer Frog', chapter: 'Integers',
  learn: {
    big: 'Adding = hopping', formula: '+ → right   ·   − → left',
    html: `<p>Every integer is a lily pad on the number line. <b>Adding a positive</b> number moves you <b>right</b>. <b>Adding a negative</b> moves you <b>left</b>.</p>
           <p>And the twist: <b>subtracting a negative is the same as adding</b>. Two minuses make the frog turn around: <b>5 − (−3) = 5 + 3</b>.</p>`,
    real: '🌡️ Temperature at −4°C rises by 6°: hop 6 right → 2°C.',
    back: '−3 + 5 = 2<br>4 − (−2) = 6'
  },
  coach: r => ['Click the lily pad where the frog will land!', 'Think: which direction, how many hops?', 'Careful with the double minus…', 'You’re getting the hang of it!', 'Last pond. Make it count!'][r],
  round(api, r) {
    let a, b, op, res;
    do { a = R.int(-7, 7); b = R.nonzero(-7, 7); op = r >= 2 && Math.random() < .55 ? '−' : '+'; res = op === '+' ? a + b : a - b; } while (res < -10 || res > 10);
    const expr = `${paren(a)} ${op} ${paren(b)}`;
    api.prompt(`${expr} = ?`);
    const X = i => 40 + (i + 10) * 32, Y = 150;
    let ticks = '';
    for (let i = -10; i <= 10; i++) ticks += `<g class="pad" data-v="${i}" style="cursor:pointer">
      <ellipse cx="${X(i)}" cy="${Y + 6}" rx="14" ry="6" fill="${i === 0 ? '#16A06A' : '#7bd389'}" stroke="#1E1B3A" stroke-width="2"/>
      <rect x="${X(i) - 16}" y="${Y - 50}" width="32" height="90" fill="transparent"/>
      <text x="${X(i)}" y="${Y + 34}" text-anchor="middle" font-size="15" font-weight="800" fill="#1E1B3A">${minus(i)}</text></g>`;
    const svg = h(`<svg viewBox="0 0 720 210" width="720" height="210">
      <rect x="0" y="${Y - 4}" width="720" height="22" rx="11" fill="#bfe6ff"/>
      ${ticks}
      <g class="trail"></g>
      <g id="frog" transform="translate(${X(a)},${Y - 8})"><text font-size="38" text-anchor="middle" y="0">🐸</text></g>
      <g class="flag"></g>
    </svg>`);
    api.stage.appendChild(svg);
    api.stage.appendChild(h(`<div class="readout"><span class="tag">Frog starts at <b>${minus(a)}</b></span></div>`));
    const frog = $('#frog', svg);
    let busy = false;
    $$('.pad', svg).forEach(p => p.onclick = async () => {
      if (busy) return; busy = true; Sound.click();
      const guess = +p.dataset.v;
      $('.flag', svg).innerHTML = `<text x="${X(guess)}" y="${Y - 60}" font-size="26" text-anchor="middle">🚩</text>`;
      // effective move
      const move = op === '+' ? b : -b, dir = Math.sign(move);
      let pos = a; const trail = $('.trail', svg);
      for (let k = 0; k < Math.abs(move); k++) {
        const from = pos, to = pos + dir; Sound.hop();
        trail.insertAdjacentHTML('beforeend', `<path d="M${X(from)} ${Y - 4} Q${(X(from) + X(to)) / 2} ${Y - 60} ${X(to)} ${Y - 4}" fill="none" stroke="#FF5A5F" stroke-width="3" stroke-dasharray="5 5"/>`);
        await tween(260, t => { const x = X(from) + (X(to) - X(from)) * t, y = Y - 8 - Math.sin(Math.PI * t) * 50; frog.setAttribute('transform', `translate(${x},${y})`); }, t => t);
        pos = to;
      }
      const why = op === '−' && b < 0 ? `Subtracting a negative flips direction: <b>${minus(a)} − (${minus(b)}) = ${minus(a)} + ${-b}</b>, so the frog hops <b>${-b} right</b>.`
        : `Start at <b>${minus(a)}</b>. "${op} ${paren(b)}" means <b>${Math.abs(move)} hop${Math.abs(move) > 1 ? 's' : ''} ${move > 0 ? 'right ➡️' : 'left ⬅️'}</b>.`;
      api.finish(guess === res, {
        question: `${expr} = ?`, wrong: `You picked ${minus(guess)}, but the frog landed on ${minus(res)}.`,
        explain: `${why}<br>So <b>${expr} = ${minus(res)}</b>.` + (op === '−' && b > 0 && guess === a + b ? '<br>Tip: you added instead of subtracting. A minus sign means hop the opposite way.' : '')
      });
    });
  }
});

/* ---------- 2. Pizza Fractions ---------- */
addGame({
  id: 'pizza', stage: 'basics', icon: '🍕', color: '#ffb36b', title: 'Pizza Fractions', chapter: 'Fractions',
  learn: {
    big: 'Same pizza, different cuts', formula: 'a/b = (a×k)/(b×k)',
    html: `<p>A fraction is <b>parts you have ÷ equal parts in total</b>. If you cut every slice in half, you get twice as many slices, but you still have the same amount of pizza!</p>
           <p>That’s why <b>1/2 = 2/4 = 4/8</b>. Multiply (or divide) the top and bottom by the <b>same</b> number and the value doesn’t change.</p>`,
    real: '🍕 Eating 2 of 8 slices = eating 1/4 of the pizza.',
    back: '3/4 = 6/8 = 9/12<br>Simplify: divide by the HCF'
  },
  coach: r => r % 2 === 0 ? 'Tap slices to add toppings 🍅. Then serve!' : 'Which fraction is this pizza, in its simplest form?',
  round(api, r) {
    const q = R.pick([2, 3, 4, 6]), p = R.int(1, q - 1), k = R.pick(q <= 3 ? [2, 3, 4] : [2]), n = q * k;
    const cx = 160, cy = 160, rad = 130;
    const slicePath = i => { const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n; return `M${cx} ${cy} L${cx + rad * Math.cos(a0)} ${cy + rad * Math.sin(a0)} A${rad} ${rad} 0 0 1 ${cx + rad * Math.cos(a1)} ${cy + rad * Math.sin(a1)} Z`; };
    const svg = h(`<svg viewBox="0 0 320 320" width="320" height="320">
      <circle cx="${cx}" cy="${cy}" r="${rad + 12}" fill="#d9a35a" stroke="#1E1B3A" stroke-width="4"/>
      ${Array.from({ length: n }, (_, i) => `<path class="sl" data-i="${i}" d="${slicePath(i)}" fill="#ffe7a3" stroke="#b07a2a" stroke-width="3" style="cursor:pointer;transition:fill .2s"/>`).join('')}
    </svg>`);
    api.stage.appendChild(svg);
    const on = new Set();
    const paint = (el, yes) => el.setAttribute('fill', yes ? '#FF5A5F' : '#ffe7a3');
    if (r % 2 === 0) {
      api.prompt(`Top exactly <b>${p}/${q}</b> of this pizza (cut into ${n} slices)`);
      const cnt = h(`<span class="tag">Topped: <b>0</b> / ${n}</span>`); api.stage.appendChild(cnt);
      $$('.sl', svg).forEach(s => s.onclick = () => { const i = +s.dataset.i; on.has(i) ? on.delete(i) : on.add(i); paint(s, on.has(i)); Sound.pop(); $('b', cnt).textContent = on.size; });
      const btn = h('<button class="btn primary big">🍽️ Serve!</button>'); api.controls.appendChild(btn);
      btn.onclick = () => {
        btn.disabled = true; const ok = on.size === p * k;
        api.finish(ok, {
          question: `Shade ${p}/${q} of a pizza cut into ${n} slices`,
          wrong: `You topped ${on.size}/${n}${on.size ? ` = ${frac(on.size, n)}` : ''}, not ${p}/${q}.`,
          explain: `Each of the ${q} “big parts” was cut into <b>${k}</b> slices. So <b>${p}/${q} = (${p}×${k})/(${q}×${k}) = ${p * k}/${n}</b>. You need <b>${p * k} slices</b>.` + (on.size === p ? `<br>Common slip: you shaded ${p} slices, but slices here are smaller than 1/${q}.` : '')
        });
      };
    } else {
      const s = p * k; R.shuffle([...Array(n).keys()]).slice(0, s).forEach(i => paint($(`.sl[data-i="${i}"]`, svg), true));
      api.prompt(`What fraction is topped? (simplest form)`);
      const right = frac(s, n);
      const opts = optionSet({ label: right, ok: true }, [
        { label: `${s}/${n}`, why: `${s}/${n} is correct but <b>not simplified</b>. Divide top and bottom by their HCF (${gcd(s, n)}).` },
        { label: frac(n - s, n), why: `That’s the <b>plain</b> part (${n - s} slices), not the topped part.` },
        { label: `${s}/${n - s}`, why: `The bottom must be the <b>total</b> slices (${n}), not the leftover slices.` },
        { label: frac(s + 1, n), why: `Count again: exactly ${s} slices are topped.` }
      ]);
      choices(api.stage, opts, (o, b, wrap) => {
        lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `Pizza with ${s} of ${n} slices topped: what fraction (simplest)?`, wrong: o.why, explain: `${s} out of ${n} slices = <b>${s}/${n}</b>. HCF(${s}, ${n}) = ${gcd(s, n)}, so divide both: <b>${right}</b>.` });
      });
    }
  }
});

/* ---------- 3. Balance Scale: solving equations ---------- */
addGame({
  id: 'balance', stage: 'basics', icon: '⚖️', color: '#9ec5ff', title: 'Balance the Scale', chapter: 'Linear Equations (one variable)',
  learn: {
    big: 'An equation is a balanced scale', formula: 'Do the same to both sides',
    html: `<p>The <b>=</b> sign means both sides weigh the same. Each mystery bag <b>x</b> hides the same weight.</p>
           <p>To find x, take things off <b>both sides equally</b> until one bag sits alone. Do something to only one side, and the scale tips over. The equation breaks!</p>`,
    real: '🛒 3 same packets + 2 kg = 11 kg → remove 2 kg each side → 3 packets = 9 kg → x = 3 kg.',
    back: '3x + 2 = 11<br>3x = 9 → x = 3'
  },
  coach: () => 'Get ONE bag alone on the left. Remember: same move on both sides!',
  round(api, r) {
    const x = R.int(1, 5), c = r >= 2 ? R.int(1, 2) : 0, a = c + R.int(1, 3), b = R.int(1, 6), d = (a - c) * x + b;
    const S = { L: { bags: a, blocks: b }, Rr: { bags: c, blocks: d } };
    const q = `${fmtTerms([[a, 'x'], [b, '']])} = ${fmtTerms([[c, 'x'], [d, '']])}`;
    api.prompt(`Solve: ${q}`);
    const el = h(`<div class="pan-scale"><div class="eq-live" style="text-align:center"></div>
      <div class="scale"><div class="post"></div><div class="basep"></div><div class="beam"></div>
      <div class="pan l"><div class="tray"></div></div><div class="pan r"><div class="tray"></div></div></div></div>`);
    api.stage.appendChild(el);
    const draw = (tilt = 0) => {
      const fill = (tray, s) => { tray.innerHTML = '' + '<div class="bag">x</div>'.repeat(s.bags) + '<div class="blk">1</div>'.repeat(s.blocks); };
      fill($('.pan.l .tray', el), S.L); fill($('.pan.r .tray', el), S.Rr);
      $('.beam', el).style.transform = `rotate(${tilt}deg)`;
      $('.pan.l', el).style.transform = `translate(-50%, ${-tilt * 5}px)`; $('.pan.r', el).style.transform = `translate(-50%, ${tilt * 5}px)`;
      $('.eq-live', el).textContent = `${fmtTerms([[S.L.bags, 'x'], [S.L.blocks, '']])} = ${fmtTerms([[S.Rr.bags, 'x'], [S.Rr.blocks, '']])}`;
    };
    draw();
    const done = () => S.L.bags === 1 && S.L.blocks === 0 && S.Rr.bags === 0;
    const after = () => { draw(); Sound.pop(); if (done()) { btns.forEach(b => b.disabled = true); api.finish(true, { explain: `One bag balances <b>${S.Rr.blocks}</b> blocks, so <b>x = ${x}</b>.<br>Check: ${a}(${x}) + ${b} = ${a * x + b} and ${c ? `${c}(${x}) + ` : ''}${d} = ${c * x + d}. ✅` }); } };
    const B = (label, cls, fn) => { const b = h(`<button class="btn ${cls}">${label}</button>`); b.onclick = fn; api.controls.appendChild(b); return b; };
    const btns = [
      B('− 1 block from BOTH', 'primary', () => {
        if (S.L.blocks < 1 || S.Rr.blocks < 1) return api.hint('There are no blocks left on the left to remove. Try another move!');
        S.L.blocks--; S.Rr.blocks--; after();
      }),
      B('− 1 bag from BOTH', 'primary', () => {
        if (S.L.bags < 1 || S.Rr.bags < 1) return api.hint('The right side has no bags, so there’s nothing to match.');
        S.L.bags--; S.Rr.bags--; after();
      }),
      B(`÷ split BOTH into equal groups`, 'primary', () => {
        if (S.Rr.bags || S.L.blocks) return api.hint('First get only bags on the left and only blocks on the right.');
        if (S.L.bags === 1) return;
        const n = S.L.bags; S.L.bags = 1; S.Rr.blocks /= n; after(); api.hint(`Divided both sides by ${n} ✂️`);
      }),
      B('− 1 block from LEFT only', 'red', () => {
        if (S.L.blocks < 1) return api.hint('No blocks on the left.');
        S.L.blocks--; draw(12); S.L.blocks++; Sound.bad();
        api.mistake(`Solve ${q}`, 'Removed a block from only one side.', 'Whoa, the scale tipped! Changing only one side breaks the “=”. Whatever you do to one side, do to the other.');
        setTimeout(() => draw(0), 1100);
      })
    ];
  }
});
