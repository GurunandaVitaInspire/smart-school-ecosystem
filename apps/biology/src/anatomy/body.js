// Procedural hologram body, skeleton and blood vessels. Units are metres; the person faces +Z.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const UP = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Places a geometry so it runs from point a to point b (geometry built along +Y). */
function between(geo, a, b) {
  const dir = b.clone().sub(a);
  const m = new THREE.Matrix4().compose(
    a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
    new THREE.Vector3(1, 1, 1)
  );
  geo.applyMatrix4(m);
  return geo;
}
const capsule = (a, b, r, seg = 14) => between(new THREE.CapsuleGeometry(r, a.distanceTo(b), 6, seg), a, b);
const rod = (a, b, r1, r2 = r1, seg = 8) => between(new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), seg, 1), a, b);
const at = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => geo.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion(), V(sx, sy, sz)));
const clean = (g) => {
  // mergeGeometries needs identical attribute sets
  const n = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
  if (!n.attributes.uv) n.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((n.attributes.position.count) * 2), 2));
  return n;
};

/* ---------------- Hologram skin ---------------- */
export function holoMaterial(color = 0x1c1b18) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uScan: { value: -1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        vec4 wp = modelMatrix * vec4(position,1.0);
        vY = wp.y;
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime; uniform float uOpacity; uniform float uScan;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        f = pow(f, 1.7);
        float hatch = smoothstep(0.55, 0.6, fract(vY * 140.0)) * 0.05 * (1.0 - f);
        float scan = smoothstep(0.045, 0.0, abs(vY - uScan));
        vec3 porcelain = vec3(0.93, 0.89, 0.80);
        vec3 c = mix(porcelain, uColor, clamp(f * 1.15, 0.0, 1.0));
        c = mix(c, vec3(0.95, 0.27, 0.24), scan);
        float a = (0.16 + f * 0.78 + hatch + scan * 0.6) * uOpacity;
        gl_FragColor = vec4(c, a);
      }`,
  });
}

export function buildSkin() {
  const parts = [];
  // head + neck
  parts.push(at(new THREE.SphereGeometry(1, 28, 20), 0, 1.635, 0.005, 0.083, 0.108, 0.098));
  parts.push(rod(V(0, 1.47, -0.005), V(0, 1.57, 0.0), 0.046, 0.043, 16));
  // torso as a lathe, squashed front-to-back
  const prof = [
    [0.0, 0.84], [0.11, 0.845], [0.155, 0.88], [0.168, 0.94], [0.155, 1.0], [0.135, 1.07], [0.138, 1.14],
    [0.152, 1.23], [0.163, 1.32], [0.178, 1.4], [0.182, 1.44], [0.15, 1.475], [0.09, 1.495], [0.05, 1.505], [0.0, 1.51],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const torso = new THREE.LatheGeometry(prof, 40);
  torso.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.62));
  parts.push(torso);
  // arms (relaxed A-pose) and hands
  for (const s of [-1, 1]) {
    const sh = V(s * 0.19, 1.42, -0.005), el = V(s * 0.245, 1.14, -0.02), wr = V(s * 0.275, 0.9, 0.03);
    parts.push(at(new THREE.SphereGeometry(0.052, 16, 12), sh.x, sh.y, sh.z));
    parts.push(capsule(sh, el, 0.042));
    parts.push(capsule(el, wr, 0.033));
    parts.push(at(new THREE.SphereGeometry(1, 14, 10), s * 0.282, 0.83, 0.035, 0.03, 0.065, 0.016));
    // legs and feet
    const hip = V(s * 0.088, 0.88, 0), kn = V(s * 0.098, 0.48, 0.012), an = V(s * 0.1, 0.08, -0.01);
    parts.push(capsule(hip, kn, 0.068));
    parts.push(capsule(kn, an, 0.046));
    parts.push(at(new THREE.SphereGeometry(1, 14, 10), s * 0.1, 0.035, 0.05, 0.042, 0.03, 0.11));
  }
  const geo = mergeGeometries(parts.map(clean));
  const mesh = new THREE.Mesh(geo, holoMaterial());
  mesh.renderOrder = 10;
  mesh.name = 'skin';
  return mesh;
}

/* ---------------- Skeleton ---------------- */
export function buildSkeleton() {
  const g = [];
  // skull + jaw
  g.push(at(new THREE.SphereGeometry(1, 24, 18), 0, 1.65, -0.005, 0.071, 0.085, 0.086));
  const jaw = new THREE.CatmullRomCurve3([V(-0.058, 1.6, -0.02), V(-0.048, 1.55, 0.04), V(0, 1.535, 0.075), V(0.048, 1.55, 0.04), V(0.058, 1.6, -0.02)]);
  g.push(new THREE.TubeGeometry(jaw, 24, 0.011, 6));
  // spine
  const zS = (y) => -0.058 + 0.016 * Math.sin((y - 0.9) * 5.5);
  for (let y = 0.9; y <= 1.57; y += 0.026) {
    g.push(at(new THREE.CylinderGeometry(0.017, 0.017, 0.017, 10), 0, y, zS(y)));
    g.push(at(new THREE.BoxGeometry(0.008, 0.012, 0.026), 0, y - 0.004, zS(y) - 0.02));
  }
  // ribs
  const RX = [0.06, 0.088, 0.108, 0.122, 0.132, 0.139, 0.143, 0.145, 0.144, 0.14, 0.132, 0.122];
  for (let i = 0; i < 12; i++) {
    const y0 = 1.445 - i * 0.027, rx = RX[i], rz = Math.min(0.088, rx * 0.58 + 0.012);
    const tMax = i < 7 ? 1 : i < 10 ? 0.9 : 0.6;
    for (const s of [-1, 1]) {
      const pts = [];
      for (let k = 0; k <= 12; k++) {
        const th = (k / 12) * Math.PI * tMax;
        const x = s * Math.max(0.014, rx * Math.sin(th) * (k === 12 && tMax === 1 ? 0 : 1));
        const z = -0.004 - rz * Math.cos(th) * 0.92;
        const y = y0 - 0.075 * Math.pow(th / Math.PI, 1.4);
        pts.push(V(x, y, z));
      }
      g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 26, 0.0048, 5));
    }
  }
  g.push(at(new THREE.BoxGeometry(0.024, 0.17, 0.01), 0, 1.34, 0.082));
  // collar bones
  for (const s of [-1, 1]) {
    const cl = new THREE.CatmullRomCurve3([V(s * 0.016, 1.452, 0.078), V(s * 0.09, 1.462, 0.06), V(s * 0.17, 1.455, 0.005)]);
    g.push(new THREE.TubeGeometry(cl, 12, 0.007, 6));
  }
  // pelvis
  const pel = new THREE.TorusGeometry(0.105, 0.02, 8, 28);
  pel.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.3));
  pel.applyMatrix4(new THREE.Matrix4().makeScale(1, 1, 0.66));
  pel.translate(0, 0.9, -0.005);
  g.push(pel);
  // limbs
  for (const s of [-1, 1]) {
    const sh = V(s * 0.19, 1.425, -0.005), el = V(s * 0.245, 1.14, -0.02), wr = V(s * 0.275, 0.9, 0.03);
    g.push(rod(sh, el, 0.012, 0.014), rod(el, wr, 0.009, 0.011));
    g.push(at(new THREE.SphereGeometry(0.02, 10, 8), sh.x, sh.y, sh.z), at(new THREE.SphereGeometry(0.016, 10, 8), el.x, el.y, el.z));
    const hip = V(s * 0.088, 0.89, 0), kn = V(s * 0.098, 0.48, 0.012), an = V(s * 0.1, 0.08, -0.01);
    g.push(rod(hip, kn, 0.016, 0.02), rod(kn, an, 0.013, 0.016));
    g.push(at(new THREE.SphereGeometry(0.025, 10, 8), hip.x, hip.y, hip.z), at(new THREE.SphereGeometry(0.021, 10, 8), kn.x, kn.y, kn.z + 0.01));
  }
  const geo = mergeGeometries(g.map(clean));
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd8c9a8,
    roughness: 0.8,
    emissive: 0x000000,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'skeleton';
  mesh.renderOrder = 5;
  return mesh;
}

/* ---------------- Blood vessels ---------------- */
function flowMaterial(color, len, speed) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uLen: { value: len },
      uSpeed: { value: speed },
      uOpacity: { value: 1 },
      uBoost: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position,1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime; uniform float uLen; uniform float uSpeed; uniform float uOpacity; uniform float uBoost;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float f = abs(dot(normalize(vN), normalize(vV)));
        float p = fract(vUv.x * uLen * 22.0 - uTime * uSpeed);
        float pulse = smoothstep(0.0, 0.2, p) * smoothstep(0.75, 0.2, p);
        vec3 c = mix(uColor * (0.75 + 0.25 * f), vec3(1.0, 0.86, 0.78), pulse * 0.45 + uBoost * 0.25);
        gl_FragColor = vec4(c, (0.72 + 0.28 * pulse) * uOpacity);
      }`,
  });
}

