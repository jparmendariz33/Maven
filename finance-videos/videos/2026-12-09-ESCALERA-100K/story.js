// La escalera de los cien mil — historia 3D vertical "Costa Diorama v2"
// Guion aprobado por JP el 8 dic 2026: videos/2026-12-09-ESCALERA-100K/guion.md
// Sustituye al short 2026-12-07-CUENTA-100K, que JP rechazó entero.
//
// MOTOR: el contador. Dos fichas fijas arriba (AÑOS / VALOR) que suben con la voz.
// La gráfica es una ESCALERA DE CUATRO ESCALONES que el personaje sube (convención de la casa).
// Cada escalón vale $100,000 más, pero es MÁS ANGOSTO que el anterior, porque su ancho es el TIEMPO
// que cuesta. Esa es toda la tesis del video y se ve antes de entenderse.
//
// ARITMÉTICA ($500/mes al 10% anual, verificada el 8 dic 2026 — ver guion.md):
//   $100,000 → 9 años 10 meses   (aportado $59,095)
//   $200,000 → 4 años 11 meses   (aportado $88,346)
//   $300,000 → 3 años 3 meses    (aportado $107,953)
//   $400,000 → 2 años 6 meses    (aportado $122,721)
// El primer tramo tarda EXACTAMENTE 4.00 veces lo que el cuarto. El 10% es un supuesto nuestro:
// va rotulado "supone 10% anual · ilustrativo" en todas las escenas.
//
// REUSO (JP, 8 dic: "vete a los videos que ya hemos hecho para ver si te puedes ahorrar trabajo"):
//   · 2026-11-26-COMPUESTO-historia → la escalera de billetes, las huellas, el contador, la ciudad
//     que crece, el personaje que trepa, encuadra(), head(), fichas(), apunta(), linea2().
//   · 2026-11-14-JOBS-historia      → el banco de trabajo con su lámpara (la escena favorita de JP),
//     aquí al pie de la escalera: es DÓNDE EMPIEZAS. No se nombra ningún garaje ni ningún año.
//   · 2026-11-24-BIMBO-historia     → la ciudad escalonada que enciende ventanas.
// Ningún lugar real se nombra ni se cita (JP, 8 dic: "no pongas la ciudad de Buenos Aires y no
// mencionas que ni siquiera es Buenos Aires porque no tiene nada que ver con este video").
//
// UNA SOLA PALETA (regla de JP del 20 nov, que la versión rechazada rompió cuatro veces):
// la familia AZUL, de noche a amanecer. Cambia la LUZ, no el tono. El arco de luz ES la historia.

const P = (lt, s) => lt / (s.t1 - s.t0);
const mix = (a, b, k) => a + (b - a) * k;
const cam = (w, pos, tgt) => { w.cam.position.set(...pos); w.cam.lookAt(...tgt); };

// ---------------------------------------------------------------- la aritmética, en el código
// JP, 9 dic 2026: "en vez de que el ancho sea el tiempo, que el VOLUMEN del cubo sea el tiempo".
// Cada escalón es un CUBO que vale $100,000, y su volumen son los años que cuesta conseguirlos.
// Lado = raíz cúbica del tiempo: el primero tarda 4.00 veces lo que el último, así que tiene
// 4 veces su volumen y 1.59 veces su lado. Y como cada cubo vale lo mismo, el cubo que se encoge
// dice "el mismo dinero, menos tiempo" sin una sola palabra.
const K_CUBO = 1.2;
const TRAMOS = [
  { v: 100000, t: 9.85, ap: 59095,  et: '9 años y 10 meses' },
  { v: 200000, t: 4.88, ap: 88346,  et: '4 años y 11 meses' },
  { v: 300000, t: 3.27, ap: 107953, et: '3 años y 3 meses'  },
  { v: 400000, t: 2.46, ap: 122721, et: '2 años y medio'    },
];
const N = TRAMOS.length;
const LADO = i => K_CUBO * Math.cbrt(TRAMOS[i].t);     // 2.57 · 2.04 · 1.78 · 1.62
const ALT = i => TRAMOS.slice(0, i + 1).reduce((a, s, j) => a + LADO(j), 0);  // la cima del escalón i
const PISO = i => i === 0 ? 0 : ALT(i - 1);            // dónde apoya el cubo
const VRDE = i => ALT(i) * TRAMOS[i].ap / TRAMOS[i].v; // lo que pusiste tú: 59% → 31%
const ANCHO = i => LADO(i);
const X0 = i => TRAMOS.slice(0, i).reduce((a, s, j) => a + LADO(j), 0);
const CX = i => X0(i) + ANCHO(i) / 2;
const ANIOS = i => TRAMOS.slice(0, i + 1).reduce((a, s) => a + s.t, 0); // años acumulados
const DER = X0(N);                                     // borde derecho de la escalera
const MEDIO = DER / 2;
const MONTO = n => '$' + Math.round(n).toLocaleString('en-US');

// profundidades: dos niveles, como enseñó la historia del interés compuesto. Atrás la escalera y
// los objetos, enrasados; adelante la huella que sobresale, por donde camina el personaje.
// la cara frontal de TODA la escalera se enrasa aquí; el fondo de cada columna es su propio lado,
// así que el bloque de arriba es un cubo de verdad (ancho = fondo = alto del tramo).
const FRENTE_ESC = 3.5;
const FRENTE_TODO = 5.15, Z_CAMINA = FRENTE_ESC - .6;   // sobre la cara de arriba del cubo

// ---------------------------------------------------------------- zona segura del texto
const TEXTO = .49;
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0 }) {
  const d = Math.max(((yTop - yBot) * aire) / (.536 * (1 - texto)), ancho / .3015);
  const yc = (yBot + yTop) / 2 + .536 * d * texto / 2;
  cam(w, [cx, yc + tilt, cz + d], [cx, yc, cz]);
  return d;
}

// JP, 9 dic: "tiene que subir viendo hacia su frente, o sea, hacia subir las escaleras".
// El cuerpo gira hacia donde camina y la cabeza casi no lo contradice (a 60 grados la cara se rompe).
const MIRA_CAMARA = -.12, MIRA_SUBIENDO = -.10, CUERPO_SUBE = .62;
const ALTO_PERSONA = 2.35;          // medido: cuello 1.62 + radio de cabeza .62 + pelo
const AHORRADOR = { shirt: '#3E7A5E', pants: '#2E3A47', shoes: '#E8E3D8', hair: '#2A1D14', hairStyle: 'short', seed: 31 };

