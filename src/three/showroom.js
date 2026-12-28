import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { lerp } from '@/lib/motion';
import { buildAtm, createNoteShower, disposeScene, runLoop } from './atm';

/** Width, height and finish of each model in MACHINES. */
const MODELS = [
  { scale: [0.93, 0.94, 0.94], body: '#1b222c' },
  { scale: [0.98, 1, 1], body: '#8c1019' },
  { scale: [1.1, 1.06, 1.06], body: '#12284a' },
];

/** The ATM on its own over a transparent background. Drag to turn, click to withdraw. */
export function createShowroom({ canvas, container, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(3, 5, 6);
  scene.add(key, new THREE.HemisphereLight(0xffffff, 0xb8c8d8, 1));
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  const atm = buildAtm();
  const pivot = new THREE.Group();
  pivot.add(atm.root);
  scene.add(pivot);
  const shade = document.createElement('canvas');
  shade.width = shade.height = 128;
  const ctx = shade.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  g.addColorStop(0, 'rgba(18,40,74,.55)');
  g.addColorStop(1, 'rgba(18,40,74,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shade), transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const shower = createNoteShower(scene, atm.note, 70);

  let model = 0;
  let time = 0;
  let turn = -0.5;
  const spin = { goal: -0.5, v: 0, held: false, x: 0, moved: 0 };
  const demo = { card: 0, cash: 0, ping: 0, screen: null };
  const scale = new THREE.Vector3(...MODELS[0].scale);
  const goalScale = new THREE.Vector3();
  const color = new THREE.Color();

  const runner = runLoop({
    container, renderer, reduced,
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.position.set(0, 2.5, Math.max(9.4, 5.6 / camera.aspect));
      camera.lookAt(0, 1.82, 0);
      camera.updateProjectionMatrix();
    },
    onFrame: (dt) => {
      time += dt;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
      if (!spin.held) {
        spin.goal += spin.v * dt;
        spin.v *= Math.exp(-dt * 3);
      }
      turn = lerp(turn, spin.goal, k);
      pivot.rotation.y = turn + (reduced ? 0 : Math.sin(time * 0.5) * 0.12);
      pivot.scale.copy(scale.lerp(goalScale.set(...MODELS[model].scale), k * 0.7));
      atm.body.color.lerp(color.set(MODELS[model].body), k * 0.7);
      atm.setScreen(demo.screen ?? 'welcome');
      atm.pose(demo, time);
      if (!reduced) shower.update(dt);
      renderer.render(scene, camera);
    },
  });

  let tween;
  const tap = () => {
    if (reduced) return;
    tween?.kill();
    Object.assign(demo, { card: 0, cash: 0, ping: 0, screen: 'tap' });
    tween = gsap.timeline()
      .to(demo, { card: 1, duration: 0.6 })
      .fromTo(demo, { ping: 0.001 }, { ping: 1, duration: 0.6 })
      .call(() => { demo.screen = 'approved'; shower.burst(45, pivot.rotation.y); }, undefined, '<0.15')
      .to(demo, { cash: 1, duration: 0.8 }, '<0.1')
      .to(demo, { card: 0, duration: 0.5 }, '<0.3')
      .to(demo, { cash: 0, duration: 0.5 }, '+=1.2')
      .call(() => { demo.screen = null; demo.ping = 0; });
  };
  const down = (e) => Object.assign(spin, { held: true, x: e.clientX, moved: 0, v: 0 });
  const move = (e) => {
    if (!spin.held) return;
    const dx = e.clientX - spin.x;
    spin.x = e.clientX;
    spin.moved += Math.abs(dx);
    spin.goal += dx * 0.009;
    spin.v = dx * 0.25;
    runner.invalidate();
  };
  const up = (e) => {
    if (!spin.held) return;
    spin.held = false;
    if (e.type === 'pointerup' && spin.moved < 6) tap();
  };
  container.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);

  let disposed = false;
  document.fonts?.ready.then(() => {
    if (disposed) return;
    atm.redraw();
    runner.invalidate();
  });

  return {
    setModel(next) {
      if (next === model) return;
      spin.goal = -0.5 + Math.round((spin.goal + 0.5) / (Math.PI * 2)) * Math.PI * 2 + (next > model ? 1 : -1) * Math.PI * 2;
      model = next;
      runner.invalidate();
    },
    tap,
    dispose() {
      disposed = true;
      tween?.kill();
      runner.stop();
      container.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      disposeScene(scene, renderer);
    },
  };
}
