// Respuesta automática: notificación a las 02:20 en la pantalla de bloqueo, el chat contesta y da cita. Respuestas guionizadas sin API.
const R = [
  [/s[aá]bado|abr[ií]s|horario|hora|abiert/i, "¡Hola! Sí 😊 Los sábados abrimos de 9:00 a 14:00.", [1, 2]],
  [/precio|cu[aá]nto|corte|cuesta|vale|tinte/i, "Corte con lavado: 18 € · tinte desde 35 € (precios de ejemplo). ¿Te busco hueco?", [2]],
  [/cita|reserv|hueco|turno|quiero/i, "SLOTS", []],
  [/d[oó]nde|direcci|calle|lleg/i, "Estamos en la calle Mayor 12 (dirección de ejemplo), al lado de la farmacia. ¿Te reservo?", [2]],
  [/gracias|vale|ok|perfecto/i, "¡A ti! Si necesitas algo más, aquí estoy a cualquier hora 🙌", [0, 3]],
];
const Q = ["¿Abrís el sábado?", "¿Cuánto cuesta un corte?", "Quiero cita", "¿Dónde estáis?"];
const css = `
.rp{background:#0b0f14;color:#fff}
.lock{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;padding:56px 16px 20px;background:radial-gradient(120% 80% at 50% 0%,#3b3f8f 0%,#1a1c3d 45%,#08090f 100%);transition:transform .6s cubic-bezier(.7,0,.2,1),opacity .6s}
.lock.gone{transform:translateY(-100%);opacity:.4}
.lock .d{font-weight:700;font-size:15px;opacity:.85}
.lock .t{font:300 84px/1 "Inter Tight";letter-spacing:-.04em;margin:4px 0 24px}
#lab .rp .notif{width:100%;min-height:0;display:flex;gap:12px;align-items:flex-start;text-align:left;padding:12px 14px;border-radius:22px;border:0;background:rgba(255,255,255,.18);backdrop-filter:blur(18px);color:#fff;box-shadow:none;animation:nin .7s .5s both cubic-bezier(.2,.8,.2,1)}
@keyframes nin{from{transform:translateY(-30px) scale(.96);opacity:0}}
.notif .ap{flex:none;width:38px;height:38px;border-radius:10px;background:#25d366;display:grid;place-items:center}
.notif .ap svg{width:22px;height:22px;fill:#fff}
.notif b{display:flex;justify-content:space-between;font-size:14px}
.notif b small{font-weight:600;opacity:.7;font-size:12px}
.notif span{display:block;font-size:14.5px;font-weight:500;opacity:.95;margin-top:2px}
.lock .tap{margin-top:auto;font-size:13px;font-weight:700;opacity:.7;animation:pulse 1.6s ease-in-out infinite}
@keyframes pulse{50%{opacity:.25}}
.ch-top{display:flex;align-items:center;gap:10px;padding:12px 14px;background:#1f2c34}
.ch-top .av{width:40px;height:40px;border-radius:50%;background:#ffd60a;color:#111;display:grid;place-items:center;font:900 18px "Inter Tight"}
.ch-top b{display:block;font-size:16px}.ch-top small{font-size:12.5px;color:#8ee6b0;font-weight:700}
.ch-mode{margin-left:auto;font-size:11.5px;font-weight:800;padding:6px 10px;border-radius:999px;background:rgba(255,214,10,.16);color:#ffd60a;white-space:nowrap}
.ch-log{flex:1;overflow:auto;padding:14px 12px;display:flex;flex-direction:column;gap:6px;background:#0b141a radial-gradient(rgba(255,255,255,.035) 1px,transparent 1px) 0 0/18px 18px}
.b{max-width:82%;padding:8px 11px 6px;border-radius:12px;font-size:15px;line-height:1.35;animation:bin .35s cubic-bezier(.2,.8,.2,1)}
@keyframes bin{from{transform:translateY(8px) scale(.97);opacity:0}}
.b i{display:block;text-align:right;font-style:normal;font-size:11px;opacity:.6;margin-top:2px}
.b.me{align-self:flex-end;background:#005c4b;border-top-right-radius:4px}
.b.in{align-self:flex-start;background:#202c33;border-top-left-radius:4px}
.b.dots{display:flex;gap:4px;padding:12px}
.b.dots span{width:7px;height:7px;border-radius:50%;background:#9aa;animation:dt 1s infinite}
.b.dots span:nth-child(2){animation-delay:.15s}.b.dots span:nth-child(3){animation-delay:.3s}
@keyframes dt{50%{transform:translateY(-4px);opacity:.4}}
.day{align-self:center;font-size:12px;font-weight:700;background:#182229;color:#8696a0;padding:4px 10px;border-radius:8px;margin-bottom:4px}
.slots{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
#lab .rp .slots button{min-height:40px;padding:4px;border-radius:10px;border:0;background:#2a3942;color:#7fd8ff;font:800 14px "Inter Tight"!important;box-shadow:none}
.okc{display:flex;gap:10px;align-items:center}
.okc svg{width:34px;height:34px;flex:none}.okc circle{fill:#25d366}.okc path{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round}
.sug{display:flex;gap:6px;overflow-x:auto;padding:8px 10px 0;background:#0b141a;scrollbar-width:none}
#lab .rp .sug button{flex:none;min-height:38px;padding:6px 13px;border-radius:999px;border:1px solid #2a3942;background:#111b21;color:#e9edef;font:700 14px "Inter Tight"!important;box-shadow:none}
.in-f{display:flex;gap:8px;padding:8px 10px 12px;background:#0b141a}
.in-f input{flex:1;min-height:44px;border-radius:999px;border:0;background:#202c33;color:#fff;padding:0 16px;font:500 16px "Inter Tight"}
#lab .rp .in-f button{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;border:0;background:#00a884;display:grid;place-items:center;box-shadow:none}
.in-f svg{width:20px;height:20px;fill:#fff}
`;
const WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.5-4-.1-.2-1.1-1.5-1.1-2.8s.7-2 .9-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.3.4c-.1.1-.2.3 0 .6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>';
export default function ({ show, $, on, later, signal }) {
  show(`<style>${css}</style><div class="app rp">
  <div class="lock"><span class="d">martes, 23 de diciembre</span><span class="t">02:20</span>
    <button class="notif" data-do="open"><span class="ap">${WA}</span><span style="flex:1"><b>Lucía <small>ahora</small></b><span>Hola! ¿Abrís el sábado? 🙏</span></span></button>
    <span class="tap">Toca la notificación</span></div>
  <div class="ch-top"><span class="av" aria-hidden="true">C</span><div><b>Peluquería Carmen</b><small class="st">en línea</small></div><span class="ch-mode">Carmen duerme · contesto yo</span></div>
  <div class="ch-log" role="log" aria-live="polite"><span class="day">Hoy</span></div>
  <div class="sug"></div>
  <form class="in-f"><label class="sr" for="rp-t" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Escribe un mensaje</label><input id="rp-t" autocomplete="off" placeholder="Escribe como si fueras un cliente…" maxlength="120"><button aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg></button></form>
</div>`);
  const log = $(".ch-log"), sug = $(".sug"), st = $(".st");
  const hora = () => { const d = new Date(); return d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); };
  let clock = "02:20";
  const add = (html, cls) => { log.insertAdjacentHTML("beforeend", `<div class="b ${cls}">${html}<i>${clock}${cls === "me" ? " ✓✓" : ""}</i></div>`); log.scrollTop = log.scrollHeight; };
  const opts = (ids) => (sug.innerHTML = ids.map((i) => `<button type="button" data-do="q${i}">${Q[i]}</button>`).join(""));
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function reply(text) {
    const r = R.find(([re]) => re.test(text)) || [0, "Te paso con Carmen por la mañana. Mientras, te puedo decir horario, precios o darte cita 👇", [0, 1, 2]];
    st.textContent = "escribiendo…"; log.insertAdjacentHTML("beforeend", '<div class="b in dots" aria-hidden="true"><span></span><span></span><span></span></div>'); log.scrollTop = log.scrollHeight;
    later(() => {
      log.querySelector(".dots")?.remove(); st.textContent = "en línea";
      if (r[1] === "SLOTS") { add(`¡Claro! Este sábado me quedan estos huecos:<div class="slots"><button type="button" data-do="k0">Sáb 11:00</button><button type="button" data-do="k1">Sáb 12:30</button></div>`, "in"); opts([]); }
      else { add(r[1], "in"); opts(r[2]); }
    }, 1000);
  }
  function ask(text) { opts([]); add(esc(text), "me"); reply(text); }
  on((id) => {
    if (id === "open") { $(".lock").classList.add("gone"); later(() => ask("Hola! ¿Abrís el sábado? 🙏"), 450); }
    else if (id[0] === "q") ask(Q[+id.slice(1)]);
    else if (id[0] === "k") {
      const h = id === "k0" ? "11:00" : "12:30";
      log.querySelectorAll(".slots button").forEach((b) => (b.disabled = true));
      add(`El sábado a las ${h}`, "me");
      st.textContent = "escribiendo…";
      later(() => { st.textContent = "en línea"; add(`<span class="okc"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15"/><path d="M9 16.5l4.5 4.5L23 11"/></svg><span><b>Cita confirmada</b><br>Sábado a las ${h} · corte con lavado. Te mando un recordatorio el viernes.</span></span>`, "in"); opts([3, 4]); }, 900);
    }
  });
  Q[4] = "Gracias!";
  $(".in-f").onsubmit = (e) => { e.preventDefault(); const t = $("#rp-t"); if (t.value.trim()) { ask(t.value.trim().slice(0, 120)); t.value = ""; } };
  signal.addEventListener("abort", () => {}, { once: true });
}
