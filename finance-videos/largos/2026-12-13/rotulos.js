// ════════════════════════════════════════════════════════════════════════════════════════════════
// LA CAPA DE ROTULACIÓN · largo del 13 dic 2026
//
// Existe por tres notas de JP del 13 dic que el QC mecánico confirmó con números:
//   · "las letras negras no se ven"                  → 119 errores de contraste en la maqueta v1
//   · "los primeros 5 dígitos tienen de fondo el mar
//      y los otros la pared; siempre tiene que estar
//      en un mismo fondo"                            → 60 errores de número partido en dos fondos
//   · "si vas a explicar algo, explícalo en pizarrones
//      ... y eso hay que hacerlo ley"                → 62 errores de texto fuera del pizarrón
//
// La ley, hecha código: TODO rótulo se escribe en una de dos zonas, nunca suelto sobre la maqueta.
//   1. Si el mundo de la escena tiene pizarrón (`w.lienzo`), el rótulo va DENTRO del pizarrón,
//      medido antes de dibujarse, así que no se puede salir.
//   2. Si no lo tiene (la tienda, la montaña rusa, el mercado, el cajero), el rótulo va sobre una
//      PLACA arena opaca en la columna izquierda. Un solo fondo, por construcción.
// En las dos, todo texto lleva contorno.
//
// Cada `overlay` abre con `zona(L, w, s)` y a partir de ahí escribe con las mismas funciones,
// sin saber en cuál de las dos está. Esa es la idea: que la regla no dependa de que yo me acuerde.
// ════════════════════════════════════════════════════════════════════════════════════════════════
import { pizarron } from './mundos.js';

export const NEGRO = '#0A0A0A', ARENA = '#EBE6BA', MOSTAZA = '#C7A317',
             MUSGO = '#5E6B3A', TERRA = '#A8503A';
export const COL = 90, COLW = 560;

// ── la zona activa del cuadro. La fija cada overlay en su primera línea.
let Z = null;           // null = columna izquierda sobre placa · objeto = pizarrón del mundo
let LREF = null;

export function zona(L, w, { piz = null } = {}) {
  LREF = L;
  const usar = piz == null ? !!w.lienzo : piz;
  Z = (usar && w.lienzo) ? pizarron(L, w, { pad: 54 }) : null;
  return Z;
}
export function enPizarron() { return !!Z; }

// ── LA PLACA: el respaldo opaco de la columna izquierda. Sin ella, un número largo cruza el mar y
// la pared y queda partido en dos, que es justo lo que JP señaló.
export function placa(L, y0, y1, k = 1, { x = COL - 36, an = COLW + 76 } = {}) {
  if (k <= 0 || Z) return;                      // en el pizarrón la placa es el pizarrón mismo
  const C = L.C;
  C.save(); C.globalAlpha *= Math.min(1, k * 2.2);
  C.beginPath(); C.roundRect(x, y0, an, y1 - y0, 22);
  C.fillStyle = 'rgba(235,230,186,.93)'; C.fill();
  C.lineWidth = 3; C.strokeStyle = 'rgba(10,10,10,.14)'; C.stroke();
  C.restore();
}

// ── coordenadas: dónde empieza a escribir la zona activa
const X = () => Z ? Z.x0 : COL;
const ANCHO = () => Z ? Z.an : COLW;

// ── el antetítulo
export function kicker(L, s, y, k, ink = NEGRO) {
  if (k <= 0 || !s) return;
  const C = L.C, x = X();
  C.save(); C.globalAlpha *= k; C.fillStyle = ink; C.fillRect(x, y - 11, 46 * L.ex(k), 3);
  L.txt(s.toUpperCase(), x + 64, y, { s: 28, ls: 4, c: ink, borde: ARENA });
  C.restore();
}

// ── el titular, en una o varias líneas. Se mide: si no cabe a lo ancho de la zona, encoge.
export function head(L, kick, lineas, k, ink = NEGRO, acento = MOSTAZA, acentoEn = -1, y0 = 376) {
  if (k <= 0) return;
  const yTop = (Z ? Z.y0 : y0 - 76) - 10, yBot = (Z ? Z.y0 : y0) + lineas.length * 76 + 16;
  placa(L, yTop, yBot, k);
  if (kick) kicker(L, kick, Z ? Z.y0 - 18 : 300, L.seg(k, 0, .4), ink);
  // en el pizarrón el bloque se centra: si no, el titular queda arriba y la pizarra parece vacía
  const base = Z ? Z.y0 + Math.max(54, (Z.al - lineas.length * 76) / 2) : y0;
  lineas.forEach((ln, i) => {
    const kk = L.seg(k, .15 + i * .12, .55 + i * .12);
    if (kk <= 0) return;
    let s = 62;
    L.C.save(); L.C.font = `800 ${s}px ${L.F.d}`;
    while (L.C.measureText(ln).width > ANCHO() && s > 24) { s *= Math.min(.94, ANCHO() / L.C.measureText(ln).width); L.C.font = `800 ${s | 0}px ${L.F.d}`; }
    L.C.restore();
    L.rise(ln, X(), base + i * 76, kk,
      { f: L.F.d, w: 800, s: Math.round(s), c: i === acentoEn ? acento : ink, borde: i === acentoEn ? NEGRO : ARENA });
  });
}

