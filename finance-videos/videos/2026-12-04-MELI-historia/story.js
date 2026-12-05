// MERCADO LIBRE: de un cuarto en Buenos Aires a 18 países — historia 3D "Costa Diorama v2"
// PUENTE al largo del domingo 6: "Qué hacer con tu aguinaldo o tu prima de diciembre".
// Guion: videos/2026-12-04-MELI-historia/guion.md (v3)   ·   MAQUETA v2 (correcciones de JP, 4 dic)
//
// MOTOR: el arco clásico (origen, conflicto, caída, apuesta, hoy). Cada escena es UNA IMAGEN
// que se entiende sola.
//
// ============ LO QUE JP CORRIGIÓ SOBRE LA PRIMERA HOJA DE QA, Y DÓNDE VIVE ============
//  1. CIELO AZUL EN TODAS LAS ESCENAS, con nubes y sol   → cielo() + paleta nueva (familia azul).
//     Fuera el naranja y el gris: el color institucional que queda es el AMARILLO de la marca.
//  2. El camión se mezclaba con la casa                  → la casa a z −9 y la camioneta a z +2.
//  3. La casa, con más diseño y más colores              → zócalo, marco, balcón, macetas, dos tonos.
//  4. Buenos Aires más azul, más verde, más árboles      → plaza con césped, 34 árboles, cielo alto.
//  5. El mapa de atrás no se entendía                    → mapa de ARGENTINA rotulado, con el logo.
//  6. Escena 1: logo más claro y MÁS camionetas          → pancarta de techo + 4 camionetas pasando.
//  7. La carretera: qué es lo que recorre                → asfalto de verdad, línea discontinua y
//     carteles de autopista con los años. Rotulado "línea de tiempo · no es la cotización".
//  8. El banco: más cerca, que parezca banco, fila desde
//     la puerta, calle solo un poco, coches y gente      → mundo 'calle' rehecho con frontón,
//     seis columnas, letrero dorado, escalones y faroles.
//  9. eBay con su logo                                   → images/logo_ebay.png en la placa.
// 10. El Nasdaq no se entendía                           → torre cilíndrica de pantallas con el
//     contenido AMARILLO de la marca y el letrero "NASDAQ" debajo (referencia/nasdaq_torre.jpg).
// 11. 18 países: un mapa que se va pintando de amarillo  → mapaAmerica(), país por país, girando.
// 12. Las gorras se encimaban con el pelo                → con gorra va hairStyle 'side' (cine.js
//     suprime el volumen de arriba cuando hay gorra); nunca 'mop' ni 'short'.
// 13. El logo en la ropa de la gente                     → chaleco de alta visibilidad + logo.
// 14. Más dinámico; la tecnología de las bodegas         → clasificadora de rodillos, brazo robot
//     y pantalla de control en la nave.
// 15. Faltaban la app y la página web                    → la web en el monitor del cuarto (esc. 2 y 5)
//     y el teléfono con Mercado Pago en el plano detalle (esc. 8).
//
// REGLAS DE LA CASA QUE ESTE ARCHIVO RESPETA, con dónde:
//  - La franja de arriba (49%) es del rótulo        → encuadra(), ninguna cámara puesta a ojo.
//  - Los rótulos SE AJUSTAN SOLOS                   → ajusta(): nunca se acorta el texto.
//  - ALTO_PERSONA = 2.35, no 1.95.
//  - label3d usa ink/font (CSS), nunca fg/size; y el texto que no cabe SE RECORTA.
//  - Un hijo se posiciona en coordenadas LOCALES.
//  - El mundo es UNO y persiste: cada update fija TODO lo visible, aunque sea para apagarlo.
//  - sfx en FRACCIÓN de escena (0..1), nunca en segundos. Se comprueban en build/sfx.json.
//  - Nadie atraviesa nada: z_objeto + fondo_objeto/2 < z_personaje.
//  - mergeGeometries EXIGE los mismos atributos: rbox (ExtrudeGeometry, sin índice) NO se mezcla
//    con CylinderGeometry (indexada). Mezclarlas revienta el motor.
//  - Mirada de perfil al avanzar: yaw ≈ -0.40, nunca -1.05 (la cara se rompe).

import AMERICA from './america.js';   // siluetas reales de los países (Natural Earth 1:50m)

const P = (lt, s) => lt / (s.t1 - s.t0);
const mix = (a, b, k) => a + (b - a) * k;
const cam = (w, pos, tgt) => { w.cam.position.set(...pos); w.cam.lookAt(...tgt); };

// ---------------------------------------------------------------- ZONA SEGURA DEL TEXTO
const TEXTO = .49;
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0, cy = null }) {
  const d = Math.max(((yTop - yBot) * aire) / (.536 * (1 - texto)), ancho / .3015);
  const yc = (cy !== null ? cy : (yBot + yTop) / 2) + .536 * d * texto / 2;
  cam(w, [cx, yc + tilt, cz + d], [cx, yc, cz]);
  return d;
}

// ---------------------------------------------------------------- paleta: UNA familia, AZUL
// (JP, 4 dic: "en todas las escenas el cielo azul"; el único color de marca es el amarillo)
const CIELO = '#8CC4E6', CIELO_ALTO = '#4E8CC0', CIELO_GRIS = '#8A97A4', CIELO_PLOMO = '#55606B';
const SUELO = '#C8BC9C', ASFALTO = '#6C6862', ACERA = '#B9B1A0';
const VERDE = '#5E8A48', VERDE_OSC = '#3C5F33';
const TINTA = '#20282E', CREMA = '#F6F0DE', PIEDRA = '#E6DEC9';
const GORRA_PRENSA = '#2A3444';   // ver nota en la multitud del Nasdaq
const MARCA = '#FFE600', MARCA_AZUL = '#2D3277';
const ALTO_PERSONA = 2.35;
const MIRA_CAMARA = -.12, MIRA_AVANZA = -.40;      // nunca -1.05: la cara se rompe

// Con gorra, hairStyle 'side': cine.js suprime el volumen de arriba solo en ese estilo, así que
// 'mop' y 'short' hacen que el pelo atraviese la gorra. Lo cazó JP en la hoja de QA.
const OPERARIO = s => ({ shirt: MARCA, pants: '#2E3A47', shoes: '#E8E3D8',
  hair: ['#2A1D14', '#3B2A1E', '#1C1410', '#4A3524'][s % 4],
  hairStyle: s % 2 ? 'bald' : 'side', cap: s % 2 ? MARCA : null, seed: 60 + s });
const FUNDADOR = { shirt: '#4C6E8A', pants: '#2E3240', shoes: '#DED8CA', hair: '#241A12', hairStyle: 'side', seed: 17 };
const TRAJE = { shirt: '#23262F', pants: '#23262F', shoes: '#1A1A1A', hair: '#2A1D14', hairStyle: 'short', collar: 'suit', tie: '#8E2F2F', seed: 23 };
const PASANTE = s => ({ shirt: ['#6B5B7E', '#4A6B6B', '#8C6B5B', '#5B6B8C', '#7E6A54'][s % 5], pants: '#2E3240',
  shoes: '#DADADA', hair: '#241A12', hairStyle: s % 2 ? 'short' : 'side', seed: 90 + s });

// =================================================================== CIELO (lo que pidió JP)
// Sol con halo y nubes de blobs, muy al fondo. Va en TODOS los mundos de exterior.
function cielo(L, w, { sol = [30, 40, -95], nubes = 8, alto = 26, ancho = 170, prof = -100, seed = 4, esc = 1 } = {}) {
  const { THREE } = L, r = L.rng(seed), g = new THREE.Group(); w.scene.add(g);
  // El sol. JP, 4 dic 2026: "hazlo más pequeño, está muy grande el sol. Y hazlo color naranja".
  // De 4.4 a 2.1 de radio y de crema a naranja; el halo baja en proporción o vuelve a comerse el cielo.
  const s = L.mesh(new THREE.SphereGeometry(2.1 * esc, 22, 16), L.emit('#FF9A3C', 2.3)); s.position.set(...sol); g.add(s);
  const halo = L.mesh(new THREE.SphereGeometry(3.4 * esc, 22, 16), L.emit('#FFB65E', .22)); halo.position.set(...sol); g.add(halo);
  const nube = [];
  for (let i = 0; i < nubes; i++) {
    const x = -ancho / 2 + r() * ancho, y = alto + r() * alto * .7, z = prof + r() * 24, e = (2.8 + r() * 2.6) * esc;
    for (let n = 0; n < 5; n++) nube.push([x + (n - 2) * e * .78, y + (r() - .5) * e * .45, z, e * (.55 + r() * .5)]);
  }
  g.add(L.blobs(nube, L.emit('#FDFBF6', .34)));
  w.cieloG = g; w.sol = s; w.halo = halo;
  return g;
}

// =================================================================== TEXTURAS COMPARTIDAS
// La fachada con ventanas. Devuelve DOS texturas con el mismo sorteo:
//   .map  — el color: pared clara, ventanas encendidas cálidas, apagadas oscuras.
//   .luz  — el mapa emisivo: NEGRO en todo salvo las ventanas encendidas.
// JP, 4 dic 2026: "el color de los edificios se va haciendo más oscuro, ¿por qué?". Porque el
// emissiveMap era la MISMA textura que el color: al bajar emissiveIntensity para apagar las
// ventanas se apagaba el edificio entero, pared incluida. Con un mapa emisivo aparte, la
// intensidad solo toca las ventanas y la pared conserva su color.
function texVentana(L, { filas = 6, cols = 4, encendidas = .45, seed = 5 } = {}) {
  const sorteo = [];
  { const r = L.rng(seed);
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) sorteo.push(r() < encendidas); }
  const rejilla = (g, cw, ch, pinta) => {
    const mx = cw * .10, my = ch * .10, aw = (cw - mx * 2) / cols, ah = (ch - my * 2) / filas;
    let k = 0;
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
      const on = sorteo[k++];
      const col = pinta(on); if (!col) continue;
      g.fillStyle = col;
      g.fillRect(mx + i * aw + aw * .14, my + j * ah + ah * .14, aw * .72, ah * .66);
    }
  };
  const map = L.canvasTex((g, cw, ch) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, cw, ch);
    rejilla(g, cw, ch, on => on ? 'rgba(255,238,190,1)' : 'rgba(46,58,70,.80)');
  }, 128, 192);
  const luz = L.canvasTex((g, cw, ch) => {
    g.fillStyle = '#000000'; g.fillRect(0, 0, cw, ch);
    rejilla(g, cw, ch, on => on ? '#FFFFFF' : null);
  }, 128, 192);
  return { map, luz };
}
function vestirVentanas(L, mat, anchoCara, altoPiso, tex) {
  const rep = t => { const c = t.clone(); c.needsUpdate = true;
    c.wrapS = c.wrapT = L.THREE.RepeatWrapping; c.repeat.set(1 / anchoCara, 1 / altoPiso); return c; };
  const m = mat.clone();
  m.map = rep(tex.map); m.emissiveMap = rep(tex.luz);
  m.emissive = new L.THREE.Color('#FFE6B0'); m.emissiveIntensity = .0;
  return m;
}
function fila_de_coches(L, { n = 7, x0 = -22, paso = 7.5, z = 0, col = '#5A5651', seed = 3 } = {}) {
  const { rbox, clay2, merged } = L, r = L.rng(seed), piezas = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * paso + r() * 1.4, l = 2.6 + r() * .9;
    const cuerpo = rbox(l, .62, 1.3, .18, clay2(col)); cuerpo.position.set(x, .52, z);
    const techo = rbox(l * .52, .48, 1.16, .16, clay2(col)); techo.position.set(x - .1, 1.04, z);
    piezas.push(cuerpo, techo);
    [-1, 1].forEach(s => [-1, 1].forEach(u => {
      const rd = rbox(.46, .46, .18, .22, clay2('#1E1A17'));
      rd.position.set(x + s * l * .32, .25, z + u * .62); piezas.push(rd);
    }));
  }
  return merged(piezas, clay2(col));
}
// Una camioneta de reparto. Librea verificada contra referencia/van_mexico.jpg y van_chile.jpg:
// amarilla entera, el logo en el PANEL CORREDIZO DEL MEDIO, texto azul marino debajo.
// La camioneta de reparto. Librea verificada contra referencia/van_mexico.jpg: amarilla entera, el logo
// en el panel corredizo de en medio, faldón oscuro abajo.
// JP, 4 dic 2026: "el vidrio del camión se está saliendo un poco y aparte como que no tiene un vidrio
// frontal... le faltan las puertas, los faros de luz, el escape que saque humo". Así que:
//  · parabrisas INCLINADO en la cara frontal del morro, no una lámina flotando sobre la caja de carga;
//  · ventanillas de la cabina hundidas en el costado del morro (z ±.99, dentro de la carrocería ±1.0);
//  · dos puertas con su línea de corte, manija y escalón;
//  · faros, intermitentes, calaveras, parrilla, defensas y espejos;
//  · escape con humo: g.humo(t) mueve tres bocanadas que suben y se desvanecen.
function camioneta(L, { logo = true } = {}) {
  const { THREE, clay2, rbox, imgPlane, emit } = L, g = new THREE.Group();
  const VIDRIO = clay2('#22323E', .42), OSCURO = clay2('#1C2A36'), CROMO = clay2('#9AA3A8');

  // ---------- carrocería
  const caja = rbox(4.6, 2.1, 2.1, .22, clay2(MARCA)); caja.position.set(-.5, 1.6, 0); g.add(caja);
  const morro = rbox(1.7, 1.35, 2.0, .26, clay2(MARCA)); morro.position.set(2.5, 1.1, 0); g.add(morro);
  const techoCab = rbox(1.5, .22, 1.9, .1, clay2(MARCA)); techoCab.position.set(2.45, 1.86, 0); g.add(techoCab);
  const faldon = rbox(4.6, .36, 2.12, .1, OSCURO); faldon.position.set(-.5, .62, 0); g.add(faldon);

  // ---------- PARABRISAS: en la cara de adelante, inclinado hacia atrás
  const para = rbox(.1, 1.0, 1.72, .06, VIDRIO);
  para.position.set(3.2, 1.62, 0); para.rotation.z = -.30; g.add(para);
  const marcoP = rbox(.06, 1.12, 1.84, .06, clay2('#E0CE12'));
  marcoP.position.set(3.16, 1.62, 0); marcoP.rotation.z = -.30; g.add(marcoP);

  // ---------- VENTANILLAS DE LA CABINA: hundidas en el costado del morro
  [-1, 1].forEach(u => {
    const v = rbox(1.15, .62, .06, .05, VIDRIO); v.position.set(2.42, 1.44, u * .99); g.add(v);
    const esp = rbox(.1, .3, .16, .04, OSCURO); esp.position.set(3.02, 1.56, u * 1.16); g.add(esp);   // espejo
    const bra = rbox(.06, .06, .22, .03, CROMO); bra.position.set(3.02, 1.5, u * 1.06); g.add(bra);
  });

  // ---------- PUERTAS de la cabina: línea de corte, manija y escalón
  [-1, 1].forEach(u => {
    const corte = rbox(.05, 1.0, .04, .02, clay2('#C9B70F')); corte.position.set(1.78, 1.1, u * 1.01); g.add(corte);
    const mani = rbox(.26, .07, .06, .03, CROMO); mani.position.set(2.1, 1.12, u * 1.03); g.add(mani);
    const esca = rbox(.5, .07, .2, .03, OSCURO); esca.position.set(2.3, .58, u * 1.0); g.add(esca);
  });
  // la puerta corrediza de la caja: su riel y su manija (es el panel donde va el logo)
  [-1, 1].forEach(u => {
    const riel = rbox(2.5, .05, .04, .02, clay2('#C9B70F')); riel.position.set(-1.1, 2.48, u * 1.06); g.add(riel);
    const m2 = rbox(.2, .06, .06, .03, CROMO); m2.position.set(.08, 1.28, u * 1.07); g.add(m2);
  });
  // puertas traseras: dos hojas con su junta al medio
  const junta = rbox(.05, 1.9, .06, .02, clay2('#C9B70F')); junta.position.set(-2.78, 1.6, 0); g.add(junta);
  [-1, 1].forEach(u => { const m = rbox(.06, .07, .22, .03, CROMO); m.position.set(-2.8, 1.5, u * .3); g.add(m); });

  // ---------- FAROS, intermitentes, parrilla y defensas
  const parrilla = rbox(.08, .34, 1.3, .04, OSCURO); parrilla.position.set(3.36, .92, 0); g.add(parrilla);
  const defD = rbox(.22, .3, 2.0, .08, OSCURO); defD.position.set(3.36, .58, 0); g.add(defD);
  const defT = rbox(.22, .28, 2.1, .08, OSCURO); defT.position.set(-2.86, .62, 0); g.add(defT);
  [-1, 1].forEach(u => {
    const faro = rbox(.1, .3, .42, .08, emit('#FFF6D8', 1.5)); faro.position.set(3.38, 1.06, u * .68); g.add(faro);
    const inter = rbox(.08, .16, .22, .05, emit('#FF9E1B', 1.1)); inter.position.set(3.37, .78, u * .82); g.add(inter);
    const cal = rbox(.08, .5, .24, .06, emit('#D8322B', 1.2)); cal.position.set(-2.88, 1.5, u * .82); g.add(cal);
  });

  // ---------- ruedas (con tapón) y ESCAPE
  [-1, 1].forEach(s => [-1, 1].forEach(u => {
    const x = s < 0 ? -1.6 : 2.2;
    const r = L.mesh(new THREE.CylinderGeometry(.46, .46, .3, 14), clay2('#1E1A17'));
    r.rotation.x = Math.PI / 2; r.position.set(x, .48, u * 1.02); g.add(r);
    const t = L.mesh(new THREE.CylinderGeometry(.2, .2, .34, 12), CROMO);
    t.rotation.x = Math.PI / 2; t.position.set(x, .48, u * 1.03); g.add(t);
  }));
  const tubo = L.mesh(new THREE.CylinderGeometry(.09, .09, .5, 10), clay2('#4A4440'));
  tubo.rotation.z = Math.PI / 2; tubo.position.set(-2.95, .5, -.62); g.add(tubo);

  // ---------- HUMO: tres bocanadas que salen del tubo, suben y se desvanecen
  const humo = [0, 1, 2].map(i => {
    const m = L.mesh(new THREE.SphereGeometry(.17, 12, 10), emit('#D8D4CC', .5));
    m.position.set(-3.2, .5, -.62); g.add(m); return m;
  });
  g.humo = t => humo.forEach((m, i) => {
    const k = ((t * .8 + i / 3) % 1);
    m.position.set(-3.2 - k * 1.5, .5 + k * .95, -.62 - k * .25);
    m.scale.setScalar(.5 + k * 2.1);
    m.material.opacity = (1 - k) * .5; m.material.transparent = true;
  });

  if (logo) [-1, 1].forEach(u => {
    const l = imgPlane('tira', 2.6, .83); l.position.set(-1.1, 1.72, u * 1.07);
    l.rotation.y = u > 0 ? 0 : Math.PI; g.add(l);
  });
  return g;
}

// El país dibujado en un canvas (para las placas): mismos polígonos, proyección y relleno.
// Devuelve una función px(lon01, lat01) para poder clavar chinchetas en coordenadas reales.
function dibujaPais(g, anillos, cw, ch, { pad = .08, relleno = '#E8D9A8', borde = '#6E7A62' } = {}) {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  anillos.forEach(r => r.forEach(([x, y]) => {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }));
  const k = Math.min(cw * (1 - pad * 2) / (x1 - x0), ch * (1 - pad * 2) / ((y1 - y0) * ASP));
  const ox = cw / 2 - (x0 + x1) / 2 * k, oy = ch / 2 + (y0 + y1) / 2 * k * ASP;
  const px = (x, y) => [ox + x * k, oy - y * k * ASP];      // la y del canvas crece hacia abajo
  g.beginPath();
  anillos.forEach(r => {
    r.forEach(([x, y], i) => { const [a, b] = px(x, y); i ? g.lineTo(a, b) : g.moveTo(a, b); });
    g.closePath();
  });
  g.fillStyle = relleno; g.fill();
  g.strokeStyle = borde; g.lineWidth = cw * .008; g.stroke();
  return px;
}

// Una silueta de país, extruida de los polígonos reales de america.js.
// Las coordenadas vienen normalizadas al cuadro [0,1]x[0,1] de una Mercator de 87° de ancho por 103.4 de
// alto, así que la y hay que estirarla ASP veces o el continente sale achatado.
// · modo mapa (por omisión): todos los países comparten el centro del cuadro, así encajan entre sí.
// · modo solo:true: el país se centra y se escala a su propia caja, para que llene una placa (Argentina).
const ASP = 1.1885;
function paisMesh(L, anillos, ancho, mat, prof = .5, { solo = false } = {}) {
  const { THREE } = L;
  let cx = .5, cy = .5, k = ancho;
  if (solo) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    anillos.forEach(r => r.forEach(([x, y]) => {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }));
    cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    k = Math.min(ancho / (x1 - x0), ancho * 1.4 / ((y1 - y0) * ASP));
  }
  const shapes = anillos.map(r => {
    const sh = new THREE.Shape();
    r.forEach(([x, y], i) => {
      const px = (x - cx) * k, py = (y - cy) * k * ASP;
      i ? sh.lineTo(px, py) : sh.moveTo(px, py);
    });
    sh.closePath(); return sh;
  });
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: prof, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 1 });
  geo.computeVertexNormals();
  return L.mesh(geo, mat);
}

