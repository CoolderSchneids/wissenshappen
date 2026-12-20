import { el, shuffle, store, link, pick } from './util.js';
import { seedCards } from './seed.js';
import { generated } from './generators.js';
import { GAMES, openGame } from './games.js';
import { initWissen } from './wissen/hub.js';

const $ = s => document.querySelector(s);
const load = async (path, fallback) => {
  try { const r = await fetch(path, { cache: 'no-cache' }); return r.ok ? await r.json() : fallback; }
  catch { return fallback; }
};

/* ---------- Navigation ---------- */
function show(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === view));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
}
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

/* ---------- News ---------- */
const pct = v => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' %';
let newsStamp = null;
async function renderNews() {
  const d = await load('data/news.json', null);
  if (d && d.updated === newsStamp) return;
  newsStamp = d?.updated ?? null;
  const w = el('div', { class: 'wrap' }, el('h1', { text: 'Das Wichtigste' }));
  if (!d?.sections?.length && !d?.stocks) {
    w.append(el('p', { class: 'stand', text: 'Die ersten News erscheinen nach dem ersten automatischen Lauf. Bis dahin: ab in den Feed.' }));
  } else {
    w.append(el('p', { class: 'stand', text: 'Stand: ' + new Date(d.updated).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }) + (d.ai ? ' · Zusammenfassungen von KI' : ' · nur Schlagzeilen') }));
  }
  const section = s => el('div', { class: 'sec' }, el('h3', { text: s.title }), s.items.map(i =>
    el('div', { class: 'item' }, el('b', { text: i.title }), i.text ? el('p', { text: i.text }) : null, link(i.url, (i.source || 'Quelle') + ' ↗'))));
  const before = (d?.sections ?? []).filter(s => !['wissenschaft', 'informatik'].includes(s.id));
  const after = (d?.sections ?? []).filter(s => ['wissenschaft', 'informatik'].includes(s.id));
  before.forEach(s => w.append(section(s)));
  const st = d?.stocks;
  if (st?.movers?.length) {
    w.append(el('div', { class: 'sec' },
      el('h3', { text: 'Börse: Wer bewegt sich und warum?' }),
      el('div', { class: 'indices' }, (st.indices ?? []).map(i => el('div', { class: 'idx' }, i.name, el('b', { class: i.change >= 0 ? 'up' : 'down', text: pct(i.change) })))),
      st.movers.map(m => el('div', { class: 'item' },
        el('div', { class: 'mover' }, el('b', { text: m.name }), el('em', { class: m.change >= 0 ? 'up' : 'down', text: pct(m.change) })),
        m.reason ? el('p', { text: m.reason }) : el('p', { text: 'Kein sicherer Grund gefunden.' + (m.headline ? ' Neueste Schlagzeile: „' + m.headline + '“' : '') }),
        el('p', { class: 'hint', text: 'Kurs vom ' + new Date(m.date).toLocaleDateString('de-DE') }),
        link(m.url, (m.source || 'Meldung') + ' ↗'))),
      el('p', { class: 'hint', text: 'Keine Anlageberatung. Gründe laut Schlagzeilen, sie können unvollständig sein.' })));
  }
  after.forEach(s => w.append(section(s)));
  w.append(el('button', { class: 'btn wide', text: 'Weiter zum Feed ✨', onclick: () => show('feed') }));
  $('#news').replaceChildren(w);
}

/* ---------- Feed ---------- */
const COLORS = { fact: '#7c8cff', quiz: '#34d399', tf: '#fbbf24', est: '#f472b6', joke: '#fb923c', riddle: '#22d3ee', code: '#a78bfa', game: '#fb7185' };
const NAMES = { fact: 'Wusstest du?', quiz: 'Quiz', tf: 'Wahr oder falsch?', est: 'Schätzfrage', joke: 'Witz', riddle: 'Knobelei', code: 'Code-Rätsel', game: 'Spielpause' };

