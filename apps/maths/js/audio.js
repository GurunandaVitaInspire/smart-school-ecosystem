'use strict';
/* ============ Math Trail audio: generative background music + voice explanations ============ */

/* ---------- Background music: a calm lo-fi loop generated live (no audio files) ---------- */
const Music = {
  on: false, timer: null, step: 0, next: 0, out: null, ducked: false,
  BPM: 84,
  // Cmaj7 → Am7 → Fmaj7 → G6 : warm, friendly, not distracting
  PROG: [[48, 60, 64, 67, 71], [45, 57, 60, 64, 67], [41, 57, 60, 64, 69], [43, 55, 59, 62, 64]],
  MEL: [0, 2, 3, 2, 4, 3, 2, 1],
  hz: n => 440 * Math.pow(2, (n - 69) / 12),
  build() {
    const c = Sound.ac();
    this.out = c.createGain(); this.out.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = .4;
    const dl = c.createDelay(); dl.delayTime.value = 60 / this.BPM * .75;
    const fb = c.createGain(); fb.gain.value = .28; const wet = c.createGain(); wet.gain.value = .22;
    this.bus = c.createGain(); this.bus.connect(lp); lp.connect(this.out);
    this.bus.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(lp);
    this.out.connect(c.destination);
  },
  start() {
    if (this.on || !State.music) return;
    try {
      const c = Sound.ac(); if (c.state === 'suspended') c.resume();
      if (!this.out) this.build();
      this.on = true; this.step = 0; this.next = c.currentTime + .15;
      this.out.gain.cancelScheduledValues(c.currentTime);
      this.out.gain.setTargetAtTime(this.ducked ? .012 : .055, c.currentTime, 1.2);
      this.timer = setInterval(() => this.tick(), 90);
    } catch (e) { }
  },
  stop() {
    if (!this.on) return; this.on = false; clearInterval(this.timer);
    try { const c = Sound.ac(); this.out.gain.setTargetAtTime(0, c.currentTime, .4); } catch (e) { }
  },
  duck(yes) {
    this.ducked = yes; if (!this.on) return;
    try { const c = Sound.ac(); this.out.gain.setTargetAtTime(yes ? .012 : .055, c.currentTime, .25); } catch (e) { }
  },
  tick() {
    const c = Sound.ac(), eighth = 60 / this.BPM / 2;
    while (this.next < c.currentTime + .4) { this.play(this.step, this.next, eighth); this.next += eighth; this.step++; }
  },
  voice(freq, t, dur, type, vol, attack = .02) {
    const c = Sound.ac(), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + .05);
  },
  play(i, t, e) {
    const bar = Math.floor(i / 16) % 4, ch = this.PROG[bar], pos = i % 16;
    if (pos === 0) { // soft pad
      ch.slice(1).forEach((n, k) => { this.voice(this.hz(n), t, e * 16, 'triangle', .07, .6); this.voice(this.hz(n) * 1.004, t, e * 16, 'sine', .05, .8); });
      this.voice(this.hz(ch[0]), t, e * 6, 'sine', .22, .03);
    }
    if (pos === 8) this.voice(this.hz(ch[0] + 7), t, e * 5, 'sine', .15, .03);
    // gentle music-box arpeggio, with breathing rests
    if ((pos % 2 === 0 && Math.random() > .18) || (pos % 2 === 1 && Math.random() > .82)) {
      const n = ch[1 + this.MEL[(pos + bar) % 8] % 4] + 12;
      this.voice(this.hz(n), t, e * 2.6, 'sine', .09, .01);
    }
    if (pos % 4 === 2) { // brushed tick
      try { const c = Sound.ac(), len = c.sampleRate * .04, b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0); for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len) ** 3; const s = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); hp.type = 'highpass'; hp.frequency.value = 6000; g.gain.value = .05; s.buffer = b; s.connect(hp).connect(g).connect(this.bus); s.start(t); } catch (er) { }
    }
  }
};

