'use strict';
/* ============ Class 10 Maths syllabus (CBSE / NCERT rationalised, 2025-26) ============
   14 chapters in 7 units (80 marks theory + 20 internal assessment). Constructions was removed.
   Each sub-topic is marked: 1 = played in the game, 2 = taught in the game's explanations, 0 = not yet covered. */

const SYLLABUS = {
  units: [
    { id: 'I', en: 'Number Systems', te: 'సంఖ్యా వ్యవస్థలు', marks: 6 },
    { id: 'II', en: 'Algebra', te: 'బీజగణితం', marks: 20 },
    { id: 'III', en: 'Coordinate Geometry', te: 'నిరూపక జ్యామితి', marks: 6 },
    { id: 'IV', en: 'Geometry', te: 'జ్యామితి', marks: 15 },
    { id: 'V', en: 'Trigonometry', te: 'త్రికోణమితి', marks: 12 },
    { id: 'VI', en: 'Mensuration', te: 'క్షేత్రమితి', marks: 10 },
    { id: 'VII', en: 'Statistics & Probability', te: 'సాంఖ్యక శాస్త్రం & సంభావ్యత', marks: 11 }
  ],
  chapters: [
    { ch: 1, unit: 'I', game: 'factor', en: 'Real Numbers', te: 'వాస్తవ సంఖ్యలు', short: ['Real Numbers', 'వాస్తవ సంఖ్యలు'], topics: [
      ['Fundamental Theorem of Arithmetic', 'అంకగణిత ప్రాథమిక సిద్ధాంతం', 1],
      ['HCF & LCM by prime factorisation', 'ప్రధాన కారణాంకాలతో గ.సా.భా, క.సా.గు', 2],
      ['Proofs of irrationality of √2, √3, √5', '√2, √3, √5 కరణీయతల నిరూపణ', 0]] },
    { ch: 2, unit: 'II', game: 'zeros', en: 'Polynomials', te: 'బహుపదులు', short: ['Polynomials', 'బహుపదులు'], topics: [
      ['Zeros of a polynomial', 'బహుపది శూన్యాలు', 1],
      ['Relation between zeros and coefficients of a quadratic', 'శూన్యాలు, గుణకాల మధ్య సంబంధం', 2]] },
    { ch: 3, unit: 'II', game: 'lines', en: 'Pair of Linear Equations in Two Variables', te: 'రెండు చరరాశులలో రేఖీయ సమీకరణాల జత', short: ['Linear Equations', 'రేఖీయ సమీకరణాలు'], topics: [
      ['Graphical method of solution', 'గ్రాఫ్ పద్ధతిలో సాధన', 1],
      ['Consistency: unique, no or infinite solutions', 'సంగతత్వం: ఏకైక, లేని, అనంత సాధనలు', 1],
      ['Substitution and elimination methods', 'ప్రతిక్షేపణ, తొలగింపు పద్ధతులు', 2],
      ['Word problems', 'పద సమస్యలు', 0]] },
    { ch: 4, unit: 'II', game: 'cannon', en: 'Quadratic Equations', te: 'వర్గ సమీకరణాలు', short: ['Quadratic Equations', 'వర్గ సమీకరణాలు'], topics: [
      ['Standard form ax² + bx + c = 0', 'ప్రామాణిక రూపం ax² + bx + c = 0', 1],
      ['Solving by factorisation', 'కారణాంకాల ద్వారా సాధన', 1],
      ['Quadratic formula', 'వర్గ సూత్రం', 2],
      ['Nature of roots (discriminant)', 'మూలాల స్వభావం (విచక్షణి)', 2],
      ['Word problems', 'పద సమస్యలు', 0]] },
    { ch: 5, unit: 'II', game: 'stairs', en: 'Arithmetic Progressions', te: 'అంకశ్రేఢులు', short: ['Arithmetic Progression', 'అంకశ్రేఢులు'], topics: [
      ['nth term of an AP', 'అంకశ్రేఢి n వ పదం', 1],
      ['Sum of the first n terms', 'మొదటి n పదాల మొత్తం', 1],
      ['Daily-life applications', 'నిత్య జీవిత అనువర్తనాలు', 0]] },
    { ch: 6, unit: 'IV', game: 'shadow', en: 'Triangles', te: 'త్రిభుజాలు', short: ['Triangles', 'త్రిభుజాలు'], topics: [
      ['Similar triangles', 'సరూప త్రిభుజాలు', 1],
      ['Basic Proportionality Theorem', 'ప్రాథమిక అనుపాత సిద్ధాంతం', 1],
      ['Converse of BPT', 'ప్రాథమిక అనుపాత సిద్ధాంతం విపర్యయం', 0],
      ['Similarity criteria: AAA, SSS, SAS', 'సరూపత నియమాలు: AAA, SSS, SAS', 0]] },
    { ch: 7, unit: 'III', game: 'treasure', en: 'Coordinate Geometry', te: 'నిరూపక జ్యామితి', short: ['Coordinate Geometry', 'నిరూపక జ్యామితి'], topics: [
      ['Distance formula', 'దూర సూత్రం', 1],
      ['Section formula (internal division)', 'విభాగ సూత్రం (అంతర విభజన)', 1]] },
    { ch: 8, unit: 'V', game: 'ratios', en: 'Introduction to Trigonometry', te: 'త్రికోణమితి పరిచయం', short: ['Trigonometric Ratios', 'త్రికోణమితి నిష్పత్తులు'], topics: [
      ['Trigonometric ratios of an acute angle', 'లఘుకోణ త్రికోణమితి నిష్పత్తులు', 1],
      ['Values at 30°, 45°, 60°', '30°, 45°, 60° వద్ద విలువలు', 1],
      ['Values at 0° and 90°', '0°, 90° వద్ద విలువలు', 0],
      ['Identity sin²A + cos²A = 1', 'సర్వసమీకరణం sin²A + cos²A = 1', 1]] },
    { ch: 9, unit: 'V', game: 'trig', en: 'Some Applications of Trigonometry', te: 'త్రికోణమితి అనువర్తనాలు', short: ['Heights & Distances', 'ఎత్తులు & దూరాలు'], topics: [
      ['Heights and distances', 'ఎత్తులు మరియు దూరాలు', 1],
      ['Angle of elevation', 'ఊర్ధ్వ కోణం', 1],
      ['Angle of depression', 'నిమ్న కోణం', 0]] },
    { ch: 10, unit: 'IV', game: 'tangent', en: 'Circles', te: 'వృత్తాలు', short: ['Circles', 'వృత్తాలు'], topics: [
      ['Tangent is perpendicular to the radius', 'స్పర్శరేఖ వ్యాసార్ధానికి లంబం', 1],
      ['Tangents from an external point are equal', 'బాహ్య బిందువు నుండి స్పర్శరేఖలు సమానం', 2]] },
    { ch: 11, unit: 'VI', game: 'sector', en: 'Areas Related to Circles', te: 'వృత్తాలకు సంబంధించిన వైశాల్యాలు', short: ['Circle Areas', 'వృత్త వైశాల్యాలు'], topics: [
      ['Area of a sector', 'సెక్టార్ వైశాల్యం', 1],
      ['Length of an arc', 'చాప పొడవు', 2],
      ['Area of a segment', 'వృత్తఖండ వైశాల్యం', 0]] },
    { ch: 12, unit: 'VI', game: 'pour', en: 'Surface Areas and Volumes', te: 'ఉపరితల వైశాల్యాలు మరియు ఘనపరిమాణాలు', short: ['Surface Areas & Volumes', 'వైశాల్యాలు & ఘనపరిమాణాలు'], topics: [
      ['Volumes of cone, cylinder, sphere, hemisphere', 'శంకువు, స్థూపం, గోళం, అర్ధగోళం ఘనపరిమాణాలు', 1],
      ['Surface areas of combined solids', 'సంయుక్త ఘనాల ఉపరితల వైశాల్యాలు', 0]] },
    { ch: 13, unit: 'VII', game: 'seesaw', en: 'Statistics', te: 'సాంఖ్యక శాస్త్రం', short: ['Statistics', 'సాంఖ్యక శాస్త్రం'], topics: [
      ['Mean (idea of the balance point)', 'సగటు (సమతుల్య బిందువు)', 1],
      ['Mean of grouped data', 'వర్గీకృత దత్తాంశ సగటు', 0],
      ['Median and mode of grouped data', 'వర్గీకృత దత్తాంశ మధ్యగతం, బహుళకం', 0]] },
    { ch: 14, unit: 'VII', game: 'prob', en: 'Probability', te: 'సంభావ్యత', short: ['Probability', 'సంభావ్యత'], topics: [
      ['Classical probability of an event', 'సంఘటన సంభావ్యత (సాంప్రదాయ నిర్వచనం)', 1],
      ['P(not E) = 1 − P(E)', 'పూరక సంఘటన: P(E కాదు) = 1 − P(E)', 1]] }
  ],
  review: [
    { game: 'frog', en: 'Integers', te: 'పూర్ణాంకాలు', cls: '6–7' },
    { game: 'pizza', en: 'Fractions', te: 'భిన్నాలు', cls: '6–7' },
    { game: 'balance', en: 'Simple Equations', te: 'సరళ సమీకరణాలు', cls: '7–8' }
  ]
};

