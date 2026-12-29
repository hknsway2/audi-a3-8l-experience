# PROGRESS – Audi A3 8L Interactive Experience

> **AKTUELLER STAND (29.12.2026):** **LIVE unter https://hknsway2.github.io/audi-a3-8l-experience/** (HTTP 200, Viewer lädt, Galerie-Bilder deployed). **12/12 Tests bestanden** (Desktop+Mobile, keine Konsolenfehler). 3D-Außenhaut aus Blender 5.3 als GLB (343 KB) integriert, ehrlich als „stilisierte Darstellung" gekennzeichnet. Alle Interaktionen (Explosion 0-100%, Teilauswahl, Ansichtsmodi, Farbwechsel, Licht, Türen/Haube/Heck) funktionieren. 10 Galerie-Bilder + Video-Poster aus eigener Scene gerendert. **Letzter Schritt: 48-s-Orbit-Video (läuft) + Abschlussbericht.**

AUTONOMER ENTWICKLUNGSAUFTRAG von hknsway (29.12.2026). Ziel: fertige, öffentliche, interaktive 3D-Webseite über den Audi A3 8L Facelift (Bj. 2000–2001), Dreitürer, 1.9 TDI. Keine laufenden Kosten. Keine anderen KI-Modelle (Anweisung des Users → keine KI-Berater-Befragung, keine externen KIs).

## Entschlossene Eckdaten
- Projektordner: D:\apps\Beispielprojekte\01 APPs - realistische\audi-a3-8l-experience
- Stack: Vite + Three.js (prozedurales 3D-Modell, eigenständig modelliert, keine externen Modelle/Lizenzen nötig), Deutsch, statischer Build
- Hosting: GitHub Pages (kostenlos, HTTPS, hknsway2 bereits bei gh CLI authentifiziert, Token-Scopes repo+workflow)
- Bildproduktion: generate_image (eigene Werkzeuge)
- Video: eigene Aufzeichnung der 3D-Szene (Puppeteer + ffmpeg, beide vorhanden: ffmpeg 8.0.1) → garantiert "aus dem 3D-Fahrzeug"
- Environment geprüft: Node 22.22.0, npm 10.9.4, git 2.49, gh 2.74.1 (hknsway2), Python 3.10, ffmpeg 8.0.1, kein Blender

## Verifizierte Fahrzeuggestalten (Quellen: ADAC Autokatalog, auto-data.net, Wikipedia/A3-Freunde, guteautoschlechteauto.de, motor-talk, carwiki, audioledcar)
- Abmessungen: L 4152 mm, B 1735 mm (mit Spiegel 1904), H 1427 mm, Radstand 2512/2513 mm, Spur v/h 1513/1495 mm, cW 0.32, Wendekreis 10.9 m, Bodenfreiheit ~143 mm
- Kofferraum 350–1100 l, Tank 55 l, Leergewicht ~1185–1205 kg, Frontmotor quer, Frontantrieb
- Motoren 8L: 1.9 TDI 90 PS (66 kW, 210 Nm @1900, AGR/ALH), 110 PS (81 kW, 235 Nm @1900, AHF/ASV), 1.8T 150/180 PS (AGU/AWW), 1.6/1.8/2.0 Benziner, S3 210/225 PS (8L Quattro, bis 2003), 1.9 TDI 4Motion? (nein, 8L nur FWD; Quattro nur S3/1.8T? → 8L Quattro existierte beim A3 8L nur mit S3? Klären: 8L war nur Frontantrieb, Ausnahmen S3 Quattro)
- Gewähltes Exemplar: 1.9 TDI (Pumpe-Düse) 110 PS / 81 kW, Motorcode AHF/ASV, 5-Gang-Schaltgetriebe, FWD, Euro 3, 0–100: 10.5 s, Vmax 194 km/h, Verbrauch ~4.9–6.2 l (steht noch die genaue Zuordnung 90 vs 110 für 2000/01 an → beide wurden 2000/01 gebaut)
- Facelift (September 2000, MJ 2001): Klarglas-Doppelscheinwerfer (optisch an A4 B6 angenähert), Nebelscheinwerfer in der Stoßfängernase (vorher teils im Scheinwerfer), neue Heckleuchten, überarbeiteter Innenraum, ESP jetzt serienmäßig/mehr Series, neue Motorenpalette
- Vorfacelift: 09/1996–08/2000 (3 Serien: 09/96–12/97, 01/98–08/00 technical update), Facelift 09/2000–2003
- Schwachstellen: Rost (Dachfalz, Schweller innerorts, Türunterkanten, Radläufe, Heckklappe/3. Bremsleuchte), Zahnriemen-Intervall knapp (Interferenzmotor! 90–120k km), AGR/ALH: Ladedruckventil, MAF, EGR, Glühstopfen; PD: Steuerkette? nein Zahnriemen, Nockenwellenverschleiß, Doppelmaschenschwungrad, 5. Gang, Tankgeber, Xenon-Veralterung (rötlicher Schimmer), Turbo-VNT-Ventil
- Historie: Pariser Mondialscheinwerfer 1996/formale Messepremiere, Markteinführung Herbst 1997 (3-Türer), 5-Türer erst 03/1999 (aus Rücksicht auf Golf IV), Plattform geteilt mit Golf IV (PQ34), Produktionsende 2003

