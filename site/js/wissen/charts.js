// Diagramme für Wirtschaft: Bauzinsen nach Zinsbindung, EZB-Leitzins gegen Inflation. Reines SVG, keine Bibliothek.
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  for (const k of kids.flat()) if (k != null) n.append(k);
  return n;
};
const text = (x, y, s, attrs = {}) => { const t = svg('text', { x, y, fill: '#96a0b8', 'font-size': 11, ...attrs }); t.textContent = s; return t; };
const pct = (v, d = 2) => (v == null ? '–' : v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %');
const day = s => new Date(s).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
const getJson = async name => {
  const r = await fetch(new URL('../../data/' + name, import.meta.url), { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
};
const page = (...kids) => el('div', { class: 'tpage' }, ...kids);
const note = s => el('p', { class: 'hint', style: 'margin-top:12px;text-align:left', text: s });
const fail = body => body.append(page(el('div', { class: 'empty', text: 'Die Daten konnten nicht geladen werden.' })));

/* ---------- Bauzinsen ---------- */
export function openBauzins() {
  openOverlay('Bauzinsen aktuell', body => {
    getJson('bauzins.json').then(d => {
      const W = 360, H = 250, L = 38, R = 12, T = 18, B = 40;
      const all = [...d.unter70, ...d.bei80, ...d.ueber90];
      const lo = Math.floor((Math.min(...all) - 0.3) * 2) / 2, hi = Math.ceil((Math.max(...all) + 0.2) * 2) / 2;
      const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
      const slot = (W - L - R) / d.jahre.length, bw = Math.min(46, slot * 0.58);
      const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'Balkendiagramm der Bauzinsen' });
      for (let v = lo; v <= hi + 1e-9; v += 0.5) {
        s.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#2a3045', 'stroke-width': 1 }), text(L - 6, y(v) + 4, v.toLocaleString('de-DE', { minimumFractionDigits: 1 }), { 'text-anchor': 'end' }));
      }
      d.jahre.forEach((j, i) => {
        const cx = L + slot * (i + 0.5), v = d.bei80[i];
        const best = v === Math.min(...d.bei80);
        s.append(
          svg('rect', { x: cx - bw / 2, y: y(v), width: bw, height: H - B - y(v), rx: 6, fill: best ? '#34d399' : '#7c8cff', opacity: 0.92 }),
          svg('line', { x1: cx, x2: cx, y1: y(d.ueber90[i]), y2: y(d.unter70[i]), stroke: '#eef1f8', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.8 }),
          svg('line', { x1: cx - 6, x2: cx + 6, y1: y(d.ueber90[i]), y2: y(d.ueber90[i]), stroke: '#eef1f8', 'stroke-width': 2, opacity: 0.8 }),
          svg('line', { x1: cx - 6, x2: cx + 6, y1: y(d.unter70[i]), y2: y(d.unter70[i]), stroke: '#eef1f8', 'stroke-width': 2, opacity: 0.8 }),
          text(cx, y(d.ueber90[i]) - 6, pct(v), { 'text-anchor': 'middle', fill: '#eef1f8', 'font-size': 12, 'font-weight': 700 }),
          text(cx, H - B + 18, `${j} Jahre`, { 'text-anchor': 'middle', fill: '#eef1f8', 'font-size': 12 })
        );
      });
      const tbl = el('table', { class: 'tbl' },
        el('thead', {}, el('tr', {}, ['Zinsbindung', 'bis 70 %', '80 %', 'über 90 %'].map((h, i) => el('th', { class: i ? 'num' : '', text: h })))),
        el('tbody', {}, d.jahre.map((j, i) => el('tr', {}, el('td', { text: `${j} Jahre` }), ...[d.unter70, d.bei80, d.ueber90].map(a => el('td', { class: 'num', text: pct(a[i]) }))))));
      body.append(page(
        el('p', { class: 'intro', text: `Effektivzins für ein Baudarlehen nach Länge der Zinsbindung. Balken: Beleihungsauslauf 80 %. Strich darüber und darunter: von über 90 % (teurer) bis unter 70 % (günstiger). Stand: ${day(d.stand)}.` }),
        el('div', { class: 'chartbox' }, s),
        tbl,
        note(`Quelle: ${d.quelle}. Beispielwerte, kein Angebot. Bauzinsen folgen vor allem den Renditen langer Anleihen (Pfandbriefe) und nur indirekt dem EZB-Leitzins. Der tatsächliche Zins hängt von Bonität, Eigenkapital und Anbieter ab.`)
      ));
    }).catch(() => fail(body));
  });
}

/* ---------- EZB-Leitzins und Inflation ---------- */
const LINES = [
  { key: 'dfr', label: 'EZB-Zins (Einlagesatz)', color: '#fbbf24', step: true },
  { key: 'mro', label: 'Hauptrefinanzierungssatz', color: '#34d399', step: true, off: true },
  { key: 'euro', label: 'Inflation Euroraum', color: '#fb7185' },
  { key: 'de', label: 'Inflation Deutschland', color: '#7c8cff', dash: '5 4' }
];

export function openZinsInflation() {
  openOverlay('EZB-Zins und Inflation', body => {
    getJson('macro.json').then(d => {
      const years = { '2 Jahre': 24, '5 Jahre': 60, 'Alles': d.months.length };
      let span = '5 Jahre';
      const wrap = el('div', { class: 'chartbox' });
      const legend = el('div', { class: 'legend' });
      const stats = el('div', { class: 'msum' });
      const chips = el('div', { class: 'cchips' });
      const hidden = new Set(LINES.filter(l => l.off).map(l => l.key));
      const W = 360, H = 270, L = 34, R = 10, T = 12, B = 26;
      const lastVal = a => [...a].reverse().find(v => v != null) ?? null;

      function draw() {
        const n = Math.min(years[span], d.months.length), from = d.months.length - n;
        const months = d.months.slice(from);
        const series = LINES.filter(l => d[l.key]).map(l => ({ ...l, v: d[l.key].slice(from) }));
        const vis = series.filter(l => !hidden.has(l.key));
        const vals = vis.flatMap(l => l.v).filter(v => v != null);
        const lo = Math.min(0, Math.floor(Math.min(...vals, 0))), hi = Math.ceil(Math.max(...vals, 1) + 0.2);
        const x = i => L + (W - L - R) * (months.length > 1 ? i / (months.length - 1) : 0.5);
        const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
        const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': 'Liniendiagramm EZB-Zins und Inflation', style: 'touch-action:pan-y' });
        const step = hi - lo > 8 ? 2 : 1;
        for (let v = lo; v <= hi; v += step) s.append(svg('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: v === 0 ? '#5a6280' : '#2a3045' }), text(L - 5, y(v) + 4, String(v), { 'text-anchor': 'end' }));
        const yearsSeen = new Set();
        months.forEach((m, i) => { const yr = m.slice(0, 4); if (m.endsWith('-01') && !yearsSeen.has(yr)) { yearsSeen.add(yr); if (n <= 30 || Number(yr) % 2 === 0 || n <= 60) s.append(text(x(i), H - 8, yr, { 'text-anchor': 'middle' })); } });
        for (const l of vis) {
          let path = '';
          l.v.forEach((v, i) => {
            if (v == null) return;
            const first = path === '' || l.v[i - 1] == null;
            if (l.step && !first) path += `H${x(i).toFixed(1)}V${y(v).toFixed(1)}`;
            else path += `${first ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
          });
          s.append(svg('path', { d: path, fill: 'none', stroke: l.color, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-dasharray': l.dash ?? '' }));
        }
        const cross = svg('line', { y1: T, y2: H - B, stroke: '#eef1f8', 'stroke-width': 1, opacity: 0, 'pointer-events': 'none' });
        const dots = vis.map(l => svg('circle', { r: 4, fill: l.color, stroke: '#0b0d12', 'stroke-width': 1.5, opacity: 0, 'pointer-events': 'none' }));
        s.append(cross, ...dots);
        const tip = el('div', { class: 'ctip', hidden: '' });
        const show = i => {
          i = Math.max(0, Math.min(months.length - 1, i));
          cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('opacity', 0.5);
          vis.forEach((l, k) => { const v = l.v[i]; dots[k].setAttribute('opacity', v == null ? 0 : 1); if (v != null) { dots[k].setAttribute('cx', x(i)); dots[k].setAttribute('cy', y(v)); } });
          const [yy, mm] = months[i].split('-');
          const name = new Date(Number(yy), Number(mm) - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
          tip.replaceChildren(el('b', { text: name }), ...vis.map(l => el('div', {}, el('span', { class: 'dot', style: `background:${l.color}` }), `${l.label}: ${pct(l.v[i])}`)));
          tip.hidden = false;
          tip.style.left = Math.min(Math.max((x(i) / W) * 100, 24), 76) + '%';
        };
        const move = e => { const r = s.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; show(Math.round(((px - L) / (W - L - R)) * (months.length - 1))); };
        s.addEventListener('pointerdown', move);
        s.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) move(e); });
        wrap.replaceChildren(tip, s);
        show(months.length - 1);

        legend.replaceChildren(...series.map(l => el('button', { class: 'lg' + (hidden.has(l.key) ? ' off' : ''), onclick: () => { hidden.has(l.key) ? hidden.delete(l.key) : hidden.add(l.key); draw(); } }, el('span', { class: 'dot', style: `background:${l.color}` }), l.label)));
        const last = i => d[i]?.[d[i].length - 1];
        const lastIdx = d.months.length - 1;
        stats.replaceChildren(el('span', {}, 'EZB-Zins ', el('b', { text: pct(d.dfr[lastIdx]) })), el('span', {}, 'Inflation Euroraum ', el('b', { text: pct(lastVal(d.euro)) })), d.de ? el('span', {}, 'Deutschland ', el('b', { text: pct(lastVal(d.de)) })) : null);
        chips.replaceChildren(...Object.keys(years).map(k => el('button', { class: 'chip' + (k === span ? ' on' : ''), text: k, onclick: () => { span = k; draw(); } })));
      }
      draw();
      const lastMonth = new Date(d.months[d.euro.findLastIndex(v => v != null)] + '-01').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
      body.append(page(
        el('p', { class: 'intro', text: 'Der EZB-Zins (Einlagesatz, der Zins, der heute meist als EZB-Zins genannt wird) im Vergleich zur Inflationsrate, also der Preisänderung gegenüber dem Vorjahresmonat. Tippe oder fahre über das Diagramm, um einzelne Monate abzulesen. Die Legende blendet Linien ein und aus, dort lässt sich auch der Hauptrefinanzierungssatz zuschalten.' }),
        stats, chips, wrap, legend,
        note(`Quellen: Datenportal der Europäischen Zentralbank (Zinsen) und Eurostat/EZB (Verbraucherpreisindex HVPI für Euroraum und Deutschland). Letzter veröffentlichter Inflationswert: ${lastMonth}; der neueste Monat erscheint erst, wenn Eurostat ihn veröffentlicht hat. Der Zins gilt ab dem Tag seiner Änderung, im Diagramm pro Monat dargestellt. Abgerufen: ${day(d.updated)}.`)
      ));
    }).catch(() => fail(body));
  });
}
