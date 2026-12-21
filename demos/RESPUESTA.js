import { btn } from "./lab.js";
export default function ({ show, on, $, later }) {
  const q = [
      "¿Abrís el sábado?",
      "Precio de un corte",
      "Quiero cita",
      "A las 11:00",
      "A las 12:00",
    ],
    a = [
      "Sí, de 9:00 a 14:00.",
      "El corte con lavado cuesta 18 €.",
      "El sábado quedan dos huecos. ¿Cuál prefieres?",
      "Te apunto el sábado a las 11:00.",
      "Te apunto el sábado a las 12:00.",
    ];
  show(
    '<div class="frame stack"><h3>Peluquería Carmen</h3><div class="sheet mint stack" role="log"><p class="bubble">¡Hola! ¿En qué te ayudo?</p></div><div class="line"></div></div>',
  );
  const options = (ids) =>
    ($(".line").innerHTML = ids.map((i) => btn(i, q[i])).join(""));
  const log = $("[role=log]");
  on((id) => {
    options([]);
    log.insertAdjacentHTML(
      "beforeend",
      `<p class="bubble mine">${q[id]}</p><p class="bubble pulse">Escribiendo…</p>`,
    );
    later(() => {
      log.lastChild.className = "bubble appear";
      log.lastChild.textContent = a[id];
      options(id === "2" ? [3, 4] : [0, 1, 2]);
      $(".line").scrollIntoView({ block: "nearest" });
    }, 720);
  });
  options([0, 1, 2]);
}
