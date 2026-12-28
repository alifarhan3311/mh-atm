import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { LEAF_POINTS } from '@/lib/leaf';
import { clamp01, lerp, smooth } from '@/lib/motion';
import { buildAtm, createNoteShower, disposeScene, runLoop } from './atm';

const FALL = ['#d5121e', '#e8431c', '#f08a1c', '#b80d1a', '#f3b229'];

/** One stop per chapter of the home page journey, in the same order as CHAPTERS in Journey.jsx. */
const STOPS = [
  { // Fall in Toronto
    az: 0.16, look: [0, 2.15, 0], dist: 13, lift: 0.5, side: 1, screen: 'welcome', card: 0, cash: 0, door: 0,
    top: '#5fb0e6', horizon: '#ffeccf', ground: '#c98a2e', lake: '#4f93bd', maple: null, canopy: 1, snow: 0,
    sun: '#ffdca6', sunI: 2.9, sky: 0.95, leaves: 1, flakes: 0, bills: 0, night: 0,
  },
  { // Winter
    az: 0.42, look: [0, 2.7, 0], dist: 5.6, lift: 0.25, side: 1, screen: 'welcome', card: 0, cash: 0, door: 0,
    top: '#5d9ccf', horizon: '#c9dff0', ground: '#eef5fb', lake: '#b4d3e8', maple: '#ffffff', canopy: 0, snow: 1,
    sun: '#ffffff', sunI: 1.9, sky: 1.25, leaves: 0, flakes: 1, bills: 0, night: 0,
  },
  { // Spring
    az: -0.34, look: [0.12, 2.36, 0.3], dist: 4.7, lift: 1.5, side: -1, screen: 'tap', card: 1, cash: 0, door: 0,
    top: '#72bfe8', horizon: '#dff1f5', ground: '#6fae45', lake: '#6fb6d6', maple: '#b4d35c', canopy: 0.85, snow: 0,
    sun: '#fff6df', sunI: 2.5, sky: 1.05, leaves: 0.4, flakes: 0, bills: 0, night: 0,
  },
  { // Summer evening
    az: 0.5, look: [0, 2.05, 0.4], dist: 5.6, lift: 0.4, side: 1, screen: 'approved', card: 0, cash: 1, door: 0,
    top: '#f0826b', horizon: '#ffd694', ground: '#5c9440', lake: '#f0a36c', maple: '#4f9a3e', canopy: 1.05, snow: 0,
    sun: '#ffc27a', sunI: 2.8, sky: 0.9, leaves: 0, flakes: 0, bills: 16, night: 0.12,
  },
  { // Northern night
    az: -0.4, look: [0, 1.75, 0], dist: 9, lift: 0.4, side: -1, screen: 'welcome', card: 0, cash: 0, door: 1,
    top: '#050f26', horizon: '#1d4a72', ground: '#a9c3e2', lake: '#5c86ad', maple: '#ffffff', canopy: 0, snow: 1,
    sun: '#9fc4ff', sunI: 1, sky: 0.6, leaves: 0, flakes: 0.45, bills: 0, night: 1,
  },
];
const COLORS = ['top', 'horizon', 'ground', 'lake', 'sun'];
const NUMBERS = ['az', 'dist', 'lift', 'side', 'card', 'cash', 'door', 'canopy', 'snow', 'sunI', 'sky', 'leaves', 'flakes', 'bills', 'night'];

/** Small seeded random so the landscape is the same on every visit. */
function seeded(seed) {
  let s = seed;
  return (a = 0, b = 1) => {
    s = (s * 16807) % 2147483647;
    return a + ((s - 1) / 2147483646) * (b - a);
  };
}

