#!/usr/bin/env node
/* QC mecánico de un short o largo 2D: ¿algún texto toca algo que no debe?
 *   node scripts/qc2d.js videos/<id> [--json] [--root <carpeta con engine/>]
 *
 * NACIÓ EL 1 ENE 2027. El 3D tiene `qc3d.js` desde el 13 dic 2026; el 2D no tenía nada que MIDIERA:
 * `render.js --qa` arma una hoja de fotos y el resto dependía del ojo. La regla "ningún número toca su
 * gráfica" llevaba semanas escrita y se seguía rompiendo porque nadie la comprobaba.
 *
 * Cómo mide: intercepta el lienzo mientras el motor dibuja y guarda la caja real de cada texto, de cada
 * figura rellena y de cada trazo. Mira cada escena en reposo (70% y final), no a media animación.
 *   TEXTO-TEXTO   dos textos distintos se enciman
 *   TEXTO-FIGURA  un texto cruza el borde de una barra, tarjeta o ficha (ni dentro ni fuera)
 *   TEXTO-LÍNEA   una curva o eje grueso atraviesa un texto
 *   FUERA         un texto se sale del lienzo o lo recorta su máscara
 * No mide al personaje 3D (es una imagen con transparencia): eso sigue pidiendo ojo.
 * Devuelve 1 si hay errores.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), vdir = path.resolve(A[0] || ''), json = A.includes('--json');
const ROOT = A.includes('--root') ? path.resolve(A[A.indexOf('--root') + 1]) : path.resolve(__dirname, '..');

function espia() {
  const P = CanvasRenderingContext2D.prototype, L = window.__L = { on: false, txt: [], fig: [], lin: [] };
  const clip = new WeakMap(), pila = new WeakMap(), cam = new WeakMap();
  const medidor = c => c.canvas.width < 400;                       // lienzos auxiliares (texturas, medidas)
  const pt = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
  const caja = ps => { const x = ps.map(p => p[0]), y = ps.map(p => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const rect = (c, x, y, w, h) => { const m = c.getTransform(); return caja([pt(m, x, y), pt(m, x + w, y), pt(m, x, y + h), pt(m, x + w, y + h)]); };
  const corta = (a, b) => !b ? a : [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
  const w = (n, f) => { const o = P[n]; P[n] = function (...a) { f.call(this, a); return o.apply(this, a); }; };
  w('save', function () { (pila.get(this) || pila.set(this, []).get(this)).push(clip.get(this)); });
  w('restore', function () { const p = pila.get(this); if (p && p.length) clip.set(this, p.pop()); });
  w('beginPath', function () { cam.set(this, { pts: [], rect: null, n: 0 }); });
  const add = (c, p, br) => { const k = cam.get(c) || cam.set(c, { pts: [], n: 0 }).get(c); k.pts.push([...pt(c.getTransform(), ...p), br]); };
  w('moveTo', function (a) { add(this, a, 1); }); w('lineTo', function (a) { add(this, a, 0); });
  w('bezierCurveTo', function (a) { add(this, [a[4], a[5]], 0); }); w('quadraticCurveTo', function (a) { add(this, [a[2], a[3]], 0); });
  for (const n of ['rect', 'roundRect']) w(n, function (a) { const k = cam.get(this) || cam.set(this, { pts: [], n: 0 }).get(this); k.n++; k.rect = rect(this, a[0], a[1], a[2], a[3]); });
  w('arc', function (a) { const k = cam.get(this) || cam.set(this, { pts: [], n: 0 }).get(this); k.n++; if (a[2] > 14 && Math.abs(a[4] - a[3]) > 6.2) k.rect = rect(this, a[0] - a[2] * .8, a[1] - a[2] * .8, a[2] * 1.6, a[2] * 1.6); });
  w('ellipse', function (a) { const k = cam.get(this) || cam.set(this, { pts: [], n: 0 }).get(this); k.n++; k.rect = rect(this, a[0] - a[2] * .8, a[1] - a[3] * .8, a[2] * 1.6, a[3] * 1.6); });
  w('clip', function () { const k = cam.get(this); if (!k) return; const b = k.rect || (k.pts.length ? caja(k.pts) : null); if (b) clip.set(this, corta(b, clip.get(this))); });
  const visible = (c, s) => c.globalAlpha > .35 && !/(rgba\([^)]*,\s*0?\.[0-2]\d*\))/.test(String(s));
  w('fill', function () { if (!L.on || medidor(this)) return; const k = cam.get(this); if (k && k.rect && k.n === 1 && !k.pts.length && visible(this, this.fillStyle)) L.fig.push({ b: corta(k.rect, clip.get(this)), g: typeof this.fillStyle !== 'string' }); });
  w('fillRect', function (a) { if (!L.on || medidor(this) || !visible(this, this.fillStyle)) return; L.fig.push({ b: corta(rect(this, ...a), clip.get(this)), g: typeof this.fillStyle !== 'string' }); });
  w('stroke', function () { if (!L.on || medidor(this) || !visible(this, this.strokeStyle)) return; const k = cam.get(this), m = this.getTransform(); if (k && k.pts.length > 1 && this.lineWidth * Math.hypot(m.a, m.b) >= 3.5) L.lin.push({ p: k.pts.slice() }); });
  w('fillText', function (a) { if (!L.on || medidor(this) || !visible(this, this.fillStyle) || !String(a[0]).trim()) return;
    const q = this.measureText(a[0]); const b = rect(this, a[1] - q.actualBoundingBoxLeft, a[2] - q.actualBoundingBoxAscent, q.actualBoundingBoxLeft + q.actualBoundingBoxRight, q.actualBoundingBoxAscent + q.actualBoundingBoxDescent);
    L.txt.push({ s: String(a[0]), b, c: clip.get(this) }); });
}

(async () => {
  const vjs = path.join(vdir, 'build', 'video.js'), tl = JSON.parse(fs.readFileSync(path.join(vdir, 'build', 'timeline.json'))), long = tl.format === 'long';
  const W = long ? 1920 : 1080, H = long ? 1080 : 1920;
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }), pg = await br.newPage({ viewport: { width: W, height: H } });
  await pg.addInitScript(espia);
  const rot = []; pg.on('pageerror', e => rot.push(e.message));
  await pg.goto('file://' + path.join(ROOT, 'engine', long ? 'long.html' : 'index.html') + '?render=1&v=' + encodeURIComponent('file://' + vjs));
  await pg.evaluate(() => window.ENGINE_READY); await pg.evaluate(() => window.IMAGES_READY);
  // las tipografías de marca se piden a mano, igual que en render.js: un lienzo no espera a que bajen y mide con la de
  // reemplazo, que es más angosta (1 ene 2027: el medidor daba por buenos textos que en el video sí se encimaban)
  await pg.evaluate(async () => { await document.fonts.ready;
    await Promise.all(['800 40px Unbounded', '600 40px Unbounded', '500 40px "Space Grotesk"', '700 40px "Space Grotesk"', '400 40px "Space Grotesk"', 'italic 400 40px "Instrument Serif"'].map(f => document.fonts.load(f)));
    await new Promise(r => setTimeout(r, 300)); });
  const faltan = await pg.evaluate(() => ['800 40px Unbounded', '700 40px "Space Grotesk"', 'italic 400 40px "Instrument Serif"'].filter(f => !document.fonts.check(f)));
  if (faltan.length) { console.error('❌ faltan tipografías de marca: ' + faltan.join(', ')); process.exit(2); }
  const area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
  const inter = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])];
  const cruzaSeg = (p, q, b) => { let t0 = 0, t1 = 1; const d = [q[0] - p[0], q[1] - p[1]];
    for (const [i, lo, hi] of [[0, b[0], b[2]], [1, b[1], b[3]]]) { if (Math.abs(d[i]) < 1e-6) { if (p[i] < lo || p[i] > hi) return false; continue; }
      let a = (lo - p[i]) / d[i], z = (hi - p[i]) / d[i]; if (a > z) [a, z] = [z, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, z); if (t0 > t1) return false; } return true; };
  const out = []; let leidos = 0;
  for (const [n, s] of tl.scenes.entries()) {
    const vistos = new Set();
    for (const t of [s.t0 + (s.t1 - s.t0) * .7, s.t1 - .35]) {
      const L = await pg.evaluate(t => { const L = window.__L; L.txt = []; L.fig = []; L.lin = []; L.on = true; try { renderAt(t); } finally { L.on = false; } return { txt: L.txt, fig: L.fig, lin: L.lin }; }, t);
      const pon = (tipo, a, b = '') => { const k = tipo + '|' + a.replace(/\d/g, '#') + '|' + b.replace(/\d/g, '#'); if (!vistos.has(k)) { vistos.add(k); out.push({ escena: n + 1, tipo: s.type, t: +t.toFixed(2), defecto: tipo, a, b }); } };
      const T = L.txt.filter(x => area(x.b) > 60 && x.s.trim() !== '$');   // el "$" suelto es parte del billete, no un rótulo
      const F = L.fig.filter(f => area(f.b) > 500 && !(f.g && f.b[2] - f.b[0] > W * .6)   // un degradado ancho es la sombra de la foto, no una figura
        && !(f.b[2] - f.b[0] > W * .93) && !(f.b[1] < 20 && (f.b[0] < 20 || f.b[2] > W * .97) && f.b[2] - f.b[0] > 250)   // sombreado del logo y sol de la esquina: decoración
        && !(f.b[3] - f.b[1] < 8 && f.b[2] - f.b[0] < 60));
      leidos += T.length;
      T.forEach((x, i) => {
        const a = area(x.b), vis = x.c ? area(inter(x.b, x.c)) / a : 1;
        if (vis < .02) return;
        if (x.b[0] < -2 || x.b[1] < -2 || x.b[2] > W + 2 || x.b[3] > H + 2 || (vis < .88 && t > s.t1 - .5)) pon('FUERA', x.s);
        for (const y of T.slice(i + 1)) { if (y.s === x.s && Math.abs(y.b[0] - x.b[0]) < 8 && Math.abs(y.b[1] - x.b[1]) < 8) continue;
          const o = area(inter(x.b, y.b)) / Math.min(a, area(y.b)); if (o > .06) pon('TEXTO-TEXTO', x.s, y.s); }
        for (const f of F) { const o = area(inter(x.b, f.b)) / a; if (o > .06 && o < .94) { pon('TEXTO-FIGURA', x.s, process.env.DEPURA ? f.b.map(Math.round).join(',') : ''); break; } }
        const m = [x.b[0] + 3, x.b[1] + 3, x.b[2] - 3, x.b[3] - 3];
        for (const l of L.lin) { if (l.p.some((p, j) => j && !p[2] && cruzaSeg(l.p[j - 1], p, m))) { pon('TEXTO-LÍNEA', x.s); break; } }
      });
    }
  }
  await br.close();
  if (!leidos) rot.push('no se leyó ningún texto: el detector no está viendo el lienzo');   // un verde a ciegas es peor que un rojo
  if (json) console.log(JSON.stringify({ id: path.basename(vdir), escenas: tl.scenes.length, leidos, rot, out }));
  else { out.forEach(o => console.log(`❌ escena ${o.escena} (${o.tipo}) ${o.t}s · ${o.defecto}: «${o.a}»${o.b ? ' con «' + o.b + '»' : ''}`)); rot.forEach(r => console.log('❌ motor: ' + r));
    console.log(out.length || rot.length ? `\n${out.length} choque(s) en ${new Set(out.map(o => o.escena)).size} de ${tl.scenes.length} escenas` : `✅ ${tl.scenes.length} escenas y ${leidos} textos medidos: ninguno toca nada`); }
  process.exit(out.length || rot.length ? 1 : 0);
})();
