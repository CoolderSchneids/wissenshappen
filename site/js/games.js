import { el, rnd, pick, shuffle, store } from './util.js';
import { WORDS } from './words.js';

export const GAMES = [
  { id: 'sudoku', name: 'Sudoku', icon: '🔢', desc: '3 Stufen, endlos' },
  { id: 'wort', name: 'Wortraten', icon: '🔤', desc: '5 Buchstaben, 6 Versuche' },
  { id: '2048', name: '2048', icon: '🧩', desc: 'Kacheln verschmelzen' },
  { id: 'mines', name: 'Minenfeld', icon: '💣', desc: 'Logisch aufdecken' }
];

const overlay = document.querySelector('#overlay');
const body = document.querySelector('#ov-body');
let cleanup = null;
function close() { cleanup?.(); cleanup = null; overlay.hidden = true; body.replaceChildren(); }
document.querySelector('#ov-close').addEventListener('click', close);
export function openGame(id) {
  close();
  overlay.hidden = false;
  document.querySelector('#ov-title').textContent = GAMES.find(g => g.id === id).name;
  cleanup = { sudoku, wort, 2048: game2048, mines }[id]() ?? null;
}
function onKey(fn) { document.addEventListener('keydown', fn); return () => document.removeEventListener('keydown', fn); }

/* ---------- Sudoku ---------- */
const fits = (g, i, v) => {
  const r = Math.floor(i / 9), c = i % 9;
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
    if (g[(r - r % 3 + Math.floor(k / 3)) * 9 + c - c % 3 + k % 3] === v) return false;
  }
  return true;
};
function solve(g, limit, random) {
  let best = -1, cand = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const c = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => fits(g, i, v));
    if (!cand || c.length < cand.length) { best = i; cand = c; if (c.length < 2) break; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const v of random ? shuffle(cand) : cand) {
    g[best] = v;
    n += solve(g, limit - n, random);
    if (n >= limit) { if (!random) g[best] = 0; return n; }
    g[best] = 0;
  }
  return n;
}
export function makeSudoku(clues) {
  const solution = Array(81).fill(0);
  solve(solution, 1, true);
  const puzzle = [...solution];
  let filled = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (filled <= clues) break;
    const v = puzzle[i];
    puzzle[i] = 0;
    if (solve([...puzzle], 2, false) !== 1) puzzle[i] = v; else filled--;
  }
  return { puzzle, solution };
}
function sudoku() {
  const levels = { Leicht: 42, Mittel: 34, Schwer: 26 };
  let s = store.get('sudoku', null), sel = -1, notes = false;
  const top = el('div', { class: 'row' }), grid = el('div', { class: 'sudoku' }), msg = el('div', { class: 'msg' });
  const fresh = level => {
    const { puzzle, solution } = makeSudoku(levels[level]);
    s = { level, puzzle, solution, grid: [...puzzle], notes: {} };
    sel = -1; draw();
  };
  function draw() {
    store.set('sudoku', s);
    top.replaceChildren(...Object.keys(levels).map(l => el('button', { class: 'chip' + (s.level === l ? ' on' : ''), text: l, onclick: () => fresh(l) })));
    grid.replaceChildren(...s.grid.map((v, i) => {
      let c = s.puzzle[i] ? 'fix' : 'user';
      if (i === sel) c += ' sel'; else if (sel >= 0 && v && v === s.grid[sel]) c += ' same';
      if (v && v !== s.solution[i]) c += ' err';
      return el('button', { class: c, onclick: () => { sel = i; draw(); } }, v ? String(v) : (s.notes[i]?.length ? el('small', { text: s.notes[i].join(' ') }) : ''));
    }));
    msg.textContent = s.grid.every((v, i) => v === s.solution[i]) ? '🎉 Gelöst! Oben eine Stufe wählen für das nächste.' : '';
    noteBtn.className = 'chip' + (notes ? ' on' : '');
  }
  function put(v) {
    if (sel < 0 || s.puzzle[sel]) return;
    if (notes && v) {
      const set = new Set(s.notes[sel] ?? []);
      set.has(v) ? set.delete(v) : set.add(v);
      s.notes[sel] = [...set].sort(); s.grid[sel] = 0;
    } else { s.grid[sel] = v; delete s.notes[sel]; }
    draw();
  }
  const noteBtn = el('button', { class: 'chip', text: '✏️ Notizen', onclick: () => { notes = !notes; draw(); } });
  body.append(top, grid, el('div', { class: 'pad' }, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => el('button', { text: String(v), onclick: () => put(v) }))),
    el('div', { class: 'row' }, noteBtn, el('button', { class: 'chip', text: '⌫ Löschen', onclick: () => put(0) })), msg);
  s ? draw() : fresh('Leicht');
  return onKey(e => { if (/^[1-9]$/.test(e.key)) put(+e.key); if (e.key === 'Backspace') put(0); });
}

