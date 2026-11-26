/* Neura GrowTech · comportamenti del sito: tema, menu, splash, animazioni */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var root = document.documentElement;

  // tema chiaro / scuro
  var tt = document.getElementById('tt');
  if (tt) tt.addEventListener('click', function () {
    var t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t; store('ngt-theme', t);
  });

  // menu su telefono
  var mb = document.getElementById('mb'), mnav = document.getElementById('mnav');
  function setMenu(o) { if (!mnav) return; mnav.classList.toggle('open', o); if (mb) mb.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  if (mb && mnav) {
    mb.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  // menu pieno dopo lo scorrimento, leggero zoom della foto d'apertura
  var nav = document.getElementById('nav'), hero = document.querySelector('.hero'), ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (hero && !reduce) hero.style.setProperty('--p', Math.min(1, y / Math.max(1, hero.offsetHeight)).toFixed(3));
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();

  // splash con il logo: solo alla prima visita della home, saltabile
  var sp = document.getElementById('splash');
  if (sp) {
    if (reduce || read('ngt-splash')) sp.remove();
    else {
      store('ngt-splash', '1');
      var close = function () { sp.classList.add('out'); setTimeout(function () { sp.remove(); }, 650); };
      sp.addEventListener('click', close);
      setTimeout(close, 1700);
    }
  }

  // apertura: NEX "analizza" la serra
  var boxes = document.querySelectorAll('.hero .box'), live = document.querySelector('.live');
  var delay = sp && sp.parentNode ? 1900 : 500;
  boxes.forEach(function (b, i) { setTimeout(function () { b.classList.add('on'); }, reduce ? 0 : delay + i * 380); });
  if (live) {
    setTimeout(function () { live.classList.add('on'); }, reduce ? 0 : delay + boxes.length * 380);
    var ec = document.getElementById('lv-ec'), ph = document.getElementById('lv-ph'), k = 0;
    if (ec && ph && !reduce) setInterval(function () {
      if (document.hidden) return; k++;
      ec.textContent = (1.8 + [0, .02, .01, -.01][k % 4]).toFixed(2).replace('.', ',') + ' mS/cm';
      ph.textContent = (5.9 + [0, .01, -.01, .02][k % 4]).toFixed(2).replace('.', ',');
    }, 2400);
  }

  // comparsa allo scorrimento e numeri che contano
  function count(el) {
    var to = +el.dataset.to, pre = el.dataset.pre || '', suf = el.dataset.suf || '%', t0 = null;
    if (reduce) { el.textContent = pre + to + suf; return; }
    function st(ts) { if (!t0) t0 = ts; var q = Math.min(1, (ts - t0) / 1300), e = 1 - Math.pow(1 - q, 3);
      el.textContent = pre + Math.round(to * e) + suf; if (q < 1) requestAnimationFrame(st); }
    requestAnimationFrame(st);
  }
  var els = document.querySelectorAll('.rv, [data-to], .steps');
  if ('IntersectionObserver' in window && !reduce) {
    document.querySelectorAll('.steps').forEach(function (s) { s.style.setProperty('--s', 0); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.classList.contains('rv')) el.classList.add('in');
        if (el.dataset.to) count(el);
        if (el.classList.contains('steps')) el.style.setProperty('--s', 1);
        io.unobserve(el);
      });
    }, { threshold: .25, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); if (el.dataset.to) el.textContent = (el.dataset.pre || '') + el.dataset.to + (el.dataset.suf || '%'); });
  }
})();
