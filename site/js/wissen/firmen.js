// Kurzprofile der Unternehmen aus den Wirtschaftstabellen: Symbol → [Branche, Beschreibung]
const L = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
const RAW = `
SAP.DE|Software|Europas größter Softwarekonzern aus Walldorf. Verkauft Unternehmenssoftware für Finanzen, Einkauf, Personal und Lieferketten, zunehmend als Cloud-Dienst.
SIE.DE|Industrie, Technologie|Münchner Technologiekonzern für Automatisierung, Fabriksoftware, Gebäudetechnik und Bahnsysteme. Die Medizintechnik und die Energiesparte sind ausgegliedert.
ALV.DE|Versicherung|Einer der größten Versicherer und Vermögensverwalter der Welt (Allianz, PIMCO, Allianz Global Investors). Sitz in München.
AIR.DE|Luft- und Raumfahrt|Europäischer Flugzeughersteller (A320, A350) mit Hauptsitz in Toulouse. Baut außerdem Hubschrauber, Verteidigungs- und Raumfahrtsysteme.
DTE.DE|Telekommunikation|Größter Telekomanbieter Europas. Mobilfunk und Festnetz in Deutschland und Europa, außerdem die große US-Tochter T-Mobile US.
ENR.DE|Energietechnik|Baut Gasturbinen, Stromnetztechnik und Windkraftanlagen (Siemens Gamesa). 2020 von Siemens abgespalten.
MUV2.DE|Rückversicherung|Münchener Rück ist einer der weltweit größten Rückversicherer: Sie versichert andere Versicherer gegen Großschäden wie Naturkatastrophen.
MRK.DE|Pharma, Chemie|Das älteste pharmazeutisch-chemische Unternehmen der Welt (seit 1668), Sitz Darmstadt. Arzneimittel, Laborbedarf und Halbleitermaterialien.
DHL.DE|Logistik|Weltweit führender Post- und Logistikkonzern aus Bonn: Paketdienst, Expressversand, Luft- und Seefracht und Lieferketten.
IFX.DE|Halbleiter|Chiphersteller aus Neubiberg bei München. Besonders stark bei Leistungshalbleitern, Autochips und Sicherheitschips (Bezahlkarten, Pässe).
DB1.DE|Finanzmarkt|Betreibt die Frankfurter Börse und das Terminhandelsgeschäft (Eurex), dazu Clearing, Verwahrung und Marktdaten.
DBK.DE|Bank|Größte Bank Deutschlands mit Investmentbanking, Firmenkunden, Privatkunden und Vermögensverwaltung (DWS). Sitz Frankfurt.
BAYN.DE|Pharma, Agrar|Leverkusener Konzern für Medikamente (z. B. Aspirin) und Pflanzenschutz sowie Saatgut. Die Agrarsparte entstand durch die Übernahme von Monsanto.
SHL.DE|Medizintechnik|Hersteller von Röntgen-, MRT- und CT-Geräten sowie Labordiagnostik. Entstand aus der Medizinsparte von Siemens.
EOAN.DE|Energie|Betreibt Strom- und Gasnetze und beliefert Millionen Kunden in Deutschland und Europa. Setzt auf Netze und Energielösungen statt eigene Kraftwerke.
RWE.DE|Energie|Essener Stromerzeuger mit Schwerpunkt auf Windkraft, Solar, Speichern und Gaskraftwerken. Trennt sich schrittweise von der Kohle.
BAS.DE|Chemie|Weltgrößter Chemiekonzern aus Ludwigshafen. Liefert Grundstoffe, Kunststoffe, Lacke, Batteriematerialien und Agrarchemie.
RHM.DE|Rüstung|Düsseldorfer Rüstungskonzern: Munition, Panzer und Fahrzeuge, Luftverteidigung. Die zivile Autozulieferung wurde weitgehend verkauft.
MBG.DE|Automobil|Stuttgarter Hersteller von Premium-Pkw und Vans (Mercedes-Benz, AMG, Maybach, G-Klasse). Entstand 2021 nach der Abspaltung der Lkw-Sparte.
CBK.DE|Bank|Zweitgrößte private Bank Deutschlands mit Schwerpunkt Mittelstand und Privatkunden. Sitz Frankfurt, der Bund ist noch Aktionär.
DTG.DE|Nutzfahrzeuge|Einer der größten Lkw- und Busbauer der Welt (Mercedes-Benz Trucks, Freightliner, Thomas Built Buses). Seit 2021 eigenständig.
HNR1.DE|Rückversicherung|Hannover Rück zählt zu den größten Rückversicherern der Welt. Mehrheitseigner ist der Versicherungsverein Talanx.
HEN3.DE|Konsumgüter|Düsseldorfer Hersteller von Waschmitteln und Klebstoffen (Persil, Schwarzkopf, Pritt, Loctite).
BMW.DE|Automobil|Münchner Autohersteller mit den Marken BMW, MINI und Rolls-Royce sowie Motorrädern. Baut Verbrenner und Elektroautos.
VOW3.DE|Automobil|Größter Autokonzern Europas aus Wolfsburg: VW, Audi, Škoda, SEAT/Cupra, Porsche und weitere Marken sowie Lkw über Traton.
HEI.DE|Baustoffe|Einer der größten Zement-, Beton- und Zuschlagstoffhersteller der Welt. Bis 2023 als HeidelbergCement bekannt.
FRE.DE|Gesundheit|Krankenhauskonzern (Helios in Deutschland, Quirónsalud in Spanien) und Hersteller von Infusionen und Arzneimitteln. Bad Homburg.
ADS.DE|Sport|Zweitgrößter Sportartikelhersteller der Welt aus Herzogenaurach. Schuhe, Kleidung und Fußbälle mit den drei Streifen.
HOT.DE|Bau|Baukonzern aus Essen mit Projekten weltweit, vor allem in Infrastruktur, Rechenzentren und Gebäuden. Gehört mehrheitlich dem spanischen Konzern ACS.
MTX.DE|Luftfahrt|Baut und wartet Triebwerke und Triebwerksteile, etwa für den Airbus A320neo. Sitz München.
BEI.DE|Konsumgüter|Hamburger Hersteller von Hautpflege: Nivea, Eucerin, La Prairie, Hansaplast.
CON.DE|Autozulieferer|Hannoveraner Hersteller von Reifen und Industriematerialien. Die Autozuliefersparte wurde als Aumovio abgespalten.
VNA.DE|Immobilien|Größter privater Wohnungsvermieter Deutschlands mit mehreren hunderttausend Wohnungen. Sitz Bochum.
SY1.DE|Chemie|Hersteller von Duft- und Geschmacksstoffen für Parfüm, Lebensmittel und Tierfutter. Sitz Holzminden.
G1A.DE|Maschinenbau|Düsseldorfer Hersteller von Anlagen für Lebensmittel, Getränke und Pharma, etwa Molkereien und Brauereien.
FME.DE|Gesundheit|Weltgrößter Anbieter von Dialyse. Betreibt Dialysezentren und stellt Geräte und Verbrauchsmaterial für Nierenkranke her.
QIA.DE|Diagnostik|Hersteller von Testverfahren und Laborausrüstung zur Analyse von DNA und Krankheitserregern. Hauptsitz in den Niederlanden, Betrieb in Hilden.
BNR.DE|Chemiehandel|Weltgrößter Händler für Industrie- und Spezialchemikalien. Verteilt Chemikalien aus Hunderten Fabriken an Kunden. Essen.
G24.DE|Internet|Betreiber von ImmoScout24, dem größten Immobilienportal Deutschlands. Verdient an Anzeigen und Abonnements von Maklern und Vermietern.
ZAL.DE|Onlinehandel|Berliner Online-Modehändler und Plattform für Marken in Europa. Hat unter anderem About You übernommen.
AAPL|Technologie|iPhone-Hersteller aus Cupertino. Verkauft außerdem Mac, iPad, Apple Watch und verdient stark an Diensten wie App Store, iCloud und Apple Music.
GOOG|Internet, KI|Mutterkonzern von Google, YouTube, Android und Waymo. Verdient vor allem mit Suchanzeigen, Cloud und KI (Gemini).
MSFT|Software, Cloud|Hersteller von Windows, Office und der Cloud Azure. Besitzt LinkedIn, GitHub und die Xbox-Sparte, großer Partner von OpenAI.
NVDA|Halbleiter, KI|Marktführer bei Grafikchips und Beschleunigern für KI-Rechenzentren. Dazu die Software CUDA. Gründer und Chef: Jensen Huang.
AMZN|Onlinehandel, Cloud|Größter Onlinehändler der USA und Betreiber von Amazon Web Services, der weltgrößten Cloud-Plattform. Außerdem Prime Video, Alexa und Logistik.
SPCX|Raumfahrt|Raumfahrtunternehmen von Elon Musk. Baut die Falcon-Raketen, das Raumschiff Starship und betreibt das Satelliteninternet Starlink.
ANT|Künstliche Intelligenz|KI-Unternehmen aus San Francisco, entwickelt die Claude-Modelle. Gegründet 2021 von ehemaligen OpenAI-Mitarbeitern, Schwerpunkt Sicherheit von KI.
META|Soziale Netzwerke|Betreiber von Facebook, Instagram, WhatsApp und Threads. Verdient fast alles mit Werbung und investiert stark in KI und VR-Brillen.
AVGO|Halbleiter, Software|Chipdesigner für Netzwerke, Rechenzentren und Breitband, dazu Unternehmenssoftware (VMware). Baut maßgeschneiderte KI-Chips für große Kunden.
TSLA|Automobil, Energie|Elektroautohersteller von Elon Musk (Model 3/Y, Cybertruck). Dazu Batteriespeicher, Solartechnik, Ladenetz und Roboter- und Fahrassistenzprojekte.
BRK-B|Beteiligungen|Die Holding von Warren Buffett. Besitzt Versicherer (Geico), die Bahn BNSF, Energieversorger und Anteile an Apple und Coca-Cola.
LLY|Pharma|Pharmakonzern aus Indianapolis. Marktführer bei Abnehm- und Diabetesmitteln (Mounjaro, Zepbound), dazu Krebs- und Alzheimermedikamente.
WMT|Einzelhandel|Größter Einzelhändler der Welt nach Umsatz. Supermärkte, Großmärkte (Sam's Club) und Onlinehandel, vor allem in den USA, Mexiko und Kanada.
MU|Halbleiter|Hersteller von Arbeitsspeicher (DRAM) und Flash-Speicher. Wichtig für KI-Server durch Hochgeschwindigkeitsspeicher (HBM).
V|Zahlungsverkehr|Betreibt ein weltweites Netz für Kartenzahlungen. Verdient an jeder Zahlung mit Visa-Karte, gibt aber selbst keine Karten und Kredite aus.
JPM|Bank|Größte Bank der USA nach Bilanzsumme: Privatkunden, Investmentbanking, Handel und Vermögensverwaltung. Chef: Jamie Dimon.
AMD|Halbleiter|Chipdesigner für Prozessoren (Ryzen, Epyc), Grafikkarten (Radeon) und KI-Beschleuniger (Instinct). Wichtigster Konkurrent von Intel und NVIDIA.
XOM|Öl und Gas|Größter börsennotierter Ölkonzern der USA. Fördert und raffiniert Öl und Gas und stellt Chemikalien her.
JNJ|Pharma, Medizintechnik|Konzern für verschreibungspflichtige Arzneimittel und Medizinprodukte. Die Konsumgütersparte (Penaten, Listerine) wurde als Kenvue abgespalten.
MA|Zahlungsverkehr|Zweitgrößtes Kartenzahlungsnetz der Welt nach Visa. Verdient an Gebühren pro Zahlung, vergibt selbst keine Kredite.
CSCO|Netzwerktechnik|Hersteller von Routern, Switches und Sicherheitssoftware für Netzwerke. Hat Splunk (Datenanalyse) gekauft.
ABBV|Pharma|Pharmakonzern, der aus Abbott hervorging. Bekannt für Humira (Rheuma), Skyrizi und Rinvoq sowie Botox-Hersteller Allergan.
PLTR|Software, Daten|Entwickelt Datenanalyse-Software für Behörden, Militär und Unternehmen (Gotham, Foundry, AIP). Mitgründer: Peter Thiel.
COST|Einzelhandel|Mitgliederbasierte Großmärkte mit günstigen Großpackungen. Man braucht eine Jahresmitgliedschaft, daran verdient Costco viel.
CVX|Öl und Gas|Zweitgrößter US-Ölkonzern. Förderung, Raffinerien und Chemie, dazu Gas (LNG) und Projekte für erneuerbare Kraftstoffe.
PANW|IT-Sicherheit|Anbieter von Firewalls, Cloud-Sicherheit und Sicherheitssoftware für Unternehmen. Sitz in Santa Clara.
PG|Konsumgüter|Hersteller von Haushalts- und Pflegeprodukten, z. B. Ariel, Pampers, Gillette, Oral-B und Head & Shoulders.
KO|Getränke|Weltweit bekannteste Limonadenmarke mit Coca-Cola, Fanta, Sprite und vielen weiteren. Verkauft Sirup an Abfüller, statt selbst abzufüllen.
ORCL|Software, Cloud|Anbieter von Datenbanken, Unternehmenssoftware und Cloud-Infrastruktur. Wächst derzeit stark durch Rechenzentren für KI.
GE|Luftfahrt|GE Aerospace, Hersteller von Flugzeugtriebwerken (mit Safran als CFM). Entstand nach den Abspaltungen von GE Vernova und GE HealthCare.
MRK|Pharma|Merck & Co. (außerhalb der USA MSD): Impfstoffe und Krebsmittel wie Keytruda. Nicht verwandt mit dem deutschen Merck aus Darmstadt.
HD|Einzelhandel|Größte Baumarktkette der Welt. Verkauft Werkzeuge, Baumaterial und Einrichtung an Heimwerker und Handwerker.
BAC|Bank|Zweitgrößte Bank der USA. Privatkunden, Firmenkunden, Investmentbanking und Vermögensverwaltung (Merrill).
UNH|Krankenversicherung|Größter US-Krankenversicherer. Dazu Optum mit Arztpraxen, Apotheken und Datendiensten.
INTC|Halbleiter|Traditionsreicher Prozessorhersteller (Core, Xeon), der auch Chips für andere fertigt. Der US-Staat ist inzwischen Anteilseigner.
ANET|Netzwerktechnik|Hersteller schneller Netzwerk-Switches für große Rechenzentren und Cloud-Anbieter, auch für KI-Cluster.
PM|Tabak|Philip Morris International verkauft Zigaretten außerhalb der USA (Marlboro) und setzt zunehmend auf rauchfreie Produkte wie IQOS.
RTX|Luftfahrt, Rüstung|Rüstungs- und Luftfahrtkonzern: Raketen und Radar (Raytheon), Triebwerke (Pratt & Whitney) und Flugzeugsysteme (Collins).
TXN|Halbleiter|Texas Instruments baut vor allem analoge Chips und Mikrocontroller für Industrie und Autos. Rechner-Fans kennen die Taschenrechner.
TMO|Labor, Medizin|Thermo Fisher liefert Laborgeräte, Verbrauchsmaterial, Analysegeräte und Auftragsforschung für Pharma und Wissenschaft.
IBM|IT-Dienste|Traditionsreicher Computerkonzern, heute Hybrid-Cloud, Beratung, Mainframes und KI. Hat Red Hat übernommen.
CAT|Baumaschinen|Weltgrößter Hersteller von Baumaschinen, Bergbaufahrzeugen und Motoren. Die gelben Bagger und Radlader kennt jeder.
MS|Bank|Morgan Stanley: Investmentbank mit starkem Geschäft in der Vermögensverwaltung (Wealth Management). Sitz New York.
CRWD|IT-Sicherheit|Cloudbasierte Sicherheitssoftware für Endgeräte (Falcon). Wurde 2024 durch ein fehlerhaftes Update bekannt, das weltweit Windows-Rechner lahmlegte.
NFLX|Streaming|Weltgrößter Streamingdienst mit Filmen und Serien. Produziert zunehmend eigene Inhalte, finanziert sich über Abos und Werbetarife.
AMGN|Biotechnologie|Biotechkonzern mit Medikamenten gegen Krebs, Osteoporose, Rheuma und Herz-Kreislauf-Leiden. Entwickelt auch Abnehmmittel.
AMAT|Halbleiterausrüstung|Applied Materials baut Maschinen, mit denen Chips hergestellt werden. Kunden sind TSMC, Samsung, Intel und andere.
WFC|Bank|Große US-Bank mit starkem Privatkunden- und Hypothekengeschäft. Sitz San Francisco.
GS|Bank|Goldman Sachs, bekannte Investmentbank: Beratung bei Übernahmen, Wertpapierhandel, Vermögensverwaltung. Sitz New York.
DIS|Medien, Freizeit|Disney: Filmstudios (Pixar, Marvel, Star Wars), Streaming (Disney+), Fernsehen und Freizeitparks.
601939.SS|Bank|China Construction Bank, eine der vier größten Staatsbanken des Landes. Schwerpunkt Baufinanzierung und Infrastrukturkredite.
0700.HK|Internet, Spiele|Tencent: Betreiber von WeChat (Superapp mit Chat, Zahlungen, Mini-Programmen) und einer der größten Spielekonzerne der Welt. Sitz Shenzhen.
688825.SS|Halbleiter|ChangXin Memory Technologies, Chinas größter Hersteller von DRAM-Arbeitsspeicher. Teil der Strategie, bei Chips unabhängiger zu werden.
601288.SS|Bank|Agricultural Bank of China, eine der vier großen Staatsbanken. Starkes Geschäft auf dem Land und mit Landwirtschaft.
1398.HK|Bank|ICBC, die nach Bilanzsumme größte Bank der Welt. Staatsbank mit Millionen Privat- und Firmenkunden.
601988.SS|Bank|Bank of China, die internationalste der vier Staatsbanken, stark im Auslands- und Devisengeschäft.
600519.SS|Getränke|Kweichow Moutai stellt Chinas berühmtesten Schnaps (Baijiu) her. Die Flaschen sind Statussymbol und Sammlerobjekt.
0857.HK|Öl und Gas|PetroChina, Chinas größter Öl- und Gasförderer, eine Tochter des Staatskonzerns CNPC.
0941.HK|Telekommunikation|Größter Mobilfunkanbieter der Welt nach Kundenzahl. Staatskonzern mit Mobilfunk, Breitband und Rechenzentren.
BABA|Onlinehandel, Cloud|Alibaba betreibt Taobao und Tmall (Onlinehandel), Alibaba Cloud und Logistikdienste. Gründer: Jack Ma, Sitz Hangzhou.
3968.HK|Bank|China Merchants Bank, bekannt für gutes Privatkunden- und Vermögensgeschäft. Gilt als eine der modernsten Banken Chinas.
601088.SS|Kohle|Größter chinesischer Kohleförderer, außerdem Bahnen, Häfen und Kraftwerke. Staatskonzern.
601318.SS|Versicherung|Ping An: einer der größten Versicherer der Welt, mit Banken, Anlageprodukten und Technologietöchtern. Shenzhen.
601628.SS|Versicherung|China Life, größter Lebensversicherer des Landes. Staatsunternehmen.
300750.SZ|Batterien|Contemporary Amperex Technology (CATL), weltgrößter Hersteller von Batteriezellen für Elektroautos und Speicher. Kunden sind etwa BMW, VW und Tesla.
0883.HK|Öl und Gas|CNOOC, Chinas Konzern für Förderung von Öl und Gas auf See.
PDD|Onlinehandel|PDD Holdings betreibt die Plattform Pinduoduo und die internationale Shopping-App Temu. Setzt auf sehr niedrige Preise.
601328.SS|Bank|Bank of Communications, eine der fünf großen Staatsbanken, Sitz Shanghai.
600900.SS|Energie|China Yangtze Power betreibt das Wasserkraftwerk am Drei-Schluchten-Damm, das größte der Welt, und weitere Kraftwerke am Fluss Jangtse.
601138.SS|Elektronik|Foxconn Industrial Internet fertigt Server und Netzwerktechnik, vor allem für KI-Rechenzentren. Tochter des Auftragsfertigers Foxconn.
600028.SS|Öl und Gas|Sinopec, Chinas größter Ölverarbeiter mit Raffinerien, Tankstellen und Chemie. Staatskonzern.
000333.SZ|Haushaltsgeräte|Midea: Hersteller von Klimaanlagen, Kühlschränken, Waschmaschinen und Robotern. Besitzt den deutschen Roboterbauer Kuka.
601658.SS|Bank|Postal Savings Bank of China, mit dem dichtesten Filialnetz des Landes, vor allem für Sparer auf dem Land.
002594.SZ|Automobil, Batterien|BYD baut Elektro- und Hybridautos sowie Batterien. Verkauft inzwischen weltweit mehr reine E-Autos als Tesla.
601899.SS|Bergbau|Zijin Mining fördert Gold, Kupfer und Lithium in China und vielen anderen Ländern.
688256.SS|Halbleiter, KI|Cambricon entwickelt Chips für künstliche Intelligenz. Gilt als einer der wichtigsten chinesischen Konkurrenten für NVIDIA.
1810.HK|Elektronik, Auto|Xiaomi: Smartphones, Smart-Home-Geräte und seit 2024 Elektroautos (SU7). Sitz Peking.
601998.SS|Bank|China CITIC Bank, Geschäftsbank mit Schwerpunkt Firmenkunden und Auslandsgeschäft.
2359.HK|Pharma, Auftragsforschung|WuXi AppTec forscht und fertigt im Auftrag anderer Pharmafirmen, etwa Wirkstoffe und Zelltherapien.
9633.HK|Getränke|Nongfu Spring verkauft Mineralwasser, Tee- und Fruchtgetränke und gehört zu den Marktführern in China.
NTES|Spiele, Internet|NetEase entwickelt Online-Spiele (z. B. Naraka, Lizenzen von Blizzard) und Musikstreaming (NetEase Cloud Music).
300308.SZ|Elektronik|Zhongji Innolight baut optische Module, mit denen Rechenzentren Daten schnell übertragen, ein Zulieferer für KI-Cluster.
601166.SS|Bank|Industrial Bank, Geschäftsbank mit Sitz in Fuzhou, stark bei Anleihen und Firmenkunden.
600030.SS|Finanzen|CITIC Securities, Chinas größte Wertpapierfirma: Börsenhandel, Beratung bei Börsengängen, Vermögensverwaltung.
3690.HK|Internet, Lieferdienst|Meituan: Essenslieferdienst, Reise- und Dienstleistungsplattform, Lieferdrohnen. Betreibt in Hongkong den Dienst Keeta.
002371.SZ|Halbleiterausrüstung|NAURA stellt Maschinen für die Chipproduktion her, ein wichtiger Zulieferer für Chinas Halbleiterindustrie.
002475.SZ|Elektronik|Luxshare Precision fertigt Steckverbinder, Kabel und Geräte, u. a. für Apple (AirPods, iPhone).
600000.SS|Bank|Shanghai Pudong Development Bank, Geschäftsbank mit Sitz in Shanghai.
0728.HK|Telekommunikation|China Telecom, Staatskonzern für Festnetz, Mobilfunk und Cloud-Dienste.
002415.SZ|Überwachungstechnik|Hikvision, weltgrößter Hersteller von Überwachungskameras und Videotechnik. Steht wegen Menschenrechtsvorwürfen in der Kritik.
0267.HK|Mischkonzern|CITIC Limited: Staatlicher Mischkonzern mit Finanzen, Stahl, Immobilien, Rohstoffen und Energie.
0981.HK|Halbleiter|SMIC, größter Chipauftragsfertiger Chinas. Wegen US-Beschränkungen von modernster Technik abgeschnitten.
2328.HK|Versicherung|PICC Property and Casualty, größter Sachversicherer Chinas (Autos, Häuser, Landwirtschaft).
601319.SS|Versicherung|People's Insurance Company of China, der Konzern hinter dem Sachversicherer PICC P&C.
601601.SS|Versicherung|China Pacific Insurance (CPIC) bietet Lebens- und Sachversicherungen an. Sitz Shanghai.
000858.SZ|Getränke|Wuliangye stellt hochwertigen Baijiu her, den chinesischen Schnaps aus Sorghum. Rivale von Moutai.
600276.SS|Pharma|Jiangsu Hengrui Medicine, Chinas größter Entwickler innovativer Medikamente, vor allem Krebsmittel.
300059.SZ|Finanztechnik|East Money: Finanzportal und Wertpapierfirma, über die viele Kleinanleger in China Aktien handeln.
600150.SS|Schiffbau|China State Shipbuilding, einer der größten Schiffbauer der Welt, baut Kriegs- und Handelsschiffe.
601211.SS|Finanzen|Guotai Junan Securities, große chinesische Wertpapierfirma für Börsenhandel und Anlageberatung.
TSM|Halbleiter|Taiwan Semiconductor Manufacturing Company: größter Chipauftragsfertiger der Welt. Produziert die Chips für Apple, NVIDIA, AMD und viele mehr.
2222.SR|Öl und Gas|Staatskonzern Saudi-Arabiens und einer der größten Ölproduzenten der Welt. Sitz Dhahran.
005930.KS|Elektronik|Samsung Electronics: Smartphones (Galaxy), Fernseher, Haushaltsgeräte und einer der größten Chip- und Speicherhersteller der Welt. Südkorea.
`;
export const FIRMEN = Object.fromEntries(L(RAW).map(([s, b, t]) => [s, { branche: b, text: t }]));
