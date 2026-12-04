// MERCADO LIBRE: de un cuarto en Buenos Aires a 18 países — historia 3D "Costa Diorama v2"
// PUENTE al largo del domingo 6: "Qué hacer con tu aguinaldo o tu prima de diciembre".
// Guion: videos/2026-12-04-MELI-historia/guion.md (v3)
//
// MOTOR: el arco clásico (origen, conflicto, caída, apuesta, hoy). NO "construido desde cero":
// ese encadena frases con "pero" y "así que", y por eso JP tumbó el guion anterior. Aquí cada
// escena es UNA IMAGEN que se entiende sola.
//
// LO QUE JP PIDIÓ Y DÓNDE VIVE:
//  1. Mundos realistas y detallados  → cada mundo trae sus tres profundidades y gente/coches que
//     se mueven. El Obelisco con la 9 de Julio, el centro de reparto con camionetas, la calle del
//     banco con locales y transeúntes, el MarketSite con pantallas.
//  2. La gráfica como CARRETERA      → mundo 'carretera': el personaje va en un carrito de reparto
//     por una carretera suspendida que se derrumba (esc. 3) y se vuelve a armar hasta hoy (esc. 7).
//  3. Logotipos reales               → images/logo.png (el de hoy) y images/retro.png (el antiguo,
//     para 2001 y 2007: el de hoy en 2007 sería anacronismo). Se montan con L.imgPlane.
//  4. El logo en la PRIMERA imagen   → pared del fondo de la nave, escena 1, y la voz NUNCA dice
//     el nombre: el espectador reconoce la empresa solo.
//
// REGLAS DE LA CASA QUE ESTE ARCHIVO RESPETA, con dónde:
//  - La franja de arriba (49%) es del rótulo        → encuadra(), ninguna cámara puesta a ojo.
//  - ALTO_PERSONA = 2.35, no 1.95.
//  - label3d usa ink/font (CSS), nunca fg/size; y el texto que no cabe SE RECORTA.
//  - Un hijo se posiciona en coordenadas LOCALES.
//  - El mundo es UNO y persiste: cada update fija TODO lo visible, aunque sea para apagarlo.
//  - sfx en FRACCIÓN de escena (0..1), nunca en segundos. Se comprueban en build/sfx.json.
//  - ao: true NO se usa en este servidor.
//  - Nadie atraviesa nada: z_objeto + fondo_objeto/2 < z_personaje.
//  - Mirada de perfil al avanzar: yaw ≈ -0.40, nunca -1.05 (la cara se rompe).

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

// ---------------------------------------------------------------- paleta: UNA familia, cálida
// (regla de JP: un video entero tiene UNA paleta; cambia el VALOR, no la familia de color)
const ARENA = '#EBE0BE', ARENA_OSC = '#C9A878', TERRA = '#A9633F', TERRA_HONDO = '#4E2B20';
const TINTA = '#2B1C14', MOSTAZA = '#D99A28', CREMA = '#F6F0DE';
// El amarillo de la marca SOLO en sus objetos (cajas, camionetas, chalecos, el carrito).
const MARCA = '#FFE600', MARCA_AZUL = '#2D3277';
const ALTO_PERSONA = 2.35;
const MIRA_CAMARA = -.12, MIRA_AVANZA = -.40;      // nunca -1.05: la cara se rompe

const OPERARIO = s => ({ shirt: MARCA, pants: '#2E3A47', shoes: '#E8E3D8', hair: ['#2A1D14','#3B2A1E','#1C1410','#4A3524'][s % 4],
  hairStyle: ['short','side','short','mop'][s % 4], cap: s % 2 ? MARCA : null, seed: 60 + s });
const FUNDADOR = { shirt: '#4C6E8A', pants: '#2E3240', shoes: '#DED8CA', hair: '#241A12', hairStyle: 'side', seed: 17 };
const TRAJE = { shirt: '#23262F', pants: '#23262F', shoes: '#1A1A1A', hair: '#2A1D14', hairStyle: 'short', collar: 'suit', tie: '#8E2F2F', seed: 23 };
const PASANTE = s => ({ shirt: ['#6B5B7E','#4A6B6B','#8C6B5B','#5B6B8C','#7E6A54'][s % 5], pants: '#2E3240',
  shoes: '#DADADA', hair: '#241A12', hairStyle: s % 2 ? 'short' : 'side', seed: 90 + s });

// =================================================================== TEXTURAS COMPARTIDAS
// Una rejilla de ventanas puesta de map Y de emissiveMap: así las divisiones se ven aunque el
// edificio esté apagado, y al encender solo brillan los vidrios. (Lección del interés compuesto:
// sin esto los edificios parecen linternas.)
function texVentana(L, { filas = 6, cols = 4, encendidas = .45, seed = 5 } = {}) {
  const r = L.rng(seed);
  return L.canvasTex((g, cw, ch) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, cw, ch);
    const mx = cw * .10, my = ch * .10, aw = (cw - mx * 2) / cols, ah = (ch - my * 2) / filas;
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
      g.fillStyle = r() < encendidas ? 'rgba(255,238,190,1)' : 'rgba(40,34,30,.78)';
      g.fillRect(mx + i * aw + aw * .14, my + j * ah + ah * .14, aw * .72, ah * .66);
    }
  }, 128, 192);
}
function vestirVentanas(L, mat, anchoCara, altoPiso, tex) {
  const t = tex.clone(); t.needsUpdate = true;
  t.wrapS = t.wrapT = L.THREE.RepeatWrapping; t.repeat.set(1 / anchoCara, 1 / altoPiso);
  const m = mat.clone(); m.map = t; m.emissiveMap = t; m.emissive = new L.THREE.Color('#FFE6B0');
  m.emissiveIntensity = .0; return m;                      // la escena enciende subiendo esto
}
// Coches de fondo, fusionados en UNA malla: la regla de eficiencia (merged) para no morir en CPU.
function fila_de_coches(L, { n = 7, x0 = -22, paso = 7.5, z = 0, col = '#5A5651', seed = 3 } = {}) {
  const { rbox, clay2, merged } = L, r = L.rng(seed), piezas = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * paso + r() * 1.4, l = 2.6 + r() * .9;
    const cuerpo = rbox(l, .62, 1.3, .18, clay2(col)); cuerpo.position.set(x, .52, z);
    const techo = rbox(l * .52, .48, 1.16, .16, clay2(col)); techo.position.set(x - .1, 1.04, z);
    piezas.push(cuerpo, techo);
    // Las ruedas también con rbox: mergeGeometries EXIGE que todas las geometrías tengan los
    // mismos atributos, y CylinderGeometry viene indexada mientras ExtrudeGeometry (rbox) no.
    // Mezclarlas revienta el motor con "failed with geometry at index 2". Lección nueva.
    [-1, 1].forEach(s => [-1, 1].forEach(u => {
      const rd = rbox(.46, .46, .18, .22, clay2('#1E1A17'));
      rd.position.set(x + s * l * .32, .25, z + u * .62); piezas.push(rd);
    }));
  }
  return merged(piezas, clay2(col));
}