/* ---------- Voice: speaks feedback & explanations (recorded clips; browser voice for any English line without one) ---------- */
const Voice = {
  voices: {}, ok: 'speechSynthesis' in window,
  pick() {
    if (!this.ok) return; const vs = speechSynthesis.getVoices();
    const pref = (lang, names) => vs.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang) && names.test(v.name)) || vs.find(v => v.lang.replace('_', '-').toLowerCase().startsWith(lang));
    this.voices.en = pref('en-in', /heera|neerja|female|google/i) || pref('en-gb', /female|libby|sonia|google/i) || pref('en', /zira|samantha|aria|jenny|female|google/i);
  },
  clean(s) {
    return String(s || '')
      .replace(/<sup>(\d+)<\/sup>/g, ' to the power $1 ').replace(/<br\s*\/?>/g, '. ').replace(/<[^>]+>/g, ' ')
      .replace(/&gt;/g, ' greater than ').replace(/&lt;/g, ' less than ').replace(/&amp;/g, ' and ')
      .replace(/[\p{Extended_Pictographic}✔✅❌️]/gu, '')
      .replace(/(\d)\s*\/\s*(\d)/g, '$1 over $2').replace(/\s*\/\s*/g, ' over ')
      .replace(/±/g, ' plus or minus ').replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/√/g, ' root ').replace(/π/g, ' pi ').replace(/θ/g, ' theta ')
      .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/≈/g, ' approximately ').replace(/≠/g, ' is not equal to ')
      .replace(/∥/g, ' is parallel to ').replace(/Σ/g, ' sum of ').replace(/→|➜|⟶/g, ', so ').replace(/½/g, ' half').replace(/⅓/g, ' one third').replace(/⅔/g, ' two thirds').replace(/¾/g, ' three quarters')
      .replace(/ₙ/g, ' n').replace(/₁/g, ' 1').replace(/₂/g, ' 2').replace(/x̄/g, 'x bar')
      .replace(/(\s|^|\()−\s?(\d)/g, '$1minus $2').replace(/\s[−-]\s/g, ' minus ').replace(/−/g, ' minus ')
      .replace(/\s\+\s/g, ' plus ').replace(/=/g, ' equals ').replace(/°/g, ' degrees')
      .replace(/\s+/g, ' ').trim();
  },
  url(id) { return `audio/${VARIANTS[State.lang] ? State.lang : 'en'}/${id}.mp3`; }, // audio/te, audio/hi, audio/en
  /* start downloading clips that will play soon; the browser cache then serves them, so the voice starts without a wait */
  prefetch(ids) { if (State.voice) ids.forEach(id => fetch(this.url(id)).catch(() => { })); },
  /* play recorded clips one after another */
  play(ids) {
    if (!ids.length) return; // nothing recorded: leave what is playing alone
    this.stop(); if (!State.voice) return;
    const seq = this.seq = {};
    const list = ids.map(id => { const a = new Audio(this.url(id)); a.preload = 'auto'; return a; }); // all fetched at once: no gap between clips
    let i = 0;
    const next = from => {
      if (this.seq !== seq || from !== this.clip) return; // stopped, or this clip already moved on
      const a = this.clip = list[i++]; if (!a) return this.stop();
      a.onended = a.onerror = () => next(a); // a missing clip is skipped
      a.play().catch(e => e.name === 'NotAllowedError' ? this.stop() : next(a));
    };
    Music.duck(true); next(this.clip);
  },
  say(text, { rate = 0.97 } = {}) {
    const ids = teClips(text); if (ids.length) return this.play(ids); // recorded clips first; the browser voice only reads lines nobody recorded
    if (!this.ok || !State.voice || !text) return;
    try {
      speechSynthesis.cancel();
      if (!this.voices.en) this.pick();
      const u = new SpeechSynthesisUtterance(this.clean(text));
      const v = this.voices.en; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
      u.rate = rate; u.pitch = 1.05;
      u.onstart = () => Music.duck(true); u.onend = u.onerror = () => Music.duck(false);
      setTimeout(() => speechSynthesis.speak(u), 60);
    } catch (e) { }
  },
  stop() { this.seq = null; if (this.clip) { this.clip.pause(); this.clip = null; } if (this.ok) { try { speechSynthesis.cancel(); } catch (e) { } } Music.duck(false); }
};
if (Voice.ok) { Voice.pick(); speechSynthesis.onvoiceschanged = () => Voice.pick(); }

/* browsers only allow audio after the first tap/click/key, so start music then */
function firstGesture() {
  if (State.music) Music.start();
  removeEventListener('pointerdown', firstGesture); removeEventListener('keydown', firstGesture);
}
addEventListener('pointerdown', firstGesture); addEventListener('keydown', firstGesture);
