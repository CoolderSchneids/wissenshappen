// Gemeinsamer Baukasten für Modelle mit antippbaren Bauteilen (Auto, PC).
import { createStage, THREE } from './stage.js';
import { chipBar, bottomPanel, kv, slider } from './ui3d.js';
import { el } from '../util.js';

export { THREE };
const { Vector3 } = THREE;

/* ---------- kleine Bauhelfer ---------- */
export const M = (color, { metal = 0.5, rough = 0.45, opacity = 1, emissive = 0, ei = 1, side } = {}) => {
  const m = new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough, emissive, emissiveIntensity: ei, side });
  if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.depthWrite = false; }
  return m;
};
export const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
// Zylinder mit wählbarer Achse ('x' | 'y' | 'z')
export const cyl = (r, h, mat, axis = 'y', seg = 32, r2 = r) => {
  const g = new THREE.CylinderGeometry(r2, r, h, seg);
  if (axis === 'x') g.rotateZ(Math.PI / 2); else if (axis === 'z') g.rotateX(Math.PI / 2);
  return new THREE.Mesh(g, mat);
};
export const ball = (r, mat, seg = 24) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg / 2), mat);
export const tube = (pts, r, mat, seg = 64) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new Vector3(...p))), seg, r, 10, false), mat);
export const torus = (R, r, mat, axis = 'z') => {
  const g = new THREE.TorusGeometry(R, r, 12, 48);
  if (axis === 'x') g.rotateY(Math.PI / 2); else if (axis === 'y') g.rotateX(Math.PI / 2);
  return new THREE.Mesh(g, mat);
};
// Gruppe, deren y-Achse von a nach b zeigt (Mitte bei a); gibt {g, len}
export const between = (a, b) => {
  const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.Group();
  g.position.copy(A);
  g.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize());
  return { g, len };
};
export const rod = (a, b, r, mat, seg = 16) => {
  const { g, len } = between(a, b);
  const m = cyl(r, len, mat, 'y', seg);
  m.position.y = len / 2;
  g.add(m);
  return g;
};
export function helix(r, h, turns, wire, mat) {
  const pts = [];
  const n = turns * 14;
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * Math.PI * 2; pts.push(new Vector3(Math.cos(a) * r, t * h, Math.sin(a) * r)); }
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false), mat);
}
export function glowDisc(size = 512) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  return t;
}

