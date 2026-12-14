// Deja de pagar con débito — historia 3D vertical "Costa Diorama v2"
// Guion v4 aprobado por JP el 10 dic 2026: videos/2026-12-10-TARJETA-historia/guion.md
//
// MOTOR: "lo peor que puedes hacer" — acusa en el gancho y luego da el protocolo. De CONDUCTA
// (pagar el total cada mes), nunca de asignación.
//
// LA REGLA QUE ORDENA ESTE ARCHIVO (JP, 10 dic 2026): la narración y la imagen tienen que
// COINCIDIR, no solo coexistir. Cada escena está partida en trozos de frase y cada trozo tiene su
// gesto: "insertas" va donde la mano inserta, "deja de hacerlo" va donde la mano SACA la tarjeta.
// Por eso cada `update` abajo lleva las fracciones nombradas con el trozo de frase que las dispara.
//
// CUATRO MUNDOS, y el quinto REUSA el primero (JP: "tampoco lo que no te gaste tantos créditos"):
//   1 · tienda  — la caja de la tienda departamental   (escenas 1, 2, 11, 12)
//   2 · casa    — la mesa junto a la ventana            (escenas 3, 4, 5)
//   3 · calle   — los tres negocios                     (escenas 6, 7, 8)
//   4 · sala    — la sala del aeropuerto                (escenas 9, 10)
//
// UNA SOLA PALETA: la familia ARENA + AZUL de la casa. Lo que cambia es la LUZ, no el tono:
// tienda fría y baja → casa cálida de tarde → calle de mediodía → sala clara. El arco de luz va
// del error a los beneficios.
//
// DATOS (ver guion.md): Cetes 28 días 6.20% (Banxico, subasta 8 dic 2026) · $6,500 de saldo
// promedio → $403 al año · puntos al 1% sobre $8,000 al mes → 9,600 puntos ≈ $960. El 6.20% lleva
// fuente; el saldo promedio y el 1% van rotulados "ilustrativo".
// Visa: concierge y 10 accesos al año a la sala del AICM, verificado en visa.com.mx el 10 dic 2026.

const P = (lt, s) => lt / (s.t1 - s.t0);
const mix = (a, b, k) => a + (b - a) * k;
const cam = (w, pos, tgt) => { w.cam.position.set(...pos); w.cam.lookAt(...tgt); };
const ALTO_PERSONA = 2.85;
const TINTA = '#F2EEDF';
const ORO = '#E0B33C';
const ORO_OSC = '#8A6410';     // el oro sobre fondo claro
const VERDE_OSC = '#4C5A2C';   // el musgo sobre fondo claro
const AZUL_OSC = '#24405E';
const ROJO = '#C9603F';
const ROJO_VIVO = '#E8573C';   // el rojo de rótulo: el terracota se apagaba sobre fondo claro
const NEGRO_BORDE = '#0E1116';   // el contorno del acento: el mismo negro de los scrims   // el azul claro, para los fondos oscuros
const VERDE = '#7E8C54';
const MONTO = n => '$' + Math.round(n).toLocaleString('en-US');

// ---------------------------------------------------------------- encuadre
// La franja de arriba (49%) es del rótulo: nada de la maqueta entra ahí. `encuadra` recibe los
// límites de la acción y despeja la franja ella sola.
const TEXTO = .49;
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0, cxCam = null }) {
  const d = Math.max(((yTop - yBot) * aire) / (.536 * (1 - texto)), ancho / .3015);
  const yc = (yBot + yTop) / 2 + .536 * d * texto / 2;
  cam(w, [cxCam === null ? cx : cxCam, yc + tilt, cz + d], [cx, yc, cz]);
  return d;
}

// ---------------------------------------------------------------- piso de madera
// JP (10 dic 2026): "al piso, si se puede, ponle rayas negras o algo así para que parezca madera,
// literal". Un color plano no es madera: lo que se lee como madera son la JUNTA oscura entre
// duelas, las juntas verticales alternadas y la veta. Se dibuja una vez en un lienzo y se repite.
function madera(L, base, duela, junta, rep = 16) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'), h = 128;
  for (let i = 0; i < 4; i++) {
    const y = i * h;
    g.fillStyle = i % 2 ? duela : base; g.fillRect(0, y, 512, h);
    g.fillStyle = junta; g.fillRect(0, y + h - 4, 512, 4);                   // junta larga
    const off = i % 2 ? 128 : 0;
    for (let j = 0; j < 2; j++) g.fillRect(off + j * 256, y, 4, h);          // juntas cortas
    g.globalAlpha = .18; g.strokeStyle = junta; g.lineWidth = 1.6;
    for (let k = 0; k < 5; k++) {
      const yy = y + 14 + k * (h - 26) / 4;
      g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(170, yy + 5, 340, yy - 5, 512, yy + 3); g.stroke();
    }
    g.globalAlpha = 1;
  }
  const tex = new L.THREE.CanvasTexture(c); tex.colorSpace = L.THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = L.THREE.RepeatWrapping; tex.repeat.set(rep, rep); tex.anisotropy = 8;
  return tex;
}
function piso(L, w, base, duela, junta, rep, lado = 80) {
  const m = L.mesh(new L.THREE.PlaneGeometry(lado, lado),
    new L.THREE.MeshStandardMaterial({ map: madera(L, base, duela, junta, rep), roughness: .9 }));
  m.rotation.x = -Math.PI / 2; m.position.y = .014; m.receiveShadow = true; w.scene.add(m);
  return m;
}

// ---------------------------------------------------------------- pantalla viva
// Un lienzo que se REDIBUJA cada cuadro (contadores, saldos, gráficas que crecen). `canvasTex` del
// motor congela la textura; esto guarda el contexto y marca needsUpdate, que es lo que permite que
// el número del celular corra de verdad en vez de ser un rótulo fijo.
function viva(L, an, al, pw = 512, emi = 1.0) {
  const ph = Math.round(pw * al / an);
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const g = c.getContext('2d');
  const tex = new L.THREE.CanvasTexture(c); tex.colorSpace = L.THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new L.THREE.Mesh(new L.THREE.PlaneGeometry(an, al),
    new L.THREE.MeshStandardMaterial({ map: tex, emissive: '#FFFFFF', emissiveMap: tex, emissiveIntensity: emi, roughness: .65 }));
  m.userData.pinta = fn => { fn(g, pw, ph); tex.needsUpdate = true; };
  m.userData.wh = [pw, ph];
  return m;
}
// texto centrado dentro de una pantalla viva
function pinta(g, w, h, fondo, lineas) {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  lineas.forEach(([txt, fy, size, col, peso]) => {
    // el rótulo se achica hasta caber en el lienzo; nunca se acorta el texto
    let sz = Math.round(size);
    g.font = `${peso || 800} ${sz}px Unbounded`;
    while (sz > 10 && g.measureText(txt).width > w * .88) { sz -= 2; g.font = `${peso || 800} ${sz}px Unbounded`; }
    g.fillStyle = col;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h * fy);
  });
}

// ---------------------------------------------------------------- una tarjeta
// Las tarjetas dicen DÉBITO y CRÉDITO como TEXTO, nunca un logotipo real (regla de la casa).
function tarjeta(L, texto, col, ink) {
  const g = new L.THREE.Group();
  const cuerpo = L.rbox(.86, .55, .035, .05, L.clay2(col, .42, .4));
  g.add(cuerpo);
  const nombre = L.label3d(texto, .66, .17, { bg: null, ink, font: '800 150px Unbounded', pw: 1024, ls: 6 });
  nombre.position.set(0, -.14, .026); g.add(nombre);
  const chip = L.mesh(new L.THREE.BoxGeometry(.13, .1, .01), L.clay2(ORO, .35, .3));
  chip.position.set(-.26, .12, .024); g.add(chip);
  [0, 1, 2].forEach(i => { const b = L.mesh(new L.THREE.BoxGeometry(.3, .022, .008), L.clay2('#D8D2C0', .6));
    b.position.set(.06, .16 - i * .07, .022); g.add(b); });
  return g;
}

