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
// ════════════════════════════════════════════════════════════════════════════════════════════════
// SEGUNDA LEY, DEL 14 DIC 2026 · LAS BANDAS
// JP encontró NUEVE solapes dentro del pizarrón en una sola pasada. La causa era una línea:
// `head()` centraba el bloque en la pizarra y `cifra()` se ponía en y0 + al*0.58, así que el
// título y el dato caían SIEMPRE en la misma franja. No era mala suerte: era inevitable.
// Desde hoy el pizarrón tiene cuatro bandas (`P.banda()` en mundos.js) y cada función escribe en
// la suya. En la banda `cuerpo` entra UNA sola cosa. Y cada elemento registra su caja para que el
// QC compruebe que nada se encima con nada (comprobación nº12).
// ════════════════════════════════════════════════════════════════════════════════════════════════
import { pizarron, GIS } from './mundos.js';

export const NEGRO = '#0A0A0A', ARENA = '#EBE6BA', MOSTAZA = '#C7A317',
             MUSGO = '#5E6B3A', TERRA = '#A8503A';
// COL ESTABA 6 PX DENTRO DEL MARGEN SEGURO y por eso el QC cantaba "se sale del cuadro 6 px por
// la izquierda" en CUARENTA rótulos distintos: el margen del 5% de un lienzo de 1920 cae en x 96 y
// la columna arrancaba en 90. No es que se saliera del cuadro —se veía— pero sí de la zona que
// cualquier reproductor puede recortar, y cuarenta errores iguales tapaban los que sí importaban.
export const COL = 102, COLW = 560;

// Sobre el pizarrón se escribe con gis (claro sobre verde); fuera, con tinta sobre placa arena.
// `tinta(col)` traduce un color de la paleta al gis que le corresponde, para que el significado
// del color sea el mismo en los dos sitios: mostaza = el dato, terracota = lo que cuesta,
// musgo = lo que te devuelve.
const GISDE = { [NEGRO]: GIS.blanco, [ARENA]: GIS.blanco, [MOSTAZA]: GIS.mostaza,
                [MUSGO]: GIS.musgo, [TERRA]: GIS.terracota };
const tinta = (col) => Z ? (GISDE[col] || GIS.blanco) : col;

// LA FAMILIA CLARA, para el texto que va SIN PLACA. Cuando JP quitó el cuadro de fondo de títulos y
// subtítulos (14 dic 2026) se quedaron con la tinta pensada PARA esa placa: negro, y acentos que yo
// mismo había oscurecido ese mismo día (#37411F, #6E2C1F) justamente porque el fondo arena era claro.
// Sin placa el fondo es el mundo, que en este video va del mar a medianoche a una pared encalada, y
// el QC lo midió: "Pagas repartido." 2.0:1, "y las comisiones" 2.2:1, "el próximo domingo" 2.8:1.
// Un texto oscuro no puede ganar esa pelea en los dos lados. Uno CLARO con contorno NEGRO grueso sí:
// el relleno lo despega de lo oscuro y el contorno de lo claro, que es la convención del subtítulo de
// cine. Y son los mismos colores de la misma paleta —la versión en gis—, así que el significado no
// cambia: mostaza = el dato, terracota = lo que cuesta, musgo = lo que te devuelve.
const CLARODE = { [NEGRO.toLowerCase()]: ARENA, [ARENA.toLowerCase()]: ARENA,
                  [MOSTAZA.toLowerCase()]: GIS.mostaza, [MUSGO.toLowerCase()]: GIS.musgo,
                  [TERRA.toLowerCase()]: GIS.terracota,
                  '#37411f': GIS.musgo, '#6e2c1f': GIS.terracota };
const claro = (col) => CLARODE[String(col).toLowerCase()] || col;
const BW = .19;                 // grosor del contorno de un título sin placa (lib.js: txt → o.bw)

// ── la zona activa del cuadro. La fija cada overlay en su primera línea.
let Z = null;           // null = columna izquierda sobre placa · objeto = pizarrón del mundo
let LREF = null;

export function zona(L, w, { piz = null } = {}) {
  LREF = L;
  // No basta con que el mundo TENGA pizarrón: tiene que estar EN EL CUADRO. `camAula` deja dicho
  // en `__enPizarron` si el plano lo enfoca, y hasta el 14 dic 2026 esto lo ignoraba: en los
  // planos `ponente`, `publico` y `general` el título y la gráfica se pintaban igual, en
  // coordenadas de un pizarrón que estaba fuera de cuadro o a espaldas de la cámara, y la escena
  // se quedaba sin un solo rótulo. Con el flag, esas escenas caen a la placa, que sí se ve.
  const usar = piz == null ? (!!w.lienzo && w.__enPizarron !== false) : piz;
  // pad 62: con 54 la columna del pizarrón nacía 1 px fuera del margen seguro del 5%
  Z = (usar && w.lienzo) ? pizarron(L, w, { pad: 62 }) : null;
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
  C.fillStyle = 'rgba(235,230,186,.985)'; C.fill();   // .93 dejaba ver los carteles de la montaña rusa por detrás
  C.lineWidth = 3; C.strokeStyle = 'rgba(10,10,10,.14)'; C.stroke();
  C.restore();
}

// ── coordenadas: dónde empieza a escribir la zona activa
const X = () => Z ? Z.x0 : COL;
const ANCHO = () => Z ? Z.an : COLW;

// ── el antetítulo
export function kicker(L, s, y, k, ink = NEGRO) {
  if (k <= 0 || !s) return;
  const C = L.C;
  // en el pizarrón vive en SU banda, no donde lo mande quien llama
  const B = Z ? Z.banda('kicker') : null;
  const x = B ? B.x0 : X(), yy = B ? B.y1 - 10 : y;
  // EL KICKER NO VA CLARO. Lo pasé a la familia clara junto con el título y en el cuadro 236 salió
  // una mancha gris sobre el cielo: a 28 px, un contorno negro de 6 px se come la letra y lo que
  // queda es un borrón. La regla es de TAMAÑO, no de capa — un titular de 62 px aguanta el contorno
  // y lo necesita; un antetítulo de 28 px no lo aguanta y se lee mejor en tinta oscura sobre un
  // contorno claro, que es como estaba. Lo mismo vale para el `sub` y para la línea de fuente.
  const col = tinta(ink);
  C.save(); C.globalAlpha *= k; C.fillStyle = col; C.fillRect(x, yy - 11, 46 * L.ex(k), 3);
  if (Z) { Z.tiza(s.toUpperCase(), x + 64, yy, { s: 34, c: col, w: 400 }); Z.caja('kicker', x, yy - 30, Z.an * .7, 38); }
  else L.txt(s.toUpperCase(), x + 64, yy, { s: 28, ls: 4, c: col, borde: ARENA });
  C.restore();
}

