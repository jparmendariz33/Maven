// ─────────────────────────────────────────────────────────────────────────────
// iconos.js — ICONOS VIVOS, VIÑETAS y PILAS, compartidos por los DOS motores.
//
// Vivían dentro de engine/long.js y solo los tenía el motor de largos. El 11 dic 2026 JP pidió
// que NINGUNA escena sea solo texto, también en los shorts, y la única manera de cumplirlo sin
// depender de encontrar una foto es que el motor vertical pueda dibujar un objeto en movimiento.
// Se extrajeron aquí en vez de copiarlos, para que no se desincronicen: un icono arreglado en
// un formato queda arreglado en el otro.
//
// Lo cargan engine/index.html (shorts) y engine/long.html (largos) ANTES del motor.
// Depende solo de: C (el contexto del canvas), rr(), txt(), rgba(), F y B, que los dos motores
// definen igual.
// ─────────────────────────────────────────────────────────────────────────────

// Los dos motores viven dentro de un IIFE, así que su contexto `C` y sus ayudantes de dibujo son
// PRIVADOS: desde aquí no se ven. Por eso se reciben explícitamente en vez de darlos por hecho
// (dar por hecho un scope global fue justo lo que falló al portar esto, el 11 dic 2026).
let C, rr, txt, rgba, F, B;
function iconosInit(d) { ({ rr, txt, rgba, F, B } = d); }   // una vez, al arrancar el motor
function iconosCtx(ctx) { C = ctx; }                        // en cada escena: el contexto cambia

