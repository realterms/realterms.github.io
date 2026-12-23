import { btn, group, money } from "./lab.js";
import { view, viewport } from "./view.js";
export default async function (ctx) {
  const { show, on, $ } = ctx;
  show(
    `${group("area", ["Cocina", "Baño"], 0)}<div class="stack" id="kitchen">${viewport}</div><div class="row"><label>Superficie <output></output><input name="metros" type="range" min="4" max="24" value="10"></label><strong role="status"></strong></div><div id="config" class="stack"></div><label><input name="tile" type="checkbox">Alicatado verde</label><label><input name="extra" type="checkbox"><span id="option"></span></label><small>Rango orientativo · Precios de ejemplo</small><div>${btn("quote", "Pedir presupuesto", "main")}</div><div id="pdf"></div>`,
  );
  const draw = await view(ctx);
  let bath = false,
    type = 0;
  function paint(id) {
    const m = +$("input").value,
      extra = $("[name=extra]").checked,
      tiles = $("[name=tile]").checked;
    const price =
      m * ((bath ? 320 : 410) + type * 45 + (tiles ? 62 : 0)) +
      (extra ? (bath ? 300 : 870) : 0);
    const opts = bath
      ? ["Plato cerámico", "Plato de resina"]
      : ["Salvia", "Arcilla", "Azul"];
    $("output").textContent = m + " m²";
    $("strong").textContent =
      money(price) + " – " + money(Math.round(price * 1.17));
    $("#config").innerHTML = group("type", opts, type);
    $("#option").textContent = bath ? "Mampara" : "Isla central";
    $("#kitchen").hidden = bath;
    $("#pdf").innerHTML =
      id === "quote"
        ? `<div class="sheet mint stack" role="status"><h3>Presupuesto · PDF simulado</h3><p>${bath ? "Baño" : "Cocina"} · ${m} m² · ${opts[type]} ${tiles ? "· Alicatado verde" : ""} ${extra ? "· " + $("#option").textContent : ""}</p><b>${$("strong").textContent} · Precios de ejemplo</b></div>`
        : "";
    if (id === "quote") $("#pdf").scrollIntoView({ block: "nearest" });
    if (!bath)
      draw(
        {
          kitchen: true,
          color: [0x619c84, 0xb65440, 0x355d92][type],
          wide: Math.ceil(m / 6) + 2,
          extra,
          tiles,
        },
        id,
      );
  }
  on((id) => {
    if (id.startsWith("area")) {
      bath = id === "area1";
      type = 0;
      ctx.root
        .querySelectorAll("[data-do^=area]")
        .forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === id));
    }
    if (id.startsWith("type")) type = +id.at(-1);
    paint(id);
    $('[data-do="' + id + '"]').focus({ preventScroll: true });
  });
  ctx.root.oninput = () => paint();
  paint();
}
