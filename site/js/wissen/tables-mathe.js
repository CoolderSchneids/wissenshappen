// Mathematik-Tabellen. Zahlen werden berechnet, nicht abgetippt.
const de = (x, d = 4) => (Math.abs(x) < 1e-12 ? 0 : x).toFixed(d).replace('.', ',').replace(/,?0+$/, s => (s.startsWith(',') ? '' : s)).replace(/^-/, '−');
const dot = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const primes = []; for (let n = 2; n <= 1000; n++) if (isPrime(n)) primes.push(n);
const primeRows = []; for (let i = 0; i < primes.length; i += 10) primeRows.push([`${i + 1}.–${Math.min(i + 10, primes.length)}.`, primes.slice(i, i + 10).join(', ')]);

const sq = []; for (let n = 1; n <= 30; n++) sq.push([n, n * n, dot(n ** 3), de(Math.sqrt(n), 4), de(Math.cbrt(n), 4)]);
const fact = []; { let f = 1n; for (let n = 0; n <= 20; n++) { if (n > 0) f *= BigInt(n); fact.push([n, dot(f.toString())]); } }
fact.push(['25', '≈ 1,55 · 10²⁵'], ['52 (Kartendeck)', '≈ 8,07 · 10⁶⁷'], ['100', '≈ 9,33 · 10¹⁵⁷']);

const trig = [];
const exact = { 0: ['0', '1', '0'], 30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'], 90: ['1', '0', 'nicht definiert'] };
for (const a of [0, 30, 45, 60, 90]) {
  const r = a * Math.PI / 180;
  trig.push([`${a}°`, de(r, 4) , exact[a][0], exact[a][1], exact[a][2]]);
}
const roman = [];
const toRoman = n => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 19, 40, 49, 50, 90, 99, 100, 400, 500, 900, 1000, 1994, 2024, 2026, 3999]) roman.push([String(n), toRoman(n)]);

