/* Reserva de citas online: servicio → día → hora → datos → confirmada. Distribución en tres columnas tipo página de reservas.
   Calendario: vanilla-calendar-pro 3.4.3 © Yury Uvarov, licencia MIT (vendor/vanilla-calendar-pro/LICENSE,
   https://github.com/uvarov-frontend/vanilla-calendar-pro). Resto del código, textos y diseño propios. */
const SERV = [
  { id: "primera", n: "Primera visita", d: 45, p: 40, t: "Valoración y primer tratamiento" },
  { id: "sesion", n: "Sesión de fisioterapia", d: 30, p: 32, t: "Tratamiento manual" },
  { id: "deportiva", n: "Masaje deportivo", d: 60, p: 45, t: "Descarga muscular" },
];
const HOURS = ["09:00", "09:45", "10:30", "11:15", "12:00", "16:30", "17:15", "18:00", "18:45", "19:30"];
const css = `
.ct{--ink:#16201c;--mute:#5d6964;--line:#e2e6e3;--acc:#1f6f5c;--soft:#e7f2ee;display:grid;grid-template-columns:300px minmax(0,1fr) 230px;grid-template-rows:minmax(0,1fr);background:#fff;color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal}
.ct .info{border-right:1px solid var(--line);padding:22px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:14px}
.ct .who{display:flex;gap:12px;align-items:center}
.ct .lg{width:46px;height:46px;border-radius:14px;background:var(--acc);color:#fff;display:grid;place-items:center;font:800 18px "Inter Tight"}
.ct .who b{display:block;font-size:16px}.ct .who small{color:var(--mute);font-size:13px}
.ct h3{font:800 24px/1.1 "Inter Tight"!important;letter-spacing:-.02em}
.ct .meta{display:grid;gap:7px;font-size:14px;color:var(--mute)}
.ct .meta span{display:flex;gap:8px;align-items:center}
.ct .meta svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;flex:none}
.ct .svs{display:grid;gap:8px}
#lab .ct .svs button{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:58px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);text-align:left;font:600 14px/1.2 "Inter Tight"!important;box-shadow:none}
#lab .ct .svs button small{display:block;font-weight:500;color:var(--mute);font-size:12.5px;margin-top:2px}
#lab .ct .svs button em{font-style:normal;font-weight:800;white-space:nowrap}
#lab .ct .svs button[aria-pressed="true"]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc);background:var(--soft)}
.ct .cal{padding:18px 16px;overflow-y:auto;display:flex;flex-direction:column}
.ct .cal h4,.ct .slots h4{font:800 16px "Inter Tight";margin:0 0 8px}
.ct [data-vc=calendar]{padding:0;min-width:0;background:transparent}
#lab .ct [data-vc=calendar] button{border:0!important;box-shadow:none!important;min-height:0}
#lab .ct [data-vc=calendar] [data-vc-arrow]{width:36px;height:36px;border-radius:50%!important;background-color:#f1f4f2!important}
#lab .ct [data-vc=calendar] [data-vc-date-btn]{font-family:"Inter Tight";font-weight:700;font-size:14px;min-height:42px;border-radius:999px}
.ct [data-vc-theme=light] [data-vc-date]:not([data-vc-date-disabled]) [data-vc-date-btn]{background:var(--soft);color:var(--acc)}
.ct [data-vc-theme=light] [data-vc-date][data-vc-date-selected] [data-vc-date-btn]{background:var(--acc)!important;color:#fff!important}
.ct [data-vc-theme=light] [data-vc-date-disabled] [data-vc-date-btn]{background:transparent!important;color:#b8c0bc!important}
.ct [data-vc-theme=light] [data-vc-week-day]{color:var(--mute);font-weight:700}
.ct [data-vc=header] button{font-family:"Inter Tight"!important;font-weight:800!important;font-size:16px!important;color:var(--ink)!important;min-height:0!important;box-shadow:none!important;background:transparent!important;text-transform:capitalize}
.ct .tz{margin-top:auto;padding-top:10px;font-size:12.5px;color:var(--mute)}
.ct .slots{border-left:1px solid var(--line);padding:18px 14px;overflow-y:auto}
.ct .slots p{font-size:13px;color:var(--mute);margin-bottom:10px}
.ct .sl{display:grid;gap:8px}
#lab .ct .sl button{min-height:46px;border-radius:10px;border:1px solid var(--acc);background:#fff;color:var(--acc);font:800 15px "Inter Tight"!important;box-shadow:none;transition:background .15s}
#lab .ct .sl button:disabled{border-color:var(--line);color:#b8c0bc;text-decoration:line-through}
#lab .ct .sl .pick{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#lab .ct .sl .pick button:first-child{background:#5d6964;border-color:#5d6964;color:#fff}
#lab .ct .sl .pick button:last-child{background:var(--acc);color:#fff}
.ct .form{grid-column:2/4;padding:22px;overflow-y:auto;display:none}
.ct.step2 .cal,.ct.step2 .slots{display:none}.ct.step2 .form{display:block}
#lab .ct label{display:grid!important;grid-template-columns:1fr!important;gap:5px;font-size:13px;font-weight:700;margin-bottom:12px;max-width:440px}
#lab .ct input,#lab .ct textarea{width:100%;box-sizing:border-box;font:500 15px "Inter Tight";padding:12px;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:#fafbfa}
.ct textarea{min-height:76px;resize:none}
#lab .ct .go{min-height:52px;width:min(100%,440px);border:0;border-radius:12px;background:var(--acc);color:#fff;font:800 16px "Inter Tight"!important;box-shadow:none}
#lab .ct .back{min-height:40px;padding:0 12px;border:0;background:transparent;color:var(--mute);font:700 14px "Inter Tight"!important;box-shadow:none;margin:0 0 10px -12px}
.ct .sum{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}
.ct .sum span{padding:7px 11px;border-radius:999px;background:var(--soft);color:var(--acc);font-weight:700;font-size:13.5px}
.ct .done{grid-column:1/4;display:none;place-items:center;text-align:center;padding:24px}
.ct.step3>*:not(.done){display:none}.ct.step3 .done{display:grid}
.ct .done .ck{width:72px;height:72px;border-radius:50%;background:var(--acc);display:grid;place-items:center;margin:0 auto 14px;animation:ctpop .5s cubic-bezier(.2,1.4,.4,1)}
@keyframes ctpop{from{transform:scale(.4);opacity:0}}
.ct .done .ck svg{width:36px;height:36px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.ct .done h3{margin-bottom:8px}
.ct .done p{color:var(--mute);max-width:420px;margin:0 auto 6px;font-size:15px}
.ct .card{margin:16px auto;padding:14px 16px;border:1px solid var(--line);border-radius:14px;text-align:left;display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:14px;max-width:420px}
.ct .card dt{color:var(--mute)}.ct .card dd{margin:0;font-weight:700}
@media (max-width:860px){
  .ct{grid-template-columns:1fr;grid-template-rows:none;overflow-y:auto;align-content:start}
  .ct .info,.ct .slots{border:0}
  .ct .info{padding:16px 16px 6px;overflow:visible}.ct .cal{padding:6px 16px;overflow:visible}.ct .slots{padding:6px 16px 18px;overflow:visible}
  .ct .sl{grid-template-columns:repeat(3,1fr)}#lab .ct .sl .pick{grid-column:1/-1}
  .ct .form{grid-column:1;padding:16px}.ct.step2 .info{display:none}
  .ct .done{grid-column:1}
}
`;
const ICO = { clock: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/>', pin: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', eur: '<path d="M17 6a7 7 0 100 12M5 10h9M5 14h9"/>' };
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export default async function ({ root, show, $, on, later, signal }) {
  if (!document.querySelector('link[href$="vanilla-calendar-pro/index.css"]')) {
    await Promise.all(["index.css", "light.css"].map((f) => new Promise((ok) => { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "vendor/vanilla-calendar-pro/" + f; l.onload = l.onerror = ok; document.head.append(l); })));
  }
  const st = { s: SERV[0], date: null, hour: null, pick: null };
  show(`<style>${css}</style><div class="app ct">
  <section class="info"><div class="who"><span class="lg">FA</span><div><b>Fisio Alameda</b><small>Clínica de ejemplo · Sevilla</small></div></div>
    <h3 class="sn"></h3><div class="meta"><span>${ic("clock")}<i class="sd"></i></span><span>${ic("eur")}<i class="sp"></i></span><span>${ic("pin")}Calle Feria 21 (dirección de ejemplo)</span></div>
    <div class="svs" role="group" aria-label="Servicio">${SERV.map((s) => `<button data-do="v-${s.id}"><span>${s.n}<small>${s.d} min · ${s.t}</small></span><em>${s.p} €</em></button>`).join("")}</div></section>
  <section class="cal"><h4>Elige un día</h4><div id="ct-cal"></div><p class="tz">Horario de Madrid · cerrado domingos</p></section>
  <section class="slots"><h4 class="dl">Elige un día</h4><p class="dp">Los huecos libres aparecen aquí.</p><div class="sl"></div></section>
  <section class="form"><button class="back" data-do="back">← Cambiar hora</button><h3>Tus datos</h3><div class="sum"></div>
    <label>Nombre<input value="Ana López (ejemplo)" autocomplete="off"></label><label>Móvil<input value="600 000 000" inputmode="tel" autocomplete="off"></label><label>¿Qué te pasa? (opcional)<textarea>Molestias en la espalda al levantarme.</textarea></label>
    <button class="go" data-do="confirm">Confirmar cita</button></section>
  <section class="done" aria-live="polite"></section>
</div>`);
  const app = $(".ct"), lab = root.closest("#lab");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  const fmt = (d, o) => d.toLocaleDateString("es-ES", o);
  function serv() {
    $(".sn").textContent = st.s.n; $(".sd").textContent = `${st.s.d} min`; $(".sp").textContent = `${st.s.p} € (precio de ejemplo)`;
    root.querySelectorAll(".svs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === "v-" + st.s.id));
  }
  function slots() {
    const sl = $(".sl");
    if (!st.date) { sl.innerHTML = ""; return; }
    const d = new Date(st.date + "T00:00"), seed = d.getDate();
    $(".dl").textContent = fmt(d, { weekday: "long", day: "numeric", month: "long" }).replace(/^./, (c) => c.toUpperCase());
    $(".dp").textContent = `${st.s.n} · ${st.s.d} min`;
    const list = HOURS.filter((h, i) => !(d.getDay() === 6 && i > 4));
    sl.innerHTML = list.map((h, i) => (st.pick === h ? `<div class="pick"><button disabled aria-hidden="true" tabindex="-1" style="text-decoration:none">${h}</button><button data-do="next">Siguiente</button></div>` : `<button data-do="h-${h}" ${(i * 7 + seed) % 5 === 0 ? "disabled" : ""}>${h}</button>`)).join("");
  }
  on((id) => {
    if (id.startsWith("v-")) { st.s = SERV.find((s) => s.id === id.slice(2)); st.pick = null; serv(); slots(); }
    else if (id.startsWith("h-")) { st.pick = id.slice(2); slots(); }
    else if (id === "next") {
      st.hour = st.pick; const d = new Date(st.date + "T00:00");
      $(".sum").innerHTML = `<span>${st.s.n}</span><span>${fmt(d, { weekday: "short", day: "numeric", month: "short" })} · ${st.hour}</span><span>${st.s.d} min</span>`;
      app.classList.add("step2");
    } else if (id === "back") app.classList.remove("step2");
    else if (id === "confirm") {
      const b = $(".go"); b.disabled = true; b.innerHTML = '<span class="spin"></span>';
      later(() => {
        const d = new Date(st.date + "T00:00");
        $(".done").innerHTML = `<div><div class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h3>Cita confirmada</h3><p>Te hemos enviado la confirmación al móvil. Si necesitas cambiarla, responde al mensaje.</p>
          <dl class="card"><dt>Qué</dt><dd>${st.s.n}</dd><dt>Cuándo</dt><dd>${fmt(d, { weekday: "long", day: "numeric", month: "long" })}, ${st.hour}</dd><dt>Dónde</dt><dd>Fisio Alameda · Calle Feria 21</dd><dt>Recordatorio</dt><dd>La víspera a las 10:00</dd></dl>
          <p style="font-size:13px">Cita de ejemplo: no se ha reservado nada real.</p></div>`;
        app.classList.add("step3");
      }, 900);
    }
  });
  serv();
  const { Calendar } = await import("../vendor/vanilla-calendar-pro/index.mjs");
  if (signal.aborted) return;
  const today = new Date(), max = new Date(today.getFullYear(), today.getMonth() + 2, 0);
  const cal = new Calendar("#ct-cal", {
    locale: "es-ES", firstWeekday: 1, selectedTheme: "light", disableDatesPast: true, disableWeekdays: [0], dateMax: iso(max), displayDisabledDates: true,
    onClickDate(self) { const d = self.context.selectedDates[0]; if (!d) return; st.date = d; st.pick = null; slots(); if (matchMedia("(max-width:860px)").matches) $(".slots").scrollIntoView({ behavior: "smooth", block: "start" }); },
  });
  cal.init();
  signal.addEventListener("abort", () => { try { cal.destroy(); } catch {} }, { once: true });
  app.dataset.ready = "true";
}
