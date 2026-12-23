/* Tienda online de ejemplo «Lumbre»: catálogo, ficha con configurador 3D, cesta, pago simulado y pedido confirmado.
   Todo ocurre en memoria: no se envía ni se guarda ningún dato. Marca, productos y precios ficticios.
   El configurador parte de «lumen-configurator» © 2026 Affif Ariza Adiwijaya, licencia MIT
   (https://github.com/affifariza04/lumen-configurator).
   MIT License — Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
   associated documentation files (the "Software"), to deal in the Software without restriction, subject to the
   above copyright notice and this permission notice being included in all copies or substantial portions. */
import css from "./tienda2/estilo.js";
import { createStudio, FINISH, FABRIC } from "./tienda2/escena.js";

const FREE = 120, SHIP = { std: ["Estándar", "3-5 días laborables", 4.9], urg: ["Urgente", "1-2 días laborables", 9.9] };
const eur = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: "always" }) + " €";
const norm = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const NAMES = { brass: "Latón", graphite: "Grafito", chalk: "Tiza", linen: "Lino natural", terracotta: "Terracota", sage: "Salvia", ink: "Tinta", warm: "Luz cálida", neutral: "Luz neutra" };
const TONES = { warm: "#FFC173", neutral: "#FFF0D8" };
const color = (k) => FINISH[k]?.color || FABRIC[k] || TONES[k];

const PRODUCTS = [
  { id: "original", cat: "lamparas", n: "Lumbre Original", d: "Configurable: tamaño, acabado, pantalla y tejido.", price: 249, from: 149, tag: "Configurable", key: "finish", vars: ["brass", "graphite", "chalk"], spec: { kind: "lamp", shade: "dome", fabric: "linen", size: "m" } },
  { id: "bola", cat: "lamparas", n: "Lumbre Bola", d: "Globo opalino sobre peana metálica.", price: 129, key: "finish", vars: ["brass", "graphite", "chalk"], spec: { kind: "globe" }, size: "Ø 31 cm · alto 38 cm" },
  { id: "arco", cat: "lamparas", n: "Lumbre Arco", d: "Brazo curvo para leer en la mesa o el escritorio.", price: 189, key: "fabric", vars: ["linen", "terracotta", "sage", "ink"], spec: { kind: "arc", finish: "brass" }, size: "Ancho 45 cm · alto 57 cm" },
  { id: "cono", cat: "pantallas", n: "Pantalla Cono", d: "Recambio compatible con Lumbre Original.", price: 45, key: "fabric", vars: ["terracotta", "linen", "sage", "ink"], spec: { kind: "shade", shade: "cone", finish: "brass" }, size: "Ø 46 cm · alto 21 cm" },
  { id: "tambor", cat: "pantallas", n: "Pantalla Tambor", d: "Recambio recto, de luz repartida.", price: 55, key: "fabric", vars: ["sage", "linen", "terracotta", "ink"], spec: { kind: "shade", shade: "drum", finish: "brass" }, size: "Ø 38 cm · alto 19 cm" },
  { id: "bombilla", cat: "accesorios", n: "Bombilla regulable", d: "LED E27 compatible con regulador.", price: 12, key: "tone", vars: ["warm", "neutral"], spec: { kind: "bulb", finish: "brass" }, size: "Casquillo E27" },
];
const prod = (id) => PRODUCTS.find((p) => p.id === id);
const CATS = { lamparas: "Lámparas", pantallas: "Pantallas", accesorios: "Accesorios" };

const BASE = 149;
const STEPS = [
  ["size", "Tamaño", [["s", "Pequeña", "38 cm · mesilla", 0], ["m", "Mediana", "46 cm · salón", 40], ["l", "Grande", "55 cm · aparador", 85]]],
  ["finish", "Acabado", [["brass", "Latón", "Cepillado, tono cálido", 60], ["graphite", "Grafito", "Metal oscuro mate", 30], ["chalk", "Tiza", "Lacado blanco roto", 0]]],
  ["shade", "Pantalla", [["dome", "Cúpula", "Luz concentrada hacia la mesa", 0], ["cone", "Cono", "Silueta clásica", 15], ["drum", "Tambor", "Luz repartida", 25]]],
  ["fabric", "Tejido", [["linen", "Lino natural", "", 0], ["terracotta", "Terracota", "", 10], ["sage", "Salvia", "", 10], ["ink", "Tinta", "", 10]]],
];
const EXTRAS = [["dimmer", "Regulador táctil", "En el cuello de la lámpara", 29], ["bulb", "Bombilla regulable", "LED E27, luz cálida", 12], ["cord", "Cable textil terracota", "En lugar del cable negro", 9]];
const opt = (k, v) => STEPS.find((s) => s[0] === k)[2].find((o) => o[0] === v);
const confPrice = (c) => BASE + STEPS.reduce((t, [k]) => t + opt(k, c[k])[3], 0) + EXTRAS.reduce((t, e) => t + (c[e[0]] ? e[3] : 0), 0);
const confSpec = (c) => ({ kind: "lamp", size: c.size, finish: c.finish, shade: c.shade, fabric: c.fabric, dimmer: c.dimmer, cable: c.cord ? "rust" : "black" });
const confText = (c) => [opt("size", c.size)[1], opt("finish", c.finish)[1], `pantalla ${opt("shade", c.shade)[1].toLowerCase()} ${opt("fabric", c.fabric)[1].toLowerCase()}`, ...EXTRAS.filter((e) => c[e[0]]).map((e) => e[1].toLowerCase())].join(" · ");

