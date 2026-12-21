import { btn, group } from "./lab.js";
export default function ({ root, $, on, show }) {
  const stages = ["Nuevo", "Contactado", "Presupuesto", "Ganado"],
    clients = [
      ["Lola", "Pintar el local", 0],
      ["Hugo", "Cambiar la ducha", 1],
      ["Inés", "Abrir la cocina", 2],
      ["Dani", "Renovar el suelo", 0],
    ];
  let current = 0,
    drag,
    ignore = false;
  function paint() {
    const [name, project, state] = clients[current];
    show(`<h3>Obras Paco</h3><p>Arrastra un cliente o toca su ficha para cambiarlo de etapa.</p><div class="grid board">${stages.map((s, i) => `<div class="sheet" data-stage="${i}"><strong>${s}</strong>${clients.map(([n, , k], j) => (k === i ? btn("client" + j, n, current === j) : "")).join("")}</div>`).join("")}</div>
 <div class="sheet mint stack"><h3>${name} · Ficha</h3><p role="status">${project} · ${stages[state]}</p>${group("move", stages, state)}</div>`);
  }
  root.onpointerdown = (e) => {
    const b = e.target.closest("[data-do^=client]");
    if (!b) return;
    ignore = false;
    b.setPointerCapture(e.pointerId);
    drag = { b, x: e.clientX, y: e.clientY };
  };
  root.onpointermove = (e) => {
    if (!drag) return;
    const { x, y, b } = drag;
    if (Math.hypot(e.clientX - x, e.clientY - y) < 6 && !ignore) return;
    ignore = true;
    b.style.cssText = `position:relative;z-index:2;pointer-events:none;transform:translate(${e.clientX - x}px,${e.clientY - y}px)`;
    $(".target")?.classList.remove("target");
    document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-stage]")
      ?.classList.add("target");
  };
  root.onpointerup = (e) => {
    if (!drag) return;
    const b = drag.b;
    drag = null;
    if (ignore) {
      current = +b.dataset.do.at(-1);
      if ($(".target")) clients[current][2] = +$(".target").dataset.stage;
      paint();
      setTimeout(() => (ignore = false), 0);
    }
  };
  root.onpointercancel = () => {
    drag = null;
    ignore = false;
    paint();
  };
  on((id) => {
    if (ignore) return;
    const i = +id.at(-1);
    if (id.startsWith("client")) current = i;
    else clients[current][2] = i;
    paint();
  });
  paint();
}
