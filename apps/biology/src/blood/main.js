import '../shared/base.css';
import './blood.css';
import { gsap } from 'gsap';
import { makeT, applyI18n, toggleLang, onLang, lang, L, both, nextLangName } from '../shared/i18n.js';
import { sfx, soundOn, setSound, narrate, stopSpeak, prefetchClips } from '../shared/sound.js';
import { voiceToggle, wireListen, listenBtn, sayBtn, vw } from '../shared/voiceui.js';
import { xpChip, addXP, unlock, markSeen } from '../shared/xp.js';
import { confetti, burst, shuffle, pick, reduceMotion } from '../shared/fx.js';
import { registerSW, warmCache } from '../shared/pwa.js';
import { T, EXTRA, FACTS, DONLIST, INDIA, QUIZ } from './data.js';
import {
  TYPES, abo, rhPos, antigens, canGive, givesTo, receivesFrom, badAntigen, gColor, chip,
  REP, canonABO, canonRh, phABO, phRh, possibleABO, dist, pct,
} from './logic.js';
import { createStream, createLab } from './three-cells.js';
import { playIntro, dropWipe } from './intro.js';
import { icon, fillIcons, face, PATIENTS, paperGrain, sunOpen } from '../shared/ink.js';

registerSW();
warmCache();
gsap.ticker.lagSmoothing(0);
paperGrain();
try {
  const arrive = sessionStorage.getItem('bio-arrive');
  if (arrive) {
    sessionStorage.removeItem('bio-arrive');
    sessionStorage.setItem('bga-intro', '1');
    sunOpen(arrive);
  }
} catch (_) {}
const t = makeT({ en: { ...T.en, ...EXTRA.en }, te: { ...T.te, ...EXTRA.te }, hi: { ...T.hi, ...EXTRA.hi } });
const $ = (s) => document.querySelector(s);
const say = (s) => ($('#live').textContent = s);
$('#topActions').prepend(xpChip());
const voiceBtn = voiceToggle();
$('#soundBtn').before(voiceBtn);
wireListen();

/* ================= Language & header ================= */
const langHooks = [];
function applyLang() {
  applyI18n(document, t);
  $('#langBtn').textContent = nextLangName();
  fillIcons();
  document.title = t('appTitle') + ' – ZPHS Gurajanapalli';
  paintHeroTitle();
  voiceBtn.repaint();
  langHooks.forEach((f) => f());
}
$('#langBtn').onclick = () => {
  sfx('tap');
  toggleLang();
};
onLang(applyLang);
const paintSound = () => {
  $('#soundBtn').innerHTML = icon(soundOn() ? 'sound' : 'mute');
  voiceBtn.repaint();
};
addEventListener('bio-sound-change', () => paintSound());
$('#soundBtn').onclick = () => {
  setSound(!soundOn());
  paintSound();
  sfx('tap');
};
paintSound();
function paintHeroTitle() {
  const h = L({ en: 'The <em>red river</em> inside you', te: 'మీలోని <em>ఎర్రని నది</em>', hi: 'आपके अंदर की <em>लाल नदी</em>' });
  $('#heroTitle').innerHTML = h.split(/(<em>.*?<\/em>)/).flatMap((p) => (p.startsWith('<em>') ? [p.replace('<em>', '<em class="w">')] : p.split(' ').filter(Boolean).map((w) => `<span class="w">${w}</span>`))).join(' ');
}

/* ================= Spoken explanations ================= */
const tIn = (l, k, vars) => t.in(l, k, vars);
const groupGenes = { en: { A: 'AA or AO', B: 'BB or BO', AB: 'AB', O: 'OO' }, te: { A: 'AA లేదా AO', B: 'BB లేదా BO', AB: 'AB', O: 'OO' }, hi: { A: 'AA या AO', B: 'BB या BO', AB: 'AB', O: 'OO' } };
function explainDetective(sample) {
  return both((l) => {
    const parts = ['A', 'B', 'D'].map((k) => {
      const yes = k === 'D' ? rhPos(sample) : antigens(sample).includes(k);
      if (l === 'te') {
        if (k === 'D') return yes ? 'యాంటీ-D చుక్కలో కణాలు అతుక్కున్నాయి, కాబట్టి రక్తం Rh పాజిటివ్.' : 'యాంటీ-D చుక్కలో అతుక్కోలేదు, కాబట్టి రక్తం Rh నెగటివ్.';
        return yes ? 'యాంటీ-' + k + ' చుక్కలో కణాలు అతుక్కున్నాయి, కాబట్టి ' + k + ' యాంటిజెన్ ఉంది.' : 'యాంటీ-' + k + ' చుక్కలో అతుక్కోలేదు, కాబట్టి ' + k + ' యాంటిజెన్ లేదు.';
      }
      if (l === 'hi') {
        if (k === 'D') return yes ? 'एंटी-D वाली बूँद में गुच्छे बने, इसलिए खून Rh पॉज़िटिव है।' : 'एंटी-D वाली बूँद में गुच्छे नहीं बने, इसलिए खून Rh नेगेटिव है।';
        return yes ? 'एंटी-' + k + ' वाली बूँद में गुच्छे बने, इसलिए सेल पर ' + k + ' एंटीजन है।' : 'एंटी-' + k + ' वाली बूँद में गुच्छे नहीं बने, इसलिए ' + k + ' एंटीजन नहीं है।';
      }
      if (k === 'D') return yes ? 'Anti-D clumped, so the blood is Rh positive.' : 'Anti-D did not clump, so the blood is Rh negative.';
      return yes ? 'Anti-' + k + ' clumped, so the cells have the ' + k + ' antigen.' : 'Anti-' + k + ' did not clump, so there is no ' + k + ' antigen.';
    });
    const g = sample.replace('−', { en: ' negative', te: ' నెగటివ్', hi: ' नेगेटिव' }[l]).replace('+', { en: ' positive', te: ' పాజిటివ్', hi: ' पॉज़िटिव' }[l]);
    return parts.join(' ') + { en: ' That makes the blood group ' + g + '.', te: ' అందుకే ఈ రక్త వర్గం ' + g + '.', hi: ' इसलिए यह ब्लड ग्रुप ' + g + ' है।' }[l];
  });
}
function explainTransfusion(donor, patient, bad) {
  return both((l) => {
    if (!bad)
      return tIn(l, 'safeMix') + ' ' + {
        en: 'The ' + donor + ' donor cells carry no antigen that the ' + patient + ' patient lacks, so the antibodies do not attack.',
        te: patient + ' రోగికి లేని యాంటిజెన్ ' + donor + ' దాత కణాలపై ఏదీ లేదు, అందుకే యాంటీబాడీలు దాడి చేయవు.',
        hi: donor + ' डोनर के सेल पर ऐसा कोई एंटीजन नहीं है, जो ' + patient + ' मरीज़ के पास न हो, इसलिए एंटीबॉडी हमला नहीं करतीं।',
      }[l];
    return bad === 'D' ? tIn(l, 'rhMix') : tIn(l, 'clumpMix', { ag: bad });
  }, ['mix.' + (bad || 'safe')]);
}
function explainPatient() {
  const safeSet = receivesFrom(game.patient).join(', ');
  const why = game.ok ? 'safe' : game.timedOut ? 'timeout' : 'danger' + badAntigen(game.chosen, game.patient);
  return both((l) => {
    let msg;
    if (game.ok)
      msg = tIn(l, 'safe') + ' ' + {
        en: game.chosen + ' is safe for ' + game.patient + ', because the donor cells carry no antigen the patient lacks.',
        te: game.chosen + ' రక్తం ' + game.patient + ' రోగికి సురక్షితం, ఎందుకంటే రోగికి లేని యాంటిజెన్ దాత కణాలపై లేదు.',
        hi: game.chosen + ' खून ' + game.patient + ' मरीज़ के लिए सुरक्षित है, क्योंकि डोनर के सेल पर ऐसा कोई एंटीजन नहीं है, जो मरीज़ के पास न हो।',
      }[l];
    else if (game.timedOut) msg = tIn(l, 'timeOut');
    else {
      const ag = antigens(game.chosen).find((x) => !antigens(game.patient).includes(x));
      msg = ag ? tIn(l, 'dangerABO', { d: game.chosen, ag }) : tIn(l, 'dangerRh', { d: game.chosen });
    }
    return msg + ' ' + tIn(l, 'alsoSafe', { p: game.patient, list: safeSet });
  }, ['game.' + why, 'safe.' + game.patient]);
}
function familyWhy(l, poss) {
  if (l === 'hi')
    return 'माँ का ग्रुप ' + fam.m + ' है, इसलिए उनके जीन ' + groupGenes.hi[fam.m] + ' हो सकते हैं। पापा का ग्रुप ' + fam.f + ' है, इसलिए उनके जीन ' + groupGenes.hi[fam.f] + ' हो सकते हैं। बच्चे को दोनों से एक-एक जीन मिलता है, इसलिए संभव ग्रुप हैं: ' + poss.join(', ') + '।';
  return l === 'te'
    ? 'అమ్మ ' + fam.m + ' వర్గం, ఆమె జన్యువులు ' + groupGenes.te[fam.m] + ' కావచ్చు. నాన్న ' + fam.f + ' వర్గం, ఆయన జన్యువులు ' + groupGenes.te[fam.f] + ' కావచ్చు. బిడ్డకు ఒక్కొక్కరి నుండి ఒక జన్యువు వస్తుంది, కాబట్టి రాగల వర్గాలు ' + poss.join(', ') + '.'
    : 'Mother is group ' + fam.m + ', so her genes can be ' + groupGenes.en[fam.m] + '. Father is group ' + fam.f + ', so his genes can be ' + groupGenes.en[fam.f] + '. The baby gets one gene from each parent, so the possible groups are ' + poss.join(', ') + '.';
}
function explainFamily(right, poss) {
  return both((l) => (right ? tIn(l, 'famRight') : tIn(l, 'famWrong', { x: poss.join(', ') })) + ' ' + familyWhy(l, poss), [right ? 'fam.right' : 'fam.wrong', `fam.${fam.m}.${fam.f}`]);
}

