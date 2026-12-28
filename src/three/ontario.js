import * as THREE from 'three';
import { canvasTexture, disposeScene, runLoop } from './atm';

/** Simplified Ontario boundary as [longitude, latitude]. */
const ONTARIO = [
  [-95.15, 49.4], [-95.15, 52.85], [-92, 54.6], [-88.95, 56.85], [-87.6, 56.05], [-85, 55.3], [-82.3, 55.15],
  [-82.2, 53], [-81.5, 52.1], [-80, 51.2], [-79.52, 51.45], [-79.52, 47.55], [-78.9, 46.35], [-77.5, 46.2],
  [-76.3, 45.5], [-74.5, 45.55], [-74.6, 45.05], [-76.3, 44.2], [-77.9, 43.95], [-79.2, 43.75], [-79.8, 43.3],
  [-79.05, 43.25], [-78.95, 42.87], [-80.5, 42.6], [-82.5, 41.95], [-83.1, 42.2], [-82.45, 43], [-81.7, 43.6],
  [-81.5, 45.2], [-80.6, 44.5], [-79.9, 44.75], [-80.4, 45.6], [-81.6, 46.1], [-83.5, 46.25], [-84.4, 46.5],
  [-84.8, 47.5], [-85.1, 47.95], [-86.5, 48.7], [-88.3, 48.6], [-89.5, 48], [-91.5, 48.1], [-93.4, 48.6], [-94.6, 48.75],
];
const PINS = {
  timmins: { at: [-81.33, 48.48], name: 'Timmins', height: 1.5, align: 0.5 },
  scarborough: { at: [-79.15, 43.85], name: 'Scarborough', height: 2, align: -0.08 },
  mississauga: { at: [-79.75, 43.62], name: 'Mississauga', height: 1.1, align: 1.08 },
};
const project = ([lon, lat]) => new THREE.Vector2((lon + 85) * 0.42, (lat - 49.2) * 0.64);

/** Contour lines stepping in from the border, like a canoe-route map. */
function contours(outline) {
  const span = 12;
  const { texture } = canvasTexture(1024, 1024, (ctx) => {
    ctx.fillStyle = '#d5121e';
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    outline.forEach((p) => ctx.lineTo((p.x / span + 0.5) * 1024, (0.5 - p.y / span) * 1024));
    ctx.closePath();
    // Widest band first; each narrower one leaves a hairline of the band beneath it.
    for (let inset = 260; inset > 0; inset -= 17) {
      ctx.strokeStyle = '#ee6a70';
      ctx.lineWidth = inset * 2 + 3;
      ctx.stroke();
      ctx.strokeStyle = '#d5121e';
      ctx.lineWidth = inset * 2;
      ctx.stroke();
    }
  });
  texture.repeat.set(1 / span, 1 / span);
  texture.offset.set(0.5, 0.5);
  return texture;
}

