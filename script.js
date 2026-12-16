// Vivo Builds: small enhancements only. The page works without this file.
// All motion is CSS. This file only adds classes, stagger delays and two
// pointer and scroll effects, batched with requestAnimationFrame.
(function () {
  var doc = document.documentElement;
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var header = document.querySelector('.site-header');
  function onHeader() { header && header.classList.toggle('scrolled', window.scrollY > 8); }
  onHeader();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    doc.classList.remove('js');
    window.addEventListener('scroll', onHeader, { passive: true });
    return;
  }

  // 1. Stagger: items that share a parent come in one after another,
  //    unless a delay is already set inline.
  var items = document.querySelectorAll('.fade');
  items.forEach(function (el) {
    if (el.style.getPropertyValue('--d')) return;
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('fade'); });
    var i = Math.min(sibs.indexOf(el), 5);
    el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
  });

  // 2. Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
  document.querySelectorAll('.draw').forEach(function (el) { io.observe(el); });

  // 3. Pause background animation when it is off screen
  var pauser = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('paused', !e.isIntersecting); });
  });
  document.querySelectorAll('.hero, .final, .work, .cs-hero').forEach(function (el) { pauser.observe(el); });

  // 4. Scroll: header state and a slow parallax on the hero light (depth)
  var hero = document.querySelector('.hero, .cs-hero');
  var heroBg = document.querySelector('.hero-layer');
  var ticking = false;
  function onScroll() {
    onHeader();
    var y = window.scrollY;
    if (heroBg && y < hero.offsetHeight) heroBg.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  // 5. A soft light that follows the mouse in the hero (desktop only), eased
  var spot = document.querySelector('.spot');
  if (spot && hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var tx = 0, ty = 0, x = 0, y = 0, running = false;
    function step() {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      spot.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(step);
      else running = false;
    }
    hero.addEventListener('pointermove', function (e) {
      var r = heroBg.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!spot.classList.contains('on')) { x = tx; y = ty; spot.classList.add('on'); }
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    hero.addEventListener('pointerleave', function () { spot.classList.remove('on'); });
  }
})();
