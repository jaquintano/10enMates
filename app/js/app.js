import { TEMAS, ERR, bank, build, evalExpr, same, gcd } from './lib.js';
import './c1.js'; import './c2.js'; import './c3.js';
import { figure, widget, LABS } from './visuals.js';
import * as st from './state.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), nav = $('#nav'), over = $('#over');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

/* ---------- Texto con fórmulas ---------- */
const MAC = { '\\sen': '\\operatorname{sen}', '\\tg': '\\operatorname{tg}', '\\cotg': '\\operatorname{cotg}', '\\cosec': '\\operatorname{cosec}', '\\arcsen': '\\operatorname{arcsen}' };
const kx = (s, d) => katex.renderToString(s, { displayMode: d, macros: { ...MAC }, throwOnError: false, trust: c => c.command === '\\htmlClass', strict: false });
const tx = s => s.split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map(p => p.startsWith('$$') ? kx(p.slice(2, -2), true) : p.startsWith('$') && p.length > 1 ? kx(p.slice(1, -1), false) : p.replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('');
// Reduce las fórmulas que no caben a lo ancho
const fit = root => root.querySelectorAll('.fit, .katex-display').forEach(e => { e.style.fontSize = ''; for (let z = 100; e.scrollWidth > e.clientWidth + 1 && z > 62; z -= 6) e.style.fontSize = z + '%'; });

/* ---------- Navegación ---------- */
const TABS = [['hoy', 'Hoy', 'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8'], ['temas', 'Practicar', 'M4 6h16M4 12h16M4 18h10'], ['lab', 'Explorar', 'M4 20V4M4 20h16M6 16c4 0 5-9 13-10'], ['mapa', 'Mapa', 'M5 20v-7M12 20V5M19 20v-11']];
let tab = 'hoy', leave = null;
const show = (t = tab) => {
  tab = t; leave = null; over.innerHTML = ''; nav.hidden = false; document.body.classList.remove('run');
  nav.innerHTML = TABS.map(([i, n, d]) => `<button data-t="${i}" ${i === t ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${n}</button>`).join('');
  app.innerHTML = ''; app.append(...{ hoy, temas, lab, mapa }[t]()); scrollTo(0, 0); fit(app);
};
nav.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.t); };
// El botón Atrás de Android vuelve al menú en vez de cerrar la app
const enter = ask => { history.pushState({ run: 1 }, ''); leave = { ask }; nav.hidden = true; document.body.classList.add('run'); };
const exit = () => history.back();
addEventListener('popstate', () => {
  if (!leave) return;
  if (leave.ask && !leave.ok) { history.pushState({ run: 1 }, ''); const l = leave; dialog(l.ask, 'Salir', () => { l.ok = 1; exit(); }); } else show();
});
const dialog = (msg, yes, fn) => {
  const d = h(`<div class="veil"><div class="dlg" role="alertdialog" aria-modal="true"><p>${msg}</p><div class="row"><button class="btn ghost" data-n>Cancelar</button><button class="btn" data-y>${yes}</button></div></div></div>`);
  d.onclick = e => { if (e.target === d || e.target.dataset.n != null) d.remove(); if (e.target.dataset.y != null) { d.remove(); fn(); } };
  over.append(d); $('[data-y]', d).focus();
};

