// Welt und Alltag
const NATO = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const DIN = 'Anton Berta Cäsar Dora Emil Friedrich Gustav Heinrich Ida Julius Kaufmann Ludwig Martha Nordpol Otto Paula Quelle Richard Samuel Theodor Ulrich Viktor Wilhelm Xanthippe Ypsilon Zacharias'.split(' ');
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const abc = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const spell = abc.map((c, i) => [c, NATO[i], DIN[i], MORSE[c]]);
const nums = [...'0123456789'].map(c => [c, '', '', MORSE[c]]);

// [Land, Hauptstadt, Beitritt, Euro, Einwohner in Mio. (gerundet)]
const EU = [
  ['Belgien', 'Brüssel', '1958', 'ja', '11,8'], ['Bulgarien', 'Sofia', '2007', 'ja (seit 2026)', '6,4'], ['Dänemark', 'Kopenhagen', '1973', 'nein', '6,0'], ['Deutschland', 'Berlin', '1958', 'ja', '83,5'],
  ['Estland', 'Tallinn', '2004', 'ja', '1,4'], ['Finnland', 'Helsinki', '1995', 'ja', '5,6'], ['Frankreich', 'Paris', '1958', 'ja', '68,4'], ['Griechenland', 'Athen', '1981', 'ja', '10,4'],
  ['Irland', 'Dublin', '1973', 'ja', '5,3'], ['Italien', 'Rom', '1958', 'ja', '59,0'], ['Kroatien', 'Zagreb', '2013', 'ja', '3,9'], ['Lettland', 'Riga', '2004', 'ja', '1,9'],
  ['Litauen', 'Vilnius', '2004', 'ja', '2,9'], ['Luxemburg', 'Luxemburg', '1958', 'ja', '0,66'], ['Malta', 'Valletta', '2004', 'ja', '0,57'], ['Niederlande', 'Amsterdam', '1958', 'ja', '17,9'],
  ['Österreich', 'Wien', '1995', 'ja', '9,2'], ['Polen', 'Warschau', '2004', 'nein', '36,6'], ['Portugal', 'Lissabon', '1986', 'ja', '10,6'], ['Rumänien', 'Bukarest', '2007', 'nein', '19,0'],
  ['Schweden', 'Stockholm', '1995', 'nein', '10,5'], ['Slowakei', 'Bratislava', '2004', 'ja', '5,4'], ['Slowenien', 'Ljubljana', '2004', 'ja', '2,1'], ['Spanien', 'Madrid', '1986', 'ja', '48,6'],
  ['Tschechien', 'Prag', '2004', 'nein', '10,9'], ['Ungarn', 'Budapest', '2004', 'nein', '9,6'], ['Zypern', 'Nikosia', '2004', 'ja', '0,93']
];
const euroN = EU.filter(r => r[3].startsWith('ja')).length;

