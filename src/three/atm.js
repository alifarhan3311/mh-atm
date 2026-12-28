import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { LEAF_POINTS } from '@/lib/leaf';
import { clamp01, lerp, smooth } from '@/lib/motion';

export const HEAD_Y = 1.6;
const DISPLAY = '"Unbounded Variable", Arial, sans-serif';
const BODY = '"Overpass Variable", Arial, sans-serif';

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { texture, redraw: () => { ctx.clearRect(0, 0, width, height); draw(ctx); texture.needsUpdate = true; } };
}

function leafPath(ctx, x, y, size) {
  ctx.beginPath();
  LEAF_POINTS.forEach(([px, py]) => ctx.lineTo(x + px * size, y - py * size));
  ctx.closePath();
}

function contactless(ctx, x, y, size) {
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x, y, size * (0.28 + i * 0.26), -0.72, 0.72);
    ctx.stroke();
  }
}

function drawScreen(ctx, state) {
  const W = 1024;
  const H = 680;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  if (state === 'welcome') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#d5121e';
    ctx.fillRect(0, 0, 150, H);
    ctx.fillRect(W - 150, 0, 150, H);
    leafPath(ctx, W / 2, 205, 145);
    ctx.fill();
    ctx.fillStyle = '#12284a';
    ctx.font = `700 74px ${DISPLAY}`;
    ctx.fillText('Welcome', W / 2, 462);
    ctx.fillText('Bienvenue', W / 2, 548);
    ctx.font = `600 34px ${BODY}`;
    ctx.fillText('Insert or tap your card', W / 2, 616);
    return;
  }
  ctx.fillStyle = state === 'tap' ? '#12284a' : '#1e6a50';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = ctx.fillStyle = '#fff';
  ctx.lineWidth = 22;
  if (state === 'tap') {
    contactless(ctx, W / 2 - 70, 260, 150);
    ctx.font = `700 64px ${DISPLAY}`;
    ctx.fillText('Tap your card', W / 2, 520);
  } else {
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(W / 2, 250, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 50, 253);
    ctx.lineTo(W / 2 - 12, 293);
    ctx.lineTo(W / 2 + 56, 211);
    ctx.stroke();
    ctx.font = `700 72px ${DISPLAY}`;
    ctx.fillText('Approved', W / 2, 500);
  }
  ctx.font = `600 36px ${BODY}`;
  ctx.fillText(state === 'tap' ? 'Hold it near the reader' : 'Please take your cash', W / 2, 580);
}

/** House-branded note in greyscale, tinted per instance. Deliberately not real currency. */
function drawNote(ctx) {
  ctx.fillStyle = '#f4f4f4';
  ctx.fillRect(0, 0, 512, 240);
  ctx.strokeStyle = '#8b8b8b';
  ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.ellipse(360, 120, 120, 46, (i / 16) * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 216);
  ctx.fillStyle = '#fff';
  ctx.fillRect(70, 14, 96, 212);
  ctx.fillStyle = '#6d6d6d';
  leafPath(ctx, 118, 118, 40);
  ctx.fill();
  ctx.font = `800 58px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAS', 360, 124);
}

function drawCard(ctx) {
  ctx.fillStyle = '#d5121e';
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = '#ad0c17';
  leafPath(ctx, 480, 230, 230);
  ctx.fill();
  ctx.fillStyle = '#f7d58a';
  ctx.beginPath();
  ctx.roundRect(56, 140, 92, 70, 12);
  ctx.fill();
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineWidth = 10;
  contactless(ctx, 196, 175, 44);
  ctx.textAlign = 'left';
  ctx.font = `700 40px ${DISPLAY}`;
  ctx.fillText('Smart Access', 56, 90);
  ctx.font = `600 40px ${BODY}`;
  ctx.fillText('••••  ••••  ••••  2007', 56, 330);
}

function drawSign(ctx) {
  ctx.fillStyle = '#d5121e';
  ctx.fillRect(0, 0, 1024, 250);
  ctx.fillStyle = '#fff';
  leafPath(ctx, 235, 122, 88);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 158px ${DISPLAY}`;
  ctx.fillText('ATM', 620, 134);
}

/** Extrudes a (depth, height) side profile across the machine's width. */
function profile(points, width, bevel) {
  const geometry = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y))), {
    depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3,
  });
  geometry.translate(0, 0, -(width - bevel * 2) / 2);
  geometry.rotateY(-Math.PI / 2);
  return geometry;
}

