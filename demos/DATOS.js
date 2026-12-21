import { group } from "./lab.js";
export default function ({ show, on }) {
  function paint(m) {
    const sets = m
        ? [
            [15, 21, 17, 26],
            [4, 7, 5, 3],
          ]
        : [
            [2, 4, 3, 6, 2, 4, 5],
            [0, 1, 0, 1, 0, 0, 1],
          ],
      labels = m
        ? ["S1", "S2", "S3", "S4"]
        : ["L", "M", "X", "J", "V", "S", "D"];
    const titles = [
      "Citas previstas",
      "Huecos libres",
      "En espera",
      "Salas disponibles",
    ];
    const stats = [...sets.map((a) => a.reduce((s, n) => s + n)), m ? 8 : 2, 3];
    show(`<div class="row"><h3>Clínica Olmo</h3>${group("period", ["Semana", "Mes"], m)}</div><strong>Datos de ejemplo · ${m ? "Febrero" : "Del 1 al 7 de febrero"}</strong>
 <div class="grid" role="status">${stats.map((v, i) => `<div class="sheet"><p>${titles[i]}</p><b class="big">${v}</b></div>`).join("")}</div>
 ${sets
   .map((a, i) => {
     const x = (j) => ((j + 0.5) * 320) / a.length,
       y = (n) => 98 - (72 * n) / Math.max(...a);
     return `<div class="sheet ${i ? "gold" : "mint"}"><b>${titles[i]}</b><svg class="art appear" style="max-height:180px" role="img" aria-label="${titles[i]} · ${a.join(", ")}" viewBox="0 0 320 125">
 ${i ? `<polyline points="${a.map((v, j) => x(j) + "," + y(v)).join(" ")}" stroke="currentColor" stroke-width="3" fill="none"/>` : ""}
 ${a.map((v, j) => `<g transform="translate(${x(j)} 0)" text-anchor="middle" font-size="13" font-weight="850">${i ? `<circle cy="${y(v)}" r="5"/>` : `<rect x="-13" width="26" rx="5" y="${y(v)}" height="${98 - y(v)}" fill="#227567"/>`}<text y="${y(v) - 10}">${v}</text><text y="117">${labels[j]}</text></g>`).join("")}</svg></div>`;
   })
   .join("")}`);
  }
  on((id) => paint(+id.at(-1)));
  paint(0);
}
