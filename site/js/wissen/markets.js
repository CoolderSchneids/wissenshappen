// Wirtschaftstabellen: DAX, größte Unternehmen der USA und Chinas. Daten: data/markets.json (vom Update-Skript).
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';
import { FIRMEN } from './firmen.js';

const VIEWS = [
  { id: 'dax', label: '🇩🇪 DAX', title: 'DAX-Unternehmen', hint: 'Alle 40 DAX-Unternehmen nach Börsenwert. Die Reihenfolge wird einmal am Tag neu berechnet, Kurs und Veränderung laufen live. Tipp auf eine Überschrift sortiert um, Tipp auf ein Unternehmen zeigt eine Kurzbeschreibung.' },
  { id: 'usa', label: '🇺🇸 USA', title: 'Größte US-Unternehmen', hint: 'Die 50 größten US-Unternehmen nach Börsenwert (in US-Dollar). Die Reihenfolge wird einmal am Tag neu berechnet, Kurs und Veränderung laufen live.' },
  { id: 'china', label: '🇨🇳 China', title: 'Größte chinesische Unternehmen', hint: 'Die 50 größten Unternehmen Chinas nach Börsenwert (in US-Dollar; Shanghai, Shenzhen, Hongkong, US-Notierungen). Die Reihenfolge wird einmal am Tag neu berechnet, Kurs und Veränderung laufen live.' },
  { id: 'welt', label: '🌍 Welt', title: 'Größte Unternehmen der Welt', hint: 'Die 20 weltweit wertvollsten börsennotierten Unternehmen nach Börsenwert (in US-Dollar). Die Reihenfolge wird einmal am Tag neu berechnet, Kurs und Veränderung laufen live.' }
];
const de = (x, o) => new Intl.NumberFormat('de-DE', o).format(x);
const money = (v, cur) => { try { return de(v, { style: 'currency', currency: cur, maximumFractionDigits: v >= 1000 ? 0 : 2 }); } catch { return `${de(v, { maximumFractionDigits: 2 })} ${cur}`; } };
const cap = (v, cur) => {
  if (v == null) return '–';
  const sym = cur === 'EUR' ? '€' : '$';
  return v >= 1e12 ? `${de(v / 1e12, { maximumFractionDigits: 2 })} Bio. ${sym}` : `${de(v / 1e9, { maximumFractionDigits: v >= 1e10 ? 0 : 1 })} Mrd. ${sym}`;
};
const when = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' Uhr';
};

