# Semestrálna práca – Vývoj geoaplikácií (VYGEO), téma drony

Zdroj: prezentácia `02_semestralka_drony.pptx` (KGI UP Olomouc). Poznámky spísané 5. 12. 2026.

## Zadanie

**Vytvorenie mapovej aplikácie** na ľubovoľnú tému, s kompletným praktickým workflow vývoja.

- Vlastný a jednotný vizuálny štýl (dizajn, ikony).
- Reálna téma, reálne miesto, reálne vlastné dáta.
- Výstup: **reálna geoaplikácia online + GitHub**.

### Požiadavky na dáta (všetky 4 typy)

| Typ | Príklad zo zadania |
|---|---|
| Vlastné podkladové dáta | vlastné ortofoto z dronu |
| Vlastné tematické dáta | body, línie, polygóny z GPS (napr. priebeh hraníc) |
| Podkladové dáta z cudzích služieb | ZM, mapy.cz |
| Tematické dáta z cudzích služieb | open data |

### Povinné kroky (od zadania po realizáciu)

1. Vízia – výber témy, lokality, technológie
2. Predletová príprava
3. Terénny zber dát
4. Spracovanie dát (napr. Agisoft Metashape)
5. Špecifikácia – technológia (web/mobil), cieľová skupina, analýza potrieb a trhu
6. Návrh dizajnu
7. Vlastný vývoj aplikácie
8. Otestovanie
9. Prezentácia

### Lietanie s dronom (pre zber dát)

- Registrácia dronu (štítok KGI), oprávnenie pilota A1–A3 (online výcvik ÚCL + test 40 otázok, min. 30 správne).
- Otvorená kategória: < 25 kg, VLOS, max. 120 m AGL, nič neshadzovať, rešpektovať vzdušný priestor.
- Obmedzenia: počasie (vietor, viditeľnosť), CHKO, zastavané územie, vzdialenosť od budov, železnice/cesty/el. vedenie, letiská, no-go zóny.
- Overenie priestoru: https://dronemap.gov.cz/ (predtým DronView), https://dron.caa.cz/, https://letejtezodpovedne.cz/

## Vzory z minulých rokov (overené 5. 12. 2026)

Všetky funkčné vzory sú **statický web na GitHub Pages + Leaflet 1.9.4**, vlastné ortofoto ako XYZ dlaždice hostované na **`https://gis.upol.cz/<projekt>/{z}/{x}/{y}.png`** (server katedry), tematické vrstvy ako GeoJSON.

| Projekt | Téma | Čo robí | Technológia / poznámka |
|---|---|---|---|
| [Hrad Brníčko](https://dzejkob1.github.io/vygeo_semestralka/) (2025) | zrúcanina hradu | bočný panel s históriou a obrázkami, ortofoto, polygóny častí hradu, číslované body s vlastnými ikonami, prepínanie podkladov | Leaflet, Mapy.cz API (letecká, turistická), CARTO, ortofoto gis.upol.cz, GeoJSON z GitHub raw. **Najlepší vzor.** |
| [Prachárna](https://pkubecek.github.io/pracharna/) (2025) | záhradná reštaurácia | web firmy (galéria, menu PDF, kontakt) s orientačnou mapou, filtre kategórií, vlastné divIcon ikony, natočená mapa | Leaflet, CARTO, Esri World Imagery, Font Awesome, Google Fonts. Dobrý príklad „reálneho klienta“. |
| [Cross Loučka](https://barcajan.github.io/semestralka/) (2025) | motokrosová trať | výber trate (ľahká/stredná/ťažká), legenda, **stav trate podľa aktuálneho počasia** (Open-Meteo API), minimapa | Leaflet + leaflet-minimap, Mapy.cz basic, OSM, ortofoto gis.upol.cz, Open-Meteo. Pekná interaktivita navyše. |
| [Blatecká štěrkovna](https://kolibac-legacy.github.io/dron-morava/) (2025) | pieskovňa pri Morave | bočný panel s popisom, vektorizované krajinné triedy (voda, les, lúka, polia, cesty), legenda | Leaflet + leaflet-ajax, Mapy.cz aerial, GeoJSON v `./layers/`. Mirror: visegradmapping.github.io/dron-morava-vise. Časť podkladových dlaždíc sa nenačítava. |
| [Hřiště Řepčín](https://greskr.github.io/hriste_repcin/semestralka.html) (2024) | futbalové ihrisko | web klubu + mapa s ikonami | Leaflet (bez verzie) + esri-leaflet `basemapLayer` – **dnes rozbité („API key required“)**. Odstrašujúci príklad. |
| [Fort II Radíkov](https://kiryvo.github.io/semestralka_vygeo/) (2024) | pevnosť | jednoduchá mapa: ortofoto + GeoJSON + markery | Leaflet, Esri imagery, ortofoto gis.upol.cz. Minimalistické. |
| mikeskap.cekuj.net/vygeo (2024) | – | **404, nefunguje** | – |

### Čím sa inšpirovať
- Layout „bočný panel s obsahom + veľká mapa“ (Brníčko, štěrkovna).
- Prepínanie podkladov (Mapy.cz / OSM / vlastné ortofoto) + vrstvy s legendou.
- Vlastné ikony a jednotná farebná schéma = splnenie požiadavky na vizuálny štýl.
- Jedna „živá“ funkcia navyše (počasie cez Open-Meteo, filtre, výber trás).
- Kontext reálneho miesta/klienta (Prachárna).

### Čomu sa vyhnúť
- Neverzované CDN knižnice a deprecated služby (esri `basemapLayer`) – po roku nefungujú.
- Hosting mimo GitHub Pages (free hosting zanikol → 404).
- API kľúče v kóde: Mapy.cz kľúč obmedziť na doménu (referer) v administrácii Mapy.cz API.

## Odporúčaný stack

- **Leaflet 1.9.4** (pinnutá verzia), čistý HTML/CSS/JS, bez build kroku → GitHub Pages.
- Podklady: Mapy.cz REST tiles (API kľúč s obmedzením na doménu), OSM; vlastné ortofoto ako XYZ dlaždice (gis.upol.cz alebo priamo v repe, ak je malé).
- Tematické dáta: GeoJSON v **EPSG:4326** (Leaflet ich inak nezobrazí správne).
- Open data: napr. ČÚZK/INSPIRE WMS, data.gov.cz, open-data krajov/miest.