export const WELT = [
  { id: 'buchstabier', icon: '🔠', name: 'Buchstabieralphabete und Morse', desc: 'NATO, DIN 5009, Morsecode', kw: 'alphabet buchstabieren funk sos morsecode telefon', cols: ['', 'NATO', 'Deutsch (DIN 5009)', 'Morse'], mono: [3], rows: [...spell, ...nums],
    note: 'SOS = ··· −−− ···. Das deutsche Alphabet nach DIN 5009 gilt seit 2022 mit Städtenamen (Aachen, Berlin, Chemnitz …) als Alternative. Hier steht die klassische Reihe.' },
  { id: 'eu', icon: '🇪🇺', name: 'EU-Mitgliedstaaten', desc: `27 Länder, ${euroN} mit Euro`, kw: 'europa union hauptstadt euro beitritt brüssel', cols: ['Land', 'Hauptstadt', 'Beitritt', 'Euro', 'Einw. (Mio.)'], num: [2, 4], rows: EU,
    note: 'Gründungsmitglieder 1958 (EWG): Belgien, Deutschland, Frankreich, Italien, Luxemburg, Niederlande. Euro-Einführung Bulgarien: 1. Januar 2026. Einwohnerzahlen gerundet.' },
  { id: 'buendnisse', icon: '🤝', name: 'Bündnisse und Gruppen', desc: 'G7, G20, UN-Sicherheitsrat, NATO', kw: 'nato un g7 g20 brics sicherheitsrat veto politik',
    groups: [
      { title: 'G7', cols: ['Mitglieder'], rows: [['Deutschland, Frankreich, Italien, Japan, Kanada, USA, Vereinigtes Königreich (plus EU als Gast)']] },
      { title: 'UN-Sicherheitsrat: ständige Mitglieder mit Veto', cols: ['Land'], rows: [['China'], ['Frankreich'], ['Russland'], ['Vereinigtes Königreich'], ['USA']] },
      { title: 'NATO (32 Mitglieder)', cols: ['Mitglieder'], rows: [['Albanien, Belgien, Bulgarien, Dänemark, Deutschland, Estland, Finnland, Frankreich, Griechenland, Island, Italien, Kanada, Kroatien, Lettland, Litauen, Luxemburg, Montenegro, Nordmazedonien, Niederlande, Norwegen, Polen, Portugal, Rumänien, Schweden, Slowakei, Slowenien, Spanien, Tschechien, Türkei, Ungarn, USA, Vereinigtes Königreich']] }
    ],
    note: 'Finnland trat 2023 bei, Schweden 2024. Die G20 umfassen die großen Volkswirtschaften inklusive EU und Afrikanischer Union.' },
  { id: 'kontinente', icon: '🗺️', name: 'Kontinente und Ozeane', desc: 'Fläche und Bevölkerung', kw: 'erde asien afrika europa pazifik atlantik antarktis welt',
    groups: [
      { title: 'Kontinente', cols: ['Kontinent', 'Fläche (Mio. km²)', 'Einwohner (Mrd.)'], num: [1, 2], rows: [['Asien', '44,6', '≈ 4,8'], ['Afrika', '30,4', '≈ 1,5'], ['Nordamerika', '24,2', '≈ 0,6'], ['Südamerika', '17,8', '≈ 0,44'], ['Antarktis', '14,2', 'keine ständigen'], ['Europa', '10,2', '≈ 0,75'], ['Australien/Ozeanien', '8,5', '≈ 0,046']] },
      { title: 'Ozeane', cols: ['Ozean', 'Fläche (Mio. km²)', 'Größte Tiefe'], num: [1], rows: [['Pazifik', '≈ 165', 'Challengertief, ≈ 10.900 m'], ['Atlantik', '≈ 106', 'Puerto-Rico-Graben, ≈ 8.400 m'], ['Indischer Ozean', '≈ 70', 'Sundagraben, ≈ 7.200 m'], ['Südlicher Ozean', '≈ 20', '≈ 7.200 m'], ['Arktischer Ozean', '≈ 14', '≈ 5.500 m']] }
    ],
    note: 'Etwa 71 % der Erdoberfläche sind von Wasser bedeckt. Werte gerundet, je nach Quelle leicht abweichend.' },
  { id: 'wirtschaft', icon: '📈', name: 'Wirtschaftsbegriffe', desc: 'Aktien, Zinsen, Inflation', kw: 'börse aktie dax inflation bip zins etf dividende leitzins rezession kurs gewinn',
    cols: ['Begriff', 'Bedeutung'], rows: [
      ['Aktie', 'Anteil an einem Unternehmen'], ['Dividende', 'Gewinnausschüttung je Aktie'], ['Kurs-Gewinn-Verhältnis (KGV)', 'Aktienkurs geteilt durch Gewinn je Aktie. Hoch = Anleger erwarten Wachstum.'], ['Marktkapitalisierung', 'Aktienkurs mal Zahl der Aktien'],
      ['ETF', 'börsengehandelter Fonds, der meist einen Index nachbildet'], ['Index (DAX, S&P 500)', 'Kennzahl für einen Korb von Aktien'], ['Bullenmarkt / Bärenmarkt', 'steigende / fallende Kurse (ab ca. 20 % Rückgang spricht man vom Bärenmarkt)'],
      ['Volatilität', 'Stärke der Kursschwankungen'], ['Leitzins', 'Zins der Zentralbank. Steigt er, werden Kredite teurer und Aktien oft schwächer.'], ['Inflation', 'allgemeiner Anstieg der Preise'], ['BIP', 'Wert aller in einem Jahr erzeugten Güter und Dienstleistungen'],
      ['Rezession', 'Wirtschaft schrumpft, oft nach zwei Quartalen in Folge'], ['EZB / Fed', 'Zentralbank des Euroraums / der USA'], ['Zölle', 'Abgaben auf importierte Waren'], ['Quartalszahlen', 'Geschäftsergebnis eines Unternehmens alle drei Monate. Abweichungen von den Erwartungen bewegen den Kurs.'],
      ['Short', 'Wette auf fallende Kurse'], ['Zinseszins', 'Zinsen werden selbst wieder verzinst'], ['Diversifikation', 'Risiko auf viele Anlagen verteilen']
    ] }
];
