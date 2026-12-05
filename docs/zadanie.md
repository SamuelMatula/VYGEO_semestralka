# Semestrálna práca VYGEO – zadanie a požiadavky

Zdroj: prezentácia `02_semestralka_drony.pptx` (KGI UP Olomouc, 16 slajdov, podľa metadát autor R. Netek, posledná úprava 26. 11. 2026).
Poznámky pre rečníka prezentácia nemá, takže všetko nižšie je z textu slajdov, obrázkov a odkazov. Spísané 5. 12. 2026.

Ďalšie dokumenty:
- [vzory.md](vzory.md) – rozbor prác z minulých rokov (overené v prehliadači)
- [data.md](data.md) – aké dáta a v akom formáte potrebujeme na web

## Zadanie v skratke (slajdy 1–3)

- **Vytvorenie mapovej aplikácie**, téma ľubovoľná.
- **Kompletné praktické workflow** vývoja aplikácie, od zadania po realizáciu.
- **Vlastný a jednotný vizuálny štýl** (dizajn, ikony).
- Výstupy: **reálna téma, reálne miesto, reálne vlastné dáta, reálna geoaplikácia online, GitHub**.

## Požiadavky na dáta – musia byť splnené všetky štyri

| # | Typ dát | Čo hovorí zadanie | Ako to splníme na webe (návrh) |
|---|---|---|---|
| 1 | Vlastné podkladové | vlastné ortofoto | ortomozaika z dronu ako XYZ dlaždice |
| 2 | Vlastné tematické | body, línie, polygóny z GPS (napr. priebeh hraníc) | GeoJSON vrstvy s vlastným štýlom, legendou a popupmi |
| 3 | Podkladové z cudzích služieb | napr. ZM alebo mapy.cz | ČÚZK ZTM (bez API kľúča) + Mapy.com (s kľúčom) |
| 4 | Tematické z cudzích zdrojov | napr. open data | aspoň jedna open data vrstva so zdrojom a licenciou |

## Povinné kroky workflow (slajd 2)

1. Vízia – výber témy, lokality, technológie
2. Predletová príprava
3. Terénny zber dát
4. Spracovanie dát
5. Špecifikácia – technológia (webová, mobilná), cieľová skupina, analýza potrieb a trhu
6. Návrh dizajnu
7. Vlastný vývoj aplikácie
8. Otestovanie
9. Prezentácia

Web (moja časť) sa týka hlavne krokov 5–9. Čo by sme mali mať na konci ako doklad (môj návrh, v zadaní to takto rozpísané nie je):

- **5 Špecifikácia:** cieľová skupina, 3–5 scenárov použitia („návštevník chce…“), krátke porovnanie s existujúcimi mapami/webmi o mieste.
- **6 Návrh dizajnu:** wireframe + mini štýl (farby, písmo, sada ikon), ten istý štýl v mape aj v UI.
- **8 Otestovanie:** desktop + mobil, Chrome/Firefox/Safari, všetky vrstvy a odkazy fungujú, rýchlosť načítania, atribúcie.
- **9 Prezentácia:** živé demo webu + odkaz na GitHub.

## Kontrolný zoznam na odovzdanie

Odvodené zo zadania; položky označené (návrh) v slajdoch výslovne nie sú.

- [ ] Web beží online a odkaz bude fungovať aj po semestri (GitHub Pages)
- [ ] Zdrojový kód na GitHube
- [ ] Vlastné ortofoto ako podklad
- [ ] Vlastné GPS dáta: body, línie, polygóny
- [ ] Cudzí podklad (ZM od ČÚZK a/alebo Mapy.com)
- [ ] Cudzie tematické dáta (open data)
- [ ] Jednotný vizuálny štýl a vlastné ikony
- [ ] Legenda a správne atribúcie (© ČÚZK, logo a copyright Mapy.com, © OpenStreetMap, vlastné dáta) (návrh)
- [ ] README v repe: o čom app je, autori, zdroje dát, použité knižnice (návrh)
- [ ] Otestované na desktope aj mobile (návrh)
- [ ] Prezentácia

## Lietanie s dronom (slajdy 5–14)

Pre zber dát, web sa toho týka len nepriamo.

- **Požiadavky:** registrácia dronu (štítok KGI); oprávnenie pilota A1–A3: oboznámiť sa s príručkou výrobcu, online výcvik ÚCL, online test (40 otázok, treba 30 správne).
- **Všeobecné zásady:** na dohľad, počasie, bezpečnosť, batérie.
- **Otvorená kategória podľa ÚCL:** max. vzletová hmotnosť pod 25 kg, vizuálny dohľad, max. 120 m nad zemou, žiadny nebezpečný náklad ani zhadzovanie, nekolidovať s obmedzeniami vzdušného priestoru (overiť v DroneMap), pravidlá podkategórií A1–A3.
- **Obmedzenia (slajd 8):** počasie (vietor, viditeľnosť), ročné obdobie, CHKO, zastavané územie, vzdialenosť od budov, železnice, cesty, el. vedenie, letiská, jadrové elektrárne, Hrad, no-go zóny, výška letu.
- **Fotka tabule (slajd 8)**, prepis ručného písma, niektoré slová sú neisté: téma „FORTY“ a k nej no-go zóny (železnica, cesty, drôty VN), ľudia, vtáctvo, status pamiatky; les / terén; všeobecne 120 m, počasie, ročné obdobie, dohľadnosť dronu; „100 m → 3 cm“ (rozlíšenie snímok pri výške letu 100 m).
- **Tipy (slajd 14, Sokotra):** vždy na dohľad, snímať vždy kolmo, tienidlo displeja vs. FPV, pristávať do ruky alebo na heliport, naučiť sa lietať vopred (trenažér), najprv skúšobný let na mieste a až potom ostrý, na spracovanie Agisoft. Článok: <https://www.mdpi.com/1999-4907/14/4/766>
- **Odkazy:** <https://letejtezodpovedne.cz/>, <https://www.caa.cz/provoz/bezpilotni-letadla/online-skoleni-a-informace-k-vyuziti/>, <https://dron.caa.cz/>, <https://dronemap.gov.cz/> (predtým dronview.rlp.cz), <https://portal.gov.cz/rozcestniky/letani-s-dronem-RZC-101>

