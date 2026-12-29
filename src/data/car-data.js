// ============================================================
// Fahrzeugdaten — Audi A3 8L Facelift (2000–2001), 1.9 TDI
// Quellen: ADAC Autokatalog, auto-data.net, Wikipedia/A3-Freunde,
// guteautoschlechteauto.de, reifen-groessen.de, automoli.com,
// motor-talk.de (Kaufberatung), carwiki.de, audioledcar.com,
// what-breaks.com, carchecker.pro, mobile.de, audi.com/presse.
// Stand: 29.12.2026. Vereinfachte Darstellung, keine Repaturanleitung.
// ============================================================

export const CAR = {
  model: 'Audi A3 8L',
  designation: 'A3 8L Facelift · Dreitürer',
  years: 'Baujahr 2000–2001 (Facelift ab 09/2000, Modelljahr 2001)',
  engine: '1.9 TDI (Pumpe-Düse), Motorcode AHF/ASV',
  power: '81 kW / 110 PS bei 4150/min',
  torque: '235 Nm bei 1900/min',
  gearbox: '5-Gang-Schaltgetriebe (manuell)',
  drivetrain: 'Frontantrieb, Frontmotor quer eingebaut',
  emission: 'Euro 3',
};

// Verifizierte Basisdaten (ADAC Autokatalog / auto-data.net, 06/00–06/01)
export const SPECS = [
  { k: 'Länge', v: '4152 mm' },
  { k: 'Breite', v: '1735 mm', small: 'inkl. Außenspiegel 1904 mm' },
  { k: 'Höhe', v: '1427 mm' },
  { k: 'Radstand', v: '2512 mm' },
  { k: 'Spurweite', v: '1513 / 1495 mm', small: 'vorn / hinten' },
  { k: 'Leergewicht', v: 'ca. 1190–1205 kg', small: 'variiert je nach Ausstattung' },
  { k: 'Tankinhalt', v: '55 l' },
  { k: 'Kofferraum', v: '350–1100 l', small: 'Rücksitzbank umgeklappt' },
  { k: 'cW-Wert', v: '0,32' },
  { k: ' Wendekreis', v: '10,9 m' },
  { k: '0–100 km/h', v: '10,5 s', small: 'Herstellerangabe' },
  { k: 'Vmax', v: '194 km/h' },
  { k: 'Verbrauch (NEDC)', v: 'ca. 4,9–6,2 l/100 km', small: 'je nach Variante und Getriebe' },
  { k: 'Reifen (OE)', v: '185/65 R15 – 195/65 R15', small: 'Option bis 225/45 R17' },
  { k: 'Felgen (OE)', v: '6J × 15 ET38', small: '5 × 100' },
  { k: 'Bremse vorn', v: 'belüftet, 256 × 22 mm', small: 'Option 280 × 22 mm (PR 1LE/1LN/1ZD)' },
  { k: 'Bremse hinten', v: '232 × 9 mm', small: 'PR 1KK/1KV' },
];

export const ENGINE_TABLE = {
  head: ['Motorisierung', 'Leistung', 'Drehmoment', 'Bauzeitraum', 'Anmerkung'],
  rows: [
    ['1.6 (8V)', '74 kW / 101 PS', '145 Nm', '09/1996–08/2000', 'AEH, AKL, APF'],
    ['1.8 (20V)', '110 kW / 150 PS', '170 Nm', '06/1996–06/2003', 'AVU, BFQ — vereinfacht: Quellen nennen 150 PS für die 20V-Variante'],
    ['1.8 T', '110 kW / 150 PS', '210 Nm', '09/1996–06/2003', 'AGU'],
    ['1.8 T (180 PS)', '132 kW / 180 PS', '235 Nm', '11/1998–06/2003', 'AJQ, APP, ARY, AUQ'],
    ['1.9 TDI', '66 kW / 90 PS', '210 Nm', '09/1996–07/2001', 'AGR, ALH'],
    ['1.9 TDI ★', '81 kW / 110 PS', '235 Nm', '08/1997–07/2001', 'AHF, ASV — gezeigtes Exemplar'],
    ['1.9 TDI', '96 kW / 130 PS', '290 Nm*', '08/2000–05/2003', 'ATD, AXR u. a. — *Drehmoment variiert je nach Quelle (290–310 Nm)'],
    ['1.9 TDI quattro', '96 kW / 130 PS', '290 Nm*', '08/2000–05/2003', 'mit quattro-Antrieb'],
    ['S3', '154 kW / 210 PS', '270 Nm', '01/1999–09/2001', 'APY, AMK, AUL — 6-Gang, quattro'],
    ['S3 (Facelift)', '165 kW / 225 PS', '280 Nm', '09/2001–06/2003', 'AMK, BAM'],
  ],
};

