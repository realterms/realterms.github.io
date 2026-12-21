import { group, picture } from "./lab.js";
export default function ({ show, on }) {
  function paint(after) {
    const office = `<div class="stack"><h3>Agua de Olmo</h3><p>Fontanería · Calle Noria, 8</p>${after ? `<div class="grid">${picture("bano", "Instalación de baño")}${picture("cocina", "Instalación de cocina")}</div><b>Lunes a sábado · 08:00 a 19:00</b><p>Reseña de ejemplo · «Me explicaron dónde cerrar la llave». Ana</p>` : ""}</div>`;
    const other =
      "<div><b>Tuberías del Prado</b><p>Calle Pino, 2</p></div><div><b>Desagües Laurel</b><p>Plaza del Río, 1</p></div>";
    show(`<div class="row"><strong>Simulación</strong>${group("mode", ["Antes", "Después"], +after)}</div><h3>Fontanero cerca de mí</h3>
 <svg class="art" viewBox="0 0 400 145" role="img" aria-label="Plano ficticio del barrio"><rect width="400" height="145" fill="#ecdbbe"/><path d="M0 0H120L77 80H0M310 101H400V145H285Z" fill="#a2d6ae"/><path d="M0 130Q180 40 400 88" fill="none" stroke="#88cae3" stroke-width="23"/><path d="M0 10L400 110M28 145L129 0M130 145L200 0M310 0L260 145M340 145L390 0M0 89L400 26" stroke="white" fill="none" stroke-width="10"/>
 ${[
   [78, 65],
   [311, 48],
   [210, 102],
 ]
   .map(
     ([x, y], i) =>
       `<g transform="translate(${x} ${y})"><path fill="${i === 2 ? "#bd3621" : "#221c34"}" d="M0 0Q-16-16-16-26A16 16 0 1 1 16-26Q16-16 0 0"/><circle cy="-26" r="6" fill="white"/></g>`,
   )
   .join("")}</svg>
 <div class="list appear">${after ? office + other : other + office}</div>`);
  }
  on((id) => paint(id === "mode1"));
  paint(false);
}
