/* Reservas de dos lados (cliente y negocio) para un centro ficticio. Diseño y código propios; sin dependencias.
   Sistema común en ./ui/. Todo se guarda solo en el navegador (localStorage). */
import { icon, esc, iso, day, addDays, monday, hm, mins, fmt, cap, eur, store, styles, toast, modal } from "./ui/ui.js";

const KEY = "rt-demo-citas-v1";
const BIZ = { name: "Estudio Alameda", sub: "Fisioterapia y masaje", addr: "Calle de ejemplo 12, Valencia" };
const PROS = [
  { id: "lucia", n: "Lucía Ferrer", r: "Fisioterapeuta", ini: "LF", bg: "#d8eee6", fg: "#175646", sv: ["primera", "fisio", "drenaje"] },
  { id: "marcos", n: "Marcos Gil", r: "Osteópata", ini: "MG", bg: "#e4e0f7", fg: "#4a3d9a", sv: ["primera", "osteo"] },
  { id: "ines", n: "Inés Navarro", r: "Masajista", ini: "IN", bg: "#fbdfd6", fg: "#97391f", sv: ["masaje", "drenaje"] },
];
const SERVICES = [
  { id: "primera", n: "Primera visita", d: 45, p: 40, cat: "Fisioterapia", bg: "#fdecc8", fg: "#7a4a06" },
  { id: "fisio", n: "Sesión de fisioterapia", d: 30, p: 32, cat: "Fisioterapia", bg: "#d5ede4", fg: "#14503f" },
  { id: "osteo", n: "Osteopatía", d: 50, p: 45, cat: "Fisioterapia", bg: "#e4e0f7", fg: "#3d327f" },
  { id: "masaje", n: "Masaje deportivo", d: 60, p: 45, cat: "Masaje", bg: "#fbdcd2", fg: "#86311a" },
  { id: "drenaje", n: "Drenaje linfático", d: 45, p: 38, cat: "Masaje", bg: "#d9e9f8", fg: "#1b4d79" },
];
const HOLIDAYS = ["01-01", "01-06", "12-25"];
const NAMES = ["Ana López", "Javier Ruiz", "Marta Sanz", "Pablo Ortega", "Elena Vidal", "Sergio Mora", "Carmen Soler", "David Peris", "Laura Bosch", "Andrés Cano", "Nuria Gil", "Raúl Ibáñez", "Silvia Roca", "Hugo Martín"];
const G0 = 480, G1 = 1230, QH_TOUCH = 16, QH_DESK = 12; // rejilla 8:00-20:30; px por cuarto de hora

const today = () => iso(new Date());
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const uid = () => Math.random().toString(36).slice(2, 9);

function seed() {
  let s = 20261223;
  const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
  const hours = {};
  for (let w = 1; w <= 5; w++) hours[w] = [[540, 840], [960, 1200]];
  hours[6] = [[540, 840], null];
  const services = Object.fromEntries(SERVICES.map((v) => [v.id, { d: v.d, p: v.p }]));
  const appts = [];
  const t = today();
  for (let date = monday(t), end = addDays(t, 21); date <= end; date = addDays(date, 1)) {
    const w = day(date).getDay();
    if (!w || HOLIDAYS.includes(date.slice(5))) continue;
    for (const pro of PROS)
      for (const r of hours[w]) {
        if (!r) continue;
        for (let m = r[0]; m < r[1]; ) {
          const svc = pro.sv[Math.floor(rnd() * pro.sv.length)], dur = services[svc].d;
          if (rnd() < 0.4 && m + dur <= r[1]) {
            appts.push({ id: "s" + appts.length, date, start: m, dur, pro: pro.id, svc, name: NAMES[Math.floor(rnd() * NAMES.length)], phone: "600 000 000", email: "cliente@ejemplo.es", notes: "" });
            m += Math.ceil(dur / 15) * 15;
          } else m += 45;
        }
      }
  }
  return { v: 1, made: t, hours, services, appts, blocks: [] };
}

