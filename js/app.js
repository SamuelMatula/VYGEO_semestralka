/* Mapová aplikácia – logika. Nastavenia sú v js/config.js. */
(function () {
  'use strict';

  var cfg = window.APP_CONFIG;
  var orthoBounds = L.latLngBounds(cfg.map.orthoBounds);
  var appEl = document.querySelector('.app');

  /* ---------- Texty z konfigurácie ---------- */
  document.title = cfg.title;
  setText('app-eyebrow', cfg.eyebrow);
  setText('app-title', cfg.title);
  setText('app-subtitle', cfg.subtitle);

  /* ---------- Mapa ---------- */
  var map = L.map('map', {
    minZoom: cfg.map.minZoom,
    maxZoom: cfg.map.maxZoom,
    zoomControl: false,
  });
  map.fitBounds(orthoBounds, { padding: [20, 20] });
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
      var layer = L.geoJSON(null, {
        style: function () { return def.style || {}; },
        pointToLayer: function (feature, latlng) {
          var iconUrl = pickIcon(def, feature.properties || {});
          if (iconUrl) {
            return L.marker(latlng, {
              icon: L.icon({ iconUrl: iconUrl, iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -14] }),
              title: (feature.properties || {}).nazov || '',
            });
          }
          return L.circleMarker(latlng, L.extend({ radius: 7, weight: 2, fillOpacity: 0.9 }, def.style || {}));
        },
        onEachFeature: function (feature, lyr) {
          var html = popupHtml(feature.properties || {});
          if (html) lyr.bindPopup(html, { maxWidth: 300 });
        },
      });
      fetch(def.url)
        .then(function (r) {
          if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
          return r.json();
        })
        .then(function (data) { layer.addData(data); })
        .catch(function (err) {
          console.error('Vrstvu se nepodařilo načíst:', def.url, err);
          toast('Vrstvu „' + def.name + '“ se nepodařilo načíst.');
        });
      return layer;
    }
    throw new Error('Neznámý typ vrstvy: ' + def.type);
  }

  function pickIcon(def, props) {
    if (!def.icons) return null;
    var byType = def.icons.byType || {};
    return byType[props.typ] || def.icons.default || null;
  }

  function popupHtml(p) {
    var title = p.nazov || p.name || p.Name || '';
    var desc = p.popis || p.description || '';
    if (!title && !desc) return '';
    var img = p.foto
      ? '<img class="popup__img" src="img/foto/' + encodeURIComponent(p.foto) + '" alt="' + esc(title) + '" loading="lazy">'
      : '';
    return '<div class="popup">' + img +
      (title ? '<h3 class="popup__title">' + esc(title) + '</h3>' : '') +
      (desc ? '<p class="popup__text">' + esc(desc) + '</p>' : '') + '</div>';
  }

  function setOverlay(id, on) {
    var layer = overlays[id];
    if (on && !map.hasLayer(layer)) layer.addTo(map);
    if (!on && map.hasLayer(layer)) map.removeLayer(layer);
    var input = document.querySelector('input[data-overlay="' + id + '"]');
    if (input) input.checked = on;
  }

  /* ---------- Prepínač vrstiev v paneli ---------- */
  var baseList = document.getElementById('base-layers');
  cfg.baseLayers.forEach(function (def) {
    baseList.appendChild(layerRow('radio', 'base', def.id, def.name, def.source));
  });
  baseList.addEventListener('change', function (e) {
    if (e.target.name === 'base') setBase(e.target.value);
  });

  var overlayList = document.getElementById('overlay-layers');
  cfg.overlays.forEach(function (def) {
    var row = layerRow('checkbox', 'overlay-' + def.id, def.id, def.name, null, def.legend);
    row.querySelector('input').setAttribute('data-overlay', def.id);
    overlayList.appendChild(row);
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
    onClick: function () { map.fitBounds(orthoBounds, { padding: [20, 20] }); },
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
      if (appEl.classList.contains('panel-collapsed')) togglePanel(true);
    });
  });

  var panelToggle = document.getElementById('panel-toggle');
  panelToggle.addEventListener('click', function () {
    togglePanel(appEl.classList.contains('panel-collapsed'));
  });
  if (window.matchMedia('(max-width: 760px)').matches) togglePanel(false);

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

  window.APP = { map: map, overlays: overlays, baseLayers: baseLayers, compare: compare };
})();
