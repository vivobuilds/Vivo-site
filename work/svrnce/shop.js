{
// ---- Edit these to change the shop ----
const CHECKOUT_URL = "";            // paste your store's checkout or cart link here when it exists
const SIZES = ["S", "M", "L", "XL"]; // placeholder until sizes are confirmed with the printer
const SHIRTS = [
  {id:"gore", name:"GORE", kind:"Black tee", price:35, spec:{Colour:"Black", Fit:"Boxy", Print:"Eyes and teeth, front chest"}, art:`<div class="print"><img src="img/gore-art.webp" alt="" width="1848" height="1708"><i class="blink one"></i><i class="blink two"></i><i class="teeth a"></i><i class="teeth b"></i></div>`, flat:"img/gore.webp", worn:"img/gore-worn.webp"},
  {id:"tribal", name:"TRIBAL", kind:"White long sleeve", price:55, spec:{Colour:"White", Fit:"Boxy", Print:"Chest logo, tribal sleeves"}, art:`<img class="sleeve l" src="img/sleeve.webp" alt=""><img class="sleeve r" src="img/sleeve.webp" alt=""><span class="logo"></span>`, flat:"img/tribal.webp", worn:"img/tribal-worn.webp", wornSize:[1833, 2210]}
];
// Add worn:"img/your-photo.webp" to a shirt and it gets a "Worn" view
// ---------------------------------------
const wide = () => document.documentElement.style.setProperty("--vw", document.documentElement.clientWidth + "px");
const $ = id => document.getElementById(id), KEY = "svrnce-bag";
$("shop").innerHTML = SHIRTS.map(s => `<section class="item ${s.id}" id="${s.id}">
  <div class="look">
    <b class="mael" aria-hidden="true" data-n="${s.name}">${s.name}</b>
    <img class="shirt" src="${s.flat}" alt="${s.name} ${s.kind.toLowerCase()}, front" draggable="false">
    <div class="rim"></div><div class="ray" aria-hidden="true">${s.art}<div class="deep"><i></i></div></div>
    ${s.worn ? `<div class="worn"><img src="${s.worn}" alt="${s.name} ${s.kind.toLowerCase()}, worn" width="${(s.wornSize || [1493, 2000])[0]}" height="${(s.wornSize || [1493, 2000])[1]}" draggable="false"></div>` : ""}
    <div class="views" role="group" aria-label="${s.name} views">${["Flat", ...(s.worn ? ["Worn"] : []), "Print"].map((v, i) => `<button type="button" data-v="${v}" aria-pressed="${!i}">${v}</button>`).join("")}</div>
  </div>
  <div class="buy">
    <form class="info" data-id="${s.id}">
      <div class="head" aria-hidden="true"><span class="logo"></span><span>Drop 1</span></div>
      <h2 class="wide">${s.name} ${s.kind.toLowerCase()}</h2>
      <dl><div class="cost"><dt>Price</dt><dd class="wide">$${s.price}</dd></div>${Object.entries(s.spec).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <div class="sizes" role="radiogroup" aria-label="${s.name} size">${SIZES.map(z => `<label><input type="radio" id="${s.id}-${z}" name="${s.id}-size" value="${z}">${z}</label>`).join("")}</div>
      <button class="add" type="submit">Add to bag</button>
      <p class="note" role="status"></p>
    </form>
  </div></section>`).join("");
wide(); addEventListener("resize", wide);

// bag
let bag = [];
try { bag = (JSON.parse(localStorage.getItem(KEY)) || []).filter(l => SHIRTS.some(s => s.id === l.id) && SIZES.includes(l.size) && l.n > 0); } catch {}
const draw = () => {
  try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {}
  const of = l => SHIRTS.find(s => s.id === l.id);
  $("count").textContent = bag.reduce((t, l) => t + l.n, 0);
  $("total").textContent = "$" + bag.reduce((t, l) => t + l.n * of(l).price, 0);
  $("empty").hidden = bag.length > 0; $("foot").hidden = $("lines").hidden = !bag.length;
  $("lines").innerHTML = bag.map((l, i) => { const s = of(l); return `<li><img src="${s.flat}" alt=""><div><h3 class="wide">${s.name}</h3>Size ${l.size}</div><b>$${s.price * l.n}</b>
    <div class="q"><button type="button" data-i="${i}" data-d="-1" aria-label="One less ${s.name} ${l.size}">−</button><span>${l.n}</span><button type="button" data-i="${i}" data-d="1" aria-label="One more ${s.name} ${l.size}">+</button></div>
    <button class="rm" type="button" data-i="${i}" data-d="0" aria-label="Remove ${s.name} ${l.size}">Remove</button></li>`; }).join("");
};
$("shop").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, id = f.dataset.id, size = f.querySelector("input:checked")?.value, note = f.querySelector(".note");
  if (!size) { note.textContent = "Pick a size first."; f.querySelector("input").focus(); return; }
  note.textContent = "";
  const line = bag.find(l => l.id === id && l.size === size);
  line ? line.n++ : bag.push({id, size, n:1});
  $("cnote").textContent = ""; draw(); $("bag").showModal();
});
$("shop").addEventListener("change", e => { e.target.closest("form").querySelector(".note").textContent = ""; });
$("lines").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  const i = +b.dataset.i, d = +b.dataset.d; bag[i].n = d ? bag[i].n + d : 0; if (bag[i].n < 1) bag.splice(i, 1); draw();
  ($("lines").querySelector(`[data-i="${i}"][data-d="${d}"]`) || $("closebag")).focus();
});
$("openbag").onclick = () => { $("cnote").textContent = ""; $("bag").showModal(); };
$("closebag").onclick = () => $("bag").close();
$("bag").onclick = e => { if (e.target === $("bag")) $("bag").close(); };
$("checkout").onclick = () => { if (CHECKOUT_URL) location.href = CHECKOUT_URL; else $("cnote").textContent = "Checkout opens when Drop 1 goes live. Your bag is saved on this device."; };
draw();