/** Extruded map of Ontario with a beacon on each hub. */
export function createOntario({ canvas, container, reduced, onSelect }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(-5, 9, 6);
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0x8fa4c0, 1.9));
  const world = new THREE.Group();
  scene.add(world);

  const outline = ONTARIO.map(project);
  const land = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 0.6, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  land.rotateX(-Math.PI / 2);
  world.add(new THREE.Mesh(land, [
    new THREE.MeshStandardMaterial({ map: contours(outline), roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: '#8e0a18', roughness: 0.6 }),
  ]));

  const labels = [];
  const pins = Object.entries(PINS).map(([id, pin]) => {
    const flat = project(pin.at);
    const group = new THREE.Group();
    group.position.set(flat.x, 0.65, -flat.y);
    const white = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#12284a' }));
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), new THREE.MeshBasicMaterial({ color: '#12284a' }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.21, 48).rotateX(-Math.PI / 2), white);
    white.transparent = true;
    white.depthWrite = false;
    ring.position.y = 0.02;
    const label = canvasTexture(512, 110, (ctx) => {
      ctx.font = '700 46px "Overpass Variable", Arial, sans-serif';
      const w = ctx.measureText(pin.name).width + 56;
      const x = (512 - w) * Math.min(1, Math.max(0, pin.align));
      ctx.fillStyle = '#12284a';
      ctx.beginPath();
      ctx.roundRect(x, 12, w, 84, 42);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.fillText(pin.name, x + 28, 58);
    });
    labels.push(label.redraw);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: label.texture, sizeAttenuation: false, depthTest: false, transparent: true }));
    sprite.center.set(pin.align, 0);
    group.add(column, head, ring, sprite);
    world.add(group);
    return { id, group, column, head, ring, sprite, height: pin.height, grown: reduced ? 1 : 0 };
  });

  const arcs = [1, 2].map((to) => {
    const tip = (p) => p.group.position.clone().setY(0.65 + p.height);
    const a = tip(pins[0]);
    const b = tip(pins[to]);
    const curve = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).setY(3.7), b);
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)), new THREE.LineBasicMaterial({ color: '#12284a' })));
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: '#d5121e' }));
    world.add(pulse);
    return { curve, pulse };
  });

  let selected = null;
  let distance = 17;
  let fit = 1;
  let home = 0.5;
  let time = 0;
  const focus = new THREE.Vector3(0.5, 0, 0.3);
  const goal = new THREE.Vector3();
  const look = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const pointer = { x: 0, y: 0 };

  const runner = runLoop({
    container, renderer, reduced,
    onResize: (w, h) => {
      camera.aspect = w / h;
      fit = Math.max(1, 1.55 / camera.aspect);
      home = camera.aspect < 1.1 ? 1.2 : 0.5;
      camera.updateProjectionMatrix();
      const s = 34 / h * 0.57;
      pins.forEach((p) => p.sprite.scale.set(s * (512 / 110), s, 1));
    },
    onFrame: (dt) => {
      time += dt;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
      const pin = pins.find((p) => p.id === selected);
      if (pin) goal.copy(pin.group.position).setY(0.8);
      else goal.set(home, 0, 0.3);
      focus.lerp(goal, k);
      distance += ((pin ? 8 : 14) - distance) * k;
      world.rotation.y += (pointer.x * 0.25 + (reduced ? 0 : Math.sin(time * 0.3) * 0.07) - world.rotation.y) * k;
      look.copy(focus).applyAxisAngle(up, world.rotation.y);
      const d = distance * fit;
      camera.position.set(look.x, look.y + d * (0.66 - pointer.y * 0.06), look.z + d * 0.75);
      camera.lookAt(look);
      pins.forEach((p, i) => {
        p.grown += (1 - p.grown) * k * 0.7;
        const h = p.height * p.grown;
        p.column.scale.y = Math.max(0.001, h);
        p.head.position.y = h;
        p.head.scale.setScalar(p.id === selected ? 1.5 : 1);
        p.sprite.position.y = h + 0.22;
        const t = (time * 0.5 + i / 3) % 1;
        p.ring.scale.setScalar(1 + t * 3.5);
        p.ring.material.opacity = 1 - t;
      });
      arcs.forEach(({ curve, pulse }, i) => curve.getPoint((time * 0.3 + i * 0.5) % 1, pulse.position));
      renderer.render(scene, camera);
    },
  });

  const onMove = (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  if (!reduced) window.addEventListener('pointermove', onMove, { passive: true });
  const onClick = (e) => {
    const box = container.getBoundingClientRect();
    let best = null;
    pins.forEach((p) => {
      const v = p.head.getWorldPosition(new THREE.Vector3()).project(camera);
      const dist = Math.hypot(((v.x + 1) / 2) * box.width - (e.clientX - box.left), ((1 - v.y) / 2) * box.height - (e.clientY - box.top));
      if (dist < 70 && (!best || dist < best.dist)) best = { id: p.id, dist };
    });
    onSelect?.(best?.id ?? null);
  };
  container.addEventListener('click', onClick);

  let disposed = false;
  document.fonts?.ready.then(() => {
    if (disposed) return;
    labels.forEach((redraw) => redraw());
    runner.invalidate();
  });
  return {
    select(id) {
      selected = id;
      runner.invalidate();
    },
    dispose() {
      disposed = true;
      runner.stop();
      window.removeEventListener('pointermove', onMove);
      container.removeEventListener('click', onClick);
      disposeScene(scene, renderer);
    },
  };
}