/* ---------- Pantallas ---------- */
// Circunferencia de progreso: el ángulo es el dominio total
const dial = v => { const a = Math.max(.001, Math.min(.9999, v)) * 2 * Math.PI, x = 60 + 46 * Math.cos(a), y = 60 - 46 * Math.sin(a); return `<svg class="dial" viewBox="0 0 120 120" role="img" aria-label="Dominio total ${Math.round(v * 100)} %"><path d="M60 4v112M4 60h112" class="ax"/><circle cx="60" cy="60" r="46" class="bgc"/><path d="M106 60A46 46 0 ${a > Math.PI ? 1 : 0} 0 ${x} ${y}" class="fgc"/><path d="M60 60L${x} ${y}" class="rd"/><circle cx="${x}" cy="${y}" r="7" class="dt"/></svg>`; };
const hoy = () => {
  const v = st.mastery(() => true), n = st.S.days[st.today()] || 0, p = st.pending(), r = st.streak(), e = st.S.exams.at(-1);
  const hd = h(`<header class="hero"><div><h1>10 en Mates</h1><p><b>${Math.round(v * 100)} %</b> dominado</p><p class="soft">${n ? `Hoy llevas ${n} ${n === 1 ? 'pregunta' : 'preguntas'}` : 'Hoy aún no has empezado'}${r > 1 ? ` · ${r} días seguidos` : ''}</p></div>${dial(v)}</header>`);
  const go = h(`<button class="btn big">Empezar sesión de hoy<small>10 preguntas${p ? ` · ${p} para repasar` : ''}</small></button>`); go.onclick = () => run('Sesión de hoy', st.daily());
  const g = h(`<div class="tiles"><button><b>Fórmulas</b><span>Completar y recordar</span></button><button><b>Operar</b><span>Signos, fracciones, potencias</span></button><button><b>Matefaltas</b><span>Encuentra el fallo de rigor</span></button><button><b>Examen</b><span>${e ? `Última nota: ${e.nota}` : '40 minutos, 5 temas'}</span></button></div>`);
  [() => run('Fórmulas', st.formulas()), () => run('Operar sin fallos', st.operate()), () => run('Matefaltas', st.byTopic('m')), exIntro].forEach((f, i) => g.children[i].onclick = f);
  return [hd, go, g];
};
const temas = () => [h('<h1>Practicar</h1>'), ...TEMAS.map(t => {
  const f = i => i.s.startsWith(t.id + '.'), v = st.mastery(f);
  const d = h(`<details class="topic"><summary><span><small>${t.c}</small>${t.n}</span><i class="bar"><i style="width:${v * 100}%"></i></i></summary><div class="skills"><button data-all>Mezclar todo el tema</button>${Object.entries(t.s).map(([k, n]) => `<button data-s="${k}">${n}<em>${st.level(st.mastery(i => i.s === k), st.seen(i => i.s === k))}</em></button>`).join('')}</div></details>`);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; b.dataset.s ? run(t.s[b.dataset.s], st.bySkill(b.dataset.s)) : run(t.n, st.byTopic(t.id)); };
  return d;
})];
const lab = () => [h('<h1>Explorar</h1>'), h('<p class="soft">Sin preguntas ni nota. Toca, arrastra y mira qué pasa.</p>'), ...LABS.map(l => { const b = h(`<button class="lab"><b>${l.n}</b><span>${l.d}</span></button>`); b.onclick = () => { enter(); app.innerHTML = ''; const s = h(`<section class="q"><div class="top"><button class="ic" aria-label="Volver">←</button><span class="ttl">${l.n}</span></div><div class="viz"></div></section>`); $('.ic', s).onclick = exit; app.append(s); l.go($('.viz', s)); scrollTo(0, 0); }; return b; })];
const mapa = () => {
  const E = st.errors(), mx = E[0]?.[1] || 1, out = [h('<h1>Mapa</h1>'), h('<h2>Por tema</h2>')];
  TEMAS.forEach(t => {
    const c = h(`<section class="mt"><h3>${t.n}</h3><div class="cells">${Object.entries(t.s).map(([k, n]) => { const v = st.mastery(i => i.s === k), s = st.seen(i => i.s === k), L = st.level(v, s); return `<button data-s="${k}" class="cell l${['Sin empezar', 'Empezando', 'En marcha', 'Bien', 'Dominado'].indexOf(L)}"><b>${n}</b><span>${L}</span></button>`; }).join('')}</div></section>`);
    c.onclick = e => { const b = e.target.closest('button'); if (b) run(t.s[b.dataset.s], st.bySkill(b.dataset.s)); }; out.push(c);
  });
  out.push(h('<h2>Por tipo de error</h2>'));
  if (!E.length) out.push(h('<p class="soft">Cuando falles alguna pregunta, aquí verás qué tipo de error se repite más.</p>'));
  else { const l = h(`<div class="errs">${E.map(([k, n]) => `<button data-e="${k}"><span>${ERR[k]}</span><i class="bar"><i style="width:${n / mx * 100}%"></i></i><em>${n}</em></button>`).join('')}</div>`); l.onclick = e => { const b = e.target.closest('button'); if (b) run(ERR[b.dataset.e], st.byError(b.dataset.e)); }; out.push(h('<p class="soft">En tus últimas 150 respuestas. Toca uno para practicarlo.</p>'), l); }
  const th = { auto: 'Automático', light: 'Claro', dark: 'Oscuro' };
  const o = h(`<section class="opts"><h2>Ajustes</h2><div class="chips">${Object.entries(th).map(([k, n]) => `<button data-th="${k}" aria-pressed="${st.S.theme === k}">${n}</button>`).join('')}</div><button class="link" data-x>Guardar copia del progreso</button><button class="link" data-i>Recuperar una copia</button><button class="link bad" data-r>Borrar mi progreso</button><input type="file" accept=".json,application/json" hidden></section>`);
  const file = $('input', o);
  o.onclick = e => {
    const d = e.target.dataset;
    if (d.th) { st.S.theme = d.th; st.save(); theme(); show('mapa'); }
    if (d.x != null) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st.S)], { type: 'application/json' })); a.download = 'progreso-10enmates.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }
    if (d.i != null) file.click();
    if (d.r != null) dialog('Se borrará todo tu progreso en esta app. No se puede deshacer.', 'Borrar', () => { st.reset(); show('mapa'); });
  };
  file.onchange = async () => { try { st.restore(await file.files[0].text()); theme(); show('mapa'); } catch { dialog('Ese archivo no es una copia de esta app.', 'Entendido', () => {}); } };
  out.push(o); return out;
};
const theme = () => { const t = st.S.theme; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; };

