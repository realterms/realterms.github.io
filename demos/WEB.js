// Generador de web de ejemplo: eliges negocio y estilo y la web entera se rehace al momento.
const SEC = [
  { n: "Reformas", brand: "Reformas Ortega", img: "obra", h: "Reformas de baño y cocina, sin sorpresas", sub: "Presupuesto cerrado por escrito y fotos de cada obra.", cta: "Pedir presupuesto", sv: ["Baños", "Cocinas", "Pintura"], ba: true },
  { n: "Clínica", brand: "Clínica Sana", img: "clinica", h: "Fisioterapia en tu barrio, sin esperas", sub: "Elige hueco y te recordamos la cita el día antes.", cta: "Pedir cita", sv: ["Espalda", "Deporte", "Suelo pélvico"] },
  { n: "Restaurante", brand: "Casa Lola", img: "mesa", h: "Menú del día con producto de mercado", sub: "Reserva mesa en dos toques y mira la carta de hoy.", cta: "Reservar mesa", sv: ["Menú del día", "Raciones", "Para llevar"], dishes: true },
  { n: "Inmobiliaria", brand: "Pisos Centro", img: "salon", h: "Pisos en el centro, con visita 3D", sub: "Recorre el piso desde el sofá y pide visita cuando te encaje.", cta: "Pedir visita", sv: ["Venta", "Alquiler", "Valoración"] },
];
const STY = [
  { n: "Claro", bg: "#fbf7f0", fg: "#1b1d1c", acc: "#e4572e", card: "#ffffff", hf: '800 clamp(24px,4.4vw,40px)/1.02 "Inter Tight"' },
  { n: "Noche", bg: "#111413", fg: "#f5f2ea", acc: "#ffd60a", card: "#1d2220", hf: '800 clamp(24px,4.4vw,40px)/1.02 "Inter Tight"' },
  { n: "Vivo", bg: "#2448ff", fg: "#ffffff", acc: "#ffd60a", card: "rgba(255,255,255,.14)", hf: '400 clamp(30px,5.6vw,52px)/.95 Anton,Impact,sans-serif' },
];
const css = `
.wb{display:grid;gap:12px}
.wb-ctl{display:grid;gap:8px}
.wb-ctl .r{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.wb-ctl b{width:64px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6b6258}
#lab .wb-ctl button{min-height:40px;padding:6px 14px;border-radius:999px;font-size:14.5px}
#lab .wb-ctl button[aria-pressed="true"]{background:#1b1d1c;color:#fff;border-color:#1b1d1c}
.wb-view{position:relative;margin:0 auto;width:100%;max-width:100%;transition:max-width .6s cubic-bezier(.2,.8,.2,1)}
.wb-view.mob{max-width:340px}
.wb-url{display:flex;align-items:center;gap:8px;background:#ece6dc;border-radius:12px 12px 0 0;padding:8px 12px;font:600 12.5px "Inter Tight";color:#5d564d}
.wb-url i{flex:1;background:#fff;border-radius:8px;padding:5px 10px;font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.site{position:relative;overflow:hidden;border-radius:0 0 14px 14px;background:var(--bg);color:var(--fg);font-family:"Inter Tight",sans-serif;box-shadow:0 0 0 1px rgba(0,0,0,.08);min-height:420px;transition:background .5s,color .5s}
.site.wipe{animation:wipe .7s cubic-bezier(.7,0,.2,1)}
@keyframes wipe{0%{clip-path:inset(0 0 0 0)}45%{clip-path:inset(0 0 100% 0)}46%{clip-path:inset(100% 0 0 0)}100%{clip-path:inset(0 0 0 0)}}
.s-nav{display:flex;justify-content:space-between;align-items:center;padding:14px 18px}
.s-nav b{font-weight:900;letter-spacing:-.02em;font-size:17px}
.s-nav span{display:flex;gap:14px;font-size:13px;font-weight:600;opacity:.75}
.wb-view.mob .s-nav span{display:none}
.s-hero{display:grid;grid-template-columns:1.05fr 1fr;gap:18px;align-items:center;padding:6px 18px 18px}
.wb-view.mob .s-hero{grid-template-columns:1fr}
.s-hero h4{font:var(--hf);letter-spacing:-.03em;text-wrap:balance}
.s-hero p{margin-top:10px;font-size:15px;opacity:.8}
#lab .site .s-cta{margin-top:16px;min-height:46px;padding:0 20px;border:0;border-radius:999px;background:var(--acc);color:${"var(--on)"};font:800 15px "Inter Tight"!important;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.s-img{position:relative;border-radius:16px;overflow:hidden;aspect-ratio:4/3;background:var(--card)}
.s-img img{width:100%;height:100%;object-fit:cover;display:block;animation:kb 9s ease-in-out infinite alternate}
@keyframes kb{to{transform:scale(1.08)}}
.s-ba{position:absolute;inset:0}
.s-ba img{position:absolute;inset:0;animation:none}
.s-ba .after{clip-path:inset(0 0 0 var(--x,50%))}
.s-ba .knob{position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;background:#fff;transform:translateX(-50%)}
.s-ba .knob::after{content:"⇆";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#fff;color:#111;display:grid;place-items:center;font-weight:900;box-shadow:0 4px 12px rgba(0,0,0,.3)}
.s-ba input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:ew-resize;margin:0}
.s-ba small{position:absolute;bottom:8px;font:800 11px "Inter Tight";background:rgba(0,0,0,.55);color:#fff;padding:3px 8px;border-radius:6px}
.s-sv{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 18px 18px}
.wb-view.mob .s-sv{grid-template-columns:1fr}
.s-sv div{background:var(--card);border-radius:14px;padding:14px;font-weight:800;font-size:15px;box-shadow:0 0 0 1px rgba(127,127,127,.15)}
.s-sv div::before{content:"";display:block;width:22px;height:4px;border-radius:2px;background:var(--acc);margin-bottom:10px}
.s-dish{display:flex;gap:8px;padding:0 18px 18px;overflow:hidden}
.s-dish img{width:64px;height:64px;border-radius:50%;background:var(--card);flex:none}
.s-form{display:grid;gap:8px;padding:0 18px 18px}
.s-form label{display:grid;gap:4px;font-size:12.5px;font-weight:700;opacity:.8}
.s-form input{min-height:42px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:var(--card);color:var(--fg);padding:0 12px;font:600 15px "Inter Tight"}
.s-ok{margin:0 18px 18px;padding:14px;border-radius:14px;background:var(--card);font-weight:800;display:flex;align-items:center;gap:10px}
.s-ok svg{width:30px;height:30px;flex:none}
.s-ok circle{fill:#1db954}.s-ok path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round}
`;
export default function ({ root, show, $, on, later }) {
  const s = { sec: 0, sty: 0, mob: false, form: 0 };
  show(`<style>${css}</style><div class="wb">
  <div class="wb-ctl">
    <div class="r" role="group" aria-label="Tipo de negocio"><b>Negocio</b>${SEC.map((x, i) => `<button data-do="s${i}" aria-pressed="${i === 0}">${x.n}</button>`).join("")}</div>
    <div class="r" role="group" aria-label="Estilo"><b>Estilo</b>${STY.map((x, i) => `<button data-do="t${i}" aria-pressed="${i === 0}">${x.n}</button>`).join("")}</div>
    <div class="r" role="group" aria-label="Dispositivo"><b>Vista</b><button data-do="m0" aria-pressed="true">Ordenador</button><button data-do="m1" aria-pressed="false">Móvil</button></div>
  </div>
  <div class="wb-view"><div class="wb-url"><span aria-hidden="true">●●●</span><i class="url"></i></div><div class="site" aria-live="polite"></div></div>
</div>`);
  const site = $(".site"), view = $(".wb-view");
  function render(anim) {
    const x = SEC[s.sec], t = STY[s.sty];
    Object.entries({ "--bg": t.bg, "--fg": t.fg, "--acc": t.acc, "--card": t.card, "--hf": t.hf, "--on": s.sty === 0 ? "#fff" : "#111" }).forEach(([k, v]) => site.style.setProperty(k, v));
    $(".url").textContent = x.brand.toLowerCase().replace(/\s+/g, "") + ".es · web de ejemplo";
    const media = x.ba
      ? `<div class="s-ba" style="--x:50%"><img src="img/antes.webp" alt="Baño antes de la reforma (ejemplo)"><img class="after" src="img/despues.webp" alt="Baño después de la reforma (ejemplo)"><span class="knob"></span><small style="left:8px">Antes</small><small style="right:8px">Después</small><input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después"></div>`
      : `<img src="img/${x.img}.webp" alt="" width="520" height="390">`;
    const form = s.form === 1
      ? `<div class="s-form"><label>Nombre<input value="Ana (ejemplo)"></label><label>Teléfono<input value="600 000 000" inputmode="tel"></label><button class="s-cta" data-do="send" style="margin-top:4px">Enviar</button></div>`
      : s.form === 2 ? `<div class="s-ok"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15"/><path d="M9 16.5l4.5 4.5L23 11"/></svg>Solicitud de ejemplo enviada. ${x.brand} te llamará hoy.</div>` : "";
    site.innerHTML = `<div class="s-nav"><b>${x.brand}</b><span><a>Servicios</a><a>Trabajos</a><a>Contacto</a></span></div>
      <div class="s-hero"><div><h4>${x.h}</h4><p>${x.sub}</p>${s.form ? "" : `<button class="s-cta" data-do="cta">${x.cta}</button>`}</div><div class="s-img">${media}</div></div>
      ${form}${x.dishes ? `<div class="s-dish">${[0, 1, 2, 3, 4, 5].map((i) => `<img src="img/plato${i}.webp" alt="" width="64" height="64" loading="lazy">`).join("")}</div>` : ""}
      <div class="s-sv">${x.sv.map((v) => `<div>${v}</div>`).join("")}</div>`;
    const r = site.querySelector(".s-ba input");
    if (r) r.oninput = () => site.querySelector(".s-ba").style.setProperty("--x", r.value + "%");
    if (anim && !matchMedia("(prefers-reduced-motion: reduce)").matches) { site.classList.remove("wipe"); void site.offsetWidth; site.classList.add("wipe"); }
    root.querySelectorAll('[data-do^="s"]:not([data-do="send"])').forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "s" + s.sec));
    root.querySelectorAll('[data-do^="t"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "t" + s.sty));
    root.querySelectorAll('[data-do^="m"]').forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "m" + +s.mob));
    view.classList.toggle("mob", s.mob);
  }
  on((id, b) => {
    if (/^s\d$/.test(id)) { s.sec = +id[1]; s.form = 0; render(true); }
    else if (/^t\d$/.test(id)) { s.sty = +id[1]; render(true); }
    else if (/^m\d$/.test(id)) { s.mob = id === "m1"; render(false); }
    else if (id === "cta") { s.form = 1; render(false); site.querySelector("input")?.focus(); }
    else if (id === "send") { b.disabled = true; b.textContent = "Enviando…"; later(() => { s.form = 2; render(false); }, 700); }
  });
  render(false);
}
