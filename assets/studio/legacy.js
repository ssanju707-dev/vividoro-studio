(function () {
  var ul = document.querySelector('nav ul'), nr = document.querySelector('nav .nr');
  if (!ul || !nr) return;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'navmenu'; b.textContent = 'Menu';
  b.setAttribute('aria-expanded', 'false');
  function set(o) { ul.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Close' : 'Menu'; }
  b.onclick = function () { set(!ul.classList.contains('open')); };
  ul.addEventListener('click', function () { set(false); });
  nr.appendChild(b);
})();
