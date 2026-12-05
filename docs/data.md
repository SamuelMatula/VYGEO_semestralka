# Dáta pre web – čo potrebujem od skupiny

Cieľ: aby sa dáta dali dať na web bez dohadovania. Ak niečo nejde v uvedenom formáte, pošlite, čo máte, a prevediem si to sám (QGIS/GDAL). Hlavne pripíšte, v akom je to súradnicovom systéme.

## 1. Vlastné ortofoto (povinné)

Pošlite **jedno z toho**:
- **GeoTIFF ortomozaiky** z Agisoftu (ideálne Cloud Optimized GeoTIFF) + informáciu o súradnicovom systéme (S-JTSK / Křovák EPSG:5514, UTM 33N EPSG:32633 alebo WGS84), rozlíšení (cm/px) a dátume letu;
- alebo hotové **XYZ dlaždice** (EPSG:3857) / odkaz na ne na `gis.upol.cz`.

Voliteľne aj **DSM/DMR** (GeoTIFF), ak chceme tieňovaný reliéf alebo výškový profil, a **3D model** (GLB/OBJ), ak by bol.

## 2. Vlastné GPS dáta – body, línie, polygóny (povinné)

- **Formát:** najlepšie GeoJSON v **EPSG:4326**. Prijmem aj SHP (zazipované všetky súbory), GPKG, KML, GPX alebo CSV so súradnicami.
- **Jedna vrstva = jeden súbor**, názov bez diakritiky a medzier (`hranice_areal.geojson`, `body_zaujmu.geojson`).
- **Atribúty** (stačí, čo dáva zmysel):

| Atribút | Význam | Príklad |
|---|---|---|
| `nazev` | názov objektu (web je česky, preto české názvy atribútov) | „Historický kříž“ |
| `typ` | kategória (pre ikonu, farbu a filter) | `kriz`, `pristresek` |
| `popis` | 1–3 vety do popupu | – |
| `foto` | názov súboru fotky alebo zoznam (voliteľné) | `["IMG_8969.jpg"]` |
| `datum` | dátum zberu (voliteľné) | `2026-11-20` |

- K vrstvám pripíšte, ako sa majú volať v legende a čo znamenajú.

## 3. Cudzie dáta

- **Podklad:** počítam so ZM od ČÚZK (bez kľúča) a voliteľne s Mapy.com. Ak chceme Mapy.com, niekto z tímu musí zaregistrovať projekt na <https://developer.mapy.com/> a poslať API kľúč (v kóde bude verejný, preto ho obmedzíme na našu doménu).
- **Tematické open data:** názov datasetu, odkaz, licencia. Ak nemáte vybrané, navrhnem podľa témy (napr. z <https://data.gov.cz/>, OpenStreetMap, ČÚZK alebo AOPK).

## 4. Obsah webu

- **Názov aplikácie**, cieľová skupina, 1 veta „na čo to je“.
- **Texty** o mieste (história, zaujímavosti, praktické info) a jazyk webu (CZ/SK).
- **Fotky** (JPG, s popisom a autorom), **video z dronu** (MP4, pre web skomprimované, ideálne do ~20 MB; GitHub neprijme súbor nad 100 MB).
- **Vizuál:** logo alebo farby, ak ich už máte. Inak navrhnem štýl a sadu ikon sám.
- **Mená členov tímu** do pätičky + zdroje dát.

## 5. Ako poslať

Sem do projektu alebo cez zdieľaný disk (veľké rastre). Nič citlivé (heslá, osobné údaje tretích osôb) do repa nedávame.
