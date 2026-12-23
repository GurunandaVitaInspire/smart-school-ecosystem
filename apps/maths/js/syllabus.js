'use strict';
/* ============ Class 10 Maths syllabus (CBSE / NCERT rationalised, 2025-26) ============
   14 chapters in 7 units (80 marks theory + 20 internal assessment). Constructions was removed.
   Each sub-topic is marked: 1 = played in the game, 2 = taught in the game's explanations, 0 = not yet covered. */

const SYLLABUS = {
  units: [
    { id: 'I', en: 'Number Systems', te: 'సంఖ్యా వ్యవస్థలు', hi: 'संख्या पद्धति', marks: 6 },
    { id: 'II', en: 'Algebra', te: 'బీజగణితం', hi: 'बीजगणित', marks: 20 },
    { id: 'III', en: 'Coordinate Geometry', te: 'నిరూపక జ్యామితి', hi: 'निर्देशांक ज्यामिति', marks: 6 },
    { id: 'IV', en: 'Geometry', te: 'జ్యామితి', hi: 'ज्यामिति', marks: 15 },
    { id: 'V', en: 'Trigonometry', te: 'త్రికోణమితి', hi: 'त्रिकोणमिति', marks: 12 },
    { id: 'VI', en: 'Mensuration', te: 'క్షేత్రమితి', hi: 'क्षेत्रमिति', marks: 10 },
    { id: 'VII', en: 'Statistics & Probability', te: 'సాంఖ్యక శాస్త్రం & సంభావ్యత', hi: 'सांख्यिकी और प्रायिकता', marks: 11 }
  ],
  chapters: [
    { ch: 1, unit: 'I', game: 'factor', en: 'Real Numbers', te: 'వాస్తవ సంఖ్యలు', hi: 'वास्तविक संख्याएँ', short: ['Real Numbers', 'వాస్తవ సంఖ్యలు', 'वास्तविक संख्याएँ'], topics: [
      ['Fundamental Theorem of Arithmetic', 'అంకగణిత ప్రాథమిక సిద్ధాంతం', 1, 'Fundamental Theorem of Arithmetic (अंकगणित की आधारभूत प्रमेय)'],
      ['HCF & LCM by prime factorisation', 'ప్రధాన కారణాంకాలతో గ.సా.భా, క.సా.గు', 2, 'Prime factors से HCF और LCM'],
      ['Proofs of irrationality of √2, √3, √5', '√2, √3, √5 కరణీయతల నిరూపణ', 0, '√2, √3, √5 के irrational होने का प्रमाण']] },
    { ch: 2, unit: 'II', game: 'zeros', en: 'Polynomials', te: 'బహుపదులు', hi: 'बहुपद', short: ['Polynomials', 'బహుపదులు', 'बहुपद'], topics: [
      ['Zeros of a polynomial', 'బహుపది శూన్యాలు', 1, 'Polynomial के zeros'],
      ['Relation between zeros and coefficients of a quadratic', 'శూన్యాలు, గుణకాల మధ్య సంబంధం', 2, 'Quadratic के zeros और coefficients का संबंध']] },
    { ch: 3, unit: 'II', game: 'lines', en: 'Pair of Linear Equations in Two Variables', te: 'రెండు చరరాశులలో రేఖీయ సమీకరణాల జత', hi: 'दो चर वाले रैखिक समीकरण युग्म', short: ['Linear Equations', 'రేఖీయ సమీకరణాలు', 'रैखिक समीकरण'], topics: [
      ['Graphical method of solution', 'గ్రాఫ్ పద్ధతిలో సాధన', 1, 'Graph से हल'],
      ['Consistency: unique, no or infinite solutions', 'సంగతత్వం: ఏకైక, లేని, అనంత సాధనలు', 1, 'Consistency: एक, कोई नहीं या अनगिनत solutions'],
      ['Substitution and elimination methods', 'ప్రతిక్షేపణ, తొలగింపు పద్ధతులు', 2, 'Substitution और elimination के तरीके'],
      ['Word problems', 'పద సమస్యలు', 0, 'शब्दों वाले सवाल']] },
    { ch: 4, unit: 'II', game: 'cannon', en: 'Quadratic Equations', te: 'వర్గ సమీకరణాలు', hi: 'द्विघात समीकरण', short: ['Quadratic Equations', 'వర్గ సమీకరణాలు', 'द्विघात समीकरण'], topics: [
      ['Standard form ax² + bx + c = 0', 'ప్రామాణిక రూపం ax² + bx + c = 0', 1, 'Standard form ax² + bx + c = 0'],
      ['Solving by factorisation', 'కారణాంకాల ద్వారా సాధన', 1, 'Factorise करके हल'],
      ['Quadratic formula', 'వర్గ సూత్రం', 2, 'Quadratic formula'],
      ['Nature of roots (discriminant)', 'మూలాల స్వభావం (విచక్షణి)', 2, 'Roots कैसे हैं (discriminant)'],
      ['Word problems', 'పద సమస్యలు', 0, 'शब्दों वाले सवाल']] },
    { ch: 5, unit: 'II', game: 'stairs', en: 'Arithmetic Progressions', te: 'అంకశ్రేఢులు', hi: 'समांतर श्रेढ़ियाँ', short: ['Arithmetic Progression', 'అంకశ్రేఢులు', 'समांतर श्रेढ़ी'], topics: [
      ['nth term of an AP', 'అంకశ్రేఢి n వ పదం', 1, 'AP का nth term'],
      ['Sum of the first n terms', 'మొదటి n పదాల మొత్తం', 1, 'पहले n terms का जोड़'],
      ['Daily-life applications', 'నిత్య జీవిత అనువర్తనాలు', 0, 'रोज़मर्रा के उदाहरण']] },
    { ch: 6, unit: 'IV', game: 'shadow', en: 'Triangles', te: 'త్రిభుజాలు', hi: 'त्रिभुज', short: ['Triangles', 'త్రిభుజాలు', 'त्रिभुज'], topics: [
      ['Similar triangles', 'సరూప త్రిభుజాలు', 1, 'Similar triangles'],
      ['Basic Proportionality Theorem', 'ప్రాథమిక అనుపాత సిద్ధాంతం', 1, 'Basic Proportionality Theorem (BPT)'],
      ['Converse of BPT', 'ప్రాథమిక అనుపాత సిద్ధాంతం విపర్యయం', 0, 'BPT का converse'],
      ['Similarity criteria: AAA, SSS, SAS', 'సరూపత నియమాలు: AAA, SSS, SAS', 0, 'Similarity के नियम: AAA, SSS, SAS']] },
    { ch: 7, unit: 'III', game: 'treasure', en: 'Coordinate Geometry', te: 'నిరూపక జ్యామితి', hi: 'निर्देशांक ज्यामिति', short: ['Coordinate Geometry', 'నిరూపక జ్యామితి', 'निर्देशांक ज्यामिति'], topics: [
      ['Distance formula', 'దూర సూత్రం', 1, 'Distance formula'],
      ['Section formula (internal division)', 'విభాగ సూత్రం (అంతర విభజన)', 1, 'Section formula (अंदर से बाँटना)']] },
    { ch: 8, unit: 'V', game: 'ratios', en: 'Introduction to Trigonometry', te: 'త్రికోణమితి పరిచయం', hi: 'त्रिकोणमिति का परिचय', short: ['Trigonometric Ratios', 'త్రికోణమితి నిష్పత్తులు', 'त्रिकोणमितीय अनुपात'], topics: [
      ['Trigonometric ratios of an acute angle', 'లఘుకోణ త్రికోణమితి నిష్పత్తులు', 1, 'Acute angle के trigonometric ratios'],
      ['Values at 30°, 45°, 60°', '30°, 45°, 60° వద్ద విలువలు', 1, '30°, 45°, 60° पर values'],
      ['Values at 0° and 90°', '0°, 90° వద్ద విలువలు', 0, '0° और 90° पर values'],
      ['Identity sin²A + cos²A = 1', 'సర్వసమీకరణం sin²A + cos²A = 1', 1, 'Identity sin²A + cos²A = 1']] },
    { ch: 9, unit: 'V', game: 'trig', en: 'Some Applications of Trigonometry', te: 'త్రికోణమితి అనువర్తనాలు', hi: 'त्रिकोणमिति के कुछ अनुप्रयोग', short: ['Heights & Distances', 'ఎత్తులు & దూరాలు', 'ऊँचाइयाँ और दूरियाँ'], topics: [
      ['Heights and distances', 'ఎత్తులు మరియు దూరాలు', 1, 'ऊँचाई और दूरी'],
      ['Angle of elevation', 'ఊర్ధ్వ కోణం', 1, 'Angle of elevation'],
      ['Angle of depression', 'నిమ్న కోణం', 0, 'Angle of depression']] },
    { ch: 10, unit: 'IV', game: 'tangent', en: 'Circles', te: 'వృత్తాలు', hi: 'वृत्त', short: ['Circles', 'వృత్తాలు', 'वृत्त'], topics: [
      ['Tangent is perpendicular to the radius', 'స్పర్శరేఖ వ్యాసార్ధానికి లంబం', 1, 'Tangent, radius पर perpendicular होती है'],
      ['Tangents from an external point are equal', 'బాహ్య బిందువు నుండి స్పర్శరేఖలు సమానం', 2, 'बाहर के एक point से tangents बराबर होती हैं']] },
    { ch: 11, unit: 'VI', game: 'sector', en: 'Areas Related to Circles', te: 'వృత్తాలకు సంబంధించిన వైశాల్యాలు', hi: 'वृत्तों से संबंधित क्षेत्रफल', short: ['Circle Areas', 'వృత్త వైశాల్యాలు', 'वृत्त के क्षेत्रफल'], topics: [
      ['Area of a sector', 'సెక్టార్ వైశాల్యం', 1, 'Sector का area'],
      ['Length of an arc', 'చాప పొడవు', 2, 'Arc की length'],
      ['Area of a segment', 'వృత్తఖండ వైశాల్యం', 0, 'Segment का area']] },
    { ch: 12, unit: 'VI', game: 'pour', en: 'Surface Areas and Volumes', te: 'ఉపరితల వైశాల్యాలు మరియు ఘనపరిమాణాలు', hi: 'पृष्ठीय क्षेत्रफल और आयतन', short: ['Surface Areas & Volumes', 'వైశాల్యాలు & ఘనపరిమాణాలు', 'क्षेत्रफल और आयतन'], topics: [
      ['Volumes of cone, cylinder, sphere, hemisphere', 'శంకువు, స్థూపం, గోళం, అర్ధగోళం ఘనపరిమాణాలు', 1, 'Cone, cylinder, sphere, hemisphere के volume'],
      ['Surface areas of combined solids', 'సంయుక్త ఘనాల ఉపరితల వైశాల్యాలు', 0, 'जुड़े हुए solids का surface area']] },
    { ch: 13, unit: 'VII', game: 'seesaw', en: 'Statistics', te: 'సాంఖ్యక శాస్త్రం', hi: 'सांख्यिकी', short: ['Statistics', 'సాంఖ్యక శాస్త్రం', 'सांख्यिकी'], topics: [
      ['Mean (idea of the balance point)', 'సగటు (సమతుల్య బిందువు)', 1, 'Mean (balance point का विचार)'],
      ['Mean of grouped data', 'వర్గీకృత దత్తాంశ సగటు', 0, 'Grouped data का mean'],
      ['Median and mode of grouped data', 'వర్గీకృత దత్తాంశ మధ్యగతం, బహుళకం', 0, 'Grouped data का median और mode']] },
    { ch: 14, unit: 'VII', game: 'prob', en: 'Probability', te: 'సంభావ్యత', hi: 'प्रायिकता', short: ['Probability', 'సంభావ్యత', 'प्रायिकता'], topics: [
      ['Classical probability of an event', 'సంఘటన సంభావ్యత (సాంప్రదాయ నిర్వచనం)', 1, 'किसी event की classical probability'],
      ['P(not E) = 1 − P(E)', 'పూరక సంఘటన: P(E కాదు) = 1 − P(E)', 1, 'P(not E) = 1 − P(E)']] }
  ],
  review: [
    { game: 'frog', en: 'Integers', te: 'పూర్ణాంకాలు', hi: 'पूर्णांक', cls: '6–7' },
    { game: 'pizza', en: 'Fractions', te: 'భిన్నాలు', hi: 'भिन्न', cls: '6–7' },
    { game: 'balance', en: 'Simple Equations', te: 'సరళ సమీకరణాలు', hi: 'सरल समीकरण', cls: '7–8' }
  ]
};

