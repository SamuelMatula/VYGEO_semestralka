# Holický les – mapová aplikace s vlastním ortofotem z dronu

Semestrální projekt předmětu **Vývoj geoaplikací** (Katedra geoinformatiky, Univerzita Palackého v Olomouci, 2026).

Holický les je rekreační les na jihu Olomouce mezi Holicemi, Novými Sady a Novým Světem. Aplikace ukazuje les na vlastním ortofotu z dronu, místa v lese z vlastního sběru, jeho historii a fotografie.

## Co aplikace umí

- jedna stránka: mapa přes celou obrazovku a plovoucí panel (na mobilu vysouvací list),
- podkladové mapy Ortofoto (Ortofoto ČR od ČÚZK, snímek z 15. 6. 2024) a Mapa (OpenStreetMap); naše ortofoto z dronu (29. 10. 2026) je v obou režimech vždy navrchu, podklad tvoří jen okolí,
- režim **Porovnat**: posuvník, vlevo ortofoto ČÚZK, vpravo naše ortofoto z dronu,
- body z vlastního sběru ve dvou skupinách značek: pamětihodnosti (kříž, památný strom) a vybavení (přístřešky, hřiště), popup s jednou fotkou,
- stávající cyklostezka (vektorizace z našeho ortofota), plánovaná cyklostezka a in-line okruh a hranice lesa,
- cizí tematická data: modelový rozliv dvacetileté vody Q20 (Statutární město Olomouc, 10/2023),
- časová osa s odkazy do mapy, fotky (jedna na místo), autoři a zdroje; sekce Historie, Fotky a Autoři jsou sbalené,
- mapu nejde oddálit ani posunout tak, aby les zmizel z obrazovky,
- animace: úvodní přelet nad les, přelet na bod s popupem, zvýraznění značek z legendy, plynulé zapínání vrstev.

## Technologie

- [Leaflet 1.9.4](https://leafletjs.com/) (uložený v `lib/leaflet`, žádná závislost na CDN),
- čisté HTML, CSS a JavaScript bez build kroku,
- hosting na GitHub Pages.

## Struktura

```
index.html          kostra stránky
css/style.css       vzhled (barvy podle návrhu značek v proměnných na začátku souboru)
js/config.js        nastavení a texty: podkladové mapy, body, vrstvy, časová osa, fotky, autoři, zdroje
js/app.js           logika mapy a ovládání
lib/leaflet/        knihovna Leaflet 1.9.4
lib/inter/          písmo Inter (SIL Open Font License)
tiles/ortofoto/     dlaždice vlastního ortofota {z}/{x}/{y}.webp, index.json = seznam existujících dlaždic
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
| `les.geojson` | hranice Holického lesa (`plocha_ha`, asi 34 ha; v textech se uvádí 33 ha) | vektorizace po vnitřních okrajích okolních cest (silnice na západě a jihu, polní cesta na severu, cesta u železnice na východě) z ortofota ČÚZK, odsazeno asi 0,6 m dovnitř |
| `rozliv_q20.geojson` | modelový rozliv dvacetileté vody (Q20), 10/2023 | Statutární město Olomouc |

### Poznámka k ortofotu

Ortomozaika z Agisoftu byla na okrajích posunutá oproti skutečnosti až o 30–50 m (střed seděl). GPS body skupiny přitom s ortofotem ČÚZK souhlasí na 2–3 m. Dlaždice proto byly dorovnány na ortofoto ČÚZK přes 81 vlícovacích bodů (transformace thin plate spline, jako georeferencer v QGIS), zbytková chyba je kolem 1 m. Pokud skupina ortofoto znovu zpracuje v Agisoftu s vlícovacími body (GCP), stačí vyměnit složku `tiles/ortofoto/` a spustit `python tools/tile_index.py` (seznam dlaždic, aby se nepožadovaly neexistující).

## Zdroje dat

- Ortofoto z dronu – vlastní snímkování 29. 10. 2026, zpracováno v Agisoft Metashape, dorovnáno na Ortofoto ČR
- Body, fotografie, cyklostezky a hranice lesa – vlastní sběr v terénu a vektorizace z ortofota
- Plánovaná cyklostezka a in-line okruh – mapa na informační tabuli v lese (orientačně)
- Ortofoto (podklad) – Ortofoto ČR, ČÚZK – on-line ([prohlížecí služba ORTOFOTO_WM](https://geoportal.gov.cz/php/micka/record/basic/CZ-CUZK-AGS-ORTOFOTO-MERCATOR?dlang=cze), snímek z 15. 6. 2024), [podmínky poskytování síťových služeb ČÚZK](https://www.cuzk.gov.cz/Predpisy/Podminky-poskytovani-prostor-dat-a-sitovych-sluzeb/Podminky-poskytovani-sitovych-sluzeb-CUZK.aspx)
- Mapa (podklad) – © [přispěvatelé OpenStreetMap](https://www.openstreetmap.org/copyright)
- Rozliv dvacetileté vody (Q20) – Statutární město Olomouc, [mapa předpokládaných rozlivů](https://smol.maps.arcgis.com/apps/instant/basic/index.html?appid=c069ed8c618f4ccaaf33d4e1fc457aca) podle hydrotechnických výpočtů pro III. etapu protipovodňových opatření (10/2023); v aplikaci výřez okolí lesa se zjednodušenou geometrií (`data/rozliv_q20.geojson`). Jde o model, ne o skutečný rozsah povodně v roce 2024.
- Písmo Inter – © The Inter Project Authors, SIL Open Font License 1.1

## Autoři

Valeriia Dermenzhi, Martina Prokešová, Josef Racek, Samuel Matula