/* ================= Bloodstream world ================= */
let stream = null;
try {
  stream = createStream($('#stream'));
} catch (e) {
  console.warn('3D not available', e);
}

/* ================= Router with blood-drop transition ================= */
const VIEWS = ['home', 'learn', 'donate', 'game', 'family', 'quiz', 'india'];
let current = null;
const enterHooks = {};
// Play tracking (scripts/track.js). A quiz or blood bank round waits while another view is open;
// the detective and family games have no end, so leaving their view is what closes them.
const runs = {};
function trackView(v) {
  runs.game?.pause(v !== 'game');
  runs.quiz?.pause(v !== 'quiz');
  if (v !== 'learn') (runs.det?.finish(), (runs.det = null));
  if (v !== 'family') (runs.fam?.finish(), (runs.fam = null));
}
function show(v, animate = true) {
  if (!VIEWS.includes(v)) v = 'home';
  if (v === current) return;
  const swap = () => {
    if (current === 'quiz') clearInterval(quiz.tick); // a hidden question must not time out and speak
    current = v;
    trackView(v);
    VIEWS.forEach((x) => $('#v-' + x).classList.toggle('on', x === v));
    document.body.classList.toggle('on-home', v === 'home');
    document.querySelectorAll('#nav button').forEach((b) => {
      if (b.dataset.view === v) {
        b.setAttribute('aria-current', 'page');
        b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } else b.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0 });
    if (stream) {
      stream.setActive(v !== 'learn');
      stream.rig.lite = v !== 'home';
      gsap.to(stream.rig, { speed: v === 'home' ? 5 : 2, duration: 1 });
    }
    if (v === 'learn') ensureLab();
    lab && lab.setActive(v === 'learn' && labVisible);
    if (enterHooks[v]) enterHooks[v]();
    if (!reduceMotion) {
      const sec = $('#v-' + v);
      gsap.fromTo(sec.querySelectorAll('.view-head, .panel, .grid-2 > *, .tile, .hero > *'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.03, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  };
  if (animate && current) dropWipe(swap);
  else swap();
}
function go(v) {
  if (location.hash.slice(1) === v) show(v);
  else location.hash = v;
}
document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', () => (sfx('tap'), go(b.dataset.view))));
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => (sfx('tap'), go(b.dataset.go))));
addEventListener('hashchange', () => show(location.hash.slice(1)));

/* ================= 3D lab ================= */
let lab = null;
function ensureLab() {
  if (lab) return lab;
  try {
    lab = createLab($('#labCanvas'));
    lab.setType(labType);
  } catch (e) {
    console.warn(e);
  }
  return lab;
}
let labType = 'A+';
let labVisible = false;
if ('IntersectionObserver' in window)
  new IntersectionObserver(([e]) => {
    labVisible = e.isIntersecting;
    lab && lab.setActive(labVisible && current === 'learn');
  }).observe($('#labStage'));
else labVisible = true;
function renderLabUI() {
  const a = abo(labType), pos = rhPos(labType);
  $('#labABO').innerHTML = ['A', 'B', 'AB', 'O'].map((g) => `<button style="--c:${gColor(g)}" aria-pressed="${g === a}" data-g="${g}">${g}</button>`).join('');
  $('#labRh').innerHTML = [['+', 'Rh+'], ['−', 'Rh−']].map(([s, l]) => `<button style="--c:var(--gD)" aria-pressed="${(s === '+') === pos}" data-r="${s}">${l}</button>`).join('');
  $('#labBadge').textContent = labType;
  $('#labBadge').style.color = gColor(labType);
  $('#mixPatient').textContent = labType;
  $('#mixPatient').style.color = gColor(labType);
  const ag = antigens(labType).concat(pos ? ['D (Rh)'] : []);
  const ab = ['A', 'B'].filter((k) => !antigens(labType).includes(k)).map((k) => L({ en: 'Anti-', te: 'యాంటీ-', hi: 'एंटी-' }) + k);
  const row = (k, v) => `<div class="fact-row"><b>${t(k)}</b><div>${v}</div></div>`;
  $('#labFacts').innerHTML =
    row('onCell', ag.length ? ag.join(', ') : t('none')) +
    row('inPlasma', ab.length ? ab.join(', ') : t('none')) +
    row('giveTo', givesTo(labType).map(chip).join(' ')) +
    row('recvFrom', receivesFrom(labType).map(chip).join(' '));
  $('#labNote').textContent = t('note' + a);
  $('#labRhNote').textContent = t(pos ? 'rhPos' : 'rhNeg');
  $('#labStar').innerHTML = labType === 'O−' ? `<span class="star-tag">${t('uniDonor')}</span>` : labType === 'AB+' ? `<span class="star-tag">${t('uniRecv')}</span>` : '';
  $('#mixDonors').innerHTML = TYPES.map((tp) => `<button data-d="${tp}" style="--c:${gColor(tp)}">${tp}<small>${t('pour')}</small></button>`).join('');
}
function setLabType(tp) {
  labType = tp;
  renderLabUI();
  lab && lab.setType(tp);
  $('#mixBanner').hidden = true;
  $('#mixFb').className = 'feedback';
  sfx('tap');
}
$('#labABO').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) setLabType(b.dataset.g + (rhPos(labType) ? '+' : '−'));
});
$('#labRh').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) setLabType(abo(labType) + b.dataset.r);
});
$('#mixDonors').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const donor = b.dataset.d;
  sfx('drop');
  const bad = lab ? lab.pour(donor) : badAntigen(donor, labType);
  const banner = $('#mixBanner');
  banner.hidden = true;
  const fb = $('#mixFb');
  fb.className = 'feedback';
  $('#labStage').scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => {
    banner.hidden = false;
    banner.style.setProperty('--c', bad ? 'var(--bad)' : 'var(--good)');
    banner.innerHTML = `${icon(bad ? 'close' : 'check')} ${donor} → ${labType}`;
    fb.textContent = bad ? (bad === 'D' ? t('rhMix') : t('clumpMix', { ag: bad })) : t('safeMix');
    fb.className = 'feedback show ' + (bad ? 'bad' : 'good');
    sfx(bad ? 'bad' : 'good');
    say(fb.textContent);
    fb.insertAdjacentHTML('beforeend', listenBtn());
    narrate(explainTransfusion(donor, labType, bad), lang);
    if (!bad) burst(innerWidth / 2, innerHeight / 2, { n: 10 });
    if (markSeen('pours', donor + '>' + labType) === 3) unlock('bloodLab');
    addXP(2);
  }, bad ? 2300 : 1400);
});
langHooks.push(renderLabUI);
renderLabUI();

