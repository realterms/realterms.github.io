/* Diseñador de jardín con presupuesto orientativo. El cliente toca cada zona del jardín, elige entre opciones y ve el precio
   moverse al momento; al final pide presupuesto con unas pocas preguntas.
   Imágenes: escena propia renderizada en Blender por capas (PUBLICAR/WEB/jardin3d/jardin.py) con modelos, texturas y cielo CC0
   de Poly Haven. Código, textos y diseño propios. Negocio y precios de ejemplo. */
const IMG = "img/jardin/";
const ZONAS = [
  { id: "suelo", n: "Suelo", p: [11, 84], o: [["cesped", "Césped natural", 2400], ["grava", "Grava clara", 1900], ["corteza", "Tierra y corteza", 1300]] },
  { id: "camino", n: "Camino", p: [56.9, 80], o: [["ladrillo", "Ladrillo en espiga", 2900], ["pasaderas", "Pasaderas de piedra", 1700], ["grava", "Camino de grava", 900]] },
  { id: "borde", n: "Borde de la valla", p: [44.4, 43], o: [["verde", "Helechos y olivos", 2100], ["flores", "Flores de temporada", 1600], ["crasas", "Crasas y piedra", 1800]] },
  { id: "elemento", n: "Rincón destacado", p: [78.7, 40], o: [["arbol", "Olivo adulto", 1900], ["macetas", "Grupo de macetas", 750], ["rocas", "Rocas con musgo", 650]] },
  { id: "estar", n: "Zona de estar", p: [19.5, 47], o: [["mesa", "Mesa y dos sillas", 1400], ["banco", "Banco y maceta", 950], ["abierto", "Solo la losa", 600]] },
];
const ESTILOS = [
  ["Mediterráneo", { suelo: "cesped", camino: "ladrillo", borde: "verde", elemento: "arbol", estar: "mesa" }],
  ["Jardín de flores", { suelo: "cesped", camino: "pasaderas", borde: "flores", elemento: "macetas", estar: "banco" }],
  ["Bajo consumo de agua", { suelo: "grava", camino: "grava", borde: "crasas", elemento: "rocas", estar: "abierto" }],
];
const AREAS = [["Menos de 25 m²", 0.6], ["25 a 50 m²", 1], ["50 a 100 m²", 1.7], ["100 a 200 m²", 2.9], ["Más de 200 m²", 4.2]];
const eur = (n) => n.toLocaleString("es-ES", { maximumFractionDigits: 0 }) + " €";
const ic = {
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', back: '<path d="m15 18-6-6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', check: '<path d="m5 12 5 5L20 7"/>', pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h0"/>',
};
const svg = (k, c = "") => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;

