// Kleine Rechner: Einheiten, Zinseszins, Zahlensysteme
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';

const fmtNum = (x, max = 8) => {
  if (!isFinite(x)) return '–';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e12 || a < 1e-6) return x.toExponential(5).replace('.', ',').replace('e+', ' · 10^').replace('e-', ' · 10^−');
  return new Intl.NumberFormat('de-DE', { maximumSignificantDigits: max }).format(x);
};
const parse = s => Number(String(s).trim().replace(/\./g, m => m).replace(',', '.'));

// ---------- Einheiten ----------
// Alle Faktoren zur Basiseinheit (SI). Temperatur wird gesondert behandelt.
const UNITS = {
  Länge: { base: 'm', list: [['Meter', 'm', 1], ['Kilometer', 'km', 1000], ['Zentimeter', 'cm', 0.01], ['Millimeter', 'mm', 0.001], ['Meile', 'mi', 1609.344], ['Seemeile', 'sm', 1852], ['Yard', 'yd', 0.9144], ['Fuß', 'ft', 0.3048], ['Zoll', 'in', 0.0254], ['Lichtjahr', 'ly', 9.4607304725808e15], ['Astronomische Einheit', 'AE', 149597870700]] },
  Masse: { base: 'kg', list: [['Kilogramm', 'kg', 1], ['Gramm', 'g', 0.001], ['Tonne', 't', 1000], ['Pfund (metrisch)', 'Pfd', 0.5], ['Pound', 'lb', 0.45359237], ['Unze', 'oz', 0.028349523125], ['Stone', 'st', 6.35029318]] },
  Zeit: { base: 's', list: [['Sekunde', 's', 1], ['Minute', 'min', 60], ['Stunde', 'h', 3600], ['Tag', 'd', 86400], ['Woche', 'Wo', 604800], ['Jahr (365,25 d)', 'a', 31557600]] },
  Fläche: { base: 'm²', list: [['Quadratmeter', 'm²', 1], ['Quadratkilometer', 'km²', 1e6], ['Hektar', 'ha', 1e4], ['Ar', 'a', 100], ['Quadratfuß', 'ft²', 0.09290304], ['Acre', 'ac', 4046.8564224], ['Quadratmeile', 'mi²', 2589988.110336]] },
  Volumen: { base: 'l', list: [['Liter', 'l', 1], ['Milliliter', 'ml', 0.001], ['Kubikmeter', 'm³', 1000], ['US-Gallone', 'gal', 3.785411784], ['US-Fluid-Unze', 'fl oz', 0.0295735295625], ['US-Cup', 'cup', 0.2365882365], ['Teelöffel (US)', 'tsp', 0.00492892159375]] },
  Geschwindigkeit: { base: 'm/s', list: [['Meter pro Sekunde', 'm/s', 1], ['Kilometer pro Stunde', 'km/h', 1 / 3.6], ['Meilen pro Stunde', 'mph', 0.44704], ['Knoten', 'kn', 1852 / 3600], ['Mach (Luft, 20 °C)', 'Ma', 343], ['Lichtgeschwindigkeit', 'c', 299792458]] },
  Energie: { base: 'J', list: [['Joule', 'J', 1], ['Kilojoule', 'kJ', 1000], ['Kilowattstunde', 'kWh', 3.6e6], ['Kalorie', 'cal', 4.184], ['Kilokalorie', 'kcal', 4184], ['Elektronenvolt', 'eV', 1.602176634e-19], ['BTU', 'BTU', 1055.05585262]] },
  Leistung: { base: 'W', list: [['Watt', 'W', 1], ['Kilowatt', 'kW', 1000], ['Pferdestärke (PS)', 'PS', 735.49875], ['Horsepower', 'hp', 745.69987158]] },
  Druck: { base: 'Pa', list: [['Pascal', 'Pa', 1], ['Bar', 'bar', 1e5], ['Hektopascal', 'hPa', 100], ['Atmosphäre', 'atm', 101325], ['Torr / mmHg', 'Torr', 101325 / 760], ['PSI', 'psi', 6894.757293168]] },
  Daten: { base: 'Byte', list: [['Bit', 'bit', 0.125], ['Byte', 'B', 1], ['Kilobyte (1000)', 'kB', 1e3], ['Megabyte', 'MB', 1e6], ['Gigabyte', 'GB', 1e9], ['Terabyte', 'TB', 1e12], ['Kibibyte (1024)', 'KiB', 1024], ['Mebibyte', 'MiB', 1048576], ['Gibibyte', 'GiB', 1073741824]] },
  Temperatur: { temp: true, list: [['Celsius', '°C'], ['Fahrenheit', '°F'], ['Kelvin', 'K']] }
};
const toC = (v, u) => u === '°C' ? v : u === '°F' ? (v - 32) * 5 / 9 : v - 273.15;
const fromC = (c, u) => u === '°C' ? c : u === '°F' ? c * 9 / 5 + 32 : c + 273.15;

