// Score, streak and all the "reactions" (sound, voice, particles, banners)
// shared by every game.
import { audio, line } from '../audio.js';
import { t } from '../i18n.js';
import { burst, floatText, banner, flash, rain, centerOf, shake } from '../fx.js';

export class Session {
  constructor(game, total, hud, title, mode) {
    this.game = game;
    this.total = total;
    this.hud = hud; // { score, streak, bar, count }
    this.done = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.firstTry = 0;
    this.misses = 0; // wrong answers in a row
    this.run = window.ssGame?.start(title, mode, total); // scripts/track.js
    this.render();
  }

  render() {
    const { hud } = this;
    if (!hud) return;
    hud.score.textContent = this.score;
    hud.streak.textContent = this.streak;
    hud.streakBox.classList.toggle('hot', this.streak >= 3);
    hud.count.textContent = `${Math.min(this.done + 1, this.total)} / ${this.total}`;
    hud.bar.style.width = `${(this.done / this.total) * 100}%`;
  }

  bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  /** First-try correct answer: points + celebration. Returns { pts, lead }: the points and a cheer to say. */
  correct(fromEl, opts = {}) {
    this.streak++;
    this.misses = 0;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.firstTry++;
    this.run?.answer(1);
    const bonus = this.streak >= 5 ? 10 : this.streak >= 3 ? 5 : 0;
    const pts = 10 + bonus;
    this.score += pts;
    const [x, y] = fromEl ? centerOf(fromEl) : [innerWidth / 2, innerHeight / 2];
    burst(x, y, { count: opts.small ? 26 : 50 });
    floatText(x, y - 20, `+${pts}`, '#34d399');
    flash('good');
    const milestone = this.streak === 3 || this.streak === 5 || (this.streak >= 10 && this.streak % 5 === 0);
    if (milestone) {
      audio.streak();
      banner(t('{n} in a row', { n: this.streak }), this.streak >= 5 ? t('Unstoppable · +10 bonus each') : t('On fire · +5 bonus each'));
      rain(120);
    } else {
      audio.correct();
    }
    audio.setIntensity(this.streak >= 3 ? 1 : 0);
    if (this.hud) { this.bump(this.hud.scoreBox); if (this.streak >= 3) this.bump(this.hud.streakBox); }
    this.render();
    return { pts, lead: line(milestone ? 'streak' : 'cheer') };
  }

  /** Wrong answer: no points, streak lost, show the right answer. Called once per question. Returns an opener to say. */
  wrong(el, opts = {}) {
    this.run?.answer(0, opts.label);
    if (this.streak >= 3) banner(t('Streak lost'), t('Keep going, you can do it!'), 'soft');
    this.streak = 0;
    this.misses++;
    audio.setIntensity(0);
    audio.wrong();
    if (el) shake(el);
    flash('bad');
    this.render();
    return line('wrong');
  }

  /** The child fixed the answer after seeing it: encourage, no points. Returns a line to say. */
  learned(el) {
    audio.learn();
    if (el) { const [x, y] = centerOf(el); burst(x, y, { count: 16, speed: 5, colors: ['#93c5fd', '#c4b5fd', '#ffffff'] }); }
    return line('known');
  }

  step() { this.done++; this.render(); }
}