const worlds = {

// ===================================================================================
// MUNDO 1 · 'reparto' — el centro de reparto y la calle de la entrega (escenas 1, 8, 9, 10)
// Verificado: flota propia de camionetas de última milla; los totes de empaque son AZULES
// cuando cada pieza va a un cliente distinto y AMARILLOS cuando el tote entero es de un solo
// comprador. Ese detalle casi nadie lo sabe y es lo que hace que la nave se vea de verdad.
// Librea de la camioneta, contra la foto de referencia (referencia/van_chile.jpg): amarilla
// entera, logotipo ARRIBA en el panel lateral trasero, texto azul marino, furgoneta compacta.
// ===================================================================================
reparto(L) {
  const { THREE, clay2, rbox, actor, merged, blobs, imgPlane, label3d } = L;
  const w = L.cineWorld({ bg: ARENA, bg2: '#D8C79B', floor: '#B9A98A', fog: [70, 300],
    hemi: .62, key: 3.1, keyPos: [-14, 20, 16], keyCol: '#FFEFD2',
    rim: 2.2, rimPos: [13, 11, -10], rimCol: '#FFD9A0', fill: .45 });

  // ---------- la nave: suelo, vigas, lámparas colgantes, pared del fondo
  const nave = new THREE.Group(); w.scene.add(nave); w.nave = nave;
  const piso = L.mesh(new THREE.PlaneGeometry(60, 34), clay2('#CFC0A2', .95), false);
  piso.rotation.x = -Math.PI / 2; piso.position.set(0, .01, -4); nave.add(piso);

  const pared = rbox(42, 13, .6, .1, clay2('#E3D7B6')); pared.position.set(0, 6.5, -14); nave.add(pared);
  // EL LOGO EN LA PRIMERA IMAGEN (lo que pidió JP): grande, en la pared, sin decir el nombre.
  const logoPared = imgPlane('logo', 8, 3.3); logoPared.position.set(-1.5, 8.6, -13.6); nave.add(logoPared);
  w.logoPared = logoPared;

  const vigas = [];
  for (let i = -3; i <= 3; i++) { const v = rbox(40, .34, .34, .06, clay2('#8E8266')); v.position.set(0, 11.6, -12 + i * 3.4); vigas.push(v); }
  nave.add(merged(vigas, clay2('#8E8266')));
  w.lamparas = [];
  for (let i = -2; i <= 2; i++) {
    const g = new THREE.Group(); g.position.set(i * 7.5, 10.2, -7);
    const cable = L.mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 6), clay2('#3A332A')); cable.position.y = .7; g.add(cable);
    const pan = L.mesh(new THREE.ConeGeometry(.95, .7, 18, 1, true), clay2('#6E6250')); pan.position.y = -.1; g.add(pan);
    const foco = L.mesh(new THREE.SphereGeometry(.28, 14, 10), L.emit('#FFE9B8', 1.5)); foco.position.y = -.42; g.add(foco);
    nave.add(g); w.lamparas.push(foco);
  }

  // ---------- la estantería del fondo, con totes AZULES y AMARILLOS alternados
  const estante = new THREE.Group(); estante.position.set(0, 0, -11.4); nave.add(estante);
  const marcos = [], totesA = [], totesM = [];
  for (let n = 0; n < 3; n++) {
    const balda = rbox(30, .18, 2.2, .04, clay2('#7A6E58')); balda.position.set(0, 1.5 + n * 2.3, 0); marcos.push(balda);
    for (let i = -9; i <= 9; i++) {
      const t = rbox(1.26, .82, 1.7, .12, clay2('#FFF'));
      t.position.set(i * 1.5, 2.05 + n * 2.3, 0);
      ((i + n) % 2 ? totesM : totesA).push(t);
    }
  }
  for (let i = -5; i <= 5; i++) { const p = rbox(.22, 7.2, 2.2, .04, clay2('#6E624E')); p.position.set(i * 3, 3.6, 0); marcos.push(p); }
  estante.add(merged(marcos, clay2('#7A6E58')), merged(totesA, clay2('#2F5BA8')), merged(totesM, clay2(MARCA)));

  // ---------- la banda transportadora con cajas que corren (lo que PASA durante la escena)
  const banda = new THREE.Group(); banda.position.set(0, 0, -2.2); nave.add(banda);
  const mesa = rbox(34, .5, 2.0, .08, clay2('#5E5444')); mesa.position.y = 1.5; banda.add(mesa);
  const patas = [];
  for (let i = -7; i <= 7; i++) { const p = rbox(.22, 1.3, .22, .04, clay2('#4A4236')); p.position.set(i * 2.4, .65, 0); patas.push(p); }
  banda.add(merged(patas, clay2('#4A4236')));
  w.cajas = [];
  for (let i = 0; i < 16; i++) {
    const c = rbox(1.0, .72, 1.0, .07, clay2('#C9A06A'));
    const cinta = rbox(1.02, .14, .2, .02, clay2(MARCA)); cinta.position.y = .38;
    const gc = new THREE.Group(); gc.add(c, cinta); gc.position.set(-17 + i * 2.2, 2.12, 0);
    banda.add(gc); w.cajas.push(gc);
  }

  // ---------- cuatro personas trabajando DE VERDAD (una escanea, una empuja, una apila, una cierra)
  w.op = [];
  const sitios = [[-7.5, 1.6], [-1.4, 2.4], [4.6, 1.2], [9.8, 2.8]];
  sitios.forEach(([x, z], i) => { const a = actor(OPERARIO(i)); a.position.set(x, 0, z); a.rotation.y = i % 2 ? -.5 : .4; nave.add(a); w.op.push(a); });
  // el chaleco lleva el logo, chico (coordenadas LOCALES: cuelga del actor)
  w.op.forEach(a => { const l = imgPlane('logo', .62, .26); l.position.set(0, 1.18, .34); a.add(l); });
  // el destello del escáner
  const scan = L.mesh(new THREE.BoxGeometry(.1, .1, 1.6), L.emit('#FF4D3D', 2));
  scan.position.set(-7.5, 1.95, .3); nave.add(scan); w.scan = scan;
  // un carro de carga que una de ellas empuja
  const carro = new THREE.Group(); carro.position.set(4.6, 0, 2.6); nave.add(carro); w.carro = carro;
  carro.add(rbox(1.8, .16, 1.2, .04, clay2('#6E624E')));
  carro.children[0].position.y = .62;
  [[-.7, -.45], [-.7, .45], [.7, -.45], [.7, .45]].forEach(([x, z]) => {
    const r = L.mesh(new THREE.CylinderGeometry(.18, .18, .1, 10), clay2('#211C18'));
    r.rotation.x = Math.PI / 2; r.position.set(x, .2, z); carro.add(r);
  });
  [0, 1, 2].forEach(n => { const c = rbox(.9, .64, .9, .07, clay2('#C9A06A')); c.position.set(0, 1.0 + n * .66, 0); carro.add(c); });

  // ---------- el portón y, detrás, la calle
  const porton = new THREE.Group(); porton.position.set(17.5, 0, -2); nave.add(porton);
  const marco = [rbox(.5, 9, .5, .06, clay2('#8E8266')), rbox(.5, 9, .5, .06, clay2('#8E8266')), rbox(.5, .5, 7.4, .06, clay2('#8E8266'))];
  marco[0].position.set(0, 4.5, -3.5); marco[1].position.set(0, 4.5, 3.5); marco[2].position.set(0, 9, 0);
  porton.add(merged(marco, clay2('#8E8266')));

  // ---------- la camioneta de reparto (librea verificada contra la foto)
  function camioneta(conLogo = true) {
    const g = new THREE.Group();
    const caja = rbox(4.6, 2.1, 2.1, .22, clay2(MARCA)); caja.position.set(-.5, 1.6, 0); g.add(caja);
    const morro = rbox(1.7, 1.35, 2.0, .26, clay2(MARCA)); morro.position.set(2.5, 1.1, 0); g.add(morro);
    const parabrisas = rbox(.14, .9, 1.82, .06, clay2('#2A3038', .35)); parabrisas.position.set(3.3, 1.6, 0); g.add(parabrisas);
    [-1, 1].forEach(s => [-1, 1].forEach(u => {
      const r = L.mesh(new THREE.CylinderGeometry(.46, .46, .3, 14), clay2('#1E1A17'));
      r.rotation.x = Math.PI / 2; r.position.set(s < 0 ? -1.6 : 2.2, .48, u * 1.02); g.add(r);
    }));
    if (conLogo) {                                     // ARRIBA, en el panel lateral trasero
      [-1, 1].forEach(u => { const l = imgPlane('logo', 2.2, .92); l.position.set(-.9, 2.15, u * 1.07);
        l.rotation.y = u > 0 ? 0 : Math.PI; g.add(l); });
    }
    return g;
  }
  w.vans = [camioneta(), camioneta()];
  w.vans[0].position.set(22, 0, -5.5); w.vans[0].rotation.y = -.25;
  w.vans[1].position.set(24.5, 0, 2.0); w.vans[1].rotation.y = .1;
  w.scene.add(...w.vans);
  w.van = w.vans[0];                                   // la que la cámara sigue a la calle

  // ---------- la calle de la entrega: fachadas con ventanas, coches, peatones, la casa
  const calle = new THREE.Group(); calle.position.set(46, 0, 0); w.scene.add(calle); w.calle = calle;
  const texV = texVentana(L, { filas: 5, cols: 3, encendidas: .35, seed: 11 });
  w.fachadas = [];
  for (let i = 0; i < 5; i++) {
    const h = 7 + (i % 3) * 2.4, an = 5.4;
    const f = rbox(an, h, 4, .1, vestirVentanas(L, clay2(['#D8C7A2','#C8B48F','#E0D2B2'][i % 3]), an, 1.7, texV));
    f.position.set(-14 + i * 6, h / 2, -9); calle.add(f); w.fachadas.push(f);
  }
  calle.add(fila_de_coches(L, { n: 6, x0: -16, paso: 6.4, z: -2.6, col: '#6B6560', seed: 7 }));
  w.transeuntes = [];
  for (let i = 0; i < 4; i++) { const a = actor(PASANTE(i)); a.position.set(-10 + i * 5.5, 0, 1.6); a.rotation.y = i % 2 ? 1.5 : -1.5; calle.add(a); w.transeuntes.push(a); }

  // la casa de la entrega, al final del recorrido del gancho
  const casa = new THREE.Group(); casa.position.set(12.5, 0, -3); calle.add(casa); w.casa = casa;
  casa.add(rbox(6, 5.4, 5, .12, clay2('#E6D6B4')));
  casa.children[0].position.y = 2.7;
  const tejado = L.mesh(new THREE.ConeGeometry(4.6, 2.2, 4), clay2(TERRA)); tejado.rotation.y = Math.PI / 4; tejado.position.y = 6.5; casa.add(tejado);
  const puerta = rbox(1.5, 2.8, .18, .05, clay2('#7A4A2E')); puerta.position.set(0, 1.4, 2.55); casa.add(puerta);
  [[-1.9, 3.3], [1.9, 3.3]].forEach(([x, y]) => { const v = rbox(1.3, 1.3, .14, .05, clay2('#BFD8E8')); v.position.set(x, y, 2.55); casa.add(v); });
  w.vecina = actor(PASANTE(7)); w.vecina.position.set(.1, 0, 3.3); w.vecina.rotation.y = .1; casa.add(w.vecina);
  // la caja que recibe, con su logotipo
  w.paquete = new THREE.Group(); w.paquete.position.set(.8, 1.0, 4.0); casa.add(w.paquete);
  const pc = rbox(.95, .7, .95, .07, clay2('#C9A06A')); w.paquete.add(pc);
  const pl = imgPlane('logo', .72, .3); pl.position.set(0, .06, .49); w.paquete.add(pl);

  // ---------- escena 8: el mostrador, la terminal y la tarjeta (plano DETALLE)
  const most = new THREE.Group(); most.position.set(-4, 0, 7.5); w.scene.add(most); w.most = most;
  const tabla = rbox(3.4, .18, 1.6, .05, clay2('#8A6A46')); tabla.position.y = 1.1; most.add(tabla);
  const term = new THREE.Group(); term.position.set(-.5, 1.2, .1); most.add(term); w.term = term;
  term.add(rbox(.42, .12, .62, .04, clay2('#2E2A26')));
  const pant = rbox(.34, .02, .3, .02, clay2('#1A2630')); pant.position.set(0, .07, -.12); term.add(pant);
  w.termLuz = imgPlane('logo', .3, .13, { emissive: 1.2 }); w.termLuz.rotation.x = -Math.PI / 2;
  w.termLuz.position.set(0, .085, -.12); term.add(w.termLuz);
  w.tarjeta = new THREE.Group(); most.add(w.tarjeta);
  const tj = rbox(.86, .03, .55, .06, clay2(CREMA)); w.tarjeta.add(tj);
  const franja = rbox(.86, .035, .14, .02, clay2(MARCA)); franja.position.set(0, .004, -.17); w.tarjeta.add(franja);
  const tjl = imgPlane('logo', .4, .17); tjl.rotation.x = -Math.PI / 2; tjl.position.set(.15, .022, .1); w.tarjeta.add(tjl);
  w.tele = new THREE.Group(); w.tele.position.set(.9, 1.22, .2); most.add(w.tele);
  w.tele.add(rbox(.38, .03, .72, .05, clay2('#23262B')));
  w.telePant = rbox(.33, .012, .66, .03, L.emit('#F2E6C8', .9)); w.telePant.position.y = .022; w.tele.add(w.telePant);

  // ---------- escena 9: el pizarrón del aviso (dos líneas, pw 2048)
  // caracteres × 0.62 × tamaño + ls × caracteres ≤ pw  →  "QUÉ HACER CON TU AGUINALDO" (26) a 104 px
  // pide 26×0.62×104 + 2×26 = 1,728 ≤ 2048. Cabe. El pizarrón mide 6.4 de ancho → d ≈ 21.
  const aviso = label3d('ESTE DOMINGO 10:00\nQUÉ HACER CON TU AGUINALDO O TU PRIMA', 6.4, 2.4,
    { bg: '#F4EFE0', ink: TINTA, font: '800 104px Unbounded', pw: 2048, ls: 2 });
  aviso.position.set(0, 5.2, -5.5); w.scene.add(aviso); w.aviso = aviso;

  // ---------- escena 10: el personaje del cierre (primer plano)
  w.per = actor(OPERARIO(0)); w.per.position.set(0, 0, 6.2); w.scene.add(w.per);
  const perLogo = imgPlane('logo', .62, .26); perLogo.position.set(0, 1.18, .34); w.per.add(perLogo);

  // ---------- API del mundo: cada escena fija TODO, aunque sea para apagarlo
  w.corre = t => { w.cajas.forEach((c, i) => { c.position.x = ((-17 + i * 2.2 + t * 2.6) % 37 + 37) % 37 - 18.5; }); };
  w.trabaja = (t, k = 1) => {
    const q = L.on2(t);
    L.pose(w.op[0], { armR: [.9 + Math.sin(q * 3.1) * .35, .2, .5], armL: [.3, -.15, .3], head: [.25, -.2, 0], lid: .2, smile: .2 });
    L.pose(w.op[1], { walk: q * 3.4, amp: .5, armR: [1.1, .1, .9], armL: [1.1, -.1, .9], head: [.1, .15, 0], lid: .2, smile: .25 });
    L.pose(w.op[2], { armR: [1.3 + Math.sin(q * 2.2) * .5, .25, .4], armL: [1.1 + Math.cos(q * 2.2) * .4, -.25, .4], head: [.2, .1, 0], lid: .2, smile: .3 });
    L.pose(w.op[3], { armR: [.8 + Math.sin(q * 2.7 + 1) * .4, .3, .7], armL: [.8 + Math.sin(q * 2.7) * .4, -.3, .7], head: [.3, -.1, 0], lid: .2, smile: .2 });
    w.scan.material.emissiveIntensity = (Math.sin(t * 7) > .6 ? 2.4 : .05) * k;
    w.carro.position.x = 4.6 + Math.sin(t * .5) * 1.2;
  };
  w.enciende = k => { w.lamparas.forEach(f => f.material.emissiveIntensity = 1.5 * k);
    w.fachadas.forEach(f => f.material.emissiveIntensity = .55 * k); };
  w.paquetePos = k => { w.paquete.position.set(.8, mix(1.0, 1.35, k), mix(4.0, 3.5, k)); w.paquete.rotation.z = -.5 * k; };
  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  return w;
},

