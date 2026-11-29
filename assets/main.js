/* Bela Clean House — interações (JS puro)
   - O tema inicial e a classe "js" vêm de um snippet inline no <head> (evita "flash").
   - Sem JS (ou se este arquivo falhar), o snippet remove a classe "js" e tudo fica visível.
   - Com prefers-reduced-motion: nada de parallax, lerp, barra animada nem magnético. */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-ready'); // sinaliza ao snippet do <head> que o JS carregou

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var KEY = 'bela-theme';

  /* ---------- Toggle de tema ---------- */
  var toggle = document.getElementById('theme-toggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (metaTheme) metaTheme.setAttribute('content', t === 'dark' ? '#101810' : '#FAF6EC');
    if (toggle) {
      toggle.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      toggle.setAttribute('aria-label', t === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    }
  }
  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* storage indisponível */ }
    });
  }
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) mq.addEventListener('change', function (e) {
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (err) { /* ignore */ }
    if (!saved) applyTheme(e.matches ? 'dark' : 'light');
  });

  /* ---------- Reveals escalonados (texto, cards e imagens) ---------- */
  var items = [].slice.call(document.querySelectorAll('.reveal, .media'));
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    [].slice.call(group.querySelectorAll(':scope > .reveal, :scope > .media')).forEach(function (el, i) {
      el.style.setProperty('--d', (i * 120) + 'ms');
    });
  });

  function showAll() { items.forEach(function (el) { el.classList.add('in'); }); }

  if (reduce.matches || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Motor de scroll (rAF + interpolação) ---------- */
  var bar = document.getElementById('progress');
  var header = document.querySelector('header');
  var leaves = [].slice.call(document.querySelectorAll('.leaf'));
  var links = [].slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var medias = [].slice.call(document.querySelectorAll('.media')).map(function (el) {
    return { el: el, img: el.querySelector('img'), top: 0, h: 0 };
  });

  var vh = window.innerHeight;
  var cur = window.pageYOffset;   // posição "suavizada"
  var running = false;

  function pageTop(el) { // ignora transforms (reveals) — usa offsetTop
    var t = 0;
    while (el) { t += el.offsetTop; el = el.offsetParent; }
    return t;
  }
  function measure() {
    vh = window.innerHeight;
    medias.forEach(function (m) { m.top = pageTop(m.el); m.h = m.el.offsetHeight; });
  }

  function renderStatic(y) { // parte que não depende de suavização
    if (header) header.classList.toggle('scrolled', y > 24);
    var line = y + vh * 0.35, idx = -1;
    sections.forEach(function (s, i) { if (s && pageTop(s) <= line) idx = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === idx); });
  }

  function renderMotion(y) {
    var max = root.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0) + ')';

    // Palmeiras: balanço contínuo em torno do canto onde nascem (sem deslocamento,
    // para nunca se soltarem da borda). Valor suavizado pelo lerp → sem trancos.
    var rot = (Math.sin(y / 620) * 4.5).toFixed(2) + 'deg';
    leaves.forEach(function (l, i) {
      l.style.setProperty('--rot', (i ? '-' : '') + rot);
    });

    // Parallax interno das fotos: a imagem desliza ≤ ~6% da altura do quadro
    var mid = y + vh / 2;
    medias.forEach(function (m) {
      if (!m.img) return;
      var p = (m.top + m.h / 2 - mid) / (vh / 2 + m.h / 2);
      if (p > 1.2 || p < -1.2) return; // fora da tela
      p = Math.max(-1, Math.min(1, p));
      m.img.style.setProperty('--my', (-p * m.h * 0.06).toFixed(1) + 'px');
    });
  }

  function frame() {
    var target = window.pageYOffset;
    if (reduce.matches) { cur = target; running = false; return; }
    cur += (target - cur) * 0.12;
    if (Math.abs(target - cur) < 0.2) cur = target;
    renderMotion(cur);
    if (cur !== target) { window.requestAnimationFrame(frame); }
    else { running = false; }
  }

  function kick() {
    renderStatic(window.pageYOffset);
    if (reduce.matches || running || document.hidden) return;
    running = true;
    window.requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', function () { measure(); kick(); }, { passive: true });
  window.addEventListener('load', function () { measure(); cur = window.pageYOffset; kick(); });

  if (reduce.addEventListener) reduce.addEventListener('change', function () {
    if (reduce.matches) {
      showAll();
      leaves.forEach(function (l) { l.style.removeProperty('--rot'); });
      medias.forEach(function (m) { if (m.img) m.img.style.removeProperty('--my'); });
      if (bar) bar.style.transform = 'scaleX(0)';
    } else { measure(); kick(); }
  });

  measure();
  renderStatic(window.pageYOffset);
  if (!reduce.matches) renderMotion(cur);

  /* ---------- Botões magnéticos (ponteiro fino, sem reduced-motion) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        if (reduce.matches) return;
        var r = b.getBoundingClientRect();
        b.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(1) + 'px');
        b.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 6).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () {
        b.style.removeProperty('--mx'); b.style.removeProperty('--my');
      });
    });
  }
})();
