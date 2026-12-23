'use strict';
/* =================== CLASS 10: chapters 8 (Intro to Trigonometry) and 10 (Circles) =================== */

/* ---------- Ratio Lab (Introduction to Trigonometry) ---------- */
const TRIG_VALS = {
  sin: { 30: '1/2', 45: '1/√2', 60: '√3/2' },
  cos: { 30: '√3/2', 45: '1/√2', 60: '1/2' },
  tan: { 30: '1/√3', 45: '1', 60: '√3' }
};
addGame({
  id: 'ratios', stage: 'class10', icon: '📐', color: '#ffcf99', title: 'Ratio Lab', chapter: 'Introduction to Trigonometry',
  learn: {
    big: 'Every right triangle hides three ratios', formula: 'sin²θ + cos²θ = 1',
    html: `<p>For an angle θ in a right triangle: the <b>opposite</b> side faces θ, the <b>adjacent</b> side touches θ, and the <b>hypotenuse</b> faces the right angle (it’s the longest).</p>
           <p><b>sin θ</b> = Opposite/Hypotenuse, <b>cos θ</b> = Adjacent/Hypotenuse, <b>tan θ</b> = Opposite/Adjacent. Their flips are cosec, sec and cot. And always: <b>sin²θ + cos²θ = 1</b>.</p>`,
    real: '♿ Ramps, roof slopes and staircases are all designed using tan θ.',
    back: 'sin 30° = ½ · cos 30° = √3/2<br>tan 45° = 1 · sin²θ + cos²θ = 1'
  },
  coach: r => [0, 1].includes(r) ? 'First name the sides: tap them in the order I ask. Then find the ratio!' : r === 4 ? 'Use the identity sin²θ + cos²θ = 1.' : 'Use the special triangle to read off the exact value.',
  round(api, r) {
    const svgTri = (B, C, A) => `<path d="M${B[0]} ${B[1]} L${C[0]} ${C[1]} L${A[0]} ${A[1]} Z" fill="#fff6e0" stroke="#1E1B3A" stroke-width="3"/>
      <path d="M${B[0]} ${B[1] - 18} h18 v18" fill="none" stroke="#1E1B3A" stroke-width="2.5"/>`;
    const angleArc = (P, Q1, Q2, lab) => { // arc at P between rays to Q1 and Q2
      const a1 = Math.atan2(Q1[1] - P[1], Q1[0] - P[0]), a2 = Math.atan2(Q2[1] - P[1], Q2[0] - P[0]), rr = 38;
      return `<path d="M${P[0] + rr * Math.cos(a1)} ${P[1] + rr * Math.sin(a1)} A${rr} ${rr} 0 0 ${a2 > a1 ? 1 : 0} ${P[0] + rr * Math.cos(a2)} ${P[1] + rr * Math.sin(a2)}" fill="none" stroke="#FF5A5F" stroke-width="3"/>
        <text x="${P[0] + 56 * Math.cos((a1 + a2) / 2)}" y="${P[1] + 56 * Math.sin((a1 + a2) / 2) + 6}" text-anchor="middle" font-weight="800" fill="#FF5A5F" font-size="18">${lab}</text>`;
    };

    /* rounds 3–4: exact values from the special triangles */
    if (r === 2 || r === 3) {
      const ang = R.pick([30, 45, 60]), fn = R.pick(['sin', 'cos', 'tan']), right = TRIG_VALS[fn][ang];
      api.prompt(`${fn} ${ang}° = ?`);
      const k = 120, B = [90, 290];
      const half = ang === 45, C = [90 + (half ? 1 : Math.sqrt(3)) * k * (half ? 1.6 : 1), 290], A = [90, 290 - k * (half ? 1.6 : 1)];
      const side = half ? ['1', '1', '√2'] : ['1', '√3', '2']; // vertical, horizontal, hypotenuse
      const at = ang === 60 ? 'A' : 'C';
      const svg = h(`<svg viewBox="0 0 520 330" width="520" height="330">${svgTri(B, C, A)}
        ${at === 'C' ? angleArc(C, B, A, ang + '°') : angleArc(A, B, C, ang + '°')}
        <text x="${B[0] - 14}" y="${(A[1] + B[1]) / 2}" text-anchor="end" font-weight="800" font-size="20">${side[0]}</text>
        <text x="${(B[0] + C[0]) / 2}" y="${B[1] + 28}" text-anchor="middle" font-weight="800" font-size="20">${side[1]}</text>
        <text x="${(A[0] + C[0]) / 2 + 14}" y="${(A[1] + C[1]) / 2 - 8}" font-weight="800" font-size="20">${side[2]}</text></svg>`);
      api.stage.appendChild(svg);
      api.stage.appendChild(h(`<div class="readout"><span class="tag">${half ? 'Half of a square: sides 1, 1, √2' : 'Half of an equilateral triangle: sides 1, √3, 2'}</span></div>`));
      const pool = ['1/2', '√3/2', '1/√2', '√3', '1/√3', '1'].filter(v => v !== right);
      const whyFor = v => { for (const f of ['sin', 'cos', 'tan']) for (const a of [30, 45, 60]) if (TRIG_VALS[f][a] === v && !(f === fn && a === ang)) return `That value is <b>${f} ${a}°</b>, not ${fn} ${ang}°.`; return 'Read the sides off the triangle again.'; };
      const opts = [{ label: right, ok: true }, ...R.shuffle(pool).slice(0, 3).map(v => ({ label: v, why: whyFor(v) }))];
      const sides = ang === 45 ? { o: '1', a: '1', h: '√2' } : ang === 30 ? { o: '1', a: '√3', h: '2' } : { o: '√3', a: '1', h: '2' };
      const formula = { sin: `Opposite/Hypotenuse = ${sides.o}/${sides.h}`, cos: `Adjacent/Hypotenuse = ${sides.a}/${sides.h}`, tan: `Opposite/Adjacent = ${sides.o}/${sides.a}` }[fn];
      choices(api.stage, opts, (o, b, wrap) => {
        lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `${fn} ${ang}° = ?`, wrong: o.why, explain: `In the ${half ? '1, 1, √2' : '1, √3, 2'} triangle, for ${ang}°: ${fn} = ${formula} = <b>${right}</b>.` });
      });
      return;
    }

    const [o, a, hh] = R.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25]]);
    const s = Math.min(340 / a, 220 / o), B = [80, 290], C = [80 + a * s, 290], A = [80, 290 - o * s];
    const labels = { opp: [B[0] - 16, (A[1] + B[1]) / 2, 'end'], adj: [(B[0] + C[0]) / 2, B[1] + 28, 'middle'], hyp: [(A[0] + C[0]) / 2 + 16, (A[1] + C[1]) / 2 - 8, 'start'] };

    /* round 5: identity */
    if (r === 4) {
      const right = frac(a, hh);
      api.prompt(`sin θ = ${o}/${hh}. Find cos θ.`);
      const svg = h(`<svg viewBox="0 0 520 330" width="520" height="330">${svgTri(B, C, A)}${angleArc(C, B, A, 'θ')}
        <text x="${labels.opp[0]}" y="${labels.opp[1]}" text-anchor="end" font-weight="800" font-size="20">${o}</text>
        <text class="adjlab" x="${labels.adj[0]}" y="${labels.adj[1]}" text-anchor="middle" font-weight="800" font-size="20" fill="#FF5A5F">?</text>
        <text x="${labels.hyp[0]}" y="${labels.hyp[1]}" font-weight="800" font-size="20">${hh}</text></svg>`);
      api.stage.appendChild(svg);
      const opts = optionSet({ label: right, ok: true }, [
        { label: frac(hh - o, hh), why: 'cos θ is not 1 − sin θ. It’s the <b>squares</b> that add to 1: sin²θ + cos²θ = 1.' },
        { label: frac(hh, o), why: `That’s <b>cosec θ</b> = 1/sin θ.` },
        { label: frac(o, a), why: `That’s <b>tan θ</b> = Opposite/Adjacent.` }
      ]);
      choices(api.stage, opts, (op, b, wrap) => {
        lockChoices(wrap, right); if (!op.ok) b.classList.add('wrong');
        const t = $('.adjlab', svg); t.textContent = a; t.setAttribute('fill', '#16A06A');
        api.finish(!!op.ok, { question: `sin θ = ${o}/${hh}, cos θ = ?`, wrong: op.why, explain: `cos²θ = 1 − sin²θ = 1 − ${o * o}/${hh * hh} = ${a * a}/${hh * hh}, so <b>cos θ = ${right}</b>.<br>Check with Pythagoras: adjacent = √(${hh}² − ${o}²) = ${a}.` });
      });
      return;
    }

    /* rounds 1–2: name the sides, then the ratio */
    const fn = r === 0 ? 'sin' : R.pick(['cos', 'tan']);
    const vals = { sin: [o, hh], cos: [a, hh], tan: [o, a] }, names = { sin: 'Opposite/Hypotenuse', cos: 'Adjacent/Hypotenuse', tan: 'Opposite/Adjacent' };
    api.prompt(`Find <b>${fn} θ</b>`);
    const seg = (k, P, Q) => `<g class="side" data-s="${k}" style="cursor:pointer"><line x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="transparent" stroke-width="26"/><line class="vis" x1="${P[0]}" y1="${P[1]}" x2="${Q[0]}" y2="${Q[1]}" stroke="#1E1B3A" stroke-width="4" stroke-linecap="round"/></g>`;
    const svg = h(`<svg viewBox="0 0 520 330" width="520" height="330">${svgTri(B, C, A)}${angleArc(C, B, A, 'θ')}
      ${seg('opp', A, B)}${seg('adj', B, C)}${seg('hyp', A, C)}
      ${['opp', 'adj', 'hyp'].map(k => `<text class="lab-${k}" x="${labels[k][0]}" y="${labels[k][1]}" text-anchor="${labels[k][2]}" font-weight="800" font-size="20">${{ opp: o, adj: a, hyp: hh }[k]}</text>`).join('')}</svg>`);
    api.stage.appendChild(svg);
    const order = R.shuffle(['hyp', 'opp', 'adj']), full = { hyp: 'HYPOTENUSE', opp: 'OPPOSITE side (to θ)', adj: 'ADJACENT side (to θ)' };
    const fix = { hyp: 'The hypotenuse faces the right angle and is the longest side.', opp: 'The opposite side sits across from θ. It doesn’t touch θ.', adj: 'The adjacent side touches θ but is not the hypotenuse.' };
    let k = 0;
    const ask = () => api.say(`👉 Tap the <b>${full[order[k]]}</b>`);
    ask();
    $$('.side', svg).forEach(g => g.onclick = () => {
      if (k >= 3) return;
      const want = order[k];
      if (g.dataset.s !== want) return api.mistake(`Name the sides of a right triangle (θ at the bottom right)`, `Tapped the ${g.dataset.s === 'hyp' ? 'hypotenuse' : g.dataset.s === 'opp' ? 'opposite' : 'adjacent'} side`, fix[want]);
      Sound.pop(); $('.vis', g).setAttribute('stroke', { hyp: '#7B61FF', opp: '#FF5A5F', adj: '#4C6FFF' }[want]); $('.vis', g).setAttribute('stroke-width', 7);
      const t = $(`.lab-${want}`, svg); t.textContent = `${{ opp: o, adj: a, hyp: hh }[want]} (${{ hyp: 'H', opp: 'O', adj: 'A' }[want]})`;
      k++;
      if (k < 3) return ask();
      api.say(`Sides named! Now: <b>${fn} θ = ${names[fn]}</b>. Which value?`);
      const right = frac(...vals[fn]);
      const others = ['sin', 'cos', 'tan'].filter(f => f !== fn);
      const opts = optionSet({ label: right, ok: true }, [
        ...others.map(f => ({ label: frac(...vals[f]), why: `That’s <b>${f} θ</b> = ${names[f]}.` })),
        { label: frac(vals[fn][1], vals[fn][0]), why: `That’s the flip (${{ sin: 'cosec', cos: 'sec', tan: 'cot' }[fn]} θ). ${fn} θ = ${names[fn]}.` }
      ]);
      choices(api.stage, opts, (op, b, wrap) => {
        lockChoices(wrap, right); if (!op.ok) b.classList.add('wrong');
        api.finish(!!op.ok, { question: `Right triangle ${o}-${a}-${hh}: ${fn} θ = ?`, wrong: op.why, explain: `${fn} θ = ${names[fn]} = ${vals[fn][0]}/${vals[fn][1]} = <b>${right}</b>` });
      });
    });
  }
});

