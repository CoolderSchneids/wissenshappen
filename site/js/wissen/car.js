// Auto-Modell: Verbrenner, Elektro und ein Viertakt-Zylinder zum Durchblättern.
import { webglOk } from './stage.js';
import { createModelView, THREE, M, box, cyl, ball, tube, torus, rod, helix } from './model-kit.js';
import { toggle, pills, slider } from './ui3d.js';
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';

export function openCar() { openOverlay('Auto', build, { full: true }); }

const PI = Math.PI;
const WX = 1.3, WZ = 0.78, WR = 0.32; // Radstand/2, Spur/2, Radradius

function bodyShape() {
  const s = new THREE.Shape();
  const y0 = 0.32, ar = 0.42;
  s.moveTo(-2.2, y0);
  s.lineTo(-WX - ar, y0); s.absarc(-WX, y0, ar, PI, 0, true);
  s.lineTo(WX - ar, y0); s.absarc(WX, y0, ar, PI, 0, true);
  s.lineTo(2.2, y0); s.lineTo(2.25, 0.55);
  s.quadraticCurveTo(2.25, 0.82, 1.9, 0.88);
  s.lineTo(0.95, 0.95);
  s.lineTo(0.42, 1.36);
  s.quadraticCurveTo(0.3, 1.46, 0.0, 1.46);
  s.lineTo(-0.7, 1.43);
  s.quadraticCurveTo(-1.0, 1.4, -1.4, 0.99);
  s.lineTo(-2.1, 0.95);
  s.quadraticCurveTo(-2.25, 0.92, -2.25, 0.6);
  s.lineTo(-2.2, y0);
  return s;
}
function windowShape() {
  const s = new THREE.Shape();
  s.moveTo(0.82, 1.03); s.lineTo(0.43, 1.33); s.quadraticCurveTo(0.33, 1.4, 0.0, 1.4);
  s.lineTo(-0.66, 1.38); s.quadraticCurveTo(-0.95, 1.35, -1.25, 1.03); s.lineTo(0.82, 1.03);
  return s;
}

