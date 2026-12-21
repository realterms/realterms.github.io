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