// ── Iconos vectoriales para las gráficas pictóricas (JP, 29 nov 2026) ───────────────────────────
// "en vez de que la columna sea solamente azul, puedes literal poner una tarjeta de crédito".
// Cada icono se dibuja dentro de una caja (x, y, w, h) y declara su proporción, para que una pila
// de iconos tenga unidades del mismo alto sin importar el dato.
const ICON = {
  // Regalo envuelto (JP, 6 dic 2026): para la gráfica del gasto de diciembre, donde una moneda o
  // una tarjeta no dicen nada. La caja respira y el moño se mece, nunca queda quieta.
  regalo: { ar: 1.0, draw(x, y, w, h, c, ink, ph = 0) {
    const resp = 1 + Math.sin(ph * 1.6) * .035, tapa = h * .22, cw = w * .18;
    C.save(); C.translate(x + w / 2, y + h); C.scale(resp, resp); C.translate(-x - w / 2, -y - h);
    rr(x, y + tapa * .8, w, h - tapa * .8, h * .06); C.fillStyle = c; C.fill();          // caja
    rr(x - w * .04, y + tapa * .1, w * 1.08, tapa, h * .05); C.fillStyle = c; C.fill();  // tapa
    C.fillStyle = 'rgba(255,255,255,.72)';                                               // listón
    C.fillRect(x + (w - cw) / 2, y + tapa * .1, cw, h - tapa * .1);
    C.fillRect(x - w * .04, y + tapa * .45, w * 1.08, tapa * .34);
    C.save();                                                                            // moño
    C.translate(x + w / 2, y + tapa * .14); C.rotate(Math.sin(ph * 1.9) * .10);
    C.fillStyle = 'rgba(255,255,255,.90)';
    for (const sg of [-1, 1]) { C.beginPath();
      C.ellipse(sg * w * .15, -h * .05, w * .15, h * .11, sg * .5, 0, 7); C.fill(); }
    C.beginPath(); C.arc(0, -h * .03, w * .055, 0, 7); C.fill();
    C.restore(); C.restore();
  } },
  tarjeta: { ar: 1.58, draw(x, y, w, h, c, ink, ph = 0) {
    // Se mece y se ladea como si girara en la mano: a 2 grados no se notaba el movimiento.
    C.save(); C.translate(x + w / 2, y + h / 2); C.rotate(Math.sin(ph * 1.25) * .085);
    C.scale(.88 + .12 * Math.abs(Math.cos(ph * .55)), 1); C.translate(-x - w / 2, -y - h / 2);
    rr(x, y, w, h, h * .12); C.fillStyle = c; C.fill();
    C.fillStyle = 'rgba(0,0,0,.30)'; C.fillRect(x, y + h * .20, w, h * .17);              // banda magnética
    rr(x + w * .09, y + h * .52, w * .19, h * .20, h * .05); C.fillStyle = 'rgba(255,255,255,.80)'; C.fill();  // chip
    C.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 3; i++) C.fillRect(x + w * .36 + i * w * .13, y + h * .62, w * .09, h * .07);
    C.restore();
  } },
  billete: { ar: 2.05, draw(x, y, w, h, c, ink, ph = 0) {
    C.save(); C.translate(x + w / 2, y + h / 2); C.rotate(Math.sin(ph * 1.1 + .6) * .045); C.scale(1, 1 + Math.sin(ph * 2.2) * .03); C.translate(-x - w / 2, -y - h / 2);
    rr(x, y, w, h, h * .10); C.fillStyle = c; C.fill();
    C.strokeStyle = 'rgba(255,255,255,.55)'; C.lineWidth = Math.max(1, h * .045);
    rr(x + w * .05, y + h * .11, w * .90, h * .78, h * .07); C.stroke();
    C.beginPath(); C.arc(x + w / 2, y + h / 2, h * .26, 0, 7); C.fillStyle = 'rgba(255,255,255,.22)'; C.fill();
    txt('$', x + w / 2, y + h * .68, { f: F.d, w: 800, s: h * .52, al: 'center', c: 'rgba(255,255,255,.95)' });
    C.restore();
  } },
  vela: { ar: .62, draw(x, y, w, h, c, ink) {                                             // vela japonesa
    C.strokeStyle = c; C.lineWidth = Math.max(2, w * .12);
    C.beginPath(); C.moveTo(x + w / 2, y); C.lineTo(x + w / 2, y + h); C.stroke();        // mecha
    rr(x + w * .12, y + h * .22, w * .76, h * .56, w * .10); C.fillStyle = c; C.fill();
  } },
  moneda: { ar: 1, draw(x, y, w, h, c, ink, ph = 0) {
    const gir = .55 + .45 * Math.abs(Math.cos(ph * .85));         // gira sobre su eje sin quedarse nunca de canto
    C.save(); C.translate(x + w / 2, y + h / 2); C.scale(gir, 1); C.translate(-x - w / 2, -y - h / 2);
    C.beginPath(); C.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, 7); C.fillStyle = c; C.fill();
    C.beginPath(); C.arc(x + w / 2, y + h / 2, Math.min(w, h) * .38, 0, 7);
    C.strokeStyle = 'rgba(255,255,255,.55)'; C.lineWidth = Math.max(1, w * .05); C.stroke();
    if (gir > .78) txt('$', x + w / 2, y + h * .68, { f: F.d, w: 800, s: h * .52, al: 'center', c: 'rgba(255,255,255,.92)' });
    C.restore();
  } },
  reloj: { ar: 1, draw(x, y, w, h, c, ink, ph = 0) {
    const r = Math.min(w, h) / 2, cx = x + w / 2, cy = y + h / 2;
    C.beginPath(); C.arc(cx, cy, r, 0, 7); C.fillStyle = c; C.fill();
    C.beginPath(); C.arc(cx, cy, r * .80, 0, 7);              // aro interior: sin él no se leía como reloj
    C.strokeStyle = 'rgba(255,255,255,.55)'; C.lineWidth = Math.max(1.5, r * .05); C.stroke();
    C.fillStyle = 'rgba(255,255,255,.85)';                     // marcas de las 12, 3, 6 y 9
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2;
      C.beginPath(); C.arc(cx + Math.cos(a) * r * .64, cy + Math.sin(a) * r * .64, r * .055, 0, 7); C.fill(); }
    const a1 = -Math.PI / 2 + ph * .9, a2 = -Math.PI / 2 + ph * .075;
    C.strokeStyle = '#FFFFFF'; C.lineCap = 'round';
    C.lineWidth = Math.max(1.6, r * .075);                     // minutero: largo y fino
    C.beginPath(); C.moveTo(cx, cy); C.lineTo(cx + Math.cos(a1) * r * .58, cy + Math.sin(a1) * r * .58); C.stroke();
    C.lineWidth = Math.max(2.4, r * .115);                     // horario: corto y grueso
    C.beginPath(); C.moveTo(cx, cy); C.lineTo(cx + Math.cos(a2) * r * .36, cy + Math.sin(a2) * r * .36); C.stroke();
    C.beginPath(); C.arc(cx, cy, r * .08, 0, 7); C.fillStyle = '#FFFFFF'; C.fill();
  } },
  escudo: { ar: .84, draw(x, y, w, h, c, ink, ph = 0) {
    C.save(); const p = 1 + Math.sin(ph * 1.6) * .025; C.translate(x + w / 2, y + h / 2); C.scale(p, p); C.translate(-x - w / 2, -y - h / 2);
    C.beginPath(); C.moveTo(x + w / 2, y); C.lineTo(x + w, y + h * .20); C.lineTo(x + w, y + h * .55);
    C.quadraticCurveTo(x + w, y + h * .88, x + w / 2, y + h); C.quadraticCurveTo(x, y + h * .88, x, y + h * .55);
    C.lineTo(x, y + h * .20); C.closePath(); C.fillStyle = c; C.fill();
    C.strokeStyle = 'rgba(255,255,255,.90)'; C.lineWidth = Math.max(2, w * .09); C.lineCap = 'round'; C.lineJoin = 'round';
    C.beginPath(); C.moveTo(x + w * .30, y + h * .50); C.lineTo(x + w * .45, y + h * .65); C.lineTo(x + w * .72, y + h * .34); C.stroke();
    C.restore();
  } },
  paraguas: { ar: 1.05, draw(x, y, w, h, c, ink, ph = 0) {
    C.save(); C.translate(x + w / 2, y + h * .5); C.rotate(Math.sin(ph * 1.7) * .05); C.translate(-x - w / 2, -y - h * .5);
    C.beginPath(); C.moveTo(x, y + h * .52); C.quadraticCurveTo(x + w / 2, y - h * .14, x + w, y + h * .52); C.closePath();
    C.fillStyle = c; C.fill();
    C.strokeStyle = c; C.lineWidth = Math.max(2, w * .07); C.lineCap = 'round';
    C.beginPath(); C.moveTo(x + w / 2, y + h * .52); C.lineTo(x + w / 2, y + h * .86);
    C.quadraticCurveTo(x + w / 2, y + h, x + w * .33, y + h); C.stroke();
    C.restore();
  } },
  // FLECHA (rehecha el 1 ene 2027). El zigzag con punta se leía como un garabato: JP, viéndolo en
  // el short del ranking, pidió "una diferente, pero que sí sea flecha. O una gráfica que vaya
  // creciendo". Es las dos cosas: tres barras que suben y una flecha diagonal limpia por encima.
  flecha: { ar: .92, draw(x, y, w, h, c, ink, ph = 0) {
    const bw = w * .19, gap = w * .085, x0 = x + w * .06, suelo = y + h * .94;
    const alt = [.34, .58, .86];                                   // las tres barras, de menor a mayor
    alt.forEach((a, i) => {
      const crece = .82 + .18 * Math.sin(ph * 1.6 + i * .7);       // respiran, no se quedan muertas
      const bh = h * a * crece;
      C.save(); C.globalAlpha *= .34; C.fillStyle = c;
      rr(x0 + i * (bw + gap), suelo - bh, bw, bh, [6, 6, 0, 0]); C.fill(); C.restore();
    });
    // la flecha sube por encima de las barras, de abajo-izquierda a arriba-derecha
    const ax = x + w * .10, ay = suelo - h * .20, bx = x + w * .86, by = y + h * .10;
    C.save(); C.translate(0, Math.sin(ph * 1.9) * h * .035);
    const lw = Math.max(4, w * .12), an = Math.atan2(by - ay, bx - ax);
    const L = w * .26, B = lw * 1.15;                  // largo de la punta y media base
    // EL TRAZO ACABA ANTES DE LA PUNTA, no en su centro. Terminándolo en (bx,by) con lineCap
    // 'round', el semicírculo del remate asomaba por los lados del triángulo y los dos juntos se
    // leían como una campana (JP, 1 ene 2027: "la punta de la flecha es una campana y debería ser
    // un triángulo"). Ahora el remate queda escondido DENTRO del triángulo.
    C.strokeStyle = c; C.lineWidth = lw; C.lineCap = 'round';
    C.beginPath(); C.moveTo(ax, ay);
    C.lineTo(bx - Math.cos(an) * L * .90, by - Math.sin(an) * L * .90); C.stroke();
    C.translate(bx, by); C.rotate(an);                 // triángulo isósceles: punta, base plana
    C.beginPath(); C.moveTo(0, 0); C.lineTo(-L, -B); C.lineTo(-L, B);
    C.closePath(); C.fillStyle = c; C.fill(); C.restore();
  } },
};

