// Cómo usar una tarjeta de crédito en México — LARGO 16:9 del domingo 20 dic 2026
// Guion v6: largos/2026-12-20/guion.md (44 escenas, 801 palabras, 6:34)
// MAQUETA v2 — reconstruida el 13 dic tras la revisión de JP (~40 notas) y el QC mecánico
// (293 errores medidos en la v1: engine3d/qc3d.js).
//
// LOS SIETE MUNDOS, en siete bloques continuos. JP: "no hay que repetir escenas... máximo debe de
// reutilizarse 2 veces". Ninguno se abandona y se retoma salvo el aula, que son los dos bloques de
// explicación, que es justo para lo que existe.
//   1 ·  1–6   tienda   (importado de la historia TARJETA, el que más le gustó a JP)
//   2 ·  7–24  aula     (NUEVO) — aquí se explica TODO, y toda gráfica vive en su pizarrón
//   3 · 25–27  coaster  (NUEVO) — los 12 meses sin intereses, la única gráfica que es el mundo
//   4 · 28–30  sala     (importado de TARJETA)
//   5 · 31–36  aula     (2.º y último uso) — la tabla comparativa
//   6 · 37–40  mercado  (NUEVO) — qué SÍ hacer, un objeto por consejo
//   7 · 41–44  cajero   (NUEVO) — qué NO hacer, de noche pero nunca negro
// La casa sale del video: era el sexto mundo y repetía lo que el aula explica mejor.
//
// LAS TRES LEYES DEL 3D (JP, 13 dic · reglas/maqueta-3d.md) y las nueve de su revisión están
// medidas, no vigiladas a ojo: `node engine3d/qc3d.js largos/2026-12-20` tiene que salir en cero.
//
// PALETA ÚNICA: arena de fondo · negro el texto · MOSTAZA lo que la voz dice ahora · MUSGO lo que
// te conviene · TERRACOTA lo que te cuesta. Las letras mostaza llevan delineado NEGRO (JP, 13 dic).

import TARJETA from '../../videos/2026-12-10-TARJETA-historia/story.js';
import { aula, coaster, mercado, cajero, partido } from './mundos.js';
import {
  NEGRO, ARENA, MOSTAZA, MUSGO, TERRA, COL, COLW,
  zona, placa, head, dibujo, sub, cifra, chip, tabla, consejo, fuente, supuesto, marcador, noche, dosLados, tituloPartido,
  dona, columnas, calendario, formula, balanza,
} from './rotulos.js';

export const FORMATO = 'largo';          // ← render3d.js lo lee y abre el lienzo en 1920x1080

const P = (lt, s) => lt / (s.t1 - s.t0);
const mix = (a, b, k) => a + (b - a) * k;
const cam = (w, pos, tgt) => { w.cam.position.set(...pos); w.cam.lookAt(...tgt); };

// ---------------------------------------------------------------- encuadre 16:9
// La cámara es PerspectiveCamera(30, 16/9): el 30 es el fov VERTICAL, así que a distancia d se ve
// un alto de .536*d y un ancho de .953*d. Para que una acción de `ancho` quepa en el (1 - texto)
// del cuadro: d = ancho / (.953*(1-texto)). El centro se corre a la derecha y la columna de texto
// queda libre. En el aula `texto` baja a 0, porque ahí el texto vive en el pizarrón, no al lado.
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = .36, tilt = 0, cz = 0 }) {
  const d = Math.max(((yTop - yBot) * aire) / .536, ancho / (.953 * (1 - texto)));
  const cxCam = cx - .953 * d * texto / 2;
  const yc = (yBot + yTop) / 2;
  cam(w, [cxCam, yc + tilt, cz + d], [cxCam, yc, cz]);
  return d;
}

// ---------------------------------------------------------------- LA SALA, ABIERTA (14 dic 2026)
// Las tres cosas que JP marcó de la sala VIP, en una sola envoltura, sin tocar el story.js del
// short, que sigue sirviendo al video ya publicado:
//
//  · "hay un personaje con camisa amarilla que está traspasando la pared, literal. Lo mismo con el
//    avión". Los dos muros laterales son cajas de .4 × 16 × 22 en x ±9.6, y los aviones vuelan de
//    x -24 a 24 en z -11.9, o sea DENTRO de la franja que ocupan los muros. En vertical nunca se
//    vio porque el cuadro era más estrecho; en 16:9 el cuadro es 3.16 veces más ancho y los muros
//    entran. Esa es la causa de los dos defectos, y es la misma.
//  · "La otra sala VIP me había gustado mucho más, era más amplia, no habían paredes… quitar las
//    paredes de los lados". Fuera los dos muros.
//  · "que se vea el cielo azul con nubes pasando los aviones, pero que se vea a lo lejos". El
//    `aclara` dejaba el ventanal lavado, casi blanco; se repinta en azul y los aviones se van al
//    fondo, más chicos.
function salaAbierta(fab) {
  return (L) => {
    const w = fab(L);
    // 1 · fuera los muros laterales (se reconocen por su sitio: x ±9.6, 16 de alto)
    w.scene.children.slice().forEach(o => {
      const g = o.geometry && o.geometry.parameters;
      if (g && Math.abs(Math.abs(o.position.x) - 9.6) < .1 && g.height === 16) w.scene.remove(o);
    });
    // 1b · EL FONDO, CERRADO, Y UN SOLO PISO (JP, 14 dic 2026, sobre el 4:16: "se ve muy mal esa
    //      sala VIP; le falta la pared de la izquierda, le falta la pared de la derecha, luego el
    //      piso, hay dos tonalidades de piso"). JP decidió cerrar el FONDO y dejar los lados
    //      abiertos, que es lo que le gustaba de la sala vieja. Así que:
    //
    //      · El segundo tono de piso era el tapete: un rbox de 6.4 x 4.2 en '#8E6540' tumbado sobre
    //        un piso '#C8A271'. Dos marrones casi iguales, sin ribete y sin nada encima, no se leen
    //        como alfombra; se leen como un material mal puesto. Fuera.
    //      · El ventanal se lee partido porque sus cuatro parteluces estaban en z -9.2 y el vidrio
    //        en z -12.6: flotaban tres metros y medio POR DELANTE del cristal. Se pegan al vidrio y
    //        se extienden a todo el ancho, con dintel y zócalo, para que sea un ventanal corrido.
    //      · Y los lados se cierran con cosas, no con muros: jardineras con palmeras y una zona de
    //        butacas. Van en z -6.0 y -4.0, FUERA del carril por donde cruzan los transeúntes
    //        (z -8.6 a -10.4), para no repetir el defecto de los que se traspasan.
    {
      const T3 = L.THREE;
      // El tapete hay que medirlo, no leerlo de la geometría: `rbox` es un ExtrudeGeometry y sus
      // `parameters` son {shapes, options}, sin width ni height. Los parteluces sí son BoxGeometry.
      const tam = new T3.Vector3();
      w.scene.children.slice().forEach(o => {
        if (!o.geometry) return;
        const g = o.geometry.parameters || {};
        // los parteluces viejos: .18 x 7.8 x .2 en z -9.2, tres metros y medio delante del vidrio
        if (g.height === 7.8 && Math.abs(o.position.z + 9.2) < .1) { w.scene.remove(o); return; }
        // el tapete: lo plano y ancho que está tumbado a ras de suelo
        if (Math.abs(o.position.y - .03) > .03) return;
        new T3.Box3().setFromObject(o).getSize(tam);
        if (tam.y < .2 && tam.x > 4 && tam.z > 2.5) w.scene.remove(o);
      });
      const Z_VIDRIO = -12.6, Z_MARCO = Z_VIDRIO + .22;
      // los parteluces, pegados al cristal y a todo lo ancho del ventanal (el lienzo mide 34)
      for (let x = -15.4; x <= 15.4; x += 4.4) {
        const m = L.mesh(new T3.BoxGeometry(.20, 10, .22), L.clay2('#B7B19A', .7));
        m.position.set(x, 3.4, Z_MARCO); w.scene.add(m);
      }
      // dintel y zócalo: lo que convierte cuatro postes en un ventanal
      const dintel = L.mesh(new T3.BoxGeometry(32, .5, .34), L.clay2('#A8A292', .7));
      dintel.position.set(0, 8.2, Z_MARCO); w.scene.add(dintel);
      const zocalo = L.mesh(new T3.BoxGeometry(32, .42, .34), L.clay2('#A8A292', .7));
      zocalo.position.set(0, .21, Z_MARCO); w.scene.add(zocalo);
      // las jardineras de los lados, con su palmera: cierran el cuadro sin ser pared
      // Z_JARD: pegadas al ventanal. A z -6.0 se comían el paso de la gente —en el cuadro de
      // prueba del segundo 276 un transeúnte salía DENTRO de la maceta izquierda, que es
      // exactamente el defecto que JP marcó en la tienda. Contra el cristal no estorban a nadie
      // y enmarcan el ventanal, que es lo que se les pide.
      const Z_JARD = -11.3;
      [-8.8, 9.2].forEach((x, j) => {
        const maceta = L.rbox(1.5, 1.1, 1.5, .12, L.clay2('#9E7F5E', .8));
        maceta.position.set(x, .55, Z_JARD); w.scene.add(maceta);
        const tierra = L.mesh(new T3.CylinderGeometry(.62, .62, .08, 14), L.clay2('#4A3A2A', .95));
        tierra.position.set(x, 1.12, Z_JARD); w.scene.add(tierra);
        const tronco = L.mesh(new T3.CylinderGeometry(.13, .18, 2.6, 10), L.clay2('#7A6246', .8));
        tronco.position.set(x, 2.4, Z_JARD); w.scene.add(tronco);
        for (let k = 0; k < 7; k++) {
          const hoja = L.rbox(2.0, .09, .52, .22, L.clay2(k % 2 ? '#6E8A4E' : '#7E9A58', .85));
          const a = k / 7 * Math.PI * 2 + j;
          hoja.position.set(x + Math.cos(a) * .92, 3.62 + (k % 3) * .14, Z_JARD + Math.sin(a) * .92);
          hoja.rotation.y = -a; hoja.rotation.z = .30;
          w.scene.add(hoja);
        }
      });
      // la zona de butacas de la derecha, para que ese lado no acabe en piso vacío
      [[6.6, -4.2, .26], [8.4, -2.0, -.42]].forEach(([x, z, ry]) => {
        const asi = L.rbox(1.5, .42, 1.4, .16, L.clay2('#8E7A5E', .8));
        asi.position.set(x, .54, z); asi.rotation.y = ry; w.scene.add(asi);
        const resp = L.rbox(1.5, 1.1, .3, .14, L.clay2('#8E7A5E', .8));
        resp.position.set(x - Math.sin(ry) * .55, 1.18, z - Math.cos(ry) * .55);
        resp.rotation.y = ry; w.scene.add(resp);
      });
      const mesita = L.rbox(1.1, .1, 1.1, .06, L.clay2('#6B5740', .6));
      mesita.position.set(7.6, .52, -3.1); w.scene.add(mesita);
      [[-.3, -.3], [.3, .3]].forEach(([dx, dz]) => {
        const pata = L.mesh(new T3.CylinderGeometry(.05, .05, .5, 8), L.clay2('#5A4A36', .6));
        pata.position.set(7.6 + dx, .25, -3.1 + dz); w.scene.add(pata);
      });
    }

    // 2 · el protagonista, SENTADO en el sofá. Estaba DE PIE SOBRE EL COJÍN: la postura `sit` no
    //     aparecía en ninguna de las 44 escenas del largo. El cojín está a .88, y con sit la cadera
    //     queda a origen + .52 - .20. A .56 se hundía en el sofá; a .80 se apoya en el cojín.
    w.per.position.set(-1.55, .62, -1.05);
    w.per.rotation.y = .10;
    // 3 · EL CIELO, MÁS ATRÁS, PARA QUE QUEPAN LOS AVIONES DETRÁS DEL MARCO
    //     (JP, 20 dic 2026: "los aviones en la parte de la sala VIP están pasando por enfrente de
    //     los postes... tienen que verse como si estuviera en el último plano, y que no se vea
    //     que están adentro de la sala VIP").
    //     Medido: el avión lleva un ala de 3.3 a lo largo de z, que con escala .56 son 1.85 de
    //     fondo. El cristal está en z -12.6 y los parteluces en -12.38: el hueco entre los dos es
    //     de 22 centímetros y el avión mide 1.85. No cabía de ninguna manera, y por eso asomaba
    //     dentro de la sala. La única salida es abrir el hueco, no mover el avión: el cielo se va
    //     a -15 y se agranda para seguir llenando el ventanal desde más lejos.
    w.cielo.position.z = -15.0;
    w.cielo.scale.set(1.34, 1.34, 1);
    // 3b · los aviones, al fondo y dentro del ventanal
    const ventanal0 = w.ventanal;
    w.ventanal = (t) => {
      ventanal0(t);
      w.aviones.forEach((a, i) => {
        const ph = ((t * .5 + i * 3.5) % 7) / 7;
        // En el hueco nuevo: enteros DETRÁS del marco (-12.38) y enteros DELANTE del cielo (-15).
        // Con 1.85 de fondo, a -13.8 el avión va de -14.72 a -12.88 y no toca ninguno de los dos.
        a.position.set(-15 + 30 * ph, 5.4 + i * 1.5, -13.8);
        a.scale.setScalar(.56);
        a.rotation.z = .13;          // morro arriba: se lee despegando, no flotando de lado
      });
      // 4 · y el cielo en AZUL, con sus nubes, que es lo que pidió JP. El `aclara` sube la luz de
      //     todo el mundo y dejaba el ventanal casi blanco.
      w.cielo.userData.pinta((g, W2, H2) => {
        const gr = g.createLinearGradient(0, 0, 0, H2);
        gr.addColorStop(0, '#5E9BD6'); gr.addColorStop(.55, '#9CC6E8'); gr.addColorStop(.86, '#CFE0F2');
        gr.addColorStop(.87, '#A9A68C'); gr.addColorStop(1, '#8E8B74');     // la pista, abajo del todo
        g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
        g.fillStyle = 'rgba(255,255,255,.62)';
        for (let i = 0; i < 7; i++) {
          const x = ((t * 6 + i * 128) % (W2 + 240)) - 120, y = H2 * (.12 + (i % 3) * .09);
          g.beginPath(); g.ellipse(x, y, 58 + (i % 3) * 24, 17 + (i % 2) * 6, 0, 0, 7); g.fill();
          g.beginPath(); g.ellipse(x + 34, y - 9, 34, 13, 0, 0, 7); g.fill();
        }
      });
    };
    // 6 · EL MESERO CASI TIRA LA COPA (el gag de este mundo, 14 dic 2026). Con `servicio` en 1 —que
    //     es como lo llaman las tres escenas— el mundo original lo deja plantado en x 6.5 sin
    //     hacer nada, y el plano abierto de `beneficios` lo tiene en cuadro por la derecha. Así
    //     que sigue trabajando: lleva la charola en alto y cada 14 s se le va de lado, la copa
    //     patina hasta el borde y la recupera con la mano libre. No se le mueve de sitio ni se
    //     toca el mundo importado: solo se le cuelga la charola y se le vuelve a poner la pose.
    const charola = new L.THREE.Group();
    const bandeja = L.mesh(new L.THREE.CylinderGeometry(.34, .34, .035, 22), L.clay2('#C9B089', .45, .4));
    charola.add(bandeja);
    const copa = new L.THREE.Group();
    const cristal = L.mesh(new L.THREE.CylinderGeometry(.075, .055, .20, 16),
      new L.THREE.MeshStandardMaterial({ color: '#D8E6F2', roughness: .22, metalness: .05,
        transparent: true, opacity: .72 }));
    cristal.position.y = .12; copa.add(cristal);
    const jugo = L.mesh(new L.THREE.CylinderGeometry(.062, .048, .11, 16), L.clay2('#C7681F', .35, .3));
    jugo.position.y = .085; copa.add(jugo);
    const pie = L.mesh(new L.THREE.CylinderGeometry(.065, .065, .02, 16), L.clay2('#D8E6F2', .3));
    pie.position.y = .02; copa.add(pie);
    charola.add(copa);
    w.mesero.add(charola);
    w.charola = charola;

    const serv0 = w.servicio;
    w.servicio = (k, t, q) => {
      serv0(k, t, q);
      if (k < .999) { charola.visible = false; return; }   // mientras sirve manda el original
      charola.visible = true;
      // y DENTRO del cuadro: el original lo deja en x 6.5, que en el plano abierto de `beneficios`
      // cae justo sobre el borde derecho y además sobre la lámpara de pie. A (3.6, 1.2) tiene el
      // hueco de alfombra que queda entre el sofá y el carril del fondo por el que cruza la gente.
      w.mesero.position.set(2.3, 0, 2.2);
      w.mesero.rotation.y = -.62;
      // el ciclo: 14 s. El resbalón va del 9.0 al 11.6, con el punto feo en el 10.0.
      const c = t % 14, sus = (c > 9 && c < 11.6) ? Math.max(0, 1 - Math.abs(c - 10.1) / 1.3) : 0;
      const sx2 = Math.sin(sus * Math.PI) * sus;            // entra y sale, no salta
      charola.position.set(.46, 1.46 + sus * .05, .34);
      charola.rotation.set(0, 0, -sx2 * .42);
      copa.position.set(sx2 * .26, .02, 0);
      copa.rotation.z = -sx2 * .50;
      L.pose(w.mesero, { walk: null, amp: .4, lid: Math.max(.14, L.blink(q, 7)),
        head: [.06 + sus * .22, -.30 - sus * .22, 0],
        armR: [1.34 + sus * .18, .20, 1.22, 1],            // el que sostiene la charola
        armL: [sus * 1.25, .16 + sus * .34, .34 + sus * .70],  // el que la salva
        lean: -sus * .14, bob: Math.sin(t * 1.4) * .018,
        smile: sus > .35 ? -.15 : .45, brow: sus * .85 });
    };

    // 5 · nadie cruza por delante: los transeúntes se van a su carril del fondo
    //
    // AQUÍ ESTABA EL DEFECTO QUE JP MARCÓ EN 4:16 (14 dic 2026): "hay uno que parece que está
    // caminando, pero como que nada más está dando pasos sin moverse… llegan a un punto de la
    // pared y ya no siguen caminando, como que se frenan".
    // Lo causaba esta línea, mía, de esa misma mañana:
    //     a.position.x = Math.max(-6.5, Math.min(6.5, a.position.x));
    // La puse para que no se metieran dentro de la lámpara de pie de la derecha, que está en
    // x ≈ 4.95. Pero recortar la posición no los detiene: `trans0` les sigue poniendo la
    // animación de caminar, así que al llegar a 6.5 se quedaban clavados moviendo las piernas.
    // Un tope de posición nunca es la solución: si estorba la lámpara, se cambia el CARRIL.
    // Ahora pasan por z -8.6, detrás de la lámpara, y su recorrido sigue entero hasta salirse por
    // los bordes, que es lo que JP pide ("o sale por un borde, o sigue ahí").
    const trans0 = w.transeuntes;
    w.transeuntes = (t, q) => { trans0(t, q); w.pasa.forEach(([a, m], i) => {
      // 90 CM NO ERA SEPARACIÓN SUFICIENTE, y esta línea anulaba la que puse en el mundo heredado.
      // Un actor caminando no mide 40 cm de fondo: el brazo oscila con la zancada y adelanta la mano
      // unos 22 cm a cada lado, así que su caja ronda los 85 cm. Con los carriles a 90 cm las cajas
      // iban rozándose y en un instante de cada once se metían una en otra (27%, 36%, 26% en las
      // escenas 28, 29 y 30). A 1.3 m hay medio cuerpo de aire entre carril y carril.
      const z = -8.6 - i * 1.3;
      a.position.z = z; m.position.z = z;
      m.position.x = a.position.x + (i === 1 ? -.62 : .62); }); };
    return w;
  };
}