/* ---------- Wortraten ---------- */
export function score(guess, word) {
  const res = Array(5).fill('miss'), rest = {};
  for (let i = 0; i < 5; i++) if (guess[i] === word[i]) res[i] = 'hit'; else rest[word[i]] = (rest[word[i]] ?? 0) + 1;
  for (let i = 0; i < 5; i++) if (res[i] !== 'hit' && rest[guess[i]]) { res[i] = 'near'; rest[guess[i]]--; }
  return res;
}
function wort() {
  let word, tries, cur, done;
  const grid = el('div', { class: 'wgrid' }), msg = el('div', { class: 'msg' }), kb = el('div', { class: 'kb' });
  const again = el('button', { class: 'btn', text: 'Neues Wort', onclick: () => start() });
  function start() { word = pick(WORDS); tries = []; cur = ''; done = false; again.hidden = true; msg.textContent = ''; draw(); }
  function draw() {
    const keys = {}, rank = { miss: 1, near: 2, hit: 3 };
    grid.replaceChildren(...[0, 1, 2, 3, 4, 5].map(r => {
      const g = tries[r] ?? (r === tries.length ? cur : '');
      const sc = tries[r] ? score(tries[r], word) : null;
      sc?.forEach((s, i) => { if (!keys[g[i]] || rank[s] > rank[keys[g[i]]]) keys[g[i]] = s; });
      return el('div', { class: 'wrow' }, [0, 1, 2, 3, 4].map(i => el('i', { class: sc ? sc[i] : '', text: g[i] ?? '' })));
    }));
    kb.replaceChildren(...['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', '⏎YXCVBNM⌫'].map(row => el('div', {}, [...row].map(k =>
      el('button', { class: (keys[k] ?? '') + ('⏎⌫'.includes(k) ? ' big' : ''), text: k, onclick: () => press(k) })))));
  }
  function press(k) {
    if (done) return;
    if (k === '⌫') cur = cur.slice(0, -1);
    else if (k === '⏎') {
      if (cur.length < 5) return;
      tries.push(cur);
      if (cur === word) { done = true; msg.textContent = '🎉 Treffer in ' + tries.length + ' Versuchen!'; }
      else if (tries.length === 6) { done = true; msg.textContent = 'Das Wort war ' + word; }
      cur = ''; again.hidden = !done;
    } else if (cur.length < 5) cur += k;
    draw();
  }
  body.append(grid, msg, again, kb, el('div', { class: 'hint', text: 'Türkis: richtige Stelle · Orange: kommt vor, andere Stelle' }));
  start();
  return onKey(e => {
    if (e.key === 'Enter') { e.preventDefault(); press('⏎'); }
    else if (e.key === 'Backspace') press('⌫');
    else if (/^[a-zäöü]$/i.test(e.key)) press(e.key.toUpperCase());
  });
}

