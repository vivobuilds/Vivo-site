// Vivo Builds homepage: small enhancements only. The page reads fine without this file.
(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
  if (!document.documentElement.classList.contains('js') || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('js');
    return;
  }

  // Stagger siblings, then reveal on scroll
  var items = document.querySelectorAll('.rv');
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('rv'); });
    el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 5) * 0.08).toFixed(2) + 's');
  });
  var reveal = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      var tile = e.target.closest('.tile');
      if (tile) tile.classList.add('in');
      reveal.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  items.forEach(function (el) { reveal.observe(el); });
  document.querySelectorAll('.steps').forEach(function (el) { reveal.observe(el); });

  // Pause looping animations off screen
  var pauser = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('paused', !e.isIntersecting); });
  });
  document.querySelectorAll('.hero, .final, .marquee').forEach(function (el) { pauser.observe(el); });

  // Bento tiles: a soft coral light follows the pointer
  if (matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.tile').forEach(function (t) {
      t.addEventListener('pointermove', function (e) {
        var r = t.getBoundingClientRect();
        t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        t.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
})();