/* ---------- Pizarra ---------- */
let strokes = [];
const pad = () => {
  if ($('.pad', over)) return $('.pad', over).remove();
  const p = h('<div class="pad"><div class="row"><b>Pizarra</b><button data-u>Deshacer</button><button data-c>Limpiar</button><button data-q>Cerrar</button></div><canvas></canvas></div>'); over.append(p);
  const c = $('canvas', p), g = c.getContext('2d'), k = devicePixelRatio || 1, B = c.getBoundingClientRect(); c.width = B.width * k; c.height = B.height * k; g.scale(k, k);
  const draw = () => { g.clearRect(0, 0, B.width, B.height); g.strokeStyle = getComputedStyle(p).color; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; strokes.forEach(s => { g.beginPath(); s.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); if (s.length === 1) g.lineTo(s[0][0] + .1, s[0][1]); g.stroke(); }); }; draw();
  const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); strokes.push([at(e)]); draw(); };
  c.onpointermove = e => { if (c.hasPointerCapture(e.pointerId)) { const m = e.getCoalescedEvents?.() || []; (m.length ? m : [e]).forEach(x => strokes.at(-1).push(at(x))); draw(); } };
  p.onclick = e => { const d = e.target.dataset; if (d.u != null) strokes.pop(); if (d.c != null) strokes = []; if (d.q != null) return p.remove(); draw(); };
};

/* ---------- Pregunta ----------
   Dibuja una pregunta y llama a done({score, tags, mine}) al terminarla. En examen no se dice si está bien. */
