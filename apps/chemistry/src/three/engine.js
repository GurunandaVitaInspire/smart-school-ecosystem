// One full-screen WebGL canvas behind the page draws every "stage": a box on the page where a
// 3D model (atom, ion, sample, trophy) stands on a hologram pedestal. Nothing else is drawn:
// the engine starts when the first stage appears and stops drawing when none is on screen.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { glowTexture, holoTexture, beamTexture } from './textures.js';
import { themeState } from '../theme-state.js';

let renderer = null, envTex = null, failed = false, W = 0, H = 0;
const stages = new Set();
const clock = new THREE.Clock();
let lightMode = themeState.light;

function start() {
  if (renderer || failed) return !!renderer;
  // Some PCs refuse the first settings (old graphics, or Chrome turned 3D off for this site): try plainer ones.
  const canvas = document.getElementById('gl');
  for (const o of [{ antialias: true, powerPreference: 'high-performance' }, { antialias: false }, { antialias: false, powerPreference: 'low-power' }]) {
    // preserveDrawingBuffer only for snap.html, which copies frames into pictures
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, preserveDrawingBuffer: !!window.__keepFrames, ...o }); break; } catch { /* next */ }
  }
  if (!renderer) {
    // no 3D at all: every stage shows its model's ready-made picture instead (see Stage.set)
    failed = true;
    document.documentElement.classList.add('no-webgl');
    return false;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // stages are small boxes, so 1.5x keeps models sharp at a fraction of full-screen cost
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const pm = new THREE.PMREMGenerator(renderer);
  envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  resize();
  addEventListener('resize', resize);
  return true;
}
function resize() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H, false);
}
function loop(on) {
  if (!renderer) return;
  renderer.setAnimationLoop(on ? frame : null);
  if (!on) renderer.clear(); // leave nothing behind on screens without 3D
}