const RED = 0xe0382f, BLUE = 0x2e4a7a, PURPLE = 0x7a4fb0;
// type: a = artery (red), v = vein (blue), p = pulmonary artery (blue-violet), q = pulmonary vein (red)
// organs: which organ focus keeps this vessel bright
const VESSELS = [
  { id: 'aorta', type: 'a', r: 0.0085, organs: ['heart', 'liver', 'kidney'], pts: [[0.03, 1.3, 0.05], [0.035, 1.37, 0.04], [0.02, 1.405, 0.0], [0.006, 1.38, -0.045], [0.006, 1.28, -0.052], [0.007, 1.12, -0.05], [0.008, 0.98, -0.04], [0.006, 0.93, -0.025]] },
  { id: 'iliacL', type: 'a', r: 0.0055, organs: [], pts: [[0.006, 0.93, -0.025], [0.05, 0.88, -0.005], [0.09, 0.8, 0.01], [0.1, 0.5, 0.02], [0.1, 0.1, 0.0]] },
  { id: 'iliacR', type: 'a', r: 0.0055, organs: [], pts: [[0.006, 0.93, -0.025], [-0.05, 0.88, -0.005], [-0.09, 0.8, 0.01], [-0.1, 0.5, 0.02], [-0.1, 0.1, 0.0]] },
  { id: 'carotidL', type: 'a', r: 0.004, organs: [], pts: [[0.02, 1.405, 0.0], [0.025, 1.47, 0.012], [0.032, 1.56, 0.02], [0.03, 1.66, 0.0]] },
  { id: 'carotidR', type: 'a', r: 0.004, organs: [], pts: [[0.012, 1.4, 0.01], [-0.022, 1.47, 0.012], [-0.03, 1.56, 0.02], [-0.03, 1.66, 0.0]] },
  { id: 'armL', type: 'a', r: 0.0042, organs: [], pts: [[0.03, 1.4, -0.01], [0.1, 1.43, -0.01], [0.19, 1.41, -0.005], [0.24, 1.15, -0.01], [0.27, 0.92, 0.035]] },
  { id: 'armR', type: 'a', r: 0.0042, organs: [], pts: [[0.012, 1.4, 0.005], [-0.1, 1.43, -0.01], [-0.19, 1.41, -0.005], [-0.24, 1.15, -0.01], [-0.27, 0.92, 0.035]] },
  { id: 'renalAL', type: 'a', r: 0.0045, organs: ['kidney'], pts: [[0.007, 1.04, -0.048], [0.03, 1.035, -0.05], [0.052, 1.03, -0.05]] },
  { id: 'renalAR', type: 'a', r: 0.0045, organs: ['kidney'], pts: [[0.007, 1.03, -0.048], [-0.03, 1.02, -0.05], [-0.05, 1.01, -0.05]] },
  { id: 'hepaticA', type: 'a', r: 0.0042, organs: ['liver'], pts: [[0.007, 1.1, -0.048], [-0.005, 1.1, -0.02], [-0.03, 1.105, 0.0]] },
  { id: 'ivc', type: 'v', r: 0.0085, organs: ['heart', 'liver', 'kidney'], pts: [[-0.02, 0.93, -0.02], [-0.024, 1.0, -0.035], [-0.026, 1.1, -0.03], [-0.022, 1.18, -0.005], [-0.012, 1.245, 0.025]] },
  { id: 'svc', type: 'v', r: 0.0075, organs: ['heart'], pts: [[-0.035, 1.64, 0.0], [-0.035, 1.53, 0.012], [-0.025, 1.42, 0.02], [-0.012, 1.31, 0.035]] },
  { id: 'veinLegL', type: 'v', r: 0.005, organs: [], pts: [[0.085, 0.1, -0.012], [0.085, 0.5, 0.0], [0.075, 0.8, -0.005], [0.03, 0.89, -0.015], [-0.02, 0.93, -0.02]] },
  { id: 'veinLegR', type: 'v', r: 0.005, organs: [], pts: [[-0.085, 0.1, -0.012], [-0.085, 0.5, 0.0], [-0.075, 0.8, -0.005], [-0.04, 0.89, -0.015], [-0.02, 0.93, -0.02]] },
  { id: 'veinArmL', type: 'v', r: 0.0038, organs: [], pts: [[0.26, 0.92, 0.02], [0.23, 1.15, -0.03], [0.18, 1.4, -0.02], [0.06, 1.42, 0.0], [-0.025, 1.42, 0.02]] },
  { id: 'veinArmR', type: 'v', r: 0.0038, organs: [], pts: [[-0.26, 0.92, 0.02], [-0.23, 1.15, -0.03], [-0.18, 1.4, -0.02], [-0.08, 1.42, 0.0], [-0.025, 1.42, 0.02]] },
  { id: 'renalVL', type: 'v', r: 0.0045, organs: ['kidney'], pts: [[0.052, 1.018, -0.04], [0.02, 1.02, -0.035], [-0.024, 1.02, -0.034]] },
  { id: 'renalVR', type: 'v', r: 0.0045, organs: ['kidney'], pts: [[-0.05, 1.0, -0.04], [-0.035, 1.005, -0.036], [-0.025, 1.01, -0.034]] },
  { id: 'hepaticV', type: 'v', r: 0.0045, organs: ['liver'], pts: [[-0.05, 1.14, 0.01], [-0.035, 1.16, -0.005], [-0.022, 1.18, -0.005]] },
  { id: 'portal', type: 'p', r: 0.0045, organs: ['liver'], pts: [[0.03, 0.98, 0.04], [0.0, 1.03, 0.035], [-0.02, 1.07, 0.03], [-0.03, 1.1, 0.02]] },
  { id: 'pulmAL', type: 'p', r: 0.006, organs: ['heart', 'lung'], pts: [[0.012, 1.31, 0.05], [0.02, 1.35, 0.03], [0.05, 1.355, 0.005], [0.075, 1.34, -0.005]] },
  { id: 'pulmAR', type: 'p', r: 0.006, organs: ['heart', 'lung'], pts: [[0.012, 1.31, 0.05], [0.0, 1.35, 0.03], [-0.045, 1.355, 0.0], [-0.075, 1.34, -0.005]] },
  { id: 'pulmVL', type: 'q', r: 0.005, organs: ['heart', 'lung'], pts: [[0.075, 1.29, -0.01], [0.05, 1.285, 0.0], [0.03, 1.28, 0.02]] },
  { id: 'pulmVR', type: 'q', r: 0.005, organs: ['heart', 'lung'], pts: [[-0.075, 1.29, -0.01], [-0.04, 1.285, 0.0], [0.01, 1.28, 0.02]] },
];