/* attach official chapter names / numbers to the games, then order games by NCERT chapter */
(function applySyllabus() {
  SYLLABUS.review.forEach((r, i) => {
    const g = Games.find(x => x.id === r.game); if (!g) return;
    g.order = i / 10; g.topic = r.en; g.cls = r.cls;
    if (TE_GAMES[g.id]) TE_GAMES[g.id].topic = r.te;
  });
  SYLLABUS.chapters.forEach(c => {
    const g = Games.find(x => x.id === c.game); if (!g) return;
    g.order = c.ch; g.ch = c.ch; g.chapter = c.en; g.topic = c.short[0];
    if (TE_GAMES[g.id]) { TE_GAMES[g.id].chapter = c.te; TE_GAMES[g.id].topic = c.short[1]; }
  });
  Games.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
})();

function chapterLabel(g) { return g.ch ? `${t('s_ch')} ${g.ch}` : `${t('rail_review')} · ${t('s_class')} ${g.cls}`; }

/* ---------- SYLLABUS page ---------- */
function viewSyllabus() {
  const L = State.lang === 'te' ? 'te' : 'en';
  const all = SYLLABUS.chapters.flatMap(c => c.topics), score = all.reduce((s, tp) => s + (tp[2] === 1 ? 1 : tp[2] === 2 ? .5 : 0), 0);
  const pct = Math.round(score / all.length * 100);
  const gameBtn = id => { const g = Games.find(x => x.id === id); const st = State.best[id] || 0; return g ? `<a class="btn small primary" href="#/play/${id}">▶ ${g.icon} ${gt(g, 'title')}</a><span class="syl-stars">${st ? '⭐'.repeat(st) : ''}</span>` : ''; };
  const chip = tp => `<li class="tp s${tp[2]}"><span>${tp[2] === 1 ? '✓' : tp[2] === 2 ? '◐' : '○'}</span>${L === 'te' ? tp[1] : tp[0]}</li>`;
  app.innerHTML = `<div class="map-head"><div><span class="chip sunny">${t('s_chip')}</span><h1>${t('s_h1')}</h1><p class="sub">${t('s_p')}</p></div></div>
    <div class="syl-cov paper"><div class="cov-top"><b>${t('s_cov')}</b><span>${pct}%</span></div><div class="cov-bar"><i style="--w:${pct}%"></i></div>
      <div class="cov-key"><span class="tp s1"><span>✓</span>${t('s_full')}</span><span class="tp s2"><span>◐</span>${t('s_part')}</span><span class="tp s0"><span>○</span>${t('s_none')}</span></div></div>
    ${SYLLABUS.units.map(u => `<section class="syl-unit">
      <header class="unit-head"><span class="unit-id">${t('s_unit')} ${u.id}</span><h2>${L === 'te' ? u.te : u.en}</h2><span class="unit-marks">${u.marks} ${t('s_marks')}</span></header>
      <div class="syl-chs">${SYLLABUS.chapters.filter(c => c.unit === u.id).map(c => `<article class="syl-ch paper">
        <div class="ch-num">${c.ch}</div>
        <div class="ch-body"><h3>${L === 'te' ? c.te : c.en}</h3>${L === 'te' ? `<p class="ch-alt">${c.en}</p>` : ''}
          <ul class="tps">${c.topics.map(chip).join('')}</ul>
          <div class="ch-game">${gameBtn(c.game)}</div></div></article>`).join('')}</div></section>`).join('')}
    <section class="syl-unit"><header class="unit-head"><span class="unit-id">${t('rail_review')}</span><h2>${t('s_review_h')}</h2></header>
      <p class="sub" style="margin:-4px 0 14px">${t('s_review_p')}</p>
      <div class="syl-chs">${SYLLABUS.review.map(r => `<article class="syl-ch paper review"><div class="ch-num">${t('s_class')}<br>${r.cls}</div><div class="ch-body"><h3>${L === 'te' ? r.te : r.en}</h3><div class="ch-game">${gameBtn(r.game)}</div></div></article>`).join('')}</div></section>
    <p class="syl-note">ℹ️ ${t('s_note')}</p>`;
  stagger($$('.map-head > *, .syl-cov', app), 90);
  scrollReveal($$('.syl-ch', app));
  requestAnimationFrame(() => $('.cov-bar i', app)?.classList.add('go'));
}
