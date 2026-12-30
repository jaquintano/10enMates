// Utilidades matemáticas y registro del banco de preguntas.
export const R = String.raw;
export const m = (s, ...v) => '$' + String.raw(s, ...v) + '$';

export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const rnz = (a, b) => { let n; do n = ri(a, b); while (n === 0); return n; };
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);

// Número con coma decimal
export const dec = n => String(n).replace('-', '-').replace('.', '{,}');
// Fracción irreducible
export const fr = (n, d = 1) => {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d) || 1; n /= g; d /= g;
  if (d === 1) return String(n);
  return (n < 0 ? '-' : '') + R`\frac{${Math.abs(n)}}{${d}}`;
};
export const sg = n => n < 0 ? String(n) : '+' + n;
export const par = n => n < 0 ? `(${n})` : String(n);
// Polinomio a partir de los coeficientes, de mayor a menor grado
export const poly = (cs, v = 'x') => {
  let s = ''; const g = cs.length - 1;
  cs.forEach((c, i) => {
    if (!c) return;
    const e = g - i, a = Math.abs(c);
    s += (c < 0 ? '-' : s ? '+' : '') + (a === 1 && e ? '' : a) + (e > 1 ? `${v}^{${e}}` : e ? v : '');
  });
  return s || '0';
};
// Complejo en forma binómica
export const cx = (a, b) => !b ? String(a) : (a ? a + (b < 0 ? '-' : '+') : b < 0 ? '-' : '') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i';

export const TEMAS = [
  { id: 'o', n: 'Operar sin fallos', c: 'Base', s: { 'o.sig': 'Signos y paréntesis', 'o.fra': 'Fracciones y raíces', 'o.pot': 'Potencias' } },
  { id: 't1', n: 'Ecuaciones', c: 'Tema 1', s: { 't1.not': 'Identidades notables', 't1.pol': 'Polinómicas', 't1.rac': 'Racionales y radicales', 't1.exp': 'Exponenciales', 't1.log': 'Logarítmicas' } },
  { id: 't2', n: 'Sistemas', c: 'Tema 2', s: { 't2.gau': 'Método de Gauss', 't2.cla': 'Clasificar sistemas', 't2.pro': 'Plantear problemas' } },
  { id: 't3', n: 'Trigonometría', c: 'Tema 3', s: { 't3.raz': 'Razones y relaciones', 't3.ang': 'Ángulos notables y radianes', 't3.red': 'Reducir al primer cuadrante', 't3.tri': 'Resolver triángulos', 't3.for': 'Fórmulas de ángulos', 't3.ecu': 'Ecuaciones trigonométricas' } },
  { id: 't4', n: 'Números complejos', c: 'Tema 4', s: { 't4.for': 'Formas y conceptos', 't4.bin': 'Operar en binómica', 't4.pol': 'Operar en polar', 't4.ecu': 'Ecuaciones y parámetros' } },
  { id: 't5', n: 'Funciones y límites', c: 'Tema 5', s: { 't5.dom': 'Dominio y características', 't5.l0': 'Límites en un punto', 't5.inf': 'Límites en el infinito', 't5.ind': 'Indeterminaciones', 't5.con': 'Continuidad', 't5.asi': 'Asíntotas' } },
  { id: 'm', n: 'Matefaltas', c: 'Rigor', s: { 'm.gen': 'Generales', 'm.tem': 'Por temas' } },
];
export const ERR = {
  sig: 'Signos', not: 'Identidades notables', fra: 'Fracciones y raíces', pot: 'Potencias', log: 'Logaritmos',
  for: 'Fórmulas', ang: 'Ángulos y cuadrantes', com: 'No comprobar la solución', met: 'Elegir el método', con: 'Conceptos', nom: 'Matefaltas',
};