/* ---------- Tangent Touch (Circles) ---------- */
addGame({
  id: 'tangent', stage: 'class10', icon: '⭕', color: '#a3d5ff', title: 'Tangent Touch', chapter: 'Circles',
  learn: {
    big: 'A tangent touches a circle at exactly one point', formula: 'Tangent ⟂ Radius',
    html: `<p>A line can miss a circle, cut it at two points (a <b>secant</b>), or touch it at exactly <b>one</b> point: a <b>tangent</b>.</p>
           <p>At the point of contact, the <b>radius is perpendicular to the tangent</b> (90°). And the two tangents drawn from an outside point are <b>equal in length</b>: PA = PB.</p>`,
    real: '🚲 A wheel touches the road at just one point: the road is a tangent to the wheel!',
    back: 'PT² = OP² − r²<br>Tangents from P: PA = PB'
  },
  coach: r => r % 2 === 0 ? 'Turn the ruler with the slider until it touches the circle at exactly ONE point.' : 'Tap the two corners where the radius meets a tangent. Those are 90°!',
  round(api, r) {
    if (r % 2 === 1) {
      /* two tangents from P: find ∠AOB */
      const th = R.pick([40, 50, 60, 70, 80, 100, 110, 120]), half = th / 2, R0 = 80, O = [170, 175];
      const d = R0 / Math.sin(half * Math.PI / 180), P = [O[0] + d, O[1]], al = (90 - half) * Math.PI / 180;
      const A = [O[0] + R0 * Math.cos(al), O[1] - R0 * Math.sin(al)], B = [O[0] + R0 * Math.cos(al), O[1] + R0 * Math.sin(al)];
      api.prompt(`PA and PB are tangents. ∠APB = <b>${th}°</b>. Find ∠AOB.`);
      const mark = (V, X, Y) => { const u = (p) => { const L = Math.hypot(p[0] - V[0], p[1] - V[1]); return [(p[0] - V[0]) / L * 14, (p[1] - V[1]) / L * 14]; }; const a = u(X), b = u(Y); return `<path d="M${V[0] + a[0]} ${V[1] + a[1]} L${V[0] + a[0] + b[0]} ${V[1] + a[1] + b[1]} L${V[0] + b[0]} ${V[1] + b[1]}" fill="none" stroke="#16A06A" stroke-width="3"/>`; };
      const dot = (V, id, lab, dx, dy) => `<g class="vx" data-v="${id}" style="cursor:pointer"><circle cx="${V[0]}" cy="${V[1]}" r="20" fill="transparent"/><circle cx="${V[0]}" cy="${V[1]}" r="6" fill="#1E1B3A"/><text x="${V[0] + dx}" y="${V[1] + dy}" font-weight="800" font-size="20">${lab}</text></g>`;
      const svg = h(`<svg viewBox="0 0 560 350" width="560" height="350">
        <circle cx="${O[0]}" cy="${O[1]}" r="${R0}" fill="#e6f3ff" stroke="#1E1B3A" stroke-width="3"/>
        <path d="M${A[0]} ${A[1]} L${P[0]} ${P[1]} L${B[0]} ${B[1]}" fill="none" stroke="#FF5A5F" stroke-width="3.5"/>
        <path d="M${A[0]} ${A[1]} L${O[0]} ${O[1]} L${B[0]} ${B[1]}" fill="none" stroke="#4C6FFF" stroke-width="3" stroke-dasharray="7 5"/>
        <g class="marks"></g>
        <text x="${P[0] - 52}" y="${P[1] + 6}" font-weight="800" fill="#FF5A5F" font-size="17">${th}°</text>
        <text x="${O[0] + 16}" y="${O[1] + 6}" font-weight="800" fill="#4C6FFF" font-size="20">?</text>
        ${dot(O, 'O', 'O', -26, 6)}${dot(A, 'A', 'A', -6, -14)}${dot(B, 'B', 'B', -6, 30)}${dot(P, 'P', 'P', 10, 6)}</svg>`);
      api.stage.appendChild(svg);
      api.say('Tap the <b>two corners</b> where a radius meets a tangent.');
      const found = new Set();
      $$('.vx', svg).forEach(g => g.onclick = () => {
        const v = g.dataset.v; if (found.size >= 2 || found.has(v)) return;
        if (v === 'O' || v === 'P') return api.mistake(`Find the right angles in OAPB`, `Tapped ${v}`, `The angle at ${v} isn’t 90°. The radius meets the tangent at the <b>points of contact</b> A and B.`);
        found.add(v); Sound.pop();
        $('.marks', svg).insertAdjacentHTML('beforeend', v === 'A' ? mark(A, O, P) : mark(B, O, P));
        if (found.size < 2) return;
        api.say(`Both 90°! Now the angles of quadrilateral OAPB add up to 360°…`);
        const right = `${180 - th}°`;
        const opts = optionSet({ label: right, ok: true }, [
          { label: `${th}°`, why: '∠AOB is not equal to ∠APB. Use the angle sum of quadrilateral OAPB.' },
          { label: `${90 - half}°`, why: `That’s only ∠AOP, half of ∠AOB.` },
          { label: `${360 - th}°`, why: 'You forgot to subtract the two right angles at A and B.' }
        ]);
        choices(api.stage, opts, (o, b, wrap) => {
          lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
          api.finish(!!o.ok, { question: `Tangents PA, PB with ∠APB = ${th}°: find ∠AOB`, wrong: o.why, explain: `OA ⟂ PA and OB ⟂ PB (radius ⟂ tangent).<br>In OAPB: ∠AOB = 360° − 90° − 90° − ${th}° = <b>${right}</b>.<br>Bonus fact: PA = PB, tangents from one point are equal.` });
        });
      });
      return;
    }

    /* turn a ruler around P until it is tangent, then find PT */
    const [rr, d, pt] = R.pick([[3, 5, 4], [5, 13, 12], [6, 10, 8], [8, 17, 15], [9, 15, 12], [7, 25, 24]]);
    api.prompt(`Radius <b>${rr} cm</b>, OP = <b>${d} cm</b>. Make the ruler touch the circle.`);
    const sc = Math.min(130 / rr, 320 / d), R0 = rr * sc, O = [130, 180], P = [130 + d * sc, 180], OPpx = d * sc;
    const phi0 = Math.asin(rr / d) * 180 / Math.PI;
    const svg = h(`<svg viewBox="0 0 560 360" width="560" height="360">
      <circle cx="${O[0]}" cy="${O[1]}" r="${R0}" fill="#e6f3ff" stroke="#1E1B3A" stroke-width="3"/>
      <line class="ruler" stroke="#FF5A5F" stroke-width="5" stroke-linecap="round"/>
      <g class="hits"></g><g class="extra"></g>
      <circle cx="${O[0]}" cy="${O[1]}" r="5" fill="#1E1B3A"/><text x="${O[0] - 22}" y="${O[1] + 6}" font-weight="800">O</text>
      <circle cx="${P[0]}" cy="${P[1]}" r="6" fill="#1E1B3A"/><text x="${P[0] + 10}" y="${P[1] + 6}" font-weight="800">P</text>
      <line x1="${O[0]}" y1="${O[1]}" x2="${P[0]}" y2="${P[1]}" stroke="#8A87A3" stroke-width="2" stroke-dasharray="5 5"/>
      <text x="${(O[0] + P[0]) / 2}" y="${O[1] + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="#8A87A3">${d} cm</text></svg>`);
    const slider = h(`<input type="range" min="2" max="60" step="0.25" value="${(phi0 + R.pick([-1, 1]) * R.int(9, 14)).toFixed(2)}" aria-label="ruler angle">`);
    const read = h('<div class="readout"></div>');
    api.stage.append(svg, slider, read);
    const lock = h('<button class="btn primary big" disabled>📌 It touches once!</button>'); api.controls.appendChild(lock);
    let state = 'none', locked = false;
    const draw = phi => {
      const rad = phi * Math.PI / 180, dir = [-Math.cos(rad), -Math.sin(rad)];
      const ln = $('.ruler', svg); ln.setAttribute('x1', P[0] - 40 * dir[0]); ln.setAttribute('y1', P[1] - 40 * dir[1]); ln.setAttribute('x2', P[0] + 560 * dir[0]); ln.setAttribute('y2', P[1] + 560 * dir[1]);
      const dist = d * Math.sin(rad), F = [P[0] + OPpx * Math.cos(rad) * dir[0], P[1] + OPpx * Math.cos(rad) * dir[1]];
      state = Math.abs(dist - rr) <= .03 * rr ? 'tangent' : dist < rr ? 'secant' : 'none';
      let pts = [];
      if (state === 'tangent') pts = [F]; else if (state === 'secant') { const hl = Math.sqrt(R0 * R0 - (dist * sc) ** 2); pts = [[F[0] - hl * dir[0], F[1] - hl * dir[1]], [F[0] + hl * dir[0], F[1] + hl * dir[1]]]; }
      $('.hits', svg).innerHTML = pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="${state === 'tangent' ? '#16A06A' : '#FFB627'}" stroke="#1E1B3A" stroke-width="2.5"/>`).join('');
      $('.ruler', svg).setAttribute('stroke', state === 'tangent' ? '#16A06A' : '#FF5A5F');
      read.innerHTML = hiT(`<span class="tag">O to ruler: <b>${dist.toFixed(2)} cm</b></span><span class="tag">radius: <b>${rr} cm</b></span><span class="tag">${state === 'tangent' ? '✅ Tangent: touches at 1 point' : state === 'secant' ? '✂️ Secant: cuts at 2 points' : '🚫 Misses the circle'}</span>`);
      lock.disabled = state !== 'tangent';
      return F;
    };
    slider.oninput = () => { if (locked) return; const was = state; draw(+slider.value); if (state === 'tangent' && was !== 'tangent') Sound.pop(); };
    draw(+slider.value);
    lock.onclick = () => {
      locked = true; slider.disabled = true; lock.remove();
      const T = draw(phi0);
      const u = [(O[0] - T[0]), (O[1] - T[1])], Lu = Math.hypot(...u), v = [P[0] - T[0], P[1] - T[1]], Lv = Math.hypot(...v);
      const a = [u[0] / Lu * 14, u[1] / Lu * 14], b = [v[0] / Lv * 14, v[1] / Lv * 14];
      $('.extra', svg).innerHTML = `<line x1="${O[0]}" y1="${O[1]}" x2="${T[0]}" y2="${T[1]}" stroke="#4C6FFF" stroke-width="3.5"/>
        <path d="M${T[0] + a[0]} ${T[1] + a[1]} L${T[0] + a[0] + b[0]} ${T[1] + a[1] + b[1]} L${T[0] + b[0]} ${T[1] + b[1]}" fill="none" stroke="#16A06A" stroke-width="3"/>
        <text x="${T[0] - 4}" y="${T[1] - 14}" font-weight="800">T</text>
        <text x="${(O[0] + T[0]) / 2 - 22}" y="${(O[1] + T[1]) / 2}" font-weight="800" fill="#4C6FFF">${rr}</text>
        <text x="${(P[0] + T[0]) / 2}" y="${(P[1] + T[1]) / 2 - 12}" font-weight="800" fill="#16A06A">PT = ?</text>`;
      api.say(`Tangent found! See the 90° at T: radius ⟂ tangent. Now, how long is PT?`);
      const right = `${pt} cm`;
      const opts = optionSet({ label: right, ok: true }, [
        { label: `${d - rr} cm`, why: 'PT isn’t OP − r: O, T and P are not on one straight line. Use Pythagoras in right △OTP.' },
        { label: `${sqrtLabel(d * d + rr * rr)} cm`, why: 'OP is the <b>hypotenuse</b> (it faces the 90° at T), so subtract: PT² = OP² − OT².' },
        { label: `${d + rr} cm`, why: 'Too long: PT must be shorter than OP, the hypotenuse.' }
      ]);
      choices(api.stage, opts, (o, b, wrap) => {
        lockChoices(wrap, right); if (!o.ok) b.classList.add('wrong');
        api.finish(!!o.ok, { question: `Tangent from P: r = ${rr}, OP = ${d}, PT = ?`, wrong: o.why, explain: `OT ⟂ PT, so △OTP is right-angled at T.<br>PT² = OP² − OT² = ${d}² − ${rr}² = ${d * d - rr * rr} → <b>PT = ${pt} cm</b>` });
      });
    };
  }
});