// ===================================================================================
// MUNDO 2 · 'baires' — el Obelisco, la 9 de Julio y el cuarto (escenas 2 y 5)
// Verificado (Gobierno de la Ciudad y Gobierno nacional): Plaza de la República, cruce de
// Corrientes y 9 de Julio; 67.5 m; hormigón armado hueco; ~3.5 m de lado en la base, SE
// ESTRECHA hacia arriba y remata en PUNTA PIRAMIDAL con cuatro ventanas.
// Los cuatro rasgos con que se reconoce y que son los que se construyen: el obelisco blanco
// que se adelgaza, la avenida absurdamente ancha, los taxis NEGROS CON TECHO AMARILLO y los
// colectivos. OJO: es 1999 — nada de pantallas LED; letreros de neón sobre las cornisas.
// ===================================================================================
baires(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane } = L;
  const w = L.cineWorld({ bg: '#C9B48A', bg2: '#8E7A5A', floor: '#6E6659', fog: [60, 320],
    hemi: .5, key: 2.6, keyPos: [-18, 16, 14], keyCol: '#FFE2B0',
    rim: 2.4, rimPos: [16, 9, -12], rimCol: '#FFC98A', fill: .4 });

  // ---------- el obelisco: tronco de pirámide que se adelgaza + punta piramidal
  const ob = new THREE.Group(); ob.position.set(0, 0, -30); w.scene.add(ob); w.ob = ob;
  const H = 22, base = 1.15, top = .62;                       // 67.5 m a escala del diorama
  const fuste = L.mesh(new THREE.CylinderGeometry(top, base, H, 4), clay2('#F0EBDD', .88));
  fuste.rotation.y = Math.PI / 4; fuste.position.y = H / 2; ob.add(fuste);
  const punta = L.mesh(new THREE.ConeGeometry(top * 1.42, 2.3, 4), clay2('#F0EBDD', .88));
  punta.rotation.y = Math.PI / 4; punta.position.y = H + 1.15; ob.add(punta);
  [0, 1, 2, 3].forEach(i => {                                  // las cuatro ventanas del ápice
    const v = rbox(.2, .3, .06, .02, clay2('#4A4038'));
    const a = i * Math.PI / 2; v.position.set(Math.sin(a) * top * .98, H - .5, Math.cos(a) * top * .98);
    v.rotation.y = a; ob.add(v);
  });
  const plaza = L.mesh(new THREE.CylinderGeometry(6.5, 6.5, .3, 28), clay2('#BFB69C', .95));
  plaza.position.y = .15; ob.add(plaza);

  // ---------- la avenida: absurdamente ancha, con camellones
  const av = new THREE.Group(); w.scene.add(av); w.av = av;
  const asfalto = L.mesh(new THREE.PlaneGeometry(200, 30), clay2('#5B564E', .96), false);
  asfalto.rotation.x = -Math.PI / 2; asfalto.position.set(0, .02, -14); av.add(asfalto);
  const camellones = [];
  [-20.5, -7.5].forEach(z => { const c = rbox(190, .3, 1.4, .06, clay2('#7E8A62')); c.position.set(0, .16, z); camellones.push(c); });
  av.add(merged(camellones, clay2('#7E8A62')));
  for (let i = -6; i <= 6; i++) { const a = L.tree(i * 14, -20.5, .9, '#5F7A4A'); av.add(a); }

  // taxis NEGROS CON TECHO AMARILLO (el rasgo porteño) + colectivos + coches
  w.taxis = [];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const cu = rbox(3.1, .72, 1.4, .2, clay2('#17181A')); cu.position.y = .6; g.add(cu);
    const te = rbox(1.6, .5, 1.3, .18, clay2(MOSTAZA)); te.position.set(-.1, 1.2, 0); g.add(te);
    [-1, 1].forEach(s => [-1, 1].forEach(u => { const r = L.mesh(new THREE.CylinderGeometry(.26, .26, .16, 12), clay2('#0E0D0C'));
      r.rotation.x = Math.PI / 2; r.position.set(s * 1.0, .28, u * .68); g.add(r); }));
    g.position.set(-60 + i * 22, 0, -11 - (i % 2) * 6); av.add(g); w.taxis.push(g);
  }
  w.colectivos = [];
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    const cu = rbox(7.4, 2.5, 2.3, .18, clay2(['#B85A3A', '#3A6BA8', '#4E8A5A'][i])); cu.position.y = 1.5; g.add(cu);
    const fr = rbox(7.2, .7, 2.32, .06, clay2('#DED6C2')); fr.position.y = 2.1; g.add(fr);
    g.position.set(-70 + i * 46, 0, -23); av.add(g); w.colectivos.push(g);
  }
  av.add(fila_de_coches(L, { n: 9, x0: -70, paso: 15, z: -17, col: '#7A7266', seed: 21 }));

  // ---------- los edificios de la avenida, con ventanas de verdad y neón (1999)
  const texV = texVentana(L, { filas: 8, cols: 5, encendidas: .42, seed: 33 });
  w.edificios = [];
  const manzana = new THREE.Group(); w.scene.add(manzana);
  for (let i = 0; i < 9; i++) {
    const an = 8.5, h = 17 + ((i * 7) % 4) * 4.5;
    const e = rbox(an, h, 9, .08, vestirVentanas(L, clay2(['#D8C9A6', '#C2B090', '#E2D6B8'][i % 3]), an, 2.1, texV));
    e.position.set(-44 + i * 11, h / 2, -42); manzana.add(e); w.edificios.push(e);
    // locales en planta baja, con vitrina iluminada
    const loc = rbox(an * .9, 2.6, .4, .05, L.emit('#FFE0A8', .5)); loc.position.set(-44 + i * 11, 1.4, -37.4); manzana.add(loc);
    // letrero de neón sobre la cornisa (NO pantallas LED: es 1999)
    const neon = rbox(an * .55, 1.0, .2, .06, L.emit(['#FF7A4D', '#5BD2FF', '#FFD24D'][i % 3], 1.6));
    neon.position.set(-44 + i * 11, h + .8, -37.6); manzana.add(neon); w.edificios.push(neon);
  }
  // el edificio por el que sube la cámara: enfrente, más cerca
  const casaG = new THREE.Group(); casaG.position.set(7, 0, -6); w.scene.add(casaG); w.edif = casaG;
  const anE = 9, hE = 22;
  const cuerpo = rbox(anE, hE, 8, .08, vestirVentanas(L, clay2('#DACBA8'), anE, 2.2, texVentana(L, { filas: 8, cols: 5, encendidas: .3, seed: 9 })));
  cuerpo.position.y = hE / 2; casaG.add(cuerpo);
  // la ventana iluminada del cuarto piso: es por donde entra la cámara
  const vent = rbox(2.2, 1.9, .3, .06, L.emit('#FFE6B2', 1.1)); vent.position.set(-1.2, 9.4, 4.05); casaG.add(vent); w.ventana = vent;

  // ---------- EL CUARTO (dentro): escritorio, monitor de tubo, CPU beige, mapa de papel
  const cuarto = new THREE.Group(); cuarto.position.set(120, 0, 0); w.scene.add(cuarto); w.cuarto = cuarto;
  const suelo = L.mesh(new THREE.PlaneGeometry(22, 18), clay2('#B8A684', .95), false);
  suelo.rotation.x = -Math.PI / 2; cuarto.add(suelo);
  const muro = rbox(16, 8, .4, .04, clay2('#E0D4B4')); muro.position.set(0, 4, -5); cuarto.add(muro);
  const muroL = rbox(.4, 8, 12, .04, clay2('#D6C8A6')); muroL.position.set(-8, 4, 1); cuarto.add(muroL);
  // la ventana del cuarto, por la que se ve la avenida desenfocada
  const hueco = rbox(3.2, 2.6, .25, .06, L.emit('#D8C79B', .55)); hueco.position.set(4.6, 4.2, -4.9); cuarto.add(hueco);

  const escr = new THREE.Group(); escr.position.set(-1.5, 0, -2.4); cuarto.add(escr);
  const tablero = rbox(4.2, .14, 2.0, .04, clay2('#8A6A46')); tablero.position.y = 1.5; escr.add(tablero);
  [[-1.9, -.85], [-1.9, .85], [1.9, -.85], [1.9, .85]].forEach(([x, z]) => {
    const p = rbox(.14, 1.5, .14, .03, clay2('#6E5236')); p.position.set(x, .75, z); escr.add(p); });
  // monitor de TUBO: fondo profundo, no una pantalla plana
  const crt = new THREE.Group(); crt.position.set(-.6, 1.6, -.4); escr.add(crt); w.crt = crt;
  crt.add(rbox(1.5, 1.3, 1.45, .1, clay2('#D8CDB4')));
  crt.children[0].position.y = .72;
  const vidrio = rbox(1.15, .95, .1, .06, clay2('#1C2630')); vidrio.position.set(0, .76, .74); crt.add(vidrio);
  w.crtImg = imgPlane('retro', 1.0, .4, { emissive: .85 }); w.crtImg.position.set(0, .76, .8); crt.add(w.crtImg);
  const cpu = rbox(1.7, .5, 1.5, .06, clay2('#DCD2BA')); cpu.position.set(1.3, 1.82, -.3); escr.add(cpu);
  const tecla = rbox(1.5, .09, .55, .03, clay2('#C8C0AC')); tecla.position.set(-.5, 1.62, .62); escr.add(tecla);
  const taza = L.mesh(new THREE.CylinderGeometry(.14, .12, .24, 12), clay2(TERRA)); taza.position.set(1.1, 1.69, .5); escr.add(taza);
  const silla = new THREE.Group(); silla.position.set(-1.4, 0, .9); cuarto.add(silla);
  silla.add(rbox(.9, .12, .9, .05, clay2('#5B4A38'))); silla.children[0].position.y = .9;
  const resp = rbox(.9, 1.0, .12, .05, clay2('#5B4A38')); resp.position.set(0, 1.45, -.4); silla.add(resp);

  // el mapa de América, de PAPEL, clavado con alfileres
  const mapa = L.plaque(3.0, 3.8, (g, cw, ch) => {
    g.fillStyle = '#F2E9D2'; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = 'rgba(60,45,30,.55)'; g.lineWidth = cw * .016;
    g.beginPath();                                            // silueta esquemática del continente
    g.moveTo(cw * .42, ch * .06); g.bezierCurveTo(cw * .80, ch * .10, cw * .74, ch * .30, cw * .56, ch * .36);
    g.bezierCurveTo(cw * .50, ch * .40, cw * .62, ch * .46, cw * .70, ch * .56);
    g.bezierCurveTo(cw * .80, ch * .72, cw * .60, ch * .96, cw * .46, ch * .92);
    g.bezierCurveTo(cw * .34, ch * .88, cw * .40, ch * .62, cw * .30, ch * .48);
    g.bezierCurveTo(cw * .20, ch * .34, cw * .20, ch * .12, cw * .42, ch * .06); g.stroke();
    g.fillStyle = 'rgba(60,45,30,.10)'; g.fill();
  }, 512);
  mapa.position.set(-3.2, 4.3, -4.72); cuarto.add(mapa); w.mapa = mapa;
  w.alfileres = [];
  [[-.25, -.55], [-.55, .25], [.15, .55], [-.05, -.05], [.45, .05], [-.65, -.15], [.25, -.35]].forEach(([x, y], i) => {
    const a = L.mesh(new THREE.SphereGeometry(.09, 10, 8), clay2(MOSTAZA));
    a.position.set(-3.2 + x * 2.6, 4.3 + y * 3.0, -4.58); cuarto.add(a); w.alfileres.push(a);
  });

  w.fund = actor(FUNDADOR); w.fund.position.set(-2.6, 0, -.4); w.fund.rotation.y = .55; cuarto.add(w.fund);
  w.socio = actor(TRAJE); w.socio.position.set(.9, 0, -.2); w.socio.rotation.y = -.75; cuarto.add(w.socio);
  // escena 5: el cuarto creció — dos escritorios más y tres personas al fondo
  w.extra = new THREE.Group(); cuarto.add(w.extra);
  [[-5.4, -2.2], [3.6, -2.6]].forEach(([x, z]) => {
    const t = rbox(3.0, .12, 1.5, .04, clay2('#8A6A46')); t.position.set(x, 1.5, z); w.extra.add(t);
    const m = rbox(1.1, 1.0, 1.1, .08, clay2('#D8CDB4')); m.position.set(x, 2.06, z - .2); w.extra.add(m);
  });
  w.gente = [];
  [[-5.4, -1.0], [3.6, -1.3], [-1.0, -3.6]].forEach(([x, z], i) => {
    const a = actor(PASANTE(i)); a.position.set(x, 0, z); a.rotation.y = i - 1; w.extra.add(a); w.gente.push(a);
  });
  // la placa de eBay que baja sobre el escritorio (texto; si el logo libre sale limpio, se cambia)
  w.placa = L.label3d('EBAY', 1.9, .62, { bg: CREMA, ink: TINTA, font: '800 128px Unbounded', pw: 1024, ls: 4 });
  w.placa.position.set(-.1, 2.3, -1.3); cuarto.add(w.placa);

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.circula = t => {
    w.taxis.forEach((g, i) => { g.position.x = ((-60 + i * 22 + t * (7 + i % 3)) % 150 + 150) % 150 - 75; });
    w.colectivos.forEach((g, i) => { g.position.x = ((-70 + i * 46 + t * 5.5) % 150 + 150) % 150 - 75; });
  };
  return w;
},

