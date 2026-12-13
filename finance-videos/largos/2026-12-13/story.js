// Cómo usar una tarjeta de crédito en México — LARGO 16:9 del domingo 13 dic 2026
// Guion v6: largos/2026-12-13/guion.md (44 escenas, 801 palabras, 6:34)
//
// PRIMER LARGO EN 3D DEL CANAL. Hasta hoy los largos eran láminas 2D (engine/long.js); este usa
// engine3d, que desde el 13 dic sabe renderizar 16:9 (`export const FORMATO` de abajo).
//
// MUNDOS — cinco se REUTILIZAN tal cual, importados de sus historias:
//   tienda · casa · calle · sala   ← videos/2026-12-10-TARJETA-historia   (el que más te gustó)
//   camino                         ← videos/2026-12-09-ESCALERA-100K
//   auditorio                      ← NUEVO. El `stage` de la historia de Jobs es de noche
//                                     (bg #0D0E14) y romperia la regla de una sola paleta, así que
//                                     se rehace con su misma arquitectura —tarima, pantalla atrás,
//                                     siluetas de público, cenital— pero con la luz arena del canal.
//
// LAS TRES LEYES DEL 3D (JP, 13 dic 2026 · reglas/maqueta-3d.md):
//   1 · Todo objeto es sólido: nada se traspasa. Aquí se resuelve con geometría, no a ojo: cada
//       mundo declara su línea (el mostrador, el borde de la tarima) y las piezas se colocan
//       respecto a ella. `apila()` hace que los bloques CHOQUEN con el techo, no que lo crucen.
//   2 · Mundo lleno y en movimiento: los mundos importados ya traen sus figurantes (w.mueve);
//       el auditorio trae butacas ocupadas, el haz del proyector y alguien cruzando el pasillo.
//   3 · El video demuestra lo que dice la voz: cada escena tiene su cifra EN PANTALLA en el
//       segundo en que la voz la dice. Por eso cada `overlay` lleva al lado el trozo de frase.
//
// PALETA ÚNICA: arena de fondo · negro el texto · MOSTAZA lo que la voz dice ahora · MUSGO lo que
// te conviene · TERRACOTA lo que te cuesta. Ningún otro color. (JP, 11 dic: el rojo fuera, el
// amarillo vuelve, las líneas en negro.)

import TARJETA from '../../videos/2026-12-10-TARJETA-historia/story.js';
import ESCALERA from '../../videos/2026-12-09-ESCALERA-100K/story.js';

export const FORMATO = 'largo';          // ← render3d.js lo lee y abre el lienzo en 1920x1080

// ---------------------------------------------------------------- paleta y utilidades
const NEGRO = '#0A0A0A', ARENA = '#EBE6BA', MOSTAZA = '#C7A317', MUSGO = '#5E6B3A', TERRA = '#A8503A';
const P = (lt, s) => lt / (s.t1 - s.t0);
const mix = (a, b, k) => a + (b - a) * k;
const cam = (w, pos, tgt) => { w.cam.position.set(...pos); w.cam.lookAt(...tgt); };
const MONTO = n => '$' + Math.round(n).toLocaleString('en-US');
const ALTO_PERSONA = 2.85;          // el alto del actor del canal, igual que en las historias

// ---------------------------------------------------------------- encuadre 16:9
// En vertical la franja del rótulo era el 49% de ARRIBA. En 16:9 el texto vive en una COLUMNA
// IZQUIERDA del 36% del ancho y la maqueta ocupa el resto, así que `encuadra` despeja a lo ancho.
//
// La matemática: la cámara es PerspectiveCamera(30, 16/9). El 30 es el fov VERTICAL, así que a
// distancia d se ve un alto de 2*d*tan(15°) = .536*d y un ancho de .536*d*(16/9) = .953*d.
// Para que una acción de `ancho` quepa en el (1 - texto) del cuadro: d = ancho / (.953*(1-texto)).
const TEXTO = .36;
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0 }) {
  const d = Math.max(((yTop - yBot) * aire) / .536, ancho / (.953 * (1 - texto)));
  // el centro de la acción se corre a la DERECHA del cuadro: la columna de texto queda libre
  const cxCam = cx - .953 * d * texto / 2;
  const yc = (yBot + yTop) / 2;
  cam(w, [cxCam, yc + tilt, cz + d], [cxCam, yc, cz]);
  return d;
}

// ---------------------------------------------------------------- capa editorial 2D (1920x1080)
// Todas las medidas son de un cuadro 1920x1080. La columna de texto va de x=90 a x=640.
const COL = 90, COLW = 560;

function fuente(L, txt, k = 1) {                       // la firma de pantalla, siempre abajo
  if (k <= 0 || !txt) return;
  L.txt('Fuente: ' + txt, COL, 1022, { s: 24, c: NEGRO, a: .6 * k });
}
function head(L, kicker, lineas, k, ink = NEGRO, acento = MOSTAZA, acentoEn = -1) {
  if (k <= 0) return;
  if (kicker) L.kicker(kicker, 300, L.seg(k, 0, .4), ink);
  lineas.forEach((ln, i) => {
    const kk = L.seg(k, .15 + i * .12, .55 + i * .12);
    L.rise(ln, COL, 376 + i * 76, kk, { f: L.F.d, w: 800, s: 62, c: i === acentoEn ? acento : ink, w2: COLW });
  });
}
function sub(L, s, y, k, col = NEGRO, size = 34) {      // renglón de apoyo en la columna
  if (k <= 0) return;
  L.txt(s, COL, y, { s: size, c: col, a: Math.min(1, k * 2) });
}
function cifra(L, s, k, col = NEGRO, pie = null, x = 1300, y = 500) {   // la cifra grande, sobre la maqueta
  if (k <= 0) return;
  const sc = mix(1.18, 1, L.ex(Math.min(1, k * 2)));
  L.C.save(); L.C.globalAlpha = Math.min(1, k * 2.4); L.C.translate(x, y); L.C.scale(sc, sc);
  L.txt(s, 0, 0, { f: L.F.d, w: 800, s: 128, c: col, al: 'center', borde: ARENA });
  if (pie) L.txt(pie, 0, 58, { s: 30, c: NEGRO, al: 'center', a: .78 });
  L.C.restore();
}
function chip(L, s, x, y, col, k, { s: size = 40, relleno = false } = {}) {
  if (k <= 0) return;
  const o = { w: 700, s: size }, an = L.tw(s, o) + 52;
  L.C.save(); L.C.globalAlpha = Math.min(1, k * 2); L.C.translate(x, y); L.C.scale(L.back(k), L.back(k));
  L.C.beginPath(); L.C.roundRect(0, -size - 12, an, size + 32, (size + 32) / 2);
  if (relleno) { L.C.fillStyle = col; L.C.fill(); } else { L.C.strokeStyle = col; L.C.lineWidth = 4; L.C.stroke(); }
  L.txt(s, 26, -4, { ...o, c: relleno ? ARENA : col });
  L.C.restore();
}
// la TABLA comparativa, proyectada: encabezados + filas que entran una por una
function tabla(L, headers, filas, ks, x = 760, y = 300, anchos = [470, 230, 230]) {
  const fila = (vals, yy, col, peso) => {
    let xx = x;
    vals.forEach((v, j) => {
      L.txt(String(v), j === 0 ? xx : xx + anchos[j] - 20, yy,
        { s: 38, w: peso, c: col, al: j === 0 ? 'left' : 'right' });
      xx += anchos[j];
    });
  };
  L.C.save();
  fila(headers, y, NEGRO, 700);
  L.C.globalAlpha = .35; L.C.fillStyle = NEGRO; L.C.fillRect(x, y + 18, anchos.reduce((a, b) => a + b, 0), 3); L.C.globalAlpha = 1;
  filas.forEach((f, i) => {
    const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
    L.C.globalAlpha = Math.min(1, k * 2.5);
    fila(f.v, y + 76 + i * 64 + (1 - L.ex(k)) * 18, f.c || NEGRO, f.w || 500);
  });
  L.C.restore();
}
// el panel de ✓ y ✕ del acto 4
function panel(L, si, no, ksS, ksN) {
  // VELO: en la calle el panel caía encima de los letreros de los locales y no se leía nada.
  // Un velo arena, no una caja: el mundo sigue viéndose detrás.
  L.C.save(); L.C.globalAlpha = .80; L.C.fillStyle = ARENA; L.C.fillRect(0, 232, 1920, 560); L.C.restore();
  L.txt('Qué hacer', COL, 300, { f: L.F.d, w: 800, s: 44, c: MUSGO });
  L.txt('Qué no', 1140, 300, { f: L.F.d, w: 800, s: 44, c: TERRA });
  si.forEach((s, i) => { const k = ksS[i] == null ? 1 : ksS[i]; if (k <= 0) return;
    L.C.save(); L.C.globalAlpha = Math.min(1, k * 2.5);
    L.txt('✓', COL, 386 + i * 86, { f: L.F.d, w: 800, s: 44, c: MUSGO });
    L.txt(s, COL + 62, 386 + i * 86, { s: 34, c: NEGRO, w2: 900 }); L.C.restore(); });
  no.forEach((s, i) => { const k = ksN[i] == null ? 1 : ksN[i]; if (k <= 0) return;
    L.C.save(); L.C.globalAlpha = Math.min(1, k * 2.5);
    L.txt('✕', 1140, 386 + i * 86, { f: L.F.d, w: 800, s: 44, c: TERRA });
    L.txt(s, 1202, 386 + i * 86, { s: 34, c: NEGRO, w2: 640 }); L.C.restore(); });
}
// el supuesto de un número de ejemplo (regla 8 de CLAUDE.md: SUPUESTO, nunca "ilustrativo")
function supuesto(L, s, k = 1) { if (k <= 0) return; L.txt(s, COL, 980, { s: 24, c: NEGRO, a: .62 * k }); }

// ---------------------------------------------------------------- piezas que viven en varios mundos
// Todas son SÓLIDAS (ley 1). `apila` es la que lo demuestra: los bloques chocan con el techo.
function hazBloques(L, g, n, col, lado = .42) {
  const { THREE, rbox, clay2 } = L, arr = [];
  for (let i = 0; i < n; i++) { const b = rbox(lado, lado * .62, lado, .05, clay2(col, .8)); b.visible = false; g.add(b); arr.push(b); }
  return arr;
}
// apila `cuantos` bloques bajo un techo a `yTecho`: si la pila llegaría más alto, se queda pegada
// al techo y los de más no aparecen. Es la ley 1 escrita como función, no vigilada a ojo.
function apila(bloques, cuantos, x, z, yBase, yTecho, lado = .42) {
  const alto = lado * .62, caben = Math.max(0, Math.floor((yTecho - yBase) / alto));
  bloques.forEach((b, i) => {
    const on = i < Math.min(cuantos, caben);
    b.visible = on;
    if (on) b.position.set(x, yBase + alto / 2 + i * alto, z);
  });
  return Math.min(cuantos, caben) * alto;       // el alto real de la pila
}