export function buildVessels() {
  const group = new THREE.Group();
  group.name = 'vessels';
  const list = [];
  for (const v of VESSELS) {
    const curve = new THREE.CatmullRomCurve3(v.pts.map((p) => V(...p)));
    const len = curve.getLength();
    const color = v.type === 'a' || v.type === 'q' ? RED : v.type === 'v' ? BLUE : PURPLE;
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, Math.round(len * 160)), v.r, 8), flowMaterial(color, len, 1.6));
    mesh.renderOrder = 8;
    mesh.userData = { ...v, curve };
    group.add(mesh);
    list.push(mesh);
  }
  return { group, list };
}

/* ---------------- Journey routes (blood-cell rider) ---------------- */
const ROUTES = {
  'start>heart': [[0.0, 1.6, 0.4], [0.02, 1.42, 0.15], [-0.03, 1.45, 0.02], [-0.025, 1.36, 0.025], [-0.008, 1.29, 0.04]],
  'heart>liver': [[0.028, 1.3, 0.05], [0.035, 1.37, 0.04], [0.02, 1.405, 0.0], [0.006, 1.38, -0.045], [0.006, 1.24, -0.052], [0.007, 1.105, -0.05], [-0.01, 1.1, -0.02], [-0.04, 1.105, 0.01]],
  'liver>kidney': [[-0.04, 1.105, 0.01], [-0.01, 1.1, -0.02], [0.007, 1.06, -0.05], [0.007, 1.035, -0.05], [0.03, 1.035, -0.05], [0.052, 1.03, -0.05]],
  'kidney>lung': [[0.052, 1.018, -0.04], [0.0, 1.02, -0.035], [-0.024, 1.02, -0.034], [-0.026, 1.1, -0.03], [-0.022, 1.18, -0.005], [-0.012, 1.245, 0.025], [0.005, 1.29, 0.05], [0.02, 1.35, 0.03], [0.05, 1.355, 0.005], [0.075, 1.34, -0.005]],
};
export const route = (key) => new THREE.CatmullRomCurve3(ROUTES[key].map((p) => V(...p)));