// ===================================================================================
// MUNDO 3 · 'carretera' — la gráfica convertida en carretera (escenas 3 y 7)
// Lo que pidió JP: "como el video de SpaceX… con el personaje en un carrito de Mercado Libre…
// que la gráfica sea más bien como una carretera… y que se vea hasta la actualidad."
// IMPORTANTE: es una LÍNEA DE TIEMPO con hitos verificados, NO una cotización. Una curva de
// precio subiendo hasta hoy se lee como "mira cuánto habrías ganado", y eso no lo hace el canal.
// Va rotulado: "línea de tiempo, no cotización".
// ===================================================================================
carretera(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane, label3d } = L;
  const w = L.cineWorld({ bg: '#8A5A3E', bg2: '#3E2218', floor: false, fog: [50, 260],
    hemi: .42, key: 2.4, keyPos: [-12, 18, 14], keyCol: '#FFD9A8',
    rim: 2.6, rimPos: [14, 8, -10], rimCol: '#FF9E5E', fill: .35 });

  // ---------- la carretera por tramos: sube, se derrumba, se vuelve a armar
  const N = 34, LARGO = 2.2, ANCHO = 3.4;
  const PERFIL = i => {                                   // el relieve de la línea de tiempo
    const x = i / (N - 1);
    if (x < .30) return 1.2 + x * 7;                       // 1999 → 2000: arranque
    if (x < .44) return 3.3 - (x - .30) * 14;              // el derrumbe de las puntocom
    if (x < .58) return 1.35 + (x - .44) * 5;              // 2001–2007: se levanta despacio
    return 2.05 + Math.pow((x - .58) / .42, 1.8) * 17;     // 2007 → hoy
  };
  w.bloques = [];
  const via = new THREE.Group(); w.scene.add(via); w.via = via;
  for (let i = 0; i < N; i++) {
    const g = new THREE.Group();
    const losa = rbox(LARGO, .5, ANCHO, .06, clay2('#6B6258'));
    const linea = rbox(LARGO * .4, .06, .18, .02, clay2('#E8DFC6')); linea.position.y = .27;
    g.add(losa, linea);
    g.position.set(-N * LARGO / 2 + i * LARGO, PERFIL(i), 0);
    via.add(g); w.bloques.push({ g, y0: PERFIL(i), i });
  }
  w.xDe = i => -N * LARGO / 2 + i * LARGO;
  w.yDe = i => PERFIL(i);

  // ---------- señales de carretera con los años
  w.senales = {};
  [[1, '1999'], [12, '2001'], [20, '2007'], [31, 'HOY']].forEach(([i, txt]) => {
    const g = new THREE.Group();
    const poste = rbox(.12, 2.2, .12, .03, clay2('#4E463C')); poste.position.y = 1.1; g.add(poste);
    const cartel = label3d(txt, 1.5, .62, { bg: '#2F6B4A', ink: '#F2EFE2', font: '800 120px Unbounded', pw: 512, ls: 3 });
    cartel.position.y = 2.35; g.add(cartel);
    g.position.set(w.xDe(i), PERFIL(i) + .25, -1.9); via.add(g); w.senales[txt] = g;
  });

  // ---------- el carrito de reparto, con el personaje dentro
  const carro = new THREE.Group(); w.scene.add(carro); w.carro = carro;
  const cesta = rbox(1.9, .95, 1.5, .18, clay2(MARCA)); cesta.position.y = .78; carro.add(cesta);
  const logoCarro = imgPlane('logo', 1.1, .46); logoCarro.position.set(0, .82, .77); carro.add(logoCarro);
  const logoCarro2 = imgPlane('logo', 1.1, .46); logoCarro2.position.set(0, .82, -.77); logoCarro2.rotation.y = Math.PI; carro.add(logoCarro2);
  const cajita = rbox(.7, .55, .7, .06, clay2('#C9A06A')); cajita.position.set(-.4, 1.4, 0); carro.add(cajita);
  [[-.7, -.78], [-.7, .78], [.7, -.78], [.7, .78]].forEach(([x, z]) => {
    const r = L.mesh(new THREE.CylinderGeometry(.34, .34, .18, 14), clay2('#1E1A17'));
    r.rotation.x = Math.PI / 2; r.position.set(x, .36, z); carro.add(r);
  });
  w.per = actor(OPERARIO(0)); w.per.position.set(.45, .95, 0); carro.add(w.per);
  const perLogo = imgPlane('logo', .6, .25); perLogo.position.set(0, 1.18, .34); w.per.add(perLogo);

  // ---------- el fondo: oficinas en silueta cuyas ventanas se apagan (escena 3)
  const texV = texVentana(L, { filas: 9, cols: 4, encendidas: .9, seed: 77 });
  w.torres = [];
  for (let i = 0; i < 7; i++) {
    const an = 5.5, h = 14 + ((i * 5) % 4) * 5;
    const e = rbox(an, h, 5, .06, vestirVentanas(L, clay2('#3A2A22'), an, 1.6, texV));
    e.position.set(-30 + i * 10, h / 2 - 6, -22); w.scene.add(e); w.torres.push(e);
  }
  // ---------- la ciudad de hoy, al final de la cuesta (escena 7)
  const hoy = new THREE.Group(); hoy.position.set(w.xDe(N - 1) + 6, PERFIL(N - 1) - 7, -10); w.scene.add(hoy); w.hoy = hoy;
  const texH = texVentana(L, { filas: 10, cols: 5, encendidas: .7, seed: 101 });
  for (let i = 0; i < 6; i++) {
    const an = 4.6, h = 9 + ((i * 3) % 4) * 4;
    const e = rbox(an, h, 4.6, .06, vestirVentanas(L, clay2('#C6B48E'), an, 1.5, texH));
    e.position.set(-10 + i * 4.4, h / 2, -i % 2 * 3); hoy.add(e);
  }
  const letrero = imgPlane('logo', 4.2, 1.75, { emissive: .8 }); letrero.position.set(2, 11.5, 2.6); hoy.add(letrero);

  // ---------- el mapa de América con los puntos que se encienden
  const mapaG = new THREE.Group(); mapaG.position.set(w.xDe(N - 1) - 2, PERFIL(N - 1) + 7, -16); w.scene.add(mapaG); w.mapaG = mapaG;
  w.puntos = [];
  for (let i = 0; i < 18; i++) {
    const a = i / 17, x = Math.sin(a * 5.6) * 2.6 + (a - .5) * 1.4, y = -5.4 + a * 10.6;
    const p = L.mesh(new THREE.SphereGeometry(.26, 12, 10), L.emit(MOSTAZA, 1.6));
    p.position.set(x, y, 0); mapaG.add(p); w.puntos.push(p);
  }

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  // la carretera se derrumba por delante del carrito (escena 3) y se rearma desde abajo (escena 7)
  w.derrumbe = (desde, k) => {
    w.bloques.forEach(b => {
      if (b.i < desde) { b.g.position.y = b.y0; b.g.rotation.z = 0; b.g.visible = true; return; }
      const d = (b.i - desde) / 6, kk = L.clamp((k - d * .12) / .5);
      b.g.position.y = b.y0 - kk * (6 + d * 4);
      b.g.rotation.z = kk * (.5 + d * .3); b.g.visible = kk < .98;
    });
  };
  w.rearma = (desde, k) => {
    w.bloques.forEach(b => {
      if (b.i < desde) { b.g.position.y = b.y0; b.g.rotation.z = 0; b.g.visible = true; return; }
      const d = (b.i - desde) / (N - desde), kk = L.clamp((k - d * .75) / .25);
      b.g.position.y = b.y0 - (1 - L.ex(kk)) * 9;
      b.g.rotation.z = (1 - kk) * .35; b.g.visible = kk > .02;
    });
  };
  // el carrito va SOBRE la carretera: su y sale del perfil, nunca a mano
  w.ponCarro = f => {
    const i = L.clamp(f, 0, N - 1.001), a = Math.floor(i), k = i - a;
    const x = mix(w.xDe(a), w.xDe(a + 1), k), y = mix(PERFIL(a), PERFIL(a + 1), k);
    const pend = Math.atan2(PERFIL(a + 1) - PERFIL(a), LARGO);
    w.carro.position.set(x, y + .25, 0); w.carro.rotation.z = pend;
    return { x, y, pend };
  };
  return w;
},

