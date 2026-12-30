// Gráficos SVG: figuras fijas, gráficas con lectura y controles que se arrastran.
import { cx } from './lib.js';
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const text = (p, x, y, s, c = 'lbl', anchor = 'middle') => { const e = el('text', { x, y, class: c, 'text-anchor': anchor }, p); e.textContent = s; return e; };
export const compile = e => new Function('x', 'return ' + e);
const nd = (v, d = 2) => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',').replace('-', '−');
let uid = 0;

// Convierte la posición del dedo en coordenadas del dibujo
const drag = (svg, fn) => {
  const go = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); fn(p.x, p.y, e.type); };
  svg.classList.add('touch');
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); go(e); e.preventDefault(); });
  svg.addEventListener('pointermove', e => { if (svg.hasPointerCapture(e.pointerId)) go(e); });
};

const axes = (host, xr, yr, W = 320, H = 240) => {
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img' }, host), id = 'c' + uid++;
  const X = x => (x - xr[0]) / (xr[1] - xr[0]) * W, Y = y => H - (y - yr[0]) / (yr[1] - yr[0]) * H;
  el('rect', { width: W, height: H, rx: 10 }, el('clipPath', { id }, el('defs', {}, svg)));
  const st = (yr[1] - yr[0]) > 4 ? 1 : .5;
  for (let i = Math.ceil(xr[0]); i <= xr[1]; i++) { el('line', { x1: X(i), x2: X(i), y1: 0, y2: H, class: i ? 'grid' : 'axis' }, svg); if (i && X(i) > 8 && X(i) < W - 8) text(svg, X(i), Math.min(Math.max(Y(0), 0) + 12, H - 3), nd(i), 'tick'); }
  for (let j = Math.ceil(yr[0] / st) * st; j <= yr[1]; j += st) { el('line', { y1: Y(j), y2: Y(j), x1: 0, x2: W, class: j ? 'grid' : 'axis' }, svg); if (j && Y(j) > 8 && Y(j) < H - 6) text(svg, X(0) - 4, Y(j) + 3.5, nd(j), 'tick', 'end'); }
  return { svg, X, Y, W, H, g: el('g', { 'clip-path': `url(#${id})` }, svg), ix: p => xr[0] + p / W * (xr[1] - xr[0]), iy: p => yr[0] + (H - p) / H * (yr[1] - yr[0]) };
};
const curve = (A, f, a, b, yr, cls = 'fn') => {
  const N = 400, fn = typeof f === 'string' ? compile(f) : f, h = yr[1] - yr[0]; let d = '', pen = false, last = 0;
  for (let i = 0; i <= N; i++) {
    let x = a + (b - a) * i / N; if (i === 0) x += 1e-6; if (i === N) x -= 1e-6;
    const y = fn(x);
    if (!isFinite(y) || Math.abs(y) > 50 * h || (pen && Math.abs(y - last) > 3 * h)) { pen = false; continue; }
    d += (pen ? 'L' : 'M') + A.X(x).toFixed(1) + ' ' + Math.max(-2e3, Math.min(2e3, A.Y(y))).toFixed(1); pen = true; last = y;
  }
  return el('path', { d, class: cls }, A.g);
};

export const figure = (host, F) => {
  if (F.k === 'tri') return tri(host, F);
  const A = axes(host, F.xr, F.yr), fs = F.f.map(f => typeof f === 'string' ? { e: f } : f);
  (F.v || []).forEach(v => el('line', { x1: A.X(v), x2: A.X(v), y1: 0, y2: A.H, class: 'asy' }, A.g));
  (F.h || []).forEach(v => el('line', { y1: A.Y(v), y2: A.Y(v), x1: 0, x2: A.W, class: 'asy' }, A.g));
  fs.forEach((f, i) => curve(A, f.e, f.a ?? F.xr[0], f.b ?? F.xr[1], F.yr, 'fn' + (fs.length > 1 && f.a == null && f.b == null && i ? ' alt' : '')));
  (F.pts || []).forEach(([x, y, full]) => el('circle', { cx: A.X(x), cy: A.Y(y), r: 4.5, class: full ? 'pt' : 'hole' }, A.g));
  if (F.scrub) scrub(host, A, fs, F.start ?? F.xr[0] + 1.2, F.pts);
};
const scrub = (host, A, fs, x0, pts = []) => {
  const ln = el('line', { y1: 0, y2: A.H, class: 'scrub' }, A.g), dot = el('circle', { r: 6, class: 'hot' }, A.g), out = document.createElement('p');
  out.className = 'read'; host.append(out);
  const g = fs.map(f => ({ ...f, fn: compile(f.e) }));
  const set = x => {
    const p = pts.find(p => p[2] && Math.abs(p[0] - x) < .004), s = g.find(f => x >= (f.a ?? -1e9) && x < (f.b ?? 1e9)) || g[0], y = p ? p[1] : s.fn(x), ok = isFinite(y) && (p || !pts.some(q => !q[2] && Math.abs(q[0] - x) < .004));
    ln.setAttribute('x1', A.X(x)); ln.setAttribute('x2', A.X(x)); dot.setAttribute('cx', A.X(x)); dot.setAttribute('cy', ok ? A.Y(y) : -20);
    out.innerHTML = `<span>x = <b>${nd(x)}</b></span><span>f(x) = <b>${ok ? (Math.abs(y) > 999 ? (y > 0 ? '+' : '−') + 'enorme' : nd(y)) : 'no existe'}</b></span>`;
  };
  drag(A.svg, x => set(A.ix(Math.max(1, Math.min(A.W - 1, x))))); set(x0); return set;
};

