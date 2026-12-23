// Wirtschaftstabellen: DAX-Unternehmen, größte Unternehmen der USA und Chinas.
// Quellen: Yahoo Finance (Kurs, Veränderung, Börsenwert), ersatzweise CNBC. Index-Zusammensetzung: Wikipedia.
// Fehlt eine Quelle, bleibt der alte Stand stehen. Die Kurse sind je nach Börse bis zu 15 Minuten verzögert.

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

export const US = Object.entries({
  NVDA: 'Nvidia', AAPL: 'Apple', MSFT: 'Microsoft', GOOGL: 'Alphabet', AMZN: 'Amazon', AVGO: 'Broadcom', META: 'Meta', TSLA: 'Tesla', 'BRK-B': 'Berkshire Hathaway', JPM: 'JPMorgan Chase',
  WMT: 'Walmart', LLY: 'Eli Lilly', V: 'Visa', ORCL: 'Oracle', XOM: 'Exxon Mobil', MA: 'Mastercard', NFLX: 'Netflix', COST: 'Costco', JNJ: 'Johnson & Johnson', PG: 'Procter & Gamble',
  HD: 'Home Depot', PLTR: 'Palantir', BAC: 'Bank of America', ABBV: 'AbbVie', KO: 'Coca-Cola', UNH: 'UnitedHealth', CVX: 'Chevron', CSCO: 'Cisco', AMD: 'AMD', WFC: 'Wells Fargo',
  CRM: 'Salesforce', TMUS: 'T-Mobile US', MRK: 'Merck & Co.', IBM: 'IBM', PM: 'Philip Morris', ABT: 'Abbott', GEV: 'GE Vernova', LIN: 'Linde', VZ: 'Verizon', T: 'AT&T',
  MCD: "McDonald's", PEP: 'PepsiCo', MU: 'Micron', INTU: 'Intuit', UBER: 'Uber', DIS: 'Walt Disney', AMGN: 'Amgen', QCOM: 'Qualcomm', LRCX: 'Lam Research', AMAT: 'Applied Materials',
  GE: 'GE Aerospace', CAT: 'Caterpillar', GS: 'Goldman Sachs', MS: 'Morgan Stanley', RTX: 'RTX', TMO: 'Thermo Fisher', NOW: 'ServiceNow', ADBE: 'Adobe', BLK: 'BlackRock',
  BKNG: 'Booking', TXN: 'Texas Instruments', INTC: 'Intel', ISRG: 'Intuitive Surgical', C: 'Citigroup', NEE: 'NextEra Energy', ANET: 'Arista Networks', KLAC: 'KLA', SCHW: 'Charles Schwab',
  APP: 'AppLovin', SPGI: 'S&P Global', TJX: 'TJX', BSX: 'Boston Scientific', DHR: 'Danaher', LOW: "Lowe's", PFE: 'Pfizer', HON: 'Honeywell', UNP: 'Union Pacific', ACN: 'Accenture'
});
export const CN = Object.entries({
  '0700.HK': 'Tencent', BABA: 'Alibaba', '600519.SS': 'Kweichow Moutai', '300750.SZ': 'CATL', '601398.SS': 'ICBC', '601288.SS': 'Agricultural Bank of China', '601939.SS': 'China Construction Bank',
  '601857.SS': 'PetroChina', '601988.SS': 'Bank of China', '0941.HK': 'China Mobile', '601318.SS': 'Ping An', '3690.HK': 'Meituan', '1810.HK': 'Xiaomi', '002594.SZ': 'BYD', '0883.HK': 'CNOOC',
  '600028.SS': 'Sinopec', '601628.SS': 'China Life', '600036.SS': 'China Merchants Bank', PDD: 'PDD Holdings', '601899.SS': 'Zijin Mining', NTES: 'NetEase', JD: 'JD.com', BIDU: 'Baidu',
  '688981.SS': 'SMIC', '600276.SS': 'Jiangsu Hengrui', '601138.SS': 'Foxconn Industrial Internet', '600030.SS': 'CITIC Securities', '000333.SZ': 'Midea', '600900.SS': 'China Yangtze Power',
  '688256.SS': 'Cambricon', '601088.SS': 'China Shenhua', '601658.SS': 'Postal Savings Bank', '601166.SS': 'Industrial Bank', '601328.SS': 'Bank of Communications', '002475.SZ': 'Luxshare',
  '000063.SZ': 'ZTE', '300760.SZ': 'Mindray', '000858.SZ': 'Wuliangye', '300308.SZ': 'Zhongji Innolight', '300502.SZ': 'Eoptolink', '002371.SZ': 'Naura', '1024.HK': 'Kuaishou', '0728.HK': 'China Telecom',
  '0992.HK': 'Lenovo', '0388.HK': 'HKEX', TCOM: 'Trip.com', '300274.SZ': 'Sungrow', '002415.SZ': 'Hikvision', '601816.SS': 'Beijing-Shanghai High-Speed Railway', '600887.SS': 'Inner Mongolia Yili',
  '000651.SZ': 'Gree Electric', '600309.SS': 'Wanhua Chemical', '601919.SS': 'COSCO Shipping', '601766.SS': 'CRRC', '601728.SS': 'China Telecom (A)', '000725.SZ': 'BOE Technology',
  '002714.SZ': 'Muyuan Foods', '601985.SS': 'China National Nuclear Power', '601669.SS': 'PowerChina', '600031.SS': 'Sany Heavy Industry', '300059.SZ': 'East Money', '601211.SS': 'Guotai Haitong',
  '600809.SS': 'Shanxi Xinghuacun Fenjiu', '002352.SZ': 'SF Holding', '300124.SZ': 'Inovance', '603259.SS': 'WuXi AppTec', '601600.SS': 'Aluminum Corp. of China', '600048.SS': 'Poly Developments'
});

