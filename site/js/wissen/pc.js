// PC-Modell: Bauteile antippen, Explosionsansicht und Datenfluss.
import { webglOk } from './stage.js';
import { createModelView, THREE, M, box, cyl, tube, torus, ball } from './model-kit.js';
import { toggle } from './ui3d.js';
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';

export function openPc() { openOverlay('PC', build, { full: true }); }
const PI = Math.PI;

const I = {
  cpu: {
    sub: 'Prozessor (CPU)', text: ['Das Rechenwerk des PCs führt Programmbefehle aus: Es holt sie aus dem Speicher, rechnet und schreibt Ergebnisse zurück. Mehrere Kerne arbeiten gleichzeitig an verschiedenen Aufgaben. Kleine schnelle Zwischenspeicher (Cache) halten die nächsten Daten bereit.'],
    facts: [['Kerne', 'ca. 6 – 24'], ['Takt', 'ca. 3 – 6 GHz'], ['Transistoren', 'viele Milliarden'], ['Abwärme', 'ca. 65 – 250 W']],
    fun: 'Bei 5 GHz dauert ein Takt 0,2 Nanosekunden. In dieser Zeit legt Licht nur etwa 6 cm zurück.'
  },
  cooler: { sub: 'CPU-Kühler', text: ['Wärmeleitpaste verbindet den Prozessor mit der Kupferplatte. Heatpipes, das sind flüssigkeitsgefüllte Röhren, transportieren die Wärme sehr effizient in die Aluminiumlamellen. Ein Lüfter bläst die Wärme heraus.'], facts: [['Bauform', 'Turmkühler'], ['Alternative', 'Wasserkühlung mit Radiator']] },
  ram: {
    sub: 'Arbeitsspeicher (RAM)', text: ['Hier liegen alle gerade benutzten Programme und Daten. Der Speicher ist viel schneller als eine SSD, vergisst aber alles, sobald der Strom weg ist. Zwei Riegel arbeiten im Dual-Channel-Betrieb parallel.'],
    facts: [['Typ', 'DDR5 (neuere PCs)'], ['Größe', 'meist 16 – 64 GB'], ['Zugriffszeit', 'ca. 50 – 100 ns'], ['Datenrate', 'DDR5-6000: ca. 48 GB/s je Kanal']]
  },
  ssd: {
    sub: 'NVMe-SSD', text: ['Dauerhafter Speicher aus Flash-Zellen ohne bewegliche Teile. Betriebssystem, Programme und Dateien liegen hier. Über PCIe angebunden ist sie um ein Vielfaches schneller als eine Festplatte.'],
    facts: [['PCIe 4.0 x4', 'bis ca. 7 GB/s'], ['PCIe 5.0 x4', 'bis ca. 14 GB/s'], ['Festplatte (HDD)', 'ca. 0,1 – 0,25 GB/s'], ['Zugriffszeit', 'SSD ca. 0,1 ms, HDD ca. 5 – 10 ms']]
  },
  gpu: {
    sub: 'Grafikkarte (GPU)', text: ['Tausende kleine Rechenkerne arbeiten parallel. Das ist ideal für Grafik, Videobearbeitung und KI-Training. Die Karte hat eigenen schnellen Speicher (VRAM), eigene Spannungswandler und große Kühler. Ihre Bildausgänge gehen am Slotblech nach draußen.'],
    facts: [['VRAM', 'ca. 8 – 24 GB und mehr'], ['Leistungsaufnahme', 'ca. 100 – 450 W'], ['Anbindung PCIe 4.0 x16', 'ca. 32 GB/s je Richtung'], ['PCIe 5.0 x16', 'ca. 63 GB/s je Richtung']]
  },
  board: {
    sub: 'Hauptplatine', text: ['Sie verbindet alle Bauteile über Leiterbahnen, liefert Strom und enthält den Chipsatz. Spannungswandler (VRM) machen aus 12 V die rund 1 V, die der Prozessor braucht. Im UEFI-Chip liegt die Firmware, die beim Start den PC prüft und das Betriebssystem lädt. Eine Knopfzelle (CR2032) hält die Uhr.'],
    facts: [['ATX', '305 × 244 mm'], ['Micro-ATX', '244 × 244 mm'], ['Mini-ITX', '170 × 170 mm']]
  },
  psu: { sub: 'Netzteil mit Kabeln', text: ['Es wandelt die 230 V Wechselstrom aus der Steckdose in Gleichstrom mit 12 V, 5 V und 3,3 V. Die 12-V-Schiene versorgt Prozessor und Grafikkarte. Gute Netzteile erreichen über 90 % Wirkungsgrad, der Rest wird Wärme.'], facts: [['Leistung', 'ca. 500 – 1000 W'], ['Zertifikat', '80 Plus Bronze bis Titanium']] },
  fans: { sub: 'Gehäuselüfter', text: ['Vorn saugen sie kühle Luft ein, hinten (und oben) wird die warme Luft ausgeblasen. Große Lüfter drehen langsamer und sind deshalb leiser. Staubfilter halten die Innenräume sauber.'], facts: [['Größe', '120 oder 140 mm'], ['Drehzahl', 'ca. 500 – 1500 1/min']] },
  glass: { sub: 'Seitenteil', text: ['Das Seitenteil aus gehärtetem Glas zeigt das Innenleben. Das Gehäuse ist nur Rahmen, Schutz und Luftführung.'] }
};