// ---------------------------------------------------------------- MUNDO NUEVO · el auditorio
// Misma arquitectura que el `stage` de la historia de Steve Jobs (tarima, pantalla al fondo,
// siluetas de público en primer plano, cenital sobre el ponente) pero en la luz del canal.
function auditorio(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  const w = L.cineWorld({ bg: '#E6E1BB', bg2: '#CFC9A0', floor: '#B9B392', fog: [40, 170],
    hemi: .95, key: 3.0, keyPos: [-9, 16, 12], keyCol: '#FFF4E0', rim: 1.9, rimPos: [10, 10, -10], rimCol: '#FFE9C6', fill: .55 });
  w.vig = .26;

  // la TARIMA. Su borde delantero es LA LÍNEA del mundo: el ponente y las piezas van encima,
  // el público siempre delante. Nada la cruza.
  const TAR_Z0 = -1.2, TAR_ALTO = .5;
  const tarima = rbox(17, TAR_ALTO, 9, .1, clay2('#CBC49F', .7)); tarima.position.set(0, TAR_ALTO / 2, TAR_Z0 - 3); w.scene.add(tarima);
  w.yTarima = TAR_ALTO;
  w.zBorde = TAR_Z0 + 1.5;

  // la PANTALLA del fondo, donde se proyecta la tabla. En la maqueta es una superficie clara con
  // marco: el texto de la tabla lo dibuja la capa 2D encima, que es donde se lee de verdad.
  const marco = rbox(13.6, 7.4, .3, .08, clay2('#8E8768', .6)); marco.position.set(0, 5.0, TAR_Z0 - 7.3); w.scene.add(marco);
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(13, 6.8), new THREE.MeshBasicMaterial({ color: '#F4F0D8' }));
  lienzo.position.set(0, 5.0, TAR_Z0 - 7.12); w.scene.add(lienzo); w.lienzo = lienzo;

  // el TECHO con luminarias (regla del volumen cerrado, 10 dic): el mundo no es un telón.
  const techo = mesh(new THREE.PlaneGeometry(40, 30), clay2('#DAD4AE', .9), false);
  techo.rotation.x = Math.PI / 2; techo.position.y = 11.5; w.scene.add(techo);
  w.lamparas = [];
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) {
    const l = mesh(new THREE.BoxGeometry(2.6, .14, .5), new THREE.MeshStandardMaterial({ color: '#FFF8E4', emissive: '#FFF0C8', emissiveIntensity: 1.5 }), false);
    l.position.set(i * 5.2, 11.3, -6 + j * 6); w.scene.add(l); w.lamparas.push(l);
  }
  // el HAZ del proyector: un cono tenue desde el techo hacia la pantalla. Es lo que hace que el
  // auditorio se lea como auditorio y no como cuarto vacío.
  const haz = mesh(new THREE.ConeGeometry(2.4, 13, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: '#FFF6DC', transparent: true, opacity: .09, side: THREE.DoubleSide }), false);
  haz.position.set(0, 7.5, 2.5); haz.rotation.set(Math.PI / 2 - .55, 0, 0); w.scene.add(haz);

  // la MESA de la tarima, donde se forman los bloques de la tasa, el CAT y la balanza
  const mesa = rbox(4.4, .18, 1.9, .05, clay2('#8A6B4A', .7)); mesa.position.set(3.4, TAR_ALTO + 1.0, TAR_Z0 - 1.2); w.scene.add(mesa);
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const p = rbox(.16, 1.0, .16, .03, clay2('#6E5338', .7));
    p.position.set(3.4 + sx * 1.9, TAR_ALTO + .5, TAR_Z0 - 1.2 + sz * .7); w.scene.add(p);
  }));
  w.yMesa = TAR_ALTO + 1.09;
  w.xMesa = 3.4; w.zMesa = TAR_Z0 - 1.2;

  // BUTACAS con gente: tres filas de siluetas que respiran y se mueven. Van DELANTE de la línea.
  const r = L.rng(37); w.publico = [];
  for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 9 + fila; i++) {
    const p = new THREE.Group(), m = clay2(['#6A6248', '#575039', '#7A7257'][(i + fila) % 3], .92);
    const hd = mesh(new THREE.SphereGeometry(.46, 18, 14), m), bd = mesh(new THREE.CapsuleGeometry(.5, .5, 6, 14), m);
    hd.position.y = 1.38; bd.position.y = .48; p.add(hd, bd);
    p.position.set((i - (8 + fila) / 2) * 1.34 + (r() - .5) * .3, -.1 - fila * .12, w.zBorde + 3.4 + fila * 2.3);
    p.userData.ph = r() * 6; w.scene.add(p); w.publico.push(p);
    const silla = rbox(1.0, .9, .9, .08, clay2('#4E4835', .9));
    silla.position.set(p.position.x, p.position.y + .35, p.position.z + .55); w.scene.add(silla);
  }
  // alguien que CRUZA el pasillo lateral, en dirección contraria al público (ley 2)
  w.pasillo = L.actor({ shirt: '#8A6B4A' }); w.scene.add(w.pasillo);

  // el PONENTE: el anfitrión del canal, sobre la tarima
  w.per = L.actor({ ...L.JP }); w.per.position.set(-2.6, TAR_ALTO, TAR_Z0 - 1.0); w.scene.add(w.per);

  // el cenital que lo separa del fondo
  const sp = new THREE.SpotLight('#FFF4DE', 520, 26, .30, .6, 1.4);
  sp.position.set(-4.0, 13, 7); sp.target.position.set(-2.6, TAR_ALTO + 1.6, TAR_Z0 - 1.0);
  sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.radius = 6; sp.shadow.bias = -.0008;
  w.scene.add(sp, sp.target);

  // los BLOQUES de la mesa (tasa / anualidad / comisiones / el CAT) y la pila de dinero
  w.bloques = hazBloques(L, w.scene, 14, MOSTAZA, .5);
  w.tres = [TERRA, TERRA, TERRA].map((c, i) => {
    const b = rbox(1.15, .5, .7, .06, clay2(c, .8)); b.visible = false; w.scene.add(b); return b;
  });
  w.cat = rbox(3.6, .55, .72, .07, clay2(MOSTAZA, .7)); w.cat.visible = false; w.scene.add(w.cat);
  // la BALANZA de la escena 24
  w.balanza = new THREE.Group(); w.balanza.position.set(3.4, w.yMesa, w.zMesa); w.balanza.visible = false; w.scene.add(w.balanza);
  const mastil = rbox(.12, 1.5, .12, .03, clay2('#6E5338', .6)); mastil.position.y = .75; w.balanza.add(mastil);
  const brazo = rbox(3.0, .1, .12, .03, clay2('#6E5338', .6)); brazo.position.y = 1.5; w.balanza.add(brazo); w.balanza.userData.brazo = brazo;
  w.platos = [-1, 1].map(sx => { const pl = mesh(new THREE.CylinderGeometry(.5, .46, .07, 24), clay2('#8A6B4A', .6));
    pl.position.set(sx * 1.35, 1.2, 0); w.balanza.add(pl); return pl; });

  // ---- animación del mundo (ley 2: siempre vivo)
  w.vive = (t, q) => {
    w.publico.forEach((p, i) => { p.position.y = (-.1 - Math.floor(i / 9) * .12) + Math.sin(t * 1.4 + p.userData.ph) * .035;
      p.rotation.y = Math.sin(t * .6 + p.userData.ph) * .14; });
    w.lamparas.forEach((l, i) => { l.material.emissiveIntensity = 1.45 + Math.sin(t * 2.1 + i) * .06; });
    // cruza el pasillo de derecha a izquierda, al contrario del público
    const xp = 11 - ((t * 1.5) % 24);
    w.pasillo.position.set(xp, 0, w.zBorde + 8.2); w.pasillo.rotation.y = -Math.PI / 2;
    L.pose(w.pasillo, { walk: q * 6.6, amp: .5, lid: Math.max(.12, L.blink(q, 6)), head: [0, .1, 0], smile: .2 });
  };
  // el ponente, de pie y hablando
  w.habla = (t, q, o = {}) => {
    L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 3)),
      head: [o.head || .06, o.gira == null ? -.22 : o.gira, 0],
      armR: o.armR || [.5 + Math.sin(t * 2.3) * .22, .22, 1.0], armL: o.armL || [.24, -.16, .5],
      bob: Math.sin(t * 1.7) * .02, smile: o.smile == null ? .28 : o.smile, brow: o.brow || .05 });
  };
  return w;
}

// ---------------------------------------------------------------- un video, UNA paleta
// Los mundos importados traen la luz de SU historia: la casa y el camino eran de noche y la sala
// de tarde. Mezclados con la tienda y el auditorio, el largo cambiaba de familia de color cada
// acto, que es justo lo que la regla prohíbe. `aclara` los pasa a la luz arena del canal SIN tocar
// los story.js originales: trabaja sobre el objeto que devuelve la fábrica, no sobre el archivo.
function aclara(fab, { cielo = '#E6E1BB', niebla = '#DCD5AC', luz = 1.9, hemi = 1.5 } = {}) {
  return (L) => {
    const w = fab(L);
    if (w.scene.background && w.scene.background.set) w.scene.background.set(cielo);
    if (w.scene.fog) w.scene.fog.color.set(niebla);
    w.scene.traverse(o => {
      if (!o.isLight) return;
      if (o.isHemisphereLight) { o.intensity *= hemi; o.color.set('#FFF8E8'); o.groundColor.set('#C9C09A'); }
      else if (o.isAmbientLight) o.intensity *= hemi;
      else { o.intensity *= luz; if (o.color) o.color.set('#FFF4DE'); }
    });
    w.vig = Math.min(w.vig == null ? .3 : w.vig, .26);
    w.tint = null;
    return w;
  };
}

// ---------------------------------------------------------------- los mundos del largo
const worlds = {
  tienda: TARJETA.worlds.tienda,          // reutilizados TAL CUAL de la historia del 10 dic
  casa: aclara(TARJETA.worlds.casa, { luz: 2.6, hemi: 2.2 }),      // era de tarde-noche
  calle: (L) => {
    const w = aclara(TARJETA.worlds.calle, { luz: 1.8, hemi: 1.8 })(L);
    // el firmamento de la historia era de noche; aquí es de día, como el resto del largo
    [w.firmamento, w.cielo].forEach(o => { if (o && o.material && o.material.color) o.material.color.set('#BFD7EE'); });
    return w;
  },
  sala: aclara(TARJETA.worlds.sala, { luz: 1.5, hemi: 1.5 }),
  camino: aclara(ESCALERA.worlds.camino, { luz: 3.4, hemi: 3.4,    // era de noche con estrellas
    cielo: '#CFE0F2', niebla: '#DCD5AC' }),
  auditorio,                              // el único nuevo
};

