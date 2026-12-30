/* Homepage brand worlds: a cover dot recolours the page in that brand's colours and type. */
(function () {
  var root = document.documentElement;
  var dots = [].slice.call(document.querySelectorAll('.w5 ol a'));
  var h1 = document.querySelector('.cover h1'), intro = document.querySelector('.cover p');
  if (!dots.length || !h1 || !intro) return;

  var FONTS = { khara: 'Rozha One', nonsense: 'Bagel Fat One', noire: 'Cormorant Garamond', form: 'Archivo Black', signal: 'Space Grotesk', elsewhere: 'Fraunces' };
  var original = intro.textContent, current = null, fonts, bar;

  var T = 'html.worlded.worlded';
  var css = document.createElement('style');
  css.textContent = [
    T + '{--ink:var(--wbg);--paper:var(--wfg);--coral:var(--wfg);--violet:var(--wfg);--on:var(--wbg);--mute:color-mix(in srgb,var(--wfg) 82%,var(--wbg));--line:color-mix(in srgb,var(--wfg) 26%,transparent)}',
    T + ' body,' + T + ' .nav,' + T + ' .nav nav,' + T + ' .foot{background:var(--wbg);color:var(--wfg)}',
    T + ' .logo svg *,' + T + ' .f-brand svg *{fill:var(--wfg);color:var(--wfg)}',
    T + ' .contact{background:var(--wfg);color:var(--wbg)}',
    T + ' .contact a.talk{color:var(--wbg);border-color:color-mix(in srgb,var(--wbg) 26%,transparent)}',
    T + ' .talks{border-color:color-mix(in srgb,var(--wbg) 26%,transparent)}',
    T + ' .cover h1{font-family:var(--wfont),serif;letter-spacing:-.01em}',
    '@media(max-width:600px){' + T + ' .cover h1{font-size:8.6vw}}',
    T + ' .cover ol a i{box-shadow:0 0 0 3px var(--wbg),0 0 0 4px color-mix(in srgb,var(--wfg) 55%,transparent)}',
    T + ' .cover ol a[aria-pressed=true] i{background:var(--wfg);border-color:var(--wfg)}',
    '.world-bar{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:28px;min-height:44px;visibility:hidden}',
    'html.worlded .world-bar{visibility:visible}',
    '.world-bar button{font:600 14px "Inter Tight",sans-serif;min-height:44px;padding:0 20px;border-radius:999px;border:1px solid currentColor;background:none;color:inherit;cursor:pointer}',
    '.world-bar button:first-child{background:var(--wfg);border-color:var(--wfg);color:var(--wbg)}'
  ].join('\n');
  document.head.appendChild(css);

  function world(i) { return document.querySelectorAll('.pw')[i]; }
  function key(i) { return world(i).id.slice(2); }

  function paint(i) {
    current = i;
    dots.forEach(function (d, n) { d.setAttribute('aria-pressed', n === i); });
    root.classList.toggle('worlded', i !== null);
    if (i === null) { intro.textContent = original; return; }
    var w = world(i);
    root.style.setProperty('--wbg', w.style.getPropertyValue('--bg'));
    root.style.setProperty('--wfg', w.style.getPropertyValue('--fg'));
    root.style.setProperty('--wfont', '"' + FONTS[key(i)] + '"');
    intro.textContent = w.querySelector('.bar h2').textContent + '. ' + w.querySelector('.bar p').textContent;
    bar.firstChild.textContent = 'See ' + w.querySelector('.bar h2').textContent + ' ↓';
  }

  function change(i, from) {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) return paint(i);
    var r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { paint(i); }).ready.then(function () {
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
  }

  function loadFonts() {
    if (fonts) return;
    fonts = document.createElement('link');
    fonts.rel = 'stylesheet';
    fonts.href = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=Bagel+Fat+One&family=Cormorant+Garamond:wght@600&family=Fraunces:wght@600&family=Rozha+One&family=Space+Grotesk:wght@600&display=swap';
    document.head.appendChild(fonts);
  }

  bar = document.createElement('div');
  bar.className = 'world-bar';
  bar.innerHTML = '<button type="button"></button><button type="button">Back to Vividoro</button>';
  dots[0].closest('ol').after(bar);
  bar.firstChild.addEventListener('click', function () {
    if (window.goWorld) window.goWorld(current); else world(current).scrollIntoView();
  });
  bar.lastChild.addEventListener('click', function () { change(null, this); });

  dots.forEach(function (d, i) {
    d.setAttribute('role', 'button');
    d.setAttribute('aria-pressed', 'false');
    d.addEventListener('pointerenter', loadFonts);
    d.onclick = function (e) {
      e.preventDefault();
      loadFonts();
      change(current === i ? null : i, d.querySelector('i'));
    };
  });

  /* picking a light or dark theme returns to Vividoro's own colours */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.theme-btn') && current !== null) paint(null);
  }, true);
})();
