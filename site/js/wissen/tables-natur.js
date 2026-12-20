// Naturwissenschaftliche Nachschlagetabellen
const CODONS = (() => {
  // Standard-Code, Reihenfolge der Basen T/U, C, A, G
  const aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const B = 'UCAG', map = {};
  let i = 0;
  for (const a of B) for (const b of B) for (const c of B) (map[aa[i++]] ??= []).push(a + b + c);
  return map;
})();
const AMINO = [
  ['Alanin', 'Ala', 'A', 'nein'], ['Arginin', 'Arg', 'R', 'bedingt'], ['Asparagin', 'Asn', 'N', 'nein'], ['Asparaginsäure', 'Asp', 'D', 'nein'],
  ['Cystein', 'Cys', 'C', 'nein'], ['Glutamin', 'Gln', 'Q', 'nein'], ['Glutaminsäure', 'Glu', 'E', 'nein'], ['Glycin', 'Gly', 'G', 'nein'],
  ['Histidin', 'His', 'H', 'ja'], ['Isoleucin', 'Ile', 'I', 'ja'], ['Leucin', 'Leu', 'L', 'ja'], ['Lysin', 'Lys', 'K', 'ja'],
  ['Methionin', 'Met', 'M', 'ja'], ['Phenylalanin', 'Phe', 'F', 'ja'], ['Prolin', 'Pro', 'P', 'nein'], ['Serin', 'Ser', 'S', 'nein'],
  ['Threonin', 'Thr', 'T', 'ja'], ['Tryptophan', 'Trp', 'W', 'ja'], ['Tyrosin', 'Tyr', 'Y', 'nein'], ['Valin', 'Val', 'V', 'ja']
];

