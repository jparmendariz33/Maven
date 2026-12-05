// Busca objetos que se METAN unos dentro de otros en una historia 3D.
//   node scripts/choques3d.js videos/<id> [--muestras 7] [--min 0.22] [--top 40]
//
// Carga la historia en el mismo motor que el render, recorre cada escena tomando varias muestras
// de tiempo y, en cada una, mide la caja envolvente (Box3) de los objetos de primer nivel del
// mundo. Si dos cajas se solapan en los TRES ejes más de --min unidades, no se están rozando:
// uno está metido dentro del otro.
//
// Lo que NO cuenta como choque, porque es legítimo:
//   · padre e hijo (el logo pegado a una camioneta cuelga de ella);
//   · un objeto enorme —suelo, cielo, niebla, la nave entera— contra cualquier cosa: todo se
//     apoya en el suelo y casi todo está dentro del edificio;
//   · objetos escalados a ~0 (el motor esconde cosas con scale .001).
//
// Es un DETECTOR, no un juez: imprime los pares ordenados por cuánto se meten, para mirarlos.
const path = require('path');
const { chromium } = require('playwright');

const vdir = path.resolve(process.argv[2] || '.');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? +process.argv[i + 1] : d; };
const MUESTRAS = arg('--muestras', 7), MIN = arg('--min', .22), TOP = arg('--top', 40);
// --dentro <a,b,c>: además de los objetos de primer nivel, compara entre sí los HIJOS de esos
// grupos. Hace falta para una mesa de utilería (el mostrador de la escena de Mercado Pago lleva
// la terminal, la tarjeta y el teléfono colgando del MISMO grupo, así que al primer nivel son
// invisibles). No se hace con todos los grupos porque un vehículo, un edificio o un mapa son UNA
// pieza montada a propósito: sus partes se solapan y salen 800 falsos positivos.
const iD = process.argv.indexOf('--dentro');
const DENTRO = iD > 0 ? (process.argv[iD + 1] || '').split(',').map(x => x.trim()).filter(Boolean) : [];

// Pares que SE TOCAN A PROPÓSITO y no son un defecto. La clave es "escena · a  ×  b", con los
// dos nombres en orden alfabético, igual que se imprimen.
const PERMITIDOS = new Set([
  // el teléfono cuelga del mostrador pero va en la mano del cliente: tienen que solaparse
  'pago · cliente  ×  most',
]);