// ===================================================================================
// MUNDO 4 · 'calle' — la calle del banco en la crisis (escena 4)
// Es una ESQUINA, no un fondo: el banco con sus escalones, columnas, persiana y cajero
// apagado; a los lados una farmacia, una panadería y un kiosco CON VITRINA; una fila de ocho
// personas; coches pasando y dos peatones en primer plano. Es el mundo más oscuro del video.
// Lo que NO va: ni banderas, ni consignas, ni carteles, ni cacerolas, ni policía.
// ===================================================================================
calle(L) {
  const { THREE, clay2, rbox, actor, merged, label3d } = L;
  const w = L.cineWorld({ bg: '#6B4430', bg2: TERRA_HONDO, floor: '#4A3A30', fog: [40, 200],
    hemi: .34, key: 1.7, keyPos: [-10, 14, 10], keyCol: '#E8B87E',
    rim: 1.5, rimPos: [12, 7, -8], rimCol: '#C88A58', fill: .28 });

  const acera = rbox(70, .34, 7, .04, clay2('#6E6254')); acera.position.set(0, .17, 2.2); w.scene.add(acera);

  // ---------- el banco
  const banco = new THREE.Group(); banco.position.set(0, 0, -4.5); w.scene.add(banco); w.banco = banco;
  const fach = rbox(13, 11, 6, .08, clay2('#8E8068')); fach.position.y = 5.5; banco.add(fach);
  [0, 1, 2].forEach(n => { const e = rbox(9.5 - n * .8, .36, 2.2 - n * .5, .05, clay2('#7E7360'));
    e.position.set(0, .18 + n * .36, 3.4 - n * .45); banco.add(e); });
  [-2.6, 2.6].forEach(x => {
    const c = L.mesh(new THREE.CylinderGeometry(.52, .58, 6.4, 16), clay2('#9A8C72'));
    c.position.set(x, 4.5, 2.9); banco.add(c);
    const cap = rbox(1.5, .4, 1.5, .06, clay2('#9A8C72')); cap.position.set(x, 7.8, 2.9); banco.add(cap);
  });
  const dintel = rbox(8.4, .7, 1.6, .06, clay2('#9A8C72')); dintel.position.set(0, 8.1, 2.9); banco.add(dintel);
  // la persiana metálica, que BAJA durante la escena
  w.persiana = rbox(5.4, 4.6, .22, .04, clay2('#5E5A52'));
  w.persiana.position.set(0, 4.6, 3.02); banco.add(w.persiana);
  const puertaH = rbox(5.4, 4.6, .14, .04, clay2('#2A231C')); puertaH.position.set(0, 2.5, 2.98); banco.add(puertaH);
  // el letrero de bronce, SIN nombre (no se nombra ni se marca ningún banco)
  const letrero = rbox(2.6, .7, .12, .05, clay2('#8A6E3A')); letrero.position.set(0, 9.0, 3.02); banco.add(letrero);
  // el cajero apagado
  const cajero = new THREE.Group(); cajero.position.set(4.6, 0, 3.0); banco.add(cajero);
  cajero.add(rbox(1.3, 2.2, .5, .06, clay2('#6E6458'))); cajero.children[0].position.y = 1.4;
  const pantC = rbox(.8, .6, .1, .04, clay2('#1C1A18')); pantC.position.set(0, 1.9, .28); cajero.add(pantC);

  // ---------- los locales de al lado, CON VITRINA (farmacia, panadería, kiosco)
  w.locales = [];
  [[-13, '#8C5B4A'], [13, '#7A6B46'], [23, '#5E6B5A']].forEach(([x, col], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, -4.5); w.scene.add(g);
    const cuerpo = rbox(9, 7.5, 6, .08, clay2(col)); cuerpo.position.y = 3.75; g.add(cuerpo);
    const vitrina = rbox(6.4, 2.9, .3, .05, L.emit('#FFD9A0', .7)); vitrina.position.set(0, 2.1, 3.05); g.add(vitrina);
    const toldo = rbox(7.2, .22, 1.6, .06, clay2(TERRA)); toldo.position.set(0, 4.0, 3.6); g.add(toldo);
    // la persiana de cada local, que va bajando una tras otra
    const pers = rbox(6.4, 2.9, .16, .04, clay2('#5E5A52')); pers.position.set(0, 2.1, 3.14); g.add(pers);
    w.locales.push({ g, pers, vitrina });
  });

  // ---------- la fila de ocho personas, pegada a la pared
  w.fila = [];
  for (let i = 0; i < 8; i++) {
    const a = actor(PASANTE(i + 2)); a.position.set(-5.6 + i * 1.5, 0, 1.0); a.rotation.y = -.25; w.scene.add(a); w.fila.push(a);
    // una bolsa o una carpeta en la mano
    const b = rbox(.5, .62, .22, .06, clay2(['#7A5B3A', '#4A5B6B', '#6B4A4A'][i % 3]));
    b.position.set(.32, .85, .14); a.add(b);
  }
  // uno se sienta en el escalón
  w.sentado = w.fila[7];

  // ---------- coches pasando y dos peatones en PRIMER PLANO, desenfocados
  w.coches = fila_de_coches(L, { n: 5, x0: -24, paso: 11, z: 7.5, col: '#5E564E', seed: 44 });
  w.scene.add(w.coches);
  w.peatones = [];
  [[-3.5, 11.5], [2.8, 12.2]].forEach(([x, z], i) => {
    const a = actor(PASANTE(i + 11)); a.position.set(x, 0, z); a.rotation.y = i ? -1.5 : 1.5; w.scene.add(a); w.peatones.push(a);
  });

  // ---------- el farol: la única luz cálida
  const farol = new THREE.Group(); farol.position.set(8.5, 0, 3.6); w.scene.add(farol);
  const poste = L.mesh(new THREE.CylinderGeometry(.12, .16, 6.2, 10), clay2('#3A342C')); poste.position.y = 3.1; farol.add(poste);
  const luz = L.mesh(new THREE.SphereGeometry(.42, 14, 12), L.emit('#FFD9A0', 1.8)); luz.position.y = 6.3; farol.add(luz);
  const pl = new THREE.PointLight('#FFC98A', 14, 26, 2); pl.position.set(8.5, 6.3, 3.6); w.scene.add(pl);

  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.pasa = t => {
    w.coches.position.x = ((t * 6) % 60 + 60) % 60 - 30;
    w.peatones.forEach((a, i) => { a.position.x = ((i ? 2.8 : -3.5) + (i ? -1 : 1) * t * 1.8 + 30) % 24 - 12; });
  };
  return w;
},

