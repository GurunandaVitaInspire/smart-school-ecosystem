'use strict';
/* ============ Math Trail i18n: English + Telugu (+ Hindi voice: only the notes below; all other text falls back to English) ============
   UI text, game titles, chapters, concept cards and coach lines are translated.
   Step-by-step maths explanations stay in English on screen; their Telugu voice is in voice-te.js. */

const STR = {
  en: {
    nav_journey: 'Journey', nav_formulas: 'Formula Wall', nav_notebook: 'Mistake Notebook',
    home_chip: 'From Basics ➜ Class 10',
    home_h1: 'Maths isn’t a list of rules.<br>It’s a <span class="hl">road trip.</span>',
    home_lead: 'Hop frogs along number lines, fire parabola cannons, measure towers with a telescope and balance seesaws to find the mean. Every mistake becomes an <b>“Aha!”</b> with Bulbo, your lightbulb guide.',
    stat_stops: 'stops cleared', stat_stars: 'stars earned', stat_mastered: 'mistakes mastered',
    btn_start: 'Start the journey', btn_continue: 'Continue the journey', btn_jump: 'Jump to',
    step1_h: '🎭 Pull the curtain', step1_p: 'Every stop starts with one <b>big idea</b>, revealed like a show. One formula, one picture, one real-life reason to care.',
    step2_h: '🎮 Play the idea', step2_p: 'Not boring MCQs. Drag, aim, slice, pour and balance. You <b>see</b> the maths move before you calculate it.',
    step3_h: '📓 Learn from slips', step3_p: 'Wrong answers explain <b>why</b> they’re wrong, out loud, and land in your Mistake Notebook to revise before exams.',
    tear_h: 'Ready to see maths differently?', tear_p: 'Grab the curl and rip it open ➜ (or just click anywhere)',
    map_chip: 'Your journey', map_h1: 'The Math Trail 🗺️', map_p: 'Start at Basecamp, climb to the Class 10 Summit. Each pin is a game. Earn ⭐⭐⭐ on all {n}!',
    map_continue: '▶ Continue', basecamp: '🏕️ BASECAMP · Foundations', summit: '🏔️ CLASS 10 SUMMIT', next_stop: 'next stop!',
    back_map: '← Map', stage_basics: 'Basecamp', stage_c10: 'Class 10', big_idea: '💡 The big idea', lets_play: 'Let’s play ▶',
    curtain_p: 'Drag the hand ⟵ to pull the curtain<br>(or just tap it)', pull: '⟵ pull', skip: 'Skip to the game ⏭',
    f_chip: 'Revision corner', f_h1: 'The Formula Wall 📌', f_p: 'Tap any card to flip it for a quick example. Perfect for last-minute revision.', f_play: 'Play', f_example: 'Quick example',
    n_chip: 'Learn from mistakes', n_h1: 'My Mistake Notebook 📓', n_p: 'Mistakes are just lessons in disguise. Read the fix, then tick it off when you’ve got it.',
    n_showall: 'Show mastered too', n_hide: 'Hide mastered', n_got: '✓ Got it now', n_practice: '🎮 Practise again', n_mastered: '✅ Mastered', n_listen: '🔊 Listen',
    n_empty: 'Nothing here yet! Go make some brave mistakes 😄', n_xp: '+2 XP for reviewing a mistake! 🧠',
    fb_good: ['Brilliant! 🎉', 'Nailed it! 🙌', 'Big brain move! 🧠', 'Spot on! 🎯'],
    fb_bad: ['Aha! Here’s the trick 💡', 'So close! Let’s see why 🔍', 'Good try. Look at this 👀'],
    fb_next: 'Next challenge ➜', fb_score: 'See my score 🏁', fb_replay: '🔊 Hear it again',
    fb_saved: '📓 Saved to your <b>Mistake Notebook</b> so you can revise it later.',
    fb_half: '<b>+5 XP</b>: you got there after a slip. Next time, aim for a clean run!', fb_full: '<b>+10 XP</b>',
    res_points: 'points', res_msgs: ['Every expert was once a beginner. Try once more!', 'Good start, the road is opening up!', 'Great run! One more for 3 stars?', 'Perfect trail! You’re a natural. 🏆'],
    res_learned: '📓 What you learned from your mistakes', res_zero: 'Zero mistakes this time! 🌟', res_again: '↻ Play again', res_next: 'Next stop', res_map: '🗺️ Back to map',
    music_on: 'Music on 🎵', music_off: 'Music off', sfx_on: 'Sound effects on 🔊', sfx_off: 'Sound effects off',
    voice_on: 'Voice explanations on 🗣️', voice_off: 'Voice explanations off',
    lang_changed: 'Language: English', in_game: 'Language will switch on the next screen.', en_note: '',
    t_music: 'Background music', t_sfx: 'Sound effects', t_voice: 'Voice explanations',
    rail_eyebrow: 'Chapter rack · {n} games', rail_h: 'Flip through the chapters, right on the page.',
    rail_caption: 'Brush along the rail to face a chapter. Click it to lift it and see the formula.',
    rail_open: 'Open', rail_new: 'NEW', rail_close: 'Close', rail_art: 'Art', rail_formula: 'Formula', rail_review: 'Review', rail_game: 'Game',
    nav_syllabus: 'Syllabus', s_chip: 'CBSE / NCERT · Class 10 · 2025-26', s_h1: 'Class 10 Maths Syllabus 📚',
    s_p: 'All 14 NCERT chapters in 7 units (80 marks theory + 20 internal assessment). Every chapter has its own game.',
    s_cov: 'How much of the syllabus the games cover', s_full: 'Played in the game', s_part: 'Taught in the explanations', s_none: 'Coming soon',
    s_unit: 'Unit', s_marks: 'marks', s_ch: 'Chapter', s_class: 'Class',
    s_review_h: 'Foundation review (Classes 6–8)', s_review_p: 'Not in the Class 10 exam, but Class 10 builds on them. Warm up here first.',
    s_note: 'This list follows the rationalised NCERT textbook used by CBSE for 2025-26 (the Constructions chapter was removed). State boards such as AP and Telangana may name or order chapters differently.'
  },
  te: {
    nav_journey: 'ప్రయాణం', nav_formulas: 'సూత్రాల గోడ', nav_notebook: 'తప్పుల పుస్తకం',
    home_chip: 'ప్రాథమికాల నుండి ➜ 10వ తరగతి వరకు',
    home_h1: 'గణితం నియమాల జాబితా కాదు.<br>ఇది ఒక <span class="hl">రోడ్ ట్రిప్.</span>',
    home_lead: 'సంఖ్యారేఖపై కప్పను దూకించండి, పరావలయ ఫిరంగిని పేల్చండి, టెలిస్కోప్‌తో టవర్ ఎత్తు కొలవండి, సీసాను బ్యాలెన్స్ చేసి సగటును కనుగొనండి. ప్రతి తప్పు మీ గైడ్ బల్బోతో ఒక <b>“ఆహా!”</b> క్షణంగా మారుతుంది.',
    stat_stops: 'స్టాప్‌లు పూర్తి', stat_stars: 'నక్షత్రాలు', stat_mastered: 'నేర్చుకున్న తప్పులు',
    btn_start: 'ప్రయాణం ప్రారంభించండి', btn_continue: 'ప్రయాణం కొనసాగించండి', btn_jump: 'నేరుగా',
    step1_h: '🎭 తెర లాగండి', step1_p: 'ప్రతి స్టాప్ ఒక <b>ముఖ్య ఆలోచన</b>తో మొదలవుతుంది: ఒక సూత్రం, ఒక చిత్రం, ఒక నిజ జీవిత ఉదాహరణ.',
    step2_h: '🎮 ఆడుతూ నేర్చుకోండి', step2_p: 'బోరింగ్ MCQలు కాదు. లాగండి, గురిపెట్టండి, కోయండి, పోయండి, బ్యాలెన్స్ చేయండి. లెక్కించే ముందు గణితం కదలడం <b>చూడండి</b>.',
    step3_h: '📓 తప్పుల నుండి నేర్చుకోండి', step3_p: 'తప్పు సమాధానం <b>ఎందుకు</b> తప్పో గట్టిగా వివరిస్తుంది, పరీక్షల ముందు రివిజన్ కోసం మీ తప్పుల పుస్తకంలో చేరుతుంది.',
    tear_h: 'గణితాన్ని కొత్తగా చూడటానికి సిద్ధమా?', tear_p: 'కాగితాన్ని పట్టుకుని చింపండి ➜ (లేదా ఎక్కడైనా క్లిక్ చేయండి)',
    map_chip: 'మీ ప్రయాణం', map_h1: 'మ్యాథ్ ట్రైల్ 🗺️', map_p: 'బేస్‌క్యాంప్ నుండి మొదలుపెట్టి 10వ తరగతి శిఖరం చేరండి. ప్రతి పిన్ ఒక ఆట. మొత్తం {n} ఆటల్లో ⭐⭐⭐ సాధించండి!',
    map_continue: '▶ కొనసాగించు', basecamp: '🏕️ బేస్‌క్యాంప్ · ప్రాథమికాలు', summit: '🏔️ 10వ తరగతి శిఖరం', next_stop: 'తదుపరి స్టాప్!',
    back_map: '← మ్యాప్', stage_basics: 'బేస్‌క్యాంప్', stage_c10: '10వ తరగతి', big_idea: '💡 ముఖ్య ఆలోచన', lets_play: 'ఆడదాం ▶',
    curtain_p: 'తెర తెరవడానికి చేతిని ⟵ లాగండి<br>(లేదా తాకండి)', pull: '⟵ లాగండి', skip: 'నేరుగా ఆటకు ⏭',
    f_chip: 'రివిజన్ కార్నర్', f_h1: 'సూత్రాల గోడ 📌', f_p: 'ఉదాహరణ చూడటానికి ఏదైనా కార్డును తాకండి. చివరి నిమిషం రివిజన్‌కు సరైనది.', f_play: 'ఆడండి', f_example: 'చిన్న ఉదాహరణ',
    n_chip: 'తప్పుల నుండి నేర్చుకోండి', n_h1: 'నా తప్పుల పుస్తకం 📓', n_p: 'తప్పులు మారువేషంలో ఉన్న పాఠాలు. సరిదిద్దిన విధానం చదివి, అర్థమైనప్పుడు టిక్ చేయండి.',
    n_showall: 'నేర్చుకున్నవి కూడా చూపించు', n_hide: 'నేర్చుకున్నవి దాచు', n_got: '✓ ఇప్పుడు అర్థమైంది', n_practice: '🎮 మళ్ళీ సాధన', n_mastered: '✅ నేర్చుకున్నాను', n_listen: '🔊 వినండి',
    n_empty: 'ఇంకా ఏమీ లేదు! ధైర్యంగా ప్రయత్నించండి 😄', n_xp: 'తప్పును సమీక్షించినందుకు +2 XP! 🧠',
    fb_good: ['అద్భుతం! 🎉', 'సరిగ్గా చేశారు! 🙌', 'సూపర్ ఆలోచన! 🧠', 'ఖచ్చితంగా సరైనది! 🎯'],
    fb_bad: ['ఆహా! ఇదిగో చిట్కా 💡', 'దగ్గరగా వచ్చారు! ఎందుకో చూద్దాం 🔍', 'మంచి ప్రయత్నం. ఇది చూడండి 👀'],
    fb_next: 'తదుపరి సవాలు ➜', fb_score: 'నా స్కోరు చూడు 🏁', fb_replay: '🔊 మళ్ళీ వినండి',
    fb_saved: '📓 తర్వాత రివిజన్ కోసం మీ <b>తప్పుల పుస్తకంలో</b> సేవ్ అయింది.',
    fb_half: '<b>+5 XP</b>: ఒక చిన్న తప్పు తర్వాత సాధించారు. తదుపరిసారి తప్పు లేకుండా ప్రయత్నించండి!', fb_full: '<b>+10 XP</b>',
    res_points: 'పాయింట్లు', res_msgs: ['ప్రతి నిపుణుడూ ఒకప్పుడు ప్రారంభకుడే. మళ్ళీ ప్రయత్నించండి!', 'మంచి ప్రారంభం, దారి తెరుచుకుంటోంది!', 'గొప్ప ఆట! 3 నక్షత్రాల కోసం మరోసారి?', 'పర్ఫెక్ట్! మీరు అద్భుతం. 🏆'],
    res_learned: '📓 మీ తప్పుల నుండి నేర్చుకున్నది', res_zero: 'ఈసారి ఒక్క తప్పు కూడా లేదు! 🌟', res_again: '↻ మళ్ళీ ఆడండి', res_next: 'తదుపరి స్టాప్', res_map: '🗺️ మ్యాప్‌కు తిరిగి',
    music_on: 'సంగీతం ఆన్ 🎵', music_off: 'సంగీతం ఆఫ్', sfx_on: 'సౌండ్ ఎఫెక్ట్స్ ఆన్ 🔊', sfx_off: 'సౌండ్ ఎఫెక్ట్స్ ఆఫ్',
    voice_on: 'వాయిస్ వివరణలు ఆన్ 🗣️', voice_off: 'వాయిస్ వివరణలు ఆఫ్',
    lang_changed: 'భాష: తెలుగు', in_game: 'తదుపరి స్క్రీన్‌లో భాష మారుతుంది.', en_note: 'ℹ️ గణిత వివరణలు ప్రస్తుతం ఇంగ్లీష్‌లో ఉన్నాయి.',
    t_music: 'నేపథ్య సంగీతం', t_sfx: 'సౌండ్ ఎఫెక్ట్స్', t_voice: 'వాయిస్ వివరణలు',
    rail_eyebrow: 'అధ్యాయాల ర్యాక్ · {n} ఆటలు', rail_h: 'అధ్యాయాలను ఇక్కడే తిరగేసి చూడండి.',
    rail_caption: 'అధ్యాయాన్ని ముందుకు తిప్పడానికి రైలుపై మౌస్ కదపండి. సూత్రం చూడటానికి దాన్ని క్లిక్ చేయండి.',
    rail_open: 'తెరువు', rail_new: 'కొత్తది', rail_close: 'మూసివేయి', rail_art: 'బొమ్మ', rail_formula: 'సూత్రం', rail_review: 'పునశ్చరణ', rail_game: 'ఆట',
    nav_syllabus: 'సిలబస్', s_chip: 'CBSE / NCERT · 10వ తరగతి · 2025-26', s_h1: '10వ తరగతి గణితం సిలబస్ 📚',
    s_p: 'మొత్తం 14 NCERT అధ్యాయాలు, 7 యూనిట్లలో (80 మార్కుల సిద్ధాంతం + 20 అంతర్గత మూల్యాంకనం). ప్రతి అధ్యాయానికి సొంత ఆట ఉంది.',
    s_cov: 'ఆటలు సిలబస్‌ను ఎంత వరకు కవర్ చేస్తున్నాయి', s_full: 'ఆటలో ఆడతారు', s_part: 'వివరణల్లో నేర్పిస్తారు', s_none: 'త్వరలో',
    s_unit: 'యూనిట్', s_marks: 'మార్కులు', s_ch: 'అధ్యాయం', s_class: 'తరగతి',
    s_review_h: 'పునాది పునశ్చరణ (6–8 తరగతులు)', s_review_p: '10వ తరగతి పరీక్షలో ఉండవు, కానీ 10వ తరగతి వీటిపైనే ఆధారపడుతుంది. ముందు ఇక్కడ సాధన చేయండి.',
    s_note: 'ఈ జాబితా 2025-26కి CBSE ఉపయోగించే హేతుబద్ధీకరించిన NCERT పాఠ్యపుస్తకాన్ని అనుసరిస్తుంది (నిర్మాణాలు అధ్యాయం తొలగించబడింది). AP, తెలంగాణ వంటి రాష్ట్ర బోర్డులు అధ్యాయాల పేర్లు లేదా క్రమాన్ని వేరుగా ఇవ్వవచ్చు.'
  },
  hi: {
    lang_changed: 'भाषा: हिंदी', in_game: 'अगली screen से भाषा बदल जाएगी।', en_note: 'ℹ️ आवाज़ हिंदी में है, screen पर लिखा हुआ अभी English में है।'
  }
};

