import { el } from '../util.js';
import { openOverlay } from '../overlay.js';
import { ELEMENTS } from './elements-data.js';
import { bottomPanel, kv, pills } from './ui3d.js';
import { nf } from './fmt.js';

const CATS = [
  ['Alkalimetalle', '#ff9e7d'], ['Erdalkalimetalle', '#ffc971'], ['Übergangsmetalle', '#8ec5ff'], ['Metalle', '#9be0b0'],
  ['Halbmetalle', '#4fd1c5'], ['Nichtmetalle', '#e2f26b'], ['Halogene', '#ff9bd2'], ['Edelgase', '#b9a4ff'],
  ['Lanthanoide', '#f2d7a0'], ['Actinoide', '#e6b3a1']
];
const CAT_COLOR = Object.fromEntries(CATS);
const PHASE_COLOR = { fest: '#9aa7c7', flüssig: '#5fd0ff', gasförmig: '#ffb86b', unbekannt: '#3a4059' };
const MODES = [
  { id: 'cat', label: 'Kategorie' }, { id: 'phase', label: 'Zustand' }, { id: 'en', label: 'Elektronegativität' },
  { id: 'dens', label: 'Dichte' }, { id: 'melt', label: 'Schmelzpunkt' }
];

// Position im klassischen 18-Spalten-Schema; Lanthanoide und Actinoide in eigenen Zeilen
function pos(z) {
  if (z === 1) return [1, 1];
  if (z === 2) return [18, 1];
  if (z <= 10) return [z <= 4 ? z - 2 : z + 8, 2];
  if (z <= 18) return [z <= 12 ? z - 10 : z, 3];
  if (z <= 36) return [z - 18, 4];
  if (z <= 54) return [z - 36, 5];
  if (z <= 56) return [z - 54, 6];
  if (z <= 71) return [z - 57 + 3, 9];
  if (z <= 86) return [z - 68, 6];
  if (z <= 88) return [z - 86, 7];
  if (z <= 103) return [z - 89 + 3, 10];
  return [z - 100, 7];
}
const group = z => { const [c, r] = pos(z); return r >= 9 ? null : c; };
const period = z => { const [, r] = pos(z); return r === 9 ? 6 : r === 10 ? 7 : r; };

const grad = t => `hsl(${Math.round(230 - 215 * Math.min(1, Math.max(0, t)))} 75% 62%)`;
const SCALES = {
  en: { get: e => e[8], t: v => (v - 0.7) / 3.3, fmt: v => nf(v, 2), min: '0,7', max: '3,98' },
  dens: { get: e => e[7], t: v => (Math.log10(v) + 3) / 4.7, fmt: v => nf(v, 3), min: '0,0001 g/cm³', max: '22,6 g/cm³' },
  melt: { get: e => e[5], t: v => (Math.log10(v) - 0) / 3.7, fmt: v => nf(v, 0), min: '1 K', max: '3.700 K' }
};

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

function bohrModel(e) {
  const root = svg('svg', { viewBox: '0 0 220 220', class: 'bohr', role: 'img', 'aria-label': `Bohrsches Atommodell von ${e[2]}` });
  const [cx, cy] = [110, 110], shells = e[9];
  root.append(svg('circle', { cx, cy, r: 11, fill: '#fbbf24' }));
  const lab = svg('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#0b0d12' });
  lab.textContent = e[1];
  root.append(lab);
  shells.forEach((n, k) => {
    const r = 26 + k * ((100 - 26) / Math.max(shells.length - 1, 4));
    root.append(svg('circle', { cx, cy, r, fill: 'none', stroke: '#2f3a63', 'stroke-width': 1 }));
    const g = svg('g', { class: 'sh', style: `--t:${(7 + k * 3) * (k % 2 ? 1 : 1)}s;animation-direction:${k % 2 ? 'reverse' : 'normal'}` });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      g.append(svg('circle', { cx: cx + r * Math.cos(a), cy: cy + r * Math.sin(a), r: 3.3, fill: '#7c8cff' }));
    }
    root.append(g);
  });
  return root;
}

const tempText = k => (k == null ? 'unbekannt' : `${nf(k, 1)} K (${nf(k - 273.15, 1)} °C)`);

export function openPeriodic() { openOverlay('Periodensystem', build, { full: true }); }

