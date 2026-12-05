# Holický les – mapová aplikace s vlastním ortofotem z dronu

Semestrální projekt předmětu **Vývoj geoaplikací** (Katedra geoinformatiky, Univerzita Palackého v Olomouci, 2026).

Holický les je rekreační les na jihu Olomouce mezi Holicemi, Novými Sady a Novým Světem. Aplikace ukazuje les na vlastním ortofotu z dronu, místa v lese z vlastního sběru, jeho historii a fotografie.

## Co aplikace umí

- vlastní ortofoto z dronu (dlaždice z Agisoft Metashape dorovnané na ortofoto ČÚZK, zoom 14–21),
- podkladové mapy z cizích služeb: Základní mapa ČR a Ortofoto ČR (ČÚZK), OpenStreetMap,
- posuvník pro porovnání našeho ortofota s ortofotem ČÚZK,
- objekty v lese z vlastního sběru (kříž, přístřešky, památný strom, dětské hřiště) s vlastními značkami a fotkami v popupech,
- stávající cyklostezky (vektorizace z našeho ortofota), plánovaná cyklostezka a in-line okruh a hranice lesa (podle mapy na informační tabuli v lese),
- cizí tematická data: předpokládaný rozliv dvacetileté povodně (Q20) podle Statutárního města Olomouce,
- texty o místě, časová osa s odkazy do mapy, fotogalerie,
- poloha uživatele a verze pro mobil.

## Technologie

- [Leaflet 1.9.4](https://leafletjs.com/) (uložený v `lib/leaflet`, žádná závislost na CDN),
- čisté HTML, CSS a JavaScript bez build kroku,
- hosting na GitHub Pages.

## Struktura

```
index.html          stránka aplikace a texty o místě
css/style.css       vzhled (barvy podle návrhu značek v proměnných na začátku souboru)
js/config.js        nastavení: podkladové mapy, vrstvy, časová osa, galerie, zdroje dat
js/app.js           logika mapy a ovládání
lib/leaflet/        knihovna Leaflet 1.9.4
tiles/ortofoto/     dlaždice vlastního ortofota {z}/{x}/{y}.webp
data/               vrstvy GeoJSON (EPSG:4326)
img/ikony/          značky objektů (SVG podle návrhu skupiny)
img/foto/           fotky pro web (1600 px) a náhledy (nahled/, 480 px)
podklady/           původní podklady skupiny: texty (docx), fotky, návrh značek
docs/               poznámky k zadání a podklady pro vývoj
```

## Spuštění lokálně

Stránka načítá data přes HTTP, proto ji neotvírejte poklepáním na soubor, ale spusťte jednoduchý server:

```
python -m http.server 8000
```

a otevřete <http://localhost:8000>.

## Data ve složce `data/`

| Soubor | Obsah | Původ |
|---|---|---|
| `objekty.geojson` | body: kříž, přístřešky, památný strom, hřiště (`nazev`, `typ`, `popis`, `foto`) | GPS z terénu (skupina) |
| `cyklostezka.geojson` | stávající cyklostezky (`usek`, `delka_m`) | vektorizace z našeho ortofota, konce napojené podle ortofota ČÚZK |
| `cyklostezka_plan.geojson` | plánovaná cyklostezka a in-line okruh (`delka_m`) | mapa na informační tabuli v lese (foto IMG_8966) přenesená na ortofoto, orientační |
| `les.geojson` | hranice Holického lesa (`plocha_ha`) | mapa na tabuli, vedená po silnicích, polní cestě a železnici na ortofotu |
| `rozliv_q20.geojson` | rozliv dvacetileté povodně | Statutární město Olomouc |

### Poznámka k ortofotu

Ortomozaika z Agisoftu byla na okrajích posunutá oproti skutečnosti až o 30–50 m (střed seděl). GPS body skupiny přitom s ortofotem ČÚZK souhlasí na 2–3 m. Dlaždice proto byly dorovnány na ortofoto ČÚZK přes 81 vlícovacích bodů (transformace thin plate spline, jako georeferencer v QGIS), zbytková chyba je kolem 1 m. Pokud skupina ortofoto znovu zpracuje v Agisoftu s vlícovacími body (GCP), stačí vyměnit složku `tiles/ortofoto/`.

## Zdroje dat

- Ortofoto z dronu – vlastní snímkování, zpracováno v Agisoft Metashape, dorovnáno na Ortofoto ČR
- Objekty v lese a fotografie – vlastní sběr v terénu
- Základní mapa ČR, Ortofoto ČR – © [ČÚZK](https://cuzk.gov.cz/)
- OpenStreetMap – © [přispěvatelé OpenStreetMap](https://www.openstreetmap.org/copyright)
- Rozliv dvacetileté povodně (Q20) – Statutární město Olomouc, [mapa rozlivů](https://smol.maps.arcgis.com/apps/instant/basic/index.html?appid=c069ed8c618f4ccaaf33d4e1fc457aca); v aplikaci výřez okolí lesa se zjednodušenou geometrií (`data/rozliv_q20.geojson`)