const worlds = {

// ===================================================================================
// MUNDO 1 · 'reparto' — el centro de reparto y la calle de la entrega (escenas 1, 8, 9, 10)
// Rehecho contra referencia/bodega_pasillo.jpg y bodega_amplia.jpg: la estantería es AMARILLA,
// las columnas BLANCAS, el techo tiene lucernarios y de él cuelga una PANCARTA AMARILLA con el
// logotipo — que es justo "el logo en la primera imagen" que pidió JP, puesto donde de verdad
// está en una nave suya. El personal lleva CHALECO DE ALTA VISIBILIDAD amarillo verdoso.
// Tecnología de bodega (JP, punto 14): clasificadora de rodillos, brazo robot y pantalla de control.
// ===================================================================================
reparto(L) {
  const { THREE, clay2, rbox, actor, merged, blobs, imgPlane, label3d, plaque } = L;
  const w = L.cineWorld({ bg: CIELO, bg2: CIELO_ALTO, floor: SUELO, fog: [120, 460],
    hemi: .78, key: 3.3, keyPos: [-14, 22, 16], keyCol: '#FFF6E2',
    rim: 2.1, rimPos: [13, 12, -10], rimCol: '#CFE4F6', fill: .55 });
  cielo(L, w, { sol: [34, 50, -96], nubes: 9, seed: 4 });

  // ---------- la nave: piso, columnas blancas, vigas y lucernarios
  const nave = new THREE.Group(); w.scene.add(nave); w.nave = nave;
  const piso = L.mesh(new THREE.PlaneGeometry(64, 36), clay2('#D7D2C4', .95), false);
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, .01, -4); nave.add(piso);
  const pared = rbox(44, 13.5, .6, .1, clay2('#EDE8DA')); pared.position.set(0, 6.7, -14); nave.add(pared);
  const cols = [];
  [-15, -5, 5, 15].forEach(x => { const c = rbox(.9, 12, .9, .08, clay2('#FBF8F0')); c.position.set(x, 6, -11); cols.push(c); });
  nave.add(merged(cols, clay2('#FBF8F0')));
  const vigas = [];
  for (let i = -3; i <= 3; i++) { const v = rbox(42, .34, .34, .06, clay2('#C9C3B2')); v.position.set(0, 12.2, -12 + i * 3.4); vigas.push(v); }
  nave.add(merged(vigas, clay2('#C9C3B2')));
  // lucernarios: la nave real es clarísima porque entra luz por el techo
  w.lucernarios = [];
  for (let i = -2; i <= 2; i++) {
    const l = rbox(7, .2, 2.6, .05, L.emit('#FFFDF2', 1.5)); l.position.set(i * 9, 12.5, -8);
    nave.add(l); w.lucernarios.push(l);
  }
  w.lamparas = [];
  [-19, -12.5, 9.5, 16, 22].forEach(lx => {
    const g = new THREE.Group(); g.position.set(lx, 10.4, -6);
    const pan = L.mesh(new THREE.ConeGeometry(.95, .7, 18, 1, true), clay2('#8E8A80')); pan.position.y = -.1; g.add(pan);
    const foco = L.mesh(new THREE.SphereGeometry(.28, 14, 10), L.emit('#FFF4D0', 1.5)); foco.position.y = -.42; g.add(foco);
    nave.add(g); w.lamparas.push(foco);
  });

  // ---------- LA PANCARTA DEL TECHO, con el logotipo: el logo de la primera imagen
  const pancarta = new THREE.Group(); pancarta.position.set(-1, 9.4, -9.4); nave.add(pancarta); w.pancarta = pancarta;
  const lona = rbox(12.6, 4.3, .14, .06, clay2(MARCA)); pancarta.add(lona);
  const logoLona = imgPlane('tira', 11.8, 3.78); logoLona.position.set(0, 0, .1); pancarta.add(logoLona);
  [-1, 1].forEach(s => { const t = rbox(.07, 1.5, .07, .02, clay2('#4A4A46')); t.position.set(s * 5.6, 2.9, 0); pancarta.add(t); });
  // y el mismo logo en la pared del fondo, más chico, por si la cámara abre
  const logoPared = imgPlane('tira', 6.6, 2.11); logoPared.position.set(15, 6.4, -13.6); nave.add(logoPared);
  w.logoPared = logoPared;

  // ---------- la estantería: AMARILLA, como en las fotos de sus bodegas
  const estante = new THREE.Group(); estante.position.set(0, 0, -11.6); nave.add(estante);
  const marcos = [], cajas = [];
  for (let n = 0; n < 4; n++) {
    const balda = rbox(32, .18, 2.2, .04, clay2(MARCA)); balda.position.set(0, 1.5 + n * 2.2, 0); marcos.push(balda);
    for (let i = -10; i <= 10; i++) {
      const t = rbox(1.26, .78, 1.7, .1, clay2('#FFF'));
      t.position.set(i * 1.5, 2.0 + n * 2.2, 0); cajas.push(t);
    }
  }
  for (let i = -5; i <= 5; i++) { const p = rbox(.24, 8.6, 2.2, .04, clay2(MARCA)); p.position.set(i * 3, 4.3, 0); marcos.push(p); }
  estante.add(merged(marcos, clay2(MARCA)), merged(cajas, clay2('#D8CDB6')));

  // ---------- la clasificadora de rodillos + el brazo robot + la pantalla de control
  const banda = new THREE.Group(); banda.position.set(0, 0, -2.4); nave.add(banda);
  const mesa = rbox(34, .5, 2.0, .08, clay2('#8E8A80')); mesa.position.y = 1.5; banda.add(mesa);
  const rodillos = [];
  for (let i = -33; i <= 33; i++) { const r = rbox(.2, .2, 1.9, .09, clay2('#B8B2A4')); r.position.set(i * .5, 1.82, 0); rodillos.push(r); }
  banda.add(merged(rodillos, clay2('#B8B2A4')));
  const patas = [];
  for (let i = -7; i <= 7; i++) { const p = rbox(.22, 1.3, .22, .04, clay2('#6E6A62')); p.position.set(i * 2.4, .65, 0); patas.push(p); }
  banda.add(merged(patas, clay2('#6E6A62')));
  w.cajas = [];
  for (let i = 0; i < 16; i++) {
    const c = rbox(1.0, .72, 1.0, .07, clay2('#CBB68E'));
    const cinta = rbox(1.02, .14, .2, .02, clay2(MARCA)); cinta.position.y = .38;
    const gc = new THREE.Group(); gc.add(c, cinta); gc.position.set(-17 + i * 2.2, 2.28, 0);
    banda.add(gc); w.cajas.push(gc);
  }
  // brazo robot que toma una caja de la banda y la deja en el carro (lo que PASA en la escena)
  const robot = new THREE.Group(); robot.position.set(8.4, 0, -1.0); nave.add(robot); w.robot = robot;
  const pedestal = L.mesh(new THREE.CylinderGeometry(.5, .66, 1.3, 16), clay2('#E8E4DA')); pedestal.position.y = .65; robot.add(pedestal);
  const hombro = new THREE.Group(); hombro.position.y = 1.3; robot.add(hombro); w.robotH = hombro;
  const brazo1 = rbox(.3, 2.4, .3, .12, clay2(MARCA)); brazo1.position.y = 1.2; hombro.add(brazo1);
  const codo = new THREE.Group(); codo.position.y = 2.4; hombro.add(codo); w.robotC = codo;
  const brazo2 = rbox(.26, 1.9, .26, .1, clay2('#E8E4DA')); brazo2.position.y = .95; codo.add(brazo2);
  const pinza = rbox(.5, .22, .5, .06, clay2('#4A4A46')); pinza.position.y = 1.9; codo.add(pinza);
  // la pantalla de control, con la cuenta de paquetes
  const control = new THREE.Group(); control.position.set(-12.5, 0, -1.6); nave.add(control); w.control = control;
  const poste = rbox(.18, 2.6, .18, .04, clay2('#6E6A62')); poste.position.y = 1.3; control.add(poste);
  w.controlPant = plaque(2.4, 1.5, (g, cw, ch) => {
    g.fillStyle = '#132430'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = MARCA; g.fillRect(0, 0, cw, ch * .2);
    g.fillStyle = '#132430'; g.font = `700 ${ch * .13}px sans-serif`; g.fillText('PAQUETES / HORA', cw * .05, ch * .15);
    g.fillStyle = '#EAF6FF'; g.font = `800 ${ch * .42}px sans-serif`; g.fillText('54,180', cw * .06, ch * .68);
    g.fillStyle = MARCA; for (let i = 0; i < 9; i++) g.fillRect(cw * (.06 + i * .1), ch * .78, cw * .07, ch * (.04 + i * .015));
  }, 768);
  w.controlPant.position.set(0, 3.1, .1); control.add(w.controlPant);

  // ---------- cinco personas trabajando, con CHALECO de alta visibilidad y el logo
  w.op = [];
  const sitios = [[-7.5, 1.6], [-1.4, 2.4], [4.6, 1.2], [9.8, 3.0], [-12.5, 1.0]];
  sitios.forEach(([x, z], i) => {
    const a = actor(OPERARIO(i)); a.position.set(x, 0, z); a.rotation.y = i % 2 ? -.5 : .4; nave.add(a); w.op.push(a);
    const chaleco = rbox(1.0, .9, .62, .14, L.emit('#D8F24A', .22)); chaleco.position.set(0, 1.18, 0); a.add(chaleco);
    const l = imgPlane('iso', .44, .30); l.position.set(0, 1.24, .34); a.add(l);
    if (i % 2) { const gl = imgPlane('iso', .26, .18); gl.position.set(0, 2.22, .50); gl.rotation.x = -.1; a.add(gl); }
  });
  const scan = L.mesh(new THREE.BoxGeometry(.1, .1, 1.6), L.emit('#FF4D3D', 2));
  scan.position.set(-7.5, 1.95, .3); nave.add(scan); w.scan = scan;
  const carro = new THREE.Group(); carro.position.set(4.6, 0, 2.8); nave.add(carro); w.carro = carro;
  const plataforma = rbox(1.8, .16, 1.2, .04, clay2('#8E8A80')); plataforma.position.y = .62; carro.add(plataforma);
  [[-.7, -.45], [-.7, .45], [.7, -.45], [.7, .45]].forEach(([x, z]) => {
    const r = L.mesh(new THREE.CylinderGeometry(.18, .18, .1, 10), clay2('#211C18'));
    r.rotation.x = Math.PI / 2; r.position.set(x, .2, z); carro.add(r);
  });
  [0, 1, 2].forEach(n => { const c = rbox(.9, .64, .9, .07, clay2('#CBB68E')); c.position.set(0, 1.0 + n * .66, 0); carro.add(c); });

  // ---------- el portón y, detrás, la calle con CIELO
  const porton = new THREE.Group(); porton.position.set(18.5, 0, -2); nave.add(porton);
  const marco = [rbox(.5, 9.5, .5, .06, clay2('#C9C3B2')), rbox(.5, 9.5, .5, .06, clay2('#C9C3B2')), rbox(.5, .5, 7.4, .06, clay2('#C9C3B2'))];
  marco[0].position.set(0, 4.75, -3.5); marco[1].position.set(0, 4.75, 3.5); marco[2].position.set(0, 9.5, 0);
  porton.add(merged(marco, clay2('#C9C3B2')));

  // ---------- UNA SOLA camioneta de Mercado Libre (JP, 5 dic 2026: "que sea un solo camión de
  // Mercado Libre y a ese es al que vas siguiendo desde el centro de distribución hasta la casa.
  // Y si quieres en el fondo, que aparezcan más coches chiquitos"). Antes eran cuatro cruzando
  // en bucle: se pisaban entre sí, una se paraba delante del presentador en la escena final y,
  // como daban la vuelta DENTRO del cuadro, parecía que desaparecían.
  w.vans = [camioneta(L)];
  w.vans[0].position.set(23, 0, -5.5); w.vans[0].rotation.y = -.22;
  w.scene.add(w.vans[0]);
  w.van = w.vans[0];

  // El tráfico de fondo son coches chicos, en un carril MUY atrás (z −15) y que dan la vuelta en
  // x −34 / x 104, fuera de cualquier encuadre del video: así nunca se les ve aparecer ni
  // desaparecer, ni se cruzan por delante de nadie.
  w.coches = [];
  const COCHE_COL = ['#7A8A96', '#B4654A', '#5E7A64', '#8A7FA6', '#9AA3AC'];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(), l = 3.0;
    const cu = rbox(l, .62, 1.3, .18, clay2(COCHE_COL[i])); cu.position.y = .52; g.add(cu);
    const te = rbox(l * .52, .48, 1.16, .16, clay2(COCHE_COL[i])); te.position.set(-.1, 1.04, 0); g.add(te);
    [-1, 1].forEach(sx => [-1, 1].forEach(u => {
      const rd = L.mesh(new THREE.CylinderGeometry(.23, .23, .16, 10), clay2('#1E1A17'));
      rd.rotation.x = Math.PI / 2; rd.position.set(sx * l * .32, .25, u * .62); g.add(rd);
    }));
    g.position.set(-34 + i * 28, 0, -15 - i * 1.9);
    w.scene.add(g); w.coches.push(g);
  }

  // ---------- LOS CARGADORES: dos operarios suben cajas a la camioneta antes de que arranque
  // (JP, 5 dic 2026: "en la primera escena pues hay gente subiendo cajas hacia el camión").
  // Van en el mundo, no en la nave, porque acompañan a la camioneta en el portón.
  w.cargas = [];
  // Lo que alguien lleva EN LAS MANOS toca sus brazos a propósito: va en w.enBrazos para que
  // choques3d.js no lo cuente como interpenetración (ver la nota del detector).
  w.enBrazos = [];
  const META = [[17.6, -4.1], [17.6, -7.1]];
  [[16.8, -2.6], [16.4, -8.2]].forEach(([x, z], i) => {
    const a = actor(OPERARIO(3 + i)); a.position.set(x, 0, z); a.rotation.y = i ? -1.2 : 1.2;
    w.scene.add(a);
    const ch = rbox(1.0, .9, .62, .14, L.emit('#D8F24A', .22)); ch.position.set(0, 1.18, 0); a.add(ch);
    const lg = imgPlane('iso', .44, .30); lg.position.set(0, 1.24, .34); a.add(lg);
    const caja = new THREE.Group(); caja.add(rbox(.8, .6, .8, .07, clay2('#CBB68E')));
    const cinta = rbox(.82, .12, .18, .02, clay2(MARCA)); cinta.position.y = .32; caja.add(cinta);
    w.scene.add(caja);
    w.enBrazos.push([a, caja]);
    w.cargas.push({ a, caja, x, z, mx: META[i][0], mz: META[i][1], fase: i * .5 });
  });
  // JP, 5 dic 2026: "hay uno que literal agarra una caja, la suelta, agarra una caja, la suelta…
  // no hace mucho sentido. Ponlos caminando con cajas y ya está". Así que no hay ciclo de agacharse:
  // cada uno CAMINA con su caja de un extremo al otro de su recorrido, ida y vuelta, y nada más.
  w.cargando = (t, k = 1) => w.cargas.forEach((c, i) => {
    const f = t * .42 + c.fase * 3.1;
    const u = (1 - Math.cos(f)) / 2, v = Math.sin(f) / 2 * .42;
    const px = mix(c.x, c.mx, u), pz = mix(c.z, c.mz, u);
    c.a.position.set(px, 0, pz);
    const dx = (c.mx - c.x) * v, dz = (c.mz - c.z) * v, vel = Math.hypot(dx, dz);
    if (vel > .02) c.a.rotation.y = Math.atan2(dx, dz);
    L.pose(c.a, { walk: L.on2(t) * 2.8 * k, amp: .34 + vel * .5,
      armR: [1.35, .25, .35], armL: [1.35, -.25, .35], head: [.12, 0, 0], lid: .2 });
    c.caja.visible = true;
    c.caja.position.set(px + Math.sin(c.a.rotation.y) * 1.2, 1.35, pz + Math.cos(c.a.rotation.y) * 1.2);
    c.caja.rotation.y = c.a.rotation.y;
  });

  // ---------- EL OPERARIO DEL FONDO de la escena final: carga y SUELTA cajas sobre una tarima
  // (JP, 5 dic 2026: "al que está en el fondo ponle una caja en las manos, que está sosteniendo
  // cajas y soltando cajas"). Está detrás del presentador y no entra en el primer plano final.
  // (sin tarima ni pila: ya no deja la caja en ningún sitio, solo pasa cargándola)
  w.fondo = actor(OPERARIO(2)); w.fondo.position.set(2.3, 0, .2); w.scene.add(w.fondo);
  const chF = rbox(1.0, .9, .62, .14, L.emit('#D8F24A', .22)); chF.position.set(0, 1.18, 0); w.fondo.add(chF);
  const lgF = imgPlane('iso', .44, .30); lgF.position.set(0, 1.24, .34); w.fondo.add(lgF);
  w.cajaF = new THREE.Group(); w.cajaF.add(rbox(.8, .6, .8, .07, clay2('#CBB68E')));
  const cintaF = rbox(.82, .12, .18, .02, clay2(MARCA)); cintaF.position.y = .32; w.cajaF.add(cintaF);
  w.scene.add(w.cajaF);
  w.enBrazos.push([w.fondo, w.cajaF]);
  w.cargaFondo = t => {
    const f = t * .38, u = (1 - Math.cos(f)) / 2, v = Math.sin(f) / 2 * .38;
    // más atrás y a la derecha: en el primer plano del cierre (x −1.45 a 1.45) queda fuera de
    // cuadro, y en la escena del aviso se le ve caminando al fondo con su caja
    const A = [2.3, .2], B = [4.3, .2];
    const px = mix(A[0], B[0], u), pz = mix(A[1], B[1], u);
    w.fondo.position.set(px, 0, pz);
    const dx = (B[0] - A[0]) * v, dz = (B[1] - A[1]) * v, vel = Math.hypot(dx, dz);
    if (vel > .015) w.fondo.rotation.y = Math.atan2(dx, dz);
    L.pose(w.fondo, { walk: L.on2(t) * 2.4, amp: .3 + vel * .5,
      armR: [1.4, .22, .3], armL: [1.4, -.22, .3], head: [.12, 0, 0], lid: .2 });
    w.cajaF.position.set(px + Math.sin(w.fondo.rotation.y) * 1.2, 1.35, pz + Math.cos(w.fondo.rotation.y) * 1.2);
    w.cajaF.rotation.y = w.fondo.rotation.y;
  };

  // ---------- la calle de la entrega: fachadas, árboles, coches, peatones y LA CASA
  const calle = new THREE.Group(); calle.position.set(50, 0, 0); w.scene.add(calle); w.calle = calle;
  const texV = texVentana(L, { filas: 5, cols: 3, encendidas: .30, seed: 11 });
  w.fachadas = [];
  for (let i = 0; i < 6; i++) {
    const h = 7 + (i % 3) * 2.4, an = 5.4;
    const f = rbox(an, h, 4, .1, vestirVentanas(L, clay2(['#DCCBA6', '#B7C7D2', '#E4D9BC', '#C8D4C0'][i % 4]), an, 1.7, texV));
    f.position.set(-20 + i * 6, h / 2, -16); calle.add(f); w.fachadas.push(f);
  }
  for (let i = -3; i <= 4; i++) calle.add(L.tree(i * 7.5, -11.5, 1.05, VERDE));
  calle.add(fila_de_coches(L, { n: 6, x0: -18, paso: 6.4, z: -6.4, col: '#7A8A96', seed: 7 }));
  w.transeuntes = [];
  for (let i = 0; i < 5; i++) { const a = actor(PASANTE(i)); a.position.set(-12 + i * 5.5, 0, -1.4); a.rotation.y = i % 2 ? 1.5 : -1.5; calle.add(a); w.transeuntes.push(a); }

  // LA CASA, con más diseño y dos tonos (JP, punto 3). Y al FONDO: su cara frontal queda en
  // z = −9 + 2.5 = −6.5, y la camioneta pasa a z = +2 → ya no se encima (JP, punto 2).
  const casa = new THREE.Group(); casa.position.set(12.5, 0, -9); calle.add(casa); w.casa = casa;
  const cuerpoCasa = rbox(6.4, 5.4, 5, .12, clay2('#EFE3C6')); cuerpoCasa.position.y = 2.7; casa.add(cuerpoCasa);
  const zocalo = rbox(6.6, 1.1, 5.2, .1, clay2('#7E93A4')); zocalo.position.y = .55; casa.add(zocalo);
  const tejado = L.mesh(new THREE.ConeGeometry(4.9, 2.3, 4), clay2('#9B4F3C')); tejado.rotation.y = Math.PI / 4; tejado.position.y = 6.5; casa.add(tejado);
  const cornisa = rbox(6.9, .3, 5.5, .08, clay2('#FBF6E8')); cornisa.position.y = 5.5; casa.add(cornisa);
  const marcoP = rbox(2.1, 3.3, .2, .06, clay2('#3D6A7A')); marcoP.position.set(0, 1.65, 2.52); casa.add(marcoP);
  const puerta = rbox(1.5, 2.8, .22, .05, clay2('#2E5260')); puerta.position.set(0, 1.4, 2.6); casa.add(puerta);
  [[-2.1, 3.4], [2.1, 3.4]].forEach(([x, y]) => {
    const mv = rbox(1.7, 1.7, .14, .05, clay2('#FBF6E8')); mv.position.set(x, y, 2.52); casa.add(mv);
    const v = rbox(1.3, 1.3, .16, .05, clay2('#A9CDE2')); v.position.set(x, y, 2.58); casa.add(v);
    const maceta = rbox(1.4, .34, .36, .08, clay2('#A8563C')); maceta.position.set(x, 2.4, 2.72); casa.add(maceta);
    casa.add(L.blobs([[x - .3, 2.72, 2.76, .26], [x, 2.8, 2.78, .3], [x + .32, 2.7, 2.74, .24]], clay2(VERDE)));
  });
  const balcon = rbox(3.0, .22, .9, .06, clay2('#FBF6E8')); balcon.position.set(0, 3.9, 2.9); casa.add(balcon);
  w.vecina = actor(PASANTE(7)); w.vecina.position.set(.1, 0, 3.4); w.vecina.rotation.y = .1; casa.add(w.vecina);
  w.paquete = new THREE.Group(); w.paquete.position.set(.8, 1.0, 4.1); casa.add(w.paquete);
  const pc = rbox(.95, .7, .95, .07, clay2('#CBB68E')); w.paquete.add(pc);
  const pl = imgPlane('iso', .46, .32); pl.position.set(0, .06, .49); w.paquete.add(pl);

  // ---------- escena 8: EL MOSTRADOR DE UNA TIENDA, con alguien PAGANDO.
  // JP, 4 dic 2026: "como que no se entiende qué es eso, al menos yo no lo entiendo". Y tenía razón:
  // era un plano macro de 1.7 unidades de ancho sobre una terminal, una tarjeta y un teléfono
  // sueltos. Un objeto solo no cuenta una acción. Ahora la escena es la acción: una vendedora
  // detrás del mostrador, un cliente delante acercando el teléfono a la terminal, y la terminal
  // contestando APROBADO. Eso cualquiera lo reconoce en medio segundo.
  const most = new THREE.Group(); most.position.set(-4, 0, 7.8); w.scene.add(most); w.most = most;
  const tabla = rbox(4.6, .22, 1.7, .06, clay2('#A58A62')); tabla.position.y = 1.5; most.add(tabla);
  const frente = rbox(4.6, 1.5, .18, .05, clay2('#8A7050')); frente.position.set(0, .75, .76); most.add(frente);
  const zocaloM = rbox(4.6, .2, 1.7, .04, clay2("#6E5A40")); zocaloM.position.y = .1; most.add(zocaloM);
  const rotMost = imgPlane('tira', 2.2, .70); rotMost.position.set(-1.0, .92, .87); most.add(rotMost);

  // LA TERMINAL: la Point Mini de verdad (JP mandó la foto del producto el 4 dic 2026).
  // Amarilla, con la banda de arriba (logo + icono sin contacto), la pantalla clara con el logo
  // y el teclado de dieciséis botones redondos negros, con el rojo y el verde abajo a la derecha.
  // Inclinada −.30 rad, la esquina baja del cuerpo cae .107 por debajo del origen del grupo,
  // así que a y 1.61 (la tapa) la terminal se METÍA en la mesa. Se apoya a 1.72.
  const term = new THREE.Group(); term.position.set(-.1, 1.72, -.16); term.rotation.set(-.30, -.22, 0);
  most.add(term); w.term = term;
  const cuerpoT = rbox(.86, 1.42, .14, .09, clay2('#F2D81A'));
  cuerpoT.position.y = .62; term.add(cuerpoT);
  const bandaT = imgPlane('tira', .5, .16); bandaT.position.set(-.08, 1.12, .08); term.add(bandaT);
  const nfc = L.mesh(new THREE.TorusGeometry(.055, .012, 8, 20, Math.PI), clay2('#1F2328'));
  nfc.position.set(.3, 1.12, .08); nfc.rotation.z = -Math.PI / 2; term.add(nfc);
  w.termPant = plaque(.62, .36, (g, cw, ch) => {
    g.fillStyle = '#DCEDF2'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#1F2328'; g.textAlign = 'center';
    g.font = `800 ${ch * .22}px sans-serif`; g.fillText('APROBADO', cw * .5, ch * .40);
    g.font = `800 ${ch * .30}px sans-serif`; g.fillText('$ 1,250', cw * .5, ch * .80);
    g.textAlign = 'left';
  }, 512);
  w.termPant.position.set(0, .86, .08); term.add(w.termPant);
  // el teclado: cuatro filas de cuatro
  const TEC = [['1', '2', '3', 'OFF'], ['4', '5', '6', 'BORRA'], ['7', '8', '9', 'ROJO'], ['*', '0', '#', 'VERDE']];
  TEC.forEach((fila, r) => fila.forEach((t2, c2) => {
    const col = t2 === 'ROJO' ? '#E0463C' : t2 === 'VERDE' ? '#2FA84F' : t2 === 'BORRA' ? '#F2D81A' : '#1F2328';
    const b2 = L.mesh(new THREE.CylinderGeometry(.075, .075, .03, 16), clay2(col));
    b2.rotation.x = Math.PI / 2;
    b2.position.set(-.27 + c2 * .18, .56 - r * .17, .08); term.add(b2);
    if (t2.length === 1) {
      const et = plaque(.1, .1, (g, cw, ch) => {
        g.clearRect(0, 0, cw, ch); g.fillStyle = '#F4F2E6'; g.textAlign = 'center';
        g.font = `800 ${ch * .8}px sans-serif`; g.fillText(t2, cw * .5, ch * .78);
      }, 64);
      et.position.set(-.27 + c2 * .18, .56 - r * .17, .098); term.add(et);
    }
  }));
  w.termLuz = imgPlane('iso', .2, .139, { emissive: 1.2 });
  w.termLuz.position.set(-.08, 1.12, .085); term.add(w.termLuz);

  // LA TARJETA: la débito real es NEGRA, con "MERCADO PAGO" grabado en grande, chip, el icono
  // sin contacto, la palabra debit y los dos círculos de Mastercard. No es la crema con franja
  // amarilla que yo había inventado.
  w.tarjeta = new THREE.Group(); w.tarjeta.position.set(-1.25, 2.03, -.12); most.add(w.tarjeta);
  const cara = plaque(1.02, .64, (g, cw, ch) => {
    g.fillStyle = '#1B2430'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#28333F';                                        // el grabado, apenas más claro
    g.font = `800 ${ch * .20}px sans-serif`;
    g.fillText('MER', cw * .06, ch * .32); g.fillText('CADO', cw * .06, ch * .54);
    g.fillText('PAGO', cw * .06, ch * .76);
    g.fillStyle = '#E8E4D8'; g.fillRect(cw * .20, ch * .13, cw * .13, ch * .18);   // el chip
    g.strokeStyle = '#B8B2A4'; g.lineWidth = cw * .004;
    g.beginPath(); g.moveTo(cw * .20, ch * .22); g.lineTo(cw * .33, ch * .22); g.stroke();
    g.strokeStyle = '#F2F0E8'; g.lineWidth = cw * .012;              // el icono sin contacto
    [.03, .055, .08].forEach(r2 => { g.beginPath();
      g.arc(cw * .40, ch * .22, cw * r2, -0.9, 0.9); g.stroke(); });
    g.fillStyle = '#F2F0E8'; g.font = `700 ${ch * .085}px sans-serif`;
    g.fillText('debit', cw * .60, ch * .80);
    g.fillStyle = '#E8392B'; g.beginPath(); g.arc(cw * .80, ch * .76, cw * .055, 0, 7); g.fill();
    g.fillStyle = '#F2A024'; g.beginPath(); g.arc(cw * .87, ch * .76, cw * .055, 0, 7); g.fill();
  }, 640);
  w.tarjeta.add(cara);
  const cantoT = rbox(1.02, .64, .035, .05, clay2('#1B2430')); cantoT.position.z = -.02; w.tarjeta.add(cantoT);
  const isoTj = imgPlane('iso', .17, .118); isoTj.position.set(-.37, -.2, .012); w.tarjeta.add(isoTj);
  w.tarjeta.rotation.set(-.14, .20, -.02);
  const atril = rbox(.52, .1, .3, .04, clay2('#6E5A40')); atril.position.set(-1.25, 1.66, -.08); most.add(atril);   // .05/2 por encima de la tapa (1.61)

  // EL TELÉFONO con la app: la pantalla de inicio real de Mercado Pago (captura de JP) —
  // cabecera amarilla con el saludo, el saldo grande, el botón azul de ingresar dinero, las dos
  // tarjetas y la barra de abajo.
  w.tele = new THREE.Group(); most.add(w.tele);
  const carcasa = rbox(.46, .92, .06, .07, clay2('#22262B')); w.tele.add(carcasa);
  w.telePant = plaque(.40, .84, (g, cw, ch) => {
    g.textAlign = 'left';
    g.fillStyle = '#F7F7F4'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = MARCA; g.fillRect(0, 0, cw, ch * .17);                       // cabecera amarilla
    g.fillStyle = '#1F2328'; g.font = `700 ${ch * .028}px sans-serif`;
    g.fillText('9:41', cw * .08, ch * .035);
    g.fillStyle = '#2D3277'; g.beginPath(); g.arc(cw * .13, ch * .085, cw * .045, 0, 7); g.fill();
    g.fillStyle = '#1F2328'; g.font = `800 ${ch * .042}px sans-serif`;
    g.fillText('Hola, Andrés', cw * .22, ch * .095);
    g.fillStyle = '#FFFFFF'; g.fillRect(0, ch * .17, cw, ch * .83);
    g.fillStyle = '#6A7480'; g.font = `700 ${ch * .030}px sans-serif`;
    ['Saldo', 'Apartados', 'Cripto'].forEach((t2, i) => g.fillText(t2, cw * (.08 + i * .30), ch * .215));
    g.fillStyle = '#1F2328'; g.font = `800 ${ch * .075}px sans-serif`;
    g.fillText('$ 2,000', cw * .08, ch * .305);
    g.fillStyle = '#2FA84F'; g.font = `700 ${ch * .028}px sans-serif`;
    g.fillText('Generando ganancias', cw * .08, ch * .345);
    g.fillStyle = '#3049C7'; g.beginPath();                                    // el botón azul
    g.roundRect(cw * .07, ch * .375, cw * .48, ch * .065, ch * .033); g.fill();
    g.fillStyle = '#FFFFFF'; g.font = `700 ${ch * .030}px sans-serif`;
    g.fillText('Ingresar dinero', cw * .12, ch * .417);
    g.fillStyle = '#3049C7'; g.font = `700 ${ch * .030}px sans-serif`;
    g.fillText('Ver CLABE', cw * .63, ch * .417);
    const linea = (y, t2, cc) => {
      g.strokeStyle = '#E4E6E2'; g.lineWidth = cw * .006;
      g.beginPath(); g.roundRect(cw * .07, ch * y, cw * .86, ch * .075, ch * .02); g.stroke();
      g.fillStyle = '#1F2328'; g.font = `700 ${ch * .030}px sans-serif`;
      g.fillText(t2, cw * .11, ch * (y + .048));
      g.fillStyle = '#E8392B'; g.beginPath(); g.arc(cw * .78, ch * (y + .038), cw * .026, 0, 7); g.fill();
      g.fillStyle = cc; g.beginPath(); g.arc(cw * .83, ch * (y + .038), cw * .026, 0, 7); g.fill();
    };
    linea(.475, 'Tarjeta Debit', '#F2A024');
    g.fillStyle = '#1F2328'; g.font = `800 ${ch * .034}px sans-serif`;
    g.fillText('Tarjeta de crédito', cw * .08, ch * .615);
    g.fillStyle = '#3049C7'; g.font = `700 ${ch * .028}px sans-serif`;
    g.fillText('Administrar →', cw * .08, ch * .655);
    g.fillStyle = '#6A7480'; g.font = `700 ${ch * .026}px sans-serif`;
    g.fillText('Límite disponible', cw * .08, ch * .715);
    g.fillText('Consumo del mes', cw * .55, ch * .715);
    g.fillStyle = '#1F2328'; g.font = `800 ${ch * .042}px sans-serif`;
    g.fillText('$ 750', cw * .08, ch * .765); g.fillText('$ 300', cw * .55, ch * .765);
    g.fillStyle = MARCA; g.beginPath(); g.arc(cw * .12, ch * .845, cw * .035, 0, 7); g.fill();
    g.fillStyle = '#49525A'; g.font = `700 ${ch * .026}px sans-serif`;
    g.fillText('Hasta 24 MSI en Mercado Libre', cw * .20, ch * .855);
    g.fillStyle = '#EFEFEC'; g.fillRect(0, ch * .90, cw, ch * .10);            // la barra de abajo
    g.fillStyle = '#3049C7'; g.beginPath(); g.arc(cw * .5, ch * .945, cw * .055, 0, 7); g.fill();
    g.fillStyle = '#9AA3AC';
    [.14, .30, .70, .87].forEach(x => { g.beginPath(); g.arc(cw * x, ch * .945, cw * .028, 0, 7); g.fill(); });
  }, 640);
  w.telePant.position.set(0, 0, .04); w.tele.add(w.telePant);
  w.teleLogo = imgPlane('iso', .12, .083, { emissive: .9 });
  w.teleLogo.position.set(-.14, .355, .05); w.tele.add(w.teleLogo);

  // LAS DOS PERSONAS: la vendedora detrás del mostrador y el cliente delante, de perfil
  // La cabeza del cliente caía justo delante de la terminal y de la tarjeta: se va al borde
  // derecho del cuadro y la tarjeta al izquierdo, así los tres objetos se ven a la vez.
  w.vende = actor(OPERARIO(2)); w.vende.position.set(-6.6, 0, 5.8); w.vende.rotation.y = .62;
  w.scene.add(w.vende);
  w.cliente = actor(PASANTE(6)); w.cliente.position.set(-2.55, 0, 10.3); w.cliente.rotation.y = Math.PI - .55;
  w.scene.add(w.cliente);
  // el teléfono viaja con la mano del cliente: se coloca a mano en la escena, no cuelga del hueso
  w.telePos = k => {
    // inclinado −.75 rad su esquina baja cae .357: a y 1.92 el teléfono se metía en la tapa (1.61)
    w.tele.position.set(mix(2.0, .50, k), mix(2.22, 2.04, k), mix(1.5, .42, k));
    w.tele.rotation.set(mix(-.35, -.75, k), mix(-.5, -.25, k), 0);
  };
  w.telePos(0);
  // una caja y una bolsa sobre el mostrador: es una tienda, no un laboratorio
  const cajita2 = rbox(.6, .5, .5, .06, clay2('#CBB68E')); cajita2.position.set(1.72, 1.86, -.1); most.add(cajita2);
  const isoCaja = imgPlane('iso', .34, .236); isoCaja.position.set(1.72, 1.9, .16); most.add(isoCaja);

  // ---------- escena 9: el pizarrón del aviso. Mide 6.4 de ancho → d ≈ 21 y aire.
  // "QUÉ HACER CON TU AGUINALDO O TU PRIMA" (37) a 84 px: 37×.62×84 + 2×37 = 1,999 ≤ 2048. Cabe.
  const aviso = label3d('ESTE DOMINGO\nQUÉ HACER CON TU AGUINALDO\nO TU PRIMA DE DICIEMBRE', 6.4, 2.9,
    { bg: '#F7F3E6', ink: TINTA, font: '800 86px Unbounded', pw: 2048, ls: 2 });
  aviso.position.set(0, 5.4, -5.5); w.scene.add(aviso); w.aviso = aviso;

  // ---------- escena 10: el personaje del cierre (primer plano)
  w.per = actor(OPERARIO(0)); w.per.position.set(0, 0, 6.4); w.scene.add(w.per);
  const chalecoP = rbox(1.0, .9, .62, .14, L.emit('#D8F24A', .22)); chalecoP.position.set(0, 1.18, 0); w.per.add(chalecoP);
  const perLogo = imgPlane('iso', .44, .30); perLogo.position.set(0, 1.24, .34); w.per.add(perLogo);

  // ---------- API del mundo: cada escena fija TODO, aunque sea para apagarlo
  w.corre = t => { w.cajas.forEach((c, i) => { c.position.x = ((-17 + i * 2.2 + t * 2.6) % 37 + 37) % 37 - 18.5; }); };
  // JP, 5 dic 2026: "están haciendo una actividad, pero no se están trasladando… se ve muy raro".
  // Cada operario tiene una RONDA de ida y vuelta: va del estante a la banda, recorre la banda,
  // lleva una caja al carro. Se mueven de verdad, y la zancada crece con la velocidad para que
  // ninguno patine. El del brazo robot es el único que se queda, porque está operándolo.
  // JP, 5 dic 2026: "hay un personaje que está pasando a través de unas cajas". Era el operario 2:
  // su ronda cruzaba por x 5.8 · z 1.1–4.6 y el carro de las cajas oscila entre x 3.4 y 5.8 a
  // z 2.8, así que lo atravesaba cada vuelta. Ahora pasa por x 7.2, fuera del carro (que llega a
  // 6.25 con su caja), y el 1 se para en 1.8 en vez de 2.6, que es donde empieza el carro.
  const RONDAS = [[[-8.6, 4.6], [-6.4, 1.3]], [[-3.0, 2.4], [1.8, 2.4]], [[7.2, 4.8], [7.2, 1.1]],
                  [[9.8, 3.0], [9.8, 3.0]], [[-14.0, 1.0], [-10.2, 1.0]]];
  w.ronda = t => w.op.forEach((a, i) => {
    const [A, B] = RONDAS[i], f = t * (.42 + i * .05) + i * 1.7;
    const u = (1 - Math.cos(f)) / 2, v = Math.sin(f) / 2 * (.42 + i * .05);   // u posición, v velocidad
    a.position.set(mix(A[0], B[0], u), 0, mix(A[1], B[1], u));
    const dx = (B[0] - A[0]) * v, dz = (B[1] - A[1]) * v, vel = Math.hypot(dx, dz);
    if (vel > .02) a.rotation.y = Math.atan2(dx, dz);
    return vel;
  });
  w.trabaja = (t, k = 1) => {
    const q = L.on2(t);
    w.ronda(t);
    L.pose(w.op[0], { walk: q * 3.0, amp: .42, armR: [.9 + Math.sin(q * 3.1) * .35, .2, .5], armL: [.3, -.15, .3], head: [.25, -.2, 0], lid: .2, smile: .2 });
    L.pose(w.op[1], { walk: q * 3.4, amp: .5, armR: [1.1, .1, .9], armL: [1.1, -.1, .9], head: [.1, .15, 0], lid: .2, smile: .25 });
    L.pose(w.op[2], { walk: q * 2.8, amp: .40, armR: [1.3 + Math.sin(q * 2.2) * .5, .25, .4], armL: [1.1 + Math.cos(q * 2.2) * .4, -.25, .4], head: [.2, .1, 0], lid: .2, smile: .3 });
    L.pose(w.op[3], { armR: [.8 + Math.sin(q * 2.7 + 1) * .4, .3, .7], armL: [.8 + Math.sin(q * 2.7) * .4, -.3, .7], head: [.3, -.1, 0], lid: .2, smile: .2 });
    L.pose(w.op[4], { walk: q * 3.2, amp: .44, armR: [1.0 + Math.sin(q * 1.9) * .3, .2, .6], armL: [.9, -.2, .5], head: [.15, .35, 0], lid: .2, smile: .25 });
    w.scan.material.emissiveIntensity = (Math.sin(t * 7) > .6 ? 2.4 : .05) * k;
    w.carro.position.x = 4.6 + Math.sin(t * .5) * 1.2;
    // el brazo robot: gira, baja a la banda, sube y deja la caja (un ciclo de 4 s)
    const ci = (t % 4) / 4;
    w.robotH.rotation.y = Math.sin(ci * Math.PI * 2) * .9;
    w.robotC.rotation.z = -.5 + Math.sin(ci * Math.PI * 2 + 1.2) * .45;
    w.transeuntes.forEach((a, i) => {
      // el bucle mide 44 y va de −22 a 22 (28 a 72 en el mundo): los dos extremos quedan fuera
      // del cuadro de llegada (57.9 a 67.1), así que no se ve aparecer ni desaparecer a nadie
      const dir = i % 2 ? 1 : -1, lar = 44;
      a.position.x = ((-20 + i * 8.5 + dir * t * 1.8) % lar + lar) % lar - 22;
      a.rotation.y = dir * 1.5;
      L.pose(a, { walk: q * 3 + i, amp: .45, head: [.05, dir * 1.2, 0], lid: .2 });
    });
  };
  // el tráfico de fondo. El bucle mide 138 y empieza en −34, así que el salto cae en x −34 y en
  // x 104: los dos fuera de cuadro en todas las escenas de este mundo (la más abierta llega a 67).
  w.pasanVans = t => {
    w.coches.forEach((g, i) => {
      const dir = i % 2 ? 1 : -1;
      g.position.x = ((-34 + i * 28 + dir * t * (6 + i % 3)) % 138 + 138) % 138 - 34;
      g.position.z = -15 - i * 1.9;
      g.rotation.y = dir > 0 ? 0 : Math.PI;
    });
    w.van.humo(t);                           // el escape echa humo siempre, aunque esté parada
  };
  w.humean = t => w.van.humo(t);
  w.enciende = k => {
    w.lamparas.forEach(f => f.material.emissiveIntensity = 1.5 * k);
    w.lucernarios.forEach(l => l.material.emissiveIntensity = 1.5 * k);
    w.fachadas.forEach(f => f.material.emissiveIntensity = .35 * k);
  };
  w.paquetePos = k => { w.paquete.position.set(.8, mix(1.0, 1.35, k), mix(4.1, 3.6, k)); w.paquete.rotation.z = -.5 * k; };
  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  return w;
},