// ── el titular, en una o varias líneas. Se mide: si no cabe a lo ancho de la zona, encoge.
export function head(L, kick, lineas, k, ink = NEGRO, acento = MOSTAZA, acentoEn = -1, y0 = 376) {
  if (k <= 0) return;
  // SIN PLACA (JP, 14 dic 2026): "todos los callouts son los que deben de estar en cuadros. Los
  // títulos y subtítulos, no… como ya estaban antes, sin ningún cuadro de fondo ni nada". La placa
  // se quedó donde hacía falta de verdad —`cifra`, `chip`, `consejo`, los callouts—, que es donde
  // JP había señalado el número partido entre dos fondos. Lo que sostiene al título ahora es su
  // contorno, que ya lo lleva siempre fuera del pizarrón.
  if (kick) kicker(L, kick, Z ? Z.y0 - 18 : 300, L.seg(k, 0, .4), ink);

  if (Z) {
    // EN EL PIZARRÓN: banda `titulo`, alineado ARRIBA y escrito poco a poco con el gis.
    // Antes esto se centraba verticalmente en toda la pizarra, y por eso chocaba con la cifra y
    // con las gráficas en nueve escenas. Ahora no puede: tiene 22% del alto y no sale de ahí.
    const B = Z.banda('titulo');
    // El reparto deja SIEMPRE un renglón libre al final de la banda, porque ahí es donde cuelga el
    // `sub`. Con `B.al / lineas.length` la segunda línea del título caía en el 91% de la banda y
    // el sub en el 100%: en la escena `plazo` del 14 dic, "Ahí está todo lo que hay que entender"
    // salía escrito ENCIMA de "cero intereses", las dos ilegibles.
    const paso = Math.min(76, B.al / (lineas.length + .85));
    const base = B.y0 + paso * .82;
    let anMax = 0;
    lineas.forEach((ln, i) => {
      const kk = L.seg(k, .15 + i * .22, .70 + i * .22);
      if (kk <= 0) return;
      // la letra de gis es más estrecha que Unbounded, así que el cuerpo sube: a 72 se lee desde
      // el fondo del aula y sigue siendo trazo de tiza, no cartel.
      let s = Math.min(72, paso * .94);
      L.C.save(); L.C.font = `400 ${s}px ${L.F.g}`;
      while (L.C.measureText(ln).width > B.an && s > 24) { s *= Math.min(.94, B.an / L.C.measureText(ln).width); L.C.font = `400 ${s | 0}px ${L.F.g}`; }
      L.C.restore();
      const an = Z.escribe(ln, kk, B.x0, base + i * paso,
        { f: L.F.g, w: 400, s: Math.round(s), c: i === acentoEn ? GIS.mostaza : GIS.blanco });
      anMax = Math.max(anMax, an);
    });
    Z.caja('titulo', B.x0, B.y0, anMax || B.an, paso * lineas.length + 10);
    return;
  }

  // FUERA DEL PIZARRÓN: placa arena en la columna izquierda, como hasta ahora
  const base = y0;
  lineas.forEach((ln, i) => {
    const kk = L.seg(k, .15 + i * .12, .55 + i * .12);
    if (kk <= 0) return;
    let s = 62;
    L.C.save(); L.C.font = `800 ${s}px ${L.F.d}`;
    while (L.C.measureText(ln).width > ANCHO() && s > 24) { s *= Math.min(.94, ANCHO() / L.C.measureText(ln).width); L.C.font = `800 ${s | 0}px ${L.F.d}`; }
    L.C.restore();
    // EL DELINEADO NEGRO ES SOLO PARA EL ORO. JP, 13 dic: "las letras amarillas… el delineado
    // tiene que ser negro", y lo apliqué a todo acento. Sobre la placa arena, un musgo oscuro con
    // 9 px de contorno negro se vuelve una mancha: en el cuadro 246 "Pagas repartido." no se leía.
    // Un acento oscuro sobre fondo claro no necesita despegarse de nada.
    // (El bloque de abajo quedó para la historia: describe cómo se vivía CON placa. Lo que manda
    // ahora es `claro()`, porque sin placa el fondo ya no es arena.)
    const esOro = (i === acentoEn) && String(acento).toLowerCase() === MOSTAZA.toLowerCase();
    // Y el acento se OSCURECE sobre la placa arena. El 13 dic quité el contorno negro del musgo
    // porque hacía mancha, pero el color de marca sin contorno tampoco se leía: el QC midió
    // "Pagas repartido." a 2.1:1 el 14 dic, musgo #5E6B3A contra arena #EBE6BA. La placa es clara,
    // así que el acento tiene que ser oscuro de verdad, y de la misma familia de color (una sola
    // paleta por video): el musgo baja a #37411F (3.3:1) y la terracota a #6E2C1F (3.4:1). El oro
    // se queda como está, porque ése sí lleva su delineado negro y con él llega de sobra.
    const ACENTO_PLACA = { '#5e6b3a': '#37411F', '#a8503a': '#6E2C1F' };
    const acentoCol = ACENTO_PLACA[String(acento).toLowerCase()] || acento;
    void esOro; void acentoCol;
    L.rise(ln, X(), base + i * 76, kk,
      { f: L.F.d, w: 800, s: Math.round(s), tit: true, bw: BW, borde: NEGRO,
        c: claro(i === acentoEn ? acento : ink) });
  });
}