(async () => {
  // mismos argumentos que render3d.js: sin swiftshader no hay WebGL y el motor nunca arranca
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('error de página:', e.message));
  const storyURL = 'file://' + path.join(vdir, 'story.js');
  await pg.goto('file://' + path.join(__dirname, '..', 'engine3d', 'index.html')
    + '?render=1&rs=.25&v=' + encodeURIComponent(storyURL));
  await pg.waitForFunction('window.ENGINE_READY', null, { timeout: 120000 });

  const hallazgos = await pg.evaluate(async ({ MUESTRAS, MIN, storyURL, DENTRO }) => {
    const T = window.L.THREE, W = window.WORLDS;
    const story = (await import(storyURL)).default;
    const SC = story.scenes, LINEA = window.TIMELINE;
    const VOL_GRANDE = 2000;      // a partir de aquí el objeto es "el mundo", no una pieza

    // nombres legibles: la propiedad de w que guarda el objeto, o su posición entre los hijos
    for (const w of Object.values(W)) {
      for (const [k, v] of Object.entries(w)) {
        if (v && v.isObject3D && !v.userData.nom) v.userData.nom = k;
        if (Array.isArray(v)) v.forEach((x, i) => { if (x && x.isObject3D && !x.userData.nom) x.userData.nom = `${k}[${i}]`; });
      }
      w.scene.children.forEach((c, i) => { if (!c.userData.nom) c.userData.nom = c.type + ' #' + i; });
      w.scene.traverse(o => o.children.forEach((c, i) => { if (!c.userData.nom) c.userData.nom = c.type.replace('Mesh', 'm') + i; }));
    }
    const nom = o => o.userData.nom || (o.type + '#' + o.id);
    const vol = c => Math.max(0, c.max.x - c.min.x) * Math.max(0, c.max.y - c.min.y) * Math.max(0, c.max.z - c.min.z);

    const acc = new Map();
    for (let i = 0; i < SC.length; i++) {
      const s = SC[i], w = W[s.world], L = LINEA[i];
      for (let m = 0; m < MUESTRAS; m++) {
        const t = L.t0 + (L.t1 - L.t0) * ((m + .5) / MUESTRAS);
        window.renderAt(t);
        // Nivel 1: los objetos de primer nivel del mundo. Nivel 2: los hijos de cada uno de
        // ellos, entre sí — JP cazó la terminal y el teléfono metidos en la mesa, y los tres
        // cuelgan del MISMO grupo (el mostrador), así que al nivel 1 eran invisibles.
        const piezas = [], grupos = [];
        const admite = o => {
          if (!o.visible || o.isLight) return null;
          // El humo del escape es una esfera TRANSPARENTE que se aleja 5 unidades de la
          // camioneta: hinchaba su caja y hacía chocar al que cargaba cajas con un vehículo
          // que tenía a dos metros. Lo que se ve a través no es un objeto sólido.
          const mt = o.material;
          if (mt && !Array.isArray(mt) && mt.transparent && mt.opacity < .9) return null;
          const e = new T.Vector3(); o.getWorldScale(e);
          if (Math.max(e.x, e.y, e.z) < .02) return null;        // escondido con scale ~0
          const c = new T.Box3().setFromObject(o);
          if (!isFinite(vol(c)) || vol(c) === 0) return null;
          if (vol(c) > VOL_GRANDE) return null;                   // suelo, cielo, la nave
          return { o, c };
        };
        for (const o of w.scene.children) {
          const p2 = admite(o); if (!p2) continue;
          piezas.push(p2);
          if (DENTRO.includes(nom(o)) && o.children.length > 1) {
            const hijos = [];
            for (const h of o.children) { const q2 = admite(h); if (q2) hijos.push(q2); }
            if (hijos.length > 1) grupos.push({ pad: o, hijos });
          }
        }
        // Segunda pasada: la caja de un GRUPO miente. La tarima mide hasta arriba del mostrador
        // que lleva encima, así que cualquiera que esté de pie sobre ella "choca" con ella. Un
        // par solo cuenta si se meten DOS MALLAS de verdad, no los bultos.
        const mallas = p => {
          if (p.m) return p.m;
          p.m = [];
          p.o.updateWorldMatrix(true, true);
          p.o.traverse(x => {
            if (!x.isMesh || !x.visible || !x.geometry) return;
            const mx = x.material;                                   // ver la nota del humo
            if (mx && !Array.isArray(mx) && mx.transparent && mx.opacity < .9) return;
            const c = new T.Box3().setFromObject(x);
            if (vol(c) > 0 && isFinite(vol(c))) p.m.push(c);
          });
          return p.m;
        };
        const solape = (A, B) => {
          const ox = Math.min(A.max.x, B.max.x) - Math.max(A.min.x, B.min.x);
          const oy = Math.min(A.max.y, B.max.y) - Math.max(A.min.y, B.min.y);
          const oz = Math.min(A.max.z, B.max.z) - Math.max(A.min.z, B.min.z);
          return [Math.min(ox, oy, oz), ox, oy, oz];
        };
        // w.enBrazos declara parejas "quien carga ↔ lo que carga": un actor con una caja en las
        // manos tiene que tocarla, y sin esto salía en la lista en todas las escenas.
        const brazos = new Set();
        (w.enBrazos || []).forEach(([a2, b2]) => { if (a2 && b2) brazos.add([a2.uuid, b2.uuid].sort().join('|')); });
        const mide = (pa, pz, pref) => {
          if (brazos.has([pa.o.uuid, pz.o.uuid].sort().join('|'))) return;
          if (solape(pa.c, pz.c)[0] <= MIN) return;
          let dentro = 0, ox = 0, oy = 0, oz = 0;
          for (const A2 of mallas(pa)) for (const B2 of mallas(pz)) {
            const [d2, x2, y2, z2] = solape(A2, B2);
            if (d2 > dentro) { dentro = d2; ox = x2; oy = y2; oz = z2; }
          }
          if (dentro <= MIN) return;
          const na = nom(pa.o), nb = nom(pz.o);
          const clave = s.id + ' · ' + pref + [na, nb].sort().join('  ×  ');
          const prev = acc.get(clave);
          if (!prev || dentro > prev.dentro) acc.set(clave, { clave, escena: s.id, t: +t.toFixed(2), dentro: +dentro.toFixed(2), ejes: [+ox.toFixed(2), +oy.toFixed(2), +oz.toFixed(2)] });
        };
        for (let a = 0; a < piezas.length; a++) for (let z = a + 1; z < piezas.length; z++)
          mide(piezas[a], piezas[z], '');
        for (const gr of grupos) for (let a = 0; a < gr.hijos.length; a++)
          for (let z = a + 1; z < gr.hijos.length; z++) mide(gr.hijos[a], gr.hijos[z], nom(gr.pad) + ' ‹ ');
      }
    }
    return [...acc.values()].sort((x, y) => y.dentro - x.dentro);
  }, { MUESTRAS, MIN, storyURL, DENTRO });

  const vistos = hallazgos.filter(h => !PERMITIDOS.has(h.clave));
  const ok = hallazgos.length - vistos.length;
  console.log(`${vistos.length} pares se meten más de ${MIN} unidades en los tres ejes\n`);
  if (ok) console.log(`  (${ok} par(es) en la lista blanca, omitidos)\n`);
  vistos.slice(0, TOP).forEach(h =>
    console.log(`  ${String(h.dentro).padStart(6)}  t=${String(h.t).padStart(6)}  ${h.clave}   [x${h.ejes[0]} y${h.ejes[1]} z${h.ejes[2]}]`));
  await b.close();
})();
