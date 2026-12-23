const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const D = {
  restaurante: {
    mk: "Brasa Norte", city: "Valencia", kk: "Hamburguesería de plancha · Valencia", h1: ["Fuego,", "pan y", "pepinillos."],
    lead: "Carne aplastada en plancha muy caliente y encurtidos que preparamos cada mañana.", cta: "Reservar mesa",
    hero: "1625711499589-90b9a5a5ad11", cinta: ["Plancha a la vista", "Encurtidos de la casa", "Pan del día", "Para llevar"],
    ab: ["Pocas cosas,", "hechas al momento."], abImg: "1561701633-7ae8faae7ea7",
    abT: ["Abrimos con una idea sencilla: una carta corta y todo delante de ti.", "La cocina está a la vista, hay reservados para grupos y una ventanilla a la calle para quien tiene prisa."],
    cat: "Carta", catT: ["Lo que sale", "de la plancha."], catP: "Precios de ejemplo. Alérgenos disponibles en el local.",
    items: [["La Norte", "Doble de ternera, queso fundido, pepinillo y salsa de la casa.", "11,50 €", "1551360021-0ff7982d13dc"], ["La Sencilla", "Ternera, queso y pan brioche. Sin más.", "9,00 €", "1670237734838-821685a738b2"], ["Pollo crujiente", "Muslo marinado, col y glaseado picante.", "10,50 €", "1726082735259-a3f2233ef98d"], ["Tarro de encurtidos", "Pepino, eneldo y ajo, para compartir.", "4,50 €", "1627861446476-42fd9925e151"]],
    galT: ["El local."], gal: ["1785768930833-dd40cce095dc", "1767769354554-efeaa233f697", "1777621250552-39064a6cf480", "1671116810331-894618e447b8"],
    ops: ["Pedimos para compartir y acabamos repitiendo los pepinillos.", "Ver la plancha desde la barra ya es medio plan.", "Reservamos para seis y estuvimos a gusto toda la noche."],
    res: ["Guarda", "tu mesa."], resP: "Dinos cuántos sois y cuándo venís.", sel: ["Personas", "2 personas", "4 personas", "6 personas"],
    dl: [["Dónde", "Calle de Ejemplo, 12 · Valencia"], ["Horario", "Martes a domingo, 13:00 a 23:30"]],
  },
  reformas: {
    mk: "Cuadrícula", city: "Madrid", kk: "Estudio de reformas · Madrid", h1: ["Tu casa,", "dibujada", "antes."],
    lead: "Plano, presupuesto por partidas y calendario antes de tocar una sola pared.", cta: "Pedir visita",
    hero: "1789381566177-d8878d6f9f59", cinta: ["Cocinas", "Baños", "Pisos completos", "Buhardillas"],
    ab: ["Primero el plano,", "después el polvo."], abImg: "1721244654210-a505a99661e9",
    abT: ["Medimos, dibujamos y acordamos cada partida contigo.", "Una sola persona responde de la obra y te cuenta cada semana por dónde vamos."],
    cat: "Servicios", catT: ["Lo que", "reformamos."], catP: "Importes orientativos de ejemplo. El presupuesto se cierra tras la visita.",
    items: [["Cocina", "Distribución, muebles, encimera e instalaciones.", "desde 9.800 €", "1790924083649-146d1f683b1a"], ["Baño", "Plato de ducha, alicatado y fontanería.", "desde 5.400 €", "1782805180061-3d131e792074"], ["Piso completo", "Del derribo a la limpieza final.", "desde 38.000 €", "1662242053595-27486f9ec2fd"], ["Buhardilla", "Aislamiento, lucernarios y acabados.", "desde 16.500 €", "1753272702593-772c7c854913"]],
    galT: ["Del derribo", "a la mesa puesta."], gal: ["1724217601708-d72dff632f8a", "1776821456681-305bdcd81096", "1736182615481-3795ea557614", "1662242053595-27486f9ec2fd"],
    ops: ["Sabíamos qué se hacía cada semana sin tener que preguntar.", "El plano nos ayudó a cambiar de idea antes de gastar.", "Entregaron la cocina limpia y lista para cenar."],
    res: ["Cuéntanos", "tu obra."], resP: "Te propondríamos un día para medir.", sel: ["Qué quieres reformar", "Cocina", "Baño", "Piso completo"],
    dl: [["Dónde", "Calle de Ejemplo, 8 · Madrid"], ["Horario", "Lunes a viernes, 9:00 a 18:00"]],
  },
  peluqueria: {
    mk: "Subtono", city: "Sevilla", kk: "Peluquería de color · Sevilla", h1: ["El color", "que se", "te parece."],
    lead: "Diagnóstico antes de mezclar. Cobres, platinos y fantasías pensados para tu pelo.", cta: "Pedir cita",
    hero: "1730990712053-a8d89d2ac85a", cinta: ["Cobre", "Platino", "Mechas", "Corte", "Fantasía"],
    ab: ["Se mira,", "se habla y luego", "se tiñe."], abImg: "1712213396688-c6f2d536671f",
    abT: ["Cada cita de color empieza con una conversación y una prueba de mechón.", "Te explicamos el mantenimiento antes de empezar, para que sepas qué viene después."],
    cat: "Servicios", catT: ["Color", "y corte."], catP: "Precios de ejemplo. El largo y el estado del pelo pueden cambiarlos.",
    items: [["Color completo", "Diagnóstico, aplicación y matiz.", "desde 48 €", "1620939391272-b03c1ccdd10c"], ["Mechas", "Luz a medida con acabado incluido.", "desde 75 €", "1617311454806-1b8b2b8af811"], ["Platino", "Decoloración por fases y tratamiento.", "desde 110 €", "1678199606078-2c4ae58434eb"], ["Corte", "Lavado, corte y peinado.", "24 €", "1674867688577-0ba3be4b7773"]],
    galT: ["Salidos", "de la silla."], gal: ["1600456553180-755a72445743", "1558499720-bbfaebeeea9e", "1710787051760-1bd406b7c535", "1746723378067-83a345ff3160"],
    ops: ["Me dijeron lo que no iba a funcionar y acertamos con otro tono.", "El cobre que llevaba meses guardado en el móvil.", "Salí sabiendo cómo cuidarlo en casa."],
    res: ["Ven a", "cambiar."], resP: "Elige servicio y te confirmaríamos hora.", sel: ["Servicio", "Color completo", "Mechas", "Corte"],
    dl: [["Dónde", "Calle de Ejemplo, 3 · Sevilla"], ["Horario", "Martes a sábado, 10:00 a 20:00"]],
  },
};
// [nombre, fondo, tinta, acento, sobre acento, fondo suave]
const PAL = {
  restaurante: [["Brasa", "#f3eadc", "#1b1210", "#c93a18", "#fff7ee", "#e8dcc7"], ["Encurtido", "#eef0d8", "#16210f", "#4f6b1e", "#f6fbe4", "#e0e4bf"], ["Mostaza", "#f6c945", "#1c1405", "#1c1405", "#f6c945", "#ecb92a"], ["Noche", "#14100e", "#f4ece2", "#ff6b35", "#170a04", "#211a17"]],
  reformas: [["Cal", "#eeece6", "#141512", "#b5481a", "#ffffff", "#e0ddd3"], ["Plano", "#e9eef6", "#0d1a33", "#1f49d6", "#ffffff", "#d8e1f0"], ["Obra", "#e9e6df", "#161616", "#ffcc00", "#161616", "#dbd7cc"], ["Grafito", "#17191a", "#eceae4", "#b9d24a", "#141607", "#232628"]],
  peluqueria: [["Rosa", "#f4e4e1", "#2a1218", "#b02c56", "#ffffff", "#ead2ce"], ["Tinta", "#ecebf6", "#17132e", "#5a3fd0", "#ffffff", "#dcdaf0"], ["Cobre", "#efe3d6", "#22140c", "#9c4c1b", "#ffffff", "#e2d1bd"], ["Neón", "#120f14", "#f5eef6", "#ff5fa8", "#1c0410", "#1f1a23"]],
};
const q = new URLSearchParams(location.search);
const S = { sector: D[q.get("sector")] ? q.get("sector") : "restaurante", estilo: q.get("estilo") || "editorial", paleta: +q.get("paleta") || 0, tipo: q.get("tipo") || "serif", grande: false, reservar: false, opiniones: false, oscuro: false, ocultas: [] };
const app = document.getElementById("app"), root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mask = (lines) => lines.map((l) => `<span class="m"><span>${l} </span></span>`).join("");
const img = (id, alt, w) => `<img src="${U(id, w)}" alt="${alt}">`;
let drawn, io;