// ---------------------------------------------------------------- mundos importados, en la luz del canal
// Los story.js originales siguen sirviendo a los videos ya publicados: esto trabaja sobre el objeto
// que devuelve la fábrica, sin tocarlos. JP, 13 dic: "la escena inicial está poco iluminada".
function conLata(fab) {
  return (L) => {
    const w = fab(L);
    const { THREE, mesh, clay2 } = L;
    const lata = mesh(new THREE.CylinderGeometry(.13, .13, .34, 18), clay2('#BB6F58', .45, .35));
    lata.rotation.z = Math.PI / 2;                       // tumbada: así rueda, no se desliza
    const tapa = mesh(new THREE.CylinderGeometry(.135, .135, .03, 18), clay2('#E8CDB0', .4));
    tapa.position.y = .18; lata.add(tapa);
    w.scene.add(lata); w.lata = lata;
    // Ciclo de 12 s: 7 rodando sobre el mostrador, 1.2 cayendo con dos rebotes y el resto rodando
    // por el piso hasta salir del cuadro. Depende solo de `t`, no guarda estado.
    w.ruedaLata = (t) => {
      // Va por el CANTO DELANTERO (z 2.42) y cae por la izquierda del mostrador, que es donde la
      // cámara deja piso libre. Por el centro del tablero no se veía: el plano de la tienda es
      // rasante y de la cara de arriba del mostrador no se ve más que una línea.
      // EL BOTE ESTÁ QUIETO HASTA QUE ALGO LO EMPUJA. Antes rodaba los 7 s enteros del tramo de
      // mostrador y la cajera solo lo miraba de 6.2 en adelante, así que durante cinco segundos de
      // cada doce se movía solo: el QC lo cantó en cuatro escenas ("se mueve sin nadie mirándolo"),
      // que es la nota de JP del segundo 7 —"hay una caja que se empieza a mover solita… no hay
      // nadie que esté viéndola"— aplicada al otro gag. La solución no es que ella lo mire doce
      // segundos seguidos, que sería peor: es que el bote no se mueva hasta que ella voltea. Así
      // además se lee la causa, que es lo que JP pide siempre: primero alguien lo roza, luego cae.
      const c = t % 12;
      if (c < 5) {
        lata.position.set(1.5, 1.19, 2.42);              // en su sitio, parte del decorado
      } else if (c < 7) {
        lata.position.set(1.5 - 3.8 * ((c - 5) / 2), 1.19, 2.42);
      } else if (c < 8.2) {
        const f = (c - 7) / 1.2, bote = Math.abs(Math.sin(f * Math.PI * 2.2)) * (1 - f) * .55;
        lata.position.set(-2.3 - f * .45, .13 + 1.06 * (1 - f * f) + bote, 2.42);
      } else {
        // rodaba a 1.1 m/s y seguía visible hasta c ≈ 11.3, pasada la ventana en que la cajera la
        // mira, así que sus últimos metros los hacía sola y el QC los cantaba. A 1.6 m/s sale de
        // cuadro en c ≈ 10.35, con un segundo de margen. Un bote que cae rueda rápido, además.
        lata.position.set(-2.75 - (c - 8.2) * 1.6, .13, 2.42);
      }
      lata.rotation.x = lata.position.x * 5.6;           // gira de verdad mientras avanza
      lata.visible = lata.position.x > -6.2;
    };
    // JP (14 dic 2026): "se cae un producto de la repisa, eso me gustó, pero que un personaje se le
    // quede viendo cómo se cae y cómo se va moviendo". Tenía razón por partida doble: sin nadie
    // que la mire, un bote que se cae solo no se lee como un gag, se lee como un fallo. El QC
    // nuevo lo cantaba igual —"se mueve sin nadie a menos de 3.5 m"— y la regla que JP dio es
    // justo esa: o alguien lo lleva, o alguien lo está viendo.
    //
    // La mira la CAJERA, que es quien tiene el mostrador delante. Se envuelve su pose en vez de
    // escribirla aparte, porque `tiendaBase` la posa cada cuadro y la sobrescribiría.
    const caj0 = w.cajera;
    if (caj0 && w.caja) w.cajera = (t, q) => {
      caj0(t, q);
      const c = t % 12;
      // La ventana cubre AHORA todo el tramo en que el bote se mueve y se ve: arranca cuatro
      // décimas antes de que eche a rodar (ella voltea y por eso lo vemos caer) y se cierra cuando
      // el bote sale de cuadro en x −6.2, que con la rodada del piso cae en c ≈ 11.3.
      if (c < 4.6 || c > 11.4) return;
      const ent = Math.min(1, (c - 4.6) / .45), sal = Math.min(1, (11.4 - c) / .9);
      const k = Math.min(ent, sal);
      const dx = lata.position.x - w.caja.position.x, dz = lata.position.z - w.caja.position.z;
      // el actor mira a +Z local, así que el giro de cabeza es el ángulo al bote menos el suyo
      const ang = Math.atan2(dx, dz) - w.caja.rotation.y;
      const ry = Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(ang), Math.cos(ang))));
      // Y GIRA EL CUERPO, no solo la cabeza. El QC mide hacia dónde mira la PIEZA (su quaternion),
      // no hacia dónde apunta el cuello, así que con el torso de frente al cliente y el bote a 90°
      // a su izquierda seguía contando como que nadie lo miraba. Medio ángulo con el cuerpo y el
      // resto con la cabeza es además cómo voltea una persona: primero los hombros, luego la cara.
      w.caja.rotation.y += ry * .55 * k;
      const abajo = lata.position.y < .6 ? .34 : .08;    // cuando ya está en el piso, baja la vista
      L.pose(w.caja, { walk: null, lid: Math.max(.10, L.blink(q, 23)),
        head: [abajo * k, ry * k, 0],
        // sorpresa en el momento del golpe, y luego se queda siguiéndolo
        brow: (c > 7 && c < 8.4) ? .85 : .25 * k,
        smile: (c > 7 && c < 8.4) ? -.2 : .3,
        armL: [.1, .12, .3], armR: [.1, .12, .3], lean: k * .06 });
    };
    return w;
  };
}

