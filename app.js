const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(pointer: fine)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* boot screen, once per visit, click or key skips */
(() => {
  let seen = false;
  try { seen = sessionStorage.getItem("booted"); sessionStorage.setItem("booted", "1"); } catch {}
  if (seen || calm || location.hash) return;
  const boot = $("#boot"), box = boot.firstElementChild;
  root.classList.add("booting");
  const end = () => { boot.classList.add("out"); setTimeout(() => root.classList.remove("booting"), 360); };
  ["> PIPELINE: AUTOMATED CHECKS · HUMAN FINAL CALL", "> SOURCES · DRAFT · SCAN · VERIFY", "> BUILDER: ASEEM RAJVANSHI, BENGALURU", "> OVERFITTED · READY █"]
    .forEach((line, i) => setTimeout(() => box.insertAdjacentHTML("beforeend", `<div>${line}</div>`), 80 + i * 260));
  setTimeout(end, 1600);
  boot.onclick = end;
  addEventListener("keydown", end, { once: true });
})();

/* letters scramble into place */
function scramble(el) {
  if (calm || el.dataset.busy) return;
  const text = (el.dataset.text ??= el.textContent), chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#@$%&*";
  let f = 0;
  el.dataset.busy = 1;
  const t = setInterval(() => {
    el.textContent = [...text].map((c, i) => (c === " " || c === "." || c === "·" || i < (f / 18) * text.length) ? c : chars[rnd(0, chars.length) | 0]).join("");
    if (++f > 18) { clearInterval(t); el.textContent = text; delete el.dataset.busy; }
  }, 34);
}

/* headings reveal word by word */
$$(".words").forEach((h) => {
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let i = 0;
  nodes.forEach((n) => {
    const frag = document.createDocumentFragment();
    n.data.split(/(\s+)/).forEach((w) => {
      if (!w.trim()) return frag.append(w);
      const s = document.createElement("span");
      s.textContent = w; s.style.setProperty("--i", i++);
      frag.append(s);
    });
    n.replaceWith(frag);
  });
});
const seer = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  if (e.target.matches(".scramble")) scramble(e.target);
  seer.unobserve(e.target);
}), { threshold: 0.15 });
$$(".rise,.words,.scramble").forEach((el) => seer.observe(el));
$$(".scramble").forEach((el) => el.addEventListener("mouseenter", () => scramble(el)));

/* pipeline ring: one arc per stage */
const steps = $$(".steps li"), svg = $(".orbit svg"), R = 88, C = 2 * Math.PI * R;
const arcs = steps.map((_, i) => {
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  const len = C / steps.length;
  Object.entries({ cx: 100, cy: 100, r: R, "stroke-dasharray": `${len - 12} ${C - len + 12}`, "stroke-dashoffset": -i * len })
    .forEach(([k, v]) => c.setAttribute(k, v));
  svg.append(c);
  return c;
});

/* one scroll handler: progress bar, star drift, ring, journey, active nav */
const links = $$(".bar nav a"), navInk = $(".bar .ink"), road = $(".road"), stops = $$(".road li");
let current = null;
function slide(ink, el) {
  ink.style.opacity = el ? 1 : 0;
  if (!el) return;
  /* the leading edge moves first and the trailing edge catches up */
  const right = el.offsetLeft > ink.offsetLeft;
  ink.style.transition = calm ? "none" : `left ${right ? 0.42 : 0.2}s var(--ease), right ${right ? 0.2 : 0.42}s var(--ease), opacity .2s`;
  ink.style.left = el.offsetLeft + "px";
  ink.style.right = ink.parentElement.clientWidth - el.offsetLeft - el.offsetWidth + "px";
}
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  $("#progress").style.scale = `${max ? scrollY / max : 0} 1`;
  if (!calm) $("#stars").style.setProperty("--drift", `${-((scrollY * 0.12) % innerHeight)}px`);

  const mid = innerHeight * (innerWidth > 860 ? 0.55 : 0.75);
  let at = 0;
  steps.forEach((li, i) => { if (li.getBoundingClientRect().top < mid) at = i; });
  steps.forEach((li, i) => li.classList.toggle("on", i === at));
  arcs.forEach((c, i) => c.classList.toggle("lit", i <= at));
  $("#stagename").textContent = $("h3", steps[at]).textContent;

  const r = road.getBoundingClientRect();
  const fill = clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1);
  road.style.setProperty("--fill", fill * 100 + "%");
  stops.forEach((li) => li.classList.toggle("on", li.offsetTop < fill * r.height + 40));

  let on = null;
  links.forEach((a) => { if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.4) on = a; });
  if (on !== current) {
    current?.classList.remove("on"); on?.classList.add("on");
    current = on; slide(navInk, on);
  }
}
let queued = false;
addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onScroll(); });
}, { passive: true });
$(".bar nav").addEventListener("pointerover", (e) => e.target.matches("a") && slide(navInk, e.target));
$(".bar nav").addEventListener("pointerleave", () => slide(navInk, current));

