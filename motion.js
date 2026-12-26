// Vivo Builds motion layer. Runs only when .js is set (motion allowed); the page works without it.
// One requestAnimationFrame loop drives everything scroll- or cursor-linked, and writes only transforms, opacity and CSS variables.
(function () {
  var d = document, root = d.documentElement;
  if (!root.classList.contains('js')) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function all(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function el(tag, cls) { var e = d.createElement(tag); e.className = cls; return e; }

  // ---- Headlines: wrap each word so it can rise out of its own mask
  all('.hero h1, h2.rv').forEach(function (h) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) return walk(n);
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
    h.classList.add('words');
  });

  // ---- Hero background: two copies of the gradient drifting against each other
  var bg = d.querySelector('.hero:not(.cs) .bg'), drift = null;
  if (bg) {
    drift = el('div', 'drift');
    drift.appendChild(el('div', 'liq a')); drift.appendChild(el('div', 'liq b'));
    bg.appendChild(drift); bg.appendChild(el('div', 'shade')); bg.classList.add('alive');
  }
  var heroCopy = d.querySelector('.hero .hero-copy');

  // ---- Scroll progress hairline
  var bar = el('div', 'progress'); d.body.appendChild(bar);

  // ---- Trades: duplicate the row so it can loop without a seam
  var track = d.querySelector('.track'), marquee = d.querySelector('.marquee');
  if (track) {
    all('span', track).forEach(function (s) { var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
    track.classList.add('moving');
  }

  // ---- Cards: soft light under the cursor, tilt on the big ones
  all('.probs li, .tile, .steps li, .fit > div, .concept, .case, .next').forEach(function (card) {
    card.appendChild(el('span', 'spot'));
    if (!fine) return;
    var tilt = card.matches('.concept, .case, .next, .tile'), r;
    if (tilt) card.classList.add('tilt');
    card.addEventListener('pointerenter', function () { r = card.getBoundingClientRect(); });
    card.addEventListener('pointermove', function (e) {
      if (!r) r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      if (tilt) {
        card.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
        card.style.setProperty('--lift', '-4px');
      }
    });
    card.addEventListener('pointerleave', function () {
      r = null;
      ['--rx', '--ry', '--lift'].forEach(function (p) { card.style.removeProperty(p); });
    });
  });

  // ---- Buttons: liquid fill from the entry point, magnetic pull, ripple on press
  all('.btn').forEach(function (b) {
    b.appendChild(el('span', 'fill'));
    b.addEventListener('pointerenter', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--bx', (e.clientX - r.left) + 'px');
      b.style.setProperty('--by', (e.clientY - r.top) + 'px');
    });
    b.addEventListener('pointerdown', function (e) {
      var r = b.getBoundingClientRect(), s = el('span', 'ripple');
      s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(s); setTimeout(function () { s.remove(); }, 800);
    });
  });
  if (fine) all('.btn, .ic').forEach(function (b) {
    var dot = b.querySelector('.dot');
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var x = clamp((e.clientX - r.left - r.width / 2) * 0.22, -10, 10), y = clamp((e.clientY - r.top - r.height / 2) * 0.3, -8, 8);
      b.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      if (dot) dot.style.translate = (x * 0.5).toFixed(1) + 'px ' + (y * 0.5).toFixed(1) + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; if (dot) dot.style.translate = ''; });
  });

  // ---- Nav: a pill that glides to the hovered link
  var links = d.querySelector('.bar-nav .links');
  if (links) {
    var ind = el('span', 'ind'); links.insertBefore(ind, links.firstChild);
    all('a', links).forEach(function (a) {
      a.addEventListener('pointerenter', function () {
        ind.style.width = a.offsetWidth + 'px';
        ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
        ind.style.opacity = 1;
      });
    });
    links.addEventListener('pointerleave', function () { ind.style.opacity = 0; });
  }
  var top = d.querySelector('.top');

  // ---- Cursor ring
  var ptr = null, mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  if (fine) {
    ptr = el('div', 'ptr'); ptr.setAttribute('aria-hidden', 'true'); d.body.appendChild(ptr);
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY; ptr.classList.add('on');
      ptr.classList.toggle('big', !!(e.target.closest && e.target.closest('a, button, summary')));
    }, { passive: true });
    d.addEventListener('pointerleave', function () { ptr.classList.remove('on'); });
  }

  // ---- Depth: a few things drift at their own speed as the page scrolls
  var depth = [];
  all('.c-shot .mob').forEach(function (e) { depth.push({ el: e, ref: e.parentNode, k: -0.12 }); });
  all('.head-row h2, .wrap > h2').forEach(function (e) { depth.push({ el: e, ref: e.parentNode, k: 0.06 }); });
  all('.mono img').forEach(function (e) { depth.push({ el: e, ref: e.parentNode, k: -0.1 }); });
  var steps = d.querySelector('.steps'), stepItems = steps ? all('li', steps) : [];

  // ---- The loop
  var lastY = scrollY, vel = 0, sk = 0, px = 0, py = 0;
  function tick() {
    var y = scrollY, vh = innerHeight, docH = root.scrollHeight - vh;
    var dy = y - lastY; lastY = y;

    // reads first
    var rects = depth.map(function (o) { return o.ref.getBoundingClientRect(); });
    var sr = steps ? steps.getBoundingClientRect() : null;

    // nav tucks away going down, returns going up
    if (top) { if (dy > 4 && y > 400) top.classList.add('hide'); else if (dy < -4 || y < 200) top.classList.remove('hide'); }

    bar.style.setProperty('--p', docH > 0 ? (y / docH).toFixed(4) : 0);

    // hero: cursor parallax + scroll depth
    px += ((fine ? (mx / innerWidth - 0.5) * 2 : 0) - px) * 0.06;
    py += ((fine ? (my / vh - 0.5) * 2 : 0) - py) * 0.06;
    var p = clamp(y / vh, 0, 1.2);
    if (p < 1.2) {
      if (drift) { drift.style.translate = (-px * 26).toFixed(1) + 'px ' + (-py * 18 + y * 0.18).toFixed(1) + 'px'; drift.style.scale = (1 + p * 0.14).toFixed(4); }
      if (heroCopy) { heroCopy.style.translate = (px * 10).toFixed(1) + 'px ' + (py * 6 + y * 0.32).toFixed(1) + 'px'; heroCopy.style.opacity = clamp(1 - p * 1.4, 0, 1).toFixed(3); }
    }

    // trades lean with scroll speed
    vel += (dy - vel) * 0.2; sk += (clamp(-vel * 0.25, -10, 10) - sk) * 0.12;
    if (marquee) marquee.style.transform = 'skewX(' + sk.toFixed(2) + 'deg)';

    depth.forEach(function (o, i) {
      var r = rects[i], off = r.top + r.height / 2 - vh / 2;
      if (r.bottom > -200 && r.top < vh + 200) o.el.style.translate = '0 ' + (off * o.k).toFixed(1) + 'px';
    });

    if (sr) {
      var sp = clamp((vh * 0.9 - sr.top) / (sr.height + vh * 0.35), 0, 1);
      stepItems.forEach(function (li, i) { li.style.setProperty('--f', clamp(sp * stepItems.length - i, 0, 1).toFixed(3)); });
    }

    if (ptr) { cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18; ptr.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
