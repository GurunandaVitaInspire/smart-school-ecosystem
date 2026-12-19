// Confetti, particle bursts and toasts shared by both apps.
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

let cf, cfx, parts = [], running = false;
function ensureCanvas() {
  if (cf) return;
  cf = document.createElement('canvas');
  cf.className = 'fx-confetti';
  cf.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cf);
  cfx = cf.getContext('2d');
}

export function confetti({ x = innerWidth / 2, y = innerHeight * 0.35, count = 140, colors } = {}) {
  if (reduceMotion) return;
  ensureCanvas();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  cf.width = innerWidth * dpr;
  cf.height = innerHeight * dpr;
  cfx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = colors || ['#f2453d', '#e3a02b', '#3f6b4a', '#2e4a7a', '#1c1b18', '#f7b8a8'];
  for (let i = 0; i < count; i++)
    parts.push({
      x: x + (Math.random() - 0.5) * 160,
      y,
      vx: (Math.random() - 0.5) * 15,
      vy: -Math.random() * 15 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      s: 6 + Math.random() * 7,
      c: cols[i % cols.length],
      round: Math.random() < 0.3,
      life: 0,
    });
  if (!running) {
    running = true;
    requestAnimationFrame(step);
  }
}
function step() {
  cfx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of parts) {
    p.vy += 0.38;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    p.life++;
    cfx.save();
    cfx.translate(p.x, p.y);
    cfx.rotate(p.r);
    cfx.fillStyle = p.c;
    if (p.round) {
      cfx.beginPath();
      cfx.arc(0, 0, p.s / 2.4, 0, 7);
      cfx.fill();
    } else cfx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    cfx.restore();
  }
  parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 240);
  if (parts.length) requestAnimationFrame(step);
  else {
    running = false;
    cfx.clearRect(0, 0, innerWidth, innerHeight);
  }
}

/** Little burst of coloured dots flying out from a point (e.g. a tapped button). */
export function burst(x, y, { colors = ['#f2453d', '#e3a02b', '#3f6b4a', '#2e4a7a'], n = 12, spread = 90 } = {}) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'fx-burst';
    s.style.background = colors[i % colors.length];
    if (i % 3 === 0) s.style.borderRadius = '2px';
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    document.body.appendChild(s);
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = spread * (0.6 + Math.random() * 0.6);
    s.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.15) rotate(${(Math.random() - 0.5) * 120}deg)`,
          opacity: 0,
        },
      ],
      { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' }
    ).onfinish = () => s.remove();
  }
}

let toastWrap;
export function toast(html, { kind = 'info', ms = 2600 } = {}) {
  if (!toastWrap) {
    toastWrap = document.createElement('div');
    toastWrap.className = 'fx-toasts';
    toastWrap.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastWrap);
  }
  const el = document.createElement('div');
  el.className = 'fx-toast ' + kind;
  el.innerHTML = html;
  toastWrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    el.classList.remove('in');
    setTimeout(() => el.remove(), 400);
  }, ms);
}

export const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** Is this a phone-sized or low-power device? Used to lower 3D quality. */
export const lowPower = (() => {
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  return mem <= 2 || cores <= 4 || Math.min(screen.width, screen.height) < 500;
})();
