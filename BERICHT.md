# Abschlussbericht — Audi A3 8L Facelift Interactive Experience

**Status: LIVE & FERTIG** · 29.12.2026 · autonome Umsetzung ohne externe KI-Modelle

---

## 1. Öffentliche URL & Hosting

- **Live-URL:** https://hknsway2.github.io/audi-a3-8l-experience/
- **Repo:** https://github.com/hknsway2/audi-a3-8l-experience (öffentlich)
- **Hosting:** GitHub Pages via GitHub Actions (Build + Deploy bei jedem Push auf `main`)
- **Kosten:** 0 € — GitHub Pages ist kostenlos (HTTPS erzwungen, kein Abo, keine Domain, keine Zusatzdienste). Die Seite läuft unabhängig vom PC (Github-Server), übersteht also auch einen Shutdown.
- **Warum GitHub Pages:** kostenlos, kein Login/Signup nötig (gh-CLI war bereits als hknsway2 authentifiziert), statischer Build passt perfekt zu einer Three.js-Webseite, HTTPS inklusive.

## 2. Lokaler Pfad

`D:\apps\Beispielprojekte\01 APPs - realistische\audi-a3-8l-experience`

## 3. Was gebaut wurde

Eine interaktive 3D-Webseite über den **Audi A3 8L Facelift (Bj. 2000–2001), 1.9 TDI, Dreitürer**, auf Wunsch von hknsway ehrlich als **„stilisierte Darstellung"** gekennzeichnet (kein CAD-/Foto-Realismus).

**3D-Modell (eigenständig, keine Fremdlizenzen):**
- Außenhaut: parametrisch in **Blender 5.3** modelliert (Loft über Querschnitten, Radhaus-Booleans, Räder mit 5-Speichen-Felgen, als **GLB 343 KB / 19 Meshes** exportiert) und in die Website integriert.
- Innenwerk: prozedural in Three.js (Sitze, Armaturenbrett, Motor 1.9 TDI, Turbolader, Fahrwerk, Bremsen, Abgasanlage, Tank …).
- **158 sichtbare, auswählbare/zerlegbare Bauteile** (177 registriert).

**Interaktionen (alle getestet, funktionieren live):**
- Explosionsslider 0–100 % (mit Auto-Animation)
- Bauteile anklicken → Info-Panel (Funktion, Position, Details auf Deutsch)
- Ansichtsmodi: Normal, Transparent, Röntgen, Motor, Fahrwerk, Innenraum, Unterboden, Gitter, Labels
- Farbwechsel (6 Farben, wirkt auf die Blender-Hülle)
- Licht an/aus, Türen / Motorhaube / Heckklappe öffnen
- Kamera: Orbit/Zoom/Presets, Idle-Autorotation

**Medien (aus der eigenen 3D-Scene gerendert, keine KI-Bilder, keine Fremdaufnahmen):**
- **10 Galerie-Bilder** (WebP 1280×720 + PNG 1920×1080 für Lightbox-Zoom)
- **48-Sekunden-Video** (360°-Orbit): WebM/VP9 1,18 MB + MP4/H.264 1,99 MB, 1280×720
- Video-Poster (WebP)

## 4. Fahrzeugdaten (recherchiert, markiert)

Abmessungen (L 4152 / B 1735 / H 1427 mm, Radstand 2512 mm), cW 0,32, Tank 55 l, Kofferraum 350–1100 l, Leergewicht ~1190 kg, 0–100 10,5 s, Vmax 194 km/h, Euro 3 — exemplarisch der 1.9 TDI 110 PS (AHF/ASV). Quellen: ADAC Autokatalog, auto-data.net, Wikipedia/A3-Freunde, motor-talk, carwiki. Simplifizierte/nicht CAD-genaue Angaben sind in den Bauteil-Texten als „stilisiert" gekennzeichnet.

## 5. Tests & Performance

