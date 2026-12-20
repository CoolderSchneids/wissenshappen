export const nf = (n, d = 0) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻' };
export const sup = n => String(n).split('').map(c => SUP[c] ?? c).join('');
export const sci = ([m, e], unit = 'kg') => `${String(m).replace('.', ',')} · 10${sup(e)} ${unit}`;
export const sig = x => (x >= 100 ? nf(x, 0) : x >= 10 ? nf(x, 1) : x >= 1 ? nf(x, 2) : nf(x, 3));