// ---- the eye: a cartoon drawn at 12 frames a second ----
// Every pose is held, not eased. o = how far the cut is open, x = lids leaving the screen,
// q = squash, px/py = where the eye looks, i = iris size, c = caption
const FPS = 12, REST = {o:0, x:0, q:1, px:0, py:0, i:1, c:0, w:0}, WIDE = {o:1, x:1, q:1, px:0, py:0, i:1, c:1, w:0};
const PEEK = [ // nobody has scrolled yet, so it has a look
  [0,{q:.94}],[2,{o:.12,q:1.03}],[4,{o:.1,px:-1}],[9,{px:1}],[14,{px:0,py:.6}],[17,{o:.05}],[18,{o:0,q:.95}],[20,{q:1}]];
const OPEN = [
  [0,{q:.93}],[2,{o:.2,q:1.05}],[3,{o:.17,q:1,px:-1}],[7,{px:1}],[11,{px:0}],     // looks one way, then the other
  [13,{o:0,q:.93}],[15,{q:.9}],                                                     // squints shut, winds up
  [16,{o:.75,q:1.1,i:.8}],[17,{o:1.2,x:.35,i:.45}],[18,{o:1.2,x:1,i:.4}],          // bursts open
  [19,{c:.6,w:1}],[20,{c:1.12}],[21,{i:.44,c:1}],[22,{i:.4}],[23,{i:.44}],[27,{i:1.12,c:.6,w:0}],[28,{i:.96,c:1.12}],[29,{i:1,c:.96}],[30,{c:1}]];
