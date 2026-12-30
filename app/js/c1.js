// Operar sin fallos + Tema 1 (ecuaciones) + Tema 2 (sistemas)
import { R, m, ri, rnz, pick, gcd, fr, sg, par, poly, mc, gmc, num, fill, ord, err, steps, vis } from './lib.js';

/* ---------- OPERAR: signos ---------- */
gmc('o.sig1', 'o.sig', () => {
  const a = ri(2, 9), b = ri(2, 7), c = ri(1, 9);
  return { q: R`Quita el paréntesis y simplifica: $$${a}-(${b}x-${c})$$`, ok: m`${poly([-b, a + c])}`,
    bad: [[m`${poly([-b, a - c])}`, R`El menos de delante cambia el signo de **todo** el paréntesis: $-(-${c})=+${c}$.`, 'sig'],
      [m`${poly([b, a + c])}`, R`El término en $x$ también cambia de signo: $-(${b}x)=-${b}x$.`, 'sig'],
      [m`${poly([b, a - c])}`, 'Has quitado el paréntesis sin cambiar ningún signo.', 'sig']],
    exp: R`$${a}-(${b}x-${c})=${a}-${b}x+${c}=${poly([-b, a + c])}$` };
});
gmc('o.sig2', 'o.sig', () => {
  const k = ri(2, 5), a = ri(2, 5), b = ri(1, 6), c = ri(1, 9);
  return { q: R`Simplifica: $$${c}x-${k}(${a}x-${b})$$`, ok: m`${poly([c - k * a, k * b])}`,
    bad: [[m`${poly([c - k * a, -k * b])}`, R`$-${k}\cdot(-${b})=+${k * b}$: menos por menos es más.`, 'sig'],
      [m`${poly([c - k * a, -b])}`, R`El $-${k}$ multiplica a los **dos** términos del paréntesis.`, 'sig'],
      [m`${poly([c + k * a, -k * b])}`, R`El $${k}$ lleva un menos delante: $-${k}\cdot ${a}x=-${k * a}x$.`, 'sig']],
    exp: R`Reparte el $-${k}$ a los dos términos: $${c}x-${k * a}x+${k * b}=${poly([c - k * a, k * b])}$` };
});
gmc('o.sig3', 'o.sig', () => {
  const a = ri(2, 9), inP = Math.random() < .5;
  return inP ? { q: R`¿Cuánto vale $(-${a})^2$?`, ok: m`${a * a}`, bad: [[m`-${a * a}`, 'El menos está dentro del paréntesis: también se eleva.', 'sig'], [m`-${2 * a}`, 'Elevar al cuadrado no es multiplicar por 2.', 'pot'], [m`${2 * a}`, 'Elevar al cuadrado no es multiplicar por 2.', 'pot']], exp: R`$(-${a})^2=(-${a})\cdot(-${a})=${a * a}$` }
    : { q: R`¿Cuánto vale $-${a}^2$?`, ok: m`-${a * a}`, bad: [[m`${a * a}`, R`Sin paréntesis, el exponente solo afecta al $${a}$, no al menos.`, 'sig'], [m`-${2 * a}`, 'Elevar al cuadrado no es multiplicar por 2.', 'pot'], [m`${2 * a}`, 'Elevar al cuadrado no es multiplicar por 2.', 'pot']], exp: R`Primero la potencia, después el signo: $-${a}^2=-(${a}^2)=-${a * a}$` };
});
num('o.sig4', 'o.sig', () => {
  const x = rnz(-6, 6), a = ri(3, 8), c = ri(1, a - 1) * pick([1, -1]), b = rnz(-9, 9), d = a * x + b - c * x;
  return { q: R`Resuelve: $$${poly([a, b])}=${poly([c, d])}$$`, pre: 'x =', ans: x, exp: R`Las $x$ a un lado y los números al otro: $${poly([a - c, 0])}=${d - b}$, así que $x=${x}$. Al cambiar de miembro, cambia el signo.` };
});
num('o.sig5', 'o.sig', () => {
  const a = pick([-1, 1, 2, -2]), b = rnz(-5, 5), c = rnz(-9, 9), x = -ri(1, 4), v = a * x * x + b * x + c;
  return { q: R`Si $f(x)=${poly([a, b, c])}$, calcula $f(${x})$.`, pre: R`f(${x}) =`, ans: v, exp: R`Sustituye siempre con paréntesis: $${a === 1 ? '' : a === -1 ? '-' : a + R`\cdot`}(${x})^2${sg(b)}\cdot(${x})${sg(c)}=${a * x * x}${sg(b * x)}${sg(c)}=${v}$` };
});

