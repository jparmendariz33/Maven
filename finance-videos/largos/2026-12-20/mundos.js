// Mundos propios del largo del 13 dic 2026, construidos tras la revisión de JP.
//
// Los cuatro nacen de una nota suya concreta:
//   aula     — "hazlo como si fuera un aula de una escuela de Harvard… los asientos son color rojo,
//               el piso es como si pareciera un cine, pero haz la pared de color distinta"
//   coaster  — "yo creo que ahí valdría la pena hacerla como un roller coaster"  (reemplaza el camino,
//               que fue la escena que menos le gustó: el personaje flotaba y la ciudad estaba sobre pasto)
//   mercado  — "qué hacer", al estilo del canje del short: objetos que entran, no un panel de palomitas
//   cajero   — "qué no hacer", en su propio mundo y sus propias escenas, "totalmente distintas"
//
// Los cuatro cumplen, por construcción:
//   · piso y pared de colores distintos, y lo DECLARAN en `w.pared` para que el QC lo mida
//   · ningún fondo negro: cielo claro de día, azul oscuro CON estrellas y aviones de noche
//   · mínimo cuatro cosas animadas que no son el protagonista, en direcciones distintas
//   · `w.__solidos` lista las piezas que no pueden traspasarse, para que el QC las compruebe
//   · `w.lienzo` es el pizarrón donde viven TODAS las gráficas (salvo el coaster, que es la gráfica)

// ---------------------------------------------------------------- los cuatro gises
// JP, 14 dic 2026: "usa más colores, si se puede. Y también agrega los gises."
// Son los de la paleta de la casa, subidos de valor lo justo para que contrasten 3:1 contra el
// verde del pizarrón (#1E302A, luminancia 44). Medidos, no elegidos a ojo:
//   blanco 4.45:1 · mostaza 3.67:1 · terracota 3.21:1 · musgo 3.53:1
// UN COLOR, UN SIGNIFICADO, en todo el video. El color etiqueta; nunca sustituye a la palabra
// (regla del 27 nov: "nombrar un color no es explicar nada").
export const PIZARRA = '#1E302A';
export const GIS = {
  blanco: '#F2EFE2',     // lo normal
  mostaza: '#E8C44A',    // el dato que importa
  terracota: '#E89A7E',  // lo que te cuesta
  musgo: '#A8C77A',      // lo que te devuelve
};

// ---------------------------------------------------------------- piso de madera
// La referencia que dio JP: "el piso que me encanta es el de la tienda departamental". Lo que se lee
// como madera no es el color sino la JUNTA oscura entre duelas y las juntas cortas alternadas.
export function madera(L, base, duela, junta, rep = 14) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'), h = 128;
  for (let i = 0; i < 4; i++) {
    const y = i * h;
    g.fillStyle = i % 2 ? duela : base; g.fillRect(0, y, 512, h);
    g.fillStyle = junta; g.fillRect(0, y + h - 4, 512, 4);
    const off = i % 2 ? 128 : 0;
    for (let j = 0; j < 2; j++) g.fillRect(off + j * 256, y, 4, h);
    g.globalAlpha = .16; g.strokeStyle = junta; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const yy = y + 14 + k * (h - 26) / 4;
      g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(170, yy + 5, 340, yy - 5, 512, yy + 3); g.stroke(); }
    g.globalAlpha = 1;
  }
  const tx = new L.THREE.CanvasTexture(c);
  tx.wrapS = tx.wrapT = L.THREE.RepeatWrapping; tx.repeat.set(rep, rep); tx.colorSpace = L.THREE.SRGBColorSpace;
  return tx;
}