// ============================================================================================
// LAS 44 ESCENAS
// Cada escena declara su ESTADO COMPLETO: el mundo persiste, así que lo que una enciende sigue
// encendido hasta que alguien lo apague. Las fracciones van nombradas con el trozo de frase que
// las dispara (regla del 10 dic: la narración y la imagen COINCIDEN, no solo coexisten).
// ============================================================================================
const scenes = [

  // ------------------------------------------------- ACTO 0 · EL GANCHO · mundo tienda
  { id: 'gancho', world: 'tienda', d: 8, sfx: [[.27, 'vote', .6]],
    cap: 'Si pagas todas tus compras con tarjeta de débito, o con efectivo, hay tres cosas que tu banco podría estar dándote cada mes y no te está dando.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const debito = L.eio(L.seg(p, .18, .40));     // "tarjeta de débito"
      const placas = L.back(L.seg(p, .66, .92));    // "tres cosas"
      w.inserta('deb', debito);
      w.terminal(debito > .5 ? 'cobra' : 'espera', 3000);
      w.marca(0, 0); w.estampa(0, 0); w.pantallas(0, t, 1);
      w.mueve(t, q); w.cajera(t, q);
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = mix(.30, .76, debito);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)),
        head: [mix(.18, .48, debito), mix(.12, .02, debito), 0],
        armR: [.9 + debito * .2, .3, 1.5], armL: [.2, -.16, .4], lean: .08,
        bob: Math.sin(t * 1.8) * .02, smile: .22 });
      this._placas = placas;
      encuadra(w, { cx: 2.05, yBot: .9, yTop: 2.4, ancho: 4.6, cz: 2.4, tilt: .18 });
      w.tv.forEach(pz => { pz.material.emissiveIntensity *= .42; });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Tarjeta de crédito', ['Tres cosas que', 'no estás recibiendo'], L.seg(p, .50, 1), NEGRO, MOSTAZA, 1);
      // las tres placas VACÍAS: todavía no se dice qué son (nota 2 de JP)
      [0, 1, 2].forEach(i => {
        const k = L.back(L.seg(p, .66 + i * .05, .92 + i * .05)); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k); L.C.translate(1060 + i * 230, 840); L.C.scale(k, k);
        L.C.strokeStyle = MOSTAZA; L.C.lineWidth = 6; L.C.beginPath(); L.C.roundRect(-90, -90, 180, 180, 20); L.C.stroke();
        L.txt(String(i + 1), 0, 28, { f: L.F.d, w: 800, s: 76, al: 'center', c: MOSTAZA }); L.C.restore();
      });
    } },

  { id: 'promesa', world: 'tienda', d: 7, trans: 'cont', sfx: [[.30, 'pop', .55]],
    cap: 'Quédate estos seis minutos y vas a saber exactamente cuáles son esas tres cosas.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const vuelve = L.eio(L.seg(p, .04, .34));     // se gira a cámara para prometerlo de frente
      w.inserta('deb', 0); w.terminal('espera', 0); w.pantallas(0, t, 1);
      w.mueve(t, q); w.cajera(t, q);
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = mix(.76, .12, vuelve);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, mix(.02, -.1, vuelve), 0],
        armR: [.3, .2, .6], armL: [.26, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .34 });
      encuadra(w, { cx: 1.9, yBot: 0, yTop: ALTO_PERSONA + .5, ancho: 7.0, cz: 1.9, tilt: .32 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'La promesa', ['Quédate seis', 'minutos'], L.seg(p, .05, .6), NEGRO, MOSTAZA, 1);
      cifra(L, '6', L.seg(p, .34, .62), MOSTAZA, 'minutos', 1300, 520);
      [0, 1, 2].forEach(i => {
        L.C.save(); L.C.globalAlpha = .9; L.C.translate(1060 + i * 230, 840);
        L.C.strokeStyle = MOSTAZA; L.C.lineWidth = 6; L.C.beginPath(); L.C.roundRect(-90, -90, 180, 180, 20); L.C.stroke();
        L.txt(String(i + 1), 0, 28, { f: L.F.d, w: 800, s: 76, al: 'center', c: MOSTAZA }); L.C.restore();
      });
    } },

  { id: 'parte1', world: 'tienda', d: 7, trans: 'cont', sfx: [],
    cap: 'Primero, qué es una tarjeta de crédito y cómo funciona por dentro. Con palabras normales.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const saca = L.back(L.seg(p, .14, .46));      // aparece la tarjeta amarilla en la mano
      w.inserta('cre', saca * .22);      // la tarjeta amarilla asoma en la mano, sin llegar a la terminal
      w.terminal('espera', 0); w.pantallas(0, t, 1); w.mueve(t, q); w.cajera(t, q);
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = .12;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.1, -.08, 0],
        armR: [1.15 * saca + .3, .26, .9], armL: [.24, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .3 });
      encuadra(w, { cx: 1.75, yBot: .6, yTop: 2.9, ancho: 4.4, cz: 2.6, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Parte 1', ['Cómo funciona', 'por dentro'], L.seg(p, .05, .6), NEGRO, MOSTAZA, 1);
      sub(L, 'Con palabras normales.', 540, L.seg(p, .55, .9));
    } },

  { id: 'parte3', world: 'tienda', d: 8, trans: 'cont', sfx: [[.58, 'pop', .5]],
    cap: 'Luego, qué te da a cambio. Y al final, qué hacer y qué no hacer para sacarle el mayor provecho.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.inserta('cre', 0); w.terminal('espera', 0); w.pantallas(0, t, 1); w.mueve(t, q); w.cajera(t, q);
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = .14;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, -.1, 0],
        armR: [.4, .24, .8], armL: [.26, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .32 });
      encuadra(w, { cx: 1.9, yBot: 0, yTop: ALTO_PERSONA + .5, ancho: 7.0, cz: 1.9, tilt: .32 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Partes 2 y 3', ['Qué te da', 'y qué hacer'], L.seg(p, .05, .55), NEGRO, MOSTAZA, 1);
      // las dos columnas del acto 4, todavía VACÍAS: es la promesa, no el contenido
      const k = L.seg(p, .52, .85);
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.txt('✓', 1060, 420, { f: L.F.d, w: 800, s: 58, c: MUSGO });
        L.txt('✕', 1440, 420, { f: L.F.d, w: 800, s: 58, c: TERRA });
        [0, 1, 2].forEach(i => { L.C.globalAlpha = Math.min(1, k * 2) * .35;
          L.C.fillStyle = NEGRO; L.C.fillRect(1120, 500 + i * 70, 220, 4); L.C.fillRect(1500, 500 + i * 70, 220, 4); });
        L.C.restore(); }
    } },

  // ------------------------------------------------- ACTO 1 · CÓMO FUNCIONA · casa y auditorio
  { id: 'cuantas', world: 'casa', d: 8, sfx: [[.14, 'rise', .5]],
    cap: 'En México hay 26 millones y medio de tarjetas de crédito. Vamos a empezar por lo que es.',
    update(w, lt, t, L) {
      const q = L.on2(t); const p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0); w.estiraLiga(0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.1, -.12, 0],
        armR: [.3, .2, .5], armL: [.24, -.16, .4], bob: Math.sin(t * 1.6) * .015, smile: .3 });
      encuadra(w, { cx: 2.3, yBot: .3, yTop: 6.2, ancho: 9.4, cz: -2.6, tilt: .5 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El punto de partida', ['26 millones', 'y medio'], L.seg(p, .06, .55), NEGRO, MOSTAZA, 0);
      cifra(L, '26,517,380', L.seg(p, .18, .5), NEGRO, 'Tarjetas de crédito en México', 1320, 470);
      fuente(L, 'Banxico · Reporte de Indicadores Básicos de Tarjetas de Crédito, jun 2025', L.seg(p, .20, .5));
    } },

  { id: 'tres', world: 'casa', d: 9, trans: 'cont', sfx: [[.38, 'pop', .6], [.50, 'pop', .6], [.62, 'pop', .6]],
    cap: 'Una tarjeta de crédito, bien usada, te regresa tres cosas: tiempo, puntos y beneficios.',
    update(w, lt, t, L) {
      const q = L.on2(t);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.08, -.1, 0],
        armR: [.42, .22, .7], armL: [.26, -.16, .5], bob: Math.sin(t * 1.6) * .015, smile: .36 });
      encuadra(w, { cx: 1.6, yBot: .2, yTop: 4.4, ancho: 7.4, cz: -1.6, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Qué te regresa', ['Tres cosas'], L.seg(p, .04, .4));
      // LAS TRES PLACAS DEL GANCHO, AHORA LLENAS. Cada una entra en el segundo de su palabra.
      const et = ['Tiempo', 'Puntos', 'Beneficios'], en = [.38, .50, .62];
      et.forEach((s, i) => {
        const k = L.back(L.seg(p, en[i], en[i] + .16)); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k); L.C.translate(1060 + i * 240, 560); L.C.scale(k, k);
        L.C.fillStyle = MOSTAZA; L.C.beginPath(); L.C.roundRect(-100, -100, 200, 200, 22); L.C.fill();
        L.txt(String(i + 1), 0, -20, { f: L.F.d, w: 800, s: 64, al: 'center', c: ARENA });
        L.txt(s, 0, 48, { w: 700, s: 30, al: 'center', c: ARENA }); L.C.restore();
      });
    } },

  { id: 'permiso', world: 'casa', d: 9, trans: 'cont', sfx: [[.44, 'thud', .55]],
    cap: 'Una tarjeta de crédito no es dinero tuyo guardado. Es un permiso del banco para gastar dinero del banco.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.12, -.2, 0],
        armR: [.5, .3, .9], armL: [.3, -.2, .6], bob: Math.sin(t * 1.6) * .015, smile: .24, brow: .1 });
      encuadra(w, { cx: 1.4, yBot: .4, yTop: 3.6, ancho: 6.4, cz: -1.2, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Qué es', ['Un permiso', 'del banco'], L.seg(p, .40, .9), NEGRO, MOSTAZA, 0);
      // lo que NO es, tachado, a la izquierda de la maqueta
      const kn = L.seg(p, .14, .42);
      if (kn > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, kn * 2);
        L.txt('Dinero tuyo guardado', 1000, 420, { w: 700, s: 42, c: NEGRO, a: .5 });
        L.C.strokeStyle = TERRA; L.C.lineWidth = 7; L.C.lineCap = 'round'; L.C.beginPath();
        L.C.moveTo(990, 408); L.C.lineTo(990 + L.ex(kn) * 440, 400); L.C.stroke(); L.C.restore(); }
      chip(L, 'Gastas dinero del banco', 1000, 560, MOSTAZA, L.seg(p, .48, .76), { s: 40, relleno: true });
    } },

  { id: 'quien_paga', world: 'casa', d: 10, trans: 'cont', sfx: [[.38, 'coins', .5, .3]],
    cap: 'Cuando pagas con ella, el banco le paga a la tienda ese mismo día. Tú no pagaste todavía: le debes al banco.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.2, -.1, 0],
        armR: [.6, .2,1.1], armL: [.3, -.2, .6], bob: Math.sin(t * 1.6) * .015, smile: .22 });
      encuadra(w, { cx: 1.2, yBot: .5, yTop: 3.2, ancho: 6.0, cz: -1.0, tilt: .25 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Quién le paga a quién', ['El banco paga', 'ese mismo día'], L.seg(p, .04, .5), NEGRO, MOSTAZA, 1);
      // las tres piezas: TÚ · BANCO · TIENDA, con la moneda que viaja de banco a tienda
      const caja = (s, x, col, k) => { if (k <= 0) return; L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.C.strokeStyle = col; L.C.lineWidth = 5; L.C.beginPath(); L.C.roundRect(x - 125, 620, 250, 96, 16); L.C.stroke();
        L.txt(s, x, 682, { w: 700, s: 36, al: 'center', c: col }); L.C.restore(); };
      caja('Tú', 1020, NEGRO, L.seg(p, .04, .2));
      caja('Banco', 1310, MUSGO, L.seg(p, .26, .42));
      caja('Tienda', 1600, NEGRO, L.seg(p, .26, .42));
      const viaja = L.eio(L.seg(p, .30, .52));
      if (viaja > 0 && viaja < 1.001) { L.C.save(); L.C.fillStyle = MOSTAZA;
        L.C.beginPath(); L.C.arc(mix(1310, 1600, viaja), 760, 17, 0, 7); L.C.fill(); L.C.restore(); }
      sub(L, 'Banco → tienda: pagado hoy', 600, L.seg(p, .30, .5), MUSGO);
      sub(L, 'Tú → banco: lo debes', 650, L.seg(p, .58, .78), TERRA);
    } },

  { id: 'plazo', world: 'casa', d: 8, trans: 'cont', sfx: [],
    cap: 'Esa deuda no cobra intereses de inmediato. El banco te da un plazo para pagarla, y durante ese plazo no te cobra nada de más. Ahí está todo.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0);
      w.plazo(L.eio(L.seg(p, .30, .72)));         // "el banco te da un plazo"
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.14, -.14, 0],
        armR: [.44, .22, .8], armL: [.28, -.18, .5], bob: Math.sin(t * 1.6) * .015, smile: .28 });
      encuadra(w, { cx: 1.3, yBot: .4, yTop: 3.4, ancho: 6.2, cz: -1.1, tilt: .28 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El plazo', ['Intereses hoy:', 'cero pesos'], L.seg(p, .06, .55), NEGRO, MUSGO, 1);
      cifra(L, '$0', L.seg(p, .20, .5), MUSGO, 'De intereses, durante el plazo', 1340, 480);
    } },

  { id: 'limite', world: 'casa', d: 10, trans: 'cont', sfx: [[.52, 'thud', .7]],
    cap: 'Ese dinero que te presta el banco, a través de tu tarjeta, tiene un techo. Se llama límite de crédito.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(0, 0);
      // EL TECHO: una placa sólida que baja, y bajo ella una pila que CHOCA con ella (ley 1)
      if (!w._techo) {
        const { THREE, rbox, clay2 } = L;
        w._techo = rbox(3.2, .22, 1.6, .05, clay2(NEGRO, .6)); w.scene.add(w._techo);
        w._pila = hazBloques(L, w.scene, 9, MOSTAZA, .5);
      }
      const baja = L.eio(L.seg(p, .34, .66));          // "tiene un techo"
      const yTecho = mix(5.4, 2.6, baja);
      w._techo.visible = baja > .02;
      w._techo.position.set(.2, yTecho, -.6);
      // la pila sube hasta topar: los bloques de más NO aparecen, no atraviesan la placa
      const cuantos = Math.round(L.seg(p, .40, .96) * 9);
      apila(w._pila, cuantos, .2, -.6, .78, yTecho - .14, .5);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [mix(.1, -.3, baja), -.1, 0],
        armR: [mix(.4, 1.5, baja), .24, .7], armL: [.26, -.18, .5], bob: Math.sin(t * 1.6) * .015, smile: .2 });
      encuadra(w, { cx: .6, yBot: .5, yTop: mix(4.2, 3.4, baja), ancho: 6.0, cz: -.4, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El techo', ['Límite', 'de crédito'], L.seg(p, .54, 1), NEGRO, MOSTAZA, 1);
      const k = L.seg(p, .70, .95);
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.txt('Límite promedio en México', COL, 600, { w: 700, s: 32, c: NEGRO, a: .8 });
        [['Clásica', '$42,715'], ['Oro', '$76,899'], ['Platino', '$204,621']].forEach(([a, b], i) => {
          L.txt(a, COL, 666 + i * 54, { s: 34, c: NEGRO });
          L.txt(b, COL + 480, 666 + i * 54, { w: 700, s: 34, c: NEGRO, al: 'right' }); });
        L.C.restore(); }
      fuente(L, 'Banxico · RIB tarjetas de crédito, jun 2025', k);
    } },

  { id: 'compra', world: 'tienda', d: 9, sfx: [[.56, 'vote', .6]],
    cap: 'Pongamos un ejemplo. Compras una lavadora de tres mil pesos el 5 de enero, con la tarjeta.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const paga = L.eio(L.seg(p, .44, .74));        // "con la tarjeta"
      w.inserta('cre', paga);
      w.terminal(paga > .6 ? 'cobra' : 'espera', 3000);
      w.marca(0, 0); w.estampa(0, 0); w.pantallas(0, t, 1); w.mueve(t, q); w.cajera(t, q);
      // LA LAVADORA: una pieza sólida en el pasillo, con su etiqueta de precio
      if (!w._lav) {
        const { THREE, mesh, rbox, clay2 } = L;
        const g = new THREE.Group(); g.position.set(-2.6, 0, 3.0); w.scene.add(g); w._lav = g;
        const cuerpo = rbox(1.5, 1.7, 1.4, .1, clay2('#E8E4D2', .6)); cuerpo.position.y = .85; g.add(cuerpo);
        const puerta = mesh(new THREE.CylinderGeometry(.52, .52, .1, 28), clay2('#9AA7B2', .35));
        puerta.rotation.x = Math.PI / 2; puerta.position.set(0, .92, .72); g.add(puerta);
        const vidrio = mesh(new THREE.CylinderGeometry(.38, .38, .06, 28), clay2('#2E3A44', .25));
        vidrio.rotation.x = Math.PI / 2; vidrio.position.set(0, .92, .78); g.add(vidrio);
        const panel = rbox(1.2, .26, .1, .04, clay2('#C9C4A6', .7)); panel.position.set(0, 1.56, .68); g.add(panel);
      }
      w._lav.rotation.y = .3;
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = mix(.18, .72, paga);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [mix(.12, .44, paga), .04, 0],
        armR: [.9 + paga * .3, .3, 1.4], armL: [.22, -.16, .4], bob: Math.sin(t * 1.8) * .02, smile: .26 });
      encuadra(w, { cx: -.4, yBot: .2, yTop: 2.8, ancho: 7.2, cz: 2.6, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Un ejemplo', ['Una lavadora', 'de $3,000'], L.seg(p, .06, .55), NEGRO, MOSTAZA, 1);
      chip(L, '5 de enero', 1060, 620, MOSTAZA, L.seg(p, .54, .80), { s: 44, relleno: true });
      supuesto(L, 'Ejemplo. Supone fecha de corte el 20 de cada mes.', L.seg(p, .54, .8));
    } },

  { id: 'nosale', world: 'tienda', d: 8, trans: 'cont', sfx: [[.26, 'steps', .5, .5]],
    cap: 'Te la llevas hoy. Y de tu cuenta de banco, hoy, no sale nada.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const sale = L.eio(L.seg(p, .10, .80));
      w.inserta('cre', 0); w.terminal('espera', 0); w.pantallas(0, t, 1); w.mueve(t, q); w.cajera(t, q);
      if (w._lav) { w._lav.visible = true; w._lav.position.set(mix(1.5, 5.2, sale), mix(0, .55, Math.min(1, sale * 4)), mix(3.4, 4.2, sale)); w._lav.scale.setScalar(.62); }
      w.per.position.set(mix(1.08, 4.6, sale), 0, mix(3.32, 4.2, sale)); w.per.rotation.y = mix(.4, 1.5, sale);
      L.pose(w.per, { walk: sale > .02 && sale < .99 ? q * 6.4 : null, amp: .5, lid: Math.max(.14, L.blink(q, 4)),
        head: [.06, .1, 0], armR: [1.3, .3, .5], armL: [1.25, -.3, .5], smile: .4 });
      encuadra(w, { cx: 2.6, yBot: 0, yTop: 3.2, ancho: 8.0, cz: 2.8, tilt: .35 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Hoy', ['Te la llevas', 'hoy'], L.seg(p, .04, .45), NEGRO, MOSTAZA, 1);
      cifra(L, '−$0', L.seg(p, .48, .78), MUSGO, 'De tu cuenta, hoy', 1340, 440);
    } },

  { id: 'corte', world: 'casa', d: 11, sfx: [[.52, 'pop', .6]],
    cap: 'El banco cierra la cuenta del mes en una fecha: la fecha de corte. Digamos, el 20 de enero.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto
      w.calendario(L.eio(L.seg(p, .06, .44)), 0);     // el calendario con la fecha de CORTE marcada
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.3, 0],
        armR: [1.2, .34, .5], armL: [.28, -.18, .5], bob: Math.sin(t * 1.6) * .015, smile: .26 });
      encuadra(w, { cx: 1.0, yBot: 1.4, yTop: 4.6, ancho: 6.0, cz: -2.2, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'La primera fecha', ['Fecha', 'de corte'], L.seg(p, .18, .62), NEGRO, MOSTAZA, 1);
      chip(L, '20 de enero', COL, 600, MOSTAZA, L.seg(p, .50, .78), { s: 44, relleno: true });
      sub(L, 'Lo que compraste entra en este corte.', 690, L.seg(p, .68, .92));
      supuesto(L, 'Ejemplo. Supone fecha de corte el 20 de cada mes.');
    } },

  { id: 'limite_pago', world: 'casa', d: 12, trans: 'cont', sfx: [[.30, 'ticks', .5, .4], [.70, 'pop', .6]],
    cap: 'Después del corte te da unos días más para pagar lo del mes. Ese último día tiene nombre: es la fecha límite de pago. Digamos, el 9 de febrero.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto
      w.calendario(1, L.eio(L.seg(p, .24, .74)));     // kPago: aparece la FECHA LÍMITE DE PAGO
      w.plazo(L.eio(L.seg(p, .30, .80)));             // y el puente entre las dos fechas
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.3, 0],
        armR: [1.25, .36, .5], armL: [.28, -.18, .5], bob: Math.sin(t * 1.6) * .015, smile: .24 });
      encuadra(w, { cx: 1.0, yBot: 1.2, yTop: 4.8, ancho: 6.6, cz: -2.2, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'La segunda fecha', ['Fecha límite', 'de pago'], L.seg(p, .20, .66), NEGRO, TERRA, 1);
      chip(L, '9 de febrero', COL, 606, TERRA, L.seg(p, .62, .86), { s: 44, relleno: true });
      sub(L, 'El último día para pagar sin intereses.', 696, L.seg(p, .74, .96));
      supuesto(L, 'Ejemplo. Supone fecha de corte el 20 de cada mes.');
    } },

  { id: 'dias', world: 'casa', d: 10, trans: 'cont', sfx: [[.28, 'ticks', .55, .3]],
    cap: 'Del 5 de enero al 9 de febrero son 35 días usando tres mil pesos que todavía no salen de tu cuenta.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(1, 1);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.08, -.24, 0],
        armR: [1.0, .3, .6], armL: [.28, -.18, .5], bob: Math.sin(t * 1.6) * .015, smile: .34 });
      encuadra(w, { cx: 1.0, yBot: 1.2, yTop: 4.8, ancho: 6.6, cz: -2.2, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El resultado', ['35 días'], L.seg(p, .06, .45), NEGRO, MOSTAZA, 0);
      cifra(L, '35 días', L.seg(p, .22, .52), NEGRO, 'Del 5 de enero al 9 de febrero', 1340, 430);
      chip(L, '$3,000 todavía en tu cuenta', COL, 640, MUSGO, L.seg(p, .50, .78), { s: 38, relleno: true });
      supuesto(L, 'Ejemplo. 31 − 5 = 26 días de enero, más 9 de febrero.');
    } },

  { id: 'totalera', world: 'casa', d: 11, trans: 'cont', sfx: [[.56, 'rise', .5]],
    cap: 'Si el 9 de febrero pagas los tres mil completos, no pagas un solo peso de intereses. Así lo hace el 57.9%.',
    update(w, lt, t, L) {
      const q = L.on2(t);
      // SIN ANFITRIÓN: esta escena lleva dona y leyenda, y el 10 dic el personaje se las comió.
      w.sienta(); w.vapor(t); w.ventana(1, t); w.chocolate(0, 0); if (w.pant) w.pant.visible = false; if (w.ciclo) w.ciclo.visible = false; if (w.linea) w.linea.visible = false;   // el panel lateral del short no va: la info la lleva la columna de texto w.calendario(1, 1);
      L.pose(w.per, { walk: null, lid: 1, head: [0, 1.4, 0], armR: [.2, .1, .3], armL: [.2, -.1, .3], smile: 0 });
      w.per.position.x = -40;                      // fuera de cuadro, no "invisible": sigue siendo sólido
      encuadra(w, { cx: 1.4, yBot: 1.4, yTop: 4.4, ancho: 5.6, cz: -2.2, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Si pagas el total', ['Intereses:', 'cero pesos'], L.seg(p, .06, .5), NEGRO, MUSGO, 1);
      // la DONA, en la mitad derecha, sin nada encima
      const k = L.eio(L.seg(p, .50, .86));
      if (k > 0) {
        const cx = 1340, cy = 520, R = 190, r0 = 112;
        const arco = (a0, a1, col) => { L.C.beginPath(); L.C.arc(cx, cy, R, a0, a1); L.C.arc(cx, cy, r0, a1, a0, true); L.C.closePath(); L.C.fillStyle = col; L.C.fill(); };
        const fin = -Math.PI / 2 + k * 2 * Math.PI * .579;
        arco(-Math.PI / 2, fin, MUSGO);
        if (k > .99) arco(fin, -Math.PI / 2 + 2 * Math.PI, TERRA);
        L.txt('57.9%', cx, cy + 16, { f: L.F.d, w: 800, s: 62, al: 'center', c: NEGRO });
        L.txt('Paga el total cada mes', cx, cy + R + 56, { s: 30, al: 'center', c: MUSGO });
        if (k > .99) L.txt('42.1% no lo paga', cx, cy + R + 100, { s: 30, al: 'center', c: TERRA });
      }
      fuente(L, 'Banxico · RIB tarjetas de crédito, jun 2025', L.seg(p, .5, .8));
    } },

  { id: 'anualidad', world: 'auditorio', d: 10, sfx: [[.30, 'pop', .5]],
    cap: 'Ahora el costo. Casi todas cobran una anualidad: un cobro fijo al año por tener la tarjeta.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.26 });
      w.tres.forEach(b => { b.visible = false; }); w.cat.visible = false; w.balanza.visible = false;
      w.bloques.forEach(b => { b.visible = false; });
      encuadra(w, { cx: 0, yBot: w.yTarima, yTop: w.yTarima + 7.4, ancho: 13.0, cz: -4.2, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El costo · 1 de 3', ['Anualidad'], L.seg(p, .10, .5));
      sub(L, 'Cobro fijo, una vez al año,', 470, L.seg(p, .34, .62));
      sub(L, 'por tener la tarjeta.', 512, L.seg(p, .38, .66));
      cifra(L, '$567', L.seg(p, .62, .9), TERRA, 'Promedio al año en México', 1300, 480);
      fuente(L, 'Banxico · RIB tarjetas de crédito, jun 2025', L.seg(p, .62, .9));
    } },

  { id: 'anual_tipos', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.22, 'pop', .5], [.40, 'pop', .5], [.58, 'pop', .5]],
    cap: 'No es la misma para todas: 415 pesos una clásica, 525 una oro, mil 646 una platino.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.9, armR: [1.3, .5, .4] });
      encuadra(w, { cx: 0, yBot: w.yTarima + .4, yTop: w.yTarima + 8.0, ancho: 13.4, cz: -5.0, tilt: .8 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'No es la misma', ['Según el nivel', 'de la tarjeta'], L.seg(p, .04, .5));
      // COLUMNAS VERTICALES con los dos ejes (regla del 20 nov: comparar = columnas, no barras)
      const base = 880, x0 = 1020, an = 150, hueco = 95, max = 1646, alto = 420;
      L.C.save(); L.C.strokeStyle = NEGRO; L.C.lineWidth = 3; L.C.globalAlpha = .5;
      L.C.beginPath(); L.C.moveTo(x0 - 40, base - alto - 30); L.C.lineTo(x0 - 40, base); L.C.lineTo(x0 + 3 * (an + hueco), base); L.C.stroke();
      L.C.restore();
      [['Clásica', 415, .22], ['Oro', 525, .40], ['Platino', 1646, .58]].forEach(([n, v, at], i) => {
        const k = L.eio(L.seg(p, at, at + .16)); if (k <= 0) return;
        const h = alto * (v / max) * k, x = x0 + i * (an + hueco);
        L.C.save(); L.C.fillStyle = TERRA; L.C.fillRect(x, base - h, an, h);
        L.txt(MONTO(v), x + an / 2, base - h - 20, { w: 700, s: 34, al: 'center', c: TERRA });
        L.txt(n, x + an / 2, base + 42, { s: 30, al: 'center', c: NEGRO }); L.C.restore();
      });
      fuente(L, 'Banxico · RIB tarjetas de crédito, jun 2025', L.seg(p, .22, .5));
    } },

  { id: 'sobre_que', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.34, 'thud', .6]],
    cap: 'Y si el 9 de febrero no pagas los tres mil completos, lo que te queda debiendo empieza a generar intereses.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.5, brow: -.2, smile: .1 });
      // la pila de $3,000 se PARTE: un bloque se va, dos se quedan. Piezas sólidas, separadas.
      const parte = L.eio(L.seg(p, .30, .66));
      const lado = .5, alto = lado * .62;
      w.bloques.forEach((b, i) => {
        if (i >= 3) { b.visible = false; return; }
        b.visible = true;
        if (i === 0) { b.position.set(w.xMesa + mix(0, 2.4, parte), w.yMesa + alto / 2 + mix(2 * alto, 0, parte), w.zMesa); }
        else b.position.set(w.xMesa, w.yMesa + alto / 2 + (i - 1) * alto, w.zMesa);
        b.material.color.set(i === 0 ? MUSGO : TERRA);
      });
      encuadra(w, { cx: 1.4, yBot: w.yMesa - .4, yTop: w.yMesa + 2.6, ancho: 7.4, cz: w.zMesa + 1.4, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Si no pagas el total', ['Lo que quedas', 'debiendo'], L.seg(p, .10, .56), NEGRO, TERRA, 1);
      sub(L, 'Pagaste $1,000 de $3,000', 600, L.seg(p, .26, .5));
      chip(L, 'Te quedan debiendo $2,000', COL, 700, TERRA, L.seg(p, .40, .66), { s: 38, relleno: true });
      sub(L, 'Sobre esos $2,000 corren los intereses.', 780, L.seg(p, .66, .9), TERRA);
      supuesto(L, 'Ejemplo. Mismo supuesto de la compra de $3,000.');
    } },

  { id: 'tasa', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.34, 'pop', .5], [.52, 'pop', .5]],
    cap: 'La tasa de interés es el porcentaje al año que el banco te cobra sobre ese dinero que le quedaste debiendo. Sobre los dos mil, no sobre los tres mil.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.3 });
      const lado = .5, alto = lado * .62;
      w.bloques.forEach((b, i) => { if (i >= 2) { b.visible = false; return; }
        b.visible = true; b.material.color.set(TERRA);
        b.position.set(w.xMesa, w.yMesa + alto / 2 + i * alto, w.zMesa); });
      encuadra(w, { cx: 0, yBot: w.yTarima + .4, yTop: w.yTarima + 7.6, ancho: 13.2, cz: -4.6, tilt: .85 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El costo · 2 de 3', ['Tasa', 'de interés'], L.seg(p, .04, .46));
      // la fórmula, en tres piezas que encajan
      const pieza = (s, x, k, col) => { if (k <= 0) return; L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.C.strokeStyle = col; L.C.lineWidth = 5; L.C.beginPath(); L.C.roundRect(x, 500, 300, 100, 14); L.C.stroke();
        L.txt(s, x + 150, 560, { w: 700, s: 30, al: 'center', c: col }); L.C.restore(); };
      pieza('Lo que debes', 980, L.seg(p, .34, .5), TERRA);
      pieza('× tasa al año', 1300, L.seg(p, .46, .62), NEGRO);
      pieza('= pagas de más', 1620 - 300, L.seg(p, .58, .74), NEGRO);
      sub(L, 'Sobre los $2,000, no sobre los $3,000.', 660, L.seg(p, .70, .94), TERRA);
    } },

  { id: 'tasa_num', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.42, 'fall', .55]],
    cap: 'En las tarjetas clásicas de México, esa tasa promedio es de 52.7% al año.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q);
      // SIN ANFITRIÓN: lleva cifra grande y leyenda. Se queda fuera de cuadro, no desaparece.
      L.pose(w.per, { walk: null, lid: 1, head: [0, 1.4, 0], smile: 0 });
      w.per.position.set(-40, w.yTarima, w.zMesa);
      const lado = .5, alto = lado * .62;
      const sube = L.eio(L.seg(p, .34, .86));
      w.bloques.forEach((b, i) => { if (i >= 2) { b.visible = false; return; }
        b.visible = true; b.material.color.set(TERRA);
        b.position.set(w.xMesa, w.yMesa + alto / 2 + i * alto, w.zMesa);
        b.scale.y = 1 + (i === 1 ? sube * .9 : 0); });
      encuadra(w, { cx: w.xMesa, yBot: w.yMesa - .3, yTop: w.yMesa + 2.4, ancho: 6.0, cz: w.zMesa + 1.6, tilt: .25 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'La tasa, en número', ['52.7% al año'], L.seg(p, .20, .6), NEGRO, TERRA, 0);
      cifra(L, '52.7%', L.seg(p, .34, .62), TERRA, 'Tasa efectiva promedio · clásicas · al año', 1290, 470);
      fuente(L, 'Banxico · RIB tarjetas de crédito, jun 2025', L.seg(p, .34, .62));
    } },

  { id: 'faltan', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.46, 'thud', .5], [.64, 'thud', .5]],
    cap: 'Pero la tasa no es el costo completo. Falta la anualidad, y faltan las comisiones.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.6, armR: [1.2, .5, .5] });
      w.bloques.forEach(b => { b.visible = false; b.scale.y = 1; });
      // TRES bloques del mismo tamaño, SEPARADOS. Ninguno encima de otro (ley 1).
      const en = [.04, .46, .64];
      w.tres.forEach((b, i) => {
        const k = L.back(L.seg(p, en[i], en[i] + .18));
        b.visible = k > .02;
        b.position.set(w.xMesa - 1.3 + i * 1.3, w.yMesa + .27, w.zMesa);
        b.scale.setScalar(Math.max(.001, k));
      });
      encuadra(w, { cx: w.xMesa, yBot: w.yMesa - .3, yTop: w.yMesa + 1.6, ancho: 6.4, cz: w.zMesa + 1.6, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El costo · 3 de 3', ['La tasa no es', 'todo el costo'], L.seg(p, .10, .56), NEGRO, TERRA, 1);
      const et = ['Tasa de interés', 'Anualidad', 'Comisiones'], en = [.04, .46, .64];
      et.forEach((s, i) => { const k = L.seg(p, en[i] + .08, en[i] + .22); if (k <= 0) return;
        L.txt(s, 1000 + i * 250, 760, { w: 700, s: 28, al: 'center', c: TERRA, a: Math.min(1, k * 2) }); });
    } },

  { id: 'cat', world: 'auditorio', d: 11, trans: 'cont', sfx: [[.34, 'thud', .5], [.42, 'thud', .5], [.52, 'rise', .6]],
    cap: 'Las tres juntas tienen un nombre: el costo anual total de la tarjeta, en un solo porcentaje. Es la tasa, más la anualidad, más las comisiones, sumadas.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.5 });
      // los tres bloques SE DESLIZAN hasta TOCARSE y forman la barra del CAT. Se tocan, no se funden.
      const junta = L.eio(L.seg(p, .22, .52)), gira = L.eio(L.seg(p, .54, .78));
      w.tres.forEach((b, i) => {
        b.visible = gira < .5;
        b.position.set(w.xMesa + mix(-1.3 + i * 1.3, (i - 1) * 1.18, junta), w.yMesa + .27, w.zMesa);
        b.scale.setScalar(1);
      });
      w.cat.visible = gira > .45;
      w.cat.position.set(w.xMesa, w.yMesa + .3, w.zMesa);
      w.cat.scale.set(1, 1, mix(.4, 1, gira));
      encuadra(w, { cx: w.xMesa, yBot: w.yMesa - .3, yTop: w.yMesa + 1.6, ancho: 6.4, cz: w.zMesa + 1.6, tilt: .2 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Las tres juntas', ['Costo anual', 'total'], L.seg(p, .10, .56), NEGRO, MOSTAZA, 1);
      const k = L.seg(p, .26, .5);
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.txt('Tasa + Anualidad + Comisiones', 1300, 440, { w: 700, s: 40, al: 'center', c: TERRA });
        L.C.restore(); }
      chip(L, 'CAT · Costo Anual Total', 1060, 560, MOSTAZA, L.seg(p, .56, .8), { s: 42, relleno: true });
      sub(L, 'Un número para comparar tarjetas entre sí.', 660, L.seg(p, .72, .94));
      fuente(L, 'Definición: CONDUSEF · Comparativo de costos: Banxico', L.seg(p, .26, .5));
    } },

  { id: 'cat_lee', world: 'auditorio', d: 8, trans: 'cont', sfx: [[.40, 'pop', .5]],
    cap: 'Entre más bajo el CAT, más barata la tarjeta. Es el número con el que se comparan.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.4 });
      w.tres.forEach(b => { b.visible = false; }); w.cat.visible = false;
      // LA BALANZA: el plato del CAT bajo baja de verdad. Es geometría, no rótulo.
      const inclina = L.eio(L.seg(p, .22, .62));
      w.balanza.visible = true;
      w.balanza.userData.brazo.rotation.z = inclina * .26;
      w.platos[0].position.y = 1.2 - inclina * .38;
      w.platos[1].position.y = 1.2 + inclina * .38;
      encuadra(w, { cx: w.xMesa, yBot: w.yMesa - .2, yTop: w.yMesa + 2.6, ancho: 5.6, cz: w.zMesa + 1.6, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Cómo se lee', ['Entre más bajo,', 'más barata'], L.seg(p, .06, .52), NEGRO, MUSGO, 1);
      chip(L, 'CAT bajo → barata', COL, 640, MUSGO, L.seg(p, .26, .5), { s: 36, relleno: true });
      chip(L, 'CAT alto → cara', COL, 730, TERRA, L.seg(p, .40, .64), { s: 36, relleno: true });
    } },

  // ------------------------------------------------- ACTO 2 · QUÉ TE DA · camino y sala
  { id: 'msi', world: 'camino', d: 11, sfx: [[.34, 'steps', .6, .5]],
    cap: 'Lo primero que te da es tiempo. Y a meses sin intereses, ese tiempo se estira.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.cielo(t, 1, 1); w.trafico(t, 1);
      w.construye(L.eio(L.seg(p, .20, .62)));          // aparecen los escalones, uno por mes
      const u = L.eio(L.seg(p, .34, .98)) * 3.2;       // sube los primeros escalones
      w.sube(u);
      L.pose(w.per, { walk: q * 6.2, amp: .52, lid: Math.max(.12, L.blink(q, 1)), head: [.04, -.1, 0], smile: .34 });
      const pos = w.per.position;
      encuadra(w, { cx: pos.x + 2.6, yBot: Math.max(0, pos.y - 1.4), yTop: pos.y + ALTO_PERSONA + 2.2, ancho: 12.0, cz: pos.z + 2.6, tilt: .6 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Qué te da · 1 de 3', ['Tiempo'], L.seg(p, .06, .46), NEGRO, MOSTAZA, 0);
      sub(L, 'A meses sin intereses, se estira.', 470, L.seg(p, .42, .7));
      // los 12 escalones rotulados, para que "doce meses" se VEA
      const k = L.seg(p, .50, .9);
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        for (let i = 0; i < 12; i++) L.txt(String(i + 1), 1000 + i * 66, 880, { w: 700, s: 26, al: 'center', c: i < Math.round(k * 12) ? MOSTAZA : NEGRO, a: i < Math.round(k * 12) ? 1 : .3 });
        L.txt('12 meses', 1363, 940, { s: 30, al: 'center', c: NEGRO }); L.C.restore(); }
    } },

  { id: 'doce', world: 'camino', d: 9, trans: 'cont', sfx: [[.30, 'coins', .55, .4]],
    cap: 'Esos tres mil pesos se vuelven doce pagos de 250, sin un peso de interés encima.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.cielo(t, 1, 1); w.trafico(t, 1); w.construye(1);
      w.sube(mix(3.2, 7.5, L.eio(L.seg(p, .10, .9))));
      L.pose(w.per, { walk: q * 6.2, amp: .52, lid: Math.max(.12, L.blink(q, 1)), head: [.04, -.08, 0], smile: .36 });
      const pos = w.per.position;
      encuadra(w, { cx: pos.x + 1.4, yBot: 0, yTop: pos.y + ALTO_PERSONA + 2.6, ancho: 14.0, cz: pos.z + 3.0, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El mismo ejemplo', ['12 pagos', 'de $250'], L.seg(p, .06, .5), NEGRO, MOSTAZA, 1);
      cifra(L, '12 × $250 = $3,000', L.seg(p, .20, .5), NEGRO, null, 1320, 430);
      chip(L, 'Intereses: $0', COL, 640, MUSGO, L.seg(p, .48, .74), { s: 40, relleno: true });
      supuesto(L, 'Ejemplo. Supone 12 meses sin intereses sobre $3,000. 3,000 ÷ 12 = 250.');
    } },

  { id: 'repartido', world: 'camino', d: 8, trans: 'cont', sfx: [],
    cap: 'A meses sin intereses no pagas de más: pagas lo mismo, repartido.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.cielo(t, 1, 1); w.trafico(t, 1); w.construye(1); w.sube(7.5);
      L.pose(w.per, { walk: null, lid: Math.max(.12, L.blink(q, 1)), head: [.06, -.2, 0],
        armR: [.9, .35, .7], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .32 });
      const pos = w.per.position;
      encuadra(w, { cx: pos.x + 1.0, yBot: 0, yTop: pos.y + ALTO_PERSONA + 1.8, ancho: 12.0, cz: pos.z + 2.8, tilt: .8 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Lo mismo, repartido', ['No pagas', 'de más'], L.seg(p, .06, .52), NEGRO, MUSGO, 1);
      // dos pilas DE LA MISMA ALTURA: la prueba visual de la frase
      const k = L.eio(L.seg(p, .36, .78));
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        const base = 840, alto = 300;
        L.C.fillStyle = NEGRO; L.C.fillRect(1080, base - alto * k, 170, alto * k);
        for (let i = 0; i < 12; i++) { const h = alto / 12 - 4;
          if (i < Math.round(k * 12)) L.C.fillRect(1420, base - (i + 1) * (alto / 12) + 2, 170, h); }
        L.txt('De contado', 1165, base + 44, { s: 28, al: 'center', c: NEGRO });
        L.txt('$3,000', 1165, base - alto - 20, { w: 700, s: 32, al: 'center', c: NEGRO });
        L.txt('A 12 meses', 1505, base + 44, { s: 28, al: 'center', c: NEGRO });
        L.txt('$3,000', 1505, base - alto - 20, { w: 700, s: 32, al: 'center', c: NEGRO }); L.C.restore(); }
    } },

  { id: 'puntos', world: 'sala', d: 10, sfx: [[.30, 'coins', .55, .45]],
    cap: 'Lo segundo son puntos. Despensa, gasolina, café: cada compra te suma recompensas.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.pantallas(1, 0); w.servicio(0, t, q); w.rotulos(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 3)), head: [.1, -.16, 0],
        armR: [.5, .24, .9], armL: [.28, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .34 });
      encuadra(w, { cx: -.4, yBot: .4, yTop: 5.0, ancho: 9.0, cz: -1.2, tilt: .5 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Qué te da · 2 de 3', ['Puntos'], L.seg(p, .06, .46), NEGRO, MOSTAZA, 0);
      sub(L, 'Por lo que ya compras.', 470, L.seg(p, .34, .6));
      const et = ['Despensa', 'Gasolina', 'Café'], en = [.30, .42, .52];
      et.forEach((s, i) => { const k = L.back(L.seg(p, en[i], en[i] + .14)); if (k <= 0) return;
        chip(L, s, COL, 580 + i * 86, MOSTAZA, k, { s: 36, relleno: true }); });
      // el contador: 0 → 3 fichas. CUALITATIVO: no hay dato verificado de puntos por peso.
      const n = Math.min(3, Math.floor(L.seg(p, .30, .72) * 3.99));
      if (n > 0) { L.C.save();
        for (let i = 0; i < n; i++) { L.C.fillStyle = MOSTAZA; L.C.beginPath(); L.C.arc(1300 + i * 92, 520, 34, 0, 7); L.C.fill(); }
        L.txt('Recompensas', 1392, 610, { s: 28, al: 'center', c: NEGRO }); L.C.restore(); }
    } },

  { id: 'canje', world: 'sala', d: 9, trans: 'cont', sfx: [[.26, 'rise', .5]],
    cap: 'Y esos puntos se canjean por vuelos, por ropa, o por un concierto.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.pantallas(1, 0); w.servicio(0, t, q); w.rotulos(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 3)), head: [.08, -.2, 0],
        armR: [.9, .3, .8], armL: [.28, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .4 });
      encuadra(w, { cx: -.8, yBot: .5, yTop: 4.2, ancho: 7.6, cz: -.8, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El canje', ['Vuelos, ropa,', 'conciertos'], L.seg(p, .06, .55), NEGRO, MOSTAZA, 1);
      const et = ['Pase de abordar', 'Una playera', 'Un boleto'], en = [.24, .38, .50];
      et.forEach((s, i) => { const k = L.back(L.seg(p, en[i], en[i] + .16)); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k); L.C.translate(1080 + i * 230, 560); L.C.scale(k, k);
        L.C.strokeStyle = MOSTAZA; L.C.lineWidth = 5; L.C.beginPath(); L.C.roundRect(-96, -70, 192, 140, 14); L.C.stroke();
        L.txt(s, 0, 110, { s: 26, al: 'center', c: NEGRO }); L.C.restore(); });
    } },

  { id: 'beneficios', world: 'sala', d: 9, trans: 'cont', sfx: [],
    cap: 'Y lo tercero son los beneficios: seguros de viaje, descuentos en restaurantes y tiendas, y salas de aeropuerto. Dependen del nivel de la tarjeta, no de todas.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.pantallas(1, 1); w.servicio(L.eio(L.seg(p, .20, .6)), t, q); w.rotulos(0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 3)), head: [.06, -.1, 0],
        armR: [.34, .2, .5], armL: [.26, -.16, .4], bob: Math.sin(t * 1.6) * .015, smile: .36 });
      encuadra(w, { cx: 0, yBot: .2, yTop: 5.6, ancho: 10.0, cz: -1.6, tilt: .55 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Qué te da · 3 de 3', ['Beneficios'], L.seg(p, .06, .46), NEGRO, MOSTAZA, 0);
      const et = ['Seguros de viaje', 'Descuentos en restaurantes y tiendas', 'Salas de aeropuerto'];
      const en = [.26, .38, .50];
      et.forEach((s, i) => { const k = L.seg(p, en[i], en[i] + .14); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.txt('·', COL, 540 + i * 62, { w: 800, s: 36, c: MOSTAZA });
        L.txt(s, COL + 28, 540 + i * 62, { s: 32, c: NEGRO }); L.C.restore(); });
      sub(L, 'Solo en ciertos niveles de tarjeta.', 760, L.seg(p, .66, .9), NEGRO);
    } },

  // ------------------------------------------------- ACTO 3 · LAS TARJETAS DE MÉXICO · auditorio
  { id: 'pregunta', world: 'auditorio', d: 9, sfx: [[.14, 'rise', .5]],
    cap: 'Ahora piénsalo tú: ¿tu tarjeta te da más de lo que te cuesta? Déjamelo en los comentarios.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q);
      w.tres.forEach(b => { b.visible = false; }); w.cat.visible = false; w.balanza.visible = false;
      w.bloques.forEach(b => { b.visible = false; b.scale.y = 1; });
      // CAMINA hasta el centro de la tarima. La línea del borde manda: nunca la cruza.
      const entra = L.eio(L.seg(p, .04, .50));
      w.per.position.set(mix(-6.4, -2.2, entra), w.yTarima, w.zMesa - .2);
      w.per.rotation.y = mix(1.3, .1, entra);
      L.pose(w.per, { walk: entra < .97 ? q * 6.0 : null, amp: .48, lid: Math.max(.14, L.blink(q, 3)),
        head: [.06, mix(.1, -.1, entra), 0], armR: [.4, .22, .7], armL: [.26, -.18, .5],
        bob: Math.sin(t * 1.7) * .02, smile: .34 });
      encuadra(w, { cx: 0, yBot: w.yTarima - .2, yTop: w.yTarima + 8.2, ancho: 13.8, cz: -4.6, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Tu turno', ['Piénsalo tú'], L.seg(p, .04, .42));
      // la pregunta va PROYECTADA en la pantalla de atrás, no flotando: es parte del mundo
      const k = L.seg(p, .26, .6);
      if (k > 0) { L.C.save(); L.C.globalAlpha = Math.min(1, k * 2);
        L.txt('¿Tu tarjeta te da más', 1250, 420, { f: L.F.d, w: 800, s: 50, al: 'center', c: NEGRO });
        L.txt('de lo que te cuesta?', 1250, 484, { f: L.F.d, w: 800, s: 50, al: 'center', c: NEGRO }); L.C.restore(); }
      chip(L, 'Te leo en los comentarios', COL, 640, MOSTAZA, L.seg(p, .62, .88), { s: 38, relleno: true });
    } },

  { id: 'clasicas', world: 'auditorio', d: 12, trans: 'cont', sfx: [[.38, 'pop', .45], [.46, 'pop', .45], [.54, 'pop', .45], [.62, 'pop', .45]],
    cap: 'Estas son tarjetas clásicas que se venden hoy en México, con su anualidad y su costo anual total.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.8, armR: [1.25, .55, .4] });
      w.per.position.set(-5.4, w.yTarima, w.zMesa - .2);     // a un lado, SIN tapar la pantalla
      encuadra(w, { cx: .8, yBot: w.yTarima + 1.0, yTop: w.yTarima + 8.4, ancho: 14.4, cz: -6.2, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Clásicas', ['Lo que cobran', 'hoy en México'], L.seg(p, .04, .5));
      tabla(L, ['Tarjeta', 'Anualidad', 'CAT'], [
        { v: ['Walmart · INVEX', '$0', '31.2%'], c: MUSGO, w: 700 },
        { v: ['Inbursa Clásica', '$390', '83.5%'] },
        { v: ['Azul · BBVA', '$748', '98.6%'] },
        { v: ['Clásica · Banorte', '$720', '108.0%'] },
      ], [.38, .46, .54, .62].map(a => L.seg(p, a, a + .10)), 780, 300);
      fuente(L, 'Banxico · Comparativo de costos de tarjetas de crédito · datos a junio de 2026', L.seg(p, .1, .3));
    } },

  { id: 'rango', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.26, 'rise', .5], [.52, 'rise', .6]],
    cap: 'La más barata de la tabla cuesta 31.2% al año. La más cara que encontré, 217.1%.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.8, armR: [1.35, .6, .4] });
      w.per.position.set(-5.4, w.yTarima, w.zMesa - .2);
      encuadra(w, { cx: .8, yBot: w.yTarima + 1.0, yTop: w.yTarima + 8.4, ancho: 14.4, cz: -6.2, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'El rango', ['De 31.2%', 'a 217.1%'], L.seg(p, .04, .5), NEGRO, TERRA, 1);
      // DOS COLUMNAS VERTICALES con ejes. La de la derecha se SALE y tiene que doblarse: el gesto es el dato.
      const base = 880, alto = 460, max = 217.1;
      L.C.save(); L.C.strokeStyle = NEGRO; L.C.lineWidth = 3; L.C.globalAlpha = .5;
      L.C.beginPath(); L.C.moveTo(960, base - alto - 40); L.C.lineTo(960, base); L.C.lineTo(1760, base); L.C.stroke(); L.C.restore();
      const col = (x, v, nom, k, c) => { if (k <= 0) return; const h = alto * (v / max) * k;
        L.C.save(); L.C.fillStyle = c; L.C.fillRect(x, base - h, 190, h);
        L.txt(v.toFixed(1) + '%', x + 95, base - h - 22, { w: 700, s: 38, al: 'center', c });
        L.txt(nom, x + 95, base + 44, { s: 28, al: 'center', c: NEGRO }); L.C.restore(); };
      col(1030, 31.2, 'Walmart · INVEX', L.eio(L.seg(p, .26, .46)), MUSGO);
      col(1400, 217.1, 'Plata', L.eio(L.seg(p, .52, .76)), TERRA);
      chip(L, 'Siete veces más cara', COL, 700, TERRA, L.seg(p, .78, .96), { s: 40, relleno: true });
      fuente(L, 'Banxico · Comparativo de costos · datos a junio de 2026 · 217.1 ÷ 31.2 = 6.96', L.seg(p, .26, .5));
    } },

  { id: 'oro', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.14, 'whoosh', .4]],
    cap: 'En las oro, el rango va de 40.2% a 95.5%.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.8, armR: [1.2, .5, .4] });
      w.per.position.set(-5.4, w.yTarima, w.zMesa - .2);
      encuadra(w, { cx: .8, yBot: w.yTarima + 1.0, yTop: w.yTarima + 8.4, ancho: 14.4, cz: -6.2, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Oro', ['De 40.2%', 'a 95.5%'], L.seg(p, .04, .5));
      // la tabla anterior SALE por la izquierda y esta ENTRA por la derecha: no se encima una sobre otra
      const dx = (1 - L.eio(L.seg(p, .02, .22))) * 900;
      L.C.save(); L.C.translate(dx, 0);
      tabla(L, ['Tarjeta', 'Anualidad', 'CAT'], [
        { v: ['Win · Banregio', '$0', '40.2%'], c: MUSGO, w: 700 },
        { v: ['Óptima · Inbursa', '$650', '48.4%'] },
        { v: ['Oro · BBVA', '$1,151', '66.8%'] },
        { v: ['LikeU · Santander', '$0', '88.9%'] },
        { v: ['Por Ti · Banorte', '$1,150', '95.5%'], c: TERRA },
      ], [.16, .24, .32, .40, .48].map(a => L.seg(p, a, a + .10)), 780, 280);
      L.C.restore();
      fuente(L, 'Banxico · Comparativo de costos · datos a junio de 2026', L.seg(p, .1, .3));
    } },

  { id: 'platino', world: 'auditorio', d: 9, trans: 'cont', sfx: [[.10, 'whoosh', .4]],
    cap: 'Y en las platino, que cobran la anualidad más alta, el costo anual total es de los más bajos.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.8, armR: [1.2, .5, .4] });
      w.per.position.set(-5.4, w.yTarima, w.zMesa - .2);
      encuadra(w, { cx: .8, yBot: w.yTarima + 1.0, yTop: w.yTarima + 8.4, ancho: 14.4, cz: -6.2, tilt: .4 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Platino', ['Anualidad alta,', 'CAT bajo'], L.seg(p, .04, .5), NEGRO, MUSGO, 1);
      const dx = (1 - L.eio(L.seg(p, .02, .20))) * 900;
      L.C.save(); L.C.translate(dx, 0);
      tabla(L, ['Tarjeta', 'Anualidad', 'CAT'], [
        { v: ['Infinite · BBVA', '$6,247', '31.6%'] },
        { v: ['Black · American Express', '$2,500', '31.9%'] },
        { v: ['Platinum · Banregio', '$0', '34.2%'], c: MUSGO, w: 700 },
      ], [.14, .24, .34].map(a => L.seg(p, a, a + .12)), 780, 320);
      L.C.restore();
      fuente(L, 'Banxico · Comparativo de costos · datos a junio de 2026', L.seg(p, .1, .3));
    } },

  { id: 'trampa', world: 'auditorio', d: 10, trans: 'cont', sfx: [[.56, 'fall', .6]],
    cap: 'Por eso sin anualidad no quiere decir sin costo. Hay tarjetas de cero pesos al año con un costo anual total de 217%. Lo que se compara es el CAT, no la anualidad.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.vive(t, q); w.habla(t, q, { gira: -.3, brow: -.15, smile: .12 });
      w.per.position.set(-2.6, w.yTarima, w.zMesa - .2);
      // DOS TARJETAS sólidas sobre la mesa; sobre la de "$0" crece una columna terracota
      if (!w._tarj) {
        const { rbox, clay2 } = L;
        w._tarj = [MOSTAZA, MOSTAZA].map((c, i) => { const b = rbox(1.1, .06, .7, .06, clay2(c, .5));
          b.position.set(w.xMesa - .8 + i * 1.6, w.yMesa + .04, w.zMesa); w.scene.add(b); return b; });
        w._col = rbox(.6, 1, .5, .04, clay2(TERRA, .7)); w._col.visible = false; w.scene.add(w._col);
      }
      const crece = L.eio(L.seg(p, .56, .92));
      w._col.visible = crece > .02;
      w._col.scale.y = Math.max(.001, crece * 2.2);
      w._col.position.set(w.xMesa - .8, w.yMesa + .08 + crece * 1.1, w.zMesa);
      encuadra(w, { cx: w.xMesa, yBot: w.yMesa - .2, yTop: w.yMesa + 2.8, ancho: 6.0, cz: w.zMesa + 1.6, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'La lectura', ['Sin anualidad', 'no es sin costo'], L.seg(p, .04, .5), NEGRO, TERRA, 1);
      chip(L, 'Anualidad $0', COL, 620, NEGRO, L.seg(p, .40, .62), { s: 40 });
      chip(L, 'CAT 217.1%', COL, 712, TERRA, L.seg(p, .56, .78), { s: 40, relleno: true });
      sub(L, 'La misma tarjeta.', 790, L.seg(p, .70, .9), TERRA);
      fuente(L, 'Banxico · Comparativo de costos · datos a junio de 2026', L.seg(p, .4, .6));
    } },

  // ------------------------------------------------- ACTO 4 · QUÉ HACER Y QUÉ NO · calle
  { id: 'parte3_abre', world: 'calle', d: 7, sfx: [[.08, 'wave', .5]],
    cap: 'Cerramos con lo práctico: qué hacer y qué no hacer con tu tarjeta.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q); w.canjea([0, 0, 0]);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.1, 0],
        armR: [.4, .22, .7], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .34 });
      encuadra(w, { cx: -4.6, yBot: 0, yTop: 5.8, ancho: 15.0, cz: -.6, tilt: 1.1 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      head(L, 'Parte 3', ['Qué hacer', 'y qué no'], L.seg(p, .06, .55), NEGRO, MOSTAZA, 1);
      panel(L, [], [], [], []);
    } },

  { id: 'si1', world: 'calle', d: 8, trans: 'cont', sfx: [[.40, 'pop', .55]],
    cap: 'Uno: paga el total antes de la fecha límite. Ahí los intereses son cero.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.08, -.16, 0],
        armR: [.9, .3, .8], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .36 });
      encuadra(w, { cx: -3.4, yBot: 0, yTop: 5.0, ancho: 12.0, cz: -.2, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      panel(L, ['Paga el total antes de la fecha límite'], [], [L.seg(p, .22, .5)], []);
      chip(L, 'Intereses: $0', 1060, 640, MUSGO, L.seg(p, .62, .86), { s: 40, relleno: true });
      sub(L, 'En el ejemplo: el 9 de febrero.', 980, L.seg(p, .5, .8), NEGRO);
    } },

  { id: 'si2', world: 'calle', d: 7, trans: 'cont', sfx: [[.38, 'pop', .55]],
    cap: 'Dos: no uses más de la tercera parte de tu límite.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.2, 0],
        armR: [1.0, .34, .7], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .3 });
      encuadra(w, { cx: -3.4, yBot: 0, yTop: 5.0, ancho: 12.0, cz: -.2, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      panel(L, ['Paga el total antes de la fecha límite', 'Usa menos de la tercera parte de tu límite'],
        [], [1, L.seg(p, .28, .58)], []);
      // el MEDIDOR: la barra llega a un tercio y el hueco de arriba se ve
      const k = L.eio(L.seg(p, .44, .8));
      if (k > 0) { L.C.save(); const x = 1060, base = 880, alto = 330;
        L.C.strokeStyle = NEGRO; L.C.lineWidth = 5; L.C.strokeRect(x, base - alto, 150, alto);
        L.C.fillStyle = MOSTAZA; L.C.fillRect(x + 6, base - (alto / 3) * k + (alto / 3) * (1 - k) * 0 - 6 + 6, 138, (alto / 3) * k);
        L.C.fillStyle = MOSTAZA; L.C.fillRect(x + 6, base - 6 - (alto / 3) * k, 138, (alto / 3) * k);
        L.txt('$10,000', x + 230, base - 40, { w: 700, s: 32, c: MOSTAZA });
        L.txt('de $30,000', x + 230, base - alto + 30, { s: 30, c: NEGRO, a: .8 }); L.C.restore(); }
      supuesto(L, 'Ejemplo. Supone un límite de $30,000. 10,000 ÷ 30,000 = la tercera parte.', k);
    } },

  { id: 'si3', world: 'calle', d: 7, trans: 'cont', sfx: [[.36, 'pop', .55]],
    cap: 'Tres: compra justo después de tu fecha de corte. Ahí ganas los días más.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.14, 0],
        armR: [.8, .3, .9], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .34 });
      encuadra(w, { cx: -3.4, yBot: 0, yTop: 5.0, ancho: 12.0, cz: -.2, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      panel(L, ['Paga el total antes de la fecha límite', 'Usa menos de la tercera parte de tu límite',
        'Compra justo después de tu fecha de corte'], [], [1, 1, L.seg(p, .26, .56)], []);
      // los DOS PUENTES, uno sobre otro y separados: el del día 21 es más largo que el del día 5
      const k = L.eio(L.seg(p, .46, .84));
      if (k > 0) { L.C.save(); const x = 1060, y = 680;
        L.C.strokeStyle = NEGRO; L.C.lineWidth = 6; L.C.globalAlpha = .45;
        L.C.beginPath(); L.C.moveTo(x, y); L.C.lineTo(x + 300 * k, y); L.C.stroke();
        L.txt('Compra el 5: 35 días', x, y - 24, { s: 28, c: NEGRO, a: .7 });
        L.C.globalAlpha = 1; L.C.strokeStyle = MOSTAZA;
        L.C.beginPath(); L.C.moveTo(x, y + 100); L.C.lineTo(x + 440 * k, y + 100); L.C.stroke();
        L.txt('Compra el 21: 50 días', x, y + 76, { w: 700, s: 28, c: MOSTAZA }); L.C.restore(); }
      supuesto(L, 'Ejemplo. Supone corte el 20 y fecha límite 20 días después.', k);
    } },

  { id: 'no', world: 'calle', d: 7, trans: 'cont', sfx: [[.22, 'thud', .6], [.60, 'thud', .6]],
    cap: 'Y lo que no: no pagues solo el mínimo, y no saques efectivo de tu tarjeta de crédito.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.08, -.18, 0],
        armR: [.6, .26, .8], armL: [.28, -.2, .6], bob: Math.sin(t * 1.7) * .02, smile: .1, brow: -.2 });
      encuadra(w, { cx: -3.4, yBot: 0, yTop: 5.0, ancho: 12.0, cz: -.2, tilt: .9 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      panel(L, ['Paga el total antes de la fecha límite', 'Usa menos de la tercera parte de tu límite',
        'Compra justo después de tu fecha de corte'],
        ['Pagar solo el mínimo', 'Sacar efectivo con la tarjeta'],
        [1, 1, 1], [L.seg(p, .16, .42), L.seg(p, .56, .80)]);
      sub(L, 'El efectivo cobra intereses desde el primer día.', 880, L.seg(p, .70, .94), TERRA);
      fuente(L, 'CONDUSEF · Banxico', L.seg(p, .7, .9));
    } },

  { id: 'digital', world: 'calle', d: 7, trans: 'cont', sfx: [[.34, 'pop', .5]],
    cap: 'Y para comprar en línea, usa la tarjeta digital de tu app, con número que cambia.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      // el TELÉFONO en la mano: maqueta propia, nunca una captura de app real (regla 5)
      const saca = L.back(L.seg(p, .12, .44));
      w.celular('puntos', 0, saca);        // en `calle`, celular() es la función que lo saca y pinta la pantalla
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.22, -.08, 0],
        armR: [1.35 * saca + .2, .22, .5], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .32 });
      encuadra(w, { cx: -2.4, yBot: .8, yTop: 3.6, ancho: 6.6, cz: 1.2, tilt: .3 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      panel(L, ['Paga el total antes de la fecha límite', 'Usa menos de la tercera parte de tu límite',
        'Compra justo después de tu fecha de corte', 'Tarjeta digital para comprar en línea'],
        ['Pagar solo el mínimo', 'Sacar efectivo con la tarjeta'],
        [1, 1, 1, L.seg(p, .24, .54)], [1, 1]);
      sub(L, 'El número cambia en cada compra.', 880, L.seg(p, .56, .84), NEGRO);
    } },

  { id: 'resumen', world: 'calle', d: 5, trans: 'cont', sfx: [],
    cap: 'Usada así, una tarjeta de crédito no te cuesta: te paga. Usada mal, es el crédito más caro que vas a tener.',
    update(w, lt, t, L) {
      const q = L.on2(t);
      w.mueve(t, q);
      w.celular('puntos', 0, 0);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.06, -.06, 0],
        armR: [.34, .2, .5], armL: [.26, -.16, .4], bob: Math.sin(t * 1.6) * .015, smile: .34 });
      encuadra(w, { cx: -4.2, yBot: 0, yTop: 5.4, ancho: 14.0, cz: -.4, tilt: 1.0 });
    },
    overlay(lt, t, L) {
      panel(L, ['Paga el total antes de la fecha límite', 'Usa menos de la tercera parte de tu límite',
        'Compra justo después de tu fecha de corte', 'Tarjeta digital para comprar en línea'],
        ['Pagar solo el mínimo', 'Sacar efectivo con la tarjeta'], [1, 1, 1, 1], [1, 1]);
    } },

  { id: 'cierre', world: 'calle', d: 4, trans: 'cont', sfx: [[.10, 'rise', .5]],
    cap: 'Nos vemos el próximo domingo.',
    update(w, lt, t, L) {
      const q = L.on2(t), p = P(lt, this);
      w.mueve(t, q);
      const va = L.eio(L.seg(p, .10, .95));
      w.per.position.z = mix(w.per.position.z, w.per.position.z - 6, 0);
      L.pose(w.per, { walk: q * 5.4, amp: .44, lid: Math.max(.14, L.blink(q, 2)), head: [0, .04, 0], smile: .38 });
      encuadra(w, { cx: -4.2, yBot: 0, yTop: 5.6, ancho: 14.5, cz: mix(-.4, -3.2, va), tilt: 1.0 });
    },
    overlay(lt, t, L) {
      const p = P(lt, this);
      L.txt('Contenido educativo. No es asesoría financiera.', COL, 950, { s: 26, c: NEGRO, a: .72 });
      fuente(L, 'Banxico · CONDUSEF');
      const k = L.seg(p, .10, .5);
      if (k > 0) L.txt('Nos vemos el próximo domingo', 960, 520, { f: L.F.d, w: 800, s: 54, al: 'center', c: NEGRO, a: Math.min(1, k * 2), borde: ARENA });
    } },
];

export default {
  id: '2026-12-13-tarjetas-largo',
  title: 'Cómo usar una tarjeta de crédito en México',
  tail: 1.0,
  worlds, scenes,
};