const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.500 1.500M6.500 17.500L5 19"/>',
  check: '<path d="M5 12l5 5 9-10"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

const FAQ = [
  ["¿Cuánto tarda en llegar?", "En este ejemplo, el envío estándar tarda 3-5 días laborables y el urgente 1-2."],
  ["¿Puedo cambiar solo la pantalla más adelante?", "Sí. Las pantallas de la tienda encajan en la Lumbre Original."],
  ["¿Qué bombilla usa?", "Una E27. Si eliges el regulador táctil, la bombilla debe ser regulable."],
  ["¿Y si no me convence?", "En una tienda real aquí iría tu política de devoluciones. Esta es una demostración: no se vende ni se cobra nada."],
];

const FIELDS = [
  ["Contacto", [["email", "Correo electrónico", "email", "", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Escribe un correo con formato nombre@dominio.es", "email"]]],
  ["Dirección de envío", [
    ["name", "Nombre y apellidos", "text", "", (v) => v.length > 2, "Escribe nombre y apellidos"],
    ["street", "Calle y número", "text", "", (v) => v.length > 4 && /\d/.test(v), "Incluye la calle y el número"],
    ["floor", "Piso, puerta (opcional)", "text", "", () => true, ""],
    ["zip", "Código postal", "text", "t", (v) => /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(v), "5 cifras (01000-52999)", "numeric"],
    ["city", "Población", "text", "t", (v) => v.length > 1, "Falta la población"],
    ["prov", "Provincia", "text", "t", (v) => v.length > 2, "Falta la provincia"],
  ]],
  ["Pago", [
    ["card", "Número de tarjeta (solo la de prueba)", "text", "", (v) => v.replace(/\s/g, "") === "4242424242424242", "Usa la tarjeta de prueba 4242 4242 4242 4242", "numeric"],
    ["exp", "Caducidad (MM/AA)", "text", "h", (v) => { const m = v.match(/^(0[1-9]|1[0-2])\s*\/\s*(\d\d)$/); if (!m) return false; const now = new Date(); return 2000 + +m[2] > now.getFullYear() || (2000 + +m[2] === now.getFullYear() && +m[1] > now.getMonth()); }, "Fecha futura, por ejemplo 12/30", "numeric"],
    ["cvc", "CVC", "text", "h", (v) => /^\d{3}$/.test(v), "3 cifras", "numeric"],
  ]],
];
const SAMPLE = { email: "cliente@ejemplo.es", name: "Cliente de Ejemplo", street: "Calle Inventada 12", floor: "2.º B", zip: "46001", city: "Valencia", prov: "Valencia", card: "4242 4242 4242 4242", exp: "12/30", cvc: "123" };

export default async function ({ root, $, on, later, signal }) {
  const S = { view: "home", stack: [], cat: "", q: "", range: "", sort: "", vars: {}, pid: "original", lit: false, angle: "main",
    conf: { size: "m", finish: "brass", shade: "dome", fabric: "linen", dimmer: true, bulb: false, cord: false },
    cart: [], code: false, codeMsg: "", ship: "std", form: {}, errors: {}, order: null, paying: false, orderNo: 1042, sideOpen: null };
  root.innerHTML = `<style>${css}</style><div class="lb">
    <header class="lb-head">
      <button class="lb-back" data-do="back" aria-label="Volver" hidden>${ic("back")}</button>
      <button class="lb-logo" data-do="home"><b>Lumbre</b><small>Hecho en Valencia · Tienda de ejemplo</small></button>
      <nav class="lb-nav" aria-label="Categorías">${[["", "Todo"], ...Object.entries(CATS)].map(([k, v]) => `<button data-do="cat:${k}">${v}</button>`).join("")}</nav>
      <label class="lb-search">${ic("search")}<span class="lb-vh">Buscar en la tienda</span><input type="search" placeholder="Buscar lámparas, pantallas…" autocomplete="off"></label>
      <button class="lb-bag" data-do="bag">${ic("bag")}<i></i></button>
    </header>
    <div class="lb-band">Envío estándar gratis desde ${FREE} € · código LUMBRE10 para un −10 % (ejemplo)</div>
    <main class="lb-main" tabindex="-1"></main>
    <div class="lb-buy" hidden></div>
    <div class="lb-veil" data-do="shut"></div>
    <aside class="lb-drawer" role="dialog" aria-modal="true" aria-label="Tu cesta"></aside>
    <div class="lb-toast" role="status"></div>
  </div>`;
  const app = $(".lb"), main = $(".lb-main"), buy = $(".lb-buy"), drawer = $(".lb-drawer"), search = $(".lb-search input");
  const lab = root.closest("#lab");
  lab?.classList.add("wide");
  let studio = null, visor = null, failed = false, toastT, opener = null;
  signal.addEventListener("abort", () => { lab?.classList.remove("wide"); clearTimeout(toastT); studio?.dispose(); }, { once: true });

  /* ---------- imágenes (renders propios) ---------- */
  const shots = new Map(); let n = 0;
  const img = (spec, alt, o = {}, cls = "") => { const k = "i" + n++; shots.set(k, [spec, o]); return `<img data-img="${k}" alt="${esc(alt)}" class="${cls}" width="640" height="640">`; };
  let queue = 0;
  function paint() {
    if (!studio) return;
    const id = ++queue, list = [...app.querySelectorAll("img[data-img]:not([src])")];
    const step = () => {
      if (signal.aborted || id !== queue) return;
      const el = list.shift(); if (!el) { app.dataset.ready = "true"; return; }
      const s = shots.get(el.dataset.img);
      if (s) el.src = studio.picture(...s);
      setTimeout(step, 0);
    };
    step();
  }
  const specOf = (p, v = S.vars[p.id] || p.vars[0]) => ({ ...p.spec, [p.key]: v });
  const priceOf = (id) => (id === "original" ? confPrice(S.conf) : prod(id).price);

  /* ---------- dinero ---------- */
  function totals() {
    const sub = S.cart.reduce((t, l) => t + l.price * l.qty, 0);
    const off = S.code ? Math.round(sub * 10) / 100 : 0;
    const net = sub - off;
    const ship = !S.cart.length ? 0 : S.ship === "std" && net >= FREE ? 0 : SHIP[S.ship][2];
    return { sub, off, net, ship, total: Math.round((net + ship) * 100) / 100, count: S.cart.reduce((t, l) => t + l.qty, 0) };
  }
  const totalRows = (withShip) => {
    const t = totals();
    return `<div class="lb-kv"><span>Subtotal</span><span>${eur(t.sub)}</span></div>
      ${t.off ? `<div class="lb-kv"><span>Descuento LUMBRE10</span><span>−${eur(t.off)}</span></div>` : ""}
      ${withShip ? `<div class="lb-kv"><span>Envío ${SHIP[S.ship][0].toLowerCase()}</span><span>${t.ship ? eur(t.ship) : "Gratis"}</span></div>` : ""}
      <div class="lb-kv total"><span>${withShip ? "Total" : "Total sin envío"}</span><b>${eur(withShip ? t.total : t.net)}</b></div>`;
  };
  const codeForm = () => `<div class="lb-code"><input class="lb-codein" aria-label="Código de descuento" placeholder="Código de descuento" autocomplete="off" value="${S.code ? "LUMBRE10" : ""}"><button class="lb-ghost" data-do="code">Aplicar</button></div>
    ${S.codeMsg ? `<p class="lb-msg ${S.code ? "" : "err"}" role="alert">${esc(S.codeMsg)}</p>` : ""}`;

  /* ---------- portada ---------- */
  function filtered() {
    const q = norm(S.q.trim());
    let l = PRODUCTS.filter((p) => (!S.cat || p.cat === S.cat) && (!q || norm(`${p.n} ${p.d} ${CATS[p.cat]} ${p.vars.map((v) => NAMES[v]).join(" ")}`).includes(q))
      && (!S.range || (S.range === "lo" ? priceOf(p.id) <= 50 : S.range === "mid" ? priceOf(p.id) > 50 && priceOf(p.id) <= 150 : priceOf(p.id) > 150)));
    if (S.sort) l = [...l].sort((a, b) => (S.sort === "up" ? 1 : -1) * (priceOf(a.id) - priceOf(b.id)));
    return l;
  }
  const card = (p) => {
    const v = S.vars[p.id] || p.vars[0];
    return `<li class="lb-card">
      <button class="lb-pic" data-do="open:${p.id}" aria-label="Ver ${p.n}">${img(specOf(p, v), `${p.n} en ${NAMES[v].toLowerCase()}`, { lit: p.id === "bombilla" })}${p.tag ? `<span class="lb-tag">${p.tag}</span>` : ""}</button>
      <div class="lb-meta"><h3>${p.n}</h3><b>${p.from ? "desde " + eur(p.from) : eur(p.price)}</b></div>
      <p>${p.d}</p>
      <div class="lb-dots">${p.vars.map((x) => `<button class="lb-dot" data-do="var:${p.id}:${x}" aria-label="${p.n}: ${NAMES[x]}" aria-pressed="${x === v}"><i style="background:${color(x)}"></i></button>`).join("")}</div>
    </li>`;
  };
  function gridHTML() {
    const l = filtered();
    return l.length ? l.map(card).join("") : `<li class="lb-empty">${ic("search")}<h3>Sin resultados</h3><p>No hay nada que coincida con esos filtros.</p><button class="lb-primary" data-do="clear">Quitar filtros</button></li>`;
  }
  function grid() {
    const g = $(".lb-grid"); if (!g) return;
    g.innerHTML = gridHTML(); $(".lb-count").textContent = `${filtered().length} productos`;
    $(".lb-toolbar h2 span").textContent = CATS[S.cat] || "Toda la tienda"; paint();
  }
  const sel = (name, label, opts, v) => `<label class="lb-sel"><span>${label}</span><select data-f="${name}" aria-label="${label}">${opts.map(([k, t]) => `<option value="${k}" ${k === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
  function home() {
    return `<div class="lb-view">
      <section class="lb-hero">
        <div class="lb-hero-t"><h1>Luz cálida, <em>a tu medida</em></h1><p>Lámparas de mesa que eliges pieza a pieza: tamaño, metal, pantalla y tejido. Míralas en 3D antes de pedirlas.</p>
          <div class="lb-row"><button class="lb-primary" data-do="open:original">Configurar la mía</button><button class="lb-ghost" data-do="all">Ver toda la tienda</button></div></div>
        <div class="lb-hero-img">${img({ kind: "lamp", size: "l", finish: "brass", shade: "dome", fabric: "terracotta" }, "Lumbre Original en latón con pantalla terracota, encendida", { lit: true })}</div>
      </section>
      <div class="lb-toolbar"><h2><span>${CATS[S.cat] || "Toda la tienda"}</span><small class="lb-count">${filtered().length} productos</small></h2>
        ${sel("range", "Precio", [["", "Cualquier precio"], ["lo", "Hasta 50 €"], ["mid", "50 a 150 €"], ["hi", "Más de 150 €"]], S.range)}
        ${sel("sort", "Ordenar", [["", "Destacados"], ["up", "Precio: menor a mayor"], ["down", "Precio: mayor a menor"]], S.sort)}</div>
      <ul class="lb-grid">${gridHTML()}</ul>
      <footer class="lb-foot">Lumbre es una marca inventada para esta demostración. Productos y precios de ejemplo.</footer>
    </div>`;
  }

  /* ---------- producto ---------- */
  const stage = (alt) => `<section class="lb-stage${S.lit ? " lit" : ""}" aria-label="${alt}">
    ${failed ? img(S.pid === "original" ? confSpec(S.conf) : specOf(prod(S.pid)), alt, { lit: S.lit }) : ""}
    <button class="lb-light" data-do="light" aria-pressed="${S.lit}">${ic("sun")}<span>${S.lit ? "Apagar" : "Encender"}</span></button>
    <p class="lb-hint">Arrastra para girar</p></section>`;
  const faq = () => `<div class="lb-faq"><h2>Preguntas frecuentes</h2>${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>`;
  const optBtn = (k, [v, name, hint, price]) => {
    const sw = k === "finish" || k === "fabric" ? `<i style="background:${color(v)}"></i>` : "";
    return `<button class="lb-opt" data-do="${k}:${v}" aria-pressed="${S.conf[k] === v}">${sw}<span>${name}${hint ? `<small>${hint}</small>` : ""}</span><em>${price ? "+" + eur(price) : "Incluido"}</em></button>`;
  };
  function product() {
    const p = prod(S.pid);
    if (p.id !== "original") {
      const v = S.vars[p.id] || p.vars[0];
      return `<div class="lb-view"><div class="lb-pdp">${stage(p.n)}
        <div class="lb-conf"><header><h1>${p.n}</h1><p class="lb-lead">${p.d}</p><p class="lb-from">${p.size} · precio de ejemplo</p></header>
          <div class="lb-step"><h2><span>1</span>${p.key === "finish" ? "Acabado" : p.key === "tone" ? "Tono de luz" : "Tejido"}</h2>
          <div class="lb-opts">${p.vars.map((x) => `<button class="lb-opt" data-do="var:${p.id}:${x}" aria-pressed="${x === v}"><i style="background:${color(x)}"></i><span>${NAMES[x]}</span></button>`).join("")}</div></div>
          ${faq()}</div></div></div>`;
    }
    const c = S.conf;
    return `<div class="lb-view"><div class="lb-pdp">${stage("Lumbre Original configurada")}
      <div class="lb-conf">
        <header><h1>Lumbre Original</h1><p class="lb-lead">Una lámpara de mesa que montas a tu gusto y ves girar antes de pedirla.</p><p class="lb-from">Desde ${eur(BASE)} · precio de ejemplo</p></header>
        ${STEPS.map(([k, t, os], i) => `<div class="lb-step"><h2><span>${i + 1}</span>${t}<em data-cur="${k}">${opt(k, c[k])[1]}</em></h2><div class="lb-opts${k === "fabric" ? " two" : ""}">${os.map((o) => optBtn(k, o)).join("")}</div></div>`).join("")}
        <div class="lb-step"><h2><span>5</span>Extras</h2><div class="lb-opts">${EXTRAS.map(([k, name, hint, price]) => `<button class="lb-opt" data-do="x:${k}" aria-pressed="${c[k]}"><span>${name}<small>${hint}</small></span><em>+${eur(price)}</em></button>`).join("")}</div></div>
        <div class="lb-summary" aria-live="polite">${summary()}</div>
      </div>
      <section class="lb-details"><h2>De cerca</h2><div class="lb-gallery">
        ${[["base", "La base", "Peana torneada en el acabado elegido", false], ["shade", "La pantalla", "Ribetes a juego con el metal", false], ["main", "Encendida", "Así queda con la luz puesta", true]].map(([view, t, d, lit]) => `<button data-do="angle:${view}:${+lit}">${img(confSpec(c), `${t}: ${d}`, { view, lit })}<span><b>${t}</b><small>${d}</small></span></button>`).join("")}
      </div>${faq()}</section>
    </div></div>`;
  }
  function summary() {
    const c = S.conf;
    return `<h2>Tu lámpara</h2><ul class="lb-lines"><li><span>Cuerpo y montaje</span><span>${eur(BASE)}</span></li>
      ${STEPS.map(([k, t]) => { const o = opt(k, c[k]); return `<li><span>${t}: ${o[1]}</span><span>${o[3] ? "+" + eur(o[3]) : "incluido"}</span></li>`; }).join("")}
      ${EXTRAS.filter((e) => c[e[0]]).map((e) => `<li><span>${e[1]}</span><span>+${eur(e[3])}</span></li>`).join("")}</ul>
      <div class="lb-kv total"><span>Total</span><b>${eur(confPrice(c))}</b></div>`;
  }
  function buyBar() {
    buy.hidden = S.view !== "product";
    if (buy.hidden) return;
    const p = prod(S.pid), own = p.id === "original";
    buy.innerHTML = `${img(own ? confSpec(S.conf) : specOf(p), "", { lit: p.id === "bombilla" })}
      <div class="lb-buy-n"><b>${p.n}</b><small>Entrega estimada: 3-5 días laborables</small></div>
      <span class="lb-buy-p">${eur(priceOf(p.id))}</span><button class="lb-primary" data-do="add">${ic("bag")}Añadir a la cesta</button>`;
    paint();
  }
  function update3d() {
    if (S.view !== "product" || !visor) return;
    visor.apply(S.pid === "original" ? confSpec(S.conf) : specOf(prod(S.pid)), S.lit, S.angle);
    const st = $(".lb-stage");
    st.classList.toggle("lit", S.lit);
    const b = $(".lb-light"); b.setAttribute("aria-pressed", String(S.lit)); b.querySelector("span").textContent = S.lit ? "Apagar" : "Encender";
  }

  /* ---------- cesta ---------- */
  const thumb = (l) => img(l.spec, l.name, { lit: l.pid === "bombilla" });
  function renderCart() {
    const t = totals(), left = FREE - t.net;
    app.querySelector(".lb-bag i").textContent = t.count || "";
    $(".lb-bag").setAttribute("aria-label", `Abrir la cesta, ${t.count} artículos`);
    const scroll = drawer.querySelector(".lb-items")?.scrollTop || 0;
    drawer.innerHTML = `<div class="lb-dh"><h2>Tu cesta</h2><button class="lb-x" data-do="shut" aria-label="Cerrar la cesta">${ic("x")}</button></div>` + (!S.cart.length
      ? `<div class="lb-empty">${ic("bag")}<h3>La cesta está vacía</h3><p>Configura tu lámpara o echa un vistazo a la tienda.</p><button class="lb-primary" data-do="open:original">Configurar mi lámpara</button><button class="lb-ghost" data-do="all">Ver productos</button></div>`
      : `<div class="lb-free">${left > 0 ? `Te faltan <b>${eur(Math.round(left * 100) / 100)}</b> para el envío gratis` : "Tienes el envío estándar gratis"}<div class="lb-meter" role="progressbar" aria-label="Progreso hacia el envío gratis" aria-valuemin="0" aria-valuemax="${FREE}" aria-valuenow="${Math.min(FREE, Math.round(t.net))}"><i style="width:${Math.min(100, (t.net / FREE) * 100)}%"></i></div></div>
      <ul class="lb-items">${S.cart.map((l, i) => `<li class="lb-item">${thumb(l)}<div><h3>${l.name}</h3><p>${l.text}</p><div class="lb-item-f">
        <span class="lb-qty"><button data-do="qty:${i}:-1" aria-label="Quitar una unidad" ${l.qty < 2 ? "disabled" : ""}>−</button><span>${l.qty}</span><button data-do="qty:${i}:1" aria-label="Añadir una unidad" ${l.qty > 8 ? "disabled" : ""}>+</button></span>
        <b>${eur(l.price * l.qty)}</b></div><button class="lb-rm" data-do="rm:${i}">Eliminar</button></div></li>`).join("")}</ul>
      <div class="lb-df">${codeForm()}${totalRows(false)}<button class="lb-primary" data-do="checkout">Finalizar compra</button></div>`);
    const items = drawer.querySelector(".lb-items"); if (items) items.scrollTop = scroll;
    paint();
  }
  function openCart(yes) {
    const was = app.classList.contains("open");
    if (yes && !was) opener = document.activeElement;
    app.classList.toggle("open", yes);
    drawer.inert = !yes;
    for (const s of [".lb-head", ".lb-main", ".lb-buy", ".lb-band"]) $(s).inert = yes;
    if (yes) { $(".lb-toast").classList.remove("on"); setTimeout(() => drawer.querySelector(".lb-x")?.focus({ preventScroll: true }), 60); }
    else if (was) (opener?.isConnected ? opener : $(".lb-bag")).focus({ preventScroll: true });
  }
  function toast(text) {
    const t = $(".lb-toast");
    t.innerHTML = `<span>${esc(text)}</span><button data-do="bag">Ver cesta</button>`;
    t.classList.add("on"); clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("on"), 3200);
  }

  /* ---------- pago y confirmación ---------- */
  const emptyView = () => `<div class="lb-view"><div class="lb-empty">${ic("bag")}<h3>Tu cesta está vacía</h3><p>Añade un producto para probar el pago.</p><button class="lb-primary" data-do="open:original">Configurar mi lámpara</button></div></div>`;
  function side() {
    const t = totals();
    const open = S.sideOpen ?? app.clientWidth > 760;
    return `<details class="lb-side" ${open ? "open" : ""}><summary><span>Resumen · ${t.count} ${t.count === 1 ? "artículo" : "artículos"}</span><b>${eur(t.total)}</b></summary>
      <ul>${S.cart.map((l) => `<li class="lb-item">${thumb(l)}<div><h3>${l.name}</h3><p>${l.text}</p></div><span>${l.qty > 1 ? l.qty + " × " : ""}${eur(l.price)}</span></li>`).join("")}</ul>
      ${codeForm()}${totalRows(true)}</details>`;
  }
  const shipOpts = () => Object.entries(SHIP).map(([k, [name, days, price]]) => {
    const free = k === "std" && totals().net >= FREE;
    return `<button type="button" class="lb-opt" data-do="ship:${k}" aria-pressed="${S.ship === k}"><span>${name}<small>${days}</small></span><em>${free ? "Gratis" : eur(price)}</em></button>`;
  }).join("");
  function checkout() {
    if (!S.cart.length) return emptyView();
    const field = ([k, label, type, cls, , , mode]) => `<label class="lb-f ${cls}">${label}<input name="${k}" type="${type}" inputmode="${mode || "text"}" autocomplete="off" value="${esc(S.form[k] || "")}" aria-invalid="${!!S.errors[k]}" aria-describedby="lb-e-${k}"><em id="lb-e-${k}">${S.errors[k] || ""}</em></label>`;
    const section = ([title, fs]) => `<h2>${title}</h2><div class="lb-fields">${fs.map(field).join("")}</div>`;
    return `<div class="lb-view"><div class="lb-co">
      <form novalidate>
        <h1>Finalizar compra</h1>
        <div class="lb-warn" role="note">${ic("info")}<span><b>Demo: no se cobra nada; no escribas datos reales.</b> Tarjeta de prueba: 4242 4242 4242 4242, caducidad futura y cualquier CVC.</span></div>
        <button type="button" class="lb-ghost" data-do="fill">Rellenar con datos de ejemplo</button>
        ${section(FIELDS[0])}${section(FIELDS[1])}
        <h2>Método de envío</h2><div class="lb-ship">${shipOpts()}</div>
        ${section(FIELDS[2])}
        <button type="button" class="lb-primary lb-pay" data-do="pay">Pagar ${eur(totals().total)}</button>
      </form>
      ${side()}</div></div>`;
  }
  function refreshCheckout() {
    if (S.view !== "checkout" || !S.cart.length) return;
    $(".lb-side").outerHTML = side(); $(".lb-ship").innerHTML = shipOpts();
    $(".lb-pay").textContent = `Pagar ${eur(totals().total)}`; paint();
  }
  function done() {
    const o = S.order;
    return `<div class="lb-view lb-done">
      <div class="lb-check">${ic("check")}</div><h1>Pedido confirmado</h1>
      <p>Pedido de ejemplo <b>${o.no}</b>. No se ha cobrado nada ni se ha enviado ningún correo.</p>
      <ol class="lb-time"><li aria-current="step">Pedido<small>Recibido ahora</small></li><li>Preparación<small>Siguiente paso</small></li><li>Envío<small>${o.days}</small></li></ol>
      <div class="lb-box">${o.lines.map((l) => `<div class="lb-item">${thumb(l)}<div><h3>${l.name}</h3><p>${l.text}</p></div><span>${l.qty > 1 ? l.qty + " × " : ""}${eur(l.price)}</span></div>`).join("")}${o.rows}
        <div class="lb-kv"><span>Entrega en</span><span>${esc(o.to)}</span></div></div>
      <button class="lb-primary" data-do="home">Volver a la tienda</button></div>`;
  }

  /* ---------- navegación ---------- */
  function render(keep) {
    const top = main.scrollTop;
    visor?.stop();
    main.innerHTML = { home, product, checkout, done }[S.view]();
    main.scrollTop = keep ? top : 0;
    app.classList.toggle("sub", S.view !== "home");
    $(".lb-back").hidden = S.view === "home";
    app.querySelectorAll(".lb-nav button").forEach((b) => b.setAttribute("aria-current", String(S.view === "home" && b.dataset.do === "cat:" + S.cat)));
    if (S.view === "product" && visor) { visor.mount($(".lb-stage")); update3d(); }
    buyBar(); renderCart(); paint();
  }
  function go(view, pid) {
    if (view !== S.view || (pid && pid !== S.pid)) { if (S.view !== "done") S.stack.push([S.view, S.pid]); }
    S.view = view; if (pid) S.pid = pid; S.angle = "main"; S.lit = false;
    openCart(false); render(); main.focus({ preventScroll: true });
  }
  function toShop(scroll) {
    if (S.view !== "home") go("home"); else { openCart(false); render(true); }
    if (scroll) main.scrollTo({ top: $(".lb-toolbar").offsetTop - main.offsetTop, behavior: "auto" });
  }

  function applyCode(input) {
    const v = input.value.trim().toUpperCase();
    S.code = v === "LUMBRE10";
    S.codeMsg = !v ? "Escribe un código." : S.code ? "Código aplicado: −10 %." : `El código «${v}» no es válido. Prueba con LUMBRE10.`;
    renderCart(); refreshCheckout();
  }
  function pay(btnEl) {
    if (S.paying) return;
    S.errors = {};
    for (const [, fs] of FIELDS) for (const [k, , , , ok, msg] of fs) if (!ok((S.form[k] || "").trim())) S.errors[k] = msg;
    main.querySelectorAll("form input").forEach((i) => { i.setAttribute("aria-invalid", String(!!S.errors[i.name])); $("#lb-e-" + i.name).textContent = S.errors[i.name] || ""; });
    const bad = main.querySelector('form [aria-invalid="true"]');
    if (bad) { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center" }); return; }
    S.paying = true; btnEl.disabled = true; btnEl.innerHTML = '<span class="lb-spin" aria-hidden="true"></span>Procesando pago de prueba…';
    main.inert = true; $(".lb-head").inert = true;
    later(() => {
      S.order = { no: "LB-EJ-" + S.orderNo++, lines: S.cart, rows: totalRows(true), days: SHIP[S.ship][1], to: `${S.form.street}, ${S.form.zip} ${S.form.city}` };
      S.cart = []; S.code = false; S.codeMsg = ""; S.form = {}; S.paying = false; S.stack = [];
      main.inert = false; $(".lb-head").inert = false;
      S.view = "done"; render(); main.focus({ preventScroll: true });
    }, 1400);
  }

  on((id, b) => {
    const [a, x, y] = id.split(":");
    if (S.paying) return;
    if (a === "home") { S.cat = ""; S.q = ""; search.value = ""; go("home"); }
    else if (a === "back") { const [view, pid] = S.stack.pop() || ["home", S.pid]; S.view = view; S.pid = pid; S.lit = false; S.angle = "main"; render(); }
    else if (a === "cat") { S.cat = x; toShop(true); }
    else if (a === "all") { S.cat = ""; toShop(true); }
    else if (a === "clear") { S.cat = S.q = S.range = S.sort = ""; search.value = ""; render(true); }
    else if (a === "open") go("product", x);
    else if (a === "var") {
      S.vars[x] = y;
      if (x === "original") S.conf.finish = y;
      if (S.view === "home") { grid(); $(`[data-do="${id}"]`)?.focus({ preventScroll: true }); }
      else { main.querySelectorAll('[data-do^="var:"]').forEach((e) => e.setAttribute("aria-pressed", String(e === b))); update3d(); if (failed) render(true); else buyBar(); }
    }
    else if (STEPS.some((s) => s[0] === a) || a === "x") {
      if (a === "x") S.conf[x] = !S.conf[x]; else S.conf[a] = x;
      S.angle = "main";
      main.querySelectorAll(".lb-opt").forEach((e) => { const [k, v] = e.dataset.do.split(":"); e.setAttribute("aria-pressed", String(k === "x" ? S.conf[v] : S.conf[k] === v)); });
      main.querySelectorAll("[data-cur]").forEach((e) => (e.textContent = opt(e.dataset.cur, S.conf[e.dataset.cur])[1]));
      $(".lb-summary").innerHTML = summary();
      main.querySelectorAll(".lb-gallery img").forEach((e) => { const s = shots.get(e.dataset.img); s[0] = confSpec(S.conf); e.removeAttribute("src"); });
      update3d(); if (failed) render(true); else buyBar();
    }
    else if (a === "light") { S.lit = !S.lit; if (failed) render(true); else update3d(); }
    else if (a === "angle") { S.angle = x; S.lit = y === "1"; update3d(); main.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    else if (a === "add") {
      const p = prod(S.pid), own = p.id === "original", spec = own ? confSpec(S.conf) : specOf(p);
      const text = own ? confText(S.conf) : NAMES[spec[p.key]];
      const same = S.cart.find((l) => l.pid === p.id && l.text === text);
      if (same) same.qty = Math.min(9, same.qty + 1);
      else S.cart.push({ pid: p.id, name: p.n, text, spec, price: priceOf(p.id), qty: 1 });
      renderCart(); openCart(true); toast(`${p.n} añadida a la cesta`);
    }
    else if (a === "bag") openCart(true);
    else if (a === "shut") openCart(false);
    else if (a === "qty" || a === "rm") {
      if (a === "rm") S.cart.splice(+x, 1); else S.cart[+x].qty = Math.max(1, Math.min(9, S.cart[+x].qty + +y));
      renderCart(); if (S.view === "checkout") render(true);
      (drawer.querySelector(`[data-do="${id}"]:not(:disabled)`) || drawer.querySelector(".lb-x"))?.focus({ preventScroll: true });
    }
    else if (a === "code") applyCode(b.previousElementSibling);
    else if (a === "checkout") go("checkout");
    else if (a === "ship") { S.ship = x; refreshCheckout(); $(`[data-do="${id}"]`)?.focus({ preventScroll: true }); }
    else if (a === "fill") { S.form = { ...SAMPLE }; S.errors = {}; main.querySelectorAll("form input").forEach((i) => { i.value = S.form[i.name]; i.setAttribute("aria-invalid", "false"); $("#lb-e-" + i.name).textContent = ""; }); }
    else if (a === "pay") pay(b);
  });

  const listen = (type, fn, el = app) => el.addEventListener(type, fn, { signal });
  listen("input", (e) => {
    const el = e.target;
    if (el === search) { S.q = el.value; if (S.view !== "home") { go("home"); search.focus(); } grid(); }
    else if (el.form && el.name) {
      if (el.name === "card") el.value = el.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
      S.form[el.name] = el.value;
      if (S.errors[el.name]) { delete S.errors[el.name]; el.setAttribute("aria-invalid", "false"); $("#lb-e-" + el.name).textContent = ""; }
    }
  });
  listen("change", (e) => { const f = e.target.dataset.f; if (f) { S[f] = e.target.value; grid(); } });
  listen("submit", (e) => e.preventDefault());
  app.addEventListener("toggle", (e) => { if (e.target.classList?.contains("lb-side")) S.sideOpen = e.target.open; }, { capture: true, signal });
  listen("keydown", (e) => {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    e.preventDefault();
    if (e.target === search) toShop(true);
    else if (e.target.classList.contains("lb-codein")) applyCode(e.target);
    else if (e.target.name) pay($(".lb-pay"));
  });
  // Escape cierra antes la cesta que la demo
  listen("keydown", (e) => { if (e.key === "Escape" && app.classList.contains("open")) { e.preventDefault(); e.stopPropagation(); openCart(false); } }, lab || app);

  openCart(false); render();
  try {
    const s = await createStudio();
    if (signal.aborted) return s.dispose();
    studio = s; visor = s.viewer();
    if (S.view === "product") { visor.mount($(".lb-stage")); update3d(); }
    paint();
  } catch {
    failed = true; app.dataset.ready = "true";
    app.querySelector(".lb-band").textContent = "Activa WebGL para ver las imágenes en 3D.";
  }
}
