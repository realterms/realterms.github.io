/* Respuesta automática de mensajes: bandeja del negocio + chat que contesta solo y reserva cita. Guion sin API.
   Estilos y estructura de componentes: chatscope chat-ui-kit-styles 1.4.0 © 2020 chatscope.io, licencia MIT
   (vendor/chatscope/LICENSE, https://github.com/chatscope/chat-ui-kit-styles). Marcado, colores y flujo propios. */
const BIZ = "Peluquería Subtono";
const CHATS = [
  { id: "lucia", n: "Lucía M.", via: "Instagram", t: "23:47", c: "#e07a5f", first: "Hola!! hacéis mechas? cuánto más o menos?", reply: "¡Hola, Lucía! Sí 😊 Mechas desde 45 € y balayage desde 70 € (precios de ejemplo). ¿Te busco hueco esta semana?", chips: ["cita", "donde", "horario"] },
  { id: "javi", n: "Javi R.", via: "WhatsApp", t: "02:20", c: "#3d5a80", first: "Buenas, mañana abrís? necesito un corte urgente", reply: "¡Buenas, Javi! Mañana abrimos de 9:30 a 20:00. Corte con lavado: 18 € (ejemplo). ¿Te reservo a primera hora?", chips: ["cita", "precio", "donde"] },
  { id: "marta", n: "Marta G.", via: "Web", t: "07:05", c: "#81b29a", first: "¿Tenéis algo para pelo muy rizado? No sé qué pedir", reply: "¡Hola, Marta! Tenemos corte en seco para rizos (35 €, ejemplo). En 45 min te asesoramos y te lo cortamos. ¿Quieres cita?", chips: ["cita", "precio", "horario"] },
];
const ASK = { cita: "Vale, quiero cita", precio: "¿Y cuánto cuesta?", donde: "¿Dónde estáis?", horario: "¿Qué horario tenéis?" };
const ANS = {
  precio: "Corte 18 € · color desde 35 € · mechas desde 45 € (precios de ejemplo). ¿Te reservo?",
  donde: "En la calle Feria 21, Sevilla (dirección de ejemplo), a 2 min de la Alameda. ¿Te busco hueco?",
  horario: "De martes a sábado, de 9:30 a 20:00. Los sábados hasta las 14:00. ¿Quieres que te reserve?",
};
const SLOTS = ["Hoy 18:30", "Mañana 10:00", "Jue 17:15", "Sáb 12:00"];
const css = `
.rs{--ink:#18171a;--bg:#eef0ec;--line:#dfe2dc;--acc:#ffd60a;display:grid;grid-template-columns:330px 1fr;grid-template-rows:minmax(0,1fr);background:var(--bg);color:var(--ink);font-family:"Inter Tight",system-ui,sans-serif;overflow:hidden;overflow-wrap:normal}
.rs .cs-main-container{border:0;display:contents}
.rs .side{background:#fff;border-right:1px solid var(--line);display:flex;flex-direction:column;min-height:0;overflow-y:auto}
.rs .side h4{font:800 20px/1.1 "Inter Tight";letter-spacing:-.02em;padding:18px 18px 4px}
.rs .side>p{font-size:13px;color:#666;padding:0 18px 10px}
.rs .cs-conversation-list{background:transparent;height:auto}
#lab .rs .cs-conversation{width:100%;min-height:0;border:0;border-radius:0;box-shadow:none;background:transparent;text-align:left;padding:12px 18px;font:inherit!important;color:inherit;display:flex;align-items:center}
#lab .rs .cs-conversation:hover{background:#f5f6f3}
#lab .rs .cs-conversation--active{background:#f1f2ee;box-shadow:inset 3px 0 0 var(--ink)}
.rs .cs-conversation__content{margin:0 0 0 12px;flex:1;min-width:0}
.rs .cs-conversation__name{font-weight:800;font-size:15px;color:var(--ink)}
.rs .cs-conversation__info{font-size:13px;color:#666;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rs .cs-conversation__last-activity-time{font-size:12px;color:#888;margin:0 0 0 8px;align-self:flex-start}
.rs .cs-conversation__unread{position:static;align-self:center;margin-left:8px;background:var(--ink);color:#fff;border-radius:999px;padding:2px 7px;font:800 11px "Inter Tight"}
.rs .via{display:inline-block;font-size:11px;font-weight:700;padding:1px 6px;border-radius:6px;background:#f1f2ee;color:#444;margin-right:5px}
.rs .ok-tag{background:#d9f2d0;color:#245c18}
.rs .cs-avatar{width:42px;height:42px;min-width:42px;border-radius:50%;display:grid;place-items:center;color:#fff;font:800 16px "Inter Tight"}
.rs .lead{margin:auto 14px 14px;padding:14px;border-radius:16px;background:var(--bg);font-size:13.5px}
.rs .lead b{display:block;font-size:12px;color:#666;font-weight:700;margin-bottom:6px}
.rs .lead dl{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;margin:0}
.rs .lead dt{color:#666}.rs .lead dd{margin:0;font-weight:700;text-align:right;background:transparent;color:var(--ink);border-radius:4px;padding:0 4px}
.rs .cs-message__content-wrapper{max-width:none;width:100%}
.rs .lead .hl{animation:rshl 1.2s ease-out}
@keyframes rshl{0%{background:#ffe766}100%{background:transparent}}
.rs .cs-chat-container{display:flex;flex-direction:column;min-height:0;min-width:0;background:var(--bg)}
.rs .cs-conversation-header{background:#fff;border-bottom:1px solid var(--line);padding:10px 14px;display:flex;align-items:center;gap:10px}
.rs .cs-conversation-header__content{margin:0;flex:1;min-width:0}
.rs .cs-conversation-header__user-name{font:800 16px "Inter Tight";color:var(--ink);background:transparent}
.rs .cs-conversation-header__info{font-size:12.5px;color:#2e7d32;background:transparent}
#lab .rs .inbox{display:none;min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:#fff;color:var(--ink);font:700 13px "Inter Tight"!important;box-shadow:none}
.rs .cs-message-list{flex:1;min-height:0;background:transparent;position:relative}
.rs .cs-message-list__scroll-wrapper{position:absolute;inset:0;overflow-y:auto;padding:16px 14px 8px;scroll-behavior:smooth}
.rs .cs-message-separator{color:#777;font-size:12px;background:transparent;margin:6px 0 12px}
.rs .cs-message-separator::before,.rs .cs-message-separator::after{background-color:#cfd3cc}
.rs .cs-message{margin:0 0 6px;animation:rsin .32s cubic-bezier(.2,.8,.2,1)}
@keyframes rsin{from{opacity:0;transform:translateY(8px)}}
.rs .cs-message__content{font:500 15px/1.4 "Inter Tight";max-width:min(78%,440px);display:inline-block;border-radius:18px!important;padding:9px 13px;white-space:normal}
.rs .cs-message--incoming .cs-message__content{background:#fff;color:var(--ink);border-bottom-left-radius:6px!important}
.rs .cs-message--outgoing .cs-message__content-wrapper{text-align:right}
.rs .cs-message--outgoing .cs-message__content{background:var(--ink);color:#fff;border-bottom-right-radius:6px!important;text-align:left}
.rs .cs-message__footer{font-size:11px;color:#888;margin-top:2px}
.rs .cs-message--outgoing .cs-message__footer{justify-content:flex-end}
.rs .cs-typing-indicator{background:transparent;padding:2px 2px 8px;font-size:13px;color:#666}
.rs .cs-typing-indicator__dot{background-color:#777}
.rs .auto{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#7a6400;margin-left:6px}
.rs .qr{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;padding:6px 14px 4px}
#lab .rs .qr button{min-height:42px;padding:0 15px;border-radius:999px;border:1.5px solid var(--ink);background:#fff;color:var(--ink);font:700 14px "Inter Tight"!important;box-shadow:none}
#lab .rs .qr button.slot{background:var(--acc);border-color:var(--acc)}
.rs .cs-message-input{display:flex;align-items:center;gap:8px;margin:6px 12px 12px;padding:6px 6px 6px 16px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:14px;color:#999}
.rs .cs-message-input span{flex:1}
.rs .cs-message-input i{width:36px;height:36px;border-radius:50%;background:var(--ink);display:grid;place-items:center}
.rs .cs-message-input svg{width:16px;height:16px;fill:#fff}
.rs .owner{position:absolute;left:50%;top:14px;transform:translate(-50%,-140%);z-index:5;width:min(92%,380px);display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;background:rgba(24,23,26,.94);color:#fff;font-size:13px;box-shadow:0 14px 30px rgba(0,0,0,.25);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.rs .owner.on{transform:translate(-50%,0)}
.rs .owner em{font-style:normal;font-weight:800;display:block}
.rs .owner .dot{width:30px;height:30px;border-radius:9px;background:var(--acc);flex:none;display:grid;place-items:center;color:#111;font-weight:900}
@media (max-width:760px){
  .rs{grid-template-columns:1fr}
  .rs .side{position:absolute;inset:0;z-index:4;transform:translateX(-100%);transition:transform .35s cubic-bezier(.2,.8,.2,1)}
  .rs.inb .side{transform:none}
  #lab .rs .inbox{display:block}
}
`;
const av = (c) => `<div class="cs-avatar" style="background:${c.c}" aria-hidden="true">${c.n[0]}</div>`;
const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20l18-8L3 4v6l12 2-12 2z"/></svg>';
export default async function ({ root, show, $, on, later, signal }) {
  if (!document.querySelector('link[href$="chatscope/styles.min.css"]')) {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "vendor/chatscope/styles.min.css";
    await new Promise((ok) => { l.onload = l.onerror = ok; document.head.prepend(l); });
  }
  const st = { cur: null, done: {}, lead: {} };
  show(`<style>${css}</style><div class="app rs"><div class="cs-main-container">
  <aside class="side cs-sidebar cs-sidebar--left">
    <h4>Bandeja de ${BIZ}</h4><p>Mensajes que llegaron con el local cerrado. Toca uno y mira cómo se contestó solo.</p>
    <div class="cs-conversation-list" role="list">${CHATS.map((c) => `<button class="cs-conversation" data-do="c-${c.id}" role="listitem">${av(c)}<div class="cs-conversation__content"><div class="cs-conversation__name">${c.n}</div><div class="cs-conversation__info"><span class="via">${c.via}</span>${c.first}</div></div><div class="cs-conversation__last-activity-time">${c.t}</div><span class="cs-conversation__unread">1</span></button>`).join("")}</div>
    <div class="lead" aria-live="polite"><b>Ficha que te llega a ti</b><dl class="ld"></dl></div>
  </aside>
  <section class="cs-chat-container">
    <div class="owner" role="status"><span class="dot">!</span><div><em>Nueva cita en tu agenda</em><span class="ow"></span></div></div>
    <div class="cs-conversation-header"><button class="inbox" data-do="inbox">Bandeja</button><div class="cs-conversation-header__content"><div class="cs-conversation-header__user-name hn"></div><div class="cs-conversation-header__info">Respuesta automática activada</div></div></div>
    <div class="cs-message-list"><div class="cs-message-list__scroll-wrapper ml" aria-live="polite"></div></div>
    <div class="qr"></div>
    <div class="cs-message-input" aria-hidden="true"><span>Escribe un mensaje…</span><i>${SEND}</i></div>
  </section></div></div>`);
  const app = $(".rs"), ml = $(".ml"), qr = $(".qr"), lab = root.closest("#lab");
  lab?.classList.add("wide"); signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  const scroll = () => (ml.scrollTop = ml.scrollHeight);
  const msg = (dir, html, foot) => { ml.insertAdjacentHTML("beforeend", `<div class="cs-message cs-message--${dir} cs-message--single"><div class="cs-message__content-wrapper"><div class="cs-message__content">${html}</div>${foot ? `<div class="cs-message__footer">${foot}</div>` : ""}</div></div>`); scroll(); };
  let run = 0;
  const typing = (ms) => new Promise((ok) => { const r = run; ml.insertAdjacentHTML("beforeend", `<div class="cs-typing-indicator"><div class="cs-typing-indicator__indicator"><div class="cs-typing-indicator__dot"></div><div class="cs-typing-indicator__dot"></div><div class="cs-typing-indicator__dot"></div></div><div class="cs-typing-indicator__text">${BIZ} está escribiendo</div></div>`); scroll(); later(() => { ml.querySelector(".cs-typing-indicator")?.remove(); ok(r === run); }, ms); });
  const bot = async (text, t) => { qr.innerHTML = ""; if (await typing(900)) msg("outgoing", text, `${t} <span class="auto">⚡ automática</span>`); };
  const chips = (keys) => (qr.innerHTML = keys.map((k) => `<button data-do="a-${k}">${ASK[k]}</button>`).join(""));
  function lead(c, upd) {
    st.lead[c.id] = { ...(st.lead[c.id] || { Cliente: c.n, Canal: c.via, Llegó: c.t, Estado: "Respondido" }), ...upd };
    $(".ld").innerHTML = Object.entries(st.lead[c.id]).map(([k, v]) => `<dt>${k}</dt><dd class="${upd && k in upd ? "hl" : ""}">${v}</dd>`).join("");
  }
  async function open(id) {
    const c = CHATS.find((x) => x.id === id); st.cur = c; run++;
    app.classList.remove("inb");
    root.querySelectorAll(".cs-conversation").forEach((b) => b.classList.toggle("cs-conversation--active", b.dataset.do === "c-" + id));
    root.querySelector(`[data-do="c-${id}"] .cs-conversation__unread`)?.remove();
    $(".hn").textContent = `${c.n} · ${c.via}`;
    ml.innerHTML = `<div class="cs-message-separator">Hoy · local cerrado</div>`; qr.innerHTML = "";
    msg("incoming", c.first, c.t); lead(c);
    if (st.done[id]) { msg("outgoing", c.reply, `${c.t} <span class="auto">⚡ automática</span>`); msg("outgoing", st.done[id], `${c.t} <span class="auto">⚡ automática</span>`); return; }
    await bot(c.reply, c.t);
    if (st.cur === c) chips(c.chips);
  }
  on(async (id, b) => {
    if (id === "inbox") app.classList.toggle("inb");
    else if (id.startsWith("c-")) open(id.slice(2));
    else if (id.startsWith("a-")) {
      const k = id.slice(2), c = st.cur; msg("incoming", ASK[k], c.t);
      if (k === "cita") { await bot("¡Genial! Estos huecos están libres:", c.t); if (st.cur === c) qr.innerHTML = SLOTS.map((s, i) => `<button class="slot" data-do="s-${i}">${s}</button>`).join(""); lead(c, { Quiere: "Cita" }); }
      else { await bot(ANS[k], c.t); if (st.cur === c) chips(["cita", ...c.chips.filter((x) => x !== k && x !== "cita")].slice(0, 2)); }
    } else if (id.startsWith("s-")) {
      const c = st.cur, s = SLOTS[+id[2]]; msg("incoming", s, c.t);
      const t = `Reservado ✅ ${s} a nombre de ${c.n.split(" ")[0]}. Te mando un recordatorio la víspera. ¡Hasta pronto!`;
      await bot(t, c.t); if (st.cur !== c) return;
      st.done[c.id] = t; lead(c, { Cita: s, Estado: "Cita reservada" });
      const conv = root.querySelector(`[data-do="c-${c.id}"] .cs-conversation__info`); conv.innerHTML = `<span class="via ok-tag">Cita</span>${s}`;
      $(".ow").textContent = `${c.n} · ${s} · sin que tocaras el móvil`; $(".owner").classList.add("on"); later(() => $(".owner")?.classList.remove("on"), 3200);
    }
  });
  open("javi");
  app.dataset.ready = "true";
}