let cache = null;
async function load() {
  if (cache && Date.now() - cache.at < 120000) return cache.data;
  const r = await fetch(new URL('../../data/markets.json', import.meta.url), { cache: 'no-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const data = await r.json();
  cache = { at: Date.now(), data };
  return data;
}

export function openMarkets(start = 'dax') {
  openOverlay('Wirtschaft', body => {
    let view = VIEWS.find(v => v.id === start) ?? VIEWS[0];
    let sortKey = 'n', dir = 1, q = '', openSym = null;
    const tabs = el('div', { class: 'tabs' });
    const info = el('p', { class: 'intro' });
    const stamp = el('p', { class: 'stamp' });
    const sum = el('div', { class: 'msum' });
    const search = el('input', { class: 'search', type: 'search', placeholder: 'Unternehmen suchen …', 'aria-label': 'Suchen' });
    const wrap = el('div', { class: 'tscroll' });
    const note = el('p', { class: 'hubnote', text: 'Kurse von Yahoo Finance, je nach Börse bis zu 15 Minuten oder mehr verzögert, außerhalb der Handelszeiten gilt der letzte Schlusskurs. Die Tabellen werden werktags mehrmals aktualisiert, die Börsenwerte (Basis: Stand vom 23.12.2026 und Aktienkurs) einmal täglich. Keine Anlageberatung, ohne Gewähr.' });
    let data = null;

    const ALLCOLS = [['rank', '#', 'num'], ['n', 'Unternehmen', ''], ['c', 'Heute', 'num'], ['cap', 'Wert', 'num']];
    const val = (r, k, i) => (k === 'rank' ? i : k === 'cap' ? (r.usd ?? r.m ?? -1) : k === 'n' ? r.n.toLowerCase() : (r[k] ?? -1e9));

    function render() {
      for (const b of tabs.children) b.classList.toggle('on', b.dataset.id === view.id);
      info.textContent = view.hint.replace(' Tipp auf eine Überschrift sortiert um, Tipp auf ein Unternehmen zeigt eine Kurzbeschreibung.', '') + ' Tipp auf ein Unternehmen zeigt eine Kurzbeschreibung.';
      const set = data?.[view.id];
      if (!set?.rows?.length) {
        sum.replaceChildren(); stamp.textContent = '';
        wrap.replaceChildren(el('div', { class: 'empty', text: data ? 'Für diese Tabelle gibt es noch keine Daten. Sie erscheinen nach dem nächsten Update.' : 'Daten konnten nicht geladen werden.' }));
        return;
      }
      const rows = set.rows.map((r, i) => ({ ...r, i: i + 1 }));
      const hasCap = rows.some(r => (r.usd ?? r.m) > 0);
      const COLS = ALLCOLS.filter(c => hasCap || (c[0] !== 'rank' && c[0] !== 'cap'));
      if (!hasCap && (sortKey === 'rank' || sortKey === 'cap')) { sortKey = 'n'; dir = 1; }
      stamp.textContent = `Stand der Kurse: ${when(set.asOf)}` + (hasCap && data.orderDate ? ` · Rangliste und Börsenwert: ${new Date(data.orderDate).toLocaleDateString('de-DE')}` : '');
      const up = rows.filter(r => r.c > 0).length, down = rows.filter(r => r.c < 0).length;
      const total = rows.reduce((n, r) => n + (r.usd ?? r.m ?? 0), 0);
      const cur = view.id === 'dax' ? 'EUR' : 'USD';
      sum.replaceChildren(...[
        el('span', {}, el('b', { text: String(rows.length) }), ' Unternehmen'),
        el('span', {}, el('b', { class: 'up', text: String(up) }), ' im Plus'),
        el('span', {}, el('b', { class: 'down', text: String(down) }), ' im Minus'),
        hasCap ? el('span', {}, 'zusammen ', el('b', { text: cap(total, cur) })) : null
      ].filter(Boolean));
      const shown = rows.filter(r => !q || r.n.toLowerCase().includes(q) || r.s.toLowerCase().includes(q));
      shown.sort((a, b) => {
        const x = val(a, sortKey, a.i), y = val(b, sortKey, b.i);
        return (x < y ? -1 : x > y ? 1 : 0) * dir || a.i - b.i;
      });
      const head = el('tr', {}, COLS.map(([k, t, c]) => el('th', { class: c + (k === sortKey ? ' sorted' : ''), onclick: () => { if (sortKey === k) dir = -dir; else { sortKey = k; dir = k === 'n' || k === 'rank' ? 1 : -1; } render(); } },
        t + (k === sortKey ? (dir > 0 ? ' ▲' : ' ▼') : ''))));
      const detail = (r, ncols) => {
        const f = FIRMEN[r.s];
        const facts = [`Kurs ${money(r.p, r.cur)}`, hasCap ? `Börsenwert ${cap(r.usd ?? r.m, cur)}` : null, `Symbol ${r.s}`].filter(Boolean).join(' · ');
        return el('tr', { class: 'detail' }, el('td', { colspan: String(ncols) },
          f ? el('div', { class: 'dbr', text: f.branche }) : null,
          el('div', { class: 'dtx', text: f ? f.text : 'Für dieses Unternehmen gibt es noch keine Beschreibung.' }),
          el('div', { class: 'dfa', text: facts })));
      };
      const toggle = (tr, r) => {
        const tb = tr.parentNode, next = tr.nextSibling;
        const was = next?.classList?.contains('detail');
        for (const d of tb.querySelectorAll('tr.detail')) { d.previousSibling?.classList.remove('openrow'); d.remove(); }
        if (was) { openSym = null; return; }
        openSym = r.s; tr.classList.add('openrow'); tr.after(detail(r, COLS.length));
      };
      const trs = shown.map(r => { const tr = el('tr', { class: 'clickable' + (openSym === r.s ? ' openrow' : ''), onclick: () => toggle(tr, r) },
        hasCap ? el('td', { class: 'num dim', text: String(r.i) }) : null,
        el('td', {}, el('div', { class: 'cn', text: r.n }), el('div', { class: 'cs', text: money(r.p, r.cur) + ' · ' + r.s.replace(/\.(DE|HK|SS|SZ)$/, '') + (/\.(HK|SS|SZ)$/.test(r.s) ? ' ' + ({ HK: 'HK', SS: 'SH', SZ: 'SZ' })[r.s.split('.').pop()] : '') })),
        el('td', { class: 'num ' + (r.c > 0 ? 'up' : r.c < 0 ? 'down' : ''), text: r.c == null ? '–' : `${r.c > 0 ? '+' : r.c < 0 ? '−' : ''}${de(Math.abs(r.c), { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %` }),
        hasCap ? el('td', { class: 'num', text: cap(r.usd ?? r.m, cur) }) : null);
        return openSym === r.s ? [tr, detail(r, COLS.length)] : tr; }).flat();
      wrap.replaceChildren(el('table', { class: 'tbl mk' }, el('thead', {}, head), el('tbody', {}, trs.length ? trs : el('tr', {}, el('td', { colspan: String(COLS.length), class: 'dim', text: 'Nichts gefunden.' })))));
    }

    const buildTabs = () => {
      const have = VIEWS.filter(v => data?.[v.id]?.rows?.length);
      tabs.replaceChildren(...have.map(v => el('button', { class: 'chip', 'data-id': v.id, text: v.label, onclick: () => { view = v; sortKey = data[v.id].rows.some(r => (r.usd ?? r.m) > 0) ? 'rank' : 'n'; dir = 1; render(); } })));
      tabs.hidden = have.length < 2;
    };
    search.addEventListener('input', () => { q = search.value.trim().toLowerCase(); render(); });
    body.append(el('div', { class: 'tpage' }, tabs, info, sum, stamp, search, wrap, note));
    wrap.replaceChildren(el('div', { class: 'empty', text: 'Lädt …' }));
    load().then(d => { data = d; buildTabs(); const first = VIEWS.find(v => d?.[v.id]?.rows?.length); if (first && !d?.[view.id]?.rows?.length) view = first; if (data?.[view.id]?.rows?.some(r => (r.usd ?? r.m) > 0)) sortKey = 'rank'; render(); }).catch(() => { data = null; render(); });
  });
}