/* ---------- OPERAR: fracciones y raíces ---------- */
num('o.fra1', 'o.fra', () => {
  const [b, d] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 9], [4, 10]]), a = ri(1, b - 1), c = ri(1, d - 1), s = pick([1, -1]);
  const n = a * d + s * c * b;
  return { q: R`Calcula: $$\frac{${a}}{${b}}${s > 0 ? '+' : '-'}\frac{${c}}{${d}}$$`, pre: '=', ans: n / (b * d), show: fr(n, b * d), exp: R`Primero, denominador común. Resultado irreducible: $${fr(n, b * d)}$` };
});
gmc('o.fra2', 'o.fra', () => {
  const a = ri(2, 7), b = ri(2, 7), c = ri(2, 7);
  return { q: R`Simplifica: $$\frac{\;\frac{${a}}{${b}}\;}{${c}}$$`, ok: m`${fr(a, b * c)}`,
    bad: [[m`${fr(a * c, b)}`, R`Eso es multiplicar por $${c}$. Dividir entre $${c}$ es multiplicar por $\frac{1}{${c}}$.`, 'fra'], [m`${fr(b, a * c)}`, 'Has dado la vuelta a la fracción de arriba.', 'fra'], [m`${fr(b * c, a)}`, 'Está invertida.', 'fra']],
    exp: R`$\frac{${a}}{${b}}:${c}=\frac{${a}}{${b}\cdot ${c}}=${fr(a, b * c)}$` };
});
mc('o.fra3', 'o.fra', R`¿Cuál es igual a $\dfrac{x+6}{6}$?`, m`\frac{x}{6}+1`, [[m`x`, 'No puedes tachar el 6: arriba está **sumando**, no multiplicando.', 'fra'], [m`x+1`, R`El $x$ también queda dividido entre 6.`, 'fra'], [m`\frac{x}{6}`, R`Falta $\frac{6}{6}=1$.`, 'fra']], 'Solo se tachan factores (cosas que multiplican a todo), nunca sumandos.');
gmc('o.fra4', 'o.fra', () => {
  const p = pick([2, 3, 5, 7]), k = pick([1, 2, 3, 4, 5, 6].filter(n => gcd(n, p) === 1));
  const r = k === 1 ? '' : k;
  return { q: R`Racionaliza: $$\frac{${k}}{\sqrt{${p}}}$$`, ok: m`\frac{${r}\sqrt{${p}}}{${p}}`,
    bad: [[m`\frac{${k}}{${p}}`, R`Falta multiplicar también el numerador por $\sqrt{${p}}$.`, 'fra'], [m`${r}\sqrt{${p}}`, R`Abajo queda $\sqrt{${p}}\cdot\sqrt{${p}}=${p}$, no 1.`, 'fra'], [m`\frac{\sqrt{${k * p}}}{${p}}${k === 1 ? '+1' : ''}`, R`$${k}\sqrt{${p}}$ no es $\sqrt{${k * p}}$: para meter el $${k}$ en la raíz hay que elevarlo al cuadrado.`, 'fra']],
    exp: R`Multiplica arriba y abajo por $\sqrt{${p}}$: $\frac{${k}\cdot\sqrt{${p}}}{\sqrt{${p}}\cdot\sqrt{${p}}}=\frac{${r}\sqrt{${p}}}{${p}}$` };
});
gmc('o.fra5', 'o.fra', () => {
  const a = ri(1, 6);
  return { q: R`Suma: $$\frac{1}{x}+\frac{1}{x+${a}}$$`, ok: m`\frac{2x+${a}}{x(x+${a})}`,
    bad: [[m`\frac{2}{2x+${a}}`, 'Las fracciones no se suman “arriba con arriba y abajo con abajo”.', 'fra'], [m`\frac{2}{x(x+${a})}`, 'Al poner denominador común, cada numerador se multiplica por lo que falta.', 'fra'], [m`\frac{x+${a}}{x(x+${a})}`, R`El segundo numerador también cambia: se multiplica por $x$.`, 'fra']],
    exp: R`$\frac{(x+${a})+x}{x(x+${a})}=\frac{2x+${a}}{x(x+${a})}$` };
});
gmc('o.fra6', 'o.fra', () => {
  const k = ri(2, 6), p = pick([2, 3, 5, 7]);
  return { q: R`Simplifica $\sqrt{${k * k * p}}$`, ok: m`${k}\sqrt{${p}}`, bad: [[m`${k * k}\sqrt{${p}}`, R`Al salir de la raíz, $${k * k}$ sale como $${k}$.`, 'fra'], [m`${p}\sqrt{${k}}`, R`Sale el factor que es cuadrado perfecto: $${k * k}$.`, 'fra'], [m`${k * p}`, R`$${p}$ no es un cuadrado perfecto: se queda dentro.`, 'fra']], exp: R`$\sqrt{${k * k * p}}=\sqrt{${k * k}\cdot ${p}}=${k}\sqrt{${p}}$` };
});
mc('o.fra7', 'o.fra', R`$\sqrt{9+16}$ es igual a…`, m`5`, [[m`7`, 'La raíz de una suma **no** es la suma de las raíces.', 'fra'], [m`25`, 'Falta hacer la raíz.', 'fra'], [m`12`, 'Eso es la raíz del producto, no de la suma.', 'fra']], R`$\sqrt{9+16}=\sqrt{25}=5$. En cambio, $\sqrt{9\cdot16}=3\cdot4$ sí se puede separar.`);

/* ---------- OPERAR: potencias ---------- */
gmc('o.pot1', 'o.pot', () => {
  const a = pick([2, 3, 5]), p = ri(2, 6), q = ri(3, 6), t = ri(0, 2);
  if (t === 0) return { q: R`$${a}^{${p}}\cdot ${a}^{${q}}=$`, ok: m`${a}^{${p + q}}`, bad: [[m`${a}^{${p * q}}`, 'Al multiplicar potencias de la misma base, los exponentes se **suman**.', 'pot'], [m`${a * a}^{${p + q}}`, 'La base no cambia.', 'pot'], [m`${a}^{${Math.abs(p - q)}}`, 'Restar exponentes es para dividir.', 'pot']], exp: 'Misma base: se mantiene la base y se suman los exponentes.' };
  if (t === 1) return { q: R`$\left(${a}^{${p}}\right)^{${q}}=$`, ok: m`${a}^{${p * q}}`, bad: [[m`${a}^{${p + q}}`, 'Potencia de una potencia: los exponentes se **multiplican**.', 'pot'], [m`${a}^{${p}^{${q}}}`, 'Eso es elevar el exponente, y no es lo mismo.', 'pot'], [m`${a * q}^{${p}}`, 'El exponente de fuera no multiplica a la base.', 'pot']], exp: 'Potencia de una potencia: se multiplican los exponentes.' };
  return { q: R`$\dfrac{${a}^{${p}}}{${a}^{${p + q}}}=$`, ok: m`${a}^{-${q}}`, bad: [[m`${a}^{${q}}`, R`Es arriba menos abajo: $${p}-${p + q}=-${q}$.`, 'sig'], [m`1^{-${q}}`, 'Las bases no se dividen: se queda la base.', 'pot'], [m`-${a}^{${q}}`, 'Un exponente negativo no hace negativo el número: lo invierte.', 'pot']], exp: R`Se restan los exponentes: $${a}^{${p}-${p + q}}=${a}^{-${q}}=\frac{1}{${a}^{${q}}}$` };
});
num('o.pot2', 'o.pot', () => { const a = ri(2, 5), n = ri(1, 3); return { q: R`Escribe como fracción: $${a}^{-${n}}$`, pre: '=', ans: 1 / a ** n, show: fr(1, a ** n), tol: 1e-6, exp: R`El exponente negativo invierte: $${a}^{-${n}}=\frac{1}{${a}^{${n}}}=${fr(1, a ** n)}$` }; });
mc('o.pot3', 'o.pot', R`¿Cuál es igual a $2\cdot 3^x$?`, m`3^x+3^x`, [[m`6^x`, R`No se puede multiplicar el 2 por la base: solo el 3 está elevado a $x$.`, 'pot'], [m`3^{2x}`, R`$3^{2x}=(3^x)^2$, que no es el doble.`, 'pot'], [m`3^{x+2}`, R`$3^{x+2}=9\cdot3^x$.`, 'pot']], R`Primero va la potencia y luego el producto: $2\cdot3^x$ es dos veces $3^x$.`);
gmc('o.pot4', 'o.pot', () => { const a = pick([2, 3, 5]), k = ri(1, 3), v = a ** k; return { q: R`Para cambiar $t=${a}^x$, ¿cómo queda $${a}^{x+${k}}$?`, ok: m`${v}t`, bad: [[m`t+${k}`, 'La suma está en el exponente: fuera se convierte en producto.', 'pot'], [m`t+${v}`, R`Es un producto: $${a}^{x}\cdot ${a}^{${k}}$.`, 'pot'], [m`${k === 1 ? a * a : k}t${k === 1 ? '^2' : ''}`, R`Multiplica por $${a}^{${k}}=${v}$.`, 'pot'], [m`t^{${k + 1}}`, R`$t^{${k + 1}}$ sería $${a}^{${k + 1}x}$.`, 'pot']], exp: R`$${a}^{x+${k}}=${a}^x\cdot ${a}^{${k}}=${v}t$` }; });
gmc('o.pot5', 'o.pot', () => { const n = ri(3, 5), p = ri(1, 2), a = pick([2, 3, 5]); return { q: R`Escribe como potencia: $\sqrt[${n}]{${a}${p > 1 ? '^' + p : ''}}$`, ok: m`${a}^{${p}/${n}}`, bad: [[m`${a}^{${n}/${p}}`, 'El índice de la raíz va en el denominador.', 'pot'], [m`${a}^{-${n}}`, 'La raíz da un exponente fraccionario, no negativo.', 'pot'], [m`${a}^{${p * n}}`, 'La raíz divide el exponente; no lo multiplica.', 'pot']], exp: R`$\sqrt[n]{a^p}=a^{p/n}$` }; });