// ===================================================================================
// MUNDO 2 · 'baires' — el Obelisco, la 9 de Julio y el cuarto (escenas 2 y 5)
// Verificado (Gobierno de la Ciudad): Plaza de la República, cruce de Corrientes y 9 de Julio;
// 67.5 m; hormigón; se estrecha hacia arriba y remata en punta piramidal con cuatro ventanas.
// JP, puntos 1 y 4: "Buenos Aires no es así, es más azul, es más verde, hay muchos árboles…
// le hace falta nubes, el cielo azul, el sol". Contra referencia/obelisco.jpg: cielo azul claro,
// césped a los lados de la plaza, hileras de árboles en los camellones y edificios a los dos lados.
// Es 1999: nada de pantallas LED; letreros de neón sobre las cornisas.
// ===================================================================================
baires(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane, plaque, label3d } = L;
  const w = L.cineWorld({ bg: CIELO, bg2: CIELO_ALTO, floor: VERDE_OSC, fog: [200, 900],
    hemi: .80, key: 3.0, keyPos: [-18, 24, 16], keyCol: '#FFF7E6',
    rim: 2.0, rimPos: [16, 11, -12], rimCol: '#CFE6F8', fill: .55 });
  cielo(L, w, { sol: [-46, 44, -104], nubes: 11, alto: 30, ancho: 200, seed: 12, esc: 1.25 });

  // ---------- el obelisco
  const ob = new THREE.Group(); ob.position.set(0, 0, -22); w.scene.add(ob); w.ob = ob;
  const H = 24, base = 1.3, top = .7;
  const fuste = L.mesh(new THREE.CylinderGeometry(top, base, H, 4), clay2('#F4F0E4', .88));
  fuste.rotation.y = Math.PI / 4; fuste.position.y = H / 2; ob.add(fuste);
  const punta = L.mesh(new THREE.ConeGeometry(top * 1.42, 2.3, 4), clay2('#F4F0E4', .88));
  punta.rotation.y = Math.PI / 4; punta.position.y = H + 1.15; ob.add(punta);
  [0, 1, 2, 3].forEach(i => {
    const v = rbox(.2, .3, .06, .02, clay2('#4A4038'));
    const a = i * Math.PI / 2; v.position.set(Math.sin(a) * top * .98, H - .5, Math.cos(a) * top * .98);
    v.rotation.y = a; ob.add(v);
  });
  const plaza = L.mesh(new THREE.CylinderGeometry(7.5, 7.5, .3, 32), clay2('#D6CFBB', .95));
  plaza.position.y = .15; ob.add(plaza);
  // el CÉSPED de la Plaza de la República, que es lo que le faltaba de verde
  const cesped = L.mesh(new THREE.CylinderGeometry(15, 15, .16, 36), clay2(VERDE, .95));
  cesped.position.y = .08; ob.add(cesped);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; ob.add(L.tree(Math.sin(a) * 12.5, -30 + Math.cos(a) * 12.5 + 30, 1.1, VERDE)); }

  // ---------- la avenida: absurdamente ancha, camellones VERDES y muchos árboles
  const av = new THREE.Group(); w.scene.add(av); w.av = av;
  const asfalto = L.mesh(new THREE.PlaneGeometry(220, 30), clay2(ASFALTO, .96), false);
  asfalto.rotation.x = -Math.PI / 2; asfalto.position.set(0, .02, -14); av.add(asfalto);
  const rayas = [];
  for (let i = -26; i <= 26; i++) [-13, -18].forEach(z => {
    const r = rbox(2.4, .04, .2, .02, clay2('#E8E2CE')); r.position.set(i * 4.2, .05, z); rayas.push(r); });
  av.add(merged(rayas, clay2('#E8E2CE')));
  const camellones = [];
  [-20.5, -7.5].forEach(z => { const c = rbox(200, .34, 1.8, .06, clay2(VERDE)); c.position.set(0, .18, z); camellones.push(c); });
  av.add(merged(camellones, clay2(VERDE)));
  for (let i = -8; i <= 8; i++) { av.add(L.tree(i * 12, -20.5, 1.15, VERDE)); av.add(L.tree(i * 12 + 6, -7.5, .95, VERDE_OSC)); }

  // taxis NEGROS CON TECHO AMARILLO (el rasgo porteño) + colectivos + coches
  w.taxis = [];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    const cu = rbox(3.1, .72, 1.4, .2, clay2('#17181A')); cu.position.y = .6; g.add(cu);
    const te = rbox(1.6, .5, 1.3, .18, clay2(MARCA)); te.position.set(-.1, 1.2, 0); g.add(te);
    [-1, 1].forEach(s => [-1, 1].forEach(u => { const r = L.mesh(new THREE.CylinderGeometry(.26, .26, .16, 12), clay2('#0E0D0C'));
      r.rotation.x = Math.PI / 2; r.position.set(s * 1.0, .28, u * .68); g.add(r); }));
    g.position.set(-60 + i * 22, 0, -11 - (i % 2) * 6); av.add(g); w.taxis.push(g);
  }
  w.colectivos = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const cu = rbox(7.4, 2.5, 2.3, .18, clay2(['#C2603C', '#3A6BA8', '#4E8A5A', '#B8A23A'][i])); cu.position.y = 1.5; g.add(cu);
    const fr = rbox(7.2, .7, 2.32, .06, clay2('#EFEADA')); fr.position.y = 2.1; g.add(fr);
    g.position.set(-70 + i * 40, 0, -23); av.add(g); w.colectivos.push(g);
  }
  av.add(fila_de_coches(L, { n: 9, x0: -70, paso: 15, z: -17, col: '#8A94A0', seed: 21 }));

  // ---------- los edificios de la avenida, a los DOS lados (como en la foto)
  const texV = texVentana(L, { filas: 8, cols: 5, encendidas: .30, seed: 33 });
  w.edificios = [];
  const manzana = new THREE.Group(); w.scene.add(manzana);
  for (let i = 0; i < 11; i++) {
    if (i === 5) continue;                       // el hueco por el que se ve el Obelisco contra el cielo
    const an = 8.5, h = (i === 4 || i === 6 ? 9 : 13) + ((i * 7) % 4) * 3.5;
    const e = rbox(an, h, 9, .08, vestirVentanas(L, clay2(['#B9C3CC', '#A6B4C0', '#C4CBD2', '#AEBCC4'][i % 4]), an, 2.1, texV));
    e.position.set(-55 + i * 11, h / 2, -58); manzana.add(e); w.edificios.push(e);
    const loc = rbox(an * .9, 2.6, .4, .05, L.emit('#FFE8BE', .5)); loc.position.set(-55 + i * 11, 1.4, -53.4); manzana.add(loc);
    const neon = rbox(an * .55, 1.0, .2, .06, L.emit(['#FF7A4D', '#5BD2FF', '#FFD24D'][i % 3], 1.5));
    neon.position.set(-55 + i * 11, h + .8, -53.6); manzana.add(neon); w.edificios.push(neon);
  }
  // una SEGUNDA y una TERCERA hilera de torres más atrás, para que el fondo sea una ciudad y no
  // una fila (JP, 5 dic 2026: "pon más edificios en el fondo")
  [[-72, 2.0, '#9FAEB9'], [-84, 1.6, '#AEBCC4']].forEach(([z, esc, col], fila) => {
    for (let i = 0; i < 14; i++) {
      const an = 9.5, h = (10 + ((i * 5 + fila * 3) % 5) * 4.5) * esc / 2;
      const e = rbox(an, h, 9, .08, vestirVentanas(L, clay2(col), an, 2.1, texV));
      e.position.set(-78 + i * 12 + fila * 6, h / 2, z); manzana.add(e); w.edificios.push(e);
    }
  });

  // LA CASA por la que sube la cámara. JP, 5 dic 2026: "en la primera escena haces referencia a
  // que el cuarto de Buenos Aires es una casa, pero luego en esta escena a que está en un
  // edificio… no está homogéneo". Era una torre de 22 de alto; ahora es una casa de dos plantas,
  // hermana de la que recibe el paquete en la escena 1: mismo tejado a cuatro aguas y misma cornisa.
  const casaG = new THREE.Group(); casaG.position.set(8, 0, -4); w.scene.add(casaG); w.edif = casaG;
  // JP, 5 dic 2026: "la casa hazla un poco más pequeña, porque está muy grande, es del tamaño del
  // edificio, y pues evidentemente el edificio siempre es mucho más grande que una casa". Medía
  // 9 × 8.4 contra edificios de 13 a 23: ahora mide 6.4 × 5.4, exactamente la misma casa de dos
  // plantas de la escena 1, y se lee como una casa metida entre torres.
  const anE = 6.4, hE = 5.4, feE = 5, TM = .35;
  // JP, 5 dic 2026: "que entre por la ventana y que a través de la ventana ya se vea el personaje en
  // la computadora". Para eso la casa no puede ser un bloque macizo: es un CASCARÓN (fondo, costados
  // y una fachada partida en cuatro losas alrededor del hueco de la ventana), y el cuarto vive dentro.
  const mu = (an, al, fo, x, y, z) => { const m = rbox(an, al, fo, .06, clay2('#EFE3C6')); m.position.set(x, y, z); casaG.add(m); return m; };
  mu(anE, hE, TM, 0, hE / 2, -feE / 2 + TM / 2);
  mu(TM, hE, feE, -anE / 2 + TM / 2, hE / 2, 0);
  mu(TM, hE, feE, anE / 2 - TM / 2, hE / 2, 0);
  // la fachada, con el hueco de la ventana (x −2.5…−0.9, y 3.15…4.65)
  const zF = feE / 2 - TM / 2;
  mu(.7, hE, TM, -2.85, hE / 2, zF);
  mu(4.1, hE, TM, 1.15, hE / 2, zF);
  mu(1.6, 3.15, TM, -1.7, 1.575, zF);
  mu(1.6, .75, TM, -1.7, 5.025, zF);
  const zocaloC = rbox(anE + .2, 1.1, 5.2, .1, clay2('#7E93A4')); zocaloC.position.y = .55; casaG.add(zocaloC);
  const cornisaC = rbox(anE + .5, .3, 5.5, .08, clay2('#FBF6E8')); cornisaC.position.y = hE + .1; casaG.add(cornisaC);
  const tejadoC = L.mesh(new THREE.ConeGeometry(4.9, 2.3, 4), clay2('#9B4F3C'));
  tejadoC.rotation.y = Math.PI / 4; tejadoC.position.y = hE + 1.1; casaG.add(tejadoC);
  const marcoPC = rbox(2.1, 3.3, .2, .06, clay2('#3D6A7A')); marcoPC.position.set(0, 1.65, 2.52); casaG.add(marcoPC);
  const puertaC = rbox(1.5, 2.8, .22, .05, clay2('#2E5260')); puertaC.position.set(0, 1.4, 2.6); casaG.add(puertaC);
  // el marco es un MARCO (cuatro tiras), no una placa: una placa tapaba el hueco por el que se entra
  [[2.0, .2, -1.7, 4.85], [2.0, .2, -1.7, 2.95], [.2, 1.9, -2.6, 3.9], [.2, 1.9, -.8, 3.9]]
    .forEach(([an, al, x, y]) => { const m = rbox(an, al, .14, .05, clay2('#FBF6E8')); m.position.set(x, y, 2.52); casaG.add(m); });
  // el vidrio: casi transparente, para que por el hueco se vea el cuarto y el personaje
  const matV = L.emit('#FFE6B2', .35); matV.transparent = true; matV.opacity = .14;
  const vent = rbox(1.6, 1.5, .06, .03, matV); vent.position.set(-1.7, 3.9, 2.52); casaG.add(vent); w.ventana = vent;
  [[1.7, 3.9]].forEach(([x, y]) => {
    const mv = rbox(1.7, 1.7, .14, .05, clay2('#FBF6E8')); mv.position.set(x, y, 2.52); casaG.add(mv);
    const v = rbox(1.3, 1.3, .16, .05, clay2('#A9CDE2')); v.position.set(x, y, 2.58); casaG.add(v);
    const maceta = rbox(1.4, .34, .36, .08, clay2('#A8563C')); maceta.position.set(x, 2.9, 2.72); casaG.add(maceta);
    casaG.add(L.blobs([[x - .3, 3.22, 2.76, .26], [x, 3.3, 2.78, .3], [x + .32, 3.2, 2.74, .24]], clay2(VERDE)));
  });
  const balconC = rbox(3.0, .22, .9, .06, clay2('#FBF6E8')); balconC.position.set(0, 3.4, 2.9); casaG.add(balconC);
  // los vecinos de la casa: dos edificios que la encajonan, para que la diferencia de tamaño se vea
  // (la casa mide 6.4 de ancho y 5 de fondo en x 8 · z −4, o sea x 4.8–11.2 y z −6.5–−1.5:
  //  los vecinos van a z −11.5 y fuera de ese rango en x, para que nada se meta en nada)
  [[-13.5, 15], [13.5, 19]].forEach(([x, h], i) => {
    const an2 = 7.5;
    const e = rbox(an2, h, 8, .08, vestirVentanas(L, clay2(i ? '#C4CBD2' : '#A6B4C0'), an2, 2.1, texV));
    e.position.set(8 + x, h / 2, -14); w.scene.add(e); w.edificios.push(e);
  });

  // ---------- EL CUARTO: escritorio, monitor de tubo CON LA PÁGINA WEB, mapa de ARGENTINA
  const cuarto = new THREE.Group(); cuarto.position.set(120, 0, 0); w.scene.add(cuarto); w.cuarto = cuarto;
  const damero = L.canvasTex((g, cw, ch) => {
    g.fillStyle = '#5E6F7A'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#9FB2BC'; g.fillRect(0, 0, cw / 2, ch / 2); g.fillRect(cw / 2, ch / 2, cw / 2, ch / 2);
    g.strokeStyle = 'rgba(30,40,48,.35)'; g.lineWidth = cw * .03; g.strokeRect(0, 0, cw, ch);
  }, 64, 64);
  damero.wrapS = damero.wrapT = THREE.RepeatWrapping; damero.repeat.set(13, 11);
  const matSuelo = clay2('#8FA4AE', .9); matSuelo.map = damero;
  const suelo = L.mesh(new THREE.PlaneGeometry(26, 22), matSuelo, false);
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = .02; cuarto.add(suelo);
  // muros ALTOS (11) y anchos: el encuadre de estas escenas deja ver hasta y ~11, y con muros de 8
  // asomaba el cielo del mundo por encima. Un cuarto se lee cerrado cuando arriba hay pared, no cielo.
  const muro = rbox(30, 11, .4, .04, clay2('#EFE6CE')); muro.position.set(0, 5.5, -5); cuarto.add(muro);
  const muroL = rbox(.4, 11, 24, .04, clay2('#E4D9BE')); muroL.position.set(-8, 5.5, 1); cuarto.add(muroL);
  const muroR = rbox(.4, 11, 24, .04, clay2('#E4D9BE')); muroR.position.set(9.5, 5.5, 1); cuarto.add(muroR);
  // JP, 5 dic 2026: "en el cuarto siento que le hace falta el techo", luego "se sigue viendo el
  // cielo" y luego "el techo se ve mal". Tres intentos: faldones a dos aguas (losas diagonales
  // cruzando el cuadro), un plafón a y 8.1 a ras de los muros (se veía DE CANTO, como una repisa,
  // con el cielo por encima) y por fin este: un techo BAJO, a 6.2, más grande que la planta
  // (34 × 30) a y 10.6, con los muros subidos a 11: el encuadre llega a y ~11, así que arriba hay
  // pared y techo, nunca cielo, y el plafón se ve SIEMPRE por debajo.
  const bu = new THREE.Group(); bu.position.set(0, 0, 0); cuarto.add(bu);
  const plafon = rbox(34, .6, 30, .04, clay2('#EFE7D4')); plafon.position.y = 10.6; bu.add(plafon);
  const moldura = rbox(18.4, .3, 13.4, .05, clay2('#E0D5B8')); moldura.position.set(-.2, 10.2, -.4); bu.add(moldura);
  [-3.4, 2.6].forEach(z => {
    const viga = rbox(18.4, .3, .44, .04, clay2('#A58A62')); viga.position.set(-.2, 10.1, z); bu.add(viga);
  });
  const cableL = rbox(.06, 3.4, .06, .02, clay2('#6E6A62')); cableL.position.set(-.5, 8.1, -1.2); cuarto.add(cableL);
  const panta = L.mesh(new THREE.ConeGeometry(.72, .6, 16, 1, true), clay2('#E8E2CE'));
  panta.position.set(-.5, 6.1, -1.2); cuarto.add(panta);
  const focoC = L.mesh(new THREE.SphereGeometry(.22, 12, 10), L.emit('#FFF0CC', 1.4));
  focoC.position.set(-.5, 5.9, -1.2); cuarto.add(focoC);
  const escr = new THREE.Group(); escr.position.set(-1.5, 0, -2.4); cuarto.add(escr);
  const tablero = rbox(4.2, .14, 2.0, .04, clay2('#A58A62')); tablero.position.y = 1.5; escr.add(tablero);
  [[-1.9, -.85], [-1.9, .85], [1.9, -.85], [1.9, .85]].forEach(([x, z]) => {
    const p = rbox(.14, 1.5, .14, .03, clay2('#8A7050')); p.position.set(x, .75, z); escr.add(p); });
  // monitor de TUBO con LA PÁGINA WEB dentro (JP, punto 15: "la podrías poner en la computadora")
  const crt = new THREE.Group(); crt.position.set(-.7, 1.6, -.35); crt.rotation.y = .42; escr.add(crt); w.crt = crt;
  crt.add(rbox(1.5, 1.3, 1.45, .1, clay2('#E0D6BE')));
  crt.children[0].position.y = .72;
  const vidrio = rbox(1.18, .98, .1, .06, clay2('#132430')); vidrio.position.set(0, .76, .74); crt.add(vidrio);
  w.web = plaque(1.08, .86, (g, cw, ch) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = MARCA; g.fillRect(0, 0, cw, ch * .20);                        // la barra amarilla
    g.fillStyle = '#FFFFFF'; g.fillRect(cw * .34, ch * .055, cw * .58, ch * .085);   // el buscador
    g.fillStyle = '#9AA3AC'; g.font = `600 ${ch * .055}px sans-serif`; g.fillText('buscar productos…', cw * .37, ch * .122);
    g.fillStyle = '#EDF2F6'; g.fillRect(0, ch * .20, cw, ch * .07);             // la barra de categorías
    g.fillStyle = '#5A6670'; g.font = `600 ${ch * .045}px sans-serif`;
    ['Categorías', 'Ofertas', 'Vender', 'Ayuda'].forEach((t, i) => g.fillText(t, cw * (.04 + i * .25), ch * .252));
    for (let i = 0; i < 6; i++) {                                               // la rejilla de anuncios
      const x = cw * (.045 + (i % 3) * .325), y = ch * (.32 + Math.floor(i / 3) * .33);
      g.fillStyle = '#F4F5F3'; g.fillRect(x, y, cw * .28, ch * .30);
      g.fillStyle = ['#8FB4D6', '#D6B98F', '#A9C9A0', '#D69F9F', '#B3A9D6', '#D6CE8F'][i];
      g.fillRect(x + cw * .02, y + ch * .02, cw * .24, ch * .17);
      g.fillStyle = '#2E3942'; g.font = `800 ${ch * .055}px sans-serif`; g.fillText('$ ' + (120 + i * 37), x + cw * .02, y + ch * .255);
    }
  }, 640);
  w.web.position.set(0, .76, .80); crt.add(w.web);
  w.crtImg = imgPlane('retro', .62, .25, { emissive: .9 }); w.crtImg.position.set(-.26, 1.08, .82); crt.add(w.crtImg);
  const cpu = rbox(1.7, .5, 1.5, .06, clay2('#E4DCC4')); cpu.position.set(1.3, 1.82, -.3); escr.add(cpu);
  const tecla = rbox(1.5, .09, .55, .03, clay2('#D0C8B4')); tecla.position.set(-.5, 1.62, .62); escr.add(tecla);
  const taza = L.mesh(new THREE.CylinderGeometry(.14, .12, .24, 12), clay2('#A8563C')); taza.position.set(1.1, 1.69, .5); escr.add(taza);
  const silla = new THREE.Group(); silla.position.set(-1.4, 0, .9); cuarto.add(silla);
  silla.add(rbox(.9, .12, .9, .05, clay2('#6B5A44'))); silla.children[0].position.y = .9;
  const resp = rbox(.9, 1.0, .12, .05, clay2('#6B5A44')); resp.position.set(0, 1.45, -.4); silla.add(resp);

  // EL MAPA: ahora es ARGENTINA, rotulada, con el logo y chinchetas en las ciudades.
  // (JP, punto 5: "no se entiende qué es el mapa que está atrás… si es Argentina, especificar
  //  que es Argentina y hacer mejor ese mapa. Yo pondría también el logo ahí.")
  // JP, 4 dic 2026: "hay unos pines rojos que están en el mar". Eran posiciones a ojo sobre la
  // placa. El dibujo publica aquí su transformación y los alfileres salen de lon/lat de verdad.
  const AR = {};
  const mapa = plaque(2.8, 4.0, (g, cw, ch) => {
    g.fillStyle = '#F6F0DE'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#DCEAF2'; g.fillRect(0, 0, cw, ch);                          // el mar
    // La silueta REAL de Argentina, de los polígonos de Natural Earth que viven en america.js
    // (JP, 4 dic 2026: "lo mismo con el mapa de Argentina, exactamente lo mismo, por favor hay que cuidar eso").
    const arg = AMERICA.find(p => p.n === 'Argentina');
    const vec = AMERICA.filter(p => ['Chile', 'Uruguay', 'Paraguay', 'Bolivia', 'Brasil'].includes(p.n));
    const px = dibujaPais(g, arg.r, cw, ch, { pad: .12, relleno: '#E8D9A8', borde: '#6E7A62' });
    vec.forEach(p => {                                                          // los vecinos, apagados
      g.beginPath();
      p.r.forEach(r => { r.forEach(([x, y], i) => { const [a2, b2] = px(x, y); i ? g.lineTo(a2, b2) : g.moveTo(a2, b2); }); g.closePath(); });
      g.fillStyle = '#CBD8DE'; g.fill(); g.strokeStyle = '#A8B6BD'; g.lineWidth = cw * .005; g.stroke();
    });
    dibujaPais(g, arg.r, cw, ch, { pad: .12, relleno: '#E8D9A8', borde: '#6E7A62' });  // Argentina, encima
    g.fillStyle = '#394450'; g.font = `800 ${cw * .10}px sans-serif`;
    g.fillText('ARGENTINA', cw * .055, ch * .055);
    // las ciudades, en sus coordenadas de verdad (lon/lat → el cuadro normalizado de america.js)
    const LON0 = -119, LON1 = -32, YA = Math.log(Math.tan((45 - 56 / 2) * Math.PI / 180)) * 180 / Math.PI;
    const YB = Math.log(Math.tan((45 + 33.5 / 2) * Math.PI / 180)) * 180 / Math.PI;
    const uv = (lon, lat) => [(lon - LON0) / (LON1 - LON0),
      (Math.log(Math.tan((45 + lat / 2) * Math.PI / 180)) * 180 / Math.PI - YA) / (YB - YA)];
    g.font = `700 ${cw * .05}px sans-serif`;
    // Rosario queda pegada a Buenos Aires a esta escala y los rótulos se montan: tres bastan.
    // Mendoza y Córdoba están casi a la misma latitud: si las dos rotulan a la derecha, se montan.
    // Mendoza rotula a la IZQUIERDA de su punto (der: false).
    [['Buenos Aires', -58.4, -34.6, true], ['Córdoba', -64.2, -31.4, true],
     ['Mendoza', -68.8, -32.9, false]].forEach(([nom, lon, lat, der]) => {
      const [a2, b2] = px(...uv(lon, lat));
      g.fillStyle = '#C2362E'; g.beginPath(); g.arc(a2, b2, cw * .016, 0, 7); g.fill();
      g.fillStyle = '#394450'; g.textAlign = der ? 'left' : 'right';
      g.fillText(nom, a2 + (der ? cw * .028 : -cw * .028), b2 + cw * .018);
    });
    g.textAlign = 'left';
    AR.px = px; AR.uv = uv; AR.cw = cw; AR.ch = ch;
  }, 640);
  mapa.position.set(-3.2, 4.4, -4.72); cuarto.add(mapa); w.mapa = mapa;
  const cartelML = rbox(3.2, 1.5, .12, .08, clay2('#FBF8F0')); cartelML.position.set(.3, 5.6, -4.74); cuarto.add(cartelML);
  w.mapaLogo = imgPlane('tira', 2.9, .93); w.mapaLogo.position.set(.3, 5.6, -4.66); cuarto.add(w.mapaLogo);
  // siete ciudades argentinas de verdad (las tres rotuladas ya llevan su punto dibujado):
  // Rosario, Tucumán, Salta, Corrientes, Mar del Plata, Neuquén y Comodoro Rivadavia.
  w.alfileres = [];
  [[-60.6, -32.9], [-65.2, -26.8], [-65.4, -24.8], [-58.8, -27.5],
   [-57.5, -38.0], [-68.1, -38.9], [-67.5, -45.9]].forEach(([lon, lat]) => {
    const [cx2, cy2] = AR.px(...AR.uv(lon, lat));
    const a = L.mesh(new THREE.SphereGeometry(.09, 10, 8), clay2('#C2362E'));
    a.position.set(-3.2 + (cx2 / AR.cw - .5) * 2.8, 4.4 + (.5 - cy2 / AR.ch) * 4.0, -4.58);
    cuarto.add(a); w.alfileres.push(a);
  });

  w.fund = actor(FUNDADOR); w.fund.position.set(-2.6, 0, -.4); w.fund.rotation.y = .55; cuarto.add(w.fund);
  w.socio = actor(TRAJE); w.socio.position.set(.9, 0, -.2); w.socio.rotation.y = -.75; cuarto.add(w.socio);
  w.extra = new THREE.Group(); cuarto.add(w.extra);
  [[-5.4, -2.2], [3.6, -2.6]].forEach(([x, z]) => {
    const t = rbox(3.0, .12, 1.5, .04, clay2('#A58A62')); t.position.set(x, 1.5, z); w.extra.add(t);
    const m = rbox(1.1, 1.0, 1.1, .08, clay2('#E0D6BE')); m.position.set(x, 2.06, z - .2); w.extra.add(m);
    const p = rbox(.9, .74, .06, .03, L.emit('#FFFFFF', .7)); p.position.set(x, 2.18, z + .36); w.extra.add(p);
  });
  w.gente = [];
  [[-5.4, -1.0], [3.6, -1.3], [-1.0, -3.6]].forEach(([x, z], i) => {
    const a = actor(PASANTE(i)); a.position.set(x, 0, z); a.rotation.y = i - 1; w.extra.add(a); w.gente.push(a);
  });
  // LA PLACA DE eBAY, con su logotipo real (JP, punto 9)
  w.placa = new THREE.Group(); w.placa.position.set(-.1, 2.3, -1.3); cuarto.add(w.placa);
  const tabl = rbox(2.1, .78, .1, .08, clay2('#FBF8F0')); w.placa.add(tabl);
  const ebay = imgPlane('ebay', 1.6, .58); ebay.position.set(0, 0, .07); w.placa.add(ebay);

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.circula = t => {
    w.taxis.forEach((g, i) => { g.position.x = ((-60 + i * 22 + t * (7 + i % 3)) % 160 + 160) % 160 - 80; });
    w.colectivos.forEach((g, i) => { g.position.x = ((-70 + i * 40 + t * 5.5) % 160 + 160) % 160 - 80; });
  };
  return w;
},

