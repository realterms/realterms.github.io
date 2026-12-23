import { btn } from "./lab.js";
export default function ({ show, on, later }) {
  const nodes = [
    "Entra el pedido de Lola",
    "Se crea la factura",
    "Se envía el correo",
    "Se anota en la hoja",
  ];
  function paint(n) {
    show(
      `<div class="row"><h3>Taller de muebles</h3>${btn("run", "Simular", n && n < 4 ? "off" : "main")}</div><div role="status">${nodes.map((v, i) => `${i ? '<div style="border-left:3px solid;margin-left:25px;height:20px"></div>' : ""}<div class="sheet ${i < n ? "mint" : ""}">${i < n ? "Hecho · " : ""}${v}</div>`).join("")}</div>${n === 4 ? '<div class="sheet stack appear"><h3>Factura de ejemplo · F-028</h3><div class="row"><b>Lola · Mesa Alba</b><strong>90 €</strong></div><p>Correo simulado a lola@example.com · Guardado en Pedidos</p></div>' : ""}`,
    );
    if (n && n < 4) later(() => paint(n + 1), 540);
  }
  on(() => paint(1));
  paint(0);
}
