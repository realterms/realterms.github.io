/* Utilidades comunes de las demos: iconos, avisos, modal, almacenamiento y formatos es-ES. Sin dependencias. */
const P = {
  calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 10h18M8 2.5v4M16 2.5v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  pin: '<path d="M12 21.5s-7-6-7-11.500a7 7 0 0 1 14 0c0 5.500-7 11.500-7 11.500Z"/><circle cx="12" cy="10" r="2.500"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9s1-6.500 3.500-9Z"/>',
  euro: '<path d="M18 6.500a7 7 0 1 0 0 11M4 10h9M4 14h9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 21a7.500 7.500 0 0 1 15 0"/>',
  users: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500a6.500 6.500 0 0 1 3.500 5.500"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="m4.500 12.500 5 5 10-11"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  lock: '<rect x="4.500" y="10.500" width="15" height="10" rx="2"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500"/>',
  reset: '<path d="M3 12a9 9 0 1 0 2.700-6.400L3 8"/><path d="M3 3v5h5"/>',
  download: '<path d="M12 3v12M7 10.500l5 5 5-5M4 20.500h16"/>',
  alert: '<path d="M10.300 4.200 2.500 18a2 2 0 0 0 1.700 3h15.600a2 2 0 0 0 1.700-3L13.700 4.200a2 2 0 0 0-3.400 0ZM12 9.500v4M12 17h0"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
};
export const icon = (n) => `<svg class="ux-i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ""}</svg>`;
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* fechas y euros */
export const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const day = (s) => new Date(s + "T12:00:00");
export const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
export const monday = (s) => addDays(s, -((day(s).getDay() + 6) % 7));
export const hm = (m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const mins = (v) => { const [h, m] = String(v).split(":").map(Number); return h * 60 + m; };
export const fmt = (s, o) => day(s).toLocaleDateString("es-ES", o);
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const eur = (n) => Number(n).toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " €";

/* localStorage con datos iniciales y reinicio; si no hay almacenamiento, funciona en memoria */
export function store(key, seed, valid = () => true) {
  let data;
  try { data = JSON.parse(localStorage.getItem(key)); if (data && !valid(data)) data = null; } catch { data = null; }
  const s = {
    data: data || seed(),
    save() { try { localStorage.setItem(key, JSON.stringify(s.data)); } catch {} },
    reset() { s.data = seed(); s.save(); return s.data; },
  };
  s.save();
  return s;
}

export async function styles(root, signal) {
  const css = await Promise.all(["tokens.css", "ui.css"].map((f) => fetch(new URL(f, import.meta.url), { signal }).then((r) => { if (!r.ok) throw new Error(f); return r.text(); })));
  return `<style>${css.join("\n")}</style>`;
}

export function toast(host, msg, bad) {
  let box = host.querySelector(".ux-toasts");
  if (!box) { box = document.createElement("div"); box.className = "ux-toasts"; box.setAttribute("aria-live", "polite"); host.append(box); }
  const t = document.createElement("div");
  t.className = "ux-toast" + (bad ? " ux-bad" : "");
  t.innerHTML = icon(bad ? "alert" : "check") + `<span>${esc(msg)}</span>`;
  box.replaceChildren(t);
  setTimeout(() => t.remove(), 3800);
}

/* modal en escritorio, hoja inferior en móvil. Los botones con data-close cierran; Escape no cierra la demo. */
export function modal(host, { title, body, onAction }) {
  const back = document.activeElement;
  host.querySelector(".ux-toasts")?.replaceChildren();
  const v = document.createElement("div");
  v.className = "ux-veil";
  v.innerHTML = `<div class="ux-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><div class="ux-mhead"><h3>${esc(title)}</h3><button type="button" class="ux-ghost ux-icon" data-close aria-label="Cerrar">${icon("x")}</button></div>${body}</div>`;
  const others = [...host.children];
  others.forEach((e) => (e.inert = true));
  host.append(v);
  const close = () => { v.remove(); others.forEach((e) => (e.inert = false)); if (back?.isConnected) back.focus({ preventScroll: true }); };
  v.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target === v || e.target.closest("[data-close]")) return close();
    const a = e.target.closest("[data-act]");
    if (a) onAction?.(a.dataset.act, { el: v, close });
  });
  v.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
    if (e.key !== "Tab") return;
    const f = [...v.querySelectorAll("button,input,select,textarea")].filter((x) => !x.disabled);
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  v.querySelector(".ux-modal").focus({ preventScroll: true });
  return { el: v, close };
}
