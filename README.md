# VYGEO 2026 – mapová aplikace s vlastním ortofotem z dronu

Semestrální projekt předmětu **Vývoj geoaplikací** (Katedra geoinformatiky, Univerzita Palackého v Olomouci).

> Název, popis lokality a autoři budou doplněni z podkladů skupiny.

## Co aplikace umí

- vlastní ortofoto z dronu (dlaždice z Agisoft Metashape, zoom 14–21),
- podkladové mapy z cizích služeb: Základní mapa ČR a Ortofoto ČR (ČÚZK), OpenStreetMap,
- posuvník pro porovnání našeho ortofota s ortofotem ČÚZK,
- tematické vrstvy z vlastního sběru (GeoJSON) s legendou a popupy,
- panel s informacemi o místě a o projektu, poloha uživatele, verze pro mobil.

## Technologie

- [Leaflet 1.9.4](https://leafletjs.com/) (uložený v `lib/leaflet`, žádná závislost na CDN),
- čisté HTML, CSS a JavaScript bez build kroku,
- hosting na GitHub Pages.

## Struktura

```
index.html          stránka aplikace
css/style.css       vzhled (barvy a písmo v proměnných na začátku souboru)
js/config.js        nastavení: texty, podkladové mapy, vrstvy, zdroje dat
js/app.js           logika mapy a ovládání
lib/leaflet/        knihovna Leaflet 1.9.4
tiles/ortofoto/     dlaždice vlastního ortofota {z}/{x}/{y}.webp
data/               vrstvy GeoJSON (EPSG:4326)
img/                ikony, fotky, logo
docs/               poznámky k zadání a podklady pro vývoj
```

## Spuštění lokálně

Stránka načítá data přes HTTP, proto ji neotvírejte poklepáním na soubor, ale spusťte jednoduchý server:

```
python -m http.server 8000
```

a otevřete <http://localhost:8000>.

## Zdroje dat

- Ortofoto z dronu – vlastní sběr, zpracováno v Agisoft Metashape
- Základní mapa ČR, Ortofoto ČR – © [ČÚZK](https://cuzk.gov.cz/)
- OpenStreetMap – © [přispěvatelé OpenStreetMap](https://www.openstreetmap.org/copyright)
