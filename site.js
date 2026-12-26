// Vivo Builds. Behaviour for the "Marking paint" direction.
// The page reads fine without this file. Motion only runs when .js is set (the visitor allows motion);
// one requestAnimationFrame loop drives everything scroll- or cursor-linked, writing transforms, opacity and CSS variables.
(function () {
  var d = document, root = d.documentElement;
  function all(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls) { var e = d.createElement(tag); e.className = cls; return e; }

  var y0 = d.getElementById('year'); if (y0) y0.textContent = new Date().getFullYear();
  var top = d.querySelector('.top');
  var motion = root.classList.contains('js') && 'IntersectionObserver' in window;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!motion) {
    root.classList.remove('js');
    addEventListener('scroll', function () { top.classList.toggle('scrolled', scrollY > 40); }, { passive: true });
    return;
  }

  // ---- Split section headings into words
  all('h2.big, .pull p').forEach(function (h) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) { if (n.tagName.toLowerCase() === 'svg') return; return walk(n); }
        if (n.nodeType !== 3) return;
        var frag = d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t) return;
          if (/^\s+$/.test(t)) return frag.appendChild(d.createTextNode(t));
          var w = el('span', 'w'), wi = el('span', 'wi');
          wi.textContent = t; wi.style.setProperty('--i', i++); w.appendChild(wi); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      });
    })(h);
    (h.closest('.rv') === h ? h : h.closest('.rv') || h).classList.add('words');
    if (!h.classList.contains('rv') && !h.closest('.rv')) h.classList.add('rv');
  });
  all('.mega, .mega2').forEach(function (m) { all('.lw', m).forEach(function (l, i) { l.style.setProperty('--i', i); }); });

  // ---- Reveal on scroll, staggering siblings
  var items = all('.rv, .mega2');
  items.forEach(function (e) {
    var sibs = Array.prototype.filter.call(e.parentNode.children, function (c) { return c.classList.contains('rv'); });
    e.style.setProperty('--d', (Math.min(Math.max(sibs.indexOf(e), 0), 5) * 0.08).toFixed(2) + 's');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (e) { io.observe(e); });
  var mega = d.querySelector('.mega');
  requestAnimationFrame(function () { setTimeout(function () { if (mega) mega.classList.add('in'); all('.hero .rv').forEach(function (e, i) { e.style.setProperty('--d', (0.5 + i * 0.12).toFixed(2) + 's'); e.classList.add('in'); }); }, 80); });

  // ---- Trades river: duplicate for a seamless loop
  var river = d.querySelector('.river-in');
  if (river) { all('span', river).forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); river.appendChild(c); }); river.classList.add('moving'); }

  // ---- Buttons: paint floods from the entry point, ripple on press, magnetic pull
  function origin(target, e) { var r = target.getBoundingClientRect(); target.style.setProperty('--bx', (e.clientX - r.left) + 'px'); target.style.setProperty('--by', (e.clientY - r.top) + 'px'); }
  all('.btn').forEach(function (b) {
    b.appendChild(el('span', 'fill'));
    b.addEventListener('pointerenter', function (e) { origin(b, e); });
    b.addEventListener('pointerdown', function (e) {
      var r = b.getBoundingClientRect(), s = el('span', 'ripple');
      s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(s); setTimeout(function () { s.remove(); }, 800);
    });
  });
  all('.lot').forEach(function (l) { l.addEventListener('pointerenter', function (e) { origin(l, e); }); });
  if (fine) all('.btn, .ic').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = clamp((e.clientX - r.left - r.width / 2) * 0.2, -10, 10).toFixed(1) + 'px ' + clamp((e.clientY - r.top - r.height / 2) * 0.3, -8, 8).toFixed(1) + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });

  // ---- Case study plate: the screenshot tilts toward the cursor
  if (fine) all('.case').forEach(function (c) {
    var img = c.querySelector('.case-img');
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, yy = (e.clientY - r.top) / r.height - 0.5;
      img.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); img.style.setProperty('--rx', (-yy * 8).toFixed(2) + 'deg');
    });
    c.addEventListener('pointerleave', function () { img.style.removeProperty('--rx'); img.style.removeProperty('--ry'); });
  });

  // ---- Nav: a paint line glides under the hovered link
  var links = d.querySelector('.links');
  if (links) {
    var ind = el('span', 'ind'); links.appendChild(ind);
    all('a', links).forEach(function (a) {
      a.addEventListener('pointerenter', function () { ind.style.width = (a.offsetWidth - 24) + 'px'; ind.style.transform = 'translateX(' + (a.offsetLeft + 12) + 'px)'; ind.style.opacity = 1; });
    });
    links.addEventListener('pointerleave', function () { ind.style.opacity = 0; });
  }

  // ---- Crosshair cursor with live coordinates, like a survey instrument
  var cross = null, cb = null, mx = innerWidth * 0.7, my = innerHeight * 0.4, cx = mx, cy = my;
  if (fine) {
    cross = d.querySelector('.cross'); cb = cross && cross.querySelector('b');
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!cross) return;
      cross.classList.add('on');
      cross.classList.toggle('big', !!(e.target.closest && e.target.closest('a, button, summary')));
    }, { passive: true });
    d.addEventListener('pointerleave', function () { if (cross) cross.classList.remove('on'); });
  }

  // ---- Progress hairline
  var bar = el('div', 'progress'); d.body.appendChild(bar);

  // ---- Topographic contours in the hero: lines drift like water and swell around the cursor
  var hero = d.querySelector('.hero'), cv = d.querySelector('.contours'), ctx = cv && cv.getContext('2d');
  var W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 1.5);
  function size() { if (!cv) return; W = hero.offsetWidth; H = hero.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  var heroOn = true;
  if (hero) new IntersectionObserver(function (es) { heroOn = es[0].isIntersecting; }).observe(hero);
  var lens = d.querySelector('.hero .lens'), finalLens = d.querySelector('.final .lens'), final = d.querySelector('.final');
  var lx = 0, ly = 0;

  function contours(t) {
    ctx.clearRect(0, 0, W, H);
    var n = W < 700 ? 18 : 30, gap = H / n, step = W < 700 ? 18 : 22;
    var hx = cx, hy = cy + scrollY; // cursor in hero space
    for (var i = 0; i < n; i++) {
      var base = gap * (i + 0.5), ph = i * 0.7;
      ctx.beginPath();
      for (var x = -step; x <= W + step; x += step) {
        var yv = base + Math.sin(x * 0.0042 + t * 0.00035 + ph) * 16 + Math.sin(x * 0.011 - t * 0.0005 + ph * 1.7) * 7;
        if (fine) { var dx = x - hx, dy = yv - hy, dd = dx * dx + dy * dy; yv += (dy >= 0 ? 1 : -1) * 46 * Math.exp(-dd / 26000); }
        if (x === -step) ctx.moveTo(x, yv); else ctx.lineTo(x, yv);
      }
      var idx = i % 5 === 0, paint = i === n - 6;
      ctx.strokeStyle = paint ? 'rgba(255,90,54,.55)' : idx ? 'rgba(244,243,239,.16)' : 'rgba(244,243,239,.07)';
      ctx.lineWidth = paint ? 1.5 : idx ? 1.2 : 1;
      ctx.stroke();
    }
  }

  var chalk = d.querySelector('.chalk'), stakes = chalk ? all('li', chalk) : [];
  var lastY = scrollY;
  function tick(t) {
    var y = scrollY, vh = innerHeight, dy = y - lastY; lastY = y;
    top.classList.toggle('scrolled', y > 40);
    if (dy > 4 && y > 500) top.classList.add('hide'); else if (dy < -4 || y < 200) top.classList.remove('hide');
    var docH = root.scrollHeight - vh; bar.style.setProperty('--p', docH > 0 ? (y / docH).toFixed(4) : 0);

    cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
    if (cross) { cross.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; if (cb) cb.textContent = Math.round(cx) + ' , ' + Math.round(cy + y); }

    if (heroOn && ctx) {
      contours(t);
      var px = fine ? (mx / innerWidth - 0.5) : 0, py = fine ? (my / vh - 0.5) : 0;
      lx += (px - lx) * 0.05; ly += (py - ly) * 0.05;
      if (lens) { lens.style.translate = (lx * 60).toFixed(1) + 'px ' + (ly * 40 - y * 0.25).toFixed(1) + 'px'; lens.style.scale = (1 + y / vh * 0.25).toFixed(4); }
    }
    if (final && finalLens) {
      var fr = final.getBoundingClientRect();
      if (fr.top < vh && fr.bottom > 0) {
        var fp = (vh - fr.top) / (vh + fr.height);
        finalLens.style.transform = 'translate3d(' + ((cx / innerWidth - 0.5) * 80).toFixed(1) + 'px,' + ((0.5 - fp) * 120).toFixed(1) + 'px,0) scale(' + (0.85 + fp * 0.3).toFixed(3) + ')';
      }
    }
    if (chalk) {
      var r = chalk.getBoundingClientRect(), p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0, 1);
      chalk.style.setProperty('--chalk', p.toFixed(3));
      stakes.forEach(function (li, i) { li.classList.toggle('lit', p >= i / stakes.length + 0.02); });
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
