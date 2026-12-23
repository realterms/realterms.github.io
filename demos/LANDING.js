/* Constructor de landings en vivo para un negocio ficticio (Pulso, Valencia). Diseño y código propios.
   Sin dependencias ni imágenes: CSS, SVG y un canvas WebGL. El formulario no envía nada. */
import { icon, esc } from "./ui/ui.js";

const ACCENTS = [["Violeta", "#5b43f0"], ["Coral", "#d9472f"], ["Esmeralda", "#0b7f5f"], ["Azul", "#1d63d8"], ["Ámbar", "#a95708"]];
const GOALS = {
  captar: {
    name: "Captar clientes",
    pill: "Entrenamiento personal en Ruzafa",
    h: "Entrena con un plan hecho para ti",
    hb: "Vuelve a sentirte fuerte, sin ir a ciegas",
    sub: "Sesiones uno a uno o en grupos de cuatro, con un entrenador que ajusta tu plan cada semana. Reserva tu primera clase desde el móvil.",
    cta: "Reservar clase de prueba", alt: "Ver planes",
    steps: [["Reserva tu prueba", "Eliges día y hora. Sin llamadas ni esperas."], ["Te valoramos", "Hablamos de tu objetivo, tus horarios y tus molestias."], ["Empiezas tu plan", "Entrenas acompañado y revisamos el avance cada semana."]],
    formH: "Tu primera clase empieza aquí", formP: "Déjanos tus datos y te proponemos dos huecos.", send: "Pedir mi clase de prueba",
    faq: [["¿Necesito experiencia previa?", "No. La primera sesión sirve para saber de dónde partes y adaptar los ejercicios."], ["¿Puedo cambiar de hora?", "Sí, desde el propio enlace de tu reserva y con el margen que fije el estudio."], ["¿Hay permanencia?", "En este ejemplo, el plan mensual no la tiene. El anual se paga una vez al año."]],
  },
  curso: {
    name: "Vender un curso",
    pill: "Curso presencial y en vídeo · 8 semanas",
    h: "Aprende a entrenar fuerza desde cero",
    hb: "Ocho semanas para dominar la técnica",
    sub: "Un curso guiado para aprender sentadilla, peso muerto y press con buena técnica, a tu ritmo y con correcciones de un entrenador.",
    cta: "Apuntarme al curso", alt: "Ver temario",
    steps: [["Te matriculas", "Eliges modalidad y recibes el calendario del curso."], ["Practicas cada semana", "Una lección corta y una sesión para ponerla en práctica."], ["Te corregimos", "Grabas una serie y el entrenador te dice qué ajustar."]],
    formH: "Reserva tu plaza en el curso", formP: "Te contamos fechas, horarios y formas de pago.", send: "Quiero mi plaza",
    faq: [["¿Qué material necesito?", "Ropa cómoda. En sala ponemos el material; en casa basta con una barra o mancuernas."], ["¿Y si me pierdo una semana?", "Las lecciones quedan disponibles para que retomes cuando puedas."], ["¿Sirve si ya entreno?", "Sí, sobre todo para revisar la técnica y ordenar la progresión."]],
  },
  espera: {
    name: "Lista de espera",
    pill: "Nuevo grupo de mañanas · próximamente",
    h: "El grupo de las 7:00 está en camino",
    hb: "Entrena antes de que empiece tu día",
    sub: "Estamos preparando un grupo reducido a primera hora. Apúntate y te avisamos antes de abrir las plazas, sin pagar nada.",
    cta: "Unirme a la lista", alt: "Cómo funciona",
    steps: [["Te apuntas", "Solo tu nombre y tu correo."], ["Te avisamos", "Recibes el horario y las condiciones antes que nadie."], ["Decides", "Confirmas tu plaza o la dejas pasar, sin compromiso."]],
    formH: "Apúntate a la lista de espera", formP: "Sin pago y sin compromiso.", send: "Unirme a la lista",
    faq: [["¿Tiene algún coste apuntarse?", "No. La lista solo sirve para avisarte."], ["¿Cuándo abre el grupo?", "Es un ejemplo: en tu landing pondríamos tu fecha real."], ["¿Puedo borrarme?", "Sí, en cualquier momento respondiendo al aviso."]],
  },
};
const PLANS = [
  { n: "En grupo", d: "Grupos de cuatro, dos días por semana.", m: 60, y: 600, f: ["8 sesiones al mes", "Plan revisado cada mes", "Reserva desde el móvil"] },
  { n: "Uno a uno", d: "Un entrenador solo para ti.", m: 140, y: 1400, hot: 1, f: ["8 sesiones individuales", "Plan revisado cada semana", "Cambios de hora flexibles", "Seguimiento por mensaje"] },
];
const COURSE = [
  { n: "En vídeo", d: "Las lecciones, a tu ritmo.", p: 49, f: ["24 lecciones cortas", "Plantilla de progresión"] },
  { n: "Con correcciones", d: "Vídeo más revisión del entrenador.", p: 119, hot: 1, f: ["Todo lo del curso en vídeo", "Una corrección por semana", "Dos sesiones en sala"] },
];
const SLOTS = ["07:30", "09:00", "18:00", "19:30"];
const DAYS = [["Lun", 12], ["Mar", 13], ["Mié", 14], ["Jue", 15], ["Vie", 16]];

/* ---------- micro-interfaces ---------- */
const card = (goal) => goal === "curso" ? `
  <div class="lp-mini lp-glass"><div class="lp-mh"><b>Fuerza desde cero</b><span class="lp-chip">Semana 3 de 8</span></div>
  <div class="lp-prog"><i style="--w:37%"></i></div>
  ${[["Sentadilla: la bajada", "9 min", 1], ["Respiración y apoyo", "6 min", 1], ["Peso muerto con kettlebell", "12 min", 0], ["Tu primera serie grabada", "Entrega", 0]].map(([t, m, d], i) => `<button class="lp-les" data-do="les-${i}" aria-pressed="${!!d}"><i>${icon("check")}</i><span>${t}</span><small>${m}</small></button>`).join("")}</div>`
  : goal === "espera" ? `
  <div class="lp-mini lp-glass"><div class="lp-mh"><b>Grupo de mañanas</b><span class="lp-chip">Ejemplo</span></div>
  <p class="lp-mut">Plazas previstas</p><div class="lp-seats">${[0, 1, 2, 3].map((i) => `<i style="--i:${i}">${icon("user")}</i>`).join("")}</div>
  <div class="lp-row2"><span>${icon("clock")} L, X y V · 7:00</span><span>${icon("users")} 4 personas</span></div>
  <div class="lp-ping"><i></i><div><b>Te avisamos al abrir</b><small>Por correo, antes de publicarlo</small></div></div></div>`
  : `
  <div class="lp-mini lp-glass"><div class="lp-mh"><b>Clase de prueba</b><span class="lp-chip">45 min · gratis</span></div>
  <div class="lp-days" role="group" aria-label="Día">${DAYS.map(([d, n], i) => `<button data-do="d-${i}" aria-pressed="${i === 1}"><small>${d}</small>${n}</button>`).join("")}</div>
  <div class="lp-slots" role="group" aria-label="Hora">${SLOTS.map((s, i) => `<button data-do="h-${i}" aria-pressed="${i === 2}">${s}</button>`).join("")}</div>
  <button class="lp-primary lp-wide" data-do="book">Elegir <span class="lp-when">Mar 13 · 18:00</span></button>
  <p class="lp-booked" role="status"></p></div>`;

