'use strict';
/* =================== CLASS 10: statistics & probability =================== */

/* ---------- 14. Mean Seesaw (Statistics) ---------- */
addGame({
  id: 'seesaw', stage: 'class10', icon: '📊', color: '#ffd1e8', title: 'Mean Seesaw', chapter: 'Statistics',
  learn: {
    big: 'The mean is the balance point', formula: 'Mean x̄ = Σx / n',
    html: `<p>Put every data value on a seesaw as a block. The <b>mean</b> is exactly where you must put the pivot so it balances. The pushes on the left equal the pushes on the right.</p>
           <p>That’s why <b>Σ(x − x̄) = 0</b>: the distances below the mean cancel the distances above it. Extreme values sit far out, so they pull the mean a lot!</p>`,
    real: '🏏 A batter’s average: total runs ÷ number of innings.',
    back: 'Mean = Σfx / Σf<br>Median = middle · Mode = most frequent'
  },
  coach: () => 'Drag the yellow pivot ▲ until the seesaw balances. That spot is the mean!',
  round(api, r) {
    const n = R.int(4, 6); let vals;
    do { vals = Array.from({ length: n }, () => R.int(0, 10)); } while (new Set(vals).size < 3);
    const mean = vals.reduce((a, b) => a + b, 0) / n;
    const ctx = R.pick(['Goals in matches ⚽', 'Marks in quizzes 📝', 'Hours of sleep 😴', 'Mangoes per tree 🥭']);
    api.prompt(`${ctx}: ${vals.join(', ')}`);
    const W = 660, X = v => 50 + v * 56, BY = 170;
    const counts = {};
    const blocks = vals.map(v => { const k = counts[v] = (counts[v] || 0) + 1; return `<g><rect x="${X(v) - 18}" y="${BY - 10 - k * 34}" width="36" height="32" rx="6" fill="#ff7aa8" stroke="#1E1B3A" stroke-width="2.5"/><text x="${X(v)}" y="${BY - 10 - k * 34 + 22}" text-anchor="middle" font-weight="800" fill="#fff">${v}</text></g>`; }).join('');
    const ticks = Array.from({ length: 11 }, (_, i) => `<line x1="${X(i)}" y1="${BY - 6}" x2="${X(i)}" y2="${BY + 6}" stroke="#fff" stroke-width="2"/><text x="${X(i)}" y="${BY + 4}" text-anchor="middle" font-size="9" fill="#fff" font-weight="800" dy="-8"></text>`).join('');
    const svg = h(`<svg viewBox="0 0 ${W} 300" width="${W}" height="300">
      <rect x="0" y="262" width="${W}" height="38" fill="#e8dcc0"/>
      <g class="beamg">
        <rect x="${X(0) - 24}" y="${BY - 8}" width="${X(10) - X(0) + 48}" height="16" rx="8" fill="#1E1B3A"/>
        ${ticks}${blocks}
        ${Array.from({ length: 11 }, (_, i) => `<text x="${X(i)}" y="${BY + 26}" text-anchor="middle" font-size="12" font-weight="800" fill="#7a7366">${i}</text>`).join('')}
      </g>
      <g class="piv" style="cursor:grab"><path d="M0 ${BY + 8} L-30 262 L30 262 Z" fill="#FFB627" stroke="#1E1B3A" stroke-width="3"/><text y="252" text-anchor="middle" font-weight="800" class="pv"></text></g>
    </svg>`);
    api.stage.appendChild(svg);
    const meter = h('<div class="readout"><span class="tag">⬅️ Left push <b class="lp">0</b></span><span class="tag">Right push <b class="rp">0</b> ➡️</span></div>');
    api.stage.appendChild(meter);
    let f = R.pick([1.5, 8.5]), drag = false, locked = false;
    const upd = () => {
      let L = 0, Rt = 0; vals.forEach(v => { const d = v - f; if (d < 0) L += -d; else Rt += d; });
      const tilt = Math.max(-16, Math.min(16, (Rt - L) * 2.2));
      $('.beamg', svg).setAttribute('transform', `rotate(${tilt} ${X(f)} ${BY})`);
      $('.piv', svg).setAttribute('transform', `translate(${X(f)},0)`); $('.pv', svg).textContent = fmtNum(f);
      $('.lp', meter).textContent = fmtNum(L); $('.rp', meter).textContent = fmtNum(Rt);
    };
    const move = e => { if (!drag || locked) return; e.preventDefault(); const p = svgPt(svg, e); const nf = Math.max(0, Math.min(10, Math.round((p.x - 50) / 56 * 10) / 10)); if (nf !== f) { f = nf; upd(); } };
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); });
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', () => drag = false);
    upd();
    const lockBtn = h('<button class="btn primary big">📌 This is the mean!</button>'); api.controls.appendChild(lockBtn);
    const sum = vals.reduce((a, b) => a + b, 0);
    lockBtn.onclick = () => {
      if (Math.abs(f - mean) <= .15) {
        locked = true; lockBtn.disabled = true;
        api.finish(true, { explain: `Mean = (${vals.join(' + ')}) / ${n} = ${sum} / ${n} = <b>${fmtNum(mean)}</b><br>See how the left pushes and right pushes became equal? That’s Σ(x − x̄) = 0.` });
      } else {
        api.mistake(`Mean of ${vals.join(', ')}`, `Pivot at ${fmtNum(f)}`, `Not balanced yet: the ${f < mean ? 'right' : 'left'} side pushes harder, so slide the pivot ${f < mean ? 'right ➡️' : 'left ⬅️'}. (Or compute Σx ÷ n!)`);
      }
    };
  }
});