/* spotlight, magnetic buttons, portrait tilt */
addEventListener("pointermove", (e) => {
  const card = e.target.closest?.(".spot");
  if (card) {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - r.left + "px");
    card.style.setProperty("--y", e.clientY - r.top + "px");
  }
}, { passive: true });
$$(".magnet").forEach((b) => { b.innerHTML = `<span>${b.innerHTML}</span>`; });
if (mouse && !calm) {
  $$(".magnet").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", (e.clientX - r.left - r.width / 2) * 0.18 + "px");
      b.style.setProperty("--my", (e.clientY - r.top - r.height / 2) * 0.3 + "px");
    });
    b.addEventListener("pointerleave", () => { b.style.removeProperty("--mx"); b.style.removeProperty("--my"); });
  });
  const shot = $(".portrait");
  shot.addEventListener("pointermove", (e) => {
    const r = shot.getBoundingClientRect();
    shot.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 14 + "deg");
    shot.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * 10 + "deg");
  });
  shot.addEventListener("pointerleave", () => { shot.style.removeProperty("--ry"); shot.style.removeProperty("--rx"); });
}

/* expanding project cards */
$$(".toggle").forEach((b) => b.addEventListener("click", () => {
  const open = b.closest(".proj").classList.toggle("open");
  b.setAttribute("aria-expanded", open);
  b.lastElementChild.textContent = open ? "Less" : "More";
}));

/* publication cards: one open at a time, expanding in place */
$$(".pubhead").forEach((b) => b.addEventListener("click", () => {
  const card = b.closest(".pub"), open = !card.classList.contains("open");
  $$(".pub.open").forEach((c) => { c.classList.remove("open"); $(".pubhead", c).setAttribute("aria-expanded", false); });
  card.classList.toggle("open", open);
  b.setAttribute("aria-expanded", open);
}));
seer.observe($(".portrait"));

/* publications: filter and sort, animated where the browser can */
const list = $(".pubs"), tabs = $$(".tabs button"), tabInk = $(".tabs .ink");
const animate = (change) => (document.startViewTransition && !calm) ? document.startViewTransition(change) : change();
tabs.forEach((b) => b.addEventListener("click", () => {
  tabs.forEach((t) => t.setAttribute("aria-pressed", t === b));
  slide(tabInk, b);
  animate(() => $$("li", list).forEach((li) => { li.hidden = b.dataset.f !== "all" && li.dataset.g !== b.dataset.f; }));
}));
$("#sort").addEventListener("click", (e) => {
  const old = e.target.dataset.dir === "new";
  e.target.dataset.dir = old ? "old" : "new";
  e.target.textContent = old ? "Oldest first" : "Newest first";
  animate(() => list.append(...$$("li", list).sort((a, b) => (old ? 1 : -1) * a.dataset.k.localeCompare(b.dataset.k))));
});

