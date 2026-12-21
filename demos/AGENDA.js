import { btn } from "./lab.js";
export default function ({ show, on, later }) {
  const names = ["Alicia", "Víctor", "Eva"],
    queue = ["Mar", "Leo", "Alba"];
  let sms = "",
    busy = false;
  function paint() {
    show(
      `<h3>Clínica Olmo · Hoy</h3><div class="list">${names.map((n, i) => `<div class="row"><b>${10 + i}:00</b>${n}${btn(i, "Cancelar", busy || queue.includes(n) ? "off" : null)}</div>`).join("")}</div><p>Lista de espera · ${queue.filter((q) => !names.includes(q)).join(", ") || "Sin pendientes"}</p><div class="frame stack"><b>SMS · Ejemplo</b><div role="status" class="sheet mint">${sms || "Cancela una cita para avisar a la siguiente persona."}</div></div>`,
    );
  }
  on((id) => {
    busy = true;
    const n = queue.find((q) => !names.includes(q));
    names[id] = "Libre";
    sms = `${n}, se ha liberado la cita de las ${10 + Number(id)}:00. ¿Te viene bien?`;
    paint();
    later(() => {
      busy = false;
      names[id] = n;
      sms += "<p><b>Sí, gracias. · Cita confirmada</b></p>";
      paint();
    }, 1300);
  });
  paint();
}