/* ---------- T1: identidades notables ---------- */
fill('t1.not1', 't1.not', 'Completa el cuadrado de una suma', R`(a+b)^2=§1+§2+§3`, [['a^2', '2ab', 'b^2'], ['b^2', '2ab', 'a^2'], ['a^2', 'b^2', '2ab'], ['b^2', 'a^2', '2ab'], ['2ab', 'a^2', 'b^2'], ['2ab', 'b^2', 'a^2']], ['ab', '2a', '2b'], R`Es el área de un cuadrado de lado $a+b$: dos cuadrados ($a^2$ y $b^2$) y **dos** rectángulos $ab$.`);
fill('t1.not2', 't1.not', 'Completa suma por diferencia', R`(a+b)(a-b)=§1\,§2\,§3`, ['a^2', '-', 'b^2'], ['+', '2ab', 'ab'], R`Los términos $-ab$ y $+ab$ se anulan. Solo quedan los cuadrados, restando.`);
gmc('t1.not3', 't1.not', () => {
  const a = ri(1, 4), b = ri(1, 6), s = pick([1, -1]);
  return { q: R`Desarrolla: $$(${poly([a, s * b])})^2$$`, ok: m`${poly([a * a, 2 * a * s * b, b * b])}`,
    bad: [[m`${poly([a * a, 0, b * b])}`, R`Falta el doble producto: $2\cdot ${a === 1 ? '' : a}x\cdot ${b}$.`, 'not'], [m`${poly([a * a, 2 * a * s * b, -b * b])}`, 'El último término es un cuadrado: siempre positivo.', 'sig'], [m`${poly([a * a, a * s * b, b * b])}`, 'El producto del medio va multiplicado por 2.', 'not'], [m`${poly([a, 2 * a * s * b, b * b])}`, R`El coeficiente también se eleva: $(${a}x)^2=${a * a}x^2$.`, 'pot']],
    exp: R`Cuadrado del primero, doble del primero por el segundo, cuadrado del segundo: $${poly([a * a, 2 * a * s * b, b * b])}$` };
});
gmc('t1.not4', 't1.not', () => { const a = ri(1, 4), b = ri(2, 9), A = a === 1 ? '' : a; return { q: R`Factoriza: $${poly([a * a, 0, -b * b])}$`, ok: m`(${A}x+${b})(${A}x-${b})`, bad: [[m`(${A}x-${b})^2`, 'Ese cuadrado tendría un término en el medio.', 'not'], [m`(${A}x+${b})^2`, 'Ese cuadrado tendría un término en el medio.', 'not'], [m`${A}x(${A}x-${b})`, R`Al multiplicar no sale el $-${b * b}$.`, 'not']], exp: 'Diferencia de cuadrados = suma por diferencia.' }; });
mc('t1.not5', 't1.not', R`Desarrolla $\left(4-\sqrt{x+7}\right)^2$`, m`x+23-8\sqrt{x+7}`, [[m`16-(x+7)`, 'Falta el doble producto, y el segundo cuadrado va sumando.', 'not'], [m`16+x+7`, R`Falta el doble producto $-8\sqrt{x+7}$.`, 'not'], [m`x+23-4\sqrt{x+7}`, 'El producto del medio va multiplicado por 2.', 'not']], R`$16-2\cdot4\sqrt{x+7}+(x+7)=x+23-8\sqrt{x+7}$. Este es el paso donde más se falla en las ecuaciones con raíces.`);