## Navrhované technické riešenie

### Odporúčanie

**Leaflet 1.9.4 s pevnou verziou + čisté HTML/CSS/JS bez build kroku, hosting na GitHub Pages.**

- Rovnakú kombináciu majú všetky funkčné vzory, takže to vyučujúci pozná a vieme, že funguje.
- Na rastrové ortofoto + GeoJSON vrstvy úplne stačí a má pluginy na všetko, čo budeme chcieť (porovnanie vrstiev, fullscreen, minimapa, geolokácia).
- Leaflet 2.0 je k 3. 12. 2026 stále len beta (beta 6), takže ho nepoužijeme. Verziu v URL CDN treba uviesť napevno (`leaflet@1.9.4`). Bez nej by sa po vydaní 2.0 načítala nová verzia a kód by sa mohol rozbiť.

Druhá možnosť je **MapLibre GL JS**: oplatí sa len vtedy, ak bude jadrom práce 3D (terén alebo DSM z dronu, natáčanie mapy). Je zložitejší a pre 2D ortofoto a vrstvy nič podstatné nepridá.

### Podkladové mapy z cudzích služieb

- **ČÚZK ZTM** (presne „ZM“ zo zadania), bez kľúča, EPSG:3857:
  `https://ags.cuzk.gov.cz/arcgis1/rest/services/ZTM_WM/MapServer/tile/{z}/{y}/{x}` (pozor, poradie je `{y}/{x}`), atribúcia „© ČÚZK“.
  Na tom istom serveri je aj `ORTOFOTO_WM` (štátne ortofoto), ktoré sa dá použiť na porovnanie s našim ortofotom.
- **Mapy.com REST API** (bývalé Mapy.cz): sady `basic`, `outdoor`, `aerial`, `winter`, `names-overlay`.
  Treba registráciu a API kľúč. Bezplatný tarif dáva 250 000 kreditov mesačne a 1 dlaždica stojí 1 kredit.
  Povinné je logo Mapy.com nad mapou (klikateľné, výška aspoň 30 px) a text „Seznam.cz a.s. a další“ s odkazom.
  Kľúč bude v kóde verejne viditeľný, preto ho treba obmedziť na našu doménu (HTTP referrer) a len na službu mapových dlaždíc.

### Vlastné ortofoto na webe

- Z ortomozaiky (GeoTIFF) vygenerovať **XYZ dlaždice v EPSG:3857**: QGIS → *Generate XYZ tiles (Directory)*, prípadne `gdal2tiles.py --xyz` alebo MapTiler.
- **Max. zoom:** na našej zemepisnej šírke (~49,6° s. š.) má z21 ≈ 4,8 cm/px a z22 ≈ 2,4 cm/px. Pri GSD okolo 3 cm stačí z21, z22 len ak to objem dovolí.
- **Formát:** PNG zachová priehľadné okraje, ale pri fotkách je niekoľkonásobne väčší ako JPG.
- **Hosting**, dve osvedčené cesty zo vzorov:
  - server katedry `https://gis.upol.cz/<projekt>/{z}/{x}/{y}.png` (4 zo 6 vzorov), treba sa dohodnúť s vyučujúcim;
  - priečinok `tiles/` priamo v repe (2 vzory); GitHub Pages má limit 1 GB na web a odporúčaných 1 GB na repo, súbor nad 100 MB GitHub neprijme.

### Tematické dáta

- **GeoJSON v EPSG:4326** (WGS84, poradie lon/lat), UTF-8, jedna vrstva = jeden súbor v `data/`, načítané relatívnou cestou, nie cez raw.githubusercontent.com.
- Štýly a ikony v jednom mieste (konfigurácia vrstiev), aby legenda a mapa vždy sedeli.

### Navrhovaná štruktúra repa (keď prídu dáta)

```
index.html
css/style.css
js/app.js        – inicializácia mapy, vrstvy, UI
js/layers.js     – konfigurácia vrstiev (zdroj, štýl, legenda, popup)
data/*.geojson   – vlastné a open data vrstvy
img/             – fotky, vlastné SVG ikony, logo
tiles/           – ortofoto (ak nebude na gis.upol.cz)
docs/            – tieto poznámky
```

## Otvorené otázky (treba doplniť od skupiny)

1. Téma, lokalita a cieľová skupina. Na tabuli v prezentácii je téma „FORTY“, je to aj naša téma?
2. Termín odovzdania a prezentácie.
3. Jazyk webu: čeština, alebo slovenčina?
4. Kde bude ortofoto: gis.upol.cz (opýtať sa vyučujúceho), alebo v repe?
5. Kto z tímu zaregistruje projekt na developer.mapy.com a vytvorí API kľúč (ak chceme Mapy.com)?
6. Kto má mať prístup do repa (pridať spolužiakov ako collaborators)?
