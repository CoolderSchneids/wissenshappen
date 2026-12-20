// Gemeinsame 3D-Bühne: Renderer, Kamera, Steuerung, Antippen, Aufräumen.
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { RoomEnvironment } from '../../vendor/RoomEnvironment.js';
export { THREE };

export function webglOk() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function createStage(host, { fov = 45, near = 0.05, far = 3000, env = true, bg = 0x0b0d12, exposure = 1 } = {}) {
  const box = document.createElement('div');
  box.className = 'stage';
  host.append(box);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(bg, 1);
  box.append(renderer.domElement);

  const scene = new THREE.Scene();
  if (env) {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.screenSpacePanning = true;
  controls.rotateSpeed = 0.8;
  controls.zoomSpeed = 0.9;

  let shift = 0;
  const resize = () => {
    const w = box.clientWidth || 1, h = box.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (shift) camera.setViewOffset(w, h, 0, Math.round(shift * h), w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  // Bild nach oben schieben, damit das Ausgewählte nicht unter dem Infoblatt liegt
  const shiftView = f => { shift = f; resize(); };
  const ro = new ResizeObserver(resize);
  ro.observe(box);
  resize();

  const ticks = new Set();
  const clock = new THREE.Clock();
  let raf = 0, dead = false, time = 0;
  const frame = () => {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    time += dt;
    for (const f of ticks) f(dt, time);
    controls.update();
    renderer.render(scene, camera);
  };
  frame();

  // Antippen von Ziehen unterscheiden
  const taps = new Set();
  let down = null;
  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  dom.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 450;
    down = null;
    if (moved < 7 && quick) for (const f of taps) f(e);
  });

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pick = (ev, objects) => {
    const r = dom.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(objects, true)[0] ?? null;
  };

  // weiche Kamerafahrt
  let fly = null;
  const flyTo = (pos, target, dur = 1.1) => {
    fly = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos.clone(), t1: target.clone(), k: 0, dur };
  };
  ticks.add(dt => {
    if (!fly) return;
    fly.k = Math.min(1, fly.k + dt / fly.dur);
    const e = fly.k * fly.k * (3 - 2 * fly.k);
    camera.position.lerpVectors(fly.p0, fly.p1, e);
    controls.target.lerpVectors(fly.t0, fly.t1, e);
    if (fly.k >= 1) fly = null;
  });

  const dispose = () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    controls.dispose();
    scene.traverse(o => {
      o.geometry?.dispose?.();
      const mats = [].concat(o.material ?? []);
      for (const m of mats) {
        for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
        m.dispose?.();
      }
    });
    scene.environment?.dispose?.();
    renderer.dispose();
    renderer.forceContextLoss();
    box.remove();
  };
  return {
    THREE, scene, camera, renderer, controls, box, dom, ticks, taps, pick, flyTo, shiftView, dispose,
    isFlying: () => Boolean(fly),
    get time() { return time; }
  };
}