// Viñetas VIVAS (JP, 29 nov 2026: "que esos objetos estuvieran vivos: que hubiera una tormenta y que
// un rayo pegara y ahí está el paraguas"). Es la regla del dinamismo de las historias 3D bajada a los
// largos: un objeto cambia de estado POR UNA CAUSA, no solo se dibuja.
const VINETA = {
  // tormenta: llueve de verdad, el rayo cae cada pocos segundos y el paraguas aguanta el golpe
  tormenta(cx, cy, w, t, ink, acento) {
    const h = w * .95, x0 = cx - w / 2, y0 = cy - h / 2;
    const ciclo = 3.6, fase = t % ciclo, rayo = fase < .22 ? Math.pow(1 - fase / .22, 2) : 0;
    C.save();
    rr(x0 + w * .10, y0, w * .80, h * .26, h * .13);              // nube
    C.fillStyle = 'rgba(40,52,66,.55)'; C.fill();
    rr(x0 + w * .26, y0 - h * .07, w * .46, h * .22, h * .11); C.fill();
    if (rayo > 0) {                                                // el rayo
      C.save(); C.globalAlpha *= .35 + .65 * rayo; C.strokeStyle = '#FFD24A'; C.lineWidth = w * .035;
      C.lineJoin = 'round'; C.lineCap = 'round'; C.beginPath();
      C.moveTo(cx + w * .30, y0 + h * .22); C.lineTo(cx + w * .20, y0 + h * .40);
      C.lineTo(cx + w * .30, y0 + h * .40); C.lineTo(cx + w * .16, y0 + h * .62); C.stroke(); C.restore();
    }
    for (let i = 0; i < 22; i++) {                                 // lluvia
      const sx = x0 + ((i * 97) % 100) / 100 * w;
      const sy = y0 + h * .28 + ((t * 230 + i * 61) % (h * .72));
      const dentro = Math.abs(sx - cx) < w * .34 && sy > cy - h * .06;
      if (dentro) continue;                                        // el paraguas la detiene
      C.strokeStyle = 'rgba(120,150,180,.55)'; C.lineWidth = Math.max(1.5, w * .006);
      C.beginPath(); C.moveTo(sx, sy); C.lineTo(sx - w * .012, sy + h * .055); C.stroke();
    }
    const pw = w * .66, ph2 = pw / ICON.paraguas.ar;               // el paraguas, aguantando
    C.save(); C.translate(cx, cy + h * .10); C.rotate(Math.sin(t * 1.9) * .045 + rayo * .07);
    ICON.paraguas.draw(-pw / 2, -ph2 * .34, pw, ph2, acento || B.musgo, ink, t); C.restore();
    C.restore();
  },
  // una curva que no para de subir, con su punto brillante al frente
  curva(cx, cy, w, t, ink, acento) {
    const h = w * .62, x0 = cx - w / 2, y0 = cy - h / 2, N = 46;
    const av = Math.min(1, (t % 5.5) / 3.4);
    C.save(); C.strokeStyle = 'rgba(10,10,10,.10)'; C.lineWidth = 2;
    for (let g = 0; g <= 3; g++) { const yv = y0 + h * g / 3; C.beginPath(); C.moveTo(x0, yv); C.lineTo(x0 + w, yv); C.stroke(); }
    C.strokeStyle = acento || B.musgo; C.lineWidth = Math.max(4, w * .016); C.lineJoin = 'round';
    C.beginPath();
    for (let i = 0; i <= N * av; i++) { const u = i / N, yv = y0 + h - h * Math.pow(u, 1.8);
      i ? C.lineTo(x0 + w * u, yv) : C.moveTo(x0, yv); }
    C.stroke();
    const u = av, yv = y0 + h - h * Math.pow(u, 1.8), pr = Math.max(5, w * .022) * (1 + Math.sin(t * 5) * .18);
    C.beginPath(); C.arc(x0 + w * u, yv, pr, 0, 7); C.fillStyle = acento || B.musgo; C.fill();
    C.restore();
  },
};

// Una columna hecha de la cosa: se apilan unidades del MISMO alto desde la base, recortadas a la
// altura del dato. Como todas las pilas usan la misma unidad, las alturas se siguen comparando.
function pila(nombre, cx, base, uh, alto, col, ink, ph) {
  const ic = ICON[nombre]; if (!ic || alto <= 0) return;
  const w = uh * ic.ar, x = cx - w / 2, hueco = uh * .16;
  C.save(); C.beginPath(); C.rect(x - 3, base - alto, w + 6, alto + 3); C.clip();
  let nu = 0;
  for (let y = base - uh; y > base - alto - uh; y -= uh + hueco) ic.draw(x, y, w, uh, col, ink, (ph || 0) + nu++ * .45);
  C.restore();
}