/* ---------- Texte ---------- */
const I = {
  body: { sub: 'Hülle und Fahrgastzelle', text: ['Die Karosserie ist heute „selbsttragend“: Sie ist zugleich Rahmen und Hülle. Der Fahrgastraum ist besonders steif, Front und Heck sind Knautschzonen, die beim Unfall Energie in Verformung umwandeln.', 'Mit dem Regler „Karosserie“ wird sie durchsichtig oder undurchsichtig.'], facts: [['Material', 'Stahl, Aluminium, Verbund'], ['Gewicht', 'ca. 300 – 400 kg (Rohbau)']] },
  chassis: { sub: 'Bodengruppe', text: ['Die Bodengruppe mit Längsträgern trägt Antrieb, Achsen und Fahrgäste. Alles andere wird daran befestigt.'], facts: [['Aufgabe', 'Tragen, Steifigkeit, Crashschutz']] },
  motor: {
    sub: 'Ottomotor, Reihenvierzylinder',
    text: ['In jedem Zylinder verbrennt ein Gemisch aus Luft und Benzin. Der Druck schiebt den Kolben hinunter, das Pleuel macht daraus an der Kurbelwelle eine Drehung. Vier Zylinder sind zeitlich versetzt, damit der Lauf gleichmäßig wird.', 'Im Viertakt-Modus siehst du einen einzelnen Zylinder genauer.'],
    facts: [['Zündfolge', 'typisch 1-3-4-2'], ['Drehzahl', 'Leerlauf ca. 800 – 6.500 1/min'], ['Wirkungsgrad', 'Benziner ca. 30 – 40 %'], ['Diesel', 'bis ca. 45 %']],
    fun: 'Von der Energie des Kraftstoffs wird nur etwa ein Drittel zu Bewegung. Der Rest geht als Wärme in Kühlwasser und Abgas.'
  },
  getriebe: {
    sub: 'Schaltgetriebe', text: ['Ein Motor liefert nur in einem engen Drehzahlbereich gutes Drehmoment. Das Getriebe wandelt Drehzahl in Drehmoment und umgekehrt: Kleine Gänge geben viel Kraft zum Anfahren, große Gänge halten die Drehzahl bei hohem Tempo niedrig. Eine Kupplung (oder ein Wandler) trennt es vom Motor.'],
    facts: [['Gänge', 'meist 5 – 8'], ['1. Gang', 'Übersetzung ca. 3 – 4 : 1'], ['Höchster Gang', 'ca. 0,6 – 0,8 : 1'], ['Rückwärts', 'durch ein Zwischenrad']]
  },
  kardan: { sub: 'Kardanwelle', text: ['Sie leitet die Drehung vom Getriebe nach hinten zum Differential. Die Kreuzgelenke gleichen kleine Winkel aus, wenn sich die Achse beim Einfedern bewegt.', 'Bei Frontantrieb entfällt sie, dort gehen Antriebswellen direkt zu den Vorderrädern.'], facts: [['Antriebsart hier', 'Heckantrieb']] },
  diff: {
    sub: 'Ausgleichsgetriebe', text: ['In der Kurve legt das äußere Rad einen längeren Weg zurück als das innere und muss schneller drehen. Das Differential teilt die Drehung auf beide Räder auf und erlaubt diesen Unterschied.', 'Ein Kegelrad und ein Tellerrad lenken die Drehung um 90° und untersetzen sie noch einmal.'],
    facts: [['Achsübersetzung', 'ca. 3 – 4 : 1'], ['Sperrdifferential', 'begrenzt den Unterschied']]
  },
  achse: { sub: 'Antriebswellen', text: ['Die beiden Wellen übertragen die Kraft vom Differential zu den Hinterrädern.'], facts: [['Drehzahl', 'wie die Räder']] },
  raeder: {
    sub: 'Räder und Reifen', text: ['Nur eine Fläche so groß wie eine Handfläche pro Reifen verbindet das Auto mit der Straße. Alle Kräfte für Beschleunigen, Bremsen und Lenken laufen darüber.', 'Beispiel 205/55 R16: 205 mm breit, Flankenhöhe 55 % der Breite, Radialbauart, 16 Zoll Felge.'],
    facts: [['Reifendruck', 'meist 2,0 – 2,5 bar'], ['Profiltiefe', 'gesetzlich mind. 1,6 mm']]
  },
  bremsen: {
    sub: 'Scheibenbremsen', text: ['Der Bremssattel presst Beläge gegen die mitdrehende Scheibe. Die Reibung macht aus Bewegungsenergie Wärme, bei harten Bremsungen werden Scheiben über 500 °C heiß. Der Druck kommt hydraulisch vom Pedal.', 'Bei E-Autos übernimmt oft der Motor als Generator einen großen Teil des Bremsens (Rekuperation) und lädt dabei den Akku.'],
    facts: [['Bremsweg', 'bei doppeltem Tempo ca. 4-mal so lang'], ['Bremsflüssigkeit', 'alle ca. 2 Jahre wechseln']]
  },
  tank: {
    sub: 'Kraftstofftank', text: ['Hier lagert die Energie. Ein Liter Benzin enthält rund 8,9 kWh Energie.'], facts: [['Typisch', '40 – 60 Liter'], ['Dichte Benzin', 'ca. 0,75 kg/l']],
    fun: 'Ein 50-Liter-Tank steckt ca. 445 kWh, mehr als sieben Mal so viel wie ein 60-kWh-Akku. Der Benziner nutzt davon aber nur etwa ein Drittel.'
  },
  auspuff: {
    sub: 'Abgasanlage', text: ['Das Abgas verlässt den Motor mit mehreren hundert Grad. Der Katalysator wandelt Kohlenmonoxid, unverbrannte Kohlenwasserstoffe und Stickoxide weitgehend in CO₂, Wasser und Stickstoff um. Der Schalldämpfer beruhigt die Druckstöße. Eine Lambdasonde misst den Restsauerstoff, damit das Gemisch genau passt.'],
    facts: [['Abgastemperatur', 'ca. 400 – 900 °C'], ['Katalysator', 'Platin, Palladium, Rhodium']]
  },
  kuehler: { sub: 'Kühlsystem', text: ['Eine Wasser-Glykol-Mischung nimmt die Motorwärme auf und gibt sie im Kühler an die Luft ab. Ein Lüfter hilft im Stand. Die Innenraumheizung nutzt ebenfalls diese Abwärme.'], facts: [['Kühlmittel', 'ca. 90 – 105 °C'], ['Thermostat', 'regelt den Kreislauf']] },
  batterie12: { sub: '12-Volt-Batterie', text: ['Sie startet den Motor und versorgt das Bordnetz. Beim Verbrenner lädt die Lichtmaschine sie nach. Auch E-Autos haben sie, für Elektronik, Licht und das Einschalten des Hochvoltsystems.'], facts: [['Spannung', '12 V'], ['Startstrom', 'mehrere hundert Ampere']] },
  lenkung: { sub: 'Zahnstangenlenkung', text: ['Das Lenkrad dreht ein Ritzel, das eine Zahnstange verschiebt. Spurstangen übertragen das auf die Vorderräder. Eine Servounterstützung, heute meist elektrisch, spart Kraft.'], facts: [['Lenkübersetzung', 'ca. 14 – 16 : 1'], ['Anschlag bis Anschlag', 'ca. 2,5 – 3 Umdrehungen']] },
  federung: { sub: 'Feder und Stoßdämpfer', text: ['Die Schraubenfeder fängt Stöße ab, der Dämpfer bremst das Nachschwingen: Öl strömt durch enge Ventile und macht die Schwingung zu Wärme. Ohne Dämpfer würde das Auto nach jeder Bodenwelle weiterwippen. Der Querlenker führt das Rad.'], facts: [['Dämpfer', 'Öl oder Gas']] },
  batteriepaket: {
    sub: 'Hochvolt-Akku', text: ['Viele Lithium-Ionen-Zellen sind zu Modulen verschaltet und im Wagenboden untergebracht. Das senkt den Schwerpunkt. Ein Batteriemanagement überwacht jede Zelle, ein Kühlkreislauf hält sie im idealen Temperaturbereich.'],
    facts: [['Spannung', 'meist 400 oder 800 V'], ['Kapazität', 'ca. 50 – 100 kWh'], ['Gewicht', 'ca. 300 – 600 kg'], ['Verbrauch', 'ca. 15 – 20 kWh / 100 km']],
    fun: 'Bei 16 kWh/100 km reichen 60 kWh für etwa 375 km.'
  },
  emotor: {
    sub: 'Elektromotor', text: ['Spulen im feststehenden Stator erzeugen ein umlaufendes Magnetfeld, der Rotor folgt ihm. Ein E-Motor liefert das volle Drehmoment schon aus dem Stillstand und braucht meist nur eine feste Übersetzung statt eines Schaltgetriebes. Beim Bremsen arbeitet er als Generator.'],
    facts: [['Wirkungsgrad', 'ca. 90 – 97 %'], ['Drehzahl', 'bis ca. 15.000 – 20.000 1/min'], ['Bewegte Teile', 'kaum: Rotor und Getriebe']]
  },
  inverter: { sub: 'Wechselrichter', text: ['Die Batterie liefert Gleichstrom, der Motor braucht dreiphasigen Wechselstrom. Der Wechselrichter erzeugt ihn mit schnellen Leistungshalbleitern und steuert über Frequenz und Stärke Drehzahl und Drehmoment. Beim Rekuperieren arbeitet er in die Gegenrichtung.'], facts: [['Laden zu Hause', 'Wechselstrom, z. B. 11 kW'], ['Schnellladen', 'Gleichstrom, über 150 kW möglich']] }
};

