// Comprueba el banco: estructura, fórmulas que se dibujan y resultados recalculados por otra vía.
import { readFileSync } from 'fs';
import { bank, build, evalExpr, same, TEMAS, ERR } from '../app/js/lib.js';
import '../app/js/c1.js'; import '../app/js/c2.js'; import '../app/js/c3.js';
const mod = { exports: {} }; new Function('module', 'exports', readFileSync(new URL('../app/vendor/katex.min.js', import.meta.url), 'utf8'))(mod, mod.exports); const katex = mod.exports;
const fails = new Map(), bad = (id, m) => { const k = id + ': ' + m; fails.set(k, (fails.get(k) || 0) + 1); };
const MAC = { '\\sen': '\\operatorname{sen}', '\\tg': '\\operatorname{tg}', '\\cotg': '\\operatorname{cotg}', '\\cosec': '\\operatorname{cosec}', '\\arcsen': '\\operatorname{arcsen}' };
const kx = (id, s) => { try { katex.renderToString(s, { macros: { ...MAC }, throwOnError: true, strict: false }); } catch (e) { bad(id, 'KaTeX ' + s + ' → ' + e.message.slice(0, 80)); } };
const tx = (id, s) => { if (typeof s !== 'string') return bad(id, 'texto no válido'); if (/undefined|NaN|\[object|Infinity/.test(s)) bad(id, 'valor roto: ' + s); if (/h[oôó]pital/i.test(s)) bad(id, 'menciona LHopital'); if ((s.match(/\$/g) || []).length % 2) bad(id, 'dólares sin cerrar: ' + s); if (/\+-|--|\+\+/.test(s.replace(/\\[a-z]+/gi, 'k'))) bad(id, 'signos seguidos: ' + s); (s.match(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g) || []).forEach(p => kx(id, p.replace(/^\$+|\$+$/g, ''))); };

// LaTeX → número (o complejo) para recalcular
const js = s => { s = s.replace(/\\left|\\right|\\displaystyle|\\,|\\;|\\!/g, '').replace(/\\d?frac(\d)(\d)/g, '($1)/($2)'); let p; do { p = s; s = s.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\{([^{}]*)\}/g, 'Math.sqrt($1)').replace(/\\sqrt(\d)/g, 'Math.sqrt($1)').replace(/\^\{([^{}]*)\}/g, '**($1)'); } while (p !== s); return s.replace(/\^(\d|[a-z])/g, '**$1').replace(/\\cdot/g, '*').replace(/\{,\}/g, '.').replace(/(\d|\))(?=[xzt(]|Math)/g, '$1*').replace(/x(?=\()/g, 'x*').replace(/(^|[^*\d)x.])-(\d+)\*\*/g, '$1-1*$2**').replace(/(^|[(\/=])-x\*\*/g, '$1-1*x**').replace(/\\infty/g, 'Infinity').replace(/\be\b/g, 'Math.E'); };
const F = s => new Function('x', 'return ' + js(s));
const inner = s => s.replace(/^\$+|\$+$/g, '');
const eq = (a, b, t = 1e-6) => a === b || Math.abs(a - b) < t * Math.max(1, Math.abs(a));
const math = q => { const r = [...q.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)].map(x => x[1] || x[2]); return r; };
const same2 = (id, a, b, xs = [1.37, 2.41, 7.3]) => { for (const x of xs) { let u, v; try { u = F(a)(x); v = F(b)(x); } catch (e) { return bad(id, `no evaluable: ${a} | ${b}`); } if (!eq(u, v)) return bad(id, `${a} ≠ ${b}`); } };
const wrongDiff = (id, b, ref) => b.opts.filter(o => !o.ok).forEach(({ t }) => { const s = inner(t); if (/[a-z]{3,}/i.test(s.replace(/\\\w+/g, ''))) return; try { if ([1.37, 2.41, 7.3].every(x => eq(F(ref)(x), F(s)(x)))) bad(id, `un distractor es correcto: ${t} (${b.q})`); } catch { } });
// Igualdad entre la expresión del enunciado y la opción correcta; ningún distractor puede cumplirla
const EQ = ['o.sig1', 'o.sig2', 'o.sig3', 'o.fra2', 'o.fra3', 'o.fra4', 'o.fra5', 'o.fra6', 'o.fra7', 'o.pot1', 'o.pot3', 't1.not3', 't1.not4', 't1.not5'];
const lim = (f, a, s) => f(a + s * 1e-7);
const cplx = s => evalExpr(s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\cdot/g, '*').replace(/\.|\{,\}/g, m => m === '.' ? '.' : ','));
const C = {
  't2.gau1': b => { const [r1, r2] = b.q.match(/\{ccc\|c\}(.*?)\\end/)[1].split('\\\\').map(r => r.split('&').map(Number)), k = +b.q.match(/-(\d+)F_1/)[1], g = inner(b.ok).match(/-?\d+/g).map(Number); r2.every((v, i) => v - k * r1[i] === g[i]) || bad(b.id, b.q + b.ok); },
  't3.raz5': b => { const s = F(b.q.match(/alpha=(.*?)\$/)[1])(0), q = +b.q.match(/(\d)\.º/)[1], c = F(inner(b.ok))(0); (eq(s * s + c * c, 1) && (c > 0) === (q === 1 || q === 4) && (s > 0) === (q < 3)) || bad(b.id, b.q + b.ok); },
  't3.for10': b => { const [, s, c, w] = b.q.match(/alpha=(.*?)\$ y \$\\cos\\alpha=(.*?)\$.*\\(sen|cos)2/), x = Math.atan2(F(s)(0), F(c)(0)); eq(Math[w === 'sen' ? 'sin' : 'cos'](2 * x), F(inner(b.ok))(0)) || bad(b.id, b.q + b.ok); },
  't3.ang2': b => eq(+b.q.match(/\d+/)[0] / 180, F(inner(b.ok).replace(/(\d)\\pi/g, '$1').replace(/\\pi/g, '1'))(0)) || bad(b.id, b.q + b.ok),
  't3.ang3': b => eq(b.ans / 180, F(math(b.q)[0].replace(/(\d)\\pi/g, '$1').replace(/\\pi/g, '1'))(0)) || bad(b.id, b.q),
  't4.pol4': b => { const [r, a, s, c] = b.q.match(/\d+/g).map(Number), [M, g] = inner(b.ok).match(/\d+/g).map(Number), d = b.q.includes(':'); (M === (d ? r / s : r * s) && ((d ? a - c : a + c) + 360) % 360 === g) || bad(b.id, b.q + b.ok); },
  't4.pol5': b => { const [r, a, n] = b.q.match(/\d+/g).map(Number), [M, g] = inner(b.ok).match(/\d+/g).map(Number); (M === r ** n && g === n * a % 360) || bad(b.id, b.q + b.ok); },
  't4.pol8': b => { const [n, , a] = b.q.match(/\d+/g).map(Number), g = b.ok.replace(/\^\\circ/g, '').match(/\d+(\.\d+)?/g).map(Number); (g.length === n && new Set(g).size === n && g.every(x => (x * n - a) % 360 === 0)) || bad(b.id, b.q + b.ok); },
  't1.log5': b => { const [, a, v] = b.q.match(/_\{(\d+)\} (.*)\$/); eq(a ** b.ans, F(v)(0)) || bad(b.id, b.q); },
  't4.for1': b => { const z = cplx(b.q.match(/z=([^$]*)/)[1]); eq(Math.hypot(...z), b.ans) || bad(b.id, b.q); },
  't5.dom7': b => { const f = F(b.q.match(/f\(x\)=([^$]*)/)[1]), g = F(inner(b.ok)); eq(f(g(3.7)), 3.7) || bad(b.id, b.q + b.ok); },
  't1.pol2': b => { const e = math(b.q)[0].replace('=0', ''), r = [...inner(b.ok).matchAll(/x=(-?\d+)/g)].map(x => +x[1]); r.forEach(x => eq(F(e)(x), 0) || bad(b.id, b.q + ' ' + b.ok)); b.bad.forEach(([t]) => { const q = [...inner(t).matchAll(/x=(-?\d+)/g)].map(x => +x[1]); if (q.every(x => eq(F(e)(x), 0)) && new Set(q).size === new Set(r).size && t !== b.ok) bad(b.id, 'distractor válido ' + t); }); },
  't1.rac5': b => { const [l, r] = math(b.q)[0].split('='); eq(F(l)(b.ans), F(r)(0)) || bad(b.id, b.q); },
  't1.exp2': b => { const [l, r] = math(b.q)[0].split('='); eq(F(l)(b.ans), +r) || bad(b.id, b.q + b.ans); },
  't1.exp3': b => { const [l, r] = math(b.q)[0].split('='); eq(F(l)(b.ans), F(r)(0)) || bad(b.id, b.q + b.ans); },
  'o.sig4': b => { const [l, r] = math(b.q)[0].split('='); eq(F(l)(b.ans), F(r)(b.ans)) || bad(b.id, b.q + b.ans); },
  'o.sig5': b => { const [f, v] = math(b.q); eq(F(f.split('=')[1])(+v.match(/-?\d+/)[0]), b.ans) || bad(b.id, b.q); },
  'o.fra1': b => eq(F(math(b.q)[0])(0), b.ans) || bad(b.id, b.q), 'o.pot2': b => eq(F(math(b.q)[0])(0), b.ans) || bad(b.id, b.q),
  't1.log11': b => { const n = inner(b.ok).match(/\d+/)[0], [, a, c] = b.q.match(/\\log(\d+)\+2\\log(\d+)/); +n === a * c * c || bad(b.id, b.q); },
  't2.gau2': b => { const T = math(b.q)[1]; const g = [...T.matchAll(/([^\\{}&]+)&=(-?\d+)/g)].map(x => [x[1].replace('aligned', ''), +x[2]]); const w = b.pre[0], f = (e, x, y, z) => new Function('x', 'y', 'z', 'return ' + e.replace(/(\d)([xyz])/g, '$1*$2'))(x, y, z); const kz = g[2], z = kz[1] / +kz[0].match(/\d+/)[0]; const y = g[1][1] - f(g[1][0], 0, 0, z), x = g[0][1] - f(g[0][0], 0, y, z); eq(w === 'x' ? x : y, b.ans) || bad(b.id, T + ' ' + w + '=' + b.ans); },
  't4.bin2': b => { const v = cplx(math(b.q)[0]); same(v, b.ans) && same(cplx(b.show), b.ans) || bad(b.id, b.q); },
  't4.bin3': b => same(cplx(math(b.q)[0].replace(/=$/, '')), cplx(inner(b.ok))) || bad(b.id, b.q),
  't4.bin4': b => { const v = cplx(math(b.q)[0]), o = t => { try { return cplx(inner(t)); } catch { return [NaN, NaN]; } }; same(v, o(b.ok), 1e-9) || bad(b.id, b.q + b.ok); b.opts.filter(x => !x.ok).forEach(x => same(v, o(x.t), 1e-9) && bad(b.id, 'distractor válido ' + b.q + x.t)); },
  't4.bin5': b => { const z = cplx(math(b.q)[0].match(/\((.*)\)\^2/)[1]); same([z[0] ** 2 - z[1] ** 2, 2 * z[0] * z[1]], cplx(inner(b.ok))) || bad(b.id, b.q); },
  't4.ecu1': b => { const [, B, D] = math(b.q)[1].match(/z\^\{2\}([+-]\d+)z\+(\d+)/), [, p, q] = inner(b.ok).match(/(-?\d+)\\pm ?(\d*)i/); (+B === -2 * p && +D === p * p + (q || 1) ** 2) || bad(b.id, b.q + b.ok); },
  't5.l02': b => { const [, a, f] = math(b.q)[0].match(/x\\to(-?\d+)\}(.*)/); eq(lim(F(f), +a, 1), b.ans, 1e-3) || bad(b.id, b.q + b.ans); },
  't5.l05': b => { const [, a, s, f] = math(b.q)[0].match(/x\\to(-?\d+)\^([+-])\}(.*)/); (lim(F(f), +a, s === '+' ? 1 : -1) > 0) === b.ok.includes('+') || bad(b.id, b.q + b.ok); },
  't5.inf1': b => { const f = F(math(b.q)[0].replace(/\\lim_\{[^}]*\}/, '')), v = f(1e6), o = inner(b.ok); (o === '0' ? Math.abs(v) < 1e-3 : /infty/.test(o) ? Math.sign(v) === (o[0] === '-' ? -1 : 1) && Math.abs(v) > 1e4 : eq(v, F(o)(0), 1e-3)) || bad(b.id, b.q + b.ok); },
  't5.inf2': b => { const s = b.q.includes('to-') ? -1 : 1, f = F(math(b.q)[0].replace(/\\lim_\{[^}]*\}/, '')); (f(s * 1e4) > 0) === b.ok.includes('+') || bad(b.id, b.q + b.ok); },
  't5.inf7': b => { const f = F(math(b.q)[0].replace(/\\lim_\{[^}]*\}/, '')); eq(f(1e6), F(inner(b.ok))(0), 1e-3) || bad(b.id, b.q + b.ok); },
  't5.inf4': b => { const f = F(math(b.q)[0].replace(/\\lim_\{[^}]*\}/, '').replace(/\\ln x/g, 'Math.log(x)').replace('e^x', 'Math.E**x').replace('x^{10}', 'x**10')); const v = f(400); (inner(b.ok) === '0' ? v < .05 : v > 1e3) || bad(b.id, b.q + v); },
  't5.con4': b => { const [, l, , r] = math(b.q).find(x => x.includes('cases')).match(/cases\}(.*?)&(.*?)\\\\(.*?)\+a&/), c = +b.q.match(/x=(\d+)/)[1]; eq(F(l)(c), F(r)(c) + b.ans) || bad(b.id, b.q + b.ans); },
  't5.con3': b => eq(new Function('x', 'return ' + b.l)(b.x0), new Function('x', 'return ' + b.r)(b.x0) + b.ans) || bad(b.id, b.q),
  't5.asi2': b => { const f = F(math(b.q)[0].split('=')[1]); eq(f(1e7), F(inner(b.ok).slice(2))(0), 1e-3) || bad(b.id, b.q + b.ok); },
  't5.asi3': b => { const f = F(math(b.q)[0].split('=')[1]), g = F(inner(b.ok).slice(2)); eq(f(1e5) - g(1e5), 0, 1e-3) || bad(b.id, b.q + b.ok); b.opts.filter(o => !o.ok).forEach(o => Math.abs(f(1e5) - F(inner(o.t).slice(2))(1e5)) < 1e-3 && bad(b.id, 'distractor válido')); },
  't3.tri6': b => { const [, x, y, g] = b.exp.match(/\\cdot(\d+)\\cdot(\d+)\\cdot\\cos(\d+)/); eq(Math.sqrt(x * x + y * y - 2 * x * y * Math.cos(g * Math.PI / 180)), b.ans) || bad(b.id, b.exp); },
  't3.ang1': tri, 't3.red2': tri,
  't3.red1': b => { const E = s => { const q = s.replace(/\^\\circ/g, '').replace(/\\alpha/g, '20'); const [, n, f, a] = q.match(/^(-?)\\(sen|cos)\(?(.*?)\)?$/); const v = Math[f === 'sen' ? 'sin' : 'cos'](new Function('return ' + a)() * Math.PI / 180); return n ? -v : v; }; const v = E(math(b.q)[0].replace('=', '')); eq(v, E(inner(b.ok))) || bad(b.id, b.q + b.ok); b.opts.filter(o => !o.ok).forEach(o => eq(v, E(inner(o.t))) && bad(b.id, 'distractor válido')); },
  't3.ang5': b => { const [, f, v] = b.q.match(/\\(sen|cos)\\alpha=(.*)\$/); eq(Math[f === 'sen' ? 'sin' : 'cos'](b.ans[0] * Math.PI / 180), F(v)(0)) || bad(b.id, b.q); },
  't3.ecu1': b => { const [, f, v] = b.q.match(/\\(sen|cos)\\,x=(.*?)\$/), g = Math[f === 'sen' ? 'sin' : 'cos'], ok = t => [...t.matchAll(/(\d+)\^\\circ/g)].every(x => eq(g(x[1] * Math.PI / 180), F(v)(0))); ok(b.ok) || bad(b.id, b.q + b.ok); b.opts.filter(o => !o.ok).forEach(o => ok(o.t) && bad(b.id, 'distractor válido ' + b.q + o.t)); },
  't4.for2': b => { const z = cplx(b.q.match(/z=([^$]*)/)[1]); eq((Math.atan2(z[1], z[0]) * 180 / Math.PI + 360) % 360, +b.ok.match(/\d+/)[0]) || bad(b.id, b.q); },
  't4.for3': b => { const a = b.q.match(/_\{(\d+)/)[1] * Math.PI / 180, z = evalExpr(inner(b.ok).replace(/\\,/g, '').replace(/\\sqrt(\d)/g, '√$1')); same(z, [2 * Math.cos(a), 2 * Math.sin(a)], 1e-6) || bad(b.id, b.q + b.ok); },
  't4.bin1': b => { const n = +b.q.match(/\d+/)[0]; ['1', 'i', '-1', '-i'][n % 4] === inner(b.ok) || bad(b.id, b.q); },
};
for (const i of [5, 6, 7, 8, 9]) C['t5.ind' + i] = limite;
C['t5.inf7'] = b => limite({ ...b, ans: F(inner(b.ok))(0) });
// Evalúa la función muy cerca del punto (por los dos lados) o muy lejos
function limite(b) {
  const [, a, e] = math(b.q).find(x => x.includes('lim')).match(/x\\to([^}]*)\}(.*)/), f = F(e);
  (a.includes('infty') ? [1e6] : [+a - 1e-5, +a + 1e-5]).forEach(x => eq(f(x), b.ans, 1e-3) || bad(b.id, b.q + ' → ' + f(x) + ' ≠ ' + b.ans));
}
function tri(b) { const [, f, a] = b.q.match(/\\(sen|cos|tg)(\d+)/), v = Math[{ sen: 'sin', cos: 'cos', tg: 'tan' }[f]](a * Math.PI / 180); eq(v, F(inner(b.ok))(0)) || bad(b.id, b.q + b.ok); b.opts.filter(o => !o.ok && !o.t.includes('nexists')).forEach(o => eq(v, F(inner(o.t))(0)) && bad(b.id, 'distractor válido ' + b.q + o.t)); }