const SHUT = [[0,{i:.8,c:0}],[1,{x:.3,o:1.1}],[2,{x:0,o:.6}],[3,{o:.15}],[4,{o:0,q:.92,i:1}],[6,{q:1.03}],[7,{q:1}]];
const sever = $("sever"), nav = $("nav"), stage = sever.querySelector(".stage"), eye = sever.querySelector(".eye"), iris = $("iris"), cap = sever.querySelector(".cap");
const [low, up] = sever.querySelectorAll(".half"), still = matchMedia("(prefers-reduced-motion:reduce)").matches, phone = matchMedia("(max-width:860px)");
let pose = {...REST}, open = false, touched = false, run = 0, boil = 0;
const rnd = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// three drawings of the same torn line, so it shivers while it moves
const torn = (n, k, amp) => { let v = 0; return Array.from({length:n + 1}, (_, i) => { const base = rnd(i + k * 100) - .5, big = rnd(i * 3 + k * 7) > .82 ? 2.4 : 1; v = v * .5 + base * amp * big; return v; }); };
const N = 64, WOB = [0,1,2].map(k => torn(N, 1, 1.5).map((v, i) => v + (rnd(i + k * 50) - .5) * .3)), FIB = [0,1,2].map(k => torn(N, 9, 1.1).map((v, i) => v + (rnd(i + k * 60) - .5) * .3)), fib = sever.querySelectorAll(".fib");
const draw2 = () => {
  const {o, x, q, px, py, i, c, w:wild} = pose, [L, R] = phone.matches ? [52.2, 45.6] : [60, 41], w = WOB[boil % 3], moving = o > 0;
  const edge = (d, f) => w.map((j, n) => { const t = n / N; return [t * 100, L + (R - L) * t + d * (o * (phone.matches ? 26 : 40) * 4 * t * (1 - t) + x * 75) + (moving ? j + (f ? -d * (1.1 + Math.abs(FIB[boil % 3][n])) : 0) : 0)]; });
  const pt = a => a.map(([a, b]) => `${a.toFixed(1)}% ${b.toFixed(2)}%`).join(","), shift = o * (phone.matches ? 26 : 40) + x * 75;
  up.style.clipPath = moving ? `polygon(0 -5%,${pt(edge(-1)).replace(/^/, "")},100% -5%)` : "none";
  low.style.clipPath = `polygon(${pt(edge(1))},100% 105%,0 105%)`;
  fib[0].style.clipPath = `polygon(${pt(edge(1, 1))},100% 105%,0 105%)`; fib[1].style.clipPath = `polygon(0 -5%,${pt(edge(-1, 1))},100% -5%)`;
  fib[0].style.visibility = fib[1].style.visibility = moving && x < 1 ? "visible" : "hidden";
  up.firstElementChild.style.transform = `translateY(${-shift}%) scaleY(${q})`; low.firstElementChild.style.transform = `translateY(${shift}%) scaleY(${q})`;
  up.style.visibility = low.style.visibility = x >= 1 ? "hidden" : "visible";
  iris.style.transform = `translate(${-50 + px * 13}%,${-50 + py * 9}%) scale(${i})`;
  cap.style.opacity = c > 0 ? 1 : 0; cap.classList.toggle("wild", !!wild); cap.style.transform = `scale(${2 - c || 1},${c || 1})`;
};
// play a list of poses on held frames
const play = (list, done) => {
  const id = ++run, t0 = performance.now(), end = list[list.length - 1][0]; let last = -1, k = 0;
  const step = now => {
    if (id !== run) return;
    const f = Math.floor((now - t0) / 1000 * FPS);
    if (f !== last) { last = f; while (k < list.length && list[k][0] <= f) Object.assign(pose, list[k++][1]); if (f % 2 === 0) boil++; draw2(); }
    f < end ? requestAnimationFrame(step) : done && done();
  };
  requestAnimationFrame(step);
};
const blink = () => { if (still || !open) return; eye.classList.remove("shut"); void eye.offsetWidth; eye.classList.add("shut"); };
const set = on => {
  if (on === open) return; open = on; touched = true;
  if (still) return;
  pose = {...(on ? REST : WIDE), px:0, py:0};
  play(on ? OPEN : SHUT, () => { pose = {...(on ? WIDE : REST)}; draw2(); if (on) setTimeout(blink, 900); });
};
let queued = false;
const move = () => { queued = false; const y = -sever.getBoundingClientRect().top; if (y > 4) touched = true; if (y > innerHeight * .1) set(true); else if (y < innerHeight * .03) set(false); nav.classList.toggle("solid", y > innerHeight * .1); };
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(move); } };
if (!still) {
  if (-sever.getBoundingClientRect().top > innerHeight) { open = touched = true; pose = {...WIDE}; }
  draw2();
  setTimeout(() => { if (!touched) play(PEEK, () => { pose = {...REST}; draw2(); }); }, 1800);
  // it watches you, in held steps like everything else
  let lx = 0, ly = 0;
  stage.addEventListener("pointermove", e => {
    if (!open || pose.x < 1 || pose.c !== 1) return;
    const nx = Math.round((e.clientX / innerWidth * 2 - 1) * 3) / 3, ny = Math.round((e.clientY / innerHeight * 2 - 1) * 2) / 2;
    if (nx !== lx || ny !== ly) { lx = nx; ly = ny; pose.px = nx; pose.py = ny; draw2(); }
  });
  stage.addEventListener("click", blink);
  // layers: the name and the shirt shift slightly against each other
  const items = [...document.querySelectorAll(".item")];
  if (matchMedia("(hover:hover)").matches) items.forEach(el => el.addEventListener("pointermove", e => { el.style.setProperty("--mx", (Math.round((e.clientX / innerWidth * 2 - 1) * 12) / 12).toFixed(3)); }));
  const act = (el, c = "act") => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
  const seen = (sel, amount, fn) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }), {threshold:amount}); document.querySelectorAll(sel).forEach(el => o.observe(el)); };
  seen(".no", .7, el => act(el));
  document.querySelector(".clear").classList.add("wait");
  seen(".clear", .4, el => { el.classList.remove("wait"); act(el); });
  // the o in "who" is the same eye: it looks around, blinks, and follows the cursor
  const o = document.querySelector(".o"); seen(".o", 1, el => setTimeout(() => act(el), 700));
  addEventListener("pointermove", e => { const r = o.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const s = v => Math.round(Math.max(-1, Math.min(1, v / 300)) * 2) / 2; o.style.setProperty("--lx", s(e.clientX - r.left - r.width / 2)); o.style.setProperty("--ly", s(e.clientY - r.top - r.height / 2)); }, {passive:true});
  seen(".look", .55, el => { act(el, "in"); el.show(); });
  $("shop").addEventListener("submit", e => { const f = e.target; if (!f.querySelector("input:checked")) act(f.querySelector(".sizes")); else act($("count").parentElement); });
}
// ---- the reel plays by itself while it is on screen, unless it has been paused ----
const film = $("film"), filmb = $("filmb"); let held = still;
const roll = on => { if (on) film.play().catch(() => {}); else film.pause(); };
["play", "pause"].forEach(n => film.addEventListener(n, () => { filmb.textContent = n === "play" ? "Pause" : "Play"; }));
new IntersectionObserver(([e]) => { if (!held) roll(e.isIntersecting); }, {threshold:.15}).observe(film);
filmb.onclick = () => { held = !film.paused; roll(film.paused); };
// ---- the page blinks, and when it opens the shirt has changed ----
const lids = document.body.appendChild(Object.assign(document.createElement("div"), {className:"lids"})); let winking = false;
const wink = change => {
  if (still) return change();
  if (winking) return; winking = true;
  const HELD = [.62, .2, 0, 0, .3, .85], t0 = performance.now(); let last = -1;
  const lid = (o, k) => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40; p.push([t * 130 - 15, 54 - o * 78 * Math.sin(Math.PI * t) ** .7 + WOB[k % 3][i] * .5]); } for (let i = 40; i >= 0; i--) { const t = i / 40; p.push([t * 130 - 15, 54 + o * 62 * Math.sin(Math.PI * t) ** .7 + WOB[k % 3][i] * .5]); } const s = p.map(([a, b]) => a.toFixed(1) + "% " + b.toFixed(1) + "%"); return `polygon(evenodd,-20% -40%,120% -40%,120% 140%,-20% 140%,-20% -40%,${s.join(",")},${s[0]})`; };
  const step = now => {
    const f = Math.floor((now - t0) / 1000 * 14);
    if (f !== last) { if (last < 2 && f >= 2) change(); last = f; if (f >= HELD.length) { lids.style.visibility = "hidden"; winking = false; return; } lids.style.clipPath = HELD[f] ? lid(HELD[f], f) : "none"; lids.style.visibility = "visible"; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
// ---- see through the shirt: an eye-shaped tear that follows you ----
document.querySelectorAll(".look").forEach(el => {
  const ray = el.querySelector(".ray"), rim = el.querySelector(".rim"), views = [...el.querySelectorAll(".views button")], hole = el.querySelector(".deep i"), M = 44, A = torn(M, 3, 9), B = torn(M, 5, 9);
  const shirt = el.querySelector(".shirt"), mid = () => (shirt.offsetTop + shirt.offsetHeight / 2) / el.clientHeight;
  let x = .5, y = mid(), tx = x, ty = y, o = 0, want = 0, full = false, now = 0, used = false, timer = 0, k = 0, busy = false, hush = 0;
  const paint = () => {
    const w = el.clientWidth, h = el.clientHeight, W = Math.min(w * .43, 420) * (full ? 5 : 1), H = W * .5 * o * (full ? 4 : 1), cx = x * w, cy = y * h;
    const shape = g => { const p = []; for (let i = 0; i <= M; i++) { const t = i / M; p.push([cx - W - g + 2 * (W + g) * t, cy - (H + g) * Math.sin(Math.PI * t) ** .85 + A[i] + (rnd(i + k) - .5) * 3 * (o < 1 || g ? 1 : 1)]); } for (let i = M; i >= 0; i--) { const t = i / M; p.push([cx - W - g + 2 * (W + g) * t, cy + (H + g) * Math.sin(Math.PI * t) ** .85 + B[i] + (rnd(i + k + 90) - .5) * 3]); } return p.map(([a, b]) => a.toFixed(0) + "px " + b.toFixed(0) + "px"); };
    ray.style.opacity = o > .02 ? 1 : 0; rim.style.opacity = o > .02 && !(full && o === 1) ? 1 : 0; if (full && o === 1) ray.style.clipPath = "var(--whole)"; else if (o > .02) {
      const p = shape(0); ray.style.clipPath = `polygon(${p.join(",")})`; rim.style.clipPath = `polygon(${shape(9).join(",")})`;
      // everything except the hole, so its shadow falls inside
      hole.style.clipPath = `polygon(evenodd,-20% -20%,120% -20%,120% 120%,-20% 120%,-20% -20%,${p.join(",")},${p[0]})`;
    }
    hole.parentElement.style.display = full && o === 1 ? "none" : "";
    ray.style.setProperty("--ax", full || still ? "0px" : Math.round((.5 - x) * 44) + "px"); ray.style.setProperty("--ay", full || still ? "0px" : Math.round((.6 - y) * 36) + "px");
  };
  // steps at the same 12 frames a second, and stops when nothing is moving
  const tick = () => { x += (tx - x) * .6; y += (ty - y) * .6; const d = want - o; o = Math.abs(d) < .06 ? want : o + d * .62; k = (k + 1) % 3; paint(); if (Math.abs(tx - x) + Math.abs(ty - y) < .002 && o === want) { clearInterval(timer); timer = 0; } };
  const go = () => { if (still) { x = tx; y = ty; o = want; paint(); } else if (!timer) { timer = setInterval(tick, 1000 / FPS); tick(); } };
  const aim = e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
  el.show = () => { const spots = [[.5, mid(), 1], [.33, mid() + .03, 1], [.67, mid() + .03, 1], [.5, mid(), 0]]; busy = true; spots.forEach(([a, b, c], i) => setTimeout(() => { if (!busy) return; tx = a; ty = b; want = c; go(); if (i === 3) busy = false; }, 800 + i * 750)); if (el.querySelector(".worn")) setTimeout(() => { const r = el.getBoundingClientRect(); if (!used && r.bottom > innerHeight * .4 && r.top < innerHeight * .6) to(1); }, 3700); };
  const on = e => { if (now || e.target.closest(".views")) return; busy = false; clearTimeout(hush); if (!want && !o) { aim(e); x = tx; y = ty; if (!still) { ray.classList.remove("act"); void ray.offsetWidth; ray.classList.add("act"); } } aim(e); want = 1; go(); };
  const off = () => { if (now) return; clearTimeout(hush); hush = setTimeout(() => { want = 0; go(); }, 120); };
  el.addEventListener("pointermove", on); el.addEventListener("pointerdown", on); el.addEventListener("pointerleave", off); el.addEventListener("pointercancel", off);
  const to = n => { if (n === now || winking) return; busy = false; clearTimeout(hush); wink(() => {
    now = n; const v = views[n].dataset.v; full = v === "Print"; el.classList.toggle("full", full); el.classList.toggle("on", v === "Worn");
    views.forEach((b, i) => b.setAttribute("aria-pressed", i === n)); x = tx = .5; y = ty = mid(); o = want = full ? 1 : 0; clearInterval(timer); timer = 0; paint();
    if (full && !still) { ray.classList.remove("act"); void ray.offsetWidth; ray.classList.add("act"); }
  }); };
  el.addEventListener("click", e => { used = true; const b = e.target.closest(".views button"); if (b) to(views.indexOf(b)); else if (!e.target.closest(".views")) to((now + 1) % views.length); });
});
addEventListener("scroll", ask, {passive:true}); addEventListener("resize", () => { ask(); if (!still) draw2(); }); move();
}
