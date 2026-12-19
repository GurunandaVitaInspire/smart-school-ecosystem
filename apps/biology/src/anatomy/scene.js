import * as THREE from 'three';
import { gsap } from 'gsap';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildSkin, buildSkeleton, buildVessels, buildFloor, buildParticles, buildRider, route } from './body.js';
import { lowPower } from '../shared/fx.js';

// Where each organ sits in the body (metres) and how big it is.
const CFG = {
  heart: { fit: 0.13, pos: [0.024, 1.27, 0.04], rot: [0, 0, 0] },
  lung: { fit: 0.37, pos: [0.0, 1.33, -0.008], rot: [0, 0, 0] },
  liver: { fit: 0.215, pos: [-0.045, 1.115, 0.018], rot: [0, 0, 0] },
  kidney: { fit: 0.105, pos: [0.062, 1.03, -0.048], twin: [-0.06, 1.008, -0.048], rot: [0, 0, 0] },
};
// Camera direction (from the organ) and the size of area to frame when focused.
const VIEW = {
  heart: { dir: [0.35, 0.12, 1], size: 0.2 },
  lung: { dir: [0.2, 0.1, 1], size: 0.46 },
  liver: { dir: [-0.6, 0.15, 1], size: 0.3 },
  kidney: { dir: [0.25, 0.2, -1], size: 0.28, target: [0.0, 1.02, -0.048] },
};