function build(host) {
  if (!webglOk()) { host.append(el('div', { class: 'nogl', text: '3D ist auf diesem Gerät nicht verfügbar.' })); return; }
  const v = createModelView(host, { cam: [5.3, 2.6, 5.7], target: [0, 0.55, 0], minD: 0.5, maxD: 16, floor: 6 });
  const { THREE, ticks } = v;
  const spin = [];            // {o, axis, k}  k = Drehzahl relativ zum Rad
  let drive = 1, wheelAngle = 0, crank = 0, mode = 'ice', takt = null;
  const metal = (c, o = {}) => M(c, { metal: 0.8, rough: 0.35, ...o });
  const steel = 0xaab2c0, dark = 0x2a2f3a;
  const reg = (id, name, obj, ex, extra = {}) => v.add(id, obj, { name, info: I[id], ...extra }, ex);

  /* ----- Karosserie ----- */
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x1f5fd0, metalness: 0.6, roughness: 0.25, clearcoat: 1, transparent: true, opacity: 0.3, depthWrite: false });
  const body = new THREE.Group();
  const bg = new THREE.ExtrudeGeometry(bodyShape(), { depth: 1.62, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 20 });
  bg.translate(0, 0, -0.81);
  body.add(new THREE.Mesh(bg, bodyMat));
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x07111d, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (const s of [1, -1]) {
    const w = new THREE.Mesh(new THREE.ShapeGeometry(windowShape()), glassMat);
    w.position.z = s * 0.855;
    body.add(w);
  }
  v.add('body', body, { name: 'Karosserie', info: I.body, ghost: true }, [0, 1.3, 0]);

  /* ----- Chassis ----- */
  const chassis = new THREE.Group();
  const cm = metal(0x5b6475, { metal: 0.6 });
  const plate = box(3.9, 0.04, 1.3, cm); plate.position.set(-0.15, 0.3, 0); chassis.add(plate);
  for (const z of [-0.5, 0.5]) { const r = box(4.0, 0.09, 0.06, cm); r.position.set(-0.1, 0.34, z); chassis.add(r); }
  for (const x of [-1.9, 0.0, 1.5]) { const r = box(0.06, 0.07, 1.3, cm); r.position.set(x, 0.34, 0); chassis.add(r); }
  reg('chassis', 'Bodengruppe', chassis, [0, -0.4, 0]);

  /* ----- Räder, Bremsen, Federung ----- */
  const tireMat = M(0x14161b, { metal: 0.1, rough: 0.85 }), rimMat = metal(0xc9d0dc, { rough: 0.25 }), discMat = metal(0x8a91a0, { rough: 0.5 }), calMat = metal(0xd23b3b, { rough: 0.4 });
  const wheels = [];
  for (const [x, z, front] of [[WX, WZ, true], [WX, -WZ, true], [-WX, WZ, false], [-WX, -WZ, false]]) {
    const s = Math.sign(z);
    const pivot = new THREE.Group(); pivot.position.set(x, WR, z);
    const w = new THREE.Group();
    w.add(cyl(WR, 0.22, tireMat, 'z', 40));
    w.add(cyl(0.215, 0.235, rimMat, 'z', 40));
    w.add(cyl(0.16, 0.24, M(0x1b1f27, { metal: 0.6 }), 'z', 32));
    for (let i = 0; i < 5; i++) { const sp = box(0.2, 0.045, 0.245, rimMat); sp.position.x = 0.1; const g = new THREE.Group(); g.rotation.z = i * 2 * PI / 5; g.add(sp); w.add(g); }
    w.add(cyl(0.05, 0.26, rimMat, 'z', 16));
    pivot.add(w);
    const disc = new THREE.Group(); disc.add(cyl(0.18, 0.02, discMat, 'z', 36)); disc.add(cyl(0.07, 0.05, discMat, 'z', 20));
    disc.position.z = -s * 0.135; pivot.add(disc);
    const cal = box(0.1, 0.09, 0.07, calMat); cal.position.set(0.02, 0.15, -s * 0.135); pivot.add(cal);
    v.root.add(pivot);
    v.add('raeder', w, { name: 'Räder', info: I.raeder }, [0, 0, s * 0.9]);
    v.add('bremsen', disc, { name: 'Bremsen', info: I.bremsen }, [0, 0, s * 0.45]);
    v.add('bremsen', cal, {}, [0, 0, s * 0.45]);
    spin.push({ o: w, axis: 'z', k: 1 }, { o: disc, axis: 'z', k: 1 });
    wheels.push({ pivot, front, s });
  }

  const springMat = metal(0xf0c040, { rough: 0.4 }), dampMat = metal(0x6b7383), armMat = metal(0x59616f);
  const springs = [];
  for (const [x, z] of [[WX, 0.6], [WX, -0.6], [-WX, 0.6], [-WX, -0.6]]) {
    const g = new THREE.Group(); g.position.set(x, 0.38, z);
    const sp = helix(0.055, 0.3, 6, 0.011, springMat); g.add(sp);
    const dm = cyl(0.022, 0.34, dampMat, 'y', 12); dm.position.y = 0.17; g.add(dm);
    const top = cyl(0.07, 0.02, dampMat, 'y', 16); top.position.y = 0.34; g.add(top);
    v.add('federung', g, { name: 'Federung', info: I.federung }, [0, 0.8, Math.sign(z) * 0.35]);
    springs.push({ g, ph: Math.random() * 6 });
  }
  // Querlenker
  for (const [x, z] of [[WX, 1], [WX, -1], [-WX, 1], [-WX, -1]]) v.add('federung', rod([x, 0.31, z * 0.2], [x, 0.32, z * 0.68], 0.022, armMat), {}, [0, 0.8, z * 0.35]);

  /* ----- Achse hinten (Antriebswellen) ----- */
  for (const s of [1, -1]) {
    const sh = cyl(0.032, 0.5, metal(0xc7ccd6), 'z', 16); sh.position.set(-WX, WR, s * 0.43);
    v.add('achse', sh, { name: 'Antriebswellen', info: I.achse }, [0, 0, s * 0.5]);
    spin.push({ o: sh, axis: 'z', k: 1 });
  }

  /* ----- Verbrenner: Motor ----- */
  const engine = new THREE.Group(); engine.position.set(1.22, 0.5, 0); engine.scale.setScalar(0.9);
  const glassE = M(0x9fb6d8, { metal: 0.2, rough: 0.1, opacity: 0.22 });
  const crankcase = box(0.82, 0.24, 0.3, M(0x3c4350, { metal: 0.6, opacity: 0.45 })); crankcase.position.set(0, -0.02, 0); engine.add(crankcase);
  const head = box(0.8, 0.12, 0.3, metal(0x7c8594)); head.position.set(0, 0.4, 0); engine.add(head);
  const cover = box(0.76, 0.05, 0.26, M(0x1a1d24, { metal: 0.5, rough: 0.5 })); cover.position.set(0, 0.485, 0); engine.add(cover);
  const pistonMat = metal(0xe1e5ec, { rough: 0.3 }), rodMat = metal(0x707988), crankMat = metal(0xe08a2e, { rough: 0.4 });
  const RC = 0.06, L = 0.2, phases = [0, PI, PI, 0];
  const cyls = [];
  [-0.3, -0.1, 0.1, 0.3].forEach((x, i) => {
    const liner = cyl(0.09, 0.26, glassE, 'y', 24); liner.position.set(x, 0.22, 0); engine.add(liner);
    const piston = cyl(0.083, 0.07, pistonMat, 'y', 24); engine.add(piston);
    const conrod = box(0.02, L, 0.025, rodMat); engine.add(conrod);
    const arm = box(0.03, 0.07, 0.015, crankMat); engine.add(arm);
    const plug = cyl(0.016, 0.07, metal(0xf2f2f2), 'y', 10); plug.position.set(x, 0.49, 0); engine.add(plug);
    cyls.push({ x, piston, conrod, arm, ph: phases[i] });
  });
  const shaft = cyl(0.02, 0.8, crankMat, 'x', 12); engine.add(shaft);
  const fly = cyl(0.14, 0.04, metal(0x555c69), 'x', 32); fly.position.set(-0.47, 0, 0); engine.add(fly);
  spin.push({ o: fly, axis: 'x', k: 3 });
  const pulley = cyl(0.07, 0.04, metal(0x333943), 'x', 24); pulley.position.set(0.46, 0, 0); engine.add(pulley); spin.push({ o: pulley, axis: 'x', k: 3 });
  function animateEngine(th) {
    for (const c of cyls) {
      const a = th + c.ph, pz = RC * Math.sin(a), py = RC * Math.cos(a);
      const py2 = py + Math.sqrt(L * L - pz * pz);
      c.piston.position.set(c.x, py2 + 0.04, 0);
      c.conrod.position.set(c.x, (py + py2) / 2, pz / 2);
      c.conrod.rotation.x = Math.atan2(-pz, py2 - py);
      c.arm.position.set(c.x, py / 2, pz / 2); c.arm.rotation.x = a;
    }
  }
  animateEngine(0);
  reg('motor', 'Motor', engine, [0.55, 0.95, 0], { modes: ['ice'] });

  /* ----- Getriebe ----- */
  const gb = new THREE.Group(); gb.position.set(0.45, 0.48, 0);
  const gbMat = M(0x8c95a5, { metal: 0.7, rough: 0.4, opacity: 0.45 });
  const bell = cyl(0.17, 0.3, gbMat, 'x', 32); bell.position.x = 0.32; gb.add(bell);
  const hous = box(0.5, 0.26, 0.27, gbMat); hous.position.x = -0.02; gb.add(hous);
  const tail = cyl(0.1, 0.2, gbMat, 'x', 24); tail.position.x = -0.35; gb.add(tail);
  const inS = cyl(0.025, 0.8, metal(0xdfe3ea), 'x', 12); gb.add(inS); spin.push({ o: inS, axis: 'x', k: 3 });
  const cnt = cyl(0.025, 0.5, metal(0xb7bfcc), 'x', 12); cnt.position.set(-0.02, -0.08, 0); gb.add(cnt); spin.push({ o: cnt, axis: 'x', k: -2 });
  [[0.15, 0.055, 0.03], [0.04, 0.045, 0.04], [-0.07, 0.036, 0.049], [-0.17, 0.028, 0.057]].forEach(([x, r1, r2]) => {
    const gm = metal(0xe1b84a, { rough: 0.4 });
    const a = cyl(r1, 0.03, gm, 'x', 28); a.position.set(x, 0, 0); inS.add(a);
    const b = cyl(r2, 0.03, gm, 'x', 28); b.position.set(x + 0.02, 0, 0); cnt.add(b);
  });
  reg('getriebe', 'Getriebe', gb, [0.1, 0.95, 0], { modes: ['ice'] });

  /* ----- Kardanwelle ----- */
  const a0 = [0.05, 0.48, 0], a1 = [-1.2, 0.37, 0];
  const kd = new THREE.Group();
  const kr = rod(a0, a1, 0.035, metal(0x9aa2b0)); kd.add(kr);
  const kin = kr.children[0]; spin.push({ o: kin, axis: 'y', k: 2 });
  for (const p of [a0, a1]) { const j = ball(0.055, metal(0xd7a23c)); j.position.set(...p); kd.add(j); }
  reg('kardan', 'Kardanwelle', kd, [-0.3, 0.95, 0], { modes: ['ice'] });

  /* ----- Differential (Verbrenner) und E-Motor (Elektro) ----- */
  const diff = new THREE.Group(); diff.position.set(-WX, WR + 0.02, 0);
  const dh = ball(0.19, M(0x8c95a5, { metal: 0.7, rough: 0.4, opacity: 0.4 }), 32); dh.scale.set(1, 0.85, 1); diff.add(dh);
  const ring = cyl(0.15, 0.04, metal(0xe1b84a), 'z', 40); diff.add(ring); spin.push({ o: ring, axis: 'z', k: 1 });
  const cone = cyl(0.01, 0.2, metal(0xd0d6e0), 'x', 20, 0.06); cone.position.x = 0.16; diff.add(cone); spin.push({ o: cone, axis: 'x', k: 4 });
  reg('diff', 'Differential', diff, [-0.55, 0.95, 0], { modes: ['ice'] });

  /* ----- Tank, Auspuff, Kühler, 12-V ----- */
  const tank = new THREE.Group(); tank.position.set(-1.8, 0.47, 0);
  tank.add(box(0.44, 0.22, 1.1, M(0x4a5366, { metal: 0.6, opacity: 0.45 })));
  const fuel = box(0.4, 0.14, 1.06, M(0xffb12e, { metal: 0.1, rough: 0.3, opacity: 0.8, emissive: 0xff8a00, ei: 0.25 })); fuel.position.y = -0.03; tank.add(fuel);
  reg('tank', 'Tank', tank, [-0.65, -0.1, 0], { modes: ['ice'] });

  const ex = new THREE.Group();
  const exm = metal(0x9a8f86, { rough: 0.5 });
  ex.add(tube([[1.3, 0.55, 0.12], [1.35, 0.36, 0.2], [1.0, 0.2, 0.3], [0.3, 0.2, 0.3], [-0.5, 0.2, 0.3], [-1.3, 0.22, 0.3], [-1.6, 0.23, 0.3]], 0.035, exm));
  const kat = cyl(0.075, 0.35, metal(0xc98a3a, { rough: 0.5 }), 'x'); kat.position.set(0.25, 0.2, 0.3); ex.add(kat);
  const muff = cyl(0.11, 0.6, metal(0x6f7682), 'x'); muff.position.set(-1.75, 0.23, 0.3); ex.add(muff);
  const tail2 = cyl(0.04, 0.25, metal(0xdde2ea), 'x'); tail2.position.set(-2.12, 0.23, 0.3); ex.add(tail2);
  reg('auspuff', 'Auspuff', ex, [0, -0.5, 0.2], { modes: ['ice'] });

  const rad = new THREE.Group(); rad.position.set(1.97, 0.62, 0);
  rad.add(box(0.07, 0.4, 1.0, metal(0x3b6a78, { rough: 0.5 })));
  for (let i = 0; i < 14; i++) { const f = box(0.075, 0.38, 0.012, metal(0xb9c7cc)); f.position.z = -0.46 + i * 0.07; rad.add(f); }
  const fan = new THREE.Group(); fan.position.x = -0.07;
  for (let i = 0; i < 7; i++) { const b = box(0.012, 0.15, 0.06, M(0x1d2028)); b.position.y = 0.09; const g = new THREE.Group(); g.rotation.x = i * 2 * PI / 7; g.add(b); b.rotation.y = 0.5; fan.add(g); }
  fan.add(cyl(0.04, 0.05, M(0x1d2028), 'x'));
  rad.add(fan); spin.push({ o: fan, axis: 'x', k: 6 });
  rad.add(rod([-0.04, 0.1, 0.4], [-0.3, 0.05, 0.3], 0.025, M(0x232831)));
  rad.add(rod([-0.04, -0.1, -0.4], [-0.3, -0.08, -0.3], 0.025, M(0x232831)));
  reg('kuehler', 'Kühler', rad, [0.9, 0.3, 0], { modes: ['ice'] });

  const bat = new THREE.Group(); bat.position.set(1.75, 0.62, -0.5);
  bat.add(box(0.3, 0.2, 0.18, M(0x1c2029, { metal: 0.3 })));
  for (const [z, c] of [[-0.05, 0xd23b3b], [0.05, 0x3b6bd2]]) { const t = cyl(0.015, 0.04, M(c), 'y', 10); t.position.set(0.09, 0.12, z); bat.add(t); }
  reg('batterie12', '12-V-Batterie', bat, [0.2, 0.9, -0.6], {});

  /* ----- Lenkung ----- */
  const st = new THREE.Group();
  const rack = cyl(0.03, 1.25, metal(0xb4bbc7), 'z', 14); rack.position.set(1.72, 0.26, 0); st.add(rack);
  const sw = new THREE.Group(); sw.position.set(0.5, 1.02, 0.38);
  const ring2 = torus(0.17, 0.02, M(0x15181e, { metal: 0.2, rough: 0.7 }), 'x'); ring2.rotation.z = -0.75; sw.add(ring2);
  st.add(sw);
  st.add(rod([0.5, 1.02, 0.38], [1.72, 0.26, 0.38], 0.016, metal(0x808896)));
  v.add('lenkung', st, { name: 'Lenkung', info: I.lenkung }, [0.5, 0.35, 0]);

  /* ----- Elektro ----- */
  const pack = new THREE.Group(); pack.position.set(-0.1, 0.2, 0);
  pack.add(box(2.6, 0.12, 1.2, M(0x20252f, { metal: 0.5, rough: 0.5, opacity: 0.55 })));
  const cellMat = M(0x25c97a, { metal: 0.3, rough: 0.4, emissive: 0x0b6b3b, ei: 0.5 });
  const cells = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.09, 0.17), cellMat, 14 * 6);
  const mtx = new THREE.Matrix4(); let ci = 0;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 6; j++) { mtx.setPosition(-1.18 + i * 0.182, 0, -0.45 + j * 0.18); cells.setMatrixAt(ci++, mtx); }
  pack.add(cells);
  v.add('batteriepaket', pack, { name: 'Akku', info: I.batteriepaket, modes: ['ev'] }, [0, -0.55, 0]);

  const em = new THREE.Group(); em.position.set(-WX, WR + 0.02, 0);
  em.add(cyl(0.15, 0.4, M(0x9aa3b3, { metal: 0.7, rough: 0.4, opacity: 0.4 }), 'z', 40));
  const rotor = cyl(0.09, 0.36, metal(0xc7ccd6), 'z', 28); em.add(rotor); spin.push({ o: rotor, axis: 'z', k: 4 });
  for (let i = 0; i < 12; i++) { const c = box(0.04, 0.05, 0.3, metal(0xd9833a, { rough: 0.45 })); const g = new THREE.Group(); g.rotation.z = i * PI / 6; c.position.y = 0.125; g.add(c); em.add(g); }
  const gbx = box(0.2, 0.2, 0.14, M(0x6e7686, { metal: 0.7, opacity: 0.55 })); gbx.position.set(0, 0, 0.27); em.add(gbx);
  v.add('emotor', em, { name: 'E-Motor', info: I.emotor, modes: ['ev'] }, [-0.45, 0.8, 0]);

  const inv = new THREE.Group(); inv.position.set(-0.95, 0.42, 0.25);
  inv.add(box(0.32, 0.13, 0.26, M(0xe07b22, { metal: 0.5, rough: 0.4, emissive: 0x442200, ei: 0.3 })));
  for (let i = 0; i < 6; i++) { const f = box(0.3, 0.05, 0.01, metal(0x2a2f3a)); f.position.set(0, 0.09, -0.11 + i * 0.044); inv.add(f); }
  const cab = M(0xe07b22, { rough: 0.6 });
  v.root.add(inv);
  const cabGroup = new THREE.Group(); cabGroup.add(tube([[-0.8, 0.4, 0.25], [-0.6, 0.3, 0.1], [-0.5, 0.26, 0]], 0.02, cab)); cabGroup.add(tube([[-1.1, 0.4, 0.25], [-1.25, 0.34, 0.1], [-1.3, 0.34, 0.02]], 0.02, cab));
  inv.add(cabGroup); cabGroup.position.set(0.95, -0.42, -0.25);
  v.add('inverter', inv, { name: 'Wechselrichter', info: I.inverter, modes: ['ev'] }, [-0.2, 0.9, 0.3]);

  /* ----- Viertakt-Zylinder ----- */
  buildTakt();
  function buildTakt() {
    const g = new THREE.Group(); g.position.set(0, 0, 0); g.scale.setScalar(1.4);
    const glass = M(0xaec4e6, { metal: 0.2, rough: 0.08, opacity: 0.2 });
    const R = 0.28, headY = 1.04;
    const bore = cyl(R, 0.63, glass, 'y', 40); bore.position.y = 0.725; g.add(bore);
    const hd = box(0.9, 0.16, 0.6, metal(0x7c8594)); hd.position.y = headY + 0.08; g.add(hd);
    const cc = box(0.9, 0.3, 0.6, M(0x3c4350, { metal: 0.6, opacity: 0.4 })); cc.position.y = 0.05; g.add(cc);
    const gas = cyl(R * 0.97, 1, M(0x6aa8ff, { metal: 0, rough: 0.9, opacity: 0.35, emissive: 0x000000 }), 'y', 40); g.add(gas);
    const piston = cyl(R * 0.96, 0.12, metal(0xe1e5ec, { rough: 0.3 }), 'y', 40); g.add(piston);
    const conrod = box(0.05, 0.7, 0.05, metal(0x707988)); g.add(conrod);
    const RCt = 0.22, Lt = 0.7;
    const crankArm = box(0.08, RCt, 0.04, metal(0xe08a2e)); g.add(crankArm);
    const cw = cyl(0.2, 0.05, metal(0x555c69), 'z', 30); g.add(cw);
    const pin = cyl(0.04, 0.12, metal(0xe08a2e), 'z', 12); g.add(pin);
    const vmat = metal(0xcfd5df);
    const mkValve = x => { const vg = new THREE.Group(); const stem = cyl(0.015, 0.3, vmat, 'y', 8); stem.position.y = 0.15; const hdv = cyl(0.1, 0.025, vmat, 'y', 20); vg.add(stem, hdv); vg.position.x = x; g.add(vg); return vg; };
    const vin = mkValve(-0.16), vex = mkValve(0.16);
    const plug = cyl(0.025, 0.14, metal(0xf2f2f2), 'y', 10); plug.position.y = headY + 0.03; g.add(plug);
    const spark = ball(0.09, new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0 })); spark.position.y = headY - 0.06; g.add(spark);
    // Ein- und Auslasskanal
    const ch = M(0x2b3140, { metal: 0.5, opacity: 0.6 });
    const pin2 = tube([[-0.16, headY + 0.0, 0], [-0.16, headY + 0.28, 0], [-0.5, headY + 0.45, 0], [-0.9, headY + 0.45, 0]], 0.07, M(0x4aa3ff, { opacity: 0.35 })); g.add(pin2);
    const pout = tube([[0.16, headY + 0.0, 0], [0.16, headY + 0.28, 0], [0.5, headY + 0.45, 0], [0.9, headY + 0.45, 0]], 0.07, M(0x8a8f99, { opacity: 0.45 })); g.add(pout);
    void ch;
    v.add('takt', g, { name: 'Zylinder', info: {}, hidden: true, ghost: true, modes: ['takt'] }, [0, 0, 0]);
    takt = { g, gas, piston, conrod, crankArm, cw, pin, vin, vex, spark, headY, RCt, Lt, phi: 0, auto: true };
  }
  const TAKTE = [
    { n: 'Takt 1: Ansaugen', t: 'Der Kolben fährt nach unten, das Einlassventil ist offen. Der Zylinder füllt sich mit Luft und fein zerstäubtem Benzin (etwa 14,7 kg Luft auf 1 kg Benzin).', c: 0x6aa8ff },
    { n: 'Takt 2: Verdichten', t: 'Beide Ventile sind zu, der Kolben fährt nach oben und presst das Gemisch auf etwa ein Zehntel seines Volumens zusammen. Dabei wird es heiß.', c: 0x2f6bff },
    { n: 'Takt 3: Arbeiten', t: 'Kurz vor dem oberen Totpunkt zündet die Kerze. Das verbrennende Gemisch (über 2000 °C) drückt den Kolben mit großer Kraft nach unten. Das ist der einzige Takt, der Arbeit liefert.', c: 0xff7a1a },
    { n: 'Takt 4: Ausstoßen', t: 'Das Auslassventil öffnet, der Kolben schiebt das Abgas hinaus. Danach beginnt alles von vorn.', c: 0x8a8f99 }
  ];
  function animateTakt(phi) {
    const T = takt, a = (phi % 720) * PI / 180;
    const py = T.RCt * Math.cos(a), pz = T.RCt * Math.sin(a), ph = Math.sqrt(T.Lt * T.Lt - pz * pz);
    const pistonY = py + ph + 0.07; // Kolbenoberkante
    T.piston.position.y = pistonY - 0.06; T.conrod.position.set(0, (py + py + ph) / 2, pz / 2); T.conrod.rotation.x = Math.atan2(-pz, ph);
    T.conrod.scale.y = 1;
    T.crankArm.position.set(0, py / 2, pz / 2); T.crankArm.rotation.x = a; T.pin.position.set(0, py, pz); T.cw.rotation.z = 0;
    const gasH = Math.max(0.02, T.headY - pistonY);
    T.gas.scale.y = gasH; T.gas.position.y = pistonY + gasH / 2;
    const idx = Math.floor((phi % 720) / 180);
    T.vin.position.y = T.headY - 0.01 - (idx === 0 ? 0.04 : 0);
    T.vex.position.y = T.headY - 0.01 - (idx === 3 ? 0.04 : 0);
    const m = T.gas.material;
    m.color.setHex(TAKTE[idx].c); m.emissive.setHex(idx === 2 ? 0xff5a00 : 0x000000); m.emissiveIntensity = idx === 2 ? 0.8 : 0; m.opacity = idx === 1 ? 0.55 : 0.4;
    const d = Math.abs(((phi % 720) - 360 + 540) % 720 - 540);
    T.spark.material.opacity = d < 22 ? 1 - d / 22 : 0;
    return idx;
  }

  /* ----- Animation ----- */
  let lastIdx = -1, taktUI = null;
  ticks.add(dt => {
    const w = [0, 3, 7][drive];
    wheelAngle += w * dt; crank += w * 3.2 * dt;
    for (const sp of spin) sp.o.rotation[sp.axis] = -wheelAngle * sp.k;
    animateEngine(crank);
    for (const sp of springs) { sp.g.scale.y = 1 + 0.035 * Math.sin(wheelAngle * 1.7 + sp.ph) * (drive ? 1 : 0); }
    const yaw = drive ? 0.22 * Math.sin(wheelAngle * 0.18) : 0;
    for (const wh of wheels) if (wh.front) wh.pivot.rotation.y = yaw;
    rack.position.z = -yaw * 0.9;
    if (mode === 'takt' && takt) {
      if (takt.auto) takt.phi = (takt.phi + dt * 60 * [0, 1, 2.6][drive]) % 720;
      const idx = animateTakt(takt.phi);
      if (idx !== lastIdx && taktUI) { lastIdx = idx; taktUI(idx); }
    }
  });
  // Drive: 0 aus, 1 langsam, 2 schnell
  const setDrive = k => { drive = k; };

  /* ----- Steuerung ----- */
  const FLOW = { ice: ['motor', 'getriebe', 'kardan', 'diff', 'achse', 'raeder'], ev: ['batteriepaket', 'inverter', 'emotor', 'achse', 'raeder'] };
  let flowOn = false, xrayVal = 0.3;
  const speeds = pills([{ id: 0, label: '⏸' }, { id: 1, label: '🐢' }, { id: 2, label: '🐇' }], 1, setDrive);
  const modeBar = pills([{ id: 'ice', label: '⛽ Verbrenner' }, { id: 'ev', label: '🔋 Elektro' }, { id: 'takt', label: '🔁 Viertakt' }], 'ice', setMode);
  modeBar.classList.add('modes');
  const bodySl = slider('Karosserie', { min: 0.05, max: 1, step: 0.01, value: 0.3, onInput: x => { bodyMat.opacity = x; bodyMat.depthWrite = x > 0.95; xrayVal = x; } });
  const expSl = v.explodeSlider('Explosion');
  const flowBtn = toggle('⚡ Kraftfluss', false, on => { flowOn = on; v.setFlow(FLOW[mode], on); });
  const taktPanel = el('div', { class: 'taktbox', hidden: '' });
  taktPanel.hidden = true;
  const taktSl = slider('Kurbelwinkel', { min: 0, max: 719, step: 1, value: 0, onInput: x => { takt.auto = false; takt.phi = x; playBtn.classList.remove('on'); } });
  const playBtn = toggle('▶ Auto', true, on => { takt.auto = on; });
  const taktTitle = el('h3'), taktText = el('p');
  taktPanel.append(taktTitle, taktText, el('div', { class: 'row' }, playBtn), taktSl);
  taktUI = idx => { taktTitle.textContent = TAKTE[idx].n; taktText.textContent = TAKTE[idx].t; taktSl.querySelector('input').value = String(Math.round(takt.phi)); };
  v.panel.dock.append(modeBar, el('button', { class: 'chip', text: '🏠', 'aria-label': 'Übersicht', onclick: () => v.overview() }), speeds, flowBtn, bodySl, expSl);
  v.panel.sheet.before(taktPanel);

  function setMode(m) {
    mode = m;
    v.showMode(m === 'takt' ? 'takt' : m);
    v.setFlow(FLOW[m] ?? null, flowOn && m !== 'takt');
    taktPanel.hidden = m !== 'takt';
    const car = m !== 'takt';
    flowBtn.hidden = !car; bodySl.hidden = !car; expSl.hidden = !car;
    for (const wh of wheels) wh.pivot.visible = car;
    if (m === 'takt') { v.deselect(); v.stage.shiftView(0.3); v.stage.flyTo(new THREE.Vector3(3.6, 2.2, 6.0), new THREE.Vector3(0, 0.8, 0), 1.1); v.panel.hide(); lastIdx = -1; }
    else { v.stage.flyTo(v.home.pos, v.home.target, 1.0); v.resetShift(); }
    v.buildChips(m);
  }
  for (const p of v.parts.values()) p.def.modes ??= ['ice', 'ev'];
  setMode('ice');
  return () => v.stage.dispose();
}
