/* Tienda online de ejemplo: configurador 3D de una lámpara con precio en vivo, carrito y pago simulado.
   Basado en «lumen-configurator» © 2026 Affif Ariza Adiwijaya, licencia MIT
   (https://github.com/affifariza04/lumen-configurator). Se conservan su estructura (escena + panel), la lámpara
   procedural, las opciones y el cálculo de precio; cambian marca, textos (español), moneda y se añade el pago.
   MIT License — Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
   associated documentation files (the "Software"), to deal in the Software without restriction, subject to the
   above copyright notice and this permission notice being included in all copies or substantial portions. */
const OPTIONS = {
  size: [
    { id: "s", label: "Pequeña · 38 cm", scale: 0.85, price: 0 },
    { id: "m", label: "Mediana · 46 cm", scale: 1, price: 40 },
    { id: "l", label: "Grande · 55 cm", scale: 1.18, price: 85 },
  ],
  finish: [
    { id: "brass", label: "Latón", color: "#B8925A", metalness: 1, roughness: 0.32, price: 60 },
    { id: "graphite", label: "Grafito", color: "#2B2B2E", metalness: 0.85, roughness: 0.45, price: 30 },
    { id: "chalk", label: "Tiza", color: "#ECE8E1", metalness: 0, roughness: 0.6, price: 0 },
  ],
  shade: [
    { id: "dome", label: "Cúpula", price: 0 },
    { id: "cone", label: "Cono", price: 15 },
    { id: "drum", label: "Tambor", price: 25 },
  ],
  fabric: [
    { id: "linen", label: "Lino natural", color: "#E6DCCB", price: 0 },
    { id: "terracotta", label: "Terracota", color: "#C46A4B", price: 10 },
    { id: "sage", label: "Salvia", color: "#9AA88C", price: 10 },
    { id: "ink", label: "Tinta", color: "#23283A", price: 10 },
  ],
};
const BASE = 149, DIMMER = 29;
const find = (k, id) => OPTIONS[k].find((o) => o.id === id);
const money = (n) => `${n.toLocaleString("es-ES")} €`;
const price = (c) => BASE + find("finish", c.finish).price + find("shade", c.shade).price + find("fabric", c.fabric).price + find("size", c.size).price + (c.dimmer ? DIMMER : 0);
const items = (c) => [
  ["Cuerpo de la lámpara", BASE],
  [find("size", c.size).label, find("size", c.size).price],
  [find("finish", c.finish).label, find("finish", c.finish).price],
  [`Pantalla ${find("shade", c.shade).label.toLowerCase()} · ${find("fabric", c.fabric).label.toLowerCase()}`, find("shade", c.shade).price + find("fabric", c.fabric).price],
  ...(c.dimmer ? [["Regulador táctil", DIMMER]] : []),
];
const css = `
@font-face{font-family:"Instrument Serif";src:url(fonts/instrument-serif.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Instrument Serif";font-style:italic;src:url(fonts/instrument-serif-italic.woff2) format("woff2");font-display:swap}
.lu{--bg:#F6F3EE;--ink:#18171A;--mute:#6f695f;--line:#E3DDD3;--acc:#9a7440;--serif:"Instrument Serif",Georgia,serif;display:grid;grid-template-columns:1fr 400px;overflow-wrap:normal;word-break:normal;background:var(--bg);color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif;overflow:hidden}
.lu .stage{position:relative;overflow:hidden;min-height:0}
.lu canvas{display:block;width:100%;height:100%;outline:none;touch-action:none;cursor:grab}
.lu .brand{position:absolute;left:22px;top:18px;display:flex;flex-direction:column;pointer-events:none}
.lu .brand b{font:400 34px/1 var(--serif)}
.lu .brand span{font-size:12.5px;color:var(--mute);margin-top:4px}
.lu.lit .brand b{color:#F3EDE4}.lu.lit .brand span,.lu.lit .hint{color:#A79E91}
.lu .tools{position:absolute;right:16px;top:16px;display:flex;gap:8px}
#lab .lu .tools button{height:40px;min-height:0;padding:0 16px;border-radius:999px;border:1px solid rgba(0,0,0,.12);background:rgba(255,255,255,.75);backdrop-filter:blur(8px);font:600 13px "Inter Tight"!important;color:var(--ink);box-shadow:none}
#lab .lu .tools .light{background:var(--ink);color:#fff;border-color:var(--ink)}
#lab .lu.lit .tools .light{background:#FFD29A;color:#2A1D0B;border-color:#FFD29A}
.lu .hint{position:absolute;left:22px;bottom:16px;font-size:12px;color:var(--mute)}
.lu .panel{background:#fff;border-left:1px solid var(--line);padding:24px 22px 18px;overflow-y:auto;display:flex;flex-direction:column;gap:18px;min-height:0}
.lu .panel h3{font:400 38px/1 var(--serif)!important;letter-spacing:0}
.lu .panel h3 em{color:var(--acc)}
.lu fieldset{border:0;padding:0;margin:0}
.lu legend{font-size:12px;color:var(--mute);font-weight:700;margin-bottom:8px}
.lu .opts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.lu .opts.fabric{grid-template-columns:repeat(2,1fr)}
#lab .lu .opts button{display:flex;align-items:center;gap:8px;min-height:46px;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font:500 13px/1.15 "Inter Tight"!important;text-align:left;box-shadow:none;transition:border-color .15s}
#lab .lu .opts button[aria-pressed="true"]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.lu .opts i{width:18px;height:18px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.lu .opts span{flex:1}
.lu .opts em{font-style:normal;flex:none;color:var(--mute);font-size:11.5px}
.lu .switch{display:flex;align-items:center;gap:10px;font-size:14px;min-height:44px}
.lu .switch input{width:20px;height:20px;accent-color:var(--ink)}
.lu .switch em{font-style:normal;color:var(--mute)}
.lu .summary{margin-top:auto;border-top:1px solid var(--line);padding-top:14px}
.lu .items{list-style:none;display:flex;flex-direction:column;gap:5px;font-size:13px;color:var(--mute);padding:0;margin:0}
.lu .items li{display:flex;justify-content:space-between;gap:12px}
.lu .total{display:flex;justify-content:space-between;align-items:baseline;margin-top:12px}
.lu .total b{font:400 36px/1 var(--serif)}
.lu .total small{font-size:11px;color:var(--mute)}
#lab .lu .buy{width:100%;min-height:52px;margin-top:12px;border:0;border-radius:999px;background:var(--ink);color:#fff;font:700 15px "Inter Tight"!important;box-shadow:none}
.lu .ship{font-size:12px;color:var(--mute);text-align:center;margin-top:8px}
.lu .sheet{color:#18171A}
.lu .sheet .row{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid #eee;font-size:14px}
.lu .sheet .chips{margin:12px 0}
#lab .lu .sheet .chip{background:#f2f2f2;color:#111}
#lab .lu .sheet .chip[aria-pressed="true"]{background:#111;color:#fff}
.lu .sheet .tot{display:flex;justify-content:space-between;font:400 30px/1 var(--serif);margin:6px 0 12px}
.lu .sheet small{display:block;text-align:center;margin-top:8px;color:#777;font-size:12px}
.lu .fake{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid #e6e6e6;border-radius:12px;font-size:14px;color:#555}
.lu .fake b{flex:1;color:#111}
@media (max-width:860px){
  .lu{grid-template-columns:1fr;grid-template-rows:46% 54%}
  .lu .panel{border-left:0;border-top:1px solid var(--line);padding:16px 14px 14px;gap:14px}
  .lu .panel h3{font-size:30px!important}
  .lu .tools{top:auto;bottom:12px;right:12px}.lu .hint{display:none}
  .lu .brand{left:14px;top:12px}.lu .brand b{font-size:28px}
}
`;
export default async function ({ root, show, $, on, later, signal }) {
  let state = { finish: "brass", shade: "dome", fabric: "linen", size: "m", dimmer: true }, lit = false, del = 0;
  const groups = [["size", "Tamaño"], ["finish", "Acabado"], ["shade", "Pantalla"], ["fabric", "Tela"]];
  show(`<style>${css}</style><div class="app lu">
  <section class="stage">
    <canvas aria-label="Vista 3D de la lámpara configurada. Arrastra para girarla"></canvas>
    <header class="brand"><b>Lumbre</b><span>Lámpara de mesa hecha por encargo · tienda de ejemplo</span></header>
    <div class="tools"><button class="light" data-do="light">Encender</button></div>
    <p class="hint">Arrastra para girar · rueda para acercar</p>
  </section>
  <aside class="panel">
    <h3>Diseña <em>tu lámpara</em></h3>
    <div>${groups.map(([k, t]) => `<fieldset><legend>${t}</legend><div class="opts ${k}">${OPTIONS[k].map((o) => `<button data-do="${k}:${o.id}">${o.color ? `<i style="background:${o.color}"></i>` : ""}<span>${o.label}</span>${o.price ? `<em>+${money(o.price)}</em>` : ""}</button>`).join("")}</div></fieldset>`).join('<div style="height:14px"></div>')}</div>
    <label class="switch"><input class="dim" type="checkbox" checked><span>Regulador táctil <em>+${money(DIMMER)}</em></span></label>
    <div class="summary"><ul class="items"></ul><div class="total"><span>Total <small>· precio de ejemplo</small></span><b class="tt"></b></div><button class="buy" data-do="buy">Añadir al carrito</button><p class="ship">Hecha a mano en 10–14 días · envío gratis (ejemplo)</p></div>
  </aside>
  <div class="sheet" aria-live="polite"></div>
</div>`);
  const app = $(".lu"), sheet = $(".sheet"), lab = root.closest("#lab");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  let lamp = null;
  function render() {
    lamp?.apply(state, lit);
    root.querySelectorAll(".opts button").forEach((b) => { const [k, v] = b.dataset.do.split(":"); b.setAttribute("aria-pressed", String(state[k] === v)); });
    $(".dim").checked = state.dimmer;
    $(".tt").textContent = money(price(state));
    $(".items").innerHTML = items(state).map(([l, p]) => `<li><span>${l}</span><span>${p ? "+" + money(p) : "incl."}</span></li>`).join("");
    app.classList.toggle("lit", lit);
    $(".light").textContent = lit ? "Apagar" : "Encender";
  }
  function cart() {
    const t = price(state) + (del ? 6 : 0);
    sheet.innerHTML = `<span class="grab"></span><h4>Tu carrito</h4>
      ${items(state).map(([l, p]) => `<div class="row"><span>${l}</span><span>${p ? money(p) : "incl."}</span></div>`).join("")}
      <div class="chips"><button class="chip" data-do="del0" aria-pressed="${!del}">Envío gratis · 10–14 días</button><button class="chip" data-do="del1" aria-pressed="${!!del}">Urgente · +6 €</button></div>
      <div class="fake"><span>💳</span><b>Tarjeta de ejemplo</b><span>•••• 4242</span></div>
      <div class="tot" style="margin-top:12px"><span>Total</span><span>${money(t)}</span></div>
      <button class="cta" data-do="pay">Pagar ${money(t)}</button><small>Pago de ejemplo: no se cobra nada.</small>`;
    sheet.classList.add("on");
  }
  on((id, b) => {
    if (id.includes(":")) { const [k, v] = id.split(":"); state = { ...state, [k]: v }; render(); }
    else if (id === "light") { lit = !lit; render(); }
    else if (id === "buy") cart();
    else if (id === "del0" || id === "del1") { del = +id[3]; cart(); }
    else if (id === "pay") { b.disabled = true; b.innerHTML = '<span class="spin"></span>'; later(() => (sheet.innerHTML = `<div class="ok"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 17-19"/></svg><h4>Pedido de ejemplo recibido</h4><p>Tu lámpara ${find("finish", state.finish).label.toLowerCase()} con pantalla ${find("shade", state.shade).label.toLowerCase()} entra en el taller hoy. Te avisamos al enviarla.</p></div><button class="cta" data-do="close">Seguir diseñando</button>`), 1000); }
    else if (id === "close") sheet.classList.remove("on");
  });
  $(".dim").addEventListener("change", (e) => { state = { ...state, dimmer: e.target.checked }; render(); });
  render();
  try { lamp = await scene3d($("canvas"), signal); } catch { $(".stage").insertAdjacentHTML("beforeend", '<p style="position:absolute;inset:auto 0 45%;text-align:center">Activa WebGL para ver la lámpara en 3D.</p>'); }
  if (signal.aborted) return;
  render(); app.dataset.ready = "true";
}