// ── un renglón de apoyo
export function sub(L, s, y, k, col = NEGRO, size = 34) {
  if (k <= 0) return;
  const yy = Z ? (Z.y0 + (y - 376) * .82 + 120) : y;
  placa(L, yy - size - 12, yy + 18, k);
  L.txt(s, X(), yy, { s: size, c: col, a: Math.min(1, k * 2), borde: col === NEGRO ? ARENA : NEGRO });
}

// ── LA CIFRA GRANDE. Antes iba suelta sobre la maqueta a x=1300: ahí es donde se partía entre dos
// fondos y donde caía encima del protagonista. Ahora siempre lleva su propio disco arena detrás.
export function cifra(L, s, k, col = NEGRO, pie = null, x = null, y = null) {
  if (k <= 0) return;
  const C = L.C;
  const cx = x != null ? x : (Z ? (Z.x0 + Z.x1) / 2 : COL + COLW / 2);
  const cy = y != null ? y : (Z ? Z.y0 + Z.al * .58 : 620);
  let size = 128;
  C.save(); C.font = `800 ${size}px ${L.F.d}`;
  const lim = (Z ? Z.an : COLW + 40);
  while (C.measureText(s).width > lim && size > 40) { size *= Math.min(.94, lim / C.measureText(s).width); C.font = `800 ${size | 0}px ${L.F.d}`; }
  const an = C.measureText(s).width; C.restore();
  const sc = 1 + (1 - L.ex(Math.min(1, k * 2))) * .18;
  C.save(); C.globalAlpha *= Math.min(1, k * 2.4); C.translate(cx, cy); C.scale(sc, sc);
  // el respaldo: un solo fondo bajo la cifra, siempre
  C.beginPath(); C.roundRect(-an / 2 - 34, -size * .86, an + 68, size * 1.12 + (pie ? 72 : 22), 20);
  C.fillStyle = 'rgba(235,230,186,.94)'; C.fill();
  L.txt(s, 0, 0, { f: L.F.d, w: 800, s: Math.round(size), c: col, al: 'center', borde: NEGRO });
  if (pie) L.txt(pie, 0, 52, { s: 28, c: NEGRO, al: 'center', a: .82, borde: ARENA });
  C.restore();
}

// ── la pastilla
export function chip(L, s, x, y, col, k, { s: size = 40, relleno = false } = {}) {
  if (k <= 0) return;
  const C = L.C, o = { w: 700, s: size }, an = L.tw(s, o) + 52;
  C.save(); C.globalAlpha *= Math.min(1, k * 2); C.translate(x, y); C.scale(L.back(k), L.back(k));
  C.beginPath(); C.roundRect(0, -size - 12, an, size + 32, (size + 32) / 2);
  C.fillStyle = relleno ? col : 'rgba(235,230,186,.92)'; C.fill();
  if (!relleno) { C.strokeStyle = col; C.lineWidth = 4; C.stroke(); }
  L.txt(s, 26, -4, { ...o, c: relleno ? ARENA : col, borde: relleno ? NEGRO : ARENA });
  C.restore();
}