// ── un renglón de apoyo
export function sub(L, s, y, k, col = NEGRO, size = 34) {
  if (k <= 0) return;
  if (Z) {
    // cuelga del final de la banda del título, nunca a una Y fija: si el título creció, baja con él
    const B = Z.banda('titulo');
    const yy = B.y1 - 8;
    Z.escribe(s, Math.min(1, k * 1.8), B.x0, yy, { s: Math.min(size, B.al * .26), c: tinta(col), w: 600 });
    Z.caja('sub', B.x0, yy - size, B.an * .9, size + 12);
    return;
  }
  // sin placa, igual que el título (JP, 14 dic 2026). El contorno es lo que lo despega del fondo.
  // EL SUB CON ACENTO SÍ VA CLARO. En el cuadro 241 "Sin un peso de interés encima." salió en musgo
  // #5E6B3A sobre la fachada beige de un edificio: con contorno negro el QC lo aprueba —el contorno
  // contrasta— pero a ojo queda apagado, un verde oscuro que casi lee negro y pierde el color que
  // lo distingue. A 34 px el contorno normal (.14 → 4.8 px) no se come la letra, que es lo que sí
  // pasaba a 28 px con .22, así que aquí el claro sale gratis. El sub en NEGRO se queda en tinta
  // oscura: sobre los fondos donde vive ya contrasta, y aclararlo solo lo volvería gris.
  const esAcento = String(col).toLowerCase() !== NEGRO.toLowerCase();
  L.txt(s, X(), y, { s: size, a: Math.min(1, k * 2), tit: true,
    c: esAcento ? claro(col) : col, borde: esAcento ? NEGRO : ARENA });
}

// ── LA CIFRA GRANDE. Antes iba suelta sobre la maqueta a x=1300: ahí es donde se partía entre dos
// fondos y donde caía encima del protagonista. Ahora siempre lleva su propio disco arena detrás.
export function cifra(L, s, k, col = NEGRO, pie = null, x = null, y = null) {
  if (k <= 0) return;
  const C = L.C;

  if (Z && x == null && y == null) {
    // EN EL PIZARRÓN: la cifra ocupa la banda `cuerpo`, escrita con gis y en grande. Es la única
    // cosa que puede estar ahí: si la escena también pide una gráfica, el QC lo canta (nº12) y la
    // escena se parte en dos. Eso es lo que resuelve los $5,607 encima del texto de atrás.
    const B = Z.banda('cuerpo');
    let size = Math.min(170, B.al * (pie ? .58 : .76));
    C.save(); C.font = `400 ${size}px ${L.F.g}`;
    while (C.measureText(s).width > B.an * .94 && size > 40) { size *= Math.min(.94, B.an * .94 / C.measureText(s).width); C.font = `400 ${size | 0}px ${L.F.g}`; }
    const an = C.measureText(s).width; C.restore();
    const cy = B.y0 + (pie ? B.al * .52 : B.al * .62);
    C.save(); C.globalAlpha *= Math.min(1, k * 2.4);
    Z.escribe(s, Math.min(1, k * 1.6), B.cx, cy, { f: L.F.g, w: 400, s: Math.round(size), c: tinta(col), al: 'center' });
    if (pie) Z.tiza(pie, B.cx, cy + size * .44, { s: 30, c: GIS.blanco, al: 'center', a: .80 * Math.min(1, k * 2) });
    C.restore();
    Z.caja('cifra', B.cx - an / 2, cy - size * .86, an, size * 1.12 + (pie ? 54 : 0));
    return;
  }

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
  // EL CONTORNO VA AL REVÉS DE LA TINTA (JP, 20 dic 2026, sobre el "$3,000" del 3:50: "la cantidad
  // de dinero, el tipo de letra se ve muy mal"). Estaba fijo en NEGRO, y esta cifra se pide en
  // NEGRO: tinta negra con contorno negro a 128 px. El contorno es .19 del tamaño, o sea 24 px de
  // negro alrededor de cada letra RELLENA DE NEGRO: los huecos del 3 y de los ceros se cierran y
  // el número se empasta. Encima hay placa arena, así que el contorno oscuro no servía de nada.
  // La regla de la casa ya lo dice: tinta clara → contorno negro; tinta oscura → contorno claro.
  const lum = (c) => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(c);
    if (!m) return 0; const [r, g, b] = [1, 2, 3].map(i => parseInt(m[i], 16));
    return (.299 * r + .587 * g + .114 * b) / 255; };
  L.txt(s, 0, 0, { f: L.F.d, w: 800, s: Math.round(size), c: col, al: 'center', borde: lum(col) > .55 ? NEGRO : ARENA });
  if (pie) L.txt(pie, 0, 52, { s: 28, c: NEGRO, al: 'center', a: .82, borde: ARENA });
  C.restore();
}

// ── la pastilla
export function chip(L, s, x, y, col, k, { s: size = 40, relleno = false } = {}) {
  if (k <= 0) return;
  const C = L.C, o = { w: 700, s: size }, an = L.tw(s, o) + 52;
  // EN COORDENADAS ABSOLUTAS, no con translate+scale (14 dic 2026): con la transformación puesta,
  // `L.txt` registraba los tres chips de una lista en el mismo (26, -4) y el QC los leía
  // encimados al 100% y midiendo el contraste contra el cielo de la esquina del cuadro. El
  // "rebote" de la entrada ya no escala el contexto: crece la cápsula desde su propio centro.
  const e = L.back(k), aw = an * e, ah = (size + 32) * e;
  const cxx = x + an / 2, cyy = y - size / 2 + 4;          // el centro de la cápsula, ya pintada
  C.save(); C.globalAlpha *= Math.min(1, k * 2);
  C.beginPath(); C.roundRect(cxx - aw / 2, cyy - ah / 2, aw, ah, ah / 2);
  C.fillStyle = relleno ? col : 'rgba(235,230,186,.92)'; C.fill();
  if (!relleno) { C.strokeStyle = col; C.lineWidth = 4; C.stroke(); }
  // la línea base que centra un cuerpo de `size*e` dentro de la cápsula
  L.txt(s, cxx, cyy + size * e * .36, { ...o, s: Math.round(size * e), al: 'center',
    // El texto va NEGRO, no del color del chip: musgo sobre arena medía 2.1:1 y mostaza 1.9:1, y
    // el contorno arena tampoco salvaba nada (QC, 14 dic 2026). El código de color se queda en el
    // aro de la cápsula, que es lo que distingue un chip de otro, y las letras se leen.
    c: relleno ? ARENA : NEGRO, borde: relleno ? NEGRO : ARENA });
  C.restore();
}