const tri = (host, F) => {
  const xs = F.p.map(p => p[0]), ys = F.p.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const s = Math.min(210 / w, 120 / h), W = w * s + 100, H = h * s + 64, P = F.p.map(([x, y]) => [(x - x0) * s + 50, H - 32 - (y - y0) * s]);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tri', role: 'img' }, host), G = [0, 1, 2].map(k => (P[0][k] + P[1][k] + P[2][k]) / 3);
  el('polygon', { points: P.map(p => p.join()).join(' '), class: 'shape' }, svg);
  const out = (p, d) => { const v = [p[0] - G[0], p[1] - G[1]], n = Math.hypot(...v); return [p[0] + v[0] / n * d, p[1] + v[1] / n * d]; };
  P.forEach((p, i) => {
    const q = P[(i + 1) % 3], r = P[(i + 2) % 3], mid = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], L = F.l[i];
    const v = out(p, 15); text(svg, v[0], v[1] + 5, 'ABC'[i], 'vtx');
    if (L !== '' && L != null) { const nrm = [q[1] - r[1], r[0] - q[0]], n = Math.hypot(...nrm), sg = (mid[0] - G[0]) * nrm[0] + (mid[1] - G[1]) * nrm[1] > 0 ? 1 : -1, ln = String(L).length; text(svg, mid[0] + sg * nrm[0] / n * (9 + ln * 3.6), mid[1] + sg * nrm[1] / n * 14 + 5, L, L === 'x' || L === 'd' ? 'lbl hotx' : 'lbl'); }
    const a1 = Math.atan2(q[1] - p[1], q[0] - p[0]), a2 = Math.atan2(r[1] - p[1], r[0] - p[0]), at = (a, d) => [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d];
    if (F.right === i) { const a = at(a1, 11), b = at(a2, 11); el('path', { d: `M${a}L${a[0] + b[0] - p[0]} ${a[1] + b[1] - p[1]}L${b}`, class: 'arc' }, svg); }
    else if (F.a[i]) { let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const a = at(a1, 20), b = at(a2, 20), c = at(a1 + da / 2, Math.abs(da) < .7 ? 44 : 36); el('path', { d: `M${a}A20 20 0 0 ${da > 0 ? 1 : 0} ${b}`, class: 'arc' }, svg); text(svg, c[0], c[1] + 4, F.a[i], F.a[i] === 'x' ? 'lbl hotx' : 'lbl'); }
  });
};