// ── LA TABLA comparativa. Vive siempre dentro del pizarrón: si la escena no tiene uno, no se dibuja
// y el QC lo canta. Las columnas se reparten sobre el ancho medido, así que no pueden salirse.
export function tabla(L, headers, filas, ks, { y = null } = {}) {
  if (!Z) { L.txt('(la tabla va en un pizarrón)', COL, 400, { s: 28, c: TERRA, borde: ARENA }); return; }
  const C = L.C;
  const an = Z.an, w0 = an * .50, wr = (an - w0) / Math.max(1, headers.length - 1);
  const y0 = y != null ? y : Z.y0 + 40;
  const col = j => j === 0 ? Z.x0 : Z.x0 + w0 + wr * j - 16;
  const fila = (vals, yy, c, peso, size) => vals.forEach((v, j) =>
    L.txt(String(v), col(j), yy, { s: size, w: peso, c, al: j === 0 ? 'left' : 'right', borde: ARENA }));
  // el cuerpo se elige para que las filas quepan en el alto del pizarrón
  const size = Math.max(22, Math.min(38, (Z.al - 110) / (filas.length + 1.6) * .62));
  const paso = size * 1.68;
  C.save();
  fila(headers, y0, NEGRO, 700, size);
  C.globalAlpha = .35; C.fillStyle = NEGRO; C.fillRect(Z.x0, y0 + 16, an, 3); C.globalAlpha = 1;
  filas.forEach((f, i) => {
    const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
    C.globalAlpha = Math.min(1, k * 2.5);
    fila(f.v, y0 + 58 + i * paso + (1 - L.ex(k)) * 16, f.c || NEGRO, f.w || 500, size);
  });
  C.restore();
}

// ── el panel de ✓ y ✕. Ya no es una lista: en el mercado y en el cajero cada renglón es UN objeto
// que entra en la maqueta (JP: "hazlo como la escena en la que aparecía un avión, un boleto y una
// camisa, pero en escenas totalmente distintas"). Aquí queda solo el rótulo de ese objeto.
export function consejo(L, w, s, signo, k, { nota = null } = {}) {
  if (k <= 0) return;
  const C = L.C, col = signo === '✓' ? MUSGO : TERRA;
  const y0 = 300;
  C.save(); C.globalAlpha *= Math.min(1, k * 2.2);
  let size = 52;
  C.font = `800 ${size}px ${L.F.d}`;
  while (C.measureText(s).width > COLW && size > 26) { size *= Math.min(.93, COLW / C.measureText(s).width); C.font = `800 ${size | 0}px ${L.F.d}`; }
  const an = C.measureText(s).width;
  C.beginPath(); C.roundRect(COL - 36, y0 - size - 34, an + 150, size + (nota ? 104 : 62), 22);
  C.fillStyle = 'rgba(235,230,186,.94)'; C.fill();
  L.txt(signo, COL, y0, { f: L.F.d, w: 800, s: Math.round(size), c: col, borde: NEGRO });
  L.txt(s, COL + size * 1.35, y0, { f: L.F.d, w: 800, s: Math.round(size), c: NEGRO, borde: ARENA });
  if (nota) L.txt(nota, COL, y0 + size * .92, { s: 30, c: NEGRO, a: .84, borde: ARENA });
  C.restore();
}