const features = (goal) => goal === "curso" ? `
  <header class="lp-head lp-rv"><span class="lp-eye">Temario</span><h3>De la primera repetición a tu propio plan</h3></header>
  <ol class="lp-syl lp-rv">${[["Semanas 1 y 2", "Moverte bien", "Patrones básicos, respiración y rango cómodo."], ["Semanas 3 y 4", "Primeras cargas", "Sentadilla y peso muerto con progresión sencilla."], ["Semanas 5 y 6", "Empujar y tirar", "Press, remo y cómo repartir la semana."], ["Semanas 7 y 8", "Tu plan", "Aprendes a ajustar cargas y descansos por tu cuenta."]].map(([w, t, p]) => `<li><small>${w}</small><b>${t}</b><p>${p}</p></li>`).join("")}</ol>`
  : `
  <header class="lp-head lp-rv"><span class="lp-eye">Qué incluye</span><h3>Menos dudas entre sesión y sesión</h3></header>
  <div class="lp-feats">
    <article class="lp-feat lp-rv"><div class="lp-ui" aria-hidden="true"><div class="lp-week">${["L", "M", "X", "J", "V"].map((d, i) => `<div><small>${d}</small>${[0, 1, 2].map((r) => `<i class="${(i + r * 2) % 3 === 0 ? "on" : ""}" style="--i:${i + r * 2}"></i>`).join("")}</div>`).join("")}</div></div>
      <h4>Agenda siempre a la vista</h4><p>Huecos libres en tiempo real para reservar o cambiar sin escribir a nadie.</p></article>
    <article class="lp-feat lp-rv"><div class="lp-ui" aria-hidden="true"><div class="lp-msg m1">Mañana a las 18:00 toca fuerza. ¿Vienes?</div><div class="lp-msg m2">Sí, allí estaré</div><div class="lp-msg m3">${icon("check")} Anotado en la agenda</div></div>
      <h4>Recordatorios que ayudan</h4><p>Un aviso antes de cada clase, con respuesta en un toque.</p></article>
    <article class="lp-feat lp-rv"><div class="lp-ui" aria-hidden="true"><div class="lp-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="v" cx="22" cy="22" r="18"/></svg><b>3/4</b></div><ul>${["Sentadilla", "Remo", "Zancadas"].map((x, i) => `<li style="--i:${i}">${icon("check")}${x}</li>`).join("")}</ul></div>
      <h4>Tu plan, semana a semana</h4><p>Sabes qué toca hoy y qué has completado ya.</p></article>
  </div>`;

const pricing = (goal, yearly) => goal === "espera" ? "" : `
  <section class="lp-sec" data-sec="precios"><header class="lp-head lp-rv"><span class="lp-eye">Precios de ejemplo</span><h3>${goal === "curso" ? "Elige cómo hacer el curso" : "Planes claros, sin letra pequeña"}</h3></header>
  ${goal === "curso" ? "" : `<div class="lp-bill" role="group" aria-label="Facturación"><button data-do="bill-m" aria-pressed="${!yearly}">Mensual</button><button data-do="bill-y" aria-pressed="${yearly}">Anual <em>2 meses incluidos</em></button></div>`}
  <div class="lp-plans">${(goal === "curso" ? COURSE : PLANS).map((p) => `<article class="lp-plan lp-rv${p.hot ? " hot" : ""}">${p.hot ? '<span class="lp-chip">Más completo</span>' : ""}<h4>${p.n}</h4><p class="lp-mut">${p.d}</p>
    <div class="lp-price"><strong ${p.m ? `data-m="${p.m}" data-y="${p.y}"` : ""}>${p.p ?? (yearly ? Math.round(p.y / 12) : p.m)}</strong><span>€${p.p ? " · pago único" : " /mes"}</span></div>
    <small class="lp-yr">${p.m ? (yearly ? `${p.y.toLocaleString("es-ES")} € al año` : "Cobro cada mes") : "IVA incluido"}</small>
    <ul>${p.f.map((x) => `<li>${icon("check")}${x}</li>`).join("")}</ul><button class="${p.hot ? "lp-primary" : "lp-second"} lp-wide" data-do="go-form">Elegir ${p.n.toLowerCase()}</button></article>`).join("")}</div></section>`;