/** A tiny glowing red blood cell that rides along the routes. */
export function buildRider() {
  const H = (r) => {
    r = Math.min(Math.max(r, 0), 1);
    const q = r * r;
    return (1.25 * 0.5 * Math.sqrt(Math.max(0, 1 - q)) * (0.81 + 7.83 * q - 4.39 * q * q)) / 3.91;
  };
  const pts = [];
  const N = 20;
  for (let i = 0; i <= N; i++) {
    const r = Math.max(0.001, Math.sin((i / N) * Math.PI * 0.5));
    pts.push(new THREE.Vector2(r, -H(r)));
  }
  for (let i = N - 1; i >= 0; i--) {
    const r = Math.max(0.001, Math.sin((i / N) * Math.PI * 0.5));
    pts.push(new THREE.Vector2(r, H(r)));
  }
  const g = new THREE.Group();
  const cell = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 32),
    new THREE.MeshStandardMaterial({ color: 0xf2453d, emissive: 0x5a0d0a, emissiveIntensity: 0.4, roughness: 0.45 })
  );
  cell.scale.setScalar(0.011);
  g.add(cell);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('242,69,61'), depthWrite: false, transparent: true, opacity: 0.55 }));
  glow.scale.setScalar(0.07);
  g.add(glow);
  g.visible = false;
  g.userData.cell = cell;
  return g;
}