// ── LA TABLA comparativa. Vive siempre dentro del pizarrón: si la escena no tiene uno, no se dibuja
// y el QC lo canta. Las columnas se reparten sobre el ancho medido, así que no pueden salirse.
export function tabla(L, headers, filas, ks, { y = null } = {}) {
  if (!Z) { L.txt('(la tabla va en un pizarrón)', COL, 400, { s: 28, c: TERRA, borde: ARENA }); return; }
  const C = L.C;
  // banda `cuerpo`: la tabla ya no empieza en Z.y0 + 40, que es donde se metía debajo del título
  const B = Z.banda('cuerpo');
  const an = B.an, w0 = an * .50, wr = (an - w0) / Math.max(1, headers.length - 1);
  const y0 = y != null ? y : B.y0 + 34;
  const col = j => j === 0 ? B.x0 : B.x0 + w0 + wr * j - 16;
  // JP, 14 dic: "las tablas se ven bien, pero hay que hacerlo mucho más sencillo. Acuérdate de que
  // es para gente que no entiende mucho." Menos filas a la vez y cuerpo más grande, que es lo que
  // deja la banda al no competir con el título.
  const size = Math.max(24, Math.min(42, (B.al - 70) / (filas.length + 1.5) * .62));
  const paso = size * 1.62;
  const fila = (vals, yy, c, peso, kk) => vals.forEach((v, j) =>
    Z.escribe(String(v), kk, col(j), yy, { s: size, w: peso, c, al: j === 0 ? 'left' : 'right' }));
  C.save();
  fila(headers, y0, GIS.blanco, 700, 1);
  // la raya de debajo de los encabezados, trazada a mano como con el gis
  C.globalAlpha = .55; C.strokeStyle = GIS.blanco; C.lineWidth = 3; C.beginPath();
  for (let x = B.x0; x <= B.x0 + an; x += 8) C.lineTo(x, y0 + 16 + Math.sin(x * .09) * 1.4);
  C.stroke(); C.globalAlpha = 1;
  filas.forEach((f, i) => {
    const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
    fila(f.v, y0 + 54 + i * paso, tinta(f.c || NEGRO), f.w || 500, Math.min(1, k * 1.6));
  });
  C.restore();
  Z.caja('tabla', B.x0, y0 - size, an, 54 + filas.length * paso);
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

// ── LA NOCHE DE LA MITAD DERECHA.
// El mundo `partido` es un solo plató con la reja en x = 0 y la cámara fija y frontal, así que la
// reja cae siempre en el mismo píxel. De ahí a la derecha se tiñe de noche: el motor no sabe
// iluminar media escena de día y media de noche, pero el cuadro sí se puede partir.
// `x0` es dónde cae la reja en pantalla (960 = la mitad justa de 1920).
export function noche(L, k = 1, x0 = 960) {
  if (k <= 0) return;
  const C = L.C, H = 1080, W = 1920;
  C.save(); C.globalAlpha *= Math.min(1, k);
  // el degradado del borde: 90 px de transición, para que no sea una raya pegada
  const gr = C.createLinearGradient(x0 - 46, 0, x0 + 46, 0);
  gr.addColorStop(0, 'rgba(10,16,34,0)'); gr.addColorStop(1, 'rgba(10,16,34,.60)');
  C.fillStyle = gr; C.fillRect(x0 - 46, 0, 92, H);
  C.fillStyle = 'rgba(10,16,34,.60)'; C.fillRect(x0 + 46, 0, W - x0 - 46, H);
  // y un azul frío encima, que es lo que vuelve la luz de noche y no solo oscura
  C.globalCompositeOperation = 'multiply';
  C.fillStyle = 'rgba(196,210,238,1)'; C.fillRect(x0 + 46, 0, W - x0 - 46, H);   // 14 dic: era 126,152,210 y la mitad mala quedaba negra sobre negro
  C.restore();
}

// ── EL TÍTULO DE UNA TOMA PARTIDA, sobre su propia banda.
// En la toma partida el cuadro tiene dos fondos (cielo claro a la izquierda, noche a la derecha) y
// un título centrado los cruza: la mitad de las letras queda sobre luminancia 195 y la otra sobre 10.
// La banda le da una sola superficie, así que el contraste es el mismo en todo el renglón.
export function tituloPartido(L, s, k = 1, y = 164) {
  if (k <= 0 || !s) return;
  const C = L.C, an = L.tw(s, { f: L.F.d, w: 800, s: 56 }) + 120;
  C.save(); C.globalAlpha *= Math.min(1, k * 2.2);
  C.beginPath(); C.roundRect(960 - an / 2, y - 54, an, 96, 24);
  C.fillStyle = 'rgba(18,20,26,.92)'; C.fill();
  C.lineWidth = 3; C.strokeStyle = MOSTAZA; C.stroke();
  C.restore();
  L.txt(s, 960, y + 14, { f: L.F.d, w: 800, s: 56, c: ARENA, al: 'center', borde: '#12141A', a: k });
}

// ── LAS DOS ETIQUETAS DEL MUNDO PARTIDO, una por mitad, abajo.
// En una toma partida la columna de texto de la izquierda no sirve: taparía justo la mitad buena.
export function dosLados(L, izq, der, k = 1, x0 = 960) {
  if (k <= 0) return;
  const C = L.C, y = 318;
  // El ✓ iba en musgo sobre arena (1.9:1) y el ✕ en terracota sobre azul noche (2.7:1): los dos por
  // debajo del mínimo de 3. El ✓ pasa a negro y el ✕ a terracota claro, y los cuatro llevan contorno.
  [[izq, x0 / 2, NEGRO, '✓', ARENA, NEGRO, ARENA], [der, x0 + (1920 - x0) / 2, '#F0A287', '✕', '#101624', '#F2EFE2', '#101624']]
    .forEach(([s2, cx, col, sig, fondo, tinta2, bor], i) => {
      if (!s2) return;
      const kk = L.seg(k, i * .14, .55 + i * .14); if (kk <= 0) return;
      C.save(); C.globalAlpha *= Math.min(1, kk * 2.2);
      const an = Math.max(360, L.tw(s2, { f: L.F.d, w: 800, s: 46 }) + 150);
      C.beginPath(); C.roundRect(cx - an / 2, y - 54, an, 96, 22);
      C.fillStyle = fondo; C.fill();
      C.lineWidth = 3; C.strokeStyle = i ? TERRA : MUSGO; C.stroke();
      C.restore();
      L.txt(sig, cx - an / 2 + 38, y + 12, { f: L.F.d, w: 800, s: 52, c: col, a: kk, borde: bor });
      L.txt(s2, cx + 34, y + 10, { f: L.F.d, w: 800, s: 46, c: tinta2, al: 'center', a: kk, borde: bor });
    });
}

// ── EL MARCADOR FIJO, arriba a la derecha.
// JP, 14 dic 2026, sobre la montaña rusa: "yo lo haría relacionado con algo del tiempo… y va
// recorriendo diferentes etapas". Un carrito que baja no dice en qué etapa va; esto sí, y además
// cumple la regla 3: el número que dice la voz está en pantalla mientras lo dice.
// Se queda quieto mientras la cámara viaja, que es lo que lo vuelve un marcador y no un rótulo.
export function marcador(L, arriba, abajo, k = 1) {
  if (k <= 0) return;
  // y lo mismo por la derecha: con la placa en 1860 el número salía a 1836, doce píxeles fuera del
  // margen seguro (1824). Es el "$3,000 / $2,150 / $550 se sale 12 px por la derecha" del QC.
  const C = L.C, x = 1844, y = 150, an = 420, al = 132;
  C.save(); C.globalAlpha *= Math.min(1, k * 2.4);
  C.beginPath(); C.roundRect(x - an, y, an, al, 20);
  C.fillStyle = 'rgba(235,230,186,.95)'; C.fill();
  C.lineWidth = 3; C.strokeStyle = 'rgba(10,10,10,.16)'; C.stroke();
  C.fillStyle = MOSTAZA; C.fillRect(x - an + 24, y + 30, 40, 4);
  C.restore();
  L.txt(String(arriba).toUpperCase(), x - an + 24, y + 62, { s: 26, ls: 3, c: NEGRO, a: .78 * k, borde: ARENA });
  L.txt(String(abajo), x - 24, y + 112, { f: L.F.d, w: 800, s: 44, c: NEGRO, al: 'right', a: k, borde: ARENA });
}

// ── la firma de pantalla y el supuesto, siempre abajo y siempre legibles
export function fuente(L, t, k = 1) {
  if (k <= 0 || !t) return;
  // 1022 dejaba la línea 2 px por debajo del margen inferior (1080 - 54 = 1026 es el suelo útil)
  L.txt('Fuente: ' + t, COL, 1014, { s: 24, c: NEGRO, a: .72 * k, borde: ARENA });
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
    // EL PORCENTAJE SE SALÍA POR ABAJO (JP, 14 dic 2026): "abajo del pie chart, no se logra ver,
    // que el 57.9% se tapa con algo". Medido: el rótulo va a `cy + r * 1.52` y con r = P.al * .40
    // y cy = P.al * .50 eso da P.al * 1.108, es decir 11% POR DEBAJO del suelo de la banda, donde
    // lo recorta `Z.dentro` y donde además cae la línea de `fuente`. El círculo se achica un poco
    // y sube, y el rótulo se acota al borde igual que en `columnas`.
    const C = L.C, r = Math.min(P.al * .32, P.an * .17);
    const cx = P.x0 + P.an * .20, cy = P.y0 + P.al * .44;
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * (pct / 100) * L.ex(Math.min(1, k * 1.4));
    C.save(); C.globalAlpha *= Math.min(1, k * 2);
    // el círculo completo, trazado a pulso con el gis
    C.strokeStyle = GIS.blanco; C.lineWidth = 4; C.globalAlpha *= .55;
    C.beginPath();
    for (let a = 0; a <= 6.30; a += .06) C.lineTo(cx + Math.cos(a) * (r + Math.sin(a * 9) * 1.6), cy + Math.sin(a) * (r + Math.cos(a * 7) * 1.6));
    C.closePath(); C.stroke(); C.globalAlpha /= .55;
    // la porción, rellena con el rayado a mano que se usa en una pizarra
    C.save();
    C.beginPath(); C.moveTo(cx, cy); C.arc(cx, cy, r, a0, a1); C.closePath(); C.clip();
    C.strokeStyle = GIS.musgo; C.lineWidth = 5; C.globalAlpha *= .92;
    for (let d = -r * 2; d < r * 2; d += 13) {
      C.beginPath(); C.moveTo(cx + d, cy - r - 4); C.lineTo(cx + d + r * 2, cy + r + 4); C.stroke();
    }
    C.restore();
    // el borde de la porción, marcado
    C.strokeStyle = GIS.musgo; C.lineWidth = 5;
    C.beginPath(); C.moveTo(cx, cy); C.arc(cx, cy, r, a0, a1); C.closePath(); C.stroke();
    // EL DATO, A LA DERECHA Y EN GRANDE. En el cuadro de prueba del 140 la dona ocupaba el tercio
    // izquierdo del pizarrón y los dos tercios de la derecha quedaban en verde liso, con el
    // porcentaje escondido debajo del círculo en letra pequeña. Es el defecto que JP viene
    // marcando desde la hoja de QA ("filas enteras de verde") y, de paso, la razón de que el
    // 57.9% no se leyera. Ahora el círculo es el dibujo y el número es el titular, al lado.
    const lx = cx + r * 1.55;
    P.escribe(pct.toFixed(1) + '%', Math.min(1, k * 1.5), lx, P.y0 + P.al * .46,
      { f: L.F.g, w: 400, s: Math.round(Math.min(P.al * .30, (P.x0 + P.an - lx) * .34)),
        al: 'left', c: GIS.mostaza });
    leyenda.forEach((s, i) => {
      const yy = P.y0 + P.al * .62 + i * Math.round(P.al * .14);
      C.fillStyle = i === 0 ? GIS.musgo : GIS.blanco; C.globalAlpha *= i === 0 ? 1 : .45;
      C.fillRect(lx, yy - 24, 34, 34); C.globalAlpha /= i === 0 ? 1 : .45;
      P.tiza(s, lx + 52, yy, { s: 34, c: GIS.blanco, w: 600 });
    });
    C.restore();
  });
}