/* ---------- T1: polinómicas ---------- */
fill('t1.pol1', 't1.pol', R`Completa la fórmula para $ax^2+bx+c=0$`, R`x=\dfrac{§1\pm\sqrt{§2-§3}}{§4}`, ['-b', 'b^2', '4ac', '2a'], ['b', '2ac', '4a', 'a'], R`Todo se divide entre $2a$, también el $-b$. Lo de dentro de la raíz, $b^2-4ac$, es el discriminante.`);
gmc('t1.pol2', 't1.pol', () => {
  const p = rnz(-6, 6), q = rnz(-6, 6), S = [p, q].sort((a, b) => a - b), t = (a, b) => m`x=${a},\; x=${b}`;
  return { q: R`Resuelve: $$${poly([1, -(p + q), p * q])}=0$$`, ok: p === q ? m`x=${p}\ \text{(doble)}` : t(...S), bad: [[p === q ? m`x=${-p}\ \text{(doble)}` : t(-S[1], -S[0]), 'Tienes los signos cambiados.', 'sig'], [t(Math.min(-p, q), Math.max(-p, q)), 'Una de las dos tiene el signo cambiado.', 'sig'], [t(Math.min(p, -q), Math.max(p, -q)), 'Una de las dos tiene el signo cambiado.', 'sig']], exp: R`Busca dos números que sumen $${p + q}$ y multipliquen $${p * q}$: son $${p}$ y $${q}$. También sale con la fórmula.` };
});
gmc('t1.pol3', 't1.pol', () => {
  const a = pick([1, 1, 2, -1]), b = ri(-6, 6), c = ri(-5, 9), D = b * b - 4 * a * c, n = D > 0 ? 'Dos' : D === 0 ? 'Una (doble)' : 'Ninguna';
  return { q: R`Sin resolver: ¿cuántas soluciones reales tiene $${poly([a, b, c])}=0$?`, ok: n, bad: ['Dos', 'Una (doble)', 'Ninguna'].filter(x => x !== n).map(x => [x, R`Mira el signo de $b^2-4ac=${D}$.`, 'sig']), exp: R`Discriminante: $${par(b)}^2-4\cdot${par(a)}\cdot${par(c)}=${D}$. Positivo: dos; cero: una doble; negativo: ninguna real.` };
});
mc('t1.pol4', 't1.pol', R`Resuelve $2x^3+5x^2=0$`, m`x=0,\; x=-\frac{5}{2}`, [[m`x=-\frac{5}{2}`, R`Has dividido entre $x^2$ y has perdido la solución $x=0$.`, 'met'], [m`x=0,\; x=\frac{5}{2}`, R`$2x+5=0\Rightarrow x=-\frac52$.`, 'sig'], [m`x=0`, R`Falta el otro factor: $2x+5=0$.`, 'met']], R`Factor común: $x^2(2x+5)=0$. Nunca dividas entre $x$: pierdes soluciones.`);
mc('t1.pol5', 't1.pol', R`Soluciones reales de $x^4+x^2-12=0$`, m`x=\pm\sqrt{3}`, [[m`x=3,\;x=-4`, R`Esos son los valores de $t=x^2$. Falta deshacer el cambio.`, 'met'], [m`x=\pm\sqrt3,\;x=\pm2`, R`$x^2=-4$ no tiene solución real.`, 'com'], [m`x=\sqrt3`, R`Al hacer la raíz salen dos signos: $\pm$.`, 'sig']], R`Con $t=x^2$: $t^2+t-12=0$, $t=3$ o $t=-4$. Solo $x^2=3$ vale en $\mathbb R$.`);
mc('t1.pol6', 't1.pol', R`Para usar Ruffini en $x^3-4x^2+x+6$, ¿qué números pruebas?`, m`\pm1,\pm2,\pm3,\pm6`, [[m`\pm1,\pm2,\pm4`, 'Son los divisores del término independiente (6), no del 4.', 'met'], [m`1,2,3,6`, 'También hay que probar los negativos.', 'sig'], [m`0,1,2,3`, R`Si no falta término independiente, $0$ nunca es raíz.`, 'con']], R`Las raíces enteras dividen al término independiente. Aquí son $-1$, $2$ y $3$.`);

/* ---------- T1: racionales y radicales ---------- */
steps('t1.rac1', 't1.rac', R`Resuelve $\sqrt{2x+1}=x-1$`, [
  ['La raíz ya está sola. ¿Siguiente paso?', m`2x+1=x^2-2x+1`, [[m`2x+1=x^2-1`, R`$(x-1)^2$ no es $x^2-1$: falta el doble producto.`, 'not'], [m`2x+1=x^2+1`, R`Falta el doble producto $-2x$.`, 'not'], [m`2x+1=x-1`, 'Hay que elevar los **dos** miembros.', 'met']]],
  ['Agrupa todo a un lado', m`x^2-4x=0`, [[m`x^2=0`, R`$-2x-2x=-4x$: al pasar el $2x$ cambia de signo.`, 'sig'], [m`x^2-4x+2=0`, R`Los unos se anulan: $1-1=0$.`, 'sig']]],
  ['Resuélvela', m`x=0,\; x=4`, [[m`x=4`, 'Has perdido una candidata. Primero sácalas todas y luego comprueba.', 'met'], [m`x=0,\;x=-4`, R`$x(x-4)=0$.`, 'sig']]],
  ['Comprueba en la ecuación inicial. Solución:', m`x=4`, [[m`x=0,\; x=4`, R`Con $x=0$: $\sqrt1=1$, pero $x-1=-1$. No vale.`, 'com'], [m`x=0`, R`Con $x=0$: $\sqrt1\neq-1$.`, 'com']]],
], 'Al elevar al cuadrado pueden aparecer soluciones falsas. Comprobar es obligatorio.');
err('t1.rac2', 't1.rac', R`Resolviendo $\sqrt{x+7}=x+1$. ¿Qué línea tiene el error?`, [m`\sqrt{x+7}=x+1`, m`x+7=x^2+1`, m`x^2-x-6=0`, m`x=3,\; x=-2`], 1, R`$(x+1)^2=x^2+2x+1$. Falta el doble producto.`, m`x+7=x^2+2x+1`, 'not');
mc('t1.rac3', 't1.rac', R`¿Qué solución tiene $\dfrac{1}{x^2-x}-\dfrac{1}{x-1}=0$?`, 'No tiene solución', [[m`x=1`, R`$x=1$ anula los denominadores: no vale.`, 'com'], [m`x=0`, R`$x=0$ también anula un denominador.`, 'com'], [m`x=-1`, R`Al quitar denominadores queda $1-x=0$.`, 'sig']], R`Queda $1-x=0$, es decir, $x=1$. Pero anula el denominador, así que $\nexists x$.`);
mc('t1.rac4', 't1.rac', R`En $\dfrac{3}{x^2-1}+\dfrac{x+2}{x-1}=\dfrac{x}{x+1}$, ¿cuál es el denominador común?`, m`(x+1)(x-1)`, [[m`(x^2-1)(x-1)(x+1)`, R`Funciona, pero $x^2-1$ ya contiene a los otros dos.`, 'met'], [m`x^2-1+x-1`, 'El común se busca multiplicando factores, no sumando.', 'fra'], [m`(x-1)^2`, R`Falta el factor $x+1$.`, 'fra']], R`Factoriza primero: $x^2-1=(x+1)(x-1)$.`);
num('t1.rac5', 't1.rac', () => { const x = rnz(-5, 6), k = pick([2, 3, 4]), a = ri(1, 5), n = k * (x + a); return x === -a || !n ? { q: R`Resuelve: $\dfrac{6}{x}=2$`, pre: 'x =', ans: 3, exp: R`$6=2x$` } : { q: R`Resuelve: $$\frac{${n}}{x+${a}}=${k}$$`, pre: 'x =', ans: x, exp: R`$${n}=${k}(x+${a})=${k}x+${k * a}$, luego $${k}x=${n - k * a}$ y $x=${x}$. El denominador no se anula: vale.` }; });
ord('t1.rac6', 't1.rac', 'Ordena los pasos para una ecuación con una raíz', ['Aislar la raíz en un miembro', 'Elevar los dos miembros al cuadrado', 'Resolver la ecuación que queda', 'Comprobar en la ecuación inicial'], 'Si aíslas primero, la raíz desaparece al elevar. Si no, vuelve a salir en el doble producto.');

