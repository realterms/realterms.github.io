import { btn, picture } from "./lab.js";
export default function ({ show, on, $ }) {
  function start() {
    show(
      `<div class="frame stack"><b>Obras Paco · Anuncio</b>${picture("cocina", "Cocina equipada")}<h3>¿Cabe una isla en tu cocina?</h3>${btn("ad", "Ver la reforma", "main")}</div>`,
    );
  }
  on((id) => {
    if (id === "reset") return start();
    show(`<h3>Antes y después de instalar la isla</h3><div style="position:relative">${picture("antes", "Antes de instalar la isla")}<div id="after" style="position:absolute;inset:0;clip-path:inset(0 50% 0 0)">${picture("despues", "Después de la reforma")}</div></div>
 <label>Antes <input type="range" name="comparador" aria-label="Comparar reforma" value="50"> Después</label>
 <form class="sheet stack" autocomplete="off"><h3>Cuéntanos qué necesitas</h3><p>Usa datos inventados. Nada sale del dispositivo.</p><label>Nombre<input name="nombre" required maxlength="45" pattern=".*\\S.*" placeholder="Lola…"></label><label>Correo<input type="email" name="email" spellcheck="false" required maxlength="80" placeholder="lola@example.com…"></label><button class="primary">Enviar solicitud</button></form>`);
    $("input").oninput = (e) =>
      ($("#after").style.clipPath =
        "inset(0 " + (100 - e.target.value) + "% 0 0)");
    $("form").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      show(
        `<h3>Bandeja de solicitudes</h3><div class="sheet mint stack" role="status"><b>Nueva consulta · Reforma de cocina</b><p></p></div>${btn("reset", "Volver al anuncio")}`,
      );
      $("p").textContent = f.get("nombre") + " · " + f.get("email");
    };
  });
  start();
}
