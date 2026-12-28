(function () {
'use strict';
const M = window.Motor, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], main = $('#main');
const KEY = 'kerfwell-sample-2';
/* Text typed or imported by people never goes through the HTML parser: tx() leaves a numbered gap and .html fills it with a text node. */
const gaps = [], tx = s => `<u-t data-i="${gaps.push(String(s == null ? '' : s)) - 1}"></u-t>`;
Object.defineProperty(Element.prototype, 'html', { set(h) { this.innerHTML = h; this.querySelectorAll('u-t').forEach(n => n.replaceWith(document.createTextNode(gaps[n.dataset.i]))); gaps.length = 0; } });
const gbp = (v, d) => (v < 0 ? '−£' : '£') + Math.abs(v).toLocaleString('en-GB', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
const hrs = h => (Math.round(h * 100) / 100).toLocaleString('en-GB') + ' h';
const day = (s, o) => M.date(s).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' });
const long = s => day(s, { day: 'numeric', month: 'long', year: 'numeric' });
const today = () => M.iso(new Date());
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const say = t => { $('#say').textContent = t; };
const STAGE = { new: 'New request', quoted: 'Quote sent', accepted: 'Accepted', planned: 'In the plan', done: 'Fitted' };
const icon = { reset: '<svg viewBox="0 0 20 20"><path d="M4 10a6 6 0 1 0 2-4.5M4 3v4h4"/></svg>', back: '<svg viewBox="0 0 20 20"><path d="M12 4l-6 6 6 6"/></svg>', next: '<svg viewBox="0 0 20 20"><path d="M8 4l6 6-6 6"/></svg>' };
const mark = '<svg class="mk" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 27 16 4l13 23zM3 20h26"/></svg>';

/* ---------- state ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
function seed() {
  const t = M.open(today()), R = clone(M.RATES), d = n => M.step(t, n);
  const j = (id, name, town, cfg, stage, made, wanted, x) => ({ id, name, town, email: name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', note: '', cfg, stage, made: d(made), wanted: d(wanted), margin: null, disc: 0, deposit: null, rates: null, sent: null, accepted: null, alloc: [], ...x });
  const jobs = [
    j(1041, 'Priya Raman', 'Millbrook', { w: 1800, h: 2300, d: 600, bays: ['rail', 'drawers'], mat: 'chalk', handle: 'edge', light: false }, 'done', -32, -4),
    j(1042, 'Tom Ashdown', 'Castle Lane', { w: 2650, h: 2450, d: 600, bays: ['double', 'drawers', 'rail'], mat: 'walnut', handle: 'bar', light: true }, 'planned', -24, 6),
    j(1043, 'Elena Marsh', 'Fernhill', { w: 1500, h: 2200, d: 580, bays: ['rail', 'shelves'], mat: 'oak', handle: 'knob', light: false }, 'planned', -21, 8),
    j(1044, 'Owen Pryce', 'Station Road', { w: 2100, h: 2400, d: 620, bays: ['double', 'shelves', 'rail'], mat: 'ink', handle: 'bar', light: false }, 'planned', -17, 12, { disc: 5 }),
    j(1045, 'Grace Okafor', 'Millbrook', { w: 2400, h: 2350, d: 600, bays: ['rail', 'drawers', 'double'], mat: 'oak', handle: 'edge', light: true }, 'accepted', -11, 14),
    j(1046, 'Daniel Holt', 'Quay Street', { w: 1200, h: 2100, d: 560, bays: ['drawers', 'rail'], mat: 'ink', handle: 'knob', light: false }, 'quoted', -7, 22),
    j(1047, 'Marta Lindqvist', 'Fernhill', { w: 2750, h: 2500, d: 640, bays: ['double', 'drawers', 'shelves', 'rail'], mat: 'chalk', handle: 'push', light: true }, 'quoted', -5, 25, { disc: 12, note: 'Has a second quote from another maker.' }),
    j(1048, 'Samuel Reyes', 'Castle Lane', { w: 1650, h: 2380, d: 600, bays: ['shelves', 'rail'], mat: 'walnut', handle: 'push', light: false }, 'new', -1, 28, { note: 'Sloping floor, about 10 mm across the width.' })
  ];
  let busy = []; const lead = (o, from) => weeks(M.plan(M.make(o.cfg).hours, from, busy, M.caps(R)), from); const start = { 1041: -14, 1042: -2, 1043: 0, 1044: 2 };
  jobs.forEach(o => {
    if (o.stage === 'new') return;
    o.rates = clone(R); o.margin = R.margin; const p = priceOf(o, R);
    o.sent = { day: M.step(o.made, 1), rev: 1, net: p.net, margin: o.margin, disc: o.disc, deposit: R.deposit, lead: lead(o, d(1)), cfg: JSON.stringify(o.cfg) };
    if (o.stage !== 'quoted') o.accepted = { day: M.step(o.made, 4), name: o.name };
    if (start[o.id] != null) { o.alloc = M.plan(M.make(o.cfg).hours, d(start[o.id]), busy, M.caps(R)); busy = busy.concat(o.alloc); }
  });
  return { v: 2, seeded: today(), touched: false, rates: R, materials: [], nextMat: 1, jobs, nextId: 1049, draft: { w: 2400, h: 2400, d: 600, bays: ['double', 'drawers', 'shelves'], mat: 'oak', handle: 'bar', light: true } };
}
const weeks = (a, from) => a ? Math.max(2, Math.ceil((M.date(a.map(x => x.day).sort().pop()) - M.date(from)) / 6048e5) + 1) : 0;   // one spare week; 0 = to be agreed

/* ---------- strict reading of saved or imported data: only known fields, in known ranges ---------- */
const rateRange = p => p === 'margin' ? [0, 80] : p === 'deposit' ? [0, 100, 1] : p === 'vat' ? [0, 100] : p === 'people' ? [1, 50, 1] : p === 'shift' ? [1, 24] : p === 'valid' ? [1, 365, 1] : p.startsWith('cap.') ? [1, 80] : [0, 9999];
function readState(o) {
  const no = t => { throw new Error(t); };
  const obj = (x, keys, at) => { if (!x || typeof x !== 'object' || Array.isArray(x)) no(at + ' is missing'); const k = Object.keys(x); if (k.length !== keys.length || !keys.every(q => k.includes(q))) no(at + ' has missing or unknown fields'); return x; };
  const num = (v, lo, hi, at, whole) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi && (!whole || Number.isInteger(v)) ? v : no(at + ' is out of range');
  const str = (v, lo, hi, at) => typeof v === 'string' && v.trim().length >= lo && v.length <= hi ? v : no(at + ' is not valid text');
  const one = (v, set, at) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(set, v) ? v : no(at + ' is not known');
  const bool = (v, at) => typeof v === 'boolean' ? v : no(at + ' is not valid');
  const dy = (v, at) => isDay(v) ? v : no(at + ' is not a real date');
  const arr = (v, max, at) => Array.isArray(v) && v.length <= max ? v : no(at + ' is not a valid list');
  obj(o, ['v', 'seeded', 'touched', 'rates', 'materials', 'nextMat', 'jobs', 'nextId', 'draft'], 'The backup');
  if (o.v !== 2) no('This backup comes from another version');
  const mats = { oak: 1, walnut: 1, chalk: 1, ink: 1 }, names = new Set(Object.keys(mats).map(k => M.FINISH[k].name.toLowerCase()));
  const nextMat = num(o.nextMat, 1, 1e6, 'Material counter', 1);
  const materials = arr(o.materials, 40, 'Materials').map(m => {
    obj(m, ['id', 'name', 'tone'], 'A material');
    if (typeof m.id !== 'string' || !/^c[1-9]\d{0,5}$/.test(m.id) || mats[m.id] || +m.id.slice(1) >= nextMat) no('A material has a wrong code');
    if (typeof m.tone !== 'string' || !/^#[0-9a-f]{6}$/i.test(m.tone)) no('A material has a wrong colour');
    const n = str(m.name, 1, 40, 'A material name'), low = n.trim().toLowerCase(); if (names.has(low)) no('Two materials share a name'); names.add(low); mats[m.id] = 1; return { id: m.id, name: n, tone: m.tone };
  });
  const rates = (x, at, exact) => {
    obj(x, Object.keys(M.RATES), at); const out = {};
    for (const k of Object.keys(M.RATES)) {
      if (typeof M.RATES[k] !== 'object') { const [a, b, w] = rateRange(k); out[k] = num(x[k], a, b, at + ' ' + k, w); continue; }
      const base = Object.keys(M.RATES[k]), extra = k !== 'sheet' || !x[k] ? [] : exact ? materials.map(m => m.id) : Object.keys(x[k]).filter(q => /^c[1-9]\d{0,5}$/.test(q));
      obj(x[k], base.concat(extra), at + ' ' + k); out[k] = {}; for (const q of base.concat(extra)) { const [a, b] = rateRange(k + '.' + q); out[k][q] = num(x[k][q], a, b, at + ' ' + q); }
    }
    return out;
  };
  const cfg = (c, at) => {
    obj(c, ['w', 'h', 'd', 'bays', 'mat', 'handle', 'light'], at); const L = M.LIMITS, [a, b] = M.bayRange(num(c.w, ...L.w, at + ' width', 1)), bays = arr(c.bays, 5, at + ' bays').map(t => one(t, M.BAY, at + ' bay'));
    if (bays.length < a || bays.length > b) no(at + ' has the wrong number of bays for its width');
    return { w: c.w, h: num(c.h, ...L.h, at + ' height', 1), d: num(c.d, ...L.d, at + ' depth', 1), bays, mat: one(c.mat, mats, at + ' finish'), handle: one(c.handle, M.HANDLE, at + ' handle'), light: bool(c.light, at + ' light') };
  };
  const seen = new Set(), R = rates(o.rates, 'Prices', true);
  materials.forEach(m => { M.FINISH[m.id] = M.FINISH[m.id] || { name: '', grain: false, tone: m.tone }; });   // the engine needs the codes to check hours
  const jobs = arr(o.jobs, 2000, 'Jobs').map(j => {
    obj(j, ['id', 'name', 'town', 'email', 'note', 'cfg', 'stage', 'made', 'wanted', 'margin', 'disc', 'deposit', 'rates', 'sent', 'accepted', 'alloc'], 'A job');
    const id = num(j.id, 1, 999999, 'A job number', 1), at = 'Job ' + id; if (seen.has(id)) no(at + ' appears twice'); seen.add(id);
    const c = cfg(j.cfg, at), stage = one(j.stage, STAGE, at + ' stage'), i = ORDER.indexOf(stage);
    const pct = (v, hi, t) => v === null ? null : num(v, 0, hi, at + ' ' + t);
    const out = { id, name: str(j.name, 1, 80, at + ' name'), town: str(j.town, 1, 80, at + ' place'), email: str(j.email, 0, 120, at + ' email'), note: str(j.note, 0, 600, at + ' note'), cfg: c, stage, made: dy(j.made, at + ' date'), wanted: dy(j.wanted, at + ' wanted date'), margin: pct(j.margin, 80, 'margin'), disc: num(j.disc, 0, 30, at + ' discount'), deposit: pct(j.deposit, 100, 'deposit'), rates: j.rates === null ? null : rates(j.rates, at + ' prices'), sent: null, accepted: null, alloc: [] };
    if ((i >= 1) !== (j.sent !== null) || (i >= 1) !== (j.rates !== null) || (i >= 2) !== (j.accepted !== null)) no(at + ' does not match its stage');
    if (out.rates && out.rates.sheet[c.mat] === undefined) no(at + ' has no price for its finish');
    if (j.sent !== null) { const s = obj(j.sent, ['day', 'rev', 'net', 'margin', 'disc', 'deposit', 'lead', 'cfg'], at + ' quote'); let q; try { q = JSON.parse(str(s.cfg, 2, 400, at + ' quote')); } catch (e) { no(at + ' quote is damaged'); } out.sent = { day: dy(s.day, at + ' quote date'), rev: num(s.rev, 1, 999, at + ' revision', 1), net: num(s.net, 0, 1e7, at + ' quote price'), margin: num(s.margin, 0, 80, at + ' quote margin'), disc: num(s.disc, 0, 30, at + ' quote discount'), deposit: num(s.deposit, 0, 100, at + ' quote deposit'), lead: num(s.lead, 0, 200, at + ' quote time', 1), cfg: JSON.stringify(cfg(q, at + ' quote')) }; if (i >= 2 && changed(out)) no(at + ' was changed after it was accepted'); }
    if (j.accepted !== null) { const a = obj(j.accepted, ['day', 'name'], at + ' acceptance'); out.accepted = { day: dy(a.day, at + ' acceptance date'), name: str(a.name, 1, 80, at + ' acceptance name') }; }
    out.alloc = arr(j.alloc, 400, at + ' days').map(a => { obj(a, ['st', 'day', 'h'], at + ' day'); if (M.closed(dy(a.day, at + ' day'))) no(at + ' has work on a closed day'); return { st: one(a.st, M.STATION, at + ' station'), day: a.day, h: num(a.h, .01, 80, at + ' hours') }; });
    if ((i >= 3) !== out.alloc.length > 0) no(at + ' does not match its plan');
    if (i >= 3) { const H = M.make(c).hours; for (const st in H) if (Math.abs(out.alloc.filter(a => a.st === st).reduce((q, a) => q + a.h, 0) - H[st]) > .02) no(at + ' has the wrong hours in the plan'); if (M.inOrder(out.alloc)) no(at + ' has its steps out of order'); }
    return out;
  });
  const nextId = num(o.nextId, 1, 1e6, 'Job counter', 1); if (jobs.some(j => j.id >= nextId)) no('The job counter is behind the jobs');
  return { v: 2, seeded: dy(o.seeded, 'The start date'), touched: bool(o.touched, 'The backup'), rates: R, materials, nextMat, jobs, nextId, draft: cfg(o.draft, 'The customer design') };
}
const isDay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && M.iso(M.date(v)) === v;
/* The engine keeps one list of finishes; the ones added in Prices join it here. */
function finishes() { Object.keys(M.FINISH).forEach(k => { if (/^c\d/.test(k)) delete M.FINISH[k]; }); S.materials.forEach(m => { M.FINISH[m.id] = { name: m.name, grain: false, tone: m.tone }; }); }
const ORDER = ['new', 'quoted', 'accepted', 'planned', 'done'];
let S; try { S = readState(JSON.parse(localStorage.getItem(KEY))); } catch (e) { S = null; }
if (!S || (!S.touched && S.seeded !== today())) S = seed();
finishes();
const save = () => { S.touched = true; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: the sample still works until it is closed */ } };
const job = id => S.jobs.find(j => j.id === +id);
function priceOf(j, r) { return M.price(j.cfg, j.rates || r || S.rates, j.margin, j.disc); }
const dep = j => j.deposit == null ? (j.rates || S.rates).deposit : j.deposit;
function changed(j) { return j.sent !== null && (j.sent.deposit !== (j.deposit == null ? j.rates.deposit : j.deposit) || j.sent.margin !== j.margin || j.sent.disc !== j.disc || j.sent.cfg !== JSON.stringify(j.cfg)); }
const allAlloc = not => S.jobs.filter(j => j.id !== not).flatMap(j => j.alloc);
const fitted = j => j.alloc.length ? j.alloc.map(a => a.day).sort().pop() : null;

/* ---------- drawings, made from the same panels as the 3D view ---------- */
const TONE = { oak: '#cfa06a', walnut: '#77502f', chalk: '#efede6', ink: '#314a68' }, tone = k => TONE[k] || M.FINISH[k].tone;
function front(cfg, o) {
  o = o || {}; const b = M.make(cfg), c = b.cfg, H = c.h, W = c.w, pad = o.dims ? 230 : 12, f = tone(c.mat);
  const R = (s, fill, x) => `<rect x="${s.x - s.sx / 2}" y="${H - s.y - s.sy / 2}" width="${s.sx}" height="${s.sy}" fill="${fill}" ${x || ''}/>`;
  let g = b.solids.filter(s => s.key === 'back').map(s => R(s, '#e9edf1', 'stroke="none"')).join('');
  if (o.closed) {
    g += b.solids.filter(s => ['side', 'plinth', 'top'].includes(s.key)).map(s => R(s, f)).join('') + b.solids.filter(s => s.key === 'door').map(s => {
      const hx = s.x - s.hinge * (s.sx / 2 - 45), y = H - 1050; return R(s, f) + (c.handle === 'push' ? '' : c.handle === 'knob' ? `<circle cx="${hx}" cy="${y}" r="17" class="hd"/>` : `<path d="M${hx} ${y - 140}v280" class="hd"/>`); }).join('');
  } else {
    g += b.solids.filter(s => ['side', 'plinth', 'top', 'div', 'shelf', 'dfront'].includes(s.key)).map(s => R(s, s.board === 'finish' ? f : '#fff')).join('');
    if (o.peek) { const n = c.bays.length; g += b.solids.filter(s => s.key === 'door' && s.bay === n - 1).map(s => R(s, f)).join(''); }
    g += b.rods.filter(r => !o.peek || r.bay < c.bays.length - 1).map(r => `<path d="M${r.x - r.len / 2} ${H - r.y}h${r.len}" class="rd"/>`).join('');
  }
  if (o.dims) { const t = o.dims === true ? 74 : o.dims; g += `<g class="dm" font-size="${t}"><path d="M${-W / 2} ${H + 110}h${W}M${-W / 2} ${H + 70}v80M${W / 2} ${H + 70}v80M${-W / 2 - 110} 0v${H}M${-W / 2 - 150} 0h80M${-W / 2 - 150} ${H}h80"/><text x="0" y="${H + 110 + t * 1.15}" text-anchor="middle">${W}</text><text transform="translate(${-W / 2 - 135} ${H / 2}) rotate(-90)" text-anchor="middle">${H}</text></g>`; }
  const vb = [-W / 2 - pad, -12, W + pad + (o.dims ? 20 : 12), H + 12 + pad];
  return `<svg class="el" viewBox="${vb.join(' ')}" ${o.px ? `width="${vb[2] * o.px}" height="${vb[3] * o.px}"` : ''} role="img" aria-label="Front drawing, ${W} by ${H} mm${o.closed ? ', doors closed' : ', inside'}">${g}</svg>`;
}
const bayIcon = t => { const l = { rail: 'M4 9h24M9 9v22M14 9v24M19 9v20M24 9v23', double: 'M4 9h24M4 25h24M9 9v11M15 9v12M21 9v10M9 25v11M15 25v10M21 25v11', shelves: 'M4 9h24M4 16h24M4 23h24M4 30h24', drawers: 'M4 9h24M9 9v12M15 9v11M21 9v12M4 24h24M4 29h24M4 34h24M14 26.5h4M14 31.5h4M14 36.5h4' }[t]; return `<svg viewBox="0 0 32 42" aria-hidden="true"><path d="M4 3h24v36H4z"/><path d="${l}"/></svg>`; };

/* ---------- 3D ---------- */
let view = null, viewFail = false;
function stage(el, mode, cfg, intro) {
  if (viewFail) return fallback(el, cfg);
  try { if (!view) view = new window.Escena(); view.mount(el, mode); view.set(cfg, intro ? -1 : null); }
  catch (e) { viewFail = true; view = null; fallback(el, cfg); }
}
function fallback(el, cfg) { el.html = '<div class="nogl">' + front(cfg, { dims: true }) + '<p>This device cannot show 3D, so here is the drawing.</p></div>'; }

/* ---------- header ---------- */
function head(r) {
  const n = S.jobs.filter(j => j.stage === 'new').length, w = S.jobs.filter(j => j.stage === 'accepted').length;
  const a = (h, t, on, c) => `<a href="#/${h}" ${on ? 'aria-current="page"' : ''}>${t}${c ? `<b class="n">${c}</b>` : ''}</a>`;
  $('#top').html = `<a class="logo" href="#/design">${mark}<span>Kerfwell</span></a>
  <nav aria-label="Main"><span class="side">Customer</span>${a('design', 'Design', r === 'design')}<span class="side w">Workshop</span>${a('jobs', 'Jobs', ['jobs', 'job', 'quote', 'add'].includes(r), n)}${a('plan', 'Plan', r === 'plan', w)}${a('prices', 'Prices', r === 'prices')}</nav>
  <div class="smp"><span>Sample data, made-up brand</span><button type="button" id="reset" aria-label="Reset the sample">${icon.reset}<span>Reset</span></button></div>`;
  const b = $('#reset'); b.onclick = () => {
    if (b.dataset.sure) { try { localStorage.removeItem(KEY); } catch (e) { /* nothing stored */ } S = seed(); finishes(); ui.panel = 'make'; ui.sel = null; ui.prop = null; ui.week = 0; say('Sample reset.'); if (location.hash === '#/design') route(); else location.hash = '#/design'; return; }
    b.dataset.sure = 1; b.lastChild.textContent = 'Sure?'; b.setAttribute('aria-label', 'Press again to reset the sample'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.lastChild.textContent = 'Reset'; b.setAttribute('aria-label', 'Reset the sample'); } }, 3500);
  };
}