const worlds = {
  // UN SOLO MUNDO. El banco de trabajo vive al pie de la escalera: no hace falta otro mundo para
  // "dónde empiezas", y así la paleta no salta ni una vez.
  camino(L) {
    const { THREE, clay2, rbox } = L;
    const w = L.cineWorld({ bg: '#17233F', bg2: '#0E1526', floor: '#1B3A24', fog: [60, 440],
      hemi: .54, key: 2.6, keyPos: [-16, 22, 18], keyCol: '#FFE9C4', rim: 1.8, rimPos: [14, 12, -8], rimCol: '#8FB6E8', fill: .42 });

    // ---- los billetes (JP, 27 nov: "al final simboliza el dinero, valdría la pena poner el símbolo")
    const ALTO_BILLETE = .42;
    const texBillete = L.canvasTex((g, cw, ch) => {
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, cw, ch);
      g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = Math.max(2, ch * .085);
      g.beginPath(); g.moveTo(0, ch * .05); g.lineTo(cw, ch * .05);
      g.moveTo(0, ch * .95); g.lineTo(cw, ch * .95); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.30)'; g.font = `900 ${Math.round(ch * .62)}px Unbounded`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', cw * .5, ch * .54);
      g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = Math.max(1, ch * .03);
      g.strokeRect(cw * .08, ch * .2, cw * .84, ch * .6);
    }, 192, 112);
    // rbox sale de ExtrudeGeometry: sus UV están en unidades del MUNDO, así que repeat = 1/medida
    // da exactamente un billete por ese tramo, mida lo que mida la barra.
    const vestir = (mat, anchoCara) => {
      const t = texBillete.clone(); t.needsUpdate = true;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / anchoCara, 1 / ALTO_BILLETE);
      const m = mat.clone(); m.map = t; return m;
    };

    // ---- LA ESCALERA: cuatro escalones. Verde abajo (tu depósito), dorado arriba (los intereses).
    w.pasos = [];
    for (let i = 0; i < N; i++) {
      const an = ANCHO(i), g = new THREE.Group();
      const zc = FRENTE_ESC - an / 2;          // enrasada al frente: el fondo de la columna es su lado
      const mv = vestir(clay2('#4E9E6A', .62), an), mo = vestir(clay2('#E0B24B', .42), an);
      const verde = rbox(an, 1, an, .04, mv); verde.position.set(0, .5, zc); g.add(verde);
      const oro = rbox(an, 1, an, .04, mo); oro.position.set(0, .5, zc); g.add(oro);
      g.position.set(CX(i), 0, 0); g.visible = false; w.scene.add(g);
      w.pasos.push({ g, verde, oro, mv, mo, i });
    }
    // k 0..N: cuántos escalones están construidos (con decimales, el que está creciendo)
    w.construye = (k) => {
      w.pasos.forEach((b, i) => {
        const q = Math.max(0, Math.min(1, k - i));
        if (q <= .001) { b.g.visible = false; return; }
        b.g.visible = true;
        const tot = ALT(i) * q, vrd = Math.min(VRDE(i) * q, tot), oro = Math.max(.001, tot - vrd);
        b.verde.scale.y = Math.max(.001, vrd); b.verde.position.y = vrd / 2;
        b.oro.scale.y = oro; b.oro.position.y = vrd + oro / 2;

        b.mv.map.repeat.y = Math.max(.08, vrd) / ALTO_BILLETE; b.mv.map.offset.y = b.mv.map.repeat.y / 2;
        b.mo.map.repeat.y = oro / ALTO_BILLETE; b.mo.map.offset.y = b.mo.map.repeat.y / 2;
      });
    };

    // ---- el monto encima de cada escalón. Sale de TRAMOS, así que nunca discrepa del contador.
    // label3d usa `ink` y `font` (cadena CSS), nunca `fg`/`size`; y el texto que no cabe en `pw` se
    // recorta: caracteres × 0.62 × tamaño + ls × caracteres ≤ pw. "$400,000" son 8 → 8×.62×200+8×2 = 1,008.
    w.montos = TRAMOS.map((s, i) => {
      const m = L.label3d(MONTO(s.v), 2.3, .52, { bg: '#0E1A24', ink: '#F2C84B', font: '800 200px Unbounded', ls: 2, pw: 2048 });
      m.position.set(CX(i), ALT(i) + .5, FRENTE_TODO - .2);   // pegado al escalón, no flotando
      m.visible = false; w.scene.add(m); return m;
    });
    w.monto = (i, v) => { w.montos[i].visible = v > .02; w.montos[i].scale.setScalar(Math.max(.001, v)); };

    // ---- CUÁNTO TIEMPO COSTÓ ESE CUBO, escrito en la cara del cubo (JP, 9 dic 2026: "pon en texto
    // que se tarda diez años, y cuando aparezca la de 200,000 pon cuánto tiempo te tardaste, porque
    // no se está entendiendo"). Va en la cara FRONTAL del bloque de arriba —que es el cubo cuyo
    // volumen ES el tiempo—, no flotando: así el número y el tamaño dicen lo mismo en el mismo sitio.
    // Y como el personaje camina por ENCIMA del cubo (y ≥ ALT(i)), nunca lo tapa.
    w.tiempos = TRAMOS.map((s, i) => {
      const an = LADO(i) * .94;
      const m = L.label3d(s.et, an, an * .24, { bg: '#0E1A24', ink: '#EFE7D4', font: '800 150px Unbounded', ls: 2, pw: 2048 });
      m.position.set(CX(i), PISO(i) + LADO(i) * .5, FRENTE_ESC + .04);
      m.visible = false; w.scene.add(m); return m;
    });
    w.tiempo = (i, v) => { w.tiempos[i].visible = v > .02; w.tiempos[i].scale.setScalar(Math.max(.001, v)); };
    w.tiempoTodos = (v) => TRAMOS.forEach((s, i) => w.tiempo(i, v));

    // ---- los dos rotulos del ultimo escalon: cuanto pusiste tu y cuanto pago el interes. Van
    // PEGADOS a la columna, a la z de su cara frontal, porque una etiqueta 2D con coordenadas de
    // pixel adivinadas apunta al aire (pasó en la primera maqueta).
    const rotulo = (txt, col, y) => {
      const m = L.label3d(txt, 4.0, .5, { bg: '#0E1A24', ink: col, font: '800 110px Unbounded', ls: 2, pw: 3072 });
      m.position.set(CX(N - 1) - 2.4, y, FRENTE_TODO - .1);
      m.visible = false; w.scene.add(m); return m;
    };
    w.rotVerde = rotulo(MONTO(TRAMOS[N - 1].ap) + ' · lo que pusiste tú', '#6FD093', VRDE(N - 1) / 2);
    w.rotOro = rotulo(MONTO(TRAMOS[N - 1].v - TRAMOS[N - 1].ap) + ' · lo que pagó el interés', '#F2C84B',
      VRDE(N - 1) + (ALT(N - 1) - VRDE(N - 1)) / 2);
    w.rotula = (a, b) => {
      w.rotVerde.visible = a > .02; w.rotVerde.scale.setScalar(Math.max(.001, a));
      w.rotOro.visible = b > .02; w.rotOro.scale.setScalar(Math.max(.001, b));
    };

    // ---- EL BANCO DE TRABAJO con su lámpara (de la historia de Steve Jobs). Al pie de la escalera:
    // dónde empiezas. Sin herramientas: una libreta y una luz.
    w.banco = new THREE.Group();
    const tabla = rbox(2.4, .16, 1.1, .04, clay2('#6B4A33', .6)); tabla.position.y = .92; w.banco.add(tabla);
    [[-1.0, -.4], [1.0, -.4], [-1.0, .4], [1.0, .4]].forEach(([a, b]) => {
      const pata = rbox(.14, .92, .14, .03, clay2('#51382600'.slice(0, 7), .7));
      pata.position.set(a, .46, b); w.banco.add(pata);
    });
    const libreta = rbox(.6, .04, .44, .02, clay2('#EFE7D4', .8));
    libreta.position.set(-.45, 1.02, .05); w.banco.add(libreta);
    // la lámpara BRILLA sola: iluminada solo por la escena queda como un cartel apagado
    const base = rbox(.34, .07, .3, .03, clay2('#2E3A47', .55)); base.position.set(.9, 1.03, -.18); w.banco.add(base);
    const brazo = rbox(.06, .62, .06, .02, clay2('#2E3A47', .5)); brazo.position.set(.9, 1.35, -.18); brazo.rotation.z = .22; w.banco.add(brazo);
    const pantalla = new THREE.Mesh(new THREE.ConeGeometry(.3, .4, 20, 1, true), clay2('#C94F3C', .5));
    pantalla.material.side = THREE.DoubleSide;
    pantalla.position.set(.72, 1.66, -.18); pantalla.rotation.z = 2.75;   // volcada hacia la libreta
    w.banco.add(pantalla);
    const foco = new THREE.Mesh(new THREE.SphereGeometry(.13, 14, 12), clay2('#FFF3D0', .3));
    foco.material = foco.material.clone();
    foco.material.emissive = new THREE.Color('#FFD9A0'); foco.material.emissiveIntensity = 1.8;
    foco.position.set(.6, 1.5, -.18); w.banco.add(foco);
    w.luzBanco = new THREE.PointLight('#FFD9A0', 0, 9, 2);
    w.luzBanco.position.set(.5, 1.42, .1); w.banco.add(w.luzBanco);
    // JP, 9 dic: el personaje se transponía con la mesa. La mesa mide 2.4 de ancho centrada aquí,
    // así que ocupa de -5.4 a -3.0 y el personaje (en -2.1) ya no la toca. Son objetos sólidos.
    w.banco.position.set(-4.2, 0, Z_CAMINA + .1); w.scene.add(w.banco);
    w.enciende = (k) => { w.luzBanco.intensity = 7 * k; foco.material.emissiveIntensity = .3 + 1.6 * k; };

    // ---- LA CASA, hito al pie del escalón 2. Un hito, una vez puesto, NO se vuelve a esconder.
    const premio = (o, i, z = 0) => { o.userData.k = o.scale.x || 1; o.scale.setScalar(.001);
      o.position.set(CX(i), ALT(i), z); w.scene.add(o); return o; };
    w.sale = (o, k) => o.scale.setScalar(Math.max(.001, (o.userData.k || 1) * k));
    w.casa = new THREE.Group();
    const cuerpo = rbox(2.0, 1.5, 1.6, .06, clay2('#E8E0CE', .78)); cuerpo.position.y = .75; w.casa.add(cuerpo);
    const techo = rbox(2.3, .5, 1.9, .1, clay2('#9A4B38', .7)); techo.position.y = 1.72; w.casa.add(techo);
    const puerta = rbox(.5, .9, .12, .04, clay2('#6B4A33', .6)); puerta.position.set(-.45, .45, .82); w.casa.add(puerta);
    const vent = rbox(.55, .5, .1, .04, clay2('#FFD79A', .3));
    vent.material = vent.material.clone();
    vent.material.emissive = new THREE.Color('#FFC46A'); vent.material.emissiveIntensity = .9;
    vent.position.set(.5, .85, .82); w.casa.add(vent);
    // la casa mide 1.6 de fondo: su cara frontal queda en z + 0.8. Se enrasa al frente de la huella
    // para que ningún escalón la cruce, y el personaje pasa por delante (z_objeto + fondo/2 < z_persona).
    w.casa.scale.setScalar(.8);
    const terraza = rbox(1.94, .22, 1.94, .06, clay2('#C79A3E', .5));
    terraza.position.set(0, .11, 0); w.casa.add(terraza);      // hijo: coordenadas LOCALES
    w.casa.position.z = 0;
    premio(w.casa, 1, FRENTE_ESC - LADO(1) / 2);               // centrada en la cara de arriba del cubo

    // ---- LA CIUDAD que crece y enciende (de la historia de Bimbo). Y crece con la historia, porque
    // con la cámara a nivel el horizonte cae siempre en el 50% del cuadro: un edificio más alto que
    // la cámara se mete por fuerza en la franja del rótulo, y alejarlo no lo baja.
    const texVentana = L.canvasTex((g, cw, ch) => {
      g.fillStyle = '#0D151D'; g.fillRect(0, 0, cw, ch);
      const cols = 4, rows = 6, mx = cw * .105, my = ch * .085;
      const vw = (cw - mx * (cols + 1)) / cols, vh = (ch - my * (rows + 1)) / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const on = ((r * 7 + c * 5 + (r * c)) % 11) > 3;
        g.fillStyle = on ? '#FFD9A0' : '#1B2836';
        g.fillRect(mx + c * (vw + mx), my + r * (vh + my), vw, vh);
      }
    }, 160, 240);
    const VENT_X = 2.2, VENT_Y = 3.3;
    w.ciudad = new THREE.Group(); w.scene.add(w.ciudad);
    const rng = L.rng(7);
    for (let i = 0; i < 46; i++) {
      const an = 1.4 + rng() * 2.6, al = 2.2 + rng() * 6.2;   // tope 8.4: por debajo de la franja del rotulo
      const b = rbox(an, al, an, .05, clay2(['#24365A', '#1C2A47', '#2B4068', '#17213A'][i % 4], .85));
      b.position.set(-20 + rng() * 60, al / 2, -54 - rng() * 62);
      b.userData.orden = rng(); b.scale.y = .001;
      const t = texVentana.clone(); t.needsUpdate = true;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / VENT_X, 1 / VENT_Y);
      const mv = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color('#FFC46A'), emissiveIntensity: 0, roughness: .7 });
      const v = rbox(an * .86, al * .9, .1, .02, mv);
      v.position.set(0, 0, an / 2 + .05); b.add(v); b.userData.vent = mv;
      w.ciudad.add(b);
    }
    // ---- LAS CALLES Y LOS COCHES. La ciudad era un bosque de torres sin suelo entre ellas; con
    // tres avenidas y faros cruzando, se lee como una ciudad de verdad y además se MUEVE.
    const texCalle = L.canvasTex((g, cw, ch) => {
      g.fillStyle = '#20242B'; g.fillRect(0, 0, cw, ch);
      g.fillStyle = '#2A2F38'; g.fillRect(0, 0, cw, ch * .06); g.fillRect(0, ch * .94, cw, ch * .06);
      g.fillStyle = '#C9B870';
      for (let i = 0; i < 8; i++) g.fillRect(i * cw / 8 + cw * .02, ch * .47, cw * .085, ch * .06);
    }, 256, 64);
    texCalle.wrapS = texCalle.wrapT = THREE.RepeatWrapping; texCalle.repeat.set(9, 1);
    w.calles = new THREE.Group(); w.scene.add(w.calles);
    const Z_CALLE = [-46, -64, -84];
    Z_CALLE.forEach(z => {
      const c = new THREE.Mesh(new THREE.PlaneGeometry(96, 4.4),
        new THREE.MeshStandardMaterial({ map: texCalle.clone(), roughness: .85 }));
      c.material.map.wrapS = c.material.map.wrapT = THREE.RepeatWrapping;
      c.material.map.repeat.set(9, 1);
      c.rotation.x = -Math.PI / 2; c.position.set(8, .06, z); w.calles.add(c);
    });
    w.coches = [];
    const rc = L.rng(61);
    for (let i = 0; i < 9; i++) {
      const g = new THREE.Group();
      const col = ['#C94F3C', '#D9B14F', '#5B7FB8', '#C9C3B5', '#7E8C54'][i % 5];
      const cuerpoC = rbox(1.5, .42, .74, .14, clay2(col, .5)); cuerpoC.position.y = .3; g.add(cuerpoC);
      const techoC = rbox(.8, .3, .66, .12, clay2(col, .45)); techoC.position.set(-.08, .66, 0); g.add(techoC);
      const faro = rbox(.14, .12, .5, .05, clay2('#FFF3D0', .3));
      faro.material = faro.material.clone();
      faro.material.emissive = new THREE.Color('#FFE39A'); faro.material.emissiveIntensity = 1.8;
      faro.position.set(.74, .3, 0); g.add(faro); g.userData.faro = faro;
      const dir = i % 2 ? 1 : -1;
      g.userData.cfg = { z: Z_CALLE[i % 3] + (i % 2 ? 1.0 : -1.0), dir,
        v: .018 + rc() * .022, fase: rc(), esc: 1.5 };
      g.scale.setScalar(1.5); g.rotation.y = dir > 0 ? 0 : Math.PI;
      w.calles.add(g); w.coches.push(g);
    }
    w.trafico = (t, luz) => {
      w.coches.forEach(c => {
        const q = c.userData.cfg, k = ((t * q.v + q.fase) % 1);
        c.position.set(-40 + (q.dir > 0 ? k : 1 - k) * 96, 0, q.z);
        c.userData.faro.material.emissiveIntensity = 1.8 * (1 - luz * .75);
      });
    };

    // JP, 9 dic 2026: "de la nada los edificios se empiezan a aparecer, pero ya deberían de estar
    // desde antes ahí. Igual todas las demás figuras." Tenía razón: la ciudad crecía con `scale.y`
    // y las calles se encendían a mitad del video. Ahora el decorado está COMPLETO desde el cuadro
    // uno y lo único que cambia es la LUZ, que es lo que cuenta la historia (de noche a amanecer).
    // La trampa del horizonte se resolvió por el otro lado: ningún edificio pasa de 8.4 de alto.
    w.ciudad.children.forEach(b => { b.scale.y = 1; });
    w.calles.visible = true;
    w.fondo = (k, luz) => {
      w.ciudad.children.forEach(b => { b.userData.vent.emissiveIntensity = luz * 1.25; });
    };

    // ---- EL PASTO (JP, 9 dic: "un verde medio fuerte, como si fuera pasto... pero como es de
    // noche, bastante oscuro"). Una alfombra propia justo encima del suelo del mundo, con textura
    // de briznas, para no depender del color plano de cineWorld.
    const texPasto = L.canvasTex((g, cw, ch) => {
      g.fillStyle = '#255437'; g.fillRect(0, 0, cw, ch);
      const r = L.rng(19);
      for (let i = 0; i < 900; i++) {
        const x = r() * cw, y = r() * ch, h = 4 + r() * 9, t = r();
        g.strokeStyle = t > .82 ? '#48855A' : t > .45 ? '#2E6440' : '#1B4029';
        g.lineWidth = 1 + r() * 1.4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 5, y - h); g.stroke();
      }
    }, 256, 256);
    texPasto.wrapS = texPasto.wrapT = THREE.RepeatWrapping; texPasto.repeat.set(12, 12);
    const pasto = new THREE.Mesh(new THREE.PlaneGeometry(400, 400),
      new THREE.MeshStandardMaterial({ map: texPasto, color: '#9DBE8C', roughness: .9 }));
    pasto.rotation.x = -Math.PI / 2; pasto.position.y = .012; pasto.receiveShadow = true;
    w.scene.add(pasto);

    // ---- LAS ESTRELLAS. Se apagan al amanecer, con la misma luz que enciende la ciudad.
    const est = new THREE.BufferGeometry(), pts = [];
    const re = L.rng(23);
    for (let i = 0; i < 420; i++) {
      const a = (re() - .5) * 260, b = 16 + re() * 120, c = -120 - re() * 120;
      pts.push(a, b, c);
    }
    est.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    w.estrellas = new THREE.Points(est, new THREE.PointsMaterial({ color: '#EAF2FF', size: .9, sizeAttenuation: true, transparent: true, opacity: .9 }));
    w.scene.add(w.estrellas);

    // ---- LA LUNA QUE SE PONE Y EL SOL QUE SALE. Es el elemento que más trabaja de los tres: el
    // tema del video es el TIEMPO que cuesta cada cien mil, y un cielo que pasa de luna a sol lo
    // dice sin rótulo.
    // OJO, la trampa de siempre: con la cámara a nivel el horizonte cae en el 50% del cuadro, así
    // que CUALQUIER cosa más alta que la cámara se mete en la franja del rótulo, por lejos que
    // esté. La primera versión los puso a y 20 y salieron encima del título. Van BAJOS, por debajo
    // de la altura de la cámara (que en los planos anchos ronda y 8–14), recortados contra la
    // ciudad: un amanecer se ve en el horizonte, no en el cenit.
    const astro = (col, em, r) => {
      const a = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 20), clay2(col, .2));
      a.material = a.material.clone();
      a.material.emissive = new THREE.Color(em); a.material.emissiveIntensity = 1.6;
      w.scene.add(a); return a;
    };
    w.luna = astro('#E8EEF6', '#CFE0F2', 4.2);

    // ---- LOS ÁRBOLES. El video anterior era ciudad y nada más; este pasa en un prado, y unos
    // árboles dan profundidad y escala sin competir con la escalera. Se quedan FUERA del pasillo
    // por donde sube el personaje (de -7 a DER+3) para no taparlo nunca.
    w.arboles = new THREE.Group(); w.scene.add(w.arboles);
    const ra = L.rng(37);
    for (let i = 0; i < 26; i++) {
      const izq = i % 2 === 0;
      const x = izq ? -9 - ra() * 26 : DER + 4 + ra() * 26;
      const z = -6 - ra() * 44, h = 2.2 + ra() * 2.6;
      const t = new THREE.Group();
      const tronco = rbox(.3, h * .42, .3, .08, clay2('#4A3828', .8));
      tronco.position.y = h * .21; t.add(tronco);
      const copa = new THREE.Mesh(new THREE.ConeGeometry(h * .42, h * .78, 9), clay2(['#22502F', '#1B4126', '#2A5C38'][i % 3], .9));
      copa.position.y = h * .62; t.add(copa);
      t.position.set(x, 0, z); w.arboles.add(t);
    }

    // ---- LAS LUCIÉRNAGAS. Sueltas sobre el pasto, de noche. Cuestan nada y es lo que hace que el
    // prado se sienta vivo en vez de una alfombra verde (regla: los objetos están vivos).
    const lg = new THREE.BufferGeometry(), lp = [];
    const rl = L.rng(53);
    for (let i = 0; i < 90; i++) lp.push(-26 + rl() * 60, .4 + rl() * 2.6, 2 + rl() * 26);
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    w.luci = new THREE.Points(lg, new THREE.PointsMaterial({ color: '#FFE39A', size: .16, sizeAttenuation: true, transparent: true, opacity: .9 }));
    w.scene.add(w.luci);

    // ---- LOS AVIONES. Dos, cruzando el cielo a distinta altura y velocidad, con su luz que
    // parpadea. Un objeto que no hace nada es decoración; este cruza y por eso es una escena.
    const avion = (col) => {
      const a = new THREE.Group();
      const cuerpoA = rbox(1.5, .26, .26, .12, clay2(col, .5)); a.add(cuerpoA);
      const alas = rbox(.3, .06, 1.9, .04, clay2(col, .5)); alas.position.x = -.05; a.add(alas);
      const cola = rbox(.22, .5, .06, .04, clay2(col, .5)); cola.position.set(-.62, .3, 0); a.add(cola);
      const luz = rbox(.12, .12, .12, .05, clay2('#FF7A5C', .3));
      luz.material = luz.material.clone();
      luz.material.emissive = new THREE.Color('#FF5B3A'); luz.material.emissiveIntensity = 2;
      luz.position.set(-.1, -.12, .95); a.add(luz); a.userData.luz = luz;
      w.scene.add(a); return a;
    };
    w.aviones = [avion('#C9CFD8'), avion('#AEB7C4')];
    w.aviones[0].userData.cfg = { y: 24, z: -52, v: .055, esc: 2.4, fase: .15 };
    w.aviones[1].userData.cfg = { y: 40, z: -78, v: .034, esc: 3.2, fase: .62 };
    w.cielo = (t, luz, astros = 1) => {
      w.trafico(t, luz);                       // el tráfico va con el cielo: un solo mando por escena
      w.estrellas.material.opacity = Math.max(0, .9 * (1 - luz));
      // la luna baja y el sol sube con la misma luz que enciende la ciudad: un solo mando
      w.luna.position.set(-13, mix(7.5, .5, luz), -96);
      w.luna.material.emissiveIntensity = 1.6 * (1 - luz);
      w.luna.visible = astros > .5 && luz < .96;
      // las luciérnagas parpadean cada una a su ritmo y se apagan al amanecer
      w.luci.material.opacity = Math.max(0, .95 * (1 - luz)) * (.55 + .45 * Math.sin(t * 2.1));
      w.aviones.forEach(a => {
        const c = a.userData.cfg, k = ((t * c.v + c.fase) % 1);
        a.position.set(-140 + k * 280, c.y, c.z);
        a.scale.setScalar(c.esc);
        a.userData.luz.material.emissiveIntensity = (Math.sin(t * 7) > .3 ? 2.4 : .15) * (1 - luz * .7);
      });
    };

    // ---- el personaje
    w.per = L.actor(AHORRADOR); w.per.position.set(-2.1, 0, Z_CAMINA); w.scene.add(w.per);
    // u 0..N = cuántos cubos lleva subidos. Camina por la cara de arriba del cubo y en el último
    // tercio del tramo trepa al siguiente. Sin mini-escalones (JP los quitó): el salto se nota y da
    // igual, porque lo que cuenta es que el cubo de arriba sea más chico.
    w.sube = (u) => {
      const uu = Math.max(0, Math.min(N - .0001, u));
      const i = Math.floor(uu), f = uu - i, j = Math.min(N - 1, i + 1);
      const x = mix(CX(i), CX(j), L.eio(f));
      const y = mix(ALT(i), ALT(j), L.eio(L.seg(f, .35, .9)));
      w.per.position.set(x, y, Z_CAMINA);
    };
    return w;
  },

  // el cierre: la pregunta, en un plano aparte y ya con luz de día
  cierre(L) {
    const { THREE, clay2, rbox } = L;
    const w = L.cineWorld({ bg: '#5A86DA', bg2: '#2B4068', floor: '#3E6B46', fog: [30, 160],
      hemi: .68, key: 3.0, keyPos: [-10, 13, 11], keyCol: '#FFEDD0', rim: 2.0, rimPos: [9, 9, -5], rimCol: '#BBD6F2', fill: .5 });
    const pared = rbox(36, 32, .4, .1, clay2('#2B4068', .9)); pared.position.set(0, 11, -7); w.scene.add(pared);
    const cesped = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), clay2('#4E8A5C', .9));
    cesped.rotation.x = -Math.PI / 2; cesped.position.y = .01; w.scene.add(cesped);
    w.per = L.actor(AHORRADOR); w.per.position.set(0, 0, 1.0); w.scene.add(w.per);
    return w;
  },
};