/* ---------- Hilfsfunktionen ---------- */
const FALLBACK_CUR = s => (s.endsWith('.DE') ? 'EUR' : s.endsWith('.HK') ? 'HKD' : /\.S[SZ]$/.test(s) ? 'CNY' : 'USD');
export const parseCap = v => {
  const m = String(v ?? '').trim().replace(/,/g, '').match(/^([\d.]+)\s*([KMBT])?$/i);
  if (!m) return null;
  return parseFloat(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[(m[2] ?? '').toUpperCase()] ?? 1);
};
// FX: Einheiten der Währung pro US-Dollar. USD-Wert = Betrag / Kurs
export const toUsd = (amount, cur, fx) => (cur === 'USD' ? amount : fx[cur] ? amount / fx[cur] : null);
export function pickTop(rows, n) { return rows.filter(r => r.usd > 0).sort((a, b) => b.usd - a.usd).slice(0, n); }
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
async function yahooSession() {
  const r = await fetch('https://fc.yahoo.com', { redirect: 'manual', headers: { 'user-agent': BROWSER_UA }, signal: AbortSignal.timeout(20000) });
  const cookie = (r.headers.getSetCookie?.() ?? []).map(c => c.split(';')[0]).join('; ');
  const crumb = await fetchText('https://query1.finance.yahoo.com/v1/test/getcrumb', { cookie });
  if (!crumb || crumb.length > 40 || /</.test(crumb)) throw new Error('kein Crumb');
  return { cookie, crumb };
}
async function yahooQuotes(symbols, out, status) {
  let session;
  try { session = await yahooSession(); } catch (e) { status.yahooSession = String(e.message); return; }
  for (let i = 0; i < symbols.length; i += 40) {
    const part = symbols.slice(i, i + 40);
    try {
      const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(part.join(','))}&crumb=${encodeURIComponent(session.crumb)}`;
      const json = JSON.parse(await fetchText(url, { cookie: session.cookie }));
      for (const q of json?.quoteResponse?.result ?? []) {
        if (!(q.regularMarketPrice > 0)) continue;
        out.set(q.symbol, { price: q.regularMarketPrice, change: q.regularMarketChangePercent ?? null, cap: q.marketCap ?? null, cur: q.currency ?? FALLBACK_CUR(q.symbol), time: q.regularMarketTime ? new Date(q.regularMarketTime * 1000).toISOString() : null, src: 'yahoo' });
      }
    } catch (e) { status.yahooQuote = String(e.message); }
    await sleep(500);
  }
}
const cnbcSym = s => (s.endsWith('.DE') ? s.replace('.DE', '-DE') : s.endsWith('.HK') ? s.replace(/^0+/, '').replace('.HK', '-HK') : s.replace('-B', '.B'));
const cnbcUrl = sym => `https://quote.cnbc.com/quote-webservice/restQuote/symbolType/symbol?symbols=${encodeURIComponent(sym)}&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json`;
async function cnbcOne(sym) {
  const json = JSON.parse(await fetchText(cnbcUrl(sym)));
  const q = [json?.FormattedQuoteResult?.FormattedQuote ?? []].flat()[0];
  if (!q || q.code) throw new Error(q?.code ? `${q.code} ${q.message ?? ''}`.trim() : 'leer');
  return q;
}
async function cnbcQuotes(symbols, out, status, diag) {
  let next = 0;
  const errs = [];
  const worker = async () => {
    while (next < symbols.length) {
      const sym = symbols[next++];
      try {
        const q = await cnbcOne(cnbcSym(sym));
        if (diag && !diag.sample) diag.sample = Object.fromEntries(Object.entries(q).filter(([, v]) => typeof v !== 'object').slice(0, 60));
        const price = parseFloat(String(q.last).replace(/,/g, '')), change = q.change_pct === 'UNCH' ? 0 : parseFloat(String(q.change_pct).replace(/,/g, ''));
        if (!(price > 0) || out.has(sym)) continue;
        const t = Date.parse(String(q.last_time).replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
        out.set(sym, { price, change: Number.isFinite(change) ? change : null, cap: parseCap(q.mktcapView), cur: q.currencyCode || FALLBACK_CUR(sym), time: Number.isFinite(t) ? new Date(t).toISOString() : null, src: 'cnbc' });
      } catch (e) { errs.push(`${sym}: ${e.message}`); }
      await sleep(120);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  if (errs.length) status.cnbcFehler = `${errs.length}× z. B. ${errs.slice(0, 6).join(' | ')}`;
}
// Ersatz für Kurs und Veränderung (ohne Börsenwert)
async function yahooChart(symbol) {
  const json = JSON.parse(await fetchText(`https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=10d&interval=1d`, { 'user-agent': 'Mozilla/5.0' }));
  const r = json.chart.result[0];
  const days = r.timestamp.map((t, i) => [t, r.indicators.quote[0].close[i]]).filter(d => d[1] != null);
  const [prev, last] = days.slice(-2);
  return { price: last[1], change: prev ? (last[1] / prev[1] - 1) * 100 : null, cap: null, cur: r.meta.currency ?? FALLBACK_CUR(symbol), time: new Date(last[0] * 1000).toISOString(), src: 'yahoo-chart' };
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
  const symbols = [...new Set([...members, ...US.map(x => x[0]), ...CN.map(x => x[0]), 'HKD=X', 'CNY=X', 'EUR=X'])];
  const q = new Map();
  const diag = {};
  await cnbcQuotes(symbols.filter(x => !x.endsWith('=X')), q, st, diag);
  st.probe = {};
  for (const v of ['SAP-DE', 'BRK.B', 'BRK-B', 'BABA', '700-HK', '0700-HK', '600519-CN', '600519-SH', '600519.SS', '300750-CN', '601398-CN']) {
    try { const x = await cnbcOne(v); st.probe[v] = `ok last=${x.last} cap=${x.mktcapView} cur=${x.currencyCode}`; } catch (e) { st.probe[v] = String(e.message); }
    await sleep(150);
  }
  st.cnbcFelder = diag.sample ?? null;
  let missing = symbols.filter(s => !q.has(s));
  if (missing.length) { await yahooQuotes(missing, q, st); missing = symbols.filter(s => !q.has(s)); }
  let blocked = false;
  for (const s of missing) {
    if (blocked) break;
    try { q.set(s, await yahooChart(s)); await sleep(350); } catch (e) { blocked = /429/.test(e.message); st.yahooChart = String(e.message); }
  }
  // Börsenwert fehlt trotz Kurs: später aus anderer Quelle
  st.ohneBoersenwert = [...q.entries()].filter(([s, v]) => !s.endsWith('=X') && !v.cap).length;
  st.geladen = `${[...q.keys()].filter(s => !s.endsWith('=X')).length} von ${symbols.length - 3}`;
  st.quellen = Object.fromEntries([...new Set([...q.values()].map(v => v.src))].map(s => [s, [...q.values()].filter(v => v.src === s).length]));

  const fx = { HKD: q.get('HKD=X')?.price, CNY: q.get('CNY=X')?.price, EUR: q.get('EUR=X')?.price };
  st.fx = fx;
  const result = { updated: new Date().toISOString(), fx, dax: old?.dax ?? null, usa: old?.usa ?? null, china: old?.china ?? null };

  const daxRows = members.map(s => ({ s, q: q.get(s) })).filter(x => x.q && fresh(x.q.time)).map(x => row(x.s, nameOf(DAX_POOL, x.s), x.q, null));
  daxRows.sort((a, b) => (b.m ?? 0) - (a.m ?? 0));
  if (daxRows.length >= 30) result.dax = { asOf: latest(daxRows), rows: daxRows };
  else st.dax = `nur ${daxRows.length} Kurse, alter Stand bleibt`;

  const country = (list, key, hint) => {
    const rows = [];
    for (const [s, n] of list) {
      const x = q.get(s);
      if (!x || !x.cap || !fresh(x.time)) continue;
      const usd = toUsd(x.cap, x.cur, { ...fx, USD: 1 });
      if (usd) rows.push(row(s, n, x, usd));
    }
    const top = pickTop(rows, 50);
    if (top.length >= 40) result[key] = { asOf: latest(top), rows: top };
    else st[key] = `nur ${top.length} Unternehmen mit Börsenwert (${rows.length} berechnet), alter Stand bleibt`;
  };
  country(US, 'usa');
  country(CN, 'china');
  return result;
}
const latest = rows => rows.map(r => r.t).filter(Boolean).sort().at(-1) ?? new Date().toISOString();