/* ---------- customer: design ---------- */
const ui = { panel: 'make', tab: 'size', bay: 1, open: false, sel: null, week: 0, prop: null, ex: 0, last: null };
const TAPE = [['w', 'Width'], ['h', 'Height'], ['d', 'Depth']];
function pageDesign() {
  document.title = 'Design your wardrobe | Kerfwell';
  main.className = 'design'; ui.open = false;
  main.html = `<section class="stage" aria-label="Your wardrobe in 3D"><div id="v3"></div><button type="button" class="bt lite" id="doors" aria-pressed="false">Open doors</button></section>
  <section class="panel" id="panel"></section>`;
  stage($('#v3'), 'shop', S.draft, true);
  if (view) view.onTap = () => $('#doors').click(); else $('#doors').hidden = true;
  $('#doors').onclick = () => { setOpen(!ui.open); };
  panel();
  if (ui.panel === 'make' && !matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(() => { if (main.className === 'design' && !ui.open) setOpen(true); }, 1300); else setOpen(true);
}
function setOpen(v) { ui.open = v; if (view) view.open(v); const b = $('#doors'); if (b) { b.textContent = v ? 'Close doors' : 'Open doors'; b.setAttribute('aria-pressed', v); } }
function panel() {
  const p = $('#panel');
  if (ui.panel === 'ask') return askForm(p);
  if (ui.panel === 'sent') return sentNote(p);
  const c = S.draft;
  p.html = `<div class="scroll"><h1>Design your wardrobe</h1>
  <div class="tabs" role="tablist" aria-label="What to change">${[['size', 'Size'], ['inside', 'Inside'], ['finish', 'Finish'], ['extras', 'Handles']].map(([k, t]) => `<button type="button" role="tab" id="t-${k}" aria-controls="s-${k}" aria-selected="${ui.tab === k}" data-tab="${k}">${t}</button>`).join('')}</div>
  <div class="sec" id="s-size" data-s="size"><h2>Size</h2>${TAPE.map(([k, t]) => tape(k, t, c[k])).join('')}</div>
  <div class="sec" id="s-inside" data-s="inside"><div class="row"><h2>Inside</h2><div class="stp"><button type="button" id="less" aria-label="One bay fewer">−</button><output id="nb"></output><button type="button" id="more" aria-label="One bay more">+</button></div></div><div id="bays"></div><div id="opts" class="opts" role="group" aria-label="What goes in this bay"></div></div>
  <div class="sec" id="s-finish" data-s="finish"><h2>Finish</h2><div class="fin">${Object.keys(M.FINISH).map(k => `<button type="button" data-mat="${k}"><i></i><span>${tx(M.FINISH[k].name)}</span></button>`).join('')}</div></div>
  <div class="sec" id="s-extras" data-s="extras"><h2>Handles and light</h2><div class="seg" role="group" aria-label="Handles">${Object.keys(M.HANDLE).map(k => `<button type="button" data-handle="${k}">${M.HANDLE[k]}</button>`).join('')}</div><label class="chk"><input type="checkbox" id="light" ${c.light ? 'checked' : ''}><span>Light inside every bay</span></label></div></div>
  <div class="pay"><div><b id="gross"></b><small>made and fitted, VAT included</small></div><button type="button" class="bt" id="ask">Ask for this quote</button></div>`;
  $$('[data-mat] i', p).forEach(i => { i.style.background = window.finishSwatch(i.parentNode.dataset.mat); });
  const tab = k => { ui.tab = k; $$('[data-tab]', p).forEach(b => b.setAttribute('aria-selected', b.dataset.tab === k)); $$('.sec', p).forEach(s => s.classList.toggle('on', s.dataset.s === k)); };
  $$('[data-tab]', p).forEach(b => b.onclick = () => { tab(b.dataset.tab); if (b.dataset.tab === 'inside') setOpen(true); }); tab(ui.tab);
  const put = (n, bay) => { S.draft = M.normal({ ...S.draft, ...n }); if (view) view.set(S.draft, bay); else fallback($('#v3'), S.draft); live(); save(); };
  $$('.tape', p).forEach(t => {
    const k = t.dataset.k, r = $('input[type=range]', t), n = $('input[type=number]', t);
    r.oninput = () => { n.value = r.value; put({ [k]: +r.value }); };
    n.onchange = () => { const v = Math.min(M.LIMITS[k][1], Math.max(M.LIMITS[k][0], Math.round(+n.value) || S.draft[k])); n.value = r.value = v; put({ [k]: v }); };
  });
  $('#less').onclick = () => put({ bays: S.draft.bays.slice(0, -1) }, -2); $('#more').onclick = () => { ui.bay = S.draft.bays.length; put({ bays: [...S.draft.bays, 'rail'] }, S.draft.bays.length); setOpen(true); };
  $$('[data-mat]', p).forEach(b => b.onclick = () => { put({ mat: b.dataset.mat }); setOpen(false); });
  $$('[data-handle]', p).forEach(b => b.onclick = () => { put({ handle: b.dataset.handle }); setOpen(false); });
  $('#light').onchange = e => { put({ light: e.target.checked }); setOpen(true); };
  $('#ask').onclick = () => { ui.panel = 'ask'; panel(); $('#panel h1').focus(); };
  function live() {
    const c = S.draft, [a, z] = M.bayRange(c.w); ui.bay = Math.min(ui.bay, c.bays.length - 1);
    $$('.tape', p).forEach(t => { const k = t.dataset.k, [lo, hi] = M.LIMITS[k]; t.style.setProperty('--f', (c[k] - lo) / (hi - lo)); $$('.blade i', t).forEach(i => i.classList.toggle('und', Math.abs(+i.textContent - c[k]) < (hi - lo) * .075)); });
    $('#nb').textContent = plural(c.bays.length, 'bay'); $('#less').disabled = c.bays.length <= a; $('#more').disabled = c.bays.length >= z;
    const W = c.w;
    $('#bays').html = `<div class="pick" style="aspect-ratio:${W + 24}/${c.h + 24}">${front(c)}${c.bays.map((t, i) => `<button type="button" data-bay="${i}" aria-pressed="${i === ui.bay}" aria-label="Bay ${i + 1}, ${M.BAY[t]}"></button>`).join('')}</div>`;
    $$('[data-bay]', p).forEach(b => b.onclick = () => { ui.bay = +b.dataset.bay; live(); $(`[data-bay="${ui.bay}"]`).focus(); setOpen(true); });
    $('#opts').html = Object.keys(M.BAY).map(k => `<button type="button" data-type="${k}" aria-pressed="${c.bays[ui.bay] === k}">${bayIcon(k)}<span>${M.BAY[k]}</span></button>`).join('');
    $$('[data-type]', p).forEach(b => b.onclick = () => { const v = S.draft.bays.slice(), k = b.dataset.type; v[ui.bay] = k; put({ bays: v }, ui.bay); setOpen(true); $(`[data-type="${k}"]`).focus(); });
    $$('[data-mat]', p).forEach(b => b.setAttribute('aria-pressed', b.dataset.mat === c.mat)); $$('[data-handle]', p).forEach(b => b.setAttribute('aria-pressed', b.dataset.handle === c.handle));
    $('#gross').textContent = gbp(M.price(c, S.rates).gross);
  }
  live();
}
function tape(k, t, v) {
  const [lo, hi] = M.LIMITS[k], st = hi - lo > 1000 ? 500 : hi - lo > 300 ? 200 : 50, m = []; for (let x = Math.ceil(lo / st) * st; x <= hi; x += st) m.push(x);
  return `<div class="tape" data-k="${k}" style="--n:${(hi - lo) / st}"><label for="r-${k}">${t}</label><span class="num"><input type="number" inputmode="numeric" min="${lo}" max="${hi}" value="${v}" aria-label="${t} in millimetres"> mm</span>
  <div class="blade"><span class="fill"></span>${m.map(x => `<i style="--p:${(x - lo) / (hi - lo)}">${x}</i>`).join('')}<input id="r-${k}" type="range" min="${lo}" max="${hi}" step="5" value="${v}" aria-valuetext="${v} millimetres"></div></div>`;
}
function refuse(f, name, msg) { $$('[aria-invalid]', f).forEach(i => i.removeAttribute('aria-invalid')); if (!name) { $('#er').textContent = ''; return; } $('#er').textContent = msg; f.elements[name].setAttribute('aria-invalid', 'true'); f.elements[name].focus(); }
function checkWho(f, noName, needEmail) {
  const v = n => f.elements[n].value.trim(), bad = !v('name') ? ['name', noName] : (needEmail || v('email')) && !/^\S+@\S+\.\S+$/.test(v('email')) ? ['email', 'That email looks incomplete. Check it has an @ and a full domain.'] : !v('town') ? ['town', 'Add a town or street so fitting can be planned.'] : !isDay(v('wanted')) || v('wanted') < today() ? ['wanted', 'Pick a date that is still to come.'] : null;
  refuse(f, ...(bad || [])); return !bad;
}
function addJob(v, cfg) { const id = S.nextId++; S.jobs.push({ id, name: v('name'), town: v('town'), email: v('email'), note: v('note'), cfg: clone(cfg), stage: 'new', made: today(), wanted: v('wanted'), margin: null, disc: 0, deposit: null, rates: null, sent: null, accepted: null, alloc: [] }); return id; }
const spec = c => `${c.w} × ${c.h} × ${c.d} mm, ${tx(M.FINISH[c.mat].name.toLowerCase())}`;
function askForm(p) {
  const c = S.draft, q = M.price(c, S.rates);
  p.html = `<form class="scroll" id="fm" novalidate><h1 tabindex="-1">Ask for this quote</h1><p class="lead">${spec(c)}, ${plural(c.bays.length, 'bay')}. Around <b>${gbp(q.gross)}</b>, made and fitted. The workshop checks it and sends you a firm price.</p>
  <label class="fd">Your name<input name="name" maxlength="80" autocomplete="off" required value="Nora Whitfield"></label>
  <label class="fd">Email<input name="email" maxlength="120" type="email" autocomplete="off" required value="nora.whitfield@example.com"></label>
  <label class="fd">Town or street<input name="town" maxlength="80" autocomplete="off" required value="Harbour Row"></label>
  <label class="fd">Wanted by<input name="wanted" type="date" required min="${M.addDays(today(), 7)}" value="${M.step(M.open(today()), 30)}"></label>
  <label class="fd">Anything we should know <span>(optional)</span><textarea name="note" maxlength="600" rows="2">Skirting board on the left wall, 15 mm deep.</textarea></label>
  <p class="err" id="er" role="alert"></p><p class="fine">Filled in with a made-up customer. Nothing leaves this browser.</p></form>
  <div class="pay"><button type="button" class="bt line" id="bk">Back</button><button type="submit" form="fm" class="bt" id="go">Send request</button></div>`;
  $('#bk').onclick = () => { ui.panel = 'make'; panel(); };
  $('#fm').onsubmit = e => {
    e.preventDefault(); const f = e.target, v = n => f.elements[n].value.trim();
    if (!checkWho(f, 'Add your name so the workshop knows who to reply to.', true)) return;
    const id = addJob(v, S.draft);
    ui.last = id; ui.panel = 'sent'; save(); head('design'); panel(); $('#panel h1').focus();
  };
}
function sentNote(p) {
  const j = job(ui.last); if (!j) { ui.panel = 'make'; return panel(); }
  p.html = `<div class="scroll"><h1 tabindex="-1">Your request is with the workshop</h1><p class="lead">Reference <b>${j.id}</b>. ${tx(j.name)}, ${spec(j.cfg)}. You will get a firm price to accept or change.</p><div class="mini">${front(j.cfg, { dims: true })}</div></div>
  <div class="pay"><button type="button" class="bt line" id="again">Design another</button><a class="bt" href="#/job/${j.id}">See it in the workshop</a></div>`;
  $('#again').onclick = () => { ui.panel = 'make'; panel(); };
}

/* ---------- workshop: jobs ---------- */
function nextStep(j) {
  return { new: [`#/job/${j.id}`, 'Price it'], quoted: [`#/quote/${j.id}`, changed(j) ? 'Send the change' : 'Open quote'], accepted: ['#/plan', 'Plan the work'], planned: ['#/plan', 'See in plan'], done: [`#/job/${j.id}`, 'Look back'] }[j.stage];
}
function pageJobs() {
  document.title = 'Jobs | Kerfwell'; main.className = 'jobs';
  const P = new Map(S.jobs.map(j => [j.id, priceOf(j)])), sum = k => S.jobs.filter(j => j.stage === k).reduce((s, j) => s + P.get(j.id).net, 0), cnt = k => S.jobs.filter(j => j.stage === k).length;
  const totalW = S.jobs.reduce((s, j) => s + Math.max(j.cfg.w, 1450), 0), avail = main.clientWidth - 110 - S.jobs.length * 18 - 5 * 26, px = innerWidth < 900 ? .062 : Math.max(.052, Math.min(.092, avail / totalW));
  main.html = `<div class="ttl"><h1>Jobs</h1><p>${gbp(sum('quoted'))} in quotes waiting for an answer, ${gbp(sum('accepted') + sum('planned'))} accepted and still to finish. Before VAT.</p><div class="act tools"><button type="button" class="bt line" id="csv">Export jobs (CSV)</button><button type="button" class="bt line" id="bup">Back up</button><button type="button" class="bt line" id="rst">Restore</button><input type="file" id="file" accept=".json,application/json" hidden><a class="bt" href="#/add">New job</a></div></div>
  <div id="ask2" class="ask2" role="alert" hidden></div>
  <div class="wall" style="--m:${px * 1000}px" tabindex="0" aria-label="Every job drawn to the same scale, by stage"><div class="walli">${ORDER.map(k => `<section class="bay"><h2>${STAGE[k]} <span>${cnt(k)}</span></h2><div class="set">${S.jobs.filter(j => j.stage === k).map(j => `<a href="#/job/${j.id}" class="ob" data-id="${j.id}">${front(j.cfg, { px, closed: k === 'done', peek: true })}<span class="ft"><b>${j.id}</b><em>${tx(j.name.split(' ').pop())}</em>${gbp(P.get(j.id).net)}</span></a>`).join('') || '<p class="none">Nothing here</p>'}</div></section>`).join('')}</div></div>
  <div class="tw"><table class="tb jt"><thead><tr><th>Job</th><th>Customer</th><th>Wardrobe</th><th>Stage</th><th class="r">Price</th><th class="r">Profit</th><th class="r">Margin</th><th class="r">Hours</th><th>Wanted by</th><th>Fitting ends</th><th><span class="vh">Next step</span></th></tr></thead><tbody>${S.jobs.slice().sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage) || b.id - a.id).map(j => {
    const p = P.get(j.id), low = p.real < (j.rates || S.rates).margin - 1, f = fitted(j), late = f && f > j.wanted, [h, t] = nextStep(j);
    return `<tr data-id="${j.id}"><td class="no"><a href="#/job/${j.id}">${j.id}</a></td><td class="cu"><b>${tx(j.name)}</b><small>${tx(j.town)}</small></td><td class="wd"><i class="sw" style="background:${tone(j.cfg.mat)}"></i>${j.cfg.w} × ${j.cfg.h} × ${j.cfg.d}<small>${tx(M.FINISH[j.cfg.mat].name)}, ${plural(j.cfg.bays.length, 'bay')}</small></td><td class="st"><span class="tag ${j.stage}">${STAGE[j.stage]}</span></td><td class="r pr">${gbp(p.net)}</td><td class="r pf">${gbp(p.profit)}</td><td class="r mg ${low ? 'bad' : ''}">${p.real.toFixed(0)}%${low ? '<small>below standard</small>' : ''}</td><td class="r hh">${hrs(M.make(j.cfg).hoursTotal)}</td><td class="wb">${day(j.wanted)}</td><td class="fe ${late ? 'bad' : ''}">${f ? day(f) + (late ? '<small>after the wanted date</small>' : '') : '<span class="q">Not planned</span>'}</td><td class="nx"><a class="bt sm ${j.stage === 'done' || j.stage === 'planned' ? 'line' : ''}" href="${h}" data-plan="${j.id}">${t}</a></td></tr>`; }).join('')}</tbody></table></div>`;
  $('#csv').onclick = () => { give('kerfwell-jobs-' + today() + '.csv', csv(), 'text/csv;charset=utf-8'); say('Jobs exported.'); };
  $('#bup').onclick = () => { give('kerfwell-backup-' + today() + '.json', JSON.stringify({ app: 'kerfwell', saved: new Date().toISOString(), state: S }, null, 1), 'application/json'); say('Backup saved.'); };
  $('#rst').onclick = () => $('#file').click(); $('#file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f); };
  $$('[data-plan]').forEach(a => a.onclick = () => { const j = job(a.dataset.plan); if (j.stage === 'accepted' || j.stage === 'planned') { ui.sel = j.id; ui.prop = null; ui.week = null; } });
  $$('tr[data-id]').forEach(r => { r.onclick = e => { if (!e.target.closest('a')) location.hash = '#/job/' + r.dataset.id; }; });
  const hot = (id, on) => $$(`[data-id="${id}"]`).forEach(x => x.classList.toggle('hot', on));
  $$('[data-id]').forEach(x => { x.onmouseenter = () => hot(x.dataset.id, true); x.onmouseleave = () => hot(x.dataset.id, false); });
}

/* ---------- copies outside the browser ---------- */
function give(name, text, type) { const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
function csv() {
  // Excel splits columns by the computer's own list separator: a semicolon where decimals use a comma
  const comma = (1.5).toLocaleString().includes(','), sep = comma ? ';' : ',';
  const t = v => { v = String(v).replace(/[\r\n\t]+/g, ' '); if (/^\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const n = v => { const x = String(Math.round(v * 100) / 100); return comma ? x.replace('.', ',') : x; };
  const head = ['Job', 'Stage', 'Customer', 'Place', 'Email', 'Width mm', 'Height mm', 'Depth mm', 'Bays', 'Finish', 'Handles', 'Light', 'Panels', 'Sheets', 'Hours', 'Cost', 'Discount %', 'Price before VAT', 'Profit', 'Margin %', 'VAT', 'Customer pays', 'Asked', 'Wanted by', 'Fitting ends', 'Note'];
  const rows = S.jobs.map(j => { const p = priceOf(j), b = M.make(j.cfg), c = j.cfg; return [n(j.id), t(STAGE[j.stage]), t(j.name), t(j.town), t(j.email), n(c.w), n(c.h), n(c.d), t(c.bays.map(k => M.BAY[k]).join(' / ')), t(M.FINISH[c.mat].name), t(M.HANDLE[c.handle]), t(c.light ? 'Yes' : 'No'), n(b.panels), n(b.sheets), n(b.hoursTotal), n(p.cost), n(p.disc), n(p.net), n(p.profit), n(p.real), n(p.vat), n(p.gross), t(j.made), t(j.wanted), t(fitted(j) || ''), t(j.note)].join(sep); });
  return '\uFEFF' + [head.map(t).join(sep), ...rows].join('\r\n') + '\r\n';
}
async function restore(file) {
  const box = $('#ask2'), p = document.createElement('p'), b = (t, c, f) => { const x = document.createElement('button'); x.type = 'button'; x.className = c; x.textContent = t; x.onclick = f; return x; };
  const shut = b('Close', 'bt line', () => { box.hidden = true; $('#rst').focus(); });
  try {
    if (file.size > 5e6) throw new Error('The file is too large');
    let o; try { o = JSON.parse(await file.text()); } catch (e) { throw new Error('The file is not a backup'); }
    if (!o || typeof o !== 'object' || o.app !== 'kerfwell' || Object.keys(o).sort().join() !== 'app,saved,state') throw new Error('The file is not a Kerfwell backup');
    let next; try { next = readState(o.state); } finally { finishes(); }
    p.textContent = `Replace the ${plural(S.jobs.length, 'job')} here with ${plural(next.jobs.length, 'job')} from ${file.name}? What is here now will be lost unless you back it up first.`; shut.textContent = 'Keep what is here';
    box.replaceChildren(p, b('Restore the backup', 'bt', () => { S = next; finishes(); save(); ui.sel = ui.prop = ui.last = null; ui.week = 0; ui.panel = 'make'; say('Backup restored.'); route(); }), shut);
  } catch (e) { p.textContent = e.message + '. Nothing was changed.'; p.className = 'bad'; box.replaceChildren(p, shut); }
  box.hidden = false; box.lastChild.focus();
}

/* ---------- workshop: a job taken by phone ---------- */
function pageAdd() {
  document.title = 'New job | Kerfwell'; main.className = 'jobs add'; let bays = ['rail', 'drawers', 'shelves'];
  const F = (n, t, x) => `<label class="fd">${t}<input name="${n}" autocomplete="off" ${x}></label>`;
  main.html = `<div class="ttl jobt"><a class="bk" href="#/jobs" aria-label="Back to jobs">${icon.back}</a><h1>New job</h1></div><form id="nj" class="nj" novalidate>
  <section><h2>Customer</h2>${F('name', 'Name', 'maxlength="80"')}${F('town', 'Town or street', 'maxlength="80"')}${F('email', 'Email <span>(optional)</span>', 'type="email" maxlength="120"')}${F('wanted', 'Wanted by', `type="date" min="${today()}" max="2099-12-31" value="${M.step(M.open(today()), 30)}"`)}<label class="fd">Note <span>(optional)</span><textarea name="note" maxlength="600" rows="2"></textarea></label></section>
  <section><h2>Wardrobe</h2><div class="tri">${TAPE.map(([k, t]) => F(k, `${t} <span>mm</span>`, `type="number" inputmode="numeric" step="1" min="${M.LIMITS[k][0]}" max="${M.LIMITS[k][1]}" value="${{ w: 2400, h: 2400, d: 600 }[k]}"`)).join('')}</div>
  <div class="row"><b>Bays</b><div class="stp"><button type="button" id="less" aria-label="One bay fewer">−</button><output id="nb"></output><button type="button" id="more" aria-label="One bay more">+</button></div></div><div id="bs"></div>
  <label class="fd">Finish<select name="mat"></select></label><label class="fd">Handles<select name="handle"></select></label><label class="chk"><input type="checkbox" name="light"><span>Light inside every bay</span></label></section>
  <aside><h2>What it comes to</h2><div id="sum"></div><button class="bt full" id="sv">Add to new requests</button><p class="err" id="er" role="alert"></p></aside></form>`;
  const f = $('#nj'), el = f.elements; Object.keys(M.FINISH).forEach(k => el.mat.add(new Option(M.FINISH[k].name, k))); Object.keys(M.HANDLE).forEach(k => el.handle.add(new Option(M.HANDLE[k], k)));
  const size = () => { for (const [k, t] of TAPE) { const v = Number(el[k].value), [a, b] = M.LIMITS[k]; if (!el[k].value || !Number.isInteger(v) || v < a || v > b) return [k, `${t} has to be a whole number between ${a} and ${b} mm.`]; } return null; };
  const cfg = () => ({ w: +el.w.value, h: +el.h.value, d: +el.d.value, bays: bays.slice(), mat: el.mat.value, handle: el.handle.value, light: el.light.checked });
  const live = () => {
    const bad = size(); $('#sum').classList.toggle('old', !!bad); if (bad) { $('#less').disabled = $('#more').disabled = true; return; }
    const [a, z] = M.bayRange(+el.w.value); while (bays.length < a) bays.push('rail'); bays = bays.slice(0, z);
    $('#nb').textContent = plural(bays.length, 'bay'); $('#less').disabled = bays.length <= a; $('#more').disabled = bays.length >= z;
    $('#bs').replaceChildren(...bays.map((t, i) => { const l = document.createElement('label'), s2 = document.createElement('select'); l.className = 'fd in'; l.textContent = 'Bay ' + (i + 1); Object.keys(M.BAY).forEach(k => s2.add(new Option(M.BAY[k], k, false, k === t))); s2.dataset.b = i; s2.oninput = e => { e.stopPropagation(); bays[i] = s2.value; calc(); }; l.append(s2); return l; })); calc();
  };
  const calc = () => { const c = cfg(), q = M.price(c, S.rates), b = M.make(c); $('#sum').html = `<div class="mini">${front(c, { dims: true })}</div><table class="lg"><tbody><tr><td>Panels and sheets</td><td class="r">${b.panels} and ${b.sheets}</td></tr><tr><td>Hours</td><td class="r">${hrs(b.hoursTotal)}</td></tr><tr><td>Cost to make</td><td class="r">${gbp(q.cost, 2)}</td></tr><tr><td>Price before VAT</td><td class="r">${gbp(q.net, 2)}</td></tr><tr class="tot"><td>Customer pays</td><td class="r" id="njg">${gbp(q.gross, 2)}</td></tr></tbody></table>`; };
  f.oninput = e => { if (e.target.getAttribute('aria-invalid')) refuse(f); live(); }; $('#less').onclick = () => { bays.pop(); live(); }; $('#more').onclick = () => { bays.push('rail'); live(); };
  f.onsubmit = e => { e.preventDefault(); if (!checkWho(f, 'Add the customer’s name.', false)) return; const bad = size(); if (bad) return refuse(f, ...bad); live(); const id = addJob(n => el[n].value.trim(), cfg()); save(); say('Job ' + id + ' added.'); location.hash = '#/job/' + id; };
  live();
}

/* ---------- workshop: one job ---------- */
function pageJob(id) {
  const j = job(id); if (!j) return missing();
  document.title = `Job ${j.id}, ${j.name} | Kerfwell`; main.className = 'job'; ui.ex = 0; let pin = null;
  const canCfg = j.stage === 'new' || j.stage === 'quoted';
  main.html = `<div class="ttl jobt"><a class="bk" href="#/jobs" aria-label="Back to jobs">${icon.back}</a><h1>${j.id} ${tx(j.name)}</h1><span class="tag ${j.stage}" id="tag"></span><div class="act" id="act"></div></div>
  <div class="cols"><section class="c3"><div class="stage" id="v3"></div><div class="vc"><label>Take apart<input type="range" id="ex" min="0" max="100" value="0"></label><button type="button" class="bt lite" id="doors" aria-pressed="false">Open doors</button></div>
  <dl class="inf"><div><dt>Fit at</dt><dd>${tx(j.town)}</dd></div><div><dt>Email</dt><dd>${j.email ? tx(j.email) : 'Not given'}</dd></div><div><dt>Asked</dt><dd>${day(j.made)}</dd></div><div><dt>Wanted by</dt><dd>${day(j.wanted)}</dd></div>${j.note ? `<div class="wide"><dt>Note</dt><dd>${tx(j.note)}</dd></div>` : ''}</dl>
  <fieldset class="site" ${canCfg ? '' : 'disabled'}><legend>Size measured on site</legend>${TAPE.map(([k, t]) => `<label>${t}<input type="number" inputmode="numeric" data-site="${k}" min="${M.LIMITS[k][0]}" max="${M.LIMITS[k][1]}" value="${j.cfg[k]}"></label>`).join('')}<p>${canCfg ? 'Change a size and the list, the sheets and the price are worked out again.' : 'Locked: the customer accepted this size.'}</p></fieldset></section>
  <section class="cl" id="cl"></section><aside class="mo" id="mo" aria-label="Cost and price"></aside></div>`;
  stage($('#v3'), 'shed', j.cfg);
  const db = $('#doors'); let op = false; const doors = v => { op = v; if (view) view.open(v); db.textContent = v ? 'Close doors' : 'Open doors'; db.setAttribute('aria-pressed', v); };
  db.onclick = () => { if (+$('#ex').value) { $('#ex').value = 0; view && view.explode(0); } doors(!op); }; if (view) view.onTap = () => db.click();
  $('#ex').oninput = e => { if (op) doors(false); if (view) view.explode(e.target.value / 100); };
  $$('[data-site]').forEach(i => i.onchange = () => { const k = i.dataset.site, [a, b] = M.LIMITS[k]; i.value = Math.min(b, Math.max(a, Math.round(+i.value) || j.cfg[k])); j.cfg = M.normal({ ...j.cfg, [k]: +i.value }); save(); if (view) view.set(j.cfg); else fallback($('#v3'), j.cfg); list(); money(); say('Worked out again.'); });
  const hi = key => { const k = key || pin; if (view) view.hi(k); $$('[data-key]').forEach(e => e.classList.toggle('hot', e.dataset.key === k)); };
  function list() {
    const b = M.make(j.cfg), q = priceOf(j);
    const E = (p) => p.el + p.ew ? [p.el ? p.el + ' long' : '', p.ew ? p.ew + ' short' : ''].filter(Boolean).join(', ') : 'none', bd = { finish: M.FINISH[b.cfg.mat].name, interior: 'Linen white', back: 'White back' };
    $('#cl').html = `<div class="hd2"><h2>Cutting list</h2><p>${b.panels} panels, ${plural(b.sheets, 'sheet')}. Point at a panel to find it.</p></div>
    <table class="tb ct"><thead><tr><th></th><th>Panel</th><th class="r">Qty</th><th class="r">Length</th><th class="r">Width</th><th class="r">Thick</th><th>Board</th><th>Edges taped</th></tr></thead><tbody>${b.parts.map(p => `<tr data-key="${p.key}"><td><i class="pm ${p.group}">${p.mark}</i></td><td><button type="button" class="pn" aria-pressed="false">${p.name}</button></td><td class="r"><b>${p.qty}</b></td><td class="r">${p.L}</td><td class="r">${p.W}</td><td class="r">${p.T}</td><td>${tx(bd[p.board])}</td><td>${E(p)}</td></tr>`).join('')}</tbody></table>
    <div class="hd2"><h2>Sheets to cut</h2><p>${M.SHEET.L} × ${M.SHEET.W} mm, ${M.KERF} mm saw cut, ${M.TRIM} mm trimmed off each edge.</p></div>
    <div class="nests">${['finish', 'interior', 'back'].map(k => b.nest[k].sheets.map((s, i) => `<figure>${sheet(s)}<figcaption>${tx(bd[k])} ${b.nest[k].sheets.length > 1 ? (i + 1) + ' of ' + b.nest[k].sheets.length : ''}<span>${Math.round(s.reduce((a, x) => a + x.dl * x.dw, 0) / (M.SHEET.L * M.SHEET.W) * 100)}% used</span></figcaption></figure>`).join('')).join('')}</div>
    <div class="two"><div><div class="hd2"><h2>Hardware</h2></div><table class="tb"><tbody>${q.hw.map(h => `<tr><td>${h.name}</td><td class="r">${h.qty}${h.unit ? ' ' + h.unit + (h.unit === 'pair' && h.qty !== 1 ? 's' : '') : ''}</td><td class="r">${gbp(h.cost, 2)}</td></tr>`).join('')}</tbody></table></div>
    <div><div class="hd2"><h2>Hours</h2></div><table class="tb"><tbody>${Object.keys(M.STATION).map(k => `<tr><td>${M.STATION[k]}</td><td class="r">${hrs(b.hours[k])}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="r">${hrs(b.hoursTotal)}</td></tr></tbody></table></div></div>`;
    $$('#cl [data-key]').forEach(e => { e.onmouseenter = () => hi(e.dataset.key); e.onmouseleave = () => hi(null); e.onclick = () => { pin = pin === e.dataset.key ? null : e.dataset.key; $$('.pn').forEach(b => b.setAttribute('aria-pressed', b.closest('tr').dataset.key === pin)); hi(null); }; });
  }
  function money() {
    const q = priceOf(j), b = M.make(j.cfg), R = j.rates || S.rates, lock = !canCfg, std = M.price(j.cfg, R, R.margin, 0);
    if (!$('#mo').children.length) {
      $('#mo').html = `<h2>What it costs, what you keep</h2><table class="lg"><tbody id="lg"></tbody></table>
      <div class="kn"><label for="mg">Margin on the price</label><output id="mgo"></output><input type="range" id="mg" min="5" max="60" step="1" ${lock ? 'disabled' : ''}></div>
      <div class="kn"><label for="dc">Discount</label><output id="dco"></output><input type="range" id="dc" min="0" max="30" step="1" ${lock ? 'disabled' : ''}></div>
      <div class="bar" id="bar" role="img"></div><div id="kp" class="kp"></div><table class="lg"><tbody id="l2"></tbody></table>`;
      $('#mg').oninput = e => { j.margin = +e.target.value; save(); money(); }; $('#dc').oninput = e => { j.disc = +e.target.value; save(); money(); };
    }
    $('#mg').value = q.margin; $('#dc').value = q.disc; $('#mgo').textContent = q.margin + '%'; $('#dco').textContent = q.disc + '%';
    const r = (a, v, c) => `<tr class="${c || ''}"><td>${a}</td><td class="r">${v}</td></tr>`;
    $('#lg').html = q.board.map(x => r(`${tx(x.name)}<small>${plural(x.sheets, 'sheet')} at ${gbp(x.each)}</small>`, gbp(x.cost, 2))).join('') + r(`Edge tape<small>${b.edge.finish} m finish, ${b.edge.interior} m white</small>`, gbp(q.edging, 2)) + r('Hardware', gbp(q.hardware, 2)) + r('Van and delivery', gbp(q.delivery, 2)) + r(`Labour<small>${hrs(b.hoursTotal)} at ${gbp(R.hour)}</small>`, gbp(q.labour, 2)) + r('Cost to make', gbp(q.cost, 2), 'tot');
    const top = Math.max(q.net, q.cost), w = v => Math.max(0, v) / top * 100, mat = q.boards + q.edging + q.hardware + q.delivery;
    $('#bar').html = `<i class="b1" style="width:${w(mat)}%"></i><i class="b2" style="width:${w(q.labour)}%"></i><i class="b3" style="width:${w(q.profit)}%"></i>`; $('#bar').setAttribute('aria-label', `Materials ${gbp(mat)}, labour ${gbp(q.labour)}, profit ${gbp(q.profit)}`);
    const d = Math.round(q.profit - std.profit), low = q.real < R.margin - 1;
    $('#kp').html = `<div class="key"><span class="k1">Materials and van ${gbp(mat)}</span><span class="k2">Labour ${gbp(q.labour)}</span><span class="k3">Profit</span></div><p class="big ${q.profit <= 0 ? 'bad' : ''}"><b id="profit">${gbp(q.profit)}</b> ${q.profit > 0 ? `profit, ${q.real.toFixed(1)}% of the price` : 'You would lose money on this job'}</p><p class="cmp ${low ? 'bad' : ''}">${Math.abs(d) < 2 ? `Your standard ${R.margin}% margin.` : `${gbp(Math.abs(d))} ${d < 0 ? 'less' : 'more'} than at your standard ${R.margin}%.`}</p>`;
    $('#l2').html = (q.disc ? r('Price before discount', gbp(q.list, 2)) + r(`Discount ${q.disc}%`, '−' + gbp(q.off, 2)) : '') + r('Price before VAT', gbp(q.net, 2)) + r(`VAT ${R.vat}%`, gbp(q.vat, 2)) + r('Customer pays', gbp(q.gross, 2), 'tot pay2');
    const ch = changed(j);
    $('#tag').textContent = STAGE[j.stage] + (ch ? ', changed since' : '');
    $('#act').html = j.stage === 'new' ? `<a class="bt" href="#/quote/${j.id}">Preview the quote</a>` : j.stage === 'quoted' ? `<a class="bt" href="#/quote/${j.id}">${ch ? 'Preview the change' : 'Open the quote'}</a>` : j.stage === 'accepted' ? `<a class="bt line" href="#/quote/${j.id}">Accepted quote</a><a class="bt" href="#/plan" id="pl">Plan the work</a>` : `<a class="bt line" href="#/quote/${j.id}">Accepted quote</a><a class="bt" href="#/plan" id="pl">See in plan</a>`;
    if ($('#pl')) $('#pl').onclick = () => { ui.sel = j.id; ui.prop = null; ui.week = null; };
  }
  list(); money();
}
function sheet(items) {
  const L = M.SHEET.L, W = M.SHEET.W;
  return `<svg viewBox="-8 -8 ${L + 16} ${W + 16}" role="img" aria-label="Cutting plan, ${plural(items.length, 'panel')}"><rect width="${L}" height="${W}" class="sh"/>${items.map(i => { const big = Math.min(i.dl, i.dw) > 170, v = i.dw > i.dl * 1.02, cx = i.x + i.dl / 2, cy = i.y + i.dw / 2, t = `${i.dl} × ${i.dw}`, fs = Math.min(92, (v ? i.dw : i.dl) / (t.length + 4) / .56); return `<g data-key="${i.key}" class="pc ${i.group}"><rect x="${i.x}" y="${i.y}" width="${i.dl}" height="${i.dw}"/><text x="${cx}" y="${cy}" ${v ? `transform="rotate(-90 ${cx} ${cy})"` : ''} font-size="${big ? fs : Math.min(80, Math.min(i.dl, i.dw) * .8)}" text-anchor="middle" dominant-baseline="central"><tspan class="m">${i.mark}</tspan>${big ? '  ' + t : ''}</text></g>`; }).join('')}</svg>`;
}

/* ---------- the quote document ---------- */
function pageQuote(id) {
  const j = job(id); if (!j) return missing();
  document.title = `Quote ${j.id} for ${j.name} | Kerfwell`; main.className = 'quote';
  const q = priceOf(j), b = M.make(j.cfg), c = b.cfg, ch = changed(j), rev = j.sent ? j.sent.rev + (ch ? 1 : 0) : 1, on = j.sent && !ch ? j.sent.day : today(), R = j.rates || S.rates;
  const counts = {}; c.bays.forEach(t => counts[t] = (counts[t] || 0) + 1);
  const draft = j.stage === 'new' || ch, open = j.stage === 'new' || j.stage === 'quoted', pct = dep(j), pay = M.split(q.gross, pct), from = M.step(M.open(today()), 1), lead = draft ? weeks(propose(j, from, true), from) : j.sent.lead, push = c.handle === 'push', first2 = () => j.name.split(' ')[0];
  main.html = `<div class="ttl qt"><a class="bk" href="#/job/${j.id}" aria-label="Back to the job">${icon.back}</a><div><h1>${draft ? 'Quote preview' : j.stage === 'quoted' ? 'What ' + tx(first2()) + ' sees' : 'Accepted quote'}</h1><p id="qs">${draft ? `You keep ${gbp(q.profit)} (${q.real.toFixed(1)}%). The customer never sees that line.` : j.stage === 'quoted' ? `Sent ${day(j.sent.day)}. In this sample no email leaves the browser: accept it below as ${tx(first2())} would.` : `Accepted by ${tx(j.accepted.name)} on ${day(j.accepted.day)}.`}</p></div>
  <div class="act">${open ? `<label class="dp">Deposit <input type="number" id="dp" inputmode="numeric" min="0" max="100" step="1" value="${pct}"> %</label>` : ''}<button type="button" class="bt line" id="pr">Print or save as PDF</button>${draft ? `<button type="button" class="bt" id="sd">${ch ? 'Send revision ' + rev : 'Send to ' + tx(first2())}</button>` : j.stage === 'accepted' ? '<a class="bt" href="#/plan" id="pl">Plan the work</a>' : ''}</div></div>
  <article class="paper"><header><div class="pl">${mark}<b>Kerfwell</b><span>Made-to-measure wardrobes</span></div><dl><div><dt>Quote</dt><dd>${j.id}, revision ${rev}</dd></div><div><dt>Date</dt><dd>${long(on)}</dd></div><div><dt>Valid until</dt><dd>${long(M.addDays(on, R.valid))}</dd></div></dl></header>
  <h2>A wardrobe for ${tx(j.name)}, ${tx(j.town)}</h2>
  <div class="dr"><figure>${front(c, { closed: true, dims: 96 })}<figcaption>Doors closed</figcaption></figure><figure>${front(c, { dims: 96 })}<figcaption>Inside</figcaption></figure></div>
  <table class="sp"><tbody><tr><th>Size</th><td>${c.w} mm wide, ${c.h} mm high, ${c.d} mm deep including doors</td></tr><tr><th>Finish</th><td>${tx(M.FINISH[c.mat].name)} doors, sides and drawer fronts. Linen white inside.</td></tr><tr><th>Inside</th><td>${Object.keys(counts).map(k => plural(counts[k], 'bay').replace('bay', 'bay') + ' with ' + M.BAY[k].toLowerCase()).join(', ')}</td></tr><tr><th>Doors</th><td>${b.doors} hinged doors, ${push ? 'push to open, without soft close' : 'soft close, ' + M.HANDLE[c.handle].toLowerCase()}</td></tr>${c.light ? '<tr><th>Light</th><td>One light strip in every bay</td></tr>' : ''}<tr><th>Included</th><td>Making, delivery and fitting</td></tr></tbody></table>
  <table class="sm"><tbody>${q.disc ? `<tr><td>Wardrobe, made and fitted</td><td>${gbp(q.list, 2)}</td></tr><tr><td>Discount ${q.disc}%</td><td>−${gbp(q.off, 2)}</td></tr>` : ''}<tr><td>${q.disc ? 'Total before VAT' : 'Wardrobe, made and fitted'}</td><td>${gbp(q.net, 2)}</td></tr><tr><td>VAT ${R.vat}%</td><td>${gbp(q.vat, 2)}</td></tr><tr class="tot"><td>Total to pay</td><td id="qt">${gbp(q.gross, 2)}</td></tr><tr class="dep"><td>Deposit to start, ${pct}%</td><td id="qd">${gbp(pay.deposit, 2)}</td></tr><tr><td>Balance when it is fitted</td><td id="qb">${gbp(pay.balance, 2)}</td></tr></tbody></table>
  <dl class="terms"><div><dt>Lead time</dt><dd id="ql">${lead ? `Estimated: about ${plural(lead, 'week')} from the deposit to the end of fitting, going by the workshop plan on ${long(on)}.` : 'To be agreed with the workshop.'}</dd></div><div><dt>Validity</dt><dd>${plural(R.valid, 'day')}, until ${long(M.addDays(on, R.valid))}.</dd></div><div><dt>Questions</dt><dd>kerfwell@example.com, 01632 960 142 <span>(sample contact details)</span></dd></div></dl>
  <footer>${j.accepted ? `<p class="ok">Accepted by <b>${tx(j.accepted.name)}</b> on ${long(j.accepted.day)}</p>` : j.stage === 'quoted' && !ch ? `<form id="ac" novalidate><label class="fd">Type your name to accept<input name="n" autocomplete="off" maxlength="80"></label><button class="bt">Accept this quote</button><p class="err" id="er" role="alert"></p></form>` : '<div class="sig"><span>Name</span><span>Date</span></div>'}<p class="fine">Sample document from a made-up company. Not an offer.</p></footer></article>`;
  $('#pr').onclick = () => window.print();
  if ($('#dp')) $('#dp').onchange = e => { const v = Math.round(+e.target.value); j.deposit = e.target.value === '' || isNaN(v) ? pct : Math.min(100, Math.max(0, v)); save(); route(); };
  if ($('#sd')) $('#sd').onclick = () => { if (!j.rates) j.rates = clone(S.rates); if (j.margin == null) j.margin = j.rates.margin; const p = priceOf(j); j.stage = 'quoted'; j.sent = { day: today(), rev, net: p.net, margin: j.margin, disc: j.disc, deposit: pct, lead, cfg: JSON.stringify(j.cfg) }; save(); say('Quote marked as sent.'); route(); };
  if ($('#pl')) $('#pl').onclick = () => { ui.sel = j.id; ui.prop = null; ui.week = null; };
  if ($('#ac')) $('#ac').onsubmit = e => { e.preventDefault(); const n = e.target.elements.n.value.trim(); if (n.length < 3) { $('#er').textContent = 'Type your full name to accept.'; e.target.elements.n.focus(); return; } j.stage = 'accepted'; j.accepted = { day: today(), name: n }; save(); say('Quote accepted.'); route(); };
}

/* ---------- workshop plan ---------- */
const PX = 12;
function propose(j, start, free) { return M.plan(M.make(j.cfg).hours, start, free ? allAlloc(j.id) : [], M.caps(S.rates)); }
function pagePlan() {
  document.title = 'Workshop plan | Kerfwell'; main.className = 'plan';
  const t0 = today(), wait = S.jobs.filter(j => j.stage === 'accepted');
  if (!job(ui.sel) || !['accepted', 'planned'].includes(job(ui.sel).stage)) ui.sel = null;
  if (ui.sel == null && wait.length) ui.sel = wait[0].id;
  const sj = job(ui.sel), pend = sj && sj.stage === 'accepted';
  if (pend && (!ui.prop || ui.prop.id !== sj.id)) ui.prop = { id: sj.id, free: true, alloc: propose(sj, M.step(M.open(t0), 1), true) };
  if (!pend) ui.prop = null;
  const none = pend && !ui.prop.alloc; if (none) ui.prop.alloc = [];
  const show = pend ? ui.prop.alloc : sj ? sj.alloc : [];
  let mon = M.date(t0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7); mon = M.iso(mon);
  if (ui.week == null) { ui.week = 0; if (show.length) { const f = show.map(a => a.day).sort()[0]; ui.week = Math.max(-4, Math.floor(Math.round((M.date(f) - M.date(mon)) / 864e5) / 7)); } }
  const days = []; for (let i = 0; i < 14; i++) { const d = M.addDays(mon, ui.week * 7 + i), wd = M.date(d).getDay(); if (wd && wd !== 6) days.push(d); }
  const rows = S.jobs.flatMap(j => j.alloc.map((a, i) => ({ ...a, id: j.id, i, j }))).concat(pend ? ui.prop.alloc.map((a, i) => ({ ...a, id: sj.id, i, j: sj, ghost: 1 })) : []), L = M.load(rows), cap = M.caps(S.rates);
  const cell = (st, d) => {
    if (M.closed(d)) return `<div class="ce shut" data-day="${d}" data-st="${st}"><span>Closed</span></div>`;
    const u = L[d + st] || 0, over = Math.round((u - cap[st]) * 100) / 100;
    return `<div class="ce ${over > 0 ? 'over' : ''} ${d === t0 ? 'now' : ''}" data-day="${d}" data-st="${st}" style="--c:${cap[st] * PX}px"><div class="stk">${rows.filter(a => a.st === st && a.day === d).map(a => `<button type="button" class="bk2 ${a.ghost ? 'gh' : ''} ${a.id === ui.sel ? 'on' : ''}" data-j="${a.id}" data-i="${a.i}" style="height:${Math.max(20, a.h * PX)}px" aria-pressed="${a.id === ui.sel}" aria-label="Job ${a.id}, ${M.STATION[st]}, ${hrs(a.h)}, ${day(d)}"><i style="background:${tone(a.j.cfg.mat)}"></i><b>${a.id}</b><span>${a.h}</span></button>`).join('')}</div><small>${over > 0 ? hrs(over) + ' over' : u ? hrs(cap[st] - u) + ' free' : ''}</small></div>`;
  };
  const team = d => { if (M.closed(d)) return '<div class="tm shut"></div>'; const u = L[d + '*'] || 0, f = Math.round((cap['*'] - u) * 100) / 100; return `<div class="tm ${f < 0 ? 'ov' : ''}" data-team="${d}"><b>${f < 0 ? hrs(-f) + ' over' : hrs(f) + ' free'}</b><i><u style="width:${Math.min(100, u / cap['*'] * 100)}%"></u></i></div>`; };
  const overs = Object.keys(L).filter(k => L[k] > cap[k.slice(10)] + 1e-9).map(k => ({ day: k.slice(0, 10), st: k.slice(10), h: Math.round((L[k] - cap[k.slice(10)]) * 100) / 100 })).filter(o => o.day >= t0).sort((a, b) => a.day < b.day ? -1 : 1);
  main.html = `<div class="ttl"><h1>Workshop plan</h1><p>${overs.length ? `<span class="bad">Too much work on ${overs.slice(0, 2).map(o => `${day(o.day)} (${o.st === '*' ? 'whole team' : M.STATION[o.st].toLowerCase()}, ${hrs(o.h)} over)`).join(' and ')}${overs.length > 2 ? ` and ${overs.length - 2} more` : ''}.</span>` : `Every day fits: ${S.rates.people === 1 ? '1 person' : S.rates.people + ' people'}, ${hrs(S.rates.shift)} each.`}</p><div class="act wk"><button type="button" class="bt line ic" id="pv" aria-label="One week back">${icon.back}</button><span>${day(days[0], { day: 'numeric', month: 'short' })} to ${day(days[9], { day: 'numeric', month: 'short' })}</span><button type="button" class="bt line ic" id="nw" aria-label="One week on">${icon.next}</button></div></div>
  ${sj && show.length ? `<p class="mj"><b>${sj.id} ${tx(sj.name)}</b> ${verdict(sj, show, overs).t}</p>` : ''}<div class="pcol"><div class="gw" tabindex="0" aria-label="Hours by station and day"><div class="gr"><div class="h0"></div>${days.map(d => `<div class="hd ${d === t0 ? 'now' : ''}"><b>${day(d, { weekday: 'short' })}</b> ${day(d, { day: 'numeric', month: 'short' })}</div>`).join('')}
  ${Object.keys(M.STATION).map(st => `<div class="hs"><b>${M.STATION[st]}</b><small>${hrs(cap[st])} a day</small></div>${days.map(d => cell(st, d)).join('')}`).join('')}<div class="hs"><b>Whole team</b><small>${hrs(cap['*'])} a day</small></div>${days.map(team).join('')}</div></div>
  <aside class="tray">${wait.length ? `<h2>Accepted, not planned yet</h2><div class="wl">${wait.map(j => `<button type="button" data-w="${j.id}" aria-pressed="${j.id === ui.sel}"><b>${j.id}</b> ${tx(j.name)}<span>${hrs(M.make(j.cfg).hoursTotal)}</span></button>`).join('')}</div>` : ''}<div id="sel">${none ? `<h2>No room found</h2><p>${sj.id} ${tx(sj.name)} does not fit in the next year of work. Add people or hours in <a href="#/prices">Prices</a>.</p>` : sj ? tray(sj, show, pend, overs) : `<h2>Nothing waiting</h2><p>Every accepted job has its days. Pick a block to move it, or drag it to another day.</p>`}</div></aside></div>`;
  const re = () => { const g = $('.gw'), x = g ? g.scrollLeft : 0, y = scrollY; ui.calm = true; pagePlan(); ui.calm = false; $('.gw').scrollLeft = x; scrollTo(0, y); head('plan'); };
  $('#pv').onclick = () => { ui.week--; re(); $('#pv').focus(); }; $('#nw').onclick = () => { ui.week++; re(); $('#nw').focus(); };
  $$('[data-w]').forEach(b => b.onclick = () => { ui.sel = +b.dataset.w; ui.prop = null; ui.week = null; ui.blk = null; re(); toCal(true); });
  const toCal = top => { if (innerWidth >= 900) return; const g = $('.gw'), b = $('.bk2.on'); if (b) g.scrollLeft += b.getBoundingClientRect().left - g.getBoundingClientRect().left - 92; if (top) scrollTo(0, 0); };
  if (!ui.calm) toCal(false);
  const setA = a => { if (pend) ui.prop = { ...ui.prop, alloc: a, free: false }; else { sj.alloc = a; save(); } };
  const shift = n => { const days2 = show.map(a => a.day), f = days2.slice().sort()[0]; if (pend) { const s = M.step(f, n); if (s < M.open(t0)) return note('That day has already gone.'); const al = propose(sj, s, false); if (!al) return note('There are not enough hours in the day. Check them in Prices.'); ui.prop = { id: sj.id, free: false, alloc: al }; } else { if (n < 0 && M.step(f, n) < M.open(t0)) return note('Work that has started cannot move back.'); setA(show.map(a => ({ ...a, day: M.step(a.day, n) }))); } re(); };
  const note = t => { const e = $('#pn'); if (e) { e.textContent = t; } };
  const moveOne = (i, d) => { const a = show.map((x, k) => k === i ? { ...x, day: d } : x), w = d < M.open(t0) ? 'That day has already gone.' : M.closed(d) ? 'The workshop is closed that day.' : M.inOrder(a); if (w) { note(w); return false; } const m = []; a.forEach(x => { const y = m.find(z => z.st === x.st && z.day === x.day); y ? y.h += x.h : m.push({ ...x }); }); ui.blk = m.findIndex(z => z.st === show[i].st && z.day === d); setA(m); re(); return true; };
  const on = (q, f) => { const e = $(q); if (e) e.onclick = f; };
  on('#er1', () => shift(-1)); on('#lt1', () => shift(1)); on('#ff', () => { ui.prop = null; ui.week = null; re(); });
  on('#ok', () => { sj.alloc = ui.prop.alloc; sj.stage = 'planned'; ui.prop = null; save(); say('Job ' + sj.id + ' is in the plan.'); re(); });
  on('#out', () => { sj.alloc = []; sj.stage = 'accepted'; ui.prop = null; save(); re(); }); on('#dn', () => { sj.stage = 'done'; ui.sel = null; save(); re(); });
  on('#b1', () => moveOne(ui.blk, M.step(show[ui.blk].day, -1))); on('#b2', () => moveOne(ui.blk, M.step(show[ui.blk].day, 1)));
  $$('.bk2').forEach(b => {
    const id = +b.dataset.j, i = +b.dataset.i;
    b.onclick = () => { if (b.dataset.drag) return; const same = ui.sel === id; ui.sel = id; if (!same) ui.prop = pend && id === sj.id ? ui.prop : null; ui.blk = i; re(); const f = $(`.bk2[data-j="${id}"][data-i="${i}"]`); if (f) f.focus(); };
    b.onpointerdown = e => {
      if (e.pointerType !== 'mouse' || id !== ui.sel || job(id).stage === 'done') return; const x0 = e.clientX, y0 = e.clientY; let g = null, tgt = null;
      const mv = q => { if (!g && Math.hypot(q.clientX - x0, q.clientY - y0) > 6) { g = b.cloneNode(true); g.classList.add('fly'); g.style.width = b.offsetWidth + 'px'; document.body.append(g); b.dataset.drag = 1; } if (!g) return; g.style.transform = `translate(${q.clientX - b.offsetWidth / 2}px,${q.clientY - 12}px)`; const c = document.elementsFromPoint(q.clientX, q.clientY).find(z => z.classList && z.classList.contains('ce')); $$('.ce.tg').forEach(z => z.classList.remove('tg')); tgt = c && c.dataset.st === show[i].st && !c.classList.contains('shut') ? c : null; if (tgt) tgt.classList.add('tg'); };
      const upp = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upp); $$('.ce.tg').forEach(z => z.classList.remove('tg')); if (g) { g.remove(); if (tgt && tgt.dataset.day !== show[i].day) moveOne(i, tgt.dataset.day); setTimeout(() => delete b.dataset.drag, 0); } };
      addEventListener('pointermove', mv); addEventListener('pointerup', upp);
    };
  });
}
function verdict(j, a, overs) {
  const e = a.map(x => x.day).sort().pop(), mine = overs.filter(o => a.some(x => x.day === o.day && (o.st === '*' || x.st === o.st))), late = e > j.wanted;
  return { e, mine, late, t: `${mine.length ? 'Does not fit.' : late ? 'Fits, but too late.' : 'It fits.'} Fitted by ${day(e)}.` };
}
function tray(j, a, pend, overs) {
  const { e, mine, late } = verdict(j, a, overs), gap = Math.round((M.date(j.wanted) - M.date(e)) / 864e5);
  const k = ui.blk != null && a[ui.blk];
  return `<h2>${pend ? 'Where it would go' : 'Job in the plan'}</h2><p class="who"><b>${j.id} ${tx(j.name)}</b><br>${spec(j.cfg)}</p>
  <table class="lg"><tbody>${Object.keys(M.STATION).map(st => { const x = a.filter(q => q.st === st), d = x.map(q => q.day).sort(); return `<tr><td>${M.STATION[st]}</td><td>${day(d[0])}${d.length > 1 ? ' to ' + day(d[d.length - 1]) : ''}</td><td class="r">${hrs(x.reduce((q, y) => q + y.h, 0))}</td></tr>`; }).join('')}</tbody></table>
  <p class="vd ${mine.length || late ? 'no' : 'yes'}"><b>${mine.length ? 'Does not fit.' : late ? 'Fits, but too late.' : 'It fits.'}</b> ${mine.length ? mine.map(o => `${o.st === '*' ? 'The whole team' : M.STATION[o.st]} is ${hrs(o.h)} over on ${day(o.day)}.`).join(' ') + ' ' : ''}Fitted by ${day(e)}, ${late ? plural(-gap, 'day') + ' after' : gap === 0 ? 'the day' : plural(gap, 'day') + ' before'} ${gap === 0 ? 'the customer wants it.' : 'the date the customer asked for.'}</p>
  <div class="bts"><button type="button" class="bt line" id="er1">Start a day earlier</button><button type="button" class="bt line" id="lt1">Start a day later</button></div>
  ${pend ? `${ui.prop.free ? '' : '<button type="button" class="bt line full" id="ff">Back to the first free days</button>'}<button type="button" class="bt full" id="ok">${mine.length ? 'Put it in the plan anyway' : 'Put it in the plan'}</button>` : ''}
  ${k ? `<div class="one"><p>Only this block: <b>${M.STATION[k.st]}, ${hrs(k.h)}, ${day(k.day)}</b></p><div class="bts"><button type="button" class="bt line" id="b1">Day earlier</button><button type="button" class="bt line" id="b2">Day later</button></div></div>` : ''}
  <p class="err" id="pn" role="alert"></p>${pend ? '' : `<div class="bts"><button type="button" class="bt line" id="out">Take out of plan</button><button type="button" class="bt line" id="dn">Mark as fitted</button></div>`}<p class="fine"><a href="#/job/${j.id}">Open job ${j.id}</a></p>`;
}

/* ---------- price book ---------- */
function pagePrices() {
  document.title = 'Prices | Kerfwell'; main.className = 'prices'; const R = S.rates;
  const uses = id => S.jobs.filter(j => j.cfg.mat === id).map(j => j.id);
  const f = (p, n, u, st) => { const [a, b] = p.split('.'), v = b ? R[a][b] : R[a]; return `<tr><td><label for="f-${p}">${n}</label></td><td class="r"><input id="f-${p}" type="number" inputmode="decimal" min="0" step="${st || .01}" value="${v}" data-p="${p}"></td><td class="u">${u}</td></tr>`; };
  main.html = `<div class="ttl"><h1>Prices</h1><p>Change a figure and every quote you have not sent yet is worked out again. Sent quotes keep the prices they went out with.</p></div><div class="pg">
  <section><h2>Boards</h2><table class="tb"><tbody>${Object.keys(M.FINISH).filter(k => !M.FINISH[k].tone).map(k => f('sheet.' + k, M.FINISH[k].name + ', 18 mm', '£ a sheet', 1)).join('')}${S.materials.map(m => { const u = uses(m.id); return f('sheet.' + m.id, `<i class="sw" style="background:${m.tone}"></i>${tx(m.name)}, 18 mm`, '£ a sheet', 1).replace('</label></td>', `</label>${u.length ? `<small>Used by ${u.slice(0, 3).join(', ')}${u.length > 3 ? ' and more' : ''}</small>` : `<button type="button" class="rm" data-rm="${m.id}">Remove</button>`}</td>`); }).join('')}${f('sheet.interior', 'Linen white, 18 mm', '£ a sheet', 1)}${f('sheet.back', 'White back, 8 mm', '£ a sheet', 1)}${f('edging.finish', 'Finish edge tape', '£ a metre', .1)}${f('edging.interior', 'White edge tape', '£ a metre', .1)}</tbody></table>
  <form id="am" class="am" novalidate><h2>Add material</h2><label class="fd">Name<input name="mn" maxlength="40" autocomplete="off"></label><div class="tri"><label class="fd">Colour<input name="mc" type="color" value="#7d8f6a"></label><label class="fd">£ a sheet<input name="mp" type="number" inputmode="decimal" min="0" max="9999" step=".01"></label><p>18 mm<br>2800 × 2070</p></div><p class="err" id="er" role="alert"></p><button class="bt line full">Add material</button></form></section>
  <section><h2>Hardware</h2><table class="tb"><tbody>${f('hw.hinge', 'Soft-close hinge', '£ each', .1)}${f('hw.hingePush', 'Unsprung hinge, for push to open', '£ each', .1)}${f('hw.runner', 'Drawer runners', '£ a pair', .5)}${f('hw.rail', 'Hanging rail', '£ a metre', .5)}${f('hw.socket', 'Rail socket', '£ each', .1)}${f('hw.bar', 'Brass bar', '£ each', .5)}${f('hw.knob', 'Brass knob', '£ each', .5)}${f('hw.push', 'Push-to-open latch', '£ each', .1)}${f('hw.led', 'Light strip', '£ a bay', 1)}${f('hw.driver', 'Light driver', '£ each', 1)}${f('hw.cam', 'Cam fitting', '£ each', .01)}${f('hw.pin', 'Shelf pin', '£ each', .01)}${f('hw.foot', 'Levelling foot', '£ each', .1)}</tbody></table></section>
  <section><h2>Time and margin</h2><table class="tb"><tbody>${f('hour', 'Workshop hour', '£ an hour', 1)}${f('margin', 'Standard margin', '% of price', 1)}${f('delivery', 'Van and delivery', '£ a job', 1)}${f('vat', 'VAT', '%', 1)}</tbody></table><h2>Quotes</h2><table class="tb"><tbody>${f('deposit', 'Deposit', '% of total', 1)}${f('valid', 'Valid for', 'days', 1)}</tbody></table><h2>The team</h2><table class="tb"><tbody>${f('people', 'People in the workshop', 'people', 1)}${f('shift', 'Hours per person', 'h a day', .5)}</tbody></table><h2>Most hours a day at each station</h2><table class="tb"><tbody>${Object.keys(M.STATION).map(k => f('cap.' + k, M.STATION[k], 'hours', .5)).join('')}</tbody></table></section>
  <aside id="fx"></aside></div>`;
  const was = new Map(S.jobs.filter(j => !j.rates).map(j => [j.id, priceOf(j).net]));
  const fx = () => { const u = S.jobs.filter(j => !j.rates); $('#fx').html = `<h2>Quotes not sent yet</h2>${u.length ? `<table class="tb"><tbody>${u.map(j => { const p = priceOf(j), d = Math.round(p.net - was.get(j.id)); return `<tr><td><a href="#/job/${j.id}">${j.id}</a> ${tx(j.name)}<small>${d ? (d > 0 ? gbp(d) + ' more than before' : gbp(-d) + ' less than before') : 'No change'}</small></td><td class="r"><b>${gbp(p.net)}</b><small>${gbp(p.profit)} profit</small></td></tr>`; }).join('')}</tbody></table>` : '<p>None. The next request will use these prices.</p>'}<p>The customer page uses them too: the wardrobe on it now costs <b>${gbp(M.price(S.draft, S.rates).gross)}</b> with VAT.</p>`; };
  $$('[data-p]').forEach(i => i.onchange = () => { const [a, b] = i.dataset.p.split('.'), [lo, hi, whole] = rateRange(i.dataset.p), old = b ? R[a][b] : R[a]; let v = parseFloat(i.value); v = isNaN(v) ? old : Math.min(hi, Math.max(lo, whole ? Math.round(v) : v)); i.value = v; if (b) R[a][b] = v; else R[a] = v; save(); fx(); say('Prices updated.'); });
  $$('[data-rm]').forEach(b => b.onclick = () => { const id = b.dataset.rm; if (uses(id).length) return; S.materials = S.materials.filter(m => m.id !== id); delete S.rates.sheet[id]; if (S.draft.mat === id) S.draft.mat = 'oak'; finishes(); save(); pagePrices(); say('Material removed.'); $('#am input').focus(); });
  $('#am').onsubmit = e => {
    e.preventDefault(); const q = e.target, n = q.elements.mn.value.trim(), p = parseFloat(q.elements.mp.value);
    if (!n) return refuse(q, 'mn', 'Give the material a name.');
    if (Object.keys(M.FINISH).some(k => M.FINISH[k].name.toLowerCase() === n.toLowerCase())) return refuse(q, 'mn', 'There is already a material with that name.');
    if (!(p > 0 && p <= 9999)) return refuse(q, 'mp', 'Add the price of one sheet, above £0.');
    if (S.materials.length >= 40) return refuse(q, 'mn', 'Forty materials is the limit in this sample.');
    const id = 'c' + S.nextMat++; S.materials.push({ id, name: n, tone: q.elements.mc.value }); S.rates.sheet[id] = p; finishes(); save(); pagePrices(); say(n + ' added. Customers can pick it now.'); $(`[data-p="sheet.${id}"]`).focus();
  };
  fx();
}
function missing() { main.className = 'jobs'; main.html = '<div class="ttl"><h1>That job is not here</h1><p>It may have gone when the sample was reset. <a href="#/jobs">Go to all jobs</a></p></div>'; }

/* ---------- routes ---------- */
let was = null;
function route() {
  const [r, id] = (location.hash.replace(/^#\/?/, '') || 'design').split('/'), P = { design: pageDesign, jobs: pageJobs, job: pageJob, quote: pageQuote, add: pageAdd, plan: pagePlan, prices: pagePrices };
  const k = P[r] ? r : 'design'; if (k !== 'plan') ui.blk = null; document.body.dataset.page = k; head(k); P[k](id);
  if (was !== location.hash) { scrollTo(0, 0); if (was != null) main.focus({ preventScroll: true }); } was = location.hash;
}
addEventListener('hashchange', route);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (main.className === 'jobs') pageJobs(); }, 150); });
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
window.Kerfwell = { get state() { return S; }, priceOf };
route();
})();