/* ================= Detective ================= */
const det = { sample: null, mixed: false, answered: false, score: 0, streak: 0, spread: [], clump: [] };
const WELLS = [
  { k: 'A', tint: '#c9d8ef' },
  { k: 'B', tint: '#f1e0ae' },
  { k: 'D', tint: '#e6dcea' },
];
const NCELL = 24;
function spreadPts() {
  const p = [];
  let guard = 0;
  while (p.length < NCELL && guard++ < 2000) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 54;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (p.every((q) => Math.hypot(q[0] - x, q[1] - y) > 13)) p.push([x, y]);
  }
  while (p.length < NCELL) p.push([(Math.random() - 0.5) * 90, (Math.random() - 0.5) * 90]);
  return p;
}
function clumpPts() {
  const centers = [[-18, -14], [20, -4], [-4, 22]].map(([x, y]) => [x + (Math.random() - 0.5) * 12, y + (Math.random() - 0.5) * 12]);
  return Array.from({ length: NCELL }, (_, i) => {
    const c = centers[i % 3];
    const a = Math.random() * Math.PI * 2, r = Math.random() * 9;
    return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
  });
}
const hasAg = (tp, k) => (k === 'D' ? rhPos(tp) : antigens(tp).includes(k));
function newSample() {
  det.sample = pick(TYPES);
  det.mixed = false;
  det.answered = false;
  det.spread = WELLS.map(spreadPts);
  det.clump = WELLS.map(clumpPts);
  $('#wells').innerHTML = WELLS.map(
    (w, i) => `<div class="well"><svg viewBox="-80 -110 160 190" aria-hidden="true">
      <g class="pipette" style="opacity:0"><rect x="-7" y="-150" width="14" height="46" rx="4" fill="#faf6ec" stroke="#1c1b18" stroke-width="1.5"/><path d="M-7 -104 L0 -88 L7 -104Z" fill="#faf6ec" stroke="#1c1b18" stroke-width="1.5"/><circle class="pdrop" cx="0" cy="-84" r="6" fill="${w.tint}" opacity="0"/></g>
      <circle r="72" fill="${w.tint}" stroke="#1c1b18" stroke-width="2"/>
      <circle r="64" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="40 300"/>
      ${det.spread[i].map(([x, y]) => `<circle class="cell" r="6.5" fill="#f2453d" stroke="#8a1a14" stroke-width="1.5" style="transform:translate(${x}px,${y}px)"/>`).join('')}
      </svg><b>${t('anti', { k: w.k })}</b><small data-res="${i}"></small></div>`
  ).join('');
  $('#detAnswers').innerHTML = TYPES.map((tp) => `<button data-t="${tp}" style="color:${gColor(tp)}">${tp}</button>`).join('');
  $('#detFeedback').className = 'feedback';
  $('#mixBtn').disabled = false;
}
function renderDetLabels() {
  if (!det.mixed) return;
  WELLS.forEach((w, i) => {
    const c = hasAg(det.sample, w.k);
    const el = document.querySelector(`[data-res="${i}"]`);
    el.textContent = c ? t('clumped') : t('noClump');
    el.style.color = c ? 'var(--bad)' : 'var(--good)';
  });
}
$('#mixBtn').addEventListener('click', () => {
  if (det.mixed) return;
  det.mixed = true;
  runs.det ??= window.ssGame?.start('Blood Detective', 'Learn', 0);
  $('#mixBtn').disabled = true;
  const wells = $('#wells').children;
  WELLS.forEach((w, i) => {
    const svgEl = wells[i].querySelector('svg');
    const pip = svgEl.querySelector('.pipette');
    const dropEl = svgEl.querySelector('.pdrop');
    const tl = gsap.timeline({ delay: i * 0.25 });
    tl.fromTo(pip, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' })
      .set(dropEl, { opacity: 1, attr: { cy: -84 } })
      .to(dropEl, { attr: { cy: 0 }, duration: 0.35, ease: 'power2.in', onComplete: () => sfx('drop') })
      .to(dropEl, { attr: { r: 60 }, opacity: 0, duration: 0.4 })
      .to(pip, { opacity: 0, y: -30, duration: 0.3 }, '<')
      .add(() => {
        const clumps = hasAg(det.sample, w.k);
        svgEl.querySelectorAll('circle.cell').forEach((c, j) => {
          const [x, y] = clumps ? det.clump[i][j] : det.spread[i][j].map((v) => v + (Math.random() - 0.5) * 6);
          c.style.transform = `translate(${x}px,${y}px)`;
        });
      });
  });
  setTimeout(renderDetLabels, 2300);
});
$('#newSampleBtn').addEventListener('click', () => {
  newSample();
  sfx('tap');
});
$('#detAnswers').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || det.answered) return;
  const fb = $('#detFeedback');
  if (!det.mixed) {
    fb.textContent = t('mixFirst');
    fb.className = 'feedback show bad';
    return;
  }
  det.answered = true;
  const ok = b.dataset.t === det.sample;
  runs.det?.answer(ok ? 1 : 0, 'Find blood group ' + det.sample);
  b.classList.add(ok ? 'ok' : 'no');
  if (!ok) document.querySelector(`#detAnswers [data-t="${det.sample}"]`).classList.add('ok');
  if (ok) {
    det.score++;
    det.streak++;
    confetti();
    sfx('good');
    addXP(5 + Math.min(det.streak, 5));
    if (det.score >= 5) unlock('detective');
  } else {
    det.streak = 0;
    sfx('bad');
  }
  det.lastOk = ok;
  renderDetFeedback();
  paintDetScore();
  narrate(both((l) => (ok ? tIn(l, 'detRight') : tIn(l, 'detWrong', { x: det.sample })) + ' ' + explainDetective(det.sample)[l], [ok ? 'det.right' : 'det.wrong', 'det.' + det.sample]), lang);
});
const paintDetScore = () => ($('#detScore').textContent = det.score ? t('detScore', { s: det.score }) + (det.streak >= 2 ? ' · ' + t('streak', { n: det.streak }) : '') : '');
function renderDetFeedback() {
  if (!det.answered) return;
  const fb = $('#detFeedback');
  const ex = explainDetective(det.sample);
  fb.innerHTML = '<b>' + (det.lastOk ? t('detRight') : t('detWrong', { x: det.sample })) + '</b><span class="why">' + ex[lang] + '</span>' + listenBtn();
  fb.className = 'feedback show ' + (det.lastOk ? 'good' : 'bad');
  say(fb.textContent);
}
langHooks.push(() => {
  document.querySelectorAll('#wells b').forEach((b, i) => (b.textContent = t('anti', { k: WELLS[i].k })));
  renderDetLabels();
  renderDetFeedback();
  paintDetScore();
});
newSample();

