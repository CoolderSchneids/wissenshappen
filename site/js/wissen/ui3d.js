// Bedienelemente, die alle 3D-Ansichten gemeinsam nutzen.
import { el } from '../util.js';

export function chipBar(host, items, onPick) {
  const bar = el('div', { class: 'chips' });
  const btns = new Map();
  for (const it of items) {
    const b = el('button', { class: 'chip', text: it.label, onclick: () => onPick(it.id) });
    btns.set(it.id, b);
    bar.append(b);
  }
  host.append(bar);
  return {
    set(id) {
      for (const [k, b] of btns) {
        b.classList.toggle('on', k === id);
        if (k === id) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      }
    },
    node: bar
  };
}

// Unten: Infoblatt (erscheint bei Auswahl) und darunter die Steuerleiste.
export function bottomPanel(host) {
  const wrap = el('div', { class: 'bottom' });
  const sheet = el('div', { class: 'sheet', hidden: '' });
  sheet.hidden = true;
  const dock = el('div', { class: 'dock' });
  wrap.append(sheet, dock);
  host.append(wrap);
  return {
    dock,
    sheet,
    show(...kids) {
      sheet.replaceChildren(el('button', { class: 'x', 'aria-label': 'Schließen', text: '✕', onclick: () => { sheet.hidden = true; } }), ...kids);
      sheet.hidden = false;
      sheet.scrollTop = 0;
    },
    hide() { sheet.hidden = true; }
  };
}

export function slider(label, { min = 0, max = 1, step = 0.01, value = 0, onInput }) {
  const input = el('input', { type: 'range', min: String(min), max: String(max), step: String(step) });
  input.value = String(value);
  input.addEventListener('input', () => onInput(Number(input.value)));
  return el('label', {}, label, input);
}

export function toggle(label, on, onChange) {
  const b = el('button', { class: 'chip' + (on ? ' on' : ''), text: label, onclick: () => {
    const v = !b.classList.contains('on');
    b.classList.toggle('on', v);
    onChange(v);
  } });
  return b;
}

export function pills(options, current, onPick) {
  const wrap = el('div', { class: 'row' });
  const set = id => [...wrap.children].forEach(b => b.classList.toggle('on', b.dataset.id === String(id)));
  for (const o of options) {
    const b = el('button', { class: 'chip', text: o.label, 'data-id': String(o.id), onclick: () => { set(o.id); onPick(o.id); } });
    wrap.append(b);
  }
  set(current);
  return wrap;
}

export const kv = pairs => el('div', { class: 'kv' }, pairs.filter(Boolean).map(([k, v]) => el('div', {}, k, el('b', { text: v }))));