/* ---------- T1: exponenciales ---------- */
steps('t1.exp1', 't1.exp', R`Resuelve $4^x-6\cdot2^x-16=0$`, [
  [R`Cambio $t=2^x$. ¿Cómo queda?`, m`t^2-6t-16=0`, [[m`2t-6t-16=0`, R`$4^x=(2^x)^2=t^2$, no $2t$.`, 'pot'], [m`t^2-12t-16=0`, R`$6\cdot2^x$ no es $12^x$ ni $12t$: es $6t$.`, 'pot']]],
  [R`Resuelve en $t$`, m`t=8,\; t=-2`, [[m`t=-8,\; t=2`, 'Signos cambiados: suman 6 y multiplican −16.', 'sig'], [m`t=8,\; t=2`, R`$8\cdot2=16$, y debe dar $-16$.`, 'sig']]],
  ['Deshaz el cambio', m`2^x=8\;\Rightarrow\; x=3`, [[m`x=8`, R`$8$ es $t$, no $x$. Falta deshacer el cambio.`, 'met'], [m`x=3,\; x=-1`, R`$2^x=-2$ es imposible: una potencia de base positiva siempre es positiva.`, 'com'], [m`x=4`, R`$2^4=16$.`, 'pot']]],
], R`$2^x$ nunca es negativo ni cero: descarta siempre las $t\le0$.`);
num('t1.exp2', 't1.exp', () => { const a = pick([2, 3, 5]), n = ri(2, 4), k = rnz(-3, 4), v = a ** n; return { q: R`Resuelve: $${a}^{x${sg(k)}}=${v}$`, pre: 'x =', ans: n - k, exp: R`$${v}=${a}^{${n}}$, así que $x${sg(k)}=${n}$ y $x=${n - k}$.` }; });
num('t1.exp3', 't1.exp', () => { const n = pick([-1, -2, -3]), c = ri(1, 4), a = pick([2, 3]); return { q: R`Resuelve: $${a}^{x-${c}}=\dfrac{1}{${a ** -n}}$`, pre: 'x =', ans: n + c, exp: R`$\frac{1}{${a ** -n}}=${a}^{${n}}$, luego $x-${c}=${n}$ y $x=${n + c}$.` }; });
mc('t1.exp4', 't1.exp', R`¿Cómo empiezas $2^{x+1}=3^{x}$?`, 'Tomando logaritmos en los dos miembros', [[R`Con el cambio $t=2^x$`, R`$3^x$ no se puede escribir con $2^x$ de forma sencilla.`, 'met'], [R`Igualando exponentes: $x+1=x$`, 'Solo se igualan exponentes si la base es la misma.', 'met'], [R`Escribiendo $6^{x+1}$`, 'No hay ningún producto: es una igualdad.', 'pot']], R`Bases distintas y un solo término a cada lado: logaritmos. $(x+1)\ln2=x\ln3$.`);
mc('t1.exp5', 't1.exp', R`Si $5^x=7$, entonces $x$ es…`, m`\frac{\ln 7}{\ln 5}`, [[m`\frac{\ln5}{\ln7}`, R`Al despejar $x\ln5=\ln7$, el $\ln5$ pasa dividiendo.`, 'log'], [m`\ln\frac75`, R`$\ln\frac75=\ln7-\ln5$. Un cociente de logaritmos es otra cosa.`, 'log'], [m`\frac75`, 'Falta tomar logaritmos.', 'log']], R`$\ln5^x=\ln7\Rightarrow x\ln5=\ln7$`);
err('t1.exp6', 't1.exp', R`Resolviendo $2^{2x}-3\cdot2^{x+1}+8=0$ con $t=2^x$. ¿Dónde está el error?`, [m`(2^x)^2-3\cdot2\cdot2^x+8=0`, m`t^2-6t+8=0`, m`t=2,\; t=4`, m`x=2,\; x=4`], 3, R`$2$ y $4$ son los valores de $t$. Hay que deshacer el cambio: $2^x=2$ y $2^x=4$.`, m`x=1,\; x=2`, 'met');
mc('t1.exp7', 't1.exp', '¿Qué función es?', m`y=2^x`, [[m`y=\left(\frac12\right)^x`, 'Esa es decreciente.', 'con'], [m`y=\log_2 x`, R`El logaritmo solo existe para $x>0$.`, 'con'], [m`y=x^2`, 'La parábola tiene vértice y dos ramas hacia arriba.', 'con']], R`Pasa por $(0,1)$, crece y nunca toca el eje $X$.`, { fig: { k: 'plot', xr: [-4, 4], yr: [-1, 7], f: ['2**x'] } });