// ── LAS COLUMNAS verticales, con su eje X y su eje Y (regla del 20 nov: nunca barras horizontales)
// 14 dic: planas y rayadas a mano, no con volumen. "Que se vea que es 2D, justo porque es un pizarrón."
export function columnas(L, datos, ks, { unidad = '', max = null, ejeY = null, ejeX = null } = {}) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C;
    // En fracciones de la banda, no en píxeles fijos: el nombre de la columna iba a `yBase + 42`
    // y con el pizarrón visto de lejos la banda mide menos, así que esos 42 px se salían por abajo
    // y el QC cantaba "«Debías» y grafica se enciman" (escena 19, 14 dic 2026).
    const yBase = P.y0 + P.al * .76, alto = P.al * .58;
    const an = P.an / (datos.length * 1.75), paso = P.an / datos.length;
    const tope = max != null ? max : Math.max(...datos.map(d => d.v)) * 1.12;
    C.save();
    // los ejes, trazados a pulso
    C.strokeStyle = GIS.blanco; C.lineWidth = 4; C.globalAlpha *= .8;
    C.beginPath(); for (let x = P.x0; x <= P.x0 + P.an; x += 9) C.lineTo(x, yBase + Math.sin(x * .07) * 1.5); C.stroke();
    C.beginPath(); for (let y = yBase - alto; y <= yBase; y += 9) C.lineTo(P.x0 + Math.cos(y * .08) * 1.5, y); C.stroke();
    C.globalAlpha /= .8;
    // LOS EJES, ROTULADOS (JP, 14 dic 2026, sobre el límite en 1:18): "agrégale que es el eje Y,
    // porque en el eje X ya está lo de clásica, oro y platino, pero en el eje Y no se alcanza a ver
    // qué es". El de abajo ya se leía en los nombres de las columnas; al de la izquierda le faltaba
    // decir qué mide, así que va escrito en vertical pegado a su eje.
    // Va en HORIZONTAL, sobre el arranque del eje, y no rotado dentro de un `translate`: la regla
    // 17 de reglas/maqueta-3d.md existe justo por esto —`P.tiza` registra para el QC las
    // coordenadas CRUDAS que recibe, así que un rótulo pintado dentro de un translate queda
    // anotado en el punto local y el QC lo mide donde no está. Horizontal además se lee mejor.
    if (ejeY) P.tiza(ejeY, P.x0 + 4, yBase - alto - P.al * .055,
      { s: Math.min(26, Math.round(P.al * .075)), al: 'left', c: GIS.blanco, w: 600, a: .92 });
    if (ejeX) P.tiza(ejeX, P.x0 + P.an / 2, P.y0 + P.al * .985,
      { s: Math.min(26, Math.round(P.al * .075)), al: 'center', c: GIS.blanco, w: 600, a: .92 });
    datos.forEach((d, i) => {
      const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
      const h = alto * (d.v / tope) * L.ex(Math.min(1, k * 1.3));
      const x = P.x0 + paso * i + (paso - an) / 2;
      const col = d.c === TERRA ? GIS.terracota : d.c === MUSGO ? GIS.musgo : GIS.mostaza;
      C.save(); C.globalAlpha *= Math.min(1, k * 2);
      // relleno rayado en diagonal, recortado a la columna: una pizarra no tiene degradados
      C.save(); C.beginPath(); C.rect(x, yBase - h, an, h); C.clip();
      C.strokeStyle = col; C.lineWidth = 5; C.globalAlpha *= .80;
      for (let dd = -h; dd < an + h; dd += 14) { C.beginPath(); C.moveTo(x + dd, yBase); C.lineTo(x + dd + h, yBase - h); C.stroke(); }
      C.restore();
      C.strokeStyle = col; C.lineWidth = 4; C.strokeRect(x, yBase - h, an, h);
      C.restore();
      const et = (d.t != null ? d.t : d.v + unidad);
      P.escribe(et, Math.min(1, k * 1.5), x + an / 2, Math.max(P.y0 + 36, yBase - h - 18), { f: L.F.g, w: 400, s: 34, al: 'center', c: col });
      P.tiza(d.n, x + an / 2, P.y0 + P.al * .93, { s: Math.min(28, Math.round(P.al * .085)),
        al: 'center', c: GIS.blanco, w: 600, a: Math.min(1, k * 2) });
    });
    C.restore();
  });
}

