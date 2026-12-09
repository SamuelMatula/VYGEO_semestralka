/*
 * Konfigurácia aplikácie: texty, mapa, podklady, body, vrstvy, časová os, galéria a zdroje.
 * Nová vrstva = nový záznam v `overlays`, app.js netreba meniť.
 */
window.APP_CONFIG = {
  title: 'Holický les',
  meta: 'Olomouc',

  map: {
    // Rozsah vlastného ortofota (dlaždice z Agisoftu dorovnané na ortofoto ČÚZK, zoom 14–21)
    orthoBounds: [[49.56565, 17.27933], [49.57072, 17.28944]],
    // Výrez po načítaní = celý Holický les (data/les.geojson)
    viewBounds: [[49.56549, 17.27917], [49.57115, 17.28962]],
    // Oddialiť sa dá najviac o `zoomOut` úrovne od pohľadu na celý les, nikdy pod `minZoom`.
    // Úvodné priblíženie nad les začína na najmenšom povolenom zoome.
    minZoom: 14,
    zoomOut: 2,
    maxZoom: 22,
    // Obrys lesa, ktorý nesmie zmiznúť z obrazovky: les musí zasahovať do voľnej časti mapy
    // aspoň o `keepVisible` (podiel kratšej strany voľnej časti)
    forest: 'data/les.geojson',
    keepVisible: 0.2,
  },

  // Podkladové mapy. Ortofoto ČR od ČÚZK: dlaždice Web Mercator do z20, v lese snímek z 15. 6. 2024.
  // Podmínky ČÚZK: uvést „ČÚZK – on-line“ a odkaz na podmínky poskytování síťových služeb.
  baseLayers: {
    ortofoto: {
      url: 'https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO_WM/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxNativeZoom: 20,
        attribution: 'Ortofoto ČR &copy; <a href="https://www.cuzk.gov.cz/Predpisy/Podminky-poskytovani-prostor-dat-a-sitovych-sluzeb/Podminky-poskytovani-sitovych-sluzeb-CUZK.aspx" target="_blank" rel="noopener">ČÚZK</a> – on-line',
      },
    },
    mapa: {
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        maxNativeZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>',
      },
    },
  },

  // Naše ortofoto z dronu: vždy navrchu nad podkladom, pri Porovnat len vpravo od posuvníka
  ortho: {
    url: 'tiles/ortofoto/{z}/{x}/{y}.webp',
    index: 'tiles/ortofoto/index.json',   // zoznam existujúcich dlaždíc, aby sa nepýtali chýbajúce (404)
    options: {
      minNativeZoom: 14,
      maxNativeZoom: 21,
      attribution: 'Ortofoto z dronu: tým projektu, 29. 10. 2026',
    },
    labelLeft: 'ČÚZK · 15. 6. 2024',
    labelRight: 'Dron · 29. 10. 2026',
  },

  // Body z vlastného zberu. Dve skupiny značiek: pamětihodnosti (kruh) a vybavení (štvorec).
  poi: {
    url: 'data/objekty.geojson',
    groups: [
      { id: 'pamatky', name: 'Pamětihodnosti', kicker: 'Pamětihodnost', shape: 'circle' },
      { id: 'vybaveni', name: 'Vybavení', kicker: 'Vybavení', shape: 'square' },
    ],
    categories: {
      kriz: { group: 'pamatky', label: 'Historický kříž', icon: 'img/ikony/kriz.svg' },
      pamatny_strom: { group: 'pamatky', label: 'Památný strom', icon: 'img/ikony/pamatny_strom.svg' },
      pristresek: { group: 'vybaveni', label: 'Přístřešek', plural: 'Přístřešky', icon: 'img/ikony/pristresek.svg' },
      detske_hriste: { group: 'vybaveni', label: 'Dětské hřiště', icon: 'img/ikony/detske_hriste.svg' },
    },
  },

  // Línie a plochy, poradie = poradie v legende
  overlays: [
    {
      id: 'cyklostezka',
      group: 'Trasy',
      name: 'Cyklostezka',
      note: 'stávající',
      url: 'data/cyklostezka.geojson',
      visible: true,
      zIndex: 420,
      style: [
        { color: '#6d19e0', weight: 8, lineCap: 'round', lineJoin: 'round' },
        { color: '#ead94f', weight: 3, lineCap: 'round', lineJoin: 'round' },
      ],
      legend: 'line-cased',
      popup: {
        title: 'Cyklostezka',
        text: 'Asfaltová stezka pro pěší, cyklisty a bruslaře. Úsek Holice – Nový Svět (1 626 m) byl otevřen v roce 2018, o čtyři roky později přibylo dalších 526 m.',
        source: 'vektorizace z našeho ortofota',
      },
    },
    {
      id: 'cyklostezka-plan',
      group: 'Trasy',
      name: 'Plánovaná cyklostezka',
      note: 'a in-line okruh · orientačně',
      url: 'data/cyklostezka_plan.geojson',
      visible: true,
      zIndex: 410,
      // Horná neviditeľná čiara slúži na klikanie (medzery prerušovanej čiary nie sú klikateľné)
      style: [
        { color: '#6d19e0', weight: 4, dashArray: '10 8', lineCap: 'butt' },
        { color: '#6d19e0', weight: 16, opacity: 0 },
      ],
      legend: 'line-dashed',
      popup: {
        title: 'Plánovaná cyklostezka a in-line okruh',
        text: 'Vedení podle mapy na informační tabuli v lese. Skutečná trasa se může lišit.',
        source: 'mapa na informační tabuli',
      },
    },
    {
      id: 'les',
      group: 'Území',
      name: 'Hranice lesa',
      url: 'data/les.geojson',
      visible: true,
      zIndex: 390,
      style: { color: '#8cc119', weight: 4, opacity: 0.95, fill: false },
      legend: 'outline',
      popup: {
        title: 'Holický les',
        text: 'Rekreační les o rozloze 33 ha, vysazený v roce 2013 z iniciativy místních obyvatel.',
        source: 'vektorizace z ortofota a mapy na tabuli',
      },
    },
    {
      id: 'rozliv-q20',
      group: 'Území',
      name: 'Rozliv dvacetileté vody (Q20)',
      note: 'model 10/2023 · Statutární město Olomouc',
      url: 'data/rozliv_q20.geojson',
      visible: false,
      zIndex: 380,
      style: { color: '#1c5f9c', weight: 1, opacity: 0.9, fillColor: '#2f80c8', fillOpacity: 0.32 },
      legend: 'water',
      popup: {
        title: 'Rozliv dvacetileté vody (Q20)',
        text: 'Předpokládaný rozsah povodně, která přichází v průměru jednou za 20 let. Model z hydrotechnických výpočtů pro III. etapu protipovodňových opatření v Olomouci (10/2023), nejde o skutečný rozsah povodně z roku 2024.',
        source: 'Statutární město Olomouc',
      },
      attribution: 'Rozliv Q20: Statutární město Olomouc (10/2023)',
    },
  ],

  // Časová os. `misto` = id bodu v data/objekty.geojson, `vrstva` = id vrstvy, `porovnat` = zapne posuvník
  timeline: [
    { rok: '2008', text: 'Místní obyvatelé sepsali petici za rekreační les' },
    { rok: '2009', text: 'Vzniklo občanské sdružení, dnešní Spolek pro Holický les' },
    { rok: '2013', text: 'Na 33 ha bylo vysazeno 72 000 listnatých stromů' },
    { rok: '2014', text: 'Přibyl restaurovaný kamenný kříž z roku 1877', misto: 'kriz' },
    { rok: '2016', text: 'Ke kříži byly vysazeny tři pamětní lípy' },
    { rok: '2018', text: 'Otevřena cyklostezka Holice – Nový Svět', vrstva: 'cyklostezka' },
    { rok: '2018', text: 'Vysazen Strom Olgy Havlové a Strom svobody', misto: 'pamatny-strom' },
    { rok: '2021', text: 'Sedm laviček a dvě cykloodpočívadla' },
    { rok: '2022', text: 'Stezky se prodloužily o 526 m' },
    { rok: '2023', text: 'Otevřeno dětské hřiště Stromověže', misto: 'hriste' },
    { rok: '2024', text: 'Při povodni byl les částečně pod vodou', vrstva: 'rozliv-q20', akce: 'Rozliv Q20' },
    { rok: '2026', text: 'Snímkování lesa dronem pro tento projekt', porovnat: true, akce: 'Porovnat' },
    { rok: 'Plány', text: 'Workoutové hřiště, in-line okruh a další cyklostezky', budoucnost: true },
  ],

  // Fotky: jedna na místo. Súbory v img/foto/ (1600 px) a img/foto/nahled/ (480 px)
  gallery: [
    { foto: 'IMG_8969.jpg', popis: 'Historický kříž', misto: 'kriz' },
    { foto: 'IMG_8962.jpg', popis: 'Dětské hřiště Stromověže', misto: 'hriste' },
    { foto: 'IMG_8968.jpg', popis: 'Cyklostezka', vrstva: 'cyklostezka' },
    { foto: 'IMG_8967.jpg', popis: 'Louka' },
    { foto: 'IMG_8964.jpg', popis: 'Informační tabule' },
  ],

  team: ['Valeriia Dermenzhi', 'Martina Prokešová', 'Josef Racek', 'Samuel Matula'],
  project: 'Vývoj geoaplikací · Katedra geoinformatiky UP Olomouc · 2026',

  sources: [
    { name: 'Ortofoto z dronu', detail: 'vlastní snímkování 29. 10. 2026, Agisoft Metashape, dorovnáno na Ortofoto ČR' },
    { name: 'Body a fotografie', detail: 'vlastní sběr v terénu' },
    { name: 'Cyklostezky a hranice lesa', detail: 'vlastní vektorizace z ortofota' },
    { name: 'Plánovaná cyklostezka', detail: 'mapa na informační tabuli v lese, orientačně' },
    { name: 'Ortofoto (podklad)', detail: 'Ortofoto ČR, ČÚZK – on-line, snímek z 15. 6. 2024', url: 'https://geoportal.gov.cz/php/micka/record/basic/CZ-CUZK-AGS-ORTOFOTO-MERCATOR?dlang=cze' },
    { name: 'Mapa (podklad)', detail: 'přispěvatelé OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
    {
      name: 'Rozliv Q20',
      detail: 'Statutární město Olomouc, hydrotechnické výpočty 10/2023',
      url: 'https://smol.maps.arcgis.com/apps/instant/basic/index.html?appid=c069ed8c618f4ccaaf33d4e1fc457aca',
    },
    { name: 'Texty a historie', detail: 'tým projektu' },
  ],
};