/* ---------- T1: logarítmicas ---------- */
fill('t1.log1', 't1.log', 'Logaritmo de un producto', R`\log(P\cdot Q)=§1\;§2\;§3`, [[R`\log P`, '+', R`\log Q`], [R`\log Q`, '+', R`\log P`]], [R`\cdot`, '-'], 'El logaritmo convierte productos en sumas.');
fill('t1.log2', 't1.log', 'Logaritmo de un cociente', R`\log\dfrac{P}{Q}=§1\;§2\;§3`, [R`\log P`, '-', R`\log Q`], ['+', ':'], R`Cociente → resta. Ojo: $\frac{\log P}{\log Q}$ es otra cosa.`);
fill('t1.log3', 't1.log', 'Logaritmo de una potencia', R`\log(P^k)=§1\cdot§2`, [['k', R`\log P`], [R`\log P`, 'k']], ['P', R`\log k`], 'El exponente baja multiplicando.');
fill('t1.log4', 't1.log', 'Definición de logaritmo', R`\log_a P=Q\iff §1^{\,§2}=§3`, ['a', 'Q', 'P'], ['10', 'x'], R`El logaritmo **es** el exponente: a qué número elevo $a$ para obtener $P$.`);
num('t1.log5', 't1.log', () => { const a = pick([2, 3, 5, 10]), n = a > 3 ? ri(-2, 3) : ri(-3, 4), v = n < 0 ? R`\frac{1}{${a ** -n}}` : a ** n; return { q: R`Calcula: $\log_{${a}} ${v}$`, pre: '=', ans: n, exp: R`$${a}^{${n}}=${v}$` }; });
num('t1.log6', 't1.log', { q: R`Resuelve: $\log x=-2$`, pre: 'x =', ans: .01, tol: 1e-6, show: R`\frac{1}{100}=0{,}01`, exp: R`$x=10^{-2}=0{,}01$. El **resultado** de un logaritmo puede ser negativo; lo que no puede serlo es lo de dentro.` });
steps('t1.log7', 't1.log', R`Resuelve $\log(x+2)+\log(x-1)=1$`, [
  ['Junta los logaritmos', m`\log\big[(x+2)(x-1)\big]=1`, [[m`\log(2x+1)=1`, 'La suma de logaritmos es el logaritmo del **producto**.', 'log'], [m`\log\frac{x+2}{x-1}=1`, 'El cociente sale de una resta.', 'log']]],
  ['Quita el logaritmo', m`(x+2)(x-1)=10`, [[m`(x+2)(x-1)=1`, R`$1=\log10$. La base es 10.`, 'log'], [m`(x+2)(x-1)=0`, R`$\log 1=0$, pero aquí el resultado es 1.`, 'log']]],
  ['Ordena la ecuación', m`x^2+x-12=0`, [[m`x^2+x+8=0`, R`$-2-10=-12$.`, 'sig'], [m`x^2-x-12=0`, R`$-x+2x=+x$.`, 'sig']]],
  ['Resuelve y comprueba', m`x=3`, [[m`x=3,\;x=-4`, R`Con $x=-4$ sale $\log(-2)$, que no existe.`, 'com'], [m`x=4,\;x=-3`, 'Signos cambiados.', 'sig'], [m`x=-4`, R`$\log(-2)$ no existe.`, 'com']]],
], 'Al final, comprueba que lo de dentro de cada logaritmo sea positivo.');
err('t1.log8', 't1.log', R`Resolviendo $2\log(3x)=\log(48x)-\log4$. ¿Dónde está el error?`, [m`\log(3x)^2=\log\frac{48x}{4}`, m`3x^2=12x`, m`3x(x-4)=0`, m`x=4\quad(x=0\text{ no vale})`], 1, R`El cuadrado afecta a todo: $(3x)^2=9x^2$. La solución correcta es $x=\frac43$.`, m`9x^2=12x`, 'pot');
mc('t1.log9', 't1.log', R`$\log(x+5)$ es igual a…`, 'No se puede separar', [[m`\log x+\log 5`, R`Eso es $\log(5x)$.`, 'log'], [m`\log x\cdot\log5`, 'No existe esa propiedad.', 'log'], [m`5\log x`, R`Eso es $\log(x^5)$.`, 'log']], 'Hay propiedades para productos, cocientes y potencias. Para sumas, no.');
mc('t1.log10', 't1.log', R`¿Cuánto vale $\ln e^3-\ln 1$?`, m`3`, [[m`2`, R`$\ln1=0$, no 1.`, 'log'], [m`e^3`, R`$\ln$ y $e$ se anulan: $\ln e^3=3$.`, 'log'], [m`3e`, R`$\ln e=1$.`, 'log']], R`$\ln e^3=3\ln e=3$ y $\ln1=0$.`);
gmc('t1.log11', 't1.log', () => { const a = ri(2, 6), b = ri(2, 6); return { q: R`Escribe como un solo logaritmo: $\log${a}+2\log${b}$`, ok: m`\log ${a * b * b}`, bad: [[m`\log ${a + b * b}`, 'Suma de logaritmos → producto dentro.', 'log'], [m`\log ${a * 2 * b}`, R`El 2 sube como exponente: $${b}^2$.`, 'log'], [m`\log ${(a * b) ** 2}`, R`El 2 solo afecta al $${b}$.`, 'log'], [m`2\log ${a * b}`, R`El 2 solo afecta al $${b}$.`, 'log']], exp: R`$\log${a}+\log${b}^2=\log(${a}\cdot${b * b})$` }; });