export function openUnits() {
  openOverlay('Einheiten umrechnen', body => {
    let cat = store('cat', 'Länge');
    const catBar = el('div', { class: 'tabs' });
    const val = el('input', { class: 'search', type: 'text', inputmode: 'decimal', value: store('val', '1'), 'aria-label': 'Wert' });
    const from = el('select', { 'aria-label': 'Von' });
    const to = el('select', { 'aria-label': 'Nach' });
    const out = el('div', { class: 'big mono' });
    const all = el('div', { class: 'tscroll' });
    const swap = el('button', { class: 'chip swapbtn', text: '⇅', 'aria-label': 'Tauschen', onclick: () => { const a = from.value; from.value = to.value; to.value = a; calc(); } });
    function store(k, d) { try { return localStorage.getItem('unit_' + k) ?? d; } catch { return d; } }
    function save() { try { localStorage.setItem('unit_cat', cat); localStorage.setItem('unit_val', val.value); } catch {} }
    function fill() {
      const l = UNITS[cat].list;
      for (const s of [from, to]) s.replaceChildren(...l.map(u => el('option', { value: u[1], text: `${u[0]} (${u[1]})` })));
      from.value = l[0][1]; to.value = l[1][1];
      for (const b of catBar.children) b.classList.toggle('on', b.dataset.c === cat);
      calc();
    }
    function convert(v, f, t) {
      const U = UNITS[cat];
      if (U.temp) return fromC(toC(v, f), t);
      const g = u => U.list.find(x => x[1] === u)[2];
      return v * g(f) / g(t);
    }
    function calc() {
      const v = parse(val.value);
      save();
      if (Number.isNaN(v)) { out.textContent = '–'; all.replaceChildren(); return; }
      out.textContent = `${fmtNum(convert(v, from.value, to.value))} ${to.value}`;
      const rows = UNITS[cat].list.map(u => el('tr', {}, el('td', { text: u[0] }), el('td', { class: 'num mono', text: `${fmtNum(convert(v, from.value, u[1]))} ${u[1]}` })));
      all.replaceChildren(el('table', { class: 'tbl' }, el('tbody', {}, rows)));
    }
    for (const c of Object.keys(UNITS)) catBar.append(el('button', { class: 'chip', 'data-c': c, text: c, onclick: () => { cat = c; fill(); } }));
    if (!UNITS[cat]) cat = 'Länge';
    for (const n of [val, from, to]) n.addEventListener('input', calc);
    body.append(el('div', { class: 'tool' }, catBar, el('label', {}, 'Wert', val), el('div', { class: 'row' }, el('label', {}, 'Von', from), swap, el('label', {}, 'Nach', to)), out, el('h3', { class: 'ghead', text: 'In allen Einheiten' }), all));
    fill();
  });
}