// ── EL DIBUJO DE GIS, en la banda `cuerpo` del pizarrón ─────────────────────────────────────────
// 14 dic 2026. Varias escenas del aula escribían solo el título y dejaban los dos tercios de abajo
// del pizarrón en verde liso. Rompe la regla 3 de JP —lo narrado se ve— y en la hoja de QA se nota
// de golpe: filas enteras de verde. No son gráficas, son los dos garabatos que cualquiera haría en
// un pizarrón mientras explica: una línea de tiempo y un flujo de cajas con flechas.
// Todo en fracciones de la banda (regla 18) y recortado con `Z.dentro`, como el resto.
//
//   linea  { hitos: [['Compra', 0], ['Corte', .52]], marca: 1, tramo: [0, .52, 'sin intereses'] }
//   flujo  { cajas: ['Tú', 'Tienda', 'Banco'], flechas: [[0, 1, 'lavadora'], [2, 1, '$3,000']] }
function trazo(C, x0, y0, x1, y1, { c = GIS.blanco, w = 4, a = .92, seed = 1 } = {}) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 26));
  C.save();
  C.shadowColor = 'rgba(0,0,0,0)'; C.shadowBlur = 0;      // un gis no proyecta sombra en su pizarra
  C.strokeStyle = c; C.lineWidth = w; C.lineCap = 'round'; C.globalAlpha *= a;
  C.beginPath();
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const px = x0 + (x1 - x0) * u + Math.sin(i * 12.9 + seed) * 1.7;
    const py = y0 + (y1 - y0) * u + Math.cos(i * 7.3 + seed * 2) * 1.7;
    i ? C.lineTo(px, py) : C.moveTo(px, py);
  }
  C.stroke(); C.restore();
}