// ===================================================================================
// MUNDO 3 · 'carretera' — la línea de tiempo convertida en carretera (escenas 3 y 7)
// JP pidió el recurso ("como el video de SpaceX, con el personaje en un carrito") y luego dijo
// que no se entendía QUÉ recorre. Las tres cosas que lo arreglan, y están todas aquí:
//   a) la calzada parece una carretera: asfalto oscuro, arcén claro y LÍNEA DISCONTINUA central;
//   b) los años van en CARTELES DE AUTOPISTA verdes, grandes, uno por hito;
//   c) va rotulado en pantalla "línea de tiempo · no es la cotización".
// Es deliberadamente una LÍNEA DE TIEMPO y no un precio: una curva de cotización subiendo hasta
// hoy se lee como "mira cuánto habrías ganado", y eso el canal no lo hace.
// Al final de la cuesta está el MAPA DE AMÉRICA que se va pintando de amarillo (JP, punto 11).
// ===================================================================================
carretera(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane, label3d } = L;
  const w = L.cineWorld({ bg: CIELO, bg2: CIELO_ALTO, floor: false, fog: [130, 520],
    hemi: .72, key: 2.9, keyPos: [-12, 22, 16], keyCol: '#FFF6E6',
    rim: 2.0, rimPos: [14, 10, -10], rimCol: '#CFE6F8', fill: .50 });
  cielo(L, w, { sol: [44, 47, -92], nubes: 10, alto: 28, ancho: 180, seed: 23 });

  // ---------- la carretera por tramos
  const N = 34, LARGO = 2.2, ANCHO = 3.6;
  const PERFIL = i => {
    const x = i / (N - 1);
    if (x < .30) return 1.2 + x * 7;                       // 1999 → 2000: arranque
    if (x < .44) return 3.3 - (x - .30) * 14;              // el derrumbe de las puntocom
    if (x < .58) return 1.35 + (x - .44) * 5;              // 2001–2007: se levanta despacio
    return 2.05 + Math.pow((x - .58) / .42, 1.8) * 17;     // 2007 → hoy
  };
  w.xDe = i => -N * LARGO / 2 + i * LARGO;
  w.yDe = i => PERFIL(i);
  // JP, 5 dic 2026: "las piezas quedan muy arriba una de otra y se ve como escalones en vez de un
  // camino". Antes cada bloque era un ladrillo HORIZONTAL puesto a la altura de su nodo: en la
  // cuesta final dos nodos seguidos se llevan más de una unidad y entre ellos quedaba un escalón.
  // Ahora cada pieza es el TRAMO que une el nodo i con el i+1: va girada a la pendiente y mide lo
  // que mide la hipotenusa, así que las caras se tocan y la carretera es continua.
  w.pendDe = i => Math.atan2(PERFIL(Math.min(i + 1, N - 1)) - PERFIL(Math.max(i, 0)), LARGO);
  w.supDe = i => PERFIL(i) + .25 / Math.cos(w.pendDe(i));      // la cara de rodadura sobre el nodo
  w.bloques = [];
  const via = new THREE.Group(); w.scene.add(via); w.via = via;
  for (let i = 0; i < N - 1; i++) {
    const ang = w.pendDe(i), lar = Math.hypot(LARGO, PERFIL(i + 1) - PERFIL(i)) + .06;   // +.06 solapa
    const g = new THREE.Group();
    const losa = rbox(lar, .5, ANCHO, .06, clay2('#55514C'));             // asfalto
    const arcenA = rbox(lar, .54, .34, .04, clay2('#E8E2CE'));            // arcén pintado
    const arcenB = rbox(lar, .54, .34, .04, clay2('#E8E2CE'));
    arcenA.position.z = ANCHO / 2 - .17; arcenB.position.z = -ANCHO / 2 + .17;
    g.add(losa, arcenA, arcenB);
    if (i % 2 === 0) {                                                     // línea discontinua
      const linea = rbox(lar * .55, .06, .2, .02, clay2('#F2EEDC')); linea.position.y = .27; g.add(linea);
    }
    g.position.set((w.xDe(i) + w.xDe(i + 1)) / 2, (PERFIL(i) + PERFIL(i + 1)) / 2, 0);
    g.rotation.z = ang;
    via.add(g); w.bloques.push({ g, y0: g.position.y, rz0: ang, i });
  }

  // ---------- CARTELES DE AUTOPISTA con los años, grandes y legibles
  // "1999" son 4 caracteres: 4×.62×150 + 3×4 = 384 ≤ 512. Cabe de sobra.
  w.senales = {};
  [[1, '1999'], [12, '2001'], [20, '2007'], [31, 'HOY']].forEach(([i, txt]) => {
    const g = new THREE.Group();
    [-1, 1].forEach(s => { const poste = rbox(.14, 3.0, .14, .03, clay2('#9AA3AC')); poste.position.set(0, 1.5, s * .55); g.add(poste); });
    const cartel = label3d(txt, 2.8, 1.2, { bg: '#2F6B4A', ink: '#F4F2E6', font: '800 150px Unbounded', pw: 512, ls: 3 });
    cartel.position.set(0, 3.5, .1); g.add(cartel);
    // JP, 4 dic 2026: "ese letrero está flotando". A z −2.3 la calzada (±1.8) ya se acabó, así
    // que los postes quedaban en el aire. Va una banqueta que empalma con el arcén.
    const base = rbox(2.6, .54, 1.8, .05, clay2('#6E7A62')); base.position.set(0, -.27, 0); g.add(base);
    // JP, 5 dic 2026: "hay que ser más explícitos en qué significa la subida". Cada año lleva
    // debajo del cartel una tira que dice qué pasó ahí. En 2000–2002 NO hay cifra pública de
    // ingresos de la empresa (su primer dato auditado es el prospecto de 2007, que arranca en
    // 2004), así que la bajada se rotula con el hecho, nunca con un número inventado.
    const PIE = { '1999': 'nace la empresa', '2001': 'se cortó la inversión',
                  '2007': 'sale a la bolsa', 'HOY': '18 países' };
    const tira = label3d(PIE[txt], 3.4, .6, { bg: '#F2EEDC', ink: '#49525A', font: '700 86px Unbounded', pw: 2048, ls: 1 });   // 21 car. × .62 × 86 + 21 = 1,140: con pw 1024 se recortaba
    tira.position.set(0, 2.55, .1); g.add(tira);
    g.position.set(w.xDe(i), w.supDe(i), -2.25); via.add(g); w.senales[txt] = g;
  });

  // ---------- CARTELES DE INGRESOS en la cuesta final (JP, 4 dic 2026: "si los edificios los estás
  // poniendo como si fueran ingresos, poner explícitamente cómo va avanzando el carrito, cuánto ha
  // alcanzado de ingresos"). Cifras de ingresos netos anuales, de los 10-K de la propia MELI
  // (Macrotrends sobre SEC): 2015 = 652 M USD, 2020 = 3.974 M, 2024 = 20.777 M.
  // El 2006 (52 M) es el que ya dice el rótulo de la escena 2, así arranca la serie.
  w.hitos = []; w.hitoI = [];
  [[15, '2006', '52 M'], [19, '2015', '652 M'], [24, '2020', '3.974 M'], [29, '2024', '20.777 M']]
    .forEach(([i, ano, cifra]) => {
      w.hitoI.push(i);
      const g = new THREE.Group();
      const poste = rbox(.16, 4.2, .16, .03, clay2('#9AA3AC')); poste.position.y = 2.1; g.add(poste);
      // '20.777 M' son 8 caracteres: 8×.62×150 + 2×8 = 760 > 512, se cortaba. Con pw 1024 cabe.
      const tab = label3d(cifra, 2.7, 1.2, { bg: MARCA, ink: '#1F2328', font: '800 150px Unbounded', pw: 1024, ls: 2 });
      tab.position.set(0, 4.5, .12); g.add(tab);
      const sub = label3d(ano, 1.5, .56, { bg: '#2F6B4A', ink: '#F4F2E6', font: '800 120px Unbounded', pw: 384, ls: 2 });
      sub.position.set(0, 3.6, .12); g.add(sub);
      // 'ingresos': 8×.62×90 + 8 = 454 > 384, también se cortaba
      const usd = label3d('ingresos al año', 2.4, .42, { bg: '#F2EEDC', ink: '#49525A', font: '700 90px Unbounded', pw: 1024, ls: 1 });
      usd.position.set(0, 5.35, .12); g.add(usd);
      g.position.set(w.xDe(i), w.supDe(i), 3.1); via.add(g); w.hitos.push(g);
    });
  // se encienden cuando el carrito llega a ellos, no con el reloj: así siempre están en cuadro
  w.muestraHitos = avance => w.hitos.forEach((h, j) => {
    const i = w.hitoI[j];
    w.pon(h, L.ex(L.clamp((avance - (i - 4.5)) / 2.2)) * (1 - L.clamp((avance - (i + 2.6)) / 1.4)));
  });

  // ---------- el carrito de reparto, con el personaje dentro
  const carro = new THREE.Group(); w.scene.add(carro); w.carro = carro;
  const cesta = rbox(1.9, .95, 1.5, .18, clay2(MARCA)); cesta.position.y = .78; carro.add(cesta);
  [[0, .77], [0, -.77]].forEach(([x, z], i) => {
    const l = imgPlane('tira', 1.3, .42); l.position.set(x, .84, z); if (i) l.rotation.y = Math.PI; carro.add(l); });
  const cajita = rbox(.7, .55, .7, .06, clay2('#CBB68E')); cajita.position.set(-.4, 1.4, 0); carro.add(cajita);
  [[-.7, -.78], [-.7, .78], [.7, -.78], [.7, .78]].forEach(([x, z]) => {
    const r = L.mesh(new THREE.CylinderGeometry(.34, .34, .18, 14), clay2('#1E1A17'));
    r.rotation.x = Math.PI / 2; r.position.set(x, .36, z); carro.add(r);
  });
  w.per = actor(OPERARIO(0)); w.per.position.set(.45, .95, 0); carro.add(w.per);
  const chal = rbox(1.0, .9, .62, .14, L.emit('#D8F24A', .22)); chal.position.set(0, 1.18, 0); w.per.add(chal);
  const perLogo = imgPlane('iso', .44, .30); perLogo.position.set(0, 1.24, .34); w.per.add(perLogo);
  const gorraL = imgPlane('iso', .26, .18); gorraL.position.set(0, 2.22, .50); gorraL.rotation.x = -.1; w.per.add(gorraL);

  // ---------- el fondo de la escena 3: OFICINAS que se apagan. Ahora se leen como edificios
  // (ventanas de verdad, cornisa y portal), no como barras grises: JP dijo que no se entendían.
  const texV = texVentana(L, { filas: 9, cols: 4, encendidas: .9, seed: 77 });
  w.torres = []; w.torresG = [];
  for (let i = 0; i < 8; i++) {
    const an = 6.0, h = 14 + ((i * 5) % 4) * 5, g = new THREE.Group();
    const e = rbox(an, h, 6, .06, vestirVentanas(L, clay2('#8C97A2'), an, 1.6, texV));
    e.position.y = h / 2; g.add(e); w.torres.push(e);
    const cor = rbox(an + .5, .5, 6.5, .06, clay2('#B6BFC8')); cor.position.y = h + .2; g.add(cor);
    const portal = rbox(an * .4, 2.4, .4, .06, clay2('#3E4A54')); portal.position.set(0, 1.2, 3.1); g.add(portal);
    const rotulo = rbox(an * .5, .7, .2, .05, clay2('#E2DCCA')); rotulo.position.set(0, 3.2, 3.1); g.add(rotulo);
    g.position.set(-34 + i * 10, -6, -24); w.scene.add(g); w.torresG.push(g);
  }
  // el suelo de esa manzana: césped, banqueta Y UN BLOQUE DE TIERRA que baja hasta fuera de cuadro.
  // JP, 4 dic 2026: "se sigue viendo una parte azul debajo del pasto y de la calle… parece que está
  // flotando esa ciudad". Una losa de 70 cm no tapa el cielo de abajo; un talud de 70 m sí.
  const sueloT = new THREE.Group(); sueloT.position.set(5, -6, -24); w.scene.add(sueloT);
  sueloT.add(rbox(150, .7, 34, .15, clay2(VERDE)));
  const banqT = rbox(150, .9, 5.5, .12, clay2(ACERA)); banqT.position.set(0, .1, 12.0); sueloT.add(banqT);
  const taludT = rbox(150, 70, 33, .2, clay2('#7E6B4E')); taludT.position.set(0, -35.3, 0); sueloT.add(taludT);
  const roca = rbox(150, 12, 33.6, .3, clay2('#6B5B43')); roca.position.set(0, -6.2, 0); sueloT.add(roca);

  // ---------- la ciudad de hoy, al final de la cuesta (escena 7)
  const hoy = new THREE.Group(); hoy.position.set(w.xDe(N - 1) + 7, PERFIL(N - 1) - 7, -12); w.scene.add(hoy); w.hoy = hoy;
  const texH = texVentana(L, { filas: 10, cols: 5, encendidas: .55, seed: 101 });
  for (let i = 0; i < 7; i++) {
    const an = 4.6, h = 9 + ((i * 3) % 4) * 4;
    const e = rbox(an, h, 4.6, .06, vestirVentanas(L, clay2(['#DCD2B8', '#C4CDD4', '#E6DEC8'][i % 3]), an, 1.5, texH));
    e.position.set(-10 + i * 4.4, h / 2, -i % 2 * 3); hoy.add(e);
  }
  // mismo arreglo que arriba: césped ancho, calle y un talud de tierra que baja fuera de cuadro
  const sueloH = rbox(80, .8, 34, .15, clay2(VERDE)); sueloH.position.set(3, -.4, -1); hoy.add(sueloH);
  const calleH = rbox(80, .9, 6, .12, clay2(ASFALTO)); calleH.position.set(3, -.3, 11.0); hoy.add(calleH);
  const banqH = rbox(80, .95, 2.2, .1, clay2(ACERA)); banqH.position.set(3, -.25, 7.3); hoy.add(banqH);
  const taludH = rbox(80, 70, 33, .2, clay2('#7E6B4E')); taludH.position.set(3, -35.6, -1); hoy.add(taludH);
  const rocaH = rbox(80, 11, 33.6, .3, clay2('#6B5B43')); rocaH.position.set(3, -6.0, -1); hoy.add(rocaH);
  for (let i = 0; i < 8; i++) hoy.add(L.tree(-13 + i * 4.6, 3.4, 1.0, VERDE));

  // ---------- EL MAPA DE AMÉRICA que se pinta de amarillo, país por país (JP, punto 11)
  // JP, 4 dic 2026: "busca en internet un mapa de América… no lo hagas como en cuadros como lo tienes
  // ahorita porque no se entiende que es América". Así que ya no son cuadros: cada país es su SILUETA
  // REAL, extruida de los polígonos de Natural Earth 1:50m que viven en america.js. Sigue siendo una
  // malla por país, que es lo que permite teñirlos de uno en uno.
  const mapaG = new THREE.Group();
  const MAPA_POS = [w.xDe(N - 1) + 13, PERFIL(N - 1) + 4, -6];
  mapaG.position.set(...MAPA_POS); w.scene.add(mapaG); w.mapaG = mapaG; w.MAPA_POS = MAPA_POS;
  const marcoM = rbox(13.4, 19.0, .3, .25, clay2('#F2EEDC'));              // el marco
  marcoM.position.set(1, 1.2, -.55); mapaG.add(marcoM);
  const tablero = rbox(12.2, 17.8, .3, .2, clay2('#17364E'));              // el mar, OSCURO
  tablero.position.set(1, 1.2, -.3); mapaG.add(tablero);

  const PINTA = ['México', 'Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Costa Rica', 'Panamá',
    'R. Dominicana', 'Colombia', 'Venezuela', 'Ecuador', 'Perú', 'Brasil', 'Bolivia', 'Paraguay',
    'Chile', 'Argentina', 'Uruguay'];                                      // los 18, en orden norte→sur
  w.paises = [];
  const grisM = new THREE.Color('#6E7F8A'), oroM = new THREE.Color(MARCA);
  AMERICA.forEach(p => {
    const m = paisMesh(L, p.r, 11.6, clay2(p.ml ? '#8CA0A8' : '#5A6A74'), .5);
    m.position.set(1, 1.2, -.1); mapaG.add(m);
    const i = PINTA.indexOf(p.n);
    w.paises.push({ m, nom: p.n, ml: p.ml, i, base: new THREE.Color(p.ml ? '#8CA0A8' : '#5A6A74'), oro: oroM });
  });
  w.mapaLogo = imgPlane('marca', 3.4, 3.14); w.mapaLogo.position.set(1, 11.4, .3); mapaG.add(w.mapaLogo);
  w.mapaRot = label3d('18 PAÍSES', 5.2, 1.0, { bg: MARCA_AZUL, ink: '#F4F2E6', font: '800 132px Unbounded', pw: 1024, ls: 3 });
  w.mapaRot.position.set(1, -8.6, .3); mapaG.add(w.mapaRot);
  // enciende los 18 países de Mercado Libre de norte a sur; los demás se quedan grises
  w.pinta = k => {
    w.paises.forEach(p => {
      if (p.i < 0) return;                                   // EE. UU., Cuba, Guyanas: contexto, no se pintan
      const kk = L.clamp((k - p.i / PINTA.length * .9) / .14);
      p.m.material.color.copy(p.base).lerp(p.oro, kk);
      p.m.position.z = -.1 + kk * .5;
    });
  };
  w.gira = t => { mapaG.rotation.y = Math.sin(t * .35) * .20; };   // oscila; a .34 se escorzaba demasiado

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.derrumbe = (desde, k) => {
    w.bloques.forEach(b => {
      if (b.i < desde) { b.g.position.y = b.y0; b.g.rotation.z = b.rz0; b.g.visible = true; return; }
      const d = (b.i - desde) / 6, kk = L.clamp((k - d * .12) / .5);
      b.g.position.y = b.y0 - kk * (6 + d * 4);
      b.g.rotation.z = b.rz0 + kk * (.5 + d * .3); b.g.visible = kk < .98;
    });
  };
  w.rearma = (desde, k) => {
    w.bloques.forEach(b => {
      if (b.i < desde) { b.g.position.y = b.y0; b.g.rotation.z = b.rz0; b.g.visible = true; return; }
      const d = (b.i - desde) / (N - desde), kk = L.clamp((k - d * .75) / .25);
      b.g.position.y = b.y0 - (1 - L.ex(kk)) * 9;
      b.g.rotation.z = b.rz0 + (1 - kk) * .35; b.g.visible = kk > .02;
    });
  };
  w.ponCarro = f => {
    const i = L.clamp(f, 0, N - 1.001), a = Math.floor(i), k = i - a;
    const x = mix(w.xDe(a), w.xDe(a + 1), k), y = mix(PERFIL(a), PERFIL(a + 1), k);
    const pend = Math.atan2(PERFIL(a + 1) - PERFIL(a), LARGO);
    w.carro.position.set(x, y + .25 / Math.cos(pend), 0); w.carro.rotation.z = pend;
    return { x, y, pend };
  };
  return w;
},

