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

/* ---------- entrada (una sola secuencia) ---------- */
function entrance() {
  if (body.dataset.in) return; body.dataset.in = "1";
  const els = $$(".pre");
  if (RM || !Element.prototype.animate) { els.forEach((el) => (el.style.opacity = 1)); return; }
  const E = "cubic-bezier(.2,.8,.2,1)";
  const A = (el, k, op) => { const a = el.animate(k, { fill: "both", easing: E, ...op }); a.onfinish = () => { try { a.commitStyles(); } catch {} a.cancel(); }; };
  $$(".tag").forEach((t, i) => A(t, [{ opacity: 0, transform: "translateY(-40px) rotate(-4deg)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: 120 + i * 80, easing: "cubic-bezier(.3,1.5,.5,1)" }));
  A($(".wm"), [{ opacity: 0, transform: "translateY(60px)", clipPath: "inset(100% 0 0 0)" }, { opacity: 1, transform: "none", clipPath: "inset(0)" }], { duration: 1100, delay: 200 });
  A($(".script"), [{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }], { duration: 900, delay: 900, easing: "cubic-bezier(.5,0,.3,1)" });
  A($(".h-txt"), [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 800, delay: 450 });
}
const paco = $(".paco");
Promise.race([Promise.all([document.fonts.ready, paco.complete ? 1 : new Promise((r) => (paco.onload = paco.onerror = r))]), new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(entrance));
setTimeout(entrance, 4000);
addEventListener("scroll", () => body.classList.toggle("past", scrollY > innerHeight * 0.6), { passive: true });

/* ---------- ¿qué negocio tienes? ---------- */
const SECT = {
  inmo: { n: "una inmobiliaria", k: ["PISO", "WEB", "RESPUESTA", "CRM", "LANDING", "GOOGLE"] },
  clinica: { n: "una clínica o centro", k: ["CITAS", "AGENDA", "RESPUESTA", "TELEFONO", "WEB", "GOOGLE"] },
  resto: { n: "un restaurante o bar", k: ["CARTA", "CITAS", "RESPUESTA", "GOOGLE", "TELEFONO", "WEB"] },
  tienda: { n: "una tienda", k: ["TIENDA", "RESPUESTA", "GOOGLE", "LANDING", "AUTO", "DATOS"] },
  reformas: { n: "reformas y oficios", k: ["PRESUPUESTO", "WEB", "RESPUESTA", "CRM", "GOOGLE", "AUTO"] },
};
const LABEL = { inmo: "Inmobiliaria", clinica: "Clínica o centro", resto: "Restaurante o bar", tienda: "Tienda", reformas: "Reformas y oficios", otro: "Todos" };
const grid = $(".grid"), cards = $$(".svc", grid), filt = $(".filt"), lead = $("#sv-lead"), LEAD0 = lead.textContent;
filt.innerHTML = Object.keys(LABEL).map((k) => `<button type="button" data-sec="${k}" aria-pressed="false">${LABEL[k]}</button>`).join("");
function pick(sec, jump) {
  const S = SECT[sec];
  cards.forEach((c) => { const key = c.id.slice(2).toUpperCase(), r = S ? S.k.indexOf(key) : -1; c.classList.toggle("match", r >= 0); c.style.order = r >= 0 ? r : 100 + +c.dataset.i; });
  lead.textContent = S ? `Para ${S.n}, empieza por estas ${S.k.length}. Ábrelas y pruébalas como si fueras tu cliente. Debajo tienes el resto.` : LEAD0;
  $$("[data-sec]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sec === sec));
  try { S ? localStorage.setItem("rt-sec", sec) : localStorage.removeItem("rt-sec"); } catch {}
  if (jump) $("#servicios").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-sec]"); if (b) pick(b.dataset.sec, !!b.closest(".pick")); });
try { const s = localStorage.getItem("rt-sec"); if (SECT[s]) pick(s, false); } catch {}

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