const KIND = { mc: 'Elige una', fill: 'Completa', ord: 'Ordena', err: 'Busca el error', steps: 'Paso a paso', num: 'Calcula', vis: 'Toca y mueve' };
const question = (host, b, { exam, last }, done) => {
  strokes = []; $('.pad', over)?.remove(); host.innerHTML = '';
  const box = h(`<div class="body"><p class="kind">${KIND[b.type]}</p><div class="stem">${tx(b.q)}</div><div class="viz"></div><div class="work"></div></div>`), act = h('<div class="act"><div class="fb" role="status"></div><button class="btn" disabled>Comprobar</button></div>'), btn = $('.btn', act), fb = $('.fb', act), work = $('.work', box);
  host.append(box, act); if (b.fig) figure($('.viz', box), b.fig);
  const ready = (v = true) => btn.disabled = !v;
  if (exam) btn.textContent = 'Continuar';
  const say = (ok, why, extra = '') => { fb.className = 'fb on ' + (ok ? 'ok' : 'ko'); fb.innerHTML = `<b>${ok ? 'Correcto' : 'No es correcto'}</b>${why ? `<p>${tx(why)}</p>` : ''}${extra}`; fit(fb); };
  const end = (score, tags, why, extra, mine) => {
    const r = { score, tags, mine };
    if (exam) return done(r);
    box.classList.add('done'); say(score === 1, score === 1 ? b.exp : why, extra ?? (score === 1 ? '' : `<p>${tx(b.exp)}</p>`));
    btn.textContent = last ? 'Ver resultado' : 'Siguiente'; ready(); btn.onclick = () => done(r); btn.focus({ preventScroll: true });
  };
  const options = (list, into, pickd) => { const w = h(`<div class="ops">${list.map((o, i) => `<button data-i="${i}" class="op fit">${tx(o.t.replace(/\\frac/g, '\\dfrac'))}</button>`).join('')}</div>`); into.append(w); w.onclick = e => { const x = e.target.closest('button'); if (!x || w.dataset.lock) return; w.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === x)); pickd(+x.dataset.i); ready(); }; return w; };
  const mark = (w, list, sel) => { w.dataset.lock = 1; list.forEach((o, i) => { if (o.ok) w.children[i].classList.add('ok'); else if (i === sel) w.children[i].classList.add('ko'); else w.children[i].classList.add('dim'); }); };

  if (b.type === 'mc') { let s; const w = options(b.opts, work, i => s = i); btn.onclick = () => { const o = b.opts[s]; if (!exam) mark(w, b.opts, s); end(o.ok ? 1 : 0, [o.e], o.why, null, o.t); }; }

  if (b.type === 'steps') {
    const lines = h('<div class="lines"></div>'), zone = h('<div></div>'); work.append(lines, zone); let k = 0, good = 0; const tags = [], mine = [];
    const next = () => {
      const p = b.steps[k]; let s; zone.innerHTML = `<p class="ask"><small>${k + 1}/${b.steps.length}</small> ${tx(p.p)}</p>`; const w = options(p.opts, zone, i => s = i); ready(false); btn.textContent = exam ? 'Continuar' : 'Comprobar'; fb.className = 'fb'; fit(zone); if (k) zone.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      btn.onclick = () => {
        const o = p.opts[s]; if (o.ok) good++; else tags.push(o.e); mine.push(o.t); const fin = k === b.steps.length - 1;
        const go = () => { lines.append(h(`<div class="ln fit">${tx(p.line)}</div>`)); k++; fit(lines); if (fin) { zone.innerHTML = ''; const f = good / b.steps.length; end(f, tags, `Has acertado ${good} de ${b.steps.length} pasos.`, null, mine.join(' → ')); } else next(); };
        if (exam) return go();
        mark(w, p.opts, s); if (o.ok && !fin) { say(true, ''); btn.textContent = 'Siguiente paso'; } else if (o.ok) return go(); else { say(false, o.why); btn.textContent = fin ? 'Ver resolución' : 'Siguiente paso'; }
        btn.onclick = go;
      };
    }; next();
  }

  if (b.type === 'fill') {
    const slots = Array(b.sols[0].length).fill(null), F = h('<div class="formula fit"></div>'), T = h(`<div class="tilesf">${b.tiles.map((t, i) => `<button data-i="${i}">${kx(t)}</button>`).join('')}</div>`), clr = h('<button class="link">Quitar la última</button>'); work.append(F, T, clr);
    const draw = (cls = '') => { F.innerHTML = kx(b.tpl.replace(/§(\d)/g, (_, n) => { const v = slots[n - 1]; return v == null ? `{\\htmlClass{${n - 1 === slots.indexOf(null) ? 'slot' : 'gap'}}{\\boxed{\\phantom{\\,xx}}}}` : `{\\htmlClass{slot}{${b.tiles[v]}}}`; }), true); F.className = 'formula fit ' + cls; fit(work.parentElement); T.querySelectorAll('button').forEach((x, i) => x.disabled = slots.includes(i)); ready(!slots.includes(null)); };
    let lock;
    T.onclick = e => { const x = e.target.closest('button'), i = slots.indexOf(null); if (!x || i < 0 || lock) return; slots[i] = +x.dataset.i; draw(); };
    clr.onclick = () => { if (lock) return; let i = slots.length - 1; while (i >= 0 && slots[i] == null) i--; if (i >= 0) slots[i] = null; draw(); }; draw();
    btn.onclick = () => { lock = 1; const v = slots.map(i => b.tiles[i]), ok = b.sols.some(s => s.every((x, i) => x === v[i])); if (!ok && !exam) { fb.innerHTML = ''; } const full = b.tpl.replace(/§(\d)/g, (_, n) => `{${b.sols[0][n - 1]}}`); clr.remove(); end(ok ? 1 : 0, ok ? [] : ['for'], 'La fórmula es:', `<div class="fit">${kx(full, true)}</div><p>${tx(b.exp)}</p>`, v.join(' , ')); if (!exam) { if (ok) say(true, b.exp); F.classList.add(ok ? 'ok' : 'ko'); T.remove(); } };
  }

  if (b.type === 'ord') {
    let sel = []; const w = h(`<div class="ops">${b.mix.map(i => `<button class="op fit" data-i="${i}"><i class="no"></i><span>${tx(b.lines[i])}</span></button>`).join('')}</div>`); work.append(h('<p class="soft">Toca en orden, del primero al último. Vuelve a tocar para quitar.</p>'), w); let lock;
    const draw = () => { [...w.children].forEach(x => { const p = sel.indexOf(+x.dataset.i); $('.no', x).textContent = p < 0 ? '' : p + 1; x.setAttribute('aria-pressed', p >= 0); }); ready(sel.length === b.lines.length); };
    w.onclick = e => { const x = e.target.closest('button'); if (!x || lock) return; const i = +x.dataset.i; sel = sel.includes(i) ? sel.filter(j => j !== i) : [...sel, i]; draw(); };
    btn.onclick = () => { lock = 1; const ok = sel.every((v, i) => v === i); if (!exam) { [...w.children].forEach(x => x.classList.add(sel.indexOf(+x.dataset.i) === +x.dataset.i ? 'ok' : 'ko')); [...w.children].sort((a, c) => a.dataset.i - c.dataset.i).forEach((x, i) => { $('.no', x).textContent = i + 1; w.append(x); }); } end(ok ? 1 : 0, ok ? [] : ['met'], 'Este es el orden correcto.', null, sel.map(i => i + 1).join(', ')); };
  }

  if (b.type === 'err') {
    let s; const w = h(`<div class="ops ruled">${b.lines.map((l, i) => `<button class="op fit" data-i="${i}">${tx(l)}</button>`).join('')}</div>`); work.append(w); let lock;
    w.onclick = e => { const x = e.target.closest('button'); if (!x || lock) return; s = +x.dataset.i; [...w.children].forEach(q => q.setAttribute('aria-pressed', q === x)); ready(); };
    btn.onclick = () => { lock = 1; const ok = s === b.bad; if (!exam) { w.children[b.bad].classList.add('ko'); if (!ok) w.children[s].classList.add('dim'); } end(ok ? 1 : 0, ok ? [] : [b.tag], 'El error está en la línea marcada.', `${ok ? '' : `<p>${tx(b.exp)}</p>`}<p class="fit">Bien escrito: ${tx(b.fix)}</p>`, `línea ${s + 1}`); };
  }

  if (b.type === 'num') {
    let v = ''; const D = h(`<div class="disp"><span>${b.pre ? kx(b.pre) : ''}</span><output></output><span>${b.post || ''}</span></div>`);
    const keys = b.cx ? ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '/', 'i'] : ['7', '8', '9', '⌫', '4', '5', '6', '−', '1', '2', '3', '/', '0', ',', 'C'], K = h(`<div class="keys">${keys.map(x => `<button data-k="${x}" ${x === '⌫' ? 'aria-label="Borrar"' : ''}>${x}</button>`).join('')}</div>`), out = $('output', D); work.append(D, K); let lock;
    const draw = () => { out.textContent = v || ' '; ready(!!v); }; draw();
    K.onclick = e => { const x = e.target.dataset.k; if (!x || lock) return; v = x === '⌫' ? v.slice(0, -1) : x === 'C' ? '' : v.length < 14 ? v + x : v; draw(); };
    btn.onclick = () => {
      let val; try { val = evalExpr(v); } catch { D.classList.add('shake'); setTimeout(() => D.classList.remove('shake'), 400); return; }
      lock = 1; const ok = same(val, b.ans, b.tol), f = /^−?(\d+)\/(\d+)$/.exec(v), red = f && gcd(+f[1], +f[2]) > 1; D.classList.add(ok ? 'ok' : 'ko'); if (!exam) K.remove();
      const neg = !ok && same([-val[0], -val[1]], b.ans, b.tol), tag = neg ? 'sig' : { 'o.fra': 'fra', 'o.pot': 'pot', 't1.log': 'log', 't3.ang': 'ang' }[b.s] || (b.s.startsWith('t5') ? 'met' : 'sig');
      const sol = b.show || (Array.isArray(b.ans) ? '' : String(b.ans).replace('.', '{,}'));
      end(ok ? 1 : 0, ok ? [] : [tag], (neg ? 'Casi: solo falla el signo. ' : '') + `Solución: $${sol}$`, ok && red ? '<p><b>Ojo, matefalta:</b> la fracción se puede simplificar.</p>' : null, v);
    };
  }

  if (b.type === 'vis') { b.ready = () => ready(); const w = widget($('.viz', box), b); btn.onclick = () => { const ok = w.check(), mine = w.mine(); if (!exam) { $('.viz', box).classList.add('lock', ok ? 'vok' : 'vko'); if (!ok) w.reveal(); } end(ok ? 1 : 0, ok ? [] : [b.s === 't3.ang' || b.s === 't3.red' ? 'ang' : 'con'], 'Ahora ves la posición correcta.', null, mine); }; }
  scrollTo(0, 0); fit(host);
};