/* ---------- 2048 ---------- */
export function slideRow(row) {
  const v = row.filter(Boolean), out = [];
  let gain = 0;
  for (let i = 0; i < v.length; i++) {
    if (v[i] === v[i + 1]) { out.push(v[i] * 2); gain += v[i] * 2; i++; } else out.push(v[i]);
  }
  while (out.length < 4) out.push(0);
  return { out, gain };
}
function game2048() {
  let s = store.get('2048', null), best = store.get('2048best', 0);
  const board = el('div', { class: 'g2048' }), msg = el('div', { class: 'msg' }), info = el('div', { class: 'row' });
  const spawn = () => { const free = s.g.flatMap((v, i) => v ? [] : [i]); if (free.length) s.g[pick(free)] = Math.random() < 0.9 ? 2 : 4; };
  const fresh = () => { s = { g: Array(16).fill(0), score: 0 }; spawn(); spawn(); draw(); };
  const lines = dir => [0, 1, 2, 3].map(a => [0, 1, 2, 3].map(b => [a * 4 + b, a * 4 + 3 - b, b * 4 + a, (3 - b) * 4 + a][dir]));
  function moved(dir, apply) {
    let changed = false;
    for (const ix of lines(dir)) {
      const { out, gain } = slideRow(ix.map(i => s.g[i]));
      if (out.some((v, k) => v !== s.g[ix[k]])) { changed = true; if (apply) { ix.forEach((i, k) => s.g[i] = out[k]); s.score += gain; } }
    }
    return changed;
  }
  function move(dir) { if (moved(dir, true)) { spawn(); draw(); } }
  function draw() {
    best = Math.max(best, s.score); store.set('2048', s); store.set('2048best', best);
    board.replaceChildren(...s.g.map(v => el('div', { text: v || '', style: v ? `background:hsl(${(250 - Math.log2(v) * 26 + 360) % 360} 60% 42%)` : '' })));
    info.replaceChildren(el('span', { class: 'chip', text: 'Punkte ' + s.score }), el('span', { class: 'chip', text: 'Rekord ' + best }), el('button', { class: 'chip on', text: 'Neu', onclick: fresh }));
    msg.textContent = [0, 1, 2, 3].some(d => moved(d, false)) ? '' : 'Kein Zug mehr möglich.';
  }
  let start = null;
  board.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; board.setPointerCapture(e.pointerId); });
  board.addEventListener('pointerup', e => {
    if (!start) return;
    const dx = e.clientX - start[0], dy = e.clientY - start[1];
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 1) : (dy < 0 ? 2 : 3));
  });
  body.append(info, board, msg, el('div', { class: 'hint', text: 'Wischen oder Pfeiltasten' }));
  s ? draw() : fresh();
  return onKey(e => { const d = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[e.key]; if (d !== undefined) { e.preventDefault(); move(d); } });
}

/* ---------- Minenfeld ---------- */
function mines() {
  const N = 9, M = 10;
  let bombs, open, flags, over, flagMode = false;
  const grid = el('div', { class: 'mines' }), msg = el('div', { class: 'msg' });
  const around = i => [-1, 0, 1].flatMap(dr => [-1, 0, 1].map(dc => [Math.floor(i / N) + dr, i % N + dc]))
    .filter(([r, c]) => r >= 0 && r < N && c >= 0 && c < N).map(([r, c]) => r * N + c);
  const fresh = () => { bombs = null; open = new Set(); flags = new Set(); over = false; msg.textContent = `${M} Minen versteckt`; draw(); };
  function reveal(i) {
    if (open.has(i) || flags.has(i)) return;
    open.add(i);
    if (!bombs.has(i) && !around(i).some(j => bombs.has(j))) around(i).forEach(reveal);
  }
  function tap(i) {
    if (over) return;
    if (flagMode) { if (!open.has(i)) flags.has(i) ? flags.delete(i) : flags.add(i); return draw(); }
    if (flags.has(i)) return;
    if (!bombs) {
      const safe = new Set(around(i));
      bombs = new Set(shuffle([...Array(N * N).keys()].filter(j => !safe.has(j))).slice(0, M));
    }
    reveal(i);
    if (bombs.has(i)) { over = true; msg.textContent = '💥 Erwischt!'; }
    else if (open.size === N * N - M) { over = true; msg.textContent = '🎉 Alles geräumt!'; }
    draw();
  }
  function draw() {
    grid.replaceChildren(...[...Array(N * N).keys()].map(i => {
      let text = flags.has(i) ? '🚩' : '';
      if (over && bombs.has(i)) text = '💣';
      else if (open.has(i)) text = String(around(i).filter(j => bombs.has(j)).length || '');
      return el('button', { class: open.has(i) ? 'open' : '', text, onclick: () => tap(i) });
    }));
  }
  const fb = el('button', { class: 'chip', text: '🚩 Flaggen', onclick: () => { flagMode = !flagMode; fb.classList.toggle('on', flagMode); } });
  body.append(el('div', { class: 'row' }, fb, el('button', { class: 'chip', text: 'Neu', onclick: fresh })), grid, msg);
  fresh();
}
