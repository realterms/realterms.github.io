import { btn } from "./lab.js";
// Chat tipo mensajería: respuestas guionizadas por palabras clave, sin API.
const R = [
  [/s[aá]bado|abr[ií]s|horario|hora/i, "Sí 😊 Los sábados abrimos de 9:00 a 14:00.", [1, 2]],
  [/precio|cu[aá]nto|corte|cuesta|vale/i, "Corte con lavado: 18 € (precio de ejemplo). ¿Te reservo hueco?", [2]],
  [/cita|reserv|hueco|turno/i, "¡Claro! El sábado me quedan 11:00 y 12:00. ¿Cuál te va mejor?", [3, 4]],
  [/11/, "Listo ✅ Te apunto el sábado a las 11:00. Te mandaré un recordatorio el día antes.", [0]],
  [/12/, "Listo ✅ Te apunto el sábado a las 12:00. Te mandaré un recordatorio el día antes.", [0]],
  [/d[oó]nde|direcci|calle/i, "Estamos en la calle Mayor 12 (dirección de ejemplo). ¿Quieres cita?", [2]],
];
const Q = ["¿Abrís el sábado?", "¿Cuánto cuesta un corte?", "Quiero cita", "A las 11:00", "A las 12:00"];
const hora = () => new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
export default function ({ show, on, $, later }) {
  show(`<div class="wa"><div class="wa-top"><span class="wa-av" aria-hidden="true">C</span><div><b>Peluquería Carmen</b><small class="wa-st">en línea</small></div></div>
<div class="wa-log" role="log" aria-live="polite"><p class="wa-day">Hoy</p><p class="wa-b">¡Hola! Soy el asistente de Peluquería Carmen. ¿En qué te ayudo?<i>${hora()}</i></p></div>
<div class="wa-sug line"></div>
<form class="wa-in"><label class="sr" for="wa-t">Escribe un mensaje</label><input id="wa-t" autocomplete="off" placeholder="Escribe un mensaje…" maxlength="120"><button aria-label="Enviar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg></button></form></div>`);
  const log = $(".wa-log"), st = $(".wa-st"), sug = $(".wa-sug");
  const opts = (ids) => (sug.innerHTML = ids.map((i) => btn("q" + i, Q[i])).join(""));
  const add = (html, cls) => { log.insertAdjacentHTML("beforeend", `<p class="${cls}">${html}<i>${hora()}${cls.includes("me") ? ' <span class="wa-ck">✓✓</span>' : ""}</i></p>`); log.scrollTop = log.scrollHeight; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function ask(text) {
    opts([]); add(esc(text), "wa-b me");
    const r = R.find(([re]) => re.test(text)) || [0, "Te paso con Carmen en cuanto acabe con la clienta. Mientras, puedo darte horario, precios o cita 👇", [0, 1, 2]];
    st.textContent = "escribiendo…"; log.insertAdjacentHTML("beforeend", '<p class="wa-b wa-dots" aria-hidden="true"><span></span><span></span><span></span></p>'); log.scrollTop = log.scrollHeight;
    later(() => { log.querySelector(".wa-dots")?.remove(); st.textContent = "en línea"; add(r[1], "wa-b in"); opts(r[2]); }, 900);
  }
  on((id) => id[0] === "q" && ask(Q[+id.slice(1)]));
  $(".wa-in").onsubmit = (e) => { e.preventDefault(); const t = $("#wa-t"); if (t.value.trim()) { ask(t.value.trim().slice(0, 120)); t.value = ""; } };
  opts([0, 1, 2]);
}