// ---------------------------------------------------------------- el pizarrón usado
// Un pizarrón recién pintado parece una pantalla. Lo que lo delata como pizarrón son los BORRONES:
// los arcos claros que deja el borrador y el polvo acumulado abajo. Sin esto, el verde plano se
// lee como un monitor apagado — que es justo lo que había que evitar.
export function borrones(L) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 512);
  const r = L.rng(17);
  // los arcos del borrador: barridos anchos, más claros en el centro del trazo
  for (let i = 0; i < 26; i++) {
    const x = r() * 1024, y = r() * 512, an = 120 + r() * 240, al = 26 + r() * 46;
    g.save(); g.translate(x, y); g.rotate((r() - .5) * .5);
    const gr = g.createLinearGradient(0, -al / 2, 0, al / 2);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.5, `rgba(255,255,255,${.10 + r() * .10})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(-an / 2, -al / 2, an, al); g.restore();
  }
  // el polvo que se acumula en la parte de abajo, sobre la canaleta
  const gp = g.createLinearGradient(0, 400, 0, 512);
  gp.addColorStop(0, 'rgba(255,255,255,0)'); gp.addColorStop(1, 'rgba(255,255,255,.14)');
  g.fillStyle = gp; g.fillRect(0, 400, 1024, 112);
  const tx = new L.THREE.CanvasTexture(c);
  tx.colorSpace = L.THREE.SRGBColorSpace;
  return tx;
}

// ---------------------------------------------------------------- cielo de día y de noche
// JP: "tiene que verse como una ciudad real, como si fuera el cielo normal, o si es de noche, pues
// azul oscuro, y con estrellas, aviones, etcétera". Un negro plano es un error, no una decisión.
export function cieloVivo(L, w, { noche = false } = {}) {
  const { THREE, mesh, clay2 } = L;
  const domo = mesh(new THREE.SphereGeometry(260, 32, 20), new THREE.MeshBasicMaterial({
    color: noche ? '#13224A' : '#BFD9F2', side: THREE.BackSide, fog: false }), false);
  w.scene.add(domo); w.domo = domo;

  const r = L.rng(noche ? 71 : 19);
  w.nubes = [];
  for (let i = 0; i < 7; i++) {
    const n = new THREE.Group(), m = clay2(noche ? '#2A3C6E' : '#FFFFFF', .95, .2);
    for (let j = 0; j < 4; j++) { const b = mesh(new THREE.SphereGeometry(3.2 + r() * 2.4, 14, 10), m);
      b.position.set(j * 4.2 - 6, r() * 1.2, r() * 2 - 1); n.add(b); }
    n.position.set(r() * 200 - 100, 34 + r() * 22, -60 - r() * 90);
    n.userData.v = .5 + r() * .9; w.scene.add(n); w.nubes.push(n);
  }
  if (noche) {
    w.estrellas = [];
    for (let i = 0; i < 110; i++) {
      const e = mesh(new THREE.SphereGeometry(.42, 6, 5), new THREE.MeshBasicMaterial({ color: '#FFF6D8', fog: false }), false);
      // La elevación empezaba en .18 rad y las ponía todas por encima de y 67, fuera de cualquier
      // encuadre bajo: en el cierre del largo del 20 dic el cielo en cuadro era azul plano sin una
      // sola estrella, y el QC lo cantaba como mancha negra. Desde .04 también hay estrellas cerca
      // del horizonte, que es donde las ve alguien parado en la calle.
      const a = r() * Math.PI * 2, b2 = .04 + r() * .60;
      e.position.set(Math.cos(a) * 200 * Math.cos(b2), 40 + Math.sin(b2) * 150, -Math.sin(a) * 200 * Math.cos(b2) - 40);
      e.userData.ph = r() * 7; w.scene.add(e); w.estrellas.push(e);
    }
  } else {
    const sol = mesh(new THREE.SphereGeometry(7, 20, 16), new THREE.MeshBasicMaterial({ color: '#FFF0B8', fog: false }), false);
    sol.position.set(-70, 72, -150); w.scene.add(sol);
  }
  // AVIONES: JP los pidió por nombre, de día y de noche. Van en direcciones contrarias entre sí.
  w.aviones = [-1, 1].map((dir, i) => {
    const a = new THREE.Group(), m = clay2(noche ? '#9FB4D8' : '#F2EEDF', .5, .3);
    const cuerpo = mesh(new THREE.CapsuleGeometry(.5, 3.4, 6, 12), m); cuerpo.rotation.z = Math.PI / 2; a.add(cuerpo);
    const ala = mesh(new THREE.BoxGeometry(1.1, .12, 4.4), m); a.add(ala);
    const cola = mesh(new THREE.BoxGeometry(.5, 1.1, .1), m); cola.position.set(-1.9, .6, 0); a.add(cola);
    if (noche) { const luz = mesh(new THREE.SphereGeometry(.2, 6, 5), new THREE.MeshBasicMaterial({ color: '#FF6B4A', fog: false }), false);
      luz.position.set(0, 0, 2.3); a.add(luz); a.userData.luz = luz; }
    a.userData.dir = dir; a.userData.y = 44 + i * 13; w.scene.add(a); return a;
  });

  w.cieloVive = (t) => {
    w.nubes.forEach((n, i) => { n.position.x = -110 + ((t * n.userData.v * 5.5 + i * 31) % 220);
      n.position.y = n.userData.y0 == null ? n.position.y : n.userData.y0 + Math.sin(t * .5 + i) * .8; });
    if (w.estrellas) w.estrellas.forEach((e, i) => { e.material.opacity = 1; e.scale.setScalar(.7 + Math.sin(t * 2.2 + e.userData.ph) * .3); });
    w.aviones.forEach((a, i) => {
      const u = ((t * .075 + i * .5) % 1);
      a.position.set(a.userData.dir * (-200 + u * 400), a.userData.y, -120 - i * 30);
      a.rotation.y = a.userData.dir > 0 ? 0 : Math.PI;
      if (a.userData.luz) a.userData.luz.material.color.set(Math.sin(t * 6) > 0 ? '#FF6B4A' : '#5A1A10');
    });
  };
  return w;
}

// ---------------------------------------------------------------- ciudad sobre ASFALTO, no sobre pasto
// JP: "se ve que la ciudad está sobre pasto, y hay que ponerlo justo sobre piso, y hay que ponerle
// calles y demás… que se vea mucho más profesional". Y: "la ciudad se ve demasiado alejada y pequeña".
export function ciudad(L, w, { z = -95, escala = 1, noche = false } = {}) {
  const { THREE, mesh, rbox, clay2 } = L;
  const g = new THREE.Group(); g.position.set(0, 0, z); g.scale.setScalar(escala); w.scene.add(g); w.ciudad = g;
  // la plancha de asfalto sobre la que se levanta
  const asfalto = mesh(new THREE.PlaneGeometry(340, 150), clay2('#595B5E', .95, .5), false);
  asfalto.rotation.x = -Math.PI / 2; asfalto.position.y = .04; g.add(asfalto);
  // calles: dos avenidas con su raya blanca
  [-26, 26].forEach(zz => {
    const via = mesh(new THREE.PlaneGeometry(340, 12), clay2('#3F4144', .9, .4), false);
    via.rotation.x = -Math.PI / 2; via.position.set(0, .08, zz); g.add(via);
    for (let i = -16; i <= 16; i++) { const raya = mesh(new THREE.PlaneGeometry(4, .5), clay2('#E8E4D2', .8, 0), false);
      raya.rotation.x = -Math.PI / 2; raya.position.set(i * 10, .12, zz); g.add(raya); }
  });
  // JP, 14 dic 2026: "pon edificios, ya, puros edificios, muchísimos. Y que todos sean de
  // diferentes colores, diferentes alturas, unos iluminados, otros sin iluminación".
  // Eran 34 en tres hileras, todos del mismo beige y casi de la misma altura. Ahora son 72 en
  // cinco hileras, con ocho colores de la familia de la marca y alturas de 9 a 62, y CADA EDIFICIO
  // decide si está encendido: los apagados dejan los huecos oscuros que hacen que una ciudad
  // parezca una ciudad y no una gráfica de barras.
  const r = L.rng(53); w.edificios = [];
  const PAL = ['#C9C4A6', '#B7B294', '#D4CFB2', '#A9A68C', '#A8907A', '#9BA48C', '#C2A98E', '#8E9AA4'];
  const HILERAS = [-70, -42, -14, 16, 48];
  for (let i = 0; i < 72; i++) {
    const hil = i % HILERAS.length;
    // las hileras del fondo son más altas: así la silueta escalona en vez de ser un muro
    const an = 4 + r() * 7, al = 9 + r() * 30 + (4 - hil) * 7, pr = 4 + r() * 7;
    const b = rbox(an, al, pr, .2, clay2(PAL[(i * 3 + hil) % PAL.length], .9, .6));
    const zz = HILERAS[hil] + (r() - .5) * 11;
    b.position.set(-165 + (i / HILERAS.length | 0) * 22 + hil * 6 + (r() - .5) * 8, al / 2, zz); g.add(b);
    // uno de cada cuatro está a oscuras: el edificio sin luz es lo que da el contraste
    const apagado = r() < .26;
    if (!apagado) {
      const filas = Math.floor(al / 4), cols = Math.max(2, Math.round(an / 2.4));
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        if (r() > (noche ? .52 : .70)) continue;
        const vn = mesh(new THREE.PlaneGeometry(.9, 1.3), new THREE.MeshBasicMaterial({ color: noche ? '#FFE9A8' : '#8FA8C2', fog: false }), false);
        // LAS VENTANAS FLOTABAN SOBRE EL TECHO (JP, 14 dic 2026): "de entrada los vidrios están
        // salidos de los edificios" (3:48) y "las ventanas como que se están saliendo de los
        // edificios" (el cajero). La y iba a `3 + f * 4` como si el origen local del edificio
        // estuviera en su base, pero `rbox` lo centra: el box va de -al/2 a +al/2, así que en una
        // torre de 20 la última fila caía en y local 19, nueve unidades POR ENCIMA del techo, en el
        // aire. Con 72 edificios el cielo se llenaba de cuadritos sueltos. Ahora cuelga del suelo
        // real del edificio, -al/2, y el margen de 0.06 en z baja a 0.02: lo justo para no pelearse
        // con el z-buffer sin asomar por la cara.
        vn.position.set(-an / 2 + 1.2 + c * (an - 2.4) / Math.max(1, cols - 1),
          -al / 2 + 3 + f * 4, pr / 2 + .02); b.add(vn);
      }
    }
    w.edificios.push(b);
  }
  // COCHES que corren por las avenidas, en sentidos contrarios, SOBRE el asfalto
  w.coches = [];
  for (let i = 0; i < 10; i++) {
    const c = new THREE.Group(), col = ['#BB6F58', '#4173D1', '#7E8C54', '#C7A317', '#E8E4D2'][i % 5];
    const cu = rbox(4.2, 1.3, 1.9, .3, clay2(col, .5, .3)); cu.position.y = .95; c.add(cu);
    const tc = rbox(2.2, 1.0, 1.7, .3, clay2(col, .5, .3)); tc.position.set(-.2, 1.9, 0); c.add(tc);
    [-1.3, 1.3].forEach(sx => [-1, 1].forEach(sz => {
      const ru = mesh(new THREE.CylinderGeometry(.44, .44, .3, 14), clay2('#1E2024', .7));
      ru.rotation.x = Math.PI / 2; ru.position.set(sx, .44, sz * .95); c.add(ru); }));
    Object.assign(c.userData, { dir: i % 2 ? 1 : -1, z: i % 2 ? 26 : -26, v: 22 + (i % 4) * 7, off: i * 31 });
    g.add(c); w.coches.push(c);
  }
  w.ciudadVive = (t) => {
    w.coches.forEach(c => {
      const u = ((t * c.userData.v + c.userData.off) % 340) / 340;
      // y = .04 es la cara del asfalto: las ruedas apoyan encima, no lo atraviesan (ley 1)
      c.position.set(c.userData.dir * (-170 + u * 340), .06, c.userData.z + (c.userData.dir > 0 ? 3 : -3));
      c.rotation.y = c.userData.dir > 0 ? 0 : Math.PI;
    });
  };
  return w;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// MUNDO · EL AULA
// JP: "hazlo como si fuera un aula de una escuela de Harvard… los asientos son color rojo, el piso
// es como casi si pareciera un cine, pero haz la pared de color distinta, el piso también".
// Aquí se explica TODO y aquí viven TODAS las gráficas, dentro del pizarrón (`w.lienzo`).
// ════════════════════════════════════════════════════════════════════════════════════════════════
export function aula(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  const PARED = '#B08A5E';        // pared de madera cálida (aclarada: el primer render salió de noche)
  const PISO = '#4C4740';         // piso tipo cine, claramente distinto de la pared (regla 3)
  const w = L.cineWorld({ bg: PARED, bg2: '#8E6E48', floor: PISO, fog: [70, 260],
    hemi: 1.75, key: 4.2, keyPos: [-8, 18, 16], keyCol: '#FFF4E0',
    rim: 2.4, rimPos: [10, 11, -12], rimCol: '#FFE9C6', fill: .9, shadow: 26 });
  w.vig = .20;
  w.pared = { material: { color: new THREE.Color(PARED) } };   // declarado para que el QC lo mida
  w.floor.material.map = madera(L, '#3E3A33', '#4A453B', '#241F19', 22);
  w.floor.material.needsUpdate = true;

  // ---- la caja del aula: paredes que llegan arriba del cuadro y techo visible (regla del volumen)
  // LA SOMBRA DIAGONAL GIGANTE DE LA PARED DEL FONDO (14 dic 2026). JP la marcó en la maqueta v1
  // y seguía ahí en el cuadro 51: una diagonal dura que cruzaba media pared y media pizarra.
  // Era la pared lateral izquierda: mide 20 de alto y la luz principal está a 18, o sea POR DEBAJO
  // de su remate, así que el muro entero se proyectaba sobre el fondo. La caja de un cuarto no
  // proyecta: es el continente, no el contenido. Apagadas las cuatro, la pizarra se limpia.
  const panel = clay2(PARED, .82, .7);
  const fondo = rbox(34, 20, .6, .1, panel); fondo.position.set(0, 10, -15.4); fondo.castShadow = false; w.scene.add(fondo);
  [-1, 1].forEach(sx => { const lat = rbox(.6, 20, 34, .1, panel); lat.position.set(sx * 17, 10, 1); lat.castShadow = false; w.scene.add(lat); });
  const techo = mesh(new THREE.PlaneGeometry(40, 40), clay2('#D8D2B6', .95, .4), false);
  techo.rotation.x = Math.PI / 2; techo.position.y = 15.5; techo.castShadow = false; w.scene.add(techo);
  w.lamparas = [];
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) {
    const l = mesh(new THREE.BoxGeometry(3.0, .16, .6), new THREE.MeshStandardMaterial({
      color: '#FFF8E4', emissive: '#FFEFC4', emissiveIntensity: 1.6 }), false);
    l.position.set(i * 6.2, 15.2, -9 + j * 8); w.scene.add(l); w.lamparas.push(l);
  }
  // ventanas laterales con luz de día: el aula no es una caja ciega
  [-1, 1].forEach(sx => [0, 1].forEach(j => {
    const v = mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: '#CFE2F4', fog: false }), false);
    v.position.set(sx * 16.6, 9, -2 + j * 9); v.rotation.y = -sx * Math.PI / 2; w.scene.add(v);
  }));

  // ---- LA TARIMA. Su borde delantero es la línea del mundo: el ponente encima, el público delante.
  // TARIMA de 1.2, no de .55 (14 dic 2026). Con medio metro el ponente quedaba a la misma altura
  // que las cabezas del público y en el plano general desaparecía detrás de ellas. Un estrado de
  // auditorio mide eso: lo justo para que desde la última fila se le vea entero.
  const TARIMA = 1.2, ZT = -9.5;
  // 13 DE FONDO, NO 10 (14 dic 2026). Con 10 acababa en z = -6.5 y el ponente está en -10.7: va
  // sobrado, pero cuando levanta el brazo para señalar el pizarrón, el centro de su caja se corre
  // hacia el borde y el rayo del QC se sale de la tarima por abajo. El defecto que marcaba era real
  // en la medida: el personaje quedaba apoyado en el aire a un palmo del canto.
  const tarima = rbox(26, TARIMA, 13, .1, clay2('#5C5248', .8, .6));
  tarima.position.set(0, TARIMA / 2, ZT - 2.4); w.scene.add(tarima);
  // EL TABLERO de la tarima, un plano horizontal justo en su cara superior. El QC lanza un rayo
  // hacia abajo desde los pies del protagonista y el canto redondeado de la caja no se lo devolvía:
  // el rayo seguía de largo hasta el piso y marcaba "flota 1.19", que es exactamente la altura de
  // la tarima. Con el tablero, la superficie que pisa existe también para el rayo.
  const tablero = mesh(new THREE.PlaneGeometry(26, 13), clay2('#625749', .82, .6), false);
  tablero.rotation.x = -Math.PI / 2; tablero.position.set(0, TARIMA + .002, ZT - 2.4);
  tablero.receiveShadow = true; w.scene.add(tablero);
  w.yTarima = TARIMA; w.zTarima = ZT;

  // ---- EL PIZARRÓN. Es `w.lienzo`: el QC exige que toda gráfica caiga dentro de este rectángulo.
  // MADERA, no negro (14 dic 2026). A #2E2A24 el marco salía casi negro y en el plano `escribe`,
  // que lo tiene pegado al borde izquierdo del cuadro, el QC lo contaba como mancha apagada del
  // 4.4%. Un pizarrón de aula lleva marco de madera: #6E5A42 es el mismo tono que la canaleta y
  // que el piso, así que además hace familia en vez de recortarse como un marco postizo.
  const marco = rbox(15.8, 8.2, .4, .1, clay2('#6E5A42', .7, .5));
  marco.position.set(-1.6, 8.0, -14.9); marco.castShadow = false; w.scene.add(marco);
  // VERDE PIZARRA, no crema (JP, 14 dic): "mejora el diseño, no lo hagas en 3D, que se vea que es
  // 2D justo porque es un pizarrón… hazlo como si literal fuera texto que estuviera en el pizarrón".
  // Sobre crema, el texto de tiza es imposible: la tiza es clara sobre oscuro, no al revés.
  const lienzo = mesh(new THREE.PlaneGeometry(14.6, 7.0), new THREE.MeshStandardMaterial({
    color: PIZARRA, roughness: .98, map: borrones(L) }), false);
  lienzo.position.set(-1.6, 8.0, -14.66); w.scene.add(lienzo); w.lienzo = lienzo;
  // canaleta con gises, para que el pizarrón se lea como pizarrón.
  // ESTABA DESALINEADA (JP, 14 dic 2026, sobre el segundo 52): "la repisa del pizarrón está más a
  // la derecha; siempre la repisa o donde están los gises tiene que estar exactamente a la misma
  // altura y también alineado al pizarrón". Y era literal: el marco y el lienzo van centrados en
  // x = -1.6 y la canaleta estaba centrada en x = 0, o sea 1.6 m corrida a la derecha, con el
  // sobrante asomando por el canto derecho del marco. En y tampoco apoyaba: iba centrada en 3.9,
  // el borde INFERIOR del marco, así que quedaba partida por él y con un hueco de 0.45 hasta donde
  // empieza el lienzo (4.5). Ahora se deriva toda de la geometría del pizarrón en vez de ir a mano.
  const PZ = { x: -1.6, an: 15.8, zCara: -14.7, yLienzo: 8.0 - 7.0 / 2 };   // 4.5: donde acaba el lienzo
  const CANAL = { al: .3, fondo: .7 };
  const canal = rbox(PZ.an, CANAL.al, CANAL.fondo, .06, clay2('#4A4238', .8));
  canal.position.set(PZ.x, PZ.yLienzo - CANAL.al / 2, PZ.zCara + CANAL.fondo / 2);
  w.scene.add(canal);
  // los gises, apoyados ENCIMA de la canaleta y repartidos respecto del eje del pizarrón
  ['#E8E4D2', '#C7A317', '#A8503A'].forEach((c, i) => {
    const gis = mesh(new THREE.CylinderGeometry(.11, .11, .8, 10), clay2(c, .8));
    gis.rotation.z = Math.PI / 2;
    gis.position.set(PZ.x + (i - 1) * 2.4, PZ.yLienzo + .11, PZ.zCara + CANAL.fondo * .57);
    w.scene.add(gis);
  });

  // ---- LAS DOS TARJETAS DE VERDAD, apoyadas en la canaleta del pizarrón.
  // JP, 14 dic 2026: "cuando dices nombres de tarjetas, pues agregaría los logos, lo haría mucho
  // más visualmente dinámico... agregar literalmente la tarjeta Infinite BBVA que se ve ahí, o la
  // tarjeta Black Amex". Es el cambio que él mismo autorizó en la regla 5 del CLAUDE.md: los logos
  // reales entran en una maqueta 3D cuando el video compara productos con nombre y el dato sale de
  // una fuente primaria (aquí, el comparativo de tarjetas de Banxico de junio de 2026).
  // Los dos logos son los de verdad, bajados de Wikimedia Commons y los dos en DOMINIO PÚBLICO
  // (BBVA_2019.svg, subido por el propio banco; American Express logo (2018)). No se redibujan,
  // no se recolorean y no se deforman: el plano respeta la proporción del archivo. Y la tarjeta no
  // sugiere patrocinio: al lado solo va lo que cobra y lo que cuesta, con la fuente al pie.
  w.tarjetas = new THREE.Group(); w.scene.add(w.tarjetas);
  [
    { logo: 'bbva',  cuerpo: '#063A6B', chip: '#D9B45A', x: 1.7, nom: 'Infinite' },
    { logo: 'amex',  cuerpo: '#15171B', chip: '#C9C4A6', x: 4.6, nom: 'Black' },
  ].forEach((T, i) => {
    const g2 = new THREE.Group();
    const AN = 2.3, AL = AN / 1.586;                      // la proporción de una tarjeta de verdad
    const cuerpo = rbox(AN, AL, .07, .09, clay2(T.cuerpo, .45, .35));
    g2.add(cuerpo);
    // el chip, arriba a la izquierda, como en una tarjeta real
    const chip = rbox(.30, .24, .03, .04, clay2(T.chip, .35, .9));
    chip.position.set(-AN / 2 + .42, .06, .05); g2.add(chip);
    [0, 1].forEach(k => { const ln = rbox(.30, .018, .01, .005, clay2('#8A7030', .4));
      ln.position.set(-AN / 2 + .42, .06 - .05 + k * .1, .07); g2.add(ln); });
    // el logo, abajo a la derecha, en su proporción
    const im = L.IMGS && L.IMGS[T.logo];
    const prop = im ? im.height / im.width : .3;
    // EL LOGO, GRANDE Y SOBRE UN RESPALDO CLARO. En el cuadro de prueba del 326 el logo medía un
    // 40% del ancho de la tarjeta y encima iba a pelo: el azul de BBVA sobre un plástico azul
    // oscuro apenas se adivinaba, y el de Amex, azul sobre una tarjeta negra, no se veía en
    // absoluto. JP pidió justo lo contrario: "agregaría los logos, lo haría mucho más visualmente
    // dinámico". El respaldo claro no es un apaño: es lo que llevan las tarjetas de verdad.
    const anL = AN * .58, alL = anL * prop;
    const lx = AN / 2 - anL / 2 - .16, ly = -AL / 2 + alL / 2 + .17;
    const resp = rbox(anL + .16, alL + .14, .02, .05, clay2('#F4F1E8', .4, .4));
    resp.position.set(lx, ly, .040); g2.add(resp);
    const lg = L.imgPlane(T.logo, anL, alL, { pad: .02 });
    lg.position.set(lx, ly, .056); g2.add(lg);
    // los cuatro grupos de números en relieve
    for (let b = 0; b < 4; b++) for (let d = 0; d < 4; d++) {
      const n = rbox(.055, .085, .012, .004, clay2(T.chip, .4, .7));
      n.position.set(-AN / 2 + .30 + b * .50 + d * .075, -.14, .042); g2.add(n);
    }
    g2.children.forEach(o => { o.castShadow = false; });
    g2.position.set(T.x, 4.5 + AL / 2, -14.30);
    g2.rotation.set(-.14, -.22 + i * .12, 0);              // recostadas contra el pizarrón
    g2.userData.y0 = g2.position.y;
    w.tarjetas.add(g2);
  });
  w.tarjetas.visible = false;
  // `k` 0..1: entran de una en una, subiendo desde la canaleta. Sin k, no están.
  w.muestraTarjetas = (k) => {
    w.tarjetas.visible = k > .01;
    w.tarjetas.children.forEach((g2, i) => {
      const kk = Math.max(0, Math.min(1, (k - i * .18) / .55));
      g2.visible = kk > .01;
      g2.position.y = g2.userData.y0 - (1 - L.ex(kk)) * .5;
      g2.scale.setScalar(.5 + L.ex(kk) * .5);
    });
  };

  // ---- EL PÚBLICO, en gradas, con ASIENTOS ROJOS.  JP: "los asientos son color rojo"
  const r = L.rng(29);
  w.publico = []; w.manos = [];
  const ROJO = '#9E3B2E';
  for (let fila = 0; fila < 4; fila++) {
    const yF = -.1 + fila * .85, zF = ZT + 7.5 + fila * 3.4, n = 7 + fila;
    // la grada
    const grada = rbox(30, .85, 3.4, .05, clay2('#4A443B', .9, .6));
    grada.position.set(0, yF + .43, zF + .4); w.scene.add(grada);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 2.5 + (r() - .5) * .3;
      // butaca roja: respaldo + asiento + brazos
      const resp = rbox(1.5, 1.5, .22, .18, clay2(ROJO, .72, .8)); resp.position.set(x, yF + 1.62, zF + 1.5); w.scene.add(resp);
      const asi = rbox(1.5, .24, 1.1, .12, clay2(ROJO, .72, .8)); asi.position.set(x, yF + 1.02, zF + 1.0); w.scene.add(asi);
      [-1, 1].forEach(sx => { const br = rbox(.16, .5, 1.0, .07, clay2('#6E3326', .7));
        br.position.set(x + sx * .8, yF + 1.2, zF + 1.0); w.scene.add(br); });
      // EL ESTUDIANTE, persona sentada de verdad en las CUATRO filas (14 dic 2026).
      // JP vio el cuadro 300 y lo dijo así: el público eran "bolas cortadas abajo". Lo eran: una
      // esfera y una cápsula, sin piernas, con el asiento tapándoles la mitad. Y el plano `publico`
      // de los cinco nuevos encuadres los pone de SUJETO, así que ya no se pueden tapar.
      // Probé dejar bultos en las dos filas del fondo y en el cuadro 118 se notaban igual: a esa
      // distancia el desenfoque no se los come, solo los vuelve bolas borrosas.
      // La postura es `sit: 1` —la que faltaba en las 44 escenas del largo— con la cadera a la
      // altura del asiento: asiento en yF+1.14, cadera del actor a .52 y bob -.2 ⇒ origen yF+.82.
      const cara = true;
      const col = ['#3A4A6E', '#5C4A3A', '#4A5A44', '#6E4A58'][(i + fila) % 4];
      const m = clay2(col, .9);
      let p;
      if (cara) {
        p = L.actor({
          seed: 40 + fila * 11 + i, shirt: col,
          skin: ['#F2D6BF', '#E0B894', '#C89060', '#A8714A'][(i * 3 + fila) % 4],
          pants: ['#3F5E8C', '#4A4038', '#5A5248'][(i + fila) % 3],
          hair: ['#2A1E16', '#4A3220', '#1C1C1C', '#6E5434'][(i + fila * 2) % 4],
          hairStyle: ['mop', 'short', 'side', 'quiff'][(i + fila) % 4],
          glasses: (i + fila) % 5 === 2, collar: ['crew', 'polo', 'hoodie'][(i + fila) % 3],
        });
        p.rotation.y = Math.PI;                 // el actor mira a +Z local; el pizarrón está en -Z
        p.position.set(x, yF + .82, zF + 1.35);
        // UN ÁNIMO POR ESTUDIANTE (JP, 14 dic 2026): "cambia las caras de varios personajes. O sea,
        // que unos estén confundidos, otros estén así como asintiendo, otros que estén alegres".
        // Antes todos llevaban smile .18 y brow .04, o sea la misma cara treinta y cuatro veces.
        const animo = ['asiente', 'alegre', 'confundido', 'neutro', 'alegre', 'asiente'][(i * 2 + fila * 3) % 6];
        Object.assign(p.userData, { ph: r() * 7, asiente: animo === 'asiente', animo, x, y0: yF + .82, act: true });
      } else {
        p = new THREE.Group();
        const hd = mesh(new THREE.SphereGeometry(.42, 16, 12), m); hd.position.y = 1.5;
        const bd = mesh(new THREE.CapsuleGeometry(.46, .55, 6, 14), m); bd.position.y = .72;
        p.add(hd, bd);
        Object.assign(p.userData, { hd, ph: r() * 7, asiente: r() > .55, x, y0: yF + 1.14 });
        p.position.set(x, yF + 1.14, zF + .9);
      }
      w.scene.add(p); w.publico.push(p);
      // QUIEN PREGUNTA levanta SU PROPIO brazo (uno por fila, el del centro). Hasta el 14 dic
      // era una cápsula marrón suelta al lado de la butaca: en el cuadro 118 parecía un garrote.
      if (i === Math.floor(n / 2)) w.manos.push({ alumno: p, fila });
    }
  }
  // ── LOS SIGNOS DE INTERROGACIÓN Y DE EXCLAMACIÓN sobre el público.
  // JP, 13 dic 2026, verbatim: "la gente en el salón de aulas, cuando no entienden algo, salen
  // signos de exclamación o signos de interrogación. Como call outs."
  // Seis burbujas repartidas por las cuatro filas. Cada una sale 2 s de cada 13, desfasada, así
  // que nunca hay más de dos a la vez y el aula se siente viva sin robarle el cuadro al pizarrón.


  w.dudas = [];
  // EL QUE SE DUERME Y EL CODAZO (segundo gag del aula, 14 dic 2026). Dos vecinos de la segunda
  // fila: uno cabecea hasta quedarse dormido y el otro le mete un codazo. Ciclo de 19 s, así que
  // cae una vez por escena larga y nunca dos veces en el mismo plano. Van en la fila 2 —índices
  // 10 y 11, x -1.25 y +1.25— porque es la que el plano `publico` tiene de sujeto, y el dormido
  // queda a la IZQUIERDA del que le pega: `armL` es el brazo del lado -X, que es justo ese.
  w.dormido = w.publico[10] || null;
  w.codo = w.publico[11] || null;

  // REPARTIDAS A PROPÓSITO entre las filas de abajo y las de arriba de la grada. El plano
  // `publico` mira casi horizontal desde y = 2.6: una burbuja de la última fila se le sale por
  // arriba, y una de la primera se la come la cabeza de quien está más cerca. Con tres de cada
  // siempre hay alguna bien puesta, mire por donde mire la cámara.
  // REHECHAS EL 14 DIC 2026. JP, sobre el minuto 3:21: "los signos de interrogación se ven muy
  // feos porque el fondo es blanco y la pared es negra. Y además estás tapando a los otros
  // personajes. Y no se alcanza a ver quién es el que tiene la pregunta".
  // Tres cosas cambian:
  //  · ya no son un cartel RECTANGULAR crema, que es lo que recortaba un bloque blanco sobre la
  //    pared. Ahora son una burbuja redonda de cómic, con su borde y su rabito apuntando a quien
  //    habla, así que se lee de dónde sale.
  //  · van en las DOS FILAS DE DELANTE —"que sean los que están hasta el frente"—, no repartidas
  //    por las cuatro, y desplazadas a un lado de la cabeza en vez de justo encima, que es lo que
  //    tapaba al de atrás.
  //  · y quien la tiene pone CARA de no entender: se marca su userData y `vive` lo lee.
  w.conDuda = new Set();
  [1, 4, 8, 11].forEach((idx, k) => {
    const p2 = w.publico[idx]; if (!p2) return;
    const esDuda = k % 2 === 0;
    const col = esDuda ? '#4173D1' : '#A8503A';
    const g = new THREE.Group();
    // el globo: un disco arena con borde, no una placa cuadrada
    const disco = mesh(new THREE.CircleGeometry(.62, 32), clay2('#EBE6BA', .9, .25));
    const aro = mesh(new THREE.RingGeometry(.62, .70, 32), clay2(col, .8, .3));
    aro.position.z = .008;
    // el rabito, hacia abajo y hacia el dueño
    const rabo = mesh(new THREE.ConeGeometry(.17, .42, 3), clay2('#EBE6BA', .9, .25));
    rabo.position.set(esDuda ? -.26 : .26, -.70, 0); rabo.rotation.z = esDuda ? .5 : -.5;
    rabo.rotation.x = Math.PI;
    // y el signo, SIN fondo: el fondo ya lo pone el disco
    const sig = L.label3d(esDuda ? '?' : '!', .78, .86,
      { bg: null, ink: col, font: '800 760px Unbounded' });
    sig.position.z = .014;
    sig.material.transparent = true; sig.material.side = THREE.DoubleSide;
    g.add(disco, aro, rabo, sig);
    g.traverse(o => { o.castShadow = false; o.receiveShadow = false; });
    // a un LADO de la cabeza, no encima: así no tapa al de la fila de atrás
    const lado = esDuda ? -1.05 : 1.05;
    g.position.set(p2.position.x + lado, p2.position.y + 2.18, p2.position.z - .25);
    g.visible = false;
    w.scene.add(g);
    if (esDuda) { w.conDuda.add(idx); p2.userData.animo = 'confundido'; p2.userData.asiente = false; }
    w.dudas.push({ bu: g, y0: p2.position.y + 2.18, ph: w.dudas.length * 1.27 });
  });

  // un pasillo lateral por el que alguien cruza, en contra del resto
  // EL VENTILADOR DE TECHO: la mitad alta del cuadro es pared y pizarrón, los dos quietos. Sin algo
  // que gire ahí arriba, el aula se lee como una foto por mucho que el público se mueva abajo.
  w.ventiladores = [];
  [-7.5, 7.5].forEach(x => {
    const g = new THREE.Group(); g.position.set(x, 13.6, -6); w.scene.add(g);
    const tubo = rbox(.2, 1.5, .2, .05, clay2('#5A5248', .7)); tubo.position.y = .9; g.add(tubo);
    const cubo = mesh(new THREE.CylinderGeometry(.42, .5, .36, 14), clay2('#6E6858', .6)); g.add(cubo);
    // LA SOMBRA DE LA GUITARRA (JP, 14 dic: "se ve una sombra atrás del personaje principal…
    // parece una guitarra, pero no sé qué sea"). Era esto: el cubo redondo del ventilador hacía
    // de caja y el tubo de mástil, proyectados sobre la pared por la luz principal. El 13 dic
    // apagué la sombra de las ASPAS y di el defecto por cerrado sin mirar el resto del grupo.
    // Un objeto pegado al techo no necesita proyectar: apagado el grupo entero.
    tubo.castShadow = false; cubo.castShadow = false;
    const aspas = new THREE.Group(); g.add(aspas);
    for (let k = 0; k < 4; k++) {
      const a = rbox(2.9, .07, .62, .06, clay2('#8E7A5E', .75));
      a.position.set(Math.cos(k * Math.PI / 2) * 1.6, -.14, Math.sin(k * Math.PI / 2) * 1.6);
      a.rotation.y = -k * Math.PI / 2; a.rotation.z = .12;
      a.castShadow = false;      // si proyectan, dibujan aspas gigantes en la pared del fondo
      aspas.add(a);
    }
    w.ventiladores.push(aspas);
  });
  w.pasillo = L.actor({ shirt: '#5C4A3A' }); w.scene.add(w.pasillo);

  // ---- EL PODIO.  JP, 14 dic 2026: "yo añadiría un podio para el personaje principal que está
  // exponiendo". Va sobre la tarima, delante del ponente, con su micrófono y su vaso de agua: es
  // lo que convierte el aula en una clase y no en un tipo parado frente a una pizarra.
  // Alto 1.05 ⇒ la tapa queda a 1.60, a la altura de las manos y por debajo del pecho, para que no
  // le tape la cara ni el gesto de señalar.
  const PODIO = { x: 3.2, z: ZT - 1.0, al: 1.05 };
  {
    const yb = TARIMA;                                   // se apoya en la tarima, no en el piso
    const cuerpo = rbox(1.5, PODIO.al, .78, .08, clay2('#6B4F36', .72, .55));
    cuerpo.position.set(PODIO.x, yb + PODIO.al / 2, PODIO.z); w.scene.add(cuerpo);
    // la tapa inclinada, donde se apoyan las notas
    const tapa = rbox(1.66, .1, .9, .04, clay2('#573F2A', .6, .6));
    tapa.position.set(PODIO.x, yb + PODIO.al + .05, PODIO.z); tapa.rotation.x = -.16; w.scene.add(tapa);
    // un listón del color del canal al frente, que es lo que lo hace leerse como podio de charla
    const liston = rbox(1.0, .34, .04, .04, clay2(GIS.mostaza, .5, .9));
    liston.position.set(PODIO.x, yb + PODIO.al * .62, PODIO.z + .41); w.scene.add(liston);
    // el micrófono: cuello de cisne + cápsula
    const cuello = mesh(new THREE.CylinderGeometry(.035, .035, .62, 8), clay2('#2A2A28', .5, .8));
    cuello.position.set(PODIO.x - .50, yb + PODIO.al + .26, PODIO.z + .04);
    cuello.rotation.z = -.16; cuello.rotation.x = .30; w.scene.add(cuello);
    const capsula = mesh(new THREE.SphereGeometry(.085, 12, 10), clay2('#1C1C1A', .55, .7));
    capsula.position.set(PODIO.x - .56, yb + PODIO.al + .50, PODIO.z + .16); w.scene.add(capsula);
    // el vaso de agua, del lado contrario
    const vaso = mesh(new THREE.CylinderGeometry(.095, .075, .26, 14),
      new THREE.MeshStandardMaterial({ color: '#D8EAF2', roughness: .18, metalness: 0, transparent: true, opacity: .55 }));
    vaso.position.set(PODIO.x + .52, yb + PODIO.al + .18, PODIO.z - .04); w.scene.add(vaso);
    const agua = mesh(new THREE.CylinderGeometry(.082, .068, .15, 14), clay2('#7FB6CC', .25, .4));
    agua.position.set(PODIO.x + .52, yb + PODIO.al + .13, PODIO.z - .04); w.scene.add(agua);
    w.podio = cuerpo;
    // La caja del podio, publicada para que `enClase` plante al ponente DETRÁS y no dentro.
    // El fondo que cuenta es el de la tapa (.9), que es la pieza que más sobresale.
    w.podioCaja = { x: PODIO.x, z: PODIO.z, an: 1.66, fondo: .9 };
  }

  // ---- EL PONENTE.  Detrás del podio y SOBRE la tarima (de -16.5 a -6.5 en z).
  // Detrás del podio, no dentro: el podio ocupa de z -10.95 a -10.05 y la posición vieja
  // (ZT - 1.2 = -10.7) caía justo en medio. Es la nota de JP del segundo 58.
  const Z_PONENTE = PODIO.z - .9 / 2 - .46;                 // -11.41, con la tarima hasta -16.5
  w.per = L.actor({ ...L.JP }); w.per.position.set(PODIO.x, TARIMA, Z_PONENTE); w.scene.add(w.per);
  w.per.name = 'protagonista';
  const sp = new THREE.SpotLight('#FFF4DE', 700, 30, .32, .6, 1.4);
  sp.position.set(-1, 15, 7); sp.target.position.set(PODIO.x, TARIMA + 1.6, Z_PONENTE);
  sp.castShadow = true; sp.shadow.mapSize.set(2048, 2048); sp.shadow.radius = 6; sp.shadow.bias = -.0008;
  w.scene.add(sp, sp.target); w.spot = sp;

  w.__solidos = [w.per];

  // ---- el mundo siempre vivo.  JP: "que uno esté levantando la mano, o que dos se volteen a ver,
  // así como uno asintiendo y el otro también asintiendo"
  w.vive = (t, q) => {
    // las burbujas de duda: 2 s de cada 13, con entrada y salida, y mirando siempre a la cámara
    // (el plano `publico` mira a +Z y los demás a -Z, así que la burbuja se voltea con él).
    w.dudas.forEach(D => {
      const u = ((t + D.ph) % 7.5) / 7.5, on = u < .30;
      D.bu.visible = on;
      if (!on) return;
      const a = Math.max(0, Math.min(1, u / .05, (.30 - u) / .05));
      // la burbuja es un Group desde el 14 dic 2026 (disco + aro + rabito + signo), no un mesh
      // suelto, así que la opacidad va por sus hijos y no por `D.bu.material`.
      D.bu.traverse(o => { if (o.material) { o.material.transparent = true; o.material.opacity = a; } });

      D.bu.position.y = D.y0 + .16 + Math.sin(t * 3.4 + D.ph) * .07;
      D.bu.scale.setScalar(.62 + a * .38);
    });
    // el ciclo del dormido: cabecea hasta el 70%, el codazo entra en el 73% y los 2 s siguientes
    // los pasa derecho y con los ojos como platos. `dz` es el mismo reloj para los dos.
    const dz = (t % 19) / 19;
    w.publico.forEach((p, i) => {
      const U = p.userData, ph = U.ph;
      if (p === w.dormido) {
        const cae = dz < .70 ? dz / .70 : (dz < .80 ? 1 - (dz - .70) / .10 : 0);
        const susto = (dz >= .71 && dz < .88) ? Math.max(0, 1 - Math.abs(dz - .76) / .12) : 0;
        L.pose(p, { walk: null, sit: 1, bob: -.2 - cae * .05,
          lid: (cae > .55 && susto < .25) ? .02 : Math.max(.10, L.blink(t, 3 + i)),
          head: [.10 + cae * .58, -cae * .14, cae * .20],
          armL: [.46, .03, 1.18], armR: [.46, .03, 1.18],
          smile: susto > .3 ? -.25 : .12, brow: susto > .3 ? .85 : -.05, lean: cae * .07 });
        p.position.x = U.x;
        return;
      }
      if (p === w.codo) {
        const pica = (dz >= .68 && dz < .80) ? Math.max(0, 1 - Math.abs(dz - .735) / .055) : 0;
        L.pose(p, { walk: null, sit: 1, bob: -.2 + Math.sin(t * .95 + ph) * .022,
          lid: Math.max(.12, L.blink(t, 3 + i)),
          head: [.08, -.18 - pica * .34, 0],
          armL: [.30, .03 + pica * .95, 1.18 - pica * .85], armR: [.46, .03, 1.18],
          smile: .20 + pica * .50, brow: pica * .30, lean: -pica * .10 });
        p.position.x = U.x - pica * .10;
        return;
      }
      if (U.act) {
        // las dos filas de delante son actores articulados: se les anima con `sit: 1`, que es lo
        // que los sienta de verdad (dobla cadera y rodilla). Cada quien con su gesto: el que
        // asiente cabecea, el que no se voltea a ver al de al lado, y todos respiran.
        // CADA QUIEN CON SU CARA (JP, 14 dic 2026): antes los treinta y cuatro llevaban smile .18 y
        // brow .04, la misma cara repetida. Ahora el ánimo decide gesto, cabeza y brazos.
        const an = U.animo || 'neutro';
        const ladea = Math.sin(t * .7 + ph) * .46;
        const pose = {
          asiente:    { head: [.10 + Math.sin(t * 2.4 + ph) * .16, 0, 0], smile: .30, brow: .10 },
          alegre:     { head: [.04, ladea * .5, 0], smile: .72, brow: .22 },
          // el que no entiende: ceño, boca hacia abajo y la cabeza ladeada de medio lado
          confundido: { head: [-.06, .30 + Math.sin(t * .5 + ph) * .14, .11], smile: -.26, brow: .80 },
          neutro:     { head: [.06, ladea, 0], smile: .14, brow: .02 },
        }[an];
        L.pose(p, {
          walk: null, sit: 1, bob: -.2 + Math.sin(t * .95 + ph) * .022,
          lid: Math.max(.12, L.blink(t, 3 + i)),
          head: pose.head, smile: pose.smile, brow: pose.brow,
          // el confundido se rasca la cabeza con el brazo del lado +X; el resto, manos en las piernas
          armL: [.46, .03, 1.18],
          armR: an === 'confundido' ? [1.42, .22, 1.95] : [.46, .03, 1.18],
        });
        p.position.x = U.x + Math.sin(t * 1.25 + ph) * .05;
        p.rotation.z = Math.sin(t * 1.1 + ph) * .035;
      } else {
        // respiración + el que asiente mueve la cabeza, el que no se voltea a ver al de al lado
        U.hd.position.y = 1.5 + Math.sin(t * 1.6 + ph) * .03;
        U.hd.rotation.x = U.asiente ? Math.sin(t * 2.4 + ph) * .16 : 0;
        U.hd.rotation.y = U.asiente ? 0 : Math.sin(t * .7 + ph) * .42;
        // JP: "de fondo siempre tiene que haber mucho movimiento, en todas las escenas". Asentir
        // con la cabeza movía cuatro píxeles y el QC marcaba el aula como congelada: ahora el
        // público se mueve en el asiento, de verdad.
        p.rotation.z = Math.sin(t * 1.1 + ph) * .07;
        p.position.x = U.x + Math.sin(t * 1.25 + ph) * .11;
        p.position.y = U.y0 + Math.abs(Math.sin(t * .85 + ph)) * .07;
      }
    });
    // la mano que se levanta: una por vez, por turnos, con su subida y su bajada. Se repone
    // DESPUÉS del bucle de arriba, que ya posó a todo el mundo con los brazos sobre las piernas.
    w.manos.forEach((m, i) => {
      const ciclo = (t * .11 + i * .33) % 1;
      const k = ciclo < .10 ? ciclo / .10 : ciclo < .34 ? 1 : ciclo < .44 ? (.44 - ciclo) / .10 : 0;
      if (k <= .02) return;
      const U = m.alumno.userData, ph = U.ph;
      L.pose(m.alumno, {
        walk: null, sit: 1, bob: -.2 + Math.sin(t * .95 + ph) * .022,
        lid: Math.max(.12, L.blink(t, 3 + i)), head: [-.08 * k, 0, 0],
        armL: [.46, .03, 1.18], armR: [2.45 * k, .16, .18 * (1 - k) + .10], smile: .3, brow: .12,
      });
    });
    w.lamparas.forEach((l, i) => { l.material.emissiveIntensity = 1.55 + Math.sin(t * 2.3 + i) * .22; });
    w.ventiladores.forEach((v, i) => { v.rotation.y = t * (2.1 + i * .35); });
    // EL QUE CRUZA EL PASILLO. Iba en ZT + 9, o sea z -0.5, y el comentario decía que pasaba "por
    // delante de las gradas": no era cierto. La fila 0 está en z -2.0 y la fila 1 en z 1.4, así que
    // ese carril cae ENTRE las dos, y las piernas de quien está sentado —`sit: 1` dobla cadera y
    // rodilla y las echa hacia la cámara— invaden ese metro y medio. El QC lo midió el 14 dic 2026:
    // "público #1" y "pasillo" compartían el 76% en las diez muestras de la escena 9.
    // Ahora va por el pasillo de verdad, el que queda entre la tarima (z -10.5) y la primera fila,
    // con tres metros largos de aire a cada lado.
    // Iba con `15.5 - ((t * 1.6) % 32)`: cada 20 s reaparecía 31 m a la derecha, dentro de cuadro.
    // Ahora recorre el pasillo y se regresa (L.vaiven), que además es lo que hace alguien que entra
    // tarde a una clase, busca sitio y vuelve sobre sus pasos.
    const V = L.vaiven(t, { radio: 15.5, periodo: 39 });
    w.pasillo.position.set(V.x, 0, ZT + 4.4); w.pasillo.rotation.y = V.giro;
    L.pose(w.pasillo, { walk: V.quieto ? null : V.paso, amp: .5, lid: Math.max(.12, L.blink(q, 6)), head: [0, .12, 0], smile: .2 });
  };
  w.habla = (t, q, o = {}) => {
    L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 3)),
      head: [o.head == null ? .05 : o.head, o.gira == null ? -.2 : o.gira, 0],
      armR: o.armR || [.5 + Math.sin(t * 2.2) * .24, .22, 1.0], armL: o.armL || [.24, -.16, .5],
      bob: Math.sin(t * 1.7) * .02, smile: o.smile == null ? .3 : o.smile, brow: o.brow || .05 });
  };
  return w;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// MUNDO · LA MONTAÑA RUSA
// JP: "yo creo que ahí en todo caso valdría la pena también hacerla como un roller coaster".
// Reemplaza al camino, que fue la escena que menos le gustó: el personaje flotaba, la ciudad estaba
// sobre pasto y las columnas negras no se entendían.
// Es la ÚNICA gráfica que puede vivir fuera de un pizarrón, porque el personaje la recorre: por eso
// declara `w.graficaMundo = true` y el QC la deja pasar.
// ════════════════════════════════════════════════════════════════════════════════════════════════
export function coaster(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  // explanada, no pasto (JP: "hay que ponerlo justo sobre piso"). El tono se acercó al del asfalto
  // de la ciudad el 14 dic: con el beige de antes quedaba una raya horizontal dura a media altura,
  // como si la montaña rusa estuviera montada en un terreno baldío pegado a la avenida.
  const PISO = '#6A665E';
  const w = L.cineWorld({ bg: '#BFD9F2', bg2: '#8FBCE4', floor: PISO, fog: [90, 300],
    hemi: 1.15, key: 3.1, keyPos: [-12, 20, 16], keyCol: '#FFF4E0',
    rim: 1.7, rimPos: [12, 10, -14], rimCol: '#FFE9C6', fill: .6, shadow: 30 });
  w.vig = .20;
  w.dof = false; w.maxblur = 0;   // el desenfoque borraba la ciudad entera en el primer render
  w.pared = { material: { color: new THREE.Color('#BFD9F2') } };
  w.graficaMundo = true;          // la gráfica ES el mundo: el carrito la recorre
  cieloVivo(L, w, { noche: false });
  // La ciudad va al FONDO, no detrás del riel. A z -62 con escala 1.9 los edificios medían 87 de
  // alto a 27 de la cámara: la montaña rusa quedaba metida en un cañón y no se veía ni el cielo.
  ciudad(L, w, { z: -118, escala: 1.0, noche: false });

  // ---- LA CURVA: 12 tramos, uno por mes. La altura baja porque la deuda se reparte.
  const N = 12, X0 = -26, X1 = 26, ALTO = 13;
  w.N = N;
  const CX = i => X0 + (X1 - X0) * i / (N - 1);
  const CY = i => 1.6 + ALTO * Math.pow(1 - i / (N - 1), 1.35);
  w.CX = CX; w.CY = CY;

  // los postes que sostienen el riel: sólidos, apoyados en el pasto
  w.postes = [];
  for (let i = 0; i < N; i++) {
    const h = CY(i);
    const p = rbox(.46, h, .46, .06, clay2('#A8503A', .7, .6));
    p.position.set(CX(i), h / 2, 0); w.scene.add(p); w.postes.push(p);
    // la cruceta, para que se lea como estructura de montaña rusa y no como columna suelta
    const cr = rbox(.26, .26, 1.9, .05, clay2('#8E4231', .7)); cr.position.set(CX(i), h * .55, 0); w.scene.add(cr);
    // las cruces en X que unen poste con poste: sin ellas se leían como columnas sueltas (JP, v1)
    if (i < N - 1) {
      const dx = CX(i + 1) - CX(i);
      [[CY(i), CY(i + 1)], [CY(i + 1), CY(i)]].forEach(([ya, yb], d2) => {
        const len = Math.hypot(dx, ya * .6 - yb * .6);
        const asp = rbox(len, .13, .13, .04, clay2('#8E4231', .75));
        asp.position.set(CX(i) + dx / 2, (ya * .6 + yb * .6) / 2, 0);
        asp.rotation.z = Math.atan2((d2 ? -1 : 1) * (yb * .6 - ya * .6), dx); w.scene.add(asp);
      });
    }
    // ---- LA ESTACIÓN DEL MES. JP, 14 dic 2026: "yo lo haría relacionado con algo del tiempo…
    // o si la montaña rusa fuera más bien como un timeline, y va recorriendo diferentes etapas".
    // Cada poste es una etapa con su nombre y lo que queda por pagar, así que la bajada deja de
    // ser una línea bonita y pasa a ser una cuenta: en el mes 1 debes $3,000 y en el 12 debes $0.
    const falta = Math.round(3000 * (1 - i / (N - 1)) / 50) * 50;
    const palo = rbox(.10, 1.75, .10, .03, clay2('#8E4231', .7));
    palo.position.set(CX(i), h + .90, .2); palo.material.transparent = true; w.scene.add(palo);
    const sig = L.label3d(`MES ${i + 1}\n$${falta.toLocaleString('en-US')}`, 1.7, 1.0,
      { bg: '#F4F1E8', ink: '#0A0A0A', font: '800 82px Unbounded' });
    sig.position.set(CX(i), h + 2.25, .2); sig.material.transparent = true; w.scene.add(sig);
    w.señales = w.señales || []; w.señales.push({ sig, palo, x: CX(i) });
    // y la marca en el suelo: el eje del tiempo, que es lo que vuelve la bajada un calendario
    const tick = rbox(.22, .05, 2.6, .02, clay2('#4A443B', .8));
    tick.position.set(CX(i), .06, 0); w.scene.add(tick);
    // el mes pintado en el suelo, en claro: en gris oscuro sobre la explanada no se leía
    const mes = L.label3d(['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'][i],
      2.4, .9, { bg: null, ink: '#E8E4D2', font: '800 104px Unbounded' });
    mes.rotation.x = -Math.PI / 2; mes.position.set(CX(i), .10, 2.9); w.scene.add(mes);
  }
  // la cinta del eje del tiempo, de punta a punta por el suelo
  const eje = rbox(X1 - X0 + 4, .06, .34, .02, clay2('#4A443B', .85));
  eje.position.set((X0 + X1) / 2, .05, 1.3); w.scene.add(eje);
  // el riel: segmentos que unen los topes de los postes, sin huecos
  w.riel = [];
  for (let i = 0; i < N - 1; i++) {
    const x0 = CX(i), y0 = CY(i), x1 = CX(i + 1), y1 = CY(i + 1);
    const len = Math.hypot(x1 - x0, y1 - y0);
    [-1, 1].forEach(sz => {
      const s = rbox(len, .20, .16, .04, clay2('#4A443B', .5, .3));
      s.position.set((x0 + x1) / 2, (y0 + y1) / 2, sz * .72);
      s.rotation.z = Math.atan2(y1 - y0, x1 - x0); w.scene.add(s); w.riel.push(s);
    });
    // durmientes
    for (let k = 0; k < 4; k++) {
      const u = k / 4, d = rbox(.16, .12, 1.7, .03, clay2('#6E5338', .7));
      d.position.set(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - .1, 0);
      d.rotation.z = Math.atan2(y1 - y0, x1 - x0); w.scene.add(d);
    }
  }

  // ---- LAS DOS ESTACIONES. JP, 14 dic 2026, tres notas que son la misma: "agrégale el fin de la
  // montaña rusa, que ya llega a un destino", "que ni se ve el inicio de la montaña rusa" y "que
  // haya un motivo de por qué se está frenando". El riel empezaba y acababa en el aire, cortado,
  // así que el recorrido no tenía ni origen ni destino y el carrito se paraba porque sí. Ahora
  // sale de un andén (mes 1, con los $3,000 encima) y llega a otro (mes 12, a cero), y lo que lo
  // frena son dos aletas de freno que lo esperan en la llegada: se ve POR QUÉ para.
  w.frenos = [];
  [[0, 'SALIDA', 'MES 1'], [N - 1, 'LLEGADA', 'MES 12']].forEach(([i, tit, sub2], k) => {
    const ex = CX(i), ey = CY(i);
    // el andén
    const anden = rbox(6.4, .5, 3.4, .1, clay2('#8A6B4A', .85));
    anden.position.set(ex + (k ? 1.6 : -1.6), ey - .55, 0); w.scene.add(anden);
    // y sus pilares hasta el suelo, para que no flote
    [-2.2, 2.2].forEach(dx => [-1.2, 1.2].forEach(dz => {
      const pil = rbox(.34, Math.max(.4, ey - .8), .34, .06, clay2('#6E5338', .85));
      pil.position.set(ex + (k ? 1.6 : -1.6) + dx, (ey - .8) / 2, dz); w.scene.add(pil);
    }));
    // la marquesina
    // LA MARQUESINA, POR ENCIMA DEL PASAJERO (JP, 20 dic 2026, sobre el 3:50: "el personaje está
    // traspasando como el estante; su cabeza está traspasando un techo, por así decirlo").
    // El techo estaba a ey + 2.4 y su cara inferior a ey + 2.29; el pasajero sentado en el carro
    // saca la cabeza por encima de esa altura, así que la losa le cruzaba por la barbilla. Sube a
    // ey + 3.5, y los postes crecen con ella para que sigan tocando el andén.
    [-2.6, 2.6].forEach(dx => { const po = rbox(.22, 3.8, .22, .05, clay2('#6E5338', .85));
      po.position.set(ex + (k ? 1.6 : -1.6) + dx, ey + 1.55, -1.3); w.scene.add(po); });
    const techo = rbox(6.8, .22, 3.6, .08, clay2(k ? '#5E6B3A' : '#A8503A', .8, .8));
    techo.position.set(ex + (k ? 1.6 : -1.6), ey + 3.5, -.4); w.scene.add(techo);
    // el letrero, que dice en qué mes está cada punta del recorrido
    const cartel = L.label3d(tit + '\n' + sub2, 3.2, 1.3,
      { bg: '#F4F1E8', ink: '#2E2A24', font: '800 150px Unbounded' });
    cartel.position.set(ex + (k ? 1.6 : -1.6), ey + 1.5, 1.42);
    cartel.castShadow = false; w.scene.add(cartel);
    if (k) {
      // LOS FRENOS: dos aletas a los lados del riel, en la llegada. Son el motivo del frenado.
      [-1, 1].forEach(sz => {
        const al = rbox(3.6, .34, .16, .04, clay2('#A8503A', .5, .7));
        al.position.set(ex - 1.2, ey + .42, sz * .62); w.scene.add(al); w.frenos.push(al);
      });
      // y el tope del final del riel
      const tope = rbox(.34, 1.1, 1.7, .07, clay2('#2E2A24', .6));
      tope.position.set(ex + .9, ey + .55, 0); w.scene.add(tope);
      [0, 1].forEach(q2 => { const fr = rbox(.4, .22, 1.7, .04, clay2('#C7A317', .5, .8));
        fr.position.set(ex + .9, ey + .25 + q2 * .55, 0); w.scene.add(fr); });
    }
  });

  // ---- EL CARRITO, con el protagonista DENTRO, no flotando encima
  w.carro = new THREE.Group(); w.scene.add(w.carro);
  const batea = rbox(2.6, 1.15, 1.7, .22, clay2('#C7A317', .5, .4)); batea.position.y = .74; w.carro.add(batea);
  const nariz = mesh(new THREE.SphereGeometry(.62, 16, 12), clay2('#A8503A', .5, .3));
  nariz.position.set(1.42, .78, 0); nariz.scale.set(.8, 1, 1); w.carro.add(nariz);
  w.ruedas = [];
  [-1, 1].forEach(sz => [-.8, .8].forEach(sx => {
    const ru = mesh(new THREE.CylinderGeometry(.3, .3, .18, 14), clay2('#2E2A24', .6));
    ru.rotation.x = Math.PI / 2; ru.position.set(sx, .24, sz * .78); w.carro.add(ru); w.ruedas.push(ru); }));
  // un rayo en cada rueda: sin él la rueda gira y no se nota, y era medio argumento de JP para
  // decir que el carrito no avanzaba
  w.ruedas.forEach(ru => { const ra = rbox(.52, .05, .05, .02, clay2('#C7A317', .5));
    ra.rotation.x = Math.PI / 2; ru.add(ra); });
  w.carro.name = 'carrito';
  w.per = L.actor({ ...L.JP }); w.per.name = 'protagonista';
  // SENTADO DENTRO, no encima: la batea va de .165 a 1.315 de alto, así que con el origen en .62
  // la cadera cae en .94 —dentro— y el torso y la cabeza asoman por encima del borde. Antes estaba
  // a 1.30, o sea justo sobre el filo, y en el cuadro 238 se le veía flotando detrás del carro.
  // La postura `sit: 1` se la pone cada escena, igual que al público del aula.
  w.carro.add(w.per); w.per.position.set(-.15, .62, 0);
  // LA GORRA QUE SE VUELA (gag de este mundo, 14 dic 2026). Va puesta mientras el carrito sube y
  // sale despedida en la primera bajada, girando hacia atrás. Cuelga de la CABEZA, no de la
  // escena, para no recalcular la posición del mundo cada cuadro: el eje -X local del actor es
  // justo "hacia atrás" sobre el riel, porque el carrito avanza en +X. La anima `w.recorre`, que
  // es lo único que corre en todas las escenas de este mundo, y depende solo de `u`: así la gorra
  // está puesta o volada según en qué punto del riel entre cada escena, sin estado que se herede.
  // ERA UNA GORRA Y NADIE LA RECONOCÍA (JP, 14 dic 2026): "parece que el personaje tiene algo en
  // la cabeza; es un casco, ya vi, pero como que no se nota que es un casco". Dio en el clavo sin
  // querer: él esperaba un casco —que es lo que se lleva en una montaña rusa— y lo que había era
  // una media esfera lisa con una visera de 9 cm, del mismo tono que el pelo. Pasa a ser un casco
  // de verdad, con sus nervaduras, su correa de barbilla y una franja clara, en mostaza vivo para
  // que se despegue de la cabeza. El gag de que sale volando en la primera bajada se queda.
  w.gorra = new THREE.Group();
  const copa = mesh(new THREE.SphereGeometry(.70, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    clay2('#C7A317', .5, .5));
  w.gorra.add(copa);
  // las nervaduras: tres arcos que cruzan la copa de delante a atrás
  [-.42, 0, .42].forEach(dx => {
    const nerv = mesh(new THREE.TorusGeometry(.66, .035, 6, 20, Math.PI),
      clay2('#8E7510', .5, .4), false);
    nerv.rotation.set(0, Math.PI / 2, 0); nerv.position.set(dx, 0, 0);
    nerv.scale.set(1, 1, Math.max(.45, 1 - Math.abs(dx))); w.gorra.add(nerv);
  });
  // la franja clara, que es lo que lo hace leerse como casco y no como pelo
  const franja = mesh(new THREE.TorusGeometry(.705, .055, 8, 26), clay2('#F4F1E8', .45, .6), false);
  franja.rotation.x = Math.PI / 2; franja.position.y = .06; w.gorra.add(franja);
  const visera = rbox(.86, .10, .40, .05, clay2('#8E7510', .6, .4));
  visera.position.set(0, .07, .58); visera.rotation.x = -.18; w.gorra.add(visera);
  // la correa de barbilla, el detalle que no deja duda de que es un casco
  [-1, 1].forEach(sx => {
    const cor = rbox(.055, .62, .055, .02, clay2('#2E2A24', .6));
    cor.position.set(sx * .60, -.34, .06); cor.rotation.z = sx * .20; w.gorra.add(cor);
  });
  w.gorra.children.forEach(o => { o.castShadow = false; });
  w.per.userData.head.add(w.gorra);
  w.__solidos = [w.carro];

  // posición sobre la curva, 0..N-1. El carrito se inclina con la pendiente: nunca flota.
  // `u` 0..N-1 sobre la curva. Además de colocar el carrito deja en `w.u`, `w.mes` y `w.falta` en
  // qué etapa va, que es lo que lee el marcador fijo de pantalla: el dato que dice la voz tiene
  // que estar en el cuadro (regla 3 de JP), y aquí el dato es cuánto te queda por pagar.
  w.recorre = (u) => {
    const uu = Math.max(0, Math.min(N - 1.0001, u));
    const i = Math.floor(uu), f = uu - i, j = Math.min(N - 1, i + 1);
    const x = CX(i) + (CX(j) - CX(i)) * f, y = CY(i) + (CY(j) - CY(i)) * f;
    w.carro.position.set(x, y + .12, 0);
    w.carro.rotation.z = Math.atan2(CY(j) - CY(i), CX(j) - CX(i));
    w.u = uu; w.mes = Math.min(N, i + 1);
    w.falta = Math.round(3000 * (1 - uu / (N - 1)) / 50) * 50;
    w.ruedas.forEach(ru => { ru.rotation.y = -x * 3.3; });
    // las aletas del freno se cierran sobre el carrito en el último tramo: el frenado se VE
    if (w.frenos && w.frenos.length) {
      const cierra = Math.max(0, Math.min(1, (uu - (N - 2.6)) / 2.2));
      w.frenos.forEach((al, k) => { al.position.z = (k ? 1 : -1) * (.62 - cierra * .26); });
    }
    // la gorra: puesta hasta u .55, en el aire hasta u 2.05, y a partir de ahí ya se quedó atrás
    if (w.gorra) {
      const vp = Math.max(0, Math.min(1, (uu - .55) / 1.5));
      w.gorra.visible = vp < .97;
      w.gorra.position.set(-5.4 * vp, 2.9 * vp - 3.3 * vp * vp, -.9 * vp);
      w.gorra.rotation.set(vp * 2.2, vp * 1.4, vp * 7.6);
    }
    // SOLO SE VEN LAS ESTACIONES CERCANAS. Las doce a la vez cruzaban por detrás de la columna de
    // texto y chocaban con el titular; además, doce carteles legibles a la vez no es un timeline,
    // es un muro de letreros. A 7 unidades empieza a aparecer y a 13 ya se fue.
    (w.señales || []).forEach(S => {
      const a = Math.max(0, Math.min(1, (13 - Math.abs(S.x - x)) / 6));
      S.sig.material.opacity = a; S.sig.visible = a > .02;
      S.palo.material.opacity = a; S.palo.visible = a > .02;
    });
    return { x, y };
  };
  // el aire del exterior, igual que en el mercado: el coaster corre sobre pasto y bajo cielo
  exteriores(L, w, { alto: 30, ancho: 70, pasto: [[-30, -16, 6], [-8, -19, 5], [16, -17, 6], [32, -14, 5]] });
  w.vive = (t, q) => { w.cieloVive(t); w.ciudadVive(t); w.aireVive(t); };
  return w;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// MUNDO · EL MERCADO  (qué SÍ hacer)
// JP: "hazlo como el video de la tarjeta de débito, en la escena en la que de la nada aparecía un
// avión, un boleto de un concierto y una camisa… pero que sean en escenas totalmente distintas".
// Cada consejo es un objeto que ENTRA, no un renglón de una lista.
// ════════════════════════════════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════════════════════════════════
// EXTERIORES · JP, 14 dic 2026: "agrega pasto, agrega, en todo lo que sea aire libre, pues agrega
// pájaros, agrega aviones, agrega como rayitas del viento".
// Son las cuatro cosas que hacen que un exterior se lea como exterior y no como un decorado con
// el cielo pintado: algo vivo arriba (pájaros), algo lejano (un avión con su estela), algo que
// cruza el aire (el viento) y algo que crece en el suelo (el pasto). Todo depende solo de `t`, no
// guarda estado y no toca el reparto: se le cuelga a cualquier mundo y se anima con `w.aireVive`.
// ════════════════════════════════════════════════════════════════════════════════════════════════
export function exteriores(L, w, { pasto = [], y = 0, alto = 26, ancho = 60, viento = true } = {}) {
  const { THREE, mesh, rbox, clay2 } = L;

  // --- las matas de pasto, en los bordes del suelo y nunca donde se camina
  const rp = L.rng(71);
  pasto.forEach(([px, pz, n]) => {
    for (let k = 0; k < n; k++) {
      const x = px + (rp() - .5) * 7, z = pz + (rp() - .5) * 4.4;
      const mata = new THREE.Group(); mata.position.set(x, y, z); w.scene.add(mata);
      for (let b = 0; b < 5; b++) {
        const h = .34 + rp() * .46;
        const br = rbox(.075, h, .075, .03, clay2(['#6E8A4E', '#5E7A42', '#7E9A58'][b % 3], .9));
        br.position.set((rp() - .5) * .34, h / 2, (rp() - .5) * .34);
        br.rotation.z = (rp() - .5) * .5; br.castShadow = false; mata.add(br);
      }
    }
  });

  // --- los pájaros: tres bandadas en V, cada una con su altura y su paso
  w.aves = [];
  for (let b = 0; b < 3; b++) {
    const g = new THREE.Group(); w.scene.add(g);
    for (let k = 0; k < 5; k++) {
      const ave = new THREE.Group();
      // EN EL CUADRO 236 PARECÍAN GARABATOS, no pájaros: alas de 62 cm en gris casi negro (#3B4349)
      // a 22 m de cámara y batiendo medio radián, o sea dos palos oscuros formando una V dura sobre
      // el cielo claro. Un pájaro lejano se ve pequeño, suave y gris, no como un rayón de plumón.
      // Alas más cortas, color de silueta a contraluz, y un cuerpecito entre las dos para que lea
      // como bicho y no como dos trazos sueltos.
      [-1, 1].forEach(sx => {
        const ala = rbox(.40, .045, .13, .02, clay2('#7C8794', .35, .2));
        ala.position.set(sx * .21, 0, 0); ala.castShadow = false; ave.add(ala);
      });
      const cuerpo = rbox(.17, .075, .10, .035, clay2('#6E7986', .35, .2));
      cuerpo.castShadow = false; ave.add(cuerpo);
      const fila = k % 2 ? 1 : -1, col = Math.ceil(k / 2);
      ave.position.set(-col * .9, 0, fila * col * .8);
      ave.userData.ph = k * .7; g.add(ave);
    }
    // y MÁS LEJOS: a z −22 ocupaban casi un grado de cuadro cada una. De −44 en adelante quedan
    // del tamaño que tiene un pájaro en el cielo de una foto, que es todo lo que tienen que ser.
    g.userData = { ph: b * 2.3, alt: alto * (.62 + b * .14), v: .9 + b * .25, z: -44 - b * 13 };
    w.aves.push(g);
  }

  // --- el avión lejano, con su estela: cruza una vez cada 40 segundos
  const avion = new THREE.Group(); w.scene.add(avion);
  const fus = rbox(3.0, .34, .34, .14, clay2('#E8E4D2', .4, .7)); avion.add(fus);
  const alas = rbox(.7, .09, 3.0, .06, clay2('#D4CFB2', .4)); alas.position.x = -.2; avion.add(alas);
  const cola = rbox(.5, .8, .08, .05, clay2('#D4CFB2', .4)); cola.position.set(-1.3, .4, 0); avion.add(cola);
  const estela = rbox(5.0, .14, .14, .07, clay2('#FFFFFF', .2, .9));
  estela.position.x = -3.6; estela.material.transparent = true; estela.material.opacity = .34; avion.add(estela);
  avion.children.forEach(o => { o.castShadow = false; });
  w.avionAlto = avion;

  // --- las rayitas del viento: planos finos y claros que cruzan y se apagan
  w.viento = [];
  if (viento) for (let k = 0; k < 7; k++) {
    const r = rbox(2.2 + (k % 3) * 1.1, .035, .035, .02,
      new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, fog: false }));
    r.castShadow = false; w.scene.add(r); w.viento.push(r);
  }

  w.aireVive = (t) => {
    w.aves.forEach(g => {
      const u = g.userData, ph = ((t * u.v + u.ph) % 26) / 26;
      g.position.set(-ancho + ancho * 2 * ph, u.alt, u.z);
      g.children.forEach((ave, k) => {
        const bat = Math.sin(t * 7.5 + ave.userData.ph);
        // el cuerpo es el tercer hijo y no bate: solo las dos alas. Y baten menos (.34 en vez de
        // .55), porque medio radián a esa distancia es lo que dibujaba la V angulosa.
        ave.children.forEach((pz, i) => { if (i < 2) pz.rotation.z = (i ? -1 : 1) * bat * .34; });
      });
    });
    const pa = ((t + 11) % 40) / 40;
    w.avionAlto.position.set(-ancho * 1.6 + ancho * 3.2 * pa, alto * 1.5, -78);
    w.avionAlto.rotation.y = Math.PI;
    w.viento.forEach((r, k) => {
      const ph = ((t * (1.6 + (k % 3) * .5) + k * 2.9) % 9) / 9;
      r.position.set(-ancho + ancho * 2 * ph, 1.6 + (k % 4) * 2.1, -5 - (k % 5) * 3.4);
      // se enciende en medio del recorrido y se apaga en los extremos: no aparece ni desaparece
      r.material.opacity = Math.sin(ph * Math.PI) * .22;
    });
  };
  return w;
}

export function mercado(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  const PISO = '#8A6B4A';
  const w = L.cineWorld({ bg: '#BFD9F2', bg2: '#9CC6E8', floor: PISO, fog: [70, 260],
    hemi: 1.1, key: 3.1, keyPos: [-10, 18, 14], keyCol: '#FFF4E0',
    rim: 1.8, rimPos: [11, 10, -12], rimCol: '#FFE9C6', fill: .6, shadow: 26 });
  w.vig = .24;
  w.pared = { material: { color: new THREE.Color('#BFD9F2') } };
  w.floor.material.map = madera(L, '#8A6B4A', '#7A5D40', '#4A3826', 26);   // adoquín de madera
  w.floor.material.needsUpdate = true;
  cieloVivo(L, w, { noche: false });

  // ---- LOS PUESTOS. JP, 14 dic 2026: "haz las tiendas también diferentes, agrega diferentes
  // tipos de changarros". Eran cuatro copias exactas —misma mesa, mismos cuatro postes, mismo
  // toldo plano— y lo único que cambiaba era el color de la lona y la palabra del cartel. En un
  // plano abierto se leen como una tira repetida, no como un mercado. Ahora cada uno tiene su
  // oficio: la frutería con su toldo a dos aguas, la verdulería con sus huacales y su lona con
  // flecos, la tienda de abarrotes CERRADA con ventanilla, y el puesto de antojitos, que es un
  // carrito con plancha, sombrilla y dos banquitos.
  const COLS = ['#A8503A', '#5E6B3A', '#C7A317', '#4173D1'];
  const TIPO = ['dosaguas', 'flecos', 'caseta', 'carrito'];
  w.toldos = [];
  for (let i = 0; i < 4; i++) {
    const x = -13 + i * 8.6, z = -11, tipo = TIPO[i];
    if (tipo === 'caseta') {
      // una tienda de abarrotes de verdad: cuatro paredes, mostrador y ventanilla
      const cuerpo = rbox(6.0, 3.3, 2.8, .1, clay2('#C9C4A6', .9));
      cuerpo.position.set(x, 1.65, z); w.scene.add(cuerpo);
      const hueco = rbox(4.4, 1.5, .14, .04, clay2('#2E2A24', .95));
      hueco.position.set(x, 2.1, z + 1.42); w.scene.add(hueco);
      const repisa = rbox(5.0, .22, .9, .06, clay2('#6E5338', .75));
      repisa.position.set(x, 1.34, z + 1.72); w.scene.add(repisa);
      // los estantes de dentro, que es lo que se ve por la ventanilla
      [0, 1].forEach(k => { const es = rbox(4.2, .12, .5, .04, clay2('#8A6B4A', .8));
        es.position.set(x, 1.95 + k * .62, z + .4); w.scene.add(es); });
      for (let k = 0; k < 14; k++) {
        const lata = mesh(new THREE.CylinderGeometry(.14, .14, .34, 10),
          clay2(['#A8503A', '#C7A317', '#5E6B3A', '#4173D1'][k % 4], .6));
        lata.position.set(x - 1.9 + (k % 7) * .64, 2.18 + Math.floor(k / 7) * .62, z + .4);
        w.scene.add(lata);
      }
      const toldo = rbox(6.6, .18, 1.5, .07, clay2(COLS[i], .8, .8));
      toldo.position.set(x, 3.42, z + 1.5); toldo.rotation.x = -.22; w.scene.add(toldo); w.toldos.push(toldo);
    } else if (tipo === 'carrito') {
      // el puesto de antojitos: un carrito con su plancha, su sombrilla y sus banquitos
      const caja = rbox(3.6, 1.2, 1.6, .1, clay2('#B7B294', .7)); caja.position.set(x, 1.0, z); w.scene.add(caja);
      const plancha = rbox(2.4, .14, 1.2, .04, clay2('#4A4238', .35, .9));
      plancha.position.set(x - .3, 1.67, z); w.scene.add(plancha);
      const campana = rbox(2.6, .5, 1.3, .12, clay2('#8E9AA4', .4, .8));
      campana.position.set(x - .3, 3.0, z); w.scene.add(campana);
      [-1, 1].forEach(sx => { const rue = mesh(new THREE.CylinderGeometry(.38, .38, .18, 14), clay2('#3B4349', .5));
        rue.rotation.x = Math.PI / 2; rue.position.set(x + sx * 1.3, .38, z + .78); w.scene.add(rue); });
      const mastil = mesh(new THREE.CylinderGeometry(.07, .07, 3.4, 8), clay2('#6E5338', .8));
      mastil.position.set(x + 1.5, 1.7, z - .5); w.scene.add(mastil);
      const toldo = mesh(new THREE.ConeGeometry(2.6, .9, 8), clay2(COLS[i], .8, .8));
      toldo.position.set(x + 1.5, 3.7, z - .5); w.scene.add(toldo); w.toldos.push(toldo);
      [-1.0, .4].forEach((dx, k) => { const ban = mesh(new THREE.CylinderGeometry(.3, .3, .1, 12), clay2('#A8503A', .7));
        ban.position.set(x + dx, .62, z + 2.3); w.scene.add(ban);
        [0, 1, 2].forEach(q2 => { const pa = rbox(.08, .6, .08, .03, clay2('#6E5338', .8));
          const a2 = q2 / 3 * Math.PI * 2; pa.position.set(x + dx + Math.cos(a2) * .2, .3, z + 2.3 + Math.sin(a2) * .2);
          w.scene.add(pa); }); });
    } else {
      // frutería y verdulería: la mesa de siempre, pero con cubierta distinta
      const mesa = rbox(6.2, .25, 2.6, .06, clay2('#6E5338', .75)); mesa.position.set(x, 1.5, z); w.scene.add(mesa);
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => { const p = rbox(.2, 3.4, .2, .04, clay2('#4A3826', .8));
        p.position.set(x + sx * 2.9, 1.7, z + sz * 1.2); w.scene.add(p); }));
      if (tipo === 'dosaguas') {
        // dos faldones inclinados que se encuentran en el caballete
        [-1, 1].forEach(sz => { const fa = rbox(7.0, .18, 2.1, .07, clay2(COLS[i], .8, .8));
          fa.position.set(x, 3.42, z + sz * .9); fa.rotation.x = sz * .30; w.scene.add(fa);
          if (sz === 1) w.toldos.push(fa); });
        const cab = rbox(7.0, .16, .22, .06, clay2('#4A3826', .8)); cab.position.set(x, 3.78, z); w.scene.add(cab);
      } else {
        const toldo = rbox(7.0, .2, 3.4, .08, clay2(COLS[i], .8, .8));
        toldo.position.set(x, 3.5, z); w.scene.add(toldo); w.toldos.push(toldo);
        // los flecos de la lona, que es lo que la hace lona y no tabla
        for (let k = 0; k < 15; k++) { const fl = rbox(.34, .34, .05, .03, clay2(COLS[i], .8, .8));
          fl.position.set(x - 3.3 + k * .48, 3.25, z + 1.72); fl.castShadow = false; w.scene.add(fl); }
      }
    }
    // la mercancía suelta es solo de los dos puestos de mesa: la caseta la tiene en sus estantes
    // y el carrito, en su plancha. El CARTEL, en cambio, lo lleva cada uno: el de la caseta es el
    // que JP leyó cortado ("dice nada más barrotes").
    const sobreMesa = tipo === 'dosaguas' || tipo === 'flecos';
    if (sobreMesa) for (let k = 0; k < 24; k++) {
      const col = k % 4, hil = Math.floor(k / 8);
      const f = mesh(new THREE.SphereGeometry(.22 + (k % 3) * .04, 12, 9),
        clay2(['#C9603F', '#C7A317', '#7E8C54', '#A8503A', '#D4883A'][(k + i) % 5], .7));
      f.position.set(x - 2.3 + (k % 8) * .66, 1.84 + hil * .06, z - .7 + hil * .62 + (col % 2) * .12);
      w.scene.add(f);
    }
    // las cajas de abajo, donde está la mercancía que no cabe en la mesa
    if (sobreMesa) [0, 1, 2].forEach(k => {
      const cj = rbox(1.1, .7, .9, .05, clay2(['#9A7A52', '#8A6B4A', '#A98A62'][k], .85));
      cj.position.set(x - 2.0 + k * 2.0, .35 + (k === 1 ? .7 : 0), z + .9); w.scene.add(cj);
    });
    // el cartel de precios, escrito a mano, colgado del toldo
    const cart = L.label3d(['FRUTA', 'VERDURA', 'ABARROTES', 'ANTOJITOS'][i], 2.6, .62,
      { bg: '#F4F1E8', ink: '#2E2A24', font: '800 170px Unbounded' });
    // cada changarro cuelga el cartel donde le cabe: la caseta bajo su marquesina, el carrito
    // del mástil de la sombrilla, y los dos de mesa del borde del toldo, como antes.
    // SE CORTABA CONTRA EL TOLDO (cuadro de prueba del 352: la verdulería se leía "VENDURA" y la
    // frutería, "FRUT"). Los flecos están en y 3.25 y el faldón de dos aguas baja hasta ahí: el
    // cartel iba a y 3.08 y z + 1.68, o sea justo DETRÁS. Baja y se adelanta.
    const cz = tipo === 'caseta' ? [3.00, z + 2.22] : tipo === 'carrito' ? [3.18, z + .9] : [2.72, z + 2.05];
    cart.position.set(tipo === 'carrito' ? x + 1.5 : x, cz[0], cz[1]);
    cart.castShadow = false; w.scene.add(cart);
  }
  // ---- árboles que se mecen.  JP: "los árboles que se muevan un poco"
  w.arboles = [];
  [-21, -7, 9, 22].forEach((x, i) => {
    const a = new THREE.Group(); a.position.set(x, 0, -16 - (i % 2) * 4); w.scene.add(a);
    const tr = rbox(.6, 3.2, .6, .1, clay2('#6E5338', .85)); tr.position.y = 1.6; a.add(tr);
    [0, 1, 2].forEach(k => { const c = mesh(new THREE.SphereGeometry(1.5 - k * .22, 14, 11), clay2(['#5E6B3A', '#6E7C44', '#52602F'][k], .9));
      c.position.set((k - 1) * .9, 3.9 + k * .5, (k % 2) * .6); a.add(c); });
    a.userData.ph = i * 1.7; w.arboles.push(a);
  });
  // ---- gente que cruza en los dos sentidos, SIEMPRE por detrás de la línea del protagonista
  w.ZLINEA = 2.2;                 // el protagonista va aquí; nadie camina más cerca de cámara
  // CUATRO PERSONAS DISTINTAS, A PASO DE PERSONA (JP, 20 dic 2026, sobre el 5:14: "los personajes
  // de fondo también se están traspasando entre ellos y van muy rápido; y aparte tienen el mismo
  // peinado"). Las tres cosas eran ciertas y cada una tenía su causa:
  //  · El peinado: `actor()` solo recibía `shirt`. Todo lo demás —pelo, piel, pantalón— se quedaba
  //    en el valor por omisión, así que los cuatro eran el mismo señor con cuatro camisas. Ahora
  //    cada uno lleva su corte (`hairStyle`), su color de pelo, su piel y su pantalón.
  //  · La velocidad: con v hasta 1.8 el periodo bajaba a 24 s para un vaivén de radio 21, o sea
  //    42 m en 12 s = 3.4 m/s. Eso no es caminar, es correr. Bajada a 1.05-1.75 m/s.
  //  · El traspaso: ver la ley 2 más abajo, en w.vive.
  const PEINA = ['mop', 'quiff', 'short', 'side'];
  w.gente = [0, 1, 2, 3].map(i => { const p = L.actor({
      seed: 21 + i * 7, hairStyle: PEINA[i],
      shirt: ['#4173D1', '#A8503A', '#5E6B3A', '#6E4A58'][i],
      hair:  ['#3B2A1E', '#6B4A2E', '#1E1813', '#8A6B46'][i],
      skin:  ['#F2D6BF', '#E0B894', '#C89A74', '#F6E0CC'][i],
      pants: ['#3F5E8C', '#4A4A52', '#5A4632', '#2F3A4A'][i] });
    w.scene.add(p); Object.assign(p.userData, { dir: i % 2 ? 1 : -1, v: .55 + (i % 3) * .18, z: -6 + i * 1.9, off: i * 9 }); return p; });

  w.per = L.actor({ ...L.JP }); w.per.name = 'protagonista';
  w.per.position.set(-2, 0, w.ZLINEA); w.scene.add(w.per);
  w.__solidos = [w.per];

  // ---- la bandeja donde ENTRA el objeto de cada consejo (uno por escena, nunca dos a la vez)
  // El objeto del consejo entra girando a la altura de la cabeza, como un icono. Probé ponerle un
  // cajón debajo para que se apoyara y fue peor: el reloj mide 3 de diámetro y el cajón lo partía.
  // A y 2.9 el objeto quedaba a la altura de los carteles y, visto desde la cámara, tapaba el
  // changarro de atrás entero (el reloj se comía ABARROTES en el cuadro del 352). Sube por encima.
  // EL ANCLA DE LOS OBJETOS, DENTRO DE CUADRO (JP, 20 dic 2026: "la gráfica que pones hasta
  // arriba como que de entrada no se entiende y está muy arriba, entonces se corta").
  // Estaba en y 5.2 y las tres escenas del mercado encuadran como mucho hasta y 4.8, así que
  // el reloj, el medidor y el calendario colgaban POR ENCIMA del borde superior: del medidor
  // solo asomaba el filo de abajo. A 2.6, con los desplazamientos que ya pide cada escena
  // (+.2, +.4, +.6), los tres caen entre y 2.8 y 3.2, o sea dentro del cuadro en las tres.
  w.objeto = new THREE.Group(); w.objeto.position.set(3.2, 2.6, 0); w.scene.add(w.objeto);

  // ---- EL FONDO. JP, 14 dic 2026: "en el fondo pon edificios". El mercado acababa en cuatro
  // árboles y después en el cielo liso, así que se leía como una maqueta sobre una mesa. La
  // ciudad va lejos y pequeña, detrás de los árboles, con la niebla del mundo (70-260) haciendo
  // el trabajo de profundidad.
  ciudad(L, w, { z: -74, escala: .72, noche: false });
  // ---- Y EL AIRE: pasto en los bordes, pájaros, un avión alto y las rayitas del viento.
  exteriores(L, w, { alto: 24, ancho: 52, pasto: [[-26, -19, 5], [-9, -22, 4], [12, -20, 5], [26, -17, 4]] });

  w.vive = (t, q) => {
    w.cieloVive(t);
    w.ciudadVive(t);
    w.aireVive(t);
    w.arboles.forEach(a => { a.rotation.z = Math.sin(t * .9 + a.userData.ph) * .035; });
    w.toldos.forEach((tl, i) => { tl.rotation.z = Math.sin(t * 1.3 + i) * .012; });
    w.gente.forEach((p, iG) => {
      // 43 m de brinco cada 40 s, el mayor de todo el video (QC, 14 dic 2026). Mismo remedio.
      const V = L.vaiven(t, { radio: 21, periodo: 44 / p.userData.v, fase: p.userData.off / 44 });
      let px = p.userData.dir * V.x;
      // ley 1: nadie ocupa la columna del protagonista. Si el paseo lo lleva ahí, pasa por detrás.
      const dxp = px - w.per.position.x;
      // y el carril de escape es PROPIO de cada uno. Mandaba a todos al mismo z, así que cuando
      // dos pasaban a la vez por delante del protagonista acababan uno dentro del otro: el QC midió
      // 65% de cuerpo compartido entre "figurante #1" y "figurante #2" en la escena 39.
      // ley 2: el CARRIL DE ESCAPE va detrás de TODOS los carriles normales, no en medio de ellos.
      // Antes escapaban a z -1.0, -2.4, -3.8 y -5.2, y los carriles de paseo son -6, -4.1, -2.2 y
      // -0.3: el que escapaba a -2.4 caía a 20 cm del que paseaba en -2.2, y el de -1.0 a 70 cm
      // del de -0.3. Por eso se traspasaban entre ellos (JP, 20 dic 2026). Ahora el escape empieza
      // en -7.4, más atrás que el carril más hondo, y nunca se cruza con ninguno.
      const z = Math.abs(dxp) < 1.6 ? -7.4 - iG * 1.5 : p.userData.z;
      p.position.set(px, 0, z);
      // el sentido ya no es fijo: con el vaivén se da la vuelta, así que mira donde camina. Y el
      // paso sale de la distancia, no del reloj, o en el extremo se quedaría pataleando sin avanzar.
      p.rotation.y = p.userData.dir > 0 ? V.giro : -V.giro;
      L.pose(p, { walk: V.quieto ? null : p.userData.dir * V.paso, amp: .5, lid: Math.max(.12, L.blink(q, p.userData.off)), head: [0, .1, 0], smile: .25 });
    });
  };
  return w;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// MUNDO · EL CAJERO DE NOCHE  (qué NO hacer)
// Mundo propio, separado del mercado, porque JP pidió que "qué hacer" y "qué no hacer" fueran
// "escenas totalmente distintas". De noche, pero NUNCA negro: azul oscuro con estrellas, aviones
// con su luz intermitente, y los edificios encendidos.
// ════════════════════════════════════════════════════════════════════════════════════════════════
// ── EL PASAMONTAÑAS. JP, 13 dic 2026: "alguien con una máscara negra y con nada más hoyos en los
// ojos y en la boca". Va de HIJO de userData.head, así que se mueve con la cabeza del actor: una
// capucha de radio .67 que tapa pelo (.655) y cara (.62), y encima los tres huecos.
// Sin pistola, aquí tampoco: el canal no pone un arma en pantalla.
function pasamontanas(L, act) {
  const { THREE, mesh } = L;
  const H = act.userData.head, negro = new THREE.MeshStandardMaterial({ color: '#15171B', roughness: .95 });
  H.add(mesh(new THREE.SphereGeometry(.672, 40, 28), negro, false));
  const piel = new THREE.MeshStandardMaterial({ color: '#D8CFC0', roughness: .8 });
  [-1, 1].forEach(s => {
    const o2 = mesh(new THREE.SphereGeometry(.14, 20, 14), piel, false);
    o2.scale.set(1.30, .76, .24); o2.position.set(s * .205, .035, .636); H.add(o2);
    const pu = mesh(new THREE.SphereGeometry(.072, 14, 12), new THREE.MeshStandardMaterial({ color: '#0B0C0F' }), false);
    pu.scale.set(1, 1.15, .4); pu.position.set(s * .205, .03, .658); H.add(pu);
  });
  const bo = mesh(new THREE.SphereGeometry(.13, 20, 14), new THREE.MeshStandardMaterial({ color: '#4A2626', roughness: .9 }), false);
  bo.scale.set(1.15, .50, .22); bo.position.set(0, -.27, .628); H.add(bo);
  return act;
}

export function cajero(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  const PISO = '#4A453B';
  const w = L.cineWorld({ bg: '#1C2E5A', bg2: '#13224A', floor: PISO, fog: [60, 240],
    hemi: .85, key: 1.5, keyPos: [-6, 14, 10], keyCol: '#CFE0FF',
    rim: 1.6, rimPos: [9, 9, -10], rimCol: '#FFD9A0', fill: .5, sky: '#9FB4D8', ground: '#2A2C33', shadow: 24 });
  // .34 era la viñeta más cerrada de los siete mundos, y sobre un cielo ya nocturno llevaba las
  // esquinas por debajo del umbral de negro. .20 es lo que usan la tienda y el aula.
  w.vig = .20;
  w.pared = { material: { color: new THREE.Color('#1C2E5A') } };
  cieloVivo(L, w, { noche: true });
  ciudad(L, w, { z: -100, escala: 1.15, noche: true });

  // ---- la banqueta y la calle de primer plano, con su guarnición
  // LA MANCHA NEGRA NO ERA FALTA DE LUZ, ERA FALTA DE SUELO: la banqueta medía 9 m de fondo y
  // acababa en z 6, pero la cámara mira desde más acá, así que la franja de abajo del cuadro no
  // tenía nada que iluminar — era el vacío del render. Alargarla hasta pasar la cámara es lo que
  // lo arregla; el relleno de abajo se queda porque además asienta el primer plano.
  const banqueta = rbox(60, .45, 22, .05, clay2('#9A9480', .9, .6));
  banqueta.position.set(0, .22, 5.0); w.scene.add(banqueta);
  // EL PRIMER PLANO SE IBA A NEGRO. La luz principal entra desde (-6, 14, 10) y la franja de
  // banqueta más cercana a cámara quedaba a contraluz: en el cuadro 391 era una barra negra de
  // 4.7% del encuadre, que el QC canta y que a ojo parece un error de render, no una noche. Una
  // farola de verdad rebota en el suelo, así que va un relleno bajo y frío, el reflejo del alumbrado
  // en el asfalto. No aclara la escena: solo impide que el borde de abajo sea un agujero.
  const rellenoSuelo = new THREE.PointLight('#8FA8C8', 26, 28, 1.6);
  rellenoSuelo.position.set(0, 3.0, 10.5); w.scene.add(rellenoSuelo);
  const calle = mesh(new THREE.PlaneGeometry(60, 14), clay2('#3F4144', .95, .4), false);
  calle.rotation.x = -Math.PI / 2; calle.position.set(0, .02, -9.5); w.scene.add(calle);
  for (let i = -6; i <= 6; i++) { const raya = mesh(new THREE.PlaneGeometry(2.6, .4), clay2('#E8E4D2', .8, 0), false);
    raya.rotation.x = -Math.PI / 2; raya.position.set(i * 5, .06, -9.5); w.scene.add(raya); }

  // ---- EL CAJERO: una caseta iluminada, sólida, con su pantalla y su ranura
  const g = new THREE.Group(); g.position.set(3.4, .45, -2.2); w.scene.add(g); w.cajero = g;
  const cuerpo = rbox(3.0, 4.4, 1.8, .14, clay2('#C9C4A6', .7, .5)); cuerpo.position.y = 2.2; g.add(cuerpo);
  const marco = rbox(2.4, 1.8, .14, .08, clay2('#2E2A24', .6)); marco.position.set(0, 3.2, .92); g.add(marco);
  const pant = mesh(new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshStandardMaterial({
    color: '#1A3A5C', emissive: '#2E6E9E', emissiveIntensity: 1.2 }), false);
  pant.position.set(0, 3.2, 1.0); g.add(pant); w.pantalla = pant;
  const teclado = rbox(1.5, .14, .9, .05, clay2('#6E6858', .7)); teclado.position.set(0, 2.1, .9); teclado.rotation.x = -.5; g.add(teclado);
  for (let f = 0; f < 4; f++) for (let c = 0; c < 3; c++) {
    const k = rbox(.3, .08, .24, .03, clay2('#E8E4D2', .6));
    k.position.set(-.45 + c * .45, 2.22 - f * .1, .99 - f * .16); k.rotation.x = -.5; g.add(k);
  }
  const ranura = rbox(1.4, .1, .2, .03, clay2('#2E2A24', .5)); ranura.position.set(0, 1.55, .95); g.add(ranura);
  // "EL ATM NO PARECE UN ATM" (JP, 14 dic 2026: "igual el ATM, hazlo mucho más certero a como
  // es"). Tenía cuerpo, pantalla, teclado y una ranura, y con eso podía ser cualquier máquina.
  // Lo que hace que un cajero se reconozca de lejos son las piezas de alrededor: la visera que
  // tapa la pantalla del sol y de las miradas, los botones a los lados de la pantalla, el lector
  // de tarjeta vertical iluminado, la boca por donde salen los billetes y la del recibo.
  // El cartel de arriba va SIN MARCA: la regla 5 solo admite logos reales cuando el video compara
  // productos con nombre, y aquí no se compara nada.
  const visera = rbox(2.9, .18, .85, .07, clay2('#A9A68C', .7, .5));
  visera.position.set(0, 4.18, 1.22); visera.rotation.x = .22; g.add(visera);
  [-1, 1].forEach(sx => {
    const mejilla = rbox(.16, 1.9, .8, .05, clay2('#A9A68C', .7, .5));
    mejilla.position.set(sx * 1.35, 3.25, 1.12); g.add(mejilla);
    // los botones que flanquean la pantalla, cuatro por lado
    for (let k = 0; k < 4; k++) {
      const bt = rbox(.17, .085, .08, .025, clay2('#8E8A78', .55));
      bt.position.set(sx * 1.12, 3.78 - k * .38, 1.0); g.add(bt);
    }
  });
  // el lector de tarjeta, vertical y con su hilo de luz verde
  const lector = rbox(.3, .62, .22, .05, clay2('#2E2A24', .5)); lector.position.set(.95, 2.35, .95); g.add(lector);
  const luzLec = mesh(new THREE.PlaneGeometry(.2, .05), new THREE.MeshStandardMaterial({
    color: '#7EE08A', emissive: '#56C46A', emissiveIntensity: 2.4 }), false);
  luzLec.position.set(.95, 2.35, 1.07); g.add(luzLec); w.luzLector = luzLec;
  // la boca de los billetes, con su labio, y la del recibo
  const boca = rbox(1.5, .22, .24, .04, clay2('#1A1C20', .4)); boca.position.set(0, 1.18, .96); g.add(boca);
  const labio = rbox(1.6, .1, .34, .04, clay2('#6E6858', .6)); labio.position.set(0, 1.04, 1.0); g.add(labio);
  const recibo = rbox(.5, .1, .18, .03, clay2('#1A1C20', .4)); recibo.position.set(-.95, 2.35, .95); g.add(recibo);
  // el cartel de arriba, sin marca: solo dice lo que es
  const cartel = L.label3d('CAJERO 24 H', 2.6, .5, { bg: '#2E6E9E', ink: '#F4F1E8', font: '800 130px Unbounded' });
  cartel.position.set(0, 4.62, .93); cartel.castShadow = false; g.add(cartel);
  // y el bloque de la base, que es lo que lo ancla al suelo y no lo deja flotar
  const base = rbox(3.2, .5, 2.0, .08, clay2('#8A8470', .8, .5)); base.position.set(0, .25, 0); g.add(base);
  // la luz del cajero: lo que impide que la escena sea negra
  const luz = new THREE.PointLight('#BFE0FF', 22, 16, 1.8); luz.position.set(3.4, 4.2, -.6); w.scene.add(luz);
  g.name = 'cajero';

  // ---- farolas encendidas a lo largo de la banqueta
  w.farolas = [];
  [-16, -6, 10, 19].forEach(x => {
    const p = rbox(.26, 7.2, .26, .05, clay2('#6E6858', .7)); p.position.set(x, 3.9, -.6); w.scene.add(p);
    const b = mesh(new THREE.SphereGeometry(.6, 14, 11), new THREE.MeshStandardMaterial({
      color: '#FFF4D8', emissive: '#FFE9A8', emissiveIntensity: 2.2 }), false);
    b.position.set(x, 7.6, -.6); w.scene.add(b); w.farolas.push(b);
    const pl = new THREE.PointLight('#FFE9A8', 14, 14, 1.9); pl.position.set(x, 7.2, -.6); w.scene.add(pl);
  });

  // ---- coches que pasan SOBRE el asfalto, en los dos sentidos
  w.coches = [0, 1, 2].map(i => {
    const c = new THREE.Group(), col = ['#A8503A', '#4173D1', '#5E6B3A'][i];
    const cu = rbox(4.4, 1.3, 2.0, .3, clay2(col, .5, .3)); cu.position.y = .95; c.add(cu);
    const tc = rbox(2.3, 1.0, 1.8, .3, clay2(col, .5, .3)); tc.position.set(-.2, 1.9, 0); c.add(tc);
    [-1.4, 1.4].forEach(sx => [-1, 1].forEach(sz => {
      const ru = mesh(new THREE.CylinderGeometry(.45, .45, .3, 14), clay2('#1E2024', .7));
      ru.rotation.x = Math.PI / 2; ru.position.set(sx, .45, sz * 1.0); c.add(ru); }));
    [-1, 1].forEach(sz => { const far = mesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFF4D8', fog: false }), false);
      far.position.set(2.2, .9, sz * .7); c.add(far); });
    Object.assign(c.userData, { dir: i % 2 ? 1 : -1, v: 11 + i * 4, off: i * 17 });
    w.scene.add(c); return c;
  });

  // ---- EL LADRÓN, asomado detrás de la farola. No ataca a nadie: mira el cajero y espera. Lo que
  // cuenta la escena es el riesgo de sacar efectivo de noche, no un asalto.
  // SE VEÍA COMO UNA MANCHA (JP, 14 dic 2026): "el ladrón se ve espantoso; al menos ponle las
  // rayas en la cara al ladrón, porque parece que es negro totalmente". Y tenía razón: la camisa
  // iba en '#1A1C20', el pantalón en '#16181C', los zapatos en '#121418' y el pasamontañas en
  // '#15171B', los cuatro a menos de un 8% de luminancia, en una escena DE NOCHE. No se leía ni
  // la silueta: era un bulto oscuro sobre un fondo oscuro. Sube todo a un gris azulado que se
  // despega del fondo, y la camisa lleva las rayas del ladrón de caricatura, que es lo que lo
  // hace legible de un vistazo y de paso dice quién es sin tener que explicarlo.
  w.ladron = pasamontanas(L, L.actor({ seed: 411, shirt: '#39404C', pants: '#2A303A',
    shoes: '#20242C', hair: '#2A2F38', hairStyle: 'bald', collar: 'hoodie', skin: '#D8CFC0' }));
  w.ladron.position.set(-7.9, .45, -.9); w.ladron.rotation.y = .62; w.scene.add(w.ladron);
  // LAS RAYAS. Primer intento: cinco tablones de 16 cm de alto sobre el torso y un aro claro
  // rodeando el óvalo de la cara. En el cuadro de prueba del 372 el aro salió como una escafandra
  // y el ladrón acabó pareciendo un mono con casco: peor que el problema que venía a resolver.
  // El aro se va. Las rayas se quedan, pero finas y en el gorro además de en la camisa, que es
  // donde JP las pedía ("ponle las rayas en la cara al ladrón") y donde además se leen de lejos.
  for (let k = 0; k < 7; k++) {
    const raya = rbox(.92, .085, .58, .04, clay2('#CDD3DC', .5, .45));
    raya.position.set(0, 1.30 + k * .17, .005); raya.castShadow = false; w.ladron.add(raya);
  }
  {
    const H = w.ladron.userData.head;
    [0, 1, 2].forEach(k => {
      const banda = mesh(new THREE.TorusGeometry(.676, .028, 7, 26),
        new THREE.MeshStandardMaterial({ color: '#8A919C', roughness: .9 }), false);
      banda.rotation.x = Math.PI / 2; banda.position.y = .14 + k * .20;
      banda.scale.setScalar(Math.cos((.14 + k * .20) / .70) * .99 + .02);
      H.add(banda);
    });
  }
  // LA PISTOLA (JP, 14 dic 2026: "tiene que llegar y tiene que sacar una pistola"). Decidido por
  // él, sabiendo que un arma puede costarle la clasificación de edad; queda anotado en youtube.md.
  // Va colgada de la mano derecha y apuntando al suelo: la escena es el riesgo de sacar efectivo
  // de noche, no un asalto, y nunca se encara a nadie.
  w.pistola = new THREE.Group();
  const canon = rbox(.52, .12, .11, .03, clay2('#3B4149', .35, .85)); canon.position.set(.20, .02, 0); w.pistola.add(canon);
  const culata = rbox(.14, .30, .12, .04, clay2('#2A2E34', .5)); culata.position.set(-.05, -.17, 0);
  culata.rotation.z = .26; w.pistola.add(culata);
  const guarda = mesh(new THREE.TorusGeometry(.075, .022, 6, 12),
    new THREE.MeshStandardMaterial({ color: '#2A2E34', roughness: .5 }), false);
  guarda.position.set(.03, -.07, 0); w.pistola.add(guarda);
  w.pistola.children.forEach(o => { o.castShadow = false; });
  w.pistola.visible = false;                    // sale a la mitad de la escena, no desde el cuadro 1
  w.ladron.add(w.pistola);
  const luzL = new THREE.PointLight('#CFE0FF', 34, 13, 1.5); luzL.position.set(-7.2, 3.2, 3.2); w.scene.add(luzL);
  // y una luz propia que le recorta la silueta contra la noche: sin ella, las rayas tampoco se ven
  const luzLad = new THREE.SpotLight('#9FB4D4', 26, 15, .7, .6, 1.4);
  luzLad.position.set(-10.5, 6.5, 4.5); luzLad.target.position.set(-7.9, 1.6, -.9);
  luzLad.castShadow = false; w.scene.add(luzLad); w.scene.add(luzLad.target);

  w.ZLINEA = 3.0;
  w.per = L.actor({ ...L.JP }); w.per.name = 'protagonista';
  w.per.position.set(-2.2, .45, w.ZLINEA); w.scene.add(w.per);
  w.objeto = new THREE.Group(); w.objeto.position.set(-2.2, 2.0, w.ZLINEA + .6); w.scene.add(w.objeto);
  w.__solidos = [w.per, g, w.ladron];

  w.vive = (t, q) => {
    w.cieloVive(t); w.ciudadVive(t);
    w.farolas.forEach((b, i) => { b.material.emissiveIntensity = 2.1 + Math.sin(t * 1.9 + i) * .14; });
    // el ladrón se asoma y se vuelve a esconder detrás del poste, sin moverse del sitio
    const as = (Math.sin(t * .62) + 1) / 2;
    w.ladron.position.x = -8.15 + as * .55;
    // SACA LA PISTOLA a mitad del ciclo de asomarse: el brazo baja, la mano aparece con ella y
    // vuelve a esconderla al retirarse. Apunta siempre al suelo.
    const saca = Math.max(0, Math.min(1, (as - .45) / .30));
    L.pose(w.ladron, { walk: null, lid: .22, smile: -.5, brow: -.6, lean: .10 + as * .08,
      head: [.04, .30 + as * .16, 0],
      armR: [.34 + saca * .52, .18 + saca * .22, .34 - saca * .30], armL: [.30, -.14, .30],
      bob: Math.sin(t * 1.3) * .015 });
    w.pistola.visible = saca > .08;
    w.pistola.position.set(.62, 1.02 - saca * .22, .34 + saca * .18);
    w.pistola.rotation.set(0, .5, -1.15 + saca * .25);
    w.pantalla.material.emissiveIntensity = 1.1 + Math.sin(t * 3.1) * .18;
    w.coches.forEach(c => {
      const u = ((t * c.userData.v + c.userData.off) % 80) / 80;
      // y sobre la cara del asfalto (.02) + el radio de la rueda: las ruedas ruedan, no se hunden
      // la calle queda DETRÁS de la banqueta: delante tapaban al protagonista de cuerpo entero
      c.position.set(c.userData.dir * (-40 + u * 80), .04, c.userData.dir > 0 ? -7.5 : -11.5);
      c.rotation.y = c.userData.dir > 0 ? 0 : Math.PI;
    });
  };
  return w;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// EL PIZARRÓN QUE MIDE ANTES DE DIBUJAR
// JP, 13 dic 2026: "las palabras tarjeta, anualidad y CAT se salen" · "las columnas se están saliendo
// del pizarrón" · "si vas a explicar algo, explícalo en pizarrones" · "y eso hay que hacerlo ley".
// Este helper es la ley hecha código: proyecta el pizarrón del mundo a coordenadas de pantalla y
// devuelve un lienzo con límites. Todo lo que se dibuje dentro se mide ANTES; si no cabe, se encoge.
// Así la regla deja de depender de que yo me acuerde.
// ════════════════════════════════════════════════════════════════════════════════════════════════
export function pizarron(L, w, { pad = 46 } = {}) {
  const { THREE, C } = L;
  if (!w.lienzo) return null;
  // las cuatro esquinas del pizarrón, proyectadas con la cámara de ESTA escena
  const g = new THREE.Box3().setFromObject(w.lienzo);
  const pts = [];
  for (const sx of [0, 1]) for (const sy of [0, 1]) {
    const v = new THREE.Vector3(sx ? g.max.x : g.min.x, sy ? g.max.y : g.min.y, g.max.z);
    v.project(w.cam); pts.push([(v.x * .5 + .5) * L.W, (-v.y * .5 + .5) * L.H]);
  }
  const x0 = Math.min(...pts.map(p => p[0])) + pad, x1 = Math.max(...pts.map(p => p[0])) - pad;
  const y0 = Math.min(...pts.map(p => p[1])) + pad, y1 = Math.max(...pts.map(p => p[1])) - pad;
  const P = { x0, x1, y0, y1, an: x1 - x0, al: y1 - y0, y: y0 };

  // ──────────────────────────────────────────────────────────────────────────────────────────
  // LAS BANDAS (14 dic 2026). JP encontró NUEVE solapes dentro del pizarrón en una sola pasada:
  // "se están amontonando muchas letras", "la balanza está poniéndose encima del texto", "las
  // gráficas se están transponiendo". La causa era una sola: `head()` centraba el bloque y la
  // cifra se ponía en y0 + al*.58, así que los dos caían siempre en la misma franja. Nadie
  // repartía el espacio.
  //
  // Desde hoy el pizarrón está partido en cuatro franjas y CADA COSA DECLARA LA SUYA. En la
  // banda `cuerpo` entra UNA sola cosa: la cifra o la gráfica o la tabla, nunca dos. Si el guion
  // pide dos, se parte en dos escenas. Las proporciones salen del propio `guion.md`, que ya
  // declaraba la banda de cada elemento en su columna "Banda" — el guion lo tenía y el código no.
  const BANDAS = { kicker: [0, .10], titulo: [.10, .32], cuerpo: [.32, .84], pie: [.84, 1] };
  P.banda = (nom) => {
    const [a, b] = BANDAS[nom] || BANDAS.cuerpo;
    return { x0, x1, an: P.an, y0: y0 + P.al * a, y1: y0 + P.al * b, al: P.al * (b - a),
             cx: (x0 + x1) / 2, cy: y0 + P.al * (a + b) / 2, nombre: nom };
  };
  // registra la caja de un elemento para que el QC compruebe que nada se encima con nada (nº12)
  P.caja = (id, bx, by, bw, bh) => {
    if (typeof window !== 'undefined' && window.__QC && window.__QC.cajas)
      window.__QC.cajas.push({ id, x: bx, y: by, w: bw, h: bh });
  };

  // ── EL TRAZO DE TIZA. JP: "hazlo como si literal fuera texto que estuviera en el pizarrón".
  // Una fuente lisa se lee como PowerPoint. El gis tiene borde irregular, opacidad desigual y
  // nunca cae perfectamente alineado: eso es lo que se imita aquí, letra por letra.
  // ── EL TRAZO DE GIS.
  // Hasta el 14 dic esto era `fillText` con la tipografía de marca en 800, y en el cuadro 51 se
  // veía exactamente como lo que era: una fuente de cartel, con sombra, pegada sobre un verde.
  // Tres cosas lo arreglan, y las tres importan:
  //  1. APAGAR LA SOMBRA del canvas. `L.txt` deja puesto `shadowColor` y el `save()` de aquí lo
  //     heredaba: cada letra de tiza venía con su sombra negra abajo a la derecha. Un gis no
  //     proyecta sombra sobre la pizarra en la que está.
  //  2. PINTAR EN UN LIENZO APARTE y picarlo. El gis no es un relleno sólido: es polvo que se
  //     agarra a lo rugoso y se salta lo liso. Se pica con `destination-out` en el lienzo aparte,
  //     nunca sobre el cuadro, que borraría el render 3D de debajo.
  //  3. BAJAR EL PESO a 700 y abrir el interletraje: una tiza no traza astas de 10 px.
  const _tz = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
  P.tiza = (s, x, y, o = {}) => {
    const size = o.s || 48, col = o.c || GIS.blanco, al = (o.a == null ? 1 : o.a);
    C.save();
    C.font = `${o.w || 400} ${size}px ${o.f || L.F.g}`;
    const an = C.measureText(s).width;
    let cx = o.al === 'center' ? x - an / 2 : o.al === 'right' ? x - an : x;
    // El trazo de tiza no pasa por `L.txt`, así que se registra aquí a mano: si no, el QC dejaría
    // de medirle el contraste y volveríamos a tener texto ilegible aprobado con cero errores.
    // Se mide el fondo ANTES de pintar, que es la lección del 13 dic.
    if (typeof window !== 'undefined' && window.__QC) {
      const q = { s, x: cx, y: y - size * .78, w: an, h: size * 1.05, c: col, borde: !!o.borde,
                  tiza: true, bordeCol: o.borde || null, size, cap: false, lum: [] };
      try {
        const yy = Math.max(0, Math.min(C.canvas.height - 1, Math.round(y - size * .3)));
        for (let k = 0; k <= 10; k++) {
          const xx = Math.max(0, Math.min(C.canvas.width - 1, Math.round(cx + an * k / 10)));
          const d = C.getImageData(xx, yy, 1, 1).data;
          q.lum.push(Math.round(.2126 * d[0] + .7152 * d[1] + .0722 * d[2]));
        }
      } catch (e) { q.lum = null; }
      window.__QC.txt.push(q);
    }
    C.restore();
    if (!_tz) return an;

    // el lienzo aparte, del tamaño justo del renglón más un margen para el polvo
    const pad = Math.ceil(size * .5), AW = Math.ceil(an) + pad * 2, AH = Math.ceil(size * 1.9) + pad;
    _tz.width = AW; _tz.height = AH;
    const g = _tz.getContext('2d');
    const by = Math.round(size * 1.25);                     // línea de base dentro del lienzo
    g.font = `${o.w || 400} ${size}px ${o.f || L.F.g}`;
    g.fillStyle = col; g.textBaseline = 'alphabetic';
    // EL DELINEADO (JP: "las letras amarillas… el delineado tiene que ser negro"). El gis de color
    // sobre el verde del pizarrón se queda corto de contraste —terracota medía 2.3:1 el 14 dic—
    // y un contorno oscuro lo resuelve sin aclarar la paleta entera. Va fino, size*.10, para que
    // siga leyéndose como trazo de tiza y no como tipografía perfilada.
    if (o.borde) { g.lineJoin = 'round'; g.miterLimit = 2; g.lineWidth = size * .10; g.strokeStyle = o.borde; }

    // el trazo, letra a letra, con su desalineado y su opacidad propia
    let r = 0, px = pad;
    for (let i2 = 0; i2 < s.length; i2++) {
      const ch = s[i2], wch = g.measureText(ch).width;
      r = (r * 9301 + 49297 + i2 * 233) % 233280;
      const jx = (r / 233280 - .5) * 1.6, jy = (((r * 7 + i2 * 91) % 233280) / 233280 - .5) * 2.6;
      g.globalAlpha = .82 + (((r * 13 + i2 * 37) % 233280) / 233280) * .18;
      if (o.borde) g.strokeText(ch, px + jx, by + jy);
      g.fillText(ch, px + jx, by + jy);
      px += wch;
    }

    // y el picado: el gis salta donde la pizarra está lisa
    g.globalCompositeOperation = 'destination-out';
    const motas = Math.round(an * size / 420);
    for (let k = 0; k < motas; k++) {
      r = (r * 9301 + 49297 + k * 769) % 233280;
      const mx = pad + (r / 233280) * an;
      r = (r * 9301 + 49297) % 233280;
      const my = by - size * .78 + (r / 233280) * size * .98;
      r = (r * 9301 + 49297) % 233280;
      g.globalAlpha = .35 + (r / 233280) * .45;
      g.beginPath(); g.arc(mx, my, .7 + (r / 233280) * 1.5, 0, 7); g.fill();
    }
    g.globalCompositeOperation = 'source-over';

    // al cuadro, sin sombra: ésa es la que hacía que pareciera una fuente pegada encima
    C.save();
    C.shadowColor = 'rgba(0,0,0,0)'; C.shadowBlur = 0; C.shadowOffsetX = 0; C.shadowOffsetY = 0;
    C.globalAlpha *= al;
    C.drawImage(_tz, Math.round(cx) - pad, Math.round(y) - by);
    C.restore();
    return an;
  };

  // ── LA ESCRITURA PROGRESIVA. JP: "que se vea que va escribiendo así poco a poco".
  // El trazo se revela de izquierda a derecha con un recorte que avanza con la voz.
  P.escribe = (s, k, x, y, o = {}) => {
    if (k <= 0) return 0;
    C.save();
    C.font = `${o.w || 400} ${o.s || 48}px ${o.f || L.F.g}`;
    const an = C.measureText(s).width; C.restore();
    const x0b = o.al === 'center' ? x - an / 2 : o.al === 'right' ? x - an : x;
    C.save();
    C.beginPath(); C.rect(x0b - 6, y - (o.s || 48) * 1.1, an * Math.min(1, k) + 12, (o.s || 48) * 1.5); C.clip();
    P.tiza(s, x, y, o);
    C.restore();
    // la punta del gis: una motita de polvo donde se está escribiendo ahora
    if (k < 1 && k > .02) {
      C.save(); C.globalAlpha = .5; C.fillStyle = o.c || GIS.blanco;
      C.beginPath(); C.arc(x0b + an * k, y - (o.s || 48) * .3, 4, 0, 7); C.fill(); C.restore();
    }
    return an;
  };
  // dónde está la punta del gis en coordenadas de pantalla (para poner la mano ahí)
  P.punta = null;

  // escribe midiendo: si el texto no cabe a lo ancho, baja el cuerpo hasta que quepa. Nunca se sale.
  P.txt = (s, o = {}) => {
    let size = o.s || 48;
    const fam = o.b === false ? L.F.reg : L.F.bold;
    for (let k = 0; k < 40; k++) {
      C.save(); C.font = `${size}px ${fam}`; const an = C.measureText(s).width; C.restore();
      if (an <= P.an || size <= 14) break;
      size = Math.max(14, size * Math.min(.94, P.an / an));
    }
    const x = o.al === 'center' ? (x0 + x1) / 2 : o.al === 'right' ? x1 : x0;
    L.txt(s, x, o.y != null ? o.y : P.y, { ...o, s: size, al: o.al || 'left' });
    if (o.y == null) P.y += size * (o.lh || 1.28);
    return size;
  };
  // una línea en blanco, en unidades de cuerpo
  P.aire = (k = .5) => { P.y += 48 * k; };
  // Recorta cualquier dibujo libre (columnas, dona, balanza, calendario, fórmula) a la banda
  // `cuerpo`, NO al pizarrón entero. Ese cambio de una línea es el que resuelve de golpe los
  // cinco solapes de gráfica contra texto que JP cazó el 14 dic: una gráfica ya no puede subir
  // hasta donde vive el título, porque está recortada por debajo de él.
  P.dentro = (fn) => {
    const B = P.banda('cuerpo');
    C.save(); C.beginPath(); C.rect(B.x0 - 8, B.y0 - 6, B.an + 16, B.al + 12); C.clip();
    fn({ ...B, y: B.y0, caja: P.caja, tiza: P.tiza, escribe: P.escribe });
    C.restore();
    P.caja('grafica', B.x0, B.y0, B.an, B.al);
  };
  return P;
}

// ════════════════════════════════════════════════════════════════════════════════════════════════
// MUNDO · EL PARTIDO  (parque de día | calle de noche, en una sola toma)
// JP, 14 dic 2026: "en la escena de qué hacer y qué no… no me encanta. El ambiente siempre tiene
// que ver con lo que estamos explicando… tal vez lo que se me ocurre es que sea una misma toma,
// pero dividido a la mitad. En qué hacer está un mundo verde, bonito, parque, niños jugando. Y del
// otro lado de la pantalla… qué no hacer, y entonces se ve una ciudad de noche y lo están robando".
//
// La reja del medio cae EXACTAMENTE en x = 0, y la cámara de las escenas partidas es fija y
// frontal, así que la reja parte el cuadro por la mitad en pantalla y el lado derecho se puede
// oscurecer con el rótulo `noche()` sin que la línea baile de una escena a otra.
//
// Las dos mitades tienen que estar VIVAS las dos (regla 2 de JP): a la izquierda dos niños en los
// columpios, un perro y las hojas de los árboles; a la derecha el farol que parpadea, la bolsa de
// basura que rueda y el encapuchado que se mueve hacia quien lleva las manos arriba.
// ════════════════════════════════════════════════════════════════════════════════════════════════
export function partido(L) {
  const { THREE, mesh, rbox, clay2 } = L;
  const w = L.cineWorld({ bg: '#BFD9F2', bg2: '#8FBCE4', floor: '#4A453B', fog: [80, 280],
    hemi: 1.25, key: 3.4, keyPos: [-16, 20, 14], keyCol: '#FFF4E0',
    rim: 1.4, rimPos: [12, 10, -12], rimCol: '#CFE0FF', fill: .6, shadow: 28 });
  w.vig = .07;   // la viñeta apagaba la esquina de la ciudad: en la toma partida va casi a cero
  w.dof = false; w.maxblur = 0;
  w.pared = { material: { color: new THREE.Color('#BFD9F2') } };
  w.ZLINEA = 0;
  cieloVivo(L, w, { noche: false });

  // ───────────────────────────────────────────── EL LADO BUENO · el parque, de día
  const pasto = mesh(new THREE.PlaneGeometry(26, 34), clay2('#6E8C4A', .96, .4), false);
  pasto.rotation.x = -Math.PI / 2; pasto.position.set(-13.4, .02, -4); w.scene.add(pasto);
  // el camino de tierra que lo cruza
  const camino = mesh(new THREE.PlaneGeometry(4.2, 34), clay2('#A89070', .95, .3), false);
  camino.rotation.x = -Math.PI / 2; camino.position.set(-6.4, .04, -4); w.scene.add(camino);
  [-3.4, -9.4, -15.0, -20.0].forEach((x, i) => w.scene.add(L.tree(x, -9 - (i % 2) * 5, 1.5 + (i % 3) * .3)));

  // LOS COLUMPIOS, con dos niños de verdad columpiándose
  const col = new THREE.Group(); col.position.set(-7.4, 0, -3.0); w.scene.add(col);
  [-2.1, 2.1].forEach(dz => [-1, 1].forEach(sx => {
    const pata = rbox(.18, 4.2, .18, .05, clay2('#A8503A', .7));
    pata.position.set(sx * 1.5, 2.1, dz + sx * .0); pata.rotation.z = sx * .18; col.add(pata); }));
  [-2.1, 2.1].forEach(dz => { const trav = rbox(.2, .2, 4.4, .05, clay2('#A8503A', .7));
    trav.position.set(0, 4.1, dz); trav.rotation.x = Math.PI / 2; col.add(trav); });
  const viga = rbox(.22, .22, 5.0, .05, clay2('#8E4231', .7)); viga.position.set(0, 4.18, 0);
  viga.rotation.x = Math.PI / 2; col.add(viga);
  w.ninos = [];
  [-1.3, 1.3].forEach((dz, i) => {
    const br = new THREE.Group(); br.position.set(0, 4.1, dz); col.add(br);
    [-1, 1].forEach(sx => { const cu = mesh(new THREE.CylinderGeometry(.03, .03, 2.5, 6), clay2('#6E6858', .6));
      cu.position.set(sx * .3, -1.25, 0); br.add(cu); });
    const tabla = rbox(.8, .1, .5, .04, clay2('#C7A317', .6)); tabla.position.y = -2.5; br.add(tabla);
    const n = L.actor({ seed: 200 + i, size: .68, shirt: i ? '#4173D1' : '#BB6F58',
      pants: '#3F5E8C', hair: i ? '#2A1E16' : '#6E5434', hairStyle: i ? 'mop' : 'quiff', collar: 'crew' });
    n.position.set(0, -2.42, .02); br.add(n);
    w.ninos.push({ br, n, ph: i * 1.7 });
  });
  // la banca y quien lee en ella
  const banca = new THREE.Group(); banca.position.set(-5.2, 0, .2); w.scene.add(banca);
  const asi = rbox(2.8, .14, .8, .05, clay2('#8E6540', .8)); asi.position.y = .78; banca.add(asi);
  const res = rbox(2.8, .9, .14, .05, clay2('#8E6540', .8)); res.position.set(0, 1.3, -.36); banca.add(res);
  [-1.2, 1.2].forEach(sx => { const p2 = rbox(.14, .78, .7, .04, clay2('#6E5338', .8));
    p2.position.set(sx, .39, 0); banca.add(p2); });
  w.lector = L.actor({ seed: 77, shirt: '#5E6B3A', pants: '#4A4038', hair: '#4A3220', hairStyle: 'side', collar: 'polo' });
  // SENTADO SOBRE LA BANCA, NO DENTRO (JP, 20 dic 2026: "el personaje que está sentado ahí en un
  // banco, como que sus pies están traspasando también la banca... ponlo que parezca que sí está
  // sentado"). Medido: el asiento es un rbox de .14 de grueso con su centro en y .78, o sea que su
  // cara de arriba está en y .85, y va de z -.2 a z .6. Con la postura `sit` la cadera queda a
  // origen + .32 y los pies caen medio metro por delante de la cadera. A y .46 la cadera se hundía
  // 7 cm en la tabla, y a z -.1 los pies caían en z .39, que sigue siendo ENCIMA del asiento: por
  // eso las piernas lo atravesaban. A y .53 se apoya en la tabla y a z .30 los pies caen en z .79,
  // ya por delante del canto delantero.
  w.lector.position.set(-5.5, .53, .30); w.scene.add(w.lector);
  // el perro que corre por el pasto
  w.perro = new THREE.Group(); w.scene.add(w.perro);
  const cue = mesh(new THREE.CapsuleGeometry(.26, .5, 6, 10), clay2('#8E6540', .85));
  cue.rotation.z = Math.PI / 2; cue.position.y = .6; w.perro.add(cue);
  const cab = mesh(new THREE.SphereGeometry(.26, 12, 10), clay2('#8E6540', .85)); cab.position.set(.52, .76, 0); w.perro.add(cab);
  [[-.3, .22], [-.3, -.22], [.3, .22], [.3, -.22]].forEach(([x, z]) => {
    const pa = mesh(new THREE.CylinderGeometry(.08, .08, .6, 6), clay2('#6E5338', .8));
    pa.position.set(x, .3, z); w.perro.add(pa); });
  const rabo = mesh(new THREE.CylinderGeometry(.05, .05, .5, 6), clay2('#8E6540', .85));
  rabo.position.set(-.6, .82, 0); rabo.rotation.z = -.7; w.perro.add(rabo);

  // ───────────────────────────────────────────── LA REJA, justo en x = 0
  const reja = new THREE.Group(); w.scene.add(reja);
  const hierro = clay2('#262A2E', .45, .7);
  // SE CORTA EN z = +1.5 (14 dic 2026). Llegaba a z = 13 y la cámara de la toma partida está en
  // z = 18: el barrote más cercano le quedaba a 5 de distancia y tapaba el centro del cuadro con
  // una columna negra. Desde z = 1.5 el más cercano está a 16.5 y la reja se lee como reja.
  const Z0 = -13, Z1 = 1.5;
  for (let z = Z0; z <= Z1; z += .52) {
    const b = rbox(.09, 3.4, .09, .02, hierro); b.position.set(0, 1.7, z); reja.add(b);
    const pu = mesh(new THREE.ConeGeometry(.08, .26, 6), hierro); pu.position.set(0, 3.5, z); reja.add(pu);
  }
  [.55, 2.9].forEach(y => { const ri = rbox(.11, .11, Z1 - Z0, .02, hierro); ri.position.set(0, y, (Z0 + Z1) / 2);
    ri.rotation.x = Math.PI / 2; reja.add(ri); });
  for (let z = -12; z <= Z1; z += 4) { const po = rbox(.26, 4.0, .26, .04, clay2('#1E2024', .5));
    po.position.set(0, 2.0, z); reja.add(po); }

  // ───────────────────────────────────────────── EL LADO MALO · la calle, de noche
  const asfalto = mesh(new THREE.PlaneGeometry(26, 34), clay2('#5C616A', .96, .3), false);
  asfalto.rotation.x = -Math.PI / 2; asfalto.position.set(13.4, .02, -4); w.scene.add(asfalto);
  const banqueta = rbox(3.2, .34, 34, .04, clay2('#5A5E66', .9)); banqueta.position.set(2.2, .17, -4); w.scene.add(banqueta);
  // el muro del fondo, con su cortina metálica cerrada y su grafiti
  // EL MURO BAJA DE 9 A 4.4 (14 dic 2026). Con 9 de alto llenaba de negro la mitad derecha entera
  // del cuadro y no se veía que era una calle. Ahora asoma la ciudad por encima.
  const muro = rbox(24, 4.4, .6, .06, clay2('#6E6054', .95)); muro.position.set(14, 2.2, -11); w.scene.add(muro);
  // LA CIUDAD DE NOCHE, detrás del muro: 26 torres con sus ventanas encendidas. Todas del lado malo.
  for (let i = 0; i < 26; i++) {
    const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1, r2 = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1);
    const x = 3.4 + Math.abs(rx) * 25, zz = -17 - r2 * 16, an = 2.8 + r2 * 4.4, al = 7 + Math.abs(rx) * 19;
    const t2 = rbox(an, al, an * .8, .06, clay2(['#525A66', '#5E6775', '#48505C'][i % 3], .92));
    t2.position.set(x, al / 2, zz); t2.castShadow = false; w.scene.add(t2);
    const cols = Math.max(2, Math.round(an / 1.3)), fil = Math.max(3, Math.round(al / 2.1));
    for (let c = 0; c < cols; c++) for (let f = 0; f < fil; f++) {
      if (((c * 7 + f * 3 + i) % 8) === 0) continue;                    // una de cada ocho, apagada
      const vv = rbox(.56, .68, .06, .01, new THREE.MeshStandardMaterial({
        color: '#FFE2A0', emissive: ['#FFD98A', '#FFE9BE', '#CFE0FF'][(c + f + i) % 3], emissiveIntensity: 3.6 }));
      // a ras de la cara, no asomando: la torre llega a zz + an * .40 y el bloque de la ventana
      // mide .06 de grueso, así que centrado en .42 sobresalía todo su canto (JP: "las ventanas
      // como que se están saliendo de los edificios", escena del cajero).
      vv.position.set(x - an / 2 + .6 + c * (an - 1.2) / Math.max(1, cols - 1),
        1.2 + f * (al - 2) / fil, zz + an * .40 - .02);
      vv.castShadow = false; w.scene.add(vv);
    }
  }
  for (let i = 0; i < 3; i++) {
    const cort = rbox(4.6, 4.0, .16, .04, clay2('#86868E', .6));
    cort.position.set(5.6 + i * 6.4, 2.0, -10.6); w.scene.add(cort);
    for (let k = 0; k < 9; k++) { const ra = rbox(4.5, .1, .04, .01, clay2('#5A5A60', .5));
      ra.position.set(5.6 + i * 6.4, .3 + k * .44, -10.5); w.scene.add(ra); }
  }
  // EL FAROL que parpadea: la única luz de ese lado
  const farol = new THREE.Group(); farol.position.set(2.9, 0, -2.2); w.scene.add(farol);
  const mastil = rbox(.2, 7.2, .2, .04, clay2('#23282D', .5)); mastil.position.y = 3.6; farol.add(mastil);
  const brazo = rbox(1.6, .16, .16, .04, clay2('#23282D', .5)); brazo.position.set(.8, 7.1, 0); farol.add(brazo);
  const foco = mesh(new THREE.SphereGeometry(.34, 14, 10), new THREE.MeshStandardMaterial({
    color: '#FFF4DC', emissive: '#FFE9A8', emissiveIntensity: 2.2 }));
  foco.position.set(1.5, 6.9, 0); farol.add(foco); w.foco = foco;
  w.luzCalle = new THREE.PointLight('#FFE0A0', 60, 22, 1.8);
  w.luzCalle.position.set(4.4, 6.6, -2.2); w.scene.add(w.luzCalle);
  // el coche estacionado y la basura
  const coche = new THREE.Group(); coche.position.set(10.5, 0, 1.2); w.scene.add(coche);
  const cuerpoC = rbox(4.6, 1.4, 2.0, .3, clay2('#4A4A4E', .5, .3)); cuerpoC.position.y = 1.0; coche.add(cuerpoC);
  const techoC = rbox(2.4, 1.1, 1.8, .3, clay2('#3A3A3E', .5, .3)); techoC.position.set(-.3, 2.05, 0); coche.add(techoC);
  [-1.4, 1.4].forEach(sx => [-1, 1].forEach(sz => {
    const ru = mesh(new THREE.CylinderGeometry(.46, .46, .32, 12), clay2('#1A1C20', .7));
    ru.rotation.x = Math.PI / 2; ru.position.set(sx, .46, sz * 1.0); coche.add(ru); }));
  w.bolsas = [];
  [[7.4, -1.2], [8.3, -1.6], [12.6, -3.0]].forEach(([x, z], i) => {
    const b = mesh(new THREE.SphereGeometry(.45 + i * .07, 12, 9), clay2('#1E2024', .9));
    b.scale.set(1, .8, 1); b.position.set(x, .4, z); w.scene.add(b); w.bolsas.push(b);
  });
  // EL ASALTO, al fondo y en silueta: el encapuchado y quien lleva las manos arriba.
  // Sin pistola, a propósito: el susto se cuenta con la postura, no con un arma en pantalla.
  w.ladron = L.actor({ seed: 303, shirt: '#16181C', pants: '#16181C', shoes: '#16181C',
    hair: '#0E1013', hairStyle: 'bald', collar: 'hoodie', skin: '#2A2C30' });
  w.ladron.position.set(2.6, 0, -1.0); w.ladron.rotation.y = Math.PI / 2 - .22; w.scene.add(w.ladron);
  // una luz propia, baja y fría, para que las dos siluetas no se fundan con el muro
  const relleno = new THREE.PointLight('#AFC4E8', 30, 16, 1.4); relleno.position.set(5.0, 3.0, 4.0); w.scene.add(relleno);
  w.victima = L.actor({ seed: 304, shirt: '#D8D3BE', pants: '#6E6858', hair: '#2A1E16', hairStyle: 'short', collar: 'crew' });
  w.victima.position.set(4.9, 0, -1.0); w.victima.rotation.y = -Math.PI / 2 + .16; w.scene.add(w.victima);
  // y el farol los alumbra: sin esta luz las dos siluetas quedaban en negro sobre negro.
  const luzAsalto = new THREE.PointLight('#FFD79A', 90, 20, 1.6);
  luzAsalto.position.set(3.8, 5.2, -.2); w.scene.add(luzAsalto);

  // ───────────────────────────────────────────── EL PROTAGONISTA, del lado bueno
  w.per = L.actor({ ...L.JP }); w.per.name = 'protagonista';
  w.per.position.set(-2.8, 0, 1.4); w.per.rotation.y = .14; w.scene.add(w.per);
  w.__solidos = [w.per];

  // ───────────────────────────────────────────── LAS DOS MITADES, VIVAS
  w.vive = (t, q) => {
    w.cieloVive(t);
    // parque: los niños se columpian de verdad, cada uno a su ritmo
    w.ninos.forEach((N, i) => {
      // OSCILABAN EN EL EJE EQUIVOCADO. Los dos columpios cuelgan de una viga que corre en z, y
      // `rotation.x` los balanceaba A LO LARGO de esa viga, o sea el uno contra el otro: con 2.42 m
      // de cuerda y .62 rad cada niño se desplazaba ±1.40 m, y estando a 2.6 m se cruzaban. Es el
      // traspaso del 26% que el QC cantaba en las escenas 37 y 43. Un columpio real oscila
      // PERPENDICULAR a su viga, que aquí es la x, y así además el balanceo se ve de frente.
      N.br.rotation.z = Math.sin(t * 1.5 + N.ph) * .62;
      L.pose(N.n, { walk: null, sit: 1, bob: -.2, lid: Math.max(.12, L.blink(t, i + 5)),
        head: [-.12, 0, 0],
        armL: [.1, .05, 2.0], armR: [.1, .05, 2.0], smile: .9, brow: .3 });
    });
    L.pose(w.lector, { walk: null, sit: 1, bob: -.2, lid: Math.max(.16, L.blink(t, 9)),
      head: [.34, 0, 0], armL: [.9, .12, 1.5], armR: [.9, .12, 1.5], smile: .3 });
    // el perro corre de ida y vuelta por el camino
    const dp = (t * .55) % 2, ida = dp < 1, u = ida ? dp : 2 - dp;
    w.perro.position.set(-16 + u * 9.5, .02 + Math.abs(Math.sin(t * 6)) * .14, -5.5 + Math.sin(t * .8) * 1.6);
    w.perro.rotation.y = ida ? 0 : Math.PI;
    // calle: el farol parpadea (un parpadeo feo, de los que no se arreglan)
    const pq = Math.sin(t * 11) > -.72 && Math.sin(t * 2.3) > -.9 ? 1 : .5;
    w.foco.material.emissiveIntensity = 2.2 * pq; w.luzCalle.intensity = 60 * pq;
    // el asalto: el encapuchado avanza y la víctima tiene las manos arriba
    const av = .5 + Math.sin(t * .9) * .5;
    w.ladron.position.x = 2.6 + av * .5;
    // JP, 14 dic 2026 (minuto 4:16): "parece que está caminando, pero como que nada más está dando
    // pasos sin moverse". Literal: `walk: t * 1.6` le daba una zancada por segundo mientras avanzaba
    // medio metro en toda la escena. El paso sale ahora de la DISTANCIA, no del reloj, así que medio
    // metro es medio paso —un paso adelante hacia la víctima, que es lo que hace— y no una caminata.
    L.pose(w.ladron, { walk: (w.ladron.position.x - 2.6) * 4.0, amp: .22, lid: .3, smile: -.4, brow: -.4,
      armR: [1.5, .25, .5], armL: [.3, .1, .7], head: [0, .1, 0] });
    L.pose(w.victima, { walk: null, lid: .08, smile: -.9, brow: -.8,
      armR: [2.30, .10, .60], armL: [2.30, -.10, .60], head: [-.14, -.10, 0] });
    // la bolsa de basura que rueda con el aire
    w.bolsas.forEach((b, i) => { b.rotation.z = Math.sin(t * .7 + i) * .3; b.position.y = .4 + Math.abs(Math.sin(t * 1.3 + i)) * .05; });
  };
  return w;
}