function t(k, vars) {
  const pack = STR[State.lang] || STR.en;
  let s = k in pack ? pack[k] : (k in STR.en ? STR.en[k] : k);
  if (vars && typeof s === 'string') s = s.replace(/\{(\w+)\}/g, (_, v) => vars[v]);
  return s;
}
/* game field in current language: gt(g,'title') / gt(g,'big') ... */
function gt(g, f) {
  if (State.lang === 'te' && g.te && g.te[f]) return g.te[f];
  return f in g ? g[f] : g.learn[f];
}
function applyStaticI18n() {
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $$('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
  document.documentElement.lang = State.lang === 'te' ? 'te' : 'en';
  document.body.classList.toggle('lang-te', State.lang === 'te');
}

/* Telugu content for each game (title, chapter, concept card, coach line) */
const TE_GAMES = {
  frog: { title: 'పూర్ణాంకాల కప్ప', chapter: 'పూర్ణాంకాలు', big: 'కూడటం = దూకడం',
    html: '<p>ప్రతి పూర్ణాంకం సంఖ్యారేఖపై ఒక తామరాకు. <b>ధన సంఖ్యను కూడితే</b> కుడివైపుకు, <b>ఋణ సంఖ్యను కూడితే</b> ఎడమవైపుకు కదులుతాం.</p><p>ఒక మెలిక: <b>ఋణ సంఖ్యను తీసివేయడం అంటే కూడటమే</b>. రెండు మైనస్‌లు కప్పను వెనక్కి తిప్పుతాయి: <b>5 − (−3) = 5 + 3</b>.</p>',
    real: '🌡️ −4°C ఉష్ణోగ్రత 6° పెరిగితే: కుడివైపు 6 దూకులు → 2°C.', coach: 'కప్ప ఏ తామరాకుపై దిగుతుందో దాన్ని క్లిక్ చేయండి!' },
  pizza: { title: 'పిజ్జా భిన్నాలు', chapter: 'భిన్నాలు', big: 'అదే పిజ్జా, వేర్వేరు ముక్కలు',
    html: '<p>భిన్నం అంటే <b>మీ దగ్గర ఉన్న భాగాలు ÷ మొత్తం సమాన భాగాలు</b>. ప్రతి ముక్కను సగానికి కోస్తే ముక్కలు రెట్టింపు అవుతాయి, కానీ పిజ్జా పరిమాణం అంతే!</p><p>అందుకే <b>1/2 = 2/4 = 4/8</b>. లవం, హారం రెండింటినీ <b>ఒకే</b> సంఖ్యతో గుణిస్తే (లేదా భాగిస్తే) విలువ మారదు.</p>',
    real: '🍕 8 ముక్కల్లో 2 తింటే = పిజ్జాలో 1/4 తిన్నట్లు.', coach: 'ముక్కలను తాకి టాపింగ్స్ వేయండి, లేదా సరైన భిన్నాన్ని ఎంచుకోండి!' },
  balance: { title: 'త్రాసును సమతుల్యం చేయండి', chapter: 'రేఖీయ సమీకరణాలు (ఒక చరరాశి)', big: 'సమీకరణం ఒక సమతుల్య త్రాసు',
    html: '<p><b>=</b> గుర్తు అంటే రెండు వైపులా బరువు సమానం. ప్రతి రహస్య సంచి <b>x</b>లో ఒకే బరువు ఉంటుంది.</p><p>x కనుగొనడానికి, ఒక సంచి ఒంటరిగా మిగిలే వరకు <b>రెండు వైపుల నుండీ సమానంగా</b> తీసివేయండి. ఒక వైపే మారిస్తే త్రాసు వంగిపోతుంది, సమీకరణం తప్పవుతుంది!</p>',
    real: '🛒 3 ఒకే రకం ప్యాకెట్లు + 2 కి.గ్రా = 11 కి.గ్రా → రెండు వైపులా 2 కి.గ్రా తీస్తే → 3 ప్యాకెట్లు = 9 కి.గ్రా → x = 3 కి.గ్రా.', coach: 'ఎడమవైపు ఒక్క సంచి మాత్రమే మిగిలేలా చేయండి. రెండు వైపులా ఒకే మార్పు!' },
  factor: { title: 'కారణాంకాల చెట్టు', chapter: 'వాస్తవ సంఖ్యలు', big: 'ప్రతి సంఖ్యకు ఒక ప్రధాన “DNA” ఉంది',
    html: '<p><b>అంకగణిత ప్రాథమిక సిద్ధాంతం:</b> ప్రతి సంయుక్త సంఖ్యను ప్రధాన సంఖ్యల లబ్ధంగా <b>ఒకే ఒక</b> విధంగా రాయవచ్చు (క్రమం తప్ప). ఇది ఆ సంఖ్య వేలిముద్ర.</p><p>ప్రతి ఆకు ప్రధాన సంఖ్య అయ్యే వరకు విభజిస్తూ ఉండండి. <b>గ.సా.భా</b> = ఉమ్మడి ప్రధాన సంఖ్యల <i>కనిష్ఠ</i> ఘాతాల లబ్ధం; <b>క.సా.గు</b> = <i>గరిష్ఠ</i> ఘాతాల లబ్ధం. మరియు <b>గ.సా.భా × క.సా.గు = a × b</b>.</p>',
    real: '🔐 ఆన్‌లైన్ భద్రత (RSA) పెద్ద సంఖ్యలను ప్రధాన కారణాంకాలుగా విడదీయడం ఎంత కష్టమో దానిపై ఆధారపడుతుంది!', coach: 'మెరుస్తున్న సంఖ్యను భాగించే ప్రధాన సంఖ్య “గొడ్డలి”ని ఎంచుకోండి!' },
  zeros: { title: 'శూన్యాల వేట', chapter: 'బహుపదులు', big: 'గ్రాఫ్ x-అక్షాన్ని తాకే చోట్లే శూన్యాలు',
    html: '<p>p(x) = 0 అయ్యేలా చేసే x విలువను <b>శూన్యం</b> అంటారు. గ్రాఫ్‌లో వక్రం <b>x-అక్షాన్ని దాటే</b> బిందువు అదే.</p><p>ax² + bx + c కి (a = 1 అయినప్పుడు), <b>లబ్ధం c</b>, <b>మొత్తం b</b> అయ్యే రెండు సంఖ్యలను కనుగొనండి. అప్పుడు x² + bx + c = (x − α)(x − β).</p>',
    real: '🏀 బంతి ఎత్తు కాలంలో ఒక వర్గ బహుపది. దాని శూన్యాలు బంతి ఎప్పుడు బయలుదేరిందో, ఎప్పుడు నేలను తాకిందో చెబుతాయి.', coach: 'గ్రాఫ్ దాగి ఉంది! బీజగణితం వాడి, x-అక్షంపై రెండు శూన్యాలను క్లిక్ చేయండి.' },
  lines: { title: 'రేఖలు కలిసే చోటు', chapter: 'రేఖీయ సమీకరణాల జత', big: 'రెండు సమీకరణాలు = రెండు రేఖలు',
    html: '<p>ప్రతి రేఖీయ సమీకరణం ఒక <b>సరళ రేఖ</b>ను గీస్తుంది. జతను సాధించడం అంటే <b>రెండు</b> రేఖలపై ఉండే బిందువును, అంటే అవి ఖండించుకునే చోటును కనుగొనడం.</p><p>• ఒకసారి ఖండిస్తే → <b>ఏకైక సాధన</b><br>• సమాంతరం (a₁/a₂ = b₁/b₂ ≠ c₁/c₂) → <b>సాధన లేదు</b><br>• ఒకే రేఖ → <b>అనంత సాధనలు</b></p>',
    real: '🎟️ 2 పెద్దలు + 1 పిల్లల టికెట్లు = ₹250, 1 పెద్ద + 2 పిల్లలు = ₹200: ఖండన బిందువు రెండు ధరలనూ ఇస్తుంది.', coach: 'సాధించి, రెండు రేఖలు ఖండించుకునే బిందువును క్లిక్ చేయండి.' },
  cannon: { title: 'పరావలయ ఫిరంగి', chapter: 'వర్గ సమీకరణాలు', big: 'మూలాలు = ప్రయాణం మొదలయ్యే, ముగిసే చోట్లు',
    html: '<p>బంతి మార్గం ఒక <b>పరావలయం</b>. ax² + bx + c = 0 మూలాలు ఆ మార్గం నేలను (y = 0) తాకే బిందువులు.</p><p><b>కారణాంకాలుగా విభజించడం</b> (మధ్య పదాన్ని విడదీయడం) లేదా <b>వర్గ సూత్రం</b> ద్వారా కనుగొనండి. <b>విచక్షణి D = b² − 4ac</b>: D &gt; 0 → రెండు మూలాలు, D = 0 → ఒకటి, D &lt; 0 → నేలను తాకదు.</p>',
    real: '⛲ ఫౌంటెన్లు, బాస్కెట్‌బాల్ షాట్లు, వంతెనలు అన్నీ పరావలయాలను అనుసరిస్తాయి.', coach: 'సమీకరణం సాధించండి. 🚩 మరియు 🧺 లను మూలాల వద్ద ఉంచి, ఫైర్ చేయండి!' },
  stairs: { title: 'అంకశ్రేఢి మెట్లు', chapter: 'అంకశ్రేఢులు', big: 'ప్రతి మెట్టుకూ అదే పెరుగుదల',
    html: '<p><b>అంకశ్రేఢి</b>లో ప్రతిసారీ ఒకే మొత్తం <b>d</b> పెరుగుతుంది. మెట్టు 1 నుండి మెట్టు n చేరడానికి <b>n − 1</b> దూకులు మాత్రమే, కాబట్టి aₙ = a + (n − 1)d.</p><p>మొత్తం కోసం గౌస్ చిట్కా: మొదటిది-చివరిది, రెండవది-చివరి నుండి రెండవది జతచేయండి… ప్రతి జత మొత్తం ఒకటే! కాబట్టి <b>Sₙ = n/2 × (మొదటి + చివరి)</b>.</p>',
    real: '💰 1వ వారం ₹50, తర్వాత ప్రతి వారం ₹10 ఎక్కువ దాచితే: 20వ వారం → 50 + 19×10 = ₹240.', coach: 'దూరంగా ఉన్న మెట్టు ఎత్తు, లేదా అన్ని మెట్ల మొత్తం ఎంత?' },
  treasure: { title: 'నిధి పటం', chapter: 'నిరూపక జ్యామితి', big: 'ప్రతి స్థలానికి ఒక చిరునామా (x, y)',
    html: '<p>రెండు బిందువుల మధ్య <b>దూరం</b> గ్రిడ్‌పై పైథాగరస్ సిద్ధాంతమే: అడ్డంగా నడవండి, పైకి నడవండి, సరళ మార్గం కర్ణం.</p><p><b>మధ్య బిందువు</b> = నిరూపకాల సగటు: ((x₁+x₂)/2, (y₁+y₂)/2).<br><b>విభాగ సూత్రం</b> (నిష్పత్తి m : n): ((mx₂ + nx₁)/(m+n), (my₂ + ny₁)/(m+n)).</p>',
    real: '📱 GPS యాప్‌లు మీకూ చుట్టుపక్కల ప్రతి దుకాణానికీ మధ్య దూరాన్ని నిరూపకాలతో లెక్కిస్తాయి.', coach: 'నిధి ఎక్కడ దాగి ఉందో అక్కడ తవ్వండి!' },
  shadow: { title: 'నీడ డిటెక్టివ్', chapter: 'త్రిభుజాలు', big: 'ఒకే ఆకారం, వేర్వేరు పరిమాణం',
    html: '<p>ఒకే క్షణంలో సూర్యకిరణాలు అన్నిటిపై <b>ఒకే కోణంలో</b> పడతాయి. కాబట్టి కర్ర-నీడ త్రిభుజం, టవర్-నీడ త్రిభుజానికి <b>సరూపం</b>: అవే కోణాలు, అనుపాత భుజాలు.</p><p><b>ప్రాథమిక అనుపాత సిద్ధాంతం (థేల్స్):</b> త్రిభుజంలో ఒక భుజానికి సమాంతరంగా గీసిన రేఖ మిగతా రెండు భుజాలను <b>ఒకే నిష్పత్తిలో</b> విభజిస్తుంది: AD/DB = AE/EC.</p>',
    real: '🏛️ థేల్స్ కేవలం ఒక కర్ర, నీడలతో ఈజిప్టు పిరమిడ్ ఎత్తును కొలిచాడు!', coach: 'సరూప త్రిభుజాలు, అనుపాతం వాడండి. ఎక్కకుండానే ఎత్తు కొలవండి!' },
  trig: { title: 'త్రికోణమితి టెలిస్కోప్', chapter: 'త్రికోణమితి & ఎత్తులు', big: 'కోణాలు + ఒక దూరం = ఏ ఎత్తైనా',
    html: '<p>లంబకోణ త్రిభుజంలో <b>SOH-CAH-TOA</b>: sin θ = ఎదుటి భుజం/కర్ణం, cos θ = ఆసన్న భుజం/కర్ణం, tan θ = ఎదుటి/ఆసన్న.</p><p>టవర్ నుండి తెలిసిన దూరంలో నిలబడి <b>ఊర్ధ్వ కోణం</b> కొలిస్తే: <b>ఎత్తు = దూరం × tan θ</b>.<br>tan 30° = 1/√3 ≈ 0.577, tan 45° = 1, tan 60° = √3 ≈ 1.732.</p>',
    real: '🛩️ పైలట్లు, సర్వేయర్లు, ఇంజనీర్లు పర్వతాలు, భవనాల ఎత్తులను ఇలాగే కొలుస్తారు.', coach: 'స్లయిడర్ లాగి టెలిస్కోప్‌ను టవర్ పైభాగానికి గురిపెట్టండి. నిష్పత్తులు మారడం చూడండి!' },
  sector: { title: 'పై ముక్క కోయండి', chapter: 'వృత్తాలకు సంబంధించిన వైశాల్యాలు', big: 'ఒక ముక్క మొత్తం వృత్తంలో ఒక భాగం',
    html: '<p>పూర్తి భ్రమణం <b>360°</b>. θ కోణం గల ముక్క (సెక్టార్) మొత్తం వృత్తంలో <b>θ/360</b> భాగం.</p><p>కాబట్టి: <b>వైశాల్యం</b> = (θ/360) × πr², <b>చాప పొడవు</b> = (θ/360) × 2πr. రెండింటినీ కలపకండి: వైశాల్యం చదరపు యూనిట్లలో ఉంటుంది!</p>',
    real: '⏰ గడియారం నిమిషాల ముల్లు 15 నిమిషాల్లో తుడిచే వైశాల్యం = 90° సెక్టార్.', coach: 'ఎరుపు హ్యాండిల్‌ను లాగి సరైన కోణంలో కోయండి, తర్వాత వైశాల్యం కనుగొనండి!' },
  pour: { title: 'పోసే ప్రయోగశాల', chapter: 'ఉపరితల వైశాల్యాలు & ఘనపరిమాణాలు', big: 'ఆకారాలకు రహస్య నిష్పత్తులు ఉన్నాయి',
    html: '<p><b>ఒకే వ్యాసార్ధం, ఒకే ఎత్తు</b> గల స్థూపం, శంకువు తీసుకోండి. శంకువులోని నీటిని స్థూపంలో పోస్తే, నింపడానికి సరిగ్గా <b>3</b> శంకువులు కావాలి! ⅓ అక్కడి నుండే వస్తుంది.</p><p>గోళం తనను చుట్టి ఉండే స్థూపంలో <b>⅔</b> భాగం నింపుతుందని ఆర్కిమెడిస్ కనుగొన్నాడు!</p>',
    real: '🍦 ఐస్‌క్రీమ్ కోన్, అదే పైభాగం, అదే ఎత్తు గల కప్పులో ⅓ మాత్రమే పడుతుంది.', coach: 'ముందు ఊహించండి, తర్వాత పోయడం చూసి మీ ఊహను పరీక్షించండి!' },
  seesaw: { title: 'సగటు సీసా', chapter: 'సాంఖ్యక శాస్త్రం', big: 'సగటు అంటే సమతుల్య బిందువు',
    html: '<p>ప్రతి దత్తాంశ విలువను సీసాపై ఒక దిమ్మెగా ఉంచండి. సీసా సమతుల్యం కావడానికి ఆధారాన్ని ఉంచాల్సిన చోటే <b>సగటు</b>.</p><p>అందుకే <b>Σ(x − x̄) = 0</b>: సగటు కంటే తక్కువ దూరాలు ఎక్కువ దూరాలను రద్దు చేస్తాయి. అతి పెద్ద విలువలు సగటును బాగా లాగుతాయి!</p>',
    real: '🏏 బ్యాటర్ సగటు: మొత్తం పరుగులు ÷ ఇన్నింగ్స్ సంఖ్య.', coach: 'సీసా సమతుల్యం అయ్యే వరకు పసుపు ఆధారం ▲ ను లాగండి. అదే సగటు!' },
  ratios: { title: 'నిష్పత్తుల ల్యాబ్', chapter: 'త్రికోణమితి పరిచయం', big: 'ప్రతి లంబకోణ త్రిభుజంలో మూడు రహస్య నిష్పత్తులు',
    html: '<p>కోణం θ కి: <b>ఎదుటి భుజం</b> θ కి ఎదురుగా ఉంటుంది, <b>ఆసన్న భుజం</b> θ ని తాకుతుంది, <b>కర్ణం</b> లంబకోణానికి ఎదురుగా ఉంటుంది (అతి పొడవైనది).</p><p><b>sin θ</b> = ఎదుటి/కర్ణం, <b>cos θ</b> = ఆసన్న/కర్ణం, <b>tan θ</b> = ఎదుటి/ఆసన్న. వీటి వ్యుత్క్రమాలు cosec, sec, cot. ఎల్లప్పుడూ: <b>sin²θ + cos²θ = 1</b>.</p>',
    real: '♿ ర్యాంపులు, పైకప్పుల వాలు, మెట్లు అన్నీ tan θ తో రూపొందిస్తారు.', coach: 'ముందు భుజాలను గుర్తించండి, తర్వాత నిష్పత్తిని ఎంచుకోండి!' },
  tangent: { title: 'స్పర్శరేఖ టచ్', chapter: 'వృత్తాలు', big: 'స్పర్శరేఖ వృత్తాన్ని ఒకే ఒక బిందువు వద్ద తాకుతుంది',
    html: '<p>ఒక రేఖ వృత్తాన్ని తాకకపోవచ్చు, రెండు బిందువుల వద్ద ఖండించవచ్చు (<b>ఛేదనరేఖ</b>), లేదా <b>ఒకే ఒక</b> బిందువు వద్ద తాకవచ్చు: అదే <b>స్పర్శరేఖ</b>.</p><p>స్పర్శ బిందువు వద్ద <b>వ్యాసార్ధం స్పర్శరేఖకు లంబం</b> (90°). బాహ్య బిందువు నుండి గీసిన రెండు స్పర్శరేఖల పొడవులు <b>సమానం</b>: PA = PB.</p>',
    real: '🚲 రోడ్డుపై చక్రం ఒకే బిందువు వద్ద తాకుతుంది: రోడ్డు చక్రానికి స్పర్శరేఖ!', coach: 'స్లయిడర్‌తో రేఖను తిప్పి వృత్తాన్ని ఒకే బిందువు వద్ద తాకేలా చేయండి!' },
  prob: { title: 'సంభావ్యత ప్రయోగశాల', chapter: 'సంభావ్యత', big: 'అవకాశం = అనుకూల ÷ మొత్తం',
    html: '<p>సంభావ్యత ఏదైనా జరిగే అవకాశాన్ని <b>0</b> (అసాధ్యం) నుండి <b>1</b> (ఖచ్చితం) వరకు కొలుస్తుంది. సమాన అవకాశం గల ఫలితాలకు: కావలసిన వాటిని లెక్కించి, మొత్తంతో భాగించండి.</p><p>ప్రయోగాన్ని చాలాసార్లు చేస్తే <b>ప్రయోగాత్మక</b> సంభావ్యత <b>సైద్ధాంతిక</b> సంభావ్యతకు దగ్గరవుతుంది. <b>P(E కాదు) = 1 − P(E)</b>.</p>',
    real: '🌧️ “70% వర్షం అవకాశం” అంటే P(వర్షం) = 0.7, కాబట్టి గొడుగు తీసుకెళ్ళండి!', coach: 'సంభావ్యతను ఊహించండి, తర్వాత వందల సార్లు ప్రయోగం చేద్దాం!' }
};