export function noteAssets() {
  const face = canvasTexture(512, 240, drawNote);
  const geometry = new THREE.PlaneGeometry(0.44, 0.206, 10, 1);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 8) * 0.03);
  geometry.computeVertexNormals();
  return { geometry, redraw: face.redraw, texture: face.texture };
}
/** Tints borrowed from the everyday colours of Canadian polymer notes. */
export const NOTE_COLORS = ['#7db4e6', '#b48bd0', '#6fbf87', '#ee7f7f', '#d8a86a'];

export function buildAtm() {
  const root = new THREE.Group();
  const std = (color, metalness, roughness) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
  const body = std(0x1b222c, 0.45, 0.42);
  const inner = std(0x2a323d, 0.4, 0.6);
  const steel = std(0xd5dbe1, 0.85, 0.3);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x07090d, metalness: 0.2, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
  const led = new THREE.MeshBasicMaterial({ color: 0xff5a4f, toneMapped: false });
  const lit = (map) => new THREE.MeshBasicMaterial({ map, toneMapped: false });

  const box = (size, material, position, parent, radius = 0.02) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 3, Math.min(radius, Math.min(...size) / 2.01)), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  };
  const plane = (w, h, material, position, parent) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  };

  // Vault: a hollow cabinet with a hinged door
  for (const x of [-0.535, 0.535]) box([0.05, 1.58, 1], body, [x, 0.79, 0], root);
  box([1.12, 1.58, 0.05], body, [0, 0.79, -0.475], root);
  box([1.12, 0.06, 1], body, [0, 0.03, 0], root);
  box([1.12, 0.05, 1], body, [0, 1.555, 0], root);
  const cassettes = [0, 1, 2].map((i) => {
    const group = new THREE.Group();
    group.position.set(0, 0.32 + i * 0.42, -0.02);
    box([0.92, 0.32, 0.8], inner, [0, 0, 0], group, 0.03);
    box([0.92, 0.32, 0.03], steel, [0, 0, 0.41], group);
    box([0.34, 0.05, 0.05], body, [0, 0.02, 0.44], group);
    box([0.09, 0.03, 0.02], led, [0.35, 0.08, 0.43], group, 0.008);
    root.add(group);
    return group;
  });
  const door = new THREE.Group();
  door.position.set(-0.54, 0.8, 0.5);
  box([1.08, 1.48, 0.07], body, [0.54, 0, 0.035], door, 0.03);
  box([0.9, 1.26, 0.02], glass, [0.54, 0, 0.075], door, 0.01);
  const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 32), steel);
  lock.rotation.x = Math.PI / 2;
  lock.position.set(0.9, 0.12, 0.1);
  door.add(lock);
  box([0.04, 0.24, 0.05], steel, [0.9, -0.14, 0.1], door, 0.018);
  root.add(door);

  // Head: a recessed console between two steel cheeks
  const head = new THREE.Group();
  head.position.y = HEAD_Y;
  root.add(head);
  head.add(new THREE.Mesh(profile([[-0.48, 0.02], [0.53, 0.02], [0.53, 0.5], [0.48, 0.56], [0.12, 0.7], [0, 1.5], [-0.06, 1.56], [-0.48, 1.56]], 1.06, 0.012), body));
  const cheek = profile([[-0.5, 0], [0.6, 0], [0.63, 0.04], [0.63, 0.5], [0.27, 1.6], [0.2, 1.68], [-0.5, 1.68]], 0.06, 0.014);
  for (const side of [-1, 1]) {
    const mesh = new THREE.Mesh(cheek, steel);
    mesh.position.x = side * 0.555;
    head.add(mesh);
  }
  box([1.08, 0.12, 0.72], steel, [0, 1.62, -0.13], head, 0.03);

  const sign = canvasTexture(1024, 250, drawSign);
  box([1.14, 0.34, 0.2], body, [0, 1.87, -0.05], head, 0.05);
  plane(1.06, 0.26, lit(sign.texture), [0, 1.87, 0.052], head);

  let state = 'welcome';
  const screen = canvasTexture(1024, 680, (ctx) => drawScreen(ctx, state));
  const display = new THREE.Group();
  display.position.set(0, 1.12, 0.075);
  display.rotation.x = -0.149;
  box([0.98, 0.76, 0.05], glass, [0, 0, 0], display, 0.024);
  plane(0.86, 0.571, lit(screen.texture), [0, 0, 0.027], display);
  head.add(display);

  // Shelf: keypad, card slot and contactless reader
  const shelf = new THREE.Group();
  shelf.position.set(0, 0.645, 0.315);
  shelf.rotation.x = -1.217;
  head.add(shelf);
  box([0.42, 0.33, 0.03], steel, [-0.05, 0, 0], shelf, 0.012);
  const keyGeometry = new RoundedBoxGeometry(0.074, 0.054, 0.022, 2, 0.008);
  const plain = std(0xeef1f4, 0.5, 0.35);
  const action = [std(0xd5121e, 0, 0.4), std(0xf2a93b, 0, 0.4), std(0x1e8a5c, 0, 0.4), plain];
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const key = new THREE.Mesh(keyGeometry, col === 3 ? action[row] : plain);
      key.position.set(-0.05 + (col - 1.5) * 0.094, (1.5 - row) * 0.072, 0.024);
      shelf.add(key);
    }
  }
  box([0.16, 0.22, 0.05], body, [-0.4, 0, 0.01], shelf);
  box([0.11, 0.014, 0.02], led, [-0.4, 0.03, 0.034], shelf, 0.005);
  const icon = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = '#12284a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 16;
    contactless(ctx, 78, 128, 92);
  });
  box([0.22, 0.24, 0.05], glass, [0.34, 0, 0.01], shelf);
  plane(0.17, 0.17, lit(icon.texture), [0.34, 0, 0.0365], shelf);
  const ping = new THREE.Mesh(
    new THREE.RingGeometry(0.12, 0.135, 48),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })
  );
  ping.position.set(0.34, 0, 0.06);
  shelf.add(ping);

  // Dispenser and the notes that slide out of it
  box([0.74, 0.3, 0.04], steel, [0, 0.26, 0.55], head);
  box([0.62, 0.15, 0.03], glass, [0, 0.25, 0.567], head, 0.012);
  box([0.5, 0.012, 0.01], led, [0, 0.355, 0.572], head, 0.004);
  const note = noteAssets();
  const cash = NOTE_COLORS.slice(0, 4).map((color) => {
    const mesh = new THREE.Mesh(note.geometry, new THREE.MeshStandardMaterial({ map: note.texture, color, side: THREE.DoubleSide, roughness: 0.7 }));
    mesh.rotation.x = -Math.PI / 2 + 0.18;
    mesh.visible = false;
    head.add(mesh);
    return mesh;
  });

  // Payment card that flies in to the reader
  const cardFace = canvasTexture(640, 400, drawCard);
  const card = new THREE.Group();
  box([0.36, 0.225, 0.01], body, [0, 0, 0], card, 0.004);
  for (const side of [1, -1]) {
    const face = plane(0.35, 0.215, std(0xffffff, 0.1, 0.4), [0, 0, side * 0.0058], card);
    face.material.map = cardFace.texture;
    if (side < 0) face.rotation.y = Math.PI;
  }
  card.visible = false;
  root.add(card);
  const cardFrom = new THREE.Vector3(1.1, 3.3, 2);
  const cardTo = new THREE.Vector3(0.34, HEAD_Y + 0.75, 0.37);

  root.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = !o.material.transparent; });

  return {
    root,
    note,
    body,
    redraw: () => [sign, screen, cardFace, note].forEach((t) => t.redraw()),
    setScreen(next) {
      if (next === state) return;
      state = next;
      screen.redraw();
    },
    /** All values 0..1. */
    pose({ card: cardIn = 0, cash: cashOut = 0, door: open = 0, ping: pingT = 0 }, time) {
      door.rotation.y = -open * 1.95;
      cassettes.forEach((c, i) => { c.position.z = -0.02 + smooth(clamp01(open * 1.8 - 0.5 - (2 - i) * 0.12)) * (0.16 + i * 0.13); });
      cash.forEach((mesh, i) => {
        const t = smooth(clamp01(cashOut * 1.5 - i * 0.16));
        mesh.visible = t > 0.01;
        mesh.position.set((i - 1.5) * 0.035, 0.235 + i * 0.01 - t * 0.02, 0.43 + t * (0.2 + i * 0.03));
        mesh.rotation.z = (i - 1.5) * 0.07 * t;
      });
      card.visible = cardIn > 0.015;
      const t = smooth(clamp01(cardIn));
      card.position.lerpVectors(cardFrom, cardTo, t);
      card.position.y += Math.sin(time * 2.4) * 0.012;
      card.rotation.set(lerp(0.3, -1.05, t), lerp(-1.6, 0.05, t), lerp(0.7, 0.08, t));
      card.scale.setScalar(lerp(0.6, 0.92, t));
      ping.material.opacity = pingT > 0 && pingT < 1 ? (1 - pingT) * 0.9 : 0;
      ping.scale.setScalar(1 + pingT * 2.4);
    },
  };
}

