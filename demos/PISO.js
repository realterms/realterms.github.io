import { btn, group } from "./lab.js";
import { view, viewport } from "./view.js";
export default async function (ctx) {
  const { show, $, on, signal } = ctx;
  const rooms = ["Maqueta", "Salón", "Cocina", "Dormitorio", "Baño"],
    sizes = [
      "63 m²",
      "5 × 4 m · 20 m²",
      "4 × 4 m · 16 m²",
      "5 × 3 m · 15 m²",
      "4 × 3 m · 12 m²",
    ];

  const s = { room: 0, night: false, oak: false };
  show(
    `<div id="tour" class="stack"><div class="row"><h3></h3><strong></strong></div>${viewport}<div id="options" class="stack"></div>${btn("visit", "Reservar visita", "main")}</div><div id="calendar" hidden></div>`,
  );
  const draw = await view(ctx, true);
  function update(action) {
    $("#tour h3").textContent = rooms[s.room];
    $("#tour strong").textContent = sizes[s.room];
    $("#options").innerHTML =
      group("room", rooms, s.room) +
      group("light", ["Día", "Noche"], +s.night) +
      group("floor", ["Nogal", "Roble claro"], +s.oak);
    draw(s, action);
  }
  const handle = async (id) => {
    if (id === "visit") {
      const { default: calendar } = await import("./CITAS.js");
      if (signal.aborted) return;
      $("#tour").hidden = true;
      const el = $("#calendar");
      el.hidden = false;
      calendar(
        {
          ...ctx,
          show: (html) => {
            el.tabIndex = -1;
            show(html + btn("back", "Volver al piso"), el);
          },
        },
        () => {
          el.hidden = true;
          $("#tour").hidden = false;
          on(handle);
          $("[data-do=visit]").focus();
        },
      );
      $("[data-do=day0]").focus();
      return;
    }
    if (id.startsWith("room")) s.room = +id.at(-1);
    if (id.startsWith("light")) s.night = id === "light1";
    if (id.startsWith("floor")) s.oak = id === "floor1";
    update(id);
    $('[data-do="' + id + '"]')?.focus({ preventScroll: true });
  };
  on(handle);
  update();
}
