/* Holický les – logika mapovej aplikácie. Nastavenia sú v js/config.js. */
(function () {
  'use strict';

  var cfg = window.APP_CONFIG;
  var app = document.getElementById('app');
  var panel = document.getElementById('panel');
  var panelScroll = document.getElementById('panel-scroll');
  var switcher = document.getElementById('switcher');
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var canHover = window.matchMedia('(hover: hover)').matches;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMPTY_TILE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

  document.documentElement.classList.add('js');

  var viewBounds = L.latLngBounds(cfg.map.viewBounds);
  var orthoBounds = L.latLngBounds(cfg.map.orthoBounds);

  /* ---------- Texty z konfigurácie ---------- */
  document.title = cfg.title + ' – mapová aplikace';
  setText('app-meta', cfg.meta);
  setText('app-title', cfg.title);
  setText('panel-open-title', cfg.title);
  setText('project', cfg.project);

  /* ---------- Mapa ---------- */
  var map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
    minZoom: cfg.map.minZoom,
    maxZoom: cfg.map.maxZoom,
    zoomSnap: 0.5,
    maxBoundsViscosity: 1,
  });
  L.control.attribution({
    position: 'bottomright',
    prefix: '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>',
  }).addTo(map);
  L.control.scale({ position: 'bottomright', imperial: false, maxWidth: 90 }).addTo(map);

  // Vpravo hore: domov (celý les) a pod ním +/−
  var HomeControl = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      var bar = L.DomUtil.create('div', 'leaflet-bar tool-bar');
      var btn = L.DomUtil.create('button', 'tool-bar__btn', bar);
      btn.type = 'button';
      btn.title = 'Celý les';
      btn.setAttribute('aria-label', 'Celý les');
      btn.innerHTML = icon('home');
      L.DomEvent.on(btn, 'click', goHome);
      L.DomEvent.disableClickPropagation(bar);
      return bar;
    },
  });
  new HomeControl().addTo(map);
  L.control.zoom({ position: 'topright', zoomInTitle: 'Přiblížit', zoomOutTitle: 'Oddálit' }).addTo(map);

  // Body sa pri malom priblížení skrývajú (prekrývali by sa)
  map.on('zoomend', function () {
    map.getContainer().classList.toggle('zoom-low', map.getZoom() < 15);
  });

  /* ---------- Viditeľná časť mapy (bez panelu a ovládacích prvkov) ---------- */
  function visibleRect() {
    var size = map.getSize();
    var r = { left: 0, top: 0, right: size.x - 60, bottom: size.y };
    r.top = switcher.offsetTop + switcher.offsetHeight + 8;
    if (mqMobile.matches) {
      r.right = size.x;
      r.bottom = size.y - peekHeight();
    } else if (!app.classList.contains('is-collapsed')) {
      r.left = panel.offsetLeft + panel.offsetWidth;
    }
    return r;
  }

  function viewPadding(extra) {
    var r = visibleRect();
    var s = map.getSize();
    var e = extra == null ? 20 : extra;
    return {
      paddingTopLeft: [r.left + e, r.top + e],
      paddingBottomRight: [s.x - r.right + e, s.y - r.bottom + e],
    };
  }

  // Stred mapy, ktorý nezakrýva panel (na mobile spodný list)
  function freeCenter() {
    var size = map.getSize();
    var left = 0;
    var bottom = size.y;
    if (mqMobile.matches) bottom = size.y - peekHeight();
    else if (!app.classList.contains('is-collapsed')) left = panel.offsetLeft + panel.offsetWidth;
    return L.point((left + size.x) / 2, bottom / 2);
  }

  /* ---------- Les musí ostať na dohľad ----------
     1. Oddialiť sa dá najviac o `zoomOut` úrovne od pohľadu na celý les (na veľkej obrazovke by sa
        inak les pri najmenšom zoome stratil), nikdy pod `minZoom`.
     2. Mapa sa dá posunúť len tak, aby les zasahoval do voľnej časti obrazovky aspoň o `keepVisible`
        (podiel kratšej strany). Hranice posunu závisia od zoomu, prepočítajú sa po zmene zoomu a veľkosti. */
  function updateMinZoom() {
    var r = visibleRect();
    var w = Math.max(80, r.right - r.left - 40);
    var h = Math.max(80, r.bottom - r.top - 40);
    var nw = map.project(viewBounds.getNorthWest(), 16);
    var se = map.project(viewBounds.getSouthEast(), 16);
    var fit = 16 + Math.log(Math.min(w / (se.x - nw.x), h / (se.y - nw.y))) / Math.LN2;
    var min = Math.max(cfg.map.minZoom, Math.floor((fit - (cfg.map.zoomOut || 2)) * 2) / 2);
    if (min !== map.getMinZoom()) map.setMinZoom(min);
  }

  function keepPx() {
    var r = visibleRect();
    return Math.max(40, Math.min(r.right - r.left, r.bottom - r.top) * (cfg.map.keepVisible || 0.2));
  }

  var forestBounds = viewBounds;
  function updateMaxBounds() {
    var z = map.getZoom();
    if (z == null || isNaN(z)) return;
    var size = map.getSize();
    var r = visibleRect();
    var nw = map.project(forestBounds.getNorthWest(), z);
    var se = map.project(forestBounds.getSouthEast(), z);
    var keep = keepPx();
    var mx = Math.min(keep, (se.x - nw.x) / 2);
    var my = Math.min(keep, (se.y - nw.y) / 2);
    var p0 = L.point(nw.x - r.right + mx, nw.y - r.bottom + my);
    var p1 = L.point(se.x + size.x - r.left - mx, se.y + size.y - r.top - my);
    map.setMaxBounds(L.latLngBounds(map.unproject(p0, z), map.unproject(p1, z)));
  }
  map.on('zoomend', updateMaxBounds);

  /* Obdĺžnik lesa nestačí (v jeho rohoch les nie je), preto sa po každom pohybe kontroluje aj
     samotný obrys: ak nezasahuje dosť hlboko do voľnej časti obrazovky, mapa sa posunie
     o najkratší kus späť k lesu. */
  var forestRing = null;
  fetchJson(cfg.map.forest).then(function (data) {
    forestRing = data.features[0].geometry.coordinates[0].map(function (c) { return L.latLng(c[1], c[0]); });
    keepForestInView();
  }).catch(function () { forestRing = null; });

  function keepForestInView() {
    // Počas animácie (prelet, posun späť do hraníc) sa kontroluje až na jej konci
    if (!forestRing || map._animatingZoom || (map._panAnim && map._panAnim._inProgress)) return;
    var r = visibleRect();
    var k = keepPx();
    var inner = L.bounds([r.left + k, r.top + k], [r.right - k, r.bottom - k]);
    var pts = forestRing.map(function (ll) { return map.latLngToContainerPoint(ll); });
    var i, a, b;
    for (i = 0; i < pts.length - 1; i++) {
      if (L.LineUtil.clipSegment(pts[i], pts[i + 1], inner, false, false)) return;
    }
    if (pointInRing(inner.getCenter(), pts)) return;
    // Najbližší bod obrysu k voľnej časti: koniec hrany alebo priemet rohu obdĺžnika na hranu
    var corners = [inner.min, inner.max, L.point(inner.min.x, inner.max.y), L.point(inner.max.x, inner.min.y)];
    var best = null;
    var bestD = Infinity;
    var test = function (p) {
      var d = p.distanceTo(clampPoint(p, inner));
      if (d < bestD) { bestD = d; best = p; }
    };
    for (i = 0; i < pts.length - 1; i++) {
      a = pts[i];
      b = pts[i + 1];
      test(a);
      corners.forEach(function (c) { test(L.LineUtil.closestPointOnSegment(c, a, b)); });
    }
    if (!best || bestD < 1) return;
    map.panBy(best.subtract(clampPoint(best, inner)), { duration: reduceMotion ? 0 : 0.35 });
  }
  map.on('moveend', keepForestInView);

  function clampPoint(p, bounds) {
    return L.point(Math.max(bounds.min.x, Math.min(bounds.max.x, p.x)), Math.max(bounds.min.y, Math.min(bounds.max.y, p.y)));
  }

  function pointInRing(p, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var a = ring[i];
      var b = ring[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }

  function updatePopupPadding() {
    var r = visibleRect();
    var s = map.getSize();
    L.Popup.prototype.options.autoPanPaddingTopLeft = L.point(r.left + 12, r.top + 4);
    L.Popup.prototype.options.autoPanPaddingBottomRight = L.point(s.x - r.right + 12, s.y - r.bottom + 12);
  }

  /* ---------- Podkladové mapy a režimy (Ortofoto / Mapa / Porovnat) ---------- */
  var bases = {};
  Object.keys(cfg.baseLayers).forEach(function (id) {
    var def = cfg.baseLayers[id];
    bases[id] = L.tileLayer(def.url, L.extend({ maxZoom: cfg.map.maxZoom }, def.options));
  });
  var activeBase = null;
  var mode = null;

  function setBase(id) {
    if (activeBase === id) return;
    var prev = activeBase ? bases[activeBase] : null;
    var next = bases[id];
    next.addTo(map);
    activeBase = id;
    if (prev) {
      // nové dlaždice sa prelínajú cez staré, staré zmiznú po načítaní
      var done = function () { if (activeBase !== id || !map.hasLayer(prev)) return; map.removeLayer(prev); };
      next.once('load', done);
      setTimeout(done, 1500);
    }
  }

  function setMode(m) {
    if (mode === m) return;
    mode = m;
    setBase(m === 'mapa' ? 'mapa' : 'ortofoto');
    if (m === 'porovnat') compare.enable(); else compare.disable();
    Array.prototype.forEach.call(switcher.querySelectorAll('[data-mode]'), function (b) {
      b.setAttribute('aria-checked', b.getAttribute('data-mode') === m ? 'true' : 'false');
    });
    moveThumb();
  }

  function moveThumb() {
    var active = switcher.querySelector('[aria-checked="true"]');
    var thumb = switcher.querySelector('.switcher__thumb');
    if (!active) return;
    thumb.style.width = active.offsetWidth + 'px';
    thumb.style.transform = 'translateX(' + active.offsetLeft + 'px)';
  }

  switcher.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-mode]');
    if (btn) setMode(btn.getAttribute('data-mode'));
  });
  switcher.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    var btns = Array.prototype.slice.call(switcher.querySelectorAll('[data-mode]'));
    var i = btns.indexOf(switcher.querySelector('[aria-checked="true"]'));
    var n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length];
    setMode(n.getAttribute('data-mode'));
    n.focus();
    e.preventDefault();
  });

  /* ---------- Línie a plochy ---------- */
  var overlays = {};
  var overlayDefs = {};
  var overlayLoaded = [];
  var fadeTimers = {};

  cfg.overlays.forEach(function (def) {
    overlayDefs[def.id] = def;
    var paneName = 'pane-' + def.id;
    var pane = map.createPane(paneName);
    pane.style.zIndex = def.zIndex || 400;
    pane.classList.add('fade-pane');
    var styles = Array.isArray(def.style) ? def.style : [def.style || {}];
    var group = L.featureGroup([], { attribution: def.attribution });
    var parts = styles.map(function (style, i) {
      var top = i === styles.length - 1;
      return L.geoJSON(null, {
        pane: paneName,
        interactive: top,
        style: function () { return style; },
        onEachFeature: top && def.popup ? function (f, lyr) {
          lyr.bindPopup(cardHtml(def.popup), popupOptions('line'));
        } : null,
      }).addTo(group);
    });
    overlayLoaded.push(fetchJson(def.url).then(function (data) {
      parts.forEach(function (p) { p.addData(data); });
    }).catch(function (err) {
      console.error('Vrstvu se nepodařilo načíst:', def.url, err);
      toast('Vrstvu „' + def.name + '“ se nepodařilo načíst.');
    }));
    overlays[def.id] = group;
  });

  function setOverlay(id, on) {
    var layer = overlays[id];
    if (!layer) return;
    var pane = map.getPane('pane-' + id);
    clearTimeout(fadeTimers[id]);
    if (on) {
      if (!map.hasLayer(layer)) {
        pane.style.opacity = 0;
        layer.addTo(map);
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { pane.style.opacity = 1; });
      });
    } else if (map.hasLayer(layer)) {
      pane.style.opacity = 0;
      fadeTimers[id] = setTimeout(function () { map.removeLayer(layer); }, 350);
    }
    var input = document.querySelector('input[data-overlay="' + id + '"]');
    if (input) {
      input.checked = on;
      input.closest('.legend-row').classList.toggle('is-off', !on);
    }
  }

  function isOverlayOn(id) {
    var input = document.querySelector('input[data-overlay="' + id + '"]');
    return input ? input.checked : map.hasLayer(overlays[id]);
  }

  // Zobrazenie vrstvy z časovej osi alebo galérie: zapnúť, priblížiť a krátko zablikať
  function showOverlay(id) {
    var def = overlayDefs[id];
    if (!def) return;
    var wasOn = isOverlayOn(id);
    revealData();
    setOverlay(id, true);
    if (mqMobile.matches) setSheet(false);
    Promise.all(overlayLoaded).then(function () {
      var b = overlays[id].getBounds();
      // rozliv siaha ďaleko za les, preto sa ukáže les s okolím
      if (!b.isValid() || !viewBounds.pad(0.5).contains(b)) b = viewBounds;
      map.flyToBounds(b, L.extend(viewPadding(), { duration: reduceMotion ? 0 : 0.9, maxZoom: 18 }));
      var pane = map.getPane('pane-' + id);
      pane.classList.remove('is-flash');
      setTimeout(function () { pane.classList.add('is-flash'); }, reduceMotion ? 0 : 950);
      setTimeout(function () { pane.classList.remove('is-flash'); }, 3400);
    });
    if (!wasOn) toast('Zapnuta vrstva „' + def.name + '“');
  }

  /* ---------- Body (vlastný zber) ---------- */
  var poiLayer = L.featureGroup();
  var poi = {};          // id -> { marker, popup, typ, ... }
  var poiByType = {};    // typ -> [id]
  var groups = {};
  cfg.poi.groups.forEach(function (g) { groups[g.id] = g; });
  var activeId = null;

  var poiLoaded = fetchJson(cfg.poi.url).then(function (data) {
    data.features.forEach(function (f, i) {
      var p = f.properties || {};
      var cat = cfg.poi.categories[p.typ];
      if (!cat || !f.geometry) return;
      var g = groups[cat.group];
      var id = f.id || p.id || 'bod-' + i;
      var latlng = L.latLng(f.geometry.coordinates[1], f.geometry.coordinates[0]);
      var name = p.nazev || cat.label;
      var marker = L.marker(latlng, {
        icon: L.divIcon({
          className: 'poi-marker',
          html: '<span class="mk-wrap" style="--d:' + (i * 90) + 'ms">' + symHtml(cat, g) + '</span>',
          iconSize: [34, 34],
          iconAnchor: [17, 17],
        }),
        keyboard: true,
        riseOnHover: true,
        zIndexOffset: g.shape === 'circle' ? 200 : 0,
      });
      marker.on('add', function () {
        var el = marker.getElement();
        el.setAttribute('aria-label', name);
        el.setAttribute('role', 'button');
        if (activeId === id) el.classList.add('is-active');
      });
      marker.on('click', function () { openPoi(id); });
      if (canHover) {
        marker.bindTooltip(name, { direction: 'top', offset: [0, -16], className: 'poi-tip', opacity: 1 });
      }
      var foto = [].concat(p.foto || [])[0];
      var popup = L.popup(popupOptions(foto ? 'photo' : 'poi')).setContent(cardHtml({
        title: name, text: p.popis, cat: cat, group: g, photo: foto,
      }));
      poi[id] = { id: id, marker: marker, popup: popup, latlng: latlng, typ: p.typ, name: name };
      (poiByType[p.typ] = poiByType[p.typ] || []).push(id);
      marker.addTo(poiLayer);
    });
  }).catch(function (err) {
    console.error('Body se nepodařilo načíst:', err);
    toast('Body se nepodařilo načíst.');
  });

  function openPoi(id) {
    revealData();
    poiLoaded.then(function () {
      var item = poi[id];
      if (!item) return;
      if (mqMobile.matches) setSheet(false);
      item.marker.closeTooltip();
      setActive(id);
      map.closePopup();
      flyToPoint(item.latlng, Math.max(map.getZoom(), 18), function () {
        if (activeId === id) item.popup.setLatLng(item.latlng).openOn(map);
      });
    });
  }

  function setActive(id) {
    if (activeId && poi[activeId]) {
      var prev = poi[activeId].marker.getElement();
      if (prev) prev.classList.remove('is-active');
    }
    activeId = id;
    Array.prototype.forEach.call(document.querySelectorAll('.legend-row[data-typ]'), function (row) {
      row.classList.toggle('is-active', !!id && row.getAttribute('data-typ') === poi[id].typ);
    });
    if (id) {
      var el = poi[id].marker.getElement();
      if (el) el.classList.add('is-active');
    }
  }

  map.on('popupclose', function (e) {
    if (activeId && poi[activeId] && poi[activeId].popup === e.popup) setActive(null);
  });

  function pulseType(typ, on) {
    (poiByType[typ] || []).forEach(function (id) {
      var el = poi[id].marker.getElement();
      if (el) el.classList.toggle('is-pulse', on);
    });
  }

  // Prelet na bod tak, aby bod bol v strede voľnej časti mapy (popup sa otvorí nad ním)
  function flyToPoint(latlng, zoom, done) {
    var size = map.getSize();
    var offset = freeCenter().subtract(size.divideBy(2));
    var center = map.unproject(map.project(latlng, zoom).subtract(offset), zoom);
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      if (done) done();
    };
    if (reduceMotion) {
      map.setView(center, zoom, { animate: false });
      finish();
      return;
    }
    map.once('moveend', finish);
    map.flyTo(center, zoom, { duration: 0.9 });
    setTimeout(finish, 1500);
  }

  /* ---------- Naše ortofoto (vždy navrchu) a porovnanie s ČÚZK (posuvník) ---------- */
  var compare = (function () {
    var pane = map.createPane('orthoPane');
    pane.style.zIndex = 250;
    var index = null;
    var indexReady = fetchJson(cfg.ortho.index).then(function (data) {
      index = new Set();
      Object.keys(data).forEach(function (z) {
        Object.keys(data[z]).forEach(function (x) {
          data[z][x].forEach(function (r) {
            for (var y = r[0]; y <= r[1]; y++) index.add(z + '/' + x + '/' + y);
          });
        });
      });
    }).catch(function () { index = null; });

    // Dlaždice mimo zoznamu sa nepýtajú (prázdny obrázok namiesto chyby 404)
    var OrthoLayer = L.TileLayer.extend({
      getTileUrl: function (c) {
        if (index && !index.has(c.z + '/' + c.x + '/' + c.y)) return EMPTY_TILE;
        return L.TileLayer.prototype.getTileUrl.call(this, c);
      },
    });
    var layer = new OrthoLayer(cfg.ortho.url, L.extend({
      pane: 'orthoPane',
      bounds: orthoBounds,
      maxZoom: cfg.map.maxZoom,
    }, cfg.ortho.options));
    // dlaždice sa začnú pýtať až keď je známy zoznam existujúcich
    indexReady.then(function () { layer.addTo(map); });

    var mapEl = map.getContainer();
    var ui = L.DomUtil.create('div', 'compare', mapEl);
    ui.innerHTML = '<div class="compare__line">' +
      '<span class="compare__tag compare__tag--left">' + esc(cfg.ortho.labelLeft) + '</span>' +
      '<span class="compare__tag compare__tag--right">' + esc(cfg.ortho.labelRight) + '</span>' +
      '<button type="button" class="compare__handle" role="slider" aria-label="Posuvník porovnání ortofot" ' +
      'aria-valuemin="0" aria-valuemax="100">' + icon('drag') + '</button></div>';
    var line = ui.querySelector('.compare__line');
    var handle = ui.querySelector('.compare__handle');
    var tagLeft = ui.querySelector('.compare__tag--left');
    var tagRight = ui.querySelector('.compare__tag--right');
    L.DomEvent.disableClickPropagation(ui);
    L.DomEvent.disableScrollPropagation(ui);

    var active = false;
    var x = 0;
    var raf = null;

    function clampX(v) {
      var r = visibleRect();
      return Math.max(r.left + 24, Math.min(map.getSize().x - 24, v));
    }

    function update() {
      if (!active) {
        pane.style.clip = '';
        return;
      }
      var size = map.getSize();
      var nw = map.containerPointToLayerPoint([0, 0]);
      var se = map.containerPointToLayerPoint(size);
      var cut = map.containerPointToLayerPoint([x, 0]).x;
      // vľavo ortofoto ČÚZK, vpravo naše ortofoto z dronu
      pane.style.clip = 'rect(' + nw.y + 'px, ' + se.x + 'px, ' + se.y + 'px, ' + cut + 'px)';
      line.style.transform = 'translateX(' + x + 'px)';
      var r = visibleRect();
      handle.setAttribute('aria-valuenow', Math.round(100 * (x - r.left) / Math.max(1, size.x - r.left)));
      ui.classList.toggle('hide-left', x - r.left < tagLeft.offsetWidth + 24);
      ui.classList.toggle('hide-right', size.x - x < tagRight.offsetWidth + 24);
    }

    function setX(v) {
      x = clampX(v);
      update();
    }

    function animateTo(to) {
      cancelAnimationFrame(raf);
      var from = x;
      var t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 900);
        var e = 1 - Math.pow(1 - k, 3);
        setX(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }

    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      cancelAnimationFrame(raf);
      handle.setPointerCapture(e.pointerId);
      map.dragging.disable();
      ui.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', function (e) {
      if (!handle.hasPointerCapture(e.pointerId)) return;
      setX(e.clientX - mapEl.getBoundingClientRect().left);
    });
    var endDrag = function (e) {
      if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      map.dragging.enable();
      ui.classList.remove('is-dragging');
    };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    handle.addEventListener('keydown', function (e) {
      var step = (e.shiftKey ? 0.1 : 0.03) * map.getSize().x;
      if (e.key === 'ArrowLeft') { setX(x - step); e.preventDefault(); }
      if (e.key === 'ArrowRight') { setX(x + step); e.preventDefault(); }
    });

    map.on('move zoom zoomend resize viewreset', update);

    return {
      get active() { return active; },
      update: function () { if (active) setX(x); },
      enable: function () {
        if (active) return;
        active = true;
        revealData();
        map.closePopup();
        ui.classList.add('is-on');
        if (!map.getBounds().intersects(orthoBounds) || map.getZoom() < 15) {
          map.flyToBounds(viewBounds, L.extend(viewPadding(), { duration: reduceMotion ? 0 : 0.8 }));
        }
        var r = visibleRect();
        var target = (r.left + r.right) / 2;
        if (reduceMotion) {
          setX(target);
        } else {
          // ortofoto ČÚZK sa vysunie zľava až po stred
          x = clampX(r.left);
          update();
          setTimeout(function () { animateTo(target); }, 150);
        }
      },
      disable: function () {
        if (!active) return;
        active = false;
        cancelAnimationFrame(raf);
        ui.classList.remove('is-on');
        update();
      },
    };
  })();

  /* ---------- Panel: legenda, časová os, fotky, autori ---------- */
  // Legenda: body (odkazy na mapu) a vrstvy (prepínače)
  var legend = document.getElementById('legend');
  cfg.poi.groups.forEach(function (g) {
    var list = legendGroup(g.name);
    Object.keys(cfg.poi.categories).forEach(function (typ) {
      var cat = cfg.poi.categories[typ];
      if (cat.group !== g.id) return;
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'legend-row';
      btn.setAttribute('data-typ', typ);
      btn.innerHTML = symHtml(cat, g) +
        '<span class="legend-row__text">' + esc(cat.label) + '</span>' +
        '<span class="legend-row__count" hidden></span>' +
        '<svg class="legend-row__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
      btn.addEventListener('mouseenter', function () { pulseType(typ, true); });
      btn.addEventListener('mouseleave', function () { pulseType(typ, false); });
      btn.addEventListener('click', function () {
        var ids = poiByType[typ] || [];
        if (ids.length === 1) return openPoi(ids[0]);
        if (!ids.length) return;
        revealData();
        if (mqMobile.matches) setSheet(false);
        map.closePopup();
        var b = L.latLngBounds(ids.map(function (id) { return poi[id].latlng; }));
        map.flyToBounds(b, L.extend(viewPadding(60), { maxZoom: 18, duration: reduceMotion ? 0 : 0.9 }));
        pulseType(typ, true);
        setTimeout(function () { pulseType(typ, false); }, 3000);
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  });
  poiLoaded.then(function () {
    Object.keys(poiByType).forEach(function (typ) {
      var n = poiByType[typ].length;
      var row = legend.querySelector('.legend-row[data-typ="' + typ + '"]');
      if (!row || n < 2) return;
      var cat = cfg.poi.categories[typ];
      row.querySelector('.legend-row__text').textContent = cat.plural || cat.label;
      var c = row.querySelector('.legend-row__count');
      c.textContent = n;
      c.hidden = false;
    });
  });

  var overlayGroups = {};
  cfg.overlays.forEach(function (def) {
    var list = overlayGroups[def.group] || (overlayGroups[def.group] = legendGroup(def.group));
    var li = document.createElement('li');
    var row = document.createElement('label');
    row.className = 'legend-row';
    row.innerHTML = '<span class="swatch swatch--' + esc(def.legend) + '" aria-hidden="true"></span>' +
      '<span class="legend-row__text">' + esc(def.name) + (def.note ? '<small>' + esc(def.note) + '</small>' : '') + '</span>' +
      '<input type="checkbox" class="switch" role="switch" data-overlay="' + esc(def.id) + '">';
    row.querySelector('input').addEventListener('change', function (e) {
      revealData();
      setOverlay(def.id, e.target.checked);
    });
    li.appendChild(row);
    list.appendChild(li);
  });

  function legendGroup(name) {
    var wrap = document.createElement('div');
    wrap.className = 'legend-group';
    wrap.innerHTML = '<h3 class="legend-group__title">' + esc(name) + '</h3><ul class="legend-list"></ul>';
    legend.appendChild(wrap);
    return wrap.querySelector('ul');
  }

  // Časová os
  var timeline = document.getElementById('timeline');
  var prevYear = null;
  (cfg.timeline || []).forEach(function (item) {
    var linked = item.misto || item.vrstva || item.porovnat;
    var li = document.createElement('li');
    li.className = 'tl' + (item.budoucnost ? ' tl--future' : '') + (item.rok === prevYear ? ' tl--same' : '') +
      (linked ? ' tl--linked' : '');
    li.style.setProperty('--i', timeline.children.length);
    li.innerHTML = '<span class="tl__year">' + esc(item.rok) + '</span><span class="tl__dot" aria-hidden="true"></span>' +
      '<div class="tl__body"><p class="tl__text">' + esc(item.text) + '</p></div>';
    if (linked) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.innerHTML = icon(item.porovnat ? 'compare' : item.misto ? 'pin' : 'layers') + esc(item.akce || 'Na mapě');
      btn.addEventListener('click', function () {
        if (item.misto) return openPoi(item.misto);
        if (item.porovnat) {
          if (mqMobile.matches) setSheet(false);
          return setMode('porovnat');
        }
        showOverlay(item.vrstva);
      });
      li.querySelector('.tl__body').appendChild(btn);
    }
    timeline.appendChild(li);
    prevYear = item.rok;
  });

  // Fotky
  var gallery = document.getElementById('gallery');
  var galleryItems = (cfg.gallery || []).map(function (g) {
    return { src: 'img/foto/' + g.foto, thumb: 'img/foto/nahled/' + g.foto, caption: g.popis, misto: g.misto, vrstva: g.vrstva };
  });
  galleryItems.forEach(function (item, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery__item';
    btn.style.setProperty('--i', i);
    btn.setAttribute('aria-label', 'Zvětšit fotografii: ' + item.caption);
    btn.innerHTML = '<img src="' + esc(item.thumb) + '" srcset="' + esc(item.thumb) + ' 480w, ' + esc(item.src) + ' 1600w" ' +
      'sizes="' + (i === 0 ? '320px' : '160px') + '" alt="" loading="lazy">' +
      '<span class="gallery__cap">' + esc(item.caption) + '</span>';
    btn.addEventListener('click', function () { lightbox.open(galleryItems, i); });
    gallery.appendChild(btn);
  });

  // Fotka v popupe otvorí lightbox
  map.getContainer().addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.card__media') : null;
    if (!btn) return;
    var f = btn.getAttribute('data-photo');
    lightbox.open([{ src: 'img/foto/' + f, caption: btn.getAttribute('data-caption') }], 0);
  });

  // Autori a zdroje
  var team = document.getElementById('team');
  (cfg.team || []).forEach(function (name, i) {
    var li = document.createElement('li');
    li.style.setProperty('--i', i);
    li.textContent = name;
    team.appendChild(li);
  });
  var sources = document.getElementById('sources');
  (cfg.sources || []).forEach(function (s) {
    var li = document.createElement('li');
    var name = s.url
      ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener"><strong>' + esc(s.name) + '</strong></a>'
      : '<strong>' + esc(s.name) + '</strong>';
    li.innerHTML = name + (s.detail ? ' – ' + esc(s.detail) : '');
    sources.appendChild(li);
  });

  // Historie, Fotky a Autoři sú zbalené, rozbalia sa kliknutím na nadpis
  Array.prototype.forEach.call(document.querySelectorAll('.fold'), function (sec) {
    var btn = sec.querySelector('.fold__btn');
    var body = sec.querySelector('.fold__body');
    var timer = null;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      sec.classList.toggle('is-open', open);
      if (open) body.removeAttribute('inert');
      else body.setAttribute('inert', '');
      clearTimeout(timer);
      if (!open) return;
      // po rozbalení dorolovať, aby bol obsah vidno (nadpis ostane hore)
      timer = setTimeout(function () {
        var box = panelScroll.getBoundingClientRect();
        var r = sec.getBoundingClientRect();
        var over = r.bottom - box.bottom + 12;
        if (over > 0) panelScroll.scrollBy({ top: Math.min(over, r.top - box.top - 4), behavior: reduceMotion ? 'auto' : 'smooth' });
      }, reduceMotion ? 0 : 430);
    });
  });

  /* ---------- Lightbox ---------- */
  var lightbox = (function () {
    var el = document.getElementById('lightbox');
    var img = el.querySelector('.lightbox__img');
    var text = el.querySelector('.lightbox__text');
    var mapBtn = el.querySelector('.lightbox__map');
    var prev = el.querySelector('.lightbox__nav--prev');
    var next = el.querySelector('.lightbox__nav--next');
    var closeBtn = el.querySelector('.lightbox__close');
    var items = [];
    var index = 0;
    var lastFocus = null;
    var touchX = null;

    function show(i) {
      index = (i + items.length) % items.length;
      var it = items[index];
      img.classList.remove('is-in');
      void img.offsetWidth;
      img.classList.add('is-in');
      img.src = it.src;
      img.alt = it.caption || '';
      text.innerHTML = esc(it.caption || '') +
        (items.length > 1 ? '<span class="lightbox__count">' + (index + 1) + ' / ' + items.length + '</span>' : '');
      mapBtn.hidden = !(it.misto || it.vrstva);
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
    mapBtn.addEventListener('click', function () {
      var it = items[index];
      close();
      if (it.misto) openPoi(it.misto);
      else if (it.vrstva) showOverlay(it.vrstva);
    });
    el.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (touchX == null || items.length < 2) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });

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

  /* ---------- Panel: zbalenie na počítači, spodný list na mobile ---------- */
  var collapseBtn = document.getElementById('panel-collapse');
  var openBtn = document.getElementById('panel-open');
  var grip = document.getElementById('panel-grip');
  var head = document.getElementById('panel-head');
  var sheetOpen = false;

  collapseBtn.addEventListener('click', function () { setCollapsed(true); });
  openBtn.addEventListener('click', function () { setCollapsed(false); });

  function setCollapsed(c) {
    app.classList.toggle('is-collapsed', c);
    openBtn.hidden = !c;
    if (!c) collapseBtn.focus();
    else openBtn.focus();
    afterLayout();
  }

  function peekHeight() {
    if (!mqMobile.matches) return 0;
    return parseFloat(app.style.getPropertyValue('--peek')) || 200;
  }

  function measurePeek() {
    if (!mqMobile.matches) return;
    var h = head.offsetTop + head.offsetHeight + 14;
    app.style.setProperty('--peek', Math.round(h) + 'px');
  }

  function setSheet(open) {
    if (!mqMobile.matches) return;
    sheetOpen = open;
    app.classList.toggle('sheet-open', open);
    grip.setAttribute('aria-expanded', open ? 'true' : 'false');
    grip.setAttribute('aria-label', open ? 'Sbalit panel' : 'Rozbalit panel');
    if (!open) panelScroll.scrollTop = 0;
  }

  var drag = null;
  [grip, head].forEach(function (handleEl) {
    handleEl.addEventListener('pointerdown', function (e) {
      if (!mqMobile.matches || e.button > 0) return;
      if (e.target.closest('button') && handleEl !== grip) return;
      drag = { el: handleEl, id: e.pointerId, y0: e.clientY, t0: Date.now(), moved: false,
        base: sheetOpen ? 0 : panel.offsetHeight - peekHeight() };
      handleEl.setPointerCapture(e.pointerId);
    });
    handleEl.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dy) < 6) return;
      drag.moved = true;
      app.classList.add('is-dragging');
      var max = panel.offsetHeight - peekHeight();
      panel.style.transform = 'translateY(' + Math.max(0, Math.min(max, drag.base + dy)) + 'px)';
    });
    var end = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dy = e.clientY - drag.y0;
      var v = dy / Math.max(1, Date.now() - drag.t0);
      var max = panel.offsetHeight - peekHeight();
      var moved = drag.moved;
      var y = drag.base + dy;
      drag = null;
      app.classList.remove('is-dragging');
      panel.style.transform = '';
      if (!moved) return setSheet(!sheetOpen);
      setSheet(v < -0.35 || (v <= 0.35 && y < max / 2));
    };
    handleEl.addEventListener('pointerup', end);
    handleEl.addEventListener('pointercancel', end);
  });
  grip.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      setSheet(!sheetOpen);
      e.preventDefault();
    }
  });

  function afterLayout() {
    measurePeek();
    updatePopupPadding();
    moveThumb();
    setTimeout(function () {
      map.invalidateSize();
      compare.update();
      updatePopupPadding();
      updateMinZoom();
      updateMaxBounds();
      keepForestInView();
    }, 460);
  }

  var onMqChange = function () {
    app.classList.remove('sheet-open', 'is-collapsed');
    openBtn.hidden = true;
    sheetOpen = false;
    if (!mqMobile.matches) app.style.removeProperty('--peek');
    afterLayout();
  };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMqChange);
  else mqMobile.addListener(onMqChange);
  window.addEventListener('resize', function () {
    measurePeek();
    moveThumb();
    updatePopupPadding();
  });
  map.on('resize', function () {
    updateMinZoom();
    updateMaxBounds();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { measurePeek(); moveThumb(); });
  }

  /* ---------- Úvod: prelet nad les, potom sa objavia vrstvy a body ---------- */
  var dataShown = false;
  function revealData() {
    if (dataShown) return;
    dataShown = true;
    cfg.overlays.forEach(function (def) { setOverlay(def.id, !!def.visible); });
    poiLayer.addTo(map);
  }

  function goHome() {
    map.flyToBounds(viewBounds, L.extend(viewPadding(), { duration: reduceMotion ? 0 : 1 }));
  }

  measurePeek();
  updatePopupPadding();
  updateMinZoom();
  setMode('ortofoto');

  if (reduceMotion) {
    map.fitBounds(viewBounds, viewPadding());
    updateMaxBounds();
    revealData();
  } else {
    map.setView(viewBounds.getCenter(), map.getMinZoom(), { animate: false });
    updateMaxBounds();
    var started = false;
    var go = function () {
      if (started) return;
      started = true;
      map.once('moveend', revealData);
      map.flyToBounds(viewBounds, L.extend(viewPadding(), { duration: 2.2 }));
      setTimeout(revealData, 3000);
    };
    bases.ortofoto.once('load', function () { setTimeout(go, 300); });
    setTimeout(go, 1600);
  }
  map.getContainer().classList.toggle('zoom-low', map.getZoom() < 15);

  /* ---------- Pomocné funkcie ---------- */
  function cardHtml(o) {
    var h = '<article class="card">';
    if (o.photo) {
      h += '<button type="button" class="card__media" data-photo="' + esc(o.photo) + '" data-caption="' + esc(o.title) +
        '" aria-label="Zvětšit fotografii"><img src="img/foto/nahled/' + esc(o.photo) + '" srcset="img/foto/nahled/' +
        esc(o.photo) + ' 480w, img/foto/' + esc(o.photo) + ' 1600w" sizes="290px" alt=""></button>';
    }
    h += '<div class="card__body">';
    if (o.group) h += '<p class="card__kicker">' + symHtml(o.cat, o.group, 'xs') + esc(o.group.kicker || o.group.name) + '</p>';
    if (o.title) h += '<h3 class="card__title">' + esc(o.title) + '</h3>';
    if (o.text) h += '<p class="card__text">' + esc(o.text) + '</p>';
    if (o.source) h += '<p class="card__source">Zdroj: ' + esc(o.source) + '</p>';
    return h + '</div></article>';
  }

  // kind: 'photo' = bod s fotkou, 'poi' = bod bez fotky, 'line' = línia alebo plocha
  function popupOptions(kind) {
    return {
      minWidth: kind === 'line' ? 260 : 290,
      maxWidth: kind === 'line' ? 260 : 290,
      offset: kind === 'line' ? [0, -2] : [0, -18],
      className: 'card-popup' + (kind === 'photo' ? ' card-popup--photo' : ''),
    };
  }

  function symHtml(cat, g, size) {
    var url = esc(cat.icon);
    return '<span class="mk mk--' + g.shape + (size ? ' mk--' + size : '') + '" aria-hidden="true">' +
      '<i class="mk__icon" style="-webkit-mask-image:url(' + url + ');mask-image:url(' + url + ')"></i></span>';
  }

  function fetchJson(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
      return r.json();
    });
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text) el.textContent = text;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 3200);
  }

  function icon(name) {
    var paths = {
      home: '<path d="M4 11 12 4.5 20 11"/><path d="M6.5 9.5V19h11V9.5"/>',
      compare: '<path d="M12 3v18"/><path d="m7 9-3 3 3 3M17 9l3 3-3 3"/>',
      drag: '<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>',
      pin: '<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
      layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
    };
    return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + paths[name] + '</svg>';
  }

  window.APP = { map: map, overlays: overlays, bases: bases, poi: poi, compare: compare, setMode: setMode, openPoi: openPoi };
})();