/* command palette */
const palette = $("#palette"), query = $("input", palette), results = $("ul", palette);
const entries = [
  ...links.map((a) => [a.textContent, a.getAttribute("href")]),
  ...$$(".tile").map((a) => [a.querySelector("strong").textContent, a.href]),
  ...$$(".pubs li").map((li) => [li.querySelector("strong").textContent, li.querySelector("a").href]),
];
let pick = 0;
function draw() {
  const q = query.value.toLowerCase();
  results.replaceChildren(...entries.filter(([t]) => t.toLowerCase().includes(q)).map(([t, href], i) => {
    const li = document.createElement("li"), a = document.createElement("a");
    a.textContent = t; a.href = href; a.className = i === pick ? "on" : "";
    a.onclick = () => palette.close();
    li.append(a);
    return li;
  }));
  results.children[pick]?.scrollIntoView({ block: "nearest" });
}
function openPalette() {
  if (palette.open) return palette.close();
  query.value = ""; pick = 0; draw(); palette.showModal(); document.body.classList.add("menu-open");
}
palette.addEventListener("close", () => document.body.classList.remove("menu-open"));
palette.addEventListener("click", (e) => e.target === palette && palette.close());
$("#menu").addEventListener("click", openPalette);
query.addEventListener("input", () => { pick = 0; draw(); });
query.addEventListener("keydown", (e) => {
  const n = results.children.length;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pick = (pick + (e.key === "ArrowDown" ? 1 : n - 1)) % (n || 1); draw(); }
  if (e.key === "Enter") results.children[pick]?.firstChild.click();
});
addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); } });

$("#copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  const label = b.firstElementChild;
  try { await navigator.clipboard.writeText(b.dataset.mail); label.textContent = "Copied ✓"; b.classList.add("done"); }
  catch { label.textContent = "Copy failed"; }
  setTimeout(() => { label.textContent = "Copy address"; b.classList.remove("done"); }, 1800);
});

/* hero: underfit to overfitted, with draggable data */
const canvas = $("#fit"), ctx = canvas.getContext("2d"), dial = $("#fitness"), face = $("#catface");
const N = 14;
let pts = [], shown = null, W = 0, H = 0, held = null, mood = "";
function reshuffle() {
  const phase = rnd(0, 6);
  pts = Array.from({ length: N }, (_, i) => {
    const x = 0.04 + (i / (N - 1)) * 0.92;
    return { x, y: clamp(0.5 + Math.sin(x * 5 + phase) * 0.2 + rnd(-0.17, 0.17), 0.08, 0.92) };
  });
}
function curve(x, t) {
  const mean = (k) => pts.reduce((s, p) => s + p[k], 0) / N;
  const mx = mean("x"), my = mean("y");
  const slope = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const line = my + slope * (x - mx);
  let top = 0, bottom = 0;
  pts.forEach((p) => { const w = Math.exp(-(((x - p.x) / 0.085) ** 2)); top += w * p.y; bottom += w; });
  const smooth = top / bottom;
  if (t <= 0.5) return line + (smooth - line) * t * 2;
  let i = 0;
  while (i < N - 2 && x > pts[i + 1].x) i++;
  const [a, b, c, d] = [pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, N - 1)]];
  const u = clamp((x - b.x) / (c.x - b.x), 0, 1), k = 0.5 + (t - 0.5) * 1.6;
  const m1 = (c.y - a.y) * k * 1.6, m2 = (d.y - b.y) * k * 1.6;
  const u2 = u * u, u3 = u2 * u;
  const wiggly = (2 * u3 - 3 * u2 + 1) * b.y + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * c.y + (u3 - u2) * m2;
  return smooth + (wiggly - smooth) * (t - 0.5) * 2;
}
function size() {
  const dpr = devicePixelRatio || 1;
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function paint() {
  const t = dial.value / 100;
  const target = Array.from({ length: 221 }, (_, i) => curve(0.04 + (i / 220) * 0.92, t));
  shown = shown && !calm ? shown.map((v, i) => v + (target[i] - v) * 0.2) : target;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(0,255,136,.09)"; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let g = 1; g < 6; g++) { ctx.moveTo(0, (g * H) / 6); ctx.lineTo(W, (g * H) / 6); ctx.moveTo((g * W) / 6, 0); ctx.lineTo((g * W) / 6, H); }
  ctx.stroke();
  ctx.beginPath();
  shown.forEach((y, i) => ctx[i ? "lineTo" : "moveTo"]((0.04 + (i / 220) * 0.92) * W, y * H));
  ctx.strokeStyle = "#00ff88"; ctx.lineWidth = 3; ctx.shadowColor = "#00ff88"; ctx.shadowBlur = 14; ctx.stroke();
  ctx.shadowBlur = 0;
  pts.forEach((p) => {
    ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p === held ? 9 : 5.5, 0, 7);
    ctx.fillStyle = p === held ? "#00ff88" : "#e8f5e8"; ctx.fill();
  });
  const now = t < 0.3 ? "Underfit" : t > 0.72 ? "Overfitted." : "Just right";
  if (now !== mood) {
    mood = now;
    $("#fitname").textContent = now;
    face.src = now === "Underfit" ? "cat-thinking.webp" : now === "Overfitted." ? "cat-surprised.webp" : "cat.webp";
    face.classList.add("pop"); setTimeout(() => face.classList.remove("pop"), 180);
  }
}
/* redraw only while something is still moving, and only on screen */
let frame = 0, visible = true;
function wake() {
  if (frame || !visible) return;
  frame = requestAnimationFrame(function step() {
    const before = shown?.slice();
    paint();
    const moving = held || !before || shown.some((v, i) => Math.abs(v - before[i]) > 0.0004);
    frame = moving ? requestAnimationFrame(step) : 0;
  });
}
const spot = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
canvas.addEventListener("pointerdown", (e) => {
  const m = spot(e);
  held = pts.find((p) => Math.hypot((p.x - m.x) * W, (p.y - m.y) * H) < 24) || null;
  if (held) { canvas.setPointerCapture(e.pointerId); canvas.classList.add("drag"); wake(); }
});
canvas.addEventListener("pointermove", (e) => { if (held) held.y = clamp(spot(e).y, 0.05, 0.95); });
["pointerup", "pointercancel"].forEach((n) => canvas.addEventListener(n, () => { held = null; canvas.classList.remove("drag"); wake(); }));
let touched = false;
dial.addEventListener("input", () => { touched = true; wake(); });
$("#reshuffle").addEventListener("click", () => { reshuffle(); wake(); });
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
addEventListener("resize", () => { size(); wake(); slide(navInk, current); onScroll(); });