export const MATHE = [
  {
    id: 'konstanten', icon: 'π', name: 'Mathematische Konstanten', desc: 'π, e, φ, √2 …', kw: 'pi euler goldener schnitt wurzel zwei', cols: ['Name', 'Zeichen', 'Wert'], mono: [2], rows: [
      ['Kreiszahl', 'π', '3,14159 26535 89793'], ['Eulersche Zahl', 'e', '2,71828 18284 59045'], ['Goldener Schnitt', 'φ', '1,61803 39887 49895'], ['Wurzel aus 2', '√2', '1,41421 35623 73095'], ['Wurzel aus 3', '√3', '1,73205 08075 68877'],
      ['natürlicher Logarithmus von 2', 'ln 2', '0,69314 71805 59945'], ['natürlicher Logarithmus von 10', 'ln 10', '2,30258 50929 94046'], ['Euler-Mascheroni-Konstante', 'γ', '0,57721 56649 01533'], ['Apéry-Konstante', 'ζ(3)', '1,20205 69031 59594']
    ],
    note: 'π, e, φ und √2 sind irrational. π und e sind sogar transzendent.'
  },
  {
    id: 'trig', icon: '📐', name: 'Trigonometrie', desc: 'Sinus, Kosinus, Tangens', kw: 'sin cos tan winkel dreieck bogenmaß',
    groups: [
      { title: 'Wichtige Winkel', cols: ['Winkel', 'Bogenmaß', 'sin', 'cos', 'tan'], rows: trig },
      { title: 'Formeln', cols: ['Formel', 'Aussage'], mono: [0], rows: [['sin²x + cos²x = 1', 'Pythagoras am Einheitskreis'], ['tan x = sin x / cos x', ''], ['sin 2x = 2 sin x cos x', 'Doppelwinkel'], ['cos 2x = cos²x − sin²x', 'Doppelwinkel'], ['sin(x+y) = sin x cos y + cos x sin y', 'Additionstheorem'], ['c² = a² + b² − 2ab·cos γ', 'Kosinussatz'], ['a / sin α = b / sin β = c / sin γ', 'Sinussatz'], ['Bogenmaß = Grad · π / 180', 'Umrechnung']] }
    ],
    note: 'Bogenmaß: Ein voller Kreis sind 360° = 2π.'
  },
  {
    id: 'analysis', icon: '∫', name: 'Ableitungen und Integrale', desc: 'Standardfunktionen', kw: 'differenzieren ableiten stammfunktion analysis kettenregel', cols: ['f(x)', 'f′(x)', '∫ f(x) dx'], mono: [0, 1, 2], rows: [
      ['c', '0', 'c·x'], ['xⁿ', 'n·xⁿ⁻¹', 'xⁿ⁺¹ / (n+1)   (n ≠ −1)'], ['1/x', '−1/x²', 'ln|x|'], ['√x', '1/(2√x)', '(2/3)·x^(3/2)'], ['eˣ', 'eˣ', 'eˣ'], ['aˣ', 'aˣ · ln a', 'aˣ / ln a'], ['ln x', '1/x', 'x·ln x − x'],
      ['sin x', 'cos x', '−cos x'], ['cos x', '−sin x', 'sin x'], ['tan x', '1/cos²x', '−ln|cos x|'], ['arctan x', '1/(1+x²)', 'x·arctan x − ½ ln(1+x²)']
    ],
    note: 'Produktregel: (u·v)′ = u′v + uv′. Quotientenregel: (u/v)′ = (u′v − uv′)/v². Kettenregel: (f(g(x)))′ = f′(g(x))·g′(x).'
  },
  { id: 'quadrate', icon: '²', name: 'Quadrate, Kuben, Wurzeln', desc: '1 bis 30', kw: 'quadratzahl kubikzahl wurzel potenz', cols: ['n', 'n²', 'n³', '√n', '∛n'], num: [0, 1, 2, 3, 4], rows: sq },
  { id: 'primzahlen', icon: '🔢', name: 'Primzahlen bis 1000', desc: `die ersten ${primes.length}`, kw: 'prim teiler zahlentheorie', cols: ['Nr.', 'Primzahlen'], rows: primeRows, note: `Bis 1000 gibt es ${primes.length} Primzahlen. Die größte davon ist ${primes.at(-1)}. Primzahlzwillinge: (3, 5), (5, 7), (11, 13), (17, 19), (29, 31) …` },
  { id: 'fakultaet', icon: '❗', name: 'Fakultäten', desc: 'n! bis 20 und mehr', kw: 'permutation kombinatorik anordnungen', cols: ['n', 'n!'], num: [1], rows: fact, note: 'n! ist die Zahl der Reihenfolgen von n Dingen. Es gilt 0! = 1.' },
  { id: 'roemisch', icon: 'Ⅻ', name: 'Römische Zahlen', desc: 'I, V, X, L, C, D, M', kw: 'römisch ziffern', cols: ['Zahl', 'Römisch'], mono: [1], rows: roman, note: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000. Kleinere Zeichen vor größeren werden abgezogen (IV = 4).' },
  {
    id: 'formeln', icon: '📖', name: 'Formelsammlung', desc: 'Geometrie, Algebra, Statistik', kw: 'formel fläche volumen umfang kreis kugel pq mitternacht varianz binomisch',
    groups: [
      { title: 'Flächen', cols: ['Figur', 'Fläche', 'Umfang'], rows: [['Quadrat (a)', 'a²', '4a'], ['Rechteck (a, b)', 'a·b', '2(a+b)'], ['Dreieck', '½·g·h', 'a+b+c'], ['Trapez', '½(a+c)·h', ''], ['Kreis (r)', 'π·r²', '2π·r'], ['Ellipse (a, b)', 'π·a·b', '≈ π(3(a+b) − √((3a+b)(a+3b)))']] },
      { title: 'Körper', cols: ['Körper', 'Volumen', 'Oberfläche'], rows: [['Würfel (a)', 'a³', '6a²'], ['Quader (a, b, c)', 'a·b·c', '2(ab+ac+bc)'], ['Zylinder', 'π·r²·h', '2πr(r+h)'], ['Kegel', '⅓·π·r²·h', 'πr(r+s)'], ['Pyramide', '⅓·G·h', ''], ['Kugel', '⁴⁄₃·π·r³', '4π·r²']] },
      { title: 'Algebra', cols: ['Formel', 'Name'], mono: [0], rows: [['(a+b)² = a² + 2ab + b²', '1. binomische Formel'], ['(a−b)² = a² − 2ab + b²', '2. binomische Formel'], ['(a+b)(a−b) = a² − b²', '3. binomische Formel'], ['x = (−b ± √(b²−4ac)) / 2a', 'Mitternachtsformel für ax²+bx+c = 0'], ['x = −p/2 ± √((p/2)² − q)', 'pq-Formel für x²+px+q = 0'], ['aⁿ·aᵐ = aⁿ⁺ᵐ,  (aⁿ)ᵐ = aⁿᵐ', 'Potenzgesetze'], ['log(a·b) = log a + log b', 'Logarithmengesetz'], ['log_a(b) = ln b / ln a', 'Basiswechsel'], ['a² + b² = c²', 'Satz des Pythagoras']] },
      { title: 'Folgen und Statistik', cols: ['Formel', 'Bedeutung'], mono: [0], rows: [['1 + 2 + … + n = n(n+1)/2', 'Gaußsche Summenformel'], ['a₁ · (qⁿ − 1)/(q − 1)', 'geometrische Reihe'], ['n! / (k!(n−k)!)', 'Binomialkoeffizient: „n über k“'], ['x̄ = (x₁+…+xₙ)/n', 'Mittelwert'], ['σ² = Σ(xᵢ − x̄)² / n', 'Varianz'], ['P(A|B) = P(A∩B)/P(B)', 'bedingte Wahrscheinlichkeit'], ['P(A|B) = P(B|A)·P(A)/P(B)', 'Satz von Bayes']] }
    ]
  }
];