// ---------------------------------------------------------------- MUNDO 1 · la tienda
const worlds = {
  tienda(L) {
    const w = L.cineWorld({ bg: '#C9D4DC', bg2: '#E3E9EC', floor: '#6B5240', hemi: 1.08,
      key: 3.2, keyPos: [-7, 16, 11], keyCol: '#FFF8EC', rim: 2.3, rimPos: [10, 8, -12], rimCol: '#DCE6F2',
      fill: .78, fillCol: '#E2EAF2', fog: [38, 110], shadow: 24 });

    // --- EL VOLUMEN (JP, 10 dic 2026): la pared sube por encima del cuadro, hay techo con
    // luminarias y al fondo el pasillo CONTINÚA. Un mundo es un cuarto, no un telón.
    piso(L, w, '#6B4A2E', '#7A563A', '#2E1D12', 13);   // nogal oscuro, el de la tienda
    const pared = L.mesh(new L.THREE.BoxGeometry(13, 18, .5), L.clay2('#4E6B80', .92));
    pared.position.set(0, 9, -11); w.scene.add(pared);
    // la pared no es una plancha lisa: lleva pilastras verticales como las de tu referencia
    for (let i = -4; i <= 4; i++) {
      const pil = L.mesh(new L.THREE.BoxGeometry(.5, 18, .22), L.clay2('#5F8299', .9));
      pil.position.set(i * 1.55, 9, -10.72); w.scene.add(pil);
    }
    const cornisa = L.mesh(new L.THREE.BoxGeometry(13.4, .5, .55), L.clay2('#C9B089', .9));
    // zócalo, para que la pared toque el piso con una línea y no se funda con él
    const zocalo = L.mesh(new L.THREE.BoxGeometry(13.4, .34, .58), L.clay2('#C9B089', .85));
    zocalo.position.set(0, .17, -10.6); w.scene.add(zocalo);
    cornisa.position.set(0, 7.3, -10.6); w.scene.add(cornisa);
    // el pasillo sigue a los dos lados: pared más lejos y más clara = profundidad
    [-11.6, 11.6].forEach(x => {
      const f = L.mesh(new L.THREE.BoxGeometry(10.5, 18, .5), L.clay2('#67869C', .95));
      f.position.set(x, 9, -19); w.scene.add(f);
      // estantes iluminados de la sección de allá
      for (let i = 0; i < 3; i++) {
        const e = L.rbox(8.6, .22, 1.1, .05, L.clay2('#D9D2BE', .9));
        e.position.set(x, 1.5 + i * 1.5, -18.2); w.scene.add(e);
        for (let j = 0; j < 7; j++) {
          const c = ['#BB6F58', '#4173D1', '#7E8C54', '#C7A317', '#E8CDB0'][(i * 7 + j) % 5];
          const b = L.rbox(.55, .8, .5, .06, L.clay2(c, .95));
          b.position.set(x - 3.6 + j * 1.2, 2.0 + i * 1.5, -18.2); w.scene.add(b);
        }
      }
    });
    // paredes laterales, para que el cuarto cierre
    [-17, 17].forEach(x => {
      const m = L.mesh(new L.THREE.BoxGeometry(.5, 18, 30), L.clay2('#57748C', .95));
      m.position.set(x, 9, -5); w.scene.add(m);
    });
    // techo + luminarias empotradas en perspectiva
    const techo = L.mesh(new L.THREE.BoxGeometry(34, .5, 32),
      new L.THREE.MeshStandardMaterial({ color: '#F2F4F6', emissive: '#FFFFFF', emissiveIntensity: .16, roughness: .95 }));
    techo.position.set(0, 12.6, -5); w.scene.add(techo);
    for (let i = 0; i < 9; i++) for (const lx of [-8.5, 0, 8.5]) {
      const lu = L.mesh(new L.THREE.BoxGeometry(2.4, .12, .5),
        new L.THREE.MeshStandardMaterial({ color: '#FFFFFF', emissive: '#FFF6E2', emissiveIntensity: 2.6, roughness: .9 }));
      lu.position.set(lx, 12.3, -18 + i * 3.1); w.scene.add(lu);
    }
    // (el letrero de sección se quitó: caía justo detrás del rótulo, que manda en el 49% de arriba)
    w.tv = []; w.tvAviso = [];
    for (let i = 0; i < 6; i++) {
      const x = -3.5 + (i % 3) * 3.5, y = 4.5 - Math.floor(i / 3) * 2.1;
      // el marco es SÓLIDO y el lienzo va hundido dentro (JP: "los marcos se ven cortados").
      // Antes el borde medía 11 cm y a 28 de cámara el antialias se lo comía por tramos.
      // montadas sobre el muro, no pegadas a él: hundidas, el marco se leía como una mancha
      // negra detrás de cada pantalla (JP, 11 dic 2026).
      const marco = L.mesh(new L.THREE.BoxGeometry(3.18, 2.0, .26), L.clay2('#20262B', .55));
      marco.position.set(x, y, -10.40); w.scene.add(marco);
      const p = viva(L, 2.68, 1.5, 512, 1.15); p.position.set(x, y, -10.265); w.scene.add(p); w.tv.push(p);
    }

    // --- la pared ya no está vacía: un cartel de la tienda (marca inventada, nunca una real).
    // pw 1024: a 512 'TEMPORADA' pedía 714 px y se cortaba por los dos lados (JP, 11 dic 2026)
    {
      const mq = L.mesh(new L.THREE.BoxGeometry(2.5, 3.1, .2), L.clay2('#C9B089', .7));
      mq.position.set(-5.9, 3.3, -10.74); w.scene.add(mq);
      const car = L.label3d('CASA\nNORTE', 2.14, 2.74, { bg: '#2F4356', ink: '#E8CDB0', font: '800 128px Unbounded', pw: 1024 });
      car.position.set(-5.9, 3.3, -10.6); w.scene.add(car);
    }
    // --- la mesa de temporada: una pirámide de cajas de regalo APOYADA EN EL PISO, no un cuadro
    // colgado (JP, 11 dic 2026: "ponlo como un estante de los que están en el piso, como pirámide")
    {
      const px = 5.9, pz = -8.9;
      const tarima = L.rbox(3.4, .5, 2.4, .06, L.clay2('#8E6540', .8));
      tarima.position.set(px, .25, pz); w.scene.add(tarima);
      const NIV = [[.5, 3, 1.5], [1.1, 2, 1.0], [1.68, 1, .55]];   // [altura de la capa, cuántas, ancho]
      const COL = ['#BB6F58', '#7E8C54', '#2F5CB4', '#C7A317', '#8C5A86'];
      NIV.forEach(([y, n, an], l) => {
        for (let i = 0; i < n; i++) {
          const c = L.rbox(an, .52, an * .8, .05, L.clay2(COL[(l * 3 + i) % 5], .9));
          const cx = px + (i - (n - 1) / 2) * (an + .14);
          c.position.set(cx, y + .26, pz); w.scene.add(c);
          // el listón, en cruz, por fuera de la caja para que no la traspase
          const lz = L.rbox(an * .14, .54, an * .82, .02, L.clay2('#E8CDB0', .6));
          lz.position.set(cx, y + .26, pz); w.scene.add(lz);
          const lx = L.rbox(an * 1.02, .54, an * .12, .02, L.clay2('#E8CDB0', .6));
          lx.position.set(cx, y + .26, pz); w.scene.add(lx);
        }
      });
      // el letrero va sobre un caballete MACIZO detrás de la pirámide: colgado en el aire se
      // leía como un recorte flotando y el marco se veía a medias (JP, 11 dic 2026)
      // sin letrero: en los dos encuadres donde sale, el borde del cuadro lo cortaba.
      // La pirámide de regalos ya dice "temporada de regalos" sola (JP, 11 dic 2026).
    }

    // --- dos perchas de ropa (media distancia izquierda)
    w.ropa = [];
    [[-4.9, -7.4], [-5.4, -4.6], [3.1, -3.9]].forEach(([x, z]) => {
      const poste = L.mesh(new L.THREE.CylinderGeometry(.07, .07, 2.4, 10), L.clay2('#9AA3AA', .5));
      poste.position.set(x, 1.2, z); w.scene.add(poste);
      const barra = L.mesh(new L.THREE.CylinderGeometry(.055, .055, 3.1, 10), L.clay2('#9AA3AA', .5));
      barra.rotation.x = Math.PI / 2; barra.position.set(x, 2.3, z); w.scene.add(barra);
      const cols = ['#BB6F58', '#4173D1', '#7E8C54', '#C7A317', '#E8CDB0', '#2F5CB4'];
      for (let i = 0; i < 9; i++) {
        const pr = L.rbox(.5, 1.05, .14, .06, L.clay2(cols[i % 6], .95));
        pr.position.set(x, 1.62, z - 1.4 + i * .33); w.scene.add(pr); w.ropa.push(pr);
      }
    });

    // --- mesa de cajas de regalo envueltas (temporada)
    const mesaR = L.rbox(3.2, .16, 1.8, .05, L.clay2('#C9B089', .9));
    mesaR.position.set(4.7, .92, -3.4); w.scene.add(mesaR);
    [[-.26, .95], [.3, .96], [.92, .95], [-.95, .96]].forEach(([px, py], i) => {
      const pata = L.mesh(new L.THREE.CylinderGeometry(.06, .06, .92, 8), L.clay2('#8C7A5E', .7));
      pata.position.set(4.7 + px * 2.6, .46, -3.4 + (i % 2 ? .62 : -.62)); w.scene.add(pata);
    });
    [['#BB6F58', '#E8CDB0', -1.0, .55], ['#4173D1', '#C7A317', -.1, .7], ['#7E8C54', '#E8E3D2', .95, .48]]
      .forEach(([cc, lazo, dx, lado], i) => {
        const caja = L.rbox(lado, lado * .8, lado, .05, L.clay2(cc, .95));
        caja.position.set(4.7 + dx, 1.0 + lado * .4, -3.4 + (i - 1) * .25); w.scene.add(caja);
        const cinta = L.rbox(lado * 1.02, lado * .82, lado * .16, .03, L.clay2(lazo, .9));
        cinta.position.copy(caja.position); w.scene.add(cinta);
        const moño = L.mesh(new L.THREE.TorusGeometry(lado * .17, lado * .055, 8, 14), L.clay2(lazo, .9));
        moño.rotation.x = Math.PI / 2; moño.position.set(caja.position.x, caja.position.y + lado * .42, caja.position.z);
        w.scene.add(moño);
      });

    // --- letreros de precio colgando del techo
    w.letreros = [];
    [[-8.6, -6.2], [8.2, -7.4], [10.4, -4.6]].forEach(([x, z], i) => {
      const hilo = L.mesh(new L.THREE.CylinderGeometry(.012, .012, 1.5, 6), L.clay2('#8C949A', .7), false);
      hilo.position.set(x, 5.6, z); w.scene.add(hilo);
      const l = L.label3d(['OFERTA', '-20%', 'NUEVO'][i], 1.5, .62, { bg: '#E8E3D2', ink: '#20282E', font: '800 190px Unbounded', pw: 1024 });
      l.position.set(x, 4.6, z); w.scene.add(l); w.letreros.push(l);
    });

    // --- pasillo con cajas apiladas (fondo derecha)
    for (let i = 0; i < 14; i++) {
      const r = L.rng(30 + i), b = L.rbox(.9, .7, .9, .05, L.clay2(i % 3 ? '#C2A882' : '#AE9870', .95));
      b.position.set(7.4 + (i % 2) * 1.1, .35 + Math.floor(i / 4) * .72, -8.4 + Math.floor(i % 4) * 1.1);
      w.scene.add(b);
    }

    // --- el mostrador, la terminal y la banda (primer plano)
    const most = L.rbox(5.4, 1.06, 1.9, .07, L.clay2('#D9D2BE', .9));
    most.position.set(.6, .53, 1.6); w.scene.add(most);
    // LA BANDA VOLABA FUERA DEL TABLERO (JP, 14 dic 2026, sobre el largo de tarjetas, que importa
    // esta tienda): "de donde se cae el producto, como el barandal negro, por así decirlo, como que
    // está salido de la mesa; hazlo de tal forma que la medida quede hasta la mesa". Medido: el
    // tablero va de x -2.1 a 3.3 y la banda iba de -2.5 a 0.7, o sea 40 cm de voladizo en el aire
    // por el canto IZQUIERDO, que es justo por donde rueda y cae la lata. Al ser casi negra sobre
    // el mostrador crema, el voladizo cantaba. Ahora se deriva del tablero y no se sale.
    const MOST = { x0: .6 - 5.4 / 2, x1: .6 + 5.4 / 2, z: 1.6, fondo: 1.9 };   // -2.1 … 3.3
    const bIzq = MOST.x0 + .12, bDer = .7;
    const banda = L.mesh(new L.THREE.BoxGeometry(bDer - bIzq, .05, 1.1), L.clay2('#3B4349', .7));
    banda.position.set((bIzq + bDer) / 2, 1.09, 1.6); w.scene.add(banda);
    w.banda = banda;
    // la terminal: cuerpo inclinado, pantallita y ranura
    // La terminal también asomaba: su cuerpo de 1.0 x 1.3 girado 20 grados deja una huella de 1.56
    // en z, así que centrada en 1.9 llegaba a 2.68 y el tablero acaba en 2.55. Retranqueada a 1.74.
    const term = new L.THREE.Group(); term.position.set(2.1, 1.06, 1.74); term.rotation.y = -.35; w.scene.add(term);
    const cuerpo = L.rbox(1.0, .2, 1.3, .06, L.clay2('#303840', .55)); cuerpo.position.y = .1; term.add(cuerpo);
    // el alza sube y la pantalla va de FRENTE, no tumbada (JP, 10 dic 2026)
    const alza = L.rbox(1.0, .8, .2, .05, L.clay2('#394149', .55));
    alza.position.set(0, .52, -.58); alza.rotation.x = -.16; term.add(alza);
    w.termPant = viva(L, .84, .52, 512, 1.25);
    w.termPant.position.set(0, .55, -.47); w.termPant.rotation.x = -.16; term.add(w.termPant);
    // TECLADO NUMÉRICO (JP, 10 dic 2026: "todavía faltan los números… 1, 2, 3… asterisco, gato").
    // Va DELANTE de la pantalla y DETRÁS de la ranura: así la tarjeta que baja nunca lo tapa, que
    // es lo que pasaba antes (el teclado existía y la mano se le ponía encima).
    // El teclado va en una CUÑA inclinada hacia la cámara, como una terminal de verdad: plano
    // sobre la mesa y visto desde 17° de altura, los números se achataban hasta desaparecer.
    const tecGrp = new L.THREE.Group(); tecGrp.position.set(0, .30, .08); tecGrp.rotation.x = .34; term.add(tecGrp);
    const cuña = L.rbox(1.76, .07, .94, .03, L.clay2('#394149', .5)); cuña.position.set(.18, -.03, 0); tecGrp.add(cuña);
    const TEC = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']];
    TEC.forEach((fila, r) => fila.forEach((num, c) => {
      // la tecla ES el rótulo: una sola pieza. Con una base debajo, el número quedaba a 3 mm de
      // la tapa y el z-buffer se lo comía: por eso el teclado salía liso.
      const tecla = L.label3d(num, .22, .17, { bg: '#E8E3D2', ink: '#1B2228', font: '900 118px Unbounded', pw: 256 });
      tecla.rotation.x = -Math.PI / 2;
      tecla.position.set(-.26 + c * .26, .035, -.38 + r * .19); tecGrp.add(tecla);
    }));
    // las dos teclas de color, en su columna
    [['✓', '#4E7A3A', -.2], ['C', '#8A4232', .08]].forEach(([num, col, dz]) => {
      const tecla = L.label3d(num, .22, .22, { bg: col, ink: '#F6F2E4', font: '900 128px Unbounded', pw: 256 });
      tecla.rotation.x = -Math.PI / 2; tecla.position.set(.62, .035, dz); tecGrp.add(tecla);
    });
    const ranura = L.mesh(new L.THREE.BoxGeometry(.4, .035, .06), L.clay2('#15191D', .4));
    ranura.position.set(0, .2, .56); term.add(ranura);
    w.term = term;

    // --- las dos tarjetas, en la mano
    w.mano = new L.THREE.Group(); w.scene.add(w.mano);
    w.tDeb = tarjeta(L, 'DÉBITO', '#43566B', '#EDF2F6');
    // DORADA (JP, 11 dic 2026): mismo molde exacto que la de débito —las dos salen de `tarjeta()`—
    // y solo cambia el color. El plateado se perdía contra el piso claro de la tienda.
    w.tCre = tarjeta(L, 'CRÉDITO', '#C9A227', '#2A2114');
    [w.tDeb, w.tCre].forEach(c => { c.rotation.x = -.62; w.mano.add(c); });
    w.mano.position.set(1.91, 1.62, 2.55);

    // --- el sello "pagar el total cada mes"
    // Ni sello ni 0%: la escena de "paga el total cada mes" se quitó entera (JP, 11 dic 2026).
    // El gancho no puede gastarse explicando cómo se usa la tarjeta; dice qué pierdes y arranca.

    // --- la tache y la palomita (dos barras cada una, sobre el mostrador)
    // el sello de aprobado/rechazado: una INSIGNIA, no dos palos sueltos. La cruz y la palomita
    // viven DENTRO de su placa (JP, 10 dic 2026: "la palomita se sale del rectángulo") y son
    // chicas, porque el cierre es un primer plano y aquí cualquier barra larga cruza la cara.
    const marca = (col, fondo, angs) => {
      const g = new L.THREE.Group();
      const placa = L.rbox(.92, .92, .12, .22, L.clay2(fondo, .55)); g.add(placa);
      const aro = L.rbox(1.04, 1.04, .07, .26, L.clay2(col, .5, .25)); aro.position.z = -.04; g.add(aro);
      angs.forEach(([a, lx, ox, oy]) => { const b = L.rbox(lx, .15, .1, .05, L.clay2('#F6F2E4', .4, .18));
        b.rotation.z = a; b.position.set(ox, oy, .09); g.add(b); });
      return g;
    };
    w.tache = marca(ROJO, '#8C3A24', [[.78, .62, 0, 0], [-.78, .62, 0, 0]]);
        // la palomita es UN trazo: los dos brazos nacen en el mismo vértice (-.08,-.20) y se solapan
    // ahí, en vez de ser dos palos sueltos con un hueco en medio (JP, 10 dic 2026)
    w.palo = marca(VERDE, '#3E5230', [[2.356, .33, -.19, -.09], [.873, .68, .13, .05]]);
    [w.tache, w.palo].forEach(g => { g.position.set(2.5, 2.3, 2.66); g.visible = false; w.scene.add(g); });

    // --- la gente: el comprador, la cajera y tres que pasan
    w.per = L.actor({ shirt: '#2F5CB4', pants: '#3A4450', shoes: '#E8E3D2', hair: '#2A1C14', hairStyle: 'short', collar: 'tee', seed: 7 });
    w.per.position.set(1.3, 0, 3.1); w.scene.add(w.per);
    w.caja = L.actor({ shirt: '#7E8C54', pants: '#39414A', shoes: '#2A2A2A', hair: '#C9A227', hairStyle: 'mop', collar: 'crew', trim: '#5F6B40', seed: 23 });
    w.caja.position.set(.2, 0, .2); w.caja.rotation.y = Math.PI; w.scene.add(w.caja);
    w.extras = [
      L.actor({ shirt: '#BB6F58', pants: '#2F3842', shoes: '#D8D2C0', hair: '#3B2A1E', hairStyle: 'mop', seed: 41 }),
      L.actor({ shirt: '#C7A317', pants: '#44505C', shoes: '#E8E3D2', hair: '#17110C', hairStyle: 'short', seed: 52 }),
      L.actor({ shirt: '#E8CDB0', pants: '#3A4450', shoes: '#2A2A2A', hair: '#2A1C14', hairStyle: 'side', seed: 63 }),
    ];
    w.extras.forEach(a => w.scene.add(a));
    // el carrito del primero
    w.carrito = new L.THREE.Group();
    const cesta = L.rbox(.95, .62, .66, .06, L.clay2('#9AA3AA', .6)); cesta.position.y = .66; w.carrito.add(cesta);
    [[-.38, .26], [.38, .26], [-.38, -.26], [.38, -.26]].forEach(([x, z]) => {
      const r = L.mesh(new L.THREE.CylinderGeometry(.11, .11, .07, 12), L.clay2('#2A2F34', .5));
      r.rotation.z = Math.PI / 2; r.position.set(x, .11, z); w.carrito.add(r); });
    const asa = L.mesh(new L.THREE.CylinderGeometry(.03, .03, .9, 8), L.clay2('#9AA3AA', .6));
    asa.rotation.z = Math.PI / 2; asa.position.set(0, 1.02, .34); w.carrito.add(asa);
    w.scene.add(w.carrito);
    // la bolsa del segundo
    w.bolsa = L.rbox(.42, .5, .22, .05, L.clay2('#C2A882', .95)); w.scene.add(w.bolsa);

    // ---------- API: cada escena declara el estado COMPLETO de lo que le importa
    // las seis pantallas: 0 = contenido de tienda · 1 = el aviso del domingo
    w.pantallas = (modo, t, k = 1) => {
      w.tv.forEach((p, i) => {
        // una pantalla nunca se apaga (JP, 10 dic 2026): baja de brillo, pero sigue encendida
        p.visible = true; p.material.emissiveIntensity = Math.max(.55, 1.15 * k);
        p.userData.pinta((g, W2, H2) => {
          if (modo === 1) {
            pinta(g, W2, H2, '#16222C', [['ESTE DOMINGO', .24, H2 * .13, ORO],
              ['CÓMO ELEGIR', .52, H2 * .17, TINTA], ['TU TARJETA', .76, H2 * .17, TINTA]]);
          } else {
            // seis láminas distintas que rotan y van desfasadas pantalla por pantalla (JP, 10 dic):
            // "que no estén estáticas, que aparezcan diferentes imágenes… 50%, promoción, oferta"
            const LAM = [
              ['50%', 'DE DESCUENTO', '#C9603F', '#FFF1E2'],
              ['2x1', 'EN SELECCIÓN', '#2F5CB4', '#E7EFFA'],
              ['OFERTA', 'SOLO HOY', '#7E8C54', '#F1F4E6'],
              ['TEMPORADA', 'NUEVA COLECCIÓN', '#C7A317', '#2A2112'],
              ['-30%', 'SEGUNDA PRENDA', '#43566B', '#E8EFF4'],
              ['MSI', 'HASTA 12 MESES', '#8A5B3C', '#FBEEE0'],
            ];
            const f = Math.floor(t * .55 + i * .77) % 6, [t1, t2, fondo, tinta] = LAM[f];
            pinta(g, W2, H2, fondo, [[t1, .38, H2 * .3, tinta], [t2, .72, H2 * .11, tinta, 600]]);
            // una barra de color abajo, para que la lámina no sea solo texto
            g.fillStyle = tinta; g.globalAlpha = .22; g.fillRect(0, H2 * .86, W2, H2 * .14); g.globalAlpha = 1;
          }
        });
      });
    };
    // la pantallita de la terminal
    w.terminal = (estado, monto) => {
      w.termPant.userData.pinta((g, W2, H2) => {
        if (estado === 'espera') pinta(g, W2, H2, '#101A22', [['INSERTE', .5, H2 * .3, '#7FA8C4']]);
        else if (estado === 'cobra') pinta(g, W2, H2, '#2A1715', [['-' + MONTO(monto), .5, H2 * .34, '#E5886B']]);
        else pinta(g, W2, H2, '#13201A', [['APROBADO', .5, H2 * .26, '#9DBE7A']]);
      });
    };
    // la tarjeta que se inserta: k 0 = en la mano arriba · 1 = metida en la ranura
    w.inserta = (cual, k, sale = 0) => {
      w.tDeb.visible = cual === 'deb'; w.tCre.visible = cual === 'cre';
      const kk = Math.max(k - sale, 0);
      w.mano.position.set(mix(2.92, 1.91, kk), mix(2.16, 1.34, kk), mix(3.15, 2.43, kk));
      w.mano.rotation.z = mix(-.12, 0, kk);
      // ALINEADA CON LA RANURA (JP, 11 dic 2026). La ranura es horizontal y la terminal está
      // girada -.35 en Y: la tarjeta toma ese mismo giro y se endereza (-.08 ≈ de canto)
      // conforme baja. Antes entraba tumbada 35° fuera de eje y se encajaba de lado.
      w.mano.rotation.y = mix(0, -.35, kk);
      [w.tDeb, w.tCre].forEach(c => { c.rotation.x = mix(-.62, -.08, kk); });
    };
    w.marca = (kT, kP) => {
      w.tache.visible = kT > .01; w.palo.visible = kP > .01;
      w.tache.scale.setScalar(Math.max(.001, kT) * .66); w.palo.scale.setScalar(Math.max(.001, kP) * .66);
      w.tache.rotation.z = (1 - kT) * .5; w.palo.rotation.z = (1 - kP) * -.4;
    };
    w.estampa = () => {};   // quedó sin uso al quitarse el sello y el 0%
    // NADIE PASA POR DETRÁS DEL MOSTRADOR (JP, 10 dic 2026). No se acomoda a ojo: el mostrador
    // fija una línea y la geometría la respeta. Detrás solo cabe la cajera; el comprador y TODOS
    // los que cruzan van delante. Mostrador en z 1.6, fondo 1.9 → su cara frontal está en 2.55.
    const Z_MOSTRADOR = 1.6, FONDO_MOSTRADOR = 1.9;
    w.zCliente = Z_MOSTRADOR + FONDO_MOSTRADOR / 2 + .6;   // 3.15 · de aquí para acá, todo el mundo
    // y los que SOLO pasan van aún más al frente, para no encimarse con quien está pagando
    w.zCajera = Z_MOSTRADOR - FONDO_MOSTRADOR / 2 - .45;   // 0.20 · solo ella
    // Saca de cuadro a los que pasan Y lo que llevan. La bolsa es un objeto suelto que mueve
    // `mueve`: al parquear solo a la persona, la bolsa seguía cruzando sola (JP, 11 dic 2026).
    w.despeja = () => {
      w.extras[0].position.x = -12.5; w.carrito.position.x = -13.3;
      w.extras[1].position.x = 13.5; w.bolsa.position.x = 13.0;
      w.extras[2].position.x = -7.4;
    };
    w.mueve = (t, q) => {
      const a = w.extras[0], b = w.extras[1], c = w.extras[2];
      // Los dos que cruzan daban un brinco al cerrar su ciclo —9 m el del carrito, 27 m el de la
      // bolsa— y el QC los cazó en el largo del 20 dic ("el que pasa" 25.6 m). Ahora van y vuelven,
      // que en una tienda es además lo natural: se entra, se recorre el pasillo y se regresa.
      // El carril se queda a la IZQUIERDA del tercero, que está plantado en x −3.9: con centro −7
      // y radio 4.5 llegaba a −2.5 y se le echaba encima. De −11.6 a −4.4 deja medio metro largo.
      const VA = L.vaiven(t, { centro: -8, radio: 3.6, periodo: 14, fase: .13 });
      const xa = VA.x;                               // carril izquierdo
      a.position.set(xa, 0, w.zCliente + 3.4); a.rotation.y = VA.giro;
      L.pose(a, { walk: VA.quieto ? null : VA.paso, amp: .5, lid: Math.max(.12, L.blink(q, 1)), head: [0, -.2, 0], smile: .3 });
      w.carrito.position.set(xa - .75, 0, w.zCliente + 3.4); w.carrito.rotation.y = Math.PI / 2;
      // el de la bolsa entra por la izquierda DESDE EL CUADRO 1 y pasa más al frente (JP, 10 dic)
      // 4.2 dejaba solo 80 cm con el carril del carrito (3.4) y el QC los pilló compartiendo el
      // 25% del cuerpo cuando coincidían en x. A 5.4 hay dos metros entre los dos.
      const Z_BOLSA = w.zCliente + 5.4;
      const VB = L.vaiven(t, { radio: 13.5, periodo: 31, fase: .58 });
      const xb = VB.x;
      b.position.set(xb, 0, Z_BOLSA); b.rotation.y = VB.giro;
      L.pose(b, { walk: VB.quieto ? null : VB.paso, amp: .58, lid: Math.max(.12, L.blink(q, 2)), head: [0, -.16, 0], armR: [.22, .15, .9, 1], smile: .25 });
      w.bolsa.position.set(xb - .52, .62, Z_BOLSA);
      c.position.set(-3.9, 0, w.zCliente + 1.4); c.rotation.y = Math.PI - .5;
      L.pose(c, { walk: null, lid: Math.max(.12, L.blink(q, 3)), head: [.06, .3, 0], armL: [.15, .1, .5], bob: Math.sin(t * 1.7) * .02, smile: .25 });
      w.ropa.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.6 + i * .5) * .045; });
      w.letreros.forEach((l, i) => { l.rotation.z = Math.sin(t * 1.1 + i) * .05; });
      w.banda.position.x = -.9;
    };
    w.cajera = (t, q) => {
      // JP (10 dic 2026): "no sé hacia dónde está viendo… está dando la espalda". Estaba en
      // rotation.y = π, o sea de espaldas. Ahora mira al cliente: él está en (1.3, 3.1) y ella
      // en (0.2, 0.2), así que el ángulo sale de la resta, no del ojo.
      w.caja.rotation.y = Math.atan2(1.3 - .2, 3.1 - .2);
      L.pose(w.caja, { walk: null, lid: Math.max(.14, L.blink(q, 5)), head: [.18, -.12, 0],
        armR: [.5 + Math.sin(t * 5.2) * .18, .2, .9], armL: [.42 + Math.sin(t * 5.2 + 1) * .16, -.18, .8],
        bob: Math.sin(t * 2.1) * .02, smile: .4 });
    };
    return w;
  },

  // ---------------------------------------------------------------- MUNDO 2 · la mesa de su casa
  casa(L) {
    const w = L.cineWorld({ bg: '#E7DEC6', bg2: '#F2EBD8', floor: '#9C7549', hemi: .92,
      key: 3.4, keyPos: [-10, 11, 8], keyCol: '#FFEFD2', rim: 2.4, rimPos: [9, 8, -9], rimCol: '#FFE2BC',
      fill: .62, fillCol: '#CFE0F2', fog: [34, 92], shadow: 18 });

    // --- EL DEPARTAMENTO FRENTE AL MAR (JP, 10 dic 2026: "ponle un ventanal, que se vea el mar
    // de fondo, el cielo, y que se vea el mar moviéndose o unos botes").
    // El cuarto CIERRA: ventanal de piso a techo, muro a la derecha, techo con su lámpara.
    const ALTO_CUARTO = 9.6, Z_FONDO = -6.2;
    // el ventanal: un lienzo vivo con cielo, nubes, mar y botes que se mueven
    const vent = viva(L, 10.4, 8.4, 1024, .62);
    vent.position.set(-2.8, 4.3, Z_FONDO); w.scene.add(vent); w.vent = vent;
    // el marco de madera del ventanal: arriba, abajo y a los dos lados (JP, 11 dic 2026)
    [[-2.8, 8.62, 10.9, .42], [-2.8, .18, 10.9, .36]].forEach(([x, y, an, al]) => {
      const m = L.mesh(new L.THREE.BoxGeometry(an, al, .34), L.clay2('#8E6540', .72));
      m.position.set(x, y, Z_FONDO + .12); w.scene.add(m);
    });
    [-8.3, 2.7].forEach(x => {
      const m = L.mesh(new L.THREE.BoxGeometry(.34, 8.7, .34), L.clay2('#8E6540', .72));
      m.position.set(x, 4.3, Z_FONDO + .12); w.scene.add(m);
    });
    // los parteluces del ventanal, por delante del vidrio
    [-8, -5.4, -2.8, -.2, 2.4].forEach(x => {
      const b = L.mesh(new L.THREE.BoxGeometry(.16, 8.6, .14), L.clay2('#E6E0CE', .7));
      b.position.set(x, 4.3, Z_FONDO + .12); w.scene.add(b);
    });
    [1.1, 6.6].forEach(y => {
      const b = L.mesh(new L.THREE.BoxGeometry(10.6, .14, .14), L.clay2('#E6E0CE', .7));
      b.position.set(-2.8, y, Z_FONDO + .12); w.scene.add(b);
    });
    // muro a la derecha, cortinas a la izquierda, paredes laterales y techo
    const muroD = L.mesh(new L.THREE.BoxGeometry(8.0, ALTO_CUARTO, .4), L.clay2('#E4DAC2', .95));
    muroD.position.set(6.6, ALTO_CUARTO / 2, Z_FONDO); w.scene.add(muroD);
    const cort = L.mesh(new L.THREE.BoxGeometry(1.5, 8.6, .3), L.clay2('#D9CFB6', .96));
    cort.position.set(-8.6, 4.3, Z_FONDO + .3); w.scene.add(cort);
    [-9.4, 9.2].forEach(x => {
      const m = L.mesh(new L.THREE.BoxGeometry(.4, ALTO_CUARTO, 14), L.clay2('#DED3B8', .96));
      m.position.set(x, ALTO_CUARTO / 2, -1); w.scene.add(m);
    });
    const techoC = L.mesh(new L.THREE.BoxGeometry(19, .4, 15), L.clay2('#F0EADA', .96));
    techoC.position.set(0, ALTO_CUARTO, -1); w.scene.add(techoC);
    // lámpara colgante sobre la mesa
    const cable = L.mesh(new L.THREE.CylinderGeometry(.02, .02, 2.6, 6), L.clay2('#8C8470', .7), false);
    cable.position.set(0, 8.4, -1.2); w.scene.add(cable);
    const pantL = L.mesh(new L.THREE.ConeGeometry(.78, .62, 18, 1, true), L.clay2('#C9B089', .6));
    pantL.position.set(0, 6.9, -1.2); w.scene.add(pantL);
    const foco = L.mesh(new L.THREE.SphereGeometry(.17, 12, 10),
      new L.THREE.MeshStandardMaterial({ color: '#FFF4DC', emissive: '#FFEBC4', emissiveIntensity: 2.4, roughness: .9 }));
    foco.position.set(0, 6.72, -1.2); w.scene.add(foco);
    const luzV = new L.THREE.PointLight('#FFE6BE', 22, 20); luzV.position.set(-2.4, 4.4, -2.6); w.scene.add(luzV);
    w.luzV = luzV;
    // --- EL CICLO DE LA TARJETA (la referencia que mandó JP el 10 dic 2026). Va en un pizarrón
    // ALTO —el cuadro que estaba encima se quitó para dejarle el muro entero—, porque el diagrama
    // necesita tres bloques en vertical y en 3 unidades de alto se encimaban unos con otros.
    w.ciclo = viva(L, 3.9, 5.0, 1024, .5);
    // El muro de la derecha arranca en x 2.6, justo donde acaba el ventanal (2.4). El pizarrón vive
    // ENTERO sobre el muro, con pared a los dos lados y sin montarse en el vidrio (JP, 11 dic).
    w.ciclo.position.set(4.90, 4.0, Z_FONDO + .30); w.scene.add(w.ciclo);
    const marcoD = L.mesh(new L.THREE.BoxGeometry(4.24, 5.34, .1), L.clay2('#8E6540', .7));
    marcoD.position.set(4.90, 4.0, Z_FONDO + .18); w.scene.add(marcoD);

    // --- la mesa
    // mesa de centro (antes era de comedor y le llegaba al pecho estando sentado)
    const mesa = L.rbox(5.2, .18, 2.3, .05, L.clay2('#A8794E', .72));
    mesa.position.set(-1.4, .66, -1.5); w.scene.add(mesa);
    [[-3.6, -2.1], [.8, -2.1], [-3.6, -.9], [.8, -.9]].forEach(([x, z]) => {
      const p = L.mesh(new L.THREE.CylinderGeometry(.09, .09, .66, 10), L.clay2('#8E6540', .78));
      p.position.set(x, .33, z); w.scene.add(p); });
    // --- el sofá (él va SENTADO, no de pie) y el tapete
    const Z_SOFA = -3.5, Y_COJIN = 1.02;
    const base = L.rbox(3.4, .5, 1.5, .12, L.clay2('#D8CFBC', .95));
    base.position.set(-1.4, .72, Z_SOFA); w.scene.add(base);
    const cojin = L.rbox(3.1, .34, 1.3, .14, L.clay2('#E4DCCB', .97));
    cojin.position.set(-1.4, Y_COJIN, Z_SOFA); w.scene.add(cojin);
    const respaldo = L.rbox(3.4, 1.35, .42, .14, L.clay2('#D8CFBC', .95));
    respaldo.position.set(-1.4, 1.48, Z_SOFA - .54); w.scene.add(respaldo);
    [-3.0, .2].forEach(x => {
      const br = L.rbox(.42, .95, 1.5, .14, L.clay2('#D0C6B2', .95));
      br.position.set(x, 1.1, Z_SOFA); w.scene.add(br);
    });
    [[-2.4, '#BB6F58'], [-.35, '#7E8C54']].forEach(([x, c]) => {
      const al = L.rbox(.62, .6, .2, .12, L.clay2(c, .96));
      al.position.set(x, 1.4, Z_SOFA - .3); al.rotation.z = x < -1.4 ? .18 : -.18; w.scene.add(al);
    });
    w.yCojin = Y_COJIN + .17;
    const tapete = L.rbox(5.4, .04, 3.0, .02, L.clay2('#C9BFA6', .98));
    tapete.position.set(-1.4, .03, -1.9); w.scene.add(tapete);
    // la planta, junto al ventanal
    const maceta = L.mesh(new L.THREE.CylinderGeometry(.42, .32, .6, 14), L.clay2('#BB6F58', .9));
    maceta.position.set(-7.2, .3, -4.2); w.scene.add(maceta);
    for (let i = 0; i < 5; i++) { const h = L.mesh(new L.THREE.SphereGeometry(.42 - i * .05, 14, 10), L.clay2(VERDE, .95));
      h.position.set(-7.2 + Math.sin(i * 2.1) * .3, .8 + i * .3, -4.2 + Math.cos(i * 2.1) * .25); w.scene.add(h); }

    // (la bolsa de la compra se quitó: el chocolate la traspasaba y no se entendía qué era — JP, 11 dic 2026)

    // --- la taza con humo
    const taza = L.mesh(new L.THREE.CylinderGeometry(.26, .2, .34, 18), L.clay2('#F2EEDF', .5));
    taza.position.set(1.00, .93, -.70); w.scene.add(taza); w.taza = taza;
    const oreja = L.mesh(new L.THREE.TorusGeometry(.13, .035, 8, 16), L.clay2('#F2EEDF', .5), false);
    oreja.position.set(1.28, .94, -.70); oreja.rotation.y = Math.PI / 2; w.scene.add(oreja); w.orejaT = oreja;
    w.humo = L.puffs(9, .22, .12, 17, '#F6F2E6');
    w.humo.position.set(1.00, 1.33, -.70); w.scene.add(w.humo);

    // --- el estado de cuenta
    const edo = L.label3d('ESTADO DE CUENTA', 1.5, .95, { bg: '#F4F1E6', ink: '#6B6552', font: '700 86px Unbounded', pw: 512 });
    edo.rotation.x = -Math.PI / 2; edo.position.set(-1.3, .77, -1.9); edo.rotation.z = -.22; w.scene.add(edo);

    // --- el celular, de pie contra la bolsa (la pantalla mira a cámara)
    w.cel = new L.THREE.Group(); w.cel.position.set(-.05, .76, -1.3); w.cel.rotation.x = -.26;
    w.cel.scale.setScalar(.52); w.scene.add(w.cel);
    const car = L.rbox(1.12, 2.2, .08, .1, L.clay2('#20262C', .5)); car.position.y = 1.1; w.cel.add(car);
    w.pant = viva(L, 1.0, 2.0, 384, 1.15); w.pant.position.set(0, 1.1, .05); w.cel.add(w.pant);

    // --- la línea del tiempo sobre la mesa, con sus 12 marcas
    w.linea = new L.THREE.Group(); w.linea.position.set(-2.30, .77, -2.20); w.scene.add(w.linea);
    const riel = L.mesh(new L.THREE.BoxGeometry(1, .07, .11), L.clay2('#6B6552', .8), false);
    riel.position.set(.5, 0, 0); w.linea.add(riel); w.riel = riel;
    w.marcas = [];
    for (let i = 0; i < 12; i++) {
      const m = L.mesh(new L.THREE.BoxGeometry(.035, .02, .22), L.clay2(ORO, .5));
      w.linea.add(m); w.marcas.push(m);
    }

    // --- la barra de chocolate: 12 cuadros que se van
    w.choco = new L.THREE.Group(); w.choco.position.set(-3.35, .79, -1.30); w.scene.add(w.choco);
    const papel = L.rbox(3.1, .07, .95, .03, L.clay2('#4A3220', .8)); papel.position.set(1.35, -.03, 0); w.choco.add(papel);
    w.cuadros = [];
    for (let i = 0; i < 12; i++) {
      const g = new L.THREE.Group();
      const c = L.rbox(.46, .13, .4, .03, L.clay2('#6B4426', .62));
      g.add(c);
      const n = L.label3d(String(i + 1), .3, .3, { bg: null, ink: '#E8CDB0', font: '900 128px Unbounded', pw: 256 });
      n.rotation.x = -Math.PI / 2; n.position.y = .105; g.add(n);   // a .07 el z-buffer se comía el número
      g.position.set(.28 + (i % 6) * .51, .04, (i < 6 ? -.22 : .22));
      w.choco.add(g); w.cuadros.push(g);
    }

    // --- el personaje, sentado al fondo de la mesa
    w.per = L.actor({ shirt: '#2F5CB4', pants: '#3A4450', shoes: '#E8E3D2', hair: '#2A1C14', hairStyle: 'short', collar: 'tee', seed: 7 });
    w.per.position.set(0, 0, -3.1); w.scene.add(w.per);
    // sentado de verdad: la cadera se hunde en el cojín, no flota encima
    w.sienta = () => { w.per.position.set(-1.5, w.yCojin - .55, -2.92); w.per.rotation.y = .06; };

    // ---------- API
    // EL MAR, VIVO: cielo con nubes que corren, horizonte, olas que avanzan y dos botes que
    // se desplazan despacio. Es lo que pidió JP y es lo que da profundidad al cuarto.
    w.ventana = (k, t = 0) => {
      w.vent.userData.pinta((g, W2, H2) => {
        const HOR = H2 * .54;
        const cielo = g.createLinearGradient(0, 0, 0, HOR);
        cielo.addColorStop(0, '#5E9BC9'); cielo.addColorStop(.7, '#A8CFE4'); cielo.addColorStop(1, '#DCEAF0');
        g.fillStyle = cielo; g.fillRect(0, 0, W2, HOR);
        // el sol
        g.fillStyle = 'rgba(255,245,214,.95)';
        g.beginPath(); g.arc(W2 * .74, HOR * .3, H2 * .055, 0, 7); g.fill();
        // nubes que corren
        g.fillStyle = 'rgba(255,255,255,.88)';
        for (let i = 0; i < 5; i++) {
          const cx = ((t * 2.4 + i * 260) % (W2 + 300)) - 150, cy = HOR * (.18 + (i % 3) * .17), r = H2 * (.028 + (i % 2) * .012);
          for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(cx + j * r * 1.15, cy - (j === 1 || j === 2 ? r * .45 : 0), r, 0, 7); g.fill(); }
        }
        // el mar
        const mar = g.createLinearGradient(0, HOR, 0, H2);
        mar.addColorStop(0, '#3E7FA8'); mar.addColorStop(1, '#1F4C6B');
        g.fillStyle = mar; g.fillRect(0, HOR, W2, H2 - HOR);
        // olas que avanzan hacia la orilla
        g.strokeStyle = 'rgba(226,240,246,.55)';
        for (let i = 0; i < 14; i++) {
          const u = ((t * .018 + i / 14) % 1), y = HOR + (H2 - HOR) * u * u;
          g.lineWidth = 2 + u * 4; g.beginPath();
          for (let x = 0; x <= W2; x += 26) g.lineTo(x, y + Math.sin(x * .013 + t * .42 + i) * (1.4 + u * 3));
          g.stroke();
        }
        // dos botes, uno de ida y otro de vuelta
        const bote = (bx, by, esc, col) => {
          const bob = Math.sin(bx * .013 + t * .42) * esc * .085;   // la MISMA fase que la ola: el bote la sigue
          g.fillStyle = col;
          g.beginPath(); g.moveTo(bx - esc, by + bob); g.lineTo(bx + esc, by + bob);
          g.lineTo(bx + esc * .62, by + esc * .42 + bob); g.lineTo(bx - esc * .62, by + esc * .42 + bob); g.closePath(); g.fill();
          g.fillStyle = '#F4F1E6';
          g.beginPath(); g.moveTo(bx, by + bob); g.lineTo(bx, by - esc * 1.5 + bob); g.lineTo(bx + esc * .95, by + bob); g.closePath(); g.fill();
        };
        bote(((t * 3.2 + 200) % (W2 + 240)) - 120, HOR + (H2 - HOR) * .16, H2 * .022, '#28506B');
        bote(W2 - (((t * 2.2 + 620) % (W2 + 240)) - 120), HOR + (H2 - HOR) * .33, H2 * .033, '#7A3F2E');
      });
      w.vent.material.emissiveIntensity = mix(.5, .82, k); w.luzV.intensity = mix(14, 26, k);
    };
    // EL DIAGRAMA DEL CICLO, que aparece por partes (la referencia de JP del 10 dic 2026):
    // k    → crece la barra del PERIODO DE COMPRAS y cae la FECHA DE CORTE
    // kPago → crece la barra del PERIODO DE PAGO hasta la FECHA LÍMITE DE PAGO
    w.calendario = (k, kPago) => {
      w.ciclo.userData.pinta((g, W2, H2) => {
        // Regla que sale de esta vuelta (JP, 10 dic 2026): el CUADRO se dibuja a la medida del
        // TEXTO, nunca al revés, y ningún rótulo vive dentro de una barra que crece: va encima.
        const cabe = (txt, size, ancho, peso = 800) => {
          let sz = Math.round(size); g.font = `${peso} ${sz}px Unbounded`;
          while (sz > 9 && g.measureText(txt).width > ancho) { sz -= 2; g.font = `${peso} ${sz}px Unbounded`; }
          return sz;
        };
        g.fillStyle = '#16293D'; g.fillRect(0, 0, W2, H2);
        const x0 = W2 * .08, x1 = W2 * .92, an = x1 - x0, hB = H2 * .052;
        // título
        g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.textBaseline = 'middle';
        cabe('CICLO DE TU TARJETA', H2 * .058, an);
        g.fillText('CICLO DE TU TARJETA', x0, H2 * .075);
        g.strokeStyle = '#3C5C7E'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(x0, H2 * .115); g.lineTo(x1, H2 * .115); g.stroke();

        // un bloque = rótulo arriba · riel · barra que crece · días a la derecha
        const bloque = (y, etiqueta, dias, kk, col, tinta) => {
          const vis = L.clamp(kk * 3);
          g.fillStyle = '#243E57'; g.beginPath(); g.roundRect(x0, y, an, hB, hB * .5); g.fill();
          g.globalAlpha = vis;
          g.fillStyle = tinta; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
          cabe(etiqueta, H2 * .046, an * .62);
          g.fillText(etiqueta, x0, y - H2 * .022);
          g.textAlign = 'right'; g.globalAlpha = vis * L.clamp(kk * 2 - .8);
          cabe(dias, H2 * .046, an * .34, 800);
          g.fillText(dias, x1, y - H2 * .022);
          g.globalAlpha = vis;
          g.fillStyle = '#243E57'; g.beginPath(); g.roundRect(x0, y, an, hB, hB * .5); g.fill();
          g.fillStyle = col; g.beginPath();
          g.roundRect(x0, y, Math.max(hB, an * L.clamp(kk)), hB, hB * .5); g.fill();
          g.globalAlpha = 1;
          return y + hB;
        };
        // 1 · periodo de compras → fecha de corte
        const fin1 = bloque(H2 * .22, 'PERIODO DE COMPRAS', '30 días', k, '#9B8CF0', '#FFFFFF');
        if (k > .72) {
          const ap = L.clamp((k - .72) / .28);
          g.globalAlpha = ap; g.fillStyle = '#C4BAFF';
          g.textAlign = 'right'; g.textBaseline = 'top';
          cabe('↓ FECHA DE CORTE', H2 * .042, an * .5);
          g.fillText('↓ FECHA DE CORTE', x1, fin1 + H2 * .018); g.globalAlpha = 1;
        }
        // 2 · periodo de pago → fecha límite
        const fin2 = bloque(H2 * .46, 'PERIODO DE PAGO', 'hasta 20 días', kPago, '#E0A53C', '#FFFFFF');
        if (kPago > .72) {
          const ap = L.clamp((kPago - .72) / .28);
          g.globalAlpha = ap; g.fillStyle = '#F0C86E';
          g.textAlign = 'right'; g.textBaseline = 'top';
          cabe('↓ FECHA LÍMITE DE PAGO', H2 * .042, an * .56);
          g.fillText('↓ FECHA LÍMITE DE PAGO', x1, fin2 + H2 * .018); g.globalAlpha = 1;
        }
        // 3 · el total, que es lo que el espectador se lleva
        const kt = L.clamp(Math.min(k, kPago) * 1.4);
        if (kt > .02) {
          g.globalAlpha = kt;
          const yT = H2 * .67;
          g.fillStyle = '#1F8A4C'; g.beginPath(); g.roundRect(x0, yT, an, H2 * .19, H2 * .03); g.fill();
          g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
          cabe('HASTA 50 DÍAS', H2 * .085, an * .9);
          g.fillText('HASTA 50 DÍAS', W2 / 2, yT + H2 * .07);
          g.fillStyle = '#D8F0E0';
          cabe('sin pagar intereses', H2 * .046, an * .9, 600);
          g.fillText('sin pagar intereses', W2 / 2, yT + H2 * .145);
          g.globalAlpha = 1;
        }
        // el pie: el calendario exacto es de cada banco
        g.fillStyle = '#8FA8BE'; g.textAlign = 'left'; g.textBaseline = 'bottom';
        cabe('Según tu banco', H2 * .04, an, 600);
        g.fillText('Según tu banco', x0, H2 * .96);
      });
      w.ciclo.material.emissiveIntensity = mix(.28, .55, Math.max(k, kPago));
    };
    // la pantalla del celular: 'saldo' (el número que NO baja) o 'rendimiento' (la línea que sube)
    w.celular = (modo, valor, k) => {
      w.pant.userData.pinta((g, W2, H2) => {
        pinta(g, W2, H2, '#121B22', []);
        if (modo === 'saldo') {
          pinta(g, W2, H2, '#121B22', [['TU SALDO', .12, H2 * .045, '#7FA8C4', 600],
            [MONTO(valor), .22, H2 * .075, TINTA], ['intacto', .3, H2 * .04, '#9DBE7A', 600]]);
          g.strokeStyle = '#2A3B49'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(W2 * .1, H2 * .42); g.lineTo(W2 * .9, H2 * .42); g.stroke();
          for (let i = 0; i < 4; i++) { g.fillStyle = '#1C2A35';
            g.fillRect(W2 * .1, H2 * (.5 + i * .11), W2 * .8, H2 * .07); }
        } else {
          // "Bonos del gobierno" y no "Cetes" a secas (JP, 11 dic 2026): el público es de toda
          // Latinoamérica y fuera de México la palabra no dice nada. El nombre mexicano va al lado.
          pinta(g, W2, H2, '#121B22', [['BONOS DEL GOBIERNO', .075, H2 * .035, '#7FA8C4', 600],
            ['(CETES) · 28 DÍAS', .125, H2 * .03, '#5E7C92', 600],
            ['6.20%', .205, H2 * .07, ORO]]);
          // la línea que sube de verdad, trazada hasta k
          g.strokeStyle = '#9DBE7A'; g.lineWidth = 7; g.beginPath();
          const x0 = W2 * .12, x1 = W2 * .88, y0 = H2 * .74, y1 = H2 * .42;
          for (let i = 0; i <= 40; i++) { const u = i / 40; if (u > k) break;
            const x = mix(x0, x1, u), y = mix(y0, y1, u * u * .55 + u * .45);
            i === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
          g.stroke();
          g.strokeStyle = '#2A3B49'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.stroke();
          pinta(g, W2, H2, 'rgba(0,0,0,0)', [[MONTO(valor), .86, H2 * .085, '#9DBE7A']]);
        }
      });
      w.pant.material.emissiveIntensity = 1.15 * k;
    };
    // la línea del tiempo se ESTIRA de un mes a doce
    // LA LIGA EN LAS MANOS (JP, 11 dic 2026): sobre la mesa no se veía estirarse. Aquí la sostiene
    // a la altura del pecho y la abre con los brazos: el estirón ES la imagen de "se estira a 12".
    w.estiraLiga = (k, alto = 2.16) => {
      const largo = mix(.34, 1.05, k);          // lo que de verdad abarcan sus brazos, sin pasarse
      w.riel.scale.x = largo; w.riel.position.x = largo / 2;
      w.marcas.forEach((m, i) => {
        const vis = k > .22 && i < Math.round(mix(1, 12, L.seg(k, .22, 1)));
        m.visible = vis; m.position.set(.07 + i * (largo - .14) / 11, .05, 0);
      });
      w.linea.visible = true;
      w.linea.position.set(-1.44 - largo / 2, alto, -2.18);   // a la altura de las manos
    };
    w.plazo = (k) => {
      const largo = mix(.5, 6.0, k);
      w.riel.scale.x = largo; w.riel.position.x = largo / 2;
      w.marcas.forEach((m, i) => {
        const vis = k > .25 && i < Math.round(mix(1, 12, L.seg(k, .25, 1)));
        m.visible = vis; m.position.set(.2 + i * (largo - .4) / 11, .02, 0);
      });
      w.linea.visible = k > .01;
    };
    // los cuadros de chocolate se van, uno por mes
    // el chocolate se levanta de la mesa y mira a cámara: acostado, los 12 números no se leen
    w.choMira = (k) => {
      w.choco.rotation.x = k * 1.18;      // +x gira la cara de arriba HACIA la cámara
      w.choco.position.set(-3.35, .79 + k * .50, -1.30 + k * .42);  // se ADELANTA: atrás traspasaba el celular
    };
    w.chocolate = (k, idos) => {
      w.choco.visible = k > .01;
      w.choco.scale.setScalar(Math.max(.001, L.back(k)));
      // No se evaporan: se despegan, suben hacia la boca y se encogen hasta nada. Lo que queda es
      // el hueco sobre el papel, que ES el mordisco (JP, 11 dic 2026).
      w.cuadros.forEach((g, i) => {
        const va = L.clamp(idos - i);
        g.visible = va < .995;
        g.position.set(.28 + (i % 6) * .51, .04 + va * .46, (i < 6 ? -.22 : .22) + va * .30);
        g.rotation.z = va * .45; g.rotation.x = va * .28;
        g.scale.setScalar(Math.max(.001, 1 - va * va));
      });
    };
    w.vapor = (t) => { w.humo.userData.update ? w.humo.userData.update((Math.sin(t * .7) + 1) / 2) : 0;
      w.humo.children.forEach((p, i) => { p.position.y = ((t * .35 + i * .14) % 1) * .9; p.scale.setScalar(.5 + ((t * .35 + i * .14) % 1) * .9); }); };
    return w;
  },

  // ---------------------------------------------------------------- MUNDO 3 · la calle
  calle(L) {
    const w = L.cineWorld({ bg: '#E3E0C4', bg2: '#F0EEDC', floor: '#C9C4A6', hemi: .8,
      key: 3.3, keyPos: [-8, 18, 10], keyCol: '#FFF6E2', rim: 2.1, rimPos: [11, 9, -11], rimCol: '#FFE9C6',
      fill: .5, fillCol: '#CFE0F2', fog: [40, 110], shadow: 26 });

    // --- EL CIELO (JP, 10 dic 2026: "si estás en el exterior se tiene que ver el cielo azul,
    // nubes, edificios en el fondo, el sol"). Un telón vivo detrás de todo.
    const cielo = viva(L, 76, 30, 1024, .66);
    cielo.position.set(0, 12, -26); w.scene.add(cielo); w.cielo = cielo;
    // edificios al fondo, escalonados
    for (let i = 0; i < 11; i++) {
      const r = L.rng(90 + i), alt = 4.2 + ((i * 37) % 11) * .92, an = 2.6 + ((i * 53) % 5) * .5;
      const ed = L.rbox(an, alt, 3, .06, L.clay2(['#B9C3CB', '#C7CBC2', '#AFB8C0'][i % 3], .95));
      ed.position.set(-20 + i * 4.1, alt / 2, -19 - (i % 3) * 2.5); w.scene.add(ed);
      for (let j = 0; j < 10; j++) {
        const VID = [['#8FA7B8', '#C9DCEA'], ['#A8B89A', '#D6E6C4'], ['#B8A89A', '#EADCC9'], ['#9AA8C0', '#CBD6EA']][(i * 5 + j * 3) % 4];
        const vt = L.mesh(new L.THREE.BoxGeometry(.5, .6, .04),
          new L.THREE.MeshStandardMaterial({ color: VID[0], emissive: VID[1], emissiveIntensity: (i + j) % 3 ? .18 : .5, roughness: .9 }));
        vt.position.set(-20 + i * 4.1 - .9 + (j % 3) * .9, 1.2 + Math.floor(j / 3) * 1.25, -19 - (i % 3) * 2.5 + 1.53);
        if (vt.position.y < alt - .6) w.scene.add(vt);
      }
    }
    // --- el prado: del pie de los edificios hasta los locales (JP, 11 dic 2026)
    const prado = L.rbox(80, .18, 16, .02, L.clay2('#6E8C4A', .98));
    prado.position.set(0, .09, -11.6); w.scene.add(prado);
    // --- el asfalto con sus rayas blancas, y la banqueta encima
    const asfalto = L.rbox(76, .22, 11, .02, L.clay2('#55585C', .97));
    asfalto.position.set(0, .11, 7.4); w.scene.add(asfalto);
    for (let i = 0; i < 20; i++) {
      const ry = L.rbox(2.2, .04, .3, .02, L.clay2('#E6E3D8', .9));
      ry.position.set(-36 + i * 3.8, .23, 7.4); w.scene.add(ry);
    }
    const banq = L.rbox(76, .3, 4.4, .04, L.clay2('#A7A9A4', .95));
    banq.position.set(0, .15, 1.2); w.scene.add(banq);
    const bordillo = L.rbox(76, .42, .3, .03, L.clay2('#8F918C', .9));
    bordillo.position.set(0, .21, 3.35); w.scene.add(bordillo);

    // --- la placa con el nombre de la calle (JP, 10 dic 2026)
    const posteP = L.mesh(new L.THREE.CylinderGeometry(.07, .07, 3.4, 8), L.clay2('#8C949A', .7));
    posteP.position.set(-6.2, 1.7, 2.9); w.scene.add(posteP);
    const placa = L.label3d('AV. DEL FARO', 2.3, .46, { bg: '#2F5CB4', ink: '#F2EEDF', font: '800 150px Unbounded', pw: 2048, ls: 3 });
    placa.position.set(-6.2, 3.4, 3.06);   // por delante del poste: a 2.9 el tubo la partía w.scene.add(placa);

    // --- los tres locales, en fila al fondo
    const LOC = [
      { x: -8.4, col: '#A8402C', fach: '#E7D9C4', nom: 'DESPENSA' },
      { x: 0, col: '#2E6B3A', fach: '#DCE2D2', nom: 'GASOLINA' },
      { x: 8.4, col: '#C7A317', fach: '#E6DCC2', nom: 'CAFÉ' },
    ];
    w.locales = [];
    LOC.forEach(({ x, col, fach, nom }, i) => {
      const cuerpo = L.rbox(6.6, 4.4, 3.2, .08, L.clay2(fach, .95));
      cuerpo.position.set(x, 2.2, -3.4); w.scene.add(cuerpo);
      const toldo = L.rbox(6.8, .22, 1.5, .05, L.clay2(col, .85));
      toldo.position.set(x, 3.3, -1.6); w.scene.add(toldo);
      const rot = L.label3d(nom, 4.4, .9, { bg: '#1E262C', ink: TINTA, font: '800 200px Unbounded', pw: 2048, ls: 4 });
      rot.position.set(x, 4.05, -1.62); w.scene.add(rot);
      const puerta = L.rbox(1.7, 2.5, .12, .04, L.clay2('#36414A', .7));
      puerta.position.set(x, 1.4, -1.85); w.scene.add(puerta);
      w.locales.push({ x, col });
    });
    // cajas de fruta del primero
    for (let i = 0; i < 6; i++) {
      const c = L.rbox(.9, .5, .7, .04, L.clay2('#A8794E', .9));
      c.position.set(-10.6 + (i % 3) * .98, .55 + Math.floor(i / 3) * .52, -1.1); w.scene.add(c);
      for (let j = 0; j < 4; j++) { const f = L.mesh(new L.THREE.SphereGeometry(.14, 12, 9), L.clay2(i % 2 ? '#C7A317' : '#BB6F58', .8));
        f.position.set(-10.6 + (i % 3) * .98 - .25 + (j % 2) * .5, .85 + Math.floor(i / 3) * .52, -1.1 - .15 + Math.floor(j / 2) * .3); w.scene.add(f); }
    }
    // la bomba de gasolina del segundo
    const bomba = new L.THREE.Group(); bomba.position.set(2.5, 0, -.5); w.scene.add(bomba);
    const bcuerpo = L.rbox(1.1, 2.3, .8, .06, L.clay2('#A8402C', .7)); bcuerpo.position.y = 1.15; bomba.add(bcuerpo);
    const bpant = viva(L, .78, .5, 256, .7); bpant.position.set(0, 1.75, .42); bomba.add(bpant); w.bpant = bpant;
    const bmang = L.mesh(new L.THREE.CylinderGeometry(.07, .07, .7, 10), L.clay2('#2E3640', .6));
    bmang.position.set(.62, 1.2, .2); bmang.rotation.z = .4; bomba.add(bmang);
    // Sin techo ni columnas: una de las columnas caía en (0, -1.8), que es justo la línea por la
    // que el personaje entra a la gasolinera, y la atravesaba (JP, 11 dic 2026).
    // mesitas y sombrilla del tercero
    w.sombrilla = new L.THREE.Group(); w.sombrilla.position.set(15.5, 0, .2); w.scene.add(w.sombrilla);
    const past = L.mesh(new L.THREE.CylinderGeometry(.04, .04, 3.6, 8), L.clay2('#8E6540', .8)); past.position.y = 1.80; w.sombrilla.add(past);
    const copa = L.mesh(new L.THREE.ConeGeometry(1.5, .6, 16), L.clay2('#BB6F58', .9)); copa.position.y = 3.5; w.sombrilla.add(copa);
    [[7.6, 1.1], [10.3, 1.1]].forEach(([x, z]) => {
      const t = L.mesh(new L.THREE.CylinderGeometry(.5, .5, .08, 16), L.clay2('#F2EEDF', .6)); t.position.set(x, .95, z); w.scene.add(t);
      const p = L.mesh(new L.THREE.CylinderGeometry(.07, .07, .9, 8), L.clay2('#9AA3AA', .6)); p.position.set(x, .5, z); w.scene.add(p);
    });
    // postes, árbol y bicicletas
    [[-5.5, 2.6], [-2.4, 2.6]].forEach(([x, z]) => {
      const p = L.mesh(new L.THREE.CylinderGeometry(.1, .13, 5.2, 10), L.clay2('#8C949A', .7)); p.position.set(x, 2.6, z); w.scene.add(p);
      const l = L.mesh(new L.THREE.SphereGeometry(.3, 14, 10), L.emit('#FFF0C8', .5)); l.position.set(x, 5.3, z); w.scene.add(l);
    });
    w.scene.add(L.tree(-14.5, 2.2, 1.5));
    [[-3.1, 3.1], [3.4, 3.1]].forEach(([x, z]) => {
      [[-.3, 0], [.3, 0]].forEach(([dx]) => { const r = L.mesh(new L.THREE.TorusGeometry(.3, .05, 8, 18), L.clay2('#2E3640', .6));
        r.position.set(x + dx, .45, z); w.scene.add(r); });
      const cu = L.mesh(new L.THREE.BoxGeometry(.6, .05, .05), L.clay2('#BB6F58', .6)); cu.position.set(x, .62, z); w.scene.add(cu);
    });

    // --- el personaje y su celular en la mano
    w.per = L.actor({ shirt: '#2F5CB4', pants: '#3A4450', shoes: '#E8E3D2', hair: '#2A1C14', hairStyle: 'short', collar: 'tee', seed: 7 });
    w.scene.add(w.per);
    w.cel = new L.THREE.Group(); w.scene.add(w.cel);
    const car = L.rbox(.62, 1.22, .06, .07, L.clay2('#20262C', .5)); car.position.y = 0; w.cel.add(car);
    w.pant = viva(L, .56, 1.12, 384, 1.2); w.pant.position.set(0, 0, .04); w.cel.add(w.pant);

    // --- las tres compras que carga
    const bolsaC = new L.THREE.Group();
    bolsaC.add(L.rbox(.5, .62, .3, .05, L.clay2('#C2A882', .95)));
    const asaB = L.mesh(new L.THREE.TorusGeometry(.17, .028, 8, 16, Math.PI), L.clay2('#8E6540', .8), false);
    asaB.position.y = .30; bolsaC.add(asaB);                       // la agarradera: sin ella parecía una caja
    [['#C7A317', -.12], ['#BB6F58', .12]].forEach(([c, dx]) => {   // asoma la compra: naranjas y manzanas
      const f = L.mesh(new L.THREE.SphereGeometry(.095, 12, 9), L.clay2(c, .85));
      f.position.set(dx, .33, 0); bolsaC.add(f); });
    const bidon = new L.THREE.Group();
    bidon.add(L.rbox(.34, .46, .24, .05, L.clay2('#A8402C', .7)));
    const bocaB = L.mesh(new L.THREE.CylinderGeometry(.05, .05, .11, 8), L.clay2('#2F3842', .6));
    bocaB.position.set(.11, .28, 0); bidon.add(bocaB);
    const asaG = L.mesh(new L.THREE.TorusGeometry(.1, .022, 8, 14, Math.PI), L.clay2('#2F3842', .6), false);
    asaG.position.set(-.07, .24, 0); bidon.add(asaG);
    w.compras = [
      bolsaC,    // la bolsa de la despensa, con asa y fruta asomando
      bidon,     // el bidón que saca de la gasolinera
      L.mesh(new L.THREE.CylinderGeometry(.14, .11, .32, 14), L.clay2('#F2EEDF', .5)), // el vaso de café
    ];
    w.compras.forEach(c => { c.visible = false; w.scene.add(c); });

    w.tarj = tarjeta(L, 'CRÉDITO', '#2F5CB4', '#F6EFD8');
    w.tarj.visible = false; w.scene.add(w.tarj);

    // --- las tres tarjetas del catálogo de recompensas (avión, camiseta, boleto)
    w.premios = [];
    const avion = new L.THREE.Group();
    const fus = L.mesh(new L.THREE.CapsuleGeometry(.1, .62, 6, 12), L.clay2('#F2EEDF', .5)); fus.rotation.z = Math.PI / 2; avion.add(fus);
    const ala = L.rbox(.22, .04, .9, .02, L.clay2('#4173D1', .6)); avion.add(ala);
    const colaV = L.rbox(.16, .3, .04, .02, L.clay2('#4173D1', .6)); colaV.position.set(-.38, .15, 0); avion.add(colaV);
    const cami = new L.THREE.Group();
    const tor = L.rbox(.5, .52, .08, .06, L.clay2('#BB6F58', .9)); cami.add(tor);
    [[-.33, .16], [.33, .16]].forEach(([x, y]) => { const m = L.rbox(.22, .16, .08, .04, L.clay2('#BB6F58', .9)); m.position.set(x, y, 0); cami.add(m); });
    const bol = new L.THREE.Group();
    const bb = L.rbox(1.10, .46, .035, .04, L.clay2('#E8E2D0', .55)); bol.add(bb);
    const bcara = viva(L, 1.03, .40, 1024, .30);
    bcara.position.z = .024; bol.add(bcara);
    bcara.userData.pinta((g, W2, H2) => {
      g.fillStyle = '#F4F1E6'; g.fillRect(0, 0, W2, H2);
      const xc = W2 * .70;                                     // el talón, separado por el troquel
      g.fillStyle = '#C7A317'; g.fillRect(0, 0, W2 * .028, H2);
      g.strokeStyle = '#B8B099'; g.lineWidth = 3; g.setLineDash([10, 9]);
      g.beginPath(); g.moveTo(xc, 0); g.lineTo(xc, H2); g.stroke(); g.setLineDash([]);
      g.textBaseline = 'middle'; g.textAlign = 'left';
      // cada renglón se achica hasta caber ANTES del troquel: si no, el texto se mete en el talón
      const cabeB = (txt, peso, alto) => { let sz = Math.round(alto); g.font = `${peso} ${sz}px Unbounded`;
        while (sz > 8 && g.measureText(txt).width > W2 * .58) { sz -= 2; g.font = `${peso} ${sz}px Unbounded`; } };
      g.fillStyle = '#9A8F74'; cabeB('CONCIERTO', 700, H2 * .115);
      g.fillText('CONCIERTO', W2 * .07, H2 * .20);
      g.fillStyle = '#20282E'; cabeB('CIUDAD DE MÉXICO', 800, H2 * .20);
      g.fillText('CIUDAD DE MÉXICO', W2 * .07, H2 * .45);
      g.fillStyle = '#4A5560'; cabeB('ESCENARIO A · FILA G · ASIENTO 14', 700, H2 * .125);
      g.fillText('ESCENARIO A · FILA G · ASIENTO 14', W2 * .07, H2 * .74);
      // el código de barras del talón
      let bx = xc + W2 * .035;
      for (let i = 0; bx < W2 * .96; i++) {
        const an = (i % 4 === 0 ? 7 : i % 3 === 0 ? 4 : 2);
        g.fillStyle = '#20282E'; g.fillRect(bx, H2 * .12, an, H2 * .56); bx += an + 5;
      }
      g.fillStyle = '#6B6552'; g.font = `700 ${Math.round(H2 * .10)}px Unbounded`;
      g.textAlign = 'center'; g.fillText('N.º 9600', (xc + W2 * .98) / 2, H2 * .86);
      g.textAlign = 'left';
    });
    [avion, cami, bol].forEach(g => { g.visible = false; w.scene.add(g); w.premios.push(g); });

    // --- gente que pasa y un coche al fondo
    w.gente = [
      L.actor({ shirt: '#BB6F58', pants: '#2F3842', shoes: '#D8D2C0', hair: '#3B2A1E', hairStyle: 'mop', seed: 71 }),
      L.actor({ shirt: '#C7A317', pants: '#44505C', shoes: '#E8E3D2', hair: '#17110C', hairStyle: 'side', seed: 82 }),
    ];
    w.gente.forEach(a => w.scene.add(a));
    w.coche = new L.THREE.Group(); w.scene.add(w.coche);
    const cch = L.rbox(3.4, .8, 1.5, .18, L.clay2('#7E8C54', .6)); cch.position.y = .62; w.coche.add(cch);
    const cab = L.rbox(1.8, .62, 1.38, .16, L.clay2('#6D7A49', .6)); cab.position.set(-.2, 1.26, 0); w.coche.add(cab);
    // ventanas y línea de puerta
    [-.71, .71].forEach(z => {
      [[-.72, .72], [.42, .56]].forEach(([vx, va]) => {
        const vn = L.rbox(va, .42, .04, .04,
          new L.THREE.MeshStandardMaterial({ color: '#2A3B49', emissive: '#7FA8C4', emissiveIntensity: .25, roughness: .4 }));
        vn.position.set(-.2 + vx, 1.3, z); w.coche.add(vn);
      });
      const par = L.rbox(1.72, .04, .04, .02, L.clay2('#5B663D', .5));
      par.position.set(-.2, .95, z * 1.01); w.coche.add(par);
      const pu = L.rbox(.04, .62, .04, .02, L.clay2('#5B663D', .5));
      pu.position.set(-.1, .66, z * 1.01); w.coche.add(pu);
    });
    const faro = L.mesh(new L.THREE.SphereGeometry(.14, 10, 8), L.emit('#FFF0C8', .6));
    faro.position.set(1.62, .72, .48); w.coche.add(faro);
    const faro2 = faro.clone(); faro2.position.z = -.48; w.coche.add(faro2);
    [[-1.1, .66], [1.1, .66], [-1.1, -.66], [1.1, -.66]].forEach(([x, z]) => {
      const r = L.mesh(new L.THREE.CylinderGeometry(.33, .33, .22, 14), L.clay2('#23282D', .5));
      r.rotation.x = Math.PI / 2; r.position.set(x, .33, z); w.coche.add(r); });

    // ---------- API
    // el cielo: nubes que corren de verdad
    w.firmamento = (t) => {
      w.cielo.userData.pinta((g, W2, H2) => {
        const gr = g.createLinearGradient(0, 0, 0, H2);
        gr.addColorStop(0, '#4E90C4'); gr.addColorStop(.55, '#9CCAE2'); gr.addColorStop(1, '#E4EEF2');
        g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
        g.fillStyle = 'rgba(255,250,228,.95)';
        g.beginPath(); g.arc(W2 * .22, H2 * .2, H2 * .055, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.9)';
        for (let i = 0; i < 9; i++) {
          const cx = ((t * 5 + i * 190) % (W2 + 420)) - 210, cy = H2 * (.12 + (i % 4) * .13), r = H2 * (.03 + (i % 3) * .012);
          for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(cx + j * r * 1.1, cy - (j === 1 || j === 3 ? r * .5 : 0), r, 0, 7); g.fill(); }
        }
      });
    };
    w.bomba_pant = () => w.bpant.userData.pinta((g, W2, H2) => pinta(g, W2, H2, '#101A22', [['$ 1,240', .5, H2 * .3, '#9DBE7A']]));
    // el celular: contador de puntos que SALTA en cada compra, o el catálogo
    w.celular = (modo, puntos, k, saca = [0, 0, 0]) => {
      w.pant.userData.pinta((g, W2, H2) => {
        if (modo === 'puntos') {
          pinta(g, W2, H2, '#121B22', [['TUS PUNTOS', .1, H2 * .048, '#7FA8C4', 600],
            [Math.round(puntos).toLocaleString('en-US'), .2, H2 * .085, ORO]]);
          // la gráfica de puntos: una barra por compra
          const base = H2 * .8, alto = H2 * .42;
          for (let i = 0; i < 3; i++) {
            const kk = L.clamp(puntos / 9600 * 3 - i);
            g.fillStyle = kk > 0 ? '#9DBE7A' : '#1F2D38';
            const an = W2 * .2, x = W2 * .17 + i * W2 * .25;
            g.fillRect(x, base - alto * (.4 + i * .3) * Math.max(kk, .04), an, alto * (.4 + i * .3) * Math.max(kk, .04));
          }
          g.strokeStyle = '#2A3B49'; g.lineWidth = 4;
          g.beginPath(); g.moveTo(W2 * .1, base); g.lineTo(W2 * .9, base); g.stroke();
        } else {
          pinta(g, W2, H2, '#121B22', [['RECOMPENSAS', .09, H2 * .048, '#7FA8C4', 600],
            [Math.round(puntos).toLocaleString('en-US') + ' pts', .17, H2 * .062, ORO]]);
          ['VUELOS', 'ROPA', 'EVENTOS'].forEach((t, i) => {
            const y = H2 * (.3 + i * .22), on = saca[i] > .02, col = on ? '#9DBE7A' : '#6E8294';
            g.fillStyle = on ? '#1A2A20' : '#1C2A35'; g.fillRect(W2 * .1, y, W2 * .8, H2 * .17);
            // el icono de lo que se canjea, a la izquierda de cada fila
            const ix = W2 * .81, iy = y + H2 * .085, r = H2 * .055;
            g.fillStyle = col; g.strokeStyle = col; g.lineWidth = Math.max(3, r * .16);
            g.save(); g.translate(ix, iy);
            if (i === 0) {                                  // avión
              g.beginPath(); g.moveTo(-r * .9, r * .1); g.lineTo(r * .95, -r * .1); g.lineTo(r * .95, r * .14);
              g.lineTo(-r * .55, r * .5); g.closePath(); g.fill();
              g.beginPath(); g.moveTo(-r * .1, r * .1); g.lineTo(-r * .55, -r * .8); g.lineTo(-r * .2, -r * .75);
              g.lineTo(r * .3, r * .02); g.closePath(); g.fill();
              g.beginPath(); g.moveTo(-r * .1, r * .22); g.lineTo(-r * .5, r * .95); g.lineTo(-r * .18, r * .9);
              g.lineTo(r * .28, r * .16); g.closePath(); g.fill();
            } else if (i === 1) {                           // camiseta
              g.beginPath(); g.moveTo(-r * .45, -r * .7); g.lineTo(-r * .95, -r * .3); g.lineTo(-r * .62, r * .02);
              g.lineTo(-r * .55, r * .85); g.lineTo(r * .55, r * .85); g.lineTo(r * .62, r * .02);
              g.lineTo(r * .95, -r * .3); g.lineTo(r * .45, -r * .7); g.closePath(); g.fill();
              g.fillStyle = on ? '#1A2A20' : '#1C2A35';
              g.beginPath(); g.moveTo(-r * .3, -r * .68); g.lineTo(0, -r * .3); g.lineTo(r * .3, -r * .68); g.closePath(); g.fill();
            } else {                                        // boleto
              g.beginPath(); g.moveTo(-r * .95, -r * .6); g.lineTo(r * .95, -r * .6); g.lineTo(r * .95, r * .6);
              g.lineTo(-r * .95, r * .6); g.closePath(); g.fill();
              g.fillStyle = on ? '#1A2A20' : '#1C2A35';
              g.beginPath(); g.arc(r * .2, -r * .6, r * .2, 0, 7); g.fill();
              g.beginPath(); g.arc(r * .2, r * .6, r * .2, 0, 7); g.fill();
              g.fillRect(-r * .7, -r * .2, r * .55, r * .08);
              g.fillRect(-r * .7, r * .05, r * .35, r * .08);
            }
            g.restore();
            g.fillStyle = col; g.font = `800 ${Math.round(H2 * .045)}px Unbounded`;
            g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(t, W2 * .16, iy);
          });
        }
      });
      w.pant.material.emissiveIntensity = 1.2 * k;
    };
    // las tres tarjetas del catálogo se LEVANTAN de la pantalla
    w.canjea = (ks) => {
      const base = w.cel.position;
      w.premios.forEach((g, i) => {
        const k = ks[i];
        g.visible = k > .01;
        g.scale.setScalar(Math.max(.001, L.back(k)) * .72);
        g.position.set(base.x + .88, base.y - .02 + i * .58 + k * .14, base.z + .62);
        g.rotation.y = -.3; g.rotation.z = Math.sin(k * 3 + i) * .10;
      });
    };
    w.mueve = (t, q) => {
      const a = w.gente[0], b = w.gente[1];
      const xa = ((t * 1.3 + 3) % 30) - 15;
      a.position.set(xa, .3, 2.5); a.rotation.y = Math.PI / 2;
      L.pose(a, { walk: q * 7, amp: .5, lid: Math.max(.12, L.blink(q, 1)), head: [0, -.15, 0], smile: .3 });
      const xb = 15 - ((t * 1.08 + 14) % 30);
      b.position.set(xb, .3, 3.3); b.rotation.y = -Math.PI / 2;
      L.pose(b, { walk: q * 6.4, amp: .46, lid: Math.max(.12, L.blink(q, 2)), head: [0, .14, 0], smile: .2 });
      w.coche.position.set(22 - ((t * 7.5) % 54), 0, 6.6); w.coche.rotation.y = Math.PI;
      w.sombrilla.rotation.z = Math.sin(t * 1.3) * .035;
    };
    return w;
  },

  // ---------------------------------------------------------------- MUNDO 4 · la sala del aeropuerto
  sala(L) {
    const w = L.cineWorld({ bg: '#EDE8D4', bg2: '#F6F2E4', floor: '#C8A271', hemi: .85,
      key: 3.0, keyPos: [-9, 13, 10], keyCol: '#FFF8EC', rim: 2.3, rimPos: [10, 8, -12], rimCol: '#DCEAF8',
      fill: .55, fillCol: '#CFE0F2', fog: [70, 170], shadow: 22 });

    // --- el ventanal de piso a techo, con la pista detrás
    const cielo = viva(L, 34, 10, 512, .62); cielo.position.set(0, 3.4, -12.6); w.scene.add(cielo); w.cielo = cielo;
    [-6.6, -2.2, 2.2, 6.6].forEach(x => {
      const m = L.mesh(new L.THREE.BoxGeometry(.18, 7.8, .2), L.clay2('#B7B19A', .7)); m.position.set(x, 3.9, -9.2); w.scene.add(m); });
    
    // el volumen de la sala: techo, muro izquierdo y alfombra (las paredes salen por arriba del cuadro)
    const techo = L.mesh(new L.THREE.BoxGeometry(26, .5, 22), L.emit('#F6F2E4', .16)); techo.position.set(0, 8.4, -2); w.scene.add(techo);
    for (let i = 0; i < 8; i++) { const lu = L.mesh(new L.THREE.BoxGeometry(2.2, .12, .5), L.emit('#FFF4DC', 2.2));
      lu.position.set(-7 + (i % 4) * 4.6, 8.1, -5.4 + Math.floor(i / 4) * 5.2); w.scene.add(lu); }
    const muroI = L.mesh(new L.THREE.BoxGeometry(.4, 16, 22), L.clay2('#DCD6BE', .95)); muroI.position.set(-9.6, 8, -2); w.scene.add(muroI);
    const tapete = L.rbox(6.4, .04, 4.2, .1, L.clay2('#8E6540', .92)); tapete.position.set(-1.6, .03, -1.0); w.scene.add(tapete);
    // --- el tablero de vuelos, DE FRENTE a la cámara, en el muro izquierdo
    const marcoT = L.mesh(new L.THREE.BoxGeometry(3.4, 2.1, .18), L.clay2('#2B3238', .6)); marcoT.position.set(4.1, 4.25, -8.5); w.scene.add(marcoT);
    w.tablero = viva(L, 3.1, 1.9, 1024, 1.15); w.tablero.position.set(4.1, 4.25, -8.39); w.scene.add(w.tablero);
    [[3.3, -.9], [3.3, .9]].forEach(([x, dz]) => { const t = L.mesh(new L.THREE.CylinderGeometry(.05, .05, 2.1, 8), L.clay2('#8C949A', .5));
      t.position.set(x + dz, 6.9, -8.5); t.scale.y = 1.55; w.scene.add(t); });
    // dos aviones que despegan de verdad
    w.aviones = [];
    for (let i = 0; i < 2; i++) {
      const g = new L.THREE.Group();
      const fus = L.mesh(new L.THREE.CapsuleGeometry(.34, 2.3, 8, 14), L.clay2('#F2EEDF', .45)); fus.rotation.z = Math.PI / 2; g.add(fus);
      const ala = L.rbox(.8, .1, 3.3, .04, L.clay2('#D8D2C0', .5)); g.add(ala);
      const colaV = L.rbox(.5, .95, .1, .04, L.clay2('#4173D1', .5)); colaV.position.set(-1.3, .5, 0); g.add(colaV);
      const mot1 = L.mesh(new L.THREE.CylinderGeometry(.19, .19, .5, 12), L.clay2('#9AA3AA', .5)); mot1.rotation.z = Math.PI / 2; mot1.position.set(.1, -.22, .95); g.add(mot1);
      const mot2 = mot1.clone(); mot2.position.z = -.95; g.add(mot2);
      g.visible = false; w.scene.add(g); w.aviones.push(g);
    }

    // --- el sillón, la mesita y la lámpara
    const asiento = L.rbox(3.2, .5, 2.0, .18, L.clay2('#4A6076', .9)); asiento.position.set(-1.6, .62, -1.2); w.scene.add(asiento);
    const resp = L.rbox(3.2, 1.5, .45, .18, L.clay2('#43566B', .9)); resp.position.set(-1.6, 1.5, -2.0); w.scene.add(resp);
    [[-3.0, .18], [-.2, .18]].forEach(([x]) => { const b = L.rbox(.35, .5, 1.9, .1, L.clay2('#3D4E61', .9));
      b.position.set(x, 1.05, -1.2); w.scene.add(b); });
    [[-2.9, -.4], [-.3, -.4], [-2.9, -2.0], [-.3, -2.0]].forEach(([x, z]) => {
      const p = L.mesh(new L.THREE.CylinderGeometry(.08, .08, .4, 8), L.clay2('#2E3640', .5)); p.position.set(x, .2, z); w.scene.add(p); });
    const mesita = L.mesh(new L.THREE.CylinderGeometry(.7, .7, .1, 20), L.clay2('#A8794E', .7)); mesita.position.set(1.6, .72, -.9); w.scene.add(mesita);
    const mp = L.mesh(new L.THREE.CylinderGeometry(.09, .09, .68, 10), L.clay2('#8E6540', .75)); mp.position.set(1.6, .36, -.9); w.scene.add(mp);
    const lamPie = L.mesh(new L.THREE.CylinderGeometry(.05, .09, 2.6, 10), L.clay2('#8C949A', .6)); lamPie.position.set(4.6, 1.3, -1.8); w.scene.add(lamPie);
    const lamCopa = L.mesh(new L.THREE.ConeGeometry(.52, .6, 16, 1, true), L.clay2('#E8CDB0', .8)); lamCopa.position.set(4.6, 2.8, -1.8); w.scene.add(lamCopa);
    const lamLuz = new L.THREE.PointLight('#FFE0A8', 16, 10); lamLuz.position.set(4.6, 2.5, -1.8); w.scene.add(lamLuz);

    // --- las dos pantallas de la pared
    const muroD = L.mesh(new L.THREE.BoxGeometry(.4, 16, 22), L.clay2('#DCD6BE', .95)); muroD.position.set(9.6, 8, -2); w.scene.add(muroD);
    w.pant = [];
    [-3.6, -.2].forEach((x, i) => {
      const marco = L.mesh(new L.THREE.BoxGeometry(3.4, 2.1, .18), L.clay2('#2B3238', .6)); marco.position.set(x, 4.25, -8.5); w.scene.add(marco);
      const p = viva(L, 3.1, 1.9, 512, 1.1); p.position.set(x, 4.25, -8.39); w.scene.add(p); p.userData.marco = marco; w.pant.push(p);
      [-.9, .9].forEach(dz => { const t = L.mesh(new L.THREE.CylinderGeometry(.05, .05, 2.1, 8), L.clay2('#8C949A', .5));
        t.position.set(x + dz, 6.9, -8.5); t.scale.y = 1.55; w.scene.add(t); });
    });

    // --- el personaje, sentado con lentes, y su maleta
    // en la sala va de blanco y con lentes negros: es el único mundo donde está de viaje (JP, 11 dic)
    w.per = L.actor({ shirt: '#F2EEDF', pants: '#2E3640', shoes: '#E8E3D2', hair: '#2A1C14', hairStyle: 'short', collar: 'tee', glasses: '#141414', seed: 7 });
    w.per.position.set(-1.6, .88, -1.0); w.scene.add(w.per);
    w.maleta = new L.THREE.Group(); w.maleta.position.set(.4, 0, -.1); w.scene.add(w.maleta);
    const mcu = L.rbox(.85, 1.25, .45, .08, L.clay2('#BB6F58', .8)); mcu.position.y = .68; w.maleta.add(mcu);
    const masa = L.mesh(new L.THREE.TorusGeometry(.2, .03, 8, 16, Math.PI), L.clay2('#6B6552', .6), false); masa.position.y = 1.32; w.maleta.add(masa);
    [[-.28, .22], [.28, .22]].forEach(([x, z]) => { const r = L.mesh(new L.THREE.CylinderGeometry(.08, .08, .06, 10), L.clay2('#23282D', .5));
      r.rotation.z = Math.PI / 2; r.position.set(x, .08, z); w.maleta.add(r); });

    // --- el mesero, su carrito y la bebida
    w.mesero = L.actor({ shirt: '#F2EEDF', pants: '#2E3640', shoes: '#23282D', hair: '#1E1510', hairStyle: 'short', collar: 'suit', seed: 91 });
    w.scene.add(w.mesero);
    w.carro = new L.THREE.Group(); w.scene.add(w.carro);
    const ct = L.rbox(1.1, .07, .72, .03, L.clay2('#D8D2C0', .6)); ct.position.y = .92; w.carro.add(ct);
    const ct2 = L.rbox(1.1, .07, .72, .03, L.clay2('#D8D2C0', .6)); ct2.position.y = .46; w.carro.add(ct2);
    [[-.48, .3], [.48, .3], [-.48, -.3], [.48, -.3]].forEach(([x, z]) => {
      const p = L.mesh(new L.THREE.CylinderGeometry(.03, .03, .92, 8), L.clay2('#9AA3AA', .5)); p.position.set(x, .46, z); w.carro.add(p); });
    w.bebida = new L.THREE.Group();
    const vaso = L.mesh(new L.THREE.CylinderGeometry(.13, .1, .34, 16), L.clay2('#EDF3F7', .32)); vaso.position.y = .17; w.bebida.add(vaso);
    const jugo = L.mesh(new L.THREE.CylinderGeometry(.115, .09, .22, 16), L.clay2('#D98A3C', .4)); jugo.position.y = .12; w.bebida.add(jugo);
    const popo = L.mesh(new L.THREE.CylinderGeometry(.015, .015, .42, 6), L.clay2('#BB6F58', .5)); popo.position.set(.05, .3, 0); popo.rotation.z = .2; w.bebida.add(popo);
    w.scene.add(w.bebida);

    // --- gente que pasa con maletas, detrás del sillón
    w.pasa = [];
    for (let i = 0; i < 3; i++) {
      const a = L.actor({ shirt: ['#BB6F58', '#C7A317', '#7E8C54'][i], pants: '#3A4450', shoes: '#E8E3D2',
        hair: ['#3B2A1E', '#17110C', '#2A1C14'][i], hairStyle: ['mop', 'side', 'short'][i], seed: 100 + i * 11 });
      const m = L.rbox(.55, .8, .32, .06, L.clay2(['#4A6076', '#8E6540', '#43566B'][i], .85));
      w.scene.add(a, m); w.pasa.push([a, m]);
    }
    // el contador de accesos, junto al sillón
    w.accesos = L.label3d('10 accesos\nal año', 2.0, .95, { bg: '#16222C', ink: ORO, font: '800 128px Unbounded', pw: 1024 });
    w.accesos.visible = false; w.scene.add(w.accesos);
    w.placa = L.label3d('Según el nivel de la tarjeta', 3.0, .5, { bg: '#F2EEDF', ink: '#20282E', font: '700 108px Unbounded', pw: 1536 });
    w.placa.visible = false; w.scene.add(w.placa);
    // el celular del concierge
    w.cel = new L.THREE.Group(); w.scene.add(w.cel);
    const car = L.rbox(.52, 1.02, .05, .06, L.clay2('#20262C', .5)); w.cel.add(car);
    w.celPant = viva(L, .46, .94, 384, 1.2); w.celPant.position.z = .035; w.cel.add(w.celPant);

    // ---------- API
    w.ventanal = (t) => {
      w.cielo.userData.pinta((g, W2, H2) => {
        const gr = g.createLinearGradient(0, 0, 0, H2);
        gr.addColorStop(0, '#BCD4EC'); gr.addColorStop(.62, '#DCE8F2'); gr.addColorStop(1, '#C9C4A6');
        g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
        g.fillStyle = 'rgba(255,255,255,.5)';
        for (let i = 0; i < 4; i++) { const x = ((t * 7 + i * 160) % (W2 + 200)) - 100;
          g.beginPath(); g.ellipse(x, H2 * (.18 + i * .07), 70, 22, 0, 0, 7); g.fill(); }
      });
      // los aviones despegan uno tras otro: cada 7 s, desfasados
      w.aviones.forEach((a, i) => {
        const ph = ((t * .5 + i * 3.5) % 7) / 7;
        a.visible = true;
        a.position.set(mix(-24, 24, ph), 4.4 + i * 1.1, -11.9);  // DENTRO del ventanal (0..7.8): más arriba parecían volar dentro de la sala
        a.rotation.z = 0; a.scale.setScalar(.6);
      });
    };
    // el tablero de salidas: las filas suben una cada 3 s, como un tablero de verdad
    w.vuelos = (t) => {
      const DEST = ['CANCUN', 'MONTERREY', 'MADRID', 'BOGOTA', 'TIJUANA', 'LIMA', 'TOKIO'];
      const off = Math.floor(t / 3) % DEST.length;
      w.tablero.userData.pinta((g, W2, H2) => {
        g.fillStyle = '#10161C'; g.fillRect(0, 0, W2, H2);
        g.fillStyle = '#E0B33C'; g.font = `800 ${Math.round(H2 * .11)}px Unbounded`;
        g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('SALIDAS', W2 * .06, H2 * .13);
        for (let i = 0; i < 4; i++) {
          const d = DEST[(off + i) % DEST.length], y = H2 * (.33 + i * .18);
          g.fillStyle = i % 2 ? '#141D25' : '#18222B'; g.fillRect(W2 * .04, y - H2 * .075, W2 * .92, H2 * .15);
          g.fillStyle = '#CFE0F2'; g.font = `700 ${Math.round(H2 * .09)}px Unbounded`;
          g.fillText(d, W2 * .07, y);
          g.fillStyle = '#9DBE7A'; g.textAlign = 'right';
          g.fillText(String(7 + ((off + i) % 12)).padStart(2, '0') + ':' + (i % 2 ? '45' : '15'), W2 * .95, y);
          g.textAlign = 'left';
        }
      });
      w.tablero.material.emissiveIntensity = 1.15;
    };
    w.pantallas = (k1, k2) => {
      w.pant[0].userData.pinta((g, W2, H2) => {
        pinta(g, W2, H2, '#1B1430', [['EVENTOS', .15, H2 * .11, '#E0B33C']]);
        // tres beneficios que SE LEEN. Antes eran triángulos de un escenario y nadie entendía qué
        // eran (JP, 11 dic 2026: "no entiendo qué son como las pirámides").
        const ajusta = (txt, peso, alto, ancho) => {
          let sz = Math.round(alto); g.font = `${peso} ${sz}px Unbounded`;
          while (sz > 8 && g.measureText(txt).width > ancho) { sz -= 2; g.font = `${peso} ${sz}px Unbounded`; }
        };
        [['CONCIERTO', '2x1'], ['TEATRO', '-25%'], ['FESTIVAL', 'PREVENTA']].forEach(([a, b], i) => {
          const y = H2 * (.37 + i * .21);
          g.fillStyle = '#2C2250'; g.fillRect(W2 * .06, y - H2 * .085, W2 * .88, H2 * .17);
          g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#E8E0F8';
          ajusta(a, 700, H2 * .082, W2 * .48); g.fillText(a, W2 * .10, y);
          g.textAlign = 'right'; g.fillStyle = '#E0B33C';
          ajusta(b, 800, H2 * .082, W2 * .32); g.fillText(b, W2 * .90, y);
        });
        g.textAlign = 'left';
      });
      w.pant[1].userData.pinta((g, W2, H2) => {
        pinta(g, W2, H2, '#16222C', [['DESCUENTOS', .15, H2 * .11, '#9DBE7A']]);
        ['-20%', '-15%', '-30%'].forEach((t, i) => {
          g.fillStyle = '#1F3A2A'; g.fillRect(W2 * (.08 + i * .31), H2 * .42, W2 * .26, H2 * .4);
          g.fillStyle = '#C8E0A8';
          let sz = Math.round(H2 * .14); g.font = `800 ${sz}px Unbounded`;
          while (sz > 10 && g.measureText(t).width > W2 * .22) { sz -= 2; g.font = `800 ${sz}px Unbounded`; }
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, W2 * (.21 + i * .31), H2 * .62);
        });
      });
      // una pantalla nunca se ve apagada (JP, 10 dic 2026): están encendidas desde el primer
      // cuadro y lo que hace la narración es subirles el brillo, no encenderlas
      w.pant[0].material.emissiveIntensity = Math.max(.5, 1.1 * k1);
      w.pant[1].material.emissiveIntensity = Math.max(.5, 1.1 * k2);
      w.pant[0].visible = w.pant[0].userData.marco.visible = true;
      w.pant[1].visible = w.pant[1].userData.marco.visible = true;
    };
    // el mesero llega, deja la bebida y se va
    w.servicio = (k, t, q) => {
      const x = mix(6.2, 1.9, L.eio(L.clamp(k * 2))) + mix(0, 4.6, L.eio(L.clamp(k * 2 - 1)));
      w.mesero.position.set(x, 0, -.2); w.mesero.rotation.y = -Math.PI / 2 - (k > .5 ? Math.PI : 0);
      const and = k < .45 || k > .58;
      L.pose(w.mesero, { walk: and ? q * 6.8 : null, amp: .42, lid: Math.max(.14, L.blink(q, 7)),
        head: [.1, k > .5 ? -.2 : .2, 0], armR: [k > .42 && k < .62 ? 1.1 : .3, .2, .5, 1], smile: .5 });
      w.carro.position.set(x + .9, 0, -.2);
      // la bebida pasa del carrito a la mesita cuando el mesero está ahí
      const puesta = L.clamp((k - .5) * 8);
      w.bebida.position.set(mix(x + .9, 1.6, puesta), mix(.99, .77, puesta), mix(-.2, -.9, puesta));
    };
    w.transeuntes = (t, q) => {
      w.pasa.forEach(([a, m], i) => {
        const alReves = i === 1;                       // uno cruza en sentido contrario
        // 21 m de brinco al cerrar el `% 22`, cazado por el QC en las escenas 28, 29 y 30 del largo
        // del 20 dic. Y los dos carriles estaban a 90 cm uno de otro, así que cuando coincidían en
        // x se metían el uno dentro del otro (48% del cuerpo en el peor instante). Vaivén, periodos
        // distintos para que no vayan sincronizados, y 1.9 m entre carriles.
        const V = L.vaiven(t, { radio: 10, periodo: 17 + i * 5, fase: i * .43 });
        const x = alReves ? -V.x : V.x, z = -4.2 - i * 1.9;
        a.position.set(x, 0, z); a.rotation.y = alReves ? -V.giro : V.giro;
        L.pose(a, { walk: V.quieto ? null : (alReves ? -1 : 1) * V.paso, amp: .48, lid: Math.max(.12, L.blink(q, i + 1)), head: [0, alReves ? -.12 : .12, 0], armR: [.18, .12, .85, 1], smile: .25 });
        m.position.set(x + (alReves ? -.62 : .62), .4, z);
      });
    };
    w.concierge = (k) => {
      w.cel.visible = k > .01;
      w.cel.position.set(-1.0, mix(1.9, 2.26, k), -.25); w.cel.rotation.set(-.2, .35, -.12);
      w.celPant.userData.pinta((g, W2, H2) => {
        pinta(g, W2, H2, '#121B22', [['CONCIERGE', .1, H2 * .058, '#7FA8C4', 600]]);
        if (k > .45) { g.fillStyle = '#1A2A20'; g.fillRect(W2 * .08, H2 * .24, W2 * .84, H2 * .3);
          pinta(g, W2, H2, 'rgba(0,0,0,0)', [['RESERVA', .33, H2 * .062, '#9DBE7A'], ['confirmada', .43, H2 * .05, '#C8E0A8', 600]]); }
        if (k > .7) { g.fillStyle = '#1C2A35'; g.fillRect(W2 * .08, H2 * .6, W2 * .84, H2 * .26);
          pinta(g, W2, H2, 'rgba(0,0,0,0)', [['restaurante', .68, H2 * .048, '#6E8294', 600], ['21:00', .78, H2 * .058, TINTA]]); }
      });
      w.celPant.material.emissiveIntensity = 1.2 * k;
    };
    w.rotulos = (kA, kP) => {
      w.accesos.visible = false; w.placa.visible = false;   // el rótulo 2D ya dice "10 accesos al año"
      w.accesos.position.set(-.5, 2.55, -.7); w.accesos.scale.setScalar(Math.max(.001, L.back(kA)));
      w.placa.position.set(-1.0, mix(5.6, 1.15, L.eio(kP)), 1.3); w.placa.scale.setScalar(1);
    };
    return w;
  },
};