/* ---------- T2: Gauss ---------- */
gmc('t2.gau1', 't2.gau', () => {
  const a = [1, rnz(-3, 3), rnz(-3, 3), ri(-5, 9)], k = ri(2, 4), b = [k, rnz(-4, 4), rnz(-4, 4), ri(-5, 9)];
  const row = v => m`(${v[0]}\;\;${v[1]}\;\;${v[2]}\;|\;${v[3]})`, ok = b.map((v, i) => v - k * a[i]);
  return { q: R`Haz $F_2-${k}F_1$ en: $$\left(\begin{array}{ccc|c}${a.join('&')}\\${b.join('&')}\end{array}\right)$$`, ok: row(ok),
    bad: [[row([0, ...b.slice(1).map((v, i) => v + k * a[i + 1])]), R`Has sumado en vez de restar.`, 'sig'], [row([...ok.slice(0, 3), b[3]]), 'La operación se hace también en el término independiente.', 'met'], [row([ok[0], b[1] - a[1], b[2] - a[2], b[3] - a[3]]), R`Multiplica **toda** la fila 1 por $${k}$.`, 'met'], [row(ok.map((v, i) => i ? -v : 0)), R`Es $F_2-${k}F_1$, no al revés.`, 'sig']],
    exp: R`Elemento a elemento: $${b[1]}-${k}\cdot${par(a[1])}=${ok[1]}$, $${b[2]}-${k}\cdot${par(a[2])}=${ok[2]}$, $${b[3]}-${k}\cdot${par(a[3])}=${ok[3]}$.` };
});
num('t2.gau2', 't2.gau', () => {
  const x = ri(-4, 5), y = ri(-4, 5), z = rnz(-3, 4), a = rnz(-3, 3), b = rnz(-2, 2), c = rnz(-3, 3), k = ri(2, 4), w = pick(['x', 'y']);
  return { q: R`Sistema ya escalonado. Calcula $${w}$: $$\left\{\begin{aligned}x${sg(a).replace('1', '')}y${sg(b).replace('1', '')}z&=${x + a * y + b * z}\\y${sg(c).replace('1', '')}z&=${y + c * z}\\${k}z&=${k * z}\end{aligned}\right.$$`, pre: w + ' =', ans: w === 'x' ? x : y, exp: R`De abajo arriba: $z=${z}$, $y=${y}$, $x=${x}$.` };
});
mc('t2.gau3', 't2.gau', '¿Qué operación cambia las soluciones del sistema?', 'Multiplicar una ecuación por 0', [['Cambiar el orden de las ecuaciones', 'No cambia nada: son las mismas ecuaciones.', 'con'], [R`Sustituir $F_2$ por $F_2-3F_1$`, 'Es justo lo que hace Gauss.', 'con'], ['Multiplicar una ecuación por −2', 'Se puede, porque −2 no es 0.', 'con']], 'Multiplicar por 0 borra una ecuación y pierdes información.');
ord('t2.gau4', 't2.gau', 'Ordena el método de Gauss', ['Escribir la matriz ampliada', 'Colocar un 1 como primer pivote', 'Hacer ceros debajo del primer pivote', 'Hacer cero debajo del segundo pivote', 'Resolver de abajo hacia arriba'], 'El objetivo es la forma escalonada: ceros debajo de la diagonal.');
gmc('t2.gau5', 't2.gau', () => { const a = ri(2, 5), b = rnz(-5, 5); const f = k => R`F_3${k < 0 ? '-' : '+'}${Math.abs(k) === 1 ? '' : Math.abs(k)}F_1`; return { q: R`$F_1=(1\;\;2\;\;{-1}\;|\;4)$ y $F_3=(${b}\;\;1\;\;3\;|\;${a})$. ¿Qué operación hace 0 el primer número de $F_3$?`, ok: m`${f(-b)}`, bad: [[m`${f(b)}`, R`$${b}${sg(b)}\neq0$: necesitas el signo contrario.`, 'sig'], [m`${f(-2 * b)}`, R`$${b}${sg(-2 * b)}\neq0$.`, 'met'], [m`${f(-b).replace('F_3', 'F_2')}`, R`La fila que se cambia es $F_3$.`, 'met']], exp: R`Restas $${b}$ veces la fila 1: $${b}-${par(b)}\cdot1=0$.` }; });

/* ---------- T2: clasificar ---------- */
gmc('t2.cla1', 't2.cla', () => {
  const k = rnz(-9, 9), t = ri(0, 2), n = ['SCD: solución única', 'SCI: infinitas soluciones', 'SI: no tiene solución'], row = [`0&0&${ri(1, 5)}&${k}`, '0&0&0&0', `0&0&0&${k}`][t];
  return { q: R`Al escalonar queda: $$\left(\begin{array}{ccc|c}1&${ri(-3, 3)}&2&5\\0&1&${ri(-3, 3)}&1\\${row}\end{array}\right)$$`, ok: n[t], bad: n.filter((_, i) => i !== t).map(x => [x, ['La última fila permite despejar z: hay solución única.', R`$0=0$ no aporta nada: sobra una incógnita, que será el parámetro $\lambda$.`, R`$0=${k}$ es imposible.`][t], 'con']), exp: ['Tres pivotes y tres incógnitas: SCD.', R`Fila $0=0$: menos ecuaciones que incógnitas, SCI.`, R`Fila $0=${k}$: igualdad falsa, SI.`][t] };
});
gmc('t2.cla2', 't2.cla', () => {
  const t = ri(0, 2), n = ['SCD', 'SCI', 'SI'], f = [['x+1', '-0.5*x+2'], ['0.5*x+1'], ['0.5*x+2', '0.5*x-1']][t];
  return { q: t === 1 ? 'Las dos ecuaciones dibujan la misma recta. El sistema es…' : 'Cada recta es una ecuación. El sistema es…', ok: n[t], bad: n.filter(x => x !== n[t]).map(x => [x, 'La solución es lo que tienen en común las rectas.', 'con']), exp: ['Se cortan en un punto: solución única (SCD).', 'Coinciden: infinitos puntos comunes (SCI).', 'Son paralelas: ningún punto común (SI).'][t], fig: { k: 'plot', xr: [-5, 5], yr: [-4, 5], f } };
});
vis('t2.cla3', 't2.cla', 'lines', () => pick([{ q: 'Mueve la recta naranja para que el sistema sea **incompatible**', goal: 'SI', exp: 'Misma pendiente y distinta altura: paralelas, sin puntos comunes.' }, { q: 'Mueve la recta naranja para que el sistema tenga **infinitas soluciones**', goal: 'SCI', exp: 'Misma pendiente y misma altura: es la misma recta.' }]));
vis('t2.cla4', 't2.cla', 'lines', () => { const x = pick([-2, 0, 2]), m0 = pick([1, -1, 0]); return { q: R`Mueve la recta naranja para que la solución sea $x=${x},\;y=${x / 2 + 1}$`, goal: [x, x / 2 + 1], exp: 'La solución del sistema es el punto donde se cortan. Hay muchas rectas que pasan por él.' }; });
mc('t2.cla5', 't2.cla', 'Un sistema homogéneo (todo igualado a 0), ¿puede ser incompatible?', R`No: $(0,0,0)$ siempre es solución`, [['Sí, si las rectas son paralelas', 'Si todas pasan por el origen, no pueden ser paralelas distintas.', 'con'], ['Sí, si sale una fila de ceros', 'Una fila de ceros da SCI, no SI.', 'con'], ['No: siempre tiene infinitas soluciones', R`Puede tener solo la solución $(0,0,0)$.`, 'con']], 'Con todas las incógnitas a 0 se cumplen todas las ecuaciones.');
steps('t2.cla6', 't2.cla', R`Resuelve en función de $\lambda$: $$\left\{\begin{aligned}x+y+z&=3\\y-z&=1\\0&=0\end{aligned}\right.$$`, [
  ['¿Qué tipo de sistema es?', 'SCI', [['SI', R`$0=0$ es cierto, no contradictorio.`, 'con'], ['SCD', 'Hay 2 ecuaciones útiles y 3 incógnitas.', 'con']]],
  [R`Tomamos $z=\lambda$. Entonces $y$ es…`, m`y=1+\lambda`, [[m`y=1-\lambda`, R`$y-\lambda=1$: al pasar $-\lambda$ cambia de signo.`, 'sig'], [m`y=\lambda`, R`Falta el 1.`, 'met']]],
  [R`Y $x$ es…`, m`x=2-2\lambda`, [[m`x=2`, R`$x=3-(1+\lambda)-\lambda$: las dos $\lambda$ restan.`, 'sig'], [m`x=4-2\lambda`, R`$3-(1+\lambda)=2-\lambda$.`, 'sig']]],
], R`Para cada $\lambda$ hay una solución: $(2-2\lambda,\;1+\lambda,\;\lambda)$.`);
mc('t2.cla7', 't2.cla', 'Tres planos que se cortan en una misma recta representan un sistema…', 'Compatible indeterminado', [['Compatible determinado', 'Sería un único punto común.', 'con'], ['Incompatible', 'Sí tienen puntos comunes: toda la recta.', 'con']], 'Una recta tiene infinitos puntos: infinitas soluciones.');