/* attach official chapter names / numbers to the games, then order games by NCERT chapter */
(function applySyllabus() {
  SYLLABUS.review.forEach((r, i) => {
    const g = Games.find(x => x.id === r.game); if (!g) return;
    g.order = i / 10; g.topic = r.en; g.cls = r.cls;
    if (TE_GAMES[g.id]) TE_GAMES[g.id].topic = r.te;
    if (HI_GAMES[g.id]) HI_GAMES[g.id].topic = r.hi;
  });
  SYLLABUS.chapters.forEach(c => {
    const g = Games.find(x => x.id === c.game); if (!g) return;
    g.order = c.ch; g.ch = c.ch; g.chapter = c.en; g.topic = c.short[0];
    if (TE_GAMES[g.id]) { TE_GAMES[g.id].chapter = c.te; TE_GAMES[g.id].topic = c.short[1]; }
    if (HI_GAMES[g.id]) { HI_GAMES[g.id].chapter = c.hi; HI_GAMES[g.id].topic = c.short[2]; }
  });
  Games.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
})();

function chapterLabel(g) { return g.ch ? `${t('s_ch')} ${g.ch}` : `${t('rail_review')} · ${t('s_class')} ${g.cls}`; }

/* ---------- SYLLABUS page ---------- */
function viewSyllabus() {
  const L = STR[State.lang] ? State.lang : 'en';
  const all = SYLLABUS.chapters.flatMap(c => c.topics), score = all.reduce((s, tp) => s + (tp[2] === 1 ? 1 : tp[2] === 2 ? .5 : 0), 0);
  const pct = Math.round(score / all.length * 100);
  const gameBtn = id => { const g = Games.find(x => x.id === id); const st = State.best[id] || 0; return g ? `<a class="btn small primary" href="#/play/${id}">▶ ${g.icon} ${gt(g, 'title')}</a><span class="syl-stars">${st ? '⭐'.repeat(st) : ''}</span>` : ''; };
  const chip = tp => `<li class="tp s${tp[2]}"><span>${tp[2] === 1 ? '✓' : tp[2] === 2 ? '◐' : '○'}</span>${{ te: tp[1], hi: tp[3] }[L] || tp[0]}</li>`;
  app.innerHTML = `<div class="map-head"><div><span class="chip sunny">${t('s_chip')}</span><h1>${t('s_h1')}</h1><p class="sub">${t('s_p')}</p></div></div>
    <div class="syl-cov paper"><div class="cov-top"><b>${t('s_cov')}</b><span>${pct}%</span></div><div class="cov-bar"><i style="--w:${pct}%"></i></div>
      <div class="cov-key"><span class="tp s1"><span>✓</span>${t('s_full')}</span><span class="tp s2"><span>◐</span>${t('s_part')}</span><span class="tp s0"><span>○</span>${t('s_none')}</span></div></div>
    ${SYLLABUS.units.map(u => `<section class="syl-unit">
      <header class="unit-head"><span class="unit-id">${t('s_unit')} ${u.id}</span><h2>${u[L]}</h2><span class="unit-marks">${u.marks} ${t('s_marks')}</span></header>
      <div class="syl-chs">${SYLLABUS.chapters.filter(c => c.unit === u.id).map(c => `<article class="syl-ch paper">
        <div class="ch-num">${c.ch}</div>
        <div class="ch-body"><h3>${c[L]}</h3>${L !== 'en' ? `<p class="ch-alt">${c.en}</p>` : ''}
          <ul class="tps">${c.topics.map(chip).join('')}</ul>
          <div class="ch-game">${gameBtn(c.game)}</div></div></article>`).join('')}</div></section>`).join('')}
    <section class="syl-unit"><header class="unit-head"><span class="unit-id">${t('rail_review')}</span><h2>${t('s_review_h')}</h2></header>
      <p class="sub" style="margin:-4px 0 14px">${t('s_review_p')}</p>
      <div class="syl-chs">${SYLLABUS.review.map(r => `<article class="syl-ch paper review"><div class="ch-num">${t('s_class')}<br>${r.cls}</div><div class="ch-body"><h3>${r[L]}</h3><div class="ch-game">${gameBtn(r.game)}</div></div></article>`).join('')}</div></section>
    <p class="syl-note">ℹ️ ${t('s_note')}</p>`;
  stagger($$('.map-head > *, .syl-cov', app), 90);
  scrollReveal($$('.syl-ch', app));
  requestAnimationFrame(() => $('.cov-bar i', app)?.classList.add('go'));
}