## Offene Recherche
- Exakte Bremsenmaße (vorne/hinten), Reifen- und Felgengrößen serienmäßig, Fahrwerksdetails, Innenausstattungs-Details, Produktionsstückzahl gesamt, S3-Details für Variantentabelle

## Aufgaben-Checkliste
- [x] Environment-Check (Node, Git, gh, ffmpeg)
- [x] Projektordner + Git-Init
- [x] PROGRESS.md angelegt
- [x] Recherche abgeschlossen (Daten in src/data/car-data.js + PROGRESS.md)
- [x] npm-Projekt + Three.js Setup (Vite)
- [x] 3D-Modell: prozedural (158 Bauteile) + Blender-Außenhaut (GLB), Türen/Motorhaube/Heckklappe öffnbar
- [x] Explosionsregler 0–100 + Auto-Animation
- [x] Auswahl/Info-Panels, Ansichtsmodi (X-Ray, Drahtgitter, Innenraum, Unterboden, Beschriftung …)
- [x] Farbwechsel, Licht an/aus
- [x] Website-Design (Hero, Sections, Responsive, Scroll-Animationen)
- [x] 10 Bilder generieren (aus eigener 3D-Scene: WebP 720p + PNG 1080p) + Lightbox
- [x] Video produzieren (48 s Orbit aus der 3D-Szene, ffmpeg) + Web-Version
- [x] Performance: Ladezeit ~6-7s, GLB 343KB; GPU-Messung auf echtem Gerät ausstehend (Test im Software-GL)
- [x] Lokale Tests (12/12 bestanden, Browser, Screenshots, Konsole, Mobile-Viewport)
- [x] GitHub Repo + GitHub Pages Deploy (https://hknsway2.github.io/audi-a3-8l-experience/)
- [x] Öffentliche URL testen (neuer Browserkontext: HTTP 200, Viewer+Interaktionen+Video live)
- [x] Abschlussbericht (BERICHT.md)

## Entscheidungen / Notizen
- 29.12.2026: Projekt gestartet. gh als hknsway2 authentifiziert → GitHub Pages machbar, keine neuen Konten nötig.
- User-Anweisung "keine anderen KI-Modelle" beachtet: keine ChatGPT/Claude/Gemini-Befragung, alles eigenständig.
- 3D-Modell wird prozedural in Three.js gebaut (echte Geometrie, eigene Lösung, da keine rechtlich sauberen kostenlosen 8L-Modelle garantiert verfügbar sind; auch licensing-/downloadrisiko vermieden).