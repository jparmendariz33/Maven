#!/usr/bin/env node
/* QC mecánico de una maqueta 3D.  node engine3d/qc3d.js <carpeta> [--escena N]
 *
 * NACIÓ EL 13 DIC 2026. JP revisó la primera maqueta 3D del largo y dejó 40 correcciones.
 * Al clasificarlas, 31 eran mecánicas y medibles — el mismo reparto del 21 de noviembre
 * (14 de 19). Este script mide esas 31 para que el ojo se reserve para las otras 9.
 *
 * Cada comprobación lleva al lado la nota de JP que la motivó. Si alguna molesta, se discute
 * contra esa nota, no contra el script.
 *
 * Devuelve código 1 si hay ERRORES (bloquean el render) y 0 si solo hay avisos.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');

const ERR = [], AVI = [];
const err = (c, m) => ERR.push(`[${c}] ${m}`);
const avi = (c, m) => AVI.push(`[${c}] ${m}`);

// ---- umbrales, todos justificados por una nota concreta
const U = {
  contraste: 3.0,      // "las letras negras no se ven"
  fondos: 46,          // "los primeros dígitos tienen de fondo el mar y los otros la pared"
  oscuro: 34,          // "no entiendo por qué el fondo es negro" (luminancia 0..255)
  bloques: 2,          // "máximo debe reutilizarse dos veces"
  pisoPared: 40,       // "piso y pared de colores totalmente distintos" (distancia RGB)
  quieto: 1.1,         // "siempre tiene que haber movimiento" (% de píxeles que cambian)
  // flota=.90 está CALIBRADO, no elegido: el modelo del actor deja su caja ~0.48-0.63 sobre la
  // superficie en los cuatro mundos del short que JP aprobó, así que por debajo de eso no hay defecto.
  // Las dos flotaciones reales que JP vio en el camino medían 6.9. El umbral separa las dos cosas.
  flota: .90,          // "el tipo está flotando en un punto" (unidades de mundo)
  solape: .22,         // "la lavadora está traspasando al personaje"
};

const lum = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;
const ratio = (a, b) => { const x = (Math.max(a, b) + 12.75) / (Math.min(a, b) + 12.75); return x; };

(async () => {
  const vdir = path.resolve(process.argv[2] || '');
  if (!fs.existsSync(path.join(vdir, 'story.js'))) { console.error('Falta ' + path.join(vdir, 'story.js')); process.exit(2); }
  const src = fs.readFileSync(path.join(vdir, 'story.js'), 'utf8');
  const LARGO = /export\s+const\s+FORMATO\s*=\s*['"]largo['"]/.test(src);
  const CW = LARGO ? 1920 : 1080, CH = LARGO ? 1080 : 1920;

  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: CW, height: CH } });
  pg.on('pageerror', e => err('motor', 'excepción en el motor: ' + e.message));
  await pg.addInitScript(() => { window.__QC = { txt: [] }; });
  await pg.goto('file://' + path.join(__dirname, 'index.html') + '?render=1&w=' + CW + '&h=' + CH +
    '&v=' + encodeURIComponent('file://' + path.join(vdir, 'story.js')));
  await pg.waitForFunction(() => window.ENGINE_READY, null, { timeout: 120000 });

  const escenas = await pg.evaluate(() => window.SC.map((s, i) => ({ i, id: s.id, world: s.world, t0: s.t0, t1: s.t1 })));

  // ───────────────────────────────────────────── 6 · un mundo, un bloque; dos como máximo
  // JP: "si ya usaste esa escena de la tienda departamental, no hay que repetirla… máximo dos veces"
  const bloques = {};
  escenas.forEach((s, i) => { if (i === 0 || escenas[i - 1].world !== s.world) bloques[s.world] = (bloques[s.world] || 0) + 1; });
  Object.entries(bloques).forEach(([w, n]) => {
    if (n > U.bloques) err('mundos', `el mundo "${w}" aparece en ${n} bloques separados; el máximo es ${U.bloques}`);
  });
  const porMundo = {};
  escenas.forEach(s => { porMundo[s.world] = (porMundo[s.world] || 0) + 1; });
  Object.entries(porMundo).forEach(([w, n]) => {
    if (n > escenas.length * .45) avi('mundos', `el mundo "${w}" se lleva ${n} de ${escenas.length} escenas; se va a sentir monótono`);
  });

  // ───────────────────────────────────────────── 7 · piso y pared de colores distintos
  // JP: "siempre el piso y la pared tienen que ser de colores totalmente distintos"
  const pisos = await pg.evaluate(() => {
    const out = {};
    for (const [k, w] of Object.entries(window.WORLDS)) {
      const hex = o => (o && o.material && o.material.color) ? o.material.color.getHex() : null;
      out[k] = { piso: hex(w.floor), fondo: w.scene.background && w.scene.background.getHex ? w.scene.background.getHex() : null, pared: hex(w.pared) };
    }
    return out;
  });
  const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
  const dist = (a, c) => Math.hypot(...rgb(a).map((v, i) => v - rgb(c)[i]));
  Object.entries(pisos).forEach(([w, o]) => {
    const contra = o.pared != null ? o.pared : o.fondo;
    if (o.piso == null || contra == null) { avi('piso', `el mundo "${w}" no declara piso o pared: no pude medir el contraste`); return; }
    const d = dist(o.piso, contra);
    if (d < U.pisoPared) err('piso', `en "${w}" el piso y la pared son casi el mismo color (distancia ${d.toFixed(0)}, mínimo ${U.pisoPared})`);
  });

  // ───────────────────────────────────────────── por escena
  // La primera versión de esto devolvía getImageData completo: 8.3 millones de enteros por cuadro,
  // serializados uno a uno por el puente del navegador. 88 cuadros así no terminaban nunca.
  // Ahora la luminancia se calcula DENTRO de la página y vuelve una rejilla a paso 8 (240x135),
  // que es resolución de sobra para medir fondos, contraste y movimiento.
  const PASO = 8;
  const muestra = async (t) => {
    return await pg.evaluate(({ t, PASO }) => {
      renderAt(t);
      const c = document.getElementById('c'), g = c.getContext('2d');
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const gw = Math.ceil(c.width / PASO), gh = Math.ceil(c.height / PASO), lu = new Array(gw * gh);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k = ((j * PASO) * c.width + (i * PASO)) * 4;
        lu[j * gw + i] = Math.round(.2126 * d[k] + .7152 * d[k + 1] + .0722 * d[k + 2]);
      }
      return { w: c.width, h: c.height, gw, gh, paso: PASO, lu, txt: window.__QC.txt.slice() };
    }, { t, PASO });
  };
  // luminancia del cuadro en (x, y), en píxeles de pantalla
  const lumAt = (m, x, y) => {
    const i = Math.max(0, Math.min(m.gw - 1, Math.round(x / m.paso)));
    const j = Math.max(0, Math.min(m.gh - 1, Math.round(y / m.paso)));
    return m.lu[j * m.gw + i];
  };

  const solo = process.argv.indexOf('--escena') > 0 ? +process.argv[process.argv.indexOf('--escena') + 1] : null;

  for (const s of escenas) {
    if (solo != null && s.i + 1 !== solo) continue;
    const d = s.t1 - s.t0, tA = s.t0 + d * .45, tB = s.t0 + d * .45 + .4;
    const A = await muestra(tA);
    const N = `escena ${s.i + 1} (${s.id})`;
    process.stderr.write(`  · ${s.i + 1}/${escenas.length} ${s.id} [${s.world}]\n`);

    // ── 5 · ningún fondo negro.  JP: "no entiendo por qué el fondo es negro"
    let sum = 0, n = 0;
    for (let y = 10; y < A.h * .32; y += 16) for (let x = 10; x < A.w; x += 16) { sum += lumAt(A, x, y); n++; }
    const Lfondo = sum / n;
    if (Lfondo < U.oscuro) err('fondo', `${N}: el tercio superior es casi negro (luminancia ${Lfondo.toFixed(0)}). De noche va azul oscuro con estrellas, nunca negro plano`);

    // ── geometría en el mundo: personaje flotando y sólidos que se traspasan
    const geo = await pg.evaluate(({ t, world }) => {
      renderAt(t);
      const THREE = window.L.THREE, w = window.WORLDS[world], out = { pies: null, choques: [], perBox: null };
      const caja = o => new THREE.Box3().setFromObject(o);
      if (w.per) {
        const bb = caja(w.per); out.pies = bb.min.y;
        // ¿hay superficie justo debajo de los pies? (tarima, banqueta, escalón, carrito)
        const rc = new THREE.Raycaster(
          new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.min.y + .05, (bb.min.z + bb.max.z) / 2),
          new THREE.Vector3(0, -1, 0), 0, 40);
        const hit = rc.intersectObjects(w.scene.children, true)
          .filter(h => !w.per.getObjectById(h.object.id));
        // Ir MONTADO en algo (un carrito, una butaca) no es flotar: el personaje cuelga de su
        // vehículo, no del aire, y el rayo sale desde dentro de la caja del vehículo, así que no
        // la golpea. Si el protagonista no cuelga directamente de la escena, va montado.
        out.montado = w.per.parent !== w.scene;
        out.hueco = out.montado ? 0 : (hit.length ? hit[0].distance - .05 : bb.min.y);
        // proyección de la silueta al cuadro, para el choque de rótulos
        const pts = [], c = w.cam;
        for (const sx of [bb.min.x, bb.max.x]) for (const sy of [bb.min.y, bb.max.y]) for (const sz of [bb.min.z, bb.max.z]) {
          const v = new THREE.Vector3(sx, sy, sz).project(c);
          pts.push([(v.x + 1) / 2, (1 - v.y) / 2]);
        }
        const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
        out.perBox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      }
      // choques: solo entre los objetos que la escena declara como sólidos nombrados
      const solidos = (w.__solidos || []).filter(o => o && o.visible);
      for (let i = 0; i < solidos.length; i++) for (let j = i + 1; j < solidos.length; j++) {
        const a = caja(solidos[i]), bx = caja(solidos[j]);
        if (!a.intersectsBox(bx)) continue;
        const inter = a.clone().intersect(bx), sz = new THREE.Vector3(); inter.getSize(sz);
        const v = sz.x * sz.y * sz.z;
        if (v > 0.01) out.choques.push([solidos[i].name || 'sólido ' + i, solidos[j].name || 'sólido ' + j, +v.toFixed(3)]);
      }
      return out;
    }, { t: tA, world: s.world });

    // ── 9 · personaje flotando.  JP: "el tipo está flotando en un punto"
    const hueco = geo.hueco != null ? geo.hueco : geo.pies;
    if (hueco != null && hueco > U.flota)
      err('flota', `${N}: los pies del protagonista cuelgan ${hueco.toFixed(2)} sobre la superficie que tienen debajo. O toca el piso, o toca el escalón`);

    // ── 10 · nada se traspasa.  JP: "la lavadora está traspasando al personaje principal"
    geo.choques.forEach(([a, c, v]) => {
      if (v > U.solape) err('sólidos', `${N}: "${a}" y "${c}" se traspasan (volumen común ${v})`);
    });

    // ── textos: contorno, contraste, dos fondos, encima del personaje
    for (const tx of A.txt) {
      if (!tx.s || !String(tx.s).trim()) continue;
      const et = `${N}: «${String(tx.s).slice(0, 28)}»`;

      // 4 · todo texto lleva contorno.  JP: "siempre las letras deben de estar subrayadas"
      if (!tx.borde && tx.size >= 30) avi('contorno', `${et} no lleva contorno`);

      // muestreo del fondo justo detrás de la caja del texto
      // lo midió lib.js antes de pintar la letra; si por lo que sea no pudo, se cae a la rejilla
      const lums = (tx.lum && tx.lum.length) ? tx.lum
        : Array.from({ length: 11 }, (_, k) => lumAt(A, tx.x + (tx.w * k / 10), tx.y + tx.h * .5));
      const Lm = lums.reduce((a, c) => a + c, 0) / lums.length;

      // 3 · contraste.  JP: "las letras negras no se ven"
      const col = String(tx.c || '#0A0A0A').replace('#', '');
      if (/^[0-9a-fA-F]{6}$/.test(col)) {
        const Lt = lum(parseInt(col.slice(0, 2), 16), parseInt(col.slice(2, 4), 16), parseInt(col.slice(4, 6), 16));
        const r = ratio(Lt, Lm);
        if (r < U.contraste && !tx.borde) err('contraste', `${et} tiene contraste ${r.toFixed(1)}:1 contra su fondo (mínimo ${U.contraste}). O cambia de color, o lleva contorno`);
      }

      // 2 · un número, UN SOLO fondo.  JP: "los primeros dígitos tienen de fondo el mar y los otros la pared"
      const rango = Math.max(...lums) - Math.min(...lums);
      // Un texto CON CONTORNO ya cumple la regla de JP ("siempre las letras deben estar delineadas"):
      // el contorno existe justo para que se lea sobre cualquier fondo. Seguir marcándolo por
      // "dos fondos" era exigir dos veces la misma cosa.
      if (rango > U.fondos && tx.w > 120 && !tx.cap && !tx.borde)
        err('fondos', `${et} está partido entre dos fondos distintos (la luminancia detrás va de ${Math.min(...lums).toFixed(0)} a ${Math.max(...lums).toFixed(0)}). Muévelo a una sola superficie`);

      // 11 · ningún rótulo encima del personaje.  JP: "cuando tienes todo un espacio al ladito"
      if (geo.perBox && !tx.cap) {
        const [px0, py0, px1, py1] = geo.perBox;
        const tx0 = tx.x / A.w, ty0 = tx.y / A.h, tx1 = (tx.x + tx.w) / A.w, ty1 = (tx.y + tx.h) / A.h;
        const ox = Math.max(0, Math.min(tx1, px1) - Math.max(tx0, px0)), oy = Math.max(0, Math.min(ty1, py1) - Math.max(ty0, py0));
        const area = (tx1 - tx0) * (ty1 - ty0);
        if (area > 0 && (ox * oy) / area > .45)
          err('encima', `${et} cae encima del protagonista. Córrelo al espacio libre`);
      }
    }

    // ── 1 · las gráficas van en un pizarrón.  JP: "todas las gráficas siempre en un pizarrón"
    // Se mide al revés: si la escena dibuja texto en la mitad de la maqueta y el mundo NO tiene
    // lienzo, es una gráfica suelta. La excepción que JP nombró (la curva que el personaje recorre)
    // se declara con `w.graficaMundo = true`.
    const lienzo = await pg.evaluate((world) => {
      const w = window.WORLDS[world];
      if (w.graficaMundo) return 'excepcion';
      if (!w.lienzo) return null;
      const THREE = window.L.THREE, bb = new THREE.Box3().setFromObject(w.lienzo), pts = [];
      for (const sx of [bb.min.x, bb.max.x]) for (const sy of [bb.min.y, bb.max.y]) {
        const v = new THREE.Vector3(sx, sy, (bb.min.z + bb.max.z) / 2).project(w.cam);
        pts.push([(v.x + 1) / 2, (1 - v.y) / 2]);
      }
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    }, s.world);

    const esGrafica = A.txt.filter(t2 => /^[\d$.,%]+$/.test(String(t2.s).trim()) && String(t2.s).trim().length > 1).length >= 3;
    if (esGrafica && lienzo === null)
      err('pizarrón', `${N}: dibuja una gráfica y su mundo no tiene pizarrón. Todas las gráficas van dentro de un lienzo (única excepción: la que el personaje recorre)`);

    // ── 1b · el texto no se sale del pizarrón.  JP: "las palabras Tarjeta, Anualidad y CAT se salen"
    if (Array.isArray(lienzo)) {
      const [lx0, ly0, lx1, ly1] = lienzo;
      for (const tx of A.txt) {
        const tx0 = tx.x / A.w, tx1 = (tx.x + tx.w) / A.w, ty0 = tx.y / A.h, ty1 = (tx.y + tx.h) / A.h;
        const dentro = tx0 > lx0 - .02 && tx0 < lx1 && ty0 > ly0 - .02 && ty1 < ly1 + .08;
        const dentroX = dentro, cruza = tx1 > lx1 + .005;
        if (dentroX && cruza)
          err('desborde', `${N}: «${String(tx.s).slice(0, 24)}» se sale del pizarrón. Pártelo en dos láminas o achica la fuente`);
      }
    }

    // ── 8 · el fondo siempre se mueve.  JP: "siempre tiene que haber movimiento, siempre"
    const B = await muestra(tB);
    let cambian = 0, total = 0;
    const pb = geo.perBox;
    for (let y = 0; y < A.h; y += 16) for (let x = 0; x < A.w; x += 16) {
      if (pb) { const fx = x / A.w, fy = y / A.h; if (fx > pb[0] && fx < pb[2] && fy > pb[1] && fy < pb[3]) continue; }
      if (y > A.h * .80) continue;                       // la banda de subtítulos siempre cambia
      total++;
      if (Math.abs(lumAt(A, x, y) - lumAt(B, x, y)) > 5) cambian++;
    }
    const pc = total ? cambian * 100 / total : 0;
    if (pc < U.quieto) err('quieto', `${N}: el fondo está congelado (${pc.toFixed(1)}% del cuadro cambia en 0.4 s, mínimo ${U.quieto}%). Faltan aviones, coches, gente o el pizarrón cambiando`);
  }

  await b.close();

  // ───────────────────────────────────────────── informe
  console.log(`QC 3D de ${vdir}  ·  ${escenas.length} escenas · ${Object.keys(bloques).length} mundos`);
  console.log('  bloques por mundo: ' + Object.entries(bloques).map(([w, n]) => `${w} ×${n}`).join(' · '));
  console.log('─'.repeat(78));
  for (const e of ERR) console.log('  ERROR  ' + e);
  for (const a of AVI) console.log('  aviso  ' + a);
  if (!ERR.length && !AVI.length) console.log('  sin defectos mecánicos. Falta la lista de criterio: plan/qc-3d.md');
  console.log('─'.repeat(78));
  console.log(`  ${ERR.length} error(es) · ${AVI.length} aviso(s)`);
  process.exit(ERR.length ? 1 : 0);
})();