// ===================================================================================
// MUNDO 5 · 'marketsite' — la campana, que NO es un piso de remate (escena 6)
// LA CORRECCIÓN DE REALISMO MÁS IMPORTANTE DEL GUION: Mercado Libre cotiza en Nasdaq, y
// Nasdaq NO TIENE PISO DE REMATE. No hay operadores gritando con papelitos. La campana se
// toca en el MarketSite de Times Square: un podio con una pantalla curva gigante detrás.
// Times Square, ya investigado en CLAUDE.md: las fachadas enteras son pantallas, letreros
// apilados sin pared visible entre ellos, y las escaleras rojas translúcidas del TKTS.
// Las pantallas TIENEN que brillar solas (emissive + emissiveMap) o se leen como carteles apagados.
// ===================================================================================
marketsite(L) {
  const { THREE, clay2, rbox, actor, merged, imgPlane, blobs } = L;
  const w = L.cineWorld({ bg: '#4A3A52', bg2: '#241C2E', floor: '#3A3240', fog: [40, 190],
    hemi: .40, key: 2.0, keyPos: [-9, 13, 11], keyCol: '#FFE0C0',
    rim: 2.8, rimPos: [10, 8, -7], rimCol: '#FFB86B', fill: .35 });

  // ---------- la pantalla curva gigante detrás del podio, con el logo DE ENTONCES (2007)
  const muro = new THREE.Group(); muro.position.set(0, 0, -6.5); w.scene.add(muro);
  const curva = L.mesh(new THREE.CylinderGeometry(9, 9, 7.2, 36, 1, true, -.75, 1.5), clay2('#15131C'));
  curva.position.set(0, 4.6, -3); muro.add(curva);
  w.pantalla = imgPlane('retro', 7.5, 2.9, { emissive: .9 });
  w.pantalla.position.set(0, 5.2, 3.2); muro.add(w.pantalla);
  const halo = rbox(9.6, 4.6, .2, .3, L.emit('#2B2340', .9)); halo.position.set(0, 5.0, 3.0); muro.add(halo);

  // ---------- el podio, el botón y la campana
  const podio = new THREE.Group(); podio.position.set(0, 0, -1.2); w.scene.add(podio); w.podio = podio;
  podio.add(rbox(2.6, 1.25, 1.3, .1, clay2('#2E2838'))); podio.children[0].position.y = .63;
  const tapa = rbox(2.8, .12, 1.5, .05, clay2('#4A4256')); tapa.position.y = 1.3; podio.add(tapa);
  const boton = L.mesh(new THREE.CylinderGeometry(.2, .2, .12, 16), L.emit('#E04A3A', 1.4));
  boton.position.set(.7, 1.4, .25); podio.add(boton); w.boton = boton;
  // la campana
  const campana = new THREE.Group(); campana.position.set(-.75, 1.95, 0); podio.add(campana); w.campana = campana;
  const cuerpoC = L.mesh(new THREE.CylinderGeometry(.34, .62, .78, 20), clay2('#C9992E', .5, .4));
  campana.add(cuerpoC);
  const yugo = rbox(1.1, .14, .16, .04, clay2('#5B4A2E')); yugo.position.y = .52; campana.add(yugo);
  const badajo = L.mesh(new THREE.SphereGeometry(.14, 12, 10), clay2('#8A6E2A')); badajo.position.y = -.42; campana.add(badajo);
  w.badajo = badajo;

  // ---------- el protagonista, de traje, y la docena de personas aplaudiendo
  w.per = actor({ ...TRAJE, seed: 24 }); w.per.position.set(-.75, 0, .95); w.scene.add(w.per);
  w.publico = [];
  for (let i = 0; i < 8; i++) {                              // ocho actores reales...
    const a = actor({ ...TRAJE, seed: 30 + i, shirt: ['#23262F','#2E2A33','#1F2630','#2A2630'][i % 4] });
    const an = (i - 3.5) * .95; a.position.set(an * 1.35, 0, 2.4 + (i % 2) * 1.1);
    a.rotation.y = -an * .12; w.scene.add(a); w.publico.push(a);
  }
  // ...y el resto, siluetas fusionadas (regla de eficiencia)
  const sil = [];
  for (let i = 0; i < 14; i++) {
    const x = (i - 6.5) * 1.25, z = 5.2 + (i % 3) * 1.1;
    sil.push([x, 1.0, z, .42], [x, 1.75, z, .3]);
  }
  w.siluetas = blobs(sil, clay2('#2A2430')); w.scene.add(w.siluetas);

  // ---------- Times Square por el ventanal: fachadas HECHAS de pantallas, letreros apilados
  const ts = new THREE.Group(); ts.position.set(0, 0, -17); w.scene.add(ts); w.ts = ts;
  w.carteles = [];
  const cols = [-14, -8.5, -3, 3, 8.5, 14];
  cols.forEach((x, i) => {
    let y = 1.5;
    for (let n = 0; n < 4 + (i % 3); n++) {                  // apilados, sin pared visible entre ellos
      const h = 2.2 + ((i + n) % 3) * .9;
      const c = rbox(5.0, h, .3, .05, L.emit(['#E0533A', '#2F7FD6', '#E8B429', '#D63A7A', '#3AB37A'][(i + n) % 5], 1.1));
      c.position.set(x, y + h / 2, 0); ts.add(c); w.carteles.push(c);
      y += h + .22;
    }
  });
  // el edificio en cuña y las escaleras rojas translúcidas del TKTS
  const cuna = L.mesh(new THREE.CylinderGeometry(1.2, 2.4, 16, 3), clay2('#2A2430')); cuna.position.set(0, 8, 6); ts.add(cuna);
  const tkts = new THREE.Group(); tkts.position.set(-9, 0, 9); ts.add(tkts);
  for (let n = 0; n < 9; n++) { const e = rbox(6, .22, .62, .03, L.emit('#C8203A', .55)); e.position.set(0, .5 + n * .52, -n * .42); tkts.add(e); }

  w.conf = L.burst(5, .34); w.conf.position.set(0, 7.5, 1.5); w.scene.add(w.conf);
  w.pon = (o, v) => o.scale.setScalar(Math.max(.001, v));
  w.parpadea = t => { w.carteles.forEach((c, i) => { c.material.emissiveIntensity = .85 + Math.sin(t * (1.4 + i % 4 * .5) + i) * .35; }); };
  return w;
},
};

// =================================================================== capa editorial 2D
function head(L, titulo, subs, kicker, lt, { ink = CREMA, acento = MOSTAZA } = {}) {
  if (kicker) L.kicker(kicker, 300, L.seg(lt, .12, .5), acento);
  L.rise(titulo, 90, 460, L.seg(lt, .25, .85), { s: 72, w: 800, f: L.F.d, c: ink });
  (subs || []).forEach((s, i) => L.rise(s, 90, 560 + i * 54, L.seg(lt, .55 + i * .18, 1.1 + i * .18), { s: 40, c: ink, a: .9 }));
}
function pie(L, texto, lt, t0 = 1.4) {
  L.txt(texto, 90, 880, { s: 24, c: CREMA, a: .72 * L.seg(lt, t0, t0 + .5) });
}

const scenes = [

// 1 ---------------------------------------------------------------- GANCHO, tres tiempos
// La toma sale de la nave, sigue a la camioneta por la calle y termina en la puerta de una casa.
// El logo está en la pared desde el cuadro 1 y la voz NUNCA dice el nombre: eso es lo que pidió JP.
{ id: 'gancho', world: 'reparto', d: 9.5, sfx: [[.06, 'ticks', .8, .5]], year: null,
  cap: 'Lo que esta empresa vendía en todo un año, hoy lo vende en dieciséis horas. Y empezó en un cuarto en Buenos Aires.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t);
    w.pon(w.most, .001); w.pon(w.aviso, .001); w.pon(w.per, .001);
    const k1 = L.seg(p, 0, .37), k2 = L.seg(p, .37, .68), k3 = L.seg(p, .68, 1);
    // la camioneta arranca en el segundo tiempo y llega a la casa en el tercero
    w.vans[0].position.x = mix(22, 58, L.eio(k2)) + L.eio(k3) * 0;
    w.vans[0].position.z = mix(-5.5, -1.2, L.eio(k2));
    w.paquetePos(L.ex(k3));
    L.pose(w.vecina, { armR: [1.2 * k3 + .2, .3, .7], armL: [1.0 * k3 + .2, -.3, .6],
      head: [.2, -.1, 0], lid: .2, smile: .2 + .5 * k3 });
    if (k3 < .02) {
      // tiempo 1: la nave entera, plano general
      encuadra(w, { cx: 1, yBot: 0, yTop: mix(12.5, 10, L.eio(k1)), ancho: mix(34, 28, L.eio(k1)), cy: 5.5, tilt: 1.2, cz: mix(2, 0, k1) });
      if (k2 > .01) {                                        // tiempo 2: la cámara sigue a la camioneta
        const vx = w.vans[0].position.x;
        encuadra(w, { cx: mix(1, vx - 2, L.eio(k2)), yBot: 0, yTop: mix(10, 7.2, L.eio(k2)), ancho: mix(28, 17, L.eio(k2)), cy: mix(5.5, 3.4, L.eio(k2)), tilt: .6 });
      }
    } else {                                                 // tiempo 3: la puerta de la casa
      const cx = 46 + 12.5;
      encuadra(w, { cx: mix(cx - 6, cx, L.eio(k3)), yBot: 0, yTop: mix(8, 6.4, L.eio(k3)), ancho: mix(15, 10, L.eio(k3)), cy: 3.0, cz: 3.0 });
    }
    w.focusOn(k3 > .02 ? w.vecina : w.op[1], 1.2); w.aperture = .00013;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 920, .62, '28,18,10');
    head(L, 'Todo 2006: 52 millones de dólares', [], null, lt);
    // el rótulo en DOS TIEMPOS (uno de los dos del video): la segunda línea cae ~0.3 s después
    L.rise('hoy: eso cada 16 horas', 90, 572, L.seg(lt, .85, 1.45), { s: 54, w: 800, f: L.F.d, c: MOSTAZA });
    pie(L, 'prospecto 2007 y 10-K 2025 (SEC) · 28,893 M en 2025 ÷ 365 días', lt, 1.5);
  } },