// ===================================================================================
// MUNDO 4 · 'calle' — la puerta del banco en la crisis (escena 4)
// JP, punto 8: "no se ve que sea un banco… la fila debería empezar a partir de la puerta, no a
// través de todo el edificio, y pues recorrer toda la calle… de nuevo ahí el fondo azul… 3/4 de
// la pantalla es la calle y no debería… que el banco tenga más figura de banco."
// Contra referencia/banco_icono.jpg, lo que hace que un edificio se lea como banco:
// ESCALONES anchos, SEIS COLUMNAS, FRONTÓN TRIANGULAR, letrero DORADO y faroles a los lados.
// El cielo va azul pero NUBLADO y plomizo: es el mundo más oscuro del video (arco de luz),
// y eso se consigue bajando el VALOR del mismo azul, no cambiando de familia de color.
// ===================================================================================
calle(L) {
  const { THREE, clay2, rbox, actor, merged, label3d } = L;
  const w = L.cineWorld({ bg: CIELO_GRIS, bg2: CIELO_PLOMO, floor: '#6E6A62', fog: [140, 480],
    hemi: .50, key: 1.9, keyPos: [-10, 18, 12], keyCol: '#E6E8EA',
    rim: 1.4, rimPos: [12, 8, -8], rimCol: '#9FB0BE', fill: .38 });
  cielo(L, w, { sol: [-30, 43, -80], nubes: 12, alto: 22, ancho: 120, prof: -74, seed: 31, esc: 1.5 });
  w.sol.material.emissiveIntensity = .45; w.halo.material.emissiveIntensity = .08;   // sol tapado

  // ---------- EL BANCO, de frente: escalones, seis columnas, frontón y letrero dorado
  const banco = new THREE.Group(); banco.position.set(0, 0, -6); w.scene.add(banco); w.banco = banco;
  const fach = rbox(15, 11.5, 7, .08, clay2('#D8D2C2')); fach.position.y = 5.75; banco.add(fach);
  const esc = [];
  [0, 1, 2, 3].forEach(n => { const e = rbox(13 - n * .7, .4, 3.0 - n * .55, .05, clay2('#C6C0B0'));
    e.position.set(0, .2 + n * .4, 4.2 - n * .5); esc.push(e); });
  banco.add(merged(esc, clay2('#C6C0B0')));
  // SEIS columnas (las del icono son seis; con dos no se lee como banco)
  const basas = [];
  [-5.2, -3.1, -1.0, 1.0, 3.1, 5.2].forEach(x => {
    const c = L.mesh(new THREE.CylinderGeometry(.46, .52, 6.8, 18), clay2('#EFEADA'));
    c.position.set(x, 5.4, 3.3); banco.add(c);
    const cap = rbox(1.32, .42, 1.32, .06, clay2('#EFEADA')); cap.position.set(x, 8.95, 3.3); basas.push(cap);
    const bas = rbox(1.32, .38, 1.32, .06, clay2('#EFEADA')); bas.position.set(x, 2.15, 3.3); basas.push(bas);
  });
  banco.add(merged(basas, clay2('#EFEADA')));
  const arquitrabe = rbox(13.4, .9, 1.9, .06, clay2('#EFEADA')); arquitrabe.position.set(0, 9.6, 3.3); banco.add(arquitrabe);
  // EL FRONTÓN: es la pieza que de verdad dice "banco"
  const fr = [];
  for (let n = 0; n < 7; n++) {
    const an = 14.2 - n * 1.9, l = rbox(an, .42, 1.9, .05, clay2('#F4F0E2'));
    l.position.set(0, 10.3 + n * .42, 3.3); fr.push(l);
  }
  banco.add(merged(fr, clay2('#F4F0E2')));
  // el letrero DORADO, sin nombre: no se nombra ni se marca ningún banco
  const placa = rbox(7.0, 1.0, .16, .06, clay2('#C49A3E', .45, .5)); placa.position.set(0, 9.6, 4.3); banco.add(placa);
  w.letrero = label3d('BANCO', 5.6, .78, { bg: '#C49A3E', ink: '#3A2E12', font: '800 128px Unbounded', pw: 1024, ls: 8 });
  w.letrero.position.set(0, 9.6, 4.42); banco.add(w.letrero);
  // las puertas, con la persiana metálica que BAJA durante la escena
  const vano = rbox(5.6, 5.0, .3, .05, clay2('#2E3A42')); vano.position.set(0, 4.3, 3.9); banco.add(vano);
  [-1, 1].forEach(s => { const h = rbox(2.5, 4.6, .14, .04, clay2('#3E5260')); h.position.set(s * 1.4, 4.1, 4.02); banco.add(h);
    const tir = rbox(.1, 1.2, .1, .04, clay2('#C49A3E')); tir.position.set(s * .35, 3.6, 4.12); banco.add(tir); });
  w.persiana = new THREE.Group(); w.persiana.position.set(0, 4.3, 4.18); banco.add(w.persiana);
  const lamas = [];
  for (let n = -8; n <= 8; n++) { const la = rbox(5.8, .28, .2, .07, clay2('#8E9AA4'));
    la.position.y = n * .31; lamas.push(la); }
  w.persiana.add(merged(lamas, clay2('#8E9AA4')));
  const guia = [];
  [-1, 1].forEach(s2 => { const gg = rbox(.22, 5.3, .3, .06, clay2('#5E6A74')); gg.position.x = s2 * 3.0; guia.push(gg); });
  w.persiana.add(merged(guia, clay2('#5E6A74')));
  // ---------- CINTAS DE CLAUSURADO cruzadas sobre la persiana, y el cartel colgado.
  // JP, 4 dic 2026: "ya te entendí que es que ya lo clausuraron… ponle como de las cintas amarillas
  // de que cerrado o clausurado o algo así que sí se dé a entender de que está cerrado".
  // Van en su propio grupo, pegadas a la persiana, y bajan con ella.
  w.cintas = new THREE.Group(); w.cintas.position.set(0, 0, .22); w.persiana.add(w.cintas);
  const cintaTex = L.canvasTex((g, cw, ch) => {
    g.fillStyle = '#F2C21A'; g.fillRect(0, 0, cw, ch);
    g.fillStyle = '#1F2328'; g.font = `800 ${ch * .52}px Unbounded, sans-serif`;
    g.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) g.fillText('CLAUSURADO', cw * (.02 + i * .17), ch * .5);
  }, 2048, 128);
  [[-.36, 1.0], [.36, -1.0]].forEach(([rot, s]) => {
    const m = clay2('#F2C21A', 1, .1); m.map = cintaTex;
    const c = L.mesh(new THREE.PlaneGeometry(7.0, .62), m, false);
    c.position.set(0, s * .5, 0); c.rotation.z = rot; w.cintas.add(c);
  });
  // El cartel iba en el centro y se comía el cruce de las cintas; baja al pie de la persiana.
  // JP, 4 dic 2026: al pie de la persiana la escalinata se comía media palabra. Sube por encima
  // del cruce de las cintas, donde no lo tapa nada y se lee entero.
  // 7 caracteres × .62 × 150 + 4 × 7 = 679 px y el lienzo medía 512: la palabra salía RECORTADA.
  // Eso era lo que JP veía, no una oclusión. pw 1024.
  const chapa = label3d('CERRADO', 2.3, .9, { bg: '#F2EEDC', ink: '#A8241C', font: '800 150px Unbounded', pw: 1024, ls: 4 });
  chapa.position.set(0, 1.72, .06); chapa.rotation.z = .08; w.cintas.add(chapa);
  const candado = rbox(.44, .56, .18, .14, clay2('#6E7A84')); candado.position.set(0, -.02, .12); w.cintas.add(candado);

  // ---------- LLUVIA Y RAYOS (JP: "yo pondría rayos, yo pondría de que lluvia, si se puede")
  // 220 gotas en un solo grupo; caen en bucle y se recolocan arriba. El rayo es un plano que
  // enciende dos cuadros, más un flash de la luz de la escena.
  const gotas = [], rr = L.rng(91);
  for (let i = 0; i < 220; i++) {
    const g2 = L.mesh(new THREE.PlaneGeometry(.05, .95), L.emit('#CFE0EA', .55), false);
    g2.position.set(rr() * 76 - 38, rr() * 30, rr() * 26 - 6);
    g2.userData.v = 26 + rr() * 16; g2.rotation.z = .12;
    gotas.push(g2); w.scene.add(g2);
  }
  w.lluvia = (t, k) => gotas.forEach((g2, i) => {
    g2.position.y = 30 - ((t * g2.userData.v + i * 3.1) % 32);
    g2.material.opacity = .55 * k; g2.material.transparent = true;
    g2.visible = k > .02;
  });
  const rayoTex = L.canvasTex((g, cw, ch) => {
    g.clearRect(0, 0, cw, ch);
    g.strokeStyle = '#FFFFFF'; g.lineWidth = cw * .07; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cw * .52, 0);
    [[.38, .22], [.56, .34], [.34, .56], [.52, .68], [.26, 1]].forEach(([x, y]) => g.lineTo(cw * x, ch * y));
    g.stroke();
  }, 256, 1024);
  const matRayo = L.emit('#FFFFFF', 2.6); matRayo.map = rayoTex; matRayo.transparent = true;
  w.rayo = L.mesh(new THREE.PlaneGeometry(9, 34), matRayo, false);
  w.rayo.position.set(-19, 19, -16); w.scene.add(w.rayo);
  const flash = new THREE.PointLight('#DCEAF6', 0, 120, 2); flash.position.set(-14, 22, 4); w.scene.add(flash);
  // dos relámpagos, en 0.34 y 0.70 de la escena, de dos cuadros cada uno
  w.apagaLluvia = () => { w.lluvia(0, 0); w.rayo.visible = false; };
  w.relampago = p => {
    const g2 = Math.max(L.clamp(1 - Math.abs(p - .34) / .035), L.clamp(1 - Math.abs(p - .70) / .030));
    w.rayo.material.opacity = g2; w.rayo.visible = g2 > .02;
    w.rayo.position.x = p < .5 ? -19 : 16;
    flash.intensity = g2 * 180;
  };

  // el cajero apagado, al lado de la puerta
  const cajero = new THREE.Group(); cajero.position.set(6.4, 1.6, 3.6); banco.add(cajero);
  cajero.add(rbox(1.4, 2.4, .6, .06, clay2('#A8A294'))); cajero.children[0].position.y = 1.2;
  const pantC = rbox(.85, .65, .12, .04, clay2('#1C222A')); pantC.position.set(0, 1.7, .34); cajero.add(pantC);
  // dos faroles, uno a cada lado de los escalones (están en la referencia y lo cambian todo)
  w.faroles = [];
  [-7.6, 7.6].forEach(x => {
    const g = new THREE.Group(); g.position.set(x, 0, 4.6); banco.add(g);
    const p = L.mesh(new THREE.CylinderGeometry(.14, .2, 5.4, 12), clay2('#3E4A54')); p.position.y = 2.7; g.add(p);
    const l = L.mesh(new THREE.SphereGeometry(.44, 14, 12), L.emit('#FFE2A8', 1.6)); l.position.y = 5.6; g.add(l);
    w.faroles.push(l);
  });
  const pl = new THREE.PointLight('#FFD8A0', 10, 24, 2); pl.position.set(0, 7, 6); w.scene.add(pl);

  // ---------- la acera y la calle: SOLO una franja, el banco manda el cuadro
  // La acera tiene que dar para la fila (z 3.7–4.6) Y para tres carriles de peatones que no se
  // atraviesen: con 6.5 de fondo el peatón de la primera fila caminaba por encima de la cola.
  const acera = rbox(80, .34, 10.5, .04, clay2(ACERA)); acera.position.set(0, .17, 6.4); w.scene.add(acera);
  const bordillo = rbox(80, .46, .5, .04, clay2('#A49C8C')); bordillo.position.set(0, .23, 11.9); w.scene.add(bordillo);
  const asf = L.mesh(new THREE.PlaneGeometry(80, 14), clay2(ASFALTO, .96), false);
  asf.rotation.x = -Math.PI / 2; asf.position.set(0, .02, 18.6); w.scene.add(asf);

  // ---------- los edificios vecinos
  w.locales = [];
  [[-15.5, '#C2B9A4'], [15.5, '#B6BFC8'], [26, '#CFC6AE']].forEach(([x, col], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, -6); w.scene.add(g);
    const cuerpo = rbox(10, 8.5, 7, .08, clay2(col)); cuerpo.position.y = 4.25; g.add(cuerpo);
    const vitrina = rbox(7.0, 3.0, .3, .05, L.emit('#FFE2A8', .7)); vitrina.position.set(0, 2.2, 3.55); g.add(vitrina);
    const toldo = rbox(7.8, .22, 1.7, .06, clay2(['#9B4F3C', '#3D6A7A', '#6E8A4A'][i])); toldo.position.set(0, 4.2, 4.1); g.add(toldo);
    const pers = rbox(7.0, 3.0, .16, .04, clay2('#6E6A62')); pers.position.set(0, 2.2, 3.66); g.add(pers);
    w.locales.push({ g, pers, vitrina });
  });

  // ---------- LA FILA: empieza EN LA PUERTA, baja los escalones y se va por la calle
  // (JP, punto 8). El primero está al pie de la escalinata y los demás siguen hacia +x.
  // La escalinata del banco llega hasta z = −0.3 (el grupo está en z −6 y el escalón de abajo
  // mide 3 de fondo): cualquiera con z menor que eso está DENTRO del edificio, y ahí tenía yo
  // al primero de la fila. Ahora la fila sale del pie de la escalinata, gira y se va por la
  // acera, que tiene 34 cm de alto: los que están sobre ella van a y = .34, no a y = 0.
  w.fila = [];
  for (let i = 0; i < 12; i++) {
    const a = actor(PASANTE(i + 2));
    if (i < 1) a.position.set(.6, 0, .6);                                    // al pie de la escalinata
    else a.position.set(2.2 + (i - 1) * 2.0, .34, 3.4 + (i % 2) * 1.1);      // sobre la acera
    a.rotation.y = -1.25; w.scene.add(a); w.fila.push(a);
    const b = rbox(.5, .62, .22, .06, clay2(['#7A5B3A', '#4A5B6B', '#6B4A4A'][i % 3]));
    b.position.set(.32, .85, .14); a.add(b);
  }
  w.sentado = w.fila[11];

  // ---------- coches pasando y peatones (JP: "que sí se vean coches pasando, personas pasando")
  w.coches = fila_de_coches(L, { n: 6, x0: -30, paso: 11, z: 15.5, col: '#7A8490', seed: 44 });
  w.scene.add(w.coches);
  w.peatones = [];
  // tres carriles de verdad (iban a 7.2, 7.6 y 8.2: se atravesaban al cruzarse) y sobre la acera
  [[-6, 6.6], [4.5, 8.3], [11, 10.0]].forEach(([x, z], i) => {
    const a = actor(PASANTE(i + 11)); a.position.set(x, .34, z); a.rotation.y = i % 2 ? -1.5 : 1.5; w.scene.add(a); w.peatones.push(a);
  });

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.pasa = (t, L2) => {
    w.coches.position.x = ((t * 7) % 66 + 66) % 66 - 33;
    w.peatones.forEach((a, i) => {
      const dir = i % 2 ? -1 : 1;
      a.position.x = (([-6, 4.5, 11][i] + dir * t * 2.0) % 30 + 30) % 30 - 12;
      L.pose(a, { walk: L.on2(t) * 3.2 + i, amp: .5, head: [.05, dir * 1.2, 0], lid: .2 });
    });
  };
  return w;
},