/* ================= Donation wheel (with flowing cells on the arrows) ================= */
const don = { mode: 'give', sel: null };
const WORDER = ['O−', 'O+', 'A−', 'A+', 'AB−', 'AB+', 'B+', 'B−'];
const C = 220, RW = 160, NR = 34;
const wpos = (tp) => {
  const i = WORDER.indexOf(tp), a = -Math.PI / 2 + (i * Math.PI * 2) / 8;
  return [C + Math.cos(a) * RW, C + Math.sin(a) * RW];
};
function renderWheel() {
  const related = don.sel ? (don.mode === 'give' ? givesTo(don.sel) : receivesFrom(don.sel)) : null;
  const col = don.mode === 'give' ? '#f2453d' : '#2f7d4a';
  let arrows = '';
  if (don.sel) {
    related.filter((x) => x !== don.sel).forEach((x, i) => {
      const [from, to] = don.mode === 'give' ? [don.sel, x] : [x, don.sel];
      const [x1, y1] = wpos(from), [x2, y2] = wpos(to);
      const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const sx = x1 + ux * (NR + 4), sy = y1 + uy * (NR + 4), ex = x2 - ux * (NR + 12), ey = y2 - uy * (NR + 12);
      const mx = (sx + ex) / 2 + (C - (sx + ex) / 2) * 0.25, my = (sy + ey) / 2 + (C - (sy + ey) / 2) * 0.25;
      arrows += `<path id="ar${i}" class="arrow" pathLength="1" d="M${sx},${sy} Q${mx},${my} ${ex},${ey}" style="stroke:${col};animation-delay:${i * 0.08}s" marker-end="url(#ah)"/>`;
      if (!reduceMotion)
        arrows += [0, 0.5].map((b) => `<circle r="5" fill="#fff" stroke="${col}" stroke-width="2"><animateMotion dur="1.3s" begin="${(0.6 + i * 0.08 + b * 1.3).toFixed(2)}s" repeatCount="indefinite"><mpath href="#ar${i}"/></animateMotion></circle>`).join('');
    });
  }
  const nodes = WORDER.map((tp) => {
    const [x, y] = wpos(tp);
    const cls = !don.sel ? '' : tp === don.sel ? 'sel' : related.includes(tp) ? '' : 'dim';
    return `<g class="node ${cls}" data-t="${tp}" tabindex="0" role="button" aria-label="${tp}"><circle cx="${x}" cy="${y}" r="${NR}" style="fill:${gColor(tp)}"/><text x="${x}" y="${y + 8}" text-anchor="middle" style="fill:#fff">${tp}</text></g>`;
  }).join('');
  $('#wheel').innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:${col}"/></marker></defs>
    <circle cx="${C}" cy="${C}" r="${RW}" style="fill:none;stroke:#1c1b18;stroke-opacity:.3;stroke-width:1.5;stroke-dasharray:4 8"/>${arrows}${nodes}
    <path d="M${C} ${C - 22} C${C} ${C - 22} ${C - 16} ${C - 2} ${C - 16} ${C + 8} a16 16 0 0 0 32 0 C${C + 16} ${C - 2} ${C} ${C - 22} ${C} ${C - 22}Z" fill="var(--sun)"/>`;
  const out = $('#donResult');
  if (!don.sel) {
    out.innerHTML = `<p style="font-size:20px;font-weight:600">${t('pickOne')}</p>`;
    return;
  }
  out.innerHTML = `<p style="font-size:22px;font-weight:700">${t(don.mode === 'give' ? 'giveLine' : 'recvLine', { t: don.sel })}</p>
    <div class="row" style="margin-top:10px">${related.map(chip).join('')}</div>
    <p class="muted" style="margin-top:10px;font-weight:600">${related.length} / 8</p>
    ${don.sel === 'O−' && don.mode === 'give' ? `<span class="star-tag">${t('uniDonor')}</span>` : ''}
    ${don.sel === 'AB+' && don.mode === 'recv' ? `<span class="star-tag">${t('uniRecv')}</span>` : ''}`;
  if (!reduceMotion) gsap.from('#donResult .chip', { scale: 0, duration: 0.4, stagger: 0.05, ease: 'back.out(2.5)' });
}
function wheelPick(tp) {
  don.sel = tp;
  sfx('pop');
  renderWheel();
  const list = (don.mode === 'give' ? givesTo(tp) : receivesFrom(tp)).join(', ');
  narrate(both((l) => tIn(l, don.mode === 'give' ? 'giveLine' : 'recvLine', { t: tp }) + ' ' + list + '. ' + tIn(l, 'goldenRule'), [(don.mode === 'give' ? 'give.' : 'recv.') + tp, 'golden']), lang);
  markSeen('wheel', tp);
}
$('#wheel').addEventListener('click', (e) => {
  const g = e.target.closest('.node');
  if (g) wheelPick(g.dataset.t);
});
$('#wheel').addEventListener('keydown', (e) => {
  const g = e.target.closest('.node');
  if (g && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    wheelPick(g.dataset.t);
  }
});
function setMode(m) {
  don.mode = m;
  $('#modeGive').setAttribute('aria-pressed', m === 'give');
  $('#modeRecv').setAttribute('aria-pressed', m === 'recv');
  sfx('tap');
  renderWheel();
}
$('#modeGive').onclick = () => setMode('give');
$('#modeRecv').onclick = () => setMode('recv');
langHooks.push(renderWheel);
renderWheel();

/* ================= Blood Bank Hero ================= */
const ROUNDS = 10, FACES = PATIENTS.map((_, i) => i);
const game = { stage: 'intro' };
let best = 0;
try {
  best = +localStorage.getItem('bga-best') || 0;
} catch (_) {}
function bagSVG(tp) {
  return `<svg viewBox="0 0 80 104" aria-hidden="true"><rect x="31" y="0" width="18" height="13" rx="3" fill="#cfcfcf"/><path d="M14 12h52a9 9 0 0 1 9 9v56a24 24 0 0 1-24 24H29A24 24 0 0 1 5 77V21a9 9 0 0 1 9-9z" fill="#fffdf7" stroke="#1c1b18" stroke-width="2"/><path class="bag-blood" d="M9 44h62v32a20 20 0 0 1-20 20H29A20 20 0 0 1 9 76z" fill="#f2453d"/><path d="M14 50h4v36h-4z" fill="#fff" opacity=".35"/><rect x="16" y="20" width="48" height="16" rx="5" style="fill:${gColor(tp)}"/><text x="40" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${tp}</text></svg>`;
}
const roundTime = () => Math.max(6, 13 - game.round * 0.7);
function startGame() {
  runs.game = window.ssGame?.start('Blood Bank Hero', 'Test', ROUNDS);
  Object.assign(game, { stage: 'play', round: 1, score: 0, lives: 3, saved: 0, combo: 1 });
  newPatient();
}
function newPatient() {
  let p;
  do p = pick(TYPES);
  while (p === game.patient && Math.random() < 0.8);
  Object.assign(game, { patient: p, face: pick(FACES), answered: false, chosen: null, ok: null, timedOut: false, deadline: performance.now() + roundTime() * 1000 });
  renderGame();
}
function renderGame() {
  const box = $('#gameBox');
  if (game.stage === 'intro') {
    box.innerHTML = `<div class="over"><div class="big">${icon('bag')}</div><p style="font-size:19px;font-weight:600;max-width:46ch;margin:8px auto 6px">${t('gameDesc')}</p>
      <p class="muted">${best ? t('best', { n: best }) : ''}</p><button class="btn big" id="gStart" style="margin-top:12px">${t('startGame')}</button></div>`;
    $('#gStart').onclick = () => {
      startGame();
      sfx('tap');
    };
    return;
  }
  if (game.stage === 'over') {
    const st = game.saved >= 9 ? 3 : game.saved >= 6 ? 2 : 1;
    if (game.score > best) {
      best = game.score;
      try {
        localStorage.setItem('bga-best', best);
      } catch (_) {}
    }
    box.innerHTML = `<div class="over"><div class="big">${icon(st === 3 ? 'star' : st === 2 ? 'sun' : 'heart')}</div><h3 style="font-size:32px">${t('gameOver')}</h3>
      <div class="stars">${[0, 1, 2].map((i) => `<span class="${i < st ? '' : 'off'}" style="animation-delay:${i * 0.2}s"></span>`).join('')}</div>
      <p style="font-size:21px;font-weight:700">${t('saved', { s: game.saved, n: game.roundsPlayed })} · ${t('score')}: ${game.score}</p>
      <p class="muted">${t('best', { n: best })}</p><p style="font-size:19px;margin:6px 0 16px">${t('hero' + st)}</p>
      <button class="btn big" id="gAgain">${t('playAgain')}</button></div>`;
    $('#gAgain').onclick = () => {
      startGame();
      sfx('tap');
    };
    return;
  }
  const safeSet = receivesFrom(game.patient);
  const pf = face({ ...PATIENTS[game.face], mood: !game.answered ? 'sick' : game.ok ? 'happy' : 'sad' });
  let fb = '';
  if (game.answered) {
    let msg;
    if (game.ok) msg = t('safe');
    else if (game.timedOut) msg = t('timeOut');
    else {
      const ag = antigens(game.chosen).find((x) => !antigens(game.patient).includes(x));
      msg = ag ? t('dangerABO', { d: game.chosen, ag }) : t('dangerRh', { d: game.chosen });
    }
    fb = `<div class="feedback show ${game.ok ? 'good' : 'bad'}">${msg}<div style="margin-top:6px;font-weight:600">${t('alsoSafe', { p: game.patient, list: safeSet.join(', ') })}</div>${listenBtn()}</div>
      <div style="margin-top:12px"><button class="btn" id="gNext">${game.round >= ROUNDS || game.lives <= 0 ? t('finish') : t('nextPatient')}</button></div>`;
  }
  box.innerHTML = `<div class="hud"><span>${t('round')} ${game.round} / ${ROUNDS}</span><span>${t('score')}: ${game.score}</span>${game.combo > 1 ? `<span class="combo">${t('combo', { n: game.combo })}</span>` : ''}<span class="hearts" aria-label="${t('aLives', { n: game.lives })}">${[0, 1, 2].map((i) => `<i class="${i < game.lives ? '' : 'off'}">${icon('heart')}</i>`).join('')}</span></div>
  <div class="ward">
    <div>
      <div class="patient ${game.answered && game.ok ? 'saved' : ''}" id="patient">
        <div class="face">${pf}</div>
        <div class="ptype" style="color:${gColor(game.patient)}">${game.patient}</div>
        <div class="need">${t('needs')}</div>
        <svg class="ecg ${game.answered && !game.ok ? 'danger' : ''}" id="ecg" viewBox="0 0 300 46" preserveAspectRatio="none"><path id="ecgPath"/></svg>
        ${!game.answered ? `<div class="ptimer"><i id="ptimer"></i></div>` : ''}
        <div class="vessel ${game.answered && !game.ok ? 'clump' : ''}" id="vessel">${Array.from({ length: 9 }, (_, i) => `<span style="left:0;animation-delay:-${(i * 0.34).toFixed(2)}s;${game.answered && game.ok ? 'animation-duration:1.4s' : ''}"></span>`).join('')}</div>
        ${!game.answered ? `<div class="muted small" style="margin-top:8px">${t('dropHere')}</div>` : ''}
      </div>
      ${fb}
    </div>
    <div class="shelf" id="shelf">${TYPES.map((tp) => {
      const cls = game.answered ? (safeSet.includes(tp) ? 'safe' : 'fade') : '';
      return `<button class="bag ${cls}" data-t="${tp}" aria-label="${tp}">${bagSVG(tp)}<span class="lbl" style="color:${gColor(tp)}">${tp}</span></button>`;
    }).join('')}</div>
  </div>`;
  if (game.answered && !game.ok) clumpVessel();
  const nx = $('#gNext');
  if (nx)
    nx.onclick = () => {
      sfx('tap');
      if (game.round >= ROUNDS || game.lives <= 0) {
        game.roundsPlayed = game.round;
        game.stage = 'over';
        runs.game?.finish();
        if (game.saved >= 9) unlock('bankHero');
        if (game.saved >= 8) confetti();
        renderGame();
      } else {
        game.round++;
        newPatient();
      }
    };
  wireBags();
}
function clumpVessel() {
  const sp = $('#vessel').querySelectorAll('span');
  const cs = [[90, 12], [190, 18]];
  sp.forEach((s, i) => {
    const c = cs[i % 2];
    requestAnimationFrame(() => {
      s.style.left = c[0] + (Math.random() - 0.5) * 26 + 'px';
      s.style.top = c[1] + (Math.random() - 0.5) * 10 + 'px';
      s.style.marginTop = '0';
    });
  });
}
// heart monitor + countdown (runs every frame while the game is visible)
(function monitor() {
  requestAnimationFrame(monitor);
  if (current !== 'game' || game.stage !== 'play' || document.hidden) return;
  const now = performance.now();
  const path = $('#ecgPath');
  const total = roundTime() * 1000;
  const left = Math.max(0, game.deadline - now);
  const urgency = game.answered ? (game.ok ? 0 : 1) : 1 - left / total;
  if (path) {
    const bpm = game.answered ? (game.ok ? 70 : 150) : 80 + urgency * 90;
    let d = 'M0 30';
    const per = 300 / ((bpm / 60) * 3);
    const shift = ((now / 1000) * 100) % per;
    for (let x = -shift; x < 300; x += per) {
      d += ` L${(x + per * 0.3).toFixed(1)} 30 L${(x + per * 0.36).toFixed(1)} 24 L${(x + per * 0.42).toFixed(1)} 30 L${(x + per * 0.5).toFixed(1)} 30 L${(x + per * 0.54).toFixed(1)} 4 L${(x + per * 0.58).toFixed(1)} 42 L${(x + per * 0.62).toFixed(1)} 30 L${(x + per * 0.8).toFixed(1)} 26 L${(x + per).toFixed(1)} 30`;
    }
    path.setAttribute('d', d);
  }
  const bar = $('#ptimer');
  if (bar && !game.answered) {
    bar.style.transform = `scaleX(${left / total})`;
    if (left <= 0) giveBag(null, true);
  }
})();
function wireBags() {
  document.querySelectorAll('#shelf .bag').forEach((bag) => {
    bag.onpointerdown = (e) => {
      if (game.answered) return;
      e.preventDefault();
      const tp = bag.dataset.t, sx = e.clientX, sy = e.clientY;
      let moved = false, ghost = null;
      bag.setPointerCapture(e.pointerId);
      const pat = $('#patient');
      const overPatient = (x, y) => {
        const r = pat.getBoundingClientRect();
        return x > r.left && x < r.right && y > r.top && y < r.bottom;
      };
      bag.onpointermove = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          moved = true;
          ghost = document.createElement('div');
          ghost.className = 'ghostbag';
          ghost.innerHTML = bagSVG(tp);
          document.body.appendChild(ghost);
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          pat.classList.toggle('hover', overPatient(ev.clientX, ev.clientY));
        }
      };
      bag.onpointerup = (ev) => {
        bag.onpointermove = bag.onpointerup = bag.onpointercancel = null;
        pat.classList.remove('hover');
        if (!moved) return flyBag(bag, tp);
        ghost.remove();
        if (overPatient(ev.clientX, ev.clientY)) giveBag(tp);
      };
      bag.onpointercancel = () => {
        bag.onpointermove = bag.onpointerup = bag.onpointercancel = null;
        pat.classList.remove('hover');
        if (ghost) ghost.remove();
      };
    };
    bag.onkeydown = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !game.answered) {
        e.preventDefault();
        giveBag(bag.dataset.t);
      }
    };
  });
}
function flyBag(bag, tp) {
  if (reduceMotion) return giveBag(tp);
  const a = bag.getBoundingClientRect(), b = $('#patient').getBoundingClientRect();
  const g = document.createElement('div');
  g.className = 'ghostbag';
  g.innerHTML = bagSVG(tp);
  g.style.left = a.left + a.width / 2 + 'px';
  g.style.top = a.top + a.height / 2 + 'px';
  document.body.appendChild(g);
  sfx('whoosh');
  gsap.to(g, {
    left: b.left + b.width / 2,
    top: b.top + b.height / 2,
    rotate: 8,
    duration: 0.45,
    ease: 'power2.in',
    onComplete: () => {
      g.remove();
      giveBag(tp);
    },
  });
}
function giveBag(tp, timedOut = false) {
  if (game.answered) return;
  game.answered = true;
  game.chosen = tp;
  game.timedOut = timedOut;
  game.ok = !timedOut && canGive(tp, game.patient);
  runs.game?.answer(game.ok ? 1 : 0, 'Safe blood for ' + game.patient);
  if (game.ok) {
    const left = Math.max(0, game.deadline - performance.now()) / 1000;
    game.score += 10 * game.combo + Math.round(left);
    game.combo = Math.min(game.combo + 1, 5);
    game.saved++;
    sfx('good');
    confetti();
    addXP(4 + game.combo);
  } else {
    game.lives--;
    game.combo = 1;
    sfx('bad');
  }
  renderGame();
  narrate(explainPatient(), lang);
  const fbEl = document.querySelector('#gameBox .feedback');
  if (fbEl) say(fbEl.textContent);
  if (!game.ok) $('#patient').classList.add('shake');
  else {
    const r = $('#patient').getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + 60, { n: 14, spread: 120 });
  }
}
langHooks.push(renderGame);
renderGame();

/* ================= Family genes ================= */
function punnett(g1, g2, kind) {
  const canon = kind === 'abo' ? canonABO : canonRh, ph = kind === 'abo' ? phABO : phRh;
  const col = (p) => (kind === 'abo' ? gColor(p) : p === 'Rh+' ? 'var(--gD)' : 'var(--river)');
  let h = `<table class="punnett" aria-label="${t('aPunnett')}"><tr><th class="pq">♀ \\ ♂</th>${g2.split('').map((a) => `<th class="p2">${a}</th>`).join('')}</tr>`;
  g1.split('').forEach((a, i) => {
    h += `<tr><th class="p1">${a}</th>`;
    g2.split('').forEach((b, j) => {
      const g = canon(a + b), p = ph(g);
      h += `<td style="--c:${col(p)};animation-delay:${(i * 2 + j) * 0.15 + 0.6}s"><span class="g">${g}</span><span class="ph">${p}</span></td>`;
    });
    h += '</tr>';
  });
  return h + '</table>';
}
const fam = { tab: 'play', m: null, f: null, picked: new Set(), checked: false, score: 0, lab: { m: 'AO', f: 'BO', mr: 'Dd', fr: 'Dd' } };
function newFamily() {
  let m, f;
  do {
    m = pick(['A', 'B', 'AB', 'O']);
    f = pick(['A', 'B', 'AB', 'O']);
  } while (m === 'O' && f === 'O' && Math.random() < 0.7);
  Object.assign(fam, { m, f, picked: new Set(), checked: false });
  renderFamPlay();
}
function flyGenes() {
  if (reduceMotion) return;
  const mom = $('#famMom'), dad = $('#famDad');
  if (!mom || !dad) return;
  const from = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const [mx, my] = from(mom), [fx, fy] = from(dad);
  document.querySelectorAll('#famPlay .punnett th.p1, #famPlay .punnett th.p2').forEach((th, i) => {
    const r = th.getBoundingClientRect();
    const [sx, sy] = th.classList.contains('p1') ? [mx, my] : [fx, fy];
    const ball = document.createElement('div');
    ball.className = 'gene-ball';
    ball.textContent = th.textContent;
    ball.style.background = th.classList.contains('p1') ? '#f2453d' : '#2e4a7a';
    ball.style.left = sx - 17 + 'px';
    ball.style.top = sy - 17 + 'px';
    document.body.appendChild(ball);
    gsap.to(ball, {
      left: r.left + r.width / 2 - 17,
      top: r.top + r.height / 2 - 17,
      duration: 0.7,
      delay: i * 0.08,
      ease: 'power3.inOut',
      onComplete: () => gsap.to(ball, { scale: 0, opacity: 0, duration: 0.25, onComplete: () => ball.remove() }),
    });
  });
}
function renderFamPlay() {
  const box = $('#famPlay');
  const poss = possibleABO(fam.m, fam.f);
  const right = fam.checked && poss.length === fam.picked.size && poss.every((g) => fam.picked.has(g));
  box.innerHTML = `<div class="row" style="justify-content:space-between"><span class="muted" style="font-weight:700">${t('famScore', { s: fam.score })}</span></div>
  <div class="fam">
    <div class="person" id="famMom"><div class="av">${face({ hair: 'long', bindi: true, mood: 'calm' })}</div>${chip(fam.m)}<div class="nm">${t('mother')}</div></div>
    <div class="plus">+</div>
    <div class="person" id="famDad"><div class="av">${face({ hair: 'short', mustache: true, skin: '#c98d62', mood: 'calm' })}</div>${chip(fam.f)}<div class="nm">${t('father')}</div></div>
    <div class="plus">=</div>
    <div class="person"><div class="av">${face({ hair: 'curl', skin: '#e0b48a', mood: right ? 'happy' : 'calm' })}</div><span class="chip" style="--c:${right ? 'var(--good)' : '#9b9284'}">${right ? poss.join('/') : '?'}</span><div class="nm">${t('baby')}</div></div>
  </div>
  <p style="font-weight:700;font-size:19px;text-align:center">${t('famQ')}</p>
  <div class="gsel" style="justify-content:center;margin-top:12px" id="famChips">${['A', 'B', 'AB', 'O'].map((g) => `<button style="--c:${gColor(g)}" aria-pressed="${fam.picked.has(g)}" data-g="${g}" ${fam.checked ? 'disabled' : ''}>${g}</button>`).join('')}</div>
  <div style="text-align:center;margin-top:14px">${fam.checked ? `<button class="btn" id="famNext">${t('nextFamily')}</button>` : `<button class="btn" id="famCheck">${t('check')}</button>`}</div>
  <div class="feedback ${fam.checked ? 'show ' + (right ? 'good' : 'bad') : ''}" id="famFb">${fam.checked ? '<b>' + (right ? t('famRight') : t('famWrong', { x: poss.join(', ') })) + '</b><span class="why">' + familyWhy(lang, poss) + '</span>' + listenBtn() : ''}</div>
  ${fam.checked ? `<div style="text-align:center;margin-top:10px">${punnett(REP[fam.m], REP[fam.f], 'abo')}</div>${['A', 'B'].includes(fam.m) || ['A', 'B'].includes(fam.f) ? `<p class="note" style="text-align:center;max-width:60ch;margin-inline:auto">${t('famHidden')}</p>` : ''}` : ''}`;
  $('#famChips').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || fam.checked) return;
    const g = b.dataset.g;
    runs.fam ??= window.ssGame?.start('Family Genes', 'Learn', 0);
    fam.picked.has(g) ? fam.picked.delete(g) : fam.picked.add(g);
    b.setAttribute('aria-pressed', fam.picked.has(g));
    sfx('tap');
  };
  const ck = $('#famCheck');
  if (ck)
    ck.onclick = () => {
      if (!fam.picked.size) {
        const fb = $('#famFb');
        fb.textContent = t('pickSome');
        fb.className = 'feedback show bad';
        return;
      }
      fam.checked = true;
      const ok = poss.length === fam.picked.size && poss.every((g) => fam.picked.has(g));
      runs.fam?.answer(ok ? 1 : 0, `Children of ${fam.m} and ${fam.f}`);
      if (ok) {
        fam.score += 10;
        confetti();
        sfx('good');
        addXP(6);
        if (fam.score >= 50) unlock('geneGenius');
      } else sfx('bad');
      renderFamPlay();
      flyGenes();
      say($('#famFb').textContent);
      narrate(explainFamily(ok, poss), lang);
    };
  const nx = $('#famNext');
  if (nx)
    nx.onclick = () => {
      sfx('tap');
      newFamily();
    };
}
function renderFamLab() {
  const L2 = fam.lab, box = $('#famLab');
  const aboOpts = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'].map((g) => `<option value="${g}">${phABO(g)} (${g})</option>`).join('');
  const rhOpts = ['DD', 'Dd', 'dd'].map((g) => `<option value="${g}">${phRh(g)} (${g})</option>`).join('');
  const dA = dist(L2.m, L2.f, canonABO, phABO), dR = dist(L2.mr, L2.fr, canonRh, phRh);
  const combo = [];
  for (const a in dA) for (const r in dR) combo.push([a + (r === 'Rh+' ? '+' : '−'), dA[a] * dR[r]]);
  combo.sort((x, y) => y[1] - x[1]);
  box.innerHTML = `<p style="font-weight:600">${t('labDesc')}</p>
  <div class="lab-grid" style="margin-top:12px">
    <div><label for="lm">${t('mother')} · ABO</label><select class="sel" id="lm">${aboOpts}</select></div>
    <div><label for="lf">${t('father')} · ABO</label><select class="sel" id="lf">${aboOpts}</select></div>
    <div><label for="lmr">${t('mother')} · Rh</label><select class="sel" id="lmr">${rhOpts}</select></div>
    <div><label for="lfr">${t('father')} · Rh</label><select class="sel" id="lfr">${rhOpts}</select></div>
  </div>
  <div class="grid-2" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
    <div style="text-align:center"><h3 style="font-size:21px">${t('aboGenes')}</h3>${punnett(L2.m, L2.f, 'abo')}</div>
    <div style="text-align:center"><h3 style="font-size:21px">${t('rhGenes')}</h3>${punnett(L2.mr, L2.fr, 'rh')}</div>
  </div>
  <h3 style="font-size:23px;margin-top:10px">${t('chances')}</h3>
  <div class="bars" id="comboBars">${combo.map(([tp, v]) => `<div class="bar"><span>${chip(tp)}</span><div class="track"><div class="fill" style="--c:${gColor(tp)}" data-w="${v * 100}"></div></div><span>${pct(v)}</span></div>`).join('')}</div>
  <p class="note">${t('geneNote')}</p><p class="note" style="margin-top:2px">${t('textbook')}</p>`;
  $('#lm').value = L2.m;
  $('#lf').value = L2.f;
  $('#lmr').value = L2.mr;
  $('#lfr').value = L2.fr;
  [['lm', 'm'], ['lf', 'f'], ['lmr', 'mr'], ['lfr', 'fr']].forEach(([id, k]) => {
    $('#' + id).onchange = (e) => {
      L2[k] = e.target.value;
      sfx('tap');
      renderFamLab();
    };
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('#comboBars .fill').forEach((f) => (f.style.width = f.dataset.w + '%'))));
}
function setFamTab(tab) {
  fam.tab = tab;
  $('#famPlayBtn').setAttribute('aria-pressed', tab === 'play');
  $('#famLabBtn').setAttribute('aria-pressed', tab === 'lab');
  $('#famPlay').hidden = tab !== 'play';
  $('#famLab').hidden = tab !== 'lab';
  if (tab === 'lab') renderFamLab();
  sfx('tap');
}
$('#famPlayBtn').onclick = () => setFamTab('play');
$('#famLabBtn').onclick = () => setFamTab('lab');
langHooks.push(() => {
  renderFamPlay();
  if (fam.tab === 'lab') renderFamLab();
});
newFamily();

/* ================= Quiz ================= */
function explainQuiz() {
  const it = quiz.list[quiz.idx];
  const ok = quiz.chosen === 0;
  narrate(
    both((l) => {
      const ans = it.q.o[l][0];
      const head = ok
        ? { en: 'Correct! ', te: 'సరైనది! ', hi: 'सही जवाब! ' }[l]
        : { en: 'The correct answer is ' + ans + '. ', te: 'సరైన జవాబు ' + ans + '. ', hi: 'सही जवाब है: ' + ans + '। ' }[l];
      return head + it.q.e[l];
    }, [ok ? 'common.correct' : 'rq.ans.' + QUIZ.indexOf(it.q), 'rq.why.' + QUIZ.indexOf(it.q)]),
    lang
  );
}
const QN = 10, QSEC = 20;
const quiz = { stage: 'intro' };
function startQuiz() {
  runs.quiz = window.ssGame?.start('Blood Quiz', 'Test', QN);
  Object.assign(quiz, { stage: 'q', list: shuffle(QUIZ).slice(0, QN).map((q) => ({ q, perm: shuffle([0, 1, 2, 3]) })), idx: 0, score: 0, streak: 0, xp: 0 });
  nextQ();
}
function nextQ() {
  const qi = QUIZ.indexOf(quiz.list[quiz.idx].q);
  prefetchClips(['common.correct', 'rq.ans.' + qi, 'rq.why.' + qi]); // the answer's voice is ready the moment it is needed
  quiz.chosen = null;
  quiz.timedOut = false;
  quiz.deadline = performance.now() + QSEC * 1000;
  clearInterval(quiz.tick);
  quiz.tick = setInterval(() => {
    if (quiz.stage !== 'q' || quiz.chosen !== null) return clearInterval(quiz.tick);
    const left = Math.max(0, quiz.deadline - performance.now());
    const ring = $('#qRing');
    if (ring) {
      ring.style.setProperty('--p', (left / (QSEC * 10)).toFixed(1));
      ring.firstElementChild.textContent = Math.ceil(left / 1000);
    }
    if (left <= 0) {
      clearInterval(quiz.tick);
      quiz.chosen = -1;
      quiz.timedOut = true;
      runs.quiz?.answer(0, quiz.list[quiz.idx].q.q.en);
      quiz.streak = 0;
      sfx('bad');
      renderQuiz();
      explainQuiz();
    }
  }, 100);
  renderQuiz();
}
function renderQuiz() {
  const box = $('#quizBox');
  if (quiz.stage === 'intro') {
    box.innerHTML = `<div class="over"><div class="big">${icon('quiz')}</div><p style="font-size:19px;font-weight:600;margin:8px 0 16px">${t('quizDesc')}</p><button class="btn big" id="qStart">${t('startQuiz')}</button></div>`;
    $('#qStart').onclick = () => {
      sfx('tap');
      startQuiz();
    };
    return;
  }
  if (quiz.stage === 'end') {
    const st = quiz.score >= 8 ? 3 : quiz.score >= 5 ? 2 : 1;
    box.innerHTML = `<div class="over"><div class="big">${icon(st === 3 ? 'star' : st === 2 ? 'sun' : 'tree')}</div><h3 style="font-size:30px">${t('quizScore', { s: quiz.score, t: QN })}</h3>
      <div class="stars">${[0, 1, 2].map((i) => `<span class="${i < st ? '' : 'off'}" style="animation-delay:${i * 0.2}s"></span>`).join('')}</div>
      <p style="font-size:19px;margin:6px 0 4px">${t('q' + st)}</p><p class="muted">+${quiz.xp} ${t('stars')}</p><button class="btn big" id="qAgain" style="margin-top:14px">${t('playAgain')}</button></div>`;
    $('#qAgain').onclick = () => {
      sfx('tap');
      startQuiz();
    };
    return;
  }
  const it = quiz.list[quiz.idx], opts = L(it.q.o), done = quiz.chosen !== null;
  const left = Math.max(0, quiz.deadline - performance.now());
  box.innerHTML = `<div class="qhud"><span class="ring" id="qRing" style="--p:${(left / (QSEC * 10)).toFixed(1)}"><span>${Math.ceil(left / 1000)}</span></span><span>${t('question', { n: quiz.idx + 1, t: QN })}</span><span>${t('score')}: ${quiz.score}</span>${quiz.streak >= 2 ? `<span class="combo">${t('streak', { n: quiz.streak })}</span>` : ''}</div>
  <p class="qtext">${L(it.q.q)}</p>
  <div class="opts" id="qOpts">${it.perm.map((i) => {
    let cls = '';
    if (done) cls = i === 0 ? 'ok' : i === quiz.chosen ? 'no' : '';
    return `<button data-i="${i}" class="${cls}" ${done ? 'disabled' : ''}>${opts[i]}</button>`;
  }).join('')}</div>
  ${done ? `<div class="feedback show ${quiz.chosen === 0 ? 'good' : 'bad'}"><b>${quiz.timedOut ? t('timeUp') + ' ' : ''}${L(quiz.chosen === 0 ? { en: 'Correct', te: 'సరైనది', hi: 'सही' } : { en: 'Correct answer', te: 'సరైన జవాబు', hi: 'सही जवाब' })}: ${opts[0]}</b><span class="why">${L(it.q.e)}</span>${listenBtn()}</div><div style="margin-top:12px"><button class="btn" id="qNext">${quiz.idx + 1 >= QN ? t('finish') : t('next')}</button></div>` : ''}`;
  if (!done && !reduceMotion) gsap.from('#qOpts button', { y: 18, opacity: 0, stagger: 0.06, duration: 0.35, ease: 'power3.out' });
  $('#qOpts').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || quiz.chosen !== null) return;
    clearInterval(quiz.tick);
    quiz.chosen = +b.dataset.i;
    runs.quiz?.answer(quiz.chosen === 0 ? 1 : 0, it.q.q.en);
    if (quiz.chosen === 0) {
      quiz.score++;
      quiz.streak++;
      const gain = 5 + Math.round(Math.max(0, quiz.deadline - performance.now()) / 4000) + (quiz.streak >= 3 ? 3 : 0);
      quiz.xp += gain;
      addXP(gain);
      sfx('good');
      const r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, { n: 12 });
    } else {
      quiz.streak = 0;
      sfx('bad');
    }
    renderQuiz();
    say(document.querySelector('#quizBox .feedback').textContent);
    explainQuiz();
  };
  const nx = $('#qNext');
  if (nx)
    nx.onclick = () => {
      sfx('tap');
      quiz.idx++;
      if (quiz.idx >= QN) {
        quiz.stage = 'end';
        runs.quiz?.finish();
        if (quiz.score >= 8) {
          confetti();
          unlock('bloodQuiz');
        }
        renderQuiz();
      } else nextQ();
    };
}
langHooks.push(renderQuiz);
renderQuiz();

/* ================= India & facts ================= */
function renderIndia() {
  const max = Math.max(...INDIA.map((x) => x[1]));
  $('#indiaBars').innerHTML = INDIA.map(([tp, v]) => `<div class="bar"><span>${chip(tp)}</span><div class="track"><div class="fill" style="--c:${gColor(tp)}" data-w="${(v / max) * 100}"></div></div><span class="num" data-v="${v}">~${v}%</span></div>`).join('');
  $('#factGrid').innerHTML = FACTS.map((f, i) => `<button class="fcard" data-i="${i}"><div class="front"><span class="em">${String(i + 1).padStart(2, '0')}</span><b>${L({ en: 'tap to turn', te: 'తిప్పడానికి నొక్కండి', hi: 'पलटने के लिए टैप कीजिए' })}</b></div><div class="back"><p>${L(f)}</p></div></button>`).join('');
  $('#donList').innerHTML = DONLIST.map((d) => `<li>${L(d)}</li>`).join('');
  if (current === 'india') growIndia();
}
$('#factGrid').addEventListener('click', (e) => {
  const c = e.target.closest('.fcard');
  if (!c) return;
  c.classList.toggle('flip');
  sfx('pop');
});
function growIndia() {
  const fills = document.querySelectorAll('#indiaBars .fill');
  fills.forEach((f) => {
    f.style.transition = 'none';
    f.style.width = '0';
  });
  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      fills.forEach((f, i) => {
        f.style.transition = '';
        f.style.transitionDelay = i * 0.08 + 's';
        f.style.width = f.dataset.w + '%';
      })
    )
  );
  document.querySelectorAll('#indiaBars .num').forEach((n, i) => {
    const v = +n.dataset.v;
    const o = { v: 0 };
    gsap.to(o, { v, duration: 1.2, delay: i * 0.08, ease: 'power3.out', onUpdate: () => (n.textContent = '~' + (v < 5 ? o.v.toFixed(1) : Math.round(o.v)) + '%') });
  });
  if (!reduceMotion) gsap.from('.fcard', { rotateY: -90, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'back.out(1.4)', delay: 0.3 });
}
enterHooks.india = growIndia;
// coming back to an unanswered question restarts its countdown
enterHooks.quiz = () => quiz.stage === 'q' && quiz.chosen === null && nextQ();
langHooks.push(renderIndia);
renderIndia();

/* ================= How-to-play narration on every section ================= */
const HOWTO_KEYS = { learn: ['labTitle', 'labHint'], donate: ['donTitle', 'donDesc'], game: ['gameTitle', 'gameDesc'], family: ['famTitle', 'famDesc'], quiz: ['quizTitle', 'quizDesc'], india: ['indTitle', 'indInsight'] };
const HOWTO_EXTRA = {
  learn: { en: 'Below the cell, try the transfusion test: pour a donor into the patient and see whether the antibodies clump the cells. Then play the typing detective.', te: 'కణం కింద రక్తమార్పిడి పరీక్ష ప్రయత్నించండి: దాత రక్తాన్ని రోగిలో పోసి, యాంటీబాడీలు కణాలను అతికిస్తాయో చూడండి. తర్వాత రక్త పరీక్ష డిటెక్టివ్ ఆడండి.', hi: 'सेल के नीचे खून चढ़ाने का टेस्ट कीजिए: डोनर का खून मरीज़ में डालिए और देखिए कि एंटीबॉडी सेल के गुच्छे बनाती हैं या नहीं। फिर ब्लड ग्रुप जासूस खेलिए।' },
  game: { en: 'You have three lives. A safe bag saves the patient. After each patient I will explain why the bag was safe or dangerous.', te: 'మీకు మూడు ప్రాణాలు ఉన్నాయి. సురక్షితమైన సంచి రోగిని కాపాడుతుంది. ప్రతి రోగి తర్వాత ఆ సంచి ఎందుకు సురక్షితమో లేదా ప్రమాదకరమో వివరిస్తాను.', hi: 'आपके पास तीन जानें हैं। सुरक्षित बैग मरीज़ को बचाता है। हर मरीज़ के बाद बताया जाएगा कि बैग सुरक्षित क्यों था या ख़तरनाक क्यों था।' },
  family: { en: 'Pick every group the baby could have, then check. I will explain which genes each parent can pass on.', te: 'బిడ్డకు రాగల అన్ని వర్గాలను ఎంచుకుని, జవాబు చూడండి. ప్రతి తల్లిదండ్రి ఏ జన్యువులు ఇవ్వగలరో వివరిస్తాను.', hi: 'बच्चे के जितने ग्रुप हो सकते हैं, सब चुनिए और फिर जाँचिए। फिर बताया जाएगा कि माँ और पापा कौन से जीन दे सकते हैं।' },
  quiz: { en: 'After every answer I will tell you the correct answer and why it is correct.', te: 'ప్రతి జవాబు తర్వాత సరైన జవాబు ఏమిటో, అది ఎందుకు సరైనదో చెబుతాను.', hi: 'हर जवाब के बाद बताया जाएगा कि सही जवाब क्या है और वह सही क्यों है।' },
};
document.querySelectorAll('.view').forEach((sec) => {
  const v = sec.id.slice(2);
  const keys = HOWTO_KEYS[v];
  const head = sec.querySelector('.view-head');
  if (!keys || !head) return;
  head.appendChild(sayBtn(both((l) => tIn(l, keys[0]) + '. ' + tIn(l, keys[1]) + (HOWTO_EXTRA[v] ? ' ' + HOWTO_EXTRA[v][l] : ''), ['howto.' + (v === 'quiz' ? 'bloodquiz' : v)])));
});
langHooks.push(() => document.querySelectorAll('.view-head .listen-btn span').forEach((s) => (s.textContent = vw('listen'))));
addEventListener('hashchange', stopSpeak);

/* ================= Home entrance & intro ================= */
function heroIn() {
  if (reduceMotion) return;
  gsap.fromTo('#heroTitle .w', { yPercent: 80, opacity: 0, filter: 'blur(12px)' }, { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1, stagger: 0.12, ease: 'power4.out', clearProps: 'filter' });
  gsap.fromTo('.hero-kicker, .hero-sub, .hero-cta', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, delay: 0.2, ease: 'power3.out' });
  gsap.fromTo('.tile', { rotateX: -40, y: 40, opacity: 0 }, { rotateX: 0, y: 0, opacity: 1, duration: 0.9, stagger: 0.07, delay: 0.45, ease: 'power3.out', transformOrigin: '50% 0%' });
}
enterHooks.home = () => setTimeout(heroIn, 30);
async function runIntro() {
  if (!stream) return;
  await playIntro(stream, t, $('#intro'));
  try {
    localStorage.setItem('bga-intro-seen', '1');
  } catch (_) {}
  heroIn();
}
$('#replayBtn').onclick = () => {
  sfx('tap');
  runIntro();
};

applyLang();
const startView = location.hash.slice(1) || 'home';
let seen = false;
try {
  seen = localStorage.getItem('bga-intro-seen') === '1' || sessionStorage.getItem('bga-intro') === '1';
} catch (_) {}
show(startView, false);
if (startView === 'home' && !seen && stream && !reduceMotion) runIntro();
if (import.meta.env.DEV) window.__bga = { show, stream, lab, gsap };
