// Three.js scenes for the blood app: the bloodstream world and the 3D cell lab.
import * as THREE from 'three';
import { lowPower } from '../shared/fx.js';
import { antigens, rhPos, badAntigen, GHEX } from './logic.js';

/* ---------- Red blood cell shape (Evans–Fung biconcave disc, radius 1) ---------- */
export function H(r) {
  r = Math.min(Math.max(r, 0), 1);
  const q = r * r;
  return (1.25 * 0.5 * Math.sqrt(Math.max(0, 1 - q)) * (0.81 + 7.83 * q - 4.39 * q * q)) / 3.91;
}
export function rbcGeo(seg = 48) {
  const pts = [];
  const N = 28;
  for (let i = 0; i <= N; i++) {
    const r = Math.max(0.001, Math.sin((i / N) * Math.PI * 0.5));
    pts.push(new THREE.Vector2(r, -H(r)));
  }
  for (let i = N - 1; i >= 0; i--) {
    const r = Math.max(0.001, Math.sin((i / N) * Math.PI * 0.5));
    pts.push(new THREE.Vector2(r, H(r)));
  }
  return new THREE.LatheGeometry(pts, seg);
}
// matte coral, like a cut-paper sun
const cellMat = () =>
  lowPower
    ? new THREE.MeshStandardMaterial({ color: 0xee4a3e, roughness: 0.62, emissive: 0x3a0804 })
    : new THREE.MeshPhysicalMaterial({ color: 0xee4a3e, roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color(0xffc2a8), emissive: 0x3a0804 });

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1 : 1.6));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  return r;
}
function fit(renderer, cam, canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}

/* ======================================================================
   Bloodstream: cells flowing towards the camera through a vessel tunnel.
   rig values are animated by the intro timeline and by section changes.
   ====================================================================== */