export function createSeasons({ canvas, container, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.fog = new THREE.Fog('#fff', 18, 130);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 240);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f99, 1.4);
  const sun = new THREE.DirectionalLight(0xffffff, 3);
  sun.position.set(-7, 11, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 40 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  const lamp = new THREE.PointLight(0xffd9b0, 0, 9, 1.6);
  lamp.position.set(0, 3.2, 2.2);
  scene.add(hemi, sun, lamp);

  const rnd = seeded(2007);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const color2 = new THREE.Color();
  const mat = (c, extra) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, envMapIntensity: 0.12, ...extra });

  /* Sky, stars and northern lights in a single dome */
  const skyUniforms = { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, night: { value: 0 }, time: { value: 0 } };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(150, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyUniforms,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        varying vec3 vDir; uniform vec3 top; uniform vec3 horizon; uniform float night; uniform float time;
        float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        void main(){
          vec3 d = normalize(vDir);
          vec3 c = mix(horizon, top, pow(clamp(d.y * 2.1, 0.0, 1.0), 0.75));
          if (night > 0.01) {
            float a = atan(d.x, -d.z);
            float glow = 0.0; vec3 tint = vec3(0.0);
            for (int i = 0; i < 3; i++) {
              float f = float(i);
              float base = 0.075 + f * 0.05 + 0.03 * sin(a * (2.2 + f) + time * 0.13 + f * 2.0) + 0.03 * noise(vec2(a * 3.0 + time * 0.1, f));
              float h = d.y - base;
              float band = smoothstep(0.0, 0.015, h) * exp(-h * 13.0);
              band *= 0.45 + 0.55 * noise(vec2(a * 34.0 + time * 0.5, f * 7.0));
              tint += band * mix(vec3(0.16, 0.95, 0.55), vec3(0.5, 0.25, 0.9), clamp(h * 4.0, 0.0, 1.0));
            }
            vec2 g = vec2(a * 70.0, d.y * 90.0);
            float s = step(0.992, hash(floor(g))) * smoothstep(0.5, 0.1, length(fract(g) - 0.5));
            c += night * night * (tint * 0.62 + s * 0.8 * smoothstep(0.05, 0.3, d.y));
          }
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })
  );
  dome.renderOrder = -1;
  scene.add(dome);

  /* Shore, lake and far hills */
  const groundMat = mat('#fff');
  const shoreShape = new THREE.Shape();
  for (let i = 0; i <= 80; i++) {
    const x = -60 + i * 1.5;
    shoreShape[i ? 'lineTo' : 'moveTo'](x, 13 + Math.sin(i * 0.35) * 1.2 + Math.sin(i * 0.9) * 0.5 + Math.abs(x) * 0.16);
  }
  shoreShape.lineTo(60, -40);
  shoreShape.lineTo(-60, -40);
  const shore = new THREE.Mesh(new THREE.ShapeGeometry(shoreShape, 8), groundMat);
  shore.rotation.x = -Math.PI / 2;
  shore.receiveShadow = true;
  scene.add(shore);
  const lakeMat = mat('#fff', { roughness: 0.35, metalness: 0.1 });
  const lake = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), lakeMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, -0.12, -100);
  scene.add(lake);
  const hillMat = mat('#fff');
  for (let i = 0; i < 9; i++) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), hillMat);
    const side = i % 2 ? 1 : -1;
    hill.position.set(side * rnd(26, 62), -1, -rnd(38, 66));
    hill.scale.set(rnd(12, 20), rnd(3, 6.5), 8);
    scene.add(hill);
  }

  /* Toronto across the water */
  const city = new THREE.Group();
  city.position.set(1, -0.1, -58);
  const cityMat = mat('#fff');
  const windows = document.createElement('canvas');
  windows.width = 64;
  windows.height = 128;
  const wctx = windows.getContext('2d');
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) if (rnd() > 0.45) { wctx.fillStyle = rnd() > 0.3 ? '#ffd890' : '#cfe4ff'; wctx.fillRect(x, y, 4, 4); }
  const windowMap = new THREE.CanvasTexture(windows);
  windowMap.colorSpace = THREE.SRGBColorSpace;
  cityMat.emissiveMap = windowMap;
  cityMat.emissive.set('#fff');
  for (let i = 0; i < 38; i++) {
    const x = -23 + i * 1.25 + rnd(-0.4, 0.4);
    const h = rnd(2.2, 5) + Math.max(0, 7 - Math.abs(x - 5) * 0.8) * rnd(0.6, 1.1);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(rnd(1.1, 1.9), h, 1.5), cityMat);
    tower.position.set(x, h / 2, rnd(-3, 2));
    city.add(tower);
  }
  const cnMat = mat('#fff');
  const cn = new THREE.Mesh(
    new THREE.LatheGeometry([[0, 0], [0.75, 0], [0.42, 3], [0.3, 10], [0.32, 11.6], [1.15, 12], [1.3, 12.35], [1.1, 12.8], [0.5, 13.1], [0.24, 13.3], [0.2, 15.4], [0.36, 15.5], [0.34, 15.8], [0.12, 16], [0.07, 18], [0.02, 20]].map(([x, y]) => new THREE.Vector2(x, y)), 24),
    cnMat
  );
  cn.position.set(-6.5, 0, 0);
  const cnRing = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.1, 8, 32), new THREE.MeshBasicMaterial({ color: 0xff3b3b, fog: false }));
  cnRing.rotation.x = Math.PI / 2;
  cnRing.position.set(-6.5, 12.35, 0);
  city.add(cn, cnRing);
  scene.add(city);

  /* Pines, each with a coat of snow that grows in */
  const pines = [];
  while (pines.length < 64) {
    const x = rnd(-34, 34);
    const z = rnd(-20, 5);
    const clear = Math.abs(x) < 7.5 + Math.max(0, -z) * 0.42 || z > Math.abs(x) * 0.4 - 1;
    if (!clear && z > -13 - Math.abs(x) * 0.15) pines.push({ x, z, s: rnd(0.75, 1.6), r: rnd(0, 6) });
  }
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.17, 1, 7), mat('#5b4334'), pines.length);
  const pineMat = mat('#1f5a4a', { flatShading: true });
  const snowMat = mat('#f7fbff', { flatShading: true });
  const LAYERS = [[1.25, 1.7, 1.35], [0.98, 1.5, 2.25], [0.66, 1.3, 3.1]];
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), pineMat, pines.length * 3);
  const caps = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 9), snowMat, pines.length * 3);
  cones.castShadow = true;
  pines.forEach((p, i) => {
    dummy.rotation.set(0, p.r, 0);
    dummy.position.set(p.x, 0.4 * p.s, p.z);
    dummy.scale.setScalar(p.s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    LAYERS.forEach(([r, h, y], l) => {
      dummy.position.set(p.x, y * p.s, p.z);
      dummy.scale.set(r * p.s, h * p.s, r * p.s);
      dummy.updateMatrix();
      cones.setMatrixAt(i * 3 + l, dummy.matrix);
    });
  });
  scene.add(trunks, cones, caps);

  /* Maples: branches, a low-poly crown and real maple leaves over it */
  const leafShape = new THREE.Shape(LEAF_POINTS.map(([x, y]) => new THREE.Vector2(x, y)));
  const leafGeometry = new THREE.ShapeGeometry(leafShape);
  const lp = leafGeometry.attributes.position;
  for (let i = 0; i < lp.count; i++) lp.setZ(i, Math.abs(lp.getX(i)) * 0.25);
  leafGeometry.computeVertexNormals();
  const bark = mat('#6b4d3c');
  const MAPLES = [[-6.6, -6.2, 1.3], [6.3, -5, 1.3], [-10.2, -1.6, 1.15], [11.2, -2.6, 1.2], [-13, -9, 1.5], [14.5, -10, 1.5], [4.4, -10.8, 0.95]];
  const blobs = [];
  const crown = [];
  // The two nearest trees are solid red; the rest mix the whole fall palette.
  MAPLES.forEach(([x, z, s], treeIndex) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    tree.scale.setScalar(s);
    const limb = (length, radius, y, tilt, turn) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.45, radius, length, 7).translate(0, length / 2, 0), bark);
      mesh.position.y = y;
      mesh.rotation.set(tilt, turn, 0, 'YXZ');
      mesh.castShadow = true;
      tree.add(mesh);
    };
    limb(2.9, 0.2, 0, 0, 0);
    for (let b = 0; b < 7; b++) limb(rnd(1, 1.8), 0.08, rnd(1.3, 2.7), rnd(0.5, 0.95), b * 0.9 + rnd(0, 0.5));
    scene.add(tree);
    const local = [[0, 3.6, 0, 1.35], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.05) * 1.05, rnd(2.5, 3.5), Math.sin(i * 1.05) * 1.05, rnd(0.75, 1.05)])];
    local.forEach(([lx, ly, lz, r]) => {
      const c = [x + lx * s, ly * s, z + lz * s];
      const pick = treeIndex < 2 ? [0, 3, 0, 1][Math.floor(rnd(0, 4))] : Math.floor(rnd(0, FALL.length));
      blobs.push({ c, r: r * s, pick, turn: rnd(0, 6) });
      for (let k = 0; k < 24; k++) {
        const u = rnd(-0.6, 1);
        const a = rnd(0, Math.PI * 2);
        const q = Math.sqrt(1 - u * u);
        const n = [q * Math.cos(a), u, q * Math.sin(a)];
        crown.push({ p: n.map((v, j) => c[j] + v * r * s * 1.02), n, s: rnd(0.16, 0.3) * s, spin: rnd(0, 6), pick: rnd() > (treeIndex < 2 ? 0.1 : 0.35) ? pick : Math.floor(rnd(0, FALL.length)) });
      }
    });
  });
  const blobMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat('#fff', { flatShading: true }), blobs.length);
  const crownMesh = new THREE.InstancedMesh(leafGeometry, mat('#fff', { side: THREE.DoubleSide }), crown.length);
  blobMesh.castShadow = true;
  blobMesh.frustumCulled = crownMesh.frustumCulled = false;
  scene.add(blobMesh, crownMesh);

  /* Leaves lying on the grass */
  const litter = new THREE.InstancedMesh(leafGeometry, mat('#fff', { side: THREE.DoubleSide }), 260);
  const litterAt = Array.from({ length: 260 }, () => ({ x: rnd(-11, 11), z: rnd(-9, 6), s: rnd(0.07, 0.15), r: rnd(0, 6) }));
  litterAt.forEach((_, i) => litter.setColorAt(i, color.set(FALL[i % FALL.length])));
  scene.add(litter);

  /* Falling leaves, or trillium petals in spring */
  const FALLING = 150;
  const falling = new THREE.InstancedMesh(leafGeometry, mat('#fff', { side: THREE.DoubleSide }), FALLING);
  falling.frustumCulled = false;
  const drops = Array.from({ length: FALLING }, () => ({ x: rnd(-9, 9), y: rnd(0, 9), z: rnd(-7, 7), v: rnd(0.45, 0.95), p: rnd(0, 6), s: rnd(0.08, 0.17) }));
  scene.add(falling);

  /* Snow */
  const FLAKES = 1100;
  const flakePos = new Float32Array(FLAKES * 3).map((_, i) => (i % 3 === 1 ? rnd(0, 11) : rnd(-11, 11)));
  const flakeGeo = new THREE.BufferGeometry();
  flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePos, 3));
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const dctx = dot.getContext('2d');
  const grad = dctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0.3, '#fff');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  dctx.fillStyle = grad;
  dctx.fillRect(0, 0, 32, 32);
  const flakeMat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.085, transparent: true, depthWrite: false, fog: false });
  const flakes = new THREE.Points(flakeGeo, flakeMat);
  flakes.frustumCulled = false;
  scene.add(flakes);

  /* Red canoe pulled up on the shore */
  const canoe = new THREE.Group();
  const hull = new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const hp = hull.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    hp.setXYZ(i, x * 1.75, hp.getY(i) * 0.36 + Math.abs(x) ** 3 * 0.26, hp.getZ(i) * 0.38);
  }
  hull.computeVertexNormals();
  const hullMesh = new THREE.Mesh(hull, mat('#d5121e', { side: THREE.DoubleSide, roughness: 0.4 }));
  hullMesh.castShadow = true;
  canoe.add(hullMesh);
  for (const x of [-0.7, 0.7]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.62), mat('#d9b27c'));
    seat.position.set(x, -0.03, 0);
    canoe.add(seat);
  }
  canoe.position.set(-3.3, 0.33, -4.4);
  canoe.rotation.set(0.12, 0.5, 0);
  scene.add(canoe);

  /* The machine on a stone slab */
  const atm = buildAtm();
  const slabMat = mat('#c4c9d0');
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.14, 48), slabMat);
  slab.position.y = 0.05;
  slab.receiveShadow = true;
  const stand = new THREE.Group();
  stand.position.y = 0.12;
  stand.add(atm.root);
  scene.add(slab, stand);
  const shower = createNoteShower(scene, atm.note, 130);

  /* ---- State ---- */
  const live = { look: new THREE.Vector3(...STOPS[0].look) };
  NUMBERS.forEach((k) => { live[k] = STOPS[0][k]; });
  COLORS.forEach((k) => { live[k] = new THREE.Color(STOPS[0][k]); });
  const mapleMix = { fall: 1, color: new THREE.Color('#ffffff') };
  const goalLook = new THREE.Vector3();
  const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  const demo = { card: 0, cash: 0, ping: 0, screen: null };
  const intro = { t: reduced ? 1 : 0 };
  let progress = 0;
  let time = 0;
  let narrow = false;
  let size = [1, 1];
  let foliageKey = '';

  const paintFoliage = () => {
    const key = `${live.canopy.toFixed(3)}|${live.snow.toFixed(3)}|${mapleMix.fall.toFixed(3)}|${mapleMix.color.getHexString()}`;
    if (key === foliageKey) return;
    foliageKey = key;
    const shade = (pick, k) => {
      color.set(FALL[pick]);
      color2.copy(mapleMix.color).multiplyScalar(0.82 + ((pick * 7 + k) % 5) * 0.08);
      return color2.lerp(color, mapleMix.fall);
    };
    blobs.forEach((b, i) => {
      dummy.position.set(...b.c);
      dummy.rotation.set(b.turn, b.turn * 2, 0);
      dummy.scale.setScalar(Math.max(0.0001, b.r * live.canopy * 0.94));
      dummy.updateMatrix();
      blobMesh.setMatrixAt(i, dummy.matrix);
      blobMesh.setColorAt(i, shade(b.pick, i));
    });
    crown.forEach((l, i) => {
      dummy.position.set(...l.p);
      dummy.lookAt(l.p[0] + l.n[0], l.p[1] + l.n[1], l.p[2] + l.n[2]);
      dummy.rotateZ(l.spin);
      dummy.rotateX(0.35);
      dummy.scale.setScalar(Math.max(0.0001, l.s * live.canopy));
      dummy.updateMatrix();
      crownMesh.setMatrixAt(i, dummy.matrix);
      crownMesh.setColorAt(i, shade(l.pick, i + 2));
    });
    pines.forEach((p, i) => LAYERS.forEach(([r, h, y], l) => {
      const s = p.s * live.snow;
      dummy.rotation.set(0, p.r + 0.2, 0);
      dummy.position.set(p.x, (y + 0.22) * p.s, p.z);
      dummy.scale.set(Math.max(0.0001, r * 0.86 * s), Math.max(0.0001, h * 0.82 * s), Math.max(0.0001, r * 0.86 * s));
      dummy.updateMatrix();
      caps.setMatrixAt(i * 3 + l, dummy.matrix);
    }));
    litterAt.forEach((l, i) => {
      dummy.position.set(l.x, 0.015 + (i % 5) * 0.004, l.z);
      dummy.rotation.set(-Math.PI / 2, 0, l.r);
      dummy.scale.setScalar(Math.max(0.0001, l.s * mapleMix.fall * clamp01(live.canopy)));
      dummy.updateMatrix();
      litter.setMatrixAt(i, dummy.matrix);
    });
    for (const m of [blobMesh, crownMesh, caps, litter]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    for (let i = 0; i < FALLING; i++) falling.setColorAt(i, color.set(FALL[i % 5]).lerp(color2.set('#ffffff'), 1 - mapleMix.fall));
    falling.instanceColor.needsUpdate = true;
  };

  const frame = (dt) => {
    time += dt;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
    const at = clamp01(progress) * (STOPS.length - 1);
    const i = Math.min(STOPS.length - 2, Math.floor(at));
    // Rest at each stop, travel through the middle of the segment.
    const t = smooth(clamp01((at - i - 0.18) / 0.64));
    const a = STOPS[i];
    const b = STOPS[i + 1];
    NUMBERS.forEach((n) => { live[n] = lerp(live[n], lerp(a[n], b[n], t), k); });
    COLORS.forEach((c) => { live[c].lerp(color.set(a[c]).lerp(color2.set(b[c]), t), k); });
    live.look.lerp(goalLook.set(...a.look.map((v, j) => lerp(v, b.look[j], t))), k);
    mapleMix.fall = lerp(mapleMix.fall, lerp(a.maple ? 0 : 1, b.maple ? 0 : 1, t), k);
    if (mapleMix.fall < 0.999) mapleMix.color.lerp(color.set(a.maple ?? b.maple).lerp(color2.set(b.maple ?? a.maple), t), k);
    atm.setScreen(demo.screen ?? (t > 0.5 ? b : a).screen);
    paintFoliage();

    skyUniforms.top.value.copy(live.top);
    skyUniforms.horizon.value.copy(live.horizon);
    skyUniforms.night.value = live.night;
    skyUniforms.time.value = time;
    scene.fog.color.copy(live.horizon);
    groundMat.color.copy(live.ground);
    lakeMat.color.copy(live.lake);
    hillMat.color.copy(live.ground).lerp(color.set('#2f5e58'), 0.45 * (1 - live.snow)).lerp(live.horizon, 0.3);
    cityMat.color.set('#5d7896').lerp(live.horizon, 0.25);
    cityMat.emissiveIntensity = live.night * 1.5;
    cnMat.color.set('#c9d3de').lerp(live.horizon, 0.2);
    cnRing.material.color.set('#c43a3a').lerp(color.set('#ff2f3f'), live.night);
    pineMat.color.set('#1f5a4a').lerp(color.set('#17384a'), live.night);
    snowMat.color.set('#f7fbff');
    slabMat.color.set('#c4c9d0').lerp(color.set('#f2f7fc'), live.snow * 0.8);
    sun.color.copy(live.sun);
    sun.intensity = live.sunI;
    hemi.color.copy(live.top).lerp(color.set('#fff'), 0.55);
    hemi.groundColor.copy(live.ground);
    hemi.intensity = live.sky;
    scene.environmentIntensity = lerp(0.6, 0.3, live.night);
    lamp.intensity = live.night * 22;

    drops.forEach((d, n) => {
      d.y -= d.v * dt;
      if (d.y < 0) d.y = 8 + (n % 7) * 0.2;
      const show = n / FALLING < live.leaves ? 1 : 0;
      dummy.position.set(d.x + Math.sin(time * 0.8 + d.p) * 0.7, d.y, d.z + Math.cos(time * 0.6 + d.p) * 0.4);
      dummy.rotation.set(time * d.v * 1.4 + d.p, time * 0.7 + d.p, Math.sin(time + d.p));
      dummy.scale.setScalar(Math.max(0.0001, d.s * show * lerp(0.42, 1, mapleMix.fall) * clamp01(d.y * 2)));
      dummy.updateMatrix();
      falling.setMatrixAt(n, dummy.matrix);
    });
    falling.instanceMatrix.needsUpdate = true;

    flakes.visible = live.flakes > 0.02;
    if (flakes.visible) {
      flakeMat.opacity = clamp01(live.flakes);
      flakeMat.size = lerp(0.05, 0.085, live.flakes);
      for (let n = 0; n < FLAKES; n++) {
        const y = flakePos[n * 3 + 1] - dt * (0.7 + (n % 9) * 0.09);
        flakePos[n * 3 + 1] = y < 0 ? 11 : y;
        flakePos[n * 3] += Math.sin(time + n) * 0.004;
      }
      flakeGeo.attributes.position.needsUpdate = true;
    }

    // The machine drops in, lands hard and settles.
    const fall = clamp01(intro.t / 0.4);
    const after = Math.max(0, intro.t - 0.4) * 3;
    atm.root.position.y = 9 * (1 - fall * fall);
    const squash = fall < 1 || reduced ? 0 : Math.exp(-after * 5) * Math.cos(after * 16) * 0.1;
    atm.root.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
    const shake = fall < 1 || reduced ? 0 : Math.exp(-after * 5) * 0.08;

    pointer.cx = lerp(pointer.cx, pointer.x, k * 0.5);
    pointer.cy = lerp(pointer.cy, pointer.y, k * 0.5);
    const loop = live.card > 0.85 ? (time * 0.9) % 1 : demo.ping;
    atm.pose({ card: Math.max(live.card, demo.card), cash: Math.max(live.cash, demo.cash), door: live.door, ping: loop }, time);
    if (!reduced) shower.update(dt, live.bills * (narrow ? 0.6 : 1));

    const az = live.az + pointer.cx * 0.07;
    const d = live.dist * (narrow ? 1.62 : Math.max(1, 1.5 / camera.aspect));
    camera.position.set(
      live.look.x + Math.sin(az) * d + Math.sin(time * 71) * shake,
      Math.max(0.5, live.look.y + live.lift - pointer.cy * 0.2 + Math.cos(time * 83) * shake),
      live.look.z + Math.cos(az) * d
    );
    camera.lookAt(live.look);
    // Copy sits beside the machine on wide screens and below it on phones.
    camera.setViewOffset(...size, narrow ? 0 : -live.side * size[0] * 0.2, narrow ? size[1] * 0.2 : 0, ...size);
    dome.position.copy(camera.position);
    renderer.render(scene, camera);
  };

  const onPointer = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (!reduced) window.addEventListener('pointermove', onPointer, { passive: true });

  const runner = runLoop({
    container, renderer, reduced, onFrame: frame,
    onResize: (w, h) => {
      size = [w, h];
      camera.aspect = w / h;
      narrow = camera.aspect < 0.95;
      camera.updateProjectionMatrix();
    },
  });

  let disposed = false;
  document.fonts?.ready.then(() => {
    if (disposed) return;
    atm.redraw();
    runner.invalidate();
  });
  const introTween = reduced ? null : gsap.to(intro, { t: 1.4, duration: 1.7, delay: 1.1, ease: 'none' });
  let demoTween;

  return {
    setProgress(next) {
      progress = next;
      runner.invalidate();
    },
    tap() {
      if (reduced) return;
      demoTween?.kill();
      Object.assign(demo, { card: 0, cash: 0, ping: 0, screen: 'tap' });
      demoTween = gsap.timeline()
        .to(demo, { card: 1, duration: 0.7, ease: 'power2.out' })
        .fromTo(demo, { ping: 0.001 }, { ping: 1, duration: 0.6, ease: 'none' })
        .call(() => { demo.screen = 'approved'; shower.burst(60); }, undefined, '<0.15')
        .to(demo, { cash: 1, duration: 0.8, ease: 'power2.out' }, '<0.1')
        .to(demo, { card: 0, duration: 0.6, ease: 'power2.in' }, '<0.3')
        .to(demo, { cash: 0, duration: 0.6, ease: 'power2.in' }, '+=1.4')
        .call(() => { demo.screen = null; demo.ping = 0; });
    },
    dispose() {
      disposed = true;
      introTween?.kill();
      demoTween?.kill();
      runner.stop();
      window.removeEventListener('pointermove', onPointer);
      disposeScene(scene, renderer);
    },
  };
}
