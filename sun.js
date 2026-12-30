// Vivo Builds, "Sunrise" motion. Everything here is progressive: without JS or with reduced motion the page is complete.
(function () {
  var d = document, html = d.documentElement;
  var yr = d.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();
  var motion = html.classList.contains('js');
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var all = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var top = d.querySelector('.top');

  // ---- portfolio filter (works with or without motion)
  var chips = all('.filters .chip'), projs = all('.proj');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-filter');
      chips.forEach(function (o) { var on = o === c; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
      projs.forEach(function (p) { p.hidden = !(f === 'all' || p.getAttribute('data-kind') === f); });
    });
  });

  if (!motion) {
    addEventListener('scroll', function () { top.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
    return;
  }

  // ---- split headline lines and scrub text into spans
  all('.title').forEach(function (t) { all('.lw', t).forEach(function (w, i) { w.style.setProperty('--i', i); }); });
  all('[data-scrub]').forEach(function (el) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            var s = d.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  });

  // ---- scramble text on labels as they appear (svz)
  var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/';
  function scramble(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    var final = el.textContent, n = final.length, frame = 0, total = 26;
    el.style.minWidth = el.offsetWidth + 'px';
    (function tick() {
      var out = '';
      for (var i = 0; i < n; i++) {
        var reveal = (frame / total) * n * 1.2 - i * 0.6;
        out += final[i] === ' ' || reveal > 1 ? final[i] : glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (++frame <= total) requestAnimationFrame(tick); else { el.textContent = final; el.style.minWidth = ''; }
    })();
  }

  // ---- reveal on scroll
  all('.rv').forEach(function (e) {
    var sibs = all(':scope > .rv', e.parentNode);
    e.style.setProperty('--d', (Math.min(Math.max(sibs.indexOf(e), 0), 5) * 0.08).toFixed(2) + 's');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      all('[data-scramble]', en.target).forEach(function (s) { setTimeout(function () { scramble(s); }, 150); });
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  all('.rv, .title').forEach(function (e) { if (!e.closest('.hero')) io.observe(e); });
  // hero plays on load, after the sun starts rising
  setTimeout(function () {
    var h = d.querySelector('.hero .title'); if (h) h.classList.add('in');
    all('.hero .rv').forEach(function (e, i) { e.style.setProperty('--d', (0.9 + i * 0.12).toFixed(2) + 's'); e.classList.add('in'); });
    all('.hero [data-scramble]').forEach(function (s) { setTimeout(function () { scramble(s); }, 700); });
  }, 60);

  // ---- buttons: liquid fill from the cursor, magnetic pull
  all('.btn').forEach(function (b) {
    var f = d.createElement('span'); f.className = 'fill'; b.appendChild(f);
    b.addEventListener('pointerenter', function (e) { var r = b.getBoundingClientRect(); f.style.left = (e.clientX - r.left) + 'px'; f.style.top = (e.clientY - r.top) + 'px'; });
    b.addEventListener('pointerleave', function (e) { var r = b.getBoundingClientRect(); f.style.left = (e.clientX - r.left) + 'px'; f.style.top = (e.clientY - r.top) + 'px'; });
  });
  if (fine) {
    all('.mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    // glossy light follows the pointer across cards and tiles
    all('.card, .tile').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
    all('.tile').forEach(function (t) {
      t.addEventListener('pointermove', function (e) { var r = t.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = 'perspective(1200px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)'; });
      t.addEventListener('pointerleave', function () { t.style.transform = ''; });
    });
  }

  // ---- one scroll loop for everything tied to position
  var heroSun = d.querySelector('.hero .sun'), finalSun = d.querySelector('.final .sun'), final = d.querySelector('.final');
  var bands = all('.band');
  var scrubs = all('[data-scrub]').map(function (el) { return { el: el, words: all('.w', el) }; });
  var reel = d.querySelector('[data-reel]'), track = reel && reel.querySelector('.reel-track'), bar = reel && reel.querySelector('.reel-bar span');
  var prog = d.querySelector('.progress'), index = d.querySelector('.index');
  var idxLinks = all('.index a, .links a:not([aria-current])'), secs = ['services', 'work', 'process', 'faq'].map(function (id) { return d.getElementById(id); });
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

    // bands: the glow drifts against the scroll
    bands.forEach(function (b) {
      var r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      var p = (vh - r.top) / (vh + r.height);
      b.querySelector('.band-glow').style.transform = 'translate3d(' + ((p - .5) * -8).toFixed(2) + '%,' + ((p - .5) * 14).toFixed(2) + '%,0) scale(' + (1 + p * .12).toFixed(3) + ')';
    });

    // manifesto: light words up to the reading line
    scrubs.forEach(function (s) {
      var r = s.el.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return;
      var p = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + vh * 0.2)));
      var n = Math.round(p * s.words.length);
      s.words.forEach(function (w, i) { w.classList.toggle('lit', i < n); });
    });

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

    // side index + nav: which section are we in
    var cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.45) cur = i; });
    if (index) index.classList.toggle('show', y > vh * 0.8 && (!final || final.getBoundingClientRect().top > vh * 0.5));
    idxLinks.forEach(function (a) { a.classList.toggle('on', cur >= 0 && a.getAttribute('href') === '#' + secs[cur].id); });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', function () { sizeReel(); req(); });
  if (track) track.addEventListener('scroll', req, { passive: true });
  addEventListener('load', function () { sizeReel(); req(); });
  sizeReel(); frame();
})();
