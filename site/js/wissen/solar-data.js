// Quellen: NASA Planetary Fact Sheets, IAU. Monde-Zahlen wachsen durch neue Entdeckungen.
// m = [Mantisse, Exponent] in kg; au = mittlerer Sonnenabstand; per = Umlaufzeit in Tagen
export const BODIES = [
  {
    id: 'sun', name: 'Sonne', art: 'Stern (Gelber Zwerg, Typ G2V)', tex: 'sun',
    d: 1392700, m: [1.989, 30], rho: 1.41, g: 274, vesc: 617.7, au: 0,
    day: 'ca. 25 Tage am Äquator, ca. 35 Tage an den Polen', temp: '≈ 5.500 °C an der Oberfläche, ≈ 15 Mio. °C im Kern',
    atm: 'Wasserstoff (73 %), Helium (25 %)', moons: '8 Planeten und unzählige Kleinkörper', age: 'ca. 4,6 Milliarden Jahre',
    fact: 'Im Kern verschmelzen pro Sekunde rund 600 Millionen Tonnen Wasserstoff zu Helium. Dabei werden etwa 4 Millionen Tonnen Masse in Energie umgewandelt. Die Sonne vereint 99,86 % der Masse des Sonnensystems.',
    disc: 'seit jeher bekannt'
  },
  {
    id: 'mercury', name: 'Merkur', art: 'Gesteinsplanet', tex: 'mercury', R: 0.45, orbit: 'Merkur',
    d: 4879, m: [3.30, 23], rho: 5.43, g: 3.7, vesc: 4.3, au: 0.387, per: 88.0, year: '88 Tage', day: '58,6 Erdtage (ein Sonnentag dauert 176 Erdtage)',
    spin: 58.6 * 24, tilt: 0.03, ecc: 0.205, vorb: 47.4, temp: 'Ø 167 °C (−180 bis +430 °C)', atm: 'praktisch keine (hauchdünne Exosphäre)', moons: '0', ring: 'nein',
    fact: 'Merkur ist der kleinste Planet und trotzdem fast so dicht wie die Erde, weil sein Eisenkern etwa 85 % des Radius ausmacht. Heißer als er ist die Venus.',
    disc: 'seit der Antike bekannt'
  },
  {
    id: 'venus', name: 'Venus', art: 'Gesteinsplanet', tex: 'venus', R: 0.85, orbit: 'Venus', glow: 0xffc870,
    d: 12104, m: [4.87, 24], rho: 5.24, g: 8.9, vesc: 10.4, au: 0.723, per: 224.7, year: '224,7 Tage', day: '243 Erdtage, rückläufig (ein Sonnentag dauert 117 Erdtage)',
    spin: -243 * 24, tilt: 177.4, ecc: 0.007, vorb: 35.0, temp: '464 °C (überall)', atm: 'Kohlendioxid (96 %), Druck ca. 92 bar', moons: '0', ring: 'nein',
    fact: 'Ein Venustag ist länger als ein Venusjahr. Weil sie sich rückwärts dreht, geht die Sonne dort im Westen auf. Der Treibhauseffekt macht sie zum heißesten Planeten.',
    disc: 'seit der Antike bekannt (Morgen- und Abendstern)'
  },
  {
    id: 'earth', name: 'Erde', art: 'Gesteinsplanet', tex: 'earth', R: 0.9, orbit: 'Erde', glow: 0x4f9bff, clouds: true,
    d: 12742, m: [5.97, 24], rho: 5.51, g: 9.81, vesc: 11.2, au: 1, per: 365.25, year: '365,25 Tage', day: '23 h 56 min (ein Sonnentag dauert 24 h)',
    spin: 23.93, tilt: 23.4, ecc: 0.017, vorb: 29.8, temp: 'Ø 15 °C', atm: 'Stickstoff (78 %), Sauerstoff (21 %)', moons: '1 (Mond)', ring: 'nein',
    fact: 'Die Erde ist der dichteste Planet des Sonnensystems und der einzige, auf dem flüssiges Wasser an der Oberfläche bekannt ist: Etwa 71 % sind von Meeren bedeckt.',
    disc: '–'
  },
  {
    id: 'moon', name: 'Mond', art: 'Mond der Erde', tex: 'moon', R: 0.26, moonOf: 'earth', moonDist: 1.9,
    d: 3474, m: [7.35, 22], rho: 3.34, g: 1.62, vesc: 2.4, au: 1, mkm: 0.3844, per: 27.3, year: '27,3 Tage um die Erde', day: '27,3 Erdtage (gebundene Rotation: immer dieselbe Seite zur Erde)',
    spin: 27.3 * 24, tilt: 6.7, ecc: 0.055, vorb: 1.02, temp: '−173 bis +127 °C', atm: 'keine', moons: '0', ring: 'nein',
    fact: 'Der Mond entfernt sich jedes Jahr um etwa 3,8 cm von der Erde. Gleichzeitig werden die Erdtage langsam länger.',
    disc: 'seit jeher bekannt; 1969 betrat Apollo 11 ihn als erste bemannte Mission'
  },
  {
    id: 'mars', name: 'Mars', art: 'Gesteinsplanet', tex: 'mars', R: 0.6, orbit: 'Mars', glow: 0xff9a6a,
    d: 6779, m: [6.42, 23], rho: 3.93, g: 3.73, vesc: 5.0, au: 1.524, per: 687.0, year: '687 Tage (1,88 Erdjahre)', day: '24 h 37 min',
    spin: 24.6, tilt: 25.2, ecc: 0.094, vorb: 24.1, temp: 'Ø −65 °C (−140 bis +20 °C)', atm: 'Kohlendioxid (95 %), Druck ca. 0,6 % der Erde', moons: '2 (Phobos, Deimos)', ring: 'nein',
    fact: 'Der Vulkan Olympus Mons ist etwa 22 km hoch, rund 2,5-mal so hoch wie der Mount Everest. Es ist der höchste bekannte Berg im Sonnensystem.',
    disc: 'seit der Antike bekannt'
  },
  {
    id: 'jupiter', name: 'Jupiter', art: 'Gasriese', tex: 'jupiter', R: 2.4, orbit: 'Jupiter',
    d: 139820, m: [1.898, 27], rho: 1.33, g: 24.8, vesc: 59.5, au: 5.204, per: 4331, year: '11,86 Jahre', day: '9 h 56 min',
    spin: 9.93, tilt: 3.1, ecc: 0.049, vorb: 13.1, temp: 'Ø −110 °C (Wolkenobergrenze)', atm: 'Wasserstoff (ca. 90 %), Helium (ca. 10 %)', moons: 'über 90 (u. a. Io, Europa, Ganymed, Kallisto)', ring: 'ja, schwach',
    fact: 'Jupiter hat mehr als die doppelte Masse aller anderen Planeten zusammen. Der Große Rote Fleck ist ein Sturm, den man seit über 150 Jahren beobachtet und der größer als die Erde ist.',
    disc: 'seit der Antike bekannt; Galilei entdeckte 1610 die vier großen Monde'
  },
  {
    id: 'saturn', name: 'Saturn', art: 'Gasriese', tex: 'saturn', R: 2.0, orbit: 'Saturn', rings: 'saturn',
    d: 116460, m: [5.68, 26], rho: 0.69, g: 10.4, vesc: 35.5, au: 9.582, per: 10747, year: '29,4 Jahre', day: 'ca. 10 h 40 min',
    spin: 10.7, tilt: 26.7, ecc: 0.052, vorb: 9.7, temp: 'Ø −140 °C (Wolkenobergrenze)', atm: 'Wasserstoff (ca. 96 %), Helium (ca. 3 %)', moons: 'über 270 (u. a. Titan, Enceladus)', ring: 'ja, sehr ausgedehnt',
    fact: 'Saturn ist weniger dicht als Wasser und würde in einer riesigen Badewanne schwimmen. Seine Ringe sind über 280.000 km breit, aber meist nur wenige Dutzend Meter dick.',
    disc: 'seit der Antike bekannt; Ringe 1610/1655 durch Galilei und Huygens gedeutet'
  },
  {
    id: 'uranus', name: 'Uranus', art: 'Eisriese', tex: 'uranus', R: 1.4, orbit: 'Uranus', rings: 'uranus',
    d: 50724, m: [8.68, 25], rho: 1.27, g: 8.87, vesc: 21.3, au: 19.20, per: 30589, year: '84 Jahre', day: '17 h 14 min, rückläufig',
    spin: -17.2, tilt: 97.8, ecc: 0.047, vorb: 6.8, temp: 'Ø −195 °C (Wolkenobergrenze)', atm: 'Wasserstoff, Helium, Methan (färbt ihn blaugrün)', moons: '28 bekannt (u. a. Titania, Oberon)', ring: 'ja, 13 schmale Ringe',
    fact: 'Uranus ist um fast 98° gekippt und rollt quasi auf der Seite um die Sonne. Dadurch hat jeder Pol rund 42 Jahre Dauerlicht und danach 42 Jahre Dunkelheit.',
    disc: '1781 von Wilhelm Herschel entdeckt'
  },
  {
    id: 'neptune', name: 'Neptun', art: 'Eisriese', tex: 'neptune', R: 1.35, orbit: 'Neptun',
    d: 49244, m: [1.02, 26], rho: 1.64, g: 11.2, vesc: 23.5, au: 30.07, per: 59800, year: '164,8 Jahre', day: '16 h 6 min',
    spin: 16.1, tilt: 28.3, ecc: 0.009, vorb: 5.4, temp: 'Ø −200 °C (Wolkenobergrenze)', atm: 'Wasserstoff, Helium, Methan', moons: '16 (u. a. Triton)', ring: 'ja, schwach',
    fact: 'Auf Neptun toben die schnellsten Winde des Sonnensystems mit über 2.000 km/h. Der Planet wurde 1846 am Schreibtisch berechnet und dann in Berlin entdeckt.',
    disc: '1846 von Johann Gottfried Galle in Berlin gefunden, nach Berechnungen von Urbain Le Verrier'
  },
  {
    id: 'pluto', name: 'Pluto', art: 'Zwergplanet', tex: 'pluto', R: 0.3, orbit: 'Pluto',
    d: 2376, m: [1.30, 22], rho: 1.85, g: 0.62, vesc: 1.2, au: 39.48, per: 90560, year: '248 Jahre', day: '6,4 Erdtage, rückläufig',
    spin: -153.3, tilt: 122.5, ecc: 0.244, vorb: 4.7, temp: 'Ø −225 °C', atm: 'dünn: Stickstoff, Methan', moons: '5 (Charon, Nix, Hydra, Kerberos, Styx)', ring: 'nein',
    fact: 'Seit 2006 gilt Pluto als Zwergplanet. Seine Bahn ist so lang gestreckt, dass er zeitweise näher an der Sonne ist als Neptun. Die herzförmige Ebene heißt Tombaugh Regio.',
    disc: '1930 von Clyde Tombaugh entdeckt'
  }
];
export const AU_KM = 149597870.7;
export const EARTH_D = 12742;