export const bank = [];
const add = (id, s, type, make, x = {}) => bank.push({ id, s, type, make, ...x });
// bad: [texto, por qué está mal, tipo de error]
export const mc = (id, s, q, ok, bad, exp, x = {}) => add(id, s, 'mc', () => ({ q, ok, bad, exp, ...x }), x);
export const gmc = (id, s, f, x) => add(id, s, 'mc', f, x);
export const num = (id, s, f, x) => add(id, s, 'num', typeof f === 'function' ? f : () => f, x);
// tpl usa §1, §2... como huecos; sols puede tener varias soluciones válidas
export const fill = (id, s, q, tpl, sols, extra, exp) => add(id, s, 'fill', () => ({ q, tpl, sols: Array.isArray(sols[0]) ? sols : [sols], extra, exp }), { formula: 1 });
export const ord = (id, s, q, lines, exp) => add(id, s, 'ord', () => ({ q, lines, exp }));
export const err = (id, s, q, lines, bad, why, fix, tag) => add(id, s, 'err', () => ({ q, lines, bad, exp: why, fix, tag }));
// pasos: [pregunta, correcta, malas, línea que queda escrita (opcional)]
export const steps = (id, s, q, st, exp) => add(id, s, 'steps', () => ({ q, steps: st.map(([p, ok, bad, line]) => ({ p, ok, bad, line: line || ok })), exp }));
export const vis = (id, s, w, f) => add(id, s, 'vis', () => ({ w, ...(typeof f === 'function' ? f() : f) }));

// Prepara una pregunta: descarta distractores repetidos o iguales a la correcta
const opts = (ok, bad) => {
  const seen = new Set([ok]);
  return shuffle([{ t: ok, ok: true }, ...bad.filter(b => !seen.has(b[0]) && seen.add(b[0])).slice(0, 3).map(([t, why, e]) => ({ t, why, e }))]);
};
export const build = it => {
  for (let k = 0; ; k++) {
    const b = { id: it.id, s: it.s, type: it.type, ...it.make() };
    if (it.type === 'mc') { b.opts = opts(b.ok, b.bad); if (b.opts.length < Math.min(3, b.bad.length + 1) && k < 60) continue; }
    if (it.type === 'steps') b.steps.forEach(p => p.opts = opts(p.ok, p.bad));
    if (it.type === 'fill') b.tiles = shuffle([...b.sols[0], ...b.extra]);
    if (it.type === 'ord') { do b.mix = shuffle(b.lines.map((_, i) => i)); while (b.mix.every((v, i) => v === i)); }
    return b;
  }
};

// Evalúa lo que se escribe en el teclado: números, + − · / √ π i ( )
export const evalExpr = src => {
  const s = src.replace(/\s/g, '').replace(/−/g, '-').replace(/·/g, '*').replace(/,/g, '.');
  let p = 0;
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] ** 2 + b[1] ** 2; if (!d) throw 0; return mul(a, [b[0] / d, -b[1] / d]); };
  const sum = () => {
    let v = term();
    while (s[p] === '+' || s[p] === '-') { const o = s[p++], t = term(); v = o === '+' ? [v[0] + t[0], v[1] + t[1]] : [v[0] - t[0], v[1] - t[1]]; }
    return v;
  };
  const term = () => {
    let v = unary();
    for (;;) {
      if (s[p] === '*') { p++; v = mul(v, unary()); }
      else if (s[p] === '/') { p++; v = div(v, unary()); }
      else if (p < s.length && /[\d(√πi]/.test(s[p])) v = mul(v, atom());
      else return v;
    }
  };
  const unary = () => { if (s[p] === '-') { p++; const v = unary(); return [-v[0], -v[1]]; } if (s[p] === '+') { p++; return unary(); } return atom(); };
  const atom = () => {
    const c = s[p];
    if (c === '(') { p++; const v = sum(); if (s[p] === ')') p++; return v; }
    if (c === '√') { p++; const v = atom(); if (v[1] || v[0] < 0) throw 0; return [Math.sqrt(v[0]), 0]; }
    if (c === 'π') { p++; return [Math.PI, 0]; }
    if (c === 'i') { p++; return [0, 1]; }
    const r = /^\d+(\.\d+)?/.exec(s.slice(p)); if (!r) throw 0;
    p += r[0].length; return [+r[0], 0];
  };
  const v = sum(); if (p < s.length) throw 0; return v;
};
export const same = (v, ans, tol = 0.006) => { const a = Array.isArray(ans) ? ans : [ans, 0]; return Math.abs(v[0] - a[0]) < tol && Math.abs(v[1] - a[1]) < tol; };