function draw() {
  const d = D[S.sector], cta = `<a class="btn" href="#reservas">${d.cta} <i>→</i></a>`;
  const cinta = d.cinta.map((c) => `<span>${c}</span>`).join("");
  app.innerHTML = `
<nav><a class="mk" href="#hero">${d.mk}</a><span class="aviso">Reserva en un minuto</span><a class="l" href="#sobre">Nosotros</a><a class="l" href="#carta">${d.cat}</a><a class="l" href="#galeria">Galería</a><a class="btn" href="#reservas">${d.cta}</a></nav>
<header class="hero" id="hero"><div class="ph">${img(d.hero, d.mk, 1800)}</div><div class="tx"><p class="kk">${d.kk}</p><h1>${mask(d.h1)}</h1><div class="ft"><p>${d.lead}</p>${cta}</div></div></header>
<div class="cinta" aria-hidden="true"><div>${cinta}${cinta}${cinta}${cinta}</div></div>
<section class="s sobre" id="sobre"><h2>${mask(d.ab)}</h2><figure>${img(d.abImg, "Así trabajamos")}</figure><div class="t"><p>${d.abT[0]}</p><p>${d.abT[1]}</p></div></section>
<section class="s carta" id="carta"><header><p class="kk2">${d.cat}</p><h2>${mask(d.catT)}</h2><p>${d.catP}</p></header><div>${d.items.map((i) => `<article class="it"><figure>${img(i[3], i[0], 240)}</figure><div><h3>${i[0]}</h3><p>${i[1]}</p></div><b>${i[2]}</b></article>`).join("")}</div></section>
<section class="s" id="galeria"><h2>${mask(d.galT)}</h2><div class="gal">${d.gal.map((g) => `<figure>${img(g, d.mk)}</figure>`).join("")}</div></section>
<section class="s ops" id="opiniones"><p class="kk2">Opiniones de ejemplo</p><h2>${mask(["Lo que contaría", "un cliente."])}</h2><div class="g">${d.ops.map((o) => `<blockquote><q>${o}</q><cite>Opinión de ejemplo · cliente ficticio</cite></blockquote>`).join("")}</div></section>
<section class="s res" id="reservas"><div><h2>${mask(d.res)}</h2><p style="margin-top:22px">${d.resP}</p><dl>${d.dl.map((x) => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")}</dl></div>
<form><label>Nombre<input autocomplete="off" placeholder="Tu nombre"></label><label>Teléfono<input inputmode="tel" autocomplete="off" placeholder="600 000 000"></label><label>${d.sel[0]}<select>${d.sel.slice(1).map((o) => `<option>${o}</option>`).join("")}</select></label><label>Día<input autocomplete="off" placeholder="Jueves por la tarde"></label><label class="w">Comentario<textarea placeholder="Lo que debamos saber"></textarea></label><button class="btn">${d.cta} <i>→</i></button><output aria-live="polite"></output></form></section>
<footer><div class="big">${d.mk}</div><div class="ln"><span>${d.kk}</span><span>Web de ejemplo · negocio ficticio · fotos de Unsplash</span></div></footer>
<div class="sello">Web de ejemplo</div>`;
  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { rootMargin: "0px 0px -5% 0px" });
  requestAnimationFrame(() => app.querySelectorAll(".m").forEach((m) => io.observe(m)));
  app.querySelector("form").onsubmit = (e) => { e.preventDefault(); e.target.querySelector("output").textContent = "Demo: este formulario no envía nada ni guarda datos."; };
  if (!still) app.querySelectorAll(".btn").forEach((b) => {
    b.onpointermove = (e) => { if (e.pointerType !== "mouse") return; const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; };
    b.onpointerleave = () => (b.style.transform = "");
  });
}

