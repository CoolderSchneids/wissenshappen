// Karten, die direkt auf dem Handy entstehen: davon gibt es unbegrenzt viele.
import { rnd, pick, shuffle } from './util.js';

const COUNTRIES = `Deutschland,Berlin,DE;Frankreich,Paris,FR;Spanien,Madrid,ES;Italien,Rom,IT;Portugal,Lissabon,PT;Österreich,Wien,AT;Schweiz,Bern,CH;Niederlande,Amsterdam,NL;Belgien,Brüssel,BE;Dänemark,Kopenhagen,DK;Norwegen,Oslo,NO;Schweden,Stockholm,SE;Finnland,Helsinki,FI;Island,Reykjavík,IS;Irland,Dublin,IE;Großbritannien,London,GB;Polen,Warschau,PL;Tschechien,Prag,CZ;Slowakei,Bratislava,SK;Ungarn,Budapest,HU;Rumänien,Bukarest,RO;Bulgarien,Sofia,BG;Griechenland,Athen,GR;Kroatien,Zagreb,HR;Slowenien,Ljubljana,SI;Serbien,Belgrad,RS;Albanien,Tirana,AL;Estland,Tallinn,EE;Lettland,Riga,LV;Litauen,Vilnius,LT;Ukraine,Kyjiw,UA;Türkei,Ankara,TR;Ägypten,Kairo,EG;Marokko,Rabat,MA;Algerien,Algier,DZ;Tunesien,Tunis,TN;Kenia,Nairobi,KE;Äthiopien,Addis Abeba,ET;Nigeria,Abuja,NG;Ghana,Accra,GH;Senegal,Dakar,SN;Namibia,Windhoek,NA;Madagaskar,Antananarivo,MG;Kanada,Ottawa,CA;USA,Washington D.C.,US;Mexiko,Mexiko-Stadt,MX;Kuba,Havanna,CU;Peru,Lima,PE;Chile,Santiago de Chile,CL;Argentinien,Buenos Aires,AR;Uruguay,Montevideo,UY;Kolumbien,Bogotá,CO;Venezuela,Caracas,VE;Ecuador,Quito,EC;Brasilien,Brasília,BR;Japan,Tokio,JP;China,Peking,CN;Südkorea,Seoul,KR;Vietnam,Hanoi,VN;Thailand,Bangkok,TH;Indonesien,Jakarta,ID;Philippinen,Manila,PH;Malaysia,Kuala Lumpur,MY;Indien,Neu-Delhi,IN;Pakistan,Islamabad,PK;Nepal,Kathmandu,NP;Mongolei,Ulaanbaatar,MN;Iran,Teheran,IR;Irak,Bagdad,IQ;Saudi-Arabien,Riad,SA;Jordanien,Amman,JO;Libanon,Beirut,LB;Usbekistan,Taschkent,UZ;Georgien,Tiflis,GE;Armenien,Jerewan,AM;Aserbaidschan,Baku,AZ;Australien,Canberra,AU;Neuseeland,Wellington,NZ`
  .split(';').map(s => s.split(','));
const flag = code => String.fromCodePoint(...[...code].map(c => 127397 + c.charCodeAt(0)));
const ELEMENTS = 'H Wasserstoff,He Helium,Li Lithium,C Kohlenstoff,N Stickstoff,O Sauerstoff,F Fluor,Ne Neon,Na Natrium,Mg Magnesium,Al Aluminium,Si Silicium,P Phosphor,S Schwefel,Cl Chlor,Ar Argon,K Kalium,Ca Calcium,Ti Titan,Cr Chrom,Mn Mangan,Fe Eisen,Co Cobalt,Ni Nickel,Cu Kupfer,Zn Zink,Ga Gallium,Ge Germanium,As Arsen,Br Brom,Kr Krypton,Ag Silber,Sn Zinn,Sb Antimon,I Iod,Xe Xenon,W Wolfram,Pt Platin,Au Gold,Hg Quecksilber,Pb Blei,Bi Bismut,U Uran'
  .split(',').map(s => s.split(' '));