/* ---------------- stages ---------------- */
export class Stage {
  constructor(el, opts = {}) {
    this.el = el;
    this.opts = opts;
    this.scene = new THREE.Scene();
    start();
    this.scene.environment = envTex;
    this.camera = new THREE.PerspectiveCamera(opts.fov || 35, 1, 0.1, 100);
    this.camera.position.set(0, 0.35, 8);
    const s = this.scene;
    s.add(new THREE.AmbientLight('#ffffff', 0.35));
    const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(3, 5, 6); s.add(key);
    const rimA = new THREE.DirectionalLight('#22d3ee', 1.6); rimA.position.set(-6, 2, -4); s.add(rimA);
    const rimB = new THREE.DirectionalLight('#f472b6', 1.4); rimB.position.set(6, -1, -5); s.add(rimB);

    this.root = new THREE.Group(); // pointer tilt
    this.spin = new THREE.Group(); // drag spin + auto-rotate
    this.root.add(this.spin);
    s.add(this.root);
    if (opts.pedestal !== false) this.buildPedestal();

    this.model = null; this.old = [];
    this.rot = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, drag: false };
    this.dist = 8; this.distTarget = 8; this.zoom = 1;
    this.bindPointer();
    if (!renderer) this.buildPicture();
    stages.add(this);
    if (stages.size === 1) { clock.getDelta(); loop(true); }
    if (lightMode) retint(this.scene);
  }

  buildPedestal() {
    const p = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ map: holoTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    disc.rotation.x = -Math.PI / 2;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.95, 2.2, 48, 1, true), new THREE.MeshBasicMaterial({ map: beamTexture(), color: '#38bdf8', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 1.1;
    const N = 60, pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = Math.random() * 0.85; pp.set([Math.cos(a) * r, Math.random() * 2.2, Math.sin(a) * r], i * 3); }
    pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const motes = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.06, map: glowTexture(), color: '#a5f3fc', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    p.add(disc, beam, motes);
    p.userData = { disc, beam, motes, pp };
    this.pedestal = p;
    this.scene.add(p);
  }

  bindPointer() {
    const el = this.el;
    let last = null, downAt = null;
    this.onMove = e => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (this.rot.drag && last) {
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        this.rot.vy = dx * 0.012; this.rot.vx = dy * 0.008;
        this.rot.y += this.rot.vy; this.rot.x = THREE.MathUtils.clamp(this.rot.x + this.rot.vx, -1.1, 1.1);
        last = { x: e.clientX, y: e.clientY };
      } else {
        this.rot.ty = nx * 0.45; this.rot.tx = ny * 0.3;
      }
    };
    this.onDown = e => {
      this.rot.drag = true; last = { x: e.clientX, y: e.clientY }; downAt = { x: e.clientX, y: e.clientY, t: performance.now() };
      try { el.setPointerCapture(e.pointerId); } catch { /* ok */ }
    };
    this.onUp = e => {
      this.rot.drag = false; last = null;
      if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 8 && performance.now() - downAt.t < 400) this.poke();
      downAt = null;
    };
    this.onLeave = () => { if (!this.rot.drag) { this.rot.tx = 0; this.rot.ty = 0; } };
    this.onWheel = e => {
      if (!this.opts.zoom) return;
      e.preventDefault();
      this.zoom = THREE.MathUtils.clamp(this.zoom * (e.deltaY > 0 ? 1.1 : 0.9), 0.6, 1.6);
    };
    el.addEventListener('pointermove', this.onMove);
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);
    el.addEventListener('pointercancel', this.onUp);
    el.addEventListener('pointerleave', this.onLeave);
    el.addEventListener('wheel', this.onWheel, { passive: false });
  }

  poke() {
    if (!this.model) return;
    if (this.pic) { this.pic.classList.remove('pop'); void this.pic.offsetWidth; this.pic.classList.add('pop'); this.opts.onPoke?.(); return; }
    this.model.userData.poke?.();
    this.rot.vy += 0.35;
    this.bounce = 1;
    this.opts.onPoke?.();
  }

  /** No WebGL: a picture of the model, drawn beforehand from the same 3D model (public/models). */
  buildPicture() {
    this.pic = document.createElement('div');
    this.pic.className = 'stage-pic';
    this.el.appendChild(this.pic);
  }
  showPicture(model) {
    const box = this.pic, name = model?.userData.snap;
    box.textContent = '';
    box.classList.remove('joined', 'pop');
    if (!name) return;
    const img = (n) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = `${import.meta.env.BASE_URL}models/${n}.webp`; return i; };
    const parts = name.match(/^compound-(\w+)-(\w+)-(\d)-(\d)$/);
    if (parts) {
      // criss-cross: any number of each ion, so build it from the ion pictures
      const [, cat, an, nc, na] = parts;
      const col = (k, n) => { const c = document.createElement('div'); c.className = 'pic-col'; for (let i = 0; i < n; i++) c.appendChild(img(`ion-${k}-1`)); return c; };
      box.classList.add('compound');
      box.style.setProperty('--n', Math.max(+nc, +na));
      box.append(col(cat, +nc), col(an, +na));
      const join = model.userData.join;
      model.userData.join = () => { join?.(); box.classList.add('joined'); };
    } else {
      box.classList.remove('compound');
      box.appendChild(img(name));
    }
    void box.offsetWidth; box.classList.add('pop');
  }

  /** Show a new model with a pop-in animation. */
  set(model) {
    if (this.pic) { this.model = model; this.showPicture(model); return; }
    if (this.model) { this.old.push({ m: this.model, t: 0 }); }
    this.model = model;
    if (!model) return;
    model.userData.t = 0;
    model.scale.setScalar(0.001);
    this.spin.add(model);
    if (lightMode) retint(model);
    const r = model.userData.radius || 1.5;
    this.radius = r;
    if (this.pedestal) {
      this.pedestal.position.y = -r * 1.02;
      this.pedestal.scale.setScalar(Math.max(1, r * 0.85));
    }
  }

  dispose() {
    this.pic?.remove();
    stages.delete(this);
    if (!stages.size) loop(false);
    const el = this.el;
    el.removeEventListener('pointermove', this.onMove);
    el.removeEventListener('pointerdown', this.onDown);
    el.removeEventListener('pointerup', this.onUp);
    el.removeEventListener('pointercancel', this.onUp);
    el.removeEventListener('pointerleave', this.onLeave);
    el.removeEventListener('wheel', this.onWheel);
  }

  update(t, dt, rect) {
    const r = this.rot;
    if (!r.drag) {
      r.vy *= 0.94; r.vx *= 0.9;
      if (this.model?.userData.wobble) {
        // keep flat models (Bohr atoms) readable: sway gently, ease back after a drag
        if (Math.abs(r.vy) < 0.002) r.y = Math.atan2(Math.sin(r.y), Math.cos(r.y));
        r.y += r.vy + (Math.sin(t * 0.45) * 0.5 - r.y) * 0.02;
      } else {
        r.y += r.vy + dt * (this.opts.autoRotate ?? 0.35);
      }
      r.x += (0 - r.x) * 0.02;
    }
    this.root.rotation.x += (r.tx - this.root.rotation.x) * 0.08;
    this.root.rotation.y += (r.ty - this.root.rotation.y) * 0.08;
    this.spin.rotation.y = r.y;
    this.spin.rotation.x = r.x;

    // pop-in / pop-out
    for (let i = this.old.length - 1; i >= 0; i--) {
      const o = this.old[i]; o.t += dt;
      const k = Math.max(0, 1 - o.t / 0.25);
      o.m.scale.setScalar(k * k);
      if (k <= 0) { this.spin.remove(o.m); this.old.splice(i, 1); }
    }
    if (this.model) {
      const m = this.model, u = m.userData;
      u.t += dt;
      const k = Math.min(1, u.t / 0.7);
      const el = k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * 12);
      this.bounce = Math.max(0, (this.bounce || 0) - dt * 2.5);
      m.scale.setScalar(Math.max(0.001, el) * (1 + Math.sin(this.bounce * 9) * this.bounce * 0.12));
      u.update?.(t, dt);
    }
    // hologram pedestal
    if (this.pedestal) {
      const p = this.pedestal.userData;
      p.disc.rotation.z += dt * 0.5;
      p.beam.material.opacity = 0.16 + Math.sin(t * 2) * 0.05;
      const pos = p.motes.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) { let y = pos.getY(i) + dt * 0.45; if (y > 2.2) y = 0; pos.setY(i, y); }
      pos.needsUpdate = true;
    }
    // frame the model so it fits the box on any screen shape
    const aspect = rect.width / rect.height;
    this.camera.aspect = aspect;
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const half = Math.min(vf, Math.atan(Math.tan(vf) * aspect));
    const rad = (this.radius || 1.5) * (this.pedestal ? 1.12 : 1.0);
    this.distTarget = (rad / Math.sin(half)) * 1.04 * this.zoom;
    this.dist += (this.distTarget - this.dist) * 0.12;
    this.camera.position.set(0, rad * 0.12, this.dist);
    this.camera.lookAt(0, -rad * 0.05, 0);
    this.camera.updateProjectionMatrix();
  }
}

/* ---------------- frame loop ---------------- */
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, W, H);
  renderer.clear();
  renderer.setScissorTest(true);
  for (const s of stages) {
    if (!s.el.isConnected) continue;
    const r = s.el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
    if (s.el.closest('[hidden]') || s.el.offsetParent === null) continue;
    s.update(t, dt, r);
    const y = H - r.bottom;
    renderer.setViewport(r.left, y, r.width, r.height);
    renderer.setScissor(r.left, y, r.width, r.height);
    renderer.clearDepth();
    renderer.render(s.scene, s.camera);
  }
  renderer.setScissorTest(false);
}

/* ---------------- light / dark ---------------- */
function retint(root) {
  root.traverse(o => {
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const m of mats) {
      if (m.blending === THREE.AdditiveBlending && !m.userData.wasAdd) { m.userData.wasAdd = true; m.userData.baseOpacity = m.opacity; }
      if (!m.userData.wasAdd) continue;
      m.blending = lightMode ? THREE.NormalBlending : THREE.AdditiveBlending;
      m.needsUpdate = true;
    }
  });
}
document.addEventListener('themechange', () => {
  lightMode = themeState.light;
  for (const s of stages) retint(s.scene);
});