/* ---------- T2: problemas ---------- */
const tr = (id, q, ok, bad, exp) => mc(id, 't2.pro', q, ok, bad, exp);
tr('t2.pro1', R`Traduce: «La media aritmética de $x$ e $y$ es igual a $z$ aumentado en 1»`, m`\frac{x+y}{2}=z+1`, [[m`\frac{x+y}{2}+1=z`, R`Lo que aumenta es $z$, no la media.`, 'met'], [m`x+\frac{y}{2}=z+1`, 'La media divide **toda** la suma.', 'fra'], [m`x+y=z+1`, 'Falta dividir entre 2.', 'met']], 'Traduce por trozos: primero la media, después «es igual a», después el resto.');
tr('t2.pro2', R`Traduce: «La diferencia entre $x$ y $z$ es el cuádruple de $y$»`, m`x-z=4y`, [[m`4(x-z)=y`, R`El cuádruple es de $y$.`, 'met'], [m`z-x=4y`, R`«Diferencia entre $x$ y $z$» es $x-z$, en ese orden.`, 'sig'], [m`x-z=y^4`, 'Cuádruple es multiplicar por 4, no elevar a 4.', 'pot']], 'Comprueba con números inventados si dudas del lado.');
tr('t2.pro3', R`Traduce: «$x$ excede en 2 a la suma de $y$ y $z$»`, m`x=y+z+2`, [[m`x+2=y+z`, R`Así $x$ sería menor que la suma.`, 'sig'], [m`x=2(y+z)`, 'Exceder en 2 es sumar 2, no el doble.', 'met'], [m`x-2=y-z`, 'Es la suma, no la resta.', 'met']], R`$x$ es mayor: hay que sumarle 2 al otro lado para igualar.`);
tr('t2.pro4', R`«Dentro de 10 años, la edad de Ana ($x$) será el doble que la de Leo ($y$)»`, m`x+10=2(y+10)`, [[m`x+10=2y+10`, 'Leo también cumple 10 años **antes** de doblar: falta el paréntesis.', 'met'], [m`x+10=2y`, 'Los años pasan para los dos.', 'met'], [m`2(x+10)=y+10`, 'El doble está en el lado de Leo.', 'met']], 'En los problemas de edades, el tiempo pasa para todos.');
tr('t2.pro5', R`Un número tiene cifras: centenas $x$, decenas $y$, unidades $z$. ¿Cuál es su valor?`, m`100x+10y+z`, [[m`x+y+z`, 'Esa es la suma de las cifras.', 'con'], [m`xyz`, R`En álgebra, $xyz$ es un producto.`, 'con'], [m`100z+10y+x`, 'Ese es el número con las cifras invertidas.', 'met']], R`Como $352=3\cdot100+5\cdot10+2$.`);
tr('t2.pro6', R`«Las entradas baratas ($z$) son el 25 % de las normales ($y$)»`, m`4z=y`, [[m`z=4y`, 'Así habría más baratas que normales.', 'met'], [m`z=25y`, R`25 % es $0{,}25$.`, 'met'], [m`y=0{,}25z`, 'Están cambiadas.', 'met']], R`$z=0{,}25y=\frac{y}{4}$, o lo que es lo mismo, $4z=y$.`);
steps('t2.pro7', 't2.pro', 'Un museo vende 150 entradas: adulto a 12 €, joven a 8 € e infantil a 5 €. Recauda 1410 €. Las de adulto son tantas como las otras dos juntas. ¿Cuántas hay de cada tipo?', [
  ['¿Qué es lo primero que se escribe?', R`$x\equiv$ número de entradas de adulto, etc.`, [[R`$x$ = adulto`, 'Hay que decir qué cuenta: **número de** entradas. Es matefalta.', 'nom'], ['El sistema directamente', 'Sin definir las incógnitas es matefalta.', 'nom']], R`$x,y,z\equiv$ n.º de entradas de adulto, joven e infantil`],
  ['Plantea el sistema', m`\left\{\begin{aligned}x+y+z&=150\\12x+8y+5z&=1410\\x-y-z&=0\end{aligned}\right.`, [[m`\left\{\begin{aligned}x+y+z&=1410\\12x+8y+5z&=150\\x-y-z&=0\end{aligned}\right.`, 'Has cruzado el número de entradas con el dinero.', 'met'], [m`\left\{\begin{aligned}x+y+z&=150\\12x+8y+5z&=1410\\x+y-z&=0\end{aligned}\right.`, R`$x=y+z$ pasa a $x-y-z=0$.`, 'sig']]],
  [R`Suma la 1.ª y la 3.ª. ¿Qué sale?`, m`2x=150\;\Rightarrow\;x=75`, [[m`2x+2y=150`, R`$y$ y $z$ se anulan al sumar.`, 'sig'], [m`x=150`, R`Queda $2x$, no $x$.`, 'sig']]],
  [R`Con $x=75$: $y+z=75$ y $8y+5z=510$. Entonces…`, m`y=45,\;z=30`, [[m`y=30,\;z=45`, R`$8\cdot30+5\cdot45=465$, no 510.`, 'com'], [m`y=50,\;z=25`, R`$8\cdot50+5\cdot25=525$, no 510.`, 'com']]],
  ['¿Cómo cierras el ejercicio?', 'Se han vendido 75 de adulto, 45 de joven y 30 infantiles.', [[m`x=75,\;y=45,\;z=30`, 'En un problema, la respuesta final va escrita con su contexto.', 'nom'], [m`(75,45,30)`, 'En un problema, la respuesta final va escrita con su contexto.', 'nom']]],
], 'Definir incógnitas, plantear, resolver y responder con una frase.');