// 2 ---------------------------------------------------------------- 1999, BUENOS AIRES
{ id: 'baires', world: 'baires', d: 8.3, sfx: [[.72, 'pop']], year: '1999',
  cap: 'Era 1999, y la idea era que cualquiera pudiera vender cualquier cosa, a cualquiera, por internet.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.circula(t); w.pon(w.extra, .001); w.pon(w.placa, .001); w.pon(w.socio, .001);
    w.crtImg.material.emissiveIntensity = .0;                // en 1999 la pantalla aún no muestra la marca
    const k1 = L.seg(p, 0, .36), k2 = L.seg(p, .36, .60), k3 = L.seg(p, .60, 1);
    // los alfileres: uno primero, luego tres más (lo que PASA en la escena)
    w.alfileres.forEach((a, i) => w.pon(a, i === 0 ? L.back(L.seg(p, .70, .80)) : i < 4 ? L.back(L.seg(p, .80 + i * .04, .90 + i * .04)) : .001));
    L.pose(w.fund, { armR: [1.25 * L.seg(p, .66, .84) + .2, .34, .5], armL: [.3, -.2, .3],
      head: [.18, -.3, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .25, smile: .3 });
    if (k3 < .02) {
      // tiempo 1: la Plaza de la República · tiempo 2: la cámara sube por la fachada
      const subiendo = L.eio(k2);
      encuadra(w, { cx: mix(0, 6, subiendo), yBot: 0, yTop: mix(27, 13, subiendo),
        ancho: mix(56, 16, subiendo), cy: mix(13, 9, subiendo), cz: mix(-26, -2, subiendo), tilt: mix(2.5, .5, subiendo) });
      w.focusOn(subiendo > .5 ? w.ventana : w.ob, 2); w.aperture = .00009;
    } else {
      // tiempo 3: dentro del cuarto, plano entero
      encuadra(w, { cx: 120 - 2.2, yBot: 0, yTop: mix(6.6, 5.8, L.eio(k3)), ancho: mix(10, 8, L.eio(k3)), cz: 1.2 });
      w.focusOn(w.fund, 1.3); w.aperture = .00016;
    }
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .58, '40,26,12');
    head(L, 'Buenos Aires, 1999', [], 'El origen', lt);
    L.rise('vender cualquier cosa, a cualquiera', 90, 568, L.seg(lt, .8, 1.4), { s: 44, c: MOSTAZA });
    L.yearChip('1999', null, L.seg(lt, .3, .8), CREMA);
  } },

// 3 ---------------------------------------------------------------- EL MUNDO DEJA DE CREER
{ id: 'puntocom', world: 'carretera', d: 7.0, sfx: [[.45, 'fall']], year: null,
  cap: 'Meses después el mundo dejó de creer en internet. Las empresas se quedaron sin dinero y cerraron.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.pon(w.hoy, .001); w.pon(w.mapaG, .001); w.puntos.forEach(o => w.pon(o, .001));
    w.pon(w.senales['2007'], .001); w.pon(w.senales['HOY'], .001);
    w.pon(w.senales['1999'], 1); w.pon(w.senales['2001'], 1);
    // el carrito llega al borde y FRENA; la carretera se desprende por delante de él
    const avance = mix(3.2, 9.6, L.eio(L.seg(p, 0, .42)));
    w.ponCarro(avance);
    w.derrumbe(11, L.eio(L.seg(p, .38, 1)));
    // las ventanas de las oficinas se apagan una por una
    w.torres.forEach((e, i) => { e.material.emissiveIntensity = .9 * (1 - L.clamp((p - .35 - i * .07) / .2)); });
    const frena = L.seg(p, .40, .58);
    L.pose(w.per, { armR: [1.0 + frena * .5, .5, .9], armL: [1.0 + frena * .5, -.5, .9],
      head: [-.1 - frena * .2, MIRA_AVANZA, 0], lid: Math.max(.15, L.blink(q, 1)), brow: -.4 * frena, smile: -.5 * frena });
    const c = w.carro.position;
    encuadra(w, { cx: c.x + 4, yBot: c.y - 7, yTop: c.y + 6, ancho: 30, cz: 2 });
    w.focusOn(w.carro, 1.2); w.aperture = .00010;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .66, '40,16,8');
    head(L, 'El dinero para internet se acabó', [], null, lt);
    pie(L, 'estallido de las puntocom, 2000–2002 · línea de tiempo, no cotización', lt, 1.2);
  } },

// 4 ---------------------------------------------------------------- Y EN SU PAÍS, LA CRISIS
// Plano medio en PICADO: la cámara mira desde arriba y empequeñece a la gente. Es el mundo más
// oscuro del video (arco de luz). Las persianas BAJAN y la fila NO AVANZA.
{ id: 'crisis', world: 'calle', d: 7.9, sfx: [[.30, 'door']], year: '2001',
  cap: 'Y en diciembre de 2001 su país entró en crisis. La gente hacía fila en los bancos.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.pasa(t);
    w.persiana.position.y = mix(9.1, 4.6, L.eio(L.seg(p, .18, .52)));    // la del banco, primero
    w.locales.forEach((lo, i) => {                                        // y luego las de los locales
      const k = L.eio(L.seg(p, .34 + i * .16, .62 + i * .16));
      lo.pers.position.y = mix(5.6, 2.1, k);
      lo.vitrina.material.emissiveIntensity = .7 * (1 - k * .9);
    });
    w.fila.forEach((a, i) => {                                            // la fila NO avanza
      const esp = Math.sin(t * .6 + i) * .02;
      L.pose(a, { armR: [.12, .16, .2], armL: [.12, -.16, .2], head: [.06, -.2 + Math.sin(t * .4 + i) * .12, 0],
        lid: Math.max(.2, L.blink(q, i)), brow: -.2, smile: -.25, bob: esp,
        sit: i === 7 ? L.ex(L.seg(p, .55, .78)) : 0 });
      a.position.y = i === 7 ? mix(0, .38, L.ex(L.seg(p, .55, .78))) : 0;
      a.position.z = i === 7 ? mix(1.0, -.9, L.ex(L.seg(p, .55, .78))) : 1.0;
    });
    // uno de atrás se encoge de hombros
    L.pose(w.fila[5], { armR: [.5 + Math.sin(t * 1.1) * .25, .5, .2], armL: [.5 + Math.sin(t * 1.1) * .25, -.5, .2],
      head: [.1, .2, 0], lid: .3, brow: -.3, smile: -.3 });
    // PICADO: la cámara arriba, mirando abajo
    const d = encuadra(w, { cx: 1, yBot: 0, yTop: 12.5, ancho: mix(32, 27, L.eio(p)), cy: 5.2, tilt: 5.4, cz: 9 });
    w.cam.position.y += 1.6;  w.cam.lookAt(1, 2.6, -2);
    w.focusOn(w.fila[3], 1.1); w.aperture = .00017;          // los peatones de delante, desenfocados
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .7, '30,12,8');
    head(L, 'Argentina, diciembre de 2001', [], 'La caída', lt);
    pie(L, 'la propia empresa lo describe en su prospecto de 2007 (SEC)', lt, 1.3);
    L.yearChip('2001', '1999', L.seg(lt, .3, .9), CREMA);
  } },

// 5 ---------------------------------------------------------------- EL GIGANTE SE HACE SOCIO
// El MISMO cuarto de la escena 2, ahora con más luz, dos escritorios más y tres personas al
// fondo: el cuarto creció. Plano americano del apretón de manos.
{ id: 'ebay', world: 'baires', d: 7.4, sfx: [[.62, 'vote']], year: null,
  cap: 'Entonces eBay, el gigante de las subastas, se hizo su socio… y aceptó no competirle en la región.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.circula(t); w.pon(w.extra, 1); w.pon(w.socio, 1);
    w.alfileres.forEach(a => w.pon(a, 1));                   // ya hay MUCHOS alfileres
    w.crtImg.material.emissiveIntensity = .85;               // el logo DE ENTONCES en el monitor
    const baja = L.back(L.seg(p, .52, .82));
    w.pon(w.placa, baja); w.placa.position.y = mix(4.2, 2.3, L.eio(L.seg(p, .52, .82)));
    const mano = L.eio(L.seg(p, .40, .66));
    L.pose(w.fund, { armR: [1.15 * mano + .1, .62 * mano + .1, .35], armL: [.25, -.2, .3],
      head: [.05, -.45, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .3, smile: .55 });
    L.pose(w.socio, { armL: [1.15 * mano + .1, -.62 * mano - .1, .35], armR: [.25, .2, .3],
      head: [.05, .45, 0], lid: Math.max(.15, L.blink(q, 5)), brow: .2, smile: .45 });
    w.gente.forEach((a, i) => L.pose(a, { armR: [.6 + Math.sin(t * 1.6 + i) * .3, .2, .5], armL: [.6, -.2, .5],
      head: [.15, (i - 1) * .3, 0], lid: .25, smile: .3 }));
    encuadra(w, { cx: 120 - .9, yBot: .3, yTop: mix(3.6, 3.2, L.eio(p)), ancho: mix(5.6, 4.8, L.eio(p)), cy: 1.9, cz: 1.4 });
    w.focusOn(w.fund, 1.4); w.aperture = .00020;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .58, '40,26,12');
    head(L, 'Se volvió su socio', [], 'La apuesta', lt);
    // el SEGUNDO y último rótulo en dos tiempos del video
    L.rise('y aceptó no competirle', 90, 572, L.seg(lt, .9, 1.5), { s: 54, w: 800, f: L.F.d, c: MOSTAZA });
    pie(L, 'septiembre de 2001 · prospecto de MercadoLibre ante la SEC', lt, 1.6);
  } },

// 6 ---------------------------------------------------------------- LA CAMPANA (MarketSite)
{ id: 'campana', world: 'marketsite', d: 7.0, sfx: [[.22, 'applause']], year: '2007',
  cap: 'En 2007 llegó a la bolsa de Nueva York, ocho años después de aquel cuarto.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.parpadea(t);
    const golpe = L.seg(p, .14, .30);
    L.pose(w.per, { armR: [1.5 - Math.abs(Math.sin(t * 6)) * .5 * (golpe > 0 && p < .5 ? 1 : 0), .35, .25],
      armL: [.3, -.2, .3], head: [-.18, -.1, 0], lid: Math.max(.15, L.blink(q, 3)), brow: .4, smile: .75 });
    w.badajo.position.x = Math.sin(t * 22) * .1 * (p > .14 && p < .45 ? 1 : 0);
    w.boton.material.emissiveIntensity = 1.4 + Math.sin(t * 8) * .5;
    w.pantalla.material.emissiveIntensity = mix(.25, .95, L.ex(L.seg(p, .22, .45)));
    w.publico.forEach((a, i) => L.pose(a, { armR: [1.5 + Math.sin(t * 7 + i) * .25, .5, .2],
      armL: [1.5 + Math.sin(t * 7 + i + 1) * .25, -.5, .2], head: [-.25, (i - 3.5) * .06, 0], lid: .2, smile: .8 }));
    // confeti CHICO, calibrado para este contrapicado, y extinguido antes de la 7
    w.conf.visible = p > .2 && p < .92;
    if (w.conf.visible) w.conf.userData.step?.(L.seg(p, .2, .92));
    w.conf.scale.setScalar(Math.max(.001, L.seg(p, .2, .4) * (1 - L.seg(p, .78, .92))));
    // CONTRAPICADO: cámara baja mirando hacia arriba
    encuadra(w, { cx: 0, yBot: 0, yTop: mix(8.6, 7.6, L.eio(p)), ancho: mix(12, 10.5, L.eio(p)), cy: 3.4, cz: 3.2 });
    w.cam.position.y = 1.0; w.cam.lookAt(0, 4.6, -2);
    w.focusOn(w.campana, .4); w.aperture = .00014;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .6, '26,16,34');
    head(L, 'Nasdaq, 2007', [], 'La salida a bolsa', lt);
    pie(L, 'salió a $18.00 por acción · símbolo MELI · prospecto 424B1 (SEC)', lt, 1.3);
    L.yearChip('2007', '2001', L.seg(lt, .3, .9), CREMA);
  } },