/* ---------- Sesión ---------- */
const frame = (title, extra = '') => { app.innerHTML = ''; const s = h(`<section class="q"><div class="top"><button class="ic" data-x aria-label="Salir">✕</button><div class="prog"><i></i></div>${extra}<button class="ic" data-p aria-label="Pizarra"><svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg></button></div><div class="host"></div></section>`); $('[data-x]', s).onclick = exit; $('[data-p]', s).onclick = pad; $('.prog', s).title = title; app.append(s); return s; };
const run = (title, items) => {
  const Q = items.map(it => ({ it })), T = Q.length; let k = 0, good = 0; const bad = []; enter('¿Salir de la sesión? Lo que ya has respondido queda guardado.');
  const f = frame(title), next = () => {
    $('.prog i', f).style.width = k / Q.length * 100 + '%';
    if (k >= Q.length) return fin();
    const { it, retry } = Q[k];
    question($('.host', f), build(it), { last: k === Q.length - 1 && (retry || k < T - 1) }, r => { const ok = r.score === 1; st.record(it.id, ok, r.tags, retry); if (ok && !retry) good++; if (!ok && !retry) { bad.push(it); Q.push({ it, retry: true }); } k++; next(); });
  };
  const fin = () => {
    leave.ask = null; const sk = [...new Set(bad.map(i => TEMAS.flatMap(t => Object.entries(t.s)).find(([a]) => a === i.s)[1]))];
    app.innerHTML = ''; const s = h(`<section class="end">${dial(good / T)}<h1>${good} de ${T}</h1><p>${good === T ? 'Todo a la primera.' : `A la primera. Las que has fallado las has repetido y volverán a salir mañana.`}</p>${sk.length ? `<p class="soft">Para repasar: ${sk.join(', ')}</p>` : ''}<button class="btn" data-a>Otra sesión</button><button class="btn ghost" data-b>Volver</button></section>`);
    $('[data-b]', s).onclick = exit; $('[data-a]', s).onclick = () => { leave = null; history.back(); setTimeout(() => run('Sesión', st.daily()), 60); }; app.append(s); scrollTo(0, 0);
  };
  next();
};