// ===================================================================================
// MUNDO 5 · 'marketsite' — el Nasdaq MarketSite (escena 6)
// LA CORRECCIÓN DE REALISMO MÁS IMPORTANTE: Mercado Libre cotiza en Nasdaq, y Nasdaq NO TIENE
// PISO DE REMATE. No hay operadores gritando con papelitos. La campana se toca en el MarketSite
// de Times Square.
// JP, punto 10: "cuando llegues a la parte del Nasdaq, no se entiende bien qué es eso del Nasdaq.
// Te voy a pasar una imagen para que la remedes." Contra referencia/nasdaq_torre.jpg, los cuatro
// rasgos con que se reconoce y que son los que se construyen:
//   1. una TORRE CILÍNDRICA que es toda pantalla, de siete pisos, en la esquina de la manzana;
//   2. el contenido de la pantalla es AMARILLO con el logotipo de la empresa que debuta;
//   3. debajo, el letrero "NASDAQ" en una banda horizontal propia;
//   4. alrededor, anuncios luminosos apilados sin pared visible entre ellos (Times Square).
// Las pantallas TIENEN que brillar solas (emissive) o se leen como carteles apagados.
// ===================================================================================
marketsite(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane, blobs, label3d } = L;
  const w = L.cineWorld({ bg: '#2E4866', bg2: '#15243A', floor: '#2A3340', fog: [70, 320],
    hemi: .46, key: 2.0, keyPos: [-9, 15, 12], keyCol: '#DCE8F6',
    rim: 2.8, rimPos: [10, 9, -7], rimCol: '#FFC98A', fill: .38 });
  cielo(L, w, { sol: [-34, 46, -86], nubes: 7, alto: 30, ancho: 120, prof: -84, seed: 41 });
  w.sol.material.emissiveIntensity = .7;

  // ---------- LA TORRE DE PANTALLAS: el rasgo que hace reconocible el Nasdaq
  const torre = new THREE.Group(); torre.position.set(0, 0, -16); w.scene.add(torre); w.torre = torre;
  const marcoT = rbox(14.5, 19, 5.5, .3, clay2('#0B1220')); marcoT.position.y = 10.5; torre.add(marcoT);
  // la pantalla de frente, amarilla, que es como se ve cuando debuta una empresa
  w.bandas = [];
  const lienzo = rbox(12.6, 11.2, .4, .1, L.emit(MARCA, 1.25)); lienzo.position.set(0, 12.4, 2.85);
  torre.add(lienzo); w.bandas.push(lienzo);
  [-1, 1].forEach(s2 => {                                   // las alas en ángulo: insinúan la curva
    const ala = rbox(4.0, 10.4, .4, .1, L.emit(MARCA, 1.0));
    ala.position.set(s2 * 7.6, 12.4, .4); ala.rotation.y = -s2 * .72;
    torre.add(ala); w.bandas.push(ala);
  });
  // el logotipo, enorme, en el centro de la pantalla
  w.pantalla = imgPlane('marca', 6.4, 5.92, { emissive: 1.5 });
  w.pantalla.position.set(0, 14.1, 3.1); torre.add(w.pantalla);
  // la banda de la cotización, debajo del logo
  // el mensaje que de verdad sale ese dia en la pantalla: la bienvenida al debut
  // El mensaje que de verdad sale ese día en la pantalla. Iba en y 9.4 y se metía en la franja del
  // título de arriba; baja a 7.4, justo encima de la banda NASDAQ, donde queda dentro del cuadro.
  w.bienvenida = label3d('BIENVENIDA A NASDAQ\nHOY SALE A BOLSA · MELI', 10.4, 2.0,
    { bg: MARCA, ink: MARCA_AZUL, font: '800 104px Unbounded', pw: 2048, ls: 4 });
  w.bienvenida.position.set(0, 7.4, 3.12); torre.add(w.bienvenida);
  // EL LETRERO "NASDAQ", en su banda propia, debajo de todo: es lo que faltaba para situarnos
  const bandaN = rbox(14.6, 2.8, .5, .1, clay2('#0B1220')); bandaN.position.set(0, 4.3, 3.0); torre.add(bandaN);
  w.nasdaq = label3d('NASDAQ', 13.0, 2.0, { bg: '#0B1220', ink: '#F2F6FA', font: '800 230px Unbounded', pw: 2048, ls: 12 });
  w.nasdaq.position.set(0, 4.3, 3.3); torre.add(w.nasdaq);
  // la base del edificio, en la calle
  const baseT = rbox(15.5, 3.0, 6.0, .2, clay2('#1A2434')); baseT.position.set(0, 1.5, 0); torre.add(baseT);

  // ---------- el podio, el botón y la campana (referencia/nasdaq_campana.jpg)
  // LA TARIMA: el grupo va encima y los fotografos abajo, asi las caras quedan por encima.
  // Es mas ancha que el grupo y tiene cara visible: nadie se ve flotando.
  const tarima = new THREE.Group(); tarima.position.set(0, 0, -1.6); w.scene.add(tarima); w.tarima = tarima;
  tarima.add(rbox(17, .85, 7.4, .1, clay2('#2A3444')));
  tarima.children[0].position.y = .42;
  // no es una cenefa: es una losa entera, así que la cara pisable queda en y = 1.0 y todo
  // lo que va encima (el mostrador, el podio, la gente) arranca ahí, no en .85
  const bordeT = rbox(17.2, .2, 7.6, .06, clay2('#46566C')); bordeT.position.y = .9; tarima.add(bordeT);
  // EL MOSTRADOR DE LA CAMPANA, con su letrero NASDAQ: es donde se toca
  const most2 = new THREE.Group(); most2.position.set(0, 1.0, -3.1); tarima.add(most2);
  most2.add(rbox(7.4, 1.5, 1.2, .1, clay2('#0E1A2A')));
  most2.children[0].position.y = .75;
  const rotMost = label3d('NASDAQ', 6.6, .82, { bg: '#0E1A2A', ink: '#F2F6FA', font: '800 150px Unbounded', pw: 1024, ls: 10 });
  rotMost.position.set(0, .78, .64); most2.add(rotMost);
  const tapaM = rbox(7.6, .14, 1.4, .05, clay2('#38475C')); tapaM.position.y = 1.55; most2.add(tapaM);

  const podio = new THREE.Group(); podio.position.set(0, 1.0, -1.2); w.scene.add(podio); w.podio = podio;
  podio.add(rbox(3.0, 1.3, 1.4, .1, clay2('#1E2A3A'))); podio.children[0].position.y = .65;
  const tapa = rbox(3.2, .12, 1.6, .05, clay2('#38475C')); tapa.position.y = 1.35; podio.add(tapa);
  const frontPodio = imgPlane('tira', 2.0, .64, { emissive: .7 }); frontPodio.position.set(0, .72, .72); podio.add(frontPodio);
  const boton = L.mesh(new THREE.CylinderGeometry(.2, .2, .12, 16), L.emit('#E04A3A', 1.4));
  boton.position.set(.8, 1.45, .25); podio.add(boton); w.boton = boton;
  const campana = new THREE.Group(); campana.position.set(-.8, 2.0, 0); podio.add(campana); w.campana = campana;
  const cuerpoC = L.mesh(new THREE.CylinderGeometry(.34, .62, .78, 20), clay2('#C9992E', .5, .4));
  campana.add(cuerpoC);
  const yugo = rbox(1.1, .14, .16, .04, clay2('#5B4A2E')); yugo.position.y = .52; campana.add(yugo);
  const badajo = L.mesh(new THREE.SphereGeometry(.14, 12, 10), clay2('#8A6E2A')); badajo.position.y = -.42; campana.add(badajo);
  w.badajo = badajo;

  // ---------- el protagonista, de traje, y el equipo aplaudiendo
  w.per = actor({ ...TRAJE, seed: 24 }); w.per.position.set(-.8, 1.0, .95); w.scene.add(w.per);
  w.publico = [];
  for (let i = 0; i < 8; i++) {
    const a = actor({ ...TRAJE, seed: 30 + i, shirt: ['#23262F', '#2E2A33', '#1F2630', '#2A2630'][i % 4] });
    const lado = i < 4 ? -1 : 1, n = i % 4;                // cuatro a cada lado, nunca en el eje
    a.position.set(lado * (3.7 + n * 2.1), 1.0, -1.0 + n * 1.15);   // 1.75/.95 aún se rozaban al aplaudir
    a.rotation.y = -lado * .42; w.scene.add(a); w.publico.push(a);
  }
  // LOS FOTOGRAFOS, abajo de la tarima y de espaldas: de ahi salen los flashes
  w.fotografos = [];
  for (let i = 0; i < 6; i++) {
    // GORRA en una constante a propósito: `cap: '...'` literal lo confunde voz3d.py con un cap: de escena.
    const a = actor({ ...TRAJE, seed: 50 + i, shirt: '#1B2430', hairStyle: 'bald', cap: GORRA_PRENSA });
    a.position.set([-7.2, -5.4, -3.6, 3.6, 5.4, 7.2][i], 0, 3.8 + (i % 2) * .9); a.rotation.y = Math.PI - [-1, -1, -1, 1, 1, 1][i] * .35; w.scene.add(a); w.fotografos.push(a);
    const cam2 = rbox(.5, .34, .4, .08, clay2('#151C26')); cam2.position.set(0, 1.9, -.42); a.add(cam2);
    const lente = L.mesh(new THREE.CylinderGeometry(.14, .14, .26, 12), clay2('#0C1016'));
    lente.rotation.x = Math.PI / 2; lente.position.set(0, 1.9, -.72); a.add(lente);
    const flash = L.mesh(new THREE.SphereGeometry(.12, 10, 8), L.emit('#FFFFFF', 0));
    flash.position.set(0, 2.14, -.52); a.add(flash); a.userData.flash = flash;
  }

  // ---------- EL PÚBLICO DE LA CALLE, delante de los fotógrafos.
  // JP, 4 dic 2026: "se ve como que muy vacío la escena de la mitad para abajo, abajo de los
  // paparazzis se ve un terreno baldío totalmente solo: o pon más gente o acerca la escena".
  // Se hacen las dos: catorce personas en dos filas, vallas de prensa, trípodes y alfombra; y el
  // plano general de la escena 6 se cierra un poco (cy 11.4, yTop 17).
  w.publicoCalle = [];
  for (let i = 0; i < 14; i++) {
    // Misma lección que con los fotógrafos: NADA en el eje de la cámara, o tapa el primer plano
    // de la campana. Dos racimos, uno a cada lado, desde |x| = 6.2 hacia afuera.
    const lado = i < 7 ? -1 : 1, n2 = i % 7;
    const a = actor(PASANTE(70 + i));
    a.position.set(lado * (8.6 + Math.floor(n2 / 2) * 2.4), 0, 7.4 + (n2 % 2) * 2.2);
    a.rotation.y = Math.PI - lado * .5;                    // de espaldas y girados hacia la tarima
    w.scene.add(a); w.publicoCalle.push(a);
    if (i % 3 === 0) {                                      // uno de cada tres graba con el teléfono
      const tel = rbox(.22, .4, .04, .03, L.emit('#BFD8E8', .8));
      tel.position.set(.1, 2.3, -.42); a.add(tel); a.userData.tel = tel;
    }
  }
  // las vallas de prensa, entre la tarima y el público
  [-1, 1].forEach(lado => [0, 1, 2].forEach(i => {
    const x = lado * (6.0 + i * 3.1);
    [1.12, .68].forEach(y2 => {
      const b = rbox(2.9, .1, .12, .04, clay2('#A8B0B8')); b.position.set(x, y2, 4.9); w.scene.add(b);
    });
    const po = rbox(.12, 1.25, .12, .04, clay2('#8A9299')); po.position.set(x - 1.45, .62, 4.9); w.scene.add(po);
  }));
  // la alfombra y dos trípodes de televisión
  const alf = rbox(26, .08, 5.0, .04, clay2('#8E2A2A')); alf.position.set(0, .04, 2.6); w.scene.add(alf);
  [-10.6, 10.6].forEach(x => {
    const g2 = new THREE.Group(); g2.position.set(x, 0, 5.0); w.scene.add(g2);
    [0, 2.1, 4.2].forEach(r => { const pa = rbox(.08, 2.2, .08, .02, clay2('#2A3038'));
      pa.position.set(Math.sin(r) * .4, 1.1, Math.cos(r) * .4); pa.rotation.z = Math.sin(r) * .12; g2.add(pa); });
    const cam3 = rbox(.7, .5, 1.1, .08, clay2('#151C24')); cam3.position.y = 2.42; g2.add(cam3);
    const lente2 = L.mesh(new THREE.CylinderGeometry(.17, .17, .4, 12), clay2('#0C1016'));
    lente2.rotation.x = Math.PI / 2; lente2.position.set(0, 2.42, -.72); g2.add(lente2);
  });

  // ---------- Times Square alrededor: anuncios apilados sin pared visible entre ellos
  const MARCAS_TS = ['ts_cocacola', 'ts_samsung', 'ts_mcdonalds', 'ts_toyota', 'ts_spotify',
    'ts_nike', 'ts_handm', 'ts_visa', 'ts_amex'];
  const ts = new THREE.Group(); ts.position.set(0, 0, -26); w.scene.add(ts); w.ts = ts;
  w.carteles = [];
  [-20, -13.5, 13.5, 20].forEach((x, i) => {
    let y = 1.5;
    for (let n = 0; n < 5 + (i % 3); n++) {
      const h = 2.4 + ((i + n) % 3) * .9;
      const col = ['#E0533A', '#2F7FD6', '#E8B429', '#D63A7A', '#3AB37A'][(i + n) % 5];
      const txt = ['BROADWAY', 'EN VIVO', 'TEATRO', '24 HS', 'SHOWS', 'TAXI', 'CAFE', 'NY'][(i * 3 + n) % 8];
      // uno de cada dos anuncios lleva un LOGO real; el resto, palabra. Mezclados se leen como
      // pantallas de Times Square y no como una pared de rótulos iguales (JP, 4 dic 2026).
      const conLogo = (i + n) % 2 === 0;
      const c = label3d(conLogo ? '' : txt, 6.0, h,
        { bg: col, ink: '#FFFFFF', font: `800 ${Math.round(h * 62)}px Unbounded`, pw: 512, ls: 2 });
      c.material.emissive = new THREE.Color(col); c.material.emissiveIntensity = 1.1;
      c.position.set(x, y + h / 2, 0); ts.add(c); w.carteles.push(c);
      if (conLogo) {
        const clave = MARCAS_TS[(i * 4 + n) % MARCAS_TS.length];
        const lg = imgPlane(clave, 4.6, Math.min(h * .62, 2.3), { emissive: 1.4 });
        lg.position.set(x, y + h / 2, .12); ts.add(lg);
      }
      y += h + .22;
    }
  });
  const tkts = new THREE.Group(); tkts.position.set(-13, 0, 11); ts.add(tkts);
  for (let n = 0; n < 9; n++) { const e = rbox(6, .22, .62, .03, L.emit('#C8203A', .55)); e.position.set(0, .5 + n * .52, -n * .42); tkts.add(e); }

  w.conf = L.burst(5, .34); w.conf.position.set(0, 9.2, 1.5); w.scene.add(w.conf);
  w.flashes = t => w.fotografos.forEach((a, i) => {
    a.userData.flash.material.emissiveIntensity = (Math.sin(t * (5 + i * 1.7) + i * 2.1) > .92) ? 7 : 0;
  });
  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.parpadea = t => {
    w.carteles.forEach((c, i) => { c.material.emissiveIntensity = .85 + Math.sin(t * (1.4 + i % 4 * .5) + i) * .35; });
    w.bandas.forEach((b, i) => { b.material.emissiveIntensity = 1.05 + Math.sin(t * 2.2 - i * .6) * .22; });
  };
  return w;
},
};