// 7 ---------------------------------------------------------------- DE AHÍ PARA ARRIBA
// El mismo mundo de la 3: los bloques se vuelven a colocar desde abajo y la carretera trepa
// hasta HOY. Es lo que pidió JP: "que de preferencia se vea ya cómo está en la actualidad".
{ id: 'hoy', world: 'carretera', d: 7.0, sfx: [[.35, 'rise']], year: null,
  cap: 'Y de ahí para arriba: hoy vende en dieciocho países y le pelea el continente a Amazon.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    Object.values(w.senales).forEach(s => w.pon(s, 1));
    w.torres.forEach(e => e.material.emissiveIntensity = .15);
    w.rearma(11, L.eio(L.seg(p, 0, .55)));
    const avance = mix(9.6, 32.2, L.eio(L.seg(p, .12, 1)));
    const c = w.ponCarro(avance);
    L.pose(w.per, { armR: [.95, .4, .75], armL: [.95, -.4, .75],
      head: [.08, MIRA_AVANZA, 0], lid: Math.max(.15, L.blink(q, 2)), brow: .3, smile: .5 });
    // la ciudad de hoy y el mapa aparecen al final de la cuesta
    const llega = L.ex(L.seg(p, .55, .95));
    w.pon(w.hoy, Math.max(.001, llega)); w.pon(w.mapaG, Math.max(.001, llega));
    w.puntos.forEach((o, i) => w.pon(o, L.back(L.seg(p, .62 + i * .018, .72 + i * .018))));
    encuadra(w, { cx: c.x + 2, yBot: c.y - 8, yTop: c.y + 9, ancho: 30, cz: 3 });
    w.focusOn(w.carro, 1.4); w.aperture = .00009;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .58, '34,20,10');
    head(L, '18 países', [], 'Hoy', lt);
    L.txt('10-K 2025 (SEC)', 90, 860, { s: 24, c: CREMA, a: .72 * L.seg(lt, 1.2, 1.7) });
    L.txt('en México, la autoridad de competencia analizó juntos a Amazon y a Mercado Libre, y cerró el caso sin sanción',
      90, 892, { s: 21, c: CREMA, a: .66 * L.seg(lt, 1.5, 2.0) });
  } },

// 8 ---------------------------------------------------------------- NO SOLO VENDE (DETALLE)
// El ÚNICO plano detalle del video. Etiquetas que APUNTAN con línea punteada a la cosa exacta.
// Sin efecto de sonido, a propósito.
{ id: 'pago', world: 'reparto', d: 8.3, sfx: [], year: null,
  cap: 'No solo vende: también cobra, presta y da tarjetas. Una buena parte de tu dinero va a pasar por ahí.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .4);
    w.pon(w.most, 1); w.pon(w.aviso, .001); w.pon(w.per, .001);
    w.vans[0].position.set(22, 0, -5.5);
    w.paquetePos(1);
    // la tarjeta se acerca a la terminal y la terminal se enciende
    const acerca = L.eio(L.seg(p, .14, .42));
    w.tarjeta.position.set(mix(.9, -.42, acerca), mix(1.45, 1.3, acerca), mix(.75, .18, acerca));
    w.tarjeta.rotation.z = mix(-.5, -.1, acerca);
    w.termLuz.material.emissiveIntensity = mix(.05, 1.4, L.ex(L.seg(p, .40, .55)));
    w.telePant.material.emissiveIntensity = mix(.1, 1.0, L.ex(L.seg(p, .58, .74)));
    encuadra(w, { cx: -4, yBot: .9, yTop: 1.9, ancho: mix(1.9, 1.55, L.eio(p)), cy: 1.3, cz: 8.1, texto: .44 });
    w.focusOn(w.term, .1); w.aperture = .00034;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .6, '28,18,10');
    head(L, 'Mercado Pago, en 8 países', [], 'No solo vende', lt);
    // las tres etiquetas entran UNA POR UNA, al ritmo de la voz
    L.rise('cobra  →  la terminal', 90, 580, L.seg(lt, .9, 1.35), { s: 38, c: MOSTAZA });
    L.rise('presta  →  el teléfono', 90, 630, L.seg(lt, 1.35, 1.8), { s: 38, c: MOSTAZA });
    L.rise('tarjetas  →  la tarjeta', 90, 680, L.seg(lt, 1.8, 2.25), { s: 38, c: MOSTAZA });
    pie(L, '10-K 2025 (SEC) · 93 millones de usuarios al mes', lt, 2.4);
  } },

// 9 ---------------------------------------------------------------- EL AVISO DEL DOMINGO
// El pizarrón ES el texto, así que la franja reservada es chica. Las cuatro palabras del sueldo
// extra aparecen en el aire, una por una: es la escena que vuelve internacional el video.
// ⚠️ CADA TÉRMINO SE VERIFICA CONTRA LA LEY DE SU PAÍS ANTES DE ROTULARLO.
{ id: 'aviso', world: 'reparto', trans: 'cont', d: 8.3, sfx: [[.32, 'shine']], year: 'EL DOMINGO',
  cap: 'En diciembre te cae un sueldo extra. Aguinaldo, prima, gratificación, décimo tercero. El domingo te digo qué hacer con él.',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .6);
    w.pon(w.most, .001); w.pon(w.per, 1);
    const sale = L.back(L.seg(p, .08, .40));
    w.pon(w.aviso, sale); w.aviso.position.y = 5.2 + Math.sin(t * 1.2) * .05;
    w.per.position.set(-2.2, 0, 4.2); w.per.rotation.y = .35;
    L.pose(w.per, { armL: [1.2 * sale + .2, -.5, .5], armR: [.3, .2, .3],
      head: [-.1, .3 * sale, 0], lid: Math.max(.15, L.blink(q, 3)), brow: .4, smile: .5 });
    encuadra(w, { cx: 0, yBot: 0, yTop: 7.2, ancho: mix(7.2, 6.8, L.eio(p)), texto: .26, cz: -1.5 });
    w.focusOn(sale > .4 ? w.aviso : w.per, 1.4); w.aperture = .00011;
  },
  overlay(lt, t, L) {
    L.kicker('Lo que sigue', 300, L.seg(lt, .12, .5), MOSTAZA);
    // las cuatro palabras, una por una, y se quedan
    const pal = ['AGUINALDO', 'PRIMA', 'GRATIFICACIÓN', 'DÉCIMO TERCERO'];
    pal.forEach((s, i) => L.rise(s, 90, 1560 + i * 48, L.seg(lt, 2.0 + i * .42, 2.4 + i * .42),
      { s: 34, w: 700, f: L.F.d, c: MOSTAZA }));
  } },

// 10 --------------------------------------------------------------- CIERRE INTERACTIVO
// El ÚNICO primer plano del video, gastado aquí a propósito. Tres opciones de CONDUCTA, no de
// asignación: describen lo que hace la gente, ninguna dice qué comprar.
{ id: 'cierre', world: 'reparto', trans: 'cont', d: 5.0, sfx: [], year: null,
  cap: 'Y antes de que se te vaya… ¿en qué se te va?',
  update(w, lt, t, L) {
    const p = P(lt, this), q = L.on2(t);
    w.enciende(1); w.corre(t); w.trabaja(t, .25);
    w.pon(w.most, .001); w.pon(w.aviso, 1);
    w.aviso.position.y = 5.2;
    w.per.position.set(0, 0, 6.6); w.per.rotation.y = 0;
    const pre = L.eio(L.seg(p, .15, .55));
    L.pose(w.per, { armL: [.5 * pre + .25, -.55 * pre - .15, .55 * pre + .25],
      armR: [.5 * pre + .25, .55 * pre + .15, .55 * pre + .25],
      head: [-.04, MIRA_CAMARA, 0], lid: Math.max(.15, L.blink(q, 4)), brow: .2 + pre * .35, smile: .4 });
    encuadra(w, { cx: 0, yBot: 0, yTop: ALTO_PERSONA + .2, ancho: mix(3.4, 2.7, L.eio(p)), cz: 3.4 });
    w.focusOn(w.per, 1.4); w.aperture = .00022;
  },
  overlay(lt, t, L) {
    L.scrim(L.C, 0, 900, .66, '28,18,10');
    L.rise('¿En qué se te va', 540, 430, L.seg(lt, .35, .95), { f: L.F.s, it: 1, s: 96, c: CREMA, al: 'center' });
    L.rise('a ti?', 540, 548, L.seg(lt, .7, 1.3), { f: L.F.s, it: 1, s: 96, c: MOSTAZA, al: 'center' });
    // las tres opciones de la encuesta, en pantalla y en el comentario fijado
    ['1 · pagar deudas', '2 · regalos', '3 · lo guardo'].forEach((s, i) =>
      L.rise(s, 540, 1480 + i * 56, L.seg(lt, 1.1 + i * .3, 1.5 + i * .3), { s: 40, w: 700, f: L.F.d, c: MOSTAZA, al: 'center' }));
    L.rise('Desde la costa, todo se ve con claridad.', 540, 1700, L.seg(lt, 2.2, 2.8),
      { f: L.F.s, it: 1, s: 40, c: CREMA, al: 'center', a: .85 });
    L.scrim(L.C, 1790, 1920, .55, '20,12,8');
    L.txt('Contenido educativo · No es asesoría financiera', 540, 1862,
      { s: 23, c: CREMA, al: 'center', a: .72 * L.seg(lt, 2.4, 3.0) });
  } },
];

export default {
  id: '2026-12-04-MELI-historia',
  title: 'Lo que vendía en un año, hoy lo vende en 16 horas',
  tail: 2.0,
  // los logotipos reales, declarados para que player.js los cargue con L.loadImgs
  images: { logo: 'images/logo.png', retro: 'images/retro.png' },
  worlds, scenes,
};