const ids = new Set(), sk = new Set(TEMAS.flatMap(t => Object.keys(t.s))); let checked = new Set(), N = 250;
for (const it of bank) {
  if (ids.has(it.id)) bad(it.id, 'id repetido'); ids.add(it.id); if (!sk.has(it.s)) bad(it.id, 'apartado desconocido');
  for (let k = 0; k < N; k++) {
    let b; try { b = build(it); } catch (e) { bad(it.id, 'error al crear: ' + e.message); break; }
    tx(b.id, b.q); tx(b.id, b.exp);
    const op = o => { if (o.length < 2) bad(b.id, 'pocas opciones'); if (o.filter(x => x.ok).length !== 1) bad(b.id, 'correctas ≠ 1'); o.forEach(x => { tx(b.id, x.t); if (!x.ok) { tx(b.id, x.why); if (!ERR[x.e]) bad(b.id, 'tipo de error: ' + x.e); } }); };
    if (b.type === 'mc') op(b.opts);
    if (b.type === 'steps') b.steps.forEach(s => { tx(b.id, s.p); tx(b.id, s.line); op(s.opts); });
    if (b.type === 'fill') { b.tiles.forEach(t => kx(b.id, t)); b.sols.forEach(s => { kx(b.id, b.tpl.replace(/§(\d)/g, (_, n) => `{${s[n - 1]}}`)); if ([...s].sort().join() !== [...b.sols[0]].sort().join()) bad(b.id, 'soluciones con fichas distintas'); if (new Set(b.tpl.match(/§\d/g)).size !== s.length) bad(b.id, 'huecos'); }); if (new Set(b.tiles).size !== b.tiles.length && b.id !== 't5.asi4') bad(b.id, 'fichas repetidas'); }
    if (b.type === 'err') { b.lines.forEach(l => tx(b.id, l)); tx(b.id, b.fix); if (!b.lines[b.bad] || !ERR[b.tag]) bad(b.id, 'línea o tipo'); }
    if (b.type === 'ord') b.lines.forEach(l => tx(b.id, l));
    if (b.type === 'num') { const a = [b.ans].flat(); if (!a.every(isFinite)) bad(b.id, 'respuesta no numérica'); if (!Number.isInteger(a[0]) && !b.show) bad(b.id, 'decimal sin forma exacta ' + a[0]); if (b.show && !b.cx && !eq(F(b.show.split('=')[0])(0), a[0])) bad(b.id, 'show ≠ ans'); if (b.pre) kx(b.id, b.pre); }
    try { if (EQ.includes(b.id)) { const m = math(b.q)[0].replace(/=$/, ''); same2(b.id, m, inner(b.ok)); wrongDiff(b.id, b, m); checked.add(b.id); } if (C[b.id]) { C[b.id](b); checked.add(b.id); } } catch (e) { bad(b.id, 'comprobador: ' + e.message.slice(0, 90) + ' ' + b.q); }
    if (k > 1 && !String(it.make).includes('ri(') && !String(it.make).includes('pick(')) break;
  }
}
const t = {}; bank.forEach(i => { const k = i.s.split('.')[0]; t[k] = (t[k] || 0) + 1; });
console.log(`${bank.length} preguntas`, t, `· ${checked.size} recalculadas por otra vía`);
const gen = bank.filter(i => /\b(ri|rnz|pick)\(/.test(String(i.make))).map(i => i.id); console.log(`${gen.length} con números variables; sin recalcular:`, gen.filter(i => !checked.has(i)).join(' '));
console.log(fails.size ? `FALLOS (${fails.size}):\n` + [...fails].filter(([k], i, a) => a.slice(0, i).filter(([q]) => q.split(':')[0] === k.split(':')[0]).length < 3).slice(0, 90).map(([k, n]) => `×${n} ${k}`).join('\n') : 'Sin fallos'); process.exit(fails.size ? 1 : 0);