// ---------------------------------------------------------------- overlay 2D
function head(L, kicker, lineas, pie, ink, lt, acento) {
  L.kicker(kicker, 476, L.seg(lt, .1, .5), ink);
  let ts = 78; while (ts > 46 && lineas.some(l => L.tw(l, { f: L.F.d, w: 800, s: ts }) > 900)) ts -= 2;
  lineas.forEach((l, i) => L.rise(l, 90, 586 + i * 96, L.seg(lt, .25 + i * .1, .8 + i * .1),
    { f: L.F.d, w: 800, s: ts, c: i === lineas.length - 1 && acento ? acento : ink }));
  if (pie) { let ps = 38; while (ps > 22 && L.tw(pie, { f: L.F.b, w: 500, s: ps }) > 900) ps -= 1;
    L.rise(pie, 90, 586 + lineas.length * 96 - 26, L.seg(lt, .7, 1.2), { s: ps, c: ink, a: .8 }); }
}

// las dos fichas del contador: fijas arriba, suben con la voz. Sin ellas no hay formato contador.
function fichas(L, anios, valor) {
  const C = L.C, y = 272, h = 104;
  const ea = anios >= 1 ? Math.floor(anios) + ' a ' + Math.round((anios % 1) * 12) + ' m' : '0';
  [[90, 'AÑOS', ea, L.B.arena],
   [560, 'VALOR', MONTO(valor), '#F2C84B']].forEach(([x, et, v, col]) => {
    C.save(); C.fillStyle = 'rgba(12,20,28,.74)';
    if (C.roundRect) { C.beginPath(); C.roundRect(x, y, 430, h, 26); C.fill(); } else C.fillRect(x, y, 430, h);
    L.txt(et, x + 26, y + 38, { s: 26, c: L.B.arena, a: .72, ls: 3 });
    L.txt(v, x + 26, y + 86, { f: L.F.d, w: 800, s: 54, c: col });
    C.restore();
  });
  // el supuesto va PEGADO a la cifra, en pantalla (regla del número ilustrativo)
  L.txt('$500 al mes · supone 10% anual · ilustrativo', 90, y + h + 30, { s: 24, c: L.B.arena, a: .6 });
}

