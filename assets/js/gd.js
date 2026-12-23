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

  /* Ano corrente no rodapé */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