/** Notes that burst out of the machine and flutter down. */
export function createNoteShower(scene, note, count) {
  const mesh = new THREE.InstancedMesh(note.geometry, new THREE.MeshStandardMaterial({ map: note.texture, side: THREE.DoubleSide, roughness: 0.7 }), count);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const rand = THREE.MathUtils.randFloat;
  const color = new THREE.Color();
  const notes = Array.from({ length: count }, (_, i) => {
    mesh.setColorAt(i, color.set(NOTE_COLORS[i % NOTE_COLORS.length]));
    return { p: new THREE.Vector3(), v: new THREE.Vector3(), s: new THREE.Vector3(), r: new THREE.Euler(), alive: false };
  });
  const dummy = new THREE.Object3D();
  let next = 0;
  let due = 0;
  let any = true;
  const release = (p, v) => {
    const n = notes[next];
    next = (next + 1) % count;
    n.p.set(...p);
    n.v.set(...v);
    n.s.set(rand(-5, 5), rand(-4, 4), rand(-3, 3));
    n.r.set(rand(0, 6), rand(0, 6), rand(0, 6));
    n.alive = any = true;
  };
  return {
    burst(amount, rotY = 0) {
      const sin = Math.sin(rotY);
      const cos = Math.cos(rotY);
      for (let i = 0; i < amount; i++) {
        const across = rand(-3, 3);
        const out = rand(2, 6);
        release([sin * 0.6, 1.95, cos * 0.6], [sin * out + cos * across, rand(1, 8), cos * out - sin * across]);
      }
    },
    update(dt, rain = 0) {
      due = Math.min(4, due + rain * dt);
      while (due >= 1) {
        due -= 1;
        release([rand(-4, 4), rand(5, 6), rand(-3, 2)], [0, -0.8, 0]);
      }
      if (!any) return;
      any = false;
      const damping = Math.exp(-dt * 2.4);
      notes.forEach((n, i) => {
        if (n.alive) {
          any = true;
          n.v.y -= 3.6 * dt;
          n.v.multiplyScalar(damping);
          n.p.addScaledVector(n.v, dt);
          n.r.x += n.s.x * dt;
          n.r.y += n.s.y * dt;
          n.r.z += n.s.z * dt;
          if (n.p.y < 0.02) n.alive = false;
        }
        dummy.position.copy(n.p);
        dummy.rotation.copy(n.r);
        dummy.scale.setScalar(n.alive ? clamp01(n.p.y * 3) * 0.85 : 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

export function disposeScene(scene, renderer) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    [o.material].flat().forEach((m) => { m?.map?.dispose(); m?.dispose(); });
    if (o.isInstancedMesh) o.dispose();
  });
  scene.environment?.dispose();
  renderer.dispose();
}

/** Renders only while the container is on screen, and keeps the canvas sized to it. */
export function runLoop({ container, renderer, reduced, onResize, onFrame }) {
  let running = false;
  let frame = 0;
  let last = 0;
  let disposed = false;
  const loop = (now) => {
    if (!running) return;
    onFrame(Math.min(0.05, Math.max(0, (now - last) / 1000)));
    last = now;
    frame = requestAnimationFrame(loop);
  };
  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    onResize(w, h);
    if (!running) onFrame(0);
  });
  resizeObserver.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    const next = entry.isIntersecting && !reduced;
    if (next === running) return;
    running = next;
    cancelAnimationFrame(frame);
    if (running) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }, { rootMargin: '60px' });
  visibility.observe(container);
  return {
    /** Draws one frame when the loop is idle, as it always is with reduced motion. */
    invalidate: () => { if (!running && !disposed) onFrame(0); },
    stop: () => {
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
    },
  };
}
