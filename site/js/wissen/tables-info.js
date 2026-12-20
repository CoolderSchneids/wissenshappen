// Informatik-Nachschlagetabellen. Vieles wird berechnet, damit nichts falsch abgetippt ist.
const CTRL = 'NUL SOH STX ETX EOT ENQ ACK BEL BS TAB LF VT FF CR SO SI DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US'.split(' ');
const CTRL_DE = { NUL: 'Nullzeichen', BEL: 'Klingelton', BS: 'Rückschritt', TAB: 'Tabulator', LF: 'Zeilenvorschub', CR: 'Wagenrücklauf', ESC: 'Escape', DEL: 'Löschen' };
const ascii = [];
for (let i = 0; i < 128; i++) {
  const ch = i < 32 ? CTRL[i] : i === 32 ? 'Leerzeichen' : i === 127 ? 'DEL' : String.fromCharCode(i);
  ascii.push([i, i.toString(16).toUpperCase().padStart(2, '0'), i.toString(2).padStart(7, '0'), ch, CTRL_DE[ch] ?? '']);
}
const groupDots = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pow2 = [];
const NOTE2 = { 8: '1 Byte: 256 Werte', 10: '1 KiB', 16: '65.536: Ports, 16-Bit-Farbwerte', 20: '1 MiB', 24: '16,7 Mio. Farben (True Color)', 30: '1 GiB', 31: 'int32: größte positive Zahl ist 2³¹ − 1', 32: 'IPv4-Adressen, uint32', 40: '1 TiB', 53: 'größte exakt darstellbare Ganzzahl in JavaScript (2⁵³)', 63: 'int64: größte positive Zahl ist 2⁶³ − 1', 64: 'uint64' };
for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 20, 24, 30, 31, 32, 40, 53, 63, 64]) pow2.push([`2^${n}`.replace(/\^(\d+)/, (_, d) => [...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')), groupDots((2n ** BigInt(n)).toString()), NOTE2[n] ?? '']);
const bases = [];
for (let i = 0; i <= 32; i++) bases.push([i, i.toString(2).padStart(6, '0'), i.toString(8), i.toString(16).toUpperCase()]);
const range = (bits, signed) => {
  const b = BigInt(bits);
  const [lo, hi] = signed ? [-(2n ** (b - 1n)), 2n ** (b - 1n) - 1n] : [0n, 2n ** b - 1n];
  return [groupDots(lo.toString().replace('-', '')).replace(/^/, lo < 0n ? '−' : ''), groupDots(hi.toString())];
};
const types = [];
for (const bits of [8, 16, 32, 64]) for (const signed of [true, false]) {
  const [lo, hi] = range(bits, signed);
  types.push([`${signed ? 'int' : 'uint'}${bits}`, `${bits} Bit`, lo, hi]);
}

export const INFO = [
  {
    id: 'ascii', icon: '🔤', name: 'ASCII-Tabelle', desc: '0–127 mit Hex und Binär', kw: 'zeichen code hex binär text unicode', cols: ['Dez', 'Hex', 'Binär', 'Zeichen', 'Bedeutung'], num: [0], mono: [1, 2, 3], rows: ascii,
    note: 'Großbuchstaben beginnen bei 65 (A), Kleinbuchstaben bei 97 (a). Der Unterschied ist genau das Bit mit dem Wert 32.'
  },
  { id: 'zahlen', icon: '🔢', name: 'Binär und Hex 0–32', desc: 'Tabelle der Zahlensysteme', kw: 'binär hexadezimal oktal umwandeln', cols: ['Dezimal', 'Binär', 'Oktal', 'Hex'], num: [0], mono: [1, 2, 3], rows: bases },
  { id: 'zweier', icon: '2️⃣', name: 'Zweierpotenzen', desc: 'bis 2⁶⁴', kw: 'potenz bit byte speicher', cols: ['Potenz', 'Wert', 'Wo man sie trifft'], num: [1], rows: pow2 },
  {
    id: 'datentypen', icon: '🧮', name: 'Ganzzahl-Typen', desc: 'Wertebereiche', kw: 'int uint integer überlauf overflow', cols: ['Typ', 'Größe', 'Minimum', 'Maximum'], num: [2, 3], rows: types,
    groups: [
      { cols: ['Typ', 'Größe', 'Minimum', 'Maximum'], num: [2, 3], rows: types },
      { title: 'Gleitkommazahlen', cols: ['Typ', 'Größe', 'Größter Betrag', 'Genauigkeit'], rows: [['float32', '32 Bit', '≈ 3,4 · 10³⁸', '≈ 7 Dezimalstellen'], ['float64 (double)', '64 Bit', '≈ 1,8 · 10³⁰⁸', '≈ 15–16 Dezimalstellen']] }
    ]
  },
  {
    id: 'datenmengen', icon: '💾', name: 'Datenmengen', desc: 'KB oder KiB? Was passt hinein?', kw: 'byte kilobyte megabyte gigabyte speicher festplatte',
    groups: [
      { title: 'Einheiten', cols: ['Dezimal (SI)', 'Bytes', 'Binär (IEC)', 'Bytes'], num: [1, 3], rows: [['1 kB', '1.000', '1 KiB', '1.024'], ['1 MB', '1.000.000', '1 MiB', '1.048.576'], ['1 GB', '10⁹', '1 GiB', '1.073.741.824'], ['1 TB', '10¹²', '1 TiB', '≈ 1,0995 · 10¹²']] },
      { title: 'Ungefähre Größen', cols: ['Inhalt', 'Größe'], rows: [['Textseite', '≈ 2 kB'], ['Minute MP3 (128 kbit/s)', '≈ 1 MB'], ['Handyfoto', '≈ 3–5 MB'], ['Hörbuch (10 h)', '≈ 300 MB'], ['Film in HD', '≈ 3–5 GB'], ['Film in 4K', '≈ 15–25 GB'], ['Spiele', '≈ 50–150 GB']] },
      { title: 'Übertragung', cols: ['Rate', 'in Bytes pro Sekunde'], rows: [['100 Mbit/s', '12,5 MB/s'], ['1 Gbit/s', '125 MB/s'], ['10 Gbit/s', '1,25 GB/s']] }
    ],
    note: 'Hersteller rechnen mit 1.000, Windows zeigt oft mit 1.024 an. Deshalb hat eine „1-TB-Platte“ nur ca. 931 GiB.'
  },
  {
    id: 'bigo', icon: '⏱️', name: 'Laufzeiten (Big-O)', desc: 'Wachstum im Vergleich', kw: 'komplexität algorithmus o notation laufzeit effizienz',
    cols: ['Klasse', 'Name', 'Beispiel', 'n = 1.000', 'n = 1 Mio.'], mono: [0], rows: [
      ['O(1)', 'konstant', 'Array-Zugriff, Hash-Lookup', '1', '1'], ['O(log n)', 'logarithmisch', 'Binäre Suche', '≈ 10', '≈ 20'], ['O(n)', 'linear', 'Lineare Suche', '1.000', '1.000.000'],
      ['O(n log n)', 'linearithmisch', 'Mergesort, Quicksort (Ø)', '≈ 10.000', '≈ 20 Mio.'], ['O(n²)', 'quadratisch', 'Bubblesort, doppelte Schleife', '1 Mio.', '10¹²'], ['O(2ⁿ)', 'exponentiell', 'alle Teilmengen, naives Fibonacci', '≈ 10³⁰¹', 'unvorstellbar'], ['O(n!)', 'faktoriell', 'alle Reihenfolgen, Handlungsreisender per Brute Force', 'astronomisch', 'astronomisch']
    ],
    note: 'Konstante Faktoren fallen weg, aber bei kleinem n kann ein „schlechterer“ Algorithmus schneller sein.'
  },
  {
    id: 'datenstrukturen', icon: '🌳', name: 'Datenstrukturen', desc: 'Laufzeiten im Überblick', kw: 'array liste hashmap baum heap stack queue',
    cols: ['Struktur', 'Zugriff', 'Suche', 'Einfügen', 'Löschen'], rows: [
      ['Array', 'O(1)', 'O(n)', 'O(n)', 'O(n)'], ['Verkettete Liste', 'O(n)', 'O(n)', 'O(1)¹', 'O(1)¹'], ['Stack / Queue', '–', 'O(n)', 'O(1)', 'O(1)'], ['Hashtabelle (Ø)', '–', 'O(1)', 'O(1)', 'O(1)'],
      ['Binärer Suchbaum (balanciert)', 'O(log n)', 'O(log n)', 'O(log n)', 'O(log n)'], ['Binärer Heap', 'O(1) für Min/Max', 'O(n)', 'O(log n)', 'O(log n)']
    ],
    note: '¹ wenn die Position schon bekannt ist. Hashtabelle im schlechtesten Fall O(n). Unbalancierter Baum im schlechtesten Fall ebenfalls O(n).'
  },
  {
    id: 'sortieren', icon: '📊', name: 'Sortierverfahren', desc: 'Laufzeit, Speicher, Stabilität', kw: 'bubblesort mergesort quicksort heapsort insertion',
    cols: ['Verfahren', 'Beste', 'Ø', 'Schlechteste', 'Zusatzspeicher', 'Stabil'], rows: [
      ['Bubblesort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'ja'], ['Selectionsort', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'nein'], ['Insertionsort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'ja'],
      ['Mergesort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'ja'], ['Quicksort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'nein'], ['Heapsort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'nein'],
      ['Counting Sort', 'O(n + k)', 'O(n + k)', 'O(n + k)', 'O(k)', 'ja']
    ],
    note: 'Stabil: gleiche Elemente behalten ihre ursprüngliche Reihenfolge. Allgemeine Vergleichsverfahren können nicht besser als O(n log n) sein.'
  },
  {
    id: 'ports', icon: '🔌', name: 'Netzwerk-Ports', desc: 'die wichtigsten Dienste', kw: 'tcp udp http https ssh dns smtp datenbank', cols: ['Port', 'Dienst', 'Einsatz'], num: [0], rows: [
      ['20/21', 'FTP', 'Dateiübertragung'], ['22', 'SSH', 'sichere Fernzugriffe, SFTP, Git'], ['23', 'Telnet', 'unverschlüsselt, veraltet'], ['25', 'SMTP', 'Mailversand zwischen Servern'], ['53', 'DNS', 'Namensauflösung'], ['67/68', 'DHCP', 'automatische IP-Vergabe'],
      ['80', 'HTTP', 'Webseiten unverschlüsselt'], ['110', 'POP3', 'Mails abholen'], ['123', 'NTP', 'Uhrzeit'], ['143', 'IMAP', 'Mails abrufen'], ['161', 'SNMP', 'Geräteüberwachung'], ['389', 'LDAP', 'Verzeichnisdienst'],
      ['443', 'HTTPS', 'Webseiten verschlüsselt'], ['445', 'SMB', 'Windows-Dateifreigaben'], ['587', 'SMTP (Submission)', 'Mailversand vom Client'], ['993', 'IMAPS', 'IMAP verschlüsselt'], ['995', 'POP3S', 'POP3 verschlüsselt'],
      ['1433', 'MS SQL Server', 'Datenbank'], ['3306', 'MySQL / MariaDB', 'Datenbank'], ['3389', 'RDP', 'Remote-Desktop'], ['5432', 'PostgreSQL', 'Datenbank'], ['6379', 'Redis', 'Cache / Datenbank'], ['8080', 'HTTP (alternativ)', 'Entwicklungsserver, Proxys'], ['27017', 'MongoDB', 'Datenbank']
    ]
  },
  {
    id: 'http', icon: '🌐', name: 'HTTP-Statuscodes', desc: '200, 404, 500 und Co.', kw: 'fehler web api server 404 500 403', cols: ['Code', 'Name', 'Bedeutung'], num: [0], rows: [
      ['200', 'OK', 'Anfrage erfolgreich'], ['201', 'Created', 'Ressource wurde angelegt'], ['204', 'No Content', 'Erfolg, aber keine Antwortdaten'], ['301', 'Moved Permanently', 'dauerhaft umgezogen'], ['302', 'Found', 'vorübergehend woanders'], ['304', 'Not Modified', 'Cache ist noch aktuell'],
      ['400', 'Bad Request', 'Anfrage fehlerhaft'], ['401', 'Unauthorized', 'Anmeldung fehlt oder falsch'], ['403', 'Forbidden', 'angemeldet, aber keine Berechtigung'], ['404', 'Not Found', 'gibt es nicht'], ['405', 'Method Not Allowed', 'z. B. POST an einen GET-Endpunkt'],
      ['409', 'Conflict', 'Konflikt mit dem aktuellen Zustand'], ['418', 'I’m a teapot', 'Aprilscherz von 1998 (RFC 2324)'], ['429', 'Too Many Requests', 'Rate-Limit überschritten'], ['500', 'Internal Server Error', 'Fehler im Server'],
      ['502', 'Bad Gateway', 'vorgeschalteter Server antwortet fehlerhaft'], ['503', 'Service Unavailable', 'überlastet oder in Wartung'], ['504', 'Gateway Timeout', 'vorgeschalteter Server antwortet nicht rechtzeitig']
    ],
    note: '2xx = Erfolg, 3xx = Umleitung, 4xx = Fehler beim Client, 5xx = Fehler beim Server.'
  },
  {
    id: 'osi', icon: '🧅', name: 'OSI-Modell', desc: '7 Schichten und TCP/IP', kw: 'netzwerk schicht tcp ip ethernet router switch', cols: ['Schicht', 'Name', 'Aufgabe / Beispiele', 'Einheit'], num: [0], rows: [
      ['7', 'Anwendung', 'HTTP, DNS, SMTP, SSH', 'Daten'], ['6', 'Darstellung', 'Verschlüsselung (TLS), Zeichensätze, Kompression', 'Daten'], ['5', 'Sitzung', 'Verbindungen auf- und abbauen', 'Daten'], ['4', 'Transport', 'TCP, UDP, Ports', 'Segment / Datagramm'],
      ['3', 'Vermittlung', 'IP, Routing, Router', 'Paket'], ['2', 'Sicherung', 'Ethernet, WLAN, MAC-Adressen, Switch', 'Frame'], ['1', 'Bitübertragung', 'Kabel, Funk, Signale, Hub', 'Bit']
    ],
    note: 'Das TCP/IP-Modell fasst zusammen: Anwendung (7–5), Transport (4), Internet (3), Netzzugang (2–1).'
  },
  {
    id: 'logik', icon: '🔀', name: 'Logikgatter', desc: 'Wahrheitstabellen', kw: 'and or xor nand nor not boolesche algebra', cols: ['A', 'B', 'AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'], num: [0, 1, 2, 3, 4, 5, 6, 7],
    rows: [[0, 0, 0, 0, 0, 1, 1, 1], [0, 1, 0, 1, 1, 1, 0, 0], [1, 0, 0, 1, 1, 1, 0, 0], [1, 1, 1, 1, 0, 0, 0, 1]],
    note: 'NOT kehrt um (0 → 1, 1 → 0). NAND und NOR sind „universell“: Aus jedem einzelnen lässt sich jede andere Schaltung bauen.'
  },
  {
    id: 'git', icon: '🌿', name: 'Git-Befehle', desc: 'Spickzettel', kw: 'versionsverwaltung commit branch merge rebase push pull stash', mono: [0], cols: ['Befehl', 'Wirkung'], rows: [
      ['git init', 'neues Repository anlegen'], ['git clone <url>', 'Repository kopieren'], ['git status', 'Stand anzeigen'], ['git add <datei>', 'Änderung vormerken'], ['git add -p', 'Änderungen stückweise vormerken'], ['git commit -m "Text"', 'Stand speichern'],
      ['git log --oneline --graph', 'Verlauf kompakt'], ['git diff', 'Änderungen ansehen'], ['git branch', 'Branches auflisten'], ['git switch -c <name>', 'neuen Branch anlegen und wechseln'], ['git merge <branch>', 'Branch zusammenführen'], ['git rebase <branch>', 'Commits auf neue Basis setzen'],
      ['git stash / git stash pop', 'Änderungen zwischenlagern / zurückholen'], ['git fetch', 'Neues holen, nichts verändern'], ['git pull', 'holen und zusammenführen'], ['git push', 'hochladen'], ['git restore <datei>', 'Änderungen verwerfen'],
      ['git reset --soft HEAD~1', 'letzten Commit zurücknehmen, Änderungen behalten'], ['git revert <commit>', 'Commit durch Gegen-Commit rückgängig machen'], ['git tag v1.0', 'Version markieren']
    ]
  },
  {
    id: 'linux', icon: '🐧', name: 'Linux-Befehle', desc: 'Terminal-Spickzettel', kw: 'shell bash terminal grep chmod ssh', mono: [0], cols: ['Befehl', 'Wirkung'], rows: [
      ['ls -la', 'Dateien mit Details und versteckten'], ['cd <pfad>', 'Ordner wechseln'], ['pwd', 'aktueller Ordner'], ['cp -r <von> <nach>', 'kopieren'], ['mv <von> <nach>', 'verschieben, umbenennen'], ['rm -r <ordner>', 'löschen (ohne Papierkorb!)'], ['mkdir -p <pfad>', 'Ordner anlegen'],
      ['cat <datei>', 'Inhalt ausgeben'], ['less <datei>', 'blätternd lesen'], ['grep -rn "text" .', 'Text in Dateien suchen'], ['find . -name "*.js"', 'Dateien finden'], ['chmod +x <datei>', 'ausführbar machen'], ['ps aux', 'laufende Prozesse'],
      ['top / htop', 'Auslastung beobachten'], ['kill <pid>', 'Prozess beenden'], ['df -h', 'freier Speicher'], ['du -sh <ordner>', 'Größe eines Ordners'], ['tar -czf a.tar.gz <ordner>', 'Archiv packen'], ['ssh nutzer@host', 'Fernzugriff'],
      ['curl <url>', 'Adresse abrufen'], ['sudo <befehl>', 'als Administrator'], ['a | b', 'Ausgabe von a an b weitergeben'], ['a > datei', 'Ausgabe in Datei schreiben']
    ]
  },
  {
    id: 'regex', icon: '🔍', name: 'Reguläre Ausdrücke', desc: 'Spickzettel', kw: 'regex muster suchen', mono: [0], cols: ['Muster', 'Bedeutung'], rows: [
      ['.', 'ein beliebiges Zeichen'], ['\\d  \\w  \\s', 'Ziffer / Buchstabe, Ziffer, _ / Leerraum'], ['^  $', 'Anfang / Ende der Zeile'], ['*  +  ?', '0 oder mehr / 1 oder mehr / 0 oder 1'], ['{2,4}', '2 bis 4 Wiederholungen'], ['[abc]  [^abc]', 'eines davon / keines davon'],
      ['(a|b)', 'a oder b'], ['(...)', 'Gruppe, auslesbar'], ['(?:...)', 'Gruppe ohne Erfassung'], ['(?=...)', 'Lookahead: dahinter folgt ...'], ['\\b', 'Wortgrenze'], ['.*?', 'so wenig wie möglich (nicht gierig)']
    ]
  }
];