// ---------- Zinseszins ----------
export function openInterest() {
  openOverlay('Zinseszins und Sparplan', body => {
    const inp = (label, v, step = '1') => { const i = el('input', { class: 'search', type: 'number', inputmode: 'decimal', value: v, step, min: '0' }); i.addEventListener('input', calc); return [i, el('label', {}, label, i)]; };
    const [start, l1] = inp('Startkapital (€)', '1000');
    const [rate, l2] = inp('Monatlich sparen (€)', '100');
    const [zins, l3] = inp('Zins pro Jahr (%)', '5', '0.1');
    const [jahre, l4] = inp('Laufzeit (Jahre)', '20');
    const res = el('div', { class: 'tool' });
    const eur = x => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(x);
    function calc() {
      const k0 = +start.value || 0, m = +rate.value || 0, p = (+zins.value || 0) / 100, y = Math.min(80, Math.max(0, Math.floor(+jahre.value || 0)));
      // monatliche Verzinsung mit effektivem Jahreszins p: Monatsfaktor = (1+p)^(1/12)
      const q = Math.pow(1 + p, 1 / 12);
      let k = k0, rows = [];
      for (let mo = 1; mo <= y * 12; mo++) { k = k * q + m; if (mo % 12 === 0) rows.push([mo / 12, k0 + m * mo, k]); }
      const einz = k0 + m * y * 12;
      res.replaceChildren(
        el('div', { class: 'big', text: eur(k) }),
        el('p', { class: 'intro', text: `Eingezahlt ${eur(einz)}, Zinsen ${eur(k - einz)}. Ohne Steuern und Gebühren, Zins ist der effektive Jahreszins, Einzahlung jeweils am Monatsende.` }),
        p > 0 ? el('p', { class: 'intro', text: `Verdopplung ohne Sparrate nach etwa ${(Math.log(2) / Math.log(1 + p)).toFixed(1).replace('.', ',')} Jahren (Faustregel: 72 ÷ Zinssatz = ${(72 / (p * 100)).toFixed(1).replace('.', ',')}).` }) : '',
        el('div', { class: 'tscroll' }, el('table', { class: 'tbl' }, el('thead', {}, el('tr', {}, ['Jahr', 'Eingezahlt', 'Wert'].map(t => el('th', { text: t })))),
          el('tbody', {}, rows.map(r => el('tr', {}, el('td', { class: 'num', text: r[0] }), el('td', { class: 'num', text: eur(r[1]) }), el('td', { class: 'num', text: eur(r[2]) }))))))
      );
    }
    body.append(el('div', { class: 'tool' }, l1, l2, l3, l4), res);
    calc();
  });
}

// ---------- Zahlensysteme ----------
export function openBases() {
  openOverlay('Zahlensysteme', body => {
    const fields = [['Dezimal', 10, /^-?[0-9]+$/], ['Binär', 2, /^-?[01]+$/], ['Oktal', 8, /^-?[0-7]+$/], ['Hexadezimal', 16, /^-?[0-9a-f]+$/i]];
    const inputs = fields.map(([name, base, re]) => {
      const i = el('input', { class: 'search mono', type: 'text', autocapitalize: 'off', autocomplete: 'off', spellcheck: 'false', placeholder: name });
      i.addEventListener('input', () => {
        const s = i.value.trim().replace(/[\s_]/g, '');
        if (!s) { inputs.forEach(x => { if (x !== i) x.value = ''; }); info.textContent = ''; return; }
        if (!re.test(s)) { info.textContent = `Ungültige Ziffer für ${name}.`; return; }
        const neg = s.startsWith('-');
        const digits = neg ? s.slice(1) : s;
        let n = 0n;
        for (const ch of digits.toLowerCase()) n = n * BigInt(base) + BigInt(parseInt(ch, 36));
        if (neg) n = -n;
        inputs.forEach((x, k) => { if (x !== i) x.value = n.toString(fields[k][1]).toUpperCase(); });
        const bits = (n < 0n ? -n : n).toString(2).length;
        info.textContent = `${bits} Bit${bits === 1 ? '' : 's'} nötig (ohne Vorzeichen). Beliebig große Zahlen sind möglich.`;
      });
      return i;
    });
    const info = el('p', { class: 'intro' });
    body.append(el('div', { class: 'tool' }, ...fields.map(([n], k) => el('label', {}, n, inputs[k])), info,
      el('p', { class: 'intro', text: 'Tipp: Binär geht schnell im Kopf, wenn man die Zweierpotenzen kennt: 1, 2, 4, 8, 16, 32, 64, 128 …' })));
  });
}