/* ---------- Circunferencia goniométrica ---------- */
const SNAP = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];
const snap = a => { const n = SNAP.find(s => Math.abs(s - a) <= 4); return n == null ? Math.round(a) : n % 360; };
const circle = (host, o) => {
  const C = 150, r = 105, svg = el('svg', { viewBox: '0 0 300 300', class: 'plot sq', role: 'img' }, host);
  el('line', { x1: 8, x2: 292, y1: C, y2: C, class: 'axis' }, svg); el('line', { y1: 8, y2: 292, x1: C, x2: C, class: 'axis' }, svg);
  el('circle', { cx: C, cy: C, r, class: 'ring' }, svg);
  SNAP.slice(0, -1).forEach(a => { const t = a * Math.PI / 180, x = Math.cos(t), y = -Math.sin(t); el('line', { x1: C + x * (r - 4), y1: C + y * (r - 4), x2: C + x * (r + 4), y2: C + y * (r + 4), class: 'axis' }, svg); });
  [['1', C + r + 12, C + 14], ['−1', C - r - 14, C + 14], ['1', C + 11, C - r - 7], ['−1', C + 13, C + r + 16]].forEach(([s, x, y]) => text(svg, x, y, s, 'tick'));
  if (o.ghost != null) { const t = o.ghost * Math.PI / 180; el('line', { x1: C, y1: C, x2: C + r * Math.cos(t), y2: C - r * Math.sin(t), class: 'ghost' }, svg); text(svg, C + (r + 20) * Math.cos(t), C - (r + 20) * Math.sin(t) + 4, o.ghost + '°', 'lbl'); }
  const arc = el('path', { class: 'arc' }, svg), cs = el('line', { class: 'cos' }, svg), sn = el('line', { class: 'sen' }, svg), tg = o.tg && el('line', { class: 'tg' }, svg), ry = el('line', { x1: C, y1: C, class: 'ray' }, svg), dot = el('circle', { r: 11, class: 'hot' }, svg);
  let a = o.start ?? 20;
  const set = v => {
    a = v; const t = a * Math.PI / 180, x = C + r * Math.cos(t), y = C - r * Math.sin(t), A = (n, k) => { for (const i in k) n.setAttribute(i, k[i]); };
    A(ry, { x2: x, y2: y }); A(dot, { cx: x, cy: y }); A(cs, { x1: C, y1: C, x2: x, y2: C }); A(sn, { x1: x, y1: C, x2: x, y2: y });
    A(arc, { d: a ? `M${C + 26} ${C}A26 26 0 ${a > 180 ? 1 : 0} 0 ${C + 26 * Math.cos(t)} ${C - 26 * Math.sin(t)}` : '' });
    if (tg) { const T = Math.tan(t); A(tg, { x1: C + r, y1: C, x2: C + r, y2: Math.abs(T) < 1.4 ? C - r * T : C }); }
    o.on?.(a);
  };
  drag(svg, (x, y) => { let v = Math.atan2(C - y, x - C) * 180 / Math.PI; if (v < 0) v += 360; set(snap(v)); });
  set(a); return { get: () => a, set };
};

/* ---------- Plano complejo ---------- */
const arrow = (A, z, cls) => ({ l: el('line', { x1: A.X(0), y1: A.Y(0), x2: A.X(z[0]), y2: A.Y(z[1]), class: 'vec ' + cls }, A.g), c: el('circle', { cx: A.X(z[0]), cy: A.Y(z[1]), r: 6, class: 'vecp ' + cls }, A.g), t: text(A.g, A.X(z[0]) + 12, A.Y(z[1]) - 9, '', 'lbl') });
const mv = (A, v, z, name) => { v.l.setAttribute('x2', A.X(z[0])); v.l.setAttribute('y2', A.Y(z[1])); v.c.setAttribute('cx', A.X(z[0])); v.c.setAttribute('cy', A.Y(z[1])); v.t.setAttribute('x', A.X(z[0]) + 12); v.t.setAttribute('y', A.Y(z[1]) - 9); if (name) v.t.textContent = name; };