function punta(C, x, y, dx, dy, o = {}) {
  const an = Math.hypot(dx, dy) || 1, ux = dx / an, uy = dy / an;
  trazo(C, x, y, x - ux * 20 - uy * 11, y - uy * 20 + ux * 11, { ...o, seed: 3 });
  trazo(C, x, y, x - ux * 20 + uy * 11, y - uy * 20 - ux * 11, { ...o, seed: 5 });
}

export function dibujo(L, cual, k, o = {}) {
  if (!Z || k <= 0) return;
  Z.dentro(P => {
    const C = L.C, kk = Math.min(1, k * 1.45), S = Math.min(40, P.al * .13);
    C.save(); C.globalAlpha *= Math.min(1, k * 2.2);

    if (cual === 'linea') {
      const y = P.y0 + P.al * .50, x0 = P.x0 + P.an * .10, x1 = P.x0 + P.an * .90;
      trazo(C, x0, y, x0 + (x1 - x0) * kk, y, { w: 5, seed: 1 });
      if (kk > .97) punta(C, x1, y, 1, 0, { w: 5 });
      // el tramo que importa, rayado en diagonal por encima de la línea
      if (o.tramo && kk > .40) {
        const [ua, ub, et] = o.tramo, xa = x0 + (x1 - x0) * ua, xb = x0 + (x1 - x0) * ub;
        // JP (14 dic 2026), del plazo en 1:09: "la parte de sin intereses aparece como si nada. Me
        // encantaría que hicieras el mismo diseño de que se va escribiendo poco a poco".
        // Las rayas entran de izquierda a derecha, como si se rayara a mano…
        const kr = L.seg(kk, .40, .80);
        for (let x = xa + 8; x < xb; x += 17)
          if ((x - xa) / Math.max(1, xb - xa) <= kr)
            trazo(C, x, y - P.al * .20, x - P.al * .09, y - 6, { c: GIS.mostaza, w: 4, a: .62, seed: x });
        // …y la etiqueta se ESCRIBE con el gis, letra a letra, en vez de aparecer de golpe.
        if (et) P.escribe(et, L.seg(kk, .58, .96), (xa + xb) / 2 - L.tw(et, { s: S * .92, w: 600 }) / 2,
          y - P.al * .24, { s: S * .92, c: GIS.mostaza, w: 600 });
      }
      (o.hitos || []).forEach(([txt, u], i) => {
        if (kk < .22 + u * .5) return;
        const hx = x0 + (x1 - x0) * u, col = i === o.marca ? GIS.mostaza : GIS.blanco;
        trazo(C, hx, y - P.al * .07, hx, y + P.al * .07, { w: 4, seed: 7 + i * 3, c: col });
        P.tiza(txt, hx, y + P.al * .20, { s: S, al: 'center', c: col, w: 600 });
      });

    } else if (cual === 'flujo') {
      const cajas = o.cajas || [], n = Math.max(1, cajas.length);
      const paso = (P.an * .84) / n, ix = P.x0 + P.an * .08 + paso / 2;
      const an = Math.min(paso - P.an * .04, P.an * .22), al = P.al * .26;
      const y = P.y0 + P.al * .44, cx = i => ix + i * paso;
      cajas.forEach((txt, i) => {
        if (kk < .12 + i * .17) return;
        const x = cx(i);
        [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(([a2, b2, c2, d2], j) =>
          trazo(C, x + a2 * an / 2, y + b2 * al / 2, x + c2 * an / 2, y + d2 * al / 2, { seed: 1 + i * 4 + j }));
        P.tiza(txt, x, y + S * .36, { s: S * 1.08, al: 'center', w: 600 });
      });
      (o.flechas || []).forEach(([a2, b2, txt], i) => {
        if (kk < .48 + i * .2) return;
        const arriba = i === 0, col = arriba ? GIS.blanco : GIS.mostaza;
        const dir = b2 > a2 ? 1 : -1, xa = cx(a2), xb = cx(b2);
        const yy = y + (arriba ? -al / 2 - P.al * .13 : al / 2 + P.al * .15);
        trazo(C, xa, y + (arriba ? -al / 2 : al / 2), xa, yy, { c: col, seed: 11 + i });
        trazo(C, xa, yy, xb, yy, { c: col, seed: 13 + i });
        trazo(C, xb, yy, xb, y + (arriba ? -al / 2 : al / 2), { c: col, seed: 17 + i });
        punta(C, xb, y + (arriba ? -al / 2 : al / 2), 0, arriba ? 1 : -1, { c: col });
        if (txt) P.tiza(txt, (xa + xb) / 2, yy + (arriba ? -12 : S * 1.1), { s: S * .88, al: 'center', c: col, w: 600 });
        void dir;
      });
    }
    C.restore();
  });
}

// ── EL CALENDARIO del ciclo: compra, corte y fecha límite. Es el ejemplo de la lavadora, en lámina.
// JP, 14 dic: "el timeline yo lo bajaría un poquito" — y ahora, además, vive en su banda.
export function calendario(L, { compra = 0, corte = 0, limite = 0, dias = null } = {}) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C, y = P.y0 + P.al * .62, x0 = P.x0 + 110, x1 = P.x0 + P.an - 110;
    C.save();
    C.strokeStyle = GIS.blanco; C.lineWidth = 5; C.lineCap = 'round';
    C.beginPath(); for (let x = x0; x <= x1; x += 9) C.lineTo(x, y + Math.sin(x * .06) * 1.6); C.stroke();
    const hito = (u, et, fe, k, col) => {
      if (k <= 0) return;
      const x = x0 + (x1 - x0) * u;
      C.save(); C.globalAlpha *= Math.min(1, k * 2);
      C.fillStyle = col; C.beginPath(); C.arc(x, y, 16 * L.back(k), 0, Math.PI * 2); C.fill();
      C.restore();
      // delineadas en negro: sobre la franja clara del centro del pizarrón el gis blanco de los
      // hitos medía 2.8:1 y el QC lo cantaba (escena 14, 14 dic 2026)
      P.escribe(et, Math.min(1, k * 1.6), x, y - 46, { f: L.F.g, w: 400, s: 32, al: 'center', c: col, borde: NEGRO });
      P.tiza(fe, x, y + 52, { s: 28, al: 'center', c: GIS.blanco, w: 600, a: Math.min(1, k * 2), borde: NEGRO });
    };
    hito(.06, 'Compras', '5 de enero', compra, GIS.mostaza);
    hito(.52, 'Corte', '20 de enero', corte, GIS.blanco);
    hito(.96, 'Fecha límite', '9 de febrero', limite, GIS.musgo);
    if (dias > 0) {
      C.save(); C.globalAlpha *= Math.min(1, dias * 2);
      C.setLineDash([12, 10]); C.strokeStyle = GIS.mostaza; C.lineWidth = 4;
      C.beginPath(); C.moveTo(x0 + (x1 - x0) * .06, y - 104); C.lineTo(x0 + (x1 - x0) * .96, y - 104); C.stroke();
      C.setLineDash([]); C.restore();
      P.escribe('35 días', Math.min(1, dias * 1.6), (x0 + x1) / 2, y - 118, { f: L.F.g, w: 400, s: 38, al: 'center', c: GIS.mostaza });
    }
    C.restore();
  });
}

