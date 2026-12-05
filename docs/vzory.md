# Vzory z minulých rokov – rozbor

Odkazy zo slajdov 3–4 prezentácie. Všetky som otvoril 5. 12. 2026 v prehliadači a z načítanej stránky vyčítal knižnice, zdroje dát a ovládanie.
Snímky obrazovky sa nedali urobiť, takže dizajn hodnotím podľa štruktúry stránky a CSS (písma, rozloženie), nie podľa vzhľadu.

## Prehľad

| Projekt | Rok | Téma | Typ stránky | Hodnotenie ako vzor |
|---|---|---|---|---|
| [Hrad Brníčko](https://dzejkob1.github.io/vygeo_semestralka/) | 2025 | zrúcanina hradu | mapa na celú obrazovku + panely | **najlepší celkovo** |
| [Cross Loučka](https://barcajan.github.io/semestralka/) | 2025 | motokrosová trať | mapa na celú obrazovku + panel | najlepšia interaktivita |
| [Garden Restaurant Prachárna](https://pkubecek.github.io/pracharna/) | 2025 | reštaurácia so záhradou | celý web, mapa je jedna sekcia | najlepší „reálny klient“ |
| [Blatecká štěrkovna](https://kolibac-legacy.github.io/dron-morava/) | 2025 | pieskovňa pri Morave | bočný panel + mapa | analytická pridaná hodnota |
| [dron-morava-vise](https://visegradmapping.github.io/dron-morava-vise/) | 2025 | – | identická kópia Blateckej štěrkovny | – |
| [Hřiště Řepčín](https://greskr.github.io/hriste_repcin/semestralka.html) | 2024 | futbalové ihrisko | web s navigáciou + mapa | priemer, technické chyby |
| [Fort č. II Radíkov](https://kiryvo.github.io/semestralka_vygeo/) | 2024 | fort olomouckej pevnosti | holá mapa | najslabší dizajn |
| mikeskap.cekuj.net/vygeo | 2024 | ? | **nefunguje (404)**, Endora freehosting | – |

## Spoločné pre všetky funkčné vzory

- Statický web (HTML/CSS/JS) na **GitHub Pages**, bez frameworku a build kroku.
- **Leaflet 1.9.4** z unpkg.
- Vlastné ortofoto ako **XYZ dlaždice PNG**: 4× zo servera katedry `gis.upol.cz/<projekt>/{z}/{x}/{y}.png` (brnicko, motokros, gres, koutnik), 2× z priečinka `tiles/` v repe.
- Tematické vrstvy ako **GeoJSON**.
- Cudzie podklady: Mapy.cz REST API (letecká, turistická, základná), CARTO, OSM, Esri.
- **Nikto nepoužil ZM od ČÚZK**, hoci ju zadanie spomína, ani 3D, ani porovnanie vlastného ortofota so štátnym. Tu je priestor odlíšiť sa.

## Jednotlivé projekty

### Hrad Brníčko (2025) – najlepší vzor
- Mapa na celú obrazovku, rozbaľovacie panely (☰) pre vrstvy a legendu, bočný panel s históriou (Poloha a význam, Vznik a raná historie, Architektura a opevnění, Majitelé a vrchol moci, Válečné události a zánik), obrázky „1848“ a „teraz“ na porovnanie, odkaz na web obce.
- Podklady: letecká (Mapy.cz), turistická, CARTO Light. Vrstvy: vlastné ortofoto (gis.upol.cz/brnicko), polygóny bašta, palác, parkán, hradný priekop, body a číslovanie (10 markerov).
- Legenda: nádvorie, prepadnutý sklep, veže, most k bráne, parkán, priekop, palác, bašta. Mierka.
- Štýl: nadpis písmom *Pirata One* (Google Fonts), ktoré ladí s hradnou témou. Pätička „KGI / VYGEO – Dream Team“.
- Mínus: GeoJSON načítava z `raw.githubusercontent.com` namiesto relatívnej cesty.

### Cross Loučka (2025) – najlepšia interaktivita
- Vlastný panel: podklad (Mapy.cz / OSM), vrstvy (Ortofoto, Voda, Budovy), **výber trate (vypnúť / ľahká / stredná / ťažká)**, rozbaľovacia legenda, tlačidlo domov, mierka.
- **Widget s počasím z Open-Meteo API.** Pri mojej návšteve ukazoval „Počasí nedostupné“, čiže živé API potrebuje rozumnú zálohu.
- Leaflet + Leaflet-MiniMap 3.6.1, Mapy.cz basic, OSM, ortofoto gis.upol.cz/motokros. Písmo Segoe UI (systémové). Pätička s 5 autormi.

### Garden Restaurant Prachárna (2025) – reálny klient
- Celý web podniku: navigácia (Domů, Galerie, Jídelní lístek v PDF, Kontakt), **video preletu dronom** (MP4), fotogaléria, kontakt (telefón, FB, IG).
- Sekcia „Orientační mapa“: **filtre kategórií** (hotel, zastávka, záhrada, rybník, reštaurácia, parkovisko), fullscreen, prepínač podkladov (CARTO light / Esri World Imagery), vlastné ortofoto z priečinka `tiles/` v repe.
- Font Awesome 6.4, písma Open Sans + Montserrat.
- Mínus: mapa je len doplnok webu, geoaplikácia je tu slabšia.

### Blatecká štěrkovna (2025) – analytická hodnota
- Bočný panel (640 px) s faktami: popis, katastrálne územie, rozloha 1,1 ha, GPS, rybársky revír, prírodný stav, zdroj Sagittaria. Vpravo mapa, legenda, tlačidlo domov, mierka.
- **Krajinná pokrývka vektorizovaná z vlastného ortofota:** cesty, rieka, voda, záhrada, lúky, les, polia.
- Leaflet + leaflet-ajax 2.1.0, štýly vo zvlášť súbore `layerstyles.js`, Mapy.cz letecká, ortofoto v `tiles/` v repe. Písmo Arial (vizuálne strohé).
- Autori Kolibáč, Kovář, Sýkora; visegradmapping.github.io/dron-morava-vise je tá istá stránka.

### Hřiště Řepčín (2024)
- Web pre rodičov a fanúšikov mládeže Sigmy Olomouc: navigácia (O nás, Fotogalerie, Kategorie, Rozpis tréninků, odkazy na web klubu), mapa cez celú šírku, text o areáli.
- Podklady CARTO Positron, OSM, Esri Topographic, Esri Imagery; vrstvy Ortofoto (gis.upol.cz/gres) a body záujmu (toalety, vstupy na tribúnu, bufet, striedačky). Písmo Poppins.
- Chyby: Leaflet aj esri-leaflet načítava **bez čísla verzie**. Esri podklady cez `L.esri.BasemapLayer` hlásia v konzole varovanie, že služba je v „mature support“ (zatiaľ sa ešte načítajú).

### Fort č. II Radíkov (2024)
- Iba mapa na celú obrazovku s nadpisom. Podklady Esri World Imagery, OSM, Grayscale; vrstvy ortofoto (gis.upol.cz/koutnik), cyklotrasy, marker vysielača.
- Predvolené písmo Times New Roman, nedotiahnutý dizajn. Príklad, ako to nerobiť.

## Čo prevziať

1. **Rozloženie „veľká mapa + bočný panel s obsahom“** (Brníčko, štěrkovna), na mobile panel ako vysúvací.
2. **Tematický vizuál:** písmo, farby a ikony ladiace s témou (Brníčko).
3. **Jedna interakcia navyše:** výber trasy alebo filtre kategórií (Loučka, Prachárna).
4. **Kontext miesta:** fakty, história, porovnanie „kedysi a dnes“ (Brníčko, štěrkovna).
5. **Video preletu a fotky z dronu** (Prachárna).
6. **Analýza z vlastných dát:** vektorizácia z ortofota, plochy, dĺžky (štěrkovna).

## Čomu sa vyhnúť

- Knižnice z CDN bez pevnej verzie (Řepčín), lebo Leaflet 2.0 je na ceste.
- Zastarané služby (`L.esri.BasemapLayer`).
- Hosting mimo GitHub Pages (free hosting skončil → 404).
- Predvolené písma a nedotiahnutý vzhľad (Radíkov).
- Živé API bez zálohy (Loučka: „Počasí nedostupné“).
- Dáta z `raw.githubusercontent.com` namiesto relatívnych ciest (Brníčko).

## Ako sa odlíšiť (návrhy)

1. **Posuvné porovnanie vlastného ortofota so štátnym ortofotom ČÚZK** (alebo historickou mapou). Je to efektné a priamo ukazuje hodnotu vlastného zberu.
2. **ZM od ČÚZK ako podklad**: presne podľa zadania a bez API kľúča.
3. **Mobil ako plnohodnotná verzia** + tlačidlo „kde som“ (cieľová skupina bude pravdepodobne v teréne).
4. **Vlastná sada SVG ikon** v jednej farebnej palete, rovnaká v mape, legende aj UI.
5. Popupy s fotkami z terénu, prípadne 3D model z Agisoftu, ak ho skupina vyrobí.