/* ---------- Preguntas con control ---------- */
export const widget = (host, b) => {
  if (b.w === 'circle') { const c = circle(host, b); const s = document.createElement('p'); s.className = 'read'; host.append(s); let moved = false; const upd = () => s.innerHTML = '<span>Arrastra el punto naranja</span>'; upd(); host.addEventListener('pointerdown', () => { moved = true; b.ready?.(); }, { once: true }); return { check: () => b.ans.some(a => Math.min(Math.abs(a - c.get()), 360 - Math.abs(a - c.get())) <= 3), reveal: () => c.set(b.ans[0]), mine: () => c.get() + '°' }; }
  if (b.w === 'plane') {
    const A = axes(host, [-5.5, 5.5], [-5.5, 5.5], 300, 300); A.svg.classList.add('sq'); (b.pts || []).forEach(p => mv(A, arrow(A, p, 'base'), p, p[2]));
    const v = arrow(A, [0, 0], 'me'); let z = [0, 0]; const s = document.createElement('p'); s.className = 'read'; s.innerHTML = '<span>Toca o arrastra para colocar el punto</span>'; host.append(s);
    const set = q => { z = q; mv(A, v, z); };
    drag(A.svg, (x, y) => { const cl = n => Math.max(-5, Math.min(5, Math.round(n))); set([cl(A.ix(x)), cl(A.iy(y))]); b.ready?.(); });
    return { check: () => z[0] === b.ans[0] && z[1] === b.ans[1], reveal: () => set(b.ans), mine: () => cx(z[0], z[1]) };
  }
  if (b.w === 'lines') {
    const L = linesUI(host, () => b.ready?.());
    return { check: () => { const { m, n } = L.get(); return b.goal === 'SI' ? m === .5 && n !== 1 : b.goal === 'SCI' ? m === .5 && n === 1 : m !== .5 && Math.abs(m * b.goal[0] + n - b.goal[1]) < 1e-9; }, reveal: () => b.goal === 'SI' ? L.set(.5, -1) : b.goal === 'SCI' ? L.set(.5, 1) : L.set(-1, b.goal[1] + b.goal[0]), mine: () => '' };
  }
  if (b.w === 'asym') {
    const A = axes(host, [-6, 6], [-5, 5], 320, 270); curve(A, b.f, -6, 6, [-5, 5]);
    const v = el('line', { y1: 0, y2: A.H, class: 'mov' }, A.g), h = el('line', { x1: 0, x2: A.W, class: 'mov' }, A.g), kv = el('circle', { cy: A.H - 16, r: 11, class: 'hot' }, A.g), kh = el('circle', { cx: 16, r: 11, class: 'hot' }, A.g);
    let p = [b.ans[0] > 0 ? -4 : 4, b.ans[1] > 0 ? -4 : 4], who;
    const set = q => { p = q; v.setAttribute('x1', A.X(p[0])); v.setAttribute('x2', A.X(p[0])); kv.setAttribute('cx', A.X(p[0])); h.setAttribute('y1', A.Y(p[1])); h.setAttribute('y2', A.Y(p[1])); kh.setAttribute('cy', A.Y(p[1])); }; set(p);
    drag(A.svg, (x, y, t) => { if (t === 'pointerdown') who = Math.hypot(x - A.X(p[0]), y - A.H + 16) * .6 < Math.hypot(x - 16, y - A.Y(p[1])) * .6 && Math.abs(x - A.X(p[0])) <= Math.abs(y - A.Y(p[1])) + 14 ? 0 : 1; const c = (n, l) => Math.max(-l, Math.min(l, Math.round(n))); set(who ? [p[0], c(A.iy(y), 4)] : [c(A.ix(x), 5), p[1]]); b.ready?.(); });
    const s = document.createElement('p'); s.className = 'read'; s.innerHTML = '<span>Arrastra los dos tiradores naranjas</span>'; host.append(s);
    return { check: () => p[0] === b.ans[0] && p[1] === b.ans[1], reveal: () => set(b.ans), mine: () => `x=${p[0]}, y=${p[1]}` };
  }
  if (b.w === 'piece') {
    const A = axes(host, [-5, 6], [-6, 7], 320, 250), f = compile(b.l), g = compile(b.r); curve(A, b.l, -5, b.x0, [-6, 7]); el('circle', { cx: A.X(b.x0), cy: A.Y(f(b.x0)), r: 4.5, class: 'hole' }, A.g);
    let path, dot, a = b.ans > 0 ? -2 : 3; const S = slider(host, 'a', -5, 5, 1, a, v => { a = v; draw(); b.ready?.(); });
    const draw = () => { path?.remove(); dot?.remove(); path = curve(A, x => g(x) + a, b.x0, 6, [-6, 7], 'fn alt'); dot = el('circle', { cx: A.X(b.x0), cy: A.Y(g(b.x0) + a), r: 4.5, class: 'hot' }, A.g); }; draw();
    return { check: () => a === b.ans, reveal: () => { S(b.ans); a = b.ans; draw(); }, mine: () => 'a=' + a };
  }
};
const slider = (host, name, min, max, step, val, on) => {
  const d = document.createElement('label'); d.className = 'slider'; d.innerHTML = `<span>${name} = <b></b></span><input type="range" min="${min}" max="${max}" step="${step}">`; host.append(d);
  const i = d.querySelector('input'), o = d.querySelector('b'), set = v => { i.value = v; o.textContent = nd(+v); }; set(val);
  i.addEventListener('input', () => { o.textContent = nd(+i.value); on(+i.value); }); return set;
};
const linesUI = (host, on) => {
  const A = axes(host, [-6, 6], [-5, 5], 320, 266); curve(A, '0.5*x+1', -6, 6, [-5, 5]); let m = -1, n = -2, p, x;
  const draw = () => { p?.remove(); x?.remove(); p = curve(A, t => m * t + n, -6, 6, [-5, 5], 'fn alt'); if (m !== .5) { const q = (n - 1) / (.5 - m); x = el('circle', { cx: A.X(q), cy: A.Y(.5 * q + 1), r: 5, class: 'pt' }, A.g); } else x = null; };
  const a = slider(host, 'pendiente', -2, 2, .5, m, v => { m = v; draw(); on(m, n); }), b = slider(host, 'corte con el eje Y', -4, 4, 1, n, v => { n = v; draw(); on(m, n); }); draw();
  return { get: () => ({ m, n }), set: (u, v) => { m = u; n = v; a(u); b(Math.max(-4, Math.min(4, v))); draw(); } };
};