const quiz = (cat, q, right, wrong, why) => ({ t: 'quiz', gen: true, cat, q, a: [String(right), ...wrong.map(String)], why });
const near = (v, deltas) => shuffle(deltas).map(d => v + d).filter(x => x !== v && x >= 0).slice(0, 3);
const others = (list, item, i) => shuffle(list.filter(x => x !== item)).slice(0, 3).map(x => x[i]);

const makers = [
  () => { const c = pick(COUNTRIES); return quiz('Geografie', `Was ist die Hauptstadt von ${c[0]}?`, c[1], others(COUNTRIES, c, 1)); },
  () => { const c = pick(COUNTRIES); return quiz('Flaggen', `Zu welchem Land gehört diese Flagge? ${flag(c[2])}`, c[0], others(COUNTRIES, c, 0)); },
  () => { const e = pick(ELEMENTS); return quiz('Chemie', `Für welches Element steht „${e[0]}“?`, e[1], others(ELEMENTS, e, 1)); },
  () => { const a = 12 + rnd(38), b = 11 + rnd(9), r = a * b; return quiz('Kopfrechnen', `${a} × ${b} = ?`, r, near(r, [-20, -10, -2, 2, 10, 20, b, -b])); },
  () => { const p = pick([5, 10, 15, 20, 25, 30, 40, 60, 75]), base = (2 + rnd(38)) * 20, r = base * p / 100; return quiz('Kopfrechnen', `Wie viel sind ${p} % von ${base}?`, r, near(r, [-20, -10, -5, -2, 2, 5, 10, 20])); },
  () => {
    const n = 9 + rnd(247);
    return quiz('Informatik', `Welche Dezimalzahl ist das Binärwort ${n.toString(2)}?`, n, near(n, [-16, -8, -4, -2, -1, 1, 2, 4, 8, 16]));
  },
  () => {
    const n = 16 + rnd(240);
    return quiz('Informatik', `Was ist 0x${n.toString(16).toUpperCase()} als Dezimalzahl?`, n, near(n, [-16, -10, -6, -1, 1, 6, 10, 16]));
  },
  () => {
    const s = 1 + rnd(9), d = 2 + rnd(7);
    const [seq, why] = pick([
      [[0, 1, 2, 3, 4, 5].map(i => s + i * d), `Immer +${d}.`],
      [[0, 1, 2, 3, 4, 5].map(i => s * 2 ** i), 'Immer verdoppeln.'],
      [[0, 1, 2, 3, 4, 5].map(i => s + d * i * (i + 1) / 2), `Der Abstand wächst jedes Mal um ${d}.`],
      [[0, 1, 2, 3, 4, 5].map(i => (s + i) ** 2), 'Aufeinanderfolgende Quadratzahlen.'],
      [[0, 1, 2, 3].reduce(a => [...a, a.at(-1) + a.at(-2)], [s, s + d]), 'Jede Zahl ist die Summe der zwei davor.']
    ]);
    const r = seq.at(-1);
    return quiz('Logik', `Wie geht es weiter? ${seq.slice(0, -1).join(', ')}, …`, r, near(r, [-d, d, -1, 1, 2, -2, 2 * d]), why);
  },
  () => {
    const date = new Date(1950 + rnd(100), rnd(12), 1 + rnd(28));
    const day = d => new Date(2024, 0, 1 + d).toLocaleDateString('de-DE', { weekday: 'long' });
    const right = (date.getDay() + 6) % 7;
    return quiz('Kalender', `Welcher Wochentag ist der ${date.toLocaleDateString('de-DE', { dateStyle: 'long' })}?`, day(right),
      shuffle([0, 1, 2, 3, 4, 5, 6].filter(x => x !== right)).slice(0, 3).map(day));
  }
];
export const generated = () => pick(makers)();