// ---------------------------------------------------------------- capa editorial 2D
const tresK = (L, p) => L.seg(p, .22, .5);
// El acento de la ÚLTIMA línea va siempre en ORO con delineado negro (JP, 11 dic 2026): los colores
// por mundo (azul marino, rojo vivo, azul claro) hacían que cada escena pareciera de otro video. El
// contraste sobre fondo claro ahora lo da el contorno, no el color. `acento` sigue siendo el interruptor.
function head(L, kicker, lineas, pie, ink, lt, acento) {
  L.kicker(kicker, 476, L.seg(lt, .1, .5), ink);
  let ts = 78; while (ts > 46 && lineas.some(l => L.tw(l, { f: L.F.d, w: 800, s: ts }) > 900)) ts -= 2;
  lineas.forEach((l, i) => L.rise(l, 90, 586 + i * 96, L.seg(lt, .25 + i * .1, .8 + i * .1),
    i === lineas.length - 1 && acento ? { f: L.F.d, w: 800, s: ts, c: ORO, borde: NEGRO_BORDE }
                                      : { f: L.F.d, w: 800, s: ts, c: ink }));
  if (pie) { let ps = 38; while (ps > 22 && L.tw(pie, { f: L.F.b, w: 500, s: ps }) > 900) ps -= 1;
    L.rise(pie, 90, 586 + lineas.length * 96 - 26, L.seg(lt, .7, 1.2), { s: ps, c: ink, a: .8 }); }
}
// chip de texto FIJO en su carril: una nota del narrador, sin línea que apuntar y sin nada que tapar
function chip(L, texto, x, y, col, k, o = {}) {
  if (k <= 0) return;
  const C = L.C, base = o.s || 36, alto = Math.round(base * 1.78);
  C.save(); C.globalAlpha *= k;
  let s = base; while (s > 24 && L.tw(texto, { f: L.F.b, w: 700, s }) + 56 > 880) s -= 1;
  const an = L.tw(texto, { f: L.F.b, w: 700, s }) + 56;
  // relleno sólido para lo que tiene que gritar (JP, 11 dic 2026: "ponlo más al frente y de otro color")
  C.fillStyle = o.relleno ? col : 'rgba(12,20,28,.88)';
  if (C.roundRect) { C.beginPath(); C.roundRect(x, y - alto / 2, an, alto, alto / 2); C.fill();
    C.strokeStyle = o.relleno ? '#FFFFFF' : col; C.lineWidth = o.relleno ? 4 : 3;
    C.beginPath(); C.roundRect(x, y - alto / 2, an, alto, alto / 2); C.stroke(); }
  L.txt(texto, x + 28, y + s * .36, { f: L.F.b, w: 700, s, c: o.relleno ? '#FFFFFF' : '#EFE7D4' });
  C.restore();
}
// EL HILO CONDUCTOR: las tres casillas. Se marcan vacías en el gancho y se llenan una por mundo.
// Es lo que hace que el video se sienta uno y no cuatro pegados.
function casillas(L, llenas, k, etiquetas) {
  if (k <= 0) return;
  const C = L.C, y = 268, lado = 96, sep = 22, x0 = 90;
  C.save(); C.globalAlpha *= k;
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * (lado + sep), on = llenas > i;
    C.fillStyle = on ? 'rgba(126,140,84,.92)' : 'rgba(12,20,28,.72)';
    if (C.roundRect) { C.beginPath(); C.roundRect(x, y, lado, lado, 24); C.fill();
      C.strokeStyle = on ? VERDE : ROJO; C.lineWidth = 4; C.beginPath(); C.roundRect(x, y, lado, lado, 24); C.stroke(); }
    L.txt(String(i + 1), x + lado / 2, y + 66, { f: L.F.d, w: 800, s: 54, al: 'center', c: on ? '#F4F7EC' : '#C9603F' });
    // la palabra aparece cuando LLEGA su mundo, no antes (JP, 11 dic 2026)
    if (etiquetas && etiquetas[i] && on) L.txt(etiquetas[i], x + lado / 2, y + lado + 34, { s: 24, al: 'center', c: TINTA, a: .9 });
  }
  C.restore();
}
function fuente(L, txt, k) {
  if (k <= 0) return;
  L.txt(txt, 90, 1716, { s: 25, c: TINTA, a: .72 * k });
}

