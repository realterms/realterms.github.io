/* Editor de webs de ejemplo: elige sector y estilo, pide cambios predefinidos y «publica» (no hay IA ni envíos).
   La web vive en demos/web2/ (código y textos propios; fotos con licencia Unsplash). */
const SECT = [["restaurante", "Restaurante", "Brasa Norte · Valencia", "brasanorte.es"], ["reformas", "Reformas", "Cuadrícula · Madrid", "cuadricula.es"], ["peluqueria", "Peluquería", "Subtono · Sevilla", "subtono.es"]];
const EST = [["editorial", "Editorial", "serif"], ["minimal", "Minimal", "sans"], ["atrevido", "Atrevido", "poster"]];
const TIPOS = [["serif", "Clásica", "Instrument + Inter", "'Instrument Serif',Georgia,serif"], ["sans", "Limpia", "Inter Tight", "'Inter Tight',sans-serif"], ["poster", "Cartel", "Anton + Inter", "Anton,Impact,sans-serif"]];
const PAL = [
  [["Brasa", "#f3eadc", "#c93a18"], ["Encurtido", "#eef0d8", "#4f6b1e"], ["Mostaza", "#f6c945", "#1c1405"], ["Noche", "#14100e", "#ff6b35"]],
  [["Cal", "#eeece6", "#b5481a"], ["Plano", "#e9eef6", "#1f49d6"], ["Obra", "#e9e6df", "#ffcc00"], ["Grafito", "#17191a", "#b9d24a"]],
  [["Rosa", "#f4e4e1", "#b02c56"], ["Tinta", "#ecebf6", "#5a3fd0"], ["Cobre", "#efe3d6", "#9c4c1b"], ["Neón", "#120f14", "#ff5fa8"]],
];
const CAPAS = [["hero", "Héroe"], ["sobre", "Sobre nosotros"], ["carta", "Carta"], ["galeria", "Galería"], ["opiniones", "Opiniones"], ["reservas", "Reservas"]];
const ORDENES = [
  ["grande", "Haz el héroe más grande", "Titular más grande y portada más alta.", "hero", () => 1],
  ["reservar", "Pon el botón de reservar arriba", "Cabecera destacada con el botón bien visible.", "hero", () => 1],
  ["opiniones", "Añade opiniones", "Nueva sección con opiniones de ejemplo.", "opiniones", () => 1],
  ["oscuro", "Modo oscuro", "Fondos oscuros en toda la página.", null, (n) => n],
];
const VISTAS = { d: 1280, t: 820, m: 390 };
const I = {
  d: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>', t: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/>', m: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>', off: '<path d="m4 4 16 16M10 6.2C19 5 22 12 22 12a17 17 0 0 1-3 3.6M6.5 7.6A16 16 0 0 0 2 12s3.6 6 10 6c1.3 0 2.5-.3 3.5-.7"/>',
  ai: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', ok: '<path d="m5 12 5 5L20 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pg: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', pal: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

const css = `
@font-face{font-family:"Instrument Serif";src:url(fonts/instrument-serif.woff2) format("woff2")}
#lab.wx-host{width:min(1440px,98vw);height:min(920px,96dvh)}
#lab.wide.wx-host[data-dev] .desk{padding:0;margin:0;width:100%;height:100%;border:0;border-radius:0;box-shadow:none;background:#0f0f10;overflow:hidden;position:relative}
#lab.wx-pv{grid-template-rows:minmax(0,1fr)}
#lab.wx-pv>.bar{display:none}
#lab .wx{margin:0;position:absolute;inset:0;display:grid;grid-template-columns:208px minmax(0,1fr) 284px;grid-template-rows:52px minmax(0,1fr);background:#0f0f10;color:#ececee;font:500 13px/1.35 "Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal;text-align:left}
#lab .wx.wx *{box-sizing:border-box}
#lab .wx.wx button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:0;min-width:0;width:auto;margin:0;padding:0;border:0;border-radius:8px;background:none;color:inherit;font:600 13px/1.2 "Inter Tight",system-ui,sans-serif;letter-spacing:0;box-shadow:none;cursor:pointer;text-align:left;transform:none;text-decoration:none}
#lab .wx.wx button:focus-visible{outline:2px solid #8ab4ff;outline-offset:2px}
#lab .wx.wx .wx-fila:focus-visible,#lab .wx.wx .wx-nav button:focus-visible{outline-offset:-2px}
#lab .wx .wx-caja:focus{outline:none}
.wx svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.wx-top{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:0 12px;background:#161618;border-bottom:1px solid rgba(255,255,255,.08);min-width:0}
.wx-nom{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}
.wx-nom span{color:#8b8b92;font-weight:500}
.wx-vistas{display:flex;gap:2px;padding:3px;border-radius:10px;background:#0f0f10;border:1px solid rgba(255,255,255,.08)}
#lab .wx.wx .wx-vistas button{height:28px;padding:0 11px;color:#9a9aa2;border-radius:7px}
#lab .wx.wx .wx-vistas button[aria-pressed=true]{background:#2a2a2e;color:#fff}
.wx-der{flex:1;display:flex;justify-content:flex-end;gap:8px}
#lab .wx.wx .wx-btn{height:32px;padding:0 14px;background:#232326;white-space:nowrap}
#lab .wx.wx .wx-pri{background:#2f74ff;color:#fff}
#lab .wx.wx .wx-pri:hover{background:#4a86ff}
.wx-izq,.wx-pan{background:#161618;overflow:auto;scrollbar-width:thin;scrollbar-color:#333 transparent;min-height:0}
.wx-izq{border-right:1px solid rgba(255,255,255,.08);padding:12px 8px}
.wx-pan{border-left:1px solid rgba(255,255,255,.08);padding:10px 12px 16px}
#lab .wx.wx h3.wx-h{font:700 11.5px/1 "Inter Tight",sans-serif;color:#8b8b92;margin:16px 6px 8px;letter-spacing:0}
#lab .wx.wx .wx-h:first-child{margin-top:2px}
#lab .wx.wx .wx-fila{display:flex;width:100%;justify-content:flex-start;height:32px;padding:0 8px;color:#d4d4d8;font-weight:500}
#lab .wx.wx .wx-fila:hover{background:#222225}
#lab .wx.wx .wx-fila[aria-current=true]{background:rgba(47,116,255,.18);color:#fff}
.wx-capa{display:flex;align-items:center}
#lab .wx.wx .wx-capa .wx-ojo{width:30px;height:30px;justify-content:center;color:#77777f;flex:none}
#lab .wx.wx .wx-capa .wx-ojo:hover{color:#fff;background:#222225}
.wx-capa.wx-no .wx-fila{opacity:.4}
.wx-capa i{width:7px;height:7px;border:1.5px solid #6b6b73;border-radius:2px;flex:none}
.wx-lienzo{position:relative;overflow:hidden;min-width:0;min-height:0;background:#0f0f10 radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px) 0 0/18px 18px}
.wx-marco{position:absolute;top:14px;left:0;transform-origin:0 0;border-radius:10px;overflow:hidden;background:#222;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 30px 60px -20px #000;transition:width .45s cubic-bezier(.2,.8,.2,1),height .45s,left .45s,transform .45s cubic-bezier(.2,.8,.2,1)}
.wx-marco iframe{display:block;width:100%;height:100%;border:0}
.wx-med{position:absolute;right:10px;bottom:8px;padding:3px 8px;border-radius:6px;background:rgba(22,22,24,.9);color:#9a9aa2;font-size:11px;pointer-events:none}
.wx-tabs{display:flex;gap:4px;margin-bottom:12px}
#lab .wx.wx .wx-tabs button{height:30px;padding:0 12px;color:#8b8b92}
#lab .wx.wx .wx-tabs button[aria-selected=true]{background:#29292d;color:#fff}
.wx-op{display:grid;gap:5px}
#lab .wx.wx .wx-sec{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;padding:9px 11px;background:#1d1d20;border:1px solid transparent}
.wx-sec small,#lab .wx.wx .wx-sec small{font:500 11.5px/1.2 "Inter Tight";color:#8b8b92}
#lab .wx.wx button.wx-sec[aria-pressed=true],#lab .wx.wx button.wx-est[aria-pressed=true],#lab .wx.wx button.wx-tip[aria-pressed=true]{border-color:#2f74ff;background:#1b2436}
.wx-tres{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#lab .wx.wx .wx-est,#lab .wx.wx .wx-tip{display:flex;flex-direction:column;gap:6px;padding:8px 4px 7px;background:#1d1d20;border:1px solid transparent;font-size:12px}
.wx-mini{display:block;width:100%;height:40px;border-radius:5px;background:#e9e2d4;position:relative;overflow:hidden}
.wx-mini::before,.wx-mini::after{content:"";position:absolute}
.wx-mini.editorial{background:linear-gradient(#777,#2b2b2b)}
.wx-mini.editorial::before{left:6px;bottom:6px;width:60%;height:12px;background:#f3eadc}
.wx-mini.minimal::before{right:5px;top:5px;bottom:5px;width:42%;border-radius:5px;background:#777}
.wx-mini.minimal::after{left:6px;bottom:8px;width:36%;height:6px;background:#2b2b2b}
.wx-mini.atrevido{background:#d8431f}
.wx-mini.atrevido::before{left:5px;right:5px;top:6px;height:15px;background:#fff}
.wx-mini.atrevido::after{inset:27px 0 0;background:#2b2b2b}
.wx-aa{font-size:25px;line-height:1.1}
.wx-pals{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
#lab .wx.wx .wx-pal{display:flex;flex-direction:column;gap:5px;padding:4px 0;font-size:11.5px;font-weight:500;color:#a5a5ad}
.wx-pal i{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,var(--a) 50%,var(--b) 50%);box-shadow:0 0 0 1px rgba(255,255,255,.18)}
#lab .wx.wx .wx-pal[aria-pressed=true]{color:#fff}
.wx-pal[aria-pressed=true] i{box-shadow:0 0 0 2px #161618,0 0 0 4px #2f74ff}
.wx-intro{color:#a5a5ad;margin:0 2px 12px}
#lab .wx.wx .wx-ord{display:flex;width:100%;justify-content:space-between;padding:10px 11px;margin-bottom:6px;background:#1d1d20;border:1px solid rgba(255,255,255,.08);font-weight:500}
#lab .wx.wx .wx-ord:hover:not([aria-disabled=true]){border-color:rgba(255,255,255,.22)}
#lab .wx.wx .wx-ord[aria-disabled=true]{opacity:.4;cursor:default}
.wx-log{margin-top:14px;display:grid;gap:8px}
.wx-msg{justify-self:end;max-width:90%;padding:8px 11px;border-radius:12px 12px 3px 12px;background:#2b2b30}
.wx-card{border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:10px 11px;animation:wxin .3s both}
.wx-card p{display:flex;align-items:center;gap:8px;font-weight:700}
.wx-card small,#lab .wx.wx .wx-card small{display:block;margin-top:5px;color:#8b8b92;font:500 12px/1.4 "Inter Tight"}
#lab .wx.wx .wx-card button{margin-top:7px;color:#7aa8ff;height:24px}
.wx-card p svg{color:#4ade80}
.wx-spin{width:13px;height:13px;border-radius:50%;border:2px solid #444;border-top-color:#7aa8ff;animation:wxsp .7s linear infinite}
@keyframes wxsp{to{transform:rotate(360deg)}}
@keyframes wxin{from{opacity:0;transform:translateY(8px)}}
.wx-nav,.wx-cab,#lab .wx.wx .wx-salir{display:none}
.wx-modal{position:absolute;inset:0;z-index:20;display:none;place-items:center;padding:18px;background:rgba(0,0,0,.6);backdrop-filter:blur(4px)}
.wx-modal.wx-on{display:grid}
.wx-caja{width:min(400px,100%);padding:22px;border-radius:16px;background:#1b1b1e;border:1px solid rgba(255,255,255,.1);animation:wxin .3s both}
#lab .wx.wx .wx-caja h3{font:700 19px/1.25 "Inter Tight",sans-serif;margin:0 0 6px;letter-spacing:-.01em;color:#fff}
.wx-caja p{color:#a5a5ad;margin:0}
.wx-barra{height:6px;margin:18px 0 4px;border-radius:9px;background:#2d2d31;overflow:hidden}
.wx-barra i{display:block;height:100%;width:0;background:#2f74ff;transition:width .5s}
.wx-caja .wx-fin{display:flex;gap:8px;margin-top:18px;flex-wrap:wrap}
#lab .wx.wx .wx-caja .wx-btn{height:40px}

#lab .wx.wx-previa{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
.wx-previa>.wx-top,.wx-previa>.wx-izq,.wx-previa>.wx-pan,#lab .wx.wx-previa>.wx-nav,.wx-previa .wx-med{display:none}
.wx-previa .wx-marco{top:0;border-radius:0;box-shadow:none}
#lab .wx.wx-previa .wx-salir{display:inline-flex;position:absolute;right:14px;bottom:14px;z-index:10;height:40px;padding:0 16px;border-radius:99px;background:#161618;color:#fff;box-shadow:0 8px 30px rgba(0,0,0,.5)}

@media (max-width:760px){
#lab.wx-host{width:100vw;height:100dvh;max-height:100dvh;border-radius:0}
#lab .wx{grid-template-columns:minmax(0,1fr);grid-template-rows:50px minmax(0,1fr) 56px}
.wx-top{padding:0 8px;gap:6px}
.wx-nom{font-size:12.5px}
.wx-nom span,.wx-vistas .wx-vt,.wx-der{flex:none}
.wx-nom em{display:none}
#lab .wx.wx .wx-vistas button{padding:0 7px}
#lab .wx.wx .wx-vistas .wx-vt{display:none}
#lab .wx.wx .wx-btn{padding:0 10px;height:34px}
#lab .wx.wx .wx-top .wx-vp{width:34px;padding:0;justify-content:center}
.wx-vp span{display:none}
.wx-marco{top:8px}
.wx-med{display:none}
.wx-nav{display:grid;grid-template-columns:repeat(3,1fr);grid-row:3;background:#161618;border-top:1px solid rgba(255,255,255,.08);z-index:8}
#lab .wx.wx .wx-nav button{flex-direction:column;justify-content:center;gap:4px;border-radius:0;color:#8b8b92;font-size:11.5px}
#lab .wx.wx .wx-nav button[aria-expanded=true]{color:#fff;background:#222226}
.wx-nav svg{width:19px;height:19px}
.wx-izq,.wx-pan{position:absolute;left:0;right:0;bottom:56px;max-height:58%;z-index:7;border:0;border-top:1px solid rgba(255,255,255,.14);border-radius:18px 18px 0 0;padding:0 14px 16px;scroll-padding-top:52px;box-shadow:0 -20px 50px rgba(0,0,0,.5);visibility:hidden;transform:translateY(24px);opacity:0;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s,visibility .3s}
.wx[data-hoja=pag] .wx-izq,.wx[data-hoja=est] .wx-pan,.wx[data-hoja=as] .wx-pan{visibility:visible;transform:none;opacity:1;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s}
.wx-cab{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:2;background:#161618;padding:10px 0 8px;font-weight:700;font-size:14px}
#lab .wx.wx .wx-cab button{width:30px;height:30px;justify-content:center;background:#29292d;border-radius:50%}
.wx-tabs{display:none}
#lab .wx.wx .wx-fila{height:42px;font-size:14px}
#lab .wx.wx .wx-capa .wx-ojo{width:42px;height:42px}
.wx-pan .wx-op{grid-template-columns:repeat(3,1fr)}
#lab .wx.wx .wx-sec{padding:9px 8px}
.wx-sec small{display:none}
#lab .wx.wx .wx-ord{min-height:44px}
}
@media (max-width:360px){.wx-nom{visibility:hidden}}
@media (prefers-reduced-motion:reduce){#lab .wx.wx *{transition:none!important;animation:none!important}}
`;

export default async function ({ root, show, $, on, later, signal }) {
  const movil = matchMedia("(max-width:760px)").matches;
  const S = { sector: "restaurante", estilo: "editorial", paleta: 0, tipo: "serif", grande: false, reservar: false, opiniones: false, oscuro: false, ocultas: [] };
  let vista = movil ? "m" : "d", tab = "as", busy = false, previa = false, lista = false, pubs = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vbtn = (v, n) => `<button data-do="v-${v}" class="${v === "t" ? "wx-vt" : ""}" aria-label="Vista ${n}" title="${n}">${svg(v)}</button>`;
  show(`<style>${css}</style><div class="wx">
  <header class="wx-top"><div class="wx-nom"><b class="wx-url"></b><span><em> · borrador</em></span></div>
    <div class="wx-vistas">${vbtn("d", "Escritorio")}${vbtn("t", "Tablet")}${vbtn("m", "Móvil")}</div>
    <div class="wx-der"><button class="wx-btn wx-vp" data-do="preview" aria-label="Vista previa">${svg("eye")}<span>Vista previa</span></button><button class="wx-btn wx-pri" data-do="publish">Publicar</button></div></header>
  <aside class="wx-izq" aria-label="Páginas y secciones"><div class="wx-cab">Páginas y secciones<button data-do="cerrar" aria-label="Cerrar panel">${svg("x")}</button></div>
    <h3 class="wx-h">Páginas</h3><div class="wx-pags"></div><h3 class="wx-h">Secciones de Inicio</h3><div class="wx-capas"></div></aside>
  <main class="wx-lienzo"><div class="wx-marco"><iframe title="Web de ejemplo" tabindex="-1" src="demos/web2/sitio.html?sector=restaurante&estilo=editorial"></iframe></div><span class="wx-med"></span></main>
  <aside class="wx-pan" aria-label="Asistente y estilo"><div class="wx-cab"><span class="wx-tit"></span><button data-do="cerrar" aria-label="Cerrar panel">${svg("x")}</button></div>
    <div class="wx-tabs" role="tablist"><button role="tab" data-do="tab-as">Asistente</button><button role="tab" data-do="tab-st">Estilo</button></div>
    <div class="wx-as"><p class="wx-intro">Elige un cambio y lo verás aplicado en la página. Son instrucciones de ejemplo, ya preparadas.</p><div class="wx-ords"></div><div class="wx-log" aria-live="polite"></div></div>
    <div class="wx-st"></div></aside>
  <nav class="wx-nav"><button data-do="m-pag" aria-expanded="false">${svg("pg")}Páginas</button><button data-do="m-est" aria-expanded="false">${svg("pal")}Estilo</button><button data-do="m-as" aria-expanded="false">${svg("ai")}Asistente</button></nav>
  <button class="wx-salir" data-do="salir">${svg("x")}Salir de la vista previa</button>
  <div class="wx-modal" role="alertdialog" aria-modal="true" aria-label="Publicar"></div>
</div>`);

  const host = root.closest("dialog"), W = $(".wx"), marco = $(".wx-marco"), lienzo = $(".wx-lienzo"), fr = $("iframe");
  host.classList.add("wide", "wx-host");
  const send = (m) => fr.contentWindow?.postMessage(m, location.origin);
  const sync = () => lista && send({ wx: "estado", s: S });
  const onMsg = (e) => { if (e.source === fr.contentWindow && e.data?.wx === "lista") { lista = true; sync(); } else if (e.source === fr.contentWindow && e.data?.wx === "esc") escape(); };
  addEventListener("message", onMsg);
  const sec = () => SECT.findIndex((x) => x[0] === S.sector);
  const nombre = (id, n) => (id === "carta" && S.sector !== "restaurante" ? "Servicios" : n);
  const press = (b, v) => `data-do="${b}" aria-pressed="${v}"`;

  function fit() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w) return;
    const gap = previa ? 0 : movil ? 8 : 14;
    const ancho = previa && (vista === "d" || movil) ? w : VISTAS[vista];
    const s = Math.min(1, (w - gap * 2) / ancho);
    marco.style.width = ancho + "px"; marco.style.height = (h - gap * 2) / s + "px";
    marco.style.left = (w - ancho * s) / 2 + "px"; marco.style.transform = `scale(${s})`;
    $(".wx-med").textContent = `${ancho} px · ${Math.round(s * 100)} %`;
  }
  const ro = new ResizeObserver(fit); ro.observe(lienzo);
  signal.addEventListener("abort", () => { ro.disconnect(); removeEventListener("message", onMsg); host.classList.remove("wide", "wx-host", "wx-pv"); }, { once: true });

  function paint() {
    const i = sec();
    $(".wx-url").textContent = SECT[i][3];
    root.querySelectorAll(".wx-vistas button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "v-" + vista));
    show(`${[["hero", "Inicio"], ["carta", S.sector === "restaurante" ? "Carta" : "Servicios"], ["reservas", S.sector === "restaurante" ? "Reservas" : "Contacto"]].map(([id, n]) => `<button class="wx-fila" data-do="pg-${id}">${svg("pg")}${n}</button>`).join("")}`, $(".wx-pags"));
    show(CAPAS.map(([id, n]) => {
      const no = S.ocultas.includes(id) || (id === "opiniones" && !S.opiniones);
      return `<div class="wx-capa${no ? " wx-no" : ""}"><button class="wx-fila" data-do="ly-${id}"><i></i>${nombre(id, n)}</button><button class="wx-ojo" data-do="eye-${id}" aria-label="Mostrar ${nombre(id, n)}" aria-pressed="${!no}">${svg(no ? "off" : "eye")}</button></div>`;
    }).join(""), $(".wx-capas"));
    show(`<h3 class="wx-h">Sector</h3><div class="wx-op">${SECT.map((x, k) => `<button class="wx-sec" ${press("s" + k, k === i)}>${x[1]}<small>${x[2]}</small></button>`).join("")}</div>
      <h3 class="wx-h">Estilo</h3><div class="wx-tres">${EST.map((x, k) => `<button class="wx-est" ${press("e" + k, x[0] === S.estilo)}><span class="wx-mini ${x[0]}"></span>${x[1]}</button>`).join("")}</div>
      <h3 class="wx-h">Paleta</h3><div class="wx-pals">${PAL[i].map((x, k) => `<button class="wx-pal" ${press("p" + k, k === S.paleta)}><i style="--a:${x[1]};--b:${x[2]}"></i>${x[0]}</button>`).join("")}</div>
      <h3 class="wx-h">Tipografía</h3><div class="wx-tres">${TIPOS.map((x, k) => `<button class="wx-tip" ${press("t" + k, x[0] === S.tipo)} title="${x[2]}"><span class="wx-aa" style="font-family:${x[3]}">Aa</span>${x[1]}</button>`).join("")}</div>`, $(".wx-st"));
    show(ORDENES.map(([k, n], j) => `<button class="wx-ord" data-do="a${j}" aria-disabled="${!!(busy || S[k])}">${n}${svg(S[k] ? "ok" : "go")}</button>`).join(""), $(".wx-ords"));
    const hoja = W.dataset.hoja;
    const verEst = movil ? hoja === "est" : tab === "st";
    $(".wx-st").hidden = !verEst; $(".wx-as").hidden = verEst;
    $(".wx-tit").textContent = verEst ? "Estilo" : "Asistente";
    root.querySelectorAll(".wx-tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.do === "tab-" + tab));
    root.querySelectorAll(".wx-nav button").forEach((b) => b.setAttribute("aria-expanded", b.dataset.do === "m-" + hoja));
  }

  // foco: las hojas lo devuelven a su botón y el modal deja inerte el resto
  const foco = (q) => $(q)?.focus({ preventScroll: true });
  function hojaSet(h) {
    const antes = W.dataset.hoja, dentro = document.activeElement?.closest?.(".wx-izq,.wx-pan");
    if (h) W.dataset.hoja = h; else delete W.dataset.hoja;
    if (movil && !h && antes && dentro) foco(`[data-do="m-${antes}"]`);
  }
  function modal(v) {
    const m = $(".wx-modal");
    m.classList.toggle("wx-on", v);
    [...W.children].forEach((c) => { if (c !== m) c.inert = v; });
    if (!v) foco('[data-do="publish"]');
  }
  function escape() {
    const h = W.dataset.hoja;
    if ($(".wx-modal").classList.contains("wx-on")) modal(false);
    else if (previa) { setPrevia(false); }
    else if (movil && h) { hojaSet(); paint(); foco(`[data-do="m-${h}"]`); }
    else return false;
    return true;
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (escape()) e.preventDefault(); return; }
    if (e.key !== "Tab") return;
    const h = W.dataset.hoja;
    const caja = $(".wx-modal").classList.contains("wx-on") ? $(".wx-modal") : movil && h ? $(h === "pag" ? ".wx-izq" : ".wx-pan") : null;
    if (!caja) return;
    const f = [...caja.querySelectorAll("button")].filter((b) => b.checkVisibility({ visibilityProperty: true }));
    const i = f.indexOf(document.activeElement);
    if (!f.length || i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); }
  }, { signal });
  function ir(id) {
    if (id === "opiniones") S.opiniones = true;
    S.ocultas = S.ocultas.filter((x) => x !== id);
    sync(); send({ wx: "ir", id });
  }
  function ordenar(j) {
    const [k, frase, detalle, destino, cuenta] = ORDENES[j], log = $(".wx-log"), box = document.createElement("div");
    box.style.display = "contents";
    box.innerHTML = `<div class="wx-msg">${frase}</div><div class="wx-card"><p><span class="wx-spin"></span>Pensando… <span class="wx-s">${reduce ? 0 : 2} s</span></p></div>`;
    log.prepend(box); busy = true; paint();
    later(() => { const s = box.querySelector(".wx-s"); if (s) s.textContent = "1 s"; }, 1000);
    later(() => {
      S[k] = true; if (k === "opiniones") S.ocultas = S.ocultas.filter((x) => x !== "opiniones");
      busy = false; sync();
      if (destino) send({ wx: "ir", id: destino });
      const n = cuenta(CAPAS.length - S.ocultas.length - (S.opiniones ? 0 : 1));
      box.querySelector(".wx-card").innerHTML = `<p>${svg("ok")}Hecho · cambié ${n} ${n === 1 ? "sección" : "secciones"}</p><small>${detalle}</small><button data-do="u${j}">Deshacer</button>`;
      paint();
      // en móvil la hoja se recoge para que se vea el cambio
      // (con teclado se queda abierta, para no perder el foco ni el «Deshacer»)
      if (movil) setTimeout(() => { if (!signal.aborted && W.dataset.hoja === "as" && !$(".wx-pan :focus-visible")) { hojaSet(); paint(); } }, 1400);
    }, 2000);
  }
  function setPrevia(v) {
    previa = v; W.classList.toggle("wx-previa", v); host.classList.toggle("wx-pv", v); hojaSet(); paint(); fit();
    fr.tabIndex = v ? 0 : -1;
    foco(v ? ".wx-salir" : '[data-do="preview"]');
  }
  function publicar() {
    const m = $(".wx-modal"), url = SECT[sec()][3];
    hojaSet(); paint();
    const turno = ++pubs;
    m.innerHTML = `<div class="wx-caja" tabindex="-1"><h3>Publicando…</h3><p class="wx-paso">Preparando las imágenes</p><div class="wx-barra"><i></i></div></div>`;
    modal(true); foco(".wx-caja");
    const paso = (pct, t) => () => { const b = m.querySelector(".wx-barra i"); if (b) { b.style.width = pct + "%"; m.querySelector(".wx-paso").textContent = t; } };
    later(paso(35, "Preparando las imágenes"), 60);
    later(paso(75, "Adaptando a móvil"), 700);
    later(paso(100, "Activando la dirección"), 1400);
    later(() => {
      if (turno !== pubs || !m.classList.contains("wx-on")) return;
      m.innerHTML = `<div class="wx-caja"><h3>Publicada en ${url}<br>(dirección de ejemplo)</h3><p>Es una demo: no se ha subido nada a internet.</p><div class="wx-fin"><button class="wx-btn wx-pri" data-do="pub-open">Abrir vista previa</button><button class="wx-btn" data-do="pub-close">Seguir editando</button></div></div>`;
      m.querySelector("button").focus();
    }, 2000);
  }

  on((id) => {
    const n = +id.slice(1);
    if (/^s\d$/.test(id)) { Object.assign(S, { sector: SECT[n][0], paleta: 0, grande: false, reservar: false, opiniones: false, oscuro: false, ocultas: [] }); $(".wx-log").innerHTML = ""; busy = false; }
    else if (/^e\d$/.test(id)) { S.estilo = EST[n][0]; S.tipo = EST[n][2]; send({ wx: "ir", id: "hero" }); }
    else if (/^p\d$/.test(id)) { S.paleta = n; S.oscuro = false; }
    else if (/^t\d$/.test(id)) S.tipo = TIPOS[n][0];
    else if (/^a\d$/.test(id)) return busy || S[ORDENES[n][0]] ? 0 : ordenar(n);
    else if (/^u\d$/.test(id)) { S[ORDENES[n][0]] = false; root.querySelector(`[data-do="${id}"]`).closest(".wx-card").parentNode.remove(); paint(); sync(); return foco(`[data-do="a${n}"]`); }
    else if (id.startsWith("v-")) { vista = id.slice(2); paint(); return fit(); }
    else if (id.startsWith("tab-")) tab = id.slice(4);
    else if (id.startsWith("m-")) {
      const h = W.dataset.hoja === id.slice(2) ? null : id.slice(2);
      hojaSet(h); paint();
      return h && $(h === "pag" ? ".wx-izq .wx-cab button" : ".wx-pan .wx-cab button").focus({ preventScroll: true });
    }
    else if (id === "cerrar") hojaSet();
    else if (id.startsWith("pg-") || id.startsWith("ly-")) {
      ir(id.slice(3)); hojaSet(); paint();
      return root.querySelectorAll(".wx-izq .wx-fila").forEach((b) => b.setAttribute("aria-current", b.dataset.do === id));
    }
    else if (id.startsWith("eye-")) {
      const s = id.slice(4), no = S.ocultas.includes(s) || (s === "opiniones" && !S.opiniones);
      if (no) { ir(s); } else if (s === "opiniones") S.opiniones = false; else S.ocultas = [...S.ocultas, s];
    }
    else if (id === "preview") { send({ wx: "ir", id: "hero" }); return setPrevia(true); }
    else if (id === "salir") return setPrevia(false);
    else if (id === "publish") return publicar();
    else if (id === "pub-close") return modal(false);
    else if (id === "pub-open") { modal(false); send({ wx: "ir", id: "hero" }); return setPrevia(true); }
    paint(); sync();
  });
  paint(); fit();
}
