/* Carta digital giratoria de un obrador-café de ejemplo: al bajar con el dedo la tabla gira y trae cada plato,
   al tocarlo se abre su ficha (ingredientes, alérgenos, ración) y se añade al pedido; debajo, la carta entera y reservas.
   Código propio. Platos y tabla: renders en Blender de modelos y texturas CC0 de Poly Haven (PUBLICAR/WEB/carta3d). */
const D = [
  { k: "tarta-fresa", n: "Tarta de fresa y chocolate", d: "Bizcocho de cacao, crema de chocolate negro y fresas del día cortadas a mano.", ing: ["Cacao", "Fresa", "Nata", "Virutas de chocolate"], al: ["Gluten", "Lácteos", "Huevo"], r: [["Porción", 4.8], ["Tarta entera", 32]] },
  { k: "tarta-zanahoria", n: "Tarta de zanahoria", d: "Zanahoria rallada, nuez y canela, con crema de queso por encima. Con su agujero en el centro, como la de casa.", ing: ["Zanahoria", "Nuez", "Canela", "Queso crema"], al: ["Gluten", "Lácteos", "Frutos de cáscara", "Huevo"], r: [["Porción", 4.5], ["Tarta entera", 29]] },
  { k: "cruasanes", n: "Cruasán de mantequilla", d: "Masa laminada a mano y horneada cada mañana. Cruje por fuera y está tierno por dentro.", ing: ["Mantequilla", "Harina", "Masa madre"], al: ["Gluten", "Lácteos", "Huevo"], r: [["Unidad", 2.2], ["Tres unidades", 6]] },
  { k: "fruta", n: "Bol de fruta de temporada", d: "Granada, manzana, kiwi, lichis y limón. Lo que llega del mercado esa semana.", ing: ["Granada", "Manzana", "Kiwi", "Lichi"], al: ["Sin alérgenos principales"], r: [["Bol", 4], ["Bol grande", 6.5]] },
];
const MORE = [
  ["Tartas", [["Tarta de fresa y chocolate", "Cacao, fresa, nata", 4.8, "tarta-fresa"], ["Tarta de zanahoria", "Nuez, canela, queso crema", 4.5, "tarta-zanahoria"], ["Tarta de queso", "Al horno, poco hecha", 4.6], ["Bizcocho de limón", "Glaseado de limón", 3.2]]],
  ["Del horno", [["Cruasán de mantequilla", "Horneado cada mañana", 2.2, "cruasanes"], ["Napolitana de chocolate", "Chocolate negro", 2.4], ["Pan de masa madre", "Pieza de medio kilo", 3.9], ["Tostada con tomate", "Aceite de oliva virgen extra", 3.5]]],
  ["Para beber", [["Bol de fruta de temporada", "Lo que traiga el mercado", 4, "fruta"], ["Café con leche", "Leche de vaca o avena", 1.9], ["Zumo de naranja", "Exprimido al momento", 3.2], ["Chocolate caliente", "Espeso, a la taza", 2.8]]],
];
const eur = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const css = `
.mg{--bg:#17110e;--card:#211915;--ink:#f6efe6;--mute:#b4a596;--line:rgba(246,239,230,.12);--acc:#f0703a;background:var(--bg);color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal}
.mg .sc{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;scroll-behavior:auto;overscroll-behavior:contain}
.mg .mono{font-family:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase}
.mg .hd{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:14px;padding:14px clamp(14px,3vw,34px);background:linear-gradient(var(--bg) 55%,rgba(23,17,14,0))}
.mg .lg{display:flex;align-items:center;gap:9px;margin-right:auto;line-height:1}
.mg .lg i{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 50% 50%,var(--bg) 0 30%,var(--acc) 31% 100%);box-shadow:inset 0 0 0 3px var(--acc)}
.mg .lg b{display:block;font:800 17px "Inter Tight";letter-spacing:.08em}
.mg .lg small{font-size:9.5px;color:var(--mute)}
.mg .nav{display:flex;gap:18px;font-size:11.5px;color:var(--mute)}
#lab .mg .hd button{min-height:36px;padding:0 13px;border-radius:999px;font:700 11.5px ui-monospace,Menlo,Consolas,monospace!important;letter-spacing:.06em;text-transform:uppercase;box-shadow:none}
#lab .mg .ped{background:transparent;color:var(--ink);border:1px solid var(--line)}
#lab .mg .ped em{font-style:normal;display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:6px;border-radius:9px;background:var(--acc);color:#fff;font-size:10.5px}
.mg .ped.bump em{animation:mgb .45s cubic-bezier(.2,1.6,.4,1)}
@keyframes mgb{40%{transform:scale(1.6)}}
#lab .mg .res{background:var(--acc);color:#fff;border:0}
.mg .mghero{position:relative;height:400%}
.mg .stk{position:sticky;top:0;height:var(--vh,600px);overflow:hidden}
.mg .tx{position:absolute;left:clamp(16px,3.4vw,40px);top:20%;width:min(40%,420px);z-index:3}
.mg .tx .ix{color:var(--acc);font-size:11px;display:flex;align-items:center;gap:10px}
.mg .tx .ix span{display:inline-block;width:46px;height:1px;background:var(--acc);opacity:.6}
.mg .tx h3{font:850 clamp(32px,4.4vw,54px)/.98 "Inter Tight"!important;letter-spacing:-.035em;margin:14px 0 12px}
.mg .tx p{color:#d9cdbf;font-size:15px;line-height:1.5;max-width:360px}
.mg .chips{display:flex;flex-wrap:wrap;gap:7px;margin:14px 0 18px}
.mg .chips span{padding:6px 10px;border:1px solid var(--line);border-radius:999px;font-size:10.5px;color:#e7dccd}
.mg .pr{display:flex;align-items:center;gap:14px}
.mg .pr b{font:850 30px "Inter Tight";letter-spacing:-.02em}
#lab .mg .pr button,#lab .mg .cta{min-height:40px;padding:0 16px;border:0;border-radius:999px;background:var(--acc);color:#fff;font:700 12px ui-monospace,Menlo,Consolas,monospace!important;box-shadow:none}
.mg .tx.sw>*{animation:mgt .5s cubic-bezier(.2,.8,.2,1) both}
.mg .tx.sw>*:nth-child(2){animation-delay:.04s}.mg .tx.sw>*:nth-child(3){animation-delay:.08s}.mg .tx.sw>*:nth-child(4){animation-delay:.12s}.mg .tx.sw>*:nth-child(5){animation-delay:.16s}
@keyframes mgt{from{opacity:0;transform:translateY(14px)}}
.mg .brd{position:absolute;width:var(--bd);height:var(--bd);left:var(--bx);top:var(--by);z-index:1}
.mg .brd .glow{position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(closest-side,rgba(240,112,58,.18),rgba(240,112,58,0))}
.mg .rot{position:absolute;inset:0;transform:rotate(var(--r,0deg));will-change:transform}
.mg .rot>img.tb{position:absolute;inset:0;width:100%;height:100%;filter:brightness(.78) saturate(.9);border-radius:50%;box-shadow:0 40px 80px rgba(0,0,0,.55)}
.mg .rot .ring{position:absolute;inset:6.5%;border-radius:50%;border:1px dashed rgba(255,230,200,.12)}
#lab .mg .dish{position:absolute;width:38%;height:38%;margin:-19% 0 0 -19%;padding:0;border:0;background:none;box-shadow:none;border-radius:50%;cursor:pointer;transition:transform .5s cubic-bezier(.2,.8,.2,1),filter .5s}
#lab .mg .dish:hover,#lab .mg .dish:focus{background:none!important;box-shadow:none!important;transform:scale(1.05)}
#lab .mg .dish.on:hover{transform:scale(1.36)}
.mg .dish img{width:100%;height:100%;display:block;filter:drop-shadow(0 18px 22px rgba(0,0,0,.5))}
.mg .dish:not(.on){filter:brightness(.62) saturate(.8)}
.mg .dish.on{transform:scale(1.32);z-index:2}
.mg .rot svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mg .rot text{font:600 2.6px ui-monospace,Menlo,Consolas,monospace;letter-spacing:.9px;fill:rgba(255,226,196,.22)}
.mg .dots{position:absolute;right:clamp(10px,2vw,24px);top:50%;transform:translateY(-50%);display:grid;gap:10px;z-index:4}
#lab .mg .dots button{width:11px;height:11px;min-height:0;padding:0;border-radius:50%;border:1.5px solid rgba(246,239,230,.4);background:transparent;box-shadow:none}
#lab .mg .dots button[aria-current="true"]{background:var(--acc);border-color:var(--acc)}
.mg .hint{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);font-size:10.5px;color:var(--mute);z-index:3;animation:mgh 2s ease-in-out infinite}
@keyframes mgh{50%{transform:translate(-50%,5px);opacity:.5}}
.mg section.blk{padding:70px clamp(16px,4vw,46px);position:relative}
.mg .eb{color:var(--acc);font-size:11px;margin-bottom:10px}
.mg h4{font:850 clamp(30px,4vw,46px)/1 "Inter Tight";letter-spacing:-.03em;margin-bottom:14px}
.mg .oven{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center;min-height:62%}
.mg .oven .fire{aspect-ratio:1;max-width:340px;justify-self:center;width:100%;border-radius:50%;background:radial-gradient(circle at 50% 62%,#ffd59a 0 6%,#ff8a3c 16%,#c43d16 34%,rgba(120,30,10,.45) 55%,rgba(23,17,14,0) 70%);animation:mgf 3s ease-in-out infinite alternate}
@keyframes mgf{to{filter:brightness(1.18) hue-rotate(-6deg);transform:scale(1.03)}}
.mg .oven p{color:#d9cdbf;max-width:440px;line-height:1.55}
.mg .facts{display:flex;gap:26px;margin-top:20px;flex-wrap:wrap}
.mg .facts b{display:block;font:850 22px "Inter Tight"}.mg .facts span{font-size:11px;color:var(--mute)}
.mg .cols{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.mg .cols h5{font-size:11px;color:var(--acc);margin-bottom:8px}
#lab .mg .it{display:flex;align-items:center;gap:12px;width:100%;padding:12px 0;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none;color:var(--ink);text-align:left;box-shadow:none;font:inherit!important;min-height:0}
.mg .it .th{width:46px;height:46px;border-radius:50%;flex:none;background:#2a201b;overflow:hidden}
.mg .it .th img{width:100%;height:100%;transform:scale(1.25)}
.mg .it span{flex:1}.mg .it b{display:block;font-size:15px}.mg .it small{color:var(--mute);font-size:12.5px}
.mg .it em{font-style:normal;font-weight:800;white-space:nowrap}
.mg .rsv{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center}
.mg .rsv p{color:#d9cdbf;line-height:1.55}
.mg .frm{padding:20px;border:1px solid var(--line);border-radius:18px;background:var(--card);display:grid;gap:12px}
.mg .frm label{display:grid;gap:6px;font-size:10.5px;color:var(--mute)}
.mg .frm .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mg .frm .v{padding:12px;border-radius:10px;border:1px solid var(--line);background:#191310;color:var(--ink);font:600 14px "Inter Tight";text-transform:none;letter-spacing:0}
.mg .frm small{font-size:9.5px;color:var(--mute);text-align:center}
.mg .ft{padding:26px clamp(16px,4vw,46px) 40px;color:var(--mute);font-size:12px;border-top:1px solid var(--line)}
.mg .drw{position:absolute;top:0;right:0;bottom:0;width:min(420px,100%);z-index:8;background:#1d1612;border-left:1px solid var(--line);padding:22px 22px 18px;overflow-y:auto;transform:translateX(105%);transition:transform .5s cubic-bezier(.2,.8,.2,1);box-shadow:-30px 0 60px rgba(0,0,0,.45)}
.mg .drw.on{transform:none}
.mg .scrim{position:absolute;inset:0;z-index:7;background:rgba(10,7,5,.55);opacity:0;pointer-events:none;transition:opacity .4s}
.mg .scrim.on{opacity:1;pointer-events:auto}
#lab .mg .x{position:absolute;right:16px;top:16px;width:38px;height:38px;min-height:0;padding:0;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--ink);font:700 16px "Inter Tight"!important;box-shadow:none}
.mg .drw .pic{width:62%;height:auto;aspect-ratio:1;margin:2px auto 6px;display:block;filter:drop-shadow(0 18px 20px rgba(0,0,0,.5));animation:mgsp 14s linear infinite}
@keyframes mgsp{to{transform:rotate(360deg)}}
.mg .drw h3{font:850 30px/1 "Inter Tight"!important;letter-spacing:-.03em;margin:8px 0 10px}
.mg .drw p{color:#d9cdbf;font-size:14.5px;line-height:1.5}
.mg .drw h6{font-size:10.5px;color:var(--acc);margin:18px 0 8px}
.mg .drw .chips{margin:0}
.mg .sz{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#lab .mg .sz button{min-height:48px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--ink);font:600 13.5px "Inter Tight"!important;text-align:left;box-shadow:none;display:flex;justify-content:space-between;align-items:center;gap:6px}
#lab .mg .sz button[aria-pressed="true"]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
#lab .mg .add{width:100%;min-height:50px;margin-top:20px;font-size:12.5px!important}
.mg .ord .row{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);font-size:14px}
.mg .ord .tot{display:flex;justify-content:space-between;font:850 22px "Inter Tight";margin:16px 0}
.mg .ok2{text-align:center;padding:40px 6px}
.mg .ok2 i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:var(--acc);font-style:normal;font-size:30px}
@media (max-width:760px){
  .mg .nav{display:none}
  .mg .tx{left:16px;right:16px;top:84px;width:auto}
  .mg .tx h3{font-size:32px;margin:8px 0 6px}.mg .tx p{font-size:14px}.mg .chips{margin:10px 0 12px}
  .mg .pr b{font-size:24px}
  .mg .dots{top:auto;bottom:14px;right:auto;left:50%;transform:translateX(-50%);display:flex}
  .mg .hint{display:none}
  .mg .oven,.mg .rsv,.mg .cols{grid-template-columns:1fr}
  .mg .oven .fire{max-width:200px}
  .mg section.blk{padding:50px 16px}
}
`;
export default async function ({ root, show, $, on, later, signal }) {
  const st = { i: 0, cur: 0, sz: 0, ord: [] };
  const mob = () => root.clientWidth < 760;
  const ang = (i) => i * 90;
  show(`<style>${css}</style><div class="app mg"><div class="sc">
  <header class="hd"><div class="lg"><i></i><div><b>MIGA</b><small class="mono">obrador y café · ejemplo</small></div></div>
    <nav class="nav mono"><span>Obrador</span><span>Carta</span><span>Dónde</span></nav>
    <button class="ped" data-do="ord">Pedido<em>0</em></button><button class="res" data-do="goresv">Reservar</button></header>
  <div class="mghero"><div class="stk">
    <div class="tx"></div>
    <div class="brd"><div class="glow"></div><div class="rot"><img class="tb" src="img/carta/tabla.webp" alt="" width="1100" height="1100"><div class="ring"></div><svg viewBox="0 0 100 100" aria-hidden="true"><path id="mg-c" fill="none" d="M50,50 m-45.2,0 a45.2,45.2 0 1,1 90.4,0 a45.2,45.2 0 1,1 -90.4,0"/><text><textPath href="#mg-c">MIGA · OBRADOR Y CAFÉ · HORNEADO CADA MAÑANA · MIGA · OBRADOR Y CAFÉ · HORNEADO CADA MAÑANA ·</textPath></text></svg>
      ${D.map((d, i) => `<button class="dish" data-do="see-${i}" aria-label="Ver ${d.n}" style="left:${50 + 33 * Math.cos(((180 - ang(i)) * Math.PI) / 180)}%;top:${50 - 33 * Math.sin(((180 - ang(i)) * Math.PI) / 180)}%"><img src="img/carta/plato-${d.k}.webp" alt="" width="720" height="720" ${i ? 'loading="lazy"' : ""}></button>`).join("")}</div></div>
    <div class="dots" role="tablist" aria-label="Platos">${D.map((d, i) => `<button data-do="dot-${i}" aria-label="${d.n}"></button>`).join("")}</div>
    <p class="hint mono">Baja con el dedo · la carta gira</p>
  </div></div>
  <section class="blk oven"><div><p class="eb mono">El obrador</p><h4>Horneamos antes de que abras los ojos.</h4><p>Masas que reposan toda la noche y salen del horno a primera hora. Lo que no se vende ese día no vuelve al mostrador.</p>
    <div class="facts"><div><b>Cada mañana</b><span class="mono">horneado</span></div><div><b>Masa madre</b><span class="mono">propia</span></div><div><b>Fruta</b><span class="mono">de mercado</span></div></div></div><div class="fire" aria-hidden="true"></div></section>
  <section class="blk"><p class="eb mono">La carta entera</p><h4>Todo lo que sale del horno</h4><div class="cols">${MORE.map(([t, l]) => `<div><h5 class="mono">${t}</h5>${l.map(([n, s, p, k]) => `<button class="it" ${k ? `data-do="see-${D.findIndex((d) => d.k === k)}"` : `data-do="quick-${n}"`}><span class="th">${k ? `<img src="img/carta/plato-${k}.webp" alt="" loading="lazy" width="720" height="720">` : ""}</span><span><b>${n}</b><small>${s}</small></span><em>${eur(p)}</em></button>`).join("")}</div>`).join("")}</div></section>
  <section class="blk rsv" id="mg-resv"><div><p class="eb mono">Reservas</p><h4>¿Mesa para esta tarde?</h4><p>Abierto de martes a domingo.<br>8:00 – 14:00 · 17:00 – 20:30</p><p class="mono" style="font-size:11px;color:var(--mute);margin-top:14px">Calle de ejemplo, 12 · Málaga</p><p style="margin-top:14px">En la mesa, pide desde el móvil con el QR. Sin esperar al camarero.</p></div>
    <div class="frm"><div class="two"><label class="mono">Día<span class="v">Sábado</span></label><label class="mono">Hora<span class="v">18:00</span></label></div><label class="mono">Personas<span class="v">2</span></label><label class="mono">Nombre<span class="v">Lucía (ejemplo)</span></label><button class="cta" data-do="resv">Reservar mesa</button><small class="mono">Demo: este formulario no envía nada</small></div></section>
  <footer class="ft">MIGA · obrador y café de ejemplo · Carta digital hecha por RealTerms</footer>
  </div>
  <div class="scrim" data-do="close"></div><aside class="drw" aria-live="polite"></aside>
</div>`);
  const app = $(".mg"), sc = $(".sc"), hero = $(".mghero"), stk = $(".stk"), rot = $(".rot"), brd = $(".brd"), tx = $(".tx"), drw = $(".drw"), scrim = $(".scrim");
  const lab = root.closest("#lab");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  function layout() {
    const w = sc.clientWidth, h = sc.clientHeight; app.style.setProperty("--vh", h + "px");
    let bd, bx, by, act;
    if (w < 760) { bd = Math.min(w * 1.25, h * 0.95); bx = (w - bd) / 2; by = h - bd * 0.58; act = 90; }
    else { bd = Math.min(h * 1.25, w * 0.75); bx = w * 0.62 - bd * 0.42; by = h * 0.16; act = 145; }
    brd.style.setProperty("--bd", bd + "px"); brd.style.setProperty("--bx", bx + "px"); brd.style.setProperty("--by", by + "px");
    st.act = act; frame();
  }
  // plato i está a (180 - 90 i)° en la tabla; para traerlo a la posición activa la tabla gira act - (180 - 90 i)
  function frame() {
    const max = hero.offsetHeight - sc.clientHeight, p = max > 0 ? Math.min(1, Math.max(0, sc.scrollTop / max)) : 0;
    const f = p * (D.length - 1);
    rot.style.setProperty("--r", `${180 - st.act - 90 * f}deg`);
    const i = Math.round(f);
    if (i !== st.cur || !tx.innerHTML) text(i);
  }
  function text(i) {
    st.cur = i; const d = D[i];
    tx.classList.remove("sw"); void tx.offsetWidth; tx.classList.add("sw");
    tx.innerHTML = `<p class="ix mono">0${i + 1}<span></span>0${D.length}</p><h3>${d.n}</h3><p>${d.d}</p><div class="chips mono">${d.ing.map((x) => `<span>${x}</span>`).join("")}</div><div class="pr"><b>${eur(d.r[0][1])}</b><button data-do="see-${i}">Ver y pedir</button></div>`;
    root.querySelectorAll(".dish").forEach((b, k) => b.classList.toggle("on", k === i));
    root.querySelectorAll(".dots button").forEach((b, k) => b.setAttribute("aria-current", String(k === i)));
  }
  function goto(i) { const max = hero.offsetHeight - sc.clientHeight; sc.scrollTo({ top: (max * i) / (D.length - 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  function open(html) { drw.innerHTML = `<button class="x" data-do="close" aria-label="Cerrar">✕</button>` + html; drw.classList.add("on"); scrim.classList.add("on"); drw.scrollTop = 0; }
  function close() { drw.classList.remove("on"); scrim.classList.remove("on"); }
  function ficha(i) {
    const d = D[i];
    open(`<img class="pic" src="img/carta/plato-${d.k}.webp" alt="" width="720" height="720"><p class="mono" style="color:var(--acc);font-size:11px">0${i + 1} / 0${D.length}</p><h3>${d.n}</h3><p>${d.d}</p>
      <h6 class="mono">Ingredientes</h6><div class="chips mono">${d.ing.map((x) => `<span>${x}</span>`).join("")}</div>
      <h6 class="mono">Alérgenos</h6><div class="chips mono">${d.al.map((x) => `<span>${x}</span>`).join("")}</div>
      <h6 class="mono">Ración</h6><div class="sz">${d.r.map(([n, p], k) => `<button data-do="sz-${k}" aria-pressed="${k === st.sz}"><span>${n}</span><span>${eur(p)}</span></button>`).join("")}</div>
      <button class="cta add" data-do="add-${i}">Añadir al pedido · ${eur(d.r[st.sz][1])}</button>`);
    st.open = i;
  }
  function count() { const e = $(".ped em"); e.textContent = st.ord.length; $(".ped").classList.remove("bump"); void e.offsetWidth; $(".ped").classList.add("bump"); }
  function pedido() {
    if (!st.ord.length) { open(`<div class="ok2"><h3>Tu pedido está vacío</h3><p>Toca un plato de la carta para añadirlo.</p></div><button class="cta add" data-do="close">Ver la carta</button>`); return; }
    const t = st.ord.reduce((a, o) => a + o[1], 0);
    open(`<div class="ord"><h3>Tu pedido</h3><p>Mesa 4 (ejemplo)</p>${st.ord.map(([n, p]) => `<div class="row"><span>${n}</span><span>${eur(p)}</span></div>`).join("")}<div class="tot"><span>Total</span><span>${eur(t)}</span></div><button class="cta add" data-do="send">Enviar pedido a cocina</button></div>`);
  }
  on((id, b) => {
    if (id.startsWith("see-")) { st.sz = 0; ficha(+id.slice(4)); }
    else if (id.startsWith("dot-")) goto(+id.slice(4));
    else if (id.startsWith("sz-")) { st.sz = +id.slice(3); ficha(st.open); }
    else if (id.startsWith("add-")) { const d = D[+id.slice(4)], r = d.r[st.sz]; st.ord.push([`${d.n} · ${r[0].toLowerCase()}`, r[1]]); count(); b.textContent = "Añadido ✓"; later(close, 650); }
    else if (id.startsWith("quick-")) { const it = MORE.flatMap((c) => c[1]).find((x) => x[0] === id.slice(6)); st.ord.push([it[0], it[2]]); count(); b.querySelector("em").textContent = "Añadido ✓"; later(() => (b.querySelector("em").textContent = eur(it[2])), 1200); }
    else if (id === "ord") pedido();
    else if (id === "send") { b.disabled = true; b.innerHTML = '<span class="spin"></span>'; later(() => { open(`<div class="ok2"><i>✓</i><h3>Pedido enviado</h3><p>Cocina ya lo tiene. Te lo llevamos a la mesa 4 (pedido de ejemplo, no se ha enviado nada).</p></div>`); st.ord = []; $(".ped em").textContent = 0; }, 900); }
    else if (id === "goresv") sc.scrollTo({ top: $("#mg-resv").offsetTop - 60, behavior: "smooth" });
    else if (id === "resv") { b.textContent = "Mesa de ejemplo reservada ✓"; }
    else if (id === "close") close();
  });
  sc.addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true, signal });
  const ro = new ResizeObserver(layout); ro.observe(sc); signal.addEventListener("abort", () => ro.disconnect(), { once: true });
  layout(); text(0);
  app.dataset.ready = "true";
}