/* shooting stars, ported from the old overfitted.tech layout */
const sky = $("#meteors");
if (!calm) $$("i", sky).forEach((el, i) => {
  const comet = el.classList.contains("comet");
  const run = () => {
    if (document.hidden || $$(".go", sky).length >= 2) return setTimeout(run, rnd(800, 1600));
    const ang = comet ? rnd(25, 40) : rnd(33, 57), dist = comet ? rnd(650, 850) : rnd(260, 340), rad = (ang * Math.PI) / 180;
    el.style.left = rnd(0, 70) + "%"; el.style.top = rnd(0, 55) + "%";
    Object.entries({ "--len": (comet ? rnd(280, 360) : rnd(130, 240)) + "px", "--a": ang + "deg", "--dx": Math.cos(rad) * dist + "px", "--dy": Math.sin(rad) * dist + "px" })
      .forEach(([k, v]) => el.style.setProperty(k, v));
    el.classList.add("go");
  };
  el.addEventListener("animationend", () => { el.classList.remove("go"); setTimeout(run, comet ? rnd(10000, 20000) : rnd(3500, 9000)); });
  setTimeout(run, comet ? rnd(4000, 8000) : 400 + i * 1500);
});

reshuffle(); size(); paint(); onScroll(); slide(tabInk, tabs[0]);
document.fonts.ready.then(() => slide(tabInk, tabs[0]));
/* a short demo sweep so visitors see the slider does something */
if (!calm) setTimeout(() => {
  if (touched) return;
  const t0 = performance.now();
  requestAnimationFrame(function sweep(now) {
    if (touched) return;
    const u = Math.min((now - t0) / 2600, 1);
    dial.value = 50 + Math.sin(u * Math.PI) * 50;
    wake();
    if (u < 1) requestAnimationFrame(sweep);
  });
}, 2600);

/* star field: two layers so one can twinkle over the other */
function sky2() {
  const dpr = devicePixelRatio || 1;
  $$("#stars canvas").forEach((cv, layer) => {
    const w = innerWidth, h = innerHeight, g = cv.getContext("2d");
    cv.width = w * dpr; cv.height = h * 2 * dpr;
    g.scale(dpr, dpr);
    for (let i = 0, n = (w * h) / (layer ? 11000 : 4200); i < n; i++) {
      const x = rnd(0, w), y = rnd(0, h), r = layer ? rnd(0.8, 1.7) : rnd(0.4, 1.1);
      g.fillStyle = Math.random() < 0.3 ? `rgba(0,255,136,${rnd(0.45, 0.95)})` : `rgba(214,255,232,${rnd(0.35, 0.9)})`;
      [y, y + h].forEach((yy) => { g.beginPath(); g.arc(x, yy, r, 0, 7); g.fill(); });
    }
  });
}
sky2();
let skyWidth = innerWidth;
addEventListener("resize", () => { if (innerWidth !== skyWidth) { skyWidth = innerWidth; sky2(); } });