// la etiqueta que apunta: píldora + línea punteada hasta la cosa que nombra
function apunta(L, texto, px, py, destX, destY, color, k) {
  if (k <= 0) return;
  const C = L.C;
  C.save(); C.globalAlpha *= k;
  C.strokeStyle = color; C.lineWidth = 4; C.setLineDash([12, 10]);
  C.beginPath(); C.moveTo(px, py); C.lineTo(destX, destY); C.stroke();
  C.setLineDash([]);
  C.beginPath(); C.arc(destX, destY, 9, 0, 7); C.fillStyle = color; C.fill();
  let s = 34; while (s > 22 && L.tw(texto, { f: L.F.b, w: 700, s }) + 52 > 620) s -= 1;
  const an = L.tw(texto, { f: L.F.b, w: 700, s }) + 52;
  C.fillStyle = 'rgba(12,20,28,.9)';
  if (C.roundRect) { C.beginPath(); C.roundRect(px - an / 2, py - 32, an, 60, 30); C.fill(); }
  C.strokeStyle = color; C.lineWidth = 3;
  if (C.roundRect) { C.beginPath(); C.roundRect(px - an / 2, py - 32, an, 60, 30); C.stroke(); }
  L.txt(texto, px, py + 8, { f: L.F.b, w: 700, s, al: 'center', c: '#EFE7D4' });
  C.restore();
}