const idOf = c => { let h = 0; for (const ch of c.t + (c.q ?? c.title ?? '') + (c.code ?? '')) h = (h * 31 + ch.charCodeAt(0)) | 0; return h.toString(36); };
let seen = store.get('seen', []);
const seenSet = new Set(seen);
function markSeen(id) {
  if (!id || seenSet.has(id)) return;
  seen.push(id); seenSet.add(id);
  while (seen.length > 8000) seenSet.delete(seen.shift());
  store.set('seen', seen);
}
let all = [], queue = [];
function refill() {
  let fresh = all.filter(c => !seenSet.has(idOf(c)));
  if (fresh.length < 8) fresh = all;   // alles gesehen: neue Runde
  queue = shuffle(fresh);
}
let count = 0, last = '';
function nextCard() {
  count++;
  if (count % 17 === 0) { const g = pick(GAMES); return { t: 'game', game: g.id, q: g.name, text: g.desc }; }
  if (count % 4 === 0) return generated();
  if (!queue.length) refill();
  // nicht zweimal hintereinander derselbe Kartentyp
  let i = queue.findIndex(c => c.t !== last);
  const c = queue.splice(Math.max(i, 0), 1)[0];
  last = c.t;
  return c;
}

function answers(card, options, correct, body, explain) {
  const box = el('div', { class: 'opts' });
  options.forEach(o => box.append(el('button', { class: 'opt', text: o, onclick: e => {
    if (box.dataset.done) return;
    box.dataset.done = '1';
    [...box.children].forEach(b => { if (b.textContent === correct) b.classList.add('right'); });
    if (o !== correct) e.currentTarget.classList.add('wrong');
    if (explain) body.append(el('p', { text: explain }));
  } })));
  body.append(box);
}

function render(c) {
  const body = el('div', { class: 'body' });
  if (c.t === 'fact') body.append(el('h2', { text: c.title }), el('p', { text: c.text }));
  else body.append(el('h2', { text: c.q }));
  if (c.code) body.append(el('pre', { text: c.code }));
  if (c.t === 'quiz' || c.t === 'code') answers(c, shuffle(c.a), c.a[0], body, c.why);
  if (c.t === 'tf') answers(c, ['Wahr', 'Falsch'], c.c ? 'Wahr' : 'Falsch', body, c.why);
  if (c.t === 'est' || c.t === 'riddle' || (c.t === 'joke' && c.a)) {
    const btn = el('button', { class: 'btn ghost reveal', text: c.t === 'joke' ? 'Pointe zeigen' : 'Lösung zeigen', onclick: () => {
      btn.replaceWith(el('div', {}, el('p', {}, el('strong', { text: c.a })), c.why ? el('p', { text: c.why }) : null));
    } });
    body.append(btn);
  }
  if (c.t === 'game') body.append(el('p', { text: c.text }), el('button', { class: 'btn reveal', text: 'Jetzt spielen', onclick: () => openGame(c.game) }));
  const card = el('article', { class: 'card', style: '--c:' + COLORS[c.t] },
    el('span', { class: 'tag', text: NAMES[c.t] + (c.cat ? ' · ' + c.cat : '') }), body,
    el('div', { class: 'foot' }, el('span', {}, link(c.url, 'Quelle: Wikipedia (CC BY-SA) ↗')), el('span', { text: 'wischen ↑' })));
  const slide = el('div', { class: 'slide' }, card);
  if (c.t !== 'game' && !c.gen) slide.dataset.id = idOf(c);
  return slide;
}

const feed = $('#feed');
const seenObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  markSeen(e.target.dataset.id);
  const slides = feed.children;
  if ([...slides].indexOf(e.target) >= slides.length - 4) more();
}), { root: feed, threshold: 0.6 });
function more() {
  for (let i = 0; i < 8; i++) { const s = render(nextCard()); feed.append(s); seenObs.observe(s); }
}

/* ---------- Spiele ---------- */
$('#games').append(el('div', { class: 'wrap' }, el('h1', { text: 'Spiele' }), el('div', { class: 'tiles' },
  GAMES.map(g => el('button', { class: 'tile', onclick: () => openGame(g.id) }, el('span', { text: g.icon }), el('b', { text: g.name }), el('small', { text: g.desc }))))));

/* ---------- Wissen ---------- */
initWissen($('#wissen'));

/* ---------- Start ---------- */
renderNews();
const extra = await load('data/generated.json', []);
all = [...seedCards, ...extra];
refill();
// Der Feed braucht seine Höhe, deshalb erst füllen, wenn er zum ersten Mal sichtbar ist.
new MutationObserver((_, o) => { if (feed.classList.contains('active')) { o.disconnect(); more(); } })
  .observe(feed, { attributes: true });
if (feed.classList.contains('active')) more();
document.addEventListener('visibilitychange', () => { if (!document.hidden) renderNews(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