export function glowTexture(rgb = '120,240,255') {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, `rgba(${rgb},1)`);
  gr.addColorStop(0.3, `rgba(${rgb},.45)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------- Floor ring + floating particles ---------------- */
export function buildFloor() {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(28,27,24,.28)');
  gr.addColorStop(0.45, 'rgba(28,27,24,.08)');
  gr.addColorStop(1, 'rgba(28,27,24,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  g.add(disc);
  for (const [r, o] of [[0.32, 0.4], [0.48, 0.22], [0.66, 0.12]]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.004, 96),
      new THREE.MeshBasicMaterial({ color: 0x1c1b18, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    g.add(ring);
  }
  g.userData.rings = g.children.slice(1);
  return g;
}

export function buildParticles(n = 260) {
  const pos = new Float32Array(n * 3);
  const speed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 0.25 + Math.random() * 1.4;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.random() * 2.2;
    pos[i * 3 + 2] = Math.sin(a) * r;
    speed[i] = 0.02 + Math.random() * 0.06;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 0.014, map: glowTexture('28,27,24'), transparent: true, depthWrite: false, opacity: 0.4 })
  );
  pts.userData.speed = speed;
  pts.userData.update = (dt) => {
    const p = geo.attributes.position.array;
    for (let i = 0; i < n; i++) {
      p[i * 3 + 1] += speed[i] * dt;
      if (p[i * 3 + 1] > 2.2) p[i * 3 + 1] = 0;
    }
    geo.attributes.position.needsUpdate = true;
  };
  return pts;
}
