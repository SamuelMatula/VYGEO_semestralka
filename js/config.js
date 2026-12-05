/*
 * Konfigurácia aplikácie: texty, mapa, podkladové mapy a vrstvy.
 * Nová vrstva = nový záznam v `overlays`, app.js netreba meniť.
 */
window.APP_CONFIG = {
  title: 'Název aplikace',
  subtitle: 'Podtitul doplníme z textů skupiny',
  eyebrow: 'Semestrální projekt VYGEO 2026',

  map: {
    // Rozsah vlastného ortofota (dlaždice z Agisoftu, zoom 14–21)
    orthoBounds: [[49.56564, 17.278919], [49.570872, 17.290077]],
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

  // Tematické vrstvy (checkboxy, môže ich byť zapnutých viac)
  overlays: [
    {
      id: 'dron-orto',
      name: 'Naše ortofoto z dronu',
      type: 'tiles',
      url: 'tiles/ortofoto/{z}/{x}/{y}.webp',
      visible: true,
      legend: { type: 'image', color: '#7a8f5a' },
      options: {
        minZoom: 12,
        minNativeZoom: 14,
        maxNativeZoom: 21,
        attribution: 'Ortofoto: tým VYGEO 2026',
      },
    },
    /*
     * Príklad GeoJSON vrstvy (doplníme, keď prídu dáta zo zberu):
     * {
     *   id: 'body',
     *   name: 'Zajímavá místa',
     *   type: 'geojson',
     *   url: 'data/body_zajmu.geojson',
     *   visible: true,
     *   style: { color: '#c8902e', weight: 3, fillOpacity: 0.25 },
     *   icons: { default: 'img/ikony/bod.svg', byType: { vstup: 'img/ikony/vstup.svg' } },
     *   legend: { type: 'point', color: '#c8902e' },
     * },
     */
  ],

  // Zdroje dát do záložky „O projektu“
  sources: [
    { name: 'Ortofoto z dronu', detail: 'vlastní sběr, zpracováno v Agisoft Metashape' },
    { name: 'Základní mapa ČR, Ortofoto ČR', detail: 'ČÚZK', url: 'https://geoportal.cuzk.gov.cz/' },
    { name: 'OpenStreetMap', detail: 'přispěvatelé OpenStreetMap', url: 'https://www.openstreetmap.org/copyright' },
  ],

  team: [],
};
