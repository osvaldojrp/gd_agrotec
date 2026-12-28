/* Mapa comparativo com zoom: duas camadas de classes sobre a mesma imagem, separadas por uma divisória arrastável.
   Marcação: <div class="mapcmp" data-pasta="img/.../mapa/"> com .mapcmp__map, .mapcmp__divisor e .mapcmp__dica dentro,
   e botões [data-mapcmp-ir] (índice do detalhe ou "tudo") e [data-mapcmp-imagem] (só a imagem) em qualquer lugar.
   Coordenadas internas em metros a partir do canto superior esquerdo da imagem (sem coordenada real).
   Gestos: no computador, a roda só aproxima com Ctrl ou ⌘ (ou com a pinça do trackpad); no celular, um dedo rola a
   página e dois dedos movem e aproximam o mapa. */
(function () {
  'use strict';
  var box = document.querySelector('.mapcmp');
  if (!box || !window.L || !window.fetch) return;
  var pasta = box.getAttribute('data-pasta');
  var versao = box.getAttribute('data-versao');          // muda quando o mosaico é refeito (o servidor guarda as imagens por uma semana)
  var q = versao ? '?v=' + encodeURIComponent(versao) : '';
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  // só busca o índice e os blocos quando o mapa está perto de aparecer na tela
  var carregar = function () {
    fetch(pasta + 'indice.json' + q).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(iniciar).catch(function () { box.classList.add('is-erro'); });
  };
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (ents) {
      if (ents.some(function (e) { return e.isIntersecting; })) { obs.disconnect(); carregar(); }
    }, { rootMargin: '600px 0px' });
    obs.observe(box);
  } else carregar();

  function iniciar(ix) {
    var Z = ix.zmax, mpp = ix.m_por_px;
    var k = 1 / (mpp * Math.pow(2, Z));                 // no nível Z, 1 pixel da tela = 1 pixel da imagem
    var crs = L.extend({}, L.CRS.Simple, { transformation: new L.Transformation(k, 0, -k, 0) });
    var ll = function (x, y) { return L.latLng(-y, x); }; // metros (x para a direita, y para baixo)
    var caixa = function (c) { return L.latLngBounds(ll(c[0], c[3]), ll(c[2], c[1])); };
    var limites = L.latLngBounds(ll(0, ix.altura_px * mpp), ll(ix.largura_px * mpp, 0));
    var mun = caixa(ix.municipio_m);
    var el = box.querySelector('.mapcmp__map');

    var map = L.map(el, {
      crs: crs, zoomSnap: 0.25, zoomDelta: 0.5, wheelPxPerZoomLevel: 90, maxZoom: Z + 1.5,
      maxBounds: limites.pad(0.15), maxBoundsViscosity: 0.85, zoomControl: false, attributionControl: true,
      scrollWheelZoom: false, dragging: !toque, tap: false, inertia: true
    });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    map.attributionControl.addAttribution('Imagem CBERS-4A (INPE) · MapBiomas Coleção 11');
    map.fitBounds(mun, { padding: [16, 16], animate: false });
    map.setMinZoom(Math.max(0, map.getZoom() - 0.5));

    var conjuntos = {};
    Object.keys(ix.camadas).forEach(function (nome) {
      conjuntos[nome] = {};
      Object.keys(ix.camadas[nome]).forEach(function (z) {
        var s = {};
        ix.camadas[nome][z].forEach(function (t) { s[t] = 1; });
        conjuntos[nome][z] = s;
      });
    });

    var Camada = L.TileLayer.extend({
      createTile: function (c, feito) {
        var s = conjuntos[this.options.nome][c.z];
        if (!s || !s[c.x + '_' + c.y]) {                // bloco fora do município: não pede nada ao servidor
          var vazio = document.createElement('div');
          setTimeout(function () { feito(null, vazio); }, 0);
          return vazio;
        }
        return L.TileLayer.prototype.createTile.call(this, c, feito);
      },
      getTileUrl: function (c) { return pasta + this.options.nome + '/' + c.z + '/' + c.x + '_' + c.y + '.webp' + q; }
    });
    var opcoes = function (nome, pane) {
      return { nome: nome, pane: pane, tileSize: ix.bloco, minZoom: 0, maxNativeZoom: Z, maxZoom: Z + 1.5,
               bounds: limites, noWrap: true, keepBuffer: 3, updateWhenZooming: false };
    };
    map.createPane('nosso').style.zIndex = 250;
    map.createPane('mb').style.zIndex = 251;
    new Camada('', opcoes('base', 'tilePane')).addTo(map);
    new Camada('', opcoes('nosso', 'nosso')).addTo(map);
    new Camada('', opcoes('mb', 'mb')).addTo(map);
    var pN = map.getPane('nosso'), pM = map.getPane('mb');

    // detalhes sugeridos: quadros tracejados no mapa (some quando o mapa está perto)
    var quadros = L.layerGroup().addTo(map);
    (ix.detalhes || []).forEach(function (d, i) {
      L.rectangle(caixa(d.caixa_m), { color: '#EAF4E5', weight: 1.5, dashArray: '5 4', fill: true, fillOpacity: 0,
                                     interactive: true, className: 'mapcmp__quadro' })
        .on('click', function () { ir(i); }).bindTooltip(d.rotulo, { direction: 'top', className: 'mapcmp__tip' })
        .addTo(quadros);
    });
    var verQuadros = function () {
      if (map.getZoom() < 3) { if (!map.hasLayer(quadros)) quadros.addTo(map); }
      else if (map.hasLayer(quadros)) map.removeLayer(quadros);
    };
    map.on('zoomend', verQuadros);

    // escala e botões de zoom
    L.control.scale({ metric: true, imperial: false, position: 'bottomleft', maxWidth: 140 }).addTo(map);
    L.control.zoom({ position: 'bottomright', zoomInTitle: 'Aproximar', zoomOutTitle: 'Afastar' }).addTo(map);

    // divisória
    var pos = 0.5;
    var div = box.querySelector('.mapcmp__divisor');
    var cortar = function () {
      var t = map.getSize(), x = t.x * pos;
      var no = map.containerPointToLayerPoint([0, 0]), se = map.containerPointToLayerPoint(t);
      var cx = map.containerPointToLayerPoint([x, 0]).x;
      pN.style.clip = 'rect(' + no.y + 'px,' + cx + 'px,' + se.y + 'px,' + no.x + 'px)';
      pM.style.clip = 'rect(' + no.y + 'px,' + se.x + 'px,' + se.y + 'px,' + cx + 'px)';
      box.style.setProperty('--pos', (pos * 100) + '%');
      div.setAttribute('aria-valuenow', Math.round(pos * 100));
    };
    map.on('move zoom zoomend resize viewreset', cortar);
    cortar();
    var arrastando = false;
    var mover = function (ev) {
      var r = box.getBoundingClientRect();
      pos = Math.min(0.98, Math.max(0.02, (ev.clientX - r.left) / r.width));
      cortar();
    };
    div.addEventListener('pointerdown', function (ev) {
      arrastando = true;
      div.setPointerCapture(ev.pointerId);
      box.classList.add('is-arrastando');
      ev.preventDefault();
      ev.stopPropagation();
    });
    div.addEventListener('pointermove', function (ev) { if (arrastando) mover(ev); });
    var soltar = function () { arrastando = false; box.classList.remove('is-arrastando'); };
    div.addEventListener('pointerup', soltar);
    div.addEventListener('pointercancel', soltar);
    div.addEventListener('keydown', function (ev) {
      var d = ev.key === 'ArrowLeft' ? -0.04 : ev.key === 'ArrowRight' ? 0.04 : 0;
      if (!d) return;
      pos = Math.min(0.98, Math.max(0.02, pos + d));
      cortar();
      ev.preventDefault();
    });
    L.DomEvent.disableClickPropagation(div);
    L.DomEvent.disableScrollPropagation(div);

    // gestos que não prendem a página
    var dica = box.querySelector('.mapcmp__dica'), tDica;
    var mostrar = function (txt) {
      dica.textContent = txt;
      box.classList.add('is-dica');
      clearTimeout(tDica);
      tDica = setTimeout(function () { box.classList.remove('is-dica'); }, 1400);
    };
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    el.addEventListener('wheel', function (ev) {
      if (ev.ctrlKey || ev.metaKey) { map.scrollWheelZoom.enable(); box.classList.remove('is-dica'); }
      else { map.scrollWheelZoom.disable(); mostrar(mac ? 'Use ⌘ + rolagem ou a pinça para aproximar' : 'Use Ctrl + rolagem para aproximar'); }
    }, { capture: true, passive: true });
    if (toque) {
      el.addEventListener('touchmove', function (ev) {
        if (ev.touches.length === 1) mostrar('Use dois dedos para mover o mapa');
        else box.classList.remove('is-dica');
      }, { passive: true });
    }

    // detalhes, município inteiro e "só a imagem"
    function ir(i) {
      var b = i === 'tudo' ? mun : caixa(ix.detalhes[i].caixa_m);
      var op = { padding: [12, 12] };
      if (reduz) map.fitBounds(b, L.extend(op, { animate: false }));
      else map.flyToBounds(b, L.extend(op, { duration: 1.3 }));
    }
    document.querySelectorAll('[data-mapcmp-ir]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-mapcmp-ir');
        ir(v === 'tudo' ? 'tudo' : parseInt(v, 10));
      });
    });
    document.querySelectorAll('[data-mapcmp-imagem]').forEach(function (b) {
      b.addEventListener('click', function () {
        var on = box.classList.toggle('is-so-imagem');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    box.classList.add('is-pronto');
  }
})();
