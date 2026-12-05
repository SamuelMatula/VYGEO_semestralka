/* Mapová aplikácia – logika. Nastavenia sú v js/config.js. */
(function () {
  'use strict';

  var cfg = window.APP_CONFIG;
  var orthoBounds = L.latLngBounds(cfg.map.orthoBounds);
  var viewBounds = L.latLngBounds(cfg.map.viewBounds || cfg.map.orthoBounds);
  var appEl = document.querySelector('.app');
  var mobileQuery = window.matchMedia('(max-width: 760px)');

  /* ---------- Texty z konfigurácie ---------- */
  document.title = cfg.title + ' – mapová aplikace';
  setText('app-eyebrow', cfg.eyebrow);
  setText('app-title', cfg.title);
  setText('app-subtitle', cfg.subtitle);

  /* ---------- Mapa ---------- */
  var map = L.map('map', {
    minZoom: cfg.map.minZoom,
    maxZoom: cfg.map.maxZoom,
    zoomControl: false,
  });
  map.fitBounds(viewBounds, { padding: [20, 20] });
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  L.control.zoom({ position: 'topright', zoomInTitle: 'Přiblížit', zoomOutTitle: 'Oddálit' }).addTo(map);
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);

  // Vlastné ortofoto má samostatný pane, aby sa dalo orezať pri porovnaní
  map.createPane('orthoPane');
  map.getPane('orthoPane').style.zIndex = 250;

  /* ---------- Podkladové mapy ---------- */
  var baseLayers = {};
  var activeBaseId = null;
  cfg.baseLayers.forEach(function (def) {
    baseLayers[def.id] = L.tileLayer(def.url, L.extend({ maxZoom: cfg.map.maxZoom }, def.options));
  });

  function setBase(id) {
    if (id === activeBaseId) return;
    if (activeBaseId) map.removeLayer(baseLayers[activeBaseId]);
    baseLayers[id].addTo(map);
    activeBaseId = id;
    var input = document.querySelector('input[name="base"][value="' + id + '"]');
    if (input) input.checked = true;
  }

  /* ---------- Tematické vrstvy ---------- */
  var overlays = {};
  var loaded = {};    // id vrstvy -> Promise s načítanými dátami
  var features = {};  // id prvku -> { layer, overlay } pre odkazy z textu a časovej osi

  cfg.overlays.forEach(function (def) {
    overlays[def.id] = createOverlay(def);
  });

  function createOverlay(def) {
    if (def.type === 'tiles') {
      return L.tileLayer(def.url, L.extend({
        pane: 'orthoPane',
        maxZoom: cfg.map.maxZoom,
        bounds: orthoBounds,
      }, def.options));
    }
    if (def.type === 'geojson') {
      // Pole štýlov = viac čiar cez seba (napr. fialová cyklostezka so žltým stredom)
      var styles = Array.isArray(def.style) ? def.style : [def.style || {}];
      var group = L.featureGroup([], { attribution: def.attribution });
      // Vlastný pane = pevné poradie kreslenia (zIndex), nezávisle od poradia zapínania
      var pane = 'overlayPane';
      if (def.zIndex) {
        pane = 'pane-' + def.id;
        if (!map.getPane(pane)) map.createPane(pane).style.zIndex = def.zIndex;
      }
      var parts = styles.map(function (style, i) {
        var top = i === styles.length - 1;
        return L.geoJSON(null, {
          pane: pane,
          style: function () { return style; },
          interactive: top,
          filter: function (f) { return top || f.geometry.type !== 'Point'; },
          pointToLayer: function (feature, latlng) { return pointLayer(def, feature, latlng); },
          onEachFeature: top ? function (feature, lyr) { bindFeature(def, feature, lyr); } : undefined,
        }).addTo(group);
      });
      loaded[def.id] = fetch(def.url)
        .then(function (r) {
          if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
          return r.json();
        })
        .then(function (data) {
          parts.forEach(function (p) { p.addData(data); });
          return data;
        })
        .catch(function (err) {
          console.error('Vrstvu se nepodařilo načíst:', def.url, err);
          toast('Vrstvu „' + def.name + '“ se nepodařilo načíst.');
          return null;
        });
      return group;
    }
    throw new Error('Neznámý typ vrstvy: ' + def.type);
  }

  function pointLayer(def, feature, latlng) {
    var p = feature.properties || {};
    var cat = def.categories && def.categories[p.typ];
    if (cat) {
      return L.marker(latlng, {
        icon: L.divIcon({
          className: 'poi-marker',
          html: '<span class="poi"><img src="' + esc(cat.icon) + '" alt=""></span>',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
          popupAnchor: [0, -16],
        }),
        title: p.nazev || cat.label,
        zIndexOffset: cat.z || 0,
        riseOnHover: true,
      });
    }
    return L.circleMarker(latlng, L.extend({ radius: 7, weight: 2, fillOpacity: 0.9 }, def.style || {}));
  }

  function bindFeature(def, feature, lyr) {
    var p = feature.properties || {};
    var id = feature.id || p.id;
    if (id) features[id] = { layer: lyr, overlay: def.id, typ: p.typ };
    var html = def.popup
      ? popupHtml({ title: def.popup.title, text: def.popup.text, source: def.source })
      : popupHtml({
        title: p.nazev || p.nazov || p.name || '',
        text: p.popis || p.description || '',
        category: def.categories && def.categories[p.typ],
        photos: [].concat(p.foto || []),
      });
    if (html) lyr.bindPopup(html, { minWidth: 240, maxWidth: 260, autoPanPaddingTopLeft: [16, 60] });
  }

  function popupHtml(o) {
    if (!o.title && !o.text) return '';
    var html = '<div class="popup">';
    if (o.photos && o.photos.length) {
      html += '<button type="button" class="popup__media" data-photos="' + esc(o.photos.join('|')) + '" ' +
        'data-caption="' + esc(o.title) + '" aria-label="Zobrazit fotografie">' +
        '<img class="popup__img" src="img/foto/nahled/' + esc(o.photos[0]) + '" alt="">' +
        (o.photos.length > 1 ? '<span class="popup__count">' + o.photos.length + ' ' + fotoWord(o.photos.length) + '</span>' : '') +
        '</button>';
    }
    if (o.category && o.category.label !== o.title) {
      html += '<p class="popup__type"><img src="' + esc(o.category.icon) + '" alt="">' + esc(o.category.label) + '</p>';
    }
    if (o.title) html += '<h3 class="popup__title">' + esc(o.title) + '</h3>';
    if (o.text) html += '<p class="popup__text">' + esc(o.text) + '</p>';
    if (o.source) html += '<p class="popup__source">Zdroj: ' + esc(o.source) + '</p>';
    return html + '</div>';
  }

  function fotoWord(n) { return n < 5 ? 'fotky' : 'fotek'; }

  function setOverlay(id, on) {
    var layer = overlays[id];
    if (!layer) return;
    if (on && !map.hasLayer(layer)) layer.addTo(map);
    if (!on && map.hasLayer(layer)) map.removeLayer(layer);
    var input = document.querySelector('input[data-overlay="' + id + '"]');
    if (input) input.checked = on;
  }

  // Priblíženie na prvok (z časovej osi alebo zoznamu objektov) a otvorenie popupu
  function showFeature(id) {
    whenLoaded().then(function () {
      var f = features[id];
      if (!f) return;
      setOverlay(f.overlay, true);
      if (mobileQuery.matches) togglePanel(false);
      var target = f.layer.getLatLng ? f.layer.getLatLng() : f.layer.getBounds().getCenter();
      map.flyTo(target, Math.max(map.getZoom(), 18), { duration: 0.8 });
      map.once('moveend', function () { f.layer.openPopup(); });
    });
  }

  function showLayers(layers) {
    var bounds = L.featureGroup(layers).getBounds();
    if (mobileQuery.matches) togglePanel(false);
    map.flyToBounds(bounds, { padding: [70, 70], maxZoom: 18, duration: 0.8 });
  }

  function whenLoaded() {
    return Promise.all(Object.keys(loaded).map(function (k) { return loaded[k]; }));
  }

  /* ---------- Prepínač vrstiev a legenda v paneli ---------- */
  var baseList = document.getElementById('base-layers');
  cfg.baseLayers.forEach(function (def) {
    baseList.appendChild(layerRow('radio', 'base', def.id, def.name, def.source));
  });
  baseList.addEventListener('change', function (e) {
    if (e.target.name === 'base') setBase(e.target.value);
  });

  var overlayList = document.getElementById('overlay-layers');
  cfg.overlays.forEach(function (def) {
    var row = layerRow('checkbox', 'overlay-' + def.id, def.id, def.name, def.source, def.legend);
    row.querySelector('input').setAttribute('data-overlay', def.id);
    overlayList.appendChild(row);
    if (def.categories) overlayList.appendChild(categoryLegend(def.categories));
  });
  overlayList.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-overlay');
    if (!id) return;
    setOverlay(id, e.target.checked);
    if (id === orthoOverlayId() && !e.target.checked && compare.active) compare.disable();
  });

  function layerRow(type, name, value, label, source, legend) {
    var row = document.createElement('label');
    row.className = 'layer-row';
    var input = document.createElement('input');
    input.type = type;
    input.name = name;
    input.value = value;
    row.appendChild(input);
    if (legend) {
      var sw = document.createElement('span');
      sw.className = 'swatch swatch--' + (legend.type || 'polygon');
      if (legend.color) sw.style.setProperty('--swatch', legend.color);
      row.appendChild(sw);
    }
    var text = document.createElement('span');
    text.className = 'layer-row__label';
    text.textContent = label;
    if (source) {
      var src = document.createElement('small');
      src.textContent = source;
      text.appendChild(src);
    }
    row.appendChild(text);
    return row;
  }

  function categoryLegend(categories) {
    var ul = document.createElement('ul');
    ul.className = 'legend-sub';
    Object.keys(categories).forEach(function (key) {
      var li = document.createElement('li');
      li.innerHTML = '<span class="poi poi--small"><img src="' + esc(categories[key].icon) + '" alt=""></span>' +
        esc(categories[key].label);
      ul.appendChild(li);
    });
    return ul;
  }

  // Počiatočný stav
  setBase((cfg.baseLayers.filter(function (d) { return d.default; })[0] || cfg.baseLayers[0]).id);
  cfg.overlays.forEach(function (def) { setOverlay(def.id, !!def.visible); });

  /* ---------- Ovládacie prvky na mape ---------- */
  var ButtonControl = L.Control.extend({
    options: { position: 'topright', title: '', html: '', className: '', onClick: null },
    onAdd: function () {
      var wrap = L.DomUtil.create('div', 'leaflet-bar map-btn ' + this.options.className);
      var btn = L.DomUtil.create('button', 'map-btn__button', wrap);
      btn.type = 'button';
      btn.title = this.options.title;
      btn.setAttribute('aria-label', this.options.title);
      btn.innerHTML = this.options.html;
      L.DomEvent.disableClickPropagation(wrap);
      L.DomEvent.on(btn, 'click', this.options.onClick, this);
      this.button = btn;
      return wrap;
    },
  });

  new ButtonControl({
    title: 'Zobrazit celé území',
    html: icon('home'),
    onClick: function () { map.fitBounds(viewBounds, { padding: [20, 20] }); },
  }).addTo(map);

  new ButtonControl({
    title: 'Moje poloha',
    html: icon('locate'),
    onClick: function () { map.locate({ setView: true, maxZoom: 18, enableHighAccuracy: true }); },
  }).addTo(map);

  var compareControl = new ButtonControl({
    title: 'Porovnat naše ortofoto s ortofotem ČÚZK',
    html: icon('compare'),
    className: 'map-btn--compare',
    onClick: function () { compare.active ? compare.disable() : compare.enable(); },
  }).addTo(map);

  // Poloha používateľa
  var locationLayer = L.layerGroup().addTo(map);
  map.on('locationfound', function (e) {
    locationLayer.clearLayers();
    L.circle(e.latlng, { radius: e.accuracy, className: 'loc-accuracy', interactive: false }).addTo(locationLayer);
    L.circleMarker(e.latlng, { radius: 7, className: 'loc-dot' }).addTo(locationLayer);
  });
  map.on('locationerror', function () { toast('Polohu se nepodařilo zjistit.'); });

  /* ---------- Porovnanie ortofot (posuvník) ---------- */
  var compare = (function () {
    var mapEl = map.getContainer();
    var orthoPane = map.getPane('orthoPane');
    var ui = L.DomUtil.create('div', 'compare', mapEl);
    ui.innerHTML =
      '<span class="compare__label compare__label--left">Naše ortofoto (dron)</span>' +
      '<span class="compare__label compare__label--right">Ortofoto ČÚZK</span>' +
      '<div class="compare__divider"><button type="button" class="compare__handle" role="slider" ' +
      'aria-label="Posuvník porovnání" aria-valuemin="0" aria-valuemax="100">' + icon('drag') + '</button></div>';
    var divider = ui.querySelector('.compare__divider');
    var handle = ui.querySelector('.compare__handle');
    L.DomEvent.disableClickPropagation(ui);
    L.DomEvent.disableScrollPropagation(ui);

    var state = { active: false, ratio: 0.5, prevBase: null };

    function update() {
      if (!state.active) { orthoPane.style.clip = ''; return; }
      var size = map.getSize();
      var x = Math.round(size.x * state.ratio);
      var nw = map.containerPointToLayerPoint([0, 0]);
      var se = map.containerPointToLayerPoint(size);
      var cut = map.containerPointToLayerPoint([x, 0]).x;
      orthoPane.style.clip = 'rect(' + nw.y + 'px, ' + cut + 'px, ' + se.y + 'px, ' + nw.x + 'px)';
      divider.style.left = x + 'px';
      handle.setAttribute('aria-valuenow', Math.round(state.ratio * 100));
    }

    function setRatio(r) {
      state.ratio = Math.min(0.98, Math.max(0.02, r));
      update();
    }

    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      map.dragging.disable();
      ui.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', function (e) {
      if (!handle.hasPointerCapture(e.pointerId)) return;
      var rect = mapEl.getBoundingClientRect();
      setRatio((e.clientX - rect.left) / rect.width);
    });
    function endDrag(e) {
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      map.dragging.enable();
      ui.classList.remove('is-dragging');
    }
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 0.1 : 0.02;
      if (e.key === 'ArrowLeft') { setRatio(state.ratio - step); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setRatio(state.ratio + step); e.preventDefault(); }
    });

    map.on('move zoom zoomend resize viewreset', update);

    return {
      get active() { return state.active; },
      enable: function () {
        state.active = true;
        state.prevBase = activeBaseId;
        setBase('cuzk-orto');
        setOverlay(orthoOverlayId(), true);
        mapEl.classList.add('is-comparing');
        compareControl.button.classList.add('is-active');
        compareControl.button.setAttribute('aria-pressed', 'true');
        if (!map.getBounds().intersects(orthoBounds)) map.fitBounds(orthoBounds, { padding: [20, 20] });
        update();
      },
      disable: function () {
        state.active = false;
        if (state.prevBase) setBase(state.prevBase);
        mapEl.classList.remove('is-comparing');
        compareControl.button.classList.remove('is-active');
        compareControl.button.setAttribute('aria-pressed', 'false');
        update();
      },
    };
  })();

  function orthoOverlayId() {
    var def = cfg.overlays.filter(function (d) { return d.type === 'tiles'; })[0];
    return def ? def.id : null;
  }

  /* ---------- Záložka O místě: zoznam objektov a galéria ---------- */
  var poiList = document.getElementById('poi-list');
  var poiDef = cfg.overlays.filter(function (d) { return d.categories; })[0];
  if (poiList && poiDef) {
    loaded[poiDef.id].then(function () {
      Object.keys(poiDef.categories).forEach(function (typ) {
        var cat = poiDef.categories[typ];
        var items = Object.keys(features)
          .filter(function (id) { return features[id].overlay === poiDef.id && features[id].typ === typ; })
          .map(function (id) { return features[id].layer; });
        if (!items.length) return;
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'poi-link';
        btn.innerHTML = '<span class="poi poi--small"><img src="' + esc(cat.icon) + '" alt=""></span>' +
          '<span class="poi-link__label">' + esc(items.length > 1 ? (cat.plural || cat.label) : cat.label) + '</span>' +
          (items.length > 1 ? '<span class="poi-link__count">' + items.length + '</span>' : '');
        btn.addEventListener('click', function () {
          if (items.length === 1) {
            var id = Object.keys(features).filter(function (k) { return features[k].layer === items[0]; })[0];
            showFeature(id);
          } else {
            setOverlay(poiDef.id, true);
            showLayers(items);
          }
        });
        li.appendChild(btn);
        poiList.appendChild(li);
      });
    });
  }

  var gallery = document.getElementById('gallery');
  var galleryItems = (cfg.gallery || []).map(function (g) {
    return { src: 'img/foto/' + g.foto, thumb: 'img/foto/nahled/' + g.foto, caption: g.popis };
  });
  galleryItems.forEach(function (item, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery__item';
    btn.setAttribute('aria-label', 'Zobrazit fotografii: ' + item.caption);
    btn.innerHTML = '<img src="' + esc(item.thumb) + '" alt="' + esc(item.caption) + '" loading="lazy">';
    btn.addEventListener('click', function () { lightbox.open(galleryItems, i); });
    gallery.appendChild(btn);
  });

  // Fotky v popupoch otvárajú lightbox
  map.getContainer().addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.popup__media') : null;
    if (!btn) return;
    var caption = btn.getAttribute('data-caption');
    var items = btn.getAttribute('data-photos').split('|').map(function (f) {
      return { src: 'img/foto/' + f, caption: caption };
    });
    lightbox.open(items, 0);
  });

  /* ---------- Záložka Historie: časová os ---------- */
  var timeline = document.getElementById('timeline');
  (cfg.timeline || []).forEach(function (item) {
    var li = document.createElement('li');
    li.className = 'timeline__item' + (item.budoucnost ? ' timeline__item--future' : '');
    li.innerHTML = '<span class="timeline__year">' + esc(item.rok) + '</span>' +
      '<p class="timeline__text">' + esc(item.text) + '</p>';
    if (item.misto || item.vrstva) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'link-btn';
      btn.textContent = item.misto ? 'Ukázat na mapě' : 'Zobrazit v mapě';
      btn.addEventListener('click', function () {
        if (item.misto) return showFeature(item.misto);
        setOverlay(item.vrstva, true);
        if (mobileQuery.matches) togglePanel(false);
        map.flyToBounds(viewBounds, { padding: [20, 20], duration: 0.8 });
        var def = cfg.overlays.filter(function (d) { return d.id === item.vrstva; })[0];
        if (def) toast('Zapnuta vrstva „' + def.name + '“.');
      });
      li.appendChild(btn);
    }
    timeline.appendChild(li);
  });

  /* ---------- Lightbox na fotky ---------- */
  var lightbox = (function () {
    var el = document.getElementById('lightbox');
    var img = el.querySelector('.lightbox__img');
    var caption = el.querySelector('.lightbox__caption');
    var prev = el.querySelector('.lightbox__nav--prev');
    var next = el.querySelector('.lightbox__nav--next');
    var closeBtn = el.querySelector('.lightbox__close');
    var items = [];
    var index = 0;
    var lastFocus = null;

    function show(i) {
      index = (i + items.length) % items.length;
      img.src = items[index].src;
      img.alt = items[index].caption || '';
      caption.textContent = items[index].caption +
        (items.length > 1 ? ' (' + (index + 1) + ' / ' + items.length + ')' : '');
      prev.hidden = next.hidden = items.length < 2;
    }

    function close() {
      el.hidden = true;
      img.removeAttribute('src');
      document.removeEventListener('keydown', onKey);
      if (lastFocus) lastFocus.focus();
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft' && items.length > 1) show(index - 1);
      if (e.key === 'ArrowRight' && items.length > 1) show(index + 1);
    }

    prev.addEventListener('click', function () { show(index - 1); });
    next.addEventListener('click', function () { show(index + 1); });
    closeBtn.addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });

    return {
      open: function (list, i) {
        items = list;
        lastFocus = document.activeElement;
        el.hidden = false;
        show(i || 0);
        document.addEventListener('keydown', onKey);
        closeBtn.focus();
      },
    };
  })();

  /* ---------- Panel: záložky a zbalenie ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs__btn'));
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        document.getElementById('tab-' + b.getAttribute('data-tab')).hidden = !on;
      });
      document.querySelector('.panel__body').scrollTop = 0;
      if (appEl.classList.contains('panel-collapsed')) togglePanel(true);
    });
  });

  var panelToggle = document.getElementById('panel-toggle');
  panelToggle.addEventListener('click', function () {
    togglePanel(appEl.classList.contains('panel-collapsed'));
  });
  if (mobileQuery.matches) togglePanel(false);

  function togglePanel(open) {
    appEl.classList.toggle('panel-collapsed', !open);
    panelToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    panelToggle.setAttribute('title', open ? 'Skrýt panel' : 'Zobrazit panel');
    setTimeout(function () { map.invalidateSize(); }, 320);
  }

  /* ---------- Záložka O projektu ---------- */
  var srcList = document.getElementById('sources');
  (cfg.sources || []).forEach(function (s) {
    var li = document.createElement('li');
    var name = s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>' : esc(s.name);
    li.innerHTML = name + (s.detail ? ' – ' + esc(s.detail) : '');
    srcList.appendChild(li);
  });
  var teamList = document.getElementById('team');
  if (cfg.team && cfg.team.length) {
    cfg.team.forEach(function (m) {
      var li = document.createElement('li');
      li.textContent = m;
      teamList.appendChild(li);
    });
  } else {
    teamList.innerHTML = '<li class="muted">Doplníme</li>';
  }

  /* ---------- Pomocné funkcie ---------- */
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text) el.textContent = text;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 4000);
  }

  function icon(name) {
    var paths = {
      home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
      locate: '<circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="7.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>',
      compare: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 2v20"/><path d="m8 10-2 2 2 2M16 10l2 2-2 2"/>',
      drag: '<path d="m9 8-4 4 4 4M15 8l4 4-4 4"/>',
    };
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  }

  window.APP = { map: map, overlays: overlays, baseLayers: baseLayers, compare: compare, features: features, loaded: loaded };
})();
