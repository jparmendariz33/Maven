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
  // ─── umbrales de las seis comprobaciones del 14 dic 2026 (plan/accion-largo-v4.md)
  cruce: .18,          // 12 · fracción de la caja menor que puede quedar cubierta por otra
  mira: 75,            // 13 · grados entre la cara y lo que acaba de aparecer
  negro: 25,           // 14 · luminancia de "superficie apagada"
  negroArea: 4.0,      // 14 · % del cuadro que tiene que ocupar la mancha para contar
  recorre: 4.0,        // 16 · unidades de mundo a partir de las cuales la cámara debe seguir
  margen: .14,         // 16 · lo que se mueve no puede salirse de este margen del cuadro
  plano: .10,          // 17 · dos planos a menos de este 10% de diferencia son el mismo plano
};

const lum = (r, g, b) => .2126 * r + .7152 * g + .0722 * b;
// 1 ene 2027 · La fórmula comparaba brillos sRGB crudos (0-255) como si fueran luz. El contraste WCAG se
// calcula con luminancia LINEAL: sin ese paso, blanco sobre azul Costa daba 2.3:1 cuando en realidad es ~4.6:1,
// y una historia entera salía con 60 errores que no existían. Un control que grita en falso se deja de mirar.
const lineal = (g) => { const v = g / 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const ratio = (a, b) => (lineal(Math.max(a, b)) + .05) / (lineal(Math.min(a, b)) + .05);

(async () => {
  const vdir = path.resolve(process.argv[2] || '');
  if (!fs.existsSync(path.join(vdir, 'story.js'))) { console.error('Falta ' + path.join(vdir, 'story.js')); process.exit(2); }
  const src = fs.readFileSync(path.join(vdir, 'story.js'), 'utf8');
  const LARGO = /export\s+const\s+FORMATO\s*=\s*['"]largo['"]/.test(src);
  const CW = LARGO ? 1920 : 1080, CH = LARGO ? 1080 : 1920;

  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: CW, height: CH } });
  pg.on('pageerror', e => err('motor', 'excepción en el motor: ' + e.message));
  await pg.addInitScript(() => { window.__QC = { txt: [], cajas: [] }; });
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
    // QC-G (14 dic 2026). Primero puse esto como ERROR por encima del 35% del metraje, y estaba
    // mal planteado: JP dijo literalmente "sí que sea en el mismo mundo, que es importante, pero
    // que sean escenas distintas". Lo que le molesta no es volver al aula, es ver la MISMA TOMA.
    // Así que el reparto por mundo informa, y lo que falla de verdad —la toma repetida— se mide
    // abajo, en la gramática de plano.
    const seg = escenas.filter(e => e.world === w).reduce((a, e) => a + (e.t1 - e.t0), 0);
    const total = escenas.reduce((a, e) => a + (e.t1 - e.t0), 0) || 1;
    if (seg > total * .35)
      avi('mundos', `el mundo "${w}" se lleva ${n} de ${escenas.length} escenas y ${Math.round(seg)} s de ${Math.round(total)} ` +
        `(el ${Math.round(seg * 100 / total)}% del video). No es defecto por sí solo, pero exige que las tomas cambien de verdad`);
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
      return { w: c.width, h: c.height, gw, gh, paso: PASO, lu,
               txt: window.__QC.txt.slice(), cajas: (window.__QC.cajas || []).slice() };
    }, { t, PASO });
  };
  // luminancia del cuadro en (x, y), en píxeles de pantalla
  const lumAt = (m, x, y) => {
    const i = Math.max(0, Math.min(m.gw - 1, Math.round(x / m.paso)));
    const j = Math.max(0, Math.min(m.gh - 1, Math.round(y / m.paso)));
    return m.lu[j * m.gw + i];
  };

  const solo = process.argv.indexOf('--escena') > 0 ? +process.argv[process.argv.indexOf('--escena') + 1] : null;
  const planos = [];   // 17 · se llena escena por escena y se juzga al final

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

    // el centro de lo que la escena acaba de poner en pantalla (sin los subtítulos), en 0..1:
    // es a donde el protagonista tiene que estar mirando (comprobación 13)
    const vis = A.txt.filter(t2 => !t2.cap && t2.s && String(t2.s).trim().length > 2);
    const focoTxt = vis.length
      ? [vis.reduce((a, c) => a + (c.x + c.w / 2), 0) / vis.length / A.w,
         vis.reduce((a, c) => a + (c.y + c.h / 2), 0) / vis.length / A.h]
      : null;

    // ── geometría en el mundo: personaje flotando y sólidos que se traspasan
    const geo = await pg.evaluate(({ t, world, foco, cruce }) => {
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
      // ── 13 · ¿el protagonista mira lo que acaba de aparecer?  Va aquí, en la misma pasada que
      // la geometría, para no pagar otro renderAt: el QC entero se duplicaba de tiempo si no.
      out.mira = null;
      const hd = w.per && w.per.userData && w.per.userData.head;
      if (hd && foco) {
        const o = new THREE.Vector3(); hd.getWorldPosition(o);
        const q = new THREE.Quaternion(); hd.getWorldQuaternion(q);
        const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(q).normalize();
        const ndc = new THREE.Vector3(foco[0] * 2 - 1, 1 - foco[1] * 2, .5).unproject(w.cam);
        out.mira = THREE.MathUtils.radToDeg(dir.angleTo(ndc.sub(o).normalize()));
      }

      // ── 17 · el tamaño del plano, para comparar con la escena anterior
      const suj = w.per || w.lienzo;
      if (w.cam) {
        const p2 = new THREE.Vector3(); if (suj) suj.getWorldPosition(p2);
        let alto = null;
        if (out.perBox) alto = out.perBox[3] - out.perBox[1];
        out.plano = { d: w.cam.position.distanceTo(p2), alto, cx: w.cam.position.x, cy: w.cam.position.y };
      }

      // ── 16a · ¿se mueve algo lo bastante como para que la cámara tenga que seguirlo?
      const mov = w.carro || w.per;
      if (mov) { const p3 = new THREE.Vector3(); mov.getWorldPosition(p3);
        const v3 = p3.clone().project(w.cam);
        out.movil = { x: p3.x, y: p3.y, sx: (v3.x + 1) / 2, sy: (1 - v3.y) / 2 }; }
      return out;
    }, { t: tA, world: s.world, foco: focoTxt, cruce: U.cruce });

    // ── EL BARRIDO · QC-A, QC-C, QC-D y QC-E, a lo largo de TODA la escena (14 dic 2026)
    // Dos muestras por escena no alcanzaban. La escena 1 dura 8 s, el QC miraba el 3.6 y el 4.0, y
    // el traspaso que JP vio está en el 5: "hay 3 personas en el fondo que se atraviesan entre sí".
    // Un defecto de movimiento no está en un instante, está en un tramo. Así que el barrido recorre
    // la escena entera DENTRO de un solo evaluate: lo caro es getImageData, y aquí no se usa —
    // solo geometría—, así que ocho instantes cuestan poco más que uno.
    const PASOS = Math.max(6, Math.min(14, Math.round((s.t1 - s.t0) * 1.2)));
    const bar = await pg.evaluate(({ t0, t1, pasos, world, cruce }) => {
      const THREE = window.L.THREE, w = window.WORLDS[world];
      const caja = o => new THREE.Box3().setFromObject(o);
      const vivo = o => { let q = o; while (q) { if (!q.visible) return false; q = q.parent; } return true; };
      const pariente = (a, b) => !!(a.getObjectById(b.id) || b.getObjectById(a.id));
      // Nombres útiles: "un actor" no dice a quién tocar. Los mundos guardan sus repartos en
      // w.publico, w.transeuntes y demás, así que de ahí sale el nombre y el informe se vuelve
      // accionable ("público #11" es el que hay que mover, no "un actor").
      const nombres = new Map();
      const bautiza = (lista, et) => Array.isArray(lista) && lista.forEach((o, i) => o && nombres.set(o.id, `${et} #${i}`));
      bautiza(w.publico, 'público'); bautiza(w.transeuntes, 'transeúnte'); bautiza(w.gente, 'figurante');
      bautiza(w.extras, 'el que pasa'); bautiza(w.ninos, 'niño'); bautiza(w.manos, 'mano');
      ['per', 'mesero', 'cajera', 'caja', 'ladron', 'ponente', 'pasillo'].forEach(k => w[k] && nombres.set(w[k].id,
        k === 'per' ? 'el protagonista' : k === 'caja' ? 'la cajera' : k));

      // QC-F · lo que se mueve sin que nadie lo empuje. JP: "hay una caja con rueditas gris que se
      // está moviendo sola, nadie la está moviendo ni nada". Ya pasó una vez con la bolsa de la
      // tienda, el 11 dic 2026, y está anotado en el story.js del short: al parquear solo a la
      // persona, su bolsa seguía cruzando sola. El objeto y su portador tienen que ir juntos.
      const bultos = [];
      ['carrito', 'bolsa', 'lata', 'charola', 'carro'].forEach(k => {
        if (w[k] && w[k].isObject3D) bultos.push({ o: w[k], n: k });
      });
      const cuadros = [];
      for (let k = 0; k < pasos; k++) {
        const t = t0 + (t1 - t0) * (k + .5) / pasos;
        renderAt(t);
        // Un actor se reconoce por su firma: lib.js:93 le pone userData.head y userData.arms. Por
        // eso ya no hace falta que el mundo lo declare en __solidos —donde había uno a tres
        // objetos, y el aula, con 34 de público, no lo declaraba siquiera.
        const piezas = [];
        w.scene.traverse(o => {
          const u = o.userData;
          if (u && u.head && u.arms && vivo(o))
            piezas.push({ o, n: nombres.get(o.id) || o.name || 'un actor', act: true });
        });
        (w.__solidos || []).forEach((o, i) => {
          if (o && vivo(o) && !piezas.some(p => p.o === o))
            piezas.push({ o, n: o.name || 'sólido ' + i, act: false });
        });
        // UNA caja por pieza y por instante, no una por comparación. La primera versión llamaba a
        // setFromObject dentro del doble bucle: con los 34 actores del aula son 561 pares, o sea
        // 561 recorridos de jerarquía donde hacen falta 34. El QC iba a casi 3 min por escena del
        // aula; así baja a una fracción.
        const cajas = piezas.map(p => caja(p.o));
        const tam = cajas.map(b => { const v = new THREE.Vector3(); b.getSize(v); return v; });
        const vol = tam.map(v => v.x * v.y * v.z);
        const cen = cajas.map(b => { const v = new THREE.Vector3(); b.getCenter(v); return v; });
        const choques = [];
        const inter = new THREE.Vector3();
        for (let i = 0; i < piezas.length; i++) for (let j = i + 1; j < piezas.length; j++) {
          // descarte barato antes de tocar las cajas: si los centros están lejos, no hay nada
          const dxc = Math.abs(cen[i].x - cen[j].x), dzc = Math.abs(cen[i].z - cen[j].z);
          if (dxc > (tam[i].x + tam[j].x) / 2 || dzc > (tam[i].z + tam[j].z) / 2) continue;
          const A = piezas[i], B = piezas[j];
          if (pariente(A.o, B.o)) continue;          // montado no es traspasar
          const a = cajas[i], b = cajas[j];
          if (!a.intersectsBox(b)) continue;
          a.clone().intersect(b).getSize(inter);
          const sz = inter;
          const v = sz.x * sz.y * sz.z;
          const menor = Math.min(vol[i], vol[j]) || 1;
          // Dos personas codo con codo se rozan el hombro y eso no es defecto. El defecto es meter
          // el CUERPO dentro del otro, así que se mide la fracción del más chico de los dos.
          const frac = v / menor;
          // con la x sola no se sabe quién es quién cuando los dos salen como "un actor": la z es
          // la que identifica el carril, y con ella se llega al código que los coloca.
          if (frac > cruce) choques.push([A.n, B.n, +frac.toFixed(2),
            +cen[i].x.toFixed(1), +cen[j].x.toFixed(1),
            +cen[i].z.toFixed(1), +cen[j].z.toFixed(1)]);
        }
        const bu = bultos.map(b => {
          const v = new THREE.Vector3(); b.o.getWorldPosition(v);
          let cerca = 99, mirado = false;
          piezas.forEach(p => { if (!p.act) return;
            const q = new THREE.Vector3(); p.o.getWorldPosition(q);
            cerca = Math.min(cerca, Math.hypot(q.x - v.x, q.z - v.z));
            // La regla que dio JP el 14 dic 2026: un objeto que se mueve, o alguien lo lleva, o
            // alguien lo está viendo. Un bote que se cae del mostrador y rueda es un gag mientras
            // la cajera lo siga con la vista; sin nadie mirándolo es un fallo. Así que mirar
            // cuenta como causa, igual que llevar.
            const hd = p.o.userData && p.o.userData.head;
            if (!hd || mirado) return;
            const o = new THREE.Vector3(); hd.getWorldPosition(o);
            if (o.distanceTo(v) > 8) return;
            const qt = new THREE.Quaternion(); hd.getWorldQuaternion(qt);
            const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(qt).normalize();
            if (THREE.MathUtils.radToDeg(dir.angleTo(v.clone().sub(o).normalize())) < 50) mirado = true;
          });
          return { n: b.n, x: +v.x.toFixed(2), y: +v.y.toFixed(2), z: +v.z.toFixed(2),
                   vis: vivo(b.o), cerca: +cerca.toFixed(2), mirado };
        });
        cuadros.push({ t: +t.toFixed(2), n: piezas.length, choques, bu,
          pos: piezas.map(p => { const v = new THREE.Vector3(); p.o.getWorldPosition(v);
            return { id: p.o.id, n: p.n, act: p.act, x: +v.x.toFixed(2), y: +v.y.toFixed(2),
                     z: +v.z.toFixed(2), w: !!(p.o.userData && p.o.userData.__walk),
                     wph: (p.o.userData && p.o.userData.__walkPh != null) ? +p.o.userData.__walkPh.toFixed(3) : null }; }) });
      }
      return cuadros;
    }, { t0: s.t0, t1: s.t1, pasos: PASOS, world: s.world, cruce: U.cruce });

    {
      // QC-A · traspasos. Se cuenta el peor instante, no todos: en el aula hay 34 actores y un
      // reparto mal puesto cantaría veinte renglones diciendo lo mismo.
      const conChoque = bar.filter(c => c.choques.length);
      if (conChoque.length) {
        const peorC = conChoque.reduce((a, c) =>
          Math.max(...c.choques.map(x => x[2])) > Math.max(...a.choques.map(x => x[2])) ? c : a);
        const peor = peorC.choques.slice().sort((a, c) => c[2] - a[2])[0];
        err('sólidos', `${N}: sólidos que se traspasan en ${conChoque.length} de los ${bar.length} instantes medidos. ` +
          `Lo peor en el segundo ${peorC.t}: "${peor[0]}" (x ${peor[3]}, z ${peor[5]}) y "${peor[1]}" (x ${peor[4]}, z ${peor[6]}) comparten el ` +
          `${Math.round(peor[2] * 100)}% del más chico. Ningún objeto sólido atraviesa a otro`);
      }
      // QC-C/D/E · de un instante al siguiente
      const dt = (s.t1 - s.t0) / PASOS;
      const idos = new Set(), nuevos = new Set(), saltos = [], patinan = new Set();
      // PRIMERA PASADA: el RITMO de cada pieza. Lo que delata un teletransporte no es la distancia
      // sino la DISCONTINUIDAD: el del pasillo daba 0.5 m entre muestra y muestra y de pronto 30.7.
      // Medir solo la distancia acusaba también al protagonista montado en la montaña rusa, que
      // recorre 5 a 8 m entre muestras porque va en un carrito y eso es exactamente lo que debe
      // hacer. Se compara pues cada paso con la mediana de los pasos de esa misma pieza: ir rápido
      // de forma sostenida es ir montado en algo; dar un brinco suelto es cambiar de sitio.
      const pasos = new Map();
      for (let k = 1; k < bar.length; k++) {
        const m0 = new Map(bar[k].pos.filter(p => p.act).map(p => [p.id, p]));
        for (const a of bar[k - 1].pos.filter(p => p.act)) {
          const b = m0.get(a.id); if (!b) continue;
          if (!pasos.has(a.id)) pasos.set(a.id, []);
          pasos.get(a.id).push(Math.hypot(b.x - a.x, b.z - a.z));
        }
      }
      const ritmo = new Map([...pasos].map(([id, ds]) => {
        const o = ds.slice().sort((x, y) => x - y);
        return [id, o[Math.floor(o.length / 2)] || 0];
      }));
      for (let k = 1; k < bar.length; k++) {
        const antes = bar[k - 1].pos.filter(p => p.act), ahora = bar[k].pos.filter(p => p.act);
        const mapa = new Map(ahora.map(p => [p.id, p])), ids = new Set(antes.map(p => p.id));
        antes.forEach(p => { if (!mapa.has(p.id)) idos.add(p.n); });
        ahora.forEach(p => { if (!ids.has(p.id)) nuevos.add(p.n); });
        for (const a of antes) {
          const b = mapa.get(a.id); if (!b) continue;
          const d = Math.hypot(b.x - a.x, b.z - a.z);
          // nadie anda más de 1.8 m/s ni corriendo; por encima de eso es cambiar de sitio
          const r = ritmo.get(a.id) || 0;
          if (d > 1.8 * dt + .25 && d > Math.max(.9, r * 4)) saltos.push([a.n, +d.toFixed(1), bar[k].t]);
          // las piernas se mueven solo si la fase cambió; si está congelada, el actor está de pie
          // .05 dejaba una franja de falsos positivos: donde el `walk` es proporcional a la
          // distancia (≈4 rad por metro, que es como se anima desde el vaivén), una fase de .05
          // equivale a 1.25 cm de avance, o sea POR DEBAJO del umbral de 2 cm que esta misma regla
          // usa para "no avanza". Entre 1.25 y 2 cm se cumplían las dos condiciones a la vez y el
          // ladrón salía patinando sin mover una pierna. .15 rad es un paso que se ve; un patinaje
          // de verdad anima con la fase del reloj y entre muestras cambia varios radianes, así que
          // no se escapa ninguno.
          // Y ESCALA CON dt, igual que el umbral de distancia de la línea de abajo. Sin escalar,
          // con muestras de 1 s el umbral de "no avanza" sube a 20 cm mientras el de fase se queda
          // en .15 rad = 3.75 cm: toda la franja entre 3.75 y 20 cm cumplía las dos condiciones y
          // el ladrón seguía saliendo como que patina. Los dos umbrales miden lo mismo —un paso— y
          // tienen que crecer juntos.
          const paso = .15 * Math.max(1, dt / .1);
          const mueve = a.wph != null && b.wph != null && Math.abs(b.wph - a.wph) > paso;
          if (a.w && b.w && mueve && d < .02 * Math.max(1, dt / .1) && Math.abs(b.y - a.y) < .04) patinan.add(a.n);
        }
      }
      if (idos.size) err('aparece', `${N}: ${idos.size} actor(es) desaparecen a media escena (${[...idos].slice(0, 3).join(', ')}). Nadie se esfuma: o sale por un borde, o sigue ahí`);
      if (nuevos.size) err('aparece', `${N}: ${nuevos.size} actor(es) aparecen de la nada a media escena (${[...nuevos].slice(0, 3).join(', ')}). O ya estaban, o entran por un borde`);
      if (saltos.length) { const pS = saltos.sort((a, c) => c[1] - a[1])[0];
        err('salto', `${N}: ${saltos.length} salto(s) de posición. El peor, "${pS[0]}" en el segundo ${pS[2]}: ${pS[1]} m de golpe. Eso no es caminar, es cambiar de sitio`); }
      if (patinan.size) err('patina', `${N}: ${patinan.size} actor(es) mueven las piernas sin avanzar (p. ej. "${[...patinan][0]}"). O camina y se desplaza, o se queda quieto de pie`);

      // QC-F · un bulto que avanza con su portador a más de 2 m va solo
      const solos = new Map();
      for (let k = 1; k < bar.length; k++) {
        const a = bar[k - 1].bu || [], b = bar[k].bu || [];
        b.forEach((x, i) => {
          const y = a[i]; if (!y || !x.vis || !y.vis) return;
          const d = Math.hypot(x.x - y.x, x.z - y.z);
          if (d > .10 && x.cerca > 2.0 && x.y < 1.6 && !x.mirado)
            solos.set(x.n, [+d.toFixed(2), x.cerca, bar[k].t]);
        });
      }
      solos.forEach(([d, c, t], n2) =>
        err('solo', `${N}: "${n2}" se mueve ${d} m en el segundo ${t} sin nadie a menos de ${c} m y sin nadie mirándolo. Un objeto que se mueve o lo lleva alguien, o alguien lo está viendo`));
    }

    // ── 9 · personaje flotando.  JP: "el tipo está flotando en un punto"
    const hueco = geo.hueco != null ? geo.hueco : geo.pies;
    if (hueco != null && hueco > U.flota)
      err('flota', `${N}: los pies del protagonista cuelgan ${hueco.toFixed(2)} sobre la superficie que tienen debajo. O toca el piso, o toca el escalón`);

    // ── 10 · nada se traspasa.  JP: "la lavadora está traspasando al personaje principal"
    // ── QC-B · ningún rótulo se sale del cuadro (14 dic 2026)
    // JP: "el texto de 6 minutos se sale del cuadro y eso se ve horrible", y lo mismo con
    // "26.5 millones" y con los rótulos de 0:53 y 0:58. El margen seguro es el 5% por lado.
    for (const tx of A.txt) {
      if (!tx.s || !String(tx.s).trim()) continue;
      const mx = A.w * .05, my = A.h * .05;
      const sale = [];
      if (tx.x < mx) sale.push(`${Math.round(mx - tx.x)} px por la izquierda`);
      if (tx.x + tx.w > A.w - mx) sale.push(`${Math.round(tx.x + tx.w - (A.w - mx))} px por la derecha`);
      if (tx.y < my) sale.push(`${Math.round(my - tx.y)} px por arriba`);
      // el subtítulo vive abajo a propósito: para él el margen es el borde, no el 5%
      const abajo = tx.cap ? A.h : A.h - my;
      if (tx.y + tx.h > abajo) sale.push(`${Math.round(tx.y + tx.h - abajo)} px por abajo`);
      if (sale.length)
        err('fuera', `${N}: "${String(tx.s).slice(0, 42)}" se sale del cuadro ${sale.join(' y ')}`);
    }

    // ── textos: contorno, contraste, dos fondos, encima del personaje
    for (const tx of A.txt) {
      if (!tx.s || !String(tx.s).trim()) continue;
      const et = `${N}: «${String(tx.s).slice(0, 28)}»`;

      // 4 · todo texto lleva contorno.  JP: "siempre las letras deben de estar subrayadas"
      if (!tx.borde && !tx.tiza && tx.size >= 30) avi('contorno', `${et} no lleva contorno`);

      // muestreo del fondo justo detrás de la caja del texto
      // lo midió lib.js antes de pintar la letra; si por lo que sea no pudo, se cae a la rejilla
      const lums = (tx.lum && tx.lum.length) ? tx.lum
        : Array.from({ length: 11 }, (_, k) => lumAt(A, tx.x + (tx.w * k / 10), tx.y + tx.h * .5));
      const Lm = lums.reduce((a, c) => a + c, 0) / lums.length;

      // 3 · contraste.  JP: "las letras negras no se ven"
      //
      // 14 DIC 2026 · SE BORRA LA AMNISTÍA DEL CONTORNO. Hasta ayer, llevar contorno exoneraba al
      // texto de esta comprobación, y así es como el QC aprobó un "Sin un peso de interés encima"
      // gris sobre crema. El contorno SÍ ayuda —para eso existe—, pero solo si el contorno mismo
      // contrasta: lo que se mide ahora es el mejor de los dos, relleno o contorno, contra el fondo.
      // Una letra mostaza con contorno negro sobre crema pasa; una letra gris con contorno crema
      // sobre crema, no, que es justo lo que había que cazar.
      const Lde = (c) => {
        const h = String(c || '').replace('#', '').trim();
        if (/^[0-9a-fA-F]{6}$/.test(h)) return lum(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16));
        const m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(String(c || ''));
        return m ? lum(+m[1], +m[2], +m[3]) : null;
      };
      const Lt = Lde(tx.c), Lb = tx.borde ? Lde(tx.bordeCol) : null;
      if (Lt != null) {
        const r = Math.max(ratio(Lt, Lm), Lb != null ? ratio(Lb, Lm) : 0);
        if (r < U.contraste)
          err('contraste', `${et} tiene contraste ${r.toFixed(1)}:1 contra su fondo (mínimo ${U.contraste})` +
            (tx.borde ? `. El contorno tampoco contrasta: cámbialo` : `. O cambia de color, o dale un contorno que contraste`));
      }

      // 2 · un número, UN SOLO fondo.  JP: "los primeros dígitos tienen de fondo el mar y los otros la pared"
      // La regla es de COMPOSICIÓN, no de legibilidad, así que el contorno no la exime: una cifra
      // partida entre el mar y la pared se ve mal aunque se lea. Se limita al texto grande, que es
      // de lo que hablaba la nota ("ese número grandote está dividido en dos partes").
      const rango = Math.max(...lums) - Math.min(...lums);
      // Y NO SE LE APLICA AL TÍTULO (`tit`). El 14 dic 2026 esta regla cantó 22 veces seguidas, todas
      // sobre títulos de `head`/`sub`, y no había forma de obedecerla: JP acababa de pedir los títulos
      // "sin ningún cuadro de fondo ni nada", así que un título en la columna izquierda cruza el piso
      // y la pared quiera uno o no. Exigirle una sola superficie era pedir de vuelta la placa que JP
      // quitó. Lo que sí se le exige es lo de arriba —que se lea— y por eso ahora va claro con
      // contorno negro grueso. La cifra grande, que es de lo que hablaba la nota original ("ese
      // número grandote está dividido en dos partes"), sigue con placa y sigue bajo esta regla.
      if (rango > U.fondos && tx.w > 120 && !tx.cap && !tx.tit && tx.size >= 48)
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

    // ═══════════════════════════════════════════════════════════════════════════════════
    // LAS SEIS DEL 14 DIC 2026. Nacen de que el QC dio cero errores sobre tres cuadros rotos.
    // Cada una lleva al lado el defecto exacto que se le escapó.
    // ═══════════════════════════════════════════════════════════════════════════════════

    // ── 12 · NADA SE ENCIMA CON NADA.  JP, nueve veces: "se están amontonando muchas letras",
    // "la balanza está poniéndose encima del texto", "las gráficas se están transponiendo".
    // El QC viejo medía texto-contra-personaje y texto-fuera-del-pizarrón, pero nunca texto
    // contra texto ni gráfica contra texto, que es lo que JP vio en una sola pasada.
    // `A.cajas` lo llena `rotulos.js`: cada elemento declara su rectángulo y su banda.
    {
      const textos = A.txt.filter(t2 => t2.s && String(t2.s).trim() && !t2.cap)
        .map(t2 => ({ id: '«' + String(t2.s).slice(0, 20) + '»', x: t2.x, y: t2.y, w: t2.w, h: t2.h, txt: true }));
      const zonas = (A.cajas || []).map(c => ({ id: c.id, x: c.x, y: c.y, w: c.w, h: c.h, txt: false }));
      const cajas = [...textos, ...zonas].filter(c => c.w > 8 && c.h > 8);
      // Una zona reservada (el título, la gráfica) CONTIENE sus propios textos: eso no es un
      // solape, es la zona haciendo su trabajo. Solo cuenta cuando el texto asoma fuera de ella.
      const dentroDe = (t2, z) => t2.x >= z.x - 6 && t2.y >= z.y - 6 &&
                                  t2.x + t2.w <= z.x + z.w + 6 && t2.y + t2.h <= z.y + z.h + 6;
      for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i], c = cajas[j];
        if (a.txt !== c.txt) { const t2 = a.txt ? a : c, z = a.txt ? c : a; if (dentroDe(t2, z)) continue; }
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
        const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
        if (ox <= 0 || oy <= 0) continue;
        const menor = Math.min(a.w * a.h, c.w * c.h);
        const f = (ox * oy) / menor;
        if (f > U.cruce)
          err('amontona', `${N}: ${a.id} y ${c.id} se enciman (${(f * 100).toFixed(0)}% del menor). Cada cosa en su banda`);
      }
    }

    // ── 15 · NINGÚN TEXTO SE DIBUJA DOS VECES.  El cuadro de la montaña rusa tenía un «de $250»
    // fantasma en el centro, a medio borrar, que ni JP ni yo habíamos visto.
    {
      const vistos = new Map();
      for (const t2 of A.txt) {
        const k = String(t2.s || '').trim();
        if (k.length < 3 || t2.cap) continue;
        const prev = vistos.get(k);
        if (prev && Math.hypot(prev.x - t2.x, prev.y - t2.y) > 20)
          err('duplicado', `${N}: «${k.slice(0, 24)}» se dibuja dos veces, en sitios distintos. Apaga el que sobra`);
        vistos.set(k, t2);
      }
    }

    // ── 14 · NINGUNA SUPERFICIE SE VE APAGADA.  El ventanal de la sala VIP salía como un
    // rectángulo negro y el chequeo de "fondo" no lo veía porque solo miraba el tercio superior
    // promediado. Esta busca una MANCHA oscura grande en cualquier parte del cuadro.
    {
      const gw = A.gw, gh = Math.floor(A.gh * .82);   // sin la banda de subtítulos
      const visto = new Uint8Array(gw * gh);
      let peor = 0;
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k0 = j * gw + i;
        if (visto[k0] || A.lu[k0] > U.negro) continue;
        let n2 = 0; const pila = [k0]; visto[k0] = 1;
        while (pila.length) {
          const k = pila.pop(); n2++;
          const x = k % gw, y = (k / gw) | 0;
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
            const kk = ny * gw + nx;
            if (!visto[kk] && A.lu[kk] <= U.negro) { visto[kk] = 1; pila.push(kk); }
          }
        }
        peor = Math.max(peor, n2 * 100 / (gw * gh));
      }
      if (peor > U.negroArea)
        err('apagado', `${N}: hay una mancha negra que ocupa el ${peor.toFixed(1)}% del cuadro. Una pantalla, un ventanal o una pared nunca se ven apagados`);
    }

    // ── 13 · EL PERSONAJE MIRA LO QUE APARECE.  JP, 14 dic: "cada vez que aparezcan palabras o
    // una acción, que el personaje principal esté viendo a lo que está sucediendo."
    // Se mide de verdad: el ángulo entre hacia dónde apunta la CARA y el centro de lo que acaba
    // de entrar en pantalla. La cara del actor mira a +Z local (`cine.js`: la visera va en z +.66).
    if (geo.mira != null && geo.mira > U.mira)
      err('mirada', `${N}: lo que aparece está a ${geo.mira.toFixed(0)}° de donde mira el protagonista (máximo ${U.mira}°). Que voltee a verlo`);

    // ── 16 · LA CÁMARA SIGUE A LO QUE SE MUEVE.  En la montaña rusa el carrito recorría 50
    // unidades con la cámara clavada: acababa en la esquina superior izquierda, medio fuera, y
    // por eso "pareciera que no está avanzando".
    // Se mira primero con dos muestras —las baratas— y solo si de verdad recorre se piden las
    // otras tres: medirlas siempre multiplicaba por cuatro lo que tarda el QC entero.
    if (geo.movil) {
      const extremo = async (f) => pg.evaluate(({ t, world }) => {
        renderAt(t);
        const THREE = window.L.THREE, w = window.WORLDS[world], m = w.carro || w.per;
        if (!m) return null;
        const p = new THREE.Vector3(); m.getWorldPosition(p);
        const v = p.clone().project(w.cam);
        return { x: p.x, y: p.y, sx: (v.x + 1) / 2, sy: (1 - v.y) / 2 };
      }, { t: s.t0 + d * f, world: s.world });
      const p0 = await extremo(.05), p1 = await extremo(.97);
      const rec = (p0 && p1) ? Math.hypot(p1.x - p0.x, p1.y - p0.y) : 0;
      if (rec > U.recorre) {
        const traza = [p0, await extremo(.3), await extremo(.55), await extremo(.8), p1].filter(Boolean);
        const fuera = traza.filter(p => p.sx < U.margen || p.sx > 1 - U.margen || p.sy < U.margen || p.sy > 1 - U.margen);
        if (fuera.length)
          err('encuadre', `${N}: lo que se mueve recorre ${rec.toFixed(1)} unidades y se va al borde del cuadro (${fuera.length} de ${traza.length} momentos). La cámara tiene que seguirlo`);
      }
    }

    // ── 17 · el tamaño del plano de esta escena (lo mide `geo`); se juzga al final, por parejas
    if (geo.plano) planos.push({ ...geo.plano, N, world: s.world, i: s.i, t0: s.t0, t1: s.t1 });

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

  // ───────────────────────────────────────────── 17 · la gramática de plano
  // JP: "dura muchísimo esa escena y como que no es tan dinámica… hay que hacer cambios de escena".
  // Medido en la maqueta v2: 18 escenas de aula seguidas, 2:57, el mismo encuadre en todas.
  // Dos escenas son "el mismo plano" si comparten mundo y su distancia al sujeto, la altura de
  // cámara y lo que ocupa el personaje coinciden dentro del 10%.
  for (let i = 1; i < planos.length; i++) {
    const a = planos[i - 1], c = planos[i];
    if (a.world !== c.world) continue;
    const casi = (x, y) => x != null && y != null && Math.abs(x - y) <= U.plano * Math.max(Math.abs(x), Math.abs(y), .001);
    if (casi(a.d, c.d) && casi(a.cy, c.cy) && (a.alto == null || casi(a.alto, c.alto)))
      err('plano', `${c.N}: repite el plano de la escena anterior (distancia ${c.d.toFixed(1)}, cámara a ${c.cy.toFixed(1)} de alto). Entre dos escenas seguidas cambia el lugar o el tamaño del plano`);
  }
  // y que cada bloque largo tenga variedad de verdad, no dos planos alternándose
  const porBloque = {};
  planos.forEach((p, i) => {
    const k = (i > 0 && planos[i - 1].world === p.world) ? porBloque.__ult : (porBloque.__ult = p.world + '#' + i);
    (porBloque[k] = porBloque[k] || []).push(p);
  });
  Object.entries(porBloque).forEach(([k, ps]) => {
    if (k === '__ult' || !Array.isArray(ps) || ps.length < 4) return;
    const fam = new Set(ps.map(p => Math.round(p.d / 4) + ':' + Math.round(p.cy / 2)));
    // Tres familias bastaban para un bloque de cuatro escenas, no para uno de dieciocho. JP, sobre
    // el bloque de aula: "no puedo creer que hasta el minuto 2:30 siga viendo exactamente la misma
    // escena". Un bloque necesita una toma nueva cada dos escenas y media, o se siente en bucle.
    const piden = Math.max(3, Math.ceil(ps.length / 2.5));
    if (fam.size < piden)
      err('plano', `el bloque de "${ps[0].world}" (${ps.length} escenas, ${Math.round(ps[ps.length - 1].t1 - ps[0].t0)} s) usa solo ` +
        `${fam.size} familia(s) de plano y necesita ${piden}. Mismo mundo está bien; la misma toma repetida no`);
    // y nunca tres seguidas con la misma familia
    let run = 1;
    for (let i = 1; i < ps.length; i++) {
      const a = Math.round(ps[i - 1].d / 4) + ':' + Math.round(ps[i - 1].cy / 2);
      const c = Math.round(ps[i].d / 4) + ':' + Math.round(ps[i].cy / 2);
      run = (a === c) ? run + 1 : 1;
      if (run >= 3) { err('plano', `${ps[i].N}: tercera escena seguida con el mismo encuadre en "${ps[i].world}". Máximo dos`); break; }
    }
  });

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
