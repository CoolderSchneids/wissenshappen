// Wirtschaftstabellen: DAX-Unternehmen, größte Unternehmen der USA und Chinas.
// Quellen: Yahoo Finance (Kurs, Veränderung), Zusammensetzung des DAX: Wikipedia.
// Fehlt eine Quelle, bleibt der alte Stand stehen. Die Kurse sind je nach Börse bis zu 15 Minuten verzögert.

import { USA, CHINA, WELT, DAX_CAPS, RANK_DATE } from './ranking.mjs';
const BROWSER_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const WIKI_UA = 'Wissenshappen/1.0 (https://github.com/CoolderSchneids/wissenshappen)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Listen ---------- */
// [Yahoo-Symbol, Name, Regex für den Namen in der Wikipedia-Tabelle]
export const DAX_POOL = [
  ['ADS.DE', 'Adidas', /Adidas/], ['AIR.DE', 'Airbus', /Airbus/], ['ALV.DE', 'Allianz', /Allianz/], ['BAS.DE', 'BASF', /BASF/], ['BAYN.DE', 'Bayer', /Bayer/],
  ['BEI.DE', 'Beiersdorf', /Beiersdorf/], ['BMW.DE', 'BMW', /BMW|Bayerische Motoren/], ['BNR.DE', 'Brenntag', /Brenntag/], ['CBK.DE', 'Commerzbank', /Commerzbank/],
  ['CON.DE', 'Continental', /Continental/], ['DTG.DE', 'Daimler Truck', /Daimler Truck/], ['DBK.DE', 'Deutsche Bank', /Deutsche Bank/], ['DB1.DE', 'Deutsche Börse', /Deutsche B[öo]e?rse/],
  ['DHL.DE', 'DHL Group', /Deutsche Post|DHL/], ['DTE.DE', 'Deutsche Telekom', /Deutsche Telekom/], ['EOAN.DE', 'E.ON', /E\.ON/], ['FRE.DE', 'Fresenius', /Fresenius(?! Medical)/],
  ['FME.DE', 'Fresenius Medical Care', /Fresenius Medical/], ['HNR1.DE', 'Hannover Rück', /Hannover R/], ['HEI.DE', 'Heidelberg Materials', /Heidelberg/], ['HEN3.DE', 'Henkel', /Henkel/],
  ['IFX.DE', 'Infineon', /Infineon/], ['MBG.DE', 'Mercedes-Benz', /Mercedes/], ['MRK.DE', 'Merck', /Merck/], ['MTX.DE', 'MTU Aero Engines', /MTU/], ['MUV2.DE', 'Münchener Rück', /M[üu]nchener R|Munich Re/],
  ['QIA.DE', 'Qiagen', /Qiagen/], ['RHM.DE', 'Rheinmetall', /Rheinmetall/], ['RWE.DE', 'RWE', /RWE/], ['SAP.DE', 'SAP', /\bSAP\b/], ['SRT3.DE', 'Sartorius', /Sartorius/],
  ['SIE.DE', 'Siemens', /Siemens(?! Energy| Healthineers)/], ['ENR.DE', 'Siemens Energy', /Siemens Energy/], ['SHL.DE', 'Siemens Healthineers', /Healthineers/], ['SY1.DE', 'Symrise', /Symrise/],
  ['VOW3.DE', 'Volkswagen', /Volkswagen/], ['VNA.DE', 'Vonovia', /Vonovia/], ['ZAL.DE', 'Zalando', /Zalando/], ['PAH3.DE', 'Porsche SE', /Porsche (Automobil )?Holding|Porsche SE/],
  ['G24.DE', 'Scout24', /Scout24/],
  // mögliche Auf- und Absteiger
  ['P911.DE', 'Porsche AG', /Porsche AG|Dr\. Ing\. h\. ?c\. F\. Porsche/], ['G1A.DE', 'GEA', /\bGEA\b/], ['1COV.DE', 'Covestro', /Covestro/], ['LHA.DE', 'Lufthansa', /Lufthansa/],
  ['HOT.DE', 'Hochtief', /Hochtief/], ['NEM.DE', 'Nemetschek', /Nemetschek/], ['TLX.DE', 'Talanx', /Talanx/], ['DHER.DE', 'Delivery Hero', /Delivery Hero/], ['PUM.DE', 'Puma', /Puma/],
  ['KBX.DE', 'Knorr-Bremse', /Knorr/], ['R3NK.DE', 'Renk', /Renk/]
];
export const DAX_DEFAULT = ['ADS', 'AIR', 'ALV', 'BAS', 'BAYN', 'BEI', 'BMW', 'BNR', 'CBK', 'CON', 'DTG', 'DBK', 'DB1', 'DHL', 'DTE', 'EOAN', 'FRE', 'FME', 'HNR1', 'HEI', 'HEN3', 'IFX', 'MBG', 'MRK', 'MTX', 'MUV2', 'QIA', 'RHM', 'RWE', 'SAP', 'SRT3', 'SIE', 'ENR', 'SHL', 'SY1', 'VOW3', 'VNA', 'ZAL', 'PAH3', 'G24'].map(s => s + '.DE');

const FALLBACK_CUR = s => (s.endsWith('.DE') ? 'EUR' : s.endsWith('.HK') ? 'HKD' : /\.S[SZ]$/.test(s) ? 'CNY' : 'USD');
export function daxFromWikitext(text, pool = DAX_POOL) {
  const h = /^(=+)[ \t]*[^=\n]*Zusammensetzung[^=\n]*=+[ \t]*$/m.exec(text);
  if (!h) return null;
  const rest = text.slice(h.index + h[0].length);
  const a = rest.indexOf('{|'), b = rest.indexOf('\n|}', a);
  if (a < 0 || b < 0) return null;
  const table = rest.slice(a, b);
  const hits = pool.filter(p => p[2].test(table)).map(p => p[0]);
  return hits.length === 40 ? hits : null;
}

