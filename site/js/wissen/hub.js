// Übersicht des Reiters „Wissen“: Modelle, Nachschlagewerke, Rechner. Alles lädt erst beim Öffnen.
import { el } from '../util.js';
import { TABLES } from './catalog.js';

const lazy = (path, fn, ...args) => async () => { const m = await import(path); m[fn](...args); };

const SECTIONS = [
  { title: 'Wirtschaft', items: [
    { icon: '🏠', name: 'Bauzinsen', desc: 'Zins nach 5, 10, 15, 20 Jahren Bindung', kw: 'bauzinsen baufinanzierung hypothek kredit immobilie zinsbindung zins diagramm graph', open: lazy('./charts.js', 'openBauzins') },
    { icon: '📉', name: 'EZB-Zins und Inflation', desc: 'Leitzins gegen Teuerung, seit 2019', kw: 'ezb leitzins zins inflation teuerung preise euro diagramm graph', open: lazy('./charts.js', 'openZinsInflation') },
    { icon: '📊', name: 'DAX heute', desc: 'Alle 40 Unternehmen nach Börsenwert', kw: 'dax aktien börse kurse unternehmen deutschland börsenwert marktkapitalisierung', open: lazy('./markets.js', 'openMarkets', 'dax') },
    { icon: '🌍', name: 'Top 20 Welt', desc: 'Wertvollste Unternehmen der Welt', kw: 'welt weltweit aktien börse unternehmen börsenwert marktkapitalisierung apple nvidia aramco tsmc', open: lazy('./markets.js', 'openMarkets', 'welt') },
    { icon: '🇺🇸', name: 'Top 50 USA', desc: 'Größte US-Unternehmen mit Live-Kursen', kw: 'usa amerika aktien börse unternehmen börsenwert marktkapitalisierung apple nvidia microsoft', open: lazy('./markets.js', 'openMarkets', 'usa') },
    { icon: '🇨🇳', name: 'Top 50 China', desc: 'Größte chinesische Unternehmen mit Live-Kursen', kw: 'china aktien börse unternehmen börsenwert marktkapitalisierung tencent alibaba byd', open: lazy('./markets.js', 'openMarkets', 'china') }
  ] },
  { title: '3D-Modelle', model: true, items: [
    { icon: '🪐', name: 'Sonnensystem', desc: 'Planeten, Monde, Größenvergleich', kw: 'planet sonne mond erde mars jupiter saturn astronomie weltraum', open: lazy('./solar.js', 'openSolar') },
    { icon: '🚗', name: 'Auto', desc: 'Verbrenner, Elektro, Motor', kw: 'motor getriebe bremse antrieb elektroauto viertakt kfz', open: lazy('./car.js', 'openCar') },
    { icon: '🖥️', name: 'PC', desc: 'Bauteile und Datenfluss', kw: 'computer cpu gpu ram mainboard ssd netzteil hardware', open: lazy('./pc.js', 'openPc') }
  ] },
  { title: 'Naturwissenschaft', items: [
    { icon: '🧪', name: 'Periodensystem', desc: '118 Elemente, Atommodell', kw: 'chemie element atom ordnungszahl', open: lazy('./periodic.js', 'openPeriodic') },
    { icon: '⚛️', name: 'Physikalische Größen', desc: 'Konstanten und Formeln nach Themen', kw: 'physik konstante lichtgeschwindigkeit gravitation formel mechanik optik', open: lazy('./physik.js', 'openPhysik') },
    ...TABLES.filter(t => t.cat === 'natur')
  ] },
  { title: 'Informatik', items: TABLES.filter(t => t.cat === 'info') },
  { title: 'Mathematik', items: TABLES.filter(t => t.cat === 'mathe') },
  { title: 'Welt und Alltag', items: TABLES.filter(t => t.cat === 'welt') },
  { title: 'Rechner', items: [
    { icon: '🔄', name: 'Einheiten-Rechner', desc: 'Länge, Masse, Energie …', kw: 'umrechnen einheit meter kilometer pfund celsius fahrenheit', open: lazy('./tools.js', 'openUnits') },
    { icon: '💶', name: 'Zinseszins', desc: 'Sparplan und Verdopplung', kw: 'zins sparen anlage rendite geld', open: lazy('./tools.js', 'openInterest') },
    { icon: '🔢', name: 'Zahlen-Umrechner', desc: 'Binär, Hex, Dezimal', kw: 'binär hexadezimal oktal dezimal umwandeln', open: lazy('./tools.js', 'openBases') }
  ] }
];

export function initWissen(root) {
  const grids = [];
  const search = el('input', { class: 'search', type: 'search', placeholder: 'Suchen, z. B. „Bremse“, „Ports“, „Gold“ …', 'aria-label': 'Suchen' });
  const wrap = el('div', { class: 'wrap' }, el('h1', { text: 'Nachschlagen' }), search);
  const tile = it => {
    const b = el('button', { class: 'tile' + (it.model ? ' model' : ''), onclick: async () => {
      try { await it.open(); } catch (e) { console.error(e); alert('Das ließ sich gerade nicht öffnen: ' + (e?.message ?? e)); }
    } }, el('span', { text: it.icon }), el('b', { text: it.name }), el('small', { text: it.desc }));
    b.dataset.text = `${it.name} ${it.desc} ${it.kw ?? ''}`.toLowerCase();
    return b;
  };
  for (const s of SECTIONS) {
    const items = s.items.map(i => ({ ...i, model: s.model }));
    const grid = el('div', { class: s.model ? 'tiles' : 'tiles mini' }, items.map(tile));
    const sec = el('div', { class: 'sec' }, el('h3', { text: s.title }), grid);
    grids.push({ sec, grid });
    wrap.append(sec);
  }
  wrap.append(el('p', { class: 'hubnote', text: 'Daten: NASA, IAU, CODATA 2022, Periodic-Table-JSON (CC BY-SA 3.0). Wirtschaftstabellen: Yahoo Finance, CNBC. Werte teils gerundet, ohne Gewähr.' }));
  search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    for (const { sec, grid } of grids) {
      let any = false;
      for (const t of grid.children) { const hit = !q || t.dataset.text.includes(q); t.hidden = !hit; any ||= hit; }
      sec.hidden = !any;
    }
  });
  root.append(wrap);
}
