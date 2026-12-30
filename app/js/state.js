// Progreso y repaso espaciado. Todo vive en una única clave de localStorage propia de esta app:
// en GitHub Pages el almacenamiento se comparte con otras webs del mismo usuario, así que
// nunca se usa localStorage.clear() ni se toca ninguna otra clave.
import { bank, TEMAS, shuffle, pick } from './lib.js';
export const KEY = 'mates10.v1';
const DAY = 864e5, GAP = [0, 1, 2, 4, 8, 16];
const blank = () => ({ items: {}, log: [], days: {}, exams: [], theme: 'auto' });
export let S = blank();
export const load = () => { try { S = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { S = blank(); } };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sin espacio: se sigue en memoria */ } };
export const reset = () => { S = { ...blank(), theme: S.theme }; localStorage.removeItem(KEY); };
export const restore = txt => { const d = JSON.parse(txt); if (!d || typeof d.items !== 'object' || !Array.isArray(d.log)) throw new Error('formato'); S = { ...blank(), ...d }; save(); };

const mid = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export const record = (id, ok, tags = [], retry = false) => {
  const it = S.items[id] || { b: 0, n: 0, ok: 0 }, first = !it.n;
  it.n++; if (ok) it.ok++;
  it.b = !ok ? 0 : retry ? 1 : first ? 2 : Math.min(5, it.b + 1);
  it.due = mid(Date.now()) + GAP[it.b] * DAY; it.last = ok ? 1 : 0;
  S.items[id] = it; S.log.push({ id, ok: ok ? 1 : 0, e: tags.filter(Boolean) }); if (S.log.length > 400) S.log = S.log.slice(-400);
  S.days[today()] = (S.days[today()] || 0) + 1; save();
};
const due = it => { const s = S.items[it.id]; return s && s.due <= Date.now(); };
const rank = it => { const s = S.items[it.id]; return !s ? 1 + Math.random() : s.last === 0 ? 3 + Math.random() : due(it) ? 2 + Math.random() : -s.b + Math.random(); };
// Elige n preguntas: primero lo fallado, luego lo que toca repasar, luego lo nuevo; variando de apartado
export const choose = (pool, n, used = new Set()) => {
  let c = pool.filter(i => !used.has(i.id)).map(i => [rank(i), i]).sort((a, b) => b[0] - a[0]).map(x => x[1]); const out = [], per = {};
  // Como mucho la mitad son falladas, para que no se repitan siempre las mismas
  const ko = c.filter(i => S.items[i.id]?.last === 0), late = ko.slice(Math.ceil(n / 2)); c = [...c.filter(i => !late.includes(i)), ...late];
  const cap = Math.max(2, Math.ceil(n / Math.max(1, new Set(pool.map(i => i.s)).size)));
  for (const lim of [cap, 99]) for (const i of c) { if (out.length >= n) break; if (out.includes(i) || (per[i.s] || 0) >= lim) continue; out.push(i); per[i.s] = (per[i.s] || 0) + 1; }
  out.forEach(i => used.add(i.id)); return out;
};
const isF = i => i.formula, isO = i => i.s.startsWith('o.') || i.s === 't1.not' || i.s === 't4.bin';
// Sesión diaria: 3 de fórmulas, 2 de operar y 5 del resto
export const daily = () => {
  const u = new Set(), rest = bank.filter(i => !isF(i) && !isO(i));
  const q = [...choose(bank.filter(isF), 3, u), ...choose(bank.filter(isO), 2, u), ...choose(rest, 5, u)];
  return shuffle(q);
};
export const formulas = () => choose(bank.filter(isF), 10);
export const operate = () => choose(bank.filter(isO), 10);
export const byTopic = t => choose(bank.filter(i => i.s.split('.')[0] === t), 10);
export const bySkill = s => choose(bank.filter(i => i.s === s), 8);
// Preguntas ya hechas en las que apareció ese tipo de fallo, y otras de los mismos apartados
export const byError = e => { const ids = [...new Set(S.log.filter(l => l.e.includes(e)).map(l => l.id))], sk = new Set(bank.filter(i => ids.includes(i.id)).map(i => i.s)), u = new Set(); return shuffle([...choose(bank.filter(i => ids.includes(i.id)), 5, u), ...choose(bank.filter(i => sk.has(i.s)), 5, u)]); };

export const mastery = f => { const L = bank.filter(f); return L.reduce((a, i) => a + Math.min(3, S.items[i.id]?.b || 0) / 3, 0) / L.length; };
export const seen = f => bank.some(i => f(i) && S.items[i.id]);
export const level = (v, s) => !s ? 'Sin empezar' : v < .3 ? 'Empezando' : v < .6 ? 'En marcha' : v < .85 ? 'Bien' : 'Dominado';
export const pending = () => bank.filter(due).length;
export const errors = () => { const c = {}; S.log.slice(-150).forEach(l => l.e.forEach(e => c[e] = (c[e] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
export const streak = () => { let n = 0; const d = new Date(); const k = () => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; if (!S.days[k()]) d.setDate(d.getDate() - 1); while (S.days[k()]) { n++; d.setDate(d.getDate() - 1); } return n; };

// Examen: temas 1-4 valen 6 puntos y el tema 5, 4, como en el simulacro. Las matefaltas restan aparte.
const EX = [['t1.exp', 't1.log'], ['t1.rac', 't1.pol'], ['t2.pro', 't2.cla'], ['t2.gau'], ['t3.ecu'], ['t3.tri'], ['t4.for', 't4.pol'], ['t4.ecu', 't4.bin'], ['t5.ind'], ['t5.l0', 't5.inf'], ['t5.con'], ['t5.asi'], ['t5.asi', 't5.dom']];
export const exam = () => {
  const u = new Set(), take = (sk, hard) => { let p = bank.filter(i => sk.includes(i.s) && !u.has(i.id) && i.type !== 'fill'); const h = p.filter(i => i.type === 'steps' || i.type === 'num' || i.type === 'vis'); if (hard && h.length) p = h; const r = pick(p); u.add(r.id); return r; };
  return [...EX.map((s, i) => ({ it: take(s, i % 3 !== 2), pts: i < 8 ? .75 : .8 })), ...[0, 1, 2].map(() => ({ it: take(['m.gen', 'm.tem']), pts: 0 }))];
};
export { TEMAS };