function aclara(fab, { cielo = '#E6E1BB', niebla = '#DCD5AC', luz = 1.9, hemi = 1.5 } = {}) {
  return (L) => {
    const w = fab(L);
    if (w.scene.background && w.scene.background.set) w.scene.background.set(cielo);
    // DECLARAR LA PARED. El QC avisaba "el mundo no declara piso o pared: no pude medir el
    // contraste" en tienda y sala, o sea que en dos mundos de seis nadie estaba comprobando si el
    // texto se lee sobre el fondo. Un aviso que sale siempre deja de ser un aviso.
    if (!w.pared) w.pared = { material: { color: new L.THREE.Color(cielo) } };
    if (w.scene.fog) w.scene.fog.color.set(niebla);
    w.scene.traverse(o => {
      if (!o.isLight) return;
      if (o.isHemisphereLight) { o.intensity *= hemi; o.color.set('#FFF8E8'); o.groundColor.set('#C9C09A'); }
      else if (o.isAmbientLight) o.intensity *= hemi;
      else { o.intensity *= luz; if (o.color) o.color.set('#FFF4DE'); }
    });
    w.vig = Math.min(w.vig == null ? .3 : w.vig, .24); w.tint = null;
    return w;
  };
}

const worlds = {
  tienda: conLata(aclara(TARJETA.worlds.tienda, { luz: 2.4, hemi: 2.1 })),
  aula,
  coaster,
  partido,
  sala: salaAbierta(aclara(TARJETA.worlds.sala, { luz: 1.8, hemi: 1.5 })),
  mercado,
  cajero,
};

// ---------------------------------------------------------------- la lavadora del ejemplo
// Sólida y apoyada en el piso, DETRÁS del protagonista: en la v1 lo traspasaba (JP la cazó).
function lavadora(L, g) {
  const { THREE, mesh, rbox, clay2 } = L;
  const c = rbox(1.5, 1.7, 1.5, .12, clay2('#D8D3BE', .6, .4)); c.position.y = .85; g.add(c);
  const p = mesh(new THREE.CircleGeometry(.52, 24), clay2('#3A3A38', .5, .3), false);
  p.position.set(0, .95, .76); g.add(p);
  const a = mesh(new THREE.TorusGeometry(.56, .07, 10, 26), clay2('#9A9480', .5)); a.position.set(0, .95, .77); g.add(a);
  const t = rbox(1.5, .22, 1.5, .06, clay2('#C3BEA6', .6)); t.position.y = 1.82; g.add(t);
  [-.42, 0, .42].forEach(x => { const b = mesh(new THREE.CylinderGeometry(.09, .09, .1, 12), clay2('#8E8768', .5));
    b.position.set(x, 1.95, .5); g.add(b); });
  g.name = 'lavadora';
  return g;
}

// ---------------------------------------------------------------- los figurantes, siempre detrás
// JP, 13 dic: "un personaje de playera amarilla cruza por delante del protagonista" (escenas 1 y 2).
// La causa estaba en la historia original: el de la bolsa camina a zCliente+4.2 y el protagonista
// está en z=3.32, así que le pasa por delante. En vez de congelarlo —rompería la ley 2— se le
// reasigna el carril: nadie camina más cerca de cámara que el protagonista.
// z mayor = más cerca de cámara. "Detrás" no es un paso atrás: es el pasillo del fondo, porque a
// medio camino está el mostrador y ahí el figurante lo traspasaba (se vio en el primer cuadro de v2).
// REPARTE a los que cruzan en carriles propios, y se lleva con cada uno lo que carga.
//
// Esto antes se llamaba `detras` y hacía otra cosa: cogía a todo extra con z > zLinea - 1.2 y lo
// aplanaba a z = -3.2. Tres defectos de los que JP marcó el 14 dic 2026 salían de esa línea:
//
//  · "hay 3 personas en el fondo que se mezclan, como que se atraviesan entre sí" (segundo 5). Los
//    tres extras del short van en carriles separados —z 6.55, 7.35 y 4.55—, y los tres pasaban el
//    filtro, así que acababan en la MISMA z. Sin separación en z solo les quedaba la x, y el que
//    cruza pasa justo por x -3.9, que es donde está plantado el tercero. Por eso a los 5.2 s dos
//    cuerpos compartían el 98% de su caja.
//  · "una caja con rueditas gris que se está moviendo sola" y "una caja que se empieza a mover
//    solita". `w.mueve` del short SÍ deja el carrito y la bolsa pegados a su dueño; esto corría
//    después y movía solo a las personas, así que los bultos se quedaban en el carril viejo, a 9.8
//    y 4.4 m de quien los llevaba. El mismo defecto que JP ya había cazado el 11 dic con la bolsa.
//  · y de paso mandaba a los tres detrás del mostrador, que es lo que él prohibió el 10 dic.
//
// Ahora no se reubica a nadie a mano: se garantiza la separación. Quien se acerque a menos de
// `minD` de otro se aparta en z, y su bulto se mueve con él.
function reparte(w, extras, zLinea, { minD = 1.25, bultos = {} } = {}) {
  const lista = (Array.isArray(extras) ? extras : []).filter(a => a && a.position);
  const mueveBulto = (a, dz) => {
    const b = bultos[lista.indexOf(a)];
    if (b && b.position) b.position.z += dz;
  };
  // nadie cruza el carril del protagonista: si alguien se le echa encima, se va al carril de delante
  lista.forEach(a => {
    if (Math.abs(a.position.z - zLinea) < .9 && Math.abs(a.position.x - w.per.position.x) < 1.4) {
      const dz = (zLinea + 1.9) - a.position.z;
      a.position.z += dz; mueveBulto(a, dz);
    }
  });
  // y nadie se mete dentro de otro: el de más atrás se aparta, para que el de delante no salte
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) {
    const a = lista[i], b = lista[j];
    const dx = a.position.x - b.position.x, dz = a.position.z - b.position.z;
    if (Math.hypot(dx, dz) >= minD) continue;
    const atras = a.position.z < b.position.z ? a : b;
    const falta = minD - Math.abs(dz);
    const paso = (atras === a ? -1 : 1) * (falta + .05);
    atras.position.z += paso; mueveBulto(atras, paso);
  }
}

// se mantiene el nombre viejo por si alguna escena lo llama, pero ya no aplana a nadie
function detras(w, extras, zLinea) { reparte(w, extras, zLinea); }

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUE 1 · LA TIENDA (escenas 1–6) · qué es una tarjeta de crédito
// ════════════════════════════════════════════════════════════════════════════════════════════════
const Z_LINEA_T = 3.32;         // el carril del protagonista en la tienda

function tiendaBase(w, t, q, L, { giro = 0, debito = 0 } = {}) {
  if (w.ruedaLata) w.ruedaLata(t);   // la lata que se cae del mostrador: el gag de este mundo
  w.pantallas(0, t, 1);
  w.mueve(t, q); w.cajera(t, q);
  w.per.position.set(1.08, 0, Z_LINEA_T);
  // el reparto va DESPUÉS de colocar al protagonista: los carriles se miden contra él
  reparte(w, w.extras, Z_LINEA_T, { bultos: { 0: w.carrito, 1: w.bolsa } });
  w.per.rotation.y = giro;
  w.tv.forEach(pz => { pz.material.emissiveIntensity *= .42; });
}