// =================================================================== capa editorial 2D
// EL RÓTULO SE AJUSTA SOLO (regla de la maquetación). En la primera hoja de QA salieron los seis
// títulos cortados porque escribí 72 px fijos: "Argentina, diciembre de 2001" son 28 caracteres y
// a 72 px pide 1,129 px de los 900 útiles. ajusta() los calcula; el texto NUNCA se acorta.
const ajusta = (txt, base, min) => Math.max(min, Math.min(base, Math.floor(860 / (txt.length * .66))));
function head(L, titulo, subs, kicker, lt, { ink = CREMA, acento = MARCA } = {}) {
  if (kicker) L.kicker(kicker, 300, L.seg(lt, .12, .5), acento);
  L.rise(titulo, 90, 460, L.seg(lt, .25, .85), { s: ajusta(titulo, 74, 44), w: 800, f: L.F.d, c: ink });
  (subs || []).forEach((s, i) => L.rise(s, 90, 560 + i * 54, L.seg(lt, .55 + i * .18, 1.1 + i * .18),
    { s: ajusta(s, 40, 24), c: ink, a: .9 }));
}
function dos(L, texto, lt, t0, color) {        // la segunda línea del rótulo en dos tiempos
  L.rise(texto, 90, 572, L.seg(lt, t0, t0 + .6), { s: ajusta(texto, 56, 26), w: 800, f: L.F.d, c: color || MARCA });
}
// JP, 5 dic 2026: "revisa todas las fuentes que pones, ponlas hasta abajo". Antes iban pegadas
// al subtítulo (y 880), donde competían con el rótulo y caían sobre la maqueta. Ahora van en el
// pie del cuadro, debajo de la píldora del subtítulo, con su propia franja para que siempre lean.
function pie(L, texto, lt, t0 = 1.4) {
  const a = L.seg(lt, t0, t0 + .5);
  L.scrim(L.C, 1690, 1860, .58 * a, '14,28,42');
  L.txt(texto, 90, 1796, { s: 23, c: CREMA, a: .78 * a });
}

// En un vertical el cuadro mide 0.3015·d de ancho y 0.536·d de alto, así que pedir "ancho" grande
// manda la cámara lejísimos y desperdicia el alto. Las dos restricciones se igualan cuando
// ancho ≈ 1.25 × yTop: por eso casi todos los encuadres de abajo siguen esa proporción.
const scenes = [

// 1 ---------------------------------------------------------------- GANCHO, tres tiempos
// La toma sale de la nave, sigue a una camioneta por la calle y termina en la puerta de una casa.
// La PANCARTA del techo con el logotipo está en el cuadro 1 y la voz NUNCA dice el nombre.
{ id: 'gancho', world: 'reparto', d: 13.0, sfx: [[.06, 'ticks', .8, .5]], year: null,
  cap: 'Lo que Mercado Libre vendía en todo un año, hoy lo vende en dieciséis horas. Cada caja que sale de aquí es una venta. Y todo empezó en un cuarto en Buenos Aires.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t); w.pasanVans(t); w.cargando(t); w.cargaFondo(t);
    w.pon(w.pancarta, 1); w.pon(w.most, .001); w.pon(w.vende, .001); w.pon(w.cliente, .001); w.pon(w.aviso, .001); w.pon(w.per, .001);
    // JP, 5 dic 2026: "cuando vas avanzando de la bodega al cuarto de Buenos Aires pasas demasiado
    // rápido… lo importante es que esa transición sea muy lenta, porque quieres seguir al camión",
    // y "todo eso manténlo en una sola escena para que se vea fluido". Así que ya no hay corte:
    // una sola toma que carga (0–.24), viaja detrás de la camioneta (.24–.74) y se asienta en la
    // casa mientras entregan el paquete (.74–1). La cámara interpola sin saltos entre las tres.
    const k1 = L.eio(L.seg(p, 0, .24)), k2 = L.eio(L.seg(p, .24, .74)), k3 = L.eio(L.seg(p, .74, 1));
    // JP, 5 dic 2026: "el camión que llega a la casa, que avance un poco más, casi literal a la
    // casa, pero que justo no tape a la persona". Estaciona en 56.2: su morro llega a 59.6, ya
    // dentro del cuadro de llegada (57.9–67.1), y la vecina está en 62.6, a tres unidades.
    w.vans[0].position.x = mix(23, 56.2, k2);   // morro en 59.6: dentro del cuadro (57.9–67.1) y a 3 de la vecina
    w.vans[0].position.z = mix(-5.5, .6, k2);
    w.paquetePos(L.ex(L.seg(p, .78, 1)));
    const ent = L.seg(p, .76, 1);
    L.pose(w.vecina, { armR: [1.2 * ent + .2, .3, .7], armL: [1.0 * ent + .2, -.3, .6],
      head: [.2, -.1, 0], lid: .2, smile: .2 + .5 * ent });
    // una sola cámara: bodega → detrás de la camioneta → casa. Cada valor encadena con el anterior.
    const vx = w.vans[0].position.x;
    const cxV = mix(1, vx + 2.0, k2), anV = mix(15.6, 9.6, k2), cyV = mix(5.6, 3.4, k2);
    const ytV = mix(12.5, 7.2, k2), czV = mix(0, 6, k2);
    encuadra(w, { cx: mix(cxV, 62.5, k3), yBot: 0, yTop: mix(ytV, 7.4, k3),
      ancho: mix(anV, 9.2, k3), cy: mix(cyV, 3.2, k3), tilt: mix(1.2, .6, k1), cz: mix(czV, -1.5, k3) });
    w.focusOn(k3 > .35 ? w.vecina : k2 > .15 ? w.van : w.cargas[0].a, 1.2); w.aperture = .00012;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 920, .60, '14,28,42');
    // JP, 4 dic 2026: "lo haría una sola frase… los 52 millones que ganó en 2006, ahora los gana
    // cada 16 horas". Las dos líneas ya no son dos datos sueltos: son una frase partida en dos.
    head(L, 'Vende 52 millones de dólares', [], null, lt);
    // el segundo renglón dice QUÉ es el 'antes': JP pidió que no quedara nada implícito
    dos(L, 'Antes, eso vendía en todo un año', lt, .85);
    pie(L, 'dólares · prospecto 2007 y 10-K 2025 (SEC) · 28,893 M en 2025 ÷ 365 días', lt, 1.5);
  } },

// 2 ---------------------------------------------------------------- 1999, BUENOS AIRES
// Tres tiempos: la Plaza de la República con cielo azul y árboles → la cámara sube por la fachada
// → dentro del cuarto, con la PÁGINA WEB en el monitor y el mapa de ARGENTINA detrás.
{ id: 'baires', world: 'baires', d: 8.3, sfx: [[.72, 'pop']], year: '1999',
  cap: 'Era 1999, y la idea era que cualquiera pudiera vender cualquier cosa, a cualquiera, desde una computadora.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.circula(t); w.pon(w.extra, .001); w.pon(w.placa, .001); w.pon(w.socio, .001);
    w.web.material.emissiveIntensity = 0; w.crtImg.material.emissiveIntensity = .9;
    const k1 = L.seg(p, 0, .34), k2 = L.seg(p, .34, .58), k3 = L.seg(p, .58, 1);
    w.alfileres.forEach((a, i) => w.pon(a, i === 0 ? L.back(L.seg(p, .70, .80)) : i < 4 ? L.back(L.seg(p, .80 + i * .04, .90 + i * .04)) : .001));
    L.pose(w.fund, { armR: [1.25 * L.seg(p, .66, .84) + .2, .34, .5], armL: [.3, -.2, .3],
      head: [.18, -.3, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .25, smile: .3 });
    // JP, 5 dic 2026: "que entre por la ventana y que a través de la ventana ya se vea el personaje
    // en la computadora, y que ya pases la ventana y se vea bien la escena". Una sola toma:
    //   · el cuarto se muda DENTRO de la casa a escala .2 (la fachada tiene el hueco de la ventana),
    //     así que desde fuera se ve al fundador por el vidrio mientras la cámara se acerca;
    //   · al cruzar el marco, el cuarto vuelve a su sitio a escala 1 y la cámara salta al encuadre
    //     EQUIVALENTE: mismo punto del cuarto, ancho ÷ .2. En pantalla no cambia nada, así que no hay
    //     corte: lo que sigue es el mismo empuje hacia el escritorio, ya a tamaño real.
    const S = .2, CP = [6.82, 3.25, -3.82], LT = [-1.8, 3.1, 1.4], AN = 6.5;
    const dentro = k3 > .001;
    w.cuarto.scale.setScalar(dentro ? 1 : S);
    if (dentro) w.cuarto.position.set(120, 0, 0); else w.cuarto.position.set(CP[0], CP[1], CP[2]);
    if (!dentro) {
      // ciudad → por el hueco de la ventana. El cuadro acaba más angosto que el vano (1.6), así que
      // al final solo se ve el interior y el marco pasa rozando por el borde: se siente que entras.
      const sube = L.eio(k2);
      const tx = CP[0] + S * LT[0], ty = CP[1] + S * LT[1], tz = CP[2] + S * LT[2], an = mix(24, S * AN, sube);
      encuadra(w, { cx: mix(0, tx, sube), yBot: mix(0, ty - .4, sube), yTop: mix(27, ty + .4, sube),
        ancho: an, cy: mix(12.5, ty, sube), cz: mix(-18, tz, sube), tilt: mix(2.0, 0, sube) });
      w.focusOn(sube > .45 ? w.fund : w.ob, 2); w.aperture = .00007;
    } else {
      const e = L.eio(k3);
      encuadra(w, { cx: 120 + LT[0], yBot: mix(LT[1] - 3.1, 0, e), yTop: mix(LT[1] + 3.1, 6.2, e),
        ancho: mix(AN, 7.8, e), cy: LT[1], cz: LT[2] });
      w.focusOn(w.fund, 1.3); w.aperture = .00014;
    }
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .56, '14,28,42');
    head(L, 'Buenos Aires, 1999', [], 'El origen', lt);
    dos(L, 'vender cualquier cosa, a cualquiera', lt, .8);
    L.yearChip('1999', null, L.seg(lt, .3, .8), CREMA);
  } },

// 3 ---------------------------------------------------------------- EL MUNDO DEJA DE CREER
{ id: 'puntocom', world: 'carretera', d: 7.0, sfx: [[.45, 'fall']], year: null,
  cap: 'Meses después el mundo dejó de creer en las empresas de la red. Se quedaron sin dinero y cerraron.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.pon(w.hoy, .001); w.pon(w.mapaG, .001); w.pinta(0); w.gira(0);
    w.pon(w.senales['2007'], .001); w.pon(w.senales['HOY'], .001);
    w.pon(w.senales['1999'], 1); w.pon(w.senales['2001'], 1);
    w.hitos.forEach(h => w.pon(h, .001));          // los carteles de ingresos son de la escena 7
    const avance = mix(3.2, 9.6, L.eio(L.seg(p, 0, .42)));
    w.ponCarro(avance);
    w.derrumbe(11, L.eio(L.seg(p, .38, 1)));
    // las ventanas de las oficinas se apagan una por una: la consecuencia se VE
    w.torres.forEach((e, i) => { e.material.emissiveIntensity = .9 * (1 - L.clamp((p - .32 - i * .07) / .2)); });
    const frena = L.seg(p, .40, .58);
    L.pose(w.per, { armR: [1.0 + frena * .5, .5, .9], armL: [1.0 + frena * .5, -.5, .9],
      head: [-.1 - frena * .2, MIRA_AVANZA, 0], lid: Math.max(.15, L.blink(q, 1)), brow: -.4 * frena, smile: -.5 * frena });
    const c = w.carro.position;
    encuadra(w, { cx: c.x + 3, yBot: c.y - 7, yTop: c.y + 6, ancho: 16.2, cz: 3 });
    w.focusOn(w.carro, 1.2); w.aperture = .00010;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .62, '14,28,42');
    head(L, 'Se acabó el dinero', [], null, lt);
    pie(L, 'estallido de las puntocom, 2000–2002 · línea de tiempo, no es la cotización', lt, 1.2);
  } },