// ── la firma de pantalla y el supuesto, siempre abajo y siempre legibles
export function fuente(L, t, k = 1) {
  if (k <= 0 || !t) return;
  L.txt('Fuente: ' + t, COL, 1022, { s: 24, c: NEGRO, a: .72 * k, borde: ARENA });
}
export function supuesto(L, s, k = 1) {
  if (k <= 0) return;
  L.txt(s, COL, 980, { s: 24, c: NEGRO, a: .78 * k, borde: ARENA });
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// LAS GRÁFICAS · todas dentro del pizarrón, recortadas a su marco
// JP: "el pie chart que dice 57.9%, toda esa información, ponla en el pizarrón... y eso hay que
// hacerlo ley. El único lugar donde puede aplicar a hacer como charts es como en la escena de
// SpaceX donde están los carritos" (de ahí la montaña rusa, que es el mundo mismo).
// ════════════════════════════════════════════════════════════════════════════════════════════════

// ── LA DONA del 57.9% que paga todo cada mes
export function dona(L, k, { pct = 57.9, leyenda = ['Paga todo cada mes', 'Deja saldo'] } = {}) {
  if (!Z || k <= 0) return;
  Z.dentro(P => {
    const C = L.C, r = Math.min(P.al * .32, P.an * .20);
    const cx = P.x0 + P.an * .26, cy = P.y0 + P.al * .56;
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * (pct / 100) * L.ex(Math.min(1, k * 1.4));
    C.save(); C.globalAlpha *= Math.min(1, k * 2);
    C.beginPath(); C.arc(cx, cy, r, 0, Math.PI * 2); C.lineWidth = r * .46;
    C.strokeStyle = 'rgba(10,10,10,.16)'; C.stroke();
    C.beginPath(); C.arc(cx, cy, r, a0, a1); C.lineWidth = r * .46; C.strokeStyle = MUSGO;
    C.lineCap = 'butt'; C.stroke();
    L.txt(pct.toFixed(1) + '%', cx, cy + r * .2, { f: L.F.d, w: 800, s: Math.round(r * .52), al: 'center', c: NEGRO, borde: ARENA });
    const lx = cx + r * 1.5;
    leyenda.forEach((s, i) => {
      C.fillStyle = i === 0 ? MUSGO : 'rgba(10,10,10,.22)';
      C.fillRect(lx, P.y0 + P.al * .42 + i * 58 - 22, 30, 30);
      L.txt(s, lx + 46, P.y0 + P.al * .42 + i * 58, { s: 30, c: NEGRO, borde: ARENA });
    });
    C.restore();
  });
}

// ── LAS COLUMNAS verticales, con su eje X y su eje Y (regla del 20 nov: nunca barras horizontales)
export function columnas(L, datos, ks, { unidad = '', max = null } = {}) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C;
    const yBase = P.y0 + P.al * .80, alto = P.al * .58;
    const an = P.an / (datos.length * 1.75), paso = P.an / datos.length;
    const tope = max != null ? max : Math.max(...datos.map(d => d.v)) * 1.12;
    C.save();
    // ejes
    C.strokeStyle = 'rgba(10,10,10,.45)'; C.lineWidth = 3;
    C.beginPath(); C.moveTo(P.x0, yBase); C.lineTo(P.x0 + P.an, yBase); C.stroke();
    C.beginPath(); C.moveTo(P.x0, yBase - alto); C.lineTo(P.x0, yBase); C.stroke();
    datos.forEach((d, i) => {
      const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
      const h = alto * (d.v / tope) * L.ex(Math.min(1, k * 1.3));
      const x = P.x0 + paso * i + (paso - an) / 2;
      C.globalAlpha = Math.min(1, k * 2);
      C.fillStyle = d.c || MOSTAZA;
      C.beginPath(); C.roundRect(x, yBase - h, an, h, 8); C.fill();
      C.lineWidth = 3; C.strokeStyle = NEGRO; C.stroke();
      // el valor, siempre ENCIMA de su columna y dentro del pizarrón
      const et = (d.t != null ? d.t : d.v + unidad);
      L.txt(et, x + an / 2, Math.max(P.y0 + 34, yBase - h - 16), { f: L.F.d, w: 800, s: 32, al: 'center', c: NEGRO, borde: ARENA });
      L.txt(d.n, x + an / 2, yBase + 40, { s: 28, al: 'center', c: NEGRO, borde: ARENA });
    });
    C.restore();
  });
}

// ── EL CALENDARIO del ciclo: compra, corte y fecha límite. Es el ejemplo de la lavadora, en lámina.
export function calendario(L, { compra = 0, corte = 0, limite = 0, dias = null } = {}) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C, y = P.y0 + P.al * .52, x0 = P.x0 + 20, x1 = P.x0 + P.an - 20;
    C.save();
    C.strokeStyle = NEGRO; C.lineWidth = 5; C.lineCap = 'round';
    C.beginPath(); C.moveTo(x0, y); C.lineTo(x1, y); C.stroke();
    const hito = (u, et, fe, k, col) => {
      if (k <= 0) return;
      const x = x0 + (x1 - x0) * u;
      C.globalAlpha = Math.min(1, k * 2);
      C.fillStyle = col; C.beginPath(); C.arc(x, y, 17 * L.back(k), 0, Math.PI * 2); C.fill();
      C.lineWidth = 4; C.strokeStyle = NEGRO; C.stroke();
      L.txt(et, x, y - 52, { f: L.F.d, w: 800, s: 32, al: 'center', c: col, borde: NEGRO });
      L.txt(fe, x, y + 56, { s: 28, al: 'center', c: NEGRO, borde: ARENA });
      C.globalAlpha = 1;
    };
    hito(.06, 'Compras', '5 de enero', compra, MOSTAZA);
    hito(.52, 'Corte', '20 de enero', corte, NEGRO);
    hito(.96, 'Fecha límite', '9 de febrero', limite, MUSGO);
    if (dias > 0) {
      C.globalAlpha = Math.min(1, dias * 2);
      C.setLineDash([12, 10]); C.strokeStyle = MOSTAZA; C.lineWidth = 4;
      C.beginPath(); C.moveTo(x0 + (x1 - x0) * .06, y - 92); C.lineTo(x0 + (x1 - x0) * .96, y - 92); C.stroke();
      C.setLineDash([]);
      L.txt('35 días', (x0 + x1) / 2, y - 108, { f: L.F.d, w: 800, s: 38, al: 'center', c: MOSTAZA, borde: NEGRO });
    }
    C.restore();
  });
}