// Lüfter: Rahmen, Nabe, Blätter. Blickrichtung +z, Drehung um z.
function makeFan(size, color = 0x1b1e26) {
  const g = new THREE.Group(), sp = new THREE.Group();
  const m = M(color, { metal: 0.3, rough: 0.6 });
  const t = size * 0.06;
  for (const [x, y, w, h] of [[0, size / 2 - t / 2, size, t], [0, -size / 2 + t / 2, size, t], [size / 2 - t / 2, 0, t, size], [-size / 2 + t / 2, 0, t, size]]) { const b = box(w, h, size * 0.18, m); b.position.set(x, y, 0); g.add(b); }
  sp.add(cyl(size * 0.12, size * 0.16, M(0x2c313c, { metal: 0.5 }), 'z', 20));
  for (let i = 0; i < 9; i++) { const b = box(size * 0.36, size * 0.13, size * 0.012, M(0x2a2f39, { metal: 0.2, rough: 0.6 })); b.position.x = size * 0.26; b.rotation.x = 0.5; const q = new THREE.Group(); q.rotation.z = i * 2 * PI / 9; q.add(b); sp.add(q); }
  g.add(sp);
  g.userData.spin = sp;
  return g;
}

function build(host) {
  if (!webglOk()) { host.append(el('div', { class: 'nogl', text: '3D ist auf diesem Gerät nicht verfügbar.' })); return; }
  const v = createModelView(host, { cam: [0.72, 0.66, 1.0], target: [-0.01, 0.24, 0], minD: 0.08, maxD: 2.6, floor: 1.2, exposure: 1.1 });
  const { ticks } = v;
  const fans = [];
  const reg = (id, name, obj, ex) => v.add(id, obj, { name, info: I[id] }, ex);
  const bz = -0.06; // Ebene des Mainboards

  /* ----- Gehäuse ----- */
  const caseG = new THREE.Group();
  const cm = M(0x181b22, { metal: 0.6, rough: 0.5 });
  for (const [w, h, d, x, y, z] of [[0.46, 0.012, 0.2, 0, 0, 0], [0.46, 0.012, 0.2, 0, 0.47, 0], [0.46, 0.47, 0.012, 0, 0.235, -0.1], [0.012, 0.47, 0.2, -0.23, 0.235, 0]]) { const b = box(w, h, d, cm); b.position.set(x, y, z); caseG.add(b); }
  for (const [x, z] of [[-0.22, 0.095], [0.22, 0.095], [-0.22, -0.095], [0.22, -0.095]]) { const f = box(0.016, 0.47, 0.016, M(0x2c313c, { metal: 0.7 })); f.position.set(x, 0.235, z); caseG.add(f); const f2 = box(0.46, 0.016, 0.016, M(0x2c313c, { metal: 0.7 })); f2.position.set(0, 0.0, z); caseG.add(f2); }
  v.add('case', caseG, { name: 'Gehäuse', ghost: true, hidden: true }, [0, 0, -0.15]);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.47), new THREE.MeshPhysicalMaterial({ color: 0x9fb6d8, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.set(0, 0.235, 0.1);
  v.add('glass', glass, { name: 'Seitenglas', info: I.glass, ghost: true, hidden: true }, [0, 0, 0.5]);

  /* ----- Mainboard ----- */
  const board = new THREE.Group();
  const pcb = box(0.244, 0.305, 0.004, M(0x14304a, { metal: 0.2, rough: 0.6 })); pcb.position.set(-0.088, 0.2475, bz - 0.002); board.add(pcb);
  const gold = M(0xc9a23a, { metal: 0.9, rough: 0.3 });
  // Leiterbahn-Optik: feine Linien
  for (let i = 0; i < 26; i++) { const l = box(0.0012, 0.2 + (i % 5) * 0.015, 0.0006, M(0x2a6fa8, { metal: 0.6, rough: 0.4, emissive: 0x0a2a44, ei: 0.5 })); l.position.set(-0.2 + i * 0.0085, 0.25, bz + 0.0002); board.add(l); }
  const vrm = box(0.09, 0.035, 0.025, metal(0x2b3140)); vrm.position.set(-0.115, 0.375, bz + 0.0125); board.add(vrm);
  const vrm2 = box(0.03, 0.09, 0.025, metal(0x2b3140)); vrm2.position.set(-0.165, 0.33, bz + 0.0125); board.add(vrm2);
  const chip = box(0.04, 0.04, 0.012, metal(0x3a4150)); chip.position.set(-0.01, 0.2, bz + 0.006); board.add(chip);
  const io = box(0.03, 0.07, 0.03, metal(0x7a8394)); io.position.set(-0.2, 0.36, bz + 0.015); board.add(io);
  const slot = box(0.095, 0.007, 0.007, M(0x0f1218)); slot.position.set(-0.115, 0.143, bz + 0.004); board.add(slot);
  const slot2 = box(0.095, 0.007, 0.007, M(0x0f1218)); slot2.position.set(-0.115, 0.095, bz + 0.004); board.add(slot2);
  const cmos = cyl(0.01, 0.003, metal(0xc7ccd6), 'z', 20); cmos.position.set(-0.06, 0.17, bz + 0.0025); board.add(cmos);
  const atx = box(0.032, 0.008, 0.01, M(0xe8e8e8)); atx.position.set(0.02, 0.2, bz + 0.005); atx.rotation.z = PI / 2; atx.scale.set(1, 5, 1); board.add(atx);
  const sock = box(0.05, 0.05, 0.004, M(0x9aa0aa, { metal: 0.6 })); sock.position.set(-0.1, 0.3, bz + 0.002); board.add(sock);
  reg('board', 'Mainboard', board, [0, 0, -0.04]);

  /* ----- CPU + Kühler ----- */
  const cpu = box(0.037, 0.037, 0.004, metal(0xd5d9e0, { rough: 0.3 })); cpu.position.set(-0.1, 0.3, bz + 0.006);
  reg('cpu', 'CPU', cpu, [0, 0, 0.05]);

  const cool = new THREE.Group(); cool.position.set(-0.1, 0.3, 0.015);
  const finMat = metal(0xc9ced8, { rough: 0.35 });
  const fin = new THREE.Group();
  for (let i = 0; i < 28; i++) { const f = box(0.0012, 0.14, 0.11, finMat); f.position.x = -0.026 + i * 0.0019; fin.add(f); }
  fin.position.x = 0.0; cool.add(fin);
  const base = box(0.02, 0.05, 0.04, metal(0xb87333, { rough: 0.3 })); base.position.set(-0.04, 0, -0.06); cool.add(base);
  for (const y of [-0.015, 0, 0.015]) { const hp = cyl(0.004, 0.12, metal(0xb87333, { rough: 0.3 }), 'z', 10); hp.position.set(-0.04 + 0.0, y, -0.0); hp.position.x = -0.02 + (y * 1.0); cool.add(hp); }
  const cf = makeFan(0.12); cf.rotation.y = PI / 2; cf.position.set(0.05, 0, 0.0); cool.add(cf); fans.push([cf.userData.spin, 9]);
  reg('cooler', 'Kühler', cool, [0, 0.05, 0.4]);

  /* ----- RAM ----- */
  const ram = new THREE.Group();
  const rgb = []; 
  for (const x of [0.0075, 0.0225]) {
    const r = new THREE.Group();
    r.add(box(0.005, 0.133, 0.031, M(0x23272f, { metal: 0.7, rough: 0.35 })));
    const strip = box(0.0062, 0.12, 0.004, M(0x050505, { emissive: 0x00ccff, ei: 1.2, metal: 0, rough: 0.5 })); strip.position.z = 0.012; r.add(strip); rgb.push(strip.material);
    r.position.set(x - 0.0, 0.3, bz + 0.016 + 0.007);
    ram.add(r);
  }
  for (const x of [0.0, 0.015]) { const s = box(0.007, 0.133, 0.009, M(0x0f1218)); s.position.set(x, 0.3, bz + 0.0045); ram.add(s); }
  reg('ram', 'RAM', ram, [0.04, 0, 0.25]);
  ticks.add((dt, t) => { rgb.forEach((m, i) => m.emissive.setHSL((t * 0.12 + i * 0.1) % 1, 1, 0.5)); });

  /* ----- SSD ----- */
  const ssd = new THREE.Group(); ssd.position.set(-0.1, 0.226, bz + 0.0035);
  ssd.add(box(0.08, 0.022, 0.0012, M(0x1c6b3c, { metal: 0.3, rough: 0.5 })));
  for (const x of [-0.02, 0.005, 0.03]) { const c = box(0.017, 0.015, 0.002, M(0x0f1218, { metal: 0.3 })); c.position.set(x, 0, 0.0016); ssd.add(c); }
  const ssdc = box(0.01, 0.015, 0.002, M(0xc9a23a, { metal: 0.9 })); ssdc.position.set(-0.036, 0, 0.0016); ssd.add(ssdc);
  reg('ssd', 'SSD', ssd, [0, -0.06, 0.18]);

  /* ----- GPU ----- */
  const gpu = new THREE.Group();
  const shroud = box(0.29, 0.052, 0.105, M(0x20242d, { metal: 0.6, rough: 0.35 })); shroud.position.set(-0.05, 0.172, bz + 0.0575); gpu.add(shroud);
  const back = box(0.285, 0.003, 0.105, metal(0x3a404c)); back.position.set(-0.05, 0.199, bz + 0.0575); gpu.add(back);
  const strip = box(0.12, 0.0015, 0.004, M(0x050505, { emissive: 0x9a5cff, ei: 1.4 })); strip.position.set(-0.05, 0.2, bz + 0.04); gpu.add(strip); rgb.push(strip.material);
  const brk = box(0.002, 0.11, 0.12, metal(0xb6bcc7)); brk.position.set(-0.196, 0.18, bz + 0.0575 - 0.0); brk.rotation.set(0, 0, 0); gpu.add(brk);
  for (let i = 0; i < 3; i++) { const p = box(0.006, 0.01, 0.014, M(0x0f1218)); p.position.set(-0.199, 0.16 + i * 0.018, bz + 0.08); gpu.add(p); }
  for (const x of [-0.12, -0.05, 0.02]) { const f = makeFan(0.08, 0x15181e); f.rotation.x = PI / 2; f.position.set(x, 0.1445, bz + 0.0575); gpu.add(f); fans.push([f.userData.spin, -11]); }
  const fing = box(0.085, 0.002, 0.007, gold); fing.position.set(-0.115, 0.143, bz + 0.0055); gpu.add(fing);
  const pw = box(0.03, 0.012, 0.016, M(0x0f1218)); pw.position.set(0.085, 0.196, bz + 0.095); gpu.add(pw);
  reg('gpu', 'Grafikkarte', gpu, [0.05, 0.0, 0.14]);

  /* ----- Netzteil + Kabel ----- */
  const psu = new THREE.Group();
  const pb = box(0.15, 0.086, 0.15, M(0x1b1e26, { metal: 0.5, rough: 0.5 })); pb.position.set(-0.13, 0.043, 0.0); psu.add(pb);
  const grill = box(0.002, 0.07, 0.12, M(0x0c0e12)); grill.position.set(-0.054, 0.043, 0.0); psu.add(grill);
  const pf = makeFan(0.075, 0x2c313c); pf.rotation.x = PI / 2; pf.position.set(-0.13, 0.0875, 0); psu.add(pf); fans.push([pf.userData.spin, 7]);
  const cab = M(0x111317, { metal: 0.1, rough: 0.8 }), cabY = M(0xd9a21b, { metal: 0.2, rough: 0.6 });
  psu.add(tube([[-0.054, 0.06, 0.03], [-0.02, 0.08, 0.04], [0.03, 0.14, 0.0], [0.04, 0.2, bz + 0.012]], 0.009, cab));
  psu.add(tube([[-0.054, 0.04, -0.03], [-0.03, 0.06, -0.05], [-0.01, 0.2, bz + 0.016], [-0.0, 0.3, bz + 0.016], [-0.06, 0.4, bz + 0.016], [-0.12, 0.395, bz + 0.012]], 0.005, cabY));
  psu.add(tube([[-0.054, 0.05, 0.0], [-0.02, 0.1, 0.03], [0.04, 0.18, 0.06], [0.085, 0.2, bz + 0.095]], 0.005, cabY));
  reg('psu', 'Netzteil', psu, [0, -0.1, 0.0]);

  /* ----- Gehäuselüfter ----- */
  const cf2 = new THREE.Group();
  for (const y of [0.15, 0.33]) { const f = makeFan(0.14); f.rotation.y = PI / 2; f.position.set(0.215, y, 0); cf2.add(f); fans.push([f.userData.spin, 6]); }
  const rf = makeFan(0.12); rf.rotation.y = PI / 2; rf.position.set(-0.215, 0.33, 0.0); cf2.add(rf); fans.push([rf.userData.spin, -6]);
  reg('fans', 'Lüfter', cf2, [0.12, 0, 0]);
  ticks.add(dt => { for (const [s, k] of fans) s.rotation.z += k * dt * (fansOn ? 1 : 0); });
  let fansOn = true;

  /* ----- Datenfluss ----- */
  const PATHS = [
    { name: 'SSD → CPU: Programme laden', c: 0x4aa3ff, pts: [[-0.1, 0.236, bz + 0.012], [-0.1, 0.262, bz + 0.012], [-0.1, 0.285, bz + 0.012]], n: 4 },
    { name: 'CPU ↔ RAM: Daten im Arbeitsspeicher', c: 0x3be07c, pts: [[-0.08, 0.3, bz + 0.012], [-0.04, 0.3, bz + 0.012], [0.0, 0.3, bz + 0.012]], n: 5, pingpong: true },
    { name: 'CPU → Grafikkarte: Befehle und Daten', c: 0xb36bff, pts: [[-0.12, 0.28, bz + 0.012], [-0.14, 0.2, bz + 0.012], [-0.125, 0.15, bz + 0.012]], n: 4 },
    { name: 'Grafikkarte → Monitor: fertiges Bild', c: 0xffa63a, pts: [[-0.17, 0.18, bz + 0.08], [-0.2, 0.18, bz + 0.08], [-0.3, 0.18, bz + 0.08]], n: 4 },
    { name: 'Netzteil → alle: Strom', c: 0xffe14a, pts: [[-0.054, 0.05, 0.0], [-0.02, 0.1, 0.03], [0.04, 0.18, 0.06]], n: 3 }
  ];
  const flowG = new THREE.Group(); flowG.visible = false; v.root.add(flowG);
  const packets = [];
  for (const P of PATHS) {
    const curve = new THREE.CatmullRomCurve3(P.pts.map(p => new THREE.Vector3(...p)));
    flowG.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.0012, 6), new THREE.MeshBasicMaterial({ color: P.c, transparent: true, opacity: 0.35 })));
    for (let i = 0; i < P.n; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.0038, 12, 8), new THREE.MeshBasicMaterial({ color: P.c }));
      flowG.add(b); packets.push({ b, curve, k: i / P.n, pp: P.pingpong });
    }
  }
  ticks.add(dt => {
    if (!flowG.visible) return;
    for (const p of packets) {
      p.k = (p.k + dt * 0.45) % 1;
      const t = p.pp ? 0.5 - 0.5 * Math.cos(p.k * PI * 2) : p.k;
      p.b.position.copy(p.curve.getPoint(t));
    }
  });
  const legend = () => el('div', { class: 'legend3' }, PATHS.map(P => el('span', {}, el('i', { style: `background:#${P.c.toString(16).padStart(6, '0')}` }), P.name)));
  I.board.extra = legend;

  /* ----- Steuerung ----- */
  v.setHome([0.78, 0.6, 1.05], [-0.01, 0.235, 0]);
  v.panel.dock.append(
    el('button', { class: 'chip', text: '🏠 Übersicht', onclick: () => v.overview() }),
    toggle('🔀 Datenfluss', false, on => { flowG.visible = on; if (on) { v.select('board'); } }),
    toggle('🌀 Lüfter', true, on => { fansOn = on; }),
    v.explodeSlider('Explosion')
  );
  v.buildChips('pc');
  v.stage.camera.position.copy(v.home.pos);
  v.stage.controls.target.copy(v.home.target);
  return () => v.stage.dispose();
}
const metal = (c, o = {}) => M(c, { metal: 0.8, rough: 0.35, ...o });