// chip de texto FIJO (JP, 9 dic 2026: las pildoras con linea punteada "se salen o se tapan, no
// quedan bien fijadas con los cubos"). La causa era de fondo: `apunta` dibuja en pixeles fijos
// mientras la camara se aleja durante la escena, asi que la punta se despega del cubo que nombra.
// Lo que de verdad va pegado a un cubo ahora se dibuja EN 3D (w.tiempos); lo que es una nota del
// narrador se queda quieto aqui, en su carril, sin linea que apuntar y sin nada que tapar.
function chip(L, texto, x, y, col, k) {
  if (k <= 0) return;
  const C = L.C;
  C.save(); C.globalAlpha *= k;
  let s = 36; while (s > 24 && L.tw(texto, { f: L.F.b, w: 700, s }) + 56 > 880) s -= 1;
  const an = L.tw(texto, { f: L.F.b, w: 700, s }) + 56;
  C.fillStyle = 'rgba(12,20,28,.88)';
  if (C.roundRect) { C.beginPath(); C.roundRect(x, y - 34, an, 64, 32); C.fill();
    C.strokeStyle = col; C.lineWidth = 3; C.beginPath(); C.roundRect(x, y - 34, an, 64, 32); C.stroke(); }
  L.txt(texto, x + 28, y + 8, { f: L.F.b, w: 700, s, c: '#EFE7D4' });
  C.restore();
}