export const TECH_CARDS = [
  { tag: 'Verbrennungsprinzip', h: 'Direkteinspritzung (TDI)', p: 'Der 1.9 TDI spritzt den Kraftstoff direkt in den Verbrennungsraum statt ins Saugrohr. Hohe Verdichtung (ca. 23:1), Mager-Verbrennungsprinzip und Pumpe-Düse-Einspritzung machen ihn zu einem der effizienten Vierzylinder-Diesel seiner Zeit. Vereinfachte Darstellung.' },
  { tag: 'Aufladung', h: 'Abgasturbolader mit Ladeluftkühler', p: 'Die Abgasströmung treibt eine Turbine, die komprimierte Frischluft über einen Ladeluftkühler (LKK) in die Motor. Beim 110-PS-Diesel (AHF) gibt es eine Lader mit variabler Turbinengeometrie (VNT). Bei hohen Laufleistungen neigen Lader-Ventile zum Veralten — s. Schwachstellen.' },
  { tag: 'Gemischbildung', h: 'Pumpe-Düse (PD)', p: 'Die 110-PS-Variante (AHF/ASV) nutzt Pumpe-Düse-Einspritzdüsen in jedem Zylinder, die von der Nockenwelle angestoßen werden. Das ermöglicht präzise, sequenzielle Einspritzung bis zu 235 Nm. Bekannte Verschleißpunkte: Nockenwelle und Tassenstößel — Öl nach VW-Norm 505.01 verwenden.' },
  { tag: 'Abgas', h: 'Oxidationskatalysator, Euro 3', p: 'Ein Oxidationskatalysator reduziert CO und HC; NOx wird teils durch die Mager-Verbrennung und die Abgasrückführung (EGR) gesenkt. Das EGR-Ventil verstopft mit Ruß — regelmäßige Reinigung empfohlen.' },
  { tag: 'Antrieb', h: 'Frontantrieb, Quermotor', p: 'Motore und Getriebe stehen quer, ziehen die Vorderräder. Das spart Bauraum und Gewicht (Leergewicht ab ca. 1190 kg). Der S3 der 8L-Generation hatte als Performance-Variante quattro mit 210/225 PS.' },
  { tag: 'Wartung', h: 'Zahnriemen — kritisch!', p: 'Der 1.9 TDI ist ein Interferenzmotor: Reißt der Zahnriemen, kollidieren Ventile mit Kolben. Audi nennt lange Intervalle; Werktstatt-Empfehlung: rechtzeitiger Wechsel (oft 60.000–90.000 km oder nach Zeit) inklusive Wasserpumpe. Beweise/Rechnungen beim Gebrauchtkauf verlangen.' },
];

export const WEAK_POINTS = [
  { h: 'Rost an Türunterkanten, Dachfalz, Radläufen', p: 'Trotz Verzinkung anfällig, besonders Vor-Facelift (bis 08/2000) und unter Schutzleisten. Radlaufverkleidungen anheben und mit Taschenlampe prüfen. Heckklappe und dritte Bremsleuchte im Blick behalten.' },
  { h: 'Zahnriemen + Wasserpumpe', p: 'Interferenzmotor — Riemenriss = Ventilschaden. Pumpen-Rad mit Plastikflügel alterniert. Rechtzeitig zusammen wechseln, Intervall nach Druckzeit/Altteil, nicht nach dem marketing-Intervall.' },
  { h: 'EGR-Ventil und MasseLuftmassenmesser', p: 'Rauher Leerlauf, Leistungsverlust, Notlauf. EGR rußt zu, MAF driftet. Diagnosestecker liest Fehler (P0400ff / MAF). Reinigung bzw. Exchange günstig.' },
  { h: 'Turbolader-Ventil / VNT-Steller', p: 'Bei VNT-Ladern (110 PS) kann das Stellventil/die Geometrie verölen und verkleben — Unter-/Overboost, Notlauf. Oft hilft ein Neustart; die Reparatur kostet mehrere hundert Euro.' },
  { h: 'Doppelmaschenschwungrad + Kupplung', p: 'Zweimassenschwungrad-Dämpferfedern müden (Klappern im Leerlauf, Ruckeln beim Anfahren). Typisch 120.000–200.000 km. Oft wird es zusammen mit der Kupplung ersetzt (700–1400 € Independent-Werkstatt).' },
  { h: '5. Gang / Getriebegeräusche', p: 'Bei hoher Laufleistung lässt sich der 5. Gang schwer einlegen; Dieseln haben typische Geräuschbilder. Getriebeöl-Wechsel prophylaktisch.' },
  { h: 'Tankgeber zeigt nicht bis "Max"', p: 'Bekannter 8L-Bug: Die Tankanzeige zeigt oberhalb eines certain Punktes nicht mehr an. Kein akutes Sicherheitsproblem, aber ärgerlich bei Tankstops.' },
  { h: 'Xenon-Scheinwerfer (Facelift-Option)', p: 'Xenon-Brenner altern (rötlicher Schimmer bei Funktionstest), Ersatzteuer several hundred euro. beim Kauf prüfen.' },
  { h: 'PD-spezifisch: Steuerkette? Nein — Zahnriemen; Nockenwille-Verschleiß', p: 'Beim PD-Motor treibt die Nockenwelle die Einspritzdüsen mit. Falsches Öl (nicht VW 505.01) or lange Ölwechsel intervals beschleunigen Verschleiß an Nockenwille und Roller-Tassenstößel. Auf geräuscharmen Ventilschnitt achten.' },
];