const lum = (h) => [1, 3, 5].reduce((a, i, k) => a + parseInt(h.slice(i, i + 2), 16) / 255 * [.21, .72, .07][k], 0);
function fitName() {
  const b = app.querySelector("footer .big"); if (!b) return;
  b.style.fontSize = "100px";
  b.style.fontSize = (100 * (b.parentNode.clientWidth - parseFloat(getComputedStyle(b.parentNode).paddingLeft) * 2) / b.offsetWidth) * .98 + "px";
}
function apply() {
  if (drawn !== S.sector) { draw(); drawn = S.sector; window.scrollTo({ top: 0, behavior: "instant" }); }
  let [, bg, ink, ac, on, soft] = PAL[S.sector][S.paleta] || PAL[S.sector][0];
  if (S.oscuro) {
    if (lum(ac) < .3) { ac = lum(bg) > .5 ? bg : "#f2b84b"; on = "#111"; }
    bg = "#0f0e0d"; ink = "#f2eee8"; soft = "#1b1917";
  }
  for (const [k, v] of Object.entries({ bg, ink, ac, on, soft })) root.style.setProperty("--" + k, v);
  root.dataset.estilo = S.estilo; root.dataset.tipo = S.tipo;
  root.classList.toggle("reservar", S.reservar);
  app.classList.toggle("grande", S.grande);
  for (const id of ["hero", "sobre", "carta", "galeria", "opiniones", "reservas"]) app.querySelector("#" + id).classList.toggle("oculta", S.ocultas.includes(id) || (id === "opiniones" && !S.opiniones));
  document.fonts.ready.then(fitName);
}
addEventListener("resize", fitName);
addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); app.querySelector(a.getAttribute("href"))?.scrollIntoView(); }
});
addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  if (e.data?.wx === "estado") { Object.assign(S, e.data.s); apply(); }
  if (e.data?.wx === "ir") e.data.id === "hero" ? window.scrollTo(0, 0) : app.querySelector("#" + e.data.id)?.scrollIntoView();
});
apply();
parent !== window && parent.postMessage({ wx: "lista" }, location.origin);
