/* GD AGROTECH · comportamento comum a todas as páginas */
(function () {
  'use strict';
  var WA = '5534992332660';

  /* Cabeçalho: fica sólido ao rolar; menu móvel */
  var header = document.querySelector('.site-header');
  if (header) {
    var solidAlways = header.hasAttribute('data-solid');
    var onScroll = function () {
      header.classList.toggle('is-solid', solidAlways || window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var btn = header.querySelector('.menu-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        var open = header.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      header.querySelectorAll('.nav a').forEach(function (a) {
        a.addEventListener('click', function () {
          header.classList.remove('is-open');
          btn.setAttribute('aria-expanded', 'false');
        });
      });
    }
  }

  /* Entrada suave dos blocos */
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Comparador antes/depois: um <input type=range> invisível cobre a imagem
     (arrastar com mouse, dedo ou setas do teclado) */
  document.querySelectorAll('.compare').forEach(function (box) {
    var range = box.querySelector('input[type=range]');
    if (!range) return;
    var set = function (v) { box.style.setProperty('--pos', v + '%'); };
    set(range.value);
    range.addEventListener('input', function () { set(range.value); });
  });

  /* Formulário → mensagem pronta no WhatsApp */
  document.querySelectorAll('form[data-whatsapp]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = new FormData(form);
      var linhas = ['Olá, GD Agrotech! Gostaria de um orçamento.'];
      var add = function (rot, k) { var v = (f.get(k) || '').toString().trim(); if (v) linhas.push(rot + ': ' + v); };
      add('Nome', 'nome');
      add('Serviço', 'servico');
      add('Cidade/UF', 'cidade');
      add('Área aproximada', 'area');
      add('Mensagem', 'mensagem');
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(linhas.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  });

  /* Foto e vídeo: o loop sem som de cada card só toca quando está visível
     (e não toca com "reduzir movimento"); o botão abre o filme completo numa janela */
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loops = Array.prototype.slice.call(document.querySelectorAll('video.media-loop'));
  var tocar = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var visiveis = [];
  if (!reduz && loops.length && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target, i = visiveis.indexOf(v);
        if (e.isIntersecting) { if (i < 0) visiveis.push(v); tocar(v); }
        else { if (i >= 0) visiveis.splice(i, 1); v.pause(); }
      });
    }, { threshold: 0.25 });
    loops.forEach(function (v) { vio.observe(v); });
  }
  var dlg = document.getElementById('video-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    var dv = dlg.querySelector('video');
    document.querySelectorAll('.media-play[data-video]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        loops.forEach(function (v) { v.pause(); });
        dv.poster = a.getAttribute('data-poster') || '';
        dv.src = a.getAttribute('data-video');
        dlg.setAttribute('aria-label', a.getAttribute('data-title') || 'Vídeo');
        dlg.showModal();
        tocar(dv);
      });
    });
    dlg.addEventListener('close', function () {
      dv.pause(); dv.removeAttribute('src'); dv.load();
      if (!reduz) visiveis.forEach(tocar);
    });
    dlg.querySelector('.video-dialog__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
  }

  /* Ano corrente no rodapé */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