/* a loop that only runs while its panel is shown and on screen */
function loop(panel, step) {
  let id = 0, seen = false;
  const run = (t) => { step(t); id = seen && !panel.hidden && !calm ? requestAnimationFrame(run) : 0; };
  const wake = () => { if (!id && !panel.hidden) id = requestAnimationFrame(run); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(panel);
  return wake;
}

/* particles that find the signal; they gather when scrolled into view */
const swarm = (() => {
  const panel = $('[data-hero="swarm"]'), cv = $("#swarm"), g = cv.getContext("2d");
  const shapes = ["cat", "AI", "?", "noise"], names = { cat: "Signal from noise", AI: "Written and run by AI", "?": "Built out of curiosity", noise: "Pure noise" };
  let at = 0, W = 0, H = 0, parts = [], pointer = null;
  function targets(shape) {
    if (shape === "noise") return [];
    if (shape === "cat") {
      const size = Math.min(W * 0.86, (H * 0.96) / CAT_RATIO);
      return CAT_DOTS.map(([x, y, l, eye]) => ({ x: (W - size) / 2 + x * size, y: (H - size * CAT_RATIO) / 2 + y * size, c: eye ? "#f2dc62" : `rgb(${l * 0.55 | 0},${Math.min(255, l + 70)},${l * 0.7 + 30 | 0})` }));
    }
    const off = document.createElement("canvas"), o = off.getContext("2d");
    off.width = W; off.height = H;
    o.font = `800 ${H * 0.8}px Jakarta, sans-serif`; o.textAlign = "center"; o.textBaseline = "middle";
    o.fillText(shape, W / 2, H / 2);
    const data = o.getImageData(0, 0, W, H).data, list = [];
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) if (data[(y * W + x) * 4 + 3] > 128) list.push({ x, y, c: "#00ff88" });
    return list;
  }
  function aim() {
    W = cv.clientWidth; H = cv.clientHeight;
    if (!W) return;
    const dpr = devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const t = targets(shapes[at]);
    const count = Math.max(t.length, parts.length, 700);
    while (parts.length < count) parts.push({ x: rnd(0, W), y: rnd(0, H), vx: 0, vy: 0 });
    parts.forEach((p, i) => {
      p.t = i < t.length ? t[i] : null;
      if (!p.t) { p.hx = rnd(0, W); p.hy = rnd(0, H); }
    });
    $("#swarmname").textContent = names[shapes[at]];
  }
  const wake = loop(panel, () => {
    g.clearRect(0, 0, W, H);
    parts.forEach((p) => {
      const tx = p.t ? p.t.x : p.hx, ty = p.t ? p.t.y : p.hy;
      if (calm) { p.x = tx; p.y = ty; }
      p.vx = (p.vx + (tx - p.x) * 0.012) * 0.86; p.vy = (p.vy + (ty - p.y) * 0.012) * 0.86;
      if (pointer) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy) || 1;
        if (d < 70) { p.vx += (dx / d) * (70 - d) * 0.06; p.vy += (dy / d) * (70 - d) * 0.06; }
      }
      if (!p.t) { p.vx += rnd(-0.12, 0.12); p.vy += rnd(-0.12, 0.12); }
      p.x += p.vx; p.y += p.vy;
      g.globalAlpha = p.t ? 1 : 0.35;
      g.fillStyle = p.t ? p.t.c : "#9fe8c2";
      g.fillRect(p.x - 1.8, p.y - 1.8, 3.6, 3.6);
    });
    g.globalAlpha = 1;
  });
  cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); pointer = { x: e.clientX - r.left, y: e.clientY - r.top }; });
  cv.addEventListener("pointerleave", () => { pointer = null; });
  cv.addEventListener("click", () => { at = (at + 1) % shapes.length; aim(); wake(); });
  addEventListener("resize", () => { if (!panel.hidden) aim(); });
  return () => { at = 0; parts = []; aim(); wake(); };
})();

swarm();