async function scene3d(canvas, signal) {
  const T = await import("../vendor/three.js");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(); scene.background = new T.Color("#EFEAE2");
  scene.environment = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), 0.04).texture;
  const camera = new T.PerspectiveCamera(32, 1, 0.01, 20); camera.position.set(1.15, 0.62, 1.45);
  const controls = new T.OrbitControls(camera, canvas);
  controls.target.set(0, 0.3, 0); controls.enableDamping = true; controls.minDistance = 0.6; controls.maxDistance = 2.4; controls.maxPolarAngle = Math.PI * 0.49; controls.enablePan = false;
  controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = 0.8;
  canvas.addEventListener("pointerdown", () => (controls.autoRotate = false), { once: true });
  const key = new T.DirectionalLight("#ffffff", 1.4); key.position.set(1.2, 2, 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1 });
  scene.add(key, new T.HemisphereLight("#ffffff", "#d8cfc2", 0.5));
  const floor = new T.Mesh(new T.CircleGeometry(3, 64), new T.ShadowMaterial({ opacity: 0.18 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const lathe = (pts, seg = 96) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg);
  const SHADES = {
    dome: Array.from({ length: 24 }, (_, i) => { const a = (i / 23) * Math.PI * 0.5; return [0.06 + 0.2 * Math.sin(a), 0.2 * Math.cos(a)]; }).reverse(),
    cone: [[0.07, 0.2], [0.22, 0]],
    drum: [[0.17, 0.19], [0.18, 0]],
  };
  const metal = new T.MeshStandardMaterial(), fabric = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 });
  const inner = new T.MeshStandardMaterial({ side: T.BackSide, emissive: new T.Color("#FFD9A0"), color: "#FFF4E0" });
  const bulb = new T.PointLight("#FFD29A", 0, 3, 1.6); bulb.position.y = 0.47; bulb.castShadow = true;
  const group = new T.Group(), shade = new T.Group(), body = new T.Group();
  const base = new T.Mesh(lathe([[0, 0], [0.12, 0], [0.125, 0.006], [0.122, 0.018], [0.03, 0.026], [0.012, 0.03], [0, 0.03]]), metal);
  const stem = new T.Mesh(new T.CylinderGeometry(0.008, 0.009, 0.36, 32), metal); stem.position.y = 0.21;
  const neck = new T.Mesh(lathe([[0, 0], [0.02, 0], [0.022, 0.02], [0.014, 0.05], [0, 0.05]]), metal); neck.position.y = 0.39;
  const knob = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.012, 32), metal); knob.rotation.z = Math.PI / 2; knob.position.set(0.024, 0.42, 0);
  [base, stem, neck, knob].forEach((m) => { m.castShadow = true; m.receiveShadow = true; body.add(m); });
  group.add(body, shade, bulb); scene.add(group);
  function apply(c, on) {
    const f = find("finish", c.finish);
    metal.color.set(f.color); metal.metalness = f.metalness; metal.roughness = f.roughness;
    fabric.color.set(find("fabric", c.fabric).color);
    shade.clear();
    const g = lathe(SHADES[c.shade]);
    const outer = new T.Mesh(g, fabric); outer.castShadow = true;
    const inside = new T.Mesh(g, inner); inside.scale.setScalar(0.985);
    const rim = new T.Mesh(new T.TorusGeometry(SHADES[c.shade][SHADES[c.shade].length - 1][0], 0.0025, 8, 96), metal); rim.rotation.x = Math.PI / 2;
    shade.add(outer, inside, rim); shade.position.y = 0.4;
    group.scale.setScalar(find("size", c.size).scale);
    inner.emissiveIntensity = on ? 1.4 : 0; bulb.intensity = on ? 1.6 : 0;
    scene.background.set(on ? "#2A2622" : "#EFEAE2"); key.intensity = on ? 0.15 : 1.4;
  }
  function resize() { const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement); resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
  signal.addEventListener("abort", () => { renderer.setAnimationLoop(null); ro.disconnect(); controls.dispose(); renderer.dispose(); renderer.forceContextLoss(); }, { once: true });
  return { apply };
}