/* ---------- Explorar ---------- */
const read = host => { const p = document.createElement('p'); p.className = 'read'; host.append(p); return p; };
export const LABS = [
  { id: 'circ', n: 'Circunferencia', d: 'Gira el ángulo y mira cómo cambian seno, coseno y tangente', go: h => { const o = {}; const box = document.createElement('div'); h.append(box); const r = read(h), t = document.createElement('p'); t.className = 'note'; h.append(t);
    circle(box, { tg: 1, start: 45, on: a => { const q = a * Math.PI / 180, T = a % 180 === 90 ? 'no existe' : nd(Math.tan(q)); r.innerHTML = `<span>α = <b>${a}°</b></span><span class="k-sen">sen <b>${nd(Math.sin(q))}</b></span><span class="k-cos">cos <b>${nd(Math.cos(q))}</b></span><span class="k-tg">tg <b>${T}</b></span>`; t.textContent = a % 90 === 0 ? 'En los ejes, el seno o el coseno valen 0.' : [`1.er cuadrante: todo positivo.`, `2.º cuadrante: solo el seno es positivo. Mismo seno que ${180 - a}°.`, `3.er cuadrante: solo la tangente es positiva. Misma tangente que ${a - 180}°.`, `4.º cuadrante: solo el coseno es positivo. Mismo coseno que ${360 - a}°.`][Math.floor(a / 90)]; } }); } },
  { id: 'comp', n: 'Multiplicar complejos', d: 'Mueve dos números y verás que el producto gira y estira', go: h => { const A = axes(h, [-9.5, 9.5], [-9.5, 9.5], 320, 320), P = arrow(A, [0, 0], 'prod'), v = [arrow(A, [2, 1], 'base'), arrow(A, [1, 2], 'me')], z = [[2, 1], [1, 2]], r = read(h), t = document.createElement('p'); t.className = 'note'; h.append(t); let w = 0;
    const pol = u => { const g = (Math.atan2(u[1], u[0]) * 180 / Math.PI + 360) % 360; return `${nd(Math.hypot(...u))}<sub>${nd(g, 0)}°</sub>`; };
    const draw = () => { const [a, b] = z, p = [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; mv(A, v[0], a, 'z'); mv(A, v[1], b, 'w'); mv(A, P, p, 'z·w'); r.innerHTML = `<span>z = <b>${cx(...a)}</b></span><span>w = <b>${cx(...b)}</b></span><span>z·w = <b>${cx(...p)}</b></span>`; t.innerHTML = `En polar: ${pol(a)} · ${pol(b)} = ${pol(p)}. Los módulos se multiplican y los ángulos se suman.`; }; draw();
    drag(A.svg, (x, y, e) => { const q = [A.ix(x), A.iy(y)], d = u => Math.hypot(u[0] - q[0], u[1] - q[1]); if (e === 'pointerdown') w = d(z[0]) < d(z[1]) ? 0 : 1; const c = n => Math.max(-3, Math.min(3, Math.round(n))); const nz = [c(q[0]), c(q[1])]; if (nz[0] || nz[1]) z[w] = nz; draw(); }); } },
  { id: 'rect', n: 'Rectas y sistemas', d: 'Cuándo hay una solución, ninguna o infinitas', go: h => { let r; const on = (m, n) => { const q = (n - 1) / (.5 - m); r.innerHTML = m !== .5 ? `<span><b>SCD</b>: se cortan en x = <b>${nd(q)}</b>, y = <b>${nd(.5 * q + 1)}</b></span>` : n === 1 ? '<span><b>SCI</b>: es la misma recta, infinitas soluciones</span>' : '<span><b>SI</b>: paralelas, sin solución</span>'; }; linesUI(h, on); r = read(h); on(-1, -2); } },
  { id: 'lim', n: 'Acercarse a un límite', d: 'Mueve la línea hacia el punto conflictivo por los dos lados', go: h => { const F = [
      ['Agujero', 'f(x) = (x² − 4)/(x − 2)', { xr: [-3, 6], yr: [-2, 8], f: ['(x*x-4)/(x-2)'], pts: [[2, 4, 0]], start: 1 }, 'En x = 2 no existe, pero por los dos lados se acerca a 4. El límite es 4: discontinuidad evitable.'],
      ['Salto', 'x + 1 si x < 1;  x − 2 si x ≥ 1', { xr: [-4, 5], yr: [-5, 5], f: [{ e: 'x+1', b: 1 }, { e: 'x-2', a: 1 }], pts: [[1, 2, 0], [1, -1, 1]], start: 0 }, 'Por la izquierda llega a 2 y por la derecha a −1. No hay límite: salto finito.'],
      ['Infinito', 'f(x) = 1/(x − 1)', { xr: [-4, 6], yr: [-6, 6], f: [{ e: '1/(x-1)', b: 1 }, { e: '1/(x-1)', a: 1 }], v: [1], start: 3 }, 'Cuanto más cerca de 1, más enorme. Asíntota vertical en x = 1. Y muy lejos, se acerca a 0: asíntota horizontal y = 0.'],
      ['Número e', 'f(x) = (1 + 1/x)ˣ', { xr: [0, 60], yr: [0, 4], f: ['(1+1/x)**x'], h: [Math.E], start: 5, wide: 1 }, 'La base se acerca a 1 y el exponente crece. Ninguno gana: se acerca a e ≈ 2,718.']];
      const tabs = document.createElement('div'), box = document.createElement('div'); tabs.className = 'chips'; h.append(tabs, box);
      const show = i => { [...tabs.children].forEach((c, k) => c.setAttribute('aria-pressed', k === i)); box.innerHTML = `<p class="note"><b>${F[i][1]}</b></p>`; const fig = { ...F[i][2], scrub: 1 }; if (fig.wide) wide(box, fig); else figure(box, fig); const p = document.createElement('p'); p.className = 'note'; p.textContent = F[i][3]; box.append(p); };
      F.forEach((f, i) => { const b = document.createElement('button'); b.textContent = f[0]; b.onclick = () => show(i); tabs.append(b); }); show(0); } },
  { id: 'par', n: 'Mover una parábola', d: 'Qué hace cada número en a(x − h)² + k', go: h => { const A = axes(h, [-6, 6], [-5, 5], 320, 266), r = read(h); let v = { a: 1, h: 0, k: 0 }, p; const draw = () => { p?.remove(); p = curve(A, x => v.a * (x - v.h) ** 2 + v.k, -6, 6, [-5, 5], 'fn alt'); r.innerHTML = `<span>Vértice (<b>${nd(v.h)}</b>, <b>${nd(v.k)}</b>)</span><span>${v.a > 0 ? 'Se abre hacia arriba' : v.a < 0 ? 'Se abre hacia abajo' : 'Con a = 0 es una recta'}</span>`; }; [['a', -2, 2, .5], ['h', -4, 4, 1], ['k', -4, 4, 1]].forEach(([n, x, y, s]) => slider(h, n, x, y, s, v[n], t => { v[n] = t; draw(); })); draw(); } },
];
// Ejes con escala propia para el número e
const wide = (host, F) => {
  const W = 320, H = 220, svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot', role: 'img' }, host), X = x => 24 + x / 60 * (W - 30), Y = y => H - 22 - y / 4 * (H - 34), A = { svg, X, Y, W, H, g: svg, ix: p => Math.max(.05, Math.min(60, (p - 24) / (W - 30) * 60)) };
  for (let i = 0; i <= 60; i += 10) { el('line', { x1: X(i), x2: X(i), y1: Y(4), y2: Y(0), class: i ? 'grid' : 'axis' }, svg); text(svg, X(i), H - 8, i, 'tick'); }
  for (let j = 0; j <= 4; j++) { el('line', { x1: X(0), x2: X(60), y1: Y(j), y2: Y(j), class: j ? 'grid' : 'axis' }, svg); text(svg, 18, Y(j) + 4, j, 'tick', 'end'); }
  el('line', { x1: X(0), x2: X(60), y1: Y(Math.E), y2: Y(Math.E), class: 'asy' }, svg); curve(A, F.f[0], .05, 60, [0, 4]); scrub(host, A, [{ e: F.f[0] }], 5);
};
