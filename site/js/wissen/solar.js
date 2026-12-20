import { createStage, webglOk, THREE } from './stage.js';
import { chipBar, bottomPanel, kv, toggle, pills } from './ui3d.js';
import { makeTexture, ringTexture, glowTexture, labelTexture } from './proc-tex.js';
import { BODIES, AU_KM, EARTH_D } from './solar-data.js';
import { el, store } from '../util.js';
import { nf, sci, sig } from './fmt.js';
import { openOverlay } from '../overlay.js';

export function openSolar() { openOverlay('Sonnensystem', build, { full: true }); }

const EARTH_MASS = 5.972e24;
const orbitR = au => 8 + 9 * Math.pow(au, 0.45);
const SPEEDS = [{ id: 0, label: '⏸' }, { id: 1, label: '×1' }, { id: 4, label: '×4' }, { id: 16, label: '×16' }];

function build(host) {
  if (!webglOk()) { host.append(el('div', { class: 'nogl', text: '3D ist auf diesem Gerät nicht verfügbar.' })); return; }
  const stage = createStage(host, { env: false });
  const { scene, camera, controls } = stage;
  camera.position.set(0, 62, 92);
  controls.minDistance = 1.2;
  controls.maxDistance = 340;

  scene.add(new THREE.AmbientLight(0x6a7494, 1.5));
  scene.add(new THREE.PointLight(0xfff1de, 4.2, 0, 0));

  // Sterne
  const pts = new Float32Array(2400 * 3);
  for (let i = 0; i < 2400; i++) {
    const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    pts.set([r * Math.cos(t) * 900, u * 900, r * Math.sin(t) * 900], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75 })));

  const sphere = new THREE.SphereGeometry(1, 64, 32);
  const bodies = new Map();
  const lineup = layout();
  let speed = 1, lineF = 0, lineTarget = 0, showLabels = true, showOrbits = true;

  for (const b of BODIES) {
    const group = new THREE.Group();
    const tilt = new THREE.Group();
    tilt.rotation.z = THREE.MathUtils.degToRad(b.tilt ?? 0);
    const isSun = b.id === 'sun';
    const mat = isSun
      ? new THREE.MeshBasicMaterial({ map: makeTexture('sun') })
      : new THREE.MeshStandardMaterial({ map: makeTexture(b.tex), roughness: 0.92, metalness: 0 });
    const mesh = new THREE.Mesh(sphere, mat);
    mesh.userData.id = b.id;
    tilt.add(mesh);
    let clouds = null;
    if (b.clouds) {
      clouds = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ map: makeTexture('clouds'), transparent: true, roughness: 1, depthWrite: false }));
      clouds.scale.setScalar(1.012);
      tilt.add(clouds);
    }
    if (b.glow) {
      const halo = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ color: b.glow, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.setScalar(1.09);
      tilt.add(halo);
    }
    if (b.rings) {
      const [i0, o0] = b.rings === 'saturn' ? [1.3, 2.4] : [1.55, 2.05];
      const rg = new THREE.RingGeometry(i0, o0, 128, 1);
      const pos = rg.attributes.position, uv = rg.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (Math.hypot(pos.getX(i), pos.getY(i)) - i0) / (o0 - i0), 0.5);
      const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: ringTexture(b.rings), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }
    group.add(tilt);
    scene.add(group);

    const size = isSun ? 4.2 : b.R;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTexture(b.name), depthTest: false, transparent: true, sizeAttenuation: false }));
    label.scale.set(0.2, 0.05, 1);
    label.renderOrder = 10;
    scene.add(label);

    let line = null;
    if (!isSun && !b.moonOf) {
      const R = orbitR(b.au), arr = [];
      for (let i = 0; i < 256; i++) { const a = (i / 256) * Math.PI * 2; arr.push(new THREE.Vector3(Math.cos(a) * R, 0, -Math.sin(a) * R)); }
      line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(arr), new THREE.LineBasicMaterial({ color: 0x4a5599, transparent: true, opacity: 0.55 }));
      scene.add(line);
    }
    const earthW = (2 * Math.PI) / 36;
    bodies.set(b.id, {
      b, group, tilt, mesh, clouds, label, line, size, isSun,
      trueR: b.d / EARTH_D,
      ang: Math.random() * Math.PI * 2,
      w: b.moonOf ? (2 * Math.PI) / 5 : b.per ? earthW * Math.pow(365.25 / b.per, 0.72) : 0,
      spinW: b.spin ? Math.sign(b.spin) * (2 * Math.PI) / (9 * Math.sqrt(Math.abs(b.spin) / 24)) : 0.05
    });
  }
  const sun = bodies.get('sun');
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(20);
  scene.add(glow);

  function layout() {
    // Reihe, in der alle Größen im richtigen Verhältnis stehen (Erde = 1)
    const order = ['mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    const out = {}; let x = 0;
    for (const id of order) {
      const r = BODIES.find(b => b.id === id).d / EARTH_D;
      x += r + (id === 'moon' ? 0.4 : 0.9);
      out[id] = new THREE.Vector3(x, 0, 0);
      x += r;
    }
    return out;
  }

  /* ---------- Bewegung ---------- */
  const tmp = new THREE.Vector3();
  const ease = t => t * t * (3 - 2 * t);
  let follow = null, adjust = 0, wantDist = 10;
  stage.ticks.add(dt => {
    lineF += (lineTarget - lineF) * (1 - Math.exp(-dt * 3));
    if (Math.abs(lineTarget - lineF) < 0.001) lineF = lineTarget;
    const f = ease(lineF);
    for (const o of bodies.values()) {
      const { b } = o;
      if (o.isSun) {
        o.group.scale.setScalar(o.size);
        o.group.visible = glow.visible = f < 0.5;
        o.mesh.rotation.y += dt * 0.03 * speed;
        continue;
      }
      o.ang += dt * speed * o.w;
      if (b.moonOf) {
        const e = bodies.get(b.moonOf);
        tmp.set(Math.cos(o.ang) * b.moonDist, 0, -Math.sin(o.ang) * b.moonDist).add(e.group.position);
      } else {
        const R = orbitR(b.au);
        tmp.set(Math.cos(o.ang) * R, 0, -Math.sin(o.ang) * R);
      }
      if (f > 0) tmp.lerp(lineup[b.id], f);
      o.group.position.copy(tmp);
      o.group.scale.setScalar(o.size + (o.trueR - o.size) * f);
      o.mesh.rotation.y += dt * speed * o.spinW;
      if (o.clouds) o.clouds.rotation.y += dt * speed * o.spinW * 0.25;
      if (o.line) { o.line.visible = showOrbits && f < 0.5; }
    }
    for (const o of bodies.values()) {
      o.label.visible = showLabels && o.group.visible && (!o.b.moonOf || camera.position.distanceTo(o.group.position) < 30);
      o.label.position.copy(o.group.position);
      o.label.position.y += o.group.scale.x * 1.35 + 0.35;
    }
    if (follow && !stage.isFlying()) {
      const prev = controls.target.clone();
      controls.target.lerp(follow.group.position, 1 - Math.exp(-dt * 5));
      camera.position.add(controls.target.clone().sub(prev));
      if (adjust > 0) {
        adjust -= dt;
        const dir = camera.position.clone().sub(controls.target);
        const d = dir.length(), nd = d + (wantDist - d) * (1 - Math.exp(-dt * 3.5));
        camera.position.copy(controls.target).addScaledVector(dir.normalize(), nd);
      }
    }
  });

  /* ---------- Auswahl ---------- */
  const chips = chipBar(host, [{ id: 'all', label: '🔭 Überblick' }, ...BODIES.map(b => ({ id: b.id, label: b.name }))], id => (id === 'all' ? overview() : select(id)));
  const panel = bottomPanel(host);

  function overview() {
    follow = null;
    lineTarget = 0;
    chips.set('all');
    panel.hide();
    stage.shiftView(0);
    stage.flyTo(new THREE.Vector3(0, 62, 92), new THREE.Vector3(0, 0, 0), 1.3);
    syncDock();
  }
  function select(id) {
    const o = bodies.get(id);
    follow = o;
    chips.set(id);
    const sz = o.isSun ? 4.2 : lineTarget ? o.trueR : o.size;
    wantDist = sz * (o.b.rings ? 12 : 7) + 1;
    adjust = 0;
    // Kamera auf die beleuchtete Seite, leicht von oben und seitlich
    const p = lineTarget ? lineup[id] ?? o.group.position : o.group.position;
    const away = p.clone().setY(0);
    if (away.lengthSq() < 1e-6) away.set(1, 0, 0);
    away.normalize().negate().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.6);
    const pos = p.clone().addScaledVector(away, wantDist * 0.92).add(new THREE.Vector3(0, wantDist * 0.38, 0));
    stage.flyTo(pos, p, 1.2);
    showBody(o);
    stage.shiftView(0.2);
  }
  stage.taps.add(ev => {
    const hit = stage.pick(ev, [...bodies.values()].map(o => o.mesh));
    if (hit) select(hit.object.userData.id);
  });

  function bar(label, value, max) {
    return el('div', {}, el('span', { text: label }), el('i', { style: `width:${Math.max(1, Math.min(100, (value / max) * 100))}%` }));
  }
  function showBody({ b }) {
    const mass = b.m[0] * 10 ** b.m[1];
    const dE = b.d / EARTH_D, mE = mass / EARTH_MASS;
    const dist = b.moonOf ? `${nf(b.mkm * 1e6)} km (zur Erde)` : b.au ? `${nf(b.au * AU_KM / 1e6, 1)} Mio. km (${nf(b.au, 2)} AE)` : null;
    const light = b.au && !b.moonOf ? (() => { const s = b.au * AU_KM / 299792.458; return s < 3600 ? `${nf(s / 60, 1)} min` : `${nf(s / 3600, 1)} h`; })() : b.moonOf ? '1,3 Sekunden bis zur Erde' : null;
    const weight = el('b', { text: '' });
    const input = el('input', { type: 'number', inputmode: 'decimal', value: String(store.get('weightKg', 70)), style: 'width:84px;display:inline-block;background:#1d2232;color:#eef1f8;border:1px solid #2a3045;border-radius:8px;padding:6px 8px;font:inherit;margin:0 6px' });
    const calc = () => {
      const kg = Math.max(0, Number(input.value) || 0);
      store.set('weightKg', kg);
      weight.textContent = `${nf(kg * b.g / 9.81, 1)} kg`;
    };
    input.addEventListener('input', calc);
    calc();
    panel.show(
      el('h3', { text: b.name }),
      el('div', { class: 'sub', text: b.art }),
      kv([
        ['Durchmesser', `${nf(b.d)} km (${sig(dE)}× Erde)`],
        ['Masse', `${sci(b.m)} (${sig(mE)}× Erde)`],
        ['Dichte', `${nf(b.rho, 2)} g/cm³`],
        ['Schwerkraft', `${nf(b.g, 2)} m/s² (${sig(b.g / 9.81)}× Erde)`],
        ['Fluchtgeschwindigkeit', `${nf(b.vesc, 1)} km/s`],
        dist && ['Abstand' + (b.moonOf ? '' : ' zur Sonne'), dist],
        light && [b.moonOf ? 'Lichtlaufzeit' : 'Licht von der Sonne braucht', light],
        b.year && ['Umlaufzeit', b.year],
        ['Rotation / Tag', b.day],
        b.tilt != null && ['Achsneigung', `${nf(b.tilt, 1)}°`],
        b.ecc != null && ['Bahnexzentrizität', nf(b.ecc, 3)],
        b.vorb && ['Bahngeschwindigkeit', `${nf(b.vorb, 1)} km/s`],
        ['Temperatur', b.temp],
        ['Atmosphäre', b.atm],
        ['Monde', b.moons],
        b.ring && ['Ringe', b.ring],
        b.age && ['Alter', b.age]
      ]),
      b.id !== 'sun' ? el('div', { class: 'cmp' }, bar('Größe', dE, 11.2), b.au ? bar('Sonnenabstand', b.au, 40) : null) : null,
      el('p', {}, '⚖️ Wiegst du', input, 'kg, zeigt die Waage hier ', weight, '.'),
      el('p', { text: '💡 ' + b.fact }),
      el('p', { class: 'sub', text: 'Entdeckung: ' + b.disc })
    );
  }

  /* ---------- Steuerleiste ---------- */
  let sizeBtn;
  const speedPills = pills(SPEEDS, 1, v => { speed = v; });
  function syncDock() { sizeBtn?.classList.toggle('on', lineTarget === 1); }
  sizeBtn = toggle('📏 Echte Größen', false, on => {
    lineTarget = on ? 1 : 0;
    if (on) { select('earth'); lineF = Math.max(lineF, 0.02); } else overview();
  });
  panel.dock.append(
    sizeBtn,
    toggle('🏷️ Namen', true, v => { showLabels = v; }),
    toggle('⭕ Bahnen', true, v => { showOrbits = v; }),
    speedPills
  );
  return () => stage.dispose();
}