const scenes = [
  { id: 'gancho', world: 'tienda', d: 8, sfx: [[.27, 'vote', .6]],
    cap: 'Si pagas todas tus compras con tarjeta de débito, o con efectivo, hay tres cosas que tu banco podría estar dándote cada mes y no te está dando.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const debito = L.eio(L.seg(p, .18, .40));
      w.inserta('deb', debito);
      w.terminal(debito > .5 ? 'cobra' : 'espera', 3000);
      w.marca(0, 0); w.estampa(0, 0);
      tiendaBase(w, t, q, L, { giro: mix(.30, .76, debito), debito });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)),
        head: [mix(.18, .48, debito), mix(.12, .02, debito), 0],
        armR: [.9 + debito * .2, .3, 1.5], armL: [.2, -.16, .4], lean: .08,
        bob: Math.sin(t * 1.8) * .02, smile: .22 });
      encuadra(w, { cx: 2.05, yBot: .6, yTop: 3.0, ancho: 6.6, cz: 2.0, tilt: .25 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'Tarjeta de crédito', ['Tres cosas que', 'no estás recibiendo'], L.seg(p, .50, 1), NEGRO, MOSTAZA, 1);
      // las tres placas VACÍAS: todavía no se dice qué son. Van ARRIBA, no sobre el personaje.
      [0, 1, 2].forEach(i => {
        const k = L.back(L.seg(p, .66 + i * .05, .92 + i * .05)); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k); L.C.translate(1210 + i * 215, 215); L.C.scale(k, k);
        L.C.beginPath(); L.C.roundRect(-82, -82, 164, 164, 20);
        L.C.fillStyle = 'rgba(235,230,186,.92)'; L.C.fill();
        L.C.strokeStyle = MOSTAZA; L.C.lineWidth = 6; L.C.stroke();
        L.txt(String(i + 1), 0, 26, { f: L.F.d, w: 800, s: 76, al: 'center', c: MOSTAZA, borde: NEGRO });
        L.C.restore();
      });
    } },

  { id: 'promesa', world: 'tienda', d: 7, trans: 'cont', sfx: [[.30, 'pop', .55]],
    cap: 'Quédate estos seis minutos y vas a saber exactamente cuáles son esas tres cosas.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const vuelve = L.eio(L.seg(p, .04, .34));
      w.inserta('deb', 0); w.terminal('espera', 0);
      tiendaBase(w, t, q, L, { giro: mix(.76, .12, vuelve) });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, mix(.02, -.1, vuelve), 0],
        armR: [.4, .2, .7], armL: [.2, -.16, .4], bob: Math.sin(t * 1.7) * .02, smile: .36 });
      // PLANO MEDIO, NO PRIMERÍSIMO (JP, 20 dic 2026: "en la parte en la que dices quédate estos
      // seis minutos aparece un personaje literal enfrente de la cámara y como que tapa a los
      // personajes de atrás; ese personaje no debería de aparecer ahí").
      // No era un comprador cruzando: era el PROTAGONISTA. Con `ancho: 4.4` y `cz: 2.6` la toma
      // se le pegaba tanto que su cabeza y su torso ocupaban el centro del cuadro de arriba abajo
      // y tapaban al cajero, la terminal y la segunda línea del rótulo. Abierta a 9.0 se ve lo que
      // la escena promete —la tienda, el cajero y la terminal— y él queda a tamaño de persona.
      encuadra(w, { cx: 2.1, yBot: .6, yTop: 4.2, ancho: 9.0, cz: 1.0, tilt: .25 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'Seis minutos', ['Tiempo, puntos', 'y beneficios'], L.seg(p, .18, .78), NEGRO, MOSTAZA, 1);
      sub(L, 'Los tres, explicados con números de México.', 560, L.seg(p, .52, .9));
    } },

  { id: 'parte1', world: 'tienda', d: 7, trans: 'cont', sfx: [],
    cap: 'Primero, qué es una tarjeta de crédito y cómo funciona por dentro. Con palabras normales.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      const saca = L.eio(L.seg(p, .22, .58));
      w.inserta('cre', saca * .22);
      w.terminal('espera', 0);
      tiendaBase(w, t, q, L, { giro: .18 });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.1, -.06, 0],
        armR: [.5 + saca * .5, .24, 1.1], armL: [.2, -.16, .4], bob: Math.sin(t * 1.7) * .02, smile: .3 });
      // y ABIERTO, que es el pasillo entero: aquí se promete el recorrido del video
      encuadra(w, { cx: .6, yBot: .2, yTop: 5.4, ancho: 12, cz: 1.2, tilt: .5 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'Parte 1', ['Qué es', 'y cómo funciona'], L.seg(p, .08, .68), NEGRO, MOSTAZA, 1);
      sub(L, 'Con palabras normales.', 560, L.seg(p, .46, .85));
    } },

  { id: 'parte3', world: 'tienda', d: 8, trans: 'cont', sfx: [[.58, 'pop', .5]],
    cap: 'Luego, qué te da a cambio. Y al final, qué hacer y qué no hacer para sacarle el mayor provecho.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.inserta('cre', .22); w.terminal('espera', 0);
      tiendaBase(w, t, q, L, { giro: .14 });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, -.04, 0],
        armR: [.62, .3, 1.2], armL: [.3, -.2, .6], bob: Math.sin(t * 1.8) * .02, smile: .34 });
      encuadra(w, { cx: 1.85, yBot: .5, yTop: 3.1, ancho: 6.9, cz: 2.0, tilt: .26 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'Partes 2 y 3', ['Qué te da', 'y qué hacer'], L.seg(p, .06, .62), NEGRO, MOSTAZA, 1);
      // los tres pasos, ARRIBA. JP: "siempre cuando queramos decir los pasos, todo eso va arriba"
      ['Qué es', 'Qué te da', 'Qué hacer'].forEach((s2, i) => {
        chip(L, s2, 1130 + i * 250, 200, i === 2 ? MOSTAZA : NEGRO, L.back(L.seg(p, .54 + i * .07, .80 + i * .07)), { s: 34 });
      });
    } },

  { id: 'cuantas', world: 'tienda', d: 8, sfx: [[.14, 'rise', .5]],
    cap: 'En México hay 26 millones y medio de tarjetas de crédito. Vamos a empezar por lo que es.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.inserta('cre', .2); w.terminal('espera', 0);
      tiendaBase(w, t, q, L, { giro: .2 });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.12, -.02, 0],
        armR: [.5, .22, .9], armL: [.22, -.16, .45], bob: Math.sin(t * 1.7) * .02, smile: .3 });
      // abierto otra vez, para que "cuántas" se lea sobre el pasillo lleno
      encuadra(w, { cx: 1.0, yBot: .2, yTop: 5.0, ancho: 11, cz: 1.4, tilt: .46 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'México', ['Cuántas hay'], L.seg(p, .04, .44));
      // Estaba en x 1360, justo donde el encuadre (cx 1.0) deja al protagonista, y su pie le caía
      // encima. No se veía en el informe porque la instrumentación medía la caja sin aplicar el
      // translate del canvas; arreglada esa, el defecto salió solo. Se va a la columna izquierda,
      // debajo del título "Cuántas hay", que es el hueco que el encuadre deja libre.
      cifra(L, '26.5 millones', L.seg(p, .22, .62), MOSTAZA, 'Tarjetas de crédito en circulación', 520, 680);
      fuente(L, 'Banxico · Reporte de Indicadores Básicos de Tarjetas de Crédito, junio 2025', L.seg(p, .3, .6));
    } },

  { id: 'tres', world: 'tienda', d: 9, trans: 'cont', sfx: [[.38, 'pop', .6], [.50, 'pop', .6], [.62, 'pop', .6]],
    cap: 'Una tarjeta de crédito, bien usada, te regresa tres cosas: tiempo, puntos y beneficios.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.inserta('cre', .2); w.terminal('espera', 0);
      tiendaBase(w, t, q, L, { giro: .16 });
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, -.06, 0],
        armR: [.7, .34, 1.3], armL: [.3, -.2, .6], bob: Math.sin(t * 1.9) * .025, smile: .4 });
      encuadra(w, { cx: 2.2, yBot: .7, yTop: 3.4, ancho: 7.6, cz: 2.2, tilt: .3 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this);
      zona(L, w, { piz: false });
      head(L, 'Bien usada', ['Te regresa', 'tres cosas'], L.seg(p, .04, .46), NEGRO, MOSTAZA, 1);
      ['Tiempo', 'Puntos', 'Beneficios'].forEach((s2, i) => {
        const k = L.back(L.seg(p, .34 + i * .12, .62 + i * .12)); if (k <= 0) return;
        L.C.save(); L.C.globalAlpha = Math.min(1, k); L.C.translate(1210 + i * 215, 215); L.C.scale(k, k);
        L.C.beginPath(); L.C.roundRect(-96, -82, 192, 164, 20);
        L.C.fillStyle = 'rgba(235,230,186,.94)'; L.C.fill();
        L.C.strokeStyle = MOSTAZA; L.C.lineWidth = 6; L.C.stroke();
        L.txt(String(i + 1), 0, -14, { f: L.F.d, w: 800, s: 54, al: 'center', c: MOSTAZA, borde: NEGRO });
        L.txt(s2, 0, 48, { w: 700, s: 30, al: 'center', c: NEGRO, borde: ARENA });
        L.C.restore();
      });
    } },
];

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUE 2 · EL AULA (escenas 7–24) · aquí se explica todo
// JP: "si vas a explicar algo, explícalo en pizarrones" · "hazlo como si fuera un aula de una
// escuela de Harvard... los asientos son color rojo... el piso es como casi si pareciera un cine".
// Ninguna gráfica sale del pizarrón. El encuadre es siempre el mismo plano de clase, así que lo
// decide UNA función: si cada escena lo decidiera por su cuenta, el bloque se sentiría a saltos.
// ════════════════════════════════════════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════════════════════════════════════
// LOS CINCO PLANOS DEL AULA (14 dic 2026)
// JP: "en la escena del pizarrón dura muchísimo esa escena y como que no es tan dinámica. Si es
// solamente una escena, pues ahí se te están yendo 2 minutos… hay que hacer cambios de escena."
// Medido: eran 18 escenas seguidas, 2:57, el 60% del video, con el mismo encuadre en todas.
//
// Y: "como que va cambiando de ángulo la toma del pizarrón. Yo preferiría que se mantuviera
// siempre mirando hacia el frente… si quieres hacer zoom in o zoom out, perfecto, pero siempre
// manteniendo esa toma de frente."
//
// Las dos cosas a la vez se consiguen así: la cámara SIEMPRE apunta en dirección -Z pura (o +Z
// para mirar al público), nunca en diagonal, así que el pizarrón nunca se ve de lado. Lo que
// cambia entre escenas es la DISTANCIA, la ALTURA y A QUIÉN se mira. Se borran los tres puntos
// de vista repartidos por hash del id, que es lo que JP vio como "cambia de ángulo".
//
// 16:9 con fov 30 vertical:  media altura = 0.268·d  ·  media anchura = 0.477·d
// Cada plano es {pos, tgt} con pos.x === tgt.x, SIEMPRE: así la cámara mira en -Z (o +Z) puro y el
// pizarrón nunca se ve de lado. Desplazar la x mueve el pizarrón dentro del cuadro sin inclinarlo.
// `firma` dice si la firma del canal tiene que bajarse: en los planos donde el pizarrón llena la
// franja alta, arriba a la izquierda ya no cabe.
const PLANOS = {
  // EL AULA ENTERA. Abre el bloque: la única vez que se ve dónde estamos.
  // Desde 9.2 de altura la cámara pasaba POR ENCIMA del público y el aula salía vacía —y un aula
  // vacía contradice la regla de JP de que cada mundo esté lleno y en movimiento. A 4.5, en cambio,
  // las tres cabezas de la última fila tapaban el pizarrón entero (cuadro 51 del 14 dic).
  // A 6.5 y mirando en horizontal, de la última fila solo asoman las coronillas por el borde de
  // abajo y las filas van escalonándose hacia el fondo hasta el podio y el pizarrón completo:
  // d=30.7 al pizarrón ⇒ ±14.6 × ±8.2, y el pizarrón ocupa de -7.3 a +7.3, o sea la mitad central.
  general: { pos: [-1.6, 7.3, 16.0], tgt: [-1.6, 7.0, -14.66] },
  // EL PIZARRÓN de frente. La cámara se corre a x=-4.1 (no al centro del pizarrón) para que el
  // pizarrón caiga a la DERECHA del cuadro y la esquina de la firma quede sobre pared, no sobre
  // tiza. d=21.1 ⇒ ±10.0 × ±5.6; el pizarrón ocupa de -4.8 a +9.8 en x, o sea del 26% al 98%.
  // Y mira un poco hacia abajo (tgt.y 7.0 < pos.y 7.9) para que el pizarrón SUBA en el cuadro y
  // el tercio inferior quede para la tarima, el ponente y los rótulos de fuente y supuesto.
  // CENTRADO EN EL PIZARRÓN, que va de x -9.5 a 6.6 (marco de 15.8 centrado en -1.6), no en -4.1.
  // Con la cámara corrida a -4.1 el cuadro iba de -14.1 a 5.9 y el pizarrón se salía por la
  // DERECHA: la banda `cuerpo` dibuja de lado a lado, y el 14 dic el calendario perdía su tercer
  // hito, "Fecha límite · 9 de febrero", que es justo de lo que habla la escena. d=22.1 ⇒ ±10.5:
  // el pizarrón entero con dos palmos de pared a cada lado, y la firma de abajo sobre pared.
  pizarra: { pos: [-1.6, 7.9, 7.4], tgt: [-1.6, 7.0, -14.66], firma: 'abajo' },
  // EL PONENTE tras el podio, plano medio: entra de la rodilla para arriba y el pizarrón le queda
  // por detrás, llenando la parte de arriba. d=6.1 al ponente ⇒ ±2.9 × ±1.6
  // Sube a 3.1 y mira a 3.0: desde 2.2 el pizarrón quedaba en una franja negra de dos dedos y
  // detrás del ponente solo había pared. Ahora entra el tercio bajo del pizarrón.
  ponente: { pos: [3.2, 3.1, -4.6], tgt: [3.2, 3.0, -14.66], firma: 'abajo' },
  // EL PÚBLICO, visto desde la tarima: la única toma que mira hacia +Z, y también de frente.
  // Baja a 2.6 de altura, a la de quien está de pie en la tarima, porque desde 4.2 el público
  // salía cortado por abajo —que es justo lo que JP vio en el cuadro 300.
  publico: { pos: [0.4, 2.6, -9.2], tgt: [0.4, 2.2, 9.0] },
  // EL PIZARRÓN DE CERCA, para cuando se escribe: el mismo eje que `pizarra`, 4.2 unidades más
  // cerca. No es un primer plano del gis: un recorte apretado cortaría las palabras que la banda
  // del cuerpo dibuja de lado a lado, y un rótulo cortado es peor que un plano repetido.
  // Mira más arriba que `pizarra`: el pizarrón va de y 3.9 a 12.1 y con el eje a 6.9 el tercio
  // superior del cuadro era pizarrón de borde a borde, verde oscuro, y el QC lo leía como fondo
  // negro (luminancia 33 contra un mínimo de 34). Con el eje a 8.5 entra el canto de arriba y un
  // palmo de pared, que es además como se ve un pizarrón de verdad.
  escribe: { pos: [-1.6, 9.1, 3.0], tgt: [-1.6, 8.5, -14.66], firma: 'abajo' },
  // EL PIZARRÓN DE LEJOS: mismo eje y misma frontalidad —JP pidió "siempre manteniendo esa toma
  // de frente… si quieres hacer zoom in o zoom out, perfecto"—, 4.6 unidades más atrás que
  // `pizarra`. Hacía falta un TERCER plano que viera el pizarrón: con solo dos, siete escenas que
  // dibujan una gráfica (columnas, dona, balanza, calendario) acababan en `ponente` o en
  // `publico`, que no lo enfocan, y pintaban su gráfica contra un pizarrón que estaba a espaldas
  // de la cámara. Son 65 s de video que no enseñaban nada de lo que decía la voz.
  // d=25.7 ⇒ ±12.2 de media anchura: el pizarrón mide 14.6 y entra entero con aire a los lados.
  pizarra_lejos: { pos: [-1.6, 7.8, 12.0], tgt: [-1.6, 6.9, -14.66], firma: 'abajo' },

  // ── SEIS TOMAS MÁS DEL AULA (14 dic 2026)
  // JP, sobre el bloque del aula: "no puedo creer que hasta el minuto 2:30 siga viendo exactamente
  // la misma escena… como si fuera una película, que hay muchos cambios de toma, pero que cada
  // toma es muy distinta a la anterior, aunque sea en el mismo contexto". Y antes dejó claro que
  // el mundo puede repetirse: lo que no puede repetirse es la toma.
  //
  // El límite real: 21 de las 24 escenas del aula DIBUJAN en el pizarrón, y el gis se lee mal en
  // escorzo fuerte. Así que las tomas nuevas se reparten en dos grupos: cuatro frontales con
  // alturas y distancias distintas de verdad —que es lo que cuenta como familia distinta—, y dos
  // que solo se usan donde no hay gráfica que leer o donde el dato es una cifra grande.
  //
  // Picado suave: el pizarrón se ve entero desde arriba, con la tarima entrando por abajo.
  pizarra_alta: { pos: [-1.6, 10.9, 9.2], tgt: [-1.6, 8.0, -14.66], firma: 'abajo' },
  // Escorzo desde la derecha. El pizarrón va de x -9.5 a 6.6: desde x 6.0 se ve en diagonal pero
  // todavía de cara, porque el objetivo sigue dentro del marco.
  pizarra_der: { pos: [6.2, 7.1, 8.6], tgt: [-2.4, 6.9, -14.66], firma: 'abajo' },
  // Escorzo desde la izquierda, simétrico del anterior.
  pizarra_izq: { pos: [-9.4, 6.9, 7.2], tgt: [-0.8, 6.8, -14.66], firma: 'abajo' },
  // Un plano medio del ponente, de lado (el ponente está en x 3.2, z -11.41).
  // `hombro` era un plano imposible y salía VACÍO: un pizarrón verde liso de 10 segundos, que es
  // justo lo que JP marcó ("filas enteras de verde"). La causa no es el encuadre, es la maqueta:
  // el lienzo del pizarrón va de y 4.5 a 11.5 y el ponente, de pie en la tarima, de 1.2 a 3.0.
  // No comparten ni un centímetro de altura, así que ninguna cámara apuntada al pizarrón mete al
  // ponente en cuadro, y apuntada al ponente el pizarrón se va por arriba. Mover el pizarrón a
  // seis días de la entrega reencuadraría las 24 escenas del aula, así que el plano cambia de
  // trabajo: ahora es un plano medio del ponente, de lado, con la pared y el filo del pizarrón al
  // fondo. Por eso sale de `__enPizarron`: su rótulo va a la placa de la columna.
  junto: { pos: [6.8, 3.0, -7.6], tgt: [3.0, 2.2, -11.41] },
  // Desde la primera fila (está en z -2.0): entran las coronillas en primer término y el aula
  // se ve desde donde la ve quien está sentado.
  fila1: { pos: [-1.0, 2.3, -0.6], tgt: [-1.6, 7.0, -14.66], firma: 'abajo' },
  // El público de cerca, para las caras: es la toma de reacción que JP pidió intercalar.
  reaccion: { pos: [0.2, 2.9, -6.6], tgt: [0.4, 2.1, 6.0] },
};
// qué plano usa cada escena. Repartido a mano, no por hash: dos seguidas nunca repiten, cada
// bloque abre en general y el ritmo no pasa de 12 s en el mismo encuadre.
// REGLA: una escena que dibuja una gráfica (calendario, columnas, dona, balanza, tabla) va
// SIEMPRE en un plano que vea el pizarrón —`pizarra`, `escribe` o `pizarra_lejos`—, porque ahí es
// donde se dibuja. Las que solo llevan título y cifra pueden ir en `general`, `ponente` o
// `publico`, donde el rótulo cae a la placa de la columna izquierda. Y dos seguidas no repiten.
const PLANO_DE = {
  // REGLA: una escena que dibuja una gráfica (calendario, columnas, dona, balanza, tabla, dibujo)
  // va SIEMPRE en un plano FRONTAL al pizarrón, porque el gis en escorzo fuerte no se lee. Las que
  // solo llevan una cifra grande aguantan el escorzo, y las tres que no dibujan nada —`permiso`,
  // `quien_paga` y `cat_lee`— son las que pueden irse al público y al hombro del ponente.
  // Y nunca dos escenas seguidas con el mismo plano (14 dic 2026).
  permiso: 'general', quien_paga: 'junto', plazo: 'pizarra', limite: 'escribe',
  compra: 'pizarra_alta', nosale: 'pizarra_der', corte: 'pizarra', limite_pago: 'pizarra_lejos',
  dias: 'escribe', totalera: 'pizarra_alta', anualidad: 'pizarra_izq', anual_tipos: 'escribe',
  sobre_que: 'pizarra_lejos', tasa: 'pizarra_der', tasa_num: 'escribe', faltan: 'reaccion',
  cat: 'pizarra_alta', cat_lee: 'fila1',
  pregunta: 'pizarra', clasicas: 'pizarra_lejos', rango: 'escribe', oro: 'pizarra_alta',
  platino: 'pizarra', trampa: 'pizarra_lejos',
};
function camAula(w, { id = '', cerca = 0 } = {}) {
  const nom = PLANO_DE[id] || 'pizarra';
  const P = PLANOS[nom];
  // `cerca` ya solo acerca un poco dentro del mismo plano: el zoom que JP sí quiere
  const z = (a, b) => a + (b - a) * cerca * .22;
  cam(w, [P.pos[0], P.pos[1], z(P.pos[2], P.tgt[2])], [P.tgt[0], P.tgt[1], P.tgt[2]]);
  // el rótulo va en el pizarrón solo cuando el pizarrón manda en el cuadro; en los demás planos
  // cae a la placa de la columna izquierda, que es lo que la capa de rotulación ya sabe hacer
  w.__enPizarron = ['pizarra', 'escribe', 'pizarra_lejos', 'pizarra_alta',
                      'pizarra_der', 'pizarra_izq'].includes(nom);
  w.__plano = nom;
  w.firmaAbajo = P.firma === 'abajo';
  return nom;
}

