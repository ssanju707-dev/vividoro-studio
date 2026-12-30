/* Dark theme: flips the neutral colours in the page's own CSS. Artwork and brand colours are left alone. */
(function () {
  var KEY = 'vivTheme', root = document.documentElement, sheet, button;
  var SKIP = /\.world|\.panel|\.lead-media|\.art\b|\.phone|\.fab|\.wa\b|\.c-hero|\.cur|\.ba\b|\.stack|\.a\b|\.a\.|\.gem|\.sale|\.list|\.info|\.offer(?!\w)|\.qc|\.story|\.fest|\.aplus|\.cat|\.push|\.kit|\.mail|\.ind|\.ichip|\.theme-btn|::?selection|\.contact|\.foot|\.pg-f|\.pg-grip/;
  var COLOR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/gi;

  function flip(c) {
    var r, g, b, a = 1, h, p;
    if (c.toLowerCase() === 'white') c = '#fff';
    if (c[0] === '#') {
      h = c.slice(1);
      if (h.length < 6) h = h.replace(/./g, '$&$&');
      r = parseInt(h.slice(0, 2), 16); g = parseInt(h.slice(2, 4), 16); b = parseInt(h.slice(4, 6), 16);
      if (h.length === 8) a = parseInt(h.slice(6), 16) / 255;
    } else {
      p = c.match(/[\d.]+/g); if (!p) return c;
      r = +p[0]; g = +p[1]; b = +p[2]; if (p.length > 3) a = +p[3];
    }
    if (Math.max(r, g, b) - Math.min(r, g, b) > 30 || r + g + b === 0) return c; /* colour, or a black shade */
    var m = (r + g + b) / 3;
    var n = m >= 250 ? 30 : m >= 236 ? 20 : m >= 226 ? 30 : m >= 190 ? 52 : 250 - m;
    var d = n - m;
    var f = function (v) { return Math.max(0, Math.min(255, Math.round(v + d))); };
    return 'rgba(' + f(r) + ',' + f(g) + ',' + f(b) + ',' + a + ')';
  }

  function split(text) { /* split declarations without breaking url(data:...;...) */
    return text.match(/(?:[^;("']|\([^)]*\)|"[^"]*"|'[^']*')+/g) || [];
  }

  function walk(rules) {
    var out = '';
    Array.prototype.forEach.call(rules, function (rule) {
      if (rule.media && rule.cssRules) {
        var inner = walk(rule.cssRules);
        if (inner) out += '@media ' + rule.media.mediaText + '{' + inner + '}';
        return;
      }
      if (!rule.selectorText) return;
      var keep = SKIP.test(rule.selectorText); /* re-emitted unchanged so the cascade order holds */
      var changed = split(rule.style.cssText).map(function (decl) {
        var i = decl.indexOf(':'), prop = decl.slice(0, i).trim(), val = decl.slice(i + 1);
        if (!/^(color|background|border|outline|fill|stroke|--)/.test(prop) || /url\(/.test(val)) return '';
        return prop + ':' + (keep ? val : val.replace(COLOR, flip));
      }).filter(Boolean);
      if (!changed.length) return;
      var sel = rule.selectorText.split(/,(?![^(]*\))/).map(function (s) {
        s = s.trim();
        return /^(:root|html)\b/.test(s) ? s.replace(/^(:root|html)/, 'html.dark') : 'html.dark ' + s;
      }).join(',');
      out += sel + '{' + changed.join(';') + '}';
    });
    return out;
  }

  function build() {
    var css = '';
    Array.prototype.forEach.call(document.styleSheets, function (s) {
      if (sheet && s.ownerNode === sheet) return;
      try { css += walk(s.cssRules); } catch (e) { /* other-origin font sheet */ }
    });
    if (!sheet) { sheet = document.createElement('style'); sheet.id = 'dark-theme'; }
    sheet.textContent = css +
      'html.dark{color-scheme:dark}' +
      'html.dark .contact{background:#201e1c;color:#f5f4f1}' +
      'html.dark .hero>img{mix-blend-mode:normal;-webkit-mask-image:none;mask-image:none;border-radius:6px}';
    document.head.appendChild(sheet);
  }

  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';

  function apply(dark) {
    root.classList.toggle('dark', dark);
    if (button) {
      button.innerHTML = dark ? SUN : MOON;
      button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      button.setAttribute('aria-pressed', dark);
    }
  }

  function toggle() {
    var dark = !root.classList.contains('dark');
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch (e) {}
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still) return apply(dark);
    var r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(function () { apply(dark); }).ready.then(function () {
      root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + end + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' });
    });
  }

  function mount() {
    build();
    var bar = document.querySelector('header.nav .wrap, body>nav .wrap, header .wrap, header.w');
    if (!bar) return;
    var style = document.createElement('style');
    style.textContent = '.theme-btn{display:inline-grid;place-items:center;width:40px;height:40px;flex:none;border-radius:50%;border:1px solid currentColor;background:none;color:inherit;cursor:pointer;opacity:.75;margin-left:12px}' +
      '.theme-btn:hover{opacity:1}::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}';
    document.head.appendChild(style);
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-btn';
    button.addEventListener('click', toggle);
    var cluster = bar.querySelector(':scope>.nr');
    if (cluster) cluster.appendChild(button);
    else { bar.firstElementChild.style.marginRight = 'auto'; bar.appendChild(button); }
    apply(root.classList.contains('dark'));
  }

  var saved;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'dark') { root.classList.add('dark'); build(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
