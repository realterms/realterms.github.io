import { btn, group, picture } from "./lab.js";
export default function ({ show, on }) {
  const sectors = ["Restaurante", "Clínica", "Reformas"],
    data = [
      [
        "Casa Lila",
        "Hoy se come en el patio",
        "Carta",
        "Arroz de verduras · Merluza al limón · Tarta de queso",
        "casa",
      ],
      [
        "Clínica Olmo",
        "Fisioterapia en el barrio",
        "Tratamientos",
        "Espalda · Recuperación deportiva · Pilates",
        "clinica",
      ],
      [
        "Obras Paco",
        "Estrena cocina en casa",
        "Proyectos",
        "Cocina en el centro · Baño en la plaza del Olmo",
        "cocina",
      ],
    ];
  let s = 0,
    c = 0,
    m = 0,
    t = 0,
    p = 0;
  function paint() {
    const [name, title, nav, copy, photo] = data[s],
      color = ["#196354", "#ac331e", "#403975"][c];
    show(`${group("s", sectors, s)}<div class="row">${group("m", ["Móvil", "Portátil"], m)}${group("t", ["Portada", "Revista"], t)}</div>${group("c", ["Bosque", "Teja", "Violeta"], c)}<div class="frame stack appear" style="max-width:${m ? 695 : 320}px;border-radius:${m ? 12 : 26}px">
 <h3 style="color:${color}">${name}</h3>${group("p", ["Inicio", nav, "Contacto"], p)}
 <div class="${m ? "grid" : "stack"}"><div style="order:${t ? 1 : 0}">${picture(photo, name)}</div>
 <div class="sheet stack" style="background:${color};color:white;${t ? "text-align:center" : ""}"><h3 style="${t ? "font-family:Georgia,serif" : ""}">${[title, nav, "Ven a vernos"][p]}</h3>${p ? "<p>" + (p === 1 ? copy : "Plaza del Olmo, 7 · De martes a sábado") + "</p>" : ""}${btn("go", p === 0 ? "Ver " + nav.toLowerCase() : p === 1 ? "Dónde estamos" : "Volver")}</div></div></div>`);
  }
  on((id) => {
    const i = +id[1];
    if (id === "go") p = (p + 1) % 3;
    else if (id[0] === "s") {
      s = i;
      p = 0;
    } else if (id[0] === "p") p = i;
    else if (id[0] === "m") m = i;
    else if (id[0] === "t") t = i;
    else c = i;
    paint();
  });
  paint();
}
