/* One calculation engine: sizes -> panels -> sheets -> cost -> price -> days.
   Every figure and every 3D panel on screen comes from here. Units: millimetres, hours, pounds. */
(function (root) {
'use strict';
const T = 18, BACK = 8, PLINTH = 80, KERF = 4, TRIM = 10, SHEET = { L: 2800, W: 2070 };

const FINISH = {
  oak:    { name: 'Natural oak',   grain: true },
  walnut: { name: 'Smoked walnut', grain: true },
  chalk:  { name: 'Chalk',         grain: false },
  ink:    { name: 'Ink blue',      grain: false }
};
const BAY = { rail: 'Long hanging', double: 'Double hanging', shelves: 'Shelves', drawers: 'Drawers and hanging' };
const HANDLE = { bar: 'Brass bar', knob: 'Brass knob', edge: 'Routed grip', push: 'Push to open' };
const GROUP = { doors: 'Doors', sides: 'Sides and plinth', frame: 'Frame', shelves: 'Shelves', drawers: 'Drawers', backs: 'Backs' };
const STATION = { cut: 'Cutting', edge: 'Edging', bench: 'Bench', fit: 'Fitting' };
const LIMITS = { w: [900, 2800], h: [2000, 2600], d: [450, 650] };

const RATES = {
  sheet: { oak: 96, walnut: 118, chalk: 74, ink: 88, interior: 52, back: 29 },
  edging: { finish: 1.6, interior: 0.7 },
  hw: { hinge: 3.4, hingePush: 2.6, runner: 24, rail: 7.5, socket: 1.1, cam: 0.35, pin: 0.12, foot: 1.6, led: 38, driver: 46, bar: 9.5, knob: 6, edge: 0, push: 4.8 },
  delivery: 70, hour: 48, margin: 35, vat: 20,
  cap: { cut: 8, edge: 8, bench: 8, fit: 8 },
  people: 2, shift: 8,            // the team: nobody can work at two stations at once
  deposit: 50, valid: 30
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const bayRange = w => [Math.max(1, Math.ceil((w - T) / 1018)), Math.min(5, Math.floor((w - T) / 368))];
function normal(c) {
  const o = { ...c, w: clamp(Math.round(c.w), ...LIMITS.w), h: clamp(Math.round(c.h), ...LIMITS.h), d: clamp(Math.round(c.d), ...LIMITS.d), bays: c.bays.slice() };
  const [a, b] = bayRange(o.w);
  while (o.bays.length < a) o.bays.push('rail');
  o.bays.length = Math.min(o.bays.length, b);
  return o;
}

/* ---------- panels: each one is placed in space, and the cutting list is counted from the placed panels ---------- */
function build(cfg) {
  const c = normal(cfg), { w: W, h: H, d: D } = c, n = c.bays.length;
  const Dc = D - T - 2 - BACK;                       // carcass depth: overall less door, 2 mm buffer and back
  const bw = Math.floor((W - T * (n + 1)) / n);      // clear width of each bay
  const parts = new Map(), solids = [], rods = [];
  const zc = BACK + Dc / 2, y0 = PLINTH + T, yt = H - T, hat = yt - 300 - T / 2;
  // ax: axis of the length (grain); wx: axis of the width
  function put(key, name, group, board, L, w, el, ew, ax, wx, x, y, z, extra) {
    L = Math.round(L); w = Math.round(w);
    if (!parts.has(key)) parts.set(key, { key, name, group, board, L, W: w, T: board === 'back' ? BACK : T, el, ew, qty: 0 });
    const p = parts.get(key);
    if (p.L !== L || p.W !== w) throw new Error('Panel ' + key + ' has two sizes');
    p.qty++;
    const s = { x: p.T, y: p.T, z: p.T }; s[ax] = L; s[wx] = w;
    solids.push({ key, group, board, ax, x, y, z, sx: s.x, sy: s.y, sz: s.z, ...extra });
  }
  for (const s of [-1, 1]) put('side', 'Side', 'sides', 'finish', H, Dc, 1, 0, 'y', 'z', s * (W / 2 - T / 2), H / 2, zc, { side: s });
  put('plinth', 'Plinth', 'sides', 'finish', W - 2 * T, PLINTH, 0, 0, 'x', 'y', 0, PLINTH / 2, BACK + Dc - 40);
  put('top', 'Top and bottom', 'frame', 'interior', W - 2 * T, Dc, 1, 0, 'x', 'z', 0, H - T / 2, zc, { up: 1 });
  put('top', 'Top and bottom', 'frame', 'interior', W - 2 * T, Dc, 1, 0, 'x', 'z', 0, PLINTH + T / 2, zc, { up: -1 });
  const left = i => -W / 2 + T + i * (W - T) / n;     // clear left edge of bay i
  for (let i = 1; i < n; i++) put('div', 'Divider', 'frame', 'interior', H - PLINTH - 2 * T, Dc, 1, 0, 'y', 'z', left(i) - T / 2, (y0 + yt) / 2, zc);
  const run = [550, 500, 450, 400, 350].find(r => r <= Dc - 58) || 350;
  let drawers = 0, adj = 0, fixed = 0;
  c.bays.forEach((t, i) => {
    const x = left(i) + bw / 2, zs = BACK + (Dc - 20) / 2;
    const bk = Math.floor(W / n);
    put('back', 'Back', 'backs', 'back', H - PLINTH, bk, 0, 0, 'y', 'x', -W / 2 + (i + .5) * W / n, (H + PLINTH) / 2, BACK / 2, { bay: i });
    const shelf = (y, loose) => { put('shelf', 'Shelf', 'shelves', 'interior', bw - 2, Dc - 20, 1, 0, 'x', 'z', x, y, zs, { bay: i, inside: 1 }); loose ? adj++ : fixed++; };
    const rod = y => rods.push({ bay: i, x, y, z: zc, len: bw });
    shelf(hat, false);
    if (t === 'rail') rod(hat - 60);
    if (t === 'double') { rod(hat - 60); rod(y0 + (hat - y0) / 2 - 20); }
    if (t === 'shelves') for (let k = 1; k < 5; k++) shelf(y0 + (hat - y0) * k / 5, true);
    if (t === 'drawers') {
      for (let k = 0; k < 3; k++) {
        drawers++;
        const y = y0 + 4 + 95 + k * 194, zf = BACK + Dc - 30 - T / 2, zb = zf - T / 2 - run / 2, e = { bay: i, inside: 1, drawer: i + '-' + k, k };
        put('dfront', 'Drawer front', 'drawers', 'finish', bw - 6, 190, 2, 2, 'x', 'y', x, y, zf, e);
        for (const s of [-1, 1]) put('dside', 'Drawer side', 'drawers', 'interior', run, 140, 1, 0, 'z', 'y', x + s * (bw / 2 - 13 - T / 2), y - 5, zb, e);
        for (const s of [-1, 1]) put('dend', 'Drawer end', 'drawers', 'interior', bw - 62, 140, 1, 0, 'x', 'y', x, y - 5, zb + s * (run / 2 - T / 2), e);
        put('dbase', 'Drawer base', 'drawers', 'back', bw - 26, run, 0, 0, 'x', 'z', x, y - 79, zb, e);
      }
      shelf(y0 + 3 * 194 + 8 + T / 2, false); rod(hat - 60);
    }
  });
  const per = bw > 560 ? 2 : 1, N = n * per, dw = Math.floor(W / N) - 3, dh = H - PLINTH - 4;
  for (let k = 0; k < N; k++) {
    const hinge = per === 2 ? (k % 2 ? 1 : -1) : (k < n / 2 ? -1 : 1);
    put('door', 'Door', 'doors', 'finish', dh, dw, 2, 2, 'y', 'x', -W / 2 + (k + .5) * W / N, PLINTH + 2 + dh / 2, D - T / 2, { bay: Math.floor(k / per), hinge });
  }
  const list = [...parts.values()];
  const order = ['door', 'side', 'plinth', 'top', 'div', 'shelf', 'dfront', 'dside', 'dend', 'dbase', 'back'];
  list.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  list.forEach((p, i) => { p.mark = 'ABCDEFGHIJK'[i]; });
  return { cfg: c, parts: list, solids, rods, bw, doors: N, doorH: dh, drawers, adj, fixed, run, n, panels: solids.length };
}

/* ---------- nesting: guillotine cuts on 2800 x 2070 sheets, saw kerf and edge trim included ---------- */
function nest(parts, turn) {
  const items = [];
  parts.forEach(p => { for (let i = 0; i < p.qty; i++) items.push({ key: p.key, mark: p.mark, group: p.group, l: p.L, w: p.W }); });
  const SL = SHEET.L - 2 * TRIM + KERF, SW = SHEET.W - 2 * TRIM + KERF;
  let best = null;
  const sorts = [(a, b) => b.l * b.w - a.l * a.w, (a, b) => b.l - a.l || b.w - a.w, (a, b) => b.w - a.w || b.l - a.l];
  for (const sort of sorts) for (const split of [0, 1]) for (const fit of [0, 1]) {
    const sheets = [];
    for (const it of items.slice().sort(sort)) {
      let hit = null;
      const seek = (sh, si) => sh.free.forEach((f, fi) => {
        for (const r of turn ? [0, 1] : [0]) {
          const l = (r ? it.w : it.l) + KERF, w = (r ? it.l : it.w) + KERF;
          if (l > f.l || w > f.w) continue;
          const s = fit ? f.l * f.w - l * w : Math.min(f.l - l, f.w - w);
          if (!hit || s < hit.s) hit = { s, sh, si, fi, f, l, w, r };
        }
      });
      sheets.forEach(seek);
      if (!hit) { const sh = { free: [{ x: 0, y: 0, l: SL, w: SW }], items: [] }; sheets.push(sh); seek(sh); }
      if (!hit) throw new Error('Panel larger than the sheet: ' + it.key);
      const { sh, fi, f, l, w } = hit;
      sh.free.splice(fi, 1);
      sh.items.push({ ...it, x: f.x + TRIM, y: f.y + TRIM, dl: l - KERF, dw: w - KERF, turned: !!hit.r });
      const a = f.l - l, b = f.w - w, across = split ? a > b : a <= b;
      if (across) sh.free.push({ x: f.x + l, y: f.y, l: a, w }, { x: f.x, y: f.y + w, l: f.l, w: b });
      else sh.free.push({ x: f.x + l, y: f.y, l: a, w: f.w }, { x: f.x, y: f.y + w, l, w: b });
      sh.free = sh.free.filter(q => q.l > 40 && q.w > 40);
    }
    const spare = Math.max(0, ...sheets.flatMap(s => s.free.map(f => f.l * f.w)));
    if (!best || sheets.length < best.sheets.length || (sheets.length === best.sheets.length && spare > best.spare)) best = { sheets, spare };
  }
  const area = items.reduce((s, i) => s + i.l * i.w, 0);
  return { sheets: best.sheets.map(s => s.items), used: items.length ? area / (best.sheets.length * SHEET.L * SHEET.W) : 0 };
}

const up = h => Math.ceil(h * 4 - 1e-9) / 4;          // hours are booked in quarters
const p2 = v => Math.round(v * 100) / 100;
const hinges = h => h <= 1600 ? 3 : h <= 2000 ? 4 : 5;

const memo = new Map();
function make(cfg) {                                   // everything that does not depend on prices
  const id = JSON.stringify(normal(cfg));
  if (memo.has(id)) return memo.get(id);
  const b = build(cfg), by = k => b.parts.filter(p => p.board === k);
  b.nest = { finish: nest(by('finish'), !FINISH[b.cfg.mat].grain), interior: nest(by('interior'), true), back: nest(by('back'), true) };
  const m = k => by(k).reduce((s, p) => s + p.qty * (p.el * p.L + p.ew * p.W), 0) / 1000;
  b.edge = { finish: Math.round(m('finish') * 10) / 10, interior: Math.round(m('interior') * 10) / 10 };
  const c = b.cfg, sheets = b.nest.finish.sheets.length + b.nest.interior.sheets.length + b.nest.back.sheets.length;
  b.sheets = sheets;
  b.hardware = [
    c.handle === 'push' ? { k: 'hingePush', name: 'Unsprung hinge, no soft close', qty: b.doors * hinges(b.doorH) } : { k: 'hinge', name: 'Soft-close hinge', qty: b.doors * hinges(b.doorH) },
    { k: c.handle, name: c.handle === 'push' ? 'Push-to-open latch' : HANDLE[c.handle], qty: b.doors },
    { k: 'runner', name: 'Drawer runners, ' + b.run + ' mm', qty: b.drawers, unit: 'pair' },
    { k: 'rail', name: 'Hanging rail', qty: Math.round(b.rods.reduce((s, r) => s + r.len, 0) / 10) / 100, unit: 'm' },
    { k: 'socket', name: 'Rail socket', qty: b.rods.length * 2 },
    { k: 'cam', name: 'Cam fitting', qty: 12 + 6 * (b.n - 1) + 4 * b.fixed },
    { k: 'pin', name: 'Shelf pin', qty: b.adj * 4 },
    { k: 'foot', name: 'Levelling foot', qty: 2 * (b.n + 1) },
    { k: 'led', name: 'Light strip', qty: c.light ? b.n : 0 },
    { k: 'driver', name: 'Light driver', qty: c.light ? 1 : 0 }
  ].filter(h => h.qty > 0);
  b.hours = {
    cut: up(1 + .2 * sheets + .02 * b.panels),
    edge: up(.5 + .02 * (b.edge.finish + b.edge.interior)),
    bench: up(.08 * b.panels + .5 * b.drawers + .15 * b.doors + (c.handle === 'edge' ? .2 * b.doors : 0) + (c.light ? .3 * b.n : 0)),
    fit: up(2 + .25 * b.doors + .9 * b.n + (c.light ? .5 * b.n : 0))
  };
  b.hoursTotal = b.hours.cut + b.hours.edge + b.hours.bench + b.hours.fit;
  if (memo.size > 400) memo.clear();
  memo.set(id, b);
  return b;
}

function price(cfg, rates, margin, disc) {
  const b = make(cfg), r = rates, c = b.cfg;
  margin = margin == null ? r.margin : margin; disc = disc || 0;
  const board = [
    { k: 'finish', name: FINISH[c.mat].name + ', 18 mm', sheets: b.nest.finish.sheets.length, each: r.sheet[c.mat] },
    { k: 'interior', name: 'Linen white, 18 mm', sheets: b.nest.interior.sheets.length, each: r.sheet.interior },
    { k: 'back', name: 'White back, 8 mm', sheets: b.nest.back.sheets.length, each: r.sheet.back }
  ].map(x => ({ ...x, cost: p2(x.sheets * x.each) }));
  const hw = b.hardware.map(h => ({ ...h, each: r.hw[h.k], cost: p2(h.qty * r.hw[h.k]) }));
  const sum = a => p2(a.reduce((s, x) => s + x.cost, 0));
  const boards = sum(board), edging = p2(b.edge.finish * r.edging.finish + b.edge.interior * r.edging.interior), hardware = sum(hw);
  const labour = p2(b.hoursTotal * r.hour), cost = p2(boards + edging + hardware + r.delivery + labour);
  const list = Math.ceil(cost / (1 - margin / 100) / 5 - 1e-9) * 5;   // margin is a share of the price; rounded up to the next £5
  const off = p2(list * disc / 100), net = p2(list - off), profit = p2(net - cost), vat = p2(net * r.vat / 100);
  return { board, hw, boards, edging, hardware, delivery: r.delivery, labour, cost, margin, disc, list, off, net, profit, real: net ? profit / net * 100 : 0, vat, gross: p2(net + vat), perHour: p2((profit + labour) / b.hoursTotal) };
}

/* ---------- workshop days ---------- */
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d); };
const closed = s => { const d = date(s), md = s.slice(5); return d.getDay() === 0 || d.getDay() === 6 || md === '01-01' || md === '12-25' || md === '12-26'; };
const step = (s, n) => { const g = n < 0 ? -1 : 1; for (n = Math.abs(n); n > 0;) { s = addDays(s, g); if (!closed(s)) n--; } return s; };
const open = s => { while (closed(s)) s = addDays(s, 1); return s; };
/* Hours used, by day and station; the key day + '*' holds the whole team's hours that day. */
function load(allocs) { const m = {}; allocs.forEach(a => { for (const k of [a.day + a.st, a.day + '*']) m[k] = p2((m[k] || 0) + a.h); }); return m; }
const caps = r => ({ ...r.cap, '*': p2(r.people * r.shift) });
const split = (gross, pct) => { const deposit = p2(gross * pct / 100); return { deposit, balance: p2(gross - deposit) }; };
/* Cutting and edging may share a day. Bench starts the day after edging ends, fitting the day after the bench ends. */
function plan(hours, start, busy, cap) {
  const used = load(busy), out = []; let day = open(start);
  for (const st of ['cut', 'edge', 'bench', 'fit']) {
    if (st === 'bench' || st === 'fit') day = step(day, 1);
    let left = hours[st], guard = 0;
    while (left > 0) {
      const free = p2(Math.min(cap[st] - (used[day + st] || 0), cap['*'] - (used[day + '*'] || 0)));
      if (free >= Math.min(left, 1)) { const h = Math.min(free, left); out.push({ st, day, h }); left = p2(left - h); for (const k of [day + st, day + '*']) used[k] = p2((used[k] || 0) + h); }
      if (left > 0) { day = step(day, 1); if (++guard > 250) return null; }
    }
  }
  return out;
}
/* A move is legal only if the four steps still happen in order. */
function inOrder(alloc) {
  const f = (st, g) => { const d = alloc.filter(a => a.st === st).map(a => a.day).sort(); return g ? d[d.length - 1] : d[0]; };
  if (f('edge') < f('cut')) return 'Edging cannot start before cutting.';
  if (f('bench') <= f('edge', 1)) return 'The bench needs the edged panels the day before.';
  if (f('fit') <= f('bench', 1)) return 'Fitting has to come after the bench is finished.';
  return '';
}

root.Motor = { T, BACK, PLINTH, KERF, TRIM, SHEET, FINISH, BAY, HANDLE, GROUP, STATION, LIMITS, RATES, bayRange, normal, make, price, iso, date, addDays, step, open, closed, load, caps, split, plan, inOrder };
})(typeof module !== 'undefined' && module.exports ? module.exports : window);
