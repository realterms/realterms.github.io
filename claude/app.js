const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const body = document.body;

/* ---------- copiar palabra + abrir chat ---------- */
const toast = $(".toast");
let tt;
function say(msg) { toast.textContent = msg; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 3600); }
async function copy(k) {
  try { await navigator.clipboard.writeText(k); return true; }
  catch { const t = document.createElement("textarea"); t.value = k; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} t.remove(); return ok; }
}
document.addEventListener("click", async (e) => {
  const a = e.target.closest("a[data-k]");
  if (!a) return;
  const k = a.dataset.k, ok = await copy(k);
  say(ok ? `Copiado «${k}». Pégalo en el chat y envíalo.` : `Escribe «${k}» en el chat de Instagram.`);
});

/* ---------- demos ---------- */
let lab;
async function openCard(card, button) {
  lab ??= import("./demos/lab.js");
  (await lab).openDemo(card, button);
}
$$(".svc .try").forEach((b) => b.addEventListener("click", () => openCard(b.closest(".svc"), b)));

/* ---------- entrada ---------- */
function entrance() {
  if (body.dataset.in) return; body.dataset.in = "1";
  const show = (el) => (el.style.opacity = 1);
  if (RM || !Element.prototype.animate) { $$(".pre").forEach(show); return; }
  const E = "cubic-bezier(.2,.8,.2,1)", o = { fill: "both", easing: E };
  const done = (a) => (a.onfinish = () => { try { a.commitStyles(); } catch {} a.cancel(); frame(); });
  const _an = Element.prototype.animate;
  const A = (el, k, op) => { const a = _an.call(el, k, op); done(a); return a; };
  $$(".tag").forEach((t, i) => A(t, [{ opacity: 0, transform: "translateY(-40px) rotate(-4deg)" }, { opacity: 1, transform: "none" }], { ...o, duration: 700, delay: 120 + i * 80, easing: "cubic-bezier(.3,1.5,.5,1)" }));
  A($(".wm"), [{ opacity: 0, transform: "translateY(60px)", clipPath: "inset(100% 0 0 0)" }, { opacity: 1, transform: "none", clipPath: "inset(0)" }], { ...o, duration: 1100, delay: 260 });
  A($(".script"), [{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { ...o, duration: 900, delay: 1050, easing: "cubic-bezier(.5,0,.3,1)" });
  A($(".intro"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { ...o, duration: 800, delay: 600 });
  A($(".hint"), [{ opacity: 0 }, { opacity: 0.9 }], { ...o, duration: 600, delay: 1800 });
  const badge = $(".badge");
  const drop = badge.animate([{ opacity: 0, transform: "translateY(-120%) rotate(8deg)" }, { opacity: 1, transform: "translateY(0) rotate(-3deg)", offset: 0.6 }, { transform: "rotate(1.6deg)", offset: 0.8 }, { opacity: 1, transform: "rotate(0)" }], { ...o, duration: 1500, delay: 700 });
  drop.onfinish = () => { try { drop.commitStyles(); } catch {} drop.cancel(); badge.style.transform = ""; frame(); badge.animate([{ rotate: "-1.1deg" }, { rotate: "1.1deg" }], { duration: 3200, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }); };
}
const paco = $(".paco");
Promise.race([Promise.all([document.fonts.ready, paco.complete ? 1 : new Promise((r) => (paco.onload = paco.onerror = r))]), new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(entrance));
setTimeout(entrance, 4000);

/* ---------- inmersión en el móvil ---------- */
const CASES = [
  { id: "piso", tt: "VISITA 3D", r: ["INMOBILIARIAS", "DEMO INTERACTIVA", "PALABRA · PISO"], k: "// visita 3d", tx: "— el cliente recorre el piso desde el sofá, lo ve de día y de noche, y reserva la visita él solo." },
  { id: "web", tt: "TU WEB, YA", r: ["REFORMAS · CLÍNICAS · BARES", "DEMO INTERACTIVA", "PALABRA · WEB"], k: "// página web", tx: "— eliges negocio y estilo, y la web entera se rehace al momento. El cliente pide presupuesto desde ella." },
  { id: "tienda", tt: "TIENDA ONLINE", r: ["COMERCIOS", "DEMO INTERACTIVA", "PALABRA · TIENDA"], k: "// tienda online", tx: "— eliges un color y cambia la tienda entera. Añadir y pagar, en tres toques." },
  { id: "respuesta", tt: "CHAT 24 H", r: ["PELUQUERÍAS · CLÍNICAS", "DEMO INTERACTIVA", "PALABRA · RESPUESTA"], k: "// respuesta automática", tx: "— a las dos de la mañana pregunta horario y precio. El chat contesta y le da cita." },
];
const dive = $("#dive"), stage = $(".stage"), phone = $(".phone"), scr = $(".scr"), bg = $(".bg");
const wm = $(".wm"), script = $(".script"), badge = $(".badge"), intro = $(".intro"), hint = $(".hint");
const vids = $$(".phone video"), flash = $(".flash");
const SCREEN = { x: 722, y: 535, w: 236, h: 440 }; // pantalla del móvil dentro de img/paco.webp (1080×1520)
const DIVE = 0.2;
let base, target, cur = -1, inCase = false, ticking = false;
function measure() {
  stage.style.transform = "";
  const r = paco.getBoundingClientRect(), k = r.width / 1080;
  base = { x: r.left + SCREEN.x * k, y: r.top + SCREEN.y * k, w: SCREEN.w * k, h: SCREEN.h * k };
  const t = scr.getBoundingClientRect();
  target = { x: t.left, y: t.top, w: t.width, h: t.height };
  frame();
}
function progress() {
  const r = dive.getBoundingClientRect(), range = dive.offsetHeight - innerHeight;
  return clamp(-r.top / range);
}
function frame() {
  ticking = false;
  if (!base) return;
  const p = progress();
  let d = clamp(p / DIVE);
  if (RM) d = d > 0.15 ? 1 : 0;
  const e = ease(d), S = target.h / base.h;
  const s = 1 + (S - 1) * e;
  const bc = [base.x + base.w / 2, base.y + base.h / 2], tc = [target.x + target.w / 2, target.y + target.h / 2];
  const cx = bc[0] + (tc[0] - bc[0]) * e, cy = bc[1] + (tc[1] - bc[1]) * e;
  stage.style.transform = d > 0 ? `translate(${cx - bc[0] * s}px,${cy - bc[1] * s}px) scale(${s})` : "";
  const out = clamp(d * 2.4);
  if (body.dataset.in) {
    wm.style.opacity = 1 - out; wm.style.transform = `translateY(${-50 * out}px)`;
    script.style.opacity = 1 - out;
    badge.style.opacity = 1 - out; badge.style.translate = `0 ${-120 * out}%`;
    intro.style.opacity = 1 - clamp(d * 4); intro.style.transform = `translateY(${-30 * d}px)`;
    hint.style.opacity = 0.9 * (1 - clamp(d * 5));
  }
  intro.style.visibility = d > 0.3 ? "hidden" : "";
  paco.style.opacity = 1 - smooth(0.82, 1, d);
  const ph = smooth(0.8, 0.98, d);
  phone.style.opacity = ph; phone.style.visibility = ph > 0 ? "visible" : "hidden";
  bg.style.setProperty("--dark", smooth(0.25, 0.9, d));
  const now = d >= 0.98;
  if (now !== inCase) { inCase = now; body.classList.toggle("in-case", now); if (now) enterCase(); else leaveCase(); }
  if (inCase) {
    const i = Math.min(CASES.length - 1, Math.floor(((p - DIVE) / (1 - DIVE)) * CASES.length));
    if (i !== cur) swap(Math.max(0, i));
  }
  body.classList.toggle("past", p >= 1);
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
addEventListener("resize", measure);
if (paco.complete) measure(); else paco.addEventListener("load", measure);
document.fonts.ready.then(measure);

const ticket = $(".ticket"), desc = $(".desc");
function fill(i) {
  const c = CASES[i];
  $(".tt").textContent = c.tt;
  $(".r1").textContent = c.r[0]; $(".r2").textContent = c.r[1]; $(".r3").textContent = c.r[2];
  $(".desc .k").textContent = c.k; $(".desc .tx").textContent = c.tx;
  $(".desc .nm").textContent = `${String(i + 1).padStart(2, "0")} / ${String(CASES.length).padStart(2, "0")}`;
  $(".navc.prev").classList.toggle("dim", i === 0);
}
function play(i) {
  vids.forEach((v, j) => {
    if (j === i) { if (v.preload === "none") { v.preload = "auto"; v.load(); } v.classList.add("on"); v.currentTime = 0; v.play().catch(() => {}); }
    else { v.classList.remove("on"); v.pause(); }
  });
  const n = vids[(i + 1) % vids.length]; if (n.preload === "none") { n.preload = "auto"; n.load(); }
}
function caseIn(first) {
  if (RM) return;
  ticket.animate([{ opacity: 0, transform: `${innerWidth <= 820 ? "translateX(-50%) " : ""}translateY(-60px) rotate(-6deg)` }, { opacity: 1, transform: `${innerWidth <= 820 ? "translateX(-50%) " : ""}translateY(6px) rotate(1.2deg)`, offset: 0.7 }, { opacity: 1, transform: innerWidth <= 820 ? "translateX(-50%)" : "none" }], { duration: 800, delay: first ? 150 : 0, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
  $$(".desc > *").forEach((el, k) => el.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: (first ? 250 : 80) + k * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }));
  flash.animate([{ opacity: 0 }, { opacity: first ? 0.55 : 0.35 }, { opacity: 0 }], { duration: first ? 600 : 420, easing: "ease-out" });
}
function swap(i) {
  const first = cur === -1;
  cur = i; fill(i); play(i); caseIn(first);
}
function enterCase() { cur = -1; }
function leaveCase() { vids.forEach((v) => { v.pause(); v.classList.remove("on"); }); cur = -1; }
function scrollToCase(i) {
  const range = dive.offsetHeight - innerHeight, top = dive.offsetTop;
  const p = i < 0 ? 0 : DIVE + ((i + 0.5) / CASES.length) * (1 - DIVE);
  scrollTo({ top: top + p * range, behavior: RM ? "auto" : "smooth" });
}
$(".navc.prev").onclick = () => scrollToCase(cur - 1);
$(".navc.next").onclick = () => (cur >= CASES.length - 1 ? $("#servicios").scrollIntoView({ behavior: RM ? "auto" : "smooth" }) : scrollToCase(cur + 1));
$(".trycase").onclick = (e) => openCard($("#s-" + CASES[Math.max(0, cur)].id), e.currentTarget);
$$('[data-go="case"]').forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); scrollToCase(0); }));
scr.addEventListener("click", () => inCase && openCard($("#s-" + CASES[Math.max(0, cur)].id), $(".trycase")));
addEventListener("keydown", (e) => {
  if (!inCase || document.querySelector("dialog[open]")) return;
  if (e.key === "ArrowRight") { e.preventDefault(); $(".navc.next").click(); }
  if (e.key === "ArrowLeft") { e.preventDefault(); $(".navc.prev").click(); }
});

/* ---------- manifiesto palabra a palabra ---------- */
const mf = $("#mf");
const Y = /^(contestan,|reservan|cobran|por|ti,)$/;
mf.innerHTML = mf.textContent.trim().split(/\s+/).map((w, i, a) => `<span class="w${Y.test(w) && i > a.length - 18 ? " y" : ""}">${w}</span>`).join(" ");
const words = $$(".w", mf);
function lit() {
  const r = mf.getBoundingClientRect(), vh = innerHeight;
  const t = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35));
  const n = RM ? words.length : Math.round(t * words.length);
  words.forEach((w, i) => w.classList.toggle("lit", i < n));
}
addEventListener("scroll", lit, { passive: true }); lit();