const css = `
.gd{--g:#1d4a37;--g2:#2f6b50;--ink:#17201b;--mute:#66706a;--line:rgba(23,32,27,.1);--card:rgba(255,255,255,.94);position:absolute;inset:0;display:flex;flex-direction:column;background:#e9ece6;color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal}
.gd *{box-sizing:border-box}
.gd .hd{height:58px;flex:none;display:flex;align-items:center;gap:14px;padding:0 18px;background:#fbfbf8;border-bottom:1px solid var(--line);z-index:5}
.gd .lg{display:flex;align-items:center;gap:9px;min-width:0}
.gd .lg i{width:30px;height:30px;border-radius:9px;background:var(--g);display:grid;place-items:center;flex:none}
.gd .lg i svg{width:18px;height:18px;fill:none;stroke:#cfe8d6;stroke-width:1.8}
.gd .lg b{display:block;font-size:17px;letter-spacing:-.02em;line-height:1}
.gd .lg small{display:flex;align-items:center;gap:3px;font-size:11.5px;color:var(--mute);margin-top:3px}
.gd .lg small svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2}
.gd .tt{flex:1;text-align:center;font-size:15px;font-weight:600;color:#3a443e}
.gd .tools{display:flex;align-items:center;gap:4px}
#lab .gd .tb{width:36px;height:36px;min-height:0;padding:0;border-radius:10px;border:0;background:transparent;color:#3a443e;display:grid;place-items:center;box-shadow:none}
#lab .gd .tb:disabled{opacity:.3}
#lab .gd .tb:hover:not(:disabled){background:#eef0eb}
.gd .tb svg,.gd .pv svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#lab .gd .pv{display:flex;align-items:center;gap:7px;min-height:36px;padding:0 12px;border-radius:10px;border:0;background:transparent;color:#3a443e;font:600 14px "Inter Tight"!important;box-shadow:none}
#lab .gd .pv[aria-pressed=true]{background:var(--g);color:#fff}
.gd .st{position:relative;flex:1;min-height:0;overflow:hidden;background:#cfd8cf}
.gd .in{position:absolute;left:0;top:0;transform-origin:0 0}
.gd .in img{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity .45s ease;user-select:none;-webkit-user-drag:none}
#lab .gd .hs{position:absolute;width:34px;height:34px;min-height:0;padding:0;margin:-17px 0 0 -17px;border-radius:50%;border:1.5px solid rgba(255,255,255,.95);background:rgba(255,255,255,.28);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;display:grid;place-items:center;box-shadow:0 4px 14px rgba(0,0,0,.18);transition:transform .2s,background .2s,opacity .25s;z-index:2}
#lab .gd .hs::after{content:"";position:absolute;inset:-7px;border-radius:50%;border:1.5px solid rgba(255,255,255,.55);animation:gdp 2.4s ease-out infinite}
@keyframes gdp{0%{transform:scale(.7);opacity:1}100%{transform:scale(1.35);opacity:0}}
.gd .hs svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;transition:transform .2s}
#lab .gd .hs:hover{transform:scale(1.1);background:rgba(255,255,255,.45)}
#lab .gd .hs.on{background:var(--g);border-color:#fff}
#lab .gd .hs.on svg{transform:rotate(45deg)}
#lab .gd .hs.on::after{animation:none;opacity:0}
.gd.prev .hs,.gd.prev .pop,.gd.prev .sty{opacity:0;pointer-events:none}
.gd .pop{position:absolute;width:262px;background:var(--card);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:16px;box-shadow:0 18px 50px rgba(15,25,20,.25),0 0 0 1px rgba(255,255,255,.6) inset;padding:12px;z-index:4;transform-origin:var(--ox,0) var(--oy,0);animation:gdin .22s cubic-bezier(.2,.9,.3,1.2)}
@keyframes gdin{from{opacity:0;transform:scale(.92)}}
.gd .pop header{display:flex;align-items:center;justify-content:space-between;padding:2px 2px 8px}
.gd .pop header b{font-size:15px}
#lab .gd .pop .cx{width:28px;height:28px;min-height:0;padding:0;border:0;border-radius:8px;background:transparent;color:var(--mute);display:grid;place-items:center;box-shadow:none}
.gd .pop .cx svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2}
.gd .ops{display:grid;gap:4px}
#lab .gd .op{display:grid;grid-template-columns:44px 1fr 20px;align-items:center;gap:10px;width:100%;min-height:0;padding:6px;border-radius:11px;border:0;background:transparent;color:var(--ink);text-align:left;font:600 13.5px/1.2 "Inter Tight"!important;box-shadow:none;transition:background .15s}
#lab .gd .op:hover{background:rgba(29,74,55,.06)}
#lab .gd .op[aria-pressed=true]{background:rgba(29,74,55,.09)}
.gd .op img{width:44px;height:44px;border-radius:9px;object-fit:cover;display:block}
.gd .op small{display:block;font-weight:500;color:var(--mute);font-size:12px;margin-top:3px;font-variant-numeric:tabular-nums}
.gd .op i{width:20px;height:20px;border-radius:50%;border:1.5px solid #c9cfca;display:grid;place-items:center}
.gd .op[aria-pressed=true] i{background:var(--g);border-color:var(--g)}
.gd .op i svg{width:12px;height:12px;fill:none;stroke:#fff;stroke-width:3;opacity:0}
.gd .op[aria-pressed=true] i svg{opacity:1}
.gd .sty{position:absolute;left:16px;bottom:16px;display:flex;gap:8px;padding:8px;background:var(--card);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:16px;box-shadow:0 10px 30px rgba(15,25,20,.18);z-index:3;transition:opacity .25s}
#lab .gd .sty button{display:grid;gap:5px;width:92px;min-height:0;padding:0 0 6px;border:0;border-radius:11px;background:transparent;color:var(--ink);font:600 12px/1.15 "Inter Tight"!important;text-align:center;box-shadow:none;overflow:hidden}
.gd .sty img{width:92px;height:56px;object-fit:cover;border-radius:10px;display:block;outline:2px solid transparent;outline-offset:-2px;transition:outline-color .15s}
#lab .gd .sty button[aria-pressed=true] img{outline-color:var(--g)}
.gd .est{position:absolute;right:16px;bottom:16px;width:236px;background:var(--card);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:16px;box-shadow:0 10px 30px rgba(15,25,20,.18);padding:14px;z-index:3}
.gd .est span{display:flex;align-items:center;gap:5px;font-size:12px;color:var(--mute)}
.gd .est span svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:2}
.gd .est strong{display:block;font-size:30px;letter-spacing:-.03em;margin:4px 0 2px;font-variant-numeric:tabular-nums}
.gd .est em{font-style:normal;font-size:12px;color:var(--mute)}
#lab .gd .cta{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:44px;margin-top:10px;border:0;border-radius:12px;background:var(--g);color:#fff;font:700 14.5px "Inter Tight"!important;box-shadow:0 6px 16px rgba(29,74,55,.35)}
#lab .gd .cta:hover{background:var(--g2)}
.gd .cta svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2}
.gd .bump{animation:gdb .35s ease}
@keyframes gdb{40%{transform:scale(1.06);color:var(--g2)}}
.gd .tag{position:absolute;top:12px;left:12px;z-index:3;font-size:11.5px;font-weight:600;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.85);color:#3a443e}
.gd .scr{position:absolute;inset:0;z-index:8;background:rgba(20,30,25,.28);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);display:grid;place-items:center;padding:16px;animation:gdf .25s}
@keyframes gdf{from{opacity:0}}
.gd .qz{width:min(440px,100%);max-height:100%;overflow:auto;background:#fff;border-radius:20px;box-shadow:0 30px 80px rgba(10,20,15,.35);padding:16px 20px 20px;animation:gdin .25s cubic-bezier(.2,.9,.3,1.1)}
.gd .qz nav{display:flex;align-items:center;justify-content:space-between;color:var(--mute);font-size:13px;margin-bottom:12px}
#lab .gd .qz nav button{display:flex;align-items:center;gap:3px;min-height:30px;padding:0 6px;border:0;background:transparent;color:var(--mute);font:600 13px "Inter Tight"!important;box-shadow:none}
.gd .qz nav svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2}
.gd .pbar{height:3px;border-radius:3px;background:#edf0ec;margin-bottom:16px;overflow:hidden}
.gd .pbar i{display:block;height:100%;background:var(--g);transition:width .3s}
.gd .qz h4{font:700 25px/1.15 "Inter Tight";letter-spacing:-.025em;margin:0 0 4px}
.gd .qz p{color:var(--mute);font-size:14px;margin:0 0 14px}
#lab .gd .ch{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:50px;margin-bottom:8px;padding:0 14px;border:1px solid #e3e7e3;border-radius:12px;background:#fff;color:var(--ink);font:600 14.5px "Inter Tight"!important;box-shadow:none;transition:border-color .15s,background .15s}
#lab .gd .ch:hover{border-color:var(--g);background:#f5f8f5}
.gd .ch svg{width:16px;height:16px;fill:none;stroke:#9aa39d;stroke-width:2}
#lab .gd .qz label{display:grid!important;gap:6px;font-size:13px;font-weight:600;margin-bottom:12px}
.gd .qz input{width:100%;min-height:48px;padding:0 14px;border:1px solid #d9ded9;border-radius:12px;font:500 15px "Inter Tight";color:var(--ink);background:#fff}
.gd .qz input:focus{outline:2px solid var(--g);outline-offset:1px;border-color:transparent}
.gd .qz .err{color:#b3261e;font-size:12.5px;font-weight:600;min-height:16px;margin:-6px 0 8px}
.gd .sum{display:grid;gap:7px;padding:12px 14px;border-radius:12px;background:#f4f6f3;font-size:13.5px;margin:12px 0}
.gd .sum div{display:flex;justify-content:space-between;gap:10px}.gd .sum span{color:var(--mute)}
.gd .ok{width:52px;height:52px;border-radius:50%;background:#e3efe7;display:grid;place-items:center;margin-bottom:12px}
.gd .ok svg{width:26px;height:26px;fill:none;stroke:var(--g);stroke-width:2.6}
@media (max-width:760px){
  .gd .hd{height:52px;padding:0 12px}.gd .tt,.gd .pv span{display:none}.gd .lg b{font-size:15px}.gd .lg{flex:1}.gd .lg>div{min-width:0}.gd .lg small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .gd .st{flex:none}
  .gd .sty{position:static;margin:10px 12px 0;justify-content:space-between;box-shadow:none;background:#fff;padding:6px}
  #lab .gd .sty button{width:auto;flex:1}.gd .sty img{width:100%;height:46px}
  .gd .mob{flex:1;min-height:0;overflow:auto;padding-bottom:98px}
  .gd .zt{display:flex;gap:6px;overflow-x:auto;padding:12px 12px 4px;scrollbar-width:none}
  #lab .gd .zt button{flex:none;min-height:36px;padding:0 13px;border-radius:999px;border:1px solid #d7ddd7;background:#fff;color:var(--ink);font:600 13px "Inter Tight"!important;box-shadow:none}
  #lab .gd .zt button[aria-pressed=true]{background:var(--g);border-color:var(--g);color:#fff}
  .gd .pop{position:static;width:auto;margin:6px 12px 0;animation:none;box-shadow:none;background:#fff}
  #lab .gd .pop header .cx{display:none}
  .gd .est{left:10px;right:10px;bottom:10px;width:auto;display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:12px;padding:10px 12px}
  .gd .est strong{font-size:24px;margin:2px 0 0}.gd .est em{display:none}
  #lab .gd .cta{margin:0;grid-row:1/3;grid-column:2;padding:0 16px}
}
@media (prefers-reduced-motion:reduce){.gd *{animation:none!important;transition:none!important}}
`;