function enClase(w, t, q, L, { señala = 0, giro = .18, x = 3.2, tarjetas = 0 } = {}) {
  w.vive(t, q);
  // las dos tarjetas de verdad solo salen donde la escena las pide, y el resto del bloque del aula
  // las apaga: el mundo es el mismo en 24 escenas y lo que una encienda lo heredarían las demás.
  if (w.muestraTarjetas) w.muestraTarjetas(tarjetas);
  // ESTABA FLOTANDO (14 dic 2026). La tarima mide 10 de fondo centrada en zTarima-2, o sea de
  // -16.5 a -6.5, y esta línea lo plantaba en zTarima+3.4 = -6.1: fuera de la tarima, a 0.55 de
  // altura sobre el piso, en el aire. Es el mismo defecto que JP marcó en la maqueta v1 ("el tipo
  // está flotando") y que volvió por la puerta de atrás al mover la tarima.
  // Ahora va detrás del podio, bien sobre la tarima, en el eje x=3.2 del plano `ponente`.
  // Y DETRÁS DE VERDAD (JP, 14 dic 2026): "el personaje principal en el segundo 58 está
  // traspasando el podio". `zTarima - 1.2` es -10.7 y el podio ocupa de -10.95 a -10.05, así que
  // lo plantaba justo dentro. Se resuelve contra la caja que publica el mundo, no a ojo, y solo
  // cuando el ponente está en el carril del podio: si una escena lo manda a otro x, no hay nada
  // que esquivar y se queda donde la escena lo puso.
  let zp = w.zTarima - 1.2;
  const pc = w.podioCaja;
  if (pc && Math.abs(x - pc.x) < pc.an / 2 + .42)
    zp = Math.min(zp, pc.z - pc.fondo / 2 - .46);
  w.per.position.set(x, w.yTarima, zp);
  w.per.rotation.y = -giro;
  w.habla(t, q, { señala });
}