export async function createScene(canvas, { onProgress, onPick, onHover } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1.25 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose(); // only the lighting texture is needed; free the helper scene and generator
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xfff4e2, 0xcdb894, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(1.5, 3, 2.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd2b8, 0.9);
  rim.position.set(-2, 1.5, -2);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.005, 50);
  camera.position.set(0, 1.2, 4);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 0.12;
  controls.maxDistance = 4.5;
  controls.autoRotateSpeed = 0.9;
  controls.target.set(0, 1.1, 0);

  const world = new THREE.Group();
  scene.add(world);
  const skin = buildSkin();
  const skeleton = buildSkeleton();
  const vessels = buildVessels();
  const floor = buildFloor();
  const particles = buildParticles(lowPower ? 120 : 260);
  const rider = buildRider();
  world.add(skeleton, vessels.group, skin, floor, particles, rider);

  /* ---------- Load organ models ---------- */
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_, done, total) => onProgress && onProgress(done / total);
  const draco = new DRACOLoader(manager).setDecoderPath(import.meta.env.BASE_URL + 'draco/');
  const loader = new GLTFLoader(manager).setDRACOLoader(draco);
  const organs = {};
  const pickables = [];

  async function loadOrgan(id) {
    const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}models/${id}.glb`);
    const c = CFG[id];
    const holder = new THREE.Group();
    holder.rotation.set(...c.rot);
    holder.add(gltf.scene);
    const box = new THREE.Box3().setFromObject(holder);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    gltf.scene.position.sub(center);
    const pivot = new THREE.Group();
    pivot.add(holder);
    const s = c.fit / Math.max(size.x, size.y, size.z);
    pivot.scale.setScalar(s);
    pivot.position.set(...c.pos);
    pivot.userData = { organ: id, base: s, size };
    const mats = [];
    pivot.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.userData.emissive0 = o.material.emissive ? o.material.emissive.clone() : null;
        o.userData.organ = id;
        mats.push(o.material);
      }
    });
    world.add(pivot);
    const entry = { id, pivots: [pivot], mats, opacity: 1, glow: 0, size, scale: s };
    if (c.twin) {
      const twin = pivot.clone(true);
      twin.position.set(...c.twin);
      twin.scale.set(-s, s, s);
      twin.userData = { ...pivot.userData };
      twin.traverse((o) => o.isMesh && (o.userData.organ = id));
      world.add(twin);
      entry.pivots.push(twin);
    }
    entry.pivots.forEach((p) => pickables.push(p));
    organs[id] = entry;
  }
  await Promise.all(Object.keys(CFG).map(loadOrgan));
  draco.dispose();

  /* ---------- Helpers ---------- */
  const center = (id) => {
    const v = VIEW[id];
    if (v && v.target) return new THREE.Vector3(...v.target);
    return organs[id].pivots[0].position.clone();
  };
  const fitDistance = (size) => {
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hDist = size / (2 * Math.tan(vFov / 2));
    const wDist = size / (2 * Math.tan(vFov / 2) * Math.min(camera.aspect, 1.6));
    return Math.max(hDist, wDist) * 1.08;
  };

  function setOrganOpacity(id, o) {
    const e = organs[id];
    e.opacity = o;
    for (const m of e.mats) {
      m.opacity = o;
      if (m.userData.env0 === undefined) m.userData.env0 = m.envMapIntensity ?? 1;
      m.envMapIntensity = m.userData.env0 * o * o;
      const tr = o < 0.999;
      if (m.transparent !== tr) {
        m.transparent = tr;
        m.needsUpdate = true; // the opaque shader variant ignores opacity
      }
      m.depthWrite = o > 0.5;
    }
  }
  const fadeTo = (id, o, d = 0.6) => {
    const e = organs[id];
    const st = { v: e.opacity };
    gsap.to(st, { v: o, duration: d, ease: 'power2.inOut', onUpdate: () => setOrganOpacity(id, st.v) });
  };
  const fadeSkin = (o, d = 0.6) => gsap.to(skin.material.uniforms.uOpacity, { value: o, duration: d, ease: 'power2.inOut' });
  const fadeBones = (o, d = 0.6) => gsap.to(skeleton.material, { opacity: o, duration: d, ease: 'power2.inOut' });

  const layers = { skin: true, bones: true, vessels: true };
  let focused = null;
  let hovered = null;
  let journeyRunning = false;

  function applyEmphasis(d = 0.7) {
    for (const id in organs) fadeTo(id, !focused || focused === id ? 1 : 0.07, d);
    fadeSkin(!layers.skin ? 0 : focused ? 0.28 : 1, d);
    fadeBones(!layers.bones ? 0 : focused ? 0.1 : 0.42, d);
    vessels.list.forEach((m) => {
      const keep = !focused || m.userData.organs.includes(focused);
      gsap.to(m.material.uniforms.uOpacity, { value: !layers.vessels ? 0 : keep ? 1 : 0.06, duration: d });
      gsap.to(m.material.uniforms.uBoost, { value: focused && keep ? 0.35 : 0, duration: d });
    });
  }

  let flight = null;
  function flyTo(pos, target, dur = 1.4, ease = 'power3.inOut') {
    flight && flight.kill();
    controls.enabled = false;
    const p0 = camera.position.clone(), t0 = controls.target.clone();
    const st = { k: 0 };
    return new Promise((res) => {
      flight = gsap.to(st, {
        k: 1,
        duration: dur,
        ease,
        onUpdate: () => {
          camera.position.lerpVectors(p0, pos, st.k);
          // lift the path a little so the camera arcs instead of sliding
          camera.position.y += Math.sin(st.k * Math.PI) * p0.distanceTo(pos) * 0.12;
          controls.target.lerpVectors(t0, target, st.k);
        },
        onComplete: () => {
          controls.enabled = true;
          flight = null;
          res();
        },
      });
    });
  }

  function viewFor(id) {
    if (!id) {
      const target = new THREE.Vector3(0, 1.17, 0);
      const d = fitDistance(1.02);
      return { pos: target.clone().add(new THREE.Vector3(0.18, 0.12, 1).normalize().multiplyScalar(d)), target };
    }
    const v = VIEW[id];
    const target = center(id);
    const d = fitDistance(v.size);
    return { pos: target.clone().add(new THREE.Vector3(...v.dir).normalize().multiplyScalar(d)), target };
  }

  async function focus(id, { dur = 1.5 } = {}) {
    focused = id;
    applyEmphasis();
    controls.minDistance = id ? 0.06 : 0.3;
    const v = viewFor(id);
    await flyTo(v.pos, v.target, dur);
  }

  async function intro() {
    const target = new THREE.Vector3(0, 0.95, 0);
    const d = fitDistance(2.05);
    camera.position.copy(target).add(new THREE.Vector3(0, 0.05, 1).multiplyScalar(d * 1.25));
    controls.target.copy(target);
    const scan = skin.material.uniforms.uScan;
    gsap.fromTo(scan, { value: -0.1 }, { value: 1.9, duration: 2.2, ease: 'power1.inOut' });
    gsap.from(world.rotation, { y: -Math.PI * 0.9, duration: 2.6, ease: 'power3.out' });
    await new Promise((r) => setTimeout(r, 1500));
    gsap.fromTo(scan, { value: 1.9 }, { value: -0.2, duration: 1.6, ease: 'power1.inOut', delay: 0.5 });
    await focus(null, { dur: 1.8 });
  }

  /* ---------- Journey: ride a blood cell along the vessels ---------- */
  async function ride(fromKey, toId, dur = 4) {
    journeyRunning = true;
    const curve = route(`${fromKey}>${toId}`);
    focused = toId;
    for (const id in organs) fadeTo(id, id === toId ? 1 : 0.35, 0.6);
    fadeSkin(layers.skin ? 0.22 : 0);
    fadeBones(layers.bones ? 0.12 : 0);
    vessels.list.forEach((m) => {
      gsap.to(m.material.uniforms.uOpacity, { value: 1, duration: 0.6 });
      gsap.to(m.material.uniforms.uBoost, { value: 0.5, duration: 0.6 });
    });
    rider.visible = true;
    const start = curve.getPointAt(0);
    const tan0 = curve.getTangentAt(0);
    await flyTo(start.clone().sub(tan0.clone().multiplyScalar(0.07)).add(new THREE.Vector3(0.06, 0.05, 0.24 + (camera.aspect < 0.8 ? 0.12 : 0))), start, 1.1);
    controls.enabled = false;
    const st = { p: 0 };
    const pos = new THREE.Vector3(), tan = new THREE.Vector3(), camPos = new THREE.Vector3(), look = new THREE.Vector3();
    const rideOff = new THREE.Vector3(0.06, 0.05, 0.24 + (camera.aspect < 0.8 ? 0.12 : 0));
    await new Promise((res) => {
      flight = gsap.to(st, {
        p: 1,
        duration: dur,
        ease: 'sine.inOut',
        onUpdate: () => {
          curve.getPointAt(st.p, pos);
          curve.getTangentAt(st.p, tan);
          rider.position.copy(pos);
          rider.userData.cell.rotation.x += 0.08;
          rider.userData.cell.rotation.z += 0.05;
          camPos.copy(pos).addScaledVector(tan, -0.07).add(rideOff);
          camera.position.lerp(camPos, 0.18);
          look.copy(pos).addScaledVector(tan, 0.02);
          controls.target.lerp(look, 0.3);
        },
        onComplete: res,
      });
    });
    gsap.to(rider.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, onComplete: () => { rider.visible = false; rider.scale.setScalar(1); } });
    vessels.list.forEach((m) => gsap.to(m.material.uniforms.uBoost, { value: 0, duration: 0.6 }));
    await focus(toId, { dur: 1.2 });
    journeyRunning = false;
  }
  const stopJourney = () => {
    flight && flight.kill();
    flight = null;
    rider.visible = false;
    controls.enabled = true;
    journeyRunning = false;
  };

  /* ---------- Dive into an organ (before showing the inside view) ---------- */
  async function dive(id) {
    const target = center(id);
    const dir = camera.position.clone().sub(target).normalize();
    gsap.to(camera, { fov: 70, duration: 1.0, ease: 'power3.in', onUpdate: () => camera.updateProjectionMatrix() });
    await flyTo(target.clone().addScaledVector(dir, 0.004), target, 1.0, 'power3.in');
  }
  async function surface(id) {
    camera.fov = 38;
    camera.updateProjectionMatrix();
    const v = viewFor(id);
    const target = v.target;
    camera.position.copy(target).add(v.pos.clone().sub(target).multiplyScalar(0.05));
    controls.target.copy(target);
    await flyTo(v.pos, target, 0.8, 'power3.out');
  }

  /* ---------- Layers ---------- */
  function setLayer(name, on) {
    layers[name] = on;
    applyEmphasis(0.4);
  }

  /* ---------- Picking ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pickAt(x, y) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(pickables, true);
    for (const h of hits) {
      const id = h.object.userData.organ;
      if (id && organs[id].opacity > 0.3) return { id, point: h.point };
    }
    return null;
  }
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (!journeyRunning) controls.autoRotate = false;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!down || journeyRunning) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (moved < 8 && performance.now() - down.t < 600) {
      const hit = pickAt(e.clientX, e.clientY);
      onPick && onPick(hit ? hit.id : null, hit && hit.point);
    }
    down = null;
  });
  let hoverQueued = null;
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    hoverQueued = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerleave', () => (hoverQueued = { x: -9999, y: -9999 }));

  /* ---------- Screen positions for HTML labels ---------- */
  // runs several times a frame for labels and pins: canvas size comes from resize(), not a layout read
  const tmp = new THREE.Vector3(), scratch = new THREE.Vector3(), box = new THREE.Box3();
  let cw = canvas.clientWidth, ch = canvas.clientHeight;
  function screenOf(worldPos) {
    tmp.copy(worldPos).project(camera);
    return { x: (tmp.x * 0.5 + 0.5) * cw, y: (-tmp.y * 0.5 + 0.5) * ch, visible: tmp.z < 1 && tmp.z > -1 };
  }
  const labelAnchor = (id) => {
    const p = scratch.copy(organs[id].pivots[0].position);
    if (id === 'kidney') p.set(-0.002, 1.02, -0.048);
    return screenOf(p);
  };
  /** Point on an organ given in its own box (-0.5..0.5 on each axis). */
  const organPoint = (id, nx, ny, nz, twin = 0) => {
    const e = organs[id];
    const pv = e.pivots[twin];
    return screenOf(pv.localToWorld(scratch.set(nx * e.size.x, ny * e.size.y, nz * e.size.z)));
  };
  /** Find the centre of a named sub-part of a model (used for the liver's vessels). */
  const parts = new Map(); // the mesh search is done once per part, not every frame
  const partPoint = (id, nameStart) => {
    const k = id + '/' + nameStart;
    if (!parts.has(k)) {
      let found = null;
      organs[id].pivots[0].traverse((o) => {
        if (!found && o.isMesh && o.name.toLowerCase().startsWith(nameStart)) found = o;
      });
      parts.set(k, found);
    }
    const found = parts.get(k);
    return found ? screenOf(box.setFromObject(found).getCenter(scratch)) : null;
  };

  /* ---------- Render loop ---------- */
  let active = true;
  let bpm = 72;
  const clock = new THREE.Clock();
  const frameHooks = new Set();
  const glowCol = new THREE.Color();
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    cw = w;
    ch = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const insets = { left: 0, bottom: 0 };
  function applyOffset() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (!insets.left && !insets.bottom) camera.clearViewOffset();
    else camera.setViewOffset(w, h, -insets.left / 2, insets.bottom / 2, w, h);
  }
  function setInsets(left, bottom) {
    gsap.to(insets, { left, bottom, duration: 0.6, ease: 'power3.out', onUpdate: applyOffset });
  }
  new ResizeObserver(() => (resize(), applyOffset())).observe(canvas);
  resize();

  function beatScale(t) {
    const p = (t * bpm) / 60 % 1;
    return 1 + (p < 0.14 ? Math.sin((p / 0.14) * Math.PI) * 0.07 : p > 0.26 && p < 0.38 ? Math.sin(((p - 0.26) / 0.12) * Math.PI) * 0.035 : 0);
  }

  const frame = () => {
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    skin.material.uniforms.uTime.value = t;
    vessels.list.forEach((m) => (m.material.uniforms.uTime.value = t * (bpm / 72)));
    particles.userData.update(dt);
    floor.userData.rings.forEach((r, i) => (r.rotation.z = t * (i % 2 ? -0.1 : 0.15)));

    // organ life
    const h = organs.heart.pivots[0];
    h.scale.setScalar(h.userData.base * beatScale(t));
    const br = Math.sin(t * 1.4);
    const l = organs.lung.pivots[0];
    l.scale.set(l.userData.base * (1 + br * 0.03), l.userData.base * (1 + br * 0.02), l.userData.base * (1 + br * 0.035));
    organs.liver.pivots[0].scale.setScalar(organs.liver.pivots[0].userData.base * (1 + Math.sin(t * 2) * 0.008));

    // glowing invitation + hover
    if (hoverQueued) {
      const hit = hoverQueued.x > -9000 && !journeyRunning ? pickAt(hoverQueued.x, hoverQueued.y) : null;
      const id = hit ? hit.id : null;
      if (id !== hovered) {
        hovered = id;
        canvas.style.cursor = id ? 'pointer' : '';
        onHover && onHover(id);
      }
      hoverQueued = null;
    }
    for (const id in organs) {
      const e = organs[id];
      const want = id === hovered ? 0.3 : !focused ? 0.04 + 0.04 * Math.sin(t * 2.4 + id.length) : 0;
      e.glow += (want - e.glow) * 0.12;
      glowCol.set(ORGAN_GLOW[id]).multiplyScalar(e.glow);
      for (const m of e.mats) if (m.emissive) m.emissive.copy(m.userData.emissive0 || glowCol).add(glowCol);
    }

    controls.update();
    renderer.render(scene, camera);
    frameHooks.forEach((f) => f(t));
  };
  renderer.setAnimationLoop(frame);

  return {
    camera,
    controls,
    intro,
    focus,
    ride,
    stopJourney,
    dive,
    surface,
    setLayer,
    labelAnchor,
    organPoint,
    partPoint,
    onFrame: (f) => (frameHooks.add(f), () => frameHooks.delete(f)),
    // a paused scene stops its loop entirely instead of waking every frame to do nothing
    setActive: (v) => {
      if (v === active) return;
      active = v;
      if (v) clock.getDelta();
      renderer.setAnimationLoop(v ? frame : null);
    },
    setAutoRotate: (v) => (controls.autoRotate = v),
    setInsets,
    setBpm: (v) => (bpm = v),
    get focused() {
      return focused;
    },
    get journeyRunning() {
      return journeyRunning;
    },
    pickAt,
    project: (x, y, z) => screenOf(new THREE.Vector3(x, y, z)),
    _organs: organs,
  };
}

const ORGAN_GLOW = { heart: 0xf2453d, lung: 0x6f9a62, liver: 0xe3a02b, kidney: 0x4a6aa8 };
