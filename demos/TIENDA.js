import { btn, group, money } from "./lab.js";
import { view, viewport } from "./view.js";
export default async function (ctx) {
  const { show, on, $ } = ctx;
  const names = [
      "Mesa Alba",
      "Silla Sol",
      "Banco Río",
      "Cómoda Luz",
      "Silla Mar",
      "Cómoda Sur",
    ],
    prices = [90, 45, 65, 125, 39, 149],
    colors = ["Coral", "Menta", "Mostaza"],
    cart = new Map();
  let i = 0,
    c = 0,
    step = 0,
    delivery = 0;
  show(
    `<div class="stack" id="goods"><div class="row"><h3>Madera fina</h3>${btn("cart", "Cesta")}</div>${viewport}<div id="buy" class="stack"></div></div><div hidden class="tray stack"></div>`,
  );
  const draw = await view(ctx);
  const tray = $(".tray");
  function paint(id) {
    const count = [...cart.values()].reduce((a, b) => a + b, 0);
    $("[data-do=cart]").textContent = "Cesta · " + count;
    $("#buy").innerHTML =
      group("c", colors, c) +
      btn("add", "Añadir " + names[i] + " · " + money(prices[i]), "main") +
      group("p", names, i);
    draw({ index: i, color: [0xd94730, 0x259c88, 0xe3aa1b][c] }, id);
    tray.hidden = !step;
    $("#goods").inert = !!step;
    if (step) {
      ctx.root.scrollTop = 0;
      let total = 0,
        lines = "";
      for (const [k, n] of cart) {
        let [p, t] = k;
        total += prices[p] * n;
        lines += `<div class="stack"><b>${names[p]} · ${colors[t]}</b><div class="line">${step === 1 ? btn("minus" + k, "Restar") : ""}${n} ud. ${step === 1 ? btn("plus" + k, "Sumar") : ""}<strong>${money(prices[p] * n)}</strong></div></div>`;
      }
      tray.innerHTML =
        btn("close", "Seguir comprando") +
        (step === 4
          ? "<h3>Pedido de ejemplo recibido</h3>"
          : `<h3>${step} de 3 · ${["", "Tu cesta", "Entrega", "Revisión"][step]}</h3>${step === 2 ? group("delivery", ["Recogida en tienda", "En casa"], delivery) : '<div class="list">' + (lines || "Tu cesta está vacía") + "</div>"}${step === 3 ? "<p>" + (delivery ? "Calle Ejemplo, 4" : "Recogida en tienda") + " · Pago al recibir</p>" : ""}<p class="big" role="status">Total ${money(total)}</p>${count ? btn("next", step === 3 ? "Confirmar pedido" : "Continuar", "main") : ""}${step > 1 ? btn("prev", "Atrás") : ""}`);
    }
    $('[data-do="' + id + '"]')?.focus({ preventScroll: true });
    if (["add", "cart", "next", "prev"].includes(id))
      $("[data-do=close]").focus();
    if (id === "close") $("[data-do=cart]").focus();
  }
  on((id) => {
    let k = id.slice(-2);
    if (id === "add") {
      k = "" + i + c;
      cart.set(k, (cart.get(k) || 0) + 1);
      step = 1;
    } else if (id === "cart") step = 1;
    else if (id === "close") step = 0;
    else if (id === "next") {
      if (++step === 4) cart.clear();
    } else if (id === "prev") step--;
    else if (id.startsWith("delivery")) delivery = +id.at(-1);
    else if (/^(minus|plus)/.test(id)) {
      cart.set(k, cart.get(k) + (id.startsWith("plus") ? 1 : -1));
      if (!cart.get(k)) cart.delete(k);
    } else if (/^p\d/.test(id)) i = +id[1];
    else if (/^c\d/.test(id)) c = +id[1];
    paint(id);
  });
  paint();
}