export const NATUR = [
  {
    id: 'si', icon: '📏', name: 'SI-Einheiten', desc: 'Basiseinheiten und Vorsätze', kw: 'meter kilogramm sekunde kilo mega giga nano milli präfix vorsatz newton joule watt',
    groups: [
      { title: 'Basiseinheiten', cols: ['Größe', 'Einheit', 'Zeichen'], rows: [['Länge', 'Meter', 'm'], ['Masse', 'Kilogramm', 'kg'], ['Zeit', 'Sekunde', 's'], ['Stromstärke', 'Ampere', 'A'], ['Temperatur', 'Kelvin', 'K'], ['Stoffmenge', 'Mol', 'mol'], ['Lichtstärke', 'Candela', 'cd']] },
      { title: 'Abgeleitete Einheiten', cols: ['Größe', 'Einheit', 'Zeichen', 'Ausgedrückt in'], rows: [
        ['Frequenz', 'Hertz', 'Hz', '1/s'], ['Kraft', 'Newton', 'N', 'kg·m/s²'], ['Druck', 'Pascal', 'Pa', 'N/m²'], ['Energie, Arbeit', 'Joule', 'J', 'N·m'], ['Leistung', 'Watt', 'W', 'J/s'],
        ['Ladung', 'Coulomb', 'C', 'A·s'], ['Spannung', 'Volt', 'V', 'W/A'], ['Widerstand', 'Ohm', 'Ω', 'V/A'], ['Kapazität', 'Farad', 'F', 'C/V'], ['Induktivität', 'Henry', 'H', 'Wb/A'],
        ['Magnetischer Fluss', 'Weber', 'Wb', 'V·s'], ['Flussdichte', 'Tesla', 'T', 'Wb/m²'], ['Leitwert', 'Siemens', 'S', '1/Ω'], ['Aktivität', 'Becquerel', 'Bq', '1/s'],
        ['Energiedosis', 'Gray', 'Gy', 'J/kg'], ['Äquivalentdosis', 'Sievert', 'Sv', 'J/kg'], ['Lichtstrom', 'Lumen', 'lm', 'cd·sr'], ['Beleuchtungsstärke', 'Lux', 'lx', 'lm/m²']] },
      { title: 'Vorsätze', cols: ['Vorsatz', 'Zeichen', 'Faktor'], mono: [2], rows: [
        ['Quetta', 'Q', '10³⁰'], ['Ronna', 'R', '10²⁷'], ['Yotta', 'Y', '10²⁴'], ['Zetta', 'Z', '10²¹'], ['Exa', 'E', '10¹⁸'], ['Peta', 'P', '10¹⁵'], ['Tera', 'T', '10¹²'], ['Giga', 'G', '10⁹'], ['Mega', 'M', '10⁶'], ['Kilo', 'k', '10³'],
        ['Hekto', 'h', '10²'], ['Deka', 'da', '10¹'], ['Dezi', 'd', '10⁻¹'], ['Zenti', 'c', '10⁻²'], ['Milli', 'm', '10⁻³'], ['Mikro', 'µ', '10⁻⁶'], ['Nano', 'n', '10⁻⁹'], ['Piko', 'p', '10⁻¹²'], ['Femto', 'f', '10⁻¹⁵'],
        ['Atto', 'a', '10⁻¹⁸'], ['Zepto', 'z', '10⁻²¹'], ['Yokto', 'y', '10⁻²⁴'], ['Ronto', 'r', '10⁻²⁷'], ['Quecto', 'q', '10⁻³⁰']] }
    ]
  },
  {
    id: 'griechisch', icon: 'Ω', name: 'Griechisches Alphabet', desc: 'mit typischer Verwendung', kw: 'alpha beta gamma delta omega pi sigma lambda',
    cols: ['Groß', 'Klein', 'Name', 'Typische Verwendung'], rows: [
      ['Α', 'α', 'Alpha', 'Winkel, Alphastrahlung, Signifikanzniveau'], ['Β', 'β', 'Beta', 'Winkel, Betastrahlung, Beta-Faktor'], ['Γ', 'γ', 'Gamma', 'Gammastrahlung, Lorentzfaktor, Gammafunktion'],
      ['Δ', 'δ', 'Delta', 'Differenz (Δx), kleine Änderung'], ['Ε', 'ε', 'Epsilon', 'sehr kleine Zahl, Permittivität'], ['Ζ', 'ζ', 'Zeta', 'Riemannsche Zetafunktion'], ['Η', 'η', 'Eta', 'Wirkungsgrad, Viskosität'],
      ['Θ', 'θ', 'Theta', 'Winkel, Temperatur, Landau-Symbol'], ['Ι', 'ι', 'Iota', 'selten'], ['Κ', 'κ', 'Kappa', 'Krümmung, Wärmeleitung'], ['Λ', 'λ', 'Lambda', 'Wellenlänge, Zerfallskonstante, Lambda-Kalkül'],
      ['Μ', 'μ', 'My', 'Mikro, Reibungszahl, Erwartungswert'], ['Ν', 'ν', 'Ny', 'Frequenz, Neutrino'], ['Ξ', 'ξ', 'Xi', 'Zufallsvariable'], ['Ο', 'ο', 'Omikron', 'Landau-Symbol (O)'],
      ['Π', 'π', 'Pi', 'Kreiszahl, Produkt (Π)'], ['Ρ', 'ρ', 'Rho', 'Dichte, spezifischer Widerstand'], ['Σ', 'σ/ς', 'Sigma', 'Summe (Σ), Standardabweichung (σ)'], ['Τ', 'τ', 'Tau', 'Zeitkonstante, Drehmoment'],
      ['Υ', 'υ', 'Ypsilon', 'selten'], ['Φ', 'φ', 'Phi', 'Winkel, Phase, Goldener Schnitt'], ['Χ', 'χ', 'Chi', 'Chi-Quadrat-Test'], ['Ψ', 'ψ', 'Psi', 'Wellenfunktion'], ['Ω', 'ω', 'Omega', 'Ohm (Ω), Kreisfrequenz (ω)']
    ]
  },
  {
    id: 'mohs', icon: '💎', name: 'Mohs-Härteskala', desc: 'Ritzhärte von 1 bis 10', kw: 'härte diamant quarz talk mineral',
    cols: ['Härte', 'Mineral', 'Zum Vergleich'], num: [0], rows: [
      ['1', 'Talk', 'zerreibbar mit dem Fingernagel'], ['2', 'Gips', 'ritzbar mit dem Fingernagel (≈ 2,5)'], ['3', 'Calcit', 'ritzbar mit einer Kupfermünze (≈ 3,5)'], ['4', 'Fluorit', 'ritzbar mit einem Messer'],
      ['5', 'Apatit', 'Stahlnagel, Fensterglas (≈ 5,5)'], ['6', 'Orthoklas (Feldspat)', 'Stahlfeile (≈ 6,5)'], ['7', 'Quarz', 'ritzt Glas und Stahl'], ['8', 'Topas', ''], ['9', 'Korund (Rubin, Saphir)', ''], ['10', 'Diamant', 'das härteste natürliche Mineral']
    ],
    note: 'Die Skala ist ordinal: Diamant ist nicht „doppelt so hart“ wie Apatit, sondern ritzt ihn nur.'
  },
  {
    id: 'ph', icon: '🍋', name: 'pH-Werte', desc: 'von Batteriesäure bis Lauge', kw: 'säure base lauge zitrone essig blut',
    cols: ['pH', 'Stoff', 'Art'], num: [0], rows: [
      ['0', 'Batteriesäure', 'stark sauer'], ['1–2', 'Magensäure', 'stark sauer'], ['2', 'Zitronensaft', 'sauer'], ['2,5', 'Cola, Essig', 'sauer'], ['3,5', 'Orangensaft', 'sauer'], ['4,5', 'Bier', 'schwach sauer'],
      ['5', 'Schwarzer Kaffee', 'schwach sauer'], ['5,6', 'natürlicher Regen', 'schwach sauer'], ['6,5', 'Milch', 'fast neutral'], ['7', 'Reines Wasser (25 °C)', 'neutral'], ['7,4', 'Blut', 'schwach basisch'],
      ['8,1', 'Meerwasser', 'schwach basisch'], ['8,3', 'Natron in Wasser', 'schwach basisch'], ['9–10', 'Seife', 'basisch'], ['11', 'Ammoniak (Haushalt)', 'basisch'], ['12–13', 'Reiniger, Bleichlauge', 'stark basisch'], ['14', 'Natronlauge (konzentriert)', 'stark basisch']
    ],
    note: 'Pro Stufe ändert sich die Konzentration der H⁺-Ionen um das Zehnfache.'
  },
  {
    id: 'beaufort', icon: '🌬️', name: 'Beaufort-Skala', desc: 'Windstärken 0 bis 12', kw: 'wind sturm orkan wetter',
    cols: ['Bft', 'Bezeichnung', 'km/h', 'Auswirkung'], num: [0], rows: [
      ['0', 'Windstille', '< 1', 'Rauch steigt senkrecht auf'], ['1', 'leiser Zug', '1–5', 'Rauch treibt leicht ab'], ['2', 'leichte Brise', '6–11', 'Blätter säuseln'], ['3', 'schwache Brise', '12–19', 'Blätter und dünne Zweige bewegen sich'],
      ['4', 'mäßige Brise', '20–28', 'Zweige bewegen sich, Papier fliegt'], ['5', 'frische Brise', '29–38', 'kleine Laubbäume schwanken'], ['6', 'starker Wind', '39–49', 'dicke Äste bewegen sich, Pfeifen in Leitungen'],
      ['7', 'steifer Wind', '50–61', 'ganze Bäume bewegen sich, Gehen fällt schwer'], ['8', 'stürmischer Wind', '62–74', 'Zweige brechen ab'], ['9', 'Sturm', '75–88', 'leichte Gebäudeschäden'], ['10', 'schwerer Sturm', '89–102', 'Bäume werden entwurzelt'],
      ['11', 'orkanartiger Sturm', '103–117', 'schwere Verwüstungen'], ['12', 'Orkan', '≥ 118', 'verheerende Schäden']
    ]
  },
  {
    id: 'erdbeben', icon: '🌋', name: 'Erdbebenstärke', desc: 'Magnitude und Wirkung', kw: 'richter skala beben tsunami seismologie',
    cols: ['Magnitude', 'Wirkung'], rows: [
      ['unter 2,0', 'wird nur von Instrumenten erfasst'], ['2,0–2,9', 'selten spürbar'], ['3,0–3,9', 'oft spürbar, kaum Schäden'], ['4,0–4,9', 'Gegenstände wackeln, selten Schäden'], ['5,0–5,9', 'Schäden an schwachen Gebäuden'],
      ['6,0–6,9', 'schwere Schäden im Umkreis von ca. 100 km'], ['7,0–7,9', 'großes Beben, weite Zerstörungen'], ['8,0–8,9', 'verheerend, oft Tsunami'], ['ab 9,0', 'extrem selten; 1960 Chile: 9,5 · 2004 Sumatra und 2011 Japan: ca. 9,1']
    ],
    note: 'Pro Magnitudenstufe wird etwa 32-mal mehr Energie freigesetzt.'
  },
  {
    id: 'schall', icon: '🔊', name: 'Lautstärke (dB)', desc: 'Schallpegel im Alltag', kw: 'dezibel lärm hören gehör',
    cols: ['dB', 'Beispiel'], num: [0], rows: [
      ['0', 'Hörschwelle'], ['10', 'Atmen, raschelndes Laub'], ['30', 'Flüstern'], ['40', 'leise Wohnung, Bibliothek'], ['50', 'leiser Regen, Kühlschrank'], ['60', 'normales Gespräch'],
      ['70', 'Straßenverkehr, Staubsauger'], ['80', 'Wecker, lauter Büroraum'], ['90', 'Rasenmäher, Lkw'], ['100', 'Kettensäge, Club'], ['110', 'Rockkonzert vorn'], ['120', 'Schmerzgrenze, Presslufthammer, Sirene nah'],
      ['140', 'Düsenjäger-Start in 25 m'], ['≈ 194', 'theoretisches Maximum in Luft bei Normaldruck']
    ],
    note: 'Alle 10 dB verzehnfacht sich die Schallintensität. Dauerhaft über 85 dB schädigt das Gehör.'
  },
  {
    id: 'dichte', icon: '⚖️', name: 'Dichte von Stoffen', desc: 'in kg/m³ bei ca. 20 °C', kw: 'gold blei wasser luft stahl eis dichte',
    cols: ['Stoff', 'Dichte (kg/m³)'], num: [1], rows: [
      ['Wasserstoff', '0,0899'], ['Helium', '0,1785'], ['Luft', '1,204'], ['Kohlendioxid', '1,98'], ['Kiefernholz', '≈ 500'], ['Benzin', '≈ 750'], ['Eis (0 °C)', '917'], ['Olivenöl', '≈ 920'], ['Wasser (20 °C)', '998'],
      ['Meerwasser', '≈ 1.025'], ['Milch', '≈ 1.030'], ['Glas', '≈ 2.500'], ['Beton', '≈ 2.400'], ['Aluminium', '2.700'], ['Granit', '≈ 2.700'], ['Stahl', '≈ 7.850'], ['Kupfer', '8.960'],
      ['Silber', '10.490'], ['Blei', '11.340'], ['Quecksilber', '13.546'], ['Gold', '19.320'], ['Platin', '21.450'], ['Osmium', '22.590']
    ],
    note: 'Wasser ist bei 4 °C am dichtesten (999,97 kg/m³). Deshalb schwimmt Eis.'
  },
  {
    id: 'spektrum', icon: '🌈', name: 'Elektromagnetisches Spektrum', desc: 'von Radiowellen bis Gammastrahlung', kw: 'licht wellenlänge röntgen infrarot uv mikrowelle farben',
    groups: [
      { title: 'Spektrum', cols: ['Bereich', 'Wellenlänge', 'Frequenz', 'Beispiel'], rows: [
        ['Radiowellen', '> 30 cm', '< 1 GHz', 'UKW, DAB, Mobilfunk, WLAN 2,4 GHz am oberen Rand'], ['Mikrowellen', '1 mm – 30 cm', '1 – 300 GHz', 'Mikrowellenherd, Radar, 5G, WLAN'],
        ['Infrarot', '750 nm – 1 mm', '0,3 – 400 THz', 'Wärmestrahlung, Fernbedienung'], ['Sichtbares Licht', '380 – 750 nm', '400 – 790 THz', 'was wir sehen'],
        ['Ultraviolett', '10 – 380 nm', '0,8 – 30 PHz', 'Sonnenbrand, Desinfektion'], ['Röntgenstrahlung', '0,01 – 10 nm', '30 PHz – 30 EHz', 'Medizin, Materialprüfung'], ['Gammastrahlung', '< 0,01 nm', '> 30 EHz', 'Kernzerfall, Supernovae']] },
      { title: 'Sichtbare Farben', cols: ['Farbe', 'Wellenlänge'], rows: [['Violett', '380 – 450 nm'], ['Blau', '450 – 495 nm'], ['Grün', '495 – 570 nm'], ['Gelb', '570 – 590 nm'], ['Orange', '590 – 620 nm'], ['Rot', '620 – 750 nm']] }
    ],
    note: 'Es gilt c = λ · f. Je kürzer die Wellenlänge, desto energiereicher die Strahlung.'
  },
  {
    id: 'erde', icon: '🌍', name: 'Aufbau von Erde und Atmosphäre', desc: 'Schichten mit Tiefe und Höhe', kw: 'kern mantel kruste troposphäre stratosphäre ozon',
    groups: [
      { title: 'Erdinneres (Tiefe)', cols: ['Schicht', 'Tiefe', 'Besonderheit'], rows: [['Erdkruste', '5 – 70 km', 'ozeanisch dünn, kontinental dick'], ['Oberer Mantel', 'bis ca. 660 km', 'zähplastisches Gestein'], ['Unterer Mantel', '660 – 2.890 km', 'heißes, festes Gestein'], ['Äußerer Kern', '2.890 – 5.150 km', 'flüssiges Eisen und Nickel'], ['Innerer Kern', '5.150 – 6.371 km', 'fest, ca. 5.000 – 6.000 °C']] },
      { title: 'Atmosphäre (Höhe)', cols: ['Schicht', 'Höhe', 'Besonderheit'], rows: [['Troposphäre', '0 – ca. 12 km', 'Wetter, 75 % der Luftmasse'], ['Stratosphäre', 'bis ca. 50 km', 'Ozonschicht, Verkehrsflugzeuge am unteren Rand'], ['Mesosphäre', 'bis ca. 85 km', 'Sternschnuppen verglühen'], ['Thermosphäre', 'bis ca. 600 km', 'Polarlicht, ISS bei ca. 400 km'], ['Exosphäre', 'ab ca. 600 km', 'geht in den Weltraum über']] }
    ]
  },
  {
    id: 'erdzeit', icon: '🦖', name: 'Erdzeitalter', desc: 'geologische Zeitskala', kw: 'dinosaurier kambrium jura kreide trias karbon perm quartär evolution',
    cols: ['Zeitalter', 'Beginn (Jahre vor heute)', 'Was geschah'], rows: [
      ['Hadaikum', '4,6 Mrd.', 'Erde entsteht, Mond entsteht, Ozeane bilden sich'], ['Archaikum', '4,0 Mrd.', 'erste Einzeller'], ['Proterozoikum', '2,5 Mrd.', 'Sauerstoff reichert sich an, erste Vielzeller'],
      ['Kambrium', '539 Mio.', 'Explosion der Artenvielfalt im Meer'], ['Ordovizium', '485 Mio.', 'erste Landpflanzen'], ['Silur', '444 Mio.', 'erste Gefäßpflanzen an Land'], ['Devon', '419 Mio.', '„Zeitalter der Fische“, erste Landwirbeltiere'],
      ['Karbon', '359 Mio.', 'riesige Wälder, Steinkohle'], ['Perm', '299 Mio.', 'endet mit dem größten Massenaussterben (ca. 90 % der Meeresarten)'], ['Trias', '252 Mio.', 'erste Dinosaurier und Säugetiere'], ['Jura', '201 Mio.', 'Dinosaurier dominieren, erste Vögel'],
      ['Kreide', '145 Mio.', 'endet vor 66 Mio. Jahren mit Asteroideneinschlag'], ['Paläogen', '66 Mio.', 'Säugetiere breiten sich aus'], ['Neogen', '23 Mio.', 'Menschenaffen, Savannen'], ['Quartär', '2,6 Mio.', 'Eiszeiten, Homo sapiens vor ca. 300.000 Jahren']
    ]
  },
  {
    id: 'aminosaeuren', icon: '🧬', name: 'Aminosäuren', desc: '20 proteinogene mit Codons', kw: 'protein dna rna codon genetischer code biologie',
    groups: [
      { title: 'Die 20 Aminosäuren', cols: ['Name', '3er', '1er', 'Essenziell'], mono: [1, 2], rows: AMINO },
      { title: 'Genetischer Code (RNA-Codons)', cols: ['Aminosäure', 'Codons'], mono: [1], rows: [...AMINO.map(a => [`${a[0]} (${a[1]})`, CODONS[a[2]].join(' ')]), ['Stopp', CODONS['*'].join(' ')]] }
    ],
    note: 'AUG ist zugleich Startcodon. Essenziell heißt: der Körper kann sie nicht selbst herstellen. Arginin ist „bedingt“, vor allem bei Kindern.'
  },
  {
    id: 'skalen', icon: '🔭', name: 'Größenordnungen', desc: 'von der Planck-Länge zum Universum', kw: 'klein groß atom proton universum lichtjahr zehnerpotenz',
    cols: ['Objekt', 'Größe (m)'], mono: [1], rows: [
      ['Planck-Länge', '1,6 · 10⁻³⁵'], ['Proton (Durchmesser)', '≈ 1,7 · 10⁻¹⁵'], ['Atom (Wasserstoff)', '≈ 1 · 10⁻¹⁰'], ['DNA-Doppelhelix (Dicke)', '2 · 10⁻⁹'], ['Virus', '≈ 1 · 10⁻⁷'], ['Bakterium', '≈ 2 · 10⁻⁶'],
      ['Menschliches Haar (Dicke)', '≈ 7 · 10⁻⁵'], ['Mensch', '≈ 1,7'], ['Mount Everest (Höhe)', '8,8 · 10³'], ['Erde (Durchmesser)', '1,27 · 10⁷'], ['Sonne (Durchmesser)', '1,39 · 10⁹'], ['1 Lichtjahr', '9,46 · 10¹⁵'],
      ['Entfernung zu Proxima Centauri', '≈ 4,0 · 10¹⁶'], ['Milchstraße (Durchmesser)', '≈ 9,5 · 10²⁰'], ['Beobachtbares Universum (Durchmesser)', '≈ 8,8 · 10²⁶']
    ]
  },
  {
    id: 'rekorde', icon: '🏆', name: 'Rekorde der Natur', desc: 'höchste, tiefste, schnellste', kw: 'everest rekord größte längste schnellste älteste',
    cols: ['Rekord', 'Wert'], rows: [
      ['Höchster Berg über dem Meer', 'Mount Everest, 8.849 m'], ['Höchster Berg vom Fuß aus', 'Mauna Kea (Hawaii), ca. 10.200 m vom Meeresboden'], ['Tiefster Punkt der Ozeane', 'Challengertief, ca. 10.900 m'], ['Längster Fluss', 'Nil, ca. 6.650 km (Amazonas je nach Messung ähnlich)'],
      ['Größter See', 'Kaspisches Meer, ca. 371.000 km²'], ['Tiefster See', 'Baikalsee, 1.642 m'], ['Höchster Wasserfall', 'Salto Ángel (Venezuela), 979 m'], ['Größte Insel', 'Grönland, ca. 2,16 Mio. km²'],
      ['Größte Wüste (ohne Polargebiete)', 'Sahara, ca. 9 Mio. km²'], ['Größtes Tier', 'Blauwal, bis ca. 30 m und 150 t'], ['Schnellstes Landtier', 'Gepard, ca. 100–110 km/h'], ['Schnellster Vogel (Sturzflug)', 'Wanderfalke, über 300 km/h'],
      ['Ältester Einzelbaum', 'Borstenkiefer „Methuselah“, ca. 4.850 Jahre'], ['Höchste gemessene Lufttemperatur', '56,7 °C, Death Valley 1913'], ['Niedrigste gemessene Lufttemperatur', '−89,2 °C, Wostok (Antarktis) 1983']
    ]
  }
];