scenes.push(
  { id: 'permiso', world: 'aula', d: 9, sfx: [[.44, 'thud', .55]],
    cap: 'Una tarjeta de crédito no es dinero tuyo guardado. Es un permiso del banco para gastar dinero del banco.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .40, .70) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Qué es', ['No es dinero tuyo.', 'Es un permiso.'], L.seg(p, .06, .62), NEGRO, MOSTAZA, 1);
      sub(L, 'Un permiso del banco para gastar dinero del banco.', 560, L.seg(p, .46, .86));
    } },

  { id: 'quien_paga', world: 'aula', d: 10, sfx: [[.38, 'coins', .5, .3]],
    cap: 'Cuando pagas con ella, el banco le paga a la tienda ese mismo día. Tú no pagaste todavía: le debes al banco.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .20, .50) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Quién paga', ['El banco le paga', 'a la tienda hoy'], L.seg(p, .04, .50), NEGRO, MOSTAZA, 1);
      sub(L, 'Tú no pagaste todavía: le debes al banco.', 560, L.seg(p, .52, .88), TERRA);
    } },

  { id: 'plazo', world: 'aula', d: 8, sfx: [],
    cap: 'Esa deuda no cobra intereses de inmediato. El banco te da un plazo para pagarla, y durante ese plazo no te cobra nada de más. Ahí está todo.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .30, .64) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'El plazo', ['Durante el plazo,', 'cero intereses'], L.seg(p, .06, .58), NEGRO, MOSTAZA, 1);
      sub(L, 'Ahí está todo lo que hay que entender.', 560, L.seg(p, .56, .92));
      // el plazo dibujado: de la compra al pago, con el tramo sin intereses rayado encima
      dibujo(L, 'linea', L.seg(p, .22, .74), {
        hitos: [['Compras', 0], ['Corte', .52], ['Pagas', 1]], marca: 2,
        tramo: [0, 1, 'Sin intereses'] });
    } },

  { id: 'limite', world: 'aula', d: 10, sfx: [[.52, 'thud', .7]],
    cap: 'Ese dinero que te presta el banco, a través de tu tarjeta, tiene un techo. Se llama límite de crédito.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .44, .78) }); camAula(w, { cerca: .3, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Límite de crédito', ['Lo que te presta', 'tiene un techo'], L.seg(p, .04, .52), NEGRO, MOSTAZA, 1);
      columnas(L, [
        { n: 'Clásica', v: 42715, t: '$42,715', c: MOSTAZA },
        { n: 'Oro', v: 76899, t: '$76,899', c: MOSTAZA },
        { n: 'Platino', v: 204621, t: '$204,621', c: MUSGO },
      ], [L.seg(p, .50, .70), L.seg(p, .58, .78), L.seg(p, .66, .86)], { ejeY: 'Pesos de límite' });
      fuente(L, 'Banxico · RIB Tarjetas de Crédito, junio 2025', L.seg(p, .5, .8));
    } },

  { id: 'compra', world: 'aula', d: 9, sfx: [[.56, 'vote', .6]],
    cap: 'Pongamos un ejemplo. Compras una lavadora de tres mil pesos el 5 de enero, con la tarjeta.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .30, .62) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Un ejemplo', ['Una lavadora', 'de $3,000'], L.seg(p, .04, .52), NEGRO, MOSTAZA, 1);
      calendario(L, { compra: L.seg(p, .54, .86) });
      supuesto(L, 'Supone una compra de $3,000 el 5 de enero', L.seg(p, .6, .9));
    } },

  { id: 'nosale', world: 'aula', d: 8, sfx: [[.26, 'steps', .5, .5]],
    cap: 'Te la llevas hoy. Y de tu cuenta de banco, hoy, no sale nada.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .18, .50) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Hoy', ['Te la llevas.', 'De tu cuenta no sale nada.'], L.seg(p, .04, .56), NEGRO, MOSTAZA, 1);
      cifra(L, '$0', L.seg(p, .50, .84), MUSGO, 'Lo que sale hoy de tu cuenta');
    } },

  { id: 'corte', world: 'aula', d: 11, sfx: [[.52, 'pop', .6]],
    cap: 'El banco cierra la cuenta del mes en una fecha: la fecha de corte. Digamos, el 20 de enero.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .40, .74) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Fecha de corte', ['El banco cierra', 'la cuenta del mes'], L.seg(p, .04, .48));
      calendario(L, { compra: 1, corte: L.seg(p, .52, .86) });
    } },

  { id: 'limite_pago', world: 'aula', d: 12, sfx: [[.30, 'ticks', .5]],
    cap: 'Después del corte te da unos días más para pagar lo del mes. Ese último día tiene nombre: es la fecha límite de pago. Digamos, el 9 de febrero.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .56, .88) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Fecha límite de pago', ['El último día', 'para pagar sin intereses'], L.seg(p, .04, .50), NEGRO, MOSTAZA, 1);
      calendario(L, { compra: 1, corte: 1, limite: L.seg(p, .60, .92) });
    } },

  { id: 'dias', world: 'aula', d: 10, sfx: [],
    cap: 'Del 5 de enero al 9 de febrero son 35 días usando tres mil pesos que todavía no salen de tu cuenta.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .22, .56) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'El tiempo que ganas', ['35 días con $3,000', 'que no son tuyos'], L.seg(p, .04, .50), NEGRO, MOSTAZA, 0);
      calendario(L, { compra: 1, corte: 1, limite: 1, dias: L.seg(p, .40, .80) });
      supuesto(L, 'Supone $3,000 comprados el 5 de enero, con corte el 20 y pago el 9 de febrero', L.seg(p, .5, .85));
    } },

  { id: 'totalera', world: 'aula', d: 11, sfx: [[.56, 'rise', .5]],
    cap: 'Si el 9 de febrero pagas los tres mil completos, no pagas un solo peso de intereses. Así lo hace el 57.9%.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .54, .88) }); camAula(w, { cerca: .25, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Quién no paga intereses', ['Los que pagan', 'el total cada mes'], L.seg(p, .04, .46), NEGRO, MUSGO, 1);
      dona(L, L.seg(p, .50, .90));
      fuente(L, 'Banxico · RIB Tarjetas de Crédito, junio 2025', L.seg(p, .55, .85));
    } },

  { id: 'anualidad', world: 'aula', d: 10, sfx: [[.30, 'coins', .5]],
    cap: 'Ahora el costo. Casi todas cobran una anualidad: un cobro fijo al año por tener la tarjeta.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .26, .60) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Ahora el costo', ['La anualidad'], L.seg(p, .04, .44), NEGRO, TERRA, 0);
      sub(L, 'Un cobro fijo al año por tener la tarjeta.', 560, L.seg(p, .34, .70));
      cifra(L, '$567', L.seg(p, .52, .88), TERRA, 'Anualidad promedio en México');
      fuente(L, 'Banxico · RIB Tarjetas de Crédito, junio 2025', L.seg(p, .55, .85));
    } },

  { id: 'anual_tipos', world: 'aula', d: 10, sfx: [[.30, 'pop', .5]],
    cap: 'No es la misma para todas: 415 pesos una clásica, 525 una oro, mil 646 una platino.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .18, .76) }); camAula(w, { cerca: .3, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Anualidad por tipo', ['No es la misma', 'para todas'], L.seg(p, .02, .34));
      columnas(L, [
        { n: 'Clásica', v: 415, t: '$415', c: MOSTAZA },
        { n: 'Oro', v: 525, t: '$525', c: MOSTAZA },
        { n: 'Platino', v: 1646, t: '$1,646', c: TERRA },
      ], [L.seg(p, .20, .42), L.seg(p, .38, .60), L.seg(p, .56, .78)], { ejeY: 'Pesos al año' });
      fuente(L, 'Banxico · RIB Tarjetas de Crédito, junio 2025', L.seg(p, .3, .6));
    } },

  { id: 'sobre_que', world: 'aula', d: 10, sfx: [[.34, 'thud', .6]],
    cap: 'Y si el 9 de febrero no pagas los tres mil completos, lo que te queda debiendo empieza a generar intereses.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .36, .70) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Si no pagas todo', ['Lo que queda', 'genera intereses'], L.seg(p, .04, .50), NEGRO, TERRA, 1);
      columnas(L, [
        { n: 'Debías', v: 3000, t: '$3,000', c: NEGRO },
        { n: 'Pagaste', v: 1000, t: '$1,000', c: MUSGO },
        { n: 'Genera intereses', v: 2000, t: '$2,000', c: TERRA },
      ], [L.seg(p, .44, .64), L.seg(p, .54, .74), L.seg(p, .64, .88)], { max: 3400, ejeY: 'Pesos' });
      supuesto(L, 'Supone un pago de $1,000 sobre una deuda de $3,000', L.seg(p, .6, .9));
    } },

  { id: 'tasa', world: 'aula', d: 10, sfx: [[.34, 'pop', .5]],
    cap: 'La tasa de interés es el porcentaje al año que el banco te cobra sobre ese dinero que le quedaste debiendo. Sobre los dos mil, no sobre los tres mil.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .50, .86) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'La tasa de interés', ['Se cobra sobre', 'lo que quedaste debiendo'], L.seg(p, .04, .52), NEGRO, MOSTAZA, 1);
      cifra(L, 'Sobre $2,000', L.seg(p, .56, .90), TERRA, 'No sobre los $3,000 de la compra');
      supuesto(L, 'Supone $3,000 de compra y $1,000 pagados', L.seg(p, .6, .9));
    } },

  { id: 'tasa_num', world: 'aula', d: 10, sfx: [[.42, 'fall', .55]],
    cap: 'En las tarjetas clásicas de México, esa tasa promedio es de 52.7% al año.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .34, .70) }); camAula(w, { cerca: .4, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Tarjetas clásicas', ['La tasa promedio'], L.seg(p, .04, .40));
      cifra(L, '52.7%', L.seg(p, .38, .78), TERRA, 'Al año, en tarjetas clásicas');
      fuente(L, 'Banxico · RIB Tarjetas de Crédito, junio 2025', L.seg(p, .45, .75));
    } },

  { id: 'faltan', world: 'aula', d: 10, sfx: [[.30, 'thud', .55]],
    cap: 'Pero la tasa no es el costo completo. Falta la anualidad, y faltan las comisiones.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .40, .80) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'La tasa no es todo', ['Falta la anualidad', 'y las comisiones'], L.seg(p, .04, .48), NEGRO, TERRA, 1);
      formula(L, [L.seg(p, .30, .50), L.seg(p, .50, .70), L.seg(p, .66, .86), 0]);
    } },

  { id: 'cat', world: 'aula', d: 11, sfx: [[.34, 'rise', .5]],
    cap: 'Las tres juntas tienen un nombre: el costo anual total de la tarjeta, en un solo porcentaje. Es la tasa, más la anualidad, más las comisiones, sumadas.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .30, .78) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Las tres juntas', ['El costo anual total'], L.seg(p, .02, .34), NEGRO, MOSTAZA, 0);
      formula(L, [1, 1, 1, L.seg(p, .48, .84)]);
    } },

  { id: 'cat_lee', world: 'aula', d: 8, sfx: [],
    cap: 'Entre más bajo el CAT, más barata la tarjeta. Es el número con el que se comparan.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .22, .58) }); camAula(w, { cerca: .35, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Cómo se lee', ['Entre más bajo,', 'más barata'], L.seg(p, .04, .50), NEGRO, MUSGO, 1);
      sub(L, 'Es el número con el que se comparan las tarjetas.', 560, L.seg(p, .48, .86));
    } },
);

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUE 3 · LA MONTAÑA RUSA (escenas 25–27) · los meses sin intereses
// JP: "yo creo que ahí en todo caso valdría la pena también hacerla como un roller coaster".
// Es la única gráfica que NO vive en un pizarrón, porque el personaje la recorre: la excepción que
// JP nombró (la escena de SpaceX con los carritos). El mundo la declara con `w.graficaMundo`.
// ════════════════════════════════════════════════════════════════════════════════════════════════
// LA CÁMARA VIAJA CON EL CARRITO (14 dic 2026).
// JP: "no sé si sí está avanzando el carrito, pareciera que no está avanzando". Y no lo parecía:
// `encuadra` plantaba la cámara fija a 30 unidades, con los 52 de riel dentro del cuadro, así que
// el carrito recorría la pantalla entera moviéndose cuatro píxeles por cuadro. Es el mismo error
// que el video de SpaceX ya tenía resuelto: ahí la cámara se pega al carro
// (`look(w.cam, [c.x - 4.5, c.y + 5, 26], [c.x + 2, c.y + 4, 0])`) y por eso se siente la subida.
// Aquí se ven 17 unidades de riel —tres o cuatro estaciones— y el fondo corre por detrás.
function camCoaster(w, { ancho = 17 } = {}) {
  const d = ancho / (.953 * (1 - .34));            // 27.0 con el ancho de siempre
  const c = w.carro.position;
  const cx = c.x - .953 * d * .34 / 2;             // el carrito al 67% del cuadro: texto a la izquierda
  const cy = c.y * .72 + 3.04;                     // sigue la bajada con retardo: el horizonte no salta
  cam(w, [cx, cy, d], [cx, cy, 0]);
}

scenes.push(
  { id: 'msi', world: 'coaster', d: 11, sfx: [[.34, 'steps', .6, .5]],
    cap: 'Lo primero que te da es tiempo. Y a meses sin intereses, ese tiempo se estira.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      w.recorre(mix(0, 1.1, L.eio(L.seg(p, .30, .95))));
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 3)), head: [.06, .1, 0],
        armR: [1.1, .4, 1.3], armL: [1.0, -.4, 1.2], bob: -.2 + Math.sin(t * 2.2) * .03, smile: .42 });
      camCoaster(w);
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'Lo primero', ['Tiempo.', 'Y a meses, se estira.'], L.seg(p, .06, .60), NEGRO, MOSTAZA, 1);
      marcador(L, `Mes ${w.mes} de 12`, '$' + w.falta.toLocaleString('en-US'), L.seg(p, .28, .50));
    } },

  { id: 'doce', world: 'coaster', d: 9, sfx: [[.30, 'coins', .55, .4]],
    cap: 'Esos tres mil pesos se vuelven doce pagos de 250, sin un peso de interés encima.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      w.recorre(mix(1.1, 7.5, L.eio(L.seg(p, .08, .95))));
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 3)), head: [.04, .08, 0],
        armR: [1.2, .45, 1.35], armL: [1.1, -.45, 1.25], bob: -.2 + Math.sin(t * 2.6) * .035, smile: .46 });
      camCoaster(w);
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'A 12 meses', ['12 pagos', 'de $250'], L.seg(p, .04, .50), NEGRO, MOSTAZA, 1);
      sub(L, 'Sin un peso de interés encima.', 560, L.seg(p, .46, .84), MUSGO);
      marcador(L, `Mes ${w.mes} de 12`, '$' + w.falta.toLocaleString('en-US'), 1);
      supuesto(L, 'Supone $3,000 a 12 meses sin intereses', L.seg(p, .5, .85));
    } },

  { id: 'repartido', world: 'coaster', d: 8, sfx: [],
    cap: 'A meses sin intereses no pagas de más: pagas lo mismo, repartido.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      w.recorre(mix(7.5, 11, L.eio(L.seg(p, .05, .9))));
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 3)), head: [.02, .04, 0],
        armR: [.8, .3, 1.0], armL: [.7, -.3, .9], bob: -.2 + Math.sin(t * 2.0) * .02, smile: .4 });
      camCoaster(w);
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'Lo mismo', ['No pagas de más.', 'Pagas repartido.'], L.seg(p, .04, .56), NEGRO, MUSGO, 1);
      marcador(L, `Mes ${w.mes} de 12`, '$' + w.falta.toLocaleString('en-US'), 1);
      // TAPABA EL MARCADOR (JP, 14 dic 2026, sobre el 4:10): "cuando aparece el mensaje de los
      // 3,000 está tapando otro mensaje que hay detrás, donde dice mes 11 de 12". Medido: el
      // marcador es fijo y ocupa x 1440-1860, y 150-282; la cifra en y 300 levanta su placa hasta
      // `300 - size * .86 * 1.18` = y 170 y la caja llega a x 1727. Se encimaban 90 px de alto por
      // 287 de ancho. Bajada a 470, su placa arranca en 340 y no toca el marcador.
      // Y a 470 dejaba libre el marcador pero caía sobre el carrito y el protagonista, que es por
      // donde pasa la acción. El hueco limpio de esta escena está abajo a la izquierda, debajo del
      // título: ahí no hay ni rótulo, ni carro, ni subtítulo.
      cifra(L, '$3,000', L.seg(p, .46, .86), NEGRO, 'Lo mismo que de contado', 420, 640);
    } },
);

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUE 4 · LA SALA (escenas 28–30) · puntos y beneficios
// JP: "la sala VIP está estática y hay un tipo al lado sin hacer nada". El mundo importado ya trae
// aviones, transeúntes y mesero; aquí se le pide que TODOS se muevan en las tres escenas.
// ════════════════════════════════════════════════════════════════════════════════════════════════
function enSala(w, t, q, L, { servicio = 1 } = {}) {
  w.servicio(servicio, t, q);
  if (w.ventanal) w.ventanal(t);          // el ventanal con la pista y sus luces
  if (w.vuelos) w.vuelos(t);              // los aviones que despegan al fondo
  if (w.transeuntes) w.transeuntes(t, q); // la gente que cruza la sala
  if (w.concierge) w.concierge(1);
}