const css = `#lab .ux.ux.ux.cx{
.cx-top{display:flex;align-items:center;gap:var(--ux-3);padding:var(--ux-2) var(--ux-4);background:var(--ux-card);border-bottom:1px solid var(--ux-line);flex:none}
.cx-brand{display:flex;align-items:center;gap:var(--ux-2);margin-right:auto;min-width:0;font-weight:600}
.cx-logo{display:grid;place-items:center;width:32px;height:32px;border-radius:9px;background:var(--ux-acc);color:#fff;font-weight:600;font-size:13px;flex:none}
.cx-view{flex:1;min-height:0;display:flex;flex-direction:column}
.cx-scroll{flex:1;min-height:0;overflow:auto;padding:var(--ux-5) var(--ux-4)}
.cx-card{display:grid;grid-template-columns:264px minmax(0,1fr);max-width:1040px;min-height:560px;margin:0 auto;background:var(--ux-card);border:1px solid var(--ux-line);border-radius:var(--ux-r3)}
.cx-info{padding:var(--ux-5);border-right:1px solid var(--ux-line);display:flex;flex-direction:column;gap:var(--ux-3)}
.cx-info .cx-logo{width:44px;height:44px;border-radius:var(--ux-r2);font-size:16px}
.cx-studio{color:var(--ux-mute);font-weight:500}
.cx-info h3{font-size:21px;font-weight:600;line-height:1.25}
.cx-meta{display:flex;flex-direction:column;gap:var(--ux-3);color:var(--ux-text);font-weight:500}
.cx-meta>span{display:flex;gap:var(--ux-3);align-items:flex-start}
.cx-meta .ux-i{margin-top:2px;color:var(--ux-mute)}
.cx-work{display:flex;flex-direction:column;min-width:0}
.cx-steps{display:flex;align-items:center;gap:var(--ux-1);padding:var(--ux-2) var(--ux-4);border-bottom:1px solid var(--ux-line);margin:0;list-style:none;overflow-x:auto;scrollbar-width:none}
.cx-steps li{display:flex;align-items:center;gap:var(--ux-1);color:var(--ux-faint);white-space:nowrap}
.cx-steps button{min-height:36px;padding:0 var(--ux-2);border:0;background:transparent;font-size:13px}
.cx-steps button:disabled{opacity:1;color:var(--ux-faint)}
.cx-steps button[aria-current=step]{color:var(--ux-acc);font-weight:600}
.cx-pane{flex:1;padding:var(--ux-5);animation:ux-up var(--ux-t3) var(--ux-ease)}
.cx-pane>h4,.cx-h{font-size:17px;font-weight:600;margin-bottom:var(--ux-4)}
.cx-list{display:flex;flex-direction:column;gap:var(--ux-2);margin-top:var(--ux-4)}
.cx-row{width:100%;justify-content:flex-start;text-align:left;gap:var(--ux-3);padding:var(--ux-3) var(--ux-4);border-radius:var(--ux-r2);min-height:64px}
.cx-row>span.cx-grow{flex:1;min-width:0}
.cx-row b{display:block;font-weight:600}
.cx-row small{display:block;color:var(--ux-mute);margin-top:2px}
.cx-row em{font-style:normal;font-weight:600;white-space:nowrap}
.cx-row>.ux-i{color:var(--ux-faint)}
.cx-row[aria-pressed=true]{border-color:var(--ux-acc);box-shadow:inset 0 0 0 1px var(--ux-acc)}
.cx-av{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--bg);color:var(--fg);font-weight:600;font-size:13px;flex:none}
.cx-when{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 232px}
.cx-cal{padding:var(--ux-5)}
.cx-mhead{display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--ux-3)}
.cx-mhead h4{font-size:16px;font-weight:600}
.cx-mhead h4 span{color:var(--ux-mute);font-weight:500}
.cx-mhead div{display:flex}
.cx-dow,.cx-wk{display:grid;grid-template-columns:repeat(7,1fr);gap:var(--ux-1)}
.cx-dow span{text-align:center;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:var(--ux-2) 0}
.cx-wk{margin-top:var(--ux-1)}
.cx-d{position:relative;width:100%;aspect-ratio:1;max-height:60px;min-height:40px;padding:0;border-color:transparent;background:var(--ux-soft);font-weight:600}
.cx-d:hover:not(:disabled){border-color:var(--ux-ink);background:var(--ux-soft)}
.cx-d[aria-disabled=true],.cx-d[aria-disabled=true]:hover:not(:disabled){background:transparent;border-color:transparent;color:var(--ux-faint);font-weight:400;cursor:default}
.cx-d[aria-selected=true],.cx-d[aria-selected=true]:hover:not(:disabled){background:var(--ux-acc);border-color:var(--ux-acc);color:#fff;font-weight:600}
.cx-mk{position:absolute;top:4px;left:0;right:0;font-size:8.5px;font-weight:700;letter-spacing:.06em;line-height:1;opacity:.75}
.cx-d.cx-today::after{content:"";position:absolute;bottom:5px;left:50%;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:currentColor}
.cx-tz{margin-top:var(--ux-4);color:var(--ux-mute);font-size:12.5px}
.cx-slots{border-left:1px solid var(--ux-line);padding:var(--ux-5) var(--ux-4);position:relative;min-height:320px}
.cx-slin{position:absolute;inset:var(--ux-5) 0 var(--ux-4);overflow:auto;padding:0 var(--ux-4)}
.cx-slin h4{font-size:15px;font-weight:600;margin-bottom:var(--ux-2)}
.cx-slin h5{margin:var(--ux-4) 0 var(--ux-2);font:600 11px "Inter Tight";letter-spacing:.06em;text-transform:uppercase;color:var(--ux-mute)}
.cx-times{display:grid;gap:var(--ux-2)}
.cx-times>button{width:100%;font-variant-numeric:tabular-nums}
.cx-times>button:hover:not(:disabled){border-color:var(--ux-acc);background:var(--ux-card)}
.cx-pick{display:grid;grid-template-columns:1fr 1.3fr;gap:var(--ux-2);animation:ux-fade var(--ux-t2)}
.cx-pick>span{display:grid;place-items:center;border-radius:var(--ux-r1);background:var(--ux-text);color:#fff;font-weight:600}
.cx-pick button{padding:0 var(--ux-2)}
.cx-form{display:flex;flex-direction:column;gap:var(--ux-4);max-width:460px}
.cx-done{max-width:520px;margin:0 auto;background:var(--ux-card);border:1px solid var(--ux-line);border-radius:var(--ux-r3);padding:var(--ux-6) var(--ux-5);text-align:center;animation:ux-up var(--ux-t3) var(--ux-ease)}
.cx-ck{display:grid;place-items:center;width:56px;height:56px;margin:0 auto var(--ux-4);border-radius:50%;background:var(--ux-acc-s);color:var(--ux-acc);animation:cx-pop .45s cubic-bezier(.2,1.5,.4,1)}
.cx-ck .ux-i{width:28px;height:28px;stroke-width:2.25;stroke-dasharray:30;animation:cx-draw .4s .2s var(--ux-ease) backwards}
.cx-done h3{font-size:21px;font-weight:600}
.cx-done>p{color:var(--ux-mute);margin-top:var(--ux-1)}
.cx-dl{display:grid;grid-template-columns:90px 1fr;gap:var(--ux-3);text-align:left;margin:var(--ux-5) 0;padding:var(--ux-5) 0;border-block:1px solid var(--ux-line)}
.cx-dl dt{font-weight:600}.cx-dl dd{color:var(--ux-text)}
.cx-done .ux-actions{justify-content:center}

.cx-bar{display:flex;align-items:center;gap:var(--ux-2);flex-wrap:wrap;padding:var(--ux-2) var(--ux-4);background:var(--ux-card);border-bottom:1px solid var(--ux-line);flex:none}
.cx-bar h4{font-size:15px;font-weight:600;margin:0 var(--ux-2);margin-right:auto;min-width:120px}
.cx-nav{display:flex;gap:var(--ux-1)}
.cx-agenda{flex:1;min-height:0;overflow:auto;background:var(--ux-card);position:relative;overscroll-behavior:contain;user-select:none;-webkit-user-select:none}
.cx-grid{display:grid;grid-template-columns:48px repeat(var(--n),minmax(var(--min),1fr));min-width:100%;width:max-content}
.cx-week .cx-grid{width:auto;min-width:calc(48px + var(--n)*var(--min))}
.cx-day .cx-grid{width:100%}
.cx-hd{position:sticky;top:0;z-index:6;background:var(--ux-card);border-bottom:1px solid var(--ux-line);border-left:1px solid var(--ux-line);display:flex;align-items:center;justify-content:center;gap:var(--ux-2);padding:var(--ux-2) var(--ux-1);min-height:56px;text-align:center;font-weight:600}
.cx-hd .cx-av{width:32px;height:32px;font-size:12px}
.cx-hd small{display:block;color:var(--ux-mute)}
.cx-hd.cx-is-today{color:var(--ux-acc)}
.cx-corner{position:sticky;left:0;top:0;z-index:7;border-left:0}
.cx-gut{position:sticky;left:0;z-index:5;background:var(--ux-card);height:var(--h);margin-top:0}
.cx-gut span{position:absolute;right:var(--ux-2);transform:translateY(-50%);font-size:11px;color:var(--ux-mute);font-variant-numeric:tabular-nums}
.cx-col{position:relative;height:var(--h);border-left:1px solid var(--ux-line);background:repeating-linear-gradient(to bottom,transparent 0 calc(var(--q) * 4 - 1px),var(--ux-line) calc(var(--q) * 4 - 1px) calc(var(--q) * 4));user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.cx-off{position:absolute;left:0;right:0;background:rgba(120,120,110,.07);pointer-events:none}
.cx-ap,.cx-bk,.cx-sel{position:absolute;left:3px;right:3px;min-height:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:0;overflow:hidden;padding:2px 6px;border-radius:6px;text-align:left;font-size:12px;line-height:1.25;z-index:2}
.cx-ap{background:var(--bg);color:var(--fg);border:0;border-left:3px solid var(--fg);cursor:grab}
.cx-ap:hover:not(:disabled){background:var(--bg);color:var(--fg);filter:brightness(.96)}
.cx-ap b,.cx-ap span,.cx-bk span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;display:block}
.cx-ap b{font-weight:600}
.cx-ap.cx-1{flex-direction:row;align-items:center;gap:6px;padding-block:0}
.cx-ap.cx-1 b{flex:0 1 auto;min-width:0}
.cx-ap.cx-1 span{flex:none;font-size:11px}
.cx-ap.cx-new{box-shadow:0 0 0 2px var(--ux-acc),0 4px 14px rgba(31,111,92,.35);z-index:3;animation:cx-glow 1.2s ease-in-out 3}
.cx-ap i{position:absolute;right:3px;top:2px;padding:0 5px;border-radius:999px;background:var(--ux-acc);color:#fff;font-style:normal;font-size:10px;font-weight:600}
.cx-ap.cx-drag{z-index:8;cursor:grabbing;box-shadow:var(--ux-sh2);opacity:.92;transition:none}
.cx-bk{background:repeating-linear-gradient(135deg,#e6e6e2 0 6px,#f1f1ee 6px 12px);border:1px solid var(--ux-line2);color:var(--ux-mute);font-weight:600}
.cx-bk:hover:not(:disabled){background:repeating-linear-gradient(135deg,#dededa 0 6px,#ececE8 6px 12px);color:var(--ux-ink)}
.cx-sel{background:var(--ux-acc-s);border:1.5px dashed var(--ux-acc);color:var(--ux-acc);font-weight:600;pointer-events:none}
.cx-now{position:absolute;left:0;right:0;height:2px;margin-top:-1px;background:#e0443a;z-index:4;pointer-events:none}
.cx-now::before{content:"";position:absolute;left:-1px;top:-3px;width:8px;height:8px;border-radius:50%;background:#e0443a}
.cx-week .cx-ap,.cx-week .cx-bk{padding:1px 3px;font-size:10.5px;border-radius:4px}
.cx-hint{padding:var(--ux-2) var(--ux-4);border-top:1px solid var(--ux-line);background:var(--ux-card);color:var(--ux-mute);font-size:12.5px;flex:none}
.cx-set{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:var(--ux-4)}
.cx-box{background:var(--ux-card);border:1px solid var(--ux-line);border-radius:var(--ux-r3);padding:var(--ux-4) var(--ux-5)}
.cx-box>p{color:var(--ux-mute);margin-bottom:var(--ux-2)}
.cx-hr{display:grid;grid-template-columns:96px 1fr 1fr;gap:var(--ux-4);align-items:center;padding:var(--ux-2) 0;border-top:1px solid var(--ux-line)}
.cx-hr b{font-weight:600}
.cx-rg{display:grid;grid-template-columns:1fr auto 1fr;gap:var(--ux-1);align-items:center}
.cx-rg input{padding:0 var(--ux-2)}
.cx-sv{display:grid;grid-template-columns:1fr 110px 110px;gap:var(--ux-3);align-items:end;padding:var(--ux-3) 0;border-top:1px solid var(--ux-line)}
.cx-sv b{font-weight:600;align-self:center}
.cx-two{display:grid;grid-template-columns:1fr 1fr;gap:var(--ux-3)}
}
@container (max-width:860px){
#lab .ux.ux.ux.cx{
.cx-scroll{padding:0;background:var(--ux-card)}
.cx-card{display:block;border:0;border-radius:0;min-height:0}
.cx-info{border:0;border-bottom:1px solid var(--ux-line);padding:var(--ux-3) var(--ux-4);gap:var(--ux-1)}
.cx-info .cx-logo{display:none}
.cx-info h3{font-size:18px}
.cx-meta{flex-direction:row;flex-wrap:wrap;gap:var(--ux-1) var(--ux-4);font-size:13px}
.cx-meta>span{gap:var(--ux-2)}
.cx-steps{padding:var(--ux-1) var(--ux-2)}
.cx-steps li>.ux-i{width:12px}
.cx-steps button{padding:0 6px;min-height:40px}
.cx-pane{padding:var(--ux-4)}
.cx-when{display:block}
.cx-cal{padding:var(--ux-3) var(--ux-4)}
.cx-d{min-height:44px}
.cx-slots{border:0;border-top:1px solid var(--ux-line);min-height:0;padding:var(--ux-4)}
.cx-slin{position:static;padding:0;overflow:visible}
.cx-times{grid-template-columns:repeat(3,1fr)}
.cx-times>button{min-height:44px}
.cx-pick{grid-column:1/-1;min-height:44px}
.cx-done{border:0;padding:var(--ux-5) var(--ux-4)}
.cx-done .ux-actions>button{flex:1 1 100%;min-height:44px}
.cx-top{padding:var(--ux-2) var(--ux-3);gap:var(--ux-2)}
.cx-top .cx-brand>span:last-child{display:none}
.cx-top .ux-seg button{padding:0 var(--ux-3)}
.cx-bar{padding:var(--ux-2) var(--ux-3)}
.cx-bar h4{order:3;flex:1 1 200px;min-width:0;margin:0}
.cx-bar .ux-seg{order:1}
.cx-bar .cx-nav{order:2;margin-left:auto}
.cx-bar>.cx-act{order:4;width:44px;min-height:44px;padding:0}
.cx-act .cx-lbl{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.cx-bar>.cx-back{width:auto;padding:0 var(--ux-3)}
.cx-back .cx-lbl{position:static;width:auto;height:auto;clip:auto}
.cx-day .cx-grid{grid-template-columns:40px repeat(var(--n),minmax(0,1fr))}
.cx-day .cx-hd{flex-direction:column;gap:2px;font-size:12.5px}
.cx-day .cx-hd small,.cx-day .cx-hd .cx-full{display:none}
.cx-gut span{right:4px}
.cx-set{gap:var(--ux-3)}
.cx-box{padding:var(--ux-3)}
.cx-hr{grid-template-columns:1fr;gap:var(--ux-2);padding:var(--ux-3) 0}
.cx-sv{grid-template-columns:1fr 1fr}
.cx-sv b{grid-column:1/-1}
}}
@container (max-width:600px){
#lab .ux.ux.ux.cx{
.cx-folded .cx-info{padding-block:var(--ux-2)}
.cx-folded .cx-studio,.cx-folded .cx-x{display:none}
.cx-folded .cx-info h3{font-size:15px}
.cx-folded .cx-cal{padding-block:var(--ux-2)}
.cx-folded .cx-mhead{margin:0}
.cx-folded .cx-dow span{padding:2px 0}
.cx-folded .cx-wk{margin-top:0}
.cx-folded .cx-d{aspect-ratio:auto;height:44px}
.cx-month-btn{min-height:44px;padding:0 var(--ux-3);font-size:13px;margin-right:var(--ux-1)}
.cx-folded .cx-slots{padding:var(--ux-2) var(--ux-4) var(--ux-4)}
.cx-folded .cx-slin h4{margin:0}
.cx-folded .cx-slin h5{margin:var(--ux-2) 0 var(--ux-1)}
.cx-folded .cx-times{grid-template-columns:repeat(4,1fr);gap:6px}
.cx-folded .cx-times>button{padding:0}
.cx-folded .cx-slin{animation:ux-fade var(--ux-t2)}
.cx-days{display:grid;grid-template-columns:repeat(6,1fr);gap:var(--ux-1);padding:var(--ux-2) var(--ux-3);background:var(--ux-card);border-bottom:1px solid var(--ux-line);flex:none}
.cx-days button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:52px;min-width:0;padding:4px 0;font-size:12px;line-height:1.2}
.cx-days button b{font-size:16px;font-weight:600}
.cx-days button i{width:5px;height:5px;border-radius:50%}
.cx-days button i.cx-dot{background:currentColor}
.cx-days button.cx-is-today{color:var(--ux-acc);border-color:var(--ux-acc)}
.cx-days button[aria-pressed=true]{background:var(--ux-acc);border-color:var(--ux-acc);color:#fff}
.cx-dlist{flex:1;min-height:0;overflow:auto;padding:var(--ux-2) var(--ux-3) var(--ux-4);background:var(--ux-bg)}
.cx-dlist h5{display:flex;align-items:center;gap:var(--ux-2);margin:var(--ux-3) 0 var(--ux-2);font-size:13.5px;font-weight:600}
.cx-dlist h5 .cx-av{width:28px;height:28px;font-size:11px}
.cx-dlist h5 small{margin-left:auto;color:var(--ux-mute);font-weight:500}
.cx-dlist ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.cx-li{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:var(--ux-3);width:100%;min-height:56px;padding:var(--ux-2) var(--ux-3);text-align:left;border-left:4px solid var(--fg)}
.cx-li time{font-weight:600;font-variant-numeric:tabular-nums}
.cx-li time small,.cx-li span small{display:block;color:var(--ux-mute);font-weight:400;font-size:12px}
.cx-li span{min-width:0}
.cx-li span b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cx-st{font-style:normal;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--ux-soft);color:var(--ux-text)}
.cx-st.cx-st-new{background:var(--ux-acc);color:#fff}
.cx-st.cx-st-now{background:#fdecc8;color:#7a4a06}
.cx-st.cx-st-past{color:var(--ux-mute)}
.cx-st.cx-st-next{background:var(--ux-acc-s);color:var(--ux-acc)}
.cx-dlist .ux-empty{padding-top:var(--ux-6)}
}}
@keyframes cx-pop{from{transform:scale(.4);opacity:0}}
@keyframes cx-draw{from{stroke-dashoffset:30}}
@keyframes cx-glow{50%{box-shadow:0 0 0 5px rgba(31,111,92,.35)}}`;

