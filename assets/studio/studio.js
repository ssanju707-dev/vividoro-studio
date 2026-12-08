(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var btn = document.querySelector('.menu'), links = document.getElementById('links');
  if (btn && links) {
    var set = function (open) {
      links.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? 'Close' : 'Menu';
    };
    btn.addEventListener('click', function () { set(!links.classList.contains('open')); });
    links.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  // currency (same storage key as the prices page)
  var cur = null;
  try { cur = localStorage.getItem('vivCur'); } catch (e) {}
  if (cur !== 'inr' && cur !== 'usd') {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    cur = (/Kolkata|Calcutta/.test(tz) || /-IN/.test(navigator.language || '')) ? 'inr' : 'usd';
  }
  function setCur(c, save) {
    document.querySelectorAll('[data-usd]').forEach(function (el) { el.textContent = el.getAttribute('data-' + c); });
    document.querySelectorAll('.ccy button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.c === c);
      b.setAttribute('aria-pressed', b.dataset.c === c);
    });
    if (save) try { localStorage.setItem('vivCur', c); } catch (e) {}
  }
  document.querySelectorAll('.ccy button').forEach(function (b) {
    b.addEventListener('click', function () { setCur(b.dataset.c, true); });
  });
  setCur(cur);

  if (location.search.indexOf('sent=1') > -1) {
    var m = document.getElementById('msg');
    if (m) m.textContent = 'Thanks! We got your message and will reply within a day.';
  }

  if (!('IntersectionObserver' in window)) return;

  // reveal only what starts below the fold, so first paint is never blank
  if (!reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -5% 0px' });
    document.querySelectorAll('.rv').forEach(function (el) {
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); else io.observe(el);
    });
    document.documentElement.classList.add('js');
  }

  // videos load and play only while visible
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (reduce) { v.controls = true; return; }
      if (e.isIntersecting) v.play().catch(function () { v.controls = true; }); else v.pause();
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('video.auto').forEach(function (v) { vio.observe(v); });
})();
