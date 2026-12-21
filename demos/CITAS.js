import { btn, group } from "./lab.js";
export default function ({ show, on }, back) {
  const days = [
      "Lun 8",
      "Mar 9",
      "Mié 10",
      "Jue 11",
      "Vie 12",
      "Sáb 13",
      "Dom 14",
    ],
    services = back ? ["Visita al piso"] : ["Corte", "Color", "Peinado"],
    times = ["09:00", "10:00", "12:00", "16:00", "18:00"];
  let day = 0,
    service = 0,
    time = -1,
    booked = new Set(["0-1", "1-3", "2-0", "3-2", "4-4", "5-3", "5-4"]),
    summary = "";
  function paint() {
    show(
      `<h3>${back ? "Visita al piso" : "Peluquería Carmen"}</h3>${back ? "" : group("service", services, service)}<b>Marzo de 2027</b>${group("day", days, day)}<div class="sheet stack"><strong>${days[day]} · ${services[service]}</strong><div class="line">${day === 6 ? "Cerrado los domingos" : times.map((t, i) => btn("time" + i, t, booked.has(day + "-" + i) ? "off" : time === i)).join("")}</div>${time < 0 ? "" : btn("confirm", "Confirmar reserva", "main")}</div>${summary ? '<p role="status" class="sheet mint">' + summary + "</p>" : ""}`,
    );
  }
  on((id) => {
    if (id === "back") return back();
    summary = "";
    let i = +id.at(-1);
    if (id.startsWith("day")) {
      day = i;
      time = -1;
    }
    if (id.startsWith("service")) {
      service = i;
      time = -1;
    }
    if (id.startsWith("time")) time = i;
    if (id === "confirm") {
      booked.add(day + "-" + time);
      summary =
        "Reserva confirmada · " +
        services[service] +
        " · " +
        days[day] +
        " a las " +
        times[time];
      time = -1;
    }
    paint();
  });
  paint();
}