// LAS CUATRO VECES, con eje de tiempo (JP, 9 dic 2026: "cuando digas que te costo 4 veces menos
// que el primero, ponlo tambien en texto visual, que se vea con la grafica representado; hasta pon
// ejes, eje X, eje Y"). Dos barras sobre un MISMO eje de anios: la de arriba mide 9.85 anios y la
// de abajo 2.46. La de arriba es exactamente cuatro veces la de abajo, y eso se ve sin leer nada.
function compara4(L, k) {
  if (k <= 0) return;
  const C = L.C, X = 96, W = 752, ESC = W / 10.4, Y = 1152;
  C.save(); C.globalAlpha *= k;
  C.fillStyle = 'rgba(12,20,28,.93)';
  if (C.roundRect) { C.beginPath(); C.roundRect(X - 26, Y - 86, W + 76, 300, 28); C.fill(); }
  L.txt('LO QUE CUESTA CADA CIEN MIL', X, Y - 46, { s: 24, c: TINTA, a: .72, ls: 3 });
  [[0, 'El primero', TRAMOS[0].t, TRAMOS[0].et, ORO],
   [96, 'El último', TRAMOS[N - 1].t, TRAMOS[N - 1].et, VRD]].forEach(([dy, et, anios, txt, col]) => {
    const an = anios * ESC, y = Y + dy;
    C.fillStyle = 'rgba(239,231,212,.14)';
    if (C.roundRect) { C.beginPath(); C.roundRect(X, y, W, 56, 12); C.fill(); }
    C.fillStyle = col;
    if (C.roundRect) { C.beginPath(); C.roundRect(X, y, an, 56, 12); C.fill(); }
    L.txt(et, X + 14, y + 38, { f: L.F.b, w: 700, s: 30, c: '#0E1A24' });
    // si la barra es larga, el plazo va DENTRO: fuera se salía del panel (la de 9 años llegaba al borde)
    const cabe = X + an + 18 + L.tw(txt, { f: L.F.b, w: 700, s: 30 }) < X + W;
    if (cabe) L.txt(txt, X + an + 18, y + 38, { f: L.F.b, w: 700, s: 30, c: col });
    else L.txt(txt, X + an - 14, y + 38, { f: L.F.b, w: 700, s: 30, c: '#0E1A24', al: 'right' });
  });
  // el eje X: anios, con sus marcas. Es el eje que hace que las dos barras se puedan comparar.
  const yE = Y + 186;
  C.strokeStyle = 'rgba(239,231,212,.55)'; C.lineWidth = 3;
  C.beginPath(); C.moveTo(X, yE); C.lineTo(X + W, yE); C.stroke();
  for (let a = 0; a <= 10; a += 2) {
    const x = X + a * ESC;
    C.beginPath(); C.moveTo(x, yE); C.lineTo(x, yE + 12); C.stroke();
    L.txt(a === 0 ? '0' : a + '', x, yE + 42, { s: 24, c: TINTA, a: .7, al: 'center' });
  }
  L.txt('años', X + W + 10, yE + 42, { s: 24, c: TINTA, a: .7 });
  C.restore();
}

const ORO = '#F2C84B', VRD = '#6FD093', TINTA = '#EFE7D4';

function linea2(L, txt, y, k, col) {
  let ts = 78; while (ts > 44 && L.tw(txt, { f: L.F.d, w: 800, s: ts }) > 900) ts -= 2;
  L.rise(txt, 90, y, k, { f: L.F.d, w: 800, s: ts, c: col });
}