/* ---------- 15. Probability Lab ---------- */
addGame({
  id: 'prob', stage: 'class10', icon: '🎲', color: '#b5f0b5', title: 'Probability Lab', chapter: 'Probability',
  learn: {
    big: 'Chance = favourable ÷ total', formula: 'P(E) = favourable outcomes / total outcomes',
    html: `<p>Probability measures how likely something is, from <b>0</b> (impossible) to <b>1</b> (certain). For equally likely outcomes: count the ones you want, divide by all of them.</p>
           <p>Run an experiment many times and the <b>experimental</b> probability creeps closer to the <b>theoretical</b> one. That’s the law of large numbers. Also: <b>P(not E) = 1 − P(E)</b>.</p>`,
    real: '🌧️ “70% chance of rain” means P(rain) = 0.7, so take an umbrella!',
    back: '0 ≤ P(E) ≤ 1<br>P(E) + P(not E) = 1'
  },
  coach: () => 'Predict the probability. Then we’ll run the experiment hundreds of times to test you!',
  round(api, r) {
    const kind = ['spin', 'bag', 'dice', 'spin', 'bag'][r];
    let fav, tot, q, sim, visual, distract = [];
    if (kind === 'spin') {
      const cols = [['Red', '#FF5A5F'], ['Blue', '#4C6FFF'], ['Yellow', '#FFB627'], ['Green', '#16A06A']];
      tot = R.pick([6, 8, 10, 12]); const secs = Array.from({ length: tot }, () => R.int(0, 3)); const target = R.pick([...new Set(secs)].map(i => i));
      fav = secs.filter(c => c === target).length; const nm = cols[target][0];
      q = `P(spinner lands on <b style="color:${cols[target][1]}">${nm}</b>) = ?`;
      const C = 120, Rr = 105;
      visual = `<svg viewBox="0 0 240 250" width="240" height="250"><g class="wheel">${secs.map((c, i) => { const a0 = i / tot * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / tot * 2 * Math.PI - Math.PI / 2; return `<path d="M${C} ${C} L${C + Rr * Math.cos(a0)} ${C + Rr * Math.sin(a0)} A${Rr} ${Rr} 0 0 1 ${C + Rr * Math.cos(a1)} ${C + Rr * Math.sin(a1)} Z" fill="${cols[c][1]}" stroke="#1E1B3A" stroke-width="2.5"/>`; }).join('')}</g>
        <circle cx="${C}" cy="${C}" r="10" fill="#1E1B3A"/><path d="M${C} 6 L${C - 10} -10 L${C + 10} -10 Z" fill="#1E1B3A" transform="translate(0,14)"/></svg>`;
      sim = () => secs[R.int(0, tot - 1)] === target;
      distract = [{ label: frac(fav, tot - fav), why: `The bottom is the <b>total</b> (${tot} sectors), not the “other” sectors.` }, { label: frac(tot - fav, tot), why: `That’s P(<b>not</b> ${nm}).` }, { label: frac(1, 4), why: `There are 4 colours, but they don’t have equal numbers of sectors, so they aren’t equally likely.` }];
    }
    if (kind === 'bag') {
      const red = R.int(1, 6), blue = R.int(1, 6), green = R.int(1, 5); tot = red + blue + green;
      const notBlue = Math.random() < .5; fav = notBlue ? tot - blue : green;
      q = notBlue ? `P(marble is <b>NOT blue</b>) = ?` : `P(marble is <b style="color:#16A06A">green</b>) = ?`;
      const m = [...Array(red).fill('#FF5A5F'), ...Array(blue).fill('#4C6FFF'), ...Array(green).fill('#16A06A')];
      visual = `<svg viewBox="0 0 260 240" width="260" height="240"><path d="M40 70 Q30 230 130 232 Q230 230 220 70 Z" fill="#e3c38f" stroke="#1E1B3A" stroke-width="3"/><path d="M60 70 Q130 40 200 70" fill="none" stroke="#6b4f2a" stroke-width="6"/>
        ${R.shuffle(m).map((c, i) => `<circle cx="${70 + (i % 6) * 24}" cy="${210 - Math.floor(i / 6) * 26}" r="11" fill="${c}" stroke="#1E1B3A" stroke-width="2"/>`).join('')}</svg>
        <div class="readout"><span class="tag">🔴 ${red}</span><span class="tag">🔵 ${blue}</span><span class="tag">🟢 ${green}</span></div>`;
      sim = () => { const i = R.int(0, tot - 1); return notBlue ? !(i >= red && i < red + blue) : i >= red + blue; };
      distract = notBlue ? [{ label: frac(blue, tot), why: 'That’s P(blue). “Not blue” = 1 − P(blue).' }, { label: frac(tot - blue, blue), why: 'Divide by the <b>total</b> number of marbles.' }, { label: frac(2, 3), why: 'Two of three colours isn’t enough. Colours have different counts, so count marbles, not colours.' }]
        : [{ label: frac(green, tot - green), why: 'Divide by the <b>total</b> marbles, not the other ones.' }, { label: frac(1, 3), why: 'One of 3 colours, but colours aren’t equally likely here. Count marbles!' }, { label: frac(green + 1, tot), why: 'Count the green marbles again carefully.' }];
    }
    if (kind === 'dice') {
      const s = R.pick([5, 6, 7, 8, 9, 10]); tot = 36; fav = 6 - Math.abs(s - 7);
      q = `Roll two dice 🎲🎲. P(sum = <b>${s}</b>) = ?`;
      visual = `<div style="font-size:60px">🎲🎲</div><div class="readout"><span class="tag">Total outcomes: 6 × 6 = <b>?</b></span></div>`;
      sim = () => R.int(1, 6) + R.int(1, 6) === s;
      distract = [{ label: frac(1, 11), why: 'There are 11 possible sums (2–12), but they’re <b>not equally likely</b>. Count the 36 ordered pairs.' }, { label: frac(fav, 12), why: 'Two dice give 6 × 6 = <b>36</b> outcomes, not 12.' }, { label: frac(Math.ceil(fav / 2), 36), why: 'Order matters: (2,5) and (5,2) are different outcomes. Count both!' }];
    }
    api.prompt(q);
    api.stage.appendChild(h(`<div style="text-align:center">${visual}</div>`));
    const right = frac(fav, tot);
    choices(api.stage, optionSet({ label: right, ok: true }, distract), async (o, b, wrap) => {
      lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
      const wheel = $('.wheel', api.stage); if (wheel) { wheel.style.transformOrigin = '120px 120px'; wheel.style.transition = 'transform 1.4s cubic-bezier(.2,.8,.2,1)'; wheel.style.transform = `rotate(${720 + R.int(0, 360)}deg)`; }
      const lab = h(`<div style="width:100%;max-width:640px"><div style="font-weight:800;margin-bottom:6px">🧪 Running 400 trials… experimental P = <span class="ep">0</span> · theory = ${right} ≈ ${(fav / tot).toFixed(3)}</div>
        <svg viewBox="0 0 600 140" width="600" height="140"><rect width="600" height="140" fill="#f6f1e4" rx="10"/><line x1="0" x2="600" y1="${130 - fav / tot * 120}" y2="${130 - fav / tot * 120}" stroke="#16A06A" stroke-width="2.5" stroke-dasharray="8 6"/><polyline class="pl" fill="none" stroke="#FF5A5F" stroke-width="3"/></svg></div>`);
      api.stage.appendChild(lab);
      let hits = 0, pts = '';
      for (let i = 1; i <= 400; i++) {
        if (sim()) hits++;
        pts += `${(i / 400 * 600).toFixed(1)},${(130 - hits / i * 120).toFixed(1)} `;
        if (i % 8 === 0) { $('.pl', lab).setAttribute('points', pts); $('.ep', lab).textContent = (hits / i).toFixed(3); await wait(16); }
      }
      api.finish(!!o.ok, {
        question: stripTags(q), wrong: o.why,
        explain: kind === 'dice' ? `Two dice → 6 × 6 = 36 equally likely pairs. Pairs adding to the sum: <b>${fav}</b>. So P = ${fav}/36 = <b>${right}</b>.`
          : `Favourable = <b>${fav}</b>, total = <b>${tot}</b> → P = ${fav}/${tot} = <b>${right}</b>.<br>Your 400-trial experiment gave ${(hits / 400).toFixed(3)}, close to ${(fav / tot).toFixed(3)}! 📈`
      });
    });
  }
});