function build(host) {
  let mode = 'cat', query = '', selected = null;
  const off = new Set();
  const panel = bottomPanel(host);

  const page = el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column' });
  const modeBar = el('div', { class: 'tabs', style: 'padding:0 12px 6px' });
  const legend = el('div', { class: 'legend' });
  const search = el('input', { class: 'search', type: 'search', placeholder: 'Name, Symbol oder Zahl', style: 'margin:0 12px 8px;width:calc(100% - 24px)' });
  const wrap = el('div', { class: 'ptwrap', style: 'flex:1;touch-action:auto' });
  const grid = el('div', { class: 'pt', style: 'grid-template-rows:repeat(7,50px) 12px repeat(2,50px)' });
  wrap.append(grid, el('div', { style: 'height:240px' }));
  page.append(modeBar, search, legend, wrap);
  host.prepend(page);

  const tiles = new Map();
  for (const e of ELEMENTS) {
    const [c, r] = pos(e[0]);
    const b = el('button', { 'aria-label': e[2] }, el('i', { text: String(e[0]) }), el('b', { text: e[1] }), el('small', { text: e[2], style: 'max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }));
    b.style.gridColumn = c; b.style.gridRow = r;
    b.addEventListener('click', () => select(e));
    tiles.set(e[0], b);
    grid.append(b);
  }
  for (const [r, txt] of [[6, '57–71'], [7, '89–103']]) {
    const g = el('div', { class: 'gap', text: txt });
    g.style.gridColumn = 3; g.style.gridRow = r;
    grid.append(g);
  }

  const colorOf = e => {
    if (mode === 'cat') return CAT_COLOR[e[4]];
    if (mode === 'phase') return PHASE_COLOR[e[11]] ?? PHASE_COLOR.unbekannt;
    const s = SCALES[mode], v = s.get(e);
    return v == null ? '#3a4059' : grad(s.t(v));
  };
  const matches = e => {
    if (!query) return true;
    const q = query.toLowerCase();
    return e[2].toLowerCase().includes(q) || e[1].toLowerCase() === q || String(e[0]) === q;
  };
  function paint() {
    for (const e of ELEMENTS) {
      const b = tiles.get(e[0]);
      b.style.setProperty('--c', colorOf(e));
      b.classList.toggle('dim', !matches(e) || (mode === 'cat' && off.has(e[4])));
      b.style.outline = selected === e[0] ? '2px solid #fff' : '';
    }
    legend.replaceChildren();
    if (mode === 'cat') {
      for (const [name, color] of CATS) {
        legend.append(el('button', { class: 'chip' + (off.has(name) ? ' off' : ''), text: name, style: `background:${color}`, onclick: () => { off.has(name) ? off.delete(name) : off.add(name); paint(); } }));
      }
    } else if (mode === 'phase') {
      for (const [k, c] of Object.entries(PHASE_COLOR)) legend.append(el('span', { class: 'chip', text: k, style: `background:${c}` }));
      legend.append(el('span', { class: 'hint', text: 'bei 25 °C und Normaldruck' }));
    } else {
      const s = SCALES[mode];
      legend.append(el('span', { class: 'hint', text: s.min }), el('span', { style: `flex:1;min-width:120px;height:10px;border-radius:5px;align-self:center;background:linear-gradient(90deg,${grad(0)},${grad(0.5)},${grad(1)})` }), el('span', { class: 'hint', text: s.max }));
      if (mode !== 'en') legend.append(el('span', { class: 'hint', text: '(logarithmisch, grau = unbekannt)' }));
    }
  }

  function select(e) {
    selected = e[0];
    paint();
    const z = e[0], unknown = z >= 104;
    const gas = e[11] === 'gasförmig';
    const radio = z === 43 || z === 61 || z >= 84;
    panel.show(
      el('h3', { text: `${e[2]} (${e[1]})` }),
      el('div', { class: 'sub', text: `Ordnungszahl ${z} · ${e[4]}${radio ? ' · radioaktiv' : ''}` }),
      bohrModel(e),
      el('div', { class: 'hint', text: `Schalen: ${e[9].join(' · ')} Elektronen` }),
      kv([
        ['Atommasse', `${nf(e[3], 4)} u${radio && z >= 84 || z === 43 || z === 61 ? ' (stabilstes Isotop)' : ''}`],
        ['Gruppe / Periode', `${group(z) ?? '–'} / ${period(z)}`],
        ['Zustand bei 25 °C', e[11]],
        ['Dichte', e[7] == null ? 'unbekannt' : `${nf(e[7], 4)} ${gas ? 'g/L' : 'g/cm³'}`],
        ['Schmelzpunkt', tempText(e[5])],
        ['Siedepunkt', tempText(e[6])],
        ['Elektronegativität', e[8] == null ? '–' : nf(e[8], 2)],
        ['Konfiguration', e[10].replace(/^\*/, '')],
        ['Entdeckung', e[12] || 'unbekannt']
      ]),
      unknown ? el('p', { class: 'hint', text: 'Bei diesem Element sind viele Werte nur berechnet oder geschätzt, weil nur wenige Atome hergestellt wurden.' }) : null,
      el('p', { class: 'hint', text: 'Zahlen: Periodic-Table-JSON, CC BY-SA 3.0.' })
    );
  }

  search.addEventListener('input', () => {
    query = search.value.trim();
    paint();
    const hit = ELEMENTS.find(matches);
    if (query && hit) tiles.get(hit[0]).scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
  });
  modeBar.append(...MODES.map(m => el('button', { class: 'chip' + (m.id === mode ? ' on' : ''), text: m.label, 'data-id': m.id, onclick: () => {
    mode = m.id;
    [...modeBar.children].forEach(c => c.classList.toggle('on', c.dataset.id === m.id));
    paint();
  } })));
  paint();
  return () => {};
}