scenes.push(
  { id: 'puntos', world: 'sala', d: 10, sfx: [[.30, 'shine', .5]],
    cap: 'Lo segundo son puntos. Despensa, gasolina, café: cada compra te suma recompensas.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      enSala(w, t, q, L);
      w.pantallas(L.seg(p, .10, .40), L.seg(p, .40, .70));
      w.rotulos(L.seg(p, .20, .60), 0);
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 4)), head: [.1, -.06, 0],
        armR: [.5, .22, .9], armL: [.24, -.16, .5], bob: -.2 + Math.sin(t * 1.7) * .02, smile: .36 });
      encuadra(w, { cx: 1.2, yBot: .4, yTop: 4.4, ancho: 9.5, cz: 1.0, tilt: .4 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'Lo segundo', ['Puntos'], L.seg(p, .04, .40), NEGRO, MOSTAZA, 0);
      ['Despensa', 'Gasolina', 'Café'].forEach((s2, i) =>
        chip(L, s2, 1180 + (i % 2) * 300, 200 + i * 92, MOSTAZA, L.back(L.seg(p, .34 + i * .12, .60 + i * .12)), { s: 34 }));
    } },

  { id: 'canje', world: 'sala', d: 9, sfx: [[.26, 'rise', .5]],
    cap: 'Y esos puntos se canjean por vuelos, por ropa, o por un concierto.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      enSala(w, t, q, L);
      w.pantallas(1, 1); w.rotulos(1, L.seg(p, .20, .60));
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 4)), head: [.08, -.1, 0],
        armR: [.7, .34, 1.2], armL: [.3, -.2, .6], bob: -.2 + Math.sin(t * 1.9) * .025, smile: .44 });
      // más cerca del sillón: el canje es cosa suya, no de la sala
      encuadra(w, { cx: .2, yBot: .6, yTop: 3.4, ancho: 6.2, cz: 2.2, tilt: .26 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'Se canjean', ['Vuelos, ropa,', 'un concierto'], L.seg(p, .04, .54), NEGRO, MOSTAZA, 1);
    } },

  { id: 'beneficios', world: 'sala', d: 9, sfx: [],
    cap: 'Y lo tercero son los beneficios: seguros de viaje, descuentos en restaurantes y tiendas, y salas de aeropuerto. Dependen del nivel de la tarjeta, no de todas.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      enSala(w, t, q, L);
      w.pantallas(1, 1); w.rotulos(1, 1);
      L.pose(w.per, { walk: null, sit: 1, lid: Math.max(.14, L.blink(q, 4)), head: [.1, -.04, 0],
        armR: [.6, .3, 1.1], armL: [.3, -.18, .6], bob: -.2 + Math.sin(t * 1.8) * .02, smile: .4 });
      // y la sala entera, que es de lo que hablan los beneficios
      // CERRADO (JP, 20 dic 2026: "la sala VIP llega un punto en el que se corta... deja las
      // otras escenas de la sala VIP como se estaba viendo, que se ven muy bonitas"). El plano
      // abierto metía en cuadro el cuarto inferior, donde el piso de la sala se acaba y empieza
      // otra superficie. Medido en el cuadro del 248: el piso llega hasta y=804 de 1080 y lo de
      // abajo ya no es él. Las tomas que sí le gustaron son las cerradas, así que esta se cierra
      // hasta donde el corte no entra, y la sala se sigue leyendo entera.
      encuadra(w, { cx: 1.2, yBot: 1.15, yTop: 5.5, ancho: 9.6, cz: 1.5, tilt: .34 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      head(L, 'Lo tercero', ['Beneficios'], L.seg(p, .04, .38), NEGRO, MOSTAZA, 0);
      ['Seguros de viaje', 'Descuentos', 'Salas de aeropuerto'].forEach((s2, i) =>
        // SUBIDOS 90 px: a 200 + i * 92 el tercer chip ("Salas de aeropuerto") caía justo sobre el
        // tablero de vuelos de la sala, que ocupa de y 340 a 490 (cuadro de prueba del 276).
        chip(L, s2, 1130, 110 + i * 92, MUSGO, L.back(L.seg(p, .26 + i * .11, .52 + i * .11)), { s: 32 }));
      sub(L, 'Dependen del nivel de la tarjeta, no de todas.', 560, L.seg(p, .64, .95));
    } },
);

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUE 5 · EL AULA otra vez (escenas 31–36) · la tabla comparativa
// Segundo y último uso del aula (JP: "máximo debe de reutilizarse 2 veces"). Aquí va la tabla de
// tarjetas reales, DENTRO del pizarrón: en la v1 las palabras Tarjeta, Anualidad y CAT se salían.
// ════════════════════════════════════════════════════════════════════════════════════════════════
const CLASICAS = [
  { v: ['Walmart INVEX', '$0', '31.2%'], c: MUSGO, w: 700 },
  { v: ['Inbursa Clásica', '$390', '83.5%'] },
  { v: ['Azul BBVA', '$748', '98.6%'] },
  { v: ['Clásica Banorte', '$720', '108.0%'] },
  { v: ['Plata', '$0', '217.1%'], c: TERRA, w: 700 },
];
const ORO = [
  { v: ['Win Banregio', '$0', '40.2%'], c: MUSGO, w: 700 },
  { v: ['Inbursa Óptima', '$650', '48.4%'] },
  { v: ['Oro BBVA', '$1,151', '66.8%'] },
  { v: ['LikeU Santander', '$0', '88.9%'] },
  { v: ['Banorte Por Ti', '$1,150', '95.5%'], c: TERRA, w: 700 },
];
const PLATINO = [
  { v: ['Infinite BBVA', '$6,247', '31.6%'] },
  { v: ['Black Amex', '$2,500', '31.9%'] },
  { v: ['Platinum Banregio', '$0', '34.2%'], c: MUSGO, w: 700 },
];
const ESC = (L, p, n, a = .18, b = .70) =>
  Array.from({ length: n }, (_, i) => L.seg(p, a + i * (b - a) / n, a + (i + 1.6) * (b - a) / n));

scenes.push(
  { id: 'pregunta', world: 'aula', d: 9, sfx: [[.18, 'vote', .45]],
    cap: 'Ahora piénsalo tú: ¿tu tarjeta te da más de lo que te cuesta? Déjamelo en los comentarios.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .20, .56), giro: .06 }); camAula(w, { cerca: .4, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'Piénsalo tú', ['¿Tu tarjeta te da más', 'de lo que te cuesta?'], L.seg(p, .04, .52), NEGRO, MOSTAZA, 1);
      balanza(L, L.seg(p, .44, .88), { inclina: Math.sin(t * 1.3) * .5 });
    } },

  { id: 'clasicas', world: 'aula', d: 12, sfx: [[.38, 'pop', .45]],
    cap: 'Estas son tarjetas clásicas que se venden hoy en México, con su anualidad y su costo anual total.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .24, .82) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      tabla(L, ['Tarjeta clásica', 'Anualidad', 'CAT'], CLASICAS, ESC(L, p, 5, .14, .78));
      fuente(L, 'Banxico · comparativo de tarjetas de crédito, junio 2026', L.seg(p, .2, .5));
    } },

  { id: 'rango', world: 'aula', d: 10, sfx: [[.26, 'rise', .5]],
    cap: 'La más barata de la tabla cuesta 31.2% al año. La más cara que encontré, 217.1%.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .20, .76) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      columnas(L, [
        { n: 'La más barata', v: 31.2, t: '31.2%', c: MUSGO },
        { n: 'La más cara', v: 217.1, t: '217.1%', c: TERRA },
      ], [L.seg(p, .18, .46), L.seg(p, .46, .80)], { max: 240, ejeY: 'CAT anual, en %' });
      fuente(L, 'Banxico · comparativo de tarjetas de crédito, junio 2026', L.seg(p, .25, .55));
    } },

  { id: 'oro', world: 'aula', d: 10, sfx: [],
    cap: 'En las oro, el rango va de 40.2% a 95.5%.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .16, .70) }); camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      tabla(L, ['Tarjeta oro', 'Anualidad', 'CAT'], ORO, ESC(L, p, 5, .08, .70));
      fuente(L, 'Banxico · comparativo de tarjetas de crédito, junio 2026', L.seg(p, .15, .45));
    } },

  { id: 'platino', world: 'aula', d: 9, sfx: [],
    cap: 'Y en las platino, que cobran la anualidad más alta, el costo anual total es de los más bajos.',
    update(w, lt, t, L) { const p = P(lt, this);
      enClase(w, t, L.on2(t), L, { señala: L.seg(p, .14, .68), tarjetas: L.seg(p, .10, .72) });
      camAula(w, { id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      tabla(L, ['Tarjeta platino', 'Anualidad', 'CAT'], PLATINO, ESC(L, p, 3, .08, .62));
      fuente(L, 'Banxico · comparativo de tarjetas de crédito, junio 2026', L.seg(p, .15, .45));
    } },

  { id: 'trampa', world: 'aula', d: 10, sfx: [[.56, 'fall', .6]],
    cap: 'Por eso sin anualidad no quiere decir sin costo. Hay tarjetas de cero pesos al año con un costo anual total de 217%. Lo que se compara es el CAT, no la anualidad.',
    update(w, lt, t, L) { const p = P(lt, this); enClase(w, t, L.on2(t), L, { señala: L.seg(p, .40, .84) }); camAula(w, { cerca: .3, id: this.id }); },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w);
      head(L, 'La trampa', ['Sin anualidad', 'no es sin costo'], L.seg(p, .04, .46), NEGRO, TERRA, 1);
      // ESTA GRÁFICA ESTABA MAL PLANTEADA (JP, 14 dic 2026): "cuando dices que usa un tercio, no se
      // entiende qué es ese símbolo de esa columna que aparece que está de verde y blanca".
      // Era esto: dos columnas en el MISMO eje con unidades distintas —$0 de anualidad y 217.1% de
      // CAT— y la de pesos, al valer 0, salía como una rayita sin altura. Pesos y porcentaje no se
      // comparan en un eje. Ahora las dos columnas son CAT contra CAT y la anualidad va dentro del
      // nombre de cada una, que es lo que de verdad es: una etiqueta, no una magnitud.
      // Y el par: mi primer intento comparaba "la de sin anualidad" (217.1%) contra "la que sí
      // cobra" (40.2%) con un chip de "$1,150" — FALSO dos veces: la de 40.2% es la Win de Banregio,
      // que tampoco cobra anualidad, y ese $1,150 no salía de ninguna fuente. El par de verdad son
      // dos clásicas del mismo cuadro de Banxico: Plata cobra $0 y llega a 217.1%; la Azul de BBVA
      // cobra $748 y se queda en 98.6%. Misma categoría, ambas en fuentes.md, y la trampa se ve.
      columnas(L, [
        { n: 'Plata: $0 al año', v: 217.1, t: '217.1%', c: TERRA },
        { n: 'Azul BBVA: $748 al año', v: 98.6, t: '98.6%', c: MUSGO },
      ], [L.seg(p, .46, .68), L.seg(p, .60, .86)],
        { max: 240, ejeY: 'CAT anual, en %', ejeX: 'Las dos son clásicas' });
      sub(L, 'Lo que se compara es el CAT, no la anualidad.', 860, L.seg(p, .74, .96), TERRA);
    } },
);