// 4 ---------------------------------------------------------------- Y EN SU PAÍS, LA CRISIS
// Plano medio del BANCO, con la fila saliendo de la puerta. La calle queda en una franja: el
// cuadro es del banco (JP). Picado suave y mundo nublado: es el punto más oscuro del arco de luz.
{ id: 'crisis', world: 'calle', d: 7.9, sfx: [[.30, 'door']], year: '2001',
  cap: 'Y en diciembre de 2001 su país entró en crisis. La gente hacía fila en los bancos.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.pasa(t, L);
    w.persiana.position.y = mix(9.9, 4.3, L.eio(L.seg(p, .18, .52)));
    // llueve de principio a fin y caen dos relámpagos (JP, 4 dic 2026)
    w.lluvia(t, L.seg(p, 0, .22) * .9 + .1);
    w.relampago(p);
    // las cintas de clausurado aparecen cuando la persiana ya llegó abajo
    w.cintas.children.forEach(c => c.scale.setScalar(Math.max(.001, L.back(L.seg(p, .54, .74)))));
    w.locales.forEach((lo, i) => {
      const k = L.eio(L.seg(p, .34 + i * .16, .62 + i * .16));
      lo.pers.position.y = mix(5.8, 2.2, k);
      lo.vitrina.material.emissiveIntensity = .7 * (1 - k * .9);
    });
    w.fila.forEach((a, i) => {                                            // la fila NO avanza
      L.pose(a, { armR: [.12, .16, .2], armL: [.12, -.16, .2], head: [.06, -1.1 + Math.sin(t * .4 + i) * .14, 0],
        lid: Math.max(.2, L.blink(q, i)), brow: -.2, smile: -.25, bob: Math.sin(t * .6 + i) * .02 });
    });
    L.pose(w.fila[6], { armR: [.5 + Math.sin(t * 1.1) * .25, .5, .2], armL: [.5 + Math.sin(t * 1.1) * .25, -.5, .2],
      head: [.1, -1.4, 0], lid: .3, brow: -.3, smile: -.3 });
    encuadra(w, { cx: 1.2, yBot: 0, yTop: mix(12.0, 11.2, L.eio(p)), ancho: mix(15.0, 14.0, L.eio(p)), cy: 5.4, tilt: 2.6, cz: 9 });
    w.focusOn(w.fila[2], 1.1); w.aperture = .00013;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .66, '10,20,30');
    head(L, 'Argentina, diciembre de 2001', [], 'La caída', lt);
    pie(L, 'la propia empresa lo describe en su prospecto de 2007 (SEC)', lt, 1.3);
    L.yearChip('2001', '1999', L.seg(lt, .3, .9), CREMA);
  } },

// 5 ---------------------------------------------------------------- EL GIGANTE SE HACE SOCIO
// El MISMO cuarto de la escena 2, ahora con dos escritorios más y tres personas al fondo: el
// cuarto creció. Plano americano del apretón de manos, con la placa de eBay bajando.
{ id: 'ebay', world: 'baires', d: 7.4, sfx: [[.62, 'vote']], year: null,
  cap: 'Entonces eBay se hizo su socio… y aceptó no competirle en la región.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    // el cuarto vuelve a su sitio y a su escala: la escena 2 lo mete dentro de la casa a escala .2
    w.cuarto.scale.setScalar(1); w.cuarto.position.set(120, 0, 0); w.pon(w.edif, 1);
    w.circula(t); w.pon(w.extra, 1); w.pon(w.socio, 1);
    w.alfileres.forEach(a => w.pon(a, 1));
    w.crtImg.material.emissiveIntensity = .9;
    const baja = L.back(L.seg(p, .52, .82));
    w.pon(w.placa, baja); w.placa.position.y = mix(4.4, 2.5, L.eio(L.seg(p, .52, .82)));
    const mano = L.eio(L.seg(p, .40, .66));
    L.pose(w.fund, { armR: [1.15 * mano + .1, .62 * mano + .1, .35], armL: [.25, -.2, .3],
      head: [.05, -.45, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .3, smile: .55 });
    L.pose(w.socio, { armL: [1.15 * mano + .1, -.62 * mano - .1, .35], armR: [.25, .2, .3],
      head: [.05, .45, 0], lid: Math.max(.15, L.blink(q, 5)), brow: .2, smile: .45 });
    w.gente.forEach((a, i) => L.pose(a, { armR: [.6 + Math.sin(t * 1.6 + i) * .3, .2, .5], armL: [.6, -.2, .5],
      head: [.15, (i - 1) * .3, 0], lid: .25, smile: .3 }));
    encuadra(w, { cx: 119.1, yBot: .2, yTop: mix(4.0, 3.5, L.eio(p)), ancho: mix(4.9, 4.4, L.eio(p)), cy: 2.0, cz: 1.4 });
    w.focusOn(w.fund, 1.4); w.aperture = .00018;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .56, '14,28,42');
    head(L, 'Se volvió su socio', [], 'La apuesta', lt);
    dos(L, 'y aceptó no competirle', lt, .9);
    pie(L, 'septiembre de 2001 · prospecto de MercadoLibre ante la SEC', lt, 1.6);
  } },

// 6 ---------------------------------------------------------------- LA CAMPANA (Nasdaq MarketSite)
// DOS tamaños de plano dentro de la escena: primero la torre de pantallas con el letrero NASDAQ
// (para que se entienda DÓNDE estamos, que es lo que JP no veía), y luego la cámara entra al
// podio y a la campana. Contrapicado en los dos.
{ id: 'campana', world: 'marketsite', d: 7.0, sfx: [[.22, 'applause']], year: '2007',
  cap: 'En 2007 llegó a la bolsa de Nueva York, ocho años después de aquel cuarto.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.parpadea(t);
    const entra = L.eio(L.seg(p, .42, .92));                 // el acercamiento al podio
    const toca = p > .14 && p < .6 ? 1 : 0;
    L.pose(w.per, { armR: [1.45 - Math.abs(Math.sin(t * 6)) * .55 * toca, .62, .18],
      armL: [.3, -.3, .25], head: [-.18, -.1, 0], lid: Math.max(.15, L.blink(q, 3)), brow: .4, smile: .75 });
    w.badajo.position.x = Math.sin(t * 22) * .1 * (p > .14 && p < .5 ? 1 : 0);
    w.boton.material.emissiveIntensity = 1.4 + Math.sin(t * 8) * .5;
    w.pantalla.material.emissiveIntensity = mix(.4, 1.6, L.ex(L.seg(p, .10, .35)));
    // La bienvenida se lee en el plano general; al cerrar sobre el podio queda justo en la franja
    // del título, así que se apaga y se esconde (JP vio el texto encima del rótulo).
    w.bienvenida.material.emissiveIntensity = mix(.1, 1.3, L.ex(L.seg(p, .18, .42))) * (1 - entra);
    w.pon(w.bienvenida, Math.max(.001, 1 - L.clamp((entra - .25) / .25)));
    w.flashes(t);
    w.publico.forEach((a, i) => {
      const ap = .55 + Math.abs(Math.sin(t * 6 + i * .9)) * .45;      // las manos se abren y se cierran
      L.pose(a, { armR: [1.25 + (i % 2) * .2, ap, .12], armL: [1.25 + (i % 2) * .2, -ap, .12],
        head: [-.22, (i < 4 ? .35 : -.35), 0], lid: .2, smile: .8 });
    });
    w.fotografos.forEach((a, i) => L.pose(a, { armR: [1.35, .28, .1], armL: [1.35, -.28, .1],
      head: [-.3, 0, 0], lid: .25, smile: .2 }));
    // el público de la calle aplaude y los que graban mantienen el teléfono arriba
    w.publicoCalle.forEach((a, i) => {
      const alto = a.userData.tel ? 1.6 : 1.15 + Math.abs(Math.sin(t * 5.4 + i)) * .4;
      L.pose(a, { armR: [alto, .3, .12], armL: [alto, -.3, .12], head: [-.26, 0, 0], lid: .22, smile: .6 });
    });
    w.conf.visible = p > .3 && p < .94;
    if (w.conf.visible) w.conf.userData.step?.(L.seg(p, .3, .94));
    w.conf.scale.setScalar(Math.max(.001, L.seg(p, .3, .5) * (1 - L.seg(p, .82, .94))));
    // de la torre entera al podio: cambia el tamaño del plano DENTRO de la escena
    encuadra(w, { cx: mix(0, -.8, entra), yBot: 0, yTop: mix(17, 3.9, entra), ancho: mix(19, 4.6, entra), cy: mix(11.4, 2.5, entra), cz: mix(3, 2.2, entra) });
    w.cam.position.y = mix(2.2, 2.7, entra);
    w.cam.lookAt(mix(0, -.8, entra), mix(11.5, 2.7, entra), mix(-14, -1.2, entra));
    w.focusOn(entra > .4 ? w.campana : w.pantalla, .4); w.aperture = mix(.00007, .00016, entra);
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .58, '12,22,38');
    head(L, 'Nasdaq, 2007', [], 'La salida a bolsa', lt);
    pie(L, 'salió a $18.00 por acción · símbolo MELI · prospecto 424B1 (SEC)', lt, 1.3);
    L.yearChip('2007', '2001', L.seg(lt, .3, .9), CREMA);
  } },

// 7 ---------------------------------------------------------------- DE AHÍ PARA ARRIBA
// Los bloques se vuelven a colocar y la carretera trepa hasta HOY; al llegar, la cámara pasa al
// MAPA DE AMÉRICA, que gira y se va pintando de amarillo país por país (JP, punto 11).
{ id: 'hoy', world: 'carretera', d: 7.0, sfx: [[.35, 'rise']], year: null,
  cap: 'Hoy vende en dieciocho países y le pelea el continente a Amazon.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    Object.values(w.senales).forEach(s => w.pon(s, 1));
    w.torres.forEach(e => e.material.emissiveIntensity = .12);
    w.rearma(11, L.eio(L.seg(p, 0, .50)));
    const avance = mix(9.6, 32.2, L.eio(L.seg(p, .10, .78)));
    const c = w.ponCarro(avance);
    w.muestraHitos(avance);        // los carteles de ingresos salen cuando el carrito llega a ellos
    L.pose(w.per, { armR: [.95, .4, .75], armL: [.95, -.4, .75],
      head: [.08, MIRA_AVANZA, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .3, smile: .5 });
    const llega = L.ex(L.seg(p, .45, .80));
    w.pon(w.hoy, Math.max(.001, llega));
    // el mapa aparece y se pinta; el tablero oscila como si girara
    const abre = L.ex(L.seg(p, .52, .74));
    w.pon(w.mapaG, Math.max(.001, abre));
    w.pinta(L.clamp((p - .56) / .40)); w.gira(t);
    const [mx, my, mz] = w.MAPA_POS;
    if (p < .58) {
      encuadra(w, { cx: c.x + 2, yBot: c.y - 8, yTop: c.y + 9, ancho: 21, cz: 4 });
      w.focusOn(w.carro, 1.4);
    } else {
      const k = L.eio(L.seg(p, .58, .82));
      encuadra(w, { cx: mix(c.x + 2, mx + 1, k), yBot: mix(c.y - 8, my - 10.6, k), yTop: mix(c.y + 9, my + 11.0, k),
        ancho: mix(21, 13.5, k), cz: mix(4, mz + 8, k) });
      w.focusOn(w.mapaG, 2);
    }
    w.aperture = .00007;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .56, '14,28,42');
    head(L, '18 países', [], 'Hoy', lt);
    dos(L, '3 países, 95% de los ingresos', lt, 1.0);
    // las tres líneas de fuente, abajo del todo como las demás (JP, 5 dic 2026)
    const aF = L.seg(lt, 1.6, 2.1);
    L.scrim(L.C, 1660, 1868, .58 * aF, '14,28,42');
    L.txt('10-K 2025 (SEC)', 90, 1742, { s: 23, c: CREMA, a: .78 * aF });
    // la línea de 110 caracteres se salía del cuadro a 21 px: se parte en dos
    L.txt('en México, competencia analizó juntos a Amazon y a Mercado Libre', 90, 1778,
      { s: 21, c: CREMA, a: .72 * L.seg(lt, 1.9, 2.4) });
    L.txt('y cerró el caso sin sanción', 90, 1806, { s: 21, c: CREMA, a: .72 * L.seg(lt, 2.0, 2.5) });
  } },

// 8 ---------------------------------------------------------------- NO SOLO VENDE (DETALLE)
// El ÚNICO plano detalle del video: el mostrador con la terminal, la tarjeta y EL TELÉFONO con
// la app de pagos (JP, punto 15). Sin efecto de sonido, a propósito.
{ id: 'pago', world: 'reparto', d: 8.3, sfx: [[.46, 'pop']], year: null,
  cap: 'No solo vende: también cobra, presta y da tarjetas. Buena parte de tu dinero pasa por ahí.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .4); w.humean(t); w.cargando(t, .6); w.cargaFondo(t);
    w.pon(w.pancarta, .001); w.pon(w.most, 1); w.pon(w.aviso, .001); w.pon(w.per, .001);
    w.pon(w.vende, 1); w.pon(w.cliente, 1);
    w.van.position.set(23, 0, -5.5);                 // de vuelta en el portón, fuera de este plano
    w.paquetePos(1);
    // el cliente acerca el teléfono a la terminal; en .46 suena y la terminal aprueba
    const acerca = L.eio(L.seg(p, .12, .46));
    w.telePos(acerca);
    const ok = L.ex(L.seg(p, .46, .60));
    w.termPant.material.emissiveIntensity = 0;                 // la placa no es emisiva: se ve por luz
    w.termLuz.material.emissiveIntensity = mix(.2, 1.4, ok);
    w.telePant.material.emissiveIntensity = mix(.1, .5, L.ex(L.seg(p, .06, .3)));
    w.teleLogo.material.emissiveIntensity = mix(.1, 1.2, L.ex(L.seg(p, .06, .3)));
    w.tarjeta.position.y = 2.03 + L.ex(L.seg(p, .62, .78)) * .1;   // 2.03 = atril (1.71) + media tarjeta inclinada
    w.tarjeta.rotation.y = .18 + Math.sin(t * .9) * .10;
    // la vendedora atiende; el cliente extiende el brazo del teléfono
    L.pose(w.vende, { armR: [.85, .3, .5], armL: [.5, -.25, .3],
      head: [-.18, .2, 0], lid: Math.max(.15, L.blink(q, 4)), smile: .7 });
    L.pose(w.cliente, { armR: [1.28 + acerca * .42, .22, .55 - acerca * .25], armL: [.35, -.2, .2],
      head: [-.22, -.18, 0], lid: Math.max(.15, L.blink(q, 7)), smile: .3 + ok * .5 });
    // plano medio-corto: caben las dos personas, el mostrador y la terminal. Antes eran 1.7 unidades
    // de ancho (macro); ahora 5.4, que es lo que hace falta para que se entienda la acción.
    encuadra(w, { cx: -4.2, yBot: 1.42, yTop: 3.05, ancho: mix(4.6, 3.9, L.eio(p)), cz: 10.0, tilt: .45, texto: .44 });
    w.focusOn(w.term, .4); w.aperture = .00018;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .72, '14,28,42');     // el fondo es estantería amarilla: hace falta más velo
    head(L, 'Mercado Pago, en 8 países', [], 'No solo vende', lt);
    L.rise('cobra  →  la terminal', 90, 580, L.seg(lt, .9, 1.35), { s: 38, c: MARCA });
    L.rise('presta  →  la app del teléfono', 90, 630, L.seg(lt, 1.35, 1.8), { s: 38, c: MARCA });
    L.rise('tarjetas  →  la tarjeta', 90, 680, L.seg(lt, 1.8, 2.25), { s: 38, c: MARCA });
    pie(L, '10-K 2025 (SEC) · 93 millones de usuarios al mes', lt, 2.4);
  } },

// 9 ---------------------------------------------------------------- EL AVISO DEL DOMINGO
// El pizarrón ES el texto, así que la franja reservada es chica. Las cuatro palabras del sueldo
// extra aparecen una por una: es la escena que vuelve internacional el video.
// ⚠️ CADA TÉRMINO SE VERIFICA CONTRA LA LEY DE SU PAÍS ANTES DE ROTULARLO.
{ id: 'aviso', world: 'reparto', trans: 'cont', d: 8.3, sfx: [[.32, 'shine']], year: 'EL DOMINGO',
  cap: 'En diciembre te cae un sueldo extra, y buena parte termina en plataformas como esta. El domingo te digo qué hacer con él.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .6); w.pasanVans(t); w.cargando(t, .6); w.cargaFondo(t);
    w.pon(w.pancarta, .001); w.pon(w.most, .001); w.pon(w.vende, .001); w.pon(w.cliente, .001); w.pon(w.per, 1);
    const sale = L.back(L.seg(p, .08, .40));
    w.pon(w.aviso, sale); w.aviso.position.y = 5.4 + Math.sin(t * 1.2) * .05;
    w.per.position.set(-2.4, 0, 4.4); w.per.rotation.y = .35;
    L.pose(w.per, { armL: [1.2 * sale + .2, -.5, .5], armR: [.3, .2, .3],
      head: [-.1, .3 * sale, 0], lid: Math.max(.15, L.blink(q, 3)), brow: .4, smile: .5 });
    encuadra(w, { cx: -.4, yBot: 0, yTop: 7.4, ancho: mix(7.4, 7.0, L.eio(p)), texto: .26, cz: -1.2 });
    w.focusOn(sale > .4 ? w.aviso : w.per, 1.4); w.aperture = .00011;
  },
  overlay(lt, t, L) {
    L.kicker('Lo que sigue', 300, L.seg(lt, .12, .5), MARCA);
    // franja oscura detras: sin ella las cuatro palabras caian sobre los personajes. Y SUBEN:
    // a 1540 la primera caía justo encima de la píldora del subtítulo (JP, 5 dic 2026: "hay
    // frases que se pierden"), que vive alrededor de y 1630.
    L.scrim(L.C, 1240, 1530, .62 * L.seg(lt, 1.85, 2.3), '14,28,42');
    const pal = ['AGUINALDO', 'PRIMA', 'GRATIFICACIÓN', 'DÉCIMO TERCERO'];
    pal.forEach((s, i) => L.rise(s, 540, 1300 + i * 56, L.seg(lt, 2.0 + i * .42, 2.4 + i * .42),
      { s: 38, w: 700, f: L.F.d, c: MARCA, al: 'center' }));
  } },

// 10 --------------------------------------------------------------- CIERRE INTERACTIVO
// El ÚNICO primer plano del video, gastado aquí a propósito. Tres opciones de CONDUCTA, no de
// asignación: describen lo que hace la gente, ninguna dice qué comprar.
{ id: 'cierre', world: 'reparto', trans: 'cont', d: 5.0, sfx: [], year: null,
  cap: '¿Y tú ya sabes en qué vas a usar tu aguinaldo, o tu prima de diciembre?',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .25); w.pasanVans(t); w.cargando(t, .5); w.cargaFondo(t);
    w.pon(w.pancarta, .001); w.pon(w.most, .001); w.pon(w.vende, .001); w.pon(w.cliente, .001);
    // el pizarrón se queda atrás al cerrar el plano: en primer plano caía sobre el rótulo
    w.pon(w.aviso, Math.max(.001, 1 - L.seg(p, 0, .3))); w.aviso.position.y = 5.4;
    w.per.position.set(0, 0, 6.4); w.per.rotation.y = 0;
    const pre = L.eio(L.seg(p, .15, .55));
    L.pose(w.per, { armL: [.5 * pre + .25, -.55 * pre - .15, .55 * pre + .25],
      armR: [.5 * pre + .25, .55 * pre + .15, .55 * pre + .25],
      head: [-.04, MIRA_CAMARA, 0], lid: Math.max(.15, L.blink(q, 4)), brow: .2 + pre * .35, smile: .4 });
    encuadra(w, { cx: 0, yBot: 0, yTop: ALTO_PERSONA + .2, ancho: mix(3.4, 2.9, L.eio(p)), cz: 3.4 });
    w.focusOn(w.per, 1.4); w.aperture = .00022;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .64, '14,28,42');
    // JP, 5 dic 2026: "no me termina de encantar lo de ¿en qué se te va?, no se entiende".
    L.rise('¿Ya sabes en qué', 540, 430, L.seg(lt, .35, .95), { f: L.F.s, it: 1, s: 92, c: CREMA, al: 'center' });
    L.rise('vas a usar tu aguinaldo?', 540, 544, L.seg(lt, .7, 1.3), { f: L.F.s, it: 1, s: 72, c: MARCA, al: 'center' });
    // JP, 5 dic 2026: "lo que pones hasta el final, que está en amarillo, se pierde en la escena".
    // Amarillo sobre una estantería amarilla no lee: va su franja, como en la escena del aviso.
    L.scrim(L.C, 1180, 1560, .66 * L.seg(lt, 1.0, 1.4), '14,28,42');
    ['1 · pagar deudas', '2 · regalos', '3 · lo guardo'].forEach((s, i) =>
      L.rise(s, 540, 1270 + i * 56, L.seg(lt, 1.1 + i * .3, 1.5 + i * .3), { s: 40, w: 700, f: L.F.d, c: MARCA, al: 'center' }));
    L.rise('Desde la costa, todo se ve con claridad.', 540, 1470, L.seg(lt, 2.2, 2.8),
      { f: L.F.s, it: 1, s: 40, c: CREMA, al: 'center', a: .85 });
    L.scrim(L.C, 1790, 1920, .55, '10,18,28');
    L.txt('Contenido educativo · No es asesoría financiera', 540, 1862,
      { s: 23, c: CREMA, al: 'center', a: .72 * L.seg(lt, 2.4, 3.0) });
  } },
];

export default {
  id: '2026-12-04-MELI-historia',
  title: 'Lo que vendía en un año, hoy lo vende en 16 horas',
  tail: 2.0,
  // los logotipos reales, declarados para que player.js los cargue con L.loadImgs
  images: { logo: 'images/logo.png', retro: 'images/retro.png', ebay: 'images/logo_ebay.png',
    iso: 'images/iso.png', tira: 'images/tira.png', marca: 'images/marca.png',
    // los anuncios de Times Square: marcas que de verdad tienen pantalla ahí (JP, 4 dic 2026:
    // "pon más logos también… para que se note que son logos y que son pantallas")
    ts_cocacola: 'images/ts_cocacola.png', ts_samsung: 'images/ts_samsung.png',
    ts_mcdonalds: 'images/ts_mcdonalds.png', ts_toyota: 'images/ts_toyota.png',
    ts_spotify: 'images/ts_spotify.png', ts_nike: 'images/ts_nike.png',
    ts_handm: 'images/ts_handm.png', ts_visa: 'images/ts_visa.png',
    ts_amex: 'images/ts_americanexpress.png' },
  worlds, scenes,
};