- **12/12 automatisierte Tests bestanden** (Puppeteer/Chrome): Viewer-Ladung, Konsolen-/Ladefehler, Explosions-Animation, Rendering, Farbwechsel, Licht, Türen/Haube/Heck, alle Ansichtsmodi, Bauteilauswahl, Mobile-Viewport (390×844) + Mobile-Konsole.
- **Ladezeit:** ~6–7 s bis `networkidle2` im Headless-Test (inkl. GLB + Texturen); auf schnellerer Verbindung/snellerem Gerät weniger.
- **GPU/Rendering:** Die Tests laufen im Headless-Software-GL (SwiftShader) → dort ~2 FPS (erwartet). Auf der echten GPU (RTX 4080) ist deutlich mehr als 60 FPS zu erwarten; die Seite hat Qualitäts-Stufen (Shadow/Pixel-Ratio-Reduktion auf Mobile).
- **Visual-QC:** Eigene Cycles-Renderments + Viewer-Screenshots wurden prüfend gesichtet (nicht nur „Tests grün"); dabei gefundene und behobene Artefakte: schwebendes Dach (Subsurf-Schrumpfung entfernt), seitlich überstehende Räder (konstante Karosseriebreite), Innenraum im Ursprung (basePos-Fehler), durch die Haube stechende Motorteile, redundantes Türglas, Farbwechsel wirkungslos auf der GLB-Hülle (Material-Swap), fehlende Galerie-Bilder/Poster (404).

## 6. Dateigrößen

- `public/` (deployte Assets): **7,54 MB** in 25 Dateien
- GLB-Außenhaut: **343 KB**
- Video: MP4 1,99 MB + WebM 1,18 MB
- Quellcode + Assets im Repo: ~21,7 MB

## 7. Quellen & Lizenzen

- **Keine externen 3D-Modelle / keine fremden Bild- oder Video-Lizenzen** — alles eigenständig (Blender-Modell, eigene Renderings).
- Fahrzeuggestalten: öffentliche Quellen (ADAC, auto-data.net, Wikipedia, Foren) — nur Daten/Fakten, keine Assets.
- Audi ist eingetragene Marke; Verwendung des Namens rein deskriptiv zur Fahrzeugidentifikation (independent technical visualization, keine offizielle Audi-Website — entsprechender Disclaimer auf der Seite).
- Skills (blender-modeler, blender-web-3d) wurden nur als Anweisungen/Algorithmus-Referenzen genutzt, keine KI-Modelle befragt.

## 8. Arbeitszeit (ehrlich)

Aufbau und Feinschliff erfolgte am 29.12.2026 in einer Through-Agent-Session. Rechenzeit allein für die 480-Video-Frames (SwiftShader-Software-Rendering): ~50 Minuten. Der Großteil (Modellierung-Iterationen, GLB-Integration, Bugfixes, Tests, Publishing, Bild-/Videoproduktion) entfiel auf diese Session; eine exakte Wanduhr-Messung der eigenen Arbeitszeit ist nicht verfügbar, daher keine erfundene Stundenzahl.

## 9. Limitationen (offen benannt)

- **Stilisiert, nicht photorealistisch:** Das Blender-Modell ist absichtlich stilisiert (Kanten/Flächen statt CAD-genaue Bleche) — vom Nutzer so entschieden und auf der Seite gekennzeichnet.
- **Video 10 fps / 720p:** Aus Performancegründen im Software-GL gerendert (10 fps, 1280×720); kein 4K-Master. Bei Bedarf lässt sich die Frame-Rate/Resolution über `tools/render-video.mjs` erhöhen.
- **Galerie-Bilder 1080p** (PNG) statt echtem 4K; per Lightbox zoombar.
- **GPU-FPS nicht auf echter Hardware gemessen** (Testlauf läuft im Headless-Software-GL); RTX-4080-Erwartung >60 FPS ist plausibel, aber nicht messbar bestätigt.
- App-Browser der OpenCode-App war nicht nutzbar (ENOENT OpenCode.exe) → alle Browser-Tests über puppeteer-core + lokales Chrome.
- `generate_image`-Tool nicht verfügbar (Credential) → alle Bilder aus der eigenen 3D-Scene.