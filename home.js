// Vivo Builds: small enhancements only. The page reads fine without this file.
(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Nav gets a dark backing once the page scrolls past the top
  var top = document.querySelector('.top');
  function onScroll() { if (!top) return; top.classList.toggle('scrolled', scrollY > 40); }
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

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

})();

// preview-only background switcher: remove before merge
document.querySelectorAll('.bg-pick button').forEach(function (b) {
  b.addEventListener('click', function () {
    document.querySelector('.hero .frame').dataset.bg = b.dataset.bg;
    document.querySelectorAll('.bg-pick button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
  });
});