// Cada escena declara el ESTADO COMPLETO de lo que le importa, no solo lo que cambia: el mundo es
// uno y persiste, así que lo que una escena enciende sigue encendido si nadie lo apaga.
const scenes = [
  // 1 · EL CUARTO · plano medio, de noche, al pie de la escalera. El primer escalón se construye
  // mientras la voz dice lo que tardó; el segundo entra antes de que acabe, visiblemente más corto.
  { id: 'cuarto', world: 'camino', d: 11, sfx: [[.14, 'ticks', .55, .3], [.78, 'thud', .6]], year: null,
    cap: 'Imagina que juntas cien mil dólares. Quinientos al mes, al diez por ciento anual. Te tomó nueve años y diez meses.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      // arranca casi de inmediato: un gancho que empieza con el suelo vacío ya nos costó un video
      const uno = L.eio(L.seg(p, 0, .30));             // se construye el escalón 1
      const dos = L.eio(L.seg(p, .74, 1));             // asoma el 2, más corto
      w.construye(uno + dos);
      w.monto(0, L.back(L.seg(p, .34, .48))); [1, 2, 3].forEach(i => w.monto(i, 0));
      // el tiempo del primer cubo entra con la voz que lo dice
      w.tiempo(0, L.back(L.seg(p, .52, .68))); [1, 2, 3].forEach(i => w.tiempo(i, 0));
      w.rotula(0, 0);
      w.sale(w.casa, 0); w.fondo(.06, .04); w.enciende(1); w.cielo(t, 0, 0);   // plano cerrado: sin luna
      // de pie junto al banco, mirando crecer el escalón: gira la cabeza hacia él cuando sube
      w.per.position.set(-2.1, 0, Z_CAMINA); w.per.rotation.y = .28;
      L.pose(w.per, { armR: [.34, .22, .3], armL: [.30, -.2, .3],
        head: [mix(.12, -.16, uno), MIRA_CAMARA - .18 * uno, 0],
        lid: Math.max(.15, L.blink(q, 4)), brow: .2 + uno * .35, smile: .18 + uno * .2 });
      encuadra(w, { cx: mix(-2.9, -.5, uno), yBot: 0,
        yTop: mix(ALTO_PERSONA + .3, ALT(0) + 1.4, uno),
        ancho: mix(4.2, 6.4, uno), cz: FRENTE_TODO - 1.2, tilt: .4 });
      w.focusOn(w.per, 1.3); w.aperture = .00018;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 890, .66, '8,14,20');
      head(L, 'Interés compuesto', ['Los primeros', 'cien mil dólares'], null, TINTA, lt, ORO);
      linea2(L, 'tardan 9 años y 10 meses', 790, L.seg(lt, 3.4, 4.1), ORO);
      fichas(L, TRAMOS[0].t * L.eio(L.seg(P(lt, this), .30, .62)), TRAMOS[0].v * L.eio(L.seg(P(lt, this), .30, .62)));
    } },

  // 2 · LA ESCALERA SE ACORTA · plano general. Los cuatro escalones, y el personaje trepando.
  // Aquí se narran los cuatro plazos y los cuatro montos: nada queda en pantalla sin voz.
  { id: 'escalera', world: 'camino', d: 13, sfx: [[.30, 'steps', .6, .5], [.92, 'shine', .5]], year: null,
    cap: 'Los cien mil que siguen no tardan otros diez años. Tardan cuatro años y once meses. Los que vienen después, tres años y tres meses. Y los últimos, dos años y medio.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const k = 1 + 3 * L.eio(L.seg(p, .08, .94));      // de 1 a 4 escalones
      w.construye(k);
      TRAMOS.forEach((s, i) => w.monto(i, L.back(L.seg(k, i + .55, i + .95))));
      // JP, 9 dic: el plazo de CADA tramo, en texto, en cuanto el cubo termina de construirse
      TRAMOS.forEach((s, i) => w.tiempo(i, L.back(L.seg(k, i + .70, i + 1.0))));
      w.sale(w.casa, 0); w.fondo(.3, .12); w.enciende(.25); w.rotula(0, 0); w.cielo(t, .06);
      w.sube(k - 1);                       // arriba del cubo que acaba de construirse, nunca del que falta
      // mientras TREPA va de perfil, hacia donde camina. Con medida: yaw -.30, no -1.05.
      w.per.rotation.y = CUERPO_SUBE;
      const paso = Math.sin(t * 5.4) * .5;
      L.pose(w.per, { armR: [.5 + paso * .5, .26, .32], armL: [.5 - paso * .5, -.26, .32],
        legR: [paso * .5, 0, 0], legL: [-paso * .5, 0, 0],
        head: [-.06, MIRA_SUBIENDO, 0], lid: Math.max(.15, L.blink(q, 5)), brow: .25, smile: .22 });
      // el encuadre CRECE con la escalera: abrir de golpe a los cuatro escalones deja al personaje
      // del tamaño de una hormiga durante los primeros segundos de la escena.
      const g = (k - 1) / (N - 1);
      encuadra(w, { cx: mix(CX(0) + .6, MEDIO, g), yBot: 0,
        yTop: mix(ALT(0) + 1.6, ALT(N - 1) + 1.4, g), ancho: mix(5.0, DER + 2.2, g), cz: 2.2, tilt: mix(.5, 1.4, g) });
      w.focusOn(w.per, 2.4); w.aperture = .00008;
    },
    overlay(lt, t, L) {
      const p = P(lt, this), k = 1 + 3 * L.eio(L.seg(p, .08, .94));
      L.scrim(L.C, 0, 860, .62, '8,14,20');
      head(L, 'Cada escalón vale lo mismo', ['Pero cada uno', 'cuesta menos tiempo'], null, TINTA, lt, ORO);
      fichas(L, ANIOS(Math.min(N - 1, Math.floor(k - .001))), TRAMOS[Math.min(N - 1, Math.floor(k - .001))].v);
      // las dos notas van FIJAS en su carril, una debajo de la otra, sin linea punteada: el dato
      // que pertenece a un cubo ya está escrito sobre el cubo, en 3D, y ese sí viaja con la cámara.
      chip(L, 'Cada cubo vale $100,000', 96, 1086, ORO, L.seg(lt, 1.6, 2.2));
      chip(L, 'Su tamaño es el tiempo que cuesta', 96, 1176, VRD, L.seg(lt, 5.0, 5.6));
    } },

  // 3 · CUATRO VECES · plano medio sobre el primer escalón y el último. El dato exacto del video.
  { id: 'cuatro', world: 'camino', d: 9, sfx: [[.42, 'pop', .7]], year: null,
    cap: 'El primer tramo te costó cuatro veces lo que el último. El mismo dinero. Veinte años y seis meses para los cuatrocientos mil.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.construye(N);
      TRAMOS.forEach((s, i) => w.monto(i, 1));
      w.tiempoTodos(1);                    // los cuatro plazos, a la vista, mientras se compara
      w.sale(w.casa, 0); w.fondo(.42, .2); w.enciende(.15); w.rotula(0, 0); w.cielo(t, .12);
      // ya arriba: AQUÍ sí mira a cámara, porque llegó
      w.sube(N - 1); w.per.rotation.y = .1;
      L.pose(w.per, { armR: [.9, .3, .34], armL: [.34, -.22, .3],
        head: [-.08, MIRA_CAMARA, 0], lid: Math.max(.15, L.blink(q, 4)), brow: .4, smile: .3 });
      encuadra(w, { cx: MEDIO, yBot: 0, yTop: ALT(N - 1) + ALTO_PERSONA * .5, ancho: DER + 1.2, cz: 2.4, tilt: .8 });
      w.focusOn(w.per, 2.0); w.aperture = .00010;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 900, .64, '8,14,20');
      head(L, 'El mismo dinero', ['Cuatro veces'], null, TINTA, lt);
      // el sufijo va en SU PROPIA LÍNEA: así no se repite el "x3.9 má" cortado de la versión anterior
      linea2(L, 'más lento el', 688, L.seg(lt, 1.1, 1.7), ORO);
      linea2(L, 'primer tramo', 790, L.seg(lt, 1.5, 2.1), ORO);
      fichas(L, ANIOS(N - 1), TRAMOS[N - 1].v);
      compara4(L, L.seg(lt, 2.2, 3.0));    // las cuatro veces, medidas sobre un eje de años
    } },

  // 4 · QUIÉN PUSO EL DINERO · PRIMER PLANO del escalón 4, que ya trae dentro los dos montos.
  // No hace falta una columna aparte: el verde del escalón ES lo aportado y el dorado los intereses.
  { id: 'quien', world: 'camino', d: 12, sfx: [], year: null,
    cap: 'De esos cuatrocientos mil, tú depositaste ciento veintitrés mil. El resto, doscientos setenta y siete mil, lo pagó el interés. Nadie lo trabajó.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.construye(N);
      TRAMOS.forEach((s, i) => w.monto(i, 0));   // en el primer plano el monto caía sobre el rótulo
      w.tiempoTodos(0);                          // y el plazo compite con los dos rótulos de color
      w.sale(w.casa, 0); w.fondo(.42, .2); w.enciende(.1); w.cielo(t, .12, 0);   // primer plano: sin luna
      w.rotula(L.back(L.seg(p, .16, .34)), L.back(L.seg(p, .50, .68)));
      // se queda al pie, mirando la columna: arriba del escalón 4 le colgaba la cabeza en el rótulo
      w.per.position.set(CX(0), ALT(0), Z_CAMINA); w.per.rotation.y = .34;
      // la mirada sigue a lo que se explica: abajo al verde, arriba a los intereses
      const mira = L.eio(L.seg(p, .38, .66));
      L.pose(w.per, { armL: [.95 + mira * .55, -.6, .5 + mira * .2], armR: [.3, .2, .3],
        head: [mix(.3, -.3, mira), .5, 0], brow: .22 + mira * .4, smile: .28,
        lid: Math.max(.15, L.blink(q, 3)) });
      // PRIMER PLANO de verdad: la primera maqueta pedía ancho 3.6 pero el ALTO mandaba (8 unidades)
      // y salía un plano general. Aquí se encuadra solo la frontera verde/dorado de la columna.
      encuadra(w, { cx: CX(N - 1) - 1.3, yBot: VRDE(N - 1) - 1.6, yTop: VRDE(N - 1) + 2.8,
        ancho: 6.6, cz: FRENTE_TODO - .2, tilt: .1 });
      w.focusOn(w.pasos[N - 1].g, 1.2); w.aperture = .00016;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 840, .62, '8,14,20');
      head(L, 'Quién puso el dinero', ['Tú pusiste', 'menos de un tercio'], null, TINTA, lt, ORO);
      fichas(L, ANIOS(N - 1), TRAMOS[N - 1].v);
    } },

  // 5 · SOBRE LA CIUDAD · GRAN GENERAL, y amanece. La casa aparece como hito del escalón 2.
  { id: 'ciudad', world: 'camino', d: 10, sfx: [[.20, 'rise', .55]], year: null,
    cap: 'No es que ganes más al final. Es que el dinero acumulado rinde más que tu depósito. Y amanece con la casa pagada.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t), e = L.eio(p);
      w.construye(N);
      TRAMOS.forEach((s, i) => w.monto(i, 1));
      w.tiempoTodos(1);
      w.sale(w.casa, L.back(L.seg(p, .48, .78)));        // el hito entra cuando la voz lo nombra
      w.rotula(0, 0);
      w.fondo(mix(.5, 1, e), mix(.22, .95, e));          // la ciudad crece y enciende: amanece
      w.enciende(Math.max(0, .1 - e)); w.cielo(t, mix(.12, .95, e));   // y las estrellas se apagan
      w.sube(N - 1); w.per.rotation.y = .1;
      L.pose(w.per, { armR: [1.2 * e + .3, .4, .4], armL: [.34, -.24, .3],
        head: [-.12, MIRA_CAMARA, 0], lid: Math.max(.15, L.blink(q, 4)), brow: .45, smile: .4 });
      encuadra(w, { cx: MEDIO, yBot: 0, yTop: ALT(N - 1) + ALTO_PERSONA + 3.0,
        ancho: DER + 5.0, cz: 3.2, tilt: 2.4 });
      w.focusOn(w.per, 3.0); w.aperture = .00005;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 880, .58, '8,14,20');
      head(L, 'Por qué se acortan', ['Lo acumulado rinde', 'más que tu depósito'], null, TINTA, lt, ORO);
      fichas(L, ANIOS(N - 1), TRAMOS[N - 1].v);
    } },

  // 6 · EL ESCALÓN QUE SE PIERDE · plano medio. Los dos escalones de arriba se apagan y se van.
  { id: 'pierde', world: 'camino', d: 9, sfx: [[.46, 'fall', .65]], year: null,
    cap: 'Si arrancas diez años tarde, no te faltan diez años de depósitos: te faltan doscientos noventa mil dólares. Terminas con ciento diez mil, no con cuatrocientos.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const cae = L.eio(L.seg(p, .34, .80));             // se desvanecen el 4 y el 3
      w.construye(N - 2 * cae);
      TRAMOS.forEach((s, i) => w.monto(i, i >= N - 2 ? 1 - cae : 1));
      TRAMOS.forEach((s, i) => w.tiempo(i, i >= N - 2 ? 1 - cae : 1));
      w.sale(w.casa, 1); w.fondo(mix(1, .55, cae), mix(.95, .3, cae)); w.enciende(0); w.rotula(0, 0);
      w.cielo(t, mix(.95, .35, cae));
      // baja con los escalones que se van: nadie flota
      // baja del cubo 4 al cubo 1 conforme se desvanecen los de arriba. La casa se queda en el
      // cubo 2, así que él acaba un escalón más abajo: nadie aterriza dentro de una casa.
      w.sube(mix(N - 1, 0, cae));          // baja hasta el primer cubo; la casa se queda en el segundo
      w.per.rotation.y = .1;
      L.pose(w.per, { armR: [.3, .2, .3], armL: [.3, -.2, .3], lean: cae * .14, bob: -cae * .1,
        head: [.2 * cae, MIRA_CAMARA, 0], lid: Math.max(.15, L.blink(q, 3)), brow: -.2 * cae, smile: .3 - cae * .4 });
      encuadra(w, { cx: MEDIO - .6, yBot: 0, yTop: ALT(N - 1) + 1.2, ancho: DER + 1.8, cz: 2.4, tilt: .9 });
      w.focusOn(w.per, 2.0); w.aperture = .00010;
    },
    overlay(lt, t, L) {
      const cae = L.eio(L.seg(P(lt, this), .34, .80));
      L.scrim(L.C, 0, 900, .66, '8,14,20');
      head(L, 'Arrancar diez años tarde', ['No pierdes', 'diez años'], null, TINTA, lt);
      linea2(L, 'pierdes ' + MONTO(289970), 790, L.seg(lt, 2.6, 3.3), '#E08A6A');
      // la voz dice los dos totales: los dos se ven (regla del rótulo)
      chip(L, MONTO(109867) + ', no ' + MONTO(399836), 96, 920, '#E08A6A', L.seg(lt, 5.2, 5.9));
      fichas(L, mix(ANIOS(N - 1), ANIOS(N - 1) - 10, cae), mix(TRAMOS[N - 1].v, 109867, cae));
    } },

  // 7 · CIERRE · PRIMER PLANO. La pregunta en pantalla es la misma que dice la voz, palabra por palabra.
  { id: 'cierre', world: 'cierre', d: 7, sfx: [[.10, 'shine', .5]], year: null,
    cap: '¿En qué escalón vas tú?',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      // JP, 9 dic 2026: "en la última escena, que el personaje esté haciendo algo, porque se queda
      // viendo fijo a la pantalla y no está haciendo absolutamente nada." Hace dos cosas, en orden:
      // primero SEÑALA hacia arriba, hacia la escalera que acaba de subir —que es de lo que trata la
      // pregunta— y después se gira a cámara y SALUDA. El cuerpo acompaña: peso de un pie al otro,
      // respiración y un balanceo que no para (regla del dinamismo: nadie se queda quieto).
      const señala = L.eio(L.seg(p, .08, .30));          // levanta el brazo y apunta arriba
      const gira = L.eio(L.seg(p, .32, .48));            // baja el brazo y voltea a cámara
      const saluda = L.eio(L.seg(p, .48, .60));          // y saluda hasta el final
      const vaiven = Math.sin(t * 4.6), resp = Math.sin(t * 1.9);
      w.per.rotation.y = mix(.30, 0, gira);              // estaba de medio lado; se abre a cámara
      L.pose(w.per, {
        armR: [mix(.32, 2.35, señala) + saluda * (-.55 + .35 * vaiven),
               mix(.2, .5, señala) + saluda * .25 * vaiven, mix(.3, .1, señala)],
        armL: [.32 + resp * .05, -.2, .3],
        legR: [vaiven * .05, 0, 0], legL: [-vaiven * .05, 0, 0],
        lean: (1 - gira) * .06, bob: resp * .035,
        head: [mix(-.34, -.02, gira), mix(.22, MIRA_CAMARA, gira), vaiven * .012],
        lid: Math.max(.15, L.blink(q, 4)), brow: .25 + señala * .25, smile: .3 + saluda * .25 });
      encuadra(w, { cx: 0, yBot: 0, yTop: ALTO_PERSONA + .25, ancho: mix(3.6, 2.8, L.eio(p)), cz: 1.0 });
      w.focusOn(w.per, 1.3); w.aperture = .00020;
    },
    overlay(lt, t, L) {
      L.scrim(L.C, 0, 880, .7, '8,14,20');
      L.rise('¿En qué escalón', 540, 430, L.seg(lt, .2, .85), { f: L.F.s, it: 1, s: 96, c: TINTA, al: 'center' });
      L.rise('vas tú?', 540, 548, L.seg(lt, .7, 1.35), { f: L.F.s, it: 1, s: 96, c: ORO, al: 'center' });
      L.rise('Desde la costa, todo se ve con claridad.', 540, 678, L.seg(lt, 1.8, 2.4), { f: L.F.s, it: 1, s: 42, c: TINTA, al: 'center', a: .85 });
      L.scrim(L.C, 1760, 1920, .55, '8,14,20');
      L.txt('$500 al mes · supone 10% anual · ejemplo ilustrativo · Contenido educativo · No es asesoría financiera',
        540, 1846, { s: 21, c: TINTA, al: 'center', a: .72 * L.seg(lt, 2.0, 2.6) });
    } },
];

export default { id: '2026-12-09-ESCALERA-100K', title: 'La escalera de los cien mil', tail: 1.2, worlds, scenes };
