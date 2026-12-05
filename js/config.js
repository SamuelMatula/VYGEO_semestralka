/*
 * Konfigurácia aplikácie: texty, mapa, podkladové mapy, vrstvy, časová os a galéria.
 * Nová vrstva = nový záznam v `overlays`, app.js netreba meniť.
 * Dlhšie texty o mieste sú priamo v index.html (záložka O místě).
 */
window.APP_CONFIG = {
  title: 'Holický les',
  subtitle: 'Zelená oáza na jihu Olomouce mezi Holicemi, Novými Sady a Novým Světem',
  eyebrow: 'Rekreační les · Olomouc',

  map: {
    // Rozsah vlastného ortofota (dlaždice z Agisoftu dorovnané na ortofoto ČÚZK, zoom 14–21)
    orthoBounds: [[49.56565, 17.27933], [49.57072, 17.28944]],
    // Úvodný výrez = celý Holický les (data/les.geojson)
    viewBounds: [[49.56558, 17.27922], [49.57108, 17.28942]],
    minZoom: 7,
    maxZoom: 22,
  },

  // Podkladové mapy (prepínač, vždy je zapnutá práve jedna)
  baseLayers: [
    {
      id: 'ztm',
      name: 'Základní mapa ČR',
      source: 'ČÚZK',
      url: 'https://ags.cuzk.gov.cz/arcgis1/rest/services/ZTM_WM/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxNativeZoom: 19,
        attribution: '&copy; <a href="https://cuzk.gov.cz/" target="_blank" rel="noopener">ČÚZK</a>',
      },
      default: true,
    },
    {
      id: 'cuzk-orto',
      name: 'Ortofoto ČR',
      source: 'ČÚZK',
      url: 'https://ags.cuzk.gov.cz/arcgis1/rest/services/ORTOFOTO_WM/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxNativeZoom: 20,
        attribution: '&copy; <a href="https://cuzk.gov.cz/" target="_blank" rel="noopener">ČÚZK</a>',
      },
    },
    {
      id: 'osm',
      name: 'OpenStreetMap',
      source: 'OpenStreetMap',
      url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        maxNativeZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">přispěvatelé OpenStreetMap</a>',
      },
    },
  ],

  // Tematické vrstvy (zapínajú sa nezávisle), poradie = poradie v paneli
  overlays: [
    {
      id: 'objekty',
      name: 'Objekty v lese',
      source: 'vlastní sběr v terénu',
      type: 'geojson',
      url: 'data/objekty.geojson',
      visible: true,
      // Značky podľa návrhu skupiny, typ = atribút `typ` v GeoJSON
      categories: {
        kriz: { label: 'Historický kříž', icon: 'img/ikony/kriz.svg', z: 200 },
        pristresek: { label: 'Přístřešek', plural: 'Přístřešky', icon: 'img/ikony/pristresek.svg' },
        pamatny_strom: { label: 'Památný strom', icon: 'img/ikony/pamatny_strom.svg', z: 100 },
        detske_hriste: { label: 'Dětské hřiště', icon: 'img/ikony/detske_hriste.svg', z: 200 },
      },
    },
    {
      id: 'cyklostezka',
      name: 'Stávající cyklostezka',
      source: 'vektorizace z našeho ortofota',
      type: 'geojson',
      url: 'data/cyklostezka.geojson',
      visible: true,
      zIndex: 420,
      style: [
        { color: '#6d19e0', weight: 8, lineCap: 'round', lineJoin: 'round' },
        { color: '#ead94f', weight: 3, lineCap: 'round', lineJoin: 'round' },
      ],
      legend: { type: 'line-cased' },
      popup: {
        title: 'Cyklostezka',
        text: 'Asfaltová stezka pro pěší, cyklisty a bruslaře. Úsek dlouhý 1 626 m otevřený v roce 2018 propojil Holice s Novým Světem, v roce 2022 přibylo dalších 526 m.',
      },
    },
    {
      id: 'cyklostezka-plan',
      name: 'Plánovaná cyklostezka a in-line okruh',
      source: 'mapa na informační tabuli v lese',
      type: 'geojson',
      url: 'data/cyklostezka_plan.geojson',
      visible: true,
      zIndex: 410,
      // Horná neviditeľná čiara slúži len na klikanie (medzery v prerušovanej čiare nie sú klikateľné)
      style: [
        { color: '#6d19e0', weight: 4, dashArray: '10 8', lineCap: 'butt' },
        { color: '#6d19e0', weight: 14, opacity: 0 },
      ],
      legend: { type: 'line-dashed', color: '#6d19e0' },
      popup: {
        title: 'Plánovaná cyklostezka a in-line okruh',
        text: 'Orientační vedení podle mapy na informační tabuli v lese. Skutečná trasa se může lišit.',
      },
    },
    {
      id: 'les',
      name: 'Hranice Holického lesa',
      source: 'vektorizace z ortofota a mapy na informační tabuli',
      type: 'geojson',
      url: 'data/les.geojson',
      visible: true,
      zIndex: 390,
      style: { color: '#8cc119', weight: 4, opacity: 0.95, fill: false },
      legend: { type: 'outline', color: '#8cc119' },
      popup: {
        title: 'Holický les',
        text: 'Rekreační les mezi Holicemi, Novými Sady a Novým Světem. Ohraničuje ho silnice na západě a jihu, polní cesta na severu a železniční trať na východě.',
      },
    },
    {
      id: 'dron-orto',
      name: 'Naše ortofoto z dronu',
      source: 'vlastní snímkování',
      type: 'tiles',
      url: 'tiles/ortofoto/{z}/{x}/{y}.webp',
      visible: true,
      legend: { type: 'image' },
      options: {
        minZoom: 12,
        minNativeZoom: 14,
        maxNativeZoom: 21,
        attribution: 'Ortofoto: tým projektu Holický les',
      },
    },
    {
      id: 'rozliv-q20',
      name: 'Rozliv dvacetileté povodně (Q20)',
      source: 'Statutární město Olomouc',
      type: 'geojson',
      url: 'data/rozliv_q20.geojson',
      visible: false,
      zIndex: 380,
      style: { color: '#1c5f9c', weight: 1, opacity: 0.9, fillColor: '#2f80c8', fillOpacity: 0.32 },
      legend: { type: 'polygon', color: '#2f80c8' },
      popup: {
        title: 'Předpokládaný rozliv dvacetileté povodně (Q20)',
        text: 'Model města Olomouce pro dvacetiletou vodu. Holický les leží v jednom z nejníže položených míst města, při povodni v roce 2024 byl částečně zatopen.',
      },
      attribution: 'Rozliv Q20: Statutární město Olomouc',
    },
  ],

  // Časová os (záložka Historie). `misto` = id prvku v data/objekty.geojson, `vrstva` = id vrstvy
  timeline: [
    { rok: '2008', text: 'Místní obyvatelé sepsali petici za vybudování rekreačního lesa.' },
    { rok: '2009', text: 'Vzniklo občanské sdružení, dnešní Spolek pro Holický les.' },
    { rok: '2013', text: 'Díky evropské dotaci bylo na ploše 33 hektarů vysazeno 72 000 mladých listnatých stromů: duby, lípy, habry, javory, olše a jilmy.' },
    { rok: '2014', text: 'Na místo byl umístěn restaurovaný kamenný kříž z roku 1877.', misto: 'kriz' },
    { rok: '2016', text: 'Ke kříži přibyly tři pamětní lípy.', misto: 'kriz' },
    { rok: '2018', text: 'Slavnostně otevřena cyklostezka o délce 1 626 metrů, která bezpečně propojila Holici s Novým Světem.' },
    { rok: '2018', text: 'Vysazen Strom Olgy Havlové a také Strom svobody.', misto: 'pamatny-strom' },
    { rok: '2021', text: 'Přibylo sedm laviček a dvě cykloodpočívadla.' },
    { rok: '2022', text: 'Síť stezek se rozrostla o dalších 526 metrů.' },
    { rok: '2023', text: 'Rodiny s dětmi si užívají nové dětské hřiště Stromověže.', misto: 'hriste' },
    { rok: '2024', text: 'Ničivé povodně: Holický les byl jedním z mála míst ve městě, která byla částečně zatopena.', vrstva: 'rozliv-q20' },
    { rok: 'Plány', text: 'Do budoucna se počítá s workoutovým hřištěm, in-line okruhy a pokračováním navazujících cyklostezek.', budoucnost: true },
  ],

  // Fotogaléria (záložka O místě), súbory v img/foto/ a náhľady v img/foto/nahled/
  gallery: [
    { foto: 'IMG_8962.jpg', popis: 'Dětské hřiště Stromověže' },
    { foto: 'IMG_8963.jpg', popis: 'Dětské hřiště Stromověže' },
    { foto: 'IMG_8969.jpg', popis: 'Historický kříž' },
    { foto: 'IMG_8970.jpg', popis: 'Historický kříž' },
    { foto: 'IMG_8965.jpg', popis: 'Cyklostezka' },
    { foto: 'IMG_8968.jpg', popis: 'Strom u cyklostezky' },
    { foto: 'IMG_8967.jpg', popis: 'Louka v Holickém lese' },
    { foto: 'IMG_8964.jpg', popis: 'Informační tabule Spolku pro Holický les' },
  ],

  sources: [
    { name: 'Ortofoto z dronu', detail: 'vlastní snímkování, zpracováno v Agisoft Metashape a dorovnáno na Ortofoto ČR' },
    { name: 'Objekty v lese a fotografie', detail: 'vlastní sběr v terénu' },
    { name: 'Cyklostezky a hranice lesa', detail: 'vlastní vektorizace z ortofota' },
    { name: 'Plánovaná cyklostezka a in-line okruh', detail: 'mapa na informační tabuli v Holickém lese, orientačně' },
    { name: 'Texty o Holickém lese', detail: 'tým projektu' },
    { name: 'Základní mapa ČR, Ortofoto ČR', detail: 'ČÚZK', url: 'https://geoportal.cuzk.gov.cz/' },
    { name: 'OpenStreetMap', detail: 'přispěvatelé OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
    {
      name: 'Rozliv dvacetileté povodně (Q20)',
      detail: 'Statutární město Olomouc, mapa rozlivů; výřez okolí lesa a zjednodušení geometrie',
      url: 'https://smol.maps.arcgis.com/apps/instant/basic/index.html?appid=c069ed8c618f4ccaaf33d4e1fc457aca',
    },
  ],

  // Mená autorov doplníme
  team: [],
};