// ---------------------------------------------------------------- las 12 escenas
// Cada escena declara el ESTADO COMPLETO de lo que le importa: el mundo es uno y persiste, así que
// lo que una escena enciende sigue encendido si nadie lo apaga.
const scenes = [

  // ============ MUNDO 1 · LA CAJA DE LA TIENDA ============
  // 1 · DETALLE. "Así pagas casi siempre" (mano quieta) · "insertas tu tarjeta de débito" (la mete)
  // · "y cada vez que lo haces" (sale el cobro) · "pierdes tres beneficios" (cae la tache).
  { id: 'inserta', world: 'tienda', d: 7, sfx: [[.42, 'vote', .6], [.74, 'thud', .7]],
    cap: 'Si tú eres de los que pagan todas sus compras con la tarjeta de débito, deja de hacerlo.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const quieta = L.seg(p, 0, .18);          // "si tú eres de los que pagan todas sus compras"
      const mete = L.eio(L.seg(p, .20, .50));   // "con la tarjeta de débito"
      const cobra = L.seg(p, .52, .68);         // el cobro sale completo
      const tache = L.back(L.seg(p, .70, .92)); // "deja de hacerlo"
      w.inserta('deb', mete);
      w.terminal(cobra > .05 ? 'cobra' : 'espera', 12000);
      w.marca(tache, 0); w.estampa(0, 0);
      w.pantallas(0, t, 1);
      w.mueve(t, q); w.cajera(t, q);
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [mix(.18, .52, mete), mix(.12, .02, mete), 0],
        armR: [.9 + mete * .2, .3, 1.5], armL: [.2, -.16, .4], lean: .08, bob: Math.sin(t * 1.8) * .02,
        brow: mix(.1, -.5, tache), smile: mix(.3, -.4, tache) });
      // MIRA LA TERMINAL (JP, 11 dic 2026). Estaba en -.5, que es de cara a cámara y de espaldas
      // al aparato: pagaba sin ver dónde. La terminal está en (2.1, 1.9) y él en (1.3, 3.1), o sea
      // adelante y a su izquierda: el cuerpo gira hacia ella mientras mete la tarjeta.
      w.per.position.set(1.08, 0, 3.32); w.per.rotation.y = mix(.30, .76, mete);
      encuadra(w, { cx: 2.05, yBot: 1.02, yTop: 2.10, ancho: mix(2.9, 3.5, tache), cz: 2.3, tilt: .12 });
      w.focusOn(w.mano, 0); w.aperture = .00042;   // el fondo desenfocado: las tele y la gente
      // en este plano el rótulo 2D cae justo sobre las pantallas: bajan de brillo (siguen
      // encendidas, nunca negras) para que ningún texto choque con otro texto
      w.tv.forEach(p => { p.material.emissiveIntensity *= .42; });
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1040, .88, '10,16,22');
      const p = P(lt, this);
      // 'con débito' en azul: en rojo chocaba con la pantalla amarilla del fondo, y el rótulo
      // de "sale completo de tu cuenta" se fue con la frase que ya no se dice (JP, 11 dic 2026).
      head(L, 'Tarjeta de débito', ['Si pagas todo', 'con débito'], null, TINTA, lt, ORO);
      chip(L, 'Deja de hacerlo', 90, 1010, ROJO_VIVO, L.seg(p, .72, .88), { s: 58, relleno: true });
    } },

  // 2 · MEDIO. "Estos son los tres beneficios que estás perdiendo" (guarda la tarjeta y aparecen
  // las tres casillas vacías) · "y ni siquiera te estás dando cuenta" (el remate).
  // La escena de "paga el total cada mes · cero intereses" se quitó entera (JP, 11 dic 2026):
  // en el gancho no cabe explicar cómo se usa la tarjeta, solo qué se pierde por no usarla.
  { id: 'pierdes', world: 'tienda', d: 6, sfx: [[.34, 'pop', .6]],
    cap: 'Empieza a usar una tarjeta de crédito. Estos son los tres beneficios que te estás perdiendo por no usarla y ni siquiera te estás dando cuenta.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const vuelve = L.eio(L.seg(p, .04, .32));   // se vuelve a cámara para decirlo de frente
      // Ni tarjeta ni tache en toda la escena: aparecer para desvanecerse a media frase se veía
      // como un error de render. Lo que se fue, se fue en el corte (JP, 11 dic 2026).
      w.inserta('deb', 0, 1);
      // LA TARJETA DE CRÉDITO (JP, 11 dic 2026): aparece en la mano cuando lo dice y SE QUEDA hasta
      // el final de la escena. Nunca se desvanece —eso era el defecto de la vuelta pasada—: nace con
      // un golpe de escala y de ahí se mantiene en 1. Misma tarjeta, mismo molde, en oro.
      const saca = L.back(L.seg(p, .06, .24));
      w.tDeb.visible = false; w.tCre.visible = saca > .01;
      w.tCre.scale.setScalar(Math.max(.001, saca));
      // Más chica y más al frente (JP, 11 dic 2026): a escala 1.25 y en z 3.92 se le encajaba en el
      // pecho. Aquí vive por delante del cuerpo y lo único que cruza es el puño que la sujeta.
      w.mano.position.set(1.30, 1.50, 4.26);   // el puño que la sujeta asoma por su borde derecho
      w.mano.rotation.set(0, .14, 0);
      w.tCre.rotation.x = -.18; w.tCre.scale.multiplyScalar(.92);
      w.terminal('espera', 0);
      w.marca(0, 0);
      w.pantallas(0, t, 1);
      w.mueve(t, q); w.cajera(t, q);
      w.despeja();   // nadie —ni nada— se le cruza por delante en el gancho
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)),
        head: [mix(.22, .04, vuelve), mix(.1, -.14, vuelve), 0],
        armR: [mix(1.0, 1.25, vuelve), mix(.3, .5, vuelve), mix(1.4, 1.2, vuelve)],
        armL: [.24, -.16, .5], lean: .05,
        bob: Math.sin(t * 1.8) * .02, brow: mix(.1, .3, vuelve), smile: mix(-.05, .5, vuelve) });
      w.per.position.set(1.08, 0, 3.32);
      w.per.rotation.y = mix(.76, -.28, vuelve);  // deja la terminal y habla a cámara
      encuadra(w, { cx: 1.9, yBot: 0, yTop: ALTO_PERSONA + .5, ancho: 7.2, cz: 1.8, tilt: .3 });
      w.focusOn(w.per, 1.6); w.aperture = .00020;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1120, .86, '10,16,22');
      const p = P(lt, this);
      head(L, 'Tarjeta de crédito', ['Tres beneficios', 'que estás perdiendo'], null, TINTA, lt, ORO);
      // las tres casillas vacías SON la promesa: el narrador las anuncia y ellas aparecen
      casillas(L, 0, Math.max(.25, tresK(L, p)), null);
      // pegado al título, no suelto a media pantalla: es el remate de la misma frase
      chip(L, 'Usa una tarjeta de crédito', 90, 790, ROJO_VIVO, L.seg(p, .10, .28), { s: 50, relleno: true });
    } },

  // ============ MUNDO 2 · LA MESA DE SU CASA ============
  // 3 · GENERAL. "El primero: tiempo" (enciende la casilla 1) · "según tu fecha de corte" (el
  // calendario arranca hojas y se ilumina la roja) · "tu dinero se queda semanas más en tu cuenta"
  // (el saldo del celular NO baja mientras las hojas vuelan).
  { id: 'tiempo', world: 'casa', d: 8, sfx: [[.30, 'ticks', .5, .35]],
    cap: 'El primero: tiempo. Según tu fecha de corte, tu dinero se queda semanas más en tu cuenta.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const corte = L.seg(p, .26, .54);     // "según tu fecha de corte"
      const queda = L.seg(p, .58, 1);       // "tu dinero se queda semanas más en tu cuenta"
      w.cel.position.set(.10, .82, -1.3);
      w.ventana(.85, t);
      w.calendario(L.eio(corte), corte);
      w.celular('saldo', 12000, Math.max(.25, queda));   // el número no se mueve: es el punto
      w.plazo(0); w.chocolate(0, 0); w.choMira(0);
      w.vapor(t); w.humo.visible = true; w.taza.visible = true; w.orejaT.visible = true;
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 6)),
        head: [.1, mix(.4, -.1, corte), 0], armR: [.5, .2, 1.0], armL: [.42, -.2, .9],
        bob: Math.sin(t * 1.6) * .02, brow: .15, smile: .35 });
      w.sienta();
      encuadra(w, { cx: 2.3, yBot: .3, yTop: 6.6, ancho: 9.8, cz: -2.6, tilt: .5 });
      w.focusOn(w.cel, .6); w.aperture = .00014;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 960, .80, '26,20,10');
      const p = P(lt, this);
      head(L, 'Ventaja 1 · tiempo', ['Tu dinero sigue', 'en tu cuenta'], null, TINTA, lt, ORO);
      casillas(L, L.seg(p, .1, .25) > .5 ? 1 : 0, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, 'El saldo no baja hasta la fecha de pago', 90, 1000, ORO, L.seg(p, .60, .74));
    } },

  // 4 · DETALLE. "Y a meses sin intereses se estira" (la línea del tiempo se alarga) · "12 pagos"
  // (aparecen las 12 marcas) · "como partir una barra de chocolate en 12 cuadros" (se parte y un
  // cuadro se va por cada marca).
  { id: 'choco', world: 'casa', d: 9, sfx: [[.58, 'pop', .55]],
    cap: 'Y a meses sin intereses se estira: 12 pagos, como partir una barra de chocolate en 12 cuadros.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const estira = L.eio(L.seg(p, .04, .34));   // "se estira"
      const doce = L.seg(p, .32, .52);            // "12 pagos"
      const parte = L.seg(p, .56, 1);             // "como partir una barra de chocolate"
      w.ventana(.8, t);
      w.calendario(1, .35);
      w.celular('saldo', 12000, .5);
      w.estiraLiga(Math.max(estira, doce));
      w.chocolate(L.seg(p, .52, .66), parte * 3.4);
      w.choMira(1);   // de cara a cámara desde el primer cuadro: acostada no se veía partir
      w.vapor(t); w.humo.visible = true; w.taza.visible = true; w.orejaT.visible = true;
      // los brazos ABREN la liga: el ancho entre las manos crece con el estirón
      const abre = Math.max(estira, doce);
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 6)), head: [.26, .04, 0],
        armR: [1.18, mix(.10, .30, abre), mix(1.15, 1.72, abre)],
        armL: [1.18, mix(-.10, -.30, abre), mix(1.15, 1.72, abre)],
        bob: Math.sin(t * 1.7) * .02, brow: .25, smile: .5 });
      w.sienta();
      w.cel.position.set(1.6, .76, -2.5);          // el celular se aparta: aquí manda el chocolate
      encuadra(w, { cx: -1.80, yBot: .78, yTop: 1.2, ancho: 3.9, cz: -1.45, tilt: .34 });
      w.focusOn(w.choco, .2); w.aperture = .00034;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 960, .80, '26,20,10');
      const p = P(lt, this);
      head(L, 'Meses sin intereses', ['La compra', 'se parte en 12'], null, TINTA, lt, ORO);
      casillas(L, 1, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, 'Un cuadro de chocolate = un mes', 90, 1000, ORO, L.seg(p, .58, .74));
    } },

  // 5 · MEDIO. "Mientras pagas" (los cuadros SIGUEN yéndose, en el mismo cuadro: el pago se ve
  // ocurriendo) · "ese dinero sigue en Cetes al 6.2" (la línea del celular sube) · "unos 400 pesos
  // extra en el año" (el contador corre a $403).
  { id: 'cetes', world: 'casa', d: 8, sfx: [[.80, 'shine', .45]],
    cap: 'Mientras pagas, ese dinero sigue en bonos del gobierno al 6.2 por ciento: unos 400 pesos extra al año.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const paga = L.seg(p, 0, .34);          // "mientras pagas"
      const cetes = L.seg(p, .30, .66);       // "sigue en bonos del gobierno al 6.2"
      const monto = L.eio(L.seg(p, .64, .96)); // "unos 400 pesos extra al año"
      w.cel.position.set(.50, .82, -1.05);
      w.cel.scale.setScalar(mix(.52, .74, L.eio(L.seg(p, 0, .4))));
      w.ventana(.62, t);
      w.calendario(1, .2);
      // LA LIGA NO SE MUEVE (JP, 11 dic 2026): `plazo(1)` la estiraba a 6 unidades sobre la mesa y
      // cruzaba la pantalla entera. Una vez estirada en la escena 4, se queda en sus manos y ahí vive.
      w.estiraLiga(1, 1.80);   // sentado las manos bajan: a 2.16 la liga le cruzaba el cuello
      w.chocolate(1, 3.4 + paga * 4.2);       // se siguen yendo: 3 de 12 → 8 de 12
      w.choMira(1);                           // sigue de cara a cámara: lo levantado no se vuelve a acostar
      w.celular('rendimiento', 403 * monto, Math.max(.3, cetes));
      // la taza se queda, pero del otro lado de la mesa: junto al celular lo tapaba (JP, 11 dic)
      w.taza.position.set(1.10, .93, -2.30); w.orejaT.position.set(.82, .94, -2.30);
      w.humo.position.set(1.10, 1.33, -2.30);
      w.vapor(t); w.humo.visible = true; w.taza.visible = true; w.orejaT.visible = true;
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 6)), head: [.16, -.06, 0],
        armR: [.66, .22, 1.2], armL: [.44, -.2, .95], bob: Math.sin(t * 1.6) * .02, brow: .25, smile: .55 });
      w.sienta();
      // el teléfono casi a pantalla completa (JP, 10 dic 2026): aquí el dato ES la pantalla
      encuadra(w, { cx: -.35, yBot: .72, yTop: 2.52, ancho: 3.5, cz: -1.8, tilt: .14 });
      w.focusOn(w.pant, 0); w.aperture = .00024;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 960, .80, '26,20,10');
      const p = P(lt, this);
      head(L, 'Mientras pagas', ['Tu dinero', 'sigue rindiendo'], null, TINTA, lt, ORO);
      casillas(L, 1, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, 'En México, Certificados de la Tesorería (Cetes)', 90, 936, ORO, L.seg(p, .34, .5), { s: 34 });
      chip(L, 'Supone un saldo promedio de $6,500', 90, 1000, ORO, L.seg(p, .66, .8));
      fuente(L, 'Cetes 28 días 6.20% · Banxico, subasta del 8 dic 2026', L.seg(p, .34, .5));
    } },

  // ============ MUNDO 3 · LA CALLE DE LOS TRES NEGOCIOS ============
  // 6 · GENERAL. "El segundo: puntos" (enciende la casilla 2) · "por lo que ya compras" (entra a la
  // despensa y PAGA: la primera moneda al contador). Nada de enseñar lo que no pasa.
  { id: 'calle', world: 'calle', d: 5,
    cap: 'El segundo: puntos por lo que ya compras.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const llega = L.eio(L.seg(p, .14, .72));   // camina hacia la despensa
      w.bomba_pant();
      w.celular('puntos', 0, .9);
      w.canjea([0, 0, 0]);
      w.compras.forEach(c => c.visible = false);
      w.mueve(t, q); if (w.firmamento) w.firmamento(t);
      w.per.position.set(mix(-11.0, -9.6, llega), .3, 1.5); w.per.rotation.y = Math.PI / 2;
      L.pose(w.per, { walk: llega < .98 ? q * 4.4 : null, amp: .42, lid: Math.max(.13, L.blink(q, 4)),
        head: [0, mix(-.4, -.1, llega), 0], armL: [.2, -.16, .4], bob: 0, brow: .15, smile: .35 });
      w.cel.visible = false;
      encuadra(w, { cx: -5.2, yBot: 0, yTop: 5.6, ancho: 15.5, cz: -.6, tilt: 1.1 });
      w.focusOn(w.per, 1.4); w.aperture = .00012;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1000, .94, '20,24,12');
      const p = P(lt, this);
      head(L, 'Ventaja 2 · puntos', ['Por lo que', 'ya compras'], null, TINTA, lt, ORO);
      casillas(L, L.seg(p, .1, .3) > .5 ? 2 : 1, 1, ['Tiempo', 'Puntos', 'Beneficios']);
    } },

  // 7 · AMERICANO. "La despensa" (sale con la bolsa, el contador salta) · "la gasolina" (paga en la
  // bomba, salta otra vez) · "el café" (recoge el vaso, tercer salto) · "cada compra te suma
  // recompensas" (el contador llega a 9,600).
  { id: 'compras', world: 'calle', d: 8, sfx: [[.26, 'coins', .55, .5]],
    cap: 'Despensa, gasolina, café: cada compra te suma recompensas.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const uno = L.seg(p, .02, .30);    // "la despensa"
      const dos = L.seg(p, .34, .62);    // "la gasolina"
      const tres = L.seg(p, .66, .94);   // "el café"
      const suma = L.seg(p, .88, 1);     // "cada compra te suma recompensas"
      // UN local por trozo de frase, y en cada uno la compra COMPLETA: camina a la puerta, saca la
      // tarjeta, entra y sale con lo que compró (JP, 11 dic 2026). Antes cruzaba los tres locales en
      // ocho segundos y parecía que corría; ahora el salto de local cae justo en el corte de frase.
      const i = tres > .001 ? 2 : dos > .001 ? 1 : 0;
      const k = [uno, dos, tres][i], XS = [-8.4, 0, 8.4], bx = XS[i];
      const entra = L.eio(L.clamp(k / .34));          // de la banqueta a la puerta
      const sale = L.eio(L.clamp((k - .52) / .48));   // de la puerta a la banqueta, ya con la compra
      const dentro = entra * (1 - sale);              // 1 = está adentro, tapado por la fachada
      const paga = L.seg(k, .24, .50);                // saca la tarjeta en la puerta
      // menos camino por local (JP, 11 dic): antes recorría 2.2 unidades en 1.6 s y parecía que
      // corría. El primero arranca donde lo dejó la escena 6, pegado a la despensa.
      const acerca = i === 0 ? 1.1 : 1.6;
      const px = bx - mix(acerca, 0, entra) + sale * 1.2;
      const pz = mix(1.5, -3.2, dentro);   // -2.2 lo dejaba a medio salir: ahora entra completo
      const andando = k < .36 || k > .54;
      const comprados = 3 * (i / 3 + sale / 3);       // 0..3 compras hechas
      const puntos = 9600 * L.clamp(comprados / 3 * .84 + L.eio(suma) * .16);
      w.bomba_pant();
      w.celular('puntos', puntos, 1);
      w.canjea([0, 0, 0]);
      // lo comprado NO se desaparece: lo que ya salió del local se queda en su mano
      const tiene = j => (j < i) || (j === i && sale > .12);
      w.compras[0].visible = tiene(0); w.compras[0].position.set(px - .50, .92, pz + .30);
      w.compras[1].visible = tiene(1); w.compras[1].position.set(px - .58, .78, pz - .10);
      w.compras[2].visible = tiene(2); w.compras[2].position.set(px + .44, 1.30, pz + .42);
      // la tarjeta, en la mano, en CADA compra
      w.tarj.visible = paga > .02 && sale < .22 && dentro < .9;
      w.tarj.position.set(px + .58, 1.50, pz + .72);   // por delante del cuerpo, no dentro
      w.tarj.rotation.set(-.12, Math.PI / 2 - .55, .1);
      w.tarj.scale.setScalar(L.back(paga) * .9);
      w.mueve(t, q); if (w.firmamento) w.firmamento(t);
      // en este plano cerrado nadie se cruza con él: los que pasan se quedan fuera del encuadre
      w.gente[0].position.set(px - 8.2, .3, 2.6);
      w.gente[1].position.set(px + 8.6, .3, 3.4);
      w.per.position.set(px, .3, pz);
      w.per.visible = dentro < .88;   // adentro no se asoma: lo tapa la fachada y además se apaga
      w.per.rotation.y = mix(Math.PI / 2, Math.PI, dentro);
      L.pose(w.per, { walk: andando ? q * 4.2 : null, amp: .40, lid: Math.max(.13, L.blink(q, 4)),
        head: [mix(0, .18, paga), mix(-.25, 0, dentro), 0],
        armR: [mix(.3, 1.12, paga), .22, mix(.9, 1.3, paga)],
        armL: [.22, -.18, .5, 1], brow: .2, smile: .5 });
      // el celular entra cuando SALE del local: primero paga, luego ve subir los puntos
      w.cel.visible = sale > .26; w.cel.scale.setScalar(.50);
      w.cel.position.set(px + .98, 1.66, pz + .96); w.cel.rotation.set(-.12, -.52, -.1);
      encuadra(w, { cx: px + .35, yBot: .3, yTop: 3.4, ancho: 5.9, cz: 1.6, tilt: .4 });
      w.focusOn(w.per, 1.3); w.aperture = .00022;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1000, .94, '20,24,12');
      const p = P(lt, this);
      head(L, 'Compras de siempre', ['Cada compra', 'te suma puntos'], null, TINTA, lt, ORO);
      casillas(L, 2, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, 'Supone 1% sobre $8,000 al mes', 90, 1150, '#A8C070', L.seg(p, .84, .96));
    } },

  // 8 · DETALLE. "Y las canjeas" (la pantalla de recompensas) · "por vuelos" (se levanta el avión) ·
  // "ropa" (la camiseta) · "o un concierto" (el boleto). Cada premio en SU palabra.
  { id: 'canje', world: 'calle', d: 6, sfx: [[.22, 'rise', .5]],
    cap: 'Y las canjeas por vuelos, ropa o un concierto.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const vuelo = L.seg(p, .22, .46);    // "por vuelos"
      const ropa = L.seg(p, .46, .68);     // "ropa"
      const conci = L.seg(p, .68, .92);    // "o un concierto"
      w.bomba_pant();
      w.celular('catalogo', 9600, 1, [vuelo, ropa, conci]);
      w.compras[0].visible = true; w.compras[0].position.set(2.65, 1.06, 1.75);
      w.compras[1].visible = false;
      w.compras[2].visible = true; w.compras[2].position.set(4.1, 1.3, 1.72);
      w.mueve(t, q); if (w.firmamento) w.firmamento(t);
      // en este plano cerrado nadie cruza por delante del celular
      w.gente[0].position.x = -11.5 + ((t * 1.3) % 5); w.gente[1].position.x = 13.5 - ((t * 1.08) % 5);
      w.per.position.set(3.1, .3, 1.5); w.per.rotation.y = Math.PI / 2 - .5;
      L.pose(w.per, { walk: null, lid: Math.max(.13, L.blink(q, 4)), head: [.3, -.15, 0],
        armR: [1.05, .22, 1.35], armL: [.3, -.18, .7], bob: Math.sin(t * 1.7) * .02, brow: .3, smile: .6 });
      w.cel.visible = true; w.cel.scale.setScalar(mix(.62, .92, L.eio(L.seg(p, 0, .3))));
      w.cel.position.set(3.88, 1.78, 2.42); w.cel.rotation.set(-.1, -.46, -.08);
      w.canjea([vuelo, ropa, conci]);
      encuadra(w, { cx: 4.05, yBot: 1.00, yTop: 2.66, ancho: 2.90, cz: 2.15, tilt: .1 });
      w.focusOn(w.pant, 0); w.aperture = .00036;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1000, .94, '20,24,12');
      const p = P(lt, this);
      head(L, 'Y las canjeas', ['Vuelos, ropa', 'o un concierto'], null, TINTA, lt, ORO);
      casillas(L, 2, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, '9,600 puntos ≈ $960', 90, 1000, '#A8C070', L.seg(p, .3, .44));
    } },

  // ============ MUNDO 4 · LA SALA DEL AEROPUERTO ============
  // 9 · GENERAL. "El tercero: los beneficios" (casilla 3) · "descuentos" (enciende la pantalla de
  // descuentos) · "eventos" (la del concierto) · "y salas de aeropuerto" (la cámara abre al
  // ventanal y pasa un avión despegando).
  { id: 'sala', world: 'sala', d: 7,
    cap: 'El tercero: los beneficios. Descuentos, eventos y salas de aeropuerto.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const desc = L.seg(p, .22, .44);    // "descuentos"
      const even = L.seg(p, .46, .66);    // "eventos"
      const salas = L.eio(L.seg(p, .66, 1)); // "y salas de aeropuerto"
      w.ventanal(t); w.vuelos(t);
      w.pantallas(even, desc);            // pant[0] = eventos · pant[1] = descuentos
      w.servicio(0, t, q);
      w.concierge(0); w.rotulos(0, 0);
      w.transeuntes(t, q);
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.2, L.blink(q, 8)), head: [.06, mix(.5, -.2, salas), 0],
        armR: [.28, .3, .55], armL: [.24, -.3, .5], bob: Math.sin(t * 1.5) * .025, brow: .2, smile: .5 });
      // la sala es un cuarto, no una catedral: el plano se cierra para que no se coma el techo
      // (JP, 11 dic 2026: "se ve demasiado arriba la toma, más de la mitad es techo")
      encuadra(w, { cx: mix(-.1, 1.0, salas), yBot: mix(2.3, .2, salas), yTop: mix(6.0, 5.2, salas), ancho: mix(8.2, 9.8, salas), cz: -1.4, tilt: .45 });
      w.focusOn(w.per, 1.1); w.aperture = .00012;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1000, .96, '14,20,28');
      const p = P(lt, this);
      head(L, 'Ventaja 3 · beneficios', ['Descuentos,', 'eventos y salas'], null, TINTA, lt, ORO);
      casillas(L, L.seg(p, .1, .3) > .5 ? 3 : 2, 1, ['Tiempo', 'Puntos', 'Beneficios']);
    } },

  // 10 · MEDIO. "Visa tiene concierge que te reserva" (al teléfono, entra la confirmación) · "y una
  // sala en el aeropuerto capitalino" (el mesero deja la bebida) · "con 10 accesos al año" (el
  // contador) · "solo en ciertos niveles" (baja la placa y se queda).
  { id: 'concierge', world: 'sala', d: 10, sfx: [[.52, 'pop', .5]],
    cap: 'Visa tiene concierge para tus reservaciones y una sala en el aeropuerto capitalino con 10 accesos al año. Solo en ciertos niveles.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const conc = L.seg(p, .04, .34);     // "Visa tiene concierge para tus reservaciones"
      const serv = L.seg(p, .36, .66);     // "y una sala en el aeropuerto capitalino"
      const acc = L.back(L.seg(p, .66, .84)); // "con 10 accesos al año"
      const placa = L.seg(p, .84, 1);      // "solo en ciertos niveles"
      w.ventanal(t); w.vuelos(t);
      w.pantallas(0, 0);            // su beat ya pasó: liberan la franja del rótulo
      w.concierge(conc);
      w.servicio(serv, t, q);
      w.rotulos(acc, placa);
      w.transeuntes(t, q);
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.22, L.blink(q, 8)),
        head: [mix(.3, .02, serv), mix(-.25, .3, serv), .04],
        armR: [mix(.35, 1.0, conc), .28, mix(.5, 1.35, conc)], armL: [.26, -.3, .5],
        bob: Math.sin(t * 1.5) * .025, brow: .25, smile: .55 });
      encuadra(w, { cx: -1.3, yBot: .55, yTop: 3.3, ancho: 5.2, cz: -.6, tilt: .3 });
      // en este plano los tableros caen en la franja del rótulo: bajan de brillo, nunca se apagan
      w.pant.forEach(p => { p.material.emissiveIntensity *= .40; });
      w.tablero.material.emissiveIntensity *= .40;
      w.focusOn(w.per, 1.0); w.aperture = .00020;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1000, .96, '14,20,28');
      const p = P(lt, this);
      head(L, 'Visa · beneficios', ['Concierge y', '10 accesos al año'], null, TINTA, lt, ORO);
      casillas(L, 3, 1, ['Tiempo', 'Puntos', 'Beneficios']);
      chip(L, 'Según el nivel de la tarjeta', 90, 1150, '#E0B33C', L.seg(p, .86, .98));
      fuente(L, 'visa.com.mx · Visa Digital Concierge y Visa Infinite Lounge T1 (AICM)', L.seg(p, .2, .36));
    } },

  // ============ MUNDO 5 = MUNDO 1 · DE VUELTA A LA CAJA ============
  // 11 · MEDIO. "Este domingo a las 10" (las 6 televisiones se sincronizan) · "cómo elegir tu
  // tarjeta" (entra el título) · "y cuándo la anualidad no vale la pena" (la palabra ANUALIDAD).
  { id: 'aviso', world: 'tienda', d: 6, sfx: [],   // sin 'whoosh': sonaba a hoja rompiéndose (JP, 11 dic)
    cap: 'Este domingo: cómo elegir tu tarjeta y cómo sacarle el mayor provecho.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const sinc = L.seg(p, .06, .34);
      w.pantallas(1, t, Math.max(.3, sinc));
      w.inserta('cre', 1, L.seg(p, .02, .30) * .72); w.terminal('ok', 0);   // la saca: dentro traspasaba la terminal
      w.marca(0, 0); w.estampa(0, 0);
      w.mueve(t, q); w.cajera(t, q);
      w.despeja();   // nadie cruza por delante de él en el aviso
      w.per.position.set(1.3, 0, 3.1); w.per.rotation.y = -.9;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [-.12, .42, 0],
        armR: [.4, .2, .7], armL: [.3, -.2, .6], bob: Math.sin(t * 1.7) * .02, brow: .3, smile: .55 });
      encuadra(w, { cx: 1.1, yBot: .35, yTop: 5.2, ancho: 10.2, cz: -3.4, tilt: .5 });
      w.focusOn(w.tv[1], 0); w.aperture = .00014;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 960, .82, '10,16,22');
      const p = P(lt, this);
      head(L, 'Este domingo', ['Cómo elegir', 'tu tarjeta'], null, TINTA, lt, ORO);
      chip(L, 'Y cómo sacarle el mayor provecho', 90, 1000, ORO, L.seg(p, .5, .68));
    } },

  // 12 · PRIMER PLANO. "¿Tu tarjeta te da más" (paga con la de crédito y sale la palomita; las tres
  // casillas llenas) · "de lo que te cuesta?" (crece la columna TE CUESTA y se encoge de hombros).
  { id: 'cierre', world: 'tienda', d: 5, sfx: [[.20, 'rise', .5]],
    cap: '¿Tu tarjeta te da más de lo que te cuesta?',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const palo = L.back(L.seg(p, .10, .34));
      const duda = L.eio(L.seg(p, .52, .9));
      const vaiven = Math.sin(t * 4.2);
      w.pantallas(1, t, .22);
      w.inserta('cre', 1, L.seg(p, .02, .30) * .72); w.terminal('ok', 0);   // la saca: dentro traspasaba la terminal
      w.mano.position.y -= .40;    // la tarjeta tapaba la palomita (JP, 11 dic 2026)
      w.marca(0, palo); w.estampa(0, 0);
      w.mueve(t, q); w.cajera(t, q);
      w.despeja();
      w.per.position.set(1.3, 0, 3.1); w.per.rotation.y = -.22;
      // hace algo: guarda la tarjeta y se encoge de hombros preguntando
      L.pose(w.per, { walk: null, lid: Math.max(.16, L.blink(q, 4)),
        head: [mix(.1, -.04, duda), mix(-.2, .02, duda), vaiven * .015],
        armR: [mix(.95, .3, duda) + duda * .3 * vaiven, mix(.3, .62, duda), mix(1.3, .2, duda)],
        armL: [.24 + duda * (.3 + .25 * vaiven), mix(-.18, -.6, duda), .3],
        lean: .02, bob: Math.sin(t * 1.9) * .03, brow: .2 + duda * .35, smile: .35 + duda * .25 });
      encuadra(w, { cx: 1.6, yBot: 1.15, yTop: ALTO_PERSONA - .05, ancho: 2.9, cz: 2.9, tilt: .1 });
      w.focusOn(w.per, 2.0); w.aperture = .00030;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 1120, .93, '10,16,22');
      const p = P(lt, this);
      casillas(L, 3, L.seg(p, 0, .2), ['Tiempo', 'Puntos', 'Beneficios']);
      // la pregunta de la casa, centrada en serif itálica
      let s = 86; const q1 = '¿Tu tarjeta te da más', q2 = 'de lo que te cuesta?';
      while (s > 54 && (L.tw(q1, { f: L.F.s, it: true, w: 400, s }) > 900 || L.tw(q2, { f: L.F.s, it: true, w: 400, s }) > 900)) s -= 2;
      L.rise(q1, 540, 470, L.seg(p, .08, .5), { f: L.F.s, it: true, w: 400, s, al: 'center', c: TINTA });
      L.rise(q2, 540, 470 + s * 1.12, L.seg(p, .3, .76), { f: L.F.s, it: true, w: 400, s, al: 'center', c: ORO });
      L.txt('Desde la costa, todo se ve con claridad.', 540, 1792, { s: 30, al: 'center', c: TINTA, a: .82 });
      L.txt('Información educativa. No es recomendación de compra ni de venta.', 540, 1844, { s: 22, al: 'center', c: TINTA, a: .62 });
    } },
];

export default { id: '2026-12-10-TARJETA-historia', title: 'Deja de pagar con débito', tail: 1.2, worlds, scenes };