export default function ({ root, $, show, on, signal }) {
  const lab = root.closest("dialog");
  lab?.classList.add("wide");
  signal.addEventListener("abort", () => lab?.classList.remove("wide"));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let st, io, gl;

  const fresh = () => ({ goal: "captar", dark: false, acc: 0, ab: false, phone: false, yearly: false, h: {}, cta: {}, done: {}, auto: true, day: 1, slot: 2 });
  const G = () => GOALS[st.goal];
  const head = () => st.h[st.goal] ?? G().h;
  const cta = () => st.cta[st.goal] ?? G().cta;
  const sc = () => $(".lp-scroll");

  const page = () => `
    <nav class="lp-nav"><span class="lp-logo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13h4l2.5-7 4.5 13 2.5-6H21"/></svg>Pulso</span>
      <span class="lp-links"><button data-do="go-como">Cómo funciona</button>${st.goal === "espera" ? "" : '<button data-do="go-precios">Precios</button>'}<button data-do="go-faq">Dudas</button></span>
      <button class="lp-navcta" data-do="go-form">${st.goal === "curso" ? "Apuntarme" : st.goal === "espera" ? "Unirme" : "Reservar"}</button></nav>
    <div class="lp-abslot"></div>
    <section class="lp-hero"><div class="lp-bg" aria-hidden="true"></div>
      <div class="lp-copy"><span class="lp-pill"><i></i>${G().pill}</span>
        <h1 class="lp-h">${esc(head())}</h1><p class="lp-sub">${G().sub}</p>
        <div class="lp-ctas"><button class="lp-primary lp-cta" data-do="hero-cta"><span>${esc(cta())}</span>${icon("right")}</button><button class="lp-second" data-do="${st.goal === "espera" ? "go-como" : st.goal === "curso" ? "go-temario" : "go-precios"}">${G().alt}</button></div>
        <p class="lp-fine">${icon("pin")} Pulso · estudio de entrenamiento personal en Valencia</p></div>
      <div class="lp-stage">${card(st.goal)}</div></section>
    <section class="lp-sec" data-sec="como"><header class="lp-head lp-rv"><span class="lp-eye">Cómo funciona</span><h3>Tres pasos y estás dentro</h3></header>
      <ol class="lp-steps">${G().steps.map(([t, p], i) => `<li class="lp-rv" style="--d:${i * 90}ms"><span>${i + 1}</span><b>${t}</b><p>${p}</p></li>`).join("")}</ol></section>
    <section class="lp-sec" data-sec="temario">${features(st.goal)}</section>
    ${pricing(st.goal, st.yearly)}
    <section class="lp-sec lp-faqs" data-sec="faq"><header class="lp-head lp-rv"><span class="lp-eye">Preguntas frecuentes</span><h3>Antes de decidirte</h3></header>
      <div class="lp-faq lp-rv">${G().faq.map(([q, a], i) => `<div><button data-do="faq-${i}" aria-expanded="false">${q}${icon("plus")}</button><div class="lp-ans"><p>${a}</p></div></div>`).join("")}</div></section>
    <section class="lp-sec" data-sec="form"><div class="lp-lead lp-rv"><div><h3>${G().formH}</h3><p>${G().formP}</p><p class="lp-fine">${icon("lock")} Formulario de demostración: no envía ni guarda nada.</p></div>
      <form class="lp-form" novalidate autocomplete="off">
        <label>Nombre<input name="nombre" maxlength="45" placeholder="Lola García"><span class="lp-err"></span></label>
        <label>Correo<input name="email" type="email" maxlength="80" spellcheck="false" placeholder="lola@ejemplo.es"><span class="lp-err"></span></label>
        <label class="lp-check"><input type="checkbox" name="ok"><span>Acepto que me contacten sobre esta solicitud</span></label><span class="lp-err lp-err-ok"></span>
        <button class="lp-primary lp-wide" data-do="send">${G().send}</button></form></div></section>
    <footer class="lp-foot"><span>Pulso · Valencia</span><span>Negocio ficticio creado para esta demo</span></footer>`;

  const checks = () => [["titular", "Titular revisado", "Edítalo o elige una variante"], ["cta", "Botón principal", "Cambia el texto o púlsalo"], ["form", "Formulario probado", "Envía una prueba"], ["movil", "Móvil revisado", "Pulsa «Ver en móvil»"]];

  const shell = () => `<style>${css}</style><div class="lp">
    <div class="lp-view">
      <div class="lp-chrome"><span class="lp-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="lp-url">${icon("lock")}pulso.ejemplo</span><span class="ux-tag">Ejemplo</span>
        <button class="lp-mobile" data-do="movil" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg><span>Ver en móvil</span></button></div>
      <div class="lp-canvas"><div class="lp-device"><div class="lp-scroll" tabindex="0" aria-label="Vista previa de la landing"><div class="lp-page"></div></div></div></div>
    </div>
    <aside class="lp-panel" aria-label="Constructor de la landing">
      <button class="lp-toggle" data-do="panel" aria-expanded="false">${icon("sliders")}<span>Personalizar</span><em class="lp-count">0/4</em></button>
      <div class="lp-pbody">
        <div class="lp-ready" role="status"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="v" cx="22" cy="22" r="19"/></svg><b class="lp-num">0/4</b><div><strong class="lp-state">En borrador</strong><small class="lp-hint">Completa la lista para publicar</small></div></div>
        <ul class="lp-list">${checks().map(([k, t, h]) => `<li data-k="${k}"><i>${icon("check")}</i><div><b>${t}</b><small>${h}</small></div></li>`).join("")}</ul>
        <fieldset><legend>Objetivo</legend><div class="lp-goals">${Object.entries(GOALS).map(([k, g]) => `<button data-do="g-${k}" aria-pressed="${k === "captar"}">${g.name}</button>`).join("")}</div></fieldset>
        <label class="lp-field">Titular<textarea class="lp-ih" rows="2" maxlength="64"></textarea></label>
        <label class="lp-field">Texto del botón<input class="lp-ic" maxlength="28"></label>
        <fieldset><legend>Estilo</legend><div class="lp-themes"><button data-do="t-light" aria-pressed="true"><i class="l"></i>Claro</button><button data-do="t-dark" aria-pressed="false"><i class="d"></i>Oscuro</button></div></fieldset>
        <fieldset><legend>Color de acento</legend><div class="lp-sw">${ACCENTS.map(([n, c], i) => `<button data-do="a-${i}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${i === 0}"></button>`).join("")}</div></fieldset>
        <button class="lp-abbtn" data-do="ab" role="switch" aria-checked="false"><span><b>Modo A/B</b><small>Compara dos titulares (simulación)</small></span><i></i></button>
        <button class="lp-reset" data-do="reset">${icon("reset")}Empezar de nuevo</button>
      </div>
    </aside></div>`;

  /* ---------- gradiente vivo (WebGL) ---------- */
  function gradient() {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    const g = c.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!g) return null;
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; };
    const p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}"));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision mediump float;varying vec2 v;uniform float t,dark,tall;uniform vec3 a,b,d;
      void main(){vec2 u=v;float s=t*.16;
      float w=sin(u.x*3.1+s*2.)*.09+sin(u.x*7.3-s*3.+u.y*2.)*.035;
      float edge=mix(u.y-(1.2-u.x*.9),u.y-(.74+u.x*.1),tall)+w;
      float m=smoothstep(-.02,.012,edge);
      vec3 c=mix(a,b,smoothstep(.15,.95,u.x+sin(u.y*5.+s*2.3)*.22));
      c=mix(c,d,smoothstep(.45,1.,.5+.5*sin(u.x*4.2+u.y*5.5-s*2.7+sin(u.y*3.+s))));
      float fold=sin((u.y+w*2.4)*17.-u.x*6.+s*3.);c+=pow(max(fold,0.),5.)*.16;
      float al=m*mix(1.,.5*smoothstep(1.05,.2,edge+.25),dark);
      gl_FragColor=vec4(c*al,al);}`));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(p, "p");
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
    const U = Object.fromEntries(["t", "dark", "tall", "a", "b", "d"].map((n) => [n, g.getUniformLocation(p, n)]));
    let visible = true, last = 0, raf = 0, t = 7;
    const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    const mixc = (x, y, k) => x.map((n, i) => n * (1 - k) + y[i] * k);
    const draw = () => {
      const w = c.clientWidth, h = c.clientHeight;
      if (!w || !h) return;
      const W = Math.min(900, Math.round(w)), H = Math.round((h * W) / w);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; g.viewport(0, 0, W, H); }
      const acc = hex(ACCENTS[st.acc][1]);
      /* dos tonos vecinos del acento: rotación de canales para que cada color tenga su propia paleta */
      const warm = st.acc === 1 || st.acc === 4;
      const second = warm ? [1, 0.36, 0.55] : [0.16, 0.74, 0.98];
      const third = warm ? [1, 0.76, 0.28] : st.acc === 2 ? [0.72, 0.9, 0.36] : [0.98, 0.52, 0.72];
      g.uniform1f(U.t, t); g.uniform1f(U.dark, st.dark ? 1 : 0); g.uniform1f(U.tall, w < 700 ? 1 : 0);
      g.uniform3fv(U.a, mixc(acc, [1, 1, 1], 0.08)); g.uniform3fv(U.b, second); g.uniform3fv(U.d, st.dark ? mixc(acc, third, 0.4) : third);
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 33) return;
      t += Math.min(0.1, (now - (last || now)) / 1000); last = now; draw();
    };
    if (!reduce) raf = requestAnimationFrame(loop);
    const ro = new ResizeObserver(draw); ro.observe(c);
    const vis = new IntersectionObserver((e) => (visible = e[0].isIntersecting)); vis.observe(c);
    signal.addEventListener("abort", () => { cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect(); g.getExtension("WEBGL_lose_context")?.loseContext(); });
    return { canvas: c, draw };
  }

  /* ---------- pintado ---------- */
  function paintPage() {
    const el = $(".lp-page");
    el.innerHTML = page();
    if (gl) $(".lp-bg").append(gl.canvas);
    paintAB();
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { root: sc(), rootMargin: "0px 0px -6% 0px" });
    el.querySelectorAll(".lp-rv").forEach((x) => (reduce ? x.classList.add("in") : io.observe(x)));
    const f = el.querySelector("form");
    f.onsubmit = submit;
    f.oninput = (e) => { e.target.removeAttribute("aria-invalid"); const err = e.target.type === "checkbox" ? f.querySelector(".lp-err-ok") : e.target.nextElementSibling; if (err) err.textContent = ""; };
    el.querySelector(".lp-stage").addEventListener("pointerdown", () => (st.auto = false));
    el.querySelector(".lp-stage").addEventListener("focusin", () => (st.auto = false));
  }
  function paintAB() {
    const slot = $(".lp-abslot");
    slot.innerHTML = !st.ab ? "" : `<div class="lp-ab"><p><b>Modo A/B · simulación.</b> No hay visitas ni resultados: en una landing publicada el tráfico se reparte y se mide cuál funciona mejor.</p>
      <div>${[["A", G().h], ["B", G().hb]].map(([k, h]) => `<article class="${head() === h ? "sel" : ""}"><span class="lp-chip">Variante ${k}</span><h4>${h}</h4><span class="lp-fake">${esc(cta())}</span><button data-do="use-${k}" aria-pressed="${head() === h}">${head() === h ? "En uso" : "Usar " + k}</button></article>`).join("")}</div></div>`;
  }
  function paintFields() {
    $(".lp-ih").value = head();
    $(".lp-ic").value = cta();
  }
  function paintReady() {
    const n = checks().filter(([k]) => st.done[k]).length;
    $(".lp-list").querySelectorAll("li").forEach((li) => li.classList.toggle("ok", !!st.done[li.dataset.k]));
    $(".lp-num").textContent = $(".lp-count").textContent = n + "/4";
    $(".lp-ready").classList.toggle("done", n === 4);
    $(".lp-ready").style.setProperty("--p", n / 4);
    $(".lp-state").textContent = n === 4 ? "Lista para publicar" : "En borrador";
    $(".lp-hint").textContent = n === 4 ? "Las cuatro comprobaciones, hechas" : "Completa la lista para publicar";
  }
  const done = (k) => { if (!st.done[k]) { st.done[k] = 1; paintReady(); } };
  function paintTheme() {
    const lp = $(".lp");
    lp.classList.toggle("dark", st.dark);
    lp.style.setProperty("--acc", ACCENTS[st.acc][1]);
    gl?.draw();
  }
  const press = (prefix, value) => root.querySelectorAll(`[data-do^="${prefix}"]`).forEach((b) => b.setAttribute("aria-pressed", b.dataset.do === prefix + value));
  function setHead() { const h = $(".lp-h"); h.textContent = head(); paintAB(); }
  function goTo(name) {
    const t = $(`[data-sec="${name}"]`), s = sc();
    if (!t) return;
    t.querySelectorAll(".lp-rv").forEach((x) => x.classList.add("in"));
    s.scrollTo({ top: s.scrollTop + t.getBoundingClientRect().top - s.getBoundingClientRect().top - 8, behavior: reduce ? "auto" : "smooth" });
  }
  function booking() {
    const w = $(".lp-when");
    if (!w) return;
    press("d-", st.day); press("h-", st.slot);
    w.textContent = `${DAYS[st.day][0]} ${DAYS[st.day][1]} · ${SLOTS[st.slot]}`;
    $(".lp-booked").textContent = "";
  }
  function submit(e) {
    e.preventDefault();
    const f = e.target, { nombre, email, ok } = f.elements;
    const bad = [];
    const mark = (input, box, msg) => { box.textContent = msg; input.setAttribute("aria-invalid", !!msg); if (msg) bad.push(input); };
    mark(nombre, nombre.nextElementSibling, nombre.value.trim().length < 2 ? "Escribe tu nombre." : "");
    mark(email, email.nextElementSibling, /^\S+@\S+\.\S{2,}$/.test(email.value.trim()) ? "" : "Escribe un correo válido, como lola@ejemplo.es.");
    mark(ok, f.querySelector(".lp-err-ok"), ok.checked ? "" : "Marca la casilla para continuar.");
    if (bad.length) return bad[0].focus({ preventScroll: true });
    const name = nombre.value.trim().split(/\s+/)[0];
    f.innerHTML = `<div class="lp-ok" role="status" tabindex="-1"><i>${icon("check")}</i><h4>Recibido, ${esc(name)}</h4><p>Así lo vería tu cliente. Al ser una demo, no se ha enviado nada.</p><button type="button" class="lp-second" data-do="again">Probar otra vez</button></div>`;
    f.firstChild.focus({ preventScroll: true });
    done("form");
  }

  function mount() {
    st = fresh();
    show(shell());
    gl ??= gradient();
    paintPage(); paintFields(); paintTheme(); paintReady();
    $(".lp-ih").oninput = (e) => {
      const v = e.target.value.replace(/\s+/g, " ");
      st.h[st.goal] = v; setHead(); revealTop();
      if (v.trim().length >= 10) done("titular");
    };
    $(".lp-ic").oninput = (e) => {
      st.cta[st.goal] = e.target.value;
      $(".lp-cta span").textContent = e.target.value || " "; paintAB(); revealTop();
      if (e.target.value.trim().length >= 4) done("cta");
    };
  }
  const revealTop = () => { if (sc().scrollTop > 120) sc().scrollTo({ top: 0 }); };
  const closePanel = () => { $(".lp-panel").classList.remove("open"); $(".lp-toggle").setAttribute("aria-expanded", "false"); };

  on((id, b) => {
    const [k, v] = id.split("-");
    if (id === "panel") { const o = $(".lp-panel").classList.toggle("open"); b.setAttribute("aria-expanded", o); return; }
    if (k === "g") {
      if (st.goal === v) return;
      st.goal = v; st.auto = true; press("g-", v);
      const pg = $(".lp-page");
      pg.classList.add("swap");
      const apply = () => { sc().scrollTop = 0; paintPage(); paintFields(); pg.classList.remove("swap"); };
      if (reduce) apply(); else setTimeout(() => !signal.aborted && st.goal === v && apply(), 170);
      return;
    }
    if (k === "t") { st.dark = v === "dark"; press("t-", v); paintTheme(); return; }
    if (k === "a" && v) { st.acc = +v; press("a-", v); paintTheme(); return; }
    if (id === "ab") { st.ab = !st.ab; b.setAttribute("aria-checked", st.ab); paintAB(); sc().scrollTo({ top: 0 }); if (st.ab) closePanel(); return; }
    if (k === "use") { st.h[st.goal] = v === "A" ? G().h : G().hb; setHead(); paintFields(); done("titular"); return; }
    if (id === "movil") {
      st.phone = !st.phone; b.setAttribute("aria-pressed", st.phone);
      b.querySelector("span").textContent = st.phone ? "Ver a lo ancho" : "Ver en móvil";
      $(".lp-view").classList.toggle("phone", st.phone); sc().scrollTop = 0; closePanel();
      if (st.phone) done("movil");
      return;
    }
    if (id === "reset") { mount(); return; }
    if (id === "hero-cta") { done("cta"); goTo("form"); return; }
    if (k === "go") { goTo(v); return; }
    if (k === "d" || k === "h") { st.auto = false; st[k === "d" ? "day" : "slot"] = +v; booking(); return; }
    if (id === "book") { $(".lp-booked").textContent = `Hueco elegido: ${$(".lp-when").textContent}. Completa tus datos abajo.`; setTimeout(() => !signal.aborted && goTo("form"), reduce ? 0 : 900); return; }
    if (k === "les") { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"); const all = [...root.querySelectorAll(".lp-les")]; $(".lp-prog i").style.setProperty("--w", 25 + 6 * all.filter((x) => x.getAttribute("aria-pressed") === "true").length + "%"); return; }
    if (k === "bill") {
      st.yearly = v === "y"; press("bill-", v);
      root.querySelectorAll(".lp-price strong[data-m]").forEach((s) => {
        s.textContent = st.yearly ? Math.round(s.dataset.y / 12) : s.dataset.m;
        s.classList.remove("flip"); void s.offsetWidth; s.classList.add("flip");
        s.closest("article").querySelector(".lp-yr").textContent = st.yearly ? `${(+s.dataset.y).toLocaleString("es-ES")} € al año` : "Cobro cada mes";
      });
      return;
    }
    if (k === "faq") { b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"); return; }
    if (id === "again") { paintPage(); $(".lp-lead").classList.add("in"); goTo("form"); }
  });

  mount();

  /* la tarjeta de reserva se mueve sola hasta que el visitante la toca */
  if (!reduce) {
    let n = 0;
    const timer = setInterval(() => {
      if (!st.auto || st.goal !== "captar" || !$(".lp-when")) return;
      n++; st.slot = n % SLOTS.length; if (st.slot === 0) st.day = (st.day + 1) % DAYS.length; booking();
    }, 2200);
    signal.addEventListener("abort", () => clearInterval(timer));
  }
  /* brillo de borde que sigue al puntero */
  root.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".lp-feat,.lp-plan");
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }, { signal });
  signal.addEventListener("abort", () => io?.disconnect());
}

const css = `
#lab[data-dev="phone"] .desk:has(.lp){justify-self:stretch;width:auto;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:#0d0f14;box-shadow:none;overflow:hidden}
#lab .lp.lp.lp{
--acc:#5b43f0;--bg:#fbfbfd;--card:#fff;--ink:#0e1530;--text:#47506b;--mute:#6b7390;--line:rgba(20,30,70,.11);--soft:#f2f3f8;
--sh:0 1px 2px rgba(20,28,70,.06),0 8px 24px -12px rgba(20,28,70,.18),0 30px 60px -36px rgba(20,28,70,.35);
container:lpw/size;height:100%;margin:0;display:grid;grid-template-columns:minmax(0,1fr) 304px;overflow:hidden;
font:500 14px/1.5 "Inter Tight",system-ui,sans-serif;overflow-wrap:normal;text-align:left;color:var(--ink);-webkit-font-smoothing:antialiased;
*{box-sizing:border-box}
h1,h3,h4,p,ul,ol,fieldset,form{margin:0;padding:0}
h1,h3,h4{font-family:"Inter Tight",system-ui,sans-serif;color:var(--ink);text-wrap:balance}
ul,ol{list-style:none}
small{font-size:12px;font-weight:500}
svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;margin:0;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 14px/1.2 "Inter Tight",system-ui,sans-serif;box-shadow:none;cursor:pointer;text-decoration:none;transition:background .18s,border-color .18s,color .18s,transform .18s,box-shadow .25s}
button:hover:not(:disabled){background:var(--soft);border-color:color-mix(in srgb,var(--acc) 45%,var(--line));color:var(--ink)}
button:active:not(:disabled){transform:scale(.98)}
:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
input:not([type=checkbox]),textarea{width:100%;flex:none;min-height:42px;margin:0;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:500 16px/1.3 "Inter Tight",system-ui,sans-serif;resize:none}
input[aria-invalid=true]{border-color:#e0455a}
label{display:flex;flex-direction:column;align-items:stretch;gap:5px;min-height:0;margin:0;font-weight:600;font-size:13px;color:var(--text)}

&.dark{--bg:#08090d;--card:#101219;--ink:#f4f5fa;--text:#b3b8ca;--mute:#8a90a6;--line:rgba(255,255,255,.1);--soft:#171a24;--sh:0 1px 0 rgba(255,255,255,.05) inset,0 20px 50px -24px #000}

/* ---- vista previa ---- */
.lp-view{display:flex;flex-direction:column;min-width:0;min-height:0;background:#e9eaf0;transition:background .3s}
&.dark .lp-view{background:#14161d}
.lp-chrome{display:flex;align-items:center;gap:10px;padding:7px 10px;background:var(--card);border-bottom:1px solid var(--line);flex:none}
.lp-dots{display:flex;gap:5px}.lp-dots i{width:9px;height:9px;border-radius:50%;background:var(--line)}
.lp-url{display:flex;align-items:center;gap:6px;margin-right:auto;min-width:0;padding:4px 12px;border-radius:8px;background:var(--soft);color:var(--mute);font-size:12.5px;white-space:nowrap}
.lp-url svg{width:12px;height:12px}
.ux-tag{padding:1px 8px;border:1px solid var(--line);border-radius:99px;color:var(--mute);font-size:11px;font-weight:600}
.lp-chrome button{min-height:34px;padding:0 11px;font-size:13px}
.lp-chrome button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.lp-canvas{flex:1;min-height:0;display:flex;justify-content:center}
.lp-device{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column}
.lp-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;background:var(--bg);scrollbar-width:thin;transition:background .3s}
.lp-view.phone .lp-canvas{padding:14px;background:radial-gradient(70% 60% at 50% 40%,color-mix(in srgb,var(--acc) 22%,transparent),transparent)}
.lp-view.phone .lp-device{width:min(372px,100%);padding:9px;border-radius:44px;background:#0b0c10;box-shadow:0 0 0 1px #4a4d58,0 30px 60px -24px rgba(0,0,0,.6);animation:lp-pop .35s cubic-bezier(.2,.8,.2,1)}
.lp-view.phone .lp-device:before{content:"";position:absolute;z-index:6;top:15px;left:50%;width:84px;height:22px;margin-left:-42px;border-radius:20px;background:#0b0c10}
.lp-view.phone .lp-scroll{border-radius:35px;scrollbar-width:none;padding-top:30px}

/* ---- landing ---- */
.lp-page{container:lpp/inline-size;position:relative;background:var(--bg);color:var(--ink);transition:opacity .17s,transform .17s}
.lp-page.swap{opacity:0;transform:translateY(8px)}
.lp-nav{position:absolute;z-index:3;left:0;right:0;top:0;display:flex;align-items:center;gap:16px;padding:14px 5cqw}
.lp-logo{display:flex;align-items:center;gap:7px;margin-right:auto;font-weight:800;font-size:19px;letter-spacing:-.04em}
.lp-logo svg{width:24px;height:24px;stroke:var(--acc);stroke-width:2.4}
.lp-links{display:flex;gap:2px}
.lp-links button{min-height:34px;padding:0 10px;border-color:transparent;background:transparent;font-size:13px}
.lp-navcta{min-height:34px;border-radius:99px;font-size:13px;background:color-mix(in srgb,var(--card) 85%,transparent)}
.lp-hero{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:4cqw;align-items:center;min-height:500px;padding:84px 5cqw 44px;overflow:hidden}
.lp-bg{position:absolute;inset:0;z-index:-1;background:linear-gradient(200deg,color-mix(in srgb,var(--acc) 16%,var(--bg)),var(--bg) 55%)}
&.dark .lp-hero:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(var(--line) 1px,transparent 1px) 0 0/100% 56px,linear-gradient(90deg,var(--line) 1px,transparent 1px) 0 0/56px 100%;-webkit-mask:radial-gradient(70% 70% at 60% 30%,#000,transparent);mask:radial-gradient(70% 70% at 60% 30%,#000,transparent);opacity:.7}
.lp-pill{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border:1px solid var(--line);border-radius:99px;background:color-mix(in srgb,var(--card) 80%,transparent);font-size:12.5px;font-weight:600;color:var(--text)}
.lp-pill i{width:7px;height:7px;border-radius:50%;background:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 22%,transparent)}
.lp-h{margin:20px 0 16px;font-size:clamp(36px,6.6cqw,66px);font-weight:800;line-height:1;letter-spacing:-.045em;min-height:1em}
&.dark .lp-h{background:linear-gradient(180deg,#fff 40%,#a9aec4);-webkit-background-clip:text;background-clip:text;color:transparent;padding-bottom:4px}
.lp-sub{max-width:46ch;font-size:16.5px;line-height:1.55;color:var(--text)}
.lp-ctas{display:flex;flex-wrap:wrap;gap:10px;margin:26px 0 20px}
.lp-ctas button{min-height:46px;padding:0 20px;border-radius:99px;font-size:15px}
button.lp-primary{background:var(--acc);border-color:var(--acc);color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 8px 20px -8px var(--acc)}
button.lp-primary:hover:not(:disabled){background:color-mix(in srgb,var(--acc) 85%,#000);border-color:transparent;color:#fff;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 12px 26px -8px var(--acc)}
.lp-cta svg{transition:transform .2s}.lp-cta:hover svg{transform:translateX(3px)}
.lp-wide{width:100%}
.lp-fine{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--mute)}
.lp-fine svg{width:14px;height:14px}

/* tarjeta de producto */
.lp-stage{min-width:0;perspective:900px}
.lp-glass{max-width:360px;margin:0 auto;padding:18px;border:1px solid var(--line);border-radius:20px;background:color-mix(in srgb,var(--card) 93%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-shadow:var(--sh);animation:lp-float 7s ease-in-out infinite;position:relative}
.lp-glass:before,.lp-plan.hot:before{content:"";position:absolute;left:12%;right:12%;top:-1px;height:1px;background:linear-gradient(90deg,transparent,var(--acc),transparent)}
.lp-mh{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
.lp-mh b{font-size:16px;font-weight:700;letter-spacing:-.02em}
.lp-chip{display:inline-block;padding:2px 9px;border-radius:99px;background:color-mix(in srgb,var(--acc) 13%,transparent);color:color-mix(in srgb,var(--acc) 80%,var(--ink));font-size:11.5px;font-weight:700;white-space:nowrap}
.lp-days{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-bottom:8px}
.lp-days button{flex-direction:column;gap:0;min-height:52px;padding:0;font-size:16px}
.lp-days small{font-size:11px;opacity:.7}
.lp-slots{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:10px}
.lp-slots button{font-variant-numeric:tabular-nums}
.lp-days button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.lp-slots button[aria-pressed=true]{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card));color:var(--ink);box-shadow:0 0 0 1px var(--acc)}
.lp-booked{margin-top:8px;font-size:12.5px;color:var(--text)}.lp-booked:empty{display:none}
.lp-prog{height:6px;margin-bottom:8px;border-radius:9px;background:var(--soft);overflow:hidden}
.lp-prog i{display:block;width:var(--w);height:100%;background:var(--acc);transition:width .35s}
button.lp-les{display:flex;justify-content:flex-start;gap:10px;width:100%;min-height:44px;padding:0 4px;border:0;border-top:1px solid var(--line);border-radius:0;background:transparent;text-align:left;font-size:13.5px}
.lp-les i,.lp-list i{display:grid;place-items:center;width:20px;height:20px;flex:none;border-radius:50%;border:1.5px solid var(--line)}
.lp-les i svg,.lp-list i svg{width:12px;height:12px;stroke-width:3;opacity:0}
.lp-les[aria-pressed=true] i{background:var(--acc);border-color:var(--acc);color:#fff}
.lp-les[aria-pressed=true] i svg{opacity:1}
.lp-les span{flex:1}.lp-les small{color:var(--mute)}
.lp-mut{color:var(--mute);font-size:13px}
.lp-seats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0 12px}
.lp-seats i{display:grid;place-items:center;aspect-ratio:1;border:1px dashed color-mix(in srgb,var(--acc) 60%,transparent);border-radius:50%;color:var(--acc);animation:lp-seat 3.2s calc(var(--i)*.4s) infinite}
.lp-seats svg{width:22px;height:22px}
.lp-row2{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--text)}
.lp-row2 span{display:flex;align-items:center;gap:5px}
.lp-ping{display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px;border-radius:12px;background:var(--soft)}
.lp-ping>i{width:9px;height:9px;border-radius:50%;background:var(--acc);animation:lp-ping 1.8s infinite}
.lp-ping b,.lp-ping small{display:block}.lp-ping small{color:var(--mute)}

/* secciones */
.lp-sec{padding:48px 5cqw 0}
.lp-head{margin-bottom:28px;max-width:560px}
.lp-eye{display:block;margin-bottom:8px;color:color-mix(in srgb,var(--acc) 85%,var(--ink));font-size:13px;font-weight:700}
.lp-head h3,.lp-lead h3{font-size:clamp(26px,3.8cqw,38px);font-weight:800;line-height:1.08;letter-spacing:-.035em}
.lp-rv{opacity:0;transform:translateY(16px);transition:opacity .4s ease var(--d,0ms),transform .4s cubic-bezier(.2,.8,.2,1) var(--d,0ms),border-color .2s}
.lp-rv.in{opacity:1;transform:none}
.lp-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.lp-steps li{position:relative;padding-top:20px;border-top:1px solid var(--line)}
.lp-steps li:before{content:"";position:absolute;left:0;top:-1px;width:44px;height:2px;background:var(--acc)}
.lp-steps span{display:block;margin-bottom:10px;font-size:13px;font-weight:700;color:var(--mute)}
.lp-steps b{display:block;font-size:18px;letter-spacing:-.02em;margin-bottom:4px}
.lp-steps p,.lp-feat p,.lp-syl p{color:var(--text);font-size:14px}
.lp-feats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.lp-feat,.lp-plan{position:relative;border:1px solid var(--line);border-radius:18px;background:var(--card);box-shadow:var(--sh)}
.lp-feat:after,.lp-plan:after{content:"";position:absolute;inset:-1px;padding:1px;border-radius:inherit;pointer-events:none;background:radial-gradient(220px circle at var(--mx,-300px) var(--my,-300px),var(--acc),transparent 70%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.lp-feat{padding:12px 16px 18px}
.lp-feat h4{margin:14px 0 4px;font-size:17px;letter-spacing:-.02em}
.lp-ui{display:flex;flex-direction:column;justify-content:center;gap:7px;height:150px;padding:12px;border-radius:12px;background:var(--soft);overflow:hidden}
.lp-week{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;text-align:center;color:var(--mute)}
.lp-week div{display:flex;flex-direction:column;gap:5px}
.lp-week i{height:28px;border-radius:6px;background:var(--card);border:1px solid var(--line)}
.lp-week i.on{animation:lp-cell 4s calc(var(--i)*.22s) infinite}
.lp-msg{width:fit-content;max-width:92%;padding:7px 11px;border-radius:12px 12px 12px 3px;background:var(--card);border:1px solid var(--line);font-size:12.5px;line-height:1.35;animation:lp-msg 6s infinite both}
.lp-msg.m2{align-self:flex-end;border-radius:12px 12px 3px 12px;background:var(--acc);border-color:var(--acc);color:#fff;animation-delay:1s}
.lp-msg.m3{display:flex;align-items:center;gap:5px;align-self:center;border-radius:99px;font-size:11.5px;color:var(--mute);animation-delay:2s}
.lp-feat .lp-ui:has(.lp-ring){flex-direction:row;align-items:center;justify-content:space-around}
.lp-ring{position:relative;display:grid;place-items:center;width:86px;height:86px}
.lp-ring svg{position:absolute;width:100%;height:100%;transform:rotate(-90deg);stroke-width:4}
.lp-ring circle{stroke:var(--line)}
.lp-ring .v{stroke:var(--acc);stroke-dasharray:113;animation:lp-ring 4s ease-in-out infinite}
.lp-ring b{font-size:20px;letter-spacing:-.03em}
.lp-ui li{display:flex;align-items:center;gap:7px;padding:4px 0;font-size:12.5px}
.lp-ui li svg{color:var(--acc);stroke-width:3;animation:lp-tick 4s calc(var(--i)*.5s) infinite both}
.lp-syl{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;border:1px solid var(--line);border-radius:18px;background:var(--line);overflow:hidden}
.lp-syl li{padding:18px;background:var(--card)}
.lp-syl small{color:var(--mute)}.lp-syl b{display:block;margin:28px 0 4px;font-size:17px}
.lp-bill{display:inline-flex;flex-wrap:wrap;gap:3px;margin-bottom:18px;padding:3px;border:1px solid var(--line);border-radius:99px;background:var(--soft)}
.lp-bill button{min-height:36px;border:0;border-radius:99px;background:transparent}
.lp-bill button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}
.lp-bill em{font-style:normal;font-size:11.5px;color:color-mix(in srgb,var(--acc) 85%,var(--ink))}
.lp-plans{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:700px}
.lp-plan{display:flex;flex-direction:column;padding:22px}
.lp-plan.hot{border-color:color-mix(in srgb,var(--acc) 55%,transparent);box-shadow:0 24px 50px -30px var(--acc),var(--sh)}
.lp-plan>.lp-chip{position:absolute;right:16px;top:18px}
.lp-plan h4{font-size:18px}
.lp-price{display:flex;align-items:baseline;gap:5px;margin-top:16px;color:var(--mute)}
.lp-price strong{display:inline-block;font-size:48px;font-weight:800;line-height:1;letter-spacing:-.05em;color:var(--ink);font-variant-numeric:tabular-nums}
.lp-price strong.flip{animation:lp-flip .3s}
.lp-yr{color:var(--mute)}
.lp-plan ul{flex:1;margin:16px 0;padding-top:14px;border-top:1px solid var(--line)}
.lp-plan li{display:flex;gap:8px;align-items:center;padding:4px 0;font-size:13.5px;color:var(--text)}
.lp-plan li svg{color:var(--acc);stroke-width:2.6}
.lp-faq{max-width:700px;border-top:1px solid var(--line)}
.lp-faq>div{border-bottom:1px solid var(--line)}
.lp-faq button{display:flex;justify-content:space-between;width:100%;min-height:56px;padding:8px 4px;border:0;border-radius:0;background:transparent;text-align:left;font-size:16px}
.lp-faq button svg{transition:transform .25s}
.lp-faq button[aria-expanded=true] svg{transform:rotate(45deg)}
.lp-ans{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows .25s,visibility .25s}
.lp-ans p{overflow:hidden;color:var(--text)}
[aria-expanded=true]+.lp-ans{grid-template-rows:1fr;visibility:visible}
[aria-expanded=true]+.lp-ans p{padding-bottom:16px}
.lp-lead{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center;padding:32px;border:1px solid var(--line);border-radius:24px;background:radial-gradient(120% 140% at 0 0,color-mix(in srgb,var(--acc) 18%,var(--card)),var(--card) 60%);box-shadow:var(--sh)}
.lp-lead p{margin-top:10px;color:var(--text)}
.lp-lead .lp-fine{margin-top:18px;color:var(--mute)}
.lp-form{display:flex;flex-direction:column;gap:11px}
.lp-check{flex-direction:row;align-items:center;gap:9px;font-weight:500;cursor:pointer}
.lp-check input{width:19px;height:19px;flex:none;margin:0;accent-color:var(--acc)}
.lp-err{color:#d63950;font-size:12.5px;font-weight:600}&.dark .lp-err{color:#ff8a9a}.lp-err:empty{display:none}
.lp-form .lp-primary{min-height:46px}
.lp-ok{display:flex;flex-direction:column;align-items:center;gap:8px;padding:22px 12px;text-align:center;border:1px solid var(--line);border-radius:16px;background:var(--card);animation:lp-pop .35s}
.lp-ok i{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#12945f;color:#fff}
.lp-ok i svg{width:24px;height:24px;stroke-width:3}
.lp-ok h4{font-size:20px}.lp-ok p{margin:0 0 6px}
.lp-foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-top:64px;padding:22px 5cqw;border-top:1px solid var(--line);color:var(--mute);font-size:12.5px}

/* A/B */
.lp-ab{position:relative;z-index:4;padding:66px 5cqw 4px;animation:lp-pop .3s}
.lp-ab>p{margin-bottom:12px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--soft);font-size:12.5px;color:var(--text)}
.lp-ab>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.lp-ab article{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--card);transition:border-color .2s,box-shadow .2s}
.lp-ab article.sel{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}
.lp-ab h4{flex:1;font-size:clamp(17px,3cqw,28px);font-weight:800;line-height:1.08;letter-spacing:-.03em}
.lp-fake{padding:6px 12px;border-radius:99px;background:var(--acc);color:#fff;font-size:12px;font-weight:700}
.lp-ab article button{width:100%}

/* ---- panel ---- */
.lp-panel{min-height:0;display:flex;flex-direction:column;background:var(--card);border-left:1px solid var(--line)}
.lp-toggle{display:none}
.lp-pbody{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:15px;padding:16px;scrollbar-width:thin}
.lp-pbody>*{flex:none}
fieldset{border:0;min-width:0}
legend{margin-bottom:6px;padding:0;font-size:13px;font-weight:600;color:var(--text)}
.lp-ready{--p:0;display:grid;grid-template-columns:48px 1fr;align-items:center;gap:12px;position:relative}
.lp-ready svg{width:48px;height:48px;transform:rotate(-90deg);stroke-width:4}
.lp-ready circle{stroke:var(--line)}
.lp-ready .v{stroke:var(--acc);stroke-dasharray:119.4;stroke-dashoffset:calc(119.4*(1 - var(--p)));transition:stroke-dashoffset .4s,stroke .3s}
.lp-ready .lp-num{position:absolute;left:0;width:48px;text-align:center;font-size:12.5px}
.lp-ready strong{display:block;font-size:16px;letter-spacing:-.02em}
.lp-ready small{color:var(--mute)}
.lp-ready.done .v{stroke:#12945f}.lp-ready.done strong{color:#12945f}&.dark .lp-ready.done strong{color:#4fd69c}
.lp-list{display:grid;gap:7px;padding:11px;border:1px solid var(--line);border-radius:12px}
.lp-list li{display:flex;gap:9px;align-items:flex-start}
.lp-list b{display:block;font-size:13px;line-height:1.3}
.lp-list small{display:block;font-size:11.5px;color:var(--mute);line-height:1.35}
.lp-list i{width:18px;height:18px;margin-top:1px;transition:background .25s}
.lp-list li.ok i{background:#12945f;border-color:#12945f;color:#fff;animation:lp-pop .3s}
.lp-list li.ok i svg{opacity:1}
.lp-list li.ok small{display:none}
.lp-goals{display:grid;gap:5px}
.lp-goals button{justify-content:flex-start;min-height:38px}
.lp-goals button[aria-pressed=true],.lp-themes button[aria-pressed=true]{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 12%,var(--card));color:var(--ink);box-shadow:0 0 0 1px var(--acc)}
.lp-themes{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.lp-themes i{width:16px;height:16px;border-radius:5px;border:1px solid #8b90a3}
.lp-themes i.l{background:#fff}.lp-themes i.d{background:#0a0b10}
.lp-sw{display:flex;gap:6px}
.lp-sw button{width:36px;height:36px;min-height:0;padding:0;border-radius:50%;border:3px solid var(--card);background:var(--c)}
.lp-sw button:hover:not(:disabled){background:var(--c)}
.lp-sw button[aria-pressed=true]{background:var(--c);box-shadow:0 0 0 2px var(--c)}
button.lp-abbtn{justify-content:space-between;gap:10px;min-height:54px;padding:8px 12px;text-align:left}
button.lp-abbtn[role=switch] b,button.lp-abbtn[role=switch] small{display:block}
.lp-abbtn small{color:var(--mute);font-size:11.5px}
.lp-abbtn i{position:relative;width:36px;height:21px;flex:none;border-radius:99px;background:var(--line);transition:background .2s}
.lp-abbtn i:after{content:"";position:absolute;left:2px;top:2px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.lp-abbtn[aria-checked=true] i{background:var(--acc)}
.lp-abbtn[aria-checked=true] i:after{transform:translateX(15px)}
button.lp-reset{border-color:transparent;background:transparent;color:var(--mute);font-size:13px}

@container lpp (max-width:700px){
  .lp-links{display:none}
  .lp-nav{padding:12px 18px}
  .lp-hero{grid-template-columns:minmax(0,1fr);gap:40px;min-height:0;padding:80px 18px 40px}
  .lp-h{font-size:clamp(34px,11cqw,52px)}
  .lp-sub{font-size:15.5px}
  .lp-ctas button{flex:1 1 auto}
  .lp-sec{padding:48px 18px 0}
  .lp-steps,.lp-feats,.lp-plans,.lp-syl{grid-template-columns:minmax(0,1fr)}
  .lp-syl b{margin-top:6px}
  .lp-lead{grid-template-columns:minmax(0,1fr);gap:20px;padding:20px}
  .lp-ab{padding:64px 14px 0}
  .lp-ab h4{font-size:17px}
  .lp-foot{padding:20px 18px;margin-top:48px}
}
/* en móvil el panel pasa abajo y se despliega */
@container lpw (max-width:759px){
  .lp-view{grid-column:1/-1;grid-row:1;height:calc(100cqh - 57px)}
  .lp-panel{position:absolute;left:0;right:0;bottom:0;z-index:8;max-height:72%;border-left:0;border-top:1px solid var(--line);border-radius:18px 18px 0 0;box-shadow:0 -14px 36px -18px rgba(0,0,0,.4)}
  .lp-toggle{display:flex;flex:none;width:100%;min-height:56px;border:0;border-radius:18px 18px 0 0;background:transparent;font-size:15px}
  .lp-toggle em{margin-left:auto;padding:2px 10px;border-radius:99px;background:color-mix(in srgb,var(--acc) 15%,transparent);font-style:normal;font-size:12.5px}
  .lp-pbody{display:none;border-top:1px solid var(--line)}
  .lp-panel.open .lp-pbody{display:flex}
  .lp-dots{display:none}
  .lp-view.phone .lp-canvas{padding:8px}
}
}
#lab .lp.lp.lp{position:relative}
#lab[data-dev] .lp.lp.lp .lp-bg canvas{position:absolute!important;inset:0;width:100%!important;height:100%!important;margin:0;border-radius:0;background:transparent!important;box-shadow:none!important;pointer-events:none;cursor:auto}
@keyframes lp-float{50%{transform:translateY(-7px)}}
@keyframes lp-pop{from{opacity:0;transform:scale(.96)}}
@keyframes lp-flip{from{opacity:0;transform:translateY(10px)}}
@keyframes lp-seat{0%,100%{background:transparent}45%,70%{background:color-mix(in srgb,currentColor 14%,transparent)}}
@keyframes lp-ping{0%{box-shadow:0 0 0 0 color-mix(in srgb,currentColor 35%,transparent)}100%{box-shadow:0 0 0 12px transparent}}
@keyframes lp-cell{0%,12%{background:var(--card)}30%,80%{background:var(--acc);border-color:var(--acc)}100%{background:var(--card)}}
@keyframes lp-msg{0%{opacity:0;transform:translateY(8px)}8%,85%{opacity:1;transform:none}100%{opacity:0}}
@keyframes lp-ring{0%{stroke-dashoffset:113}45%,85%{stroke-dashoffset:28}100%{stroke-dashoffset:113}}
@keyframes lp-tick{0%,8%{opacity:.15}20%,85%{opacity:1}100%{opacity:.15}}
@media (prefers-reduced-motion:reduce){#lab .lp.lp.lp *,#lab .lp.lp.lp *:before{animation:none!important;transition:none!important}}
`;