export const TIMELINE = [
  { y: '1996', t: '<strong>Formale Messepremiere</strong> in Paris (Mondial de l’Automobile); some Quellen nennen auch die IAA Frankfurt 1996. Der A3 kündigt den Premium-Kompakt als eigene Modellreihe an.' },
  { y: '1997', t: '<strong>Markteinführung im Herbst</strong> — zunächst ausschließlich als Dreitürer/Schrägheck. Basis: Plattform PQ34, geteilt mit dem VW Golf IV.' },
  { y: '1998', t: 'Quattro-Antrieb für stärkere Benziner (1.8 T) wird offeriert; der S3 (210 PS, 6-Gang, quattro) folgt Frühjahr 1999.' },
  { y: '1999', t: 'Fünftürer folgt im März (Genfer Salon) — bewusst erst nach Golf-IV-Einführung, um Cannibalisierung zu vermeiden. Der 1.9 TDI 110 PS (PD) erscheint.' },
  { y: '2000', t: '<strong>Facelift im Herbst (MJ 2001)</strong>: Klarglas-Doppelscheinwerfer (näher an A4 B6), neue Heckleuchten, Nebelschluss in der Stoßfängernase, überarbeiteter Innenraum, ESP wird Serie, Navigations-Option.' },
  { y: '2001', t: 'S3 Facelift mit 225 PS; Produktionsauslauf des Vorfacelifts. In Győr (Ungarn) laufen ab 2001 weitere A3 vom Band.' },
  { y: '2003', t: '<strong>Produktionsende in Europa im Juni</strong>. Insgesamt etwa 913.000 Exemplare der 8L; brasilianisches Werk São José dos Pinhais baut den A3 noch bis 2006 weiter.' },
  { y: 'heute', t: 'Der 8L gilt als robust, günstig in der Pflege und als Klassiker der frühen 2000er — besonders die 1.9-TDI-Varianten mit dokumentierter Zahnriemen-Historie.' },
];

export const GALLERY_IMAGES = [
  { src: 'hero-front', cap: 'Frontansicht — Studio-Rendering aus dem eigenen 3D-Modell' },
  { src: 'view-rear', cap: ' Heckansicht — Rendering' },
  { src: 'view-side', cap: 'Seitenansicht — Rendering' },
  { src: 'exploded-full', cap: 'Vollständige Explosionszeichnung — alle Baugruppen getrennt' },
  { src: 'exploded-engine', cap: 'Explosionszeichnung — Motor & Turbolader' },
  { src: 'exploded-suspension', cap: 'Explosionszeichnung — Fahrwerk & Bremsanlage' },
  { src: 'interior-view', cap: 'Innenraum — Rendering' },
  { src: 'xray-view', cap: 'Transparente/Röntgenartige technische Darstellung' },
  { src: 'turbo-detail', cap: 'Turbolader — Detailaufnahme' },
  { src: 'engine-bay', cap: 'Motorraum — Rendering' },
];

export const DISCLAIMER = 'Diese Webseite ist eine unabhängige technische Visualisierung und keine offizielle Audi-Webseite oder verbindliche Reparaturanleitung. "Audi" und "A3" werden deskriptiv zur Fahrzeugidentifikation verwendet.';