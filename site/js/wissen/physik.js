// Physikalische Größen nach Themen. Konstanten: CODATA 2022 (gerundet), ggf. exakte SI-Werte.
import { openTable } from './tables.js';

const K = (name, sym, val, unit, note = '') => [name, sym, val, unit, note];
const cols = ['Größe', 'Zeichen', 'Wert', 'Einheit', 'Hinweis'];
const F = (name, formula, note = '') => [name, formula, note];

export const THEMEN = [
  { title: 'Naturkonstanten', cols, nw: [1, 2], rows: [
    K('Lichtgeschwindigkeit im Vakuum', 'c', '299 792 458', 'm/s', 'exakt'),
    K('Gravitationskonstante', 'G', '6,674 · 10^{-11}', 'm³/(kg·s²)', 'ungenau bekannt'),
    K('Planck-Konstante', 'h', '6,626 070 15 · 10^{-34}', 'J·s', 'exakt'),
    K('Reduzierte Planck-Konstante', 'ħ', '1,054 572 · 10^{-34}', 'J·s', 'h / 2π'),
    K('Elementarladung', 'e', '1,602 176 634 · 10^{-19}', 'C', 'exakt'),
    K('Boltzmann-Konstante', 'k_B', '1,380 649 · 10^{-23}', 'J/K', 'exakt'),
    K('Avogadro-Konstante', 'N_A', '6,022 140 76 · 10^{23}', '1/mol', 'exakt'),
    K('Universelle Gaskonstante', 'R', '8,314 462', 'J/(mol·K)', 'N_A · k_B'),
    K('Elektrische Feldkonstante', 'ε_0', '8,854 188 · 10^{-12}', 'F/m'),
    K('Magnetische Feldkonstante', 'μ_0', '1,256 637 · 10^{-6}', 'N/A²'),
    K('Stefan-Boltzmann-Konstante', 'σ', '5,670 374 · 10^{-8}', 'W/(m²·K⁴)'),
    K('Elektronenmasse', 'm_e', '9,109 384 · 10^{-31}', 'kg'),
    K('Protonenmasse', 'm_p', '1,672 622 · 10^{-27}', 'kg'),
    K('Neutronenmasse', 'm_n', '1,674 927 · 10^{-27}', 'kg'),
    K('Atomare Masseneinheit', 'u', '1,660 539 · 10^{-27}', 'kg'),
    K('Feinstrukturkonstante', 'α', '≈ 1/137,036', '', 'dimensionslos')
  ] },
  { title: 'Mechanik', cols: ['Größe', 'Formel', 'Hinweis'], nw: [1], rows: [
    F('Geschwindigkeit', 'v = s / t', 'm/s. 1 m/s = 3,6 km/h'),
    F('Beschleunigung', 'a = Δv / Δt', 'm/s²'),
    F('Kraft (2. Newtonsches Gesetz)', 'F = m · a', 'Newton'),
    F('Gewichtskraft', 'F_G = m · g', 'g ≈ 9,81 m/s² auf der Erde'),
    F('Impuls', 'p = m · v', 'bleibt erhalten, wenn keine äußere Kraft wirkt'),
    F('Arbeit', 'W = F · s', 'Joule'),
    F('Leistung', 'P = W / t', 'Watt. 1 PS ≈ 735,5 W'),
    F('Kinetische Energie', 'E_{kin} = ½ · m · v²', 'verdoppelte Geschwindigkeit = vierfache Energie'),
    F('Lageenergie', 'E_{pot} = m · g · h'),
    F('Druck', 'p = F / A', 'Pascal. 1 bar = 100 000 Pa'),
    F('Dichte', 'ρ = m / V', 'kg/m³'),
    F('Gleichförmig beschleunigt', 's = ½ · a · t²', 'aus der Ruhe'),
    F('Freier Fall', 'v = g · t,  h = ½ · g · t²', 'ohne Luftwiderstand'),
    F('Zentripetalkraft', 'F = m · v² / r', 'Kreisbewegung'),
    F('Gravitationskraft', 'F = G · m_1 · m_2 / r²', 'Newton'),
    F('Fluchtgeschwindigkeit', 'v = √(2 · G · M / r)', 'Erde: ≈ 11,2 km/s'),
    F('Hookesches Gesetz', 'F = D · Δx', 'Feder'),
    F('Hebelgesetz', 'F_1 · r_1 = F_2 · r_2')
  ] },
  { title: 'Thermodynamik', cols: ['Größe', 'Formel', 'Hinweis'], nw: [1], rows: [
    F('Temperatur umrechnen', 'T[K] = ϑ[°C] + 273,15', '°F = °C · 9/5 + 32'),
    F('Wärmemenge', 'Q = c · m · ΔT', 'c Wasser ≈ 4,19 kJ/(kg·K)'),
    F('Ideales Gas', 'p · V = n · R · T', ''),
    F('Wirkungsgrad', 'η = W_{nutz} / W_{zu}', 'höchstens 1'),
    F('Carnot-Wirkungsgrad', 'η = 1 − T_{kalt} / T_{heiß}', 'Obergrenze für Wärmekraftmaschinen'),
    F('Wärmestrahlung (schwarzer Körper)', 'P = σ · A · T⁴', 'Stefan-Boltzmann'),
    F('Absoluter Nullpunkt', '0 K = −273,15 °C', 'unerreichbar'),
    F('Schmelzwärme Eis', '≈ 334 kJ/kg'),
    F('Verdampfungswärme Wasser', '≈ 2 257 kJ/kg', 'bei 100 °C')
  ] },
  { title: 'Elektrizität und Magnetismus', cols: ['Größe', 'Formel', 'Hinweis'], nw: [1], rows: [
    F('Ohmsches Gesetz', 'U = R · I'),
    F('Elektrische Leistung', 'P = U · I'),
    F('Elektrische Arbeit', 'W = P · t', '1 kWh = 3,6 MJ'),
    F('Reihenschaltung', 'R = R_1 + R_2 + …', 'gleicher Strom'),
    F('Parallelschaltung', '1/R = 1/R_1 + 1/R_2 + …', 'gleiche Spannung'),
    F('Ladung', 'Q = I · t'),
    F('Kondensator', 'Q = C · U'),
    F('Coulomb-Gesetz', 'F = k · q_1 · q_2 / r²', 'k ≈ 8,988 · 10^{9} N·m²/C²'),
    F('Lorentzkraft', 'F = q · v · B'),
    F('Schwingkreis', 'f = 1 / (2π · √(L · C))'),
    F('Netzspannung in Deutschland', '230 V, 50 Hz'),
    F('Transformator', 'U_1 / U_2 = N_1 / N_2')
  ] },
  { title: 'Wellen und Optik', cols: ['Größe', 'Formel', 'Hinweis'], nw: [1], rows: [
    F('Wellengleichung', 'c = λ · f'),
    F('Schwingungsdauer', 'T = 1 / f'),
    F('Schallgeschwindigkeit in Luft', '≈ 343 m/s', 'bei 20 °C'),
    F('Schallgeschwindigkeit in Wasser', '≈ 1 480 m/s'),
    F('Brechungsgesetz', 'n_1 · sin α = n_2 · sin β', 'Snellius'),
    F('Brechungsindex', 'n = c_0 / c', 'Wasser ≈ 1,33, Glas ≈ 1,5, Diamant ≈ 2,42'),
    F('Linsengleichung', '1/f = 1/g + 1/b'),
    F('Photonenenergie', 'E = h · f = h · c / λ'),
    F('Doppler-Effekt (ruhender Beobachter)', 'f′ = f · c / (c ∓ v_{Quelle})', 'Quelle nähert sich: höher')
  ] },
  { title: 'Atom- und Kernphysik', cols: ['Größe', 'Formel', 'Hinweis'], nw: [1], rows: [
    F('Äquivalenz von Masse und Energie', 'E = m · c²', '1 kg ≙ 9 · 10^{16} J'),
    F('Zerfallsgesetz', 'N(t) = N_0 · 2^{−t / T_½}', 'Halbwertszeit'),
    F('Halbwertszeit C-14', '≈ 5 730 Jahre', 'Altersbestimmung'),
    F('Halbwertszeit U-238', '≈ 4,47 Mrd. Jahre'),
    F('Eine Atommasseneinheit', '1 u ≙ 931,494 MeV/c²'),
    F('Elektronenvolt', '1 eV = 1,602 176 634 · 10^{-19} J'),
    F('Kernradius', 'r ≈ 1,2 fm · A^{1/3}', '1 fm = 10^{-15} m'),
    F('Alpha / Beta / Gamma', 'He-Kern / Elektron (oder Positron) / Photon', 'Alpha wird von Papier gestoppt, Gamma braucht Blei oder Beton')
  ] },
  { title: 'Relativität und Kosmos', cols: ['Größe', 'Wert / Formel', 'Hinweis'], nw: [1], rows: [
    F('Zeitdilatation', 'Δt = γ · Δt_0,  γ = 1/√(1 − v²/c²)', 'bewegte Uhren gehen langsamer'),
    F('Schwarzschild-Radius', 'r_s = 2 · G · M / c²', 'Sonne: ≈ 2,95 km, Erde: ≈ 8,9 mm'),
    F('Lichtjahr', '9,460 73 · 10^{15} m', 'ca. 9,46 Billionen km'),
    F('Astronomische Einheit', '149 597 870,7 km', 'exakt, mittlere Entfernung Erde–Sonne'),
    F('Parsec', '≈ 3,26 Lichtjahre'),
    F('Hubble-Konstante', '≈ 70 km/s pro Megaparsec', 'Messungen weichen noch voneinander ab'),
    F('Alter des Universums', '≈ 13,8 Mrd. Jahre'),
    F('Temperatur der kosmischen Hintergrundstrahlung', '2,725 K')
  ] }
];

export function openPhysik() {
  openTable({
    name: 'Physikalische Größen', rich: true, groups: THEMEN,
    note: 'Konstanten nach CODATA 2022, gerundet. „exakt“ heißt: per Definition festgelegt (SI-Revision 2019).'
  });
}
