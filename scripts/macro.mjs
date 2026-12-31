// EZB-Leitzins und Inflation aus dem offiziellen Datenportal der EZB (data-api.ecb.europa.eu).
const BASE = 'https://data-api.ecb.europa.eu/service/data/';
const SERIES = {
  mro: 'FM/B.U2.EUR.4F.KR.MRR_FR.LEV',   // Hauptrefinanzierungssatz (Leitzins), täglich
  dfr: 'FM/B.U2.EUR.4F.KR.DFR.LEV',      // Einlagesatz, täglich
  euro: 'ICP/M.U2.N.000000.4.ANR',       // Inflationsrate Euroraum (HVPI, Vorjahresvergleich), monatlich
  de: 'ICP/M.DE.N.000000.4.ANR'          // Inflationsrate Deutschland (HVPI)
};

// CSV mit Spalten TIME_PERIOD und OBS_VALUE lesen
export function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const head = lines[0].split(',');
  const t = head.indexOf('TIME_PERIOD'), v = head.indexOf('OBS_VALUE');
  if (t < 0 || v < 0) throw new Error('unerwartetes Format');
  return lines.slice(1).map(l => l.split(',')).map(c => [c[t], Number(c[v])]).filter(([d, x]) => d && Number.isFinite(x));
}

// Tageswerte (Zins ändert sich selten) auf Monate abbilden: Wert am Monatsende
export function monthly(points) {
  const m = new Map();
  for (const [d, x] of points) m.set(d.slice(0, 7), x);
  return m;
}

async function load(key, start) {
  const r = await fetch(`${BASE}${key}?startPeriod=${start}&format=csvdata`, { headers: { 'user-agent': 'Wissenshappen/1.0 (https://github.com/CoolderSchneids/wissenshappen)', accept: 'text/csv' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return parseCsv(await r.text());
}

export async function buildMacro(old, status) {
  const st = (status.macro = {});
  const start = `${new Date().getFullYear() - 7}-01`;
  const got = {};
  for (const [name, key] of Object.entries(SERIES)) {
    try { const pts = await load(key, name === 'mro' || name === 'dfr' ? `${start}-01` : start); got[name] = monthly(pts); st[name] = `${got[name].size} bis ${pts.at(-1)?.[0]} = ${pts.at(-1)?.[1]}`; }
    catch (e) { st[name] = String(e.message ?? e).slice(0, 80); }
  }
  if (!got.euro?.size || !got.mro?.size) return old ?? null;
  const all = new Set(); for (const m of Object.values(got)) for (const k of m.keys()) all.add(k);
  const months = [...all].sort();
  // Leitzins gilt, bis er geändert wird: fehlende Monate mit dem letzten Wert füllen
  const fill = map => { let last = null; const first = [...map.keys()].sort()[0]; return months.map(mo => { if (map.has(mo)) last = map.get(mo); return mo < first ? null : last; }); };
  return {
    updated: new Date().toISOString(),
    months,
    mro: fill(got.mro),
    dfr: got.dfr?.size ? fill(got.dfr) : null,
    euro: months.map(mo => got.euro.get(mo) ?? null),
    de: got.de?.size ? months.map(mo => got.de.get(mo) ?? null) : null
  };
}
