let styles, active;
export async function openDemo(card, button) {
  if (active) return;
  const key = card.querySelector("strong").textContent;
  const d = document.createElement("dialog");
  active = d;
  d.id = "lab";
  d.setAttribute("aria-labelledby", "lab-title");
  d.innerHTML = `<div class="bar"><div><h2 id="lab-title">${{ RESPUESTA: "Respuesta automática", GOOGLE: "Búsqueda local" }[key] || card.querySelector("h3").textContent}</h2><small>Demo · negocio ficticio · Ejemplo</small></div><button autofocus aria-label="Cerrar demo"><svg aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><div class="desk" tabindex="-1">Cargando…</div><div class="bar end"><small>Copiar <strong>${key}</strong> y abrir el chat</small><a class="btn" href="${card.querySelector(".dm").href}">Quiero algo así</a></div>`;
  const root = d.querySelector(".desk"),
    bar = d.firstChild,
    controller = new AbortController(),
    signal = controller.signal;
  document.body.append(d);
  if (matchMedia("(max-width:600px)").matches) {
    // Móvil: la barra «Quiero algo así» se recoge al bajar, vuelve al subir y se aparta con el teclado.
    let hold = 0;
    const last = new WeakMap(), field = "input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select,[contenteditable]";
    d.addEventListener("scroll", (e) => {
      const t = e.target; if (!(t instanceof Element)) return;
      const y = t.scrollTop, p = last.get(t) ?? 0; last.set(t, y);
      // Tras recoger o mostrar la barra el alto útil cambia y el navegador reajusta el scroll: se ignora un momento para no rebotar.
      if (Math.abs(y - p) > 6 && performance.now() > hold) {
        const off = y > p && y > 48;
        if (off !== d.classList.contains("endoff")) { d.classList.toggle("endoff", off); hold = performance.now() + 350; }
      }
    }, { capture: true, passive: true, signal });
    d.addEventListener("focusin", (e) => { if (e.target.matches?.(field)) d.classList.add("kbd"); }, { signal });
    d.addEventListener("focusout", () => setTimeout(() => { if (!document.activeElement?.matches?.(field)) d.classList.remove("kbd"); }, 60), { signal });
  }
  d.onclose = () => {
    controller.abort();
    d.remove();
    active = null;
    button.focus({ preventScroll: true });
  };
  bar.querySelector("button").onclick = () => d.close();
  let start;
  bar.onpointerdown = (e) => {
    if (!e.target.closest("button")) {
      start = e.clientY;
      bar.setPointerCapture(e.pointerId);
    }
  };
  bar.onpointerup = (e) => {
    if (bar.hasPointerCapture(e.pointerId) && e.clientY - start > 70) d.close();
  };
  d.querySelector("a").onclick = (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      d.close();
      card.querySelector(".dm").click();
    }
  };
  d.onkeydown = (e) => {
    if (e.key !== "Tab") return;
    const first = bar.querySelector("button"),
      last = d.querySelector("a");
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  d.style.visibility = "hidden";
  d.showModal();
  const $ = (s) => root.querySelector(s);
  function show(html, target = root) {
    const focused = root.contains(document.activeElement),
      id = document.activeElement.dataset?.do;
    target.innerHTML = html;
    if (focused)
      (
        [...root.querySelectorAll("[data-do]")].find(
          (b) => b.dataset.do === id && !b.disabled,
        ) || target
      ).focus({ preventScroll: true });
  }
  function on(fn) {
    root.onclick = (e) => {
      const b = e.target.closest("[data-do]");
      if (b) fn(b.dataset.do, b);
    };
  }
  function later(fn, ms) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) fn();
    else {
      const t = setTimeout(fn, ms);
      signal.addEventListener("abort", () => clearTimeout(t), { once: true });
    }
  }
  try {
    styles ??= new Promise((resolve, reject) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = new URL("lab.css", import.meta.url);
      l.onload = resolve;
      l.onerror = reject;
      document.head.append(l);
    });
    await styles;
    if (signal.aborted) return;
    d.style.visibility = "";
    d.querySelector("button").focus();
    const dev = { PISO: "app", TIENDA: "app", RESPUESTA: "app", CITAS: "app", CARTA: "app", PRESUPUESTO: "app", LANDING: "app", TELEFONO: "phone", WEB: "app", CRM: "laptop", DATOS: "laptop", AUTO: "laptop", AGENDA: "laptop", GOOGLE: "laptop" }[key];
    if (dev) d.dataset.dev = dev;
    // Las demos premium traen su propia confirmación; el confeti común solo para las demás.
    if (!["CITAS", "LANDING", "TIENDA", "WEB", "PRESUPUESTO", "CARTA"].includes(key)) celebrate(root, signal);
    const mod = await import("./" + key + ".js");
    if (!signal.aborted)
      await mod.default({ root, $, show, on, later, signal });
  } catch (err) {
    if (!signal.aborted) {
      d.style.visibility = "";
      styles = null;
      show(
        '<p role="alert">No se ha podido abrir el ejemplo. Comprueba tu conexión, cierra la demo y vuelve a intentarlo.</p>',
      );
    }
  }
}
export const btn = (id, label, state) =>
  `<button data-do="${id}" ${state === "off" ? "disabled" : typeof state === "boolean" ? 'aria-pressed="' + state + '"' : state === "main" ? 'class="primary"' : ""}>${label}</button>`;
export const group = (id, labels, index) =>
  `<div class="line">${labels.map((v, i) => btn(id + i, v, i === index)).join("")}</div>`;
export const money = (n) => n.toLocaleString("es-ES") + " €";
export const picture = (src, alt) =>
  `<img class="shot" src="img/${src}.webp" width="520" height="270" alt="${alt}">`;

// Confirmación común: check animado y confeti sutil cuando aparece un texto de confirmación nuevo.
const OK = /confirmad|recibido|firmado|reservada|apuntad|enviad[oa]|listo ✅/i;
function celebrate(root, signal) {
  let seen = 0;
  const mo = new MutationObserver(() => {
    const n = (root.textContent.match(new RegExp(OK.source, "gi")) || []).length;
    if (n > seen) { seen = n; pop(root); } else seen = Math.min(seen, n);
  });
  mo.observe(root, { childList: true, subtree: true, characterData: true });
  signal.addEventListener("abort", () => mo.disconnect(), { once: true });
}
function pop(root) {
  const host = root.closest("dialog");
  if (!host || host.querySelector(".okpop")) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.className = "okpop"; el.setAttribute("aria-hidden", "true");
  el.innerHTML = '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>' +
    (reduce ? "" : Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--c:${["#f4c542", "#e8613c", "#2f9e8f", "#7b5cff"][i % 4]};--d:${60 + (i % 3) * 22}px"></i>`).join(""));
  host.append(el);
  setTimeout(() => el.remove(), reduce ? 900 : 1300);
}