export default async function ({ root, show, on, later, signal }) {
  const head = await styles(root, signal);
  if (signal.aborted) return;
  const db = store(KEY, seed, (d) => d.v === 1 && d.appts && (day(today()) - day(d.made)) / 864e5 < 7);
  const fresh = () => ({ mode: "cliente", step: 0, cat: "Todos", svc: null, pro: null, date: null, month: today().slice(0, 7), pick: null, time: null, fold: false, form: {}, errors: {}, note: "", mine: null, moving: false, loading: false,
    view: "dia", bdate: today(), settings: false, news: null });
  let ui = fresh();

  show(`${head}<style>${css}</style><div class="ux cx">
    <header class="cx-top"><div class="cx-brand"><span class="cx-logo">EA</span><span>${BIZ.name} <span class="ux-tag">Demo</span></span></div>
      <div class="ux-seg" role="group" aria-label="Lado de la demo"><button data-do="m-cliente">Cliente</button><button data-do="m-negocio">Negocio</button></div>
      <button class="ux-ghost ux-icon" data-do="reset" aria-label="Reiniciar demo" title="Reiniciar demo">${icon("reset")}</button></header>
    <div class="cx-view"></div><div class="ux-sr" aria-live="polite"></div></div>`);
  const app = root.querySelector(".cx"), view = app.querySelector(".cx-view"), live = app.querySelector(".ux-sr");
  const lab = root.closest("#lab");
  lab?.classList.add("wide");
  signal.addEventListener("abort", () => lab?.classList.remove("wide"), { once: true });
  const q = (s) => app.querySelector(s);
  const say = (m) => (live.textContent = m);

  /* ---------- modelo ---------- */
  const svc = (id) => ({ ...SERVICES.find((s) => s.id === id), ...db.data.services[id] });
  const pro = (id) => PROS.find((p) => p.id === id);
  const ranges = (date) => (HOLIDAYS.includes(date.slice(5)) ? [] : (db.data.hours[day(date).getDay()] || []).filter(Boolean));
  const clash = (date, start, dur, p, skip) =>
    db.data.appts.some((a) => a.id !== skip && a.date === date && a.pro === p && start < a.start + a.dur && a.start < start + dur) ||
    db.data.blocks.some((b) => b.date === date && b.pro === p && start < b.end && b.start < start + dur);
  const inHours = (date, start, dur) => ranges(date).some(([a, b]) => start >= a && start + dur <= b);
  const freePros = (date, start, dur) => PROS.filter((p) => p.sv.includes(ui.svc) && (ui.pro === "any" || p.id === ui.pro) && !clash(date, start, dur, p.id, ui.moving ? ui.mine : null));
  function slots(date) {
    if (date < today()) return [];
    const dur = svc(ui.svc).d, out = [], min = date === today() ? nowMin() + 60 : 0;
    for (const [a, b] of ranges(date))
      for (let m = Math.ceil(a / 30) * 30; m + dur <= b; m += 30) if (m >= min && freePros(date, m, dur).length) out.push(m);
    return out;
  }
  const lastMonth = () => { const d = day(today()); d.setDate(1); d.setMonth(d.getMonth() + 2); return iso(d).slice(0, 7); };
  function nextFree(from) {
    for (let d = from, i = 0; i < 90; i++, d = addDays(d, 1)) if (d.slice(0, 7) <= lastMonth() && slots(d).length) return d;
    return null;
  }
  const mine = () => db.data.appts.find((a) => a.id === ui.mine);
  const long = (d) => cap(fmt(d, { weekday: "long", day: "numeric", month: "long" }));
  const short = (d) => fmt(d, { weekday: "short", day: "numeric", month: "short" });
  const av = (p) => `<span class="cx-av" style="--bg:${p.bg};--fg:${p.fg}" aria-hidden="true">${p.ini}</span>`;

  /* ---------- cliente ---------- */
  function info() {
    const s = ui.svc && svc(ui.svc), p = ui.pro && ui.pro !== "any" && pro(ui.pro);
    return `<aside class="cx-info"><span class="cx-logo" aria-hidden="true">EA</span><p class="cx-studio">${BIZ.name}</p>
      <h3>${s ? s.n : "Reserva tu cita"}</h3><div class="cx-meta">
      ${s ? `<span>${icon("clock")}${s.d} min</span><span>${icon("euro")}${eur(s.p)} · precio de ejemplo</span>` : `<span>${icon("users")}${BIZ.sub}</span>`}
      ${ui.pro ? `<span>${icon("user")}${p ? p.n : "Cualquiera disponible"}</span>` : ""}
      ${ui.time != null && ui.step === 3 ? `<span>${icon("calendar")}${long(ui.date)}, ${hm(ui.time)}</span>` : ""}
      <span class="cx-x">${icon("pin")}${BIZ.addr}</span><span class="cx-x">${icon("globe")}Europe/Madrid</span></div></aside>`;
  }
  const STEPS = ["Servicio", "Profesional", "Fecha y hora", "Tus datos"];
  const steps = () => `<ol class="cx-steps" aria-label="Pasos de la reserva">${STEPS.map((n, i) => `<li>${i ? icon("right") : ""}<button data-do="s-${i}" ${i === ui.step ? 'aria-current="step"' : ""} ${i > ui.step ? "disabled" : ""}>${n}</button></li>`).join("")}</ol>`;

  function paneService() {
    return `<div class="cx-pane"><h4>Elige un servicio</h4>
      <div class="ux-chips" role="group" aria-label="Categoría">${["Todos", "Fisioterapia", "Masaje"].map((c) => `<button data-do="c-${c}" aria-pressed="${ui.cat === c}">${c}</button>`).join("")}</div>
      <div class="cx-list">${SERVICES.filter((s) => ui.cat === "Todos" || s.cat === ui.cat).map(({ id }) => { const s = svc(id); return `<button class="cx-row" data-do="v-${id}" aria-pressed="${ui.svc === id}"><span class="cx-grow"><b>${s.n}</b><small>${s.d} min · ${s.cat}</small></span><em>${eur(s.p)}</em>${icon("right")}</button>`; }).join("")}</div></div>`;
  }
  function panePro() {
    return `<div class="cx-pane"><h4>¿Con quién?</h4><div class="cx-list">
      <button class="cx-row" data-do="p-any" aria-pressed="${ui.pro === "any"}"><span class="cx-av" style="--bg:var(--ux-soft);--fg:var(--ux-text)">${icon("users")}</span><span class="cx-grow"><b>Cualquiera disponible</b><small>Más horas para elegir</small></span>${icon("right")}</button>
      ${PROS.filter((p) => p.sv.includes(ui.svc)).map((p) => `<button class="cx-row" data-do="p-${p.id}" aria-pressed="${ui.pro === p.id}">${av(p)}<span class="cx-grow"><b>${p.n}</b><small>${p.r}</small></span>${icon("right")}</button>`).join("")}</div></div>`;
  }
  const DOW = `<div class="cx-dow" role="row">${["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map((d) => `<span role="columnheader">${d}</span>`).join("")}</div>`;
  const folded = () => ui.fold && !ui.loading && !!ui.date && phone();
  const canWeek = (dir) => (dir < 0 ? monday(ui.date) > today() : addDays(monday(ui.date), 7).slice(0, 7) <= lastMonth());
  function calendar() {
    const fold = folded();
    if (fold) ui.month = ui.date.slice(0, 7);
    const [y, m] = ui.month.split("-").map(Number), first = `${ui.month}-01`;
    const n = new Date(y, m, 0).getDate(), lead = (day(first).getDay() + 6) % 7;
    const cells = Array(lead).fill("");
    for (let i = 0; i < n; i++) cells.push(addDays(first, i));
    for (let i = 0; cells.length % 7 || cells.length < 35; i++) cells.push(ui.month < lastMonth() ? addDays(first, n + i) : "");
    const shown = fold ? Array.from({ length: 7 }, (_, i) => addDays(monday(ui.date), i)) : cells;
    const free = new Set(shown.filter((d) => d && d.slice(0, 7) <= lastMonth() && slots(d).length));
    const tab = fold || ui.date?.startsWith(ui.month) ? ui.date : [...free][0] || first;
    const cell = (d) => {
      if (!d) return `<div role="gridcell"></div>`;
      if (ui.loading) return `<div role="gridcell" class="cx-d ux-skel"></div>`;
      const ok = free.has(d);
      const nx = !d.startsWith(ui.month), mk = (nx || fold) && d.endsWith("-01") ? `<small class="cx-mk">${fmt(d, { month: "short" }).replace(".", "").toUpperCase()}</small>` : "";
      return `<div role="gridcell"><button class="cx-d${d === today() ? " cx-today" : ""}${nx ? " cx-nx" : ""}" data-do="d-${d}" tabindex="${d === tab ? 0 : -1}" aria-selected="${d === ui.date}" aria-disabled="${!ok}" aria-label="${long(d)} de ${y}${d === today() ? ", hoy" : ""}, ${ok ? "con huecos" : "sin huecos"}">${mk}${+d.slice(8)}</button></div>`;
    };
    const weeks = [];
    for (let i = 0; i < shown.length; i += 7) weeks.push(`<div class="cx-wk" role="row">${shown.slice(i, i + 7).map(cell).join("")}</div>`);
    const arrow = (act, label, ic, off) => `<button class="ux-ghost ux-icon" data-do="${act}" aria-label="${label}" ${off ? "disabled" : ""}>${icon(ic)}</button>`;
    const nav = fold
      ? `<button class="ux-ghost cx-month-btn" data-do="unfold" aria-expanded="false">Ver mes</button>${arrow("wprev", "Semana anterior", "left", !canWeek(-1))}${arrow("wnext", "Semana siguiente", "right", !canWeek(1))}`
      : arrow("mprev", "Mes anterior", "left", ui.month <= today().slice(0, 7)) + arrow("mnext", "Mes siguiente", "right", ui.month >= lastMonth());
    return `<div class="cx-cal"><div class="cx-mhead"><h4 id="cx-month">${fmt(first, { month: "long" })} <span>${y}</span></h4><div>${nav}</div></div>
      <div role="grid" aria-labelledby="cx-month" aria-busy="${ui.loading}">${DOW}${weeks.join("")}</div></div>`;
  }
  function hoursPane() {
    let body;
    if (ui.loading) body = `<div class="cx-times">${'<div class="ux-skel" style="height:40px"></div>'.repeat(6)}</div>`;
    else if (!ui.date) body = `<div class="ux-empty">${icon("calendar")}<p>Elige un día para ver las horas.</p></div>`;
    else {
      const list = slots(ui.date), next = !list.length && nextFree(addDays(ui.date, 1));
      const group = (t, l) => (l.length ? `<h5>${t}</h5><div class="cx-times">${l.map((m) => (ui.pick === m ? `<div class="cx-pick"><span>${hm(m)}</span><button class="ux-primary" data-do="ok-${m}">Confirmar</button></div>` : `<button data-do="h-${m}">${hm(m)}</button>`)).join("")}</div>` : "");
      body = `<h4>${cap(fmt(ui.date, { weekday: "short", day: "numeric", month: "short" }))}</h4>` + (list.length
        ? group("Mañana", list.filter((m) => m < 840)) + group("Tarde", list.filter((m) => m >= 840))
        : `<div class="ux-empty">${icon("clock")}<p>No quedan huecos este día</p>${next ? `<button data-do="nextfree">Ver el siguiente día con huecos</button>` : ""}</div>`);
    }
    return `<div class="cx-slots"><div class="cx-slin">${body}</div></div>`;
  }
  const paneWhen = () => `${ui.note ? `<div style="padding:var(--ux-3) var(--ux-4) 0"><div class="ux-note" role="alert">${icon("alert")}<span>${ui.note}</span></div></div>` : ""}<div class="cx-when">${calendar()}${hoursPane()}</div>`;
  function field(id, label, type, extra) {
    const e = ui.errors[id] || "", v = esc(ui.form[id] || "");
    const attrs = `id="cx-${id}" name="${id}" aria-invalid="${!!e}" aria-describedby="cx-e-${id}" ${extra}`;
    return `<div><label class="ux-field" for="cx-${id}">${label}</label>${type === "area" ? `<textarea ${attrs}>${v}</textarea>` : `<input type="${type}" value="${v}" ${attrs}>`}<p class="ux-err" id="cx-e-${id}">${e}</p></div>`;
  }
  function paneForm() {
    return `<div class="cx-pane"><h4>Tus datos</h4><form class="cx-form" novalidate>
      ${field("name", "Nombre y apellidos", "text", 'autocomplete="off" placeholder="Ana López"')}
      ${field("phone", "Teléfono", "tel", 'autocomplete="off" placeholder="600 000 000"')}
      ${field("email", "Correo electrónico", "email", 'autocomplete="off" placeholder="ana@ejemplo.es"')}
      ${field("notes", "Notas (opcional)", "area", 'placeholder="¿Algo que debamos saber?"')}
      <p style="color:var(--ux-mute);font-size:12.5px">Es una demo: no escribas datos reales. No se envía nada; se guarda solo en este navegador.</p>
      <div class="ux-actions"><button type="button" class="ux-ghost" data-do="s-2">Atrás</button><button type="submit" class="ux-primary">${ui.moving ? "Confirmar cambio" : "Confirmar cita"}</button></div></form></div>`;
  }
  function done() {
    const a = mine(), s = svc(a.svc), p = pro(a.pro);
    return `<div class="cx-done"><div class="cx-ck">${icon("check")}</div><h3 tabindex="-1">${ui.changed ? "Cita cambiada" : "¡Hecho! Te esperamos"}</h3><p>Cita de ejemplo: no se ha reservado nada real.</p>
      <dl class="cx-dl"><dt>Qué</dt><dd>${s.n} · ${a.dur} min</dd><dt>Cuándo</dt><dd>${long(a.date)}, ${hm(a.start)} – ${hm(a.start + a.dur)}</dd><dt>Con quién</dt><dd>${p.n}, ${p.r.toLowerCase()}</dd><dt>Dónde</dt><dd>${BIZ.name} · ${BIZ.addr}</dd><dt>Precio</dt><dd>${eur(s.p)} (de ejemplo)</dd></dl>
      <div class="ux-actions"><button class="ux-primary" data-do="ics">${icon("download")}Añadir al calendario</button><button data-do="change">Cambiar cita</button><button class="ux-danger" data-do="cancel">Cancelar cita</button></div>
      <div class="ux-actions" style="margin-top:var(--ux-3)"><button class="ux-ghost" data-do="m-negocio">Ver cómo le llega al negocio${icon("right")}</button></div></div>`;
  }
  function clientView() {
    if (ui.step === 4) return `<div class="cx-scroll" style="background:var(--ux-bg)">${done()}</div>`;
    const panes = [paneService, panePro, paneWhen, paneForm];
    return `<div class="cx-scroll"><div class="cx-card${ui.step === 2 && folded() ? " cx-folded" : ""}">${info()}<section class="cx-work">${steps()}${panes[ui.step]()}</section></div></div>`;
  }

  /* ---------- negocio ---------- */
  let QH = QH_DESK;
  const top = (m) => ((m - G0) / 15) * QH;
  function column(date, proId, week) {
    let out = "";
    // zonas cerradas
    let c = G0;
    for (const [a, b] of [...ranges(date), [G1, G1]]) { if (a > c) out += `<div class="cx-off" style="top:${top(c)}px;height:${top(a) - top(c)}px"></div>`; c = Math.max(c, b); }
    const lane = (p) => (week ? `left:calc(${(PROS.findIndex((x) => x.id === p) * 100) / 3}% + 1px);right:auto;width:calc(33.33% - 2px);` : "");
    for (const b of db.data.blocks) if (b.date === date && (week || b.pro === proId))
      out += `<button class="cx-bk" data-do="bk-${b.id}" style="${lane(b.pro)}top:${top(b.start)}px;height:${top(b.end) - top(b.start)}px" aria-label="Bloqueado, ${pro(b.pro).n}, ${long(date)} de ${hm(b.start)} a ${hm(b.end)}"><span>${week ? "" : "Bloqueado · " + hm(b.start)}</span></button>`;
    for (const a of db.data.appts) if (a.date === date && (week || a.pro === proId)) {
      const s = svc(a.svc), h = (a.dur / 15) * QH - 1, isNew = a.id === ui.mine;
      const one = !week && h < 30; // una sola línea en bloques bajos
      const txt = week ? `<b>${esc(a.name.split(" ")[0])}</b>${h > 26 ? `<span>${hm(a.start)}</span>` : ""}`
        : `<b>${esc(a.name)}</b><span>${h < 34 ? hm(a.start) : s.n}</span>${h >= 50 ? `<span>${hm(a.start)} – ${hm(a.start + a.dur)}</span>` : ""}`;
      out += `<button class="cx-ap${isNew ? " cx-new" : ""}${one ? " cx-1" : ""}" data-do="ap-${a.id}" data-id="${a.id}" style="--bg:${s.bg};--fg:${s.fg};${lane(a.pro)}top:${top(a.start)}px;height:${h}px" aria-label="${isNew ? "Nueva. " : ""}${esc(a.name)}, ${s.n}, ${pro(a.pro).n}, ${long(date)} a las ${hm(a.start)}. Flechas arriba y abajo para mover 15 minutos.">${txt}${isNew && !week && !one ? "<i>Nueva</i>" : ""}</button>`;
    }
    if (date === today() && nowMin() >= G0 && nowMin() <= G1) out += `<div class="cx-now" style="top:${top(nowMin())}px"></div>`;
    return `<div class="cx-col" data-date="${date}" data-pro="${proId || ""}">${out}</div>`;
  }
  function agenda() {
    const week = ui.view === "semana", mon = monday(ui.bdate);
    const days = week ? Array.from({ length: 6 }, (_, i) => addDays(mon, i)) : [];
    const gut = `<div class="cx-gut">${Array.from({ length: 12 }, (_, i) => `<span style="top:${top(540 + i * 60)}px">${hm(540 + i * 60)}</span>`).join("")}</div>`;
    const heads = week
      ? days.map((d) => `<div class="cx-hd${d === today() ? " cx-is-today" : ""}"><span>${cap(fmt(d, { weekday: "short", day: "numeric" }))}<small>${PROS.map((p) => p.ini).join(" · ")}</small></span></div>`).join("")
      : PROS.map((p) => `<div class="cx-hd">${av(p)}<span>${p.n.split(" ")[0]}<span class="cx-full"> ${p.n.split(" ")[1]}</span><small>${p.r}</small></span></div>`).join("");
    const cols = week ? days.map((d) => column(d, null, true)).join("") : PROS.map((p) => column(ui.bdate, p.id, false)).join("");
    return `<div class="cx-agenda ${week ? "cx-week" : "cx-day"}"><div class="cx-grid" style="--n:${week ? 6 : 3};--min:${week ? 132 : 100}px;--q:${QH}px;--h:${top(G1)}px"><div class="cx-hd cx-corner"></div>${heads}${gut}${cols}</div></div>`;
  }
  /* semana en móvil: selector de días y lista por profesional */
  function weekList() {
    const mon = monday(ui.bdate), days = Array.from({ length: 6 }, (_, i) => addDays(mon, i));
    const sel = days.includes(ui.bdate) ? ui.bdate : days[5];
    const count = (d) => db.data.appts.filter((a) => a.date === d).length;
    const chips = days.map((d) => { const n = count(d); return `<button class="${d === today() ? "cx-is-today" : ""}" data-do="wd-${d}" aria-pressed="${d === sel}" aria-label="${long(d)}${d === today() ? ", hoy" : ""}, ${n === 1 ? "1 cita" : n ? n + " citas" : "sin citas"}"><span>${fmt(d, { weekday: "short" }).replace(".", "")}</span><b>${+d.slice(8)}</b><i class="${n ? "cx-dot" : ""}" aria-hidden="true"></i></button>`; }).join("");
    const state = (a) => {
      if (a.id === ui.mine) return ["new", "Nueva"];
      const t = today(), m = nowMin();
      if (a.date < t || (a.date === t && a.start + a.dur <= m)) return ["past", "Pasada"];
      return a.date === t && a.start <= m ? ["now", "En curso"] : ["next", "Próxima"];
    };
    const row = (x) => {
      const time = `<time>${hm(x.start)}<small>${hm(x.end ?? x.start + x.dur)}</small></time>`;
      if (x.end != null) return `<li><button class="cx-li" data-do="bk-${x.id}" style="--fg:var(--ux-line2)">${time}<span><b>Bloqueado</b><small>No se puede reservar</small></span></button></li>`;
      const s = svc(x.svc), [k, t] = state(x);
      return `<li><button class="cx-li" data-do="ap-${x.id}" style="--fg:${s.fg}">${time}<span><b>${esc(x.name)}</b><small>${s.n}</small></span><em class="cx-st cx-st-${k}">${t}</em></button></li>`;
    };
    const groups = PROS.map((p) => {
      const list = [...db.data.appts, ...db.data.blocks].filter((x) => x.date === sel && x.pro === p.id).sort((a, b) => a.start - b.start);
      const n = list.filter((x) => x.end == null).length;
      return list.length ? `<h5>${av(p)}${p.n}<small>${n === 1 ? "1 cita" : n + " citas"}</small></h5><ul>${list.map(row).join("")}</ul>` : "";
    }).join("");
    const empty = `<div class="ux-empty">${icon("calendar")}<p>${ranges(sel).length ? "Sin citas este día." : "Cerrado este día."}</p></div>`;
    return `<div class="cx-days" role="group" aria-label="Días de la semana">${chips}</div><div class="cx-dlist" aria-label="Citas del ${long(sel).toLowerCase()}" role="region">${groups || empty}</div>`;
  }
  function settings() {
    const d = db.data;
    const range = (w, i, name) => { const r = d.hours[w]?.[i]; return `<div class="cx-rg" role="group" aria-label="${name}"><input type="time" step="900" data-h="${w}-${i}-0" aria-label="${name}, abre" value="${r ? hm(r[0]) : ""}"><span>–</span><input type="time" step="900" data-h="${w}-${i}-1" aria-label="${name}, cierra" value="${r ? hm(r[1]) : ""}"></div>`; };
    return `<div class="cx-scroll"><div class="cx-set">
      <section class="cx-box"><h4 class="cx-h">Horario</h4><p>Mañana y tarde, entre las 08:00 y las 20:30. Borra las dos horas de un tramo para cerrarlo. Domingos cerrado.</p>
      ${["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"].map((n, k) => `<div class="cx-hr"><b>${n}</b>${range(k + 1, 0, n + " mañana")}${range(k + 1, 1, n + " tarde")}</div>`).join("")}</section>
      <section class="cx-box"><h4 class="cx-h">Servicios</h4><p>Duración y precio de ejemplo. Los cambios se ven en el lado del cliente; las citas ya dadas no cambian.</p>
      ${SERVICES.map((s) => `<div class="cx-sv"><b>${s.n}</b><label class="ux-field">Minutos<input type="number" min="15" max="120" step="5" data-s="${s.id}-d" value="${d.services[s.id].d}"></label><label class="ux-field">Precio (€)<input type="number" min="0" max="500" step="1" data-s="${s.id}-p" value="${d.services[s.id].p}"></label></div>`).join("")}</section></div></div>`;
  }
  function bizView() {
    const mon = monday(ui.bdate);
    const title = ui.settings ? "Ajustes" : ui.view === "dia" ? long(ui.bdate) : `${fmt(mon, { day: "numeric", month: "short" })} – ${fmt(addDays(mon, 5), { day: "numeric", month: "short", year: "numeric" })}`;
    const bar = ui.settings
      ? `<div class="cx-bar"><h4>${title}</h4><button class="cx-act cx-back" data-do="settings">${icon("left")}<span class="cx-lbl">Volver a la agenda</span></button></div>`
      : `<div class="cx-bar"><div class="ux-seg" role="group" aria-label="Vista"><button data-do="w-dia" aria-pressed="${ui.view === "dia"}">Día</button><button data-do="w-semana" aria-pressed="${ui.view === "semana"}">Semana</button></div>
        <div class="cx-nav"><button data-do="today">Hoy</button><button class="ux-icon" data-do="prev" aria-label="Anterior">${icon("left")}</button><button class="ux-icon" data-do="next" aria-label="Siguiente">${icon("right")}</button></div>
        <h4 aria-live="polite">${title}</h4><button class="cx-act" data-do="block" title="Bloquear hueco">${icon("lock")}<span class="cx-lbl">Bloquear hueco</span></button><button class="cx-act" data-do="settings" title="Ajustes">${icon("sliders")}<span class="cx-lbl">Ajustes</span></button></div>`;
    if (!ui.settings && ui.view === "semana" && phone()) return bar + weekList();
    return bar + (ui.settings ? settings() : agenda() + `<p class="cx-hint">${matchMedia("(pointer:coarse)").matches ? "Mantén pulsada una cita para arrastrarla. Toca un hueco libre para bloquearlo." : "Arrastra una cita para moverla. Arrastra sobre un hueco libre para bloquearlo."}</p>`);
  }

  /* ---------- pintado ---------- */
  function render(scrollTo) {
    QH = narrow() ? QH_TOUCH : QH_DESK;
    const old = view.querySelector(".cx-agenda,.cx-scroll,.cx-dlist"), pos = old && { c: old.className, t: old.scrollTop, l: old.scrollLeft };
    app.querySelector('[data-do="m-cliente"]').setAttribute("aria-pressed", ui.mode === "cliente");
    app.querySelector('[data-do="m-negocio"]').setAttribute("aria-pressed", ui.mode === "negocio");
    show(ui.mode === "cliente" ? clientView() : bizView(), view);
    const el = view.querySelector(".cx-agenda,.cx-scroll,.cx-dlist");
    if (el && pos && el.className === pos.c) { el.scrollTop = pos.t; el.scrollLeft = pos.l; }
    if (scrollTo === "top" && el) el.scrollTop = 0;
  }
  const into = (sel, block = "start") => q(sel)?.scrollIntoView({ block, inline: "nearest", behavior: still() ? "auto" : "smooth" });
  function scrollAgenda(min) { const el = q(".cx-agenda"); if (el) el.scrollTop = Math.max(0, top(min) - 40); }
  const narrow = () => app.clientWidth <= 860;
  const phone = () => app.clientWidth <= 600;
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* al abrir la agenda: la hora actual si es hoy y está dentro de la rejilla; si no, la primera cita */
  function openAgenda() {
    const now = nowMin(), mon = monday(ui.bdate);
    const inView = (d) => (ui.view === "semana" ? monday(d) === mon : d === ui.bdate);
    const starts = [...db.data.appts, ...db.data.blocks].filter((x) => inView(x.date)).map((x) => x.start);
    scrollAgenda(inView(today()) && now > G0 && now < G1 ? now - 60 : starts.length ? Math.min(...starts) : 540);
  }
  /* pliega o despliega el calendario con una transición corta de altura */
  function foldCal(fold) {
    const from = q(".cx-cal")?.offsetHeight;
    ui.fold = fold; render(fold ? "top" : undefined);
    const el = q(".cx-cal");
    if (from && el && !still() && el.offsetHeight !== from) el.animate([{ height: from + "px", overflow: "hidden" }, { height: el.offsetHeight + "px", overflow: "hidden" }], { duration: 220, easing: "ease-out" });
  }
  const focusDay = () => q(`[data-do="d-${ui.date}"]`)?.focus({ preventScroll: true });
  /* semana anterior o siguiente con el calendario plegado */
  function shiftWeek(dir, want) {
    if (!canWeek(dir)) return false;
    const mon = addDays(monday(ui.date), dir * 7), ok = (d) => d >= today() && d.slice(0, 7) <= lastMonth() && slots(d).length;
    let d = want || addDays(ui.date, dir * 7);
    if (!want && !ok(d)) d = Array.from({ length: 7 }, (_, i) => addDays(mon, i)).find(ok) || (d < today() ? today() : d);
    ui.date = d; ui.month = d.slice(0, 7); ui.pick = null; render();
    say(long(d));
    return true;
  }

  function setMonth(m) {
    ui.month = m; ui.loading = true; ui.pick = null; ui.date = null; render();
    later(() => { ui.loading = false; const f = nextFree(m === today().slice(0, 7) ? today() : m + "-01"); ui.date = f?.startsWith(m) ? f : null; render(); }, 300);
  }
  function toWhen() {
    ui.step = 2; ui.pick = null; ui.time = null; ui.fold = false;
    if (!ui.date || !slots(ui.date).length) ui.date = nextFree(today());
    ui.month = (ui.date || today()).slice(0, 7);
  }
  function taken() {
    ui.note = "Esa hora acaba de ocuparse. Elige otra, por favor."; ui.step = 2; ui.pick = null; ui.time = null;
    render("top"); say(ui.note);
  }

  function submit(form) {
    const f = Object.fromEntries(new FormData(form));
    ui.form = f;
    const e = {};
    if (f.name.trim().length < 2) e.name = "Escribe tu nombre.";
    if (!/^(\+?34)?[6789]\d{8}$/.test(f.phone.replace(/[\s.-]/g, ""))) e.phone = "Escribe un teléfono de 9 cifras, por ejemplo 600 000 000.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Revisa el correo: debe tener el formato nombre@dominio.es.";
    ui.errors = e;
    if (Object.keys(e).length) { render(); q(`#cx-${Object.keys(e)[0]}`)?.focus(); return say("Revisa los campos marcados."); }
    const s = svc(ui.svc), free = freePros(ui.date, ui.time, s.d);
    if (!free.length || !inHours(ui.date, ui.time, s.d)) return taken();
    const load = (p) => db.data.appts.filter((a) => a.date === ui.date && a.pro === p.id).length;
    const who = free.sort((a, b) => load(a) - load(b))[0];
    ui.changed = ui.moving;
    if (ui.moving) db.data.appts = db.data.appts.filter((a) => a.id !== ui.mine);
    ui.mine = "c" + uid();
    db.data.appts.push({ id: ui.mine, date: ui.date, start: ui.time, dur: s.d, pro: who.id, svc: ui.svc, name: f.name.trim(), phone: f.phone, email: f.email.trim(), notes: f.notes });
    db.save();
    ui.news = ui.mine; ui.moving = false; ui.step = 4; ui.note = "";
    render("top"); say("Cita guardada."); q(".cx-done h3")?.focus({ preventScroll: true });
  }

  function ics() {
    const a = mine(), s = svc(a.svc), p = pro(a.pro);
    const t = (m) => a.date.replace(/-/g, "") + "T" + hm(m).replace(":", "") + "00";
    const x = (v) => v.replace(/([\\;,])/g, "\\$1");
    const tz = ["BEGIN:VTIMEZONE", "TZID:Europe/Madrid", "BEGIN:STANDARD", "DTSTART:19701025T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "END:STANDARD",
      "BEGIN:DAYLIGHT", "DTSTART:19700329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "END:DAYLIGHT", "END:VTIMEZONE"];
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//RealTerms//Demo citas//ES", "CALSCALE:GREGORIAN", ...tz, "BEGIN:VEVENT", `UID:${a.id}@demo.invalid`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;TZID=Europe/Madrid:${t(a.start)}`, `DTEND;TZID=Europe/Madrid:${t(a.start + a.dur)}`,
      `SUMMARY:${x(`${s.n} · ${BIZ.name} (demo)`)}`, `LOCATION:${x(BIZ.addr)}`, `DESCRIPTION:${x(`Con ${p.n}. Cita de ejemplo, no es real.`)}`, "END:VEVENT", "END:VCALENDAR"];
    const url = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
    const l = document.createElement("a");
    l.href = url; l.download = "cita-estudio-alameda.ics";
    app.append(l); l.click(); l.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(app, "Archivo de calendario descargado.");
  }

  /* mover una cita con comprobaciones; devuelve el motivo si no se puede */
  function move(a, date, start, proId) {
    let why = "";
    if (!pro(proId).sv.includes(a.svc)) why = `${pro(proId).n.split(" ")[0]} no hace ${svc(a.svc).n.toLowerCase()}.`;
    else if (!inHours(date, start, a.dur)) why = "Queda fuera del horario de apertura.";
    else if (clash(date, start, a.dur, proId, a.id)) why = "Ese hueco ya está ocupado.";
    if (why) return why;
    Object.assign(a, { date, start, pro: proId });
    db.save();
    return "";
  }
  const moved = (a) => `Cita movida: ${short(a.date)}, ${hm(a.start)} con ${pro(a.pro).n.split(" ")[0]}.`;

  const options = (list, sel) => list.map(([v, t]) => `<option value="${v}" ${String(v) === String(sel) ? "selected" : ""}>${t}</option>`).join("");
  const times = (from, to) => Array.from({ length: (to - from) / 15 + 1 }, (_, i) => [from + i * 15, hm(from + i * 15)]);

  function openAppt(id) {
    const a = db.data.appts.find((x) => x.id === id);
    if (!a) return;
    const s = svc(a.svc);
    modal(app, {
      title: a.name,
      body: `<dl class="cx-dl" style="margin:0;padding:var(--ux-4) 0"><dt>Servicio</dt><dd>${s.n} · ${a.dur} min · ${eur(s.p)}</dd><dt>Cuándo</dt><dd>${long(a.date)}, ${hm(a.start)} – ${hm(a.start + a.dur)}</dd><dt>Con</dt><dd>${pro(a.pro).n}</dd><dt>Contacto</dt><dd>${esc(a.phone)}<br>${esc(a.email)}</dd>${a.notes ? `<dt>Notas</dt><dd>${esc(a.notes)}</dd>` : ""}</dl>
        <div class="ux-actions"><button class="ux-danger" data-act="cancel">Cancelar cita</button><button class="ux-primary" data-act="move">Mover</button></div>`,
      onAction(act, m) {
        m.close();
        if (act === "move") moveForm(a);
        else confirmCancel(a);
      },
    });
  }
  function moveForm(a) {
    modal(app, {
      title: "Mover cita",
      body: `<label class="ux-field">Día<input type="date" name="date" min="${today()}" value="${a.date}"></label>
        <div class="cx-two"><label class="ux-field">Hora<select name="start">${options(times(G0, G1 - 15), a.start)}</select></label><label class="ux-field">Profesional<select name="pro">${options(PROS.filter((p) => p.sv.includes(a.svc)).map((p) => [p.id, p.n]), a.pro)}</select></label></div>
        <p class="ux-err" role="alert"></p><div class="ux-actions"><button data-close>Volver</button><button class="ux-primary" data-act="save">Guardar</button></div>`,
      onAction(_, m) {
        const v = (n) => m.el.querySelector(`[name=${n}]`).value;
        const why = v("date") ? move(a, v("date"), +v("start"), v("pro")) : "Elige un día.";
        if (why) return (m.el.querySelector(".ux-err").textContent = why);
        m.close(); ui.bdate = a.date; render(); toast(app, moved(a));
      },
    });
  }
  function confirmCancel(a, client) {
    modal(app, {
      title: "¿Cancelar la cita?",
      body: `<p>${svc(a.svc).n}, ${long(a.date).toLowerCase()} a las ${hm(a.start)}. El hueco quedará libre.</p><div class="ux-actions"><button data-close>Mantener</button><button class="ux-danger" data-act="yes">Sí, cancelar</button></div>`,
      onAction(_, m) {
        m.close();
        db.data.appts = db.data.appts.filter((x) => x.id !== a.id);
        db.save();
        if (a.id === ui.mine) { ui.mine = null; ui.news = null; if (ui.step === 4) Object.assign(ui, { step: 0, svc: null, pro: null, date: null, time: null }); }
        render(client ? "top" : undefined);
        toast(app, "Cita cancelada. El hueco queda libre.");
      },
    });
  }
  function blockForm(p = "lucia", date = ui.bdate, start = 600, end = 660) {
    modal(app, {
      title: "Bloquear hueco",
      body: `<label class="ux-field">Profesional<select name="pro">${options(PROS.map((x) => [x.id, x.n]), p)}</select></label><label class="ux-field">Día<input type="date" name="date" value="${date}"></label>
        <div class="cx-two"><label class="ux-field">Desde<select name="start">${options(times(G0, G1 - 15), start)}</select></label><label class="ux-field">Hasta<select name="end">${options(times(G0 + 15, G1), Math.min(end, G1))}</select></label></div>
        <p class="ux-err" role="alert"></p><div class="ux-actions"><button data-close>Volver</button><button class="ux-primary" data-act="save">Bloquear</button></div>`,
      onAction(_, m) {
        const v = (n) => m.el.querySelector(`[name=${n}]`).value;
        const why = addBlock(v("pro"), v("date"), +v("start"), +v("end"));
        if (why) return (m.el.querySelector(".ux-err").textContent = why);
        m.close(); ui.bdate = v("date"); render(); scrollAgenda(+v("start")); toast(app, "Hueco bloqueado. El cliente ya no lo ve.");
      },
    });
  }
  function addBlock(p, date, start, end) {
    if (!date) return "Elige un día.";
    if (end <= start) return "La hora final debe ser posterior a la inicial.";
    if (clash(date, start, end - start, p)) return "Ahí ya hay una cita o un bloqueo.";
    db.data.blocks.push({ id: uid(), pro: p, date, start, end });
    db.save();
    return "";
  }

  /* ---------- eventos ---------- */
  let dragged = false;
  on((id, b) => {
    if (b.closest(".ux-veil")) return;
    if (dragged && /^(ap|bk)-/.test(id)) return;
    const [k, ...rest] = id.split("-"), v = rest.join("-");
    if (k === "m") {
      ui.mode = v;
      if (v === "negocio") {
        ui.settings = false;
        const a = ui.news && db.data.appts.find((x) => x.id === ui.news);
        if (a) { ui.bdate = a.date; ui.view = "dia"; }
        render(); if (a) scrollAgenda(a.start - 60); else openAgenda();
        if (a) { toast(app, `Nueva cita: ${a.name}, ${short(a.date)} a las ${hm(a.start)}.`); ui.news = null; }
      } else {
        if (ui.step === 4 && !mine()) Object.assign(ui, { step: 0, svc: null, pro: null, date: null, mine: null });
        render("top");
      }
    } else if (id === "reset") {
      db.reset(); const mode = ui.mode; ui = fresh(); ui.mode = mode; render("top"); if (mode === "negocio") openAgenda();
      toast(app, "Demo reiniciada.");
    } else if (k === "c") { ui.cat = v; render(); }
    else if (k === "v") {
      ui.svc = v; if (ui.pro && ui.pro !== "any" && !pro(ui.pro).sv.includes(v)) ui.pro = null;
      ui.step = 1; ui.time = null; render(narrow() ? "top" : undefined); say("Elige profesional.");
    } else if (k === "p") { ui.pro = v; ui.date = null; ui.note = ""; toWhen(); render("top"); say("Elige día y hora."); }
    else if (k === "s") { ui.step = +v; ui.pick = null; if (+v === 2) toWhen(); else ui.note = ""; render("top"); }
    else if (id === "mprev" || id === "mnext") { const d = day(ui.month + "-01"); d.setMonth(d.getMonth() + (id === "mnext" ? 1 : -1)); setMonth(iso(d).slice(0, 7)); }
    else if (k === "d") {
      const off = b.getAttribute("aria-disabled") === "true";
      if (off && v < today()) return;
      ui.date = v; ui.pick = null;
      if (!off && !v.startsWith(ui.month)) ui.month = v.slice(0, 7);
      if (phone()) { foldCal(true); focusDay(); say(`${long(v)}. Elige hora.`); }
      else { render(); if (narrow()) into(".cx-slots"); }
    } else if (id === "unfold") {
      foldCal(false); focusDay();
    } else if (id === "wprev" || id === "wnext") {
      shiftWeek(id === "wnext" ? 1 : -1); (q(`[data-do="${id}"]:not(:disabled)`) || q(`[data-do="d-${ui.date}"]`))?.focus({ preventScroll: true });
    } else if (k === "wd") {
      ui.bdate = v; render("top"); q(`[data-do="${id}"]`)?.focus({ preventScroll: true });
    } else if (id === "nextfree") {
      ui.date = nextFree(addDays(ui.date, 1)); ui.month = ui.date.slice(0, 7); ui.pick = null; render();
    } else if (k === "h") {
      ui.pick = +v; ui.note = ""; render(); q('[data-do^="ok-"]')?.focus({ preventScroll: true });
    } else if (k === "ok") {
      const s = svc(ui.svc);
      if (!freePros(ui.date, +v, s.d).length) return taken();
      ui.time = +v; ui.step = 3; ui.errors = {}; render("top");
    } else if (id === "ics") ics();
    else if (id === "change") {
      const a = mine(); ui.moving = true; ui.svc = a.svc; ui.date = a.date; ui.form = { name: a.name, phone: a.phone, email: a.email, notes: a.notes }; toWhen(); render("top"); say("Elige la nueva hora. La actual se libera al confirmar.");
    } else if (id === "cancel") confirmCancel(mine(), true);
    else if (k === "w") { ui.view = v; render(); openAgenda(); }
    else if (id === "today") { ui.bdate = today(); render(); }
    else if (id === "prev" || id === "next") {
      const dir = id === "next" ? 1 : -1;
      ui.bdate = addDays(ui.bdate, dir * (ui.view === "semana" ? 7 : 1));
      if (ui.view === "dia" && day(ui.bdate).getDay() === 0) ui.bdate = addDays(ui.bdate, dir);
      render();
    } else if (id === "settings") { ui.settings = !ui.settings; render("top"); if (!ui.settings) openAgenda(); }
    else if (id === "block") blockForm();
    else if (k === "ap") openAppt(v);
    else if (k === "bk") {
      const x = db.data.blocks.find((y) => y.id === v);
      modal(app, {
        title: "Hueco bloqueado",
        body: `<p>${pro(x.pro).n} · ${long(x.date)}, ${hm(x.start)} – ${hm(x.end)}</p><div class="ux-actions"><button data-close>Volver</button><button class="ux-primary" data-act="free">Quitar bloqueo</button></div>`,
        onAction(_, m) { m.close(); db.data.blocks = db.data.blocks.filter((y) => y.id !== v); db.save(); render(); toast(app, "Bloqueo quitado."); },
      });
    }
  });

  const opt = { signal };
  app.addEventListener("submit", (e) => { e.preventDefault(); submit(e.target); }, opt);
  app.addEventListener("input", (e) => { if (e.target.form && e.target.name) ui.form[e.target.name] = e.target.value; }, opt);
  app.addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.s) {
      const [id, k] = t.dataset.s.split("-"), n = Number(t.value);
      if (t.value === "" || n < +t.min || n > +t.max) { t.value = db.data.services[id][k]; return toast(app, `Escribe un valor entre ${t.min} y ${t.max}.`, true); }
      db.data.services[id][k] = Math.round(n); db.save(); t.value = db.data.services[id][k]; toast(app, "Servicio guardado.");
    } else if (t.dataset.h) {
      const [w, i] = t.dataset.h.split("-").map(Number);
      const [a, b] = [0, 1].map((j) => app.querySelector(`[data-h="${w}-${i}-${j}"]`));
      if (!a.value && !b.value) db.data.hours[w][i] = null;
      else if (a.value && b.value) {
        const r = [mins(a.value), mins(b.value)], other = db.data.hours[w][1 - i];
        if (r[0] >= r[1] || r[0] < G0 || r[1] > G1 || (other && r[0] < other[1] && other[0] < r[1])) return toast(app, "Revisa el tramo: de 08:00 a 20:30, sin solaparse.", true);
        db.data.hours[w][i] = r;
      } else return;
      db.save(); toast(app, "Horario guardado.");
    }
  }, opt);

  app.addEventListener("keydown", (e) => {
    const cell = e.target.closest?.(".cx-d"), ap = e.target.closest?.(".cx-ap");
    if (cell) {
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      e.preventDefault();
      const to = addDays(cell.dataset.do.slice(2), step);
      const next = q(`[data-do="d-${to}"]`);
      if (next) { cell.tabIndex = -1; next.tabIndex = 0; next.focus(); }
      else if (folded() && to >= today() && to.slice(0, 7) <= lastMonth() && shiftWeek(step < 0 ? -1 : 1, to)) focusDay();
    } else if (ap && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      const a = db.data.appts.find((x) => x.id === ap.dataset.id);
      const why = move(a, a.date, a.start + (e.key === "ArrowDown" ? 15 : -15), a.pro);
      if (why) return toast(app, why, true);
      render(); q(`[data-id="${a.id}"]`)?.focus({ preventScroll: true }); q(`[data-id="${a.id}"]`)?.scrollIntoView({ block: "nearest" }); toast(app, moved(a));
    }
  }, opt);

  /* arrastrar citas (ratón, lápiz o pulsación larga) y seleccionar huecos */
  let drag = null;
  const colAt = (x) => [...app.querySelectorAll(".cx-col")].find((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right; });
  const quarter = (col, y) => G0 + Math.floor((y - col.getBoundingClientRect().top) / QH) * 15;
  app.addEventListener("pointerdown", (e) => {
    dragged = false;
    if (e.button !== 0 || ui.mode !== "negocio" || drag) return;
    const col = e.target.closest(".cx-col"), el = e.target.closest(".cx-ap");
    if (!col) return;
    const touch = e.pointerType === "touch";
    if (el && ui.view === "dia") {
      drag = { type: "move", el, x: e.clientX, y: e.clientY, grab: e.clientY - el.getBoundingClientRect().top, id: e.pointerId, on: false, ready: !touch };
      if (touch) drag.timer = setTimeout(() => { if (drag) { drag.ready = true; el.classList.add("cx-drag"); navigator.vibrate?.(15); } }, 300);
    } else if (!el && !e.target.closest(".cx-bk") && ui.view === "dia") {
      drag = { type: "sel", col, x: e.clientX, y: e.clientY, from: quarter(col, e.clientY), id: e.pointerId, on: false, ready: !touch, touch };
    }
  }, opt);
  window.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dist = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    if (!drag.ready) { if (dist > 8) end(); return; }
    if (!drag.on && dist < 5) return;
    drag.on = dragged = true;
    const ag = q(".cx-agenda"), r = ag.getBoundingClientRect();
    if (e.clientY > r.bottom - 36) ag.scrollTop += 12; else if (e.clientY < r.top + 90) ag.scrollTop -= 12;
    if (drag.type === "move") {
      const a = db.data.appts.find((x) => x.id === drag.el.dataset.id), col = colAt(e.clientX) || drag.el.parentElement;
      const start = Math.max(G0, Math.min(G1 - a.dur, G0 + Math.round((e.clientY - drag.grab - col.getBoundingClientRect().top) / QH) * 15));
      if (col !== drag.el.parentElement) { col.append(drag.el); }
      drag.el.classList.add("cx-drag");
      drag.el.style.top = top(start) + "px";
      drag.el.querySelector("span").textContent = hm(start);
      drag.to = { start, pro: col.dataset.pro, date: col.dataset.date };
    } else {
      const q2 = Math.max(G0, Math.min(G1 - 15, quarter(drag.col, e.clientY)));
      const from = Math.max(G0, Math.min(drag.from, q2)), to = Math.min(G1, Math.max(drag.from, q2) + 15);
      drag.ghost ??= drag.col.appendChild(Object.assign(document.createElement("div"), { className: "cx-sel" }));
      drag.ghost.style.cssText = `top:${top(from)}px;height:${top(to) - top(from)}px`;
      drag.ghost.textContent = `${hm(from)} – ${hm(to)}`;
      drag.to = { from, to };
    }
  }, opt);
  function end() { if (!drag) return; clearTimeout(drag.timer); drag.el?.classList.remove("cx-drag"); drag.ghost?.remove(); drag = null; }
  window.addEventListener("pointerup", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; end();
    if (d.type === "move" && d.on) {
      const a = db.data.appts.find((x) => x.id === d.el.dataset.id);
      const why = move(a, d.to.date, d.to.start, d.to.pro);
      render(); toast(app, why ? why + " La cita vuelve a su sitio." : moved(a), !!why);
    } else if (d.type === "sel") {
      if (d.on) {
        const why = addBlock(d.col.dataset.pro, d.col.dataset.date, d.to.from, d.to.to);
        render(); toast(app, why || "Hueco bloqueado. El cliente ya no lo ve.", !!why);
      } else if (d.touch && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) {
        const s = Math.max(G0, Math.floor(d.from / 30) * 30);
        blockForm(d.col.dataset.pro, d.col.dataset.date, s, s + 60);
      }
    }
    setTimeout(() => (dragged = false), 50);
  }, opt);
  window.addEventListener("pointercancel", () => { const moving = drag?.on; end(); if (moving) render(); }, opt);
  app.addEventListener("touchmove", (e) => { if (drag?.ready && drag.type === "move") e.preventDefault(); }, { passive: false, signal });
  app.addEventListener("contextmenu", (e) => { if (e.target.closest(".cx-col")) e.preventDefault(); }, opt);
  const clock = setInterval(() => { const l = q(".cx-now"); if (l) l.style.top = top(nowMin()) + "px"; }, 60000);
  signal.addEventListener("abort", () => { clearInterval(clock); end(); }, { once: true });

  let size = `${phone()}${narrow()}`;
  const ro = new ResizeObserver(() => { const s = `${phone()}${narrow()}`; if (s !== size && app.clientWidth) { size = s; render(); } });
  ro.observe(app);
  signal.addEventListener("abort", () => ro.disconnect(), { once: true });

  render("top");
}