// ── LA FÓRMULA del CAT: tasa + anualidad + comisiones. Tres piezas que se suman en una.
// 14 dic: "se está transponiendo" — las tres piezas y el "= CAT" caían sobre el título. Ahora
// las tres van en la mitad alta de la banda y el resultado en la baja, dentro del mismo recorte.
export function formula(L, ks) {
  if (!Z) return;
  Z.dentro(P => {
    const C = L.C;
    const piezas = [['Tasa de interés', GIS.mostaza], ['Anualidad', GIS.terracota], ['Comisiones', GIS.terracota]];
    const y = P.y0 + P.al * .24, an = P.an * .26, alto = Math.min(92, P.al * .26);
    C.save();
    piezas.forEach(([s, col], i) => {
      const k = ks[i] == null ? 1 : ks[i]; if (k <= 0) return;
      const x = P.x0 + i * (an + P.an * .08);
      C.save(); C.globalAlpha *= Math.min(1, k * 2);
      C.lineWidth = 4; C.strokeStyle = col; C.strokeRect(x, y - alto / 2, an, alto);
      C.restore();
      let sz = 30;
      C.save(); C.font = `700 ${sz}px ${L.F.reg}`;
      while (C.measureText(s).width > an - 24 && sz > 18) { sz -= 2; C.font = `700 ${sz}px ${L.F.reg}`; }
      C.restore();
      P.escribe(s, Math.min(1, k * 1.6), x + an / 2, y + sz * .36, { w: 700, s: sz, al: 'center', c: col });
      if (i < 2) P.tiza('+', x + an + P.an * .04, y + 16, { f: L.F.g, w: 400, s: 54, al: 'center', c: GIS.blanco, a: Math.min(1, k * 2) });
    });
    const kt = ks[3] == null ? 0 : ks[3];
    if (kt > 0) {
      P.escribe('= CAT', Math.min(1, kt * 1.5), P.x0 + P.an / 2, y + P.al * .52, { f: L.F.g, w: 400, s: 76, al: 'center', c: GIS.mostaza });
      P.tiza('Costo anual total', P.x0 + P.an / 2, y + P.al * .52 + 46, { s: 30, al: 'center', c: GIS.blanco, a: .88 * Math.min(1, kt * 2), w: 600 });
    }
    C.restore();
  });
}

// ── LA BALANZA.  JP: "no se ve mal, pero hazla mucho más bonita, más profesional, añádele más
// detalles". Y el 14 dic: "la balanza está poniéndose encima del texto" — ahora vive recortada
// en su banda, dibujada de línea, como el resto del pizarrón.
export function balanza(L, k, { izq = 'Lo que te da', der = 'Lo que te cuesta', inclina = 0 } = {}) {
  if (!Z || k <= 0) return;
  Z.dentro(P => {
    const C = L.C;
    const cx = P.x0 + P.an / 2, cy = P.y0 + P.al * .20, brazo = Math.min(P.an * .30, 280);
    const ang = inclina * .20;
    C.save(); C.globalAlpha *= Math.min(1, k * 2);
    C.strokeStyle = GIS.blanco; C.lineWidth = 4; C.lineCap = 'round';
    // la base y la columna, de línea
    C.strokeRect(cx - 74, cy + P.al * .60, 148, 20);
    C.strokeRect(cx - 50, cy + P.al * .53, 100, 16);
    C.strokeRect(cx - 11, cy, 22, P.al * .55);
    // el fiel
    C.save(); C.translate(cx, cy); C.rotate(ang);
    C.strokeRect(-brazo, -8, brazo * 2, 16);
    C.beginPath(); C.arc(0, 0, 20, 0, Math.PI * 2); C.strokeStyle = GIS.mostaza; C.lineWidth = 5; C.stroke();
    C.strokeStyle = GIS.blanco; C.lineWidth = 3;
    // Los platillos van transformados; las ETIQUETAS no. Hasta el 14 dic 2026 se pintaban dentro
    // del translate del platillo, con lo que `tiza` las registraba a las dos en (0, 58) —el mismo
    // punto— y el QC las cantaba encimadas al 100% y con 2:1 de contraste, porque medía el fondo
    // en la esquina de arriba del cuadro. Se guardan las posiciones y se pintan abajo, ya fuera.
    const etiquetas = [];
    [[-1, izq, GIS.musgo], [1, der, GIS.terracota]].forEach(([sx, et, col]) => {
      const x = sx * brazo, caida = 82;
      [-32, 32].forEach(dx => { C.beginPath(); C.moveTo(x, 6); C.lineTo(x + dx, caida); C.stroke(); });
      C.save(); C.translate(x, caida); C.rotate(-ang);
      C.strokeStyle = col; C.lineWidth = 5;
      C.beginPath(); C.ellipse(0, 0, 58, 14, 0, 0, Math.PI * 2); C.stroke();
      C.restore();
      // el centro del platillo en coordenadas del pizarrón: el fiel gira `ang` alrededor de (cx, cy)
      etiquetas.push([et, cx + x * Math.cos(ang), cy + x * Math.sin(ang) + caida + 58, col]);
    });
    C.restore();
    // con delineado NEGRO: el terracota del platillo de la derecha medía 2.3:1 contra el verde
    etiquetas.forEach(([et, ex, ey, col]) =>
      P.tiza(et, ex, ey, { w: 700, s: 28, al: 'center', c: col, borde: NEGRO }));
    C.restore();
  });
}