export function createStream(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xf6efe1, 0.058);
  const cam = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
  cam.position.set(0, 0, 8);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xe8c9a8, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 8);
  scene.add(key);
  const glow = new THREE.PointLight(0xffb08a, 12, 30);
  glow.position.set(-3, -2, 4);
  scene.add(glow);

  // vessel wall (seen from inside)
  const wallMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uFlow: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uFlow; varying vec2 vUv; varying vec3 vP;
      void main(){
        float bands = sin(vUv.y*60.0 + uFlow*1.5) * 0.5 + 0.5;
        float vein = smoothstep(0.92, 1.0, sin(vUv.x*40.0 + sin(vUv.y*20.0+uTime*0.3)*2.0));
        vec3 c = mix(vec3(0.20,0.01,0.04), vec3(0.42,0.04,0.09), bands*0.6) + vec3(0.5,0.08,0.12)*vein*0.5;
        gl_FragColor = vec4(c, 0.95);
      }`,
  });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 140, 48, 1, true), wallMat);
  wall.rotation.x = Math.PI / 2;
  wall.position.z = -50;
  // (paper world: no vessel wall)

  // flowing red cells (one draw call)
  const N = lowPower ? 90 : 170;
  const geo = rbcGeo(lowPower ? 28 : 40);
  const cells = new THREE.InstancedMesh(geo, cellMat(), N);
  const data = [];
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 5.6;
    data.push({
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      z: -90 + Math.random() * 100,
      s: 0.5 + Math.random() * 0.5,
      rx: Math.random() * 6,
      ry: Math.random() * 6,
      vx: (Math.random() - 0.5) * 1.2,
      vy: (Math.random() - 0.5) * 1.2,
      w: 0.4 + Math.random() * 0.8,
    });
  }
  scene.add(cells);
  // platelets: small pale discs
  const P = lowPower ? 20 : 40;
  const plates = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe3a02b, roughness: 0.6 }), P);
  const pdata = Array.from({ length: P }, () => ({ x: (Math.random() - 0.5) * 9, y: (Math.random() - 0.5) * 9, z: -90 + Math.random() * 100, r: Math.random() * 6 }));
  scene.add(plates);
  // plasma specks
  const S = lowPower ? 250 : 600;
  const sp = new Float32Array(S * 3);
  for (let i = 0; i < S; i++) {
    sp[i * 3] = (Math.random() - 0.5) * 12;
    sp[i * 3 + 1] = (Math.random() - 0.5) * 12;
    sp[i * 3 + 2] = -90 + Math.random() * 100;
  }
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const specks = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: 0x1c1b18, size: 0.035, transparent: true, opacity: 0.35, depthWrite: false }));
  scene.add(specks);

  // the "hero" cell used in the intro, with antigen badges
  const hero = new THREE.Group();
  const heroCell = new THREE.Mesh(rbcGeo(72), cellMat());
  heroCell.scale.setScalar(1.6);
  hero.add(heroCell);
  const agGroup = new THREE.Group();
  hero.add(agGroup);
  hero.position.set(0, 0, -40);
  hero.visible = false;
  scene.add(hero);
  const agGeo = { A: new THREE.ConeGeometry(0.07, 0.14, 3), B: new THREE.BoxGeometry(0.1, 0.1, 0.1) };
  function setHeroGroup(g) {
    agGroup.clear();
    const kinds = g === 'AB' ? ['A', 'B'] : g === 'O' ? [] : [g];
    kinds.forEach((k) => {
      const m = new THREE.MeshStandardMaterial({ color: GHEX[k], emissive: GHEX[k], emissiveIntensity: 0.35, roughness: 0.3 });
      for (let i = 0; i < 26; i++) {
        const phi = (i / 26) * Math.PI * 2 + (k === 'B' ? 0.12 : 0);
        const side = i % 2 ? 1 : -1;
        const r = 0.3 + ((i * 37) % 60) / 100;
        const y = side * H(r) * 1.6 + side * 0.07;
        const mesh = new THREE.Mesh(agGeo[k], m);
        mesh.position.set(Math.cos(phi) * r * 1.6, y, Math.sin(phi) * r * 1.6);
        if (side < 0) mesh.rotation.x = Math.PI;
        mesh.scale.setScalar(0.001);
        mesh.userData.born = performance.now() + i * 18;
        agGroup.add(mesh);
      }
    });
    heroColor.setHex(g === 'O' ? 0xd0142e : 0xd0142e);
  }
  const heroColor = new THREE.Color(0xd0142e);

  // values the intro timeline / router animate
  const rig = { lite: false, speed: 6, camZ: 8, fov: 55, shake: 0, px: 0, py: 0, spin: 0.4, exposure: 1, heroZ: -40, heroRot: 0 };
  let pointer = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    pointer = { x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2 };
  });

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  let active = true;
  let flowT = 0;
  let frame = 0;
  const clock = new THREE.Clock();
  new ResizeObserver(() => fit(renderer, cam, canvas)).observe(canvas);
  fit(renderer, cam, canvas);

  renderer.setAnimationLoop(() => {
    if (!active || document.hidden) return;
    // when the stream is only a dimmed background, draw every other frame to save battery
    if (rig.lite && frame++ % 2) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    flowT += dt * rig.speed;
    wallMat.uniforms.uTime.value = t;
    wallMat.uniforms.uFlow.value = flowT;
    for (let i = 0; i < N; i++) {
      const d = data[i];
      d.z += dt * rig.speed * d.w;
      if (d.z > 12) d.z -= 100;
      const x = d.x + Math.sin(t * 0.4 + i) * d.vx;
      const y = d.y + Math.cos(t * 0.35 + i) * d.vy;
      e3.set(d.rx + t * rig.spin * d.w, d.ry + t * 0.3 * d.w, 0);
      q.setFromEuler(e3);
      v3.set(x, y, d.z);
      s3.setScalar(d.s);
      m4.compose(v3, q, s3);
      cells.setMatrixAt(i, m4);
    }
    cells.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < P; i++) {
      const d = pdata[i];
      d.z += dt * rig.speed * 0.9;
      if (d.z > 12) d.z -= 100;
      e3.set(d.r + t, d.r, 0);
      q.setFromEuler(e3);
      v3.set(d.x, d.y, d.z);
      s3.set(0.16, 0.05, 0.12);
      m4.compose(v3, q, s3);
      plates.setMatrixAt(i, m4);
    }
    plates.instanceMatrix.needsUpdate = true;
    const pa = sgeo.attributes.position.array;
    for (let i = 0; i < S; i++) {
      pa[i * 3 + 2] += dt * rig.speed * 1.2;
      if (pa[i * 3 + 2] > 12) pa[i * 3 + 2] -= 100;
    }
    sgeo.attributes.position.needsUpdate = true;

    hero.visible = rig.heroZ > -39;
    hero.position.z = rig.heroZ;
    hero.rotation.set(0.9 + Math.sin(t * 0.5) * 0.15, rig.heroRot + t * 0.25, 0);
    agGroup.children.forEach((m) => {
      const k = Math.min(1, Math.max(0, (performance.now() - m.userData.born) / 380));
      const b = 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2);
      m.scale.setScalar(Math.max(0.001, b * 1.3));
    });

    // gentle breathing camera + pointer parallax (+ optional shake from the intro)
    rig.px += (pointer.x * 0.8 - rig.px) * 0.03;
    rig.py += (pointer.y * 0.5 - rig.py) * 0.03;
    const sh = rig.shake;
    cam.position.set(rig.px + Math.sin(t * 37) * 0.04 * sh, -rig.py + Math.cos(t * 41) * 0.04 * sh, rig.camZ + Math.sin(t * 0.5) * 0.15);
    cam.lookAt(rig.px * 0.3, -rig.py * 0.3, rig.camZ - 10);
    if (cam.fov !== rig.fov) {
      cam.fov = rig.fov;
      cam.updateProjectionMatrix();
    }
    renderer.toneMappingExposure = rig.exposure;
    renderer.render(scene, cam);
  });

  return {
    rig,
    setHeroGroup,
    setActive: (v) => {
      active = v;
      if (v) clock.getDelta();
    },
  };
}

/* ======================================================================
   3D cell lab: a patient's red cell with antigens, antibodies in plasma,
   and a transfusion test where donor cells either float or clump.
   ====================================================================== */
export function createLab(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  cam.position.set(0, 0.4, 8.2);
  cam.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0xd9b89a, 1.4));
  const d1 = new THREE.DirectionalLight(0xffffff, 1.5);
  d1.position.set(4, 6, 5);
  scene.add(d1);
  const d2 = new THREE.DirectionalLight(0xffc9b0, 0.6);
  d2.position.set(-5, -3, 2);
  scene.add(d2);

  const cellGroup = new THREE.Group();
  cellGroup.rotation.x = 0.85;
  scene.add(cellGroup);
  const S = 1.55;
  const mainMat = cellMat();
  const cell = new THREE.Mesh(rbcGeo(80), mainMat);
  cell.scale.setScalar(S);
  cellGroup.add(cell);
  const agHolder = new THREE.Group();
  cellGroup.add(agHolder);
  const abHolder = new THREE.Group();
  scene.add(abHolder);
  const donorHolder = new THREE.Group();
  scene.add(donorHolder);

  const stalkGeo = new THREE.CylinderGeometry(0.012, 0.014, 0.1, 6);
  const heads = { A: new THREE.ConeGeometry(0.055, 0.1, 3), B: new THREE.BoxGeometry(0.07, 0.07, 0.07), D: new THREE.SphereGeometry(0.042, 14, 10) };
  const agMat = {};
  for (const k of ['A', 'B', 'D']) agMat[k] = new THREE.MeshStandardMaterial({ color: GHEX[k], roughness: 0.35, emissive: GHEX[k], emissiveIntensity: 0.2 });
  const stalkMat = new THREE.MeshStandardMaterial({ color: 0xffd9de, roughness: 0.6 });
  const up = new THREE.Vector3(0, 1, 0);
  const easeBack = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);

  function addAntigens(holder, kind, count, t0, scale = S) {
    for (let i = 0; i < count; i++) {
      const g = new THREE.Group();
      const st = new THREE.Mesh(stalkGeo, stalkMat);
      st.position.y = 0.05;
      g.add(st);
      const hd = new THREE.Mesh(heads[kind], agMat[kind]);
      hd.position.y = 0.12;
      g.add(hd);
      const phi = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const side = i % 2 ? 1 : -1;
      const r = Math.min(0.97, 0.22 + Math.random() * 0.76);
      const y = side * H(r);
      const dh = (H(r + 0.004) - H(r - 0.004)) / 0.008;
      const n = new THREE.Vector3(-dh * Math.cos(phi), side, -dh * Math.sin(phi)).normalize();
      g.position.set(r * Math.cos(phi) * scale, y * scale, r * Math.sin(phi) * scale);
      g.quaternion.setFromUnitVectors(up, n);
      g.scale.setScalar(0.001);
      g.userData = { born: t0 + i * 28 + Math.random() * 120, size: scale / S };
      holder.add(g);
    }
  }
  const armGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8);
  const tipGeo = new THREE.SphereGeometry(0.045, 12, 10);
  function makeY(color) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.3, emissive: color, emissiveIntensity: 0.25 });
    const g = new THREE.Group();
    const stem = new THREE.Mesh(armGeo, m);
    stem.position.y = -0.11;
    g.add(stem);
    [-1, 1].forEach((s) => {
      const a = new THREE.Mesh(armGeo, m);
      a.rotation.z = s * 0.65;
      a.position.set(-s * Math.sin(0.65) * 0.11, Math.cos(0.65) * 0.11, 0);
      g.add(a);
      const tp = new THREE.Mesh(tipGeo, m);
      tp.position.set(-s * Math.sin(0.65) * 0.22, Math.cos(0.65) * 0.22, 0);
      g.add(tp);
    });
    return g;
  }
  function addAntibodies(kind, count, t0) {
    for (let i = 0; i < count; i++) {
      const y = makeY(GHEX[kind]);
      y.userData = {
        kind,
        rad: 2.35 + Math.random() * 0.75,
        ang: (i / count) * Math.PI * 2 + Math.random(),
        spd: (0.12 + Math.random() * 0.18) * (Math.random() < 0.5 ? -1 : 1),
        h: (Math.random() - 0.5) * 2.4,
        ph: Math.random() * 6,
        spin: (Math.random() - 0.5) * 0.03,
        born: t0 + 300 + i * 60,
        base: 1.5,
        target: null,
      };
      y.scale.setScalar(0.001);
      y.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      abHolder.add(y);
    }
  }
  const clearGroup = (g) => {
    while (g.children.length) g.remove(g.children[g.children.length - 1]);
  };

  let patient = 'A+';
  function setType(tp) {
    patient = tp;
    const now = performance.now();
    clearGroup(agHolder);
    clearGroup(abHolder);
    clearGroup(donorHolder);
    const ag = antigens(tp);
    ag.forEach((k) => addAntigens(agHolder, k, 34, now));
    if (rhPos(tp)) addAntigens(agHolder, 'D', 22, now + 150);
    ['A', 'B'].filter((k) => !ag.includes(k)).forEach((k) => addAntibodies(k, 7, now));
    mainMat.color.setHex(0xee4a3e);
  }

  /* ----- transfusion test ----- */
  const donorGeo = rbcGeo(40);
  let mixState = null;
  function pour(donor) {
    clearGroup(donorHolder);
    abHolder.children.forEach((y) => (y.userData.target = null));
    abHolder.children.filter((y) => y.userData.kind === 'D').forEach((y) => abHolder.remove(y));
    const bad = badAntigen(donor, patient);
    const now = performance.now();
    const n = 9;
    const mat = new THREE.MeshStandardMaterial({ color: 0xf07a6a, roughness: 0.55, emissive: 0x2a0602 });
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const m = new THREE.Mesh(donorGeo, mat);
      m.scale.setScalar(0.5);
      g.add(m);
      const ags = antigens(donor).concat(rhPos(donor) ? ['D'] : []);
      ags.forEach((k) => addAntigens(g, k, 8, now, 0.5));
      const a = (i / n) * Math.PI * 2;
      const home = new THREE.Vector3(Math.cos(a) * 3.1, Math.sin(a * 2) * 1.2, Math.sin(a) * 1.6);
      g.position.set(-9 - Math.random() * 3, (Math.random() - 0.5) * 3, 0);
      g.rotation.set(Math.random() * 6, Math.random() * 6, 0);
      g.userData = { home, ang: a, spin: 0.01 + Math.random() * 0.02, clump: null };
      donorHolder.add(g);
    }
    mixState = { donor, bad, t0: now, attacked: false };
    if (bad === 'D') addAntibodies('D', 7, now + 900);
    return bad;
  }

  /* ----- drag to spin ----- */
  let drag = null;
  let vx = 0.004;
  let vy = 0;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag = { x: e.clientX, y: e.clientY };
    cellGroup.rotation.y += dx * 0.01;
    cellGroup.rotation.x = Math.max(-1.5, Math.min(1.8, cellGroup.rotation.x + dy * 0.01));
    vx = dx * 0.0015;
    vy = dy * 0.0015;
  });
  const end = () => {
    drag = null;
    canvas.style.cursor = '';
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  let active = false;
  new ResizeObserver(() => fit(renderer, cam, canvas)).observe(canvas);
  fit(renderer, cam, canvas);
  const tmp = new THREE.Vector3();
  const CL = [new THREE.Vector3(-2.2, 0.6, 0.8), new THREE.Vector3(2.3, -0.4, 0.6), new THREE.Vector3(0.2, -1.5, 1.6)];

  let lastT = 0;
  renderer.setAnimationLoop((time) => {
    if (!active || document.hidden) return void (lastT = 0);
    const dt = Math.min((time - (lastT || time)) / 1000, 0.1);
    lastT = time;
    const k = (rate) => 1 - Math.exp(-rate * dt); // frame-rate independent easing
    if (!drag) {
      vx += (0.004 - vx) * 0.02;
      vy *= 0.95;
      cellGroup.rotation.y += vx;
      cellGroup.rotation.x = Math.max(-1.5, Math.min(1.8, cellGroup.rotation.x + vy));
    }
    const grow = (g) => {
      const k = (time - g.userData.born) / 450;
      const sz = 1.75 * (g.userData.size || 1);
      g.scale.setScalar(k <= 0 ? 0.001 : k >= 1 ? sz : Math.max(0.001, easeBack(k) * sz));
    };
    agHolder.children.forEach(grow);
    donorHolder.children.forEach((d) => d.children.slice(1).forEach(grow));

    // donor cells: arrive, then float freely or clump together
    const ms = mixState;
    const since = ms ? time - ms.t0 : 0;
    donorHolder.children.forEach((d, i) => {
      const u = d.userData;
      let target;
      if (ms && ms.bad && since > 2200) {
        target = tmp.copy(CL[i % 3]).add(new THREE.Vector3(Math.cos(i * 2.1) * 0.45, Math.sin(i * 1.7) * 0.4, Math.cos(i) * 0.3));
      } else {
        u.ang += 0.25 * dt;
        target = tmp.set(Math.cos(u.ang) * 3.1, Math.sin(u.ang * 2) * 1.2 + Math.sin(time * 0.001 + i) * 0.2, Math.sin(u.ang) * 1.6);
      }
      d.position.lerp(target, since < 1800 ? k(2.2) : k(3));
      d.rotation.x += u.spin;
      d.rotation.y += u.spin * 1.4;
    });
    if (ms && ms.bad && since > 2200 && !ms.attacked) ms.attacked = true;

    abHolder.children.forEach((y, i) => {
      const u = y.userData;
      const g = (time - u.born) / 500;
      y.scale.setScalar(g <= 0 ? 0.001 : g >= 1 ? u.base : Math.max(0.001, easeBack(g) * u.base));
      const attacking = ms && ms.bad && since > 1400 && u.kind === ms.bad && donorHolder.children.length;
      if (attacking) {
        // jump in between two donor cells and hold them together
        const a = donorHolder.children[i % donorHolder.children.length];
        const b = donorHolder.children[(i + 3) % donorHolder.children.length];
        tmp.copy(a.position).lerp(b.position, 0.5);
        y.position.lerp(tmp, k(4.8));
        y.rotation.z += 0.08;
      } else {
        u.ang += u.spd * 0.016;
        tmp.set(Math.cos(u.ang) * u.rad, u.h + Math.sin(time * 0.001 + u.ph) * 0.25, Math.sin(u.ang) * u.rad * 0.8);
        y.position.lerp(tmp, k(6));
        y.rotation.x += u.spin;
        y.rotation.y += u.spin * 1.3;
      }
    });
    renderer.render(scene, cam);
  });

  return {
    setType,
    pour,
    clearMix: () => {
      clearGroup(donorHolder);
      mixState = null;
    },
    setActive: (v) => (active = v),
  };
}