export default async function ({ root, $, show, on, signal }) {
  const lab = root.closest("dialog");
  lab?.classList.add("wide");
  signal?.addEventListener("abort", () => lab?.classList.remove("wide"));
  const base = Object.fromEntries(ESTILOS[0][1] ? Object.entries(ESTILOS[0][1]) : []);
  let st = { ...base }, hist = [], fut = [], open = null, q = null, total = 0;
  const pr = (z, o) => ZONAS.find((x) => x.id === z).o.find((x) => x[0] === o)[2];
  const sum = (s) => ZONAS.reduce((a, z) => a + pr(z.id, s[z.id]), 0);
  const mobile = () => root.clientWidth < 760;

  show(`<style>${css}</style><div class="gd">
    <div class="hd"><div class="lg"><i><svg viewBox="0 0 24 24"><path d="M12 21V11"/><path d="M12 11c0-4 3-7 8-7 0 5-3 8-8 7Z"/><path d="M12 14c0-3-2.5-5.5-7-5.5 0 4 2.5 6.5 7 5.5Z"/></svg></i><div><b>Raíz</b><small>${svg("pin")}Paisajismo en Valencia · ejemplo</small></div></div>
      <div class="tt">Diseñador de jardín</div>
      <div class="tools"><button class="tb" data-do="undo" aria-label="Deshacer">${svg("undo")}</button><button class="tb" data-do="redo" aria-label="Rehacer">${svg("redo")}</button><button class="tb" data-do="reset" aria-label="Volver al diseño inicial">${svg("reset")}</button><button class="pv" data-do="prev" aria-pressed="false">${svg("eye")}<span>Vista previa</span></button></div></div>
    <div class="st"><div class="in"></div><span class="tag">Jardín de ejemplo · toca los +</span></div>
    <div class="mob"></div>
  </div>`);
  const gd = $(".gd"), stg = $(".st"), inn = $(".in"), mob = $(".mob");
  const order = ["suelo", "camino", "borde", "elemento", "estar"];
  const imgs = {};
  order.forEach((z) => {
    const im = new Image(); im.alt = ""; im.decoding = "async"; im.src = `${IMG}${z}-${st[z]}.webp`; inn.append(im); imgs[z] = im;
  });
  const sh = imgs.suelo; sh.alt = "Vista del jardín de ejemplo con las opciones elegidas";
  ZONAS.forEach((z) => inn.insertAdjacentHTML("beforeend", `<button class="hs" data-do="z-${z.id}" style="left:${z.p[0]}%;top:${z.p[1]}%" aria-label="Cambiar ${z.n.toLowerCase()}">${svg("plus")}</button>`));
  // precarga discreta del resto de capas
  setTimeout(() => ZONAS.forEach((z) => z.o.forEach(([o]) => { new Image().src = `${IMG}${z.id}-${o}.webp`; })), 900);

  const styHTML = `<div class="sty" role="group" aria-label="Estilos de partida">${ESTILOS.map(([n], i) => `<button data-do="s-${i}" aria-pressed="false"><img src="${IMG}estilo-${i}.webp" alt="">${n}</button>`).join("")}</div>`;
  const estHTML = `<div class="est"><span>${svg("info")}Estimación orientativa</span><strong>0 €</strong><em>Jardín de unos 50 m² · precios de ejemplo</em><button class="cta" data-do="quote">Pedir presupuesto ${svg("arrow")}</button></div>`;
  let pop = null;

  function fit() {
    const W = stg.clientWidth, Hh = stg.clientHeight;
    if (mobile()) {
      const h = Math.round(W * 0.625); stg.style.height = h + "px";
      inn.style.width = W + "px"; inn.style.height = h + "px"; inn.style.transform = "none"; return;
    }
    stg.style.height = "";
    const s = Math.max(W / 1440, Hh / 900), w = 1440 * s, h = 900 * s;
    inn.style.width = w + "px"; inn.style.height = h + "px";
    inn.style.transform = `translate(${(W - w) / 2}px,${Math.min(0, (Hh - h) * 0.6)}px)`;
  }
  function layout() {
    gd.querySelectorAll(".sty,.est,.zt").forEach((e) => e.remove());
    if (mobile()) {
      mob.innerHTML = `<div class="zt" role="group" aria-label="Zonas">${ZONAS.map((z) => `<button data-do="z-${z.id}" aria-pressed="${open === z.id}">${z.n}</button>`).join("")}</div>`;
      mob.insertAdjacentHTML("beforeend", styHTML); gd.insertAdjacentHTML("beforeend", estHTML);
      if (!open) open = "suelo";
    } else { mob.innerHTML = ""; stg.insertAdjacentHTML("beforeend", styHTML + estHTML); }
    fit(); paint(false);
  }
  function popHTML(z) {
    return `<div class="pop" role="dialog" aria-label="${z.n}"><header><b>${z.n}</b><button class="cx" data-do="close" aria-label="Cerrar">${svg("x")}</button></header><div class="ops">${z.o.map(([o, n, p]) => `<button class="op" data-do="o-${z.id}-${o}" aria-pressed="${st[z.id] === o}"><img src="${IMG}t-${z.id}-${o}.webp" alt=""><span>${n}<small>${eur(p)}</small></span><i>${svg("check")}</i></button>`).join("")}</div></div>`;
  }
  function placePop() {
    pop?.remove(); pop = null;
    gd.querySelectorAll(".hs").forEach((h) => h.classList.toggle("on", h.dataset.do === "z-" + open));
    gd.querySelectorAll(".zt button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "z-" + open));
    if (!open) return;
    const z = ZONAS.find((x) => x.id === open);
    if (mobile()) { mob.querySelector(".zt").insertAdjacentHTML("afterend", popHTML(z)); pop = mob.querySelector(".pop"); return; }
    stg.insertAdjacentHTML("beforeend", popHTML(z)); pop = stg.querySelector(".pop");
    const hs = gd.querySelector(`[data-do="z-${open}"]`).getBoundingClientRect(), sr = stg.getBoundingClientRect();
    const pw = 262, ph = pop.offsetHeight, cx = hs.left - sr.left + 17, cy = hs.top - sr.top + 17;
    let x = cx + 30, y = cy - ph / 2;
    if (x + pw > sr.width - 12) x = cx - 30 - pw;
    y = Math.max(12, Math.min(sr.height - ph - 100, y));
    pop.style.left = x + "px"; pop.style.top = y + "px";
    pop.style.setProperty("--ox", (cx - x) + "px"); pop.style.setProperty("--oy", (cy - y) + "px");
  }
  function swap(z) {
    const old = imgs[z], im = new Image(); im.alt = old.alt; im.decoding = "async"; im.style.opacity = 0;
    im.src = `${IMG}${z}-${st[z]}.webp`; old.after(im); imgs[z] = im;
    const go = () => requestAnimationFrame(() => { im.style.opacity = 1; setTimeout(() => old.remove(), 480); });
    im.decode ? im.decode().then(go, go) : (im.onload = go);
  }
  function count(to) {
    const el = gd.querySelector(".est strong"); if (!el) return;
    const from = total; total = to; const t0 = performance.now();
    el.classList.remove("bump"); void el.offsetWidth; if (from && from !== to) el.classList.add("bump");
    const step = (t) => { const k = Math.min(1, (t - t0) / 420), e = 1 - Math.pow(1 - k, 3); el.textContent = eur(Math.round((from + (to - from) * e) / 10) * 10); if (k < 1) requestAnimationFrame(step); };
    matchMedia("(prefers-reduced-motion: reduce)").matches ? (el.textContent = eur(to)) : requestAnimationFrame(step);
  }
  function paint(anim = true) {
    $("[data-do=undo]").disabled = !hist.length; $("[data-do=redo]").disabled = !fut.length;
    gd.querySelectorAll(".sty button").forEach((b, i) => b.setAttribute("aria-pressed", ZONAS.every((z) => ESTILOS[i][1][z.id] === st[z.id])));
    placePop();
    if (anim) count(sum(st)); else { total = 0; count(sum(st)); }
  }
  function set(next) {
    const ch = order.filter((z) => next[z] !== st[z]); if (!ch.length) return;
    hist.push(st); fut = []; st = next; ch.forEach(swap); paint();
  }

  // ---- presupuesto en pasos ----
  function quiz() {
    const steps = q.step, nT = 4;
    const opt = (o, i) => `<button class="ch" data-do="qa-${i}">${o}${svg("arrow")}</button>`;
    let body = "";
    if (steps === 0) body = `<h4>¿Qué tamaño tiene la zona?</h4><p>Con una idea aproximada basta.</p>${AREAS.map(([a], i) => opt(a, i)).join("")}`;
    if (steps === 1) body = `<h4>¿En qué localidad está el jardín?</h4><p>Para saber si llegamos y cuánto cuesta el desplazamiento.</p><label>Localidad<input name="loc" autocomplete="address-level2" placeholder="Por ejemplo, Paterna" value="${q.loc || ""}"></label><div class="err" role="alert"></div><button class="cta" data-do="qn">Continuar ${svg("arrow")}</button>`;
    if (steps === 2) body = `<h4>¿Cuándo te gustaría empezar?</h4><p>Así te proponemos fechas reales en la visita.</p>${["Lo antes posible", "En 1 a 3 meses", "Solo estoy mirando"].map(opt).join("")}`;
    if (steps === 3) body = `<h4>¿A quién enviamos el presupuesto?</h4><p>Te escribimos con el detalle y una visita sin compromiso.</p><label>Nombre<input name="nom" autocomplete="name" value="${q.nom || ""}"></label><label>Teléfono<input name="tel" type="tel" inputmode="tel" autocomplete="tel" value="${q.tel || ""}"></label><div class="err" role="alert"></div><button class="cta" data-do="qn">Ver mi presupuesto ${svg("arrow")}</button>`;
    if (steps === 4) {
      const k = AREAS[q.area][1], lo = Math.round(sum(st) * k / 100) * 100, hi = Math.round(lo * 1.18 / 100) * 100;
      body = `<div class="ok">${svg("check")}</div><h4>Solicitud de ejemplo enviada</h4><p>Así le llegaría a Raíz, con tu diseño adjunto. En esta demo no se envía nada.</p><div class="sum">${ZONAS.map((z) => `<div><span>${z.n}</span><b>${z.o.find((o) => o[0] === st[z.id])[1]}</b></div>`).join("")}<div><span>Superficie</span><b>${AREAS[q.area][0]}</b></div><div><span>Localidad</span><b>${q.loc}</b></div><div><span>Inicio</span><b>${q.when}</b></div></div><div class="sum"><div><span>Rango orientativo</span><b>${eur(lo)} – ${eur(hi)}</b></div></div><button class="cta" data-do="qx">Volver al diseño</button>`;
    }
    const nav = steps < 4 ? `<nav>${steps ? `<button data-do="qb">${svg("back")}Atrás</button>` : "<span></span>"}<span>Presupuesto del jardín</span><button data-do="qx" aria-label="Cerrar">${svg("x")}</button></nav><div class="pbar"><i style="width:${(steps + 1) / (nT + 1) * 100}%"></i></div>` : "";
    let sc = gd.querySelector(".scr");
    if (!sc) { gd.insertAdjacentHTML("beforeend", `<div class="scr"><div class="qz" role="dialog" aria-modal="true" aria-label="Pedir presupuesto"></div></div>`); sc = gd.querySelector(".scr"); }
    sc.firstElementChild.innerHTML = nav + body;
    (sc.querySelector("input") || sc.querySelector(".ch,.cta"))?.focus({ preventScroll: true });
  }
  function check() {
    const e = gd.querySelector(".err");
    if (q.step === 1) { q.loc = gd.querySelector("[name=loc]").value.trim(); if (q.loc.length < 2) { e.textContent = "Escribe la localidad para continuar."; return false; } }
    if (q.step === 3) {
      q.nom = gd.querySelector("[name=nom]").value.trim(); q.tel = gd.querySelector("[name=tel]").value.trim();
      if (q.nom.length < 2) { e.textContent = "Escribe tu nombre."; return false; }
      if (q.tel.replace(/\D/g, "").length < 9) { e.textContent = "El teléfono necesita al menos 9 cifras."; return false; }
    }
    return true;
  }

  on((id) => {
    if (id.startsWith("z-")) { const z = id.slice(2); open = open === z && !mobile() ? null : z; placePop(); return; }
    if (id === "close") { open = null; placePop(); return; }
    if (id.startsWith("o-")) { const [, z, o] = id.split("-"); set({ ...st, [z]: o }); return; }
    if (id.startsWith("s-")) { set({ ...ESTILOS[+id.slice(2)][1] }); return; }
    if (id === "undo" && hist.length) { fut.push(st); const n = hist.pop(); const ch = order.filter((z) => n[z] !== st[z]); st = n; ch.forEach(swap); paint(); return; }
    if (id === "redo" && fut.length) { hist.push(st); const n = fut.pop(); const ch = order.filter((z) => n[z] !== st[z]); st = n; ch.forEach(swap); paint(); return; }
    if (id === "reset") { set({ ...base }); return; }
    if (id === "prev") { const on2 = !gd.classList.contains("prev"); gd.classList.toggle("prev", on2); $("[data-do=prev]").setAttribute("aria-pressed", on2); if (on2) { open = mobile() ? open : null; placePop(); } return; }
    if (id === "quote") { q = { step: 0 }; quiz(); return; }
    if (id.startsWith("qa-")) { const i = +id.slice(3); if (q.step === 0) q.area = i; if (q.step === 2) q.when = ["Lo antes posible", "En 1 a 3 meses", "Solo estoy mirando"][i]; q.step++; quiz(); return; }
    if (id === "qn") { if (check()) { q.step++; quiz(); } return; }
    if (id === "qb") { q.step--; quiz(); return; }
    if (id === "qx") { gd.querySelector(".scr")?.remove(); q = null; return; }
  });
  gd.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (gd.querySelector(".scr")) { e.stopPropagation(); e.preventDefault(); gd.querySelector(".scr").remove(); } else if (open && !mobile()) { e.stopPropagation(); e.preventDefault(); open = null; placePop(); } }
    if (e.key === "Enter" && e.target.matches(".qz input")) { e.preventDefault(); gd.querySelector(".qz .cta")?.click(); }
  });
  let wasMob = mobile();
  const ro = new ResizeObserver(() => { const m = mobile(); if (m !== wasMob) { wasMob = m; open = m ? open || "suelo" : null; layout(); } else { fit(); if (!m) placePop(); } });
  ro.observe(root); signal?.addEventListener("abort", () => ro.disconnect());
  layout();
}