// ════════════════════════════════════════════════════════════════════════════════════════════════
// BLOQUES 6 y 7 · QUÉ HACER (el mercado, de día) y QUÉ NO (el cajero, de noche)
// JP: "hazlo como el video de la tarjeta de débito, en la escena en la que de la nada aparecía un
// avión, un boleto de un concierto y una camisa... pero que sean en escenas totalmente distintas,
// o sea, de qué hacer, qué no hacer". Así que cada consejo ES un objeto que entra girando, no un
// renglón de una lista: la escena de la v1 con el panel de ✓ y ✕ ("se ve horrible") desaparece.
// ════════════════════════════════════════════════════════════════════════════════════════════════
function prop(L, w, cual) {
  const { THREE, mesh, rbox, clay2 } = L;
  w.__props = w.__props || {};
  if (w.__props[cual]) return w.__props[cual];
  const g = new THREE.Group(); g.name = 'objeto-' + cual;
  if (cual === 'reloj') {                                   // paga antes de la fecha límite
    const c = mesh(new THREE.CylinderGeometry(1.0, 1.0, .26, 28), clay2('#E8E3D2', .5, .4));
    c.rotation.x = Math.PI / 2; g.add(c);
    const a = mesh(new THREE.TorusGeometry(1.0, .1, 10, 30), clay2(MUSGO, .6)); g.add(a);
    // LAS DOCE MARCAS. Sin ellas la esfera es un disco blanco y no se lee como reloj: en el cuadro
    // 350 las dos manecillas caían las dos a la derecha y parecían una mancha.
    for (let h = 0; h < 12; h++) {
      const ang = h * Math.PI / 6, gr = h % 3 === 0;
      const mk = rbox(gr ? .09 : .05, gr ? .22 : .13, .05, .02, clay2(gr ? NEGRO : '#8A857A', .6));
      mk.position.set(Math.sin(ang) * .78, Math.cos(ang) * .78, .15);
      mk.rotation.z = -ang; g.add(mk);
    }
    // las agujas marcan las 11:55, que es justo lo que dice la escena: se acaba el plazo
    [[.52, -.42], [.76, 2.88]].forEach(([l, rot]) => {
      const m = rbox(l, .11, .08, .03, clay2(NEGRO, .6));
      m.position.set(l / 2 * Math.cos(rot), l / 2 * Math.sin(rot), .19);
      m.rotation.z = rot; g.add(m); });
    const eje = mesh(new THREE.CylinderGeometry(.11, .11, .1, 14), clay2(MOSTAZA, .5));
    eje.rotation.x = Math.PI / 2; eje.position.z = .22; g.add(eje);
  } else if (cual === 'medidor') {                          // un tercio del límite
    const base = rbox(2.6, .5, .5, .12, clay2('#D8D3BE', .6)); g.add(base);
    const lleno = rbox(2.6 / 3, .52, .52, .12, clay2(MUSGO, .6));
    lleno.position.x = -2.6 / 2 + 2.6 / 6; g.add(lleno);
    const marca = rbox(.08, .9, .56, .02, clay2(NEGRO, .6)); marca.position.x = -2.6 / 6; g.add(marca);
  } else if (cual === 'calendario') {                       // compra justo después del corte
    const h = rbox(2.2, 2.4, .18, .1, clay2('#F4F0D8', .5, .3)); g.add(h);
    const top = rbox(2.3, .5, .22, .08, clay2(MOSTAZA, .6)); top.position.y = 1.2; g.add(top);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const d = rbox(.34, .3, .04, .04, clay2(i === 1 && j === 2 ? MUSGO : '#CFC9A0', .7));
      d.position.set(-.76 + j * .5, .42 - i * .5, .12); g.add(d); }
  } else if (cual === 'billetes') {                         // lo que NO: sacar efectivo
    for (let i = 0; i < 4; i++) {
      const b = rbox(1.9, .9, .05, .06, clay2(i % 2 ? '#C3BEA6' : '#D8D3BE', .6));
      b.position.set(i * .1, -i * .16, i * .06); b.rotation.z = (i - 1.5) * .07; g.add(b); }
    const cruz = new THREE.Group();
    [-1, 1].forEach(sx => { const r = rbox(2.8, .22, .22, .08, clay2(TERRA, .5, .4));
      r.rotation.z = sx * Math.PI / 4; r.position.z = .4; cruz.add(r); });
    g.add(cruz);
  } else if (cual === 'celular') {                          // la tarjeta digital
    const c = rbox(1.25, 2.4, .16, .14, clay2('#2E2A24', .5, .3)); g.add(c);
    const p2 = mesh(new THREE.PlaneGeometry(1.05, 2.1), new THREE.MeshStandardMaterial({
      color: '#F4F0D8', emissive: '#E6D9A0', emissiveIntensity: .8 }), false);
    p2.position.z = .1; g.add(p2);
    const tar = rbox(.88, .56, .06, .06, clay2(MOSTAZA, .5, .4)); tar.position.set(0, .42, .16); g.add(tar);
    for (let i = 0; i < 3; i++) { const l = rbox(.62, .07, .04, .02, clay2(NEGRO, .6));
      l.position.set(-.06, -.26 - i * .22, .14); g.add(l); }
  }
  w.objeto.add(g); g.visible = false;
  w.__props[cual] = g;
  return g;
}
// el objeto entra girando y se queda: uno a la vez, nunca dos encimados (ley 1)
function muestra(L, w, cual, k, { y = 0, esc = 1 } = {}) {
  const g = prop(L, w, cual);
  Object.values(w.__props).forEach(o => { if (o !== g) o.visible = false; });
  if (k <= 0) { g.visible = false; return; }
  g.visible = true;
  const e = L.back(Math.min(1, k * 1.4));
  g.scale.setScalar(Math.max(.001, e * esc));
  g.rotation.y = (1 - L.ex(Math.min(1, k * 1.2))) * 2.4;
  g.position.y = y + Math.sin(k * Math.PI) * .12;
  w.objeto.position.x = w.per.position.x + 5.0;      // a la derecha del protagonista, sin encimarse
}

scenes.push(
  // LA TOMA PARTIDA. Cámara fija y frontal en x = 0, que es donde está la reja: el parque ocupa
  // la mitad izquierda del cuadro y la calle de noche la derecha, y la raya de en medio no se
  // mueve ni un píxel de una escena a a otra. Por eso `noche()` puede teñir siempre en 960.
  // d = 21.4 ⇒ ±10.2 de ancho y ±5.7 de alto: el parque de -10 a 0 y la calle de 0 a +10.
  { id: 'parte3_abre', world: 'partido', d: 7, sfx: [],
    cap: 'Cerramos con lo práctico: qué hacer y qué no hacer con tu tarjeta.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      w.per.position.set(-2.8, 0, 1.4); w.per.rotation.y = .14;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, -.04, 0],
        armR: [.5, .24, .9], armL: [.24, -.16, .5], bob: Math.sin(t * 1.8) * .02, smile: .4 });
      cam(w, [0, 3.4, 18.0], [0, 3.1, -3.4]);
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      noche(L, L.seg(p, .02, .30));
      tituloPartido(L, 'Parte 3 · Qué hacer y qué no', L.seg(p, .06, .40));
      dosLados(L, 'Así te paga', 'Así te cuesta', L.seg(p, .34, .92));
    } },

  { id: 'si1', world: 'mercado', d: 8, sfx: [[.40, 'pop', .55]],
    cap: 'Uno: paga el total antes de la fecha límite. Ahí los intereses son cero.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'reloj', L.seg(p, .30, .70), { y: .2, esc: 1.5 });
      w.per.position.set(-2, 0, w.ZLINEA); w.per.rotation.y = .22;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.1, .12, 0],
        armR: [.9, .4, 1.3], armL: [.26, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .42 });
      encuadra(w, { cx: .9, yBot: .2, yTop: 4.6, ancho: 11, cz: 1.0, tilt: .45 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      chip(L, '1', 1740, 190, MOSTAZA, L.back(L.seg(p, .04, .28)), { s: 44, relleno: true });
      consejo(L, w, 'Paga el total', '✓', L.seg(p, .10, .52), { nota: 'Antes de la fecha límite. Ahí los intereses son cero.' });
    } },

  { id: 'si2', world: 'mercado', d: 7, sfx: [[.34, 'ave', .5]],
    cap: 'Dos: no uses más de la tercera parte de tu límite.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'medidor', L.seg(p, .26, .66), { y: .4, esc: 1.25 });   // 1.5 medía 3.9 de ancho en un cuadro de 6.6 con columna de texto
      w.per.position.set(-2, 0, w.ZLINEA); w.per.rotation.y = .22;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, .1, 0],
        armR: [.85, .38, 1.25], armL: [.26, -.18, .5], bob: Math.sin(t * 1.9) * .02, smile: .38 });
      // cerrado sobre el puesto: aquí el dato es lo que cuesta la fruta
      encuadra(w, { cx: 2.4, yBot: .8, yTop: 3.8, ancho: 6.6, cz: 2.0, tilt: .3 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      chip(L, '2', 1740, 190, MOSTAZA, L.back(L.seg(p, .04, .28)), { s: 44, relleno: true });
      consejo(L, w, 'Usa un tercio', '✓', L.seg(p, .10, .52), { nota: 'No más de la tercera parte de tu límite.' });
    } },

  { id: 'si3', world: 'mercado', d: 7, sfx: [],
    cap: 'Tres: compra justo después de tu fecha de corte. Ahí ganas los días más.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'calendario', L.seg(p, .24, .64), { y: .6, esc: 1.2 });
      w.per.position.set(-2, 0, w.ZLINEA); w.per.rotation.y = .22;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, .12, 0],
        armR: [.9, .4, 1.3], armL: [.26, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .42 });
      encuadra(w, { cx: .9, yBot: .2, yTop: 4.8, ancho: 11, cz: 1.0, tilt: .5 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      chip(L, '3', 1740, 190, MOSTAZA, L.back(L.seg(p, .04, .28)), { s: 44, relleno: true });
      consejo(L, w, 'Compra tras el corte', '✓', L.seg(p, .10, .52), { nota: 'Ahí ganas los días de más.' });
    } },
);

scenes.push(
  { id: 'no', world: 'cajero', d: 7, sfx: [[.22, 'thud', .6]],
    cap: 'Y lo que no: no pagues solo el mínimo, y no saques efectivo de tu tarjeta de crédito.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'billetes', L.seg(p, .34, .74), { y: .3, esc: 1.2 });
      w.per.position.set(-2.2, .45, w.ZLINEA); w.per.rotation.y = .3;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.1, .16, 0],
        armR: [.8, .36, 1.2], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .1 });
      encuadra(w, { cx: .4, yBot: .4, yTop: 5.2, ancho: 12, cz: 1.4, tilt: .5 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      consejo(L, w, 'No saques efectivo', '✕', L.seg(p, .10, .52), { nota: 'Y no pagues solo el mínimo.' });
    } },

  { id: 'digital', world: 'cajero', d: 7, sfx: [[.40, 'coche', .45]],
    cap: 'Y para comprar en línea, usa la tarjeta digital de tu app, con número que cambia.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'celular', L.seg(p, .22, .62), { y: .3, esc: 1.1 });
      w.per.position.set(-2.2, .45, w.ZLINEA); w.per.rotation.y = .26;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.08, .14, 0],
        armR: [.9, .4, 1.3], armL: [.26, -.18, .5], bob: Math.sin(t * 1.8) * .02, smile: .36 });
      // cerrado: lo digital pasa en la mano, no en la calle
      encuadra(w, { cx: .6, yBot: .9, yTop: 3.6, ancho: 7.0, cz: 2.4, tilt: .3 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      consejo(L, w, 'Usa la tarjeta digital', '✓', L.seg(p, .08, .50), { nota: 'Para comprar en línea: el número cambia.' });
    } },

  // y el resumen CIERRA en la misma toma partida con la que se abrió la parte 3. La frase ya
  // estaba escrita para esto: "usada así, te paga" es el parque; "usada mal, te cuesta" es la calle.
  { id: 'resumen', world: 'partido', d: 5, sfx: [],
    cap: 'Usada así, una tarjeta de crédito no te cuesta: te paga. Usada mal, es el crédito más caro que vas a tener.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      w.per.position.set(-2.8, 0, 1.4); w.per.rotation.y = .10;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 4)), head: [.06, .04, 0],
        armR: [.5, .24, .9], armL: [.26, -.18, .5], bob: Math.sin(t * 1.7) * .02, smile: .4 });
      cam(w, [0, 3.4, 18.0], [0, 3.1, -3.4]);
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      noche(L, 1);
      tituloPartido(L, 'En una frase', L.seg(p, .04, .30));
      dosLados(L, 'Te paga', 'Te cuesta', L.seg(p, .14, .86));
    } },

  { id: 'cierre', world: 'cajero', d: 4, sfx: [[.10, 'rise', .5]],
    cap: 'Nos vemos el próximo domingo.',
    update(w, lt, t, L) {
      const p = P(lt, this), q = L.on2(t);
      w.vive(t, q);
      muestra(L, w, 'celular', 0);
      w.per.position.set(-2.2, .45, w.ZLINEA); w.per.rotation.y = .06;
      L.pose(w.per, { walk: null, lid: Math.max(.14, L.blink(q, 2)), head: [.04, .02, 0],
        armR: [.6, .3, 1.0], armL: [.3, -.2, .6], bob: Math.sin(t * 1.6) * .02, smile: .5 });
      encuadra(w, { cx: .2, yBot: .4, yTop: 5.6, ancho: 14, cz: 1.4, tilt: .6 });
    },
    overlay(lt, t, L, s, w) {
      const p = P(lt, this); zona(L, w, { piz: false });
      const k = L.seg(p, .10, .55);
      head(L, null, ['Nos vemos', 'el próximo domingo'], k, NEGRO, MOSTAZA, 1);
      L.txt('Contenido educativo. No es asesoría financiera.', COL, 950, { s: 26, c: NEGRO, a: .78, borde: ARENA });
      fuente(L, 'Banxico · CONDUSEF');
    } },
);

export default {
  id: '2026-12-20-tarjetas-largo',
  title: 'Cómo usar una tarjeta de crédito en México',
  tail: 1.0,
  // los dos logos reales, en dominio público, que llevan las tarjetas 3D del aula (ver mundos.js)
  images: { bbva: 'logos/bbva.png', amex: 'logos/amex.png' },
  worlds, scenes,
};
