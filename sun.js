// Vivo Builds, "Sunrise" motion. Everything here is progressive: without JS or with reduced motion the page is complete.
(function () {
  var d = document, html = d.documentElement;
  var yr = d.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
  var motion = html.classList.contains('js');
  var all = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var top = d.querySelector('.top');

  if (!motion) {
    addEventListener('scroll', function () { top.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
    return;
  }

  // ---- stagger the headline lines
  all('.title').forEach(function (t) { all('.lw', t).forEach(function (w, i) { w.style.setProperty('--i', i); }); });

  // ---- reveal on scroll
  all('.rv').forEach(function (e) {
    var sibs = all(':scope > .rv', e.parentNode);
    e.style.setProperty('--d', (Math.min(Math.max(sibs.indexOf(e), 0), 5) * 0.08).toFixed(2) + 's');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  all('.rv, .title').forEach(function (e) { if (!e.closest('.hero')) io.observe(e); });
  // hero plays on load, after the sun starts rising
  setTimeout(function () {
    var h = d.querySelector('.hero .title'); if (h) h.classList.add('in');
    all('.hero .rv').forEach(function (e, i) { e.style.setProperty('--d', (0.9 + i * 0.12).toFixed(2) + 's'); e.classList.add('in'); });
  }, 60);

  // ---- one scroll loop for everything tied to position
  var heroSun = d.querySelector('.hero .sun'), finalSun = d.querySelector('.final .sun'), final = d.querySelector('.final');
  var reel = d.querySelector('[data-reel]'), track = reel && reel.querySelector('.reel-track'), bar = reel && reel.querySelector('.reel-bar span');
  var prog = d.querySelector('.progress');
  var idxLinks = all('.links a:not([aria-current])'), secs = ['services', 'work', 'process', 'faq'].map(function (id) { return d.getElementById(id); });
  var wide = matchMedia('(min-width: 960px)');
  var lastY = scrollY, ticking = false, vh = innerHeight, reelDist = 0;

  function sizeReel() {
    vh = innerHeight;
    if (!reel || !track) return;
    if (wide.matches) {
      reelDist = Math.max(0, track.scrollWidth - innerWidth);
      reel.style.setProperty('--reel-h', (vh + reelDist) + 'px');
    } else { reelDist = 0; track.style.transform = ''; reel.style.removeProperty('--reel-h'); }
  }

  function frame() {
    ticking = false;
    var y = scrollY, dy = y - lastY; lastY = y;
    top.classList.toggle('scrolled', y > 40);
    if (dy > 4 && y > 500) top.classList.add('hide'); else if (dy < -4 || y < 200) top.classList.remove('hide');
    var max = d.documentElement.scrollHeight - vh;
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0).toFixed(4) + ')';

    // hero sun sinks and grows a little as you leave the hero
    if (heroSun && y < vh * 1.2) heroSun.style.translate = '-50% ' + (y * 0.35).toFixed(1) + 'px';

    // reel: vertical scroll becomes sideways travel while pinned
    if (reel && reelDist) {
      var rr = reel.getBoundingClientRect();
      var rp = Math.min(1, Math.max(0, -rr.top / (rr.height - vh)));
      track.style.transform = 'translate3d(' + (-rp * reelDist).toFixed(1) + 'px,0,0)';
      if (bar) bar.style.setProperty('--rp', rp.toFixed(3));
    } else if (reel && track && bar) {
      bar.style.setProperty('--rp', (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)).toFixed(3));
    }

    // final sun sets as the section scrolls up
    if (finalSun && final) {
      var fr = final.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) {
        var fp = Math.min(1, Math.max(0, (vh - fr.top) / (vh + fr.height)));
        finalSun.style.translate = '-50% ' + ((fp - .3) * 160).toFixed(1) + 'px';
      }
    }

    // nav: which section are we in
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.45) cur = i; });
    idxLinks.forEach(function (a) { a.classList.toggle('on', cur >= 0 && a.getAttribute('href') === '#' + secs[cur].id); });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { sizeReel(); req(); });
  if (track) track.addEventListener('scroll', req, { passive: true });
  addEventListener('load', function () { sizeReel(); req(); });
  sizeReel(); frame();
})();