// ── LA FÓRMULA del CAT: tasa + anualidad + comisiones. Tres piezas que se suman en una.
export function formula(L, ks) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C;
    const piezas = [['Tasa de interés', MOSTAZA], ['Anualidad', TERRA], ['Comisiones', TERRA]];
    const y = P.y0 + P.al * .40, an = P.an * .26, alto = 96;
    C.save();
    piezas.forEach(([s, col], i) => {
      const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
      const x = P.x0 + i * (an + P.an * .08);
      C.globalAlpha = Math.min(1, k * 2);
      C.beginPath(); C.roundRect(x, y - alto / 2, an, alto, 16);
      C.fillStyle = 'rgba(235,230,186,.96)'; C.fill(); C.lineWidth = 5; C.strokeStyle = col; C.stroke();
      L.txt(s, x + an / 2, y + 12, { w: 700, s: 30, al: 'center', c: NEGRO, borde: ARENA });
      if (i < 2) L.txt('+', x + an + P.an * .04, y + 16, { f: L.F.d, w: 800, s: 54, al: 'center', c: NEGRO, borde: ARENA });
      C.globalAlpha = 1;
    });
    const kt = ks[3] == null ? 0 : ks[3];
    if (kt > 0) {
      C.globalAlpha = Math.min(1, kt * 2);
      L.txt('= CAT', P.x0 + P.an / 2, y + alto * 1.5, { f: L.F.d, w: 800, s: 72, al: 'center', c: NEGRO, borde: ARENA });
      L.txt('Costo anual total', P.x0 + P.an / 2, y + alto * 1.5 + 44, { s: 30, al: 'center', c: NEGRO, a: .85, borde: ARENA });
    }
    C.restore();
  });
}

// ── LA BALANZA.  JP: "no se ve mal, pero hazla mucho más bonita, más profesional, añádele más
// detalles". Ahora lleva columna, fiel, brazo, dos cadenas por plato, platos con labrado y una
// aguja que oscila hasta quedarse donde manda el peso.
export function balanza(L, k, { izq = 'Lo que te da', der = 'Lo que te cuesta', inclina = 0 } = {}) {
  if (!Z || k <= 0) return;
  Z.dentro(P => {
    const C = L.C;
    const cx = P.x0 + P.an / 2, cy = P.y0 + P.al * .34, brazo = Math.min(P.an * .34, 300);
    const ang = inclina * .22;
    C.save(); C.globalAlpha *= Math.min(1, k * 2);
    // la base y la columna
    C.fillStyle = '#6E5338';
    C.beginPath(); C.roundRect(cx - 74, cy + P.al * .34, 148, 26, 10); C.fill();
    C.beginPath(); C.roundRect(cx - 52, cy + P.al * .30, 104, 20, 8); C.fill();
    C.beginPath(); C.roundRect(cx - 13, cy, 26, P.al * .32, 8); C.fill();
    C.lineWidth = 3; C.strokeStyle = NEGRO; C.stroke();
    // el fiel y la aguja
    C.save(); C.translate(cx, cy); C.rotate(ang);
    C.fillStyle = '#8E6A44';
    C.beginPath(); C.roundRect(-brazo, -9, brazo * 2, 18, 9); C.fill();
    C.lineWidth = 3; C.strokeStyle = NEGRO; C.stroke();
    // el remate labrado del centro
    C.beginPath(); C.arc(0, 0, 22, 0, Math.PI * 2); C.fillStyle = MOSTAZA; C.fill(); C.stroke();
    C.beginPath(); C.arc(0, 0, 9, 0, Math.PI * 2); C.fillStyle = '#6E5338'; C.fill();
    // los dos platos, cada uno colgando de dos cadenas
    [[-1, izq, MUSGO], [1, der, TERRA]].forEach(([sx, et, col]) => {
      const x = sx * brazo, caida = 86;
      C.strokeStyle = 'rgba(10,10,10,.65)'; C.lineWidth = 3;
      [-34, 34].forEach(dx => { C.beginPath(); C.moveTo(x, 6); C.lineTo(x + dx, caida); C.stroke(); });
      C.save(); C.translate(x, caida); C.rotate(-ang);
      C.beginPath(); C.ellipse(0, 0, 60, 15, 0, 0, Math.PI * 2);
      C.fillStyle = col; C.fill(); C.lineWidth = 4; C.strokeStyle = NEGRO; C.stroke();
      C.beginPath(); C.ellipse(0, -5, 44, 9, 0, 0, Math.PI * 2);
      C.strokeStyle = 'rgba(10,10,10,.35)'; C.lineWidth = 2; C.stroke();
      L.txt(et, 0, 62, { w: 700, s: 30, al: 'center', c: NEGRO, borde: ARENA });
      C.restore();
    });
    C.restore();
    C.restore();
  });
}