/* ---------- Ansicht ---------- */
export function createModelView(host, { cam = [4.6, 2.3, 5.4], target = [0, 0.55, 0], minD = 0.4, maxD = 18, exposure = 1.05, floor = 4, floorY = 0, grid = true } = {}) {
  const stage = createStage(host, { exposure, bg: 0x0b0d12, far: 200 });
  const { scene, camera, controls, ticks } = stage;
  camera.position.set(...cam);
  controls.target.set(...target);
  controls.minDistance = minD; controls.maxDistance = maxD;
  controls.maxPolarAngle = Math.PI * 0.62;

  scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x20242e, 0.7));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(3, 6, 4);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x6aa8ff, 1.0);
  rim.position.set(-4, 3, -5);
  scene.add(rim);

  // Boden: weicher Schatten und ein feines Gitter
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(floor * 1.6, floor * 1.6), new THREE.MeshBasicMaterial({ map: glowDisc(), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = floorY + 0.002;
  scene.add(blob);
  if (grid) {
    const gr = new THREE.GridHelper(floor * 3, Math.round(floor * 3 * 2), 0x2a3350, 0x1a2033);
    gr.position.y = floorY; gr.material.transparent = true; gr.material.opacity = 0.45;
    scene.add(gr);
  }

  const root = new THREE.Group();
  scene.add(root);
  queueMicrotask(() => stage.shiftView(home.shift));
  const home = { pos: new Vector3(...cam), target: new Vector3(...target), shift: 0.12 };
  const parts = new Map();
  let explode = 0, selected = null, flow = null, flowOn = false, chips = null;
  const panel = bottomPanel(host);
  const modeOf = p => p.def.modes;

  function add(id, obj, def = {}, ex = [0, 0, 0]) {
    let p = parts.get(id);
    if (!p) { p = { id, def, objs: [], mats: new Set(), visible: true }; parts.set(id, p); }
    obj.userData.part = id;
    obj.traverse(o => {
      for (const m of [].concat(o.material ?? [])) {
        if (!p.mats.has(m)) {
          p.mats.add(m);
          if (m.emissive) m.userData.e0 = { c: m.emissive.getHex(), i: m.emissiveIntensity };
        }
      }
    });
    p.objs.push({ obj, base: obj.position.clone(), ex: new Vector3(...ex) });
    if (!obj.parent) root.add(obj);
    return obj;
  }

  const setGlow = (p, color, k) => {
    for (const m of p.mats) {
      if (!m.emissive || !m.userData.e0) continue;
      if (k <= 0) { m.emissive.setHex(m.userData.e0.c); m.emissiveIntensity = m.userData.e0.i; }
      else { m.emissive.setHex(color); m.emissiveIntensity = k; }
    }
  };

  ticks.add((dt, t) => {
    if (selected) setGlow(parts.get(selected), 0x2f8bff, 0.35 + 0.25 * Math.sin(t * 4.5));
    if (flowOn && flow) {
      flow.forEach((id, i) => {
        if (id === selected) return;
        const p = parts.get(id); if (!p?.visible) return;
        setGlow(p, 0xff8a2a, Math.max(0, Math.sin(t * 3.2 - i * 0.95)) * 0.9);
      });
    }
  });

  function setExplode(v) {
    explode = v;
    for (const p of parts.values()) for (const o of p.objs) o.obj.position.copy(o.base).addScaledVector(o.ex, v);
  }

  function select(id, { fly = true } = {}) {
    if (selected && selected !== id) setGlow(parts.get(selected), 0, 0);
    selected = id;
    chips?.set(id);
    if (!id) { panel.hide(); return; }
    const p = parts.get(id);
    showInfo(p);
    if (fly) {
      const box3 = new THREE.Box3();
      for (const o of p.objs) if (o.obj.visible) box3.expandByObject(o.obj);
      if (box3.isEmpty()) return;
      const c = box3.getCenter(new Vector3()), s = box3.getSize(new Vector3());
      const dist = Math.min(maxD * 0.8, Math.max(s.length() * 1.25, p.def.dist ?? 0) + minD);
      const dir = camera.position.clone().sub(controls.target).normalize();
      if (dir.y < 0.12) dir.y = 0.12;
      dir.normalize();
      stage.flyTo(c.clone().addScaledVector(dir, dist), c, 1.0);
      stage.shiftView(0.17);
    }
  }
  function deselect() {
    if (selected) setGlow(parts.get(selected), 0, 0);
    selected = null; chips?.set(null); panel.hide();
  }
  function overview() {
    deselect();
    stage.shiftView(home.shift);
    stage.flyTo(home.pos, home.target, 1.0);
  }

  function showInfo(p) {
    const d = p.def, info = d.info ?? {};
    const nodes = [el('h3', { text: d.name }), info.sub ? el('div', { class: 'sub', text: info.sub }) : null];
    for (const t of [].concat(info.text ?? [])) nodes.push(el('p', { text: t }));
    if (info.facts?.length) nodes.push(kv(info.facts));
    if (info.extra) nodes.push(info.extra());
    if (info.fun) nodes.push(el('p', { text: '💡 ' + info.fun }));
    panel.show(...nodes.filter(Boolean));
    panel.sheet.querySelector('.x')?.addEventListener('click', () => { if (selected) setGlow(parts.get(selected), 0, 0); selected = null; chips?.set(null); });
  }

  // Sichtbarkeit nach Modus
  function showMode(mode) {
    for (const p of parts.values()) {
      const m = modeOf(p);
      p.visible = !m || m.includes(mode);
      for (const o of p.objs) o.obj.visible = p.visible;
    }
    if (selected && !parts.get(selected).visible) deselect();
  }
  function buildChips(mode) {
    chips?.node.remove();
    const items = [...parts.values()].filter(p => p.visible && p.def.name && !p.def.hidden).map(p => ({ id: p.id, label: p.def.label ?? p.def.name }));
    chips = chipBar(host, items, id => select(id));
    chips.set(selected);
  }

  stage.taps.add(e => {
    const objs = [];
    for (const p of parts.values()) if (p.visible && !p.def.ghost) for (const o of p.objs) objs.push(o.obj);
    const hit = stage.pick(e, objs);
    if (!hit) { if (selected) { deselect(); stage.shiftView(home.shift); } return; }
    let o = hit.object;
    while (o && !o.userData.part) o = o.parent;
    if (o) select(o.userData.part);
  });

  return {
    stage, THREE, root, panel, parts, ticks, home,
    add, select, deselect, overview, setExplode, showMode, buildChips,
    setFlow(list, on) { if (flowOn && !on) for (const p of parts.values()) if (p.id !== selected) setGlow(p, 0, 0); flow = list; flowOn = on; },
    get flowOn() { return flowOn; },
    get selected() { return selected; },
    explodeSlider: (label = 'Explosion') => slider(label, { min: 0, max: 1, step: 0.01, value: 0, onInput: setExplode }),
    setHome(pos, tgt) { home.pos.set(...pos); home.target.set(...tgt); },
    resetShift() { stage.shiftView(home.shift); }
  };
}
