/* Webs de ejemplo para tres negocios ficticios, navegables de verdad.
   Plantillas: burger-restaurant / home-renovation / hair-salon website templates © 2026 8B (https://8b.com), licencia MIT.
   Fotos: Unsplash License. Textos traducidos y adaptados por RealTerms (demos/web/*.html conservan el aviso). */
const SITES = [
  { k: "restaurante", n: "Restaurante", url: "brasanorte.es" },
  { k: "reformas", n: "Reformas", url: "cuadriculareformas.es" },
  { k: "peluqueria", n: "Peluquería", url: "subtono.es" },
];
const css = `
.wb{display:flex;flex-direction:column;height:100%;background:#e9ebe6;color:#18171a;font-family:"Inter Tight",system-ui,sans-serif;overflow-wrap:normal}
.wb .tb{display:flex;align-items:center;gap:8px;padding:10px 12px;flex-wrap:wrap}
.wb .tb p{font-size:13px;color:#555;margin-right:auto}
#lab .wb .tb button{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid #d3d6cf;background:#fff;color:#18171a;font:700 13.5px "Inter Tight"!important;box-shadow:none}
#lab .wb .tb button[aria-pressed="true"]{background:#18171a;color:#fff;border-color:#18171a}
.wb .dv{display:flex;gap:4px;padding:3px;border-radius:999px;background:#fff;border:1px solid #d3d6cf}
#lab .wb .dv button{border:0;min-height:34px;padding:0 12px}
.wb .stage{flex:1;min-height:0;display:flex;justify-content:center;padding:0 12px 12px}
.wb .win{flex:1;max-width:100%;display:flex;flex-direction:column;border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 20px 50px -20px rgba(0,0,0,.35);transition:max-width .45s cubic-bezier(.2,.8,.2,1)}
.wb.mob .win{max-width:390px;border-radius:28px;border:8px solid #18171a}
.wb .chrome{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#f3f4f1;border-bottom:1px solid #e1e3de}
.wb .chrome i{width:10px;height:10px;border-radius:50%;background:#d6d8d3;flex:none}
.wb.mob .chrome i{display:none}
.wb .addr{flex:1;display:flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:8px;background:#fff;font-size:13px;color:#333;min-width:0;white-space:nowrap;overflow:hidden}
.wb .addr small{color:#888}
.wb iframe{flex:1;width:100%;border:0;background:#fff}
.wb .load{position:absolute;inset:0;display:grid;place-items:center;background:#fff;font-size:14px;color:#777;transition:opacity .3s}
.wb .wfr{position:relative;flex:1;display:flex}
@media (max-width:760px){.wb .tb p{display:none}.wb .dv{display:none}.wb .stage{padding:0}.wb .win{border-radius:0}.wb .tb{padding:8px 10px}}
`;
export default async function ({ root, show, $, on, signal }) {
  let cur = 0;
  const mobile = matchMedia("(max-width:760px)").matches;
  show(`<style>${css}</style><div class="wb">
  <div class="tb"><p>Tres webs de ejemplo. Navega por ellas como un cliente.</p>
    ${SITES.map((s, i) => `<button data-do="s${i}" aria-pressed="${i === 0}">${s.n}</button>`).join("")}
    <span class="dv"><button data-do="desk" aria-pressed="true">Ordenador</button><button data-do="mob" aria-pressed="false">Móvil</button></span></div>
  <div class="stage"><div class="win"><div class="chrome"><i></i><i></i><i></i><div class="addr">🔒 <span class="u"></span> <small>· web de ejemplo</small></div></div>
    <div class="wfr"><iframe title="Web de ejemplo" loading="eager"></iframe><div class="load">Cargando web…</div></div></div></div>
</div>`);
  const lab = root.closest("#lab"), fr = $("iframe"), ld = $(".load");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  lab?.querySelector(".desk")?.style.setProperty("padding", "0");
  fr.addEventListener("load", () => (ld.style.opacity = 0, ld.style.pointerEvents = "none"));
  function go(i) {
    cur = i; ld.style.opacity = 1; ld.style.pointerEvents = "auto";
    fr.src = `demos/web/${SITES[i].k}.html`; $(".u").textContent = SITES[i].url;
    root.querySelectorAll('[data-do^="s"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "s" + i));
  }
  on((id) => {
    if (/^s\d$/.test(id)) go(+id[1]);
    else if (id === "desk" || id === "mob") { $(".wb").classList.toggle("mob", id === "mob"); root.querySelectorAll(".dv button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === id)); }
  });
  go(0);
  $(".wb").dataset.ready = "true";
  void mobile;
}
