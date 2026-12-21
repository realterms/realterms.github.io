import { btn } from "./lab.js";
export default function ({ show, on, later }) {
  const lines = [
    "Buenas noches, soy el asistente de Clínica Olmo. ¿Qué necesitas?",
    "¿Hay cita mañana para fisio?",
    "Sí, a las seis de la tarde. ¿A qué nombre?",
    "A nombre de Irene, gracias.",
    "Irene, tu cita queda reservada.",
  ];
  function paint(n) {
    show(`<div class="sheet ink center stack"><b>23:00 · Clínica Olmo</b><h3>${!n ? "Llamada entrante" : n < 5 ? "En llamada" : "Llamada terminada"}</h3>
 <svg class="art" aria-hidden="true" viewBox="0 0 360 52">${Array.from(
   { length: 44 },
   (_, i) => {
     const h = n && n < 5 ? 7 + Math.sin(i * 7) ** 2 * 38 : 5;
     return `<rect ${n && n < 5 ? 'class="pulse"' : ""} style="animation-delay:-${(i % 5) * 0.1}s" x="${i * 8 + 5}" y="${26 - h / 2}" rx="2" width="4" height="${h}" fill="#ffda65"/>`;
   },
 ).join("")}</svg>${!n ? btn("call", "Coger") : ""}</div>
 <div class="stack" role="log">${lines
   .slice(0, n)
   .map((v, i) => `<p class="bubble ${i % 2 ? "mine" : ""}">${v}</p>`)
   .join(
     "",
   )}</div>${n === 5 ? '<div class="sheet mint"><b>Cita creada · Irene</b><p>Fisioterapia · Mañana a las 18:00</p></div>' + btn("reset", "Repetir llamada") : ""}`);
    if (n && n < 5) later(() => paint(n + 1), 820);
  }
  on((id) => paint(id === "call" ? 1 : 0));
  paint(0);
}
