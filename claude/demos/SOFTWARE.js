import { btn, picture } from "./lab.js";
export default function ({ show, on, $ }) {
  const jobs = [
    ["Cocina · Calle Olmo", "cocina", "Encimera, grifo y fregadero"],
    ["Baño · Plaza del Río", "bano", "Bañera, azulejos y lavabo"],
    ["Salón · Calle Luna", "salon", "Tarima, zócalos y pintura"],
  ];
  const signed = new Set();
  let i;
  function list() {
    show(
      `<div class="frame stack"><h3>Partes de Paco</h3>${jobs.map(([name], j) => btn(j, name + (signed.has(j) ? " · Firmado" : ""))).join("<br>")}</div>`,
    );
  }
  on((id) => {
    if (id === "list") return list();
    if (id === "save") {
      signed.add(i);
      return list();
    }
    if (id !== "clear") i = +id;
    const [title, img, materials] = jobs[i];
    show(
      `<div class="frame stack">${btn("list", "Mis obras")}<h3>${title}</h3>${picture(img, title)}<p><b>Materiales</b><br>${materials}</p><b>Firma de ejemplo</b><canvas width="680" height="260" style="height:auto;cursor:crosshair" aria-label="Firma con el dedo o el ratón"></canvas><div class="line">${btn("clear", "Borrar")}${btn("save", "Guardar parte", "off")}</div>${btn("sample", "Usar firma de ejemplo")}</div>`,
    );
    const c = $("canvas"),
      pen = c.getContext("2d");
    pen.lineWidth = 5;
    pen.lineCap = "round";
    pen.strokeStyle = "#221c34";
    function point(e) {
      const r = c.getBoundingClientRect();
      return [
        ((e.clientX - r.left) * 680) / r.width,
        ((e.clientY - r.top) * 260) / r.height,
      ];
    }
    c.onpointerdown = (e) => {
      c.setPointerCapture(e.pointerId);
      pen.beginPath();
      pen.moveTo(...point(e));
    };
    c.onpointermove = (e) => {
      if (c.hasPointerCapture(e.pointerId)) {
        pen.lineTo(...point(e));
        pen.stroke();
        $("[data-do=save]").disabled = false;
      }
    };
    $("[data-do=sample]").onclick = (e) => {
      e.stopPropagation();
      pen.stroke(
        new Path2D(
          "M90 173Q300 -60 160 185Q90 245 330 92Q244 194 418 97L379 140L540 115",
        ),
      );
      $("[data-do=save]").disabled = false;
    };
  });
  list();
}
