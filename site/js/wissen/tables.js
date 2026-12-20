// Allgemeine Tabellenansicht mit Suche. Spalten mit Zahlen: t.num = [Spaltenindex], Schreibschrift: t.mono, hoch/tief: t.rich
import { el } from '../util.js';
import { openOverlay } from '../overlay.js';

// "10^{-11}" und "k_B" in hoch- und tiefgestellten Text umwandeln
export function rich(text) {
  const s = String(text);
  if (!/[_^]/.test(s)) return s;
  const out = [];
  const re = /([_^])(\{[^}]*\}|[^\s·,;)])/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const inner = m[2].startsWith('{') ? m[2].slice(1, -1) : m[2];
    out.push(el(m[1] === '_' ? 'sub' : 'sup', { text: inner }));
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

export function tableNode(cols, rows, { num = [], mono = [], nw = [], useRich = false } = {}) {
  const cell = (c, i, tag) => {
    const cls = [num.includes(i) ? 'num' : '', mono.includes(i) ? 'mono' : '', nw.includes(i) ? 'nw' : ''].filter(Boolean).join(' ');
    const content = useRich ? rich(c) : String(c ?? '');
    return el(tag, { class: cls }, content);
  };
  const t = el('table', { class: 'tbl' }, el('thead', {}, el('tr', {}, cols.map((c, i) => cell(c, i, 'th')))));
  const body = el('tbody');
  for (const r of rows) {
    const tr = el('tr', {}, r.map((c, i) => cell(c, i, 'td')));
    tr.dataset.text = r.join(' ').toLowerCase();
    body.append(tr);
  }
  t.append(body);
  return el('div', { class: 'tscroll' }, t);
}

export function openTable(t) {
  openOverlay(t.name, body => {
    const page = el('div', { class: 'tpage' });
    if (t.intro) page.append(el('p', { class: 'intro', text: t.intro }));
    const groups = t.groups ?? [{ cols: t.cols, rows: t.rows }];
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    const parts = [];
    for (const g of groups) {
      const node = tableNode(g.cols ?? t.cols, g.rows, { num: g.num ?? t.num, mono: g.mono ?? t.mono, nw: g.nw ?? t.nw, useRich: t.rich });
      const head = g.title ? el('h3', { class: 'ghead', text: g.title }) : null;
      parts.push({ node, head });
    }
    const none = el('div', { class: 'empty', text: 'Nichts gefunden.', hidden: '' });
    none.hidden = true;
    if (total > 10) {
      const search = el('input', { class: 'search', type: 'search', placeholder: 'In dieser Tabelle suchen …', 'aria-label': 'Suchen' });
      search.addEventListener('input', () => {
        const q = search.value.trim().toLowerCase();
        let any = false;
        for (const { node, head } of parts) {
          let vis = 0;
          for (const tr of node.querySelectorAll('tbody tr')) { const hit = !q || tr.dataset.text.includes(q); tr.hidden = !hit; if (hit) vis++; }
          node.hidden = vis === 0;
          if (head) head.hidden = vis === 0;
          any ||= vis > 0;
        }
        none.hidden = any;
      });
      page.append(search);
    }
    for (const { node, head } of parts) page.append(...[head, node].filter(Boolean));
    page.append(none);
    if (t.note) page.append(el('p', { class: 'hint', style: 'margin-top:12px;text-align:left', text: t.note }));
    body.append(page);
  });
}
