import { btn, group, money } from "./lab.js";
export default function (ctx) {
  const { show, on, $ } = ctx;
  const dishes = [
    ["Tomate y albahaca", "Tomato & basil", 0, 6, 0, "#dc4929"],
    ["Pan de ajo", "Garlic bread", 0, 4, 1, "#d39239"],
    ["Arroz de huerta", "Garden rice", 1, 12, 0, "#e5a323"],
    ["Pasta al pesto", "Pesto pasta", 1, 11, 3, "#6d984a"],
    ["Fresas", "Strawberries", 2, 5, 0, "#cb2944"],
    ["Flan", "Crème caramel", 2, 4, 2, "#d58b39"],
  ];
  let preview;
  let en = 0,
    cat = 0,
    filter = 0,
    total = 0,
    n = 0;
  const qr = Array.from({ length: 441 }, (_, i) => {
    let x = i % 21,
      y = (i / 21) | 0;
    let a = x > 13 ? x - 14 : x,
      b = y > 13 ? y - 14 : y;
    return (
      a < 7 && b < 7 && (x < 7 || y < 7)
        ? Math.max(Math.abs(a - 3), Math.abs(b - 3)) !== 2
        : (x * y + x * 5 + y) % 7 < 3
    )
      ? `<rect x="${x}" y="${y}" width="1" height="1"/>`
      : "";
  }).join("");
  show(
    `<div class="sheet center stack" style="background:repeating-linear-gradient(90deg,#ebba7f 0 64px,#deb078 64px 67px);padding:48px 12px"><h3>Casa Lila · Mesa 4</h3>${btn("scan", `<svg aria-hidden="true" class="art" style="width:155px" viewBox="-2 -2 25 25">${qr}</svg>Abrir carta QR`)}</div>`,
  );
  function paint() {
    const labels = en ? ["Gluten", "Milk"] : ["Gluten", "Leche"];
    show(`<div class="row"><h3>Casa Lila</h3>${group("lang", ["ES", "EN"], en)}</div>${group("cat", en ? ["Starters", "Mains", "Desserts"] : ["Entrantes", "Platos", "Postres"], cat)}
 <b>${en ? "Exclude allergens" : "Excluir alérgenos"}</b><div class="line">${labels.map((v, i) => btn("f" + i, v, !!(filter & (1 << i)))).join("")}</div>
 <div class="list">${dishes.map((d, i) => (d[2] === cat && !(filter & d[4]) ? `<div class="line"><img width="102" height="102" style="border-radius:16px;object-fit:cover" src="img/plato${i}.webp" alt=""><div style="flex:1"><b>${d[en]}</b><p>${labels.filter((_, j) => d[4] & (1 << j)).join(", ") || (en ? "No milk or gluten" : "Sin leche ni gluten")}</p>${btn("dish" + i, en ? "View 3D" : "Ver 3D")} ${btn("add" + i, (en ? "Add " : "Añadir ") + money(d[3]))}</div></div>` : "")).join("") || (en ? "Try another category" : "Prueba otra categoría")}</div><div class="sheet mint row" role="status">${en ? "Order" : "Pedido"} · ${n} <b>${money(total)}</b>${n ? btn("clear", en ? "Clear" : "Vaciar") : ""}</div>`);
  }
  function menu() {
    paint();
    on(handle);
  }
  async function handle(id) {
    if (id === "return") {
      preview?.abort();
      paint();
      return;
    }
    if (id.startsWith("dish")) {
      const i = +id.at(-1),
        { view, viewport } = await import("./view.js");
      if (ctx.signal.aborted) return;
      preview = new AbortController();
      ctx.signal.addEventListener("abort", () => preview.abort(), {
        once: true,
      });
      show(
        btn("return", en ? "Back" : "Volver a la carta") +
          "<h3>" +
          dishes[i][en] +
          "</h3>" +
          (en
            ? viewport
                .replace("Arrastra para girar", "Drag to rotate")
                .replace("Izquierda", "Left")
                .replace("Derecha", "Right")
            : viewport) +
          btn("add" + i, en ? "Add" : "Añadir", "main"),
      );
      const draw = await view({ ...ctx, signal: preview.signal });
      draw({ dish: i });
      on((action) => {
        if (action === "left" || action === "right") {
          draw({}, action);
          return;
        }
        if (action.startsWith("add")) {
          n++;
          total += dishes[i][3];
        }
        preview.abort();
        menu();
      });
      return;
    }
    const i = +id.at(-1);
    if (id.startsWith("lang")) en = i;
    if (id.startsWith("cat")) cat = i;
    if (id[0] === "f") filter ^= 1 << i;
    if (id.startsWith("add")) {
      n++;
      total += dishes[i][3];
    }
    if (id === "clear") n = total = 0;
    paint();
  }
  on(handle);
}