/* ---------- Quellen ---------- */
async function fetchText(url, headers = {}, ms = 25000) {
  const r = await fetch(url, { headers: { 'user-agent': BROWSER_UA, accept: '*/*', ...headers }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
// Kurs und Veränderung zum Vortag aus dem Tageschart (ohne Börsenwert)
async function yahooChart(symbol) {
  const json = JSON.parse(await fetchText(`https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=10d&interval=1d`, { 'user-agent': 'Mozilla/5.0' }));
  const r = json.chart.result[0];
  const days = r.timestamp.map((t, i) => [t, r.indicators.quote[0].close[i]]).filter(d => d[1] != null);
  const [prev, last] = days.slice(-2);
  return { price: last[1], change: prev ? (last[1] / prev[1] - 1) * 100 : null, cap: null, cur: r.meta.currency ?? FALLBACK_CUR(symbol), time: new Date(last[0] * 1000).toISOString(), src: 'yahoo' };
}
async function daxMembers(status) {
  try {
    const json = JSON.parse(await fetchText('https://de.wikipedia.org/w/api.php?action=parse&page=DAX&prop=wikitext&format=json&formatversion=2', { 'user-agent': WIKI_UA }));
    const members = daxFromWikitext(json?.parse?.wikitext ?? '');
    if (members) { status.daxListe = 'Wikipedia'; return members; }
    status.daxListe = 'Standardliste (Wikipedia-Tabelle nicht eindeutig lesbar)';
  } catch (e) { status.daxListe = 'Standardliste (' + String(e.message) + ')'; }
  return DAX_DEFAULT;
}

/* ---------- Zusammenbau ---------- */
const fresh = t => !t || Date.now() - Date.parse(t) < 7 * 86400e3;
const nameOf = (list, s) => list.find(x => x[0] === s)?.[1] ?? s;
const row = (s, n, q, usd) => ({ s, n, p: q.price, c: q.change == null ? null : Math.round(q.change * 100) / 100, cur: q.cur, m: q.cap ? Math.round(q.cap) : null, usd: usd ? Math.round(usd) : null, t: q.time });

export async function buildMarkets(old, status) {
  const st = (status.markets = {});
  const members = await daxMembers(st);
  const symbols = [...new Set([...members, ...USA.map(x => x[0]), ...CHINA.map(x => x[0]), ...WELT.map(x => x[0]), 'EUR=X'])];
  const q = new Map();
  let blocked = false;
  for (const s of symbols) {
    if (blocked) break;
    try { q.set(s, await yahooChart(s)); } catch (e) { if (/429/.test(e.message)) blocked = true; (st.fehler ??= []).length < 25 && st.fehler.push(`${s}: ${e.message}`); }
    await sleep(250);
  }
  st.geladen = `${q.size} von ${symbols.length}`;
  const eur = q.get('EUR=X')?.price ?? old?.fx?.EUR ?? 0.93; // Euro je US-Dollar
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  // Basis: Börsenwert zum Stand RANK_DATE und Kurs zum Zeitpunkt der Übernahme. Daraus ergibt sich der Wert später als Börsenwert × Kurs / Basiskurs.
  const base = old?.capDate === RANK_DATE && old.base ? old.base : {};
  const result = { updated: new Date().toISOString(), orderDate: today, capDate: RANK_DATE, fx: { EUR: eur }, base, dax: old?.dax ?? null, usa: old?.usa ?? null, china: old?.china ?? null, welt: old?.welt ?? null };
  const sameDay = old?.orderDate === today;

  // Reihenfolge und Börsenwert werden nur einmal pro Tag berechnet, Kurs und Veränderung laufen live weiter.
  function table(key, items, min, inEur) {
    const frozen = new Map(sameDay ? (old?.[key]?.rows ?? []).map(r => [r.s, r.usd ?? r.m]) : []);
    const rows = [];
    for (const [s, n, bn] of items) {
      const x = q.get(s);
      if (!x || !fresh(x.time)) continue;
      const bk = key === 'welt' ? 'w:' + s : s;
      base[bk] ??= { cap: bn, ref: x.price };
      let usd = frozen.get(s);
      if (usd == null && base[bk].cap) usd = base[bk].cap * 1e9 * (x.price / base[bk].ref);
      const r = row(s, n, x, inEur ? null : usd);
      if (inEur) r.m = usd == null ? null : Math.round(usd * eur);
      rows.push(r);
    }
    rows.sort((a, b) => (b.usd ?? b.m ?? 0) - (a.usd ?? a.m ?? 0) || a.n.localeCompare(b.n, 'de'));
    if (rows.length >= min) result[key] = { asOf: latest(rows), rows };
    else st[key] = `nur ${rows.length} Kurse, alter Stand bleibt`;
  }
  table('dax', members.map(s => [s, nameOf(DAX_POOL, s), DAX_CAPS[s] ?? null]), 30, true);
  table('usa', USA, 35, false);
  table('china', CHINA, 35, false);
  table('welt', WORLD, 15, false);
  table('welt', WELT, 15, false);
  return result;
}
const latest = rows => rows.map(r => r.t).filter(Boolean).sort().at(-1) ?? new Date().toISOString();