/* ---------- Examen ---------- */
const exIntro = () => {
  enter(); app.innerHTML = ''; const s = h(`<section class="end left"><h1>Examen</h1><ul><li>13 ejercicios de los cinco temas y 3 de matefaltas.</li><li>40 minutos. No sabrás si aciertas hasta el final.</li><li>Los ejercicios largos van por pasos: si fallas uno, sigues con la línea correcta y cuentan los demás.</li><li>Los temas 1 a 4 suman 6 puntos y el tema 5, 4 puntos. Cada matefalta que no encuentres resta 0,2.</li></ul><button class="btn" data-a>Empezar</button><button class="btn ghost" data-b>Ahora no</button></section>`);
  $('[data-b]', s).onclick = exit; $('[data-a]', s).onclick = examRun; app.append(s); scrollTo(0, 0);
};
const nota = n => n.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
const examRun = () => {
  const Q = st.exam().map(e => ({ ...e, b: build(e.it) })), end = Date.now() + 40 * 6e4; let k = 0, over_ = false; leave.ask = '¿Salir del examen? No se guardará.';
  const f = frame('Examen', '<time></time>'), t = $('time', f), tick = () => { if (!t.isConnected) return clearInterval(iv); const s = Math.max(0, Math.round((end - Date.now()) / 1e3)); t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) fin(); }, iv = setInterval(tick, 1e3); tick();
  const next = () => { $('.prog i', f).style.width = k / Q.length * 100 + '%'; if (k >= Q.length) return fin(); question($('.host', f), Q[k].b, { exam: 1 }, r => { if (over_) return; Q[k].r = r; k++; next(); }); };
  const fin = () => {
    if (over_) return; over_ = true; clearInterval(iv); leave.ask = null; over.innerHTML = '';
    let n = 0, menos = 0; Q.forEach(q => { const s = q.r?.score || 0; if (q.pts) n += s * q.pts; else if (s < 1) menos += .2; if (q.r) st.record(q.it.id, s === 1, q.r.tags); });
    const F = Math.max(0, n - menos); st.S.exams.push({ d: st.today(), nota: nota(F) }); st.S.exams = st.S.exams.slice(-20); st.save();
    app.innerHTML = ''; const s = h(`<section class="end left">${dial(F / 10)}<h1>${nota(F)} sobre 10</h1><p class="soft">${nota(n)} en los ejercicios${menos ? ` − ${nota(menos)} por matefaltas` : ', sin restar por matefaltas'}</p><h2>Revisión</h2><div class="rev"></div><button class="btn">Volver</button></section>`);
    Q.forEach((q, i) => { const c = q.r?.score ?? 0, b = q.b, sol = b.type === 'steps' ? b.steps.map(x => `<div class="ln fit">${tx(x.line)}</div>`).join('') : b.type === 'mc' ? `<div class="ln fit">${tx(b.ok)}</div>` : b.type === 'err' ? `<div class="ln fit">Error en la línea ${b.bad + 1}: ${tx(b.lines[b.bad])}</div><div class="ln fit">Bien escrito: ${tx(b.fix)}</div>` : b.type === 'ord' ? b.lines.map((l, j) => `<div class="ln">${j + 1}. ${tx(l)}</div>`).join('') : b.type === 'num' ? `<div class="ln fit">${tx(`$${b.show || String(b.ans).replace('.', '{,}')}$`)}</div>` : '';
      const d = h(`<details class="${c === 1 ? 'ok' : c ? 'mid' : 'ko'}"><summary><b>${i + 1}</b> ${TEMAS.find(t => t.id === q.it.s.split('.')[0]).n}<em>${!q.r ? 'Sin hacer' : q.pts ? `${nota(c * q.pts)} / ${nota(q.pts)}` : c === 1 ? 'Bien' : '−0,2'}</em></summary><div class="stem">${tx(b.q)}</div>${q.r && c < 1 && q.r.mine ? `<p class="soft fit">Tu respuesta: ${tx(b.type === 'fill' ? '' : q.r.mine)}</p>` : ''}${sol}<p>${tx(b.exp)}</p></details>`); d.ontoggle = () => fit(d); $('.rev', s).append(d); });
    $('.btn', s).onclick = exit; app.append(s); scrollTo(0, 0);
  };
  next();
};

/* ---------- Arranque ---------- */
st.load(); theme(); history.replaceState(null, ''); show('hoy');
['16px KaTeX_Main', 'italic 16px KaTeX_Math', '16px KaTeX_Size1', '16px KaTeX_Size2', '16px KaTeX_Size3', '16px KaTeX_Size4', '16px KaTeX_AMS', 'bold 16px KaTeX_Main'].forEach(f => document.fonts?.load(f));
addEventListener('resize', () => fit(app)); document.fonts?.ready.then(() => fit(app));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => {});
navigator.storage?.persist?.().catch(() => {});
if (location.hostname === 'localhost') window.__t = { bank, build, question, run, st, tx };
