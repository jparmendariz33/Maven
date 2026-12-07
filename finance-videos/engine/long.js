/* Motor de VIDEOS LARGOS 16:9 (1920x1080) — Costa Studio Finance, by JP Armendáriz.
 * Mismo lenguaje visual que los shorts (engine.js): paleta Costa, Unbounded / Space Grotesk / Instrument Serif,
 * revelados que "suben", transición de marea, grano, una idea por pantalla.
 * Extra para largos: teleprompter abajo (frase actual + siguiente), barra de avance con capítulos,
 * nombre del capítulo arriba a la derecha y escenas educativas (chapter, bignum, list, compare, line, bars,
 * cascade, donut, metric, quote, formula, timeline, table, news, catalyst, outro). También window.renderThumb().
 */
(() => {
const V = window.VIDEO, W = 1920, H = 1080, FPS = 30;
const B = V.brand.colors;
const F = { d: '"Unbounded", sans-serif', b: '"Space Grotesk", sans-serif', s: '"Instrument Serif", serif' };
const cv = document.getElementById('c'), X = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const LA = mk(), LB = mk();
const D = V.data || {}, PS = D.series || [];
const L = 140, RX = 1780, CW = RX - L;          // márgenes y ancho útil
const TP_Y = 924, TP_H = 124;                    // banda del teleprompter

// ---------------- helpers (idénticos a engine.js) ----------------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const ex = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtD = s => { const p = String(s).split('-'); return p.length === 3 ? (+p[2]) + ' ' + MON[p[1] - 1] + ' ' + p[0].slice(2) : String(s); };
const toneC = t => t === 'down' ? B.terracota : t === 'up' ? B.musgo : t === 'accent' ? B.mostaza : t === 'blue' ? B.azul : t === 'ink' ? B.negro : B.negro;
const fmtNum = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + s; };
const fmtV = (v, s) => (s.prefix || '') + fmtNum(v, s.decimals ?? 0) + (s.suffix || '');

let C;
function font(f, w, s) { C.font = `${w} ${s}px ${f}`; }
function txt(s, x, y, o = {}) {
  C.save(); font(o.f || F.b, o.w || 500, o.s || 40);
  C.textAlign = o.al || 'left'; C.textBaseline = o.bl || 'alphabetic';
  if (o.ls) C.letterSpacing = o.ls + 'px';
  C.globalAlpha *= o.a == null ? 1 : o.a; C.fillStyle = o.c || B.negro; C.fillText(s, x, y); C.restore();
}
function tw(s, f, w, size, ls) { C.save(); font(f, w, size); if (ls) C.letterSpacing = ls + 'px'; const m = C.measureText(s).width; C.restore(); return m; }
function wrap(s, f, w, size, maxW) {
  const words = String(s || '').split(/\s+/).filter(Boolean), lines = []; let cur = '';
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (tw(t, f, w, size) > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function rise(s, x, y, k, o = {}) {
  if (k <= 0 || !s) return; const size = o.s || 40;
  C.save(); C.beginPath(); C.rect(0, y - size * 1.15, W, size * 1.45); C.clip();
  txt(s, x, y + (1 - ex(k)) * size * 1.2, o); C.restore();
}
function riseLines(lines, x, y, lh, t0, t, o = {}, stagger = .09) {
  lines.forEach((l, i) => rise(l, x, y + i * lh, seg(t, t0 + i * stagger, t0 + i * stagger + .6), o));
}
function fit(s, f, w, size, maxW, min = 30) { while (tw(s, f, w, size) > maxW && size > min) size -= 2; return size; }
// como fit, pero para varias líneas: achica hasta que QUEPA en maxLines. Nunca recorta palabras (bug visto el 13 nov 2026).
function fitLines(s, f, w, size, maxW, maxLines = 2, min = 16) {
  let ls = wrap(s, f, w, size, maxW);
  while (ls.length > maxLines && size > min) { size -= 2; ls = wrap(s, f, w, size, maxW); }
  return { lines: ls, size };
}
function rr(x, y, w, h, r) { C.beginPath(); C.roundRect(x, y, w, h, r); }
function scaleAt(x, y, s) { C.translate(x, y); C.scale(s, s); C.translate(-x, -y); }
function kicker(s, x, y, t0, t, col) {
  if (!s) return; const k = seg(t, t0, t0 + .5); if (k <= 0) return;
  C.save(); C.globalAlpha *= k; C.fillStyle = col; C.fillRect(x, y - 9, 40 * ex(k), 3);
  txt(String(s).toUpperCase(), x + 56, y, { f: F.b, w: 500, s: 24, ls: 4, c: col }); C.restore();
}
function cueT(s, name, def) { const v = s[name]; return typeof v === 'number' ? v : s.t0 + def; }
function cueOf(o, def) { return typeof o.cue === 'number' ? o.cue : def; }
function inkOf(s) { return themeOf(s) === 'blue' ? B.arena : B.negro; }
function sub2(s) { return themeOf(s) === 'blue' ? 'rgba(235,230,186,.8)' : '#3a3a3a'; }
// título estándar de escena: kicker + título (+ subtítulo). Devuelve la y donde empieza el contenido.
function header(s, t, def = {}) {
  const ink = inkOf(s); kicker(s.kicker || def.kicker, L, 214, s.t0 + .1, t, ink);
  let y = 214;
  if (s.title) { const size = s.title_size || 62, ls = wrap(s.title, F.d, 800, size, s.title_w || CW); riseLines(ls, L, 300, size * 1.18, s.t0 + .2, t, { f: F.d, w: 800, s: size, c: ink }); y = 300 + (ls.length - 1) * size * 1.18; }
  if (s.subtitle) { y += 56; rise(s.subtitle, L, y, seg(t, s.t0 + .4, s.t0 + 1), { f: F.b, w: 500, s: 36, c: sub2(s) }); }
  return y + 50;
}

// ---------------- grano y logo ----------------
const grain = (() => { const g = document.createElement('canvas'); g.width = 640; g.height = 360;
  const c = g.getContext('2d'), im = c.createImageData(640, 360);
  for (let p = 0; p < im.data.length; p += 4) { const v = rnd(p, 0) * 255; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  c.putImageData(im, 0, 0); return g; })();
const logo = new Image(); logo.src = V.brand.logo_data || '';
const tinted = {};
function logoTint(col) {
  if (!logo.complete || !logo.naturalWidth) return null;
  if (!tinted[col]) { const c = document.createElement('canvas'); c.width = logo.naturalWidth; c.height = logo.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(logo, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); tinted[col] = c; }
  return tinted[col];
}

// ---------------- imágenes reales (fetch_images.py → build_timeline.py las incrusta en V.images) ----------------
const IMG = {}, imgWait = [];
for (const [k, src] of Object.entries(V.images || {})) { const im = new Image(); imgWait.push(new Promise(r => { im.onload = im.onerror = r; })); im.src = src; IMG[k] = im; }
// anfitrión 3D (JP): recortes con fondo transparente (engine3d/render_host.js), chicos y encima de la escena (igual que en los shorts)
const HOSTF = {};
for (const [i, h] of Object.entries(V.host || {})) { HOSTF[i] = []; for (let k = 0; k < h.n; k++) { const im = new Image(); imgWait.push(new Promise(r => { im.onload = im.onerror = r; }));
  im.src = h.dir + String(k).padStart(4, '0') + '.png'; HOSTF[i].push(im); } }
// objetos 3D sueltos (la canasta de ETFs): mismos recortes transparentes que el anfitrión
const PROPF = {};
for (const [i, h] of Object.entries(V.prop || {})) { PROPF[i] = []; for (let k = 0; k < h.n; k++) { const im = new Image(); imgWait.push(new Promise(r => { im.onload = im.onerror = r; }));
  im.src = h.dir + String(k).padStart(4, '0') + '.png'; PROPF[i].push(im); } }
function drawProp(s, t) {
  const i = V.scenes.indexOf(s), fr = PROPF[i], h = (V.prop || {})[i]; if (!s.prop || !fr || !fr.length) return;
  const im = fr[Math.max(0, Math.min(fr.length - 1, Math.floor((t - s.t0) * h.fps + 1e-6)))]; if (!im.complete || !im.naturalWidth) return;
  const o = s.prop, size = o.size || 620, x = o.x ?? (W - size - 70), y = o.y ?? (H - size - 150);
  const k = seg(t, s.t0 + .05, s.t0 + .6);
  C.save(); C.globalAlpha *= Math.min(1, k * 2); C.shadowColor = 'rgba(0,0,0,.34)'; C.shadowBlur = 34; C.shadowOffsetY = 12;
  C.drawImage(im, x, y + (1 - back(k)) * 70, size, size); C.restore();
}
function drawHost(s, t) {
  const i = V.scenes.indexOf(s), fr = HOSTF[i], h = (V.host || {})[i]; if (!s.host || !fr || !fr.length) return;
  const im = fr[Math.max(0, Math.min(fr.length - 1, Math.floor((t - s.t0) * h.fps + 1e-6)))]; if (!im.complete || !im.naturalWidth) return;
  const o = typeof s.host === 'object' ? s.host : {}, size = o.size || 380, pos = o.pos || 'br';
  const x = o.x ?? (pos === 'bl' ? 30 : pos === 'bc' ? (W - size) / 2 : W - size - 30), yb = o.y ?? 885, k = seg(t, s.t0 + .05, s.t0 + .5);
  C.save(); C.globalAlpha *= Math.min(1, k * 2); C.shadowColor = 'rgba(0,0,0,.4)'; C.shadowBlur = 28; C.shadowOffsetY = 8;
  C.drawImage(im, x, yb - size + (1 - back(k)) * 110, size, size); C.restore();
}
window.IMAGES_READY = Promise.all(imgWait);
function img(k) { const im = k && IMG[k]; return im && im.complete && im.naturalWidth ? im : null; }
function cover(im, x, y, w, h, z = 1, fx = .5, fy = .5) {
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  C.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
function contain(im, x, y, w, h) {
  const s = Math.min(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  C.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
const kb = (s, t) => 1.03 + .07 * seg(t, s.t0, s.t1 + .6);
const focus = s => s.focus || [.5, .5];
function credit(s, key, x, y, col, al = 'left', a = .75) {
  const c = s.credit || (V.credits || {})[key]; if (!c) return;
  txt(c, x, y, { f: F.b, w: 500, s: 17, c: col, al, a });
}

// ---------------- fondos y marco ----------------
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
    C.save(); C.translate(x + w / 2, y + h / 2); C.rotate(Math.sin(ph * 1.4) * .035); C.translate(-x - w / 2, -y - h / 2);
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
  flecha: { ar: .70, draw(x, y, w, h, c, ink, ph = 0) {
    C.save(); C.translate(0, Math.sin(ph * 1.9) * h * .035);
    const gx = w * .10, gw2 = w * .80, gy = y + h * .86, gh = h * .62;
    const P = [[0, 0], [.34, .34], [.56, .20], [1, 1]].map(([u, v]) => [x + gx + gw2 * u, gy - gh * v]);
    C.strokeStyle = c; C.lineWidth = Math.max(3, w * .15); C.lineCap = 'round'; C.lineJoin = 'round';
    C.beginPath(); C.moveTo(...P[0]); for (let i = 1; i < P.length; i++) C.lineTo(...P[i]); C.stroke();
    // punta: triángulo isósceles centrado en el último punto y girado hacia la dirección del trazo
    const [ax, ay] = P[2], [bx, by] = P[3], an = Math.atan2(by - ay, bx - ax), L2 = w * .30;
    C.save(); C.translate(bx, by); C.rotate(an);
    C.beginPath(); C.moveTo(L2 * .34, 0); C.lineTo(-L2 * .52, -L2 * .40); C.lineTo(-L2 * .52, L2 * .40);
    C.closePath(); C.fillStyle = c; C.fill(); C.restore();
    C.restore();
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

const THEME = { personal: 'blue', hook: 'blue', statement: 'blue', chapter: 'blue', catalyst: 'blue', outro: 'blue', quote: 'blue' };
const _lt = {};
function logoLight(k, im) {   // ¿el logo es casi del color de la arena? (luminancia media de los píxeles opacos)
  if (!(k in _lt)) { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 48);
    const d = g.getImageData(0, 0, 48, 48).data; let l = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { l += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; n++; }
    _lt[k] = !n || l / n > .72; }
  return _lt[k];
}
// Qué placa necesita un logo para verse (29 nov 2026). `logoLight` solo dice si el logo es claro;
// durante un año lo que se hacía con esa respuesta era ponerlo sobre una tarjeta BLANCA, así que un
// logo blanco (Actinver, Klar, GBM) desaparecía del todo. La placa tiene que CONTRASTAR con el logo,
// no acompañarlo: oscura para un logo claro, blanca para un logo oscuro sobre fondo oscuro, y nada
// cuando el logo ya se ve solo. Devuelve el color de la placa, o null si no hace falta.
// Una BANDERA nunca lleva placa (6 dic 2026). La de Argentina es celeste y blanca, así que
// logoLight() la dio por clara y le puso placa oscura: en pantalla se veía un recuadro negro
// detrás de la bandera, y solo detrás de ésa. Una bandera se resuelve con un filete, no con fondo.
function esBandera(k) { return /(^|\/)flag_/.test(k || ''); }
function logoPlate(k, im, dk) {
  if (esBandera(k)) return null;
  if (!im) return null;
  if (logoLight(k, im)) return dk ? null : '#101820';   // logo claro: sobre fondo oscuro ya se ve
  return dk ? '#FFFFFF' : null;                          // logo oscuro: placa solo si el fondo es oscuro
}
function themeOf(s) { return s.theme || (s.type === 'photo' ? (s.layout === 'split' || s.layout === 'logo' ? 'sand' : 'blue') : THEME[s.type]) || 'sand'; }
function bg(s, t) {
  const th = themeOf(s), lt = t - s.t0;
  C.fillStyle = th === 'blue' ? B.azul : th === 'white' ? B.gris : B.arena; C.fillRect(0, 0, W, H);
  const bi = img(s.bg_image);
  // El velo sobre la foto es del 87% por defecto: la deja como textura. Con `bg_alpha` una escena
  // puede pedir que la foto SE VEA (6 dic 2026), y entonces conserva su color en vez de ir a gris.
  if (bi) { const [fx, fy] = focus(s); const av = s.bg_alpha, verla = av != null;
    C.save(); C.filter = verla ? 'contrast(1.06) saturate(.92)' : 'grayscale(1) contrast(1.15)';
    cover(bi, 0, 0, W, H, kb(s, t), fx, fy); C.restore();
    const a = verla ? av : (th === 'white' ? .88 : th === 'blue' ? .80 : .87);
    C.fillStyle = th === 'blue' ? `rgba(65,115,209,${a})` : th === 'white' ? `rgba(245,245,245,${a})` : `rgba(235,230,186,${a})`;
    C.fillRect(0, 0, W, H);
    if (verla) {                                   // degradado abajo, para que el rótulo no se pierda
      const g = C.createLinearGradient(0, H * .52, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, th === 'blue' ? 'rgba(20,45,100,.55)' : 'rgba(60,55,20,.45)');
      C.fillStyle = g; C.fillRect(0, H * .52, W, H * .48);
    } }
  C.save(); C.strokeStyle = th === 'blue' ? 'rgba(235,230,186,.26)' : 'rgba(65,115,209,.2)'; C.lineWidth = 2;
  for (let k = 0; k < 2; k++) { C.beginPath();
    for (let x = 0; x <= W; x += 14) { const y = 884 + k * 18 + Math.sin(x / 170 + t * .9 + k) * 8; x ? C.lineTo(x, y) : C.moveTo(x, y); }
    C.stroke(); }
  C.restore();
  if (th === 'blue') { C.save(); C.globalAlpha = .08; C.fillStyle = B.arena; C.beginPath(); C.arc(1600, 230 - lt * 3, 250, 0, 7); C.fill(); C.restore(); }
}
function chrome(s, t) {
  const col = inkOf(s), lg = logoTint(col); C.save(); C.globalAlpha = .9;
  if (lg) C.drawImage(lg, 110, 44, 80, 70);
  txt(V.brand.division || 'FINANCE', 205, 80, { f: F.d, w: 800, s: 21, ls: 6, c: col });
  const sb = [V.brand.byline, V.brand.handle].filter(Boolean).join('  ·  ');
  if (sb) txt(sb, 205, 108, { f: F.b, w: 500, s: 19, c: col, a: .7 });
  // capítulo actual arriba a la derecha
  const ch = chapterAt(t);
  if (ch && s.type !== 'chapter' && s.type !== 'hook' && s.type !== 'outro')
    txt(ch.title.toUpperCase(), RX, 86, { f: F.b, w: 500, s: 19, ls: 3, al: 'right', c: col, a: .55 });
  C.restore();
}
function chapterAt(t) { let c = null; for (const ch of (V.chapters || [])) if (t >= ch.t0) c = ch; return c && c.index > 0 ? c : null; }
function progress(t) {
  const y = H - 6, k = cl(t / V.duration);
  X.save(); X.fillStyle = 'rgba(10,10,10,.10)'; X.fillRect(0, y, W, 6);
  X.fillStyle = B.mostaza; X.fillRect(0, y, W * k, 6);
  (V.chapters || []).forEach(ch => { if (ch.t0 > 0) { X.fillStyle = 'rgba(10,10,10,.55)'; X.fillRect(W * ch.t0 / V.duration - 1, y - 4, 3, 10); } });
  X.restore();
}

// ---------------- ESCENAS ----------------
const R = {};

R.hook = (s, t) => {
  const ink = B.arena;
  kicker(s.kicker, L, 250, s.t0 + .1, t, ink);
  const tl = wrap(s.title || '', F.d, 800, s.title_size || 88, s.value != null ? 980 : (s.logos || s.prop ? 880 : CW));
  riseLines(tl, L, 370, (s.title_size || 88) * 1.15, s.t0 + .2, t, { f: F.d, w: 800, s: s.title_size || 88, c: ink });
  if (s.value != null) {
    const tv = cueT(s, 'cue_value', .9), k = eo(seg(t, tv, tv + 1.4)), dec = s.decimals ?? 0;
    const num = typeof s.value === 'number';
    const str = num ? (s.prefix || '') + (s.value < 0 ? '−' : s.signed ? '+' : '') + fmtNum(Math.abs(s.value * k), dec) + (s.unit ?? '') : String(s.value);
    C.save(); C.globalAlpha *= seg(t, tv - .1, tv + .3); scaleAt(RX, 560, .94 + .06 * ex(seg(t, tv, tv + .6)));
    txt(str, RX, 620, { f: F.d, w: 800, s: fit(str, F.d, 800, 250, 720, 120), al: 'right', c: s.tone === 'down' ? '#F3C3B4' : s.tone === 'up' ? '#DDE8B8' : ink });
    C.restore();
    if (s.caption) { const tc = tv + .8; rise(s.caption, RX, 700, seg(t, tc, tc + .6), { f: F.b, w: 500, s: 42, al: 'right', c: ink }); }
  }
  if (s.question) { const tq = cueT(s, 'cue_question', 3); rise(s.question, L, 820, seg(t, tq - .1, tq + .5), { f: F.s, w: 400, s: 118, c: B.mostaza }); }

  // Nube de plataformas a la derecha (JP, 29 nov 2026: "la primera escena tiene que ser la que más
  // impacto visual tenga… no me gustaría que permaneciera tan estática"). Las fichas entran una por
  // una, flotan despacio y nunca quedan quietas: el lado derecho era azul liso.
  const nube = s.logos || [];
  if (nube.length) {
    const CXN = 1400, CYN = 505, RX1 = 275, RY1 = 215;   // a la derecha del título, encima de las banderas
    nube.forEach((lg, i) => {
      const im = img(lg); if (!im) return;
      const a = (i / nube.length) * Math.PI * 2 - .7, anillo = i % 2 ? .62 : 1;
      const t1 = s.t0 + .5 + i * .22, k = seg(t, t1, t1 + .7); if (k <= 0) return;
      const fl = Math.sin((t - s.t0) * .9 + i * 1.7) * 9;                  // flotación lenta, nunca quieta
      const dx = CXN + Math.cos(a) * RX1 * anillo, dy = CYN + Math.sin(a) * RY1 * anillo + fl;
      const sz = (i % 2 ? 96 : 124) * (.6 + .4 * ex(k));
      C.save(); C.globalAlpha *= Math.min(1, k * 1.6);
      // PNG directo sobre el fondo del video, sin ficha (JP, 29 nov 2026: "se tiene que ver el fondo
      // del video, literal"). Una sombra suave los despega del azul sin meter una caja blanca.
      C.shadowColor = 'rgba(0,0,0,.45)'; C.shadowBlur = 26; C.shadowOffsetY = 6;
      contain(im, dx - sz / 2, dy - sz / 2, sz, sz);
      C.restore();
    });
  }
  // banderas abajo a la derecha: dicen "esto es para toda la región" sin que la voz lo explique
  const bs = s.flags || [];
  bs.forEach((fg, i) => {
    const im = img(fg); if (!im) return;
    const t1 = s.t0 + 1.9 + i * .16, k = seg(t, t1, t1 + .5); if (k <= 0) return;
    const w = s.flags_w || 104, x = (s.flags_x ?? L) + i * (w + 16), y = s.flags_y ?? 700;
    C.save(); C.globalAlpha *= k; C.translate(0, (1 - ex(k)) * 14);
    rr(x, y, w, w * .66, 8); C.save(); C.clip(); cover(im, x, y, w, w * .66, 1, .5, .5); C.restore();
    C.strokeStyle = 'rgba(255,255,255,.55)'; C.lineWidth = 2; rr(x, y, w, w * .66, 8); C.stroke();
    C.restore();
  });
};

R.statement = (s, t) => {
  const th = themeOf(s), ink = th === 'blue' ? B.arena : B.negro, em = th === 'blue' ? B.mostaza : B.azul;
  if (s.kicker) kicker(s.kicker, L, 300, s.t0 + .1, t, ink);
  const lgs = (s.logos || []).slice(0, 8);
  const AW = (s.prop || lgs.length) ? 960 : CW;       // la canasta 3D o el bloque de logos se quedan con la derecha
  // Bloque de logos a la derecha (5 dic 2026). Antes solo `hook` y `canasta` sabían dibujar logos,
  // así que un `statement` con "logos" los ignoraba en silencio: la escena de las siete grandes
  // salía sin una sola marca.
  if (lgs.length) {
    const cols = Math.min(3, Math.ceil(lgs.length / 2)), filas = Math.ceil(lgs.length / cols);
    const CE = 150, GAP = 28, BW = cols * CE + (cols - 1) * GAP, BH = filas * CE + (filas - 1) * GAP;
    const bx = RX - BW, by = 520 - BH / 2, dk = themeOf(s) === 'blue';
    lgs.forEach((lg, i) => {
      const im = img(lg); if (!im) return;
      const t1 = s.t0 + .4 + i * .14, k = seg(t, t1, t1 + .6); if (k <= 0) return;
      const cx = bx + (i % cols) * (CE + GAP), cy = by + Math.floor(i / cols) * (CE + GAP);
      const fl = Math.sin((t - s.t0) * .9 + i * 1.7) * 6;          // flotación lenta, nunca quietos
      const pl = logoPlate(lg, im, dk);
      C.save(); C.globalAlpha *= ex(k);
      if (pl) { C.fillStyle = pl; rr(cx - 8, cy - 8 + fl, CE + 16, CE + 16, 18); C.fill(); }
      contain(im, cx, cy + fl, CE, CE);
      C.restore();
    });
  }
  const size = s.size || 86, lines = wrap(s.text, F.d, 600, size, AW), lh = size * 1.22;
  const y0 = 520 - (lines.length - 1) * lh / 2, emw = (s.emphasis || '').toLowerCase().split(/\s+/).filter(Boolean).map(w => w.replace(/[^\p{L}\p{N}%$]/gu, ''));
  lines.forEach((l, i) => {
    const k = seg(t, s.t0 + .15 + i * .12, s.t0 + .75 + i * .12); if (k <= 0) return;
    C.save(); C.beginPath(); C.rect(0, y0 + i * lh - size * 1.2, W, size * 1.5); C.clip();
    let x = L; const y = y0 + i * lh + (1 - ex(k)) * size * 1.2;
    l.split(' ').forEach(wd => { const c = wd.toLowerCase().replace(/[^\p{L}\p{N}%$]/gu, ''), isE = emw.length && emw.includes(c);
      const f = isE ? F.s : F.d, w = isE ? 400 : 600, sz = isE ? size * 1.25 : size;
      txt(wd, x, y, { f, w, s: sz, c: isE ? em : ink }); x += tw(wd + ' ', f, w, sz); });
    C.restore();
  });
  // El sub de statement se dibujaba en UNA línea con rise() y se salía por la derecha; los subs de
  // bignum, formula y catalyst ya usaban wrap(). Mismo arreglo (regla de la maquetación, 23 nov 2026).
  if (s.sub) riseLines(wrap(s.sub, F.b, 500, 42, AW), L, y0 + lines.length * lh + 30, 54, s.t0 + .9, t, { f: F.b, w: 500, s: 42, c: ink, a: .85 });
};

R.chapter = (s, t) => {
  const ink = B.arena, n = String(s.number ?? '');
  C.save(); C.globalAlpha = .13 * seg(t, s.t0 + .1, s.t0 + .9);
  txt(n, RX + 30, 820 + (1 - ex(seg(t, s.t0, s.t0 + 1))) * 80, { f: F.d, w: 800, s: 620, al: 'right', c: ink }); C.restore();
  kicker(s.kicker || ('Capítulo ' + n), L, 360, s.t0 + .1, t, ink);
  const ls = wrap(s.title, F.d, 800, 96, 1300);
  riseLines(ls, L, 490, 112, s.t0 + .25, t, { f: F.d, w: 800, s: 96, c: ink });
  if (s.sub) rise(s.sub, L, 490 + ls.length * 112 + 20, seg(t, s.t0 + .8, s.t0 + 1.4), { f: F.s, w: 400, s: 70, c: B.mostaza });
};

R.bignum = (s, t) => {
  const ink = inkOf(s);
  kicker(s.kicker, L, 230, s.t0 + .1, t, ink);
  const AW = s.vineta ? 980 : CW;                     // ancho útil: la viñeta se queda con la derecha
  if (s.label) riseLines(wrap(s.label, F.b, 500, 50, AW), L, 330, 62, s.t0 + .2, t, { f: F.b, w: 500, s: 50, c: ink });
  const tv = cueT(s, 'cue_value', .7), k = eo(seg(t, tv, tv + 1.2));
  const str = typeof s.value === 'number' ? (s.prefix || '') + (s.signed && s.value > 0 ? '+' : '') + fmtNum(s.value * k, s.decimals ?? 0) + (s.suffix || '') : String(s.value);
  const col = s.tone ? (themeOf(s) === 'blue' && s.tone !== 'accent' ? ink : toneC(s.tone)) : (themeOf(s) === 'blue' ? B.mostaza : B.azul);
  C.save(); C.globalAlpha *= seg(t, tv - .1, tv + .3); scaleAt(L, 600, .95 + .05 * ex(seg(t, tv, tv + .5)));
  txt(str, L, 670, { f: F.d, w: 800, s: fit(str, F.d, 800, 270, AW, 92), c: col }); C.restore();
  if (s.sub) { const ts = Math.max(cueT(s, 'cue_sub', 1.6), tv + .9); riseLines(wrap(s.sub, F.b, 500, 44, AW), L, 770, 56, ts, t, { f: F.b, w: 500, s: 44, c: sub2(s) }); }
  if (s.caption) { const tc = Math.max(cueT(s, 'cue_caption', 1.8), tv + 1); riseLines(wrap(s.caption, F.b, 500, 40, AW), L, 780, 52, tc, t, { f: F.b, w: 500, s: 40, c: sub2(s) }); }
};

R.list = (s, t) => {
  const ink = inkOf(s); let y = header(s, t) + 30;
  const items = s.items || [], n = items.length, cols = n > 4 ? 2 : 1, rows = Math.ceil(n / cols);
  const rh = Math.min(130, (860 - y) / rows), cw = CW / cols;
  // UN solo tamaño para todas las filas (6 dic 2026). fit() se llamaba por item, así que una lista
  // de cinco puntos salía con cinco tamaños de letra distintos y se leía descuidada.
  const anchoDe = o => (o.icon && ICON[o.icon]) ? ((s.icon_x ?? (L + cw - 330)) - 120 - (L + 84)) : (cw - 110);
  const norm = it => (typeof it === 'string' ? { text: it } : it);
  const TS = items.length ? Math.min(...items.map(it => { const o = norm(it); return fit(o.text, F.b, 700, 54, anchoDe(o), 30); })) : 54;
  const TSS = items.length ? Math.min(...items.map(it => { const o = norm(it); return o.sub ? fit(o.sub, F.b, 400, 34, anchoDe(o), 22) : 34; })) : 34;
  items.forEach((it, i) => {
    const o = typeof it === 'string' ? { text: it } : it, tc = cueOf(o, s.t0 + 1 + i * 1.1), k = seg(t, tc, tc + .5); if (k <= 0) return;
    const cx = L + Math.floor(i / rows) * cw, cy = y + (i % rows) * rh;
    C.save(); C.globalAlpha *= k; C.translate((1 - ex(k)) * 40, 0);
    // El círculo era azul de marca y sobre el tema azul desaparecía. Ahora contrasta con el fondo.
    const dkL = themeOf(s) === 'blue';
    C.fillStyle = o.tone ? toneC(o.tone) : (dkL ? B.mostaza : B.azul);
    C.beginPath(); C.arc(cx + 30, cy + 20, 30, 0, 7); C.fill();
    txt(String(o.n ?? i + 1), cx + 30, cy + 32, { f: F.d, w: 800, s: 30, al: 'center', c: dkL ? B.negro : B.arena });
    // Icono vivo del bullet (JP, 29 nov 2026): a la DERECHA y todos alineados en columna. Pegado al
    // texto, cada icono arrancaba en una x distinta segun el largo de la frase y se veia desordenado.
    // Se fija la ALTURA, no el ancho, y se centran en la misma x: asi quedan a plomo aunque sus
    // proporciones sean distintas.
    const hayIc = o.icon && ICON[o.icon];
    const icx = s.icon_x ?? (cx + cw - 330), ICH = s.icon_h || 92;   // columna derecha, sin irse al borde
    if (hayIc) { const ic = ICON[o.icon], ih = ICH, iw2 = ih * ic.ar;
      ic.draw(icx - iw2 / 2, cy + 20 - ih / 2, iw2, ih, o.tone ? toneC(o.tone) : (dkL ? B.azulClaro : B.azul), ink, t - s.t0); }
    const anchoTx = (hayIc ? icx - 120 - (cx + 84) : cw - 110);
    txt(o.text, cx + 84, cy + 36, { f: F.b, w: 700, s: TS, c: ink });
    if (o.sub) txt(o.sub, cx + 84, cy + 82, { f: F.b, w: 400, s: TSS, c: sub2(s), a: seg(t, tc + .3, tc + .8) });
    C.restore();
  });
};

R.compare = (s, t) => {
  const ink = inkOf(s); const y = header(s, t) + 20, cards = s.items || [], n = cards.length || 1, gap = 40;
  const w = (CW - gap * (n - 1)) / n, h = Math.min(430, 870 - y);
  cards.forEach((c, i) => {
    const tc = cueOf(c, s.t0 + 1 + i * 1.2), k = seg(t, tc, tc + .5); if (k <= 0) return;
    const x = L + i * (w + gap);
    C.save(); C.globalAlpha *= k; C.translate(0, (1 - ex(k)) * 40);
    rr(x, y, w, h, 26); C.fillStyle = c.highlight ? B.azul : 'rgba(255,255,255,.42)'; C.fill();
    if (!c.highlight) { C.strokeStyle = B.negro; C.lineWidth = 2; C.stroke(); }
    const fg = c.highlight ? B.arena : B.negro, PAD = 40, IW = w - PAD * 2;
    txt(String(c.label || '').toUpperCase(), x + PAD, y + 62, { f: F.b, w: 500, s: 26, ls: 3, c: fg, a: .8 });

    // El valor se PARTE en líneas, no se encoge hasta ser ilegible ni se sale de la tarjeta: antes
    // iba en una sola línea y "Cetes o cuenta con rendimiento" se salía por la derecha. Y el
    // subtítulo cuelga de donde terminó el valor, nunca de una Y fija. (JP, 29 nov 2026)
    const vs = String(c.value ?? '');
    const vf = fitLines(vs, F.d, 800, 88, IW, 2, 38), vlh = Math.round(vf.size * 1.14);
    let yy = y + 108;
    vf.lines.forEach((l, j) => txt(l, x + PAD, yy + vf.size * .78 + j * vlh, { f: F.d, w: 800, s: vf.size, c: c.highlight ? B.arena : toneC(c.tone) }));
    yy += vf.size * .78 + (vf.lines.length - 1) * vlh + 34;

    // El icono se reserva su columna: si no, la última línea del subtítulo se le mete debajo.
    const icw = c.icon && ICON[c.icon] ? Math.min(150, w * .32) + 24 : 0;
    if (c.sub) {
      const libre = (y + h - 30) - yy;                                   // lo que queda hasta el borde
      const maxL = Math.max(1, Math.floor(libre / 44));
      const cs = fitLines(c.sub, F.b, 500, 34, IW - icw, maxL, 20), slh = Math.round(cs.size * 1.29);
      cs.lines.forEach((l, j) => txt(l, x + PAD, yy + cs.size * .8 + j * slh, { f: F.b, w: 500, s: cs.size, c: fg, a: .85 }));
    }
    // icono vivo de la tarjeta, abajo a la derecha y dentro del borde
    if (icw) { const ic = ICON[c.icon], iw2 = icw - 24, ih = iw2 / ic.ar;
      C.save(); C.globalAlpha *= .9; ic.draw(x + w - PAD - iw2, y + h - 26 - ih, iw2, ih,
        c.highlight ? 'rgba(235,230,186,.55)' : 'rgba(10,10,10,.30)', fg, t - s.t0); C.restore(); }
    C.restore();
  });
};

R.line = (s, t) => {
  const top = header(s, t);
  let series = s.series;
  if (s.use_price) { const pts = (s.sessions ? PS.slice(-s.sessions) : PS).map(p => [p[0], p[1]]); series = [{ name: s.name || D.ticker, points: pts, tone: 'ink' }]; s.prefix = s.prefix ?? '$'; }
  if (!series || !series.length) return;
  const box = { x0: L + 90, x1: RX - (s.legend_right ? 260 : 20), y0: Math.max(top + 30, 420), y1: 820 };
  const all = series.flatMap(sr => sr.points.map(p => p[1]));
  let lo = s.y_min ?? Math.min(...all), hi = s.y_max ?? Math.max(...all); if (s.y_min == null) { const pad = (hi - lo) * .1 || 1; lo = Math.max(lo >= 0 ? 0 : -Infinity, lo - pad); if (s.zero) lo = 0; } hi += (hi - lo) * .08;
  const n = Math.max(...series.map(sr => sr.points.length));
  const px = i => box.x0 + (box.x1 - box.x0) * i / (n - 1), py = v => box.y1 - (v - lo) / (hi - lo) * (box.y1 - box.y0);
  // rejilla
  C.save(); C.strokeStyle = 'rgba(10,10,10,.12)'; C.lineWidth = 2; const step = niceStep((hi - lo) / 4);
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { const y = py(v); C.beginPath(); C.moveTo(box.x0, y); C.lineTo(box.x1, y); C.stroke();
    txt(fmtV(v, { ...s, decimals: s.axis_decimals ?? (step < 1 ? 1 : 0) }), box.x0 - 16, y + 7, { f: F.b, w: 500, s: 22, al: 'right', c: 'rgba(10,10,10,.5)' }); }
  C.restore();
  const p0 = series[0].points, xl = s.x_labels || [0, Math.floor((n - 1) / 2), n - 1];
  xl.forEach(i => p0[i] && txt(s.x_fmt === 'raw' ? String(p0[i][0]) : fmtD(p0[i][0]), px(i), box.y1 + 38, { f: F.b, w: 500, s: 22, al: 'center', c: '#4a4a4a' }));
  const t0 = cueT(s, 'cue_draw', .6), t1 = Math.min(s.t1 - .6, typeof s.cue_end === 'number' ? s.cue_end : t0 + Math.max(2.5, (s.t1 - s.t0) * .55));
  series.forEach((sr, si) => {
    const st = typeof sr.cue === 'number' ? sr.cue : t0 + si * .4, p = (n - 1) * eio(seg(t, st, Math.max(st + 1.5, t1)));
    if (t < st) return;
    const vals = sr.points.map(q => q[1]), m = Math.floor(p), fr = p - m, col = toneC(sr.tone || (si ? 'blue' : 'ink'));
    if (si === 0 && series.length === 1) { const g = C.createLinearGradient(0, box.y0, 0, box.y1); g.addColorStop(0, 'rgba(65,115,209,.32)'); g.addColorStop(1, 'rgba(65,115,209,0)');
      C.beginPath(); C.moveTo(px(0), box.y1); for (let i = 0; i <= m; i++) C.lineTo(px(i), py(vals[i]));
      const hx = m < n - 1 ? lerp(px(m), px(m + 1), fr) : px(m), hy = m < n - 1 ? lerp(py(vals[m]), py(vals[m + 1]), fr) : py(vals[m]);
      C.lineTo(hx, hy); C.lineTo(hx, box.y1); C.closePath(); C.fillStyle = g; C.fill(); }
    C.lineCap = 'round'; C.lineJoin = 'round'; C.strokeStyle = col; C.lineWidth = sr.thick || 5; C.beginPath(); C.moveTo(px(0), py(vals[0]));
    for (let i = 1; i <= m; i++) C.lineTo(px(i), py(vals[i]));
    let hx = px(m), hy = py(vals[m]); if (m < n - 1 && m + 1 < vals.length) { hx = lerp(px(m), px(m + 1), fr); hy = lerp(py(vals[m]), py(vals[m + 1]), fr); C.lineTo(hx, hy); }
    C.stroke();
    C.fillStyle = col; C.beginPath(); C.arc(hx, hy, 9, 0, 7); C.fill();
    if (sr.name && series.length > 1) txt(sr.name + (sr.end_label ? '  ' + sr.end_label : ''), hx + 16, hy + 8, { f: F.b, w: 700, s: 26, c: col, a: seg(t, st + .3, st + .8) });
  });
  (s.annotations || []).forEach(a => {
    const sr = series[a.series || 0], i = a.i ?? Math.max(0, sr.points.findIndex(q => String(q[0]) >= String(a.date)));
    const v = sr.points[i][1]; pin(t, px(i), py(v), { ...a, t: cueOf(a, s.t0 + 2) }, a.dir || (v > (hi + lo) / 2 ? 1 : -1), toneC(a.tone), box);
  });
};

// ESCALERA (JP, 6 dic 2026). Su idea, y es de las mejores que ha dado: "imagina una escalera" y que
// la escalera APAREZCA, con una persona subiéndola. Cada escalón entra con su ancla y JP se va subiendo
// de uno en uno, interpolado, así que camina en vez de teletransportarse.
// El renderer ESCRIBE s.host.x / s.host.y antes de que drawScene llame a drawHost, que corre después.
R.escalera = (s, t) => {
  const ink = inkOf(s), top = header(s, t), pasos = (s.pasos || []).slice(0, 6), n = pasos.length;
  if (!n) return;
  const x0 = L, x1 = RX - 40, baseY = 892, topY = Math.max(top + 70, 430);
  const sw = (x1 - x0) / n, sh = (baseY - topY) / n, HUELLA = 18;
  let avance = 0;
  pasos.forEach((p, i) => {
    const tc = cueOf(p, cueT(s, 'cue_pasos', 1) + i * 1.1), k = eo(seg(t, tc, tc + .55));
    avance += k; if (k <= 0) return;
    const px = x0 + i * sw, pyTop = baseY - (i + 1) * sh, alto = (i + 1) * sh;
    C.save(); C.globalAlpha *= Math.min(1, k * 1.4);
    // el escalón crece desde su propia base, así que se construye hacia arriba
    const h = alto * k;
    C.fillStyle = p.tone ? toneC(p.tone) : (i === n - 1 ? B.mostaza : B.azul);
    rr(px + 6, baseY - h, sw - 12, h, 10); C.fill();
    C.fillStyle = themeOf(s) === 'blue' ? 'rgba(235,230,186,.22)' : 'rgba(255,255,255,.34)';
    rr(px + 6, baseY - h, sw - 12, Math.min(HUELLA, h), 6); C.fill();       // la huella, que da relieve
    const lt = fitLines(p.label || '', F.d, 800, 34, sw - 34, 2, 22);
    lt.lines.forEach((l, j) => txt(l, px + sw / 2, pyTop - 54 + j * Math.round(lt.size * 1.16),
      { f: F.d, w: 800, s: lt.size, al: 'center', c: ink, a: seg(t, tc + .2, tc + .6) }));
    if (p.value) txt(p.value, px + sw / 2, pyTop + 44, { f: F.d, w: 800, s: 30, al: 'center',
      c: themeOf(s) === 'blue' ? B.negro : B.arena, a: seg(t, tc + .35, tc + .75) });
    C.restore();
  });
  // JP sube: posición interpolada sobre el escalón que va apareciendo
  if (s.host) {
    const o = typeof s.host === 'object' ? s.host : (s.host = {});
    const pr = Math.max(0, Math.min(n - 1, avance - 1)), size = o.size || 300;
    o.x = x0 + pr * sw + sw / 2 - size / 2;
    o.y = baseY - (Math.floor(pr) + 1) * sh - (pr % 1) * sh + 10;
    o.size = size;
  }
};

R.bars = (s, t) => {
  const ink = inkOf(s); const top = header(s, t);
  let items = s.items;
  if (!items && (s.quarters || D.quarterly)) { const Q = (s.quarters || D.quarterly).slice(-(s.count || 6));
    items = Q.map(q => { const d = new Date(q.period + 'T00:00:00Z'); return { label: `T${Math.floor(d.getUTCMonth() / 3) + 1} '${String(d.getUTCFullYear()).slice(2)}`, value: q.revenue / 1e9, value2: q.net_income / 1e9 }; });
    s.legend = s.legend || ['Ingresos', 'Utilidad neta']; s.prefix = s.prefix ?? '$'; s.suffix = s.suffix ?? ' B'; }
  if (!items) return;
  const pair = items.some(i => i.value2 != null), stack = !!s.stack;
  const maxv = Math.max(...items.map(i => stack ? (i.value || 0) + (i.value2 || 0) : Math.max(i.value || 0, i.value2 || 0)));
  const x0 = L + 40, x1 = RX - 40, base = 820, topY = Math.max(top + 70, 450), gw = (x1 - x0) / items.length, bw = Math.min(110, gw * (pair && !stack ? .3 : .5));
  if (s.legend) [[B.azul, s.legend[0]], [stack ? B.mostaza : B.negro, s.legend[1]]].forEach(([c, l], i) => { if (!l) return; const k = seg(t, s.t0 + .6 + i * .3, s.t0 + 1 + i * .3);
    C.save(); C.globalAlpha *= k; C.fillStyle = c; rr(RX - 520 + i * 270, 196, 28, 28, 7); C.fill(); txt(l, RX - 480 + i * 270, 220, { f: F.b, w: 700, s: 28, c: ink }); C.restore(); });
  // Ejes (JP, 29 nov 2026). Antes solo habia una linea base suelta; sin eje, una columna pictorica
  // flota en el aire. El eje Y va tenue y con marcas, para que la altura se pueda leer.
  const kejes = seg(t, s.t0 + .25, s.t0 + .8);
  C.save(); C.globalAlpha *= kejes;
  if (s.eje_y !== false) {
    const pasos = s.pasos_y || 4;
    for (let g = 1; g <= pasos; g++) {
      const yv = base - (base - topY) * g / pasos;
      C.globalAlpha = kejes * .16; C.fillStyle = ink; C.fillRect(x0 - 20, yv, x1 - x0 + 40, 1);
      C.globalAlpha = kejes * .55;
      txt((s.prefix || '') + fmtNum(maxv * g / pasos, s.decimals_y ?? 0) + (s.suffix || ''),
        x0 - 34, yv + 10, { f: F.b, w: 600, s: 24, al: 'right', c: ink });
    }
    C.globalAlpha = kejes * .45; C.fillStyle = ink; C.fillRect(x0 - 22, topY, 2, base - topY);
  }
  C.globalAlpha = kejes; C.fillStyle = ink; C.fillRect(x0 - 22, base, x1 - x0 + 42, 3);
  items.forEach((_, i) => { C.globalAlpha = kejes * .6; C.fillRect(x0 + gw * (i + .5) - 1, base, 2, 10); });
  C.restore();
  items.forEach((it, i) => {
    const cx = x0 + gw * (i + .5), tc = cueOf(it, cueT(s, 'cue_bars', .9) + i * (s.stagger ?? .18)), k = eo(seg(t, tc, tc + .7));
    const h1 = (it.value || 0) / maxv * (base - topY) * k, h2 = (it.value2 || 0) / maxv * (base - topY) * k;
    if (it.icon) {                                   // columna pictórica: la barra ES la cosa
      const col = it.color || (it.tone === 'down' ? B.terracota : it.tone === 'up' ? B.musgo : B.azul);
      const uh = Math.min((base - topY) / (s.unidades || 7), gw * .50 / (ICON[it.icon] || { ar: 1 }).ar);
      if (it.pictorial === 'single' || s.pictorial === 'single') {
        const ic = ICON[it.icon], bwp = Math.min(150, gw * .62);
        if (ic) { C.save(); C.beginPath(); C.rect(cx - bwp / 2 - 2, base - h1, bwp + 4, h1 + 2); C.clip();
          ic.draw(cx - bwp / 2, base - Math.max(h1, bwp / ic.ar), bwp, Math.max(h1, bwp / ic.ar), col, ink); C.restore(); }
      } else pila(it.icon, cx, base, uh, h1, col, ink, t - s.t0);
      txt(it.label || '', cx, base + 44, { f: F.b, w: 600, s: 30, al: 'center', c: ink, a: .85 });
      if (it.value != null && k > .9) { C.save(); C.globalAlpha *= seg(k, .9, 1);
        txt((s.prefix || '') + fmtNum(it.value, s.decimals ?? 0) + (s.suffix || ''),
          cx, base - h1 - 26, { f: F.d, w: 800, s: 46, al: 'center', c: ink }); C.restore(); }
      return;
    }
    const c1 = it.tone ? toneC(it.tone) : B.azul;
    if (stack) { C.fillStyle = c1; rr(cx - bw / 2, base - h1, bw, h1, 0); C.fill(); C.fillStyle = B.mostaza; rr(cx - bw / 2, base - h1 - h2, bw, h2, [10, 10, 0, 0]); C.fill();
      if (k > .9) txt(fmtV((it.value || 0) + (it.value2 || 0), s), cx, base - h1 - h2 - 16, { f: F.b, w: 700, s: 26, al: 'center', c: ink }); }
    else if (pair) { C.fillStyle = c1; rr(cx - bw - 5, base - h1, bw, h1, [10, 10, 0, 0]); C.fill(); C.fillStyle = (it.value2 || 0) < 0 ? B.terracota : B.negro; rr(cx + 5, base - Math.abs(h2), bw, Math.abs(h2), [10, 10, 0, 0]); C.fill();
      if (k > .9) { txt(fmtV(it.value, s), cx - bw / 2 - 5, base - h1 - 14, { f: F.b, w: 700, s: 22, al: 'center', c: B.azul }); txt(fmtV(it.value2, s), cx + bw / 2 + 5, base - Math.abs(h2) - 14, { f: F.b, w: 700, s: 22, al: 'center', c: ink }); } }
    else { C.fillStyle = c1; rr(cx - bw / 2, base - h1, bw, h1, [12, 12, 0, 0]); C.fill(); if (k > .9) txt(it.display || fmtV(it.value, s), cx, base - h1 - 16, { f: F.d, w: 600, s: 30, al: 'center', c: it.tone ? c1 : ink }); }
    txt(it.label, cx, base + 42, { f: F.b, w: 500, s: fit(it.label, F.b, 500, 26, gw - 10, 16), al: 'center', c: '#4a4a4a', a: seg(t, s.t0 + .5, s.t0 + 1) });
  });
};

R.cascade = (s, t) => {
  const top = header(s, t), items = s.items || []; if (!items.length) return;
  const maxv = Math.max(...items.map(i => Math.abs(i.value))), x0 = L + 40, x1 = RX - 40, base = 820, topY = Math.max(top + 60, 440);
  const gw = (x1 - x0) / items.length, bw = gw * .58, sc = v => v / maxv * (base - topY);
  let level = 0;
  items.forEach((it, i) => {
    const tc = cueOf(it, cueT(s, 'cue_bars', 1) + i * .9), k = eo(seg(t, tc, tc + .6)), cx = x0 + gw * (i + .5);
    let ya, yb, col;
    if (it.kind === 'total' || i === 0) { level = it.value; ya = base - sc(it.value) * k; yb = base; col = i === 0 ? B.azul : B.musgo; }
    else { const prev = level; level = prev - Math.abs(it.value); ya = base - sc(prev); yb = ya + sc(Math.abs(it.value)) * k; col = B.terracota; }
    if (k <= 0) return;
    C.fillStyle = col; rr(cx - bw / 2, ya, bw, Math.max(2, yb - ya), 8); C.fill();
    if (i < items.length - 1) { C.strokeStyle = 'rgba(10,10,10,.35)'; C.setLineDash([5, 6]); C.lineWidth = 2; const yl = it.kind === 'total' || i === 0 ? ya : yb;
      C.beginPath(); C.moveTo(cx + bw / 2, yl); C.lineTo(cx + gw - bw / 2, yl); C.stroke(); C.setLineDash([]); }
    const negL = !(it.kind === 'total' || i === 0) || it.value < 0;                      // negativo = paréntesis, nunca signo
    const vtx = negL ? '(' + fmtV(Math.abs(it.value), s) + ')' : fmtV(Math.abs(it.value), s), ka = seg(t, tc + .3, tc + .7);
    const b0 = Math.abs(items[0].value), pc = s.percent === false ? null : (it.pct || (b0 ? Math.round(Math.abs(it.value) / b0 * 100) + '%' : null));   // % sin signo
    if (pc) {   // % sobre las ventas (grande) + monto (chico)
      txt(pc, cx, ya - 16, { f: F.d, w: 800, s: fit(pc, F.d, 800, 34, gw - 10, 20), al: 'center', c: col, a: ka });
      txt(vtx, cx, ya - 52, { f: F.b, w: 500, s: fit(vtx, F.b, 500, 22, gw - 10, 14), al: 'center', c: '#4a4a4a', a: ka });
    } else txt(vtx, cx, ya - 16, { f: F.d, w: 600, s: 28, al: 'center', c: col, a: ka });
    const il = fitLines(it.label, F.b, 500, 24, gw - 14, 2, 17);   // dos líneas antes que letra ilegible (13 nov 2026)
    il.lines.forEach((l, j) => txt(l, cx, base + 42 + j * Math.round(il.size * 1.2), { f: F.b, w: 500, s: il.size, al: 'center', c: '#3a3a3a', a: seg(t, tc, tc + .4) }));
  });
};

R.donut = (s, t) => {
  const ink = inkOf(s); const top = header(s, t), sl = s.slices || [], tot = sl.reduce((a, b) => a + b.value, 0) || 1;
  const cx = L + 330, cy = Math.max(top + 230, 600), r = 230, k = eio(seg(t, cueT(s, 'cue_donut', .8), cueT(s, 'cue_donut', .8) + 1.6));
  const pal = [B.azul, B.mostaza, B.musgo, B.terracota, B.negro]; let a0 = -Math.PI / 2;
  sl.forEach((x, i) => { const a1 = a0 + x.value / tot * Math.PI * 2 * k; C.beginPath(); C.arc(cx, cy, r, a0, a1); C.arc(cx, cy, r * .58, a1, a0, true); C.closePath();
    C.fillStyle = x.tone ? toneC(x.tone) : pal[i % pal.length]; C.fill(); a0 = a1 + .0; });
  if (s.center) txt(s.center, cx, cy + 22, { f: F.d, w: 800, s: fit(s.center, F.d, 800, 64, r * 1.05), al: 'center', c: ink, a: seg(t, s.t0 + 1.4, s.t0 + 2) });
  sl.forEach((x, i) => { const tc = cueOf(x, s.t0 + 1 + i * .5), kk = seg(t, tc, tc + .4); if (kk <= 0) return; const RH = 92, y = cy - (sl.length - 1) * RH / 2 + i * RH;   // alto de fila fijo (6 dic 2026): con 2 gajos quedaban a 360 px, un hueco enorme
    C.save(); C.globalAlpha *= kk; C.fillStyle = x.tone ? toneC(x.tone) : pal[i % pal.length]; rr(L + 720, y - 30, 36, 36, 9); C.fill();
    txt(x.label, L + 780, y, { f: F.b, w: 700, s: 40, c: ink }); txt(x.display || (Math.round(x.value / tot * 100) + '%'), RX, y, { f: F.d, w: 800, s: 44, al: 'right', c: ink });
    C.restore(); });
};

R.metric = (s, t) => {
  kicker(s.kicker || 'Métrica', L, 214, s.t0 + .1, t, B.negro);
  rise(s.label, L, 360, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(s.label, F.d, 800, 110, 760) });
  if (s.fullname) rise(s.fullname, L, 420, seg(t, s.t0 + .35, s.t0 + .9), { f: F.b, w: 500, s: 36, c: '#3a3a3a' });
  const tv = cueT(s, 'cue_value', .7), k = eo(seg(t, tv, tv + 1.1));
  // Sin `value` NO se dibuja número (6 dic 2026). Antes caía a 0 y pintaba un "0.0" gigante sin
  // sentido en una lámina que solo llevaba texto: me pasó dos veces, así que se corrige aquí y no
  // escena por escena.
  if (s.value != null) txt((s.prefix || '') + fmtNum(s.value * k, s.decimals ?? 1) + (s.suffix || ''), L, 640, { f: F.d, w: 800, s: 190, c: B.azul, a: seg(t, tv - .1, tv + .25) });
  if (s.explain) { const te = cueT(s, 'cue_explain', 1.6); riseLines(wrap(s.explain, F.b, 500, 42, 760), L, 730, 54, te, t, { f: F.b, w: 500, s: 42 }); }
  const sc = s.scale; if (!sc) return;
  const gx0 = 1020, gx1 = RX - 20, gy = 560, X_ = v => gx0 + (gx1 - gx0) * cl((v - sc.min) / (sc.max - sc.min));
  const tg = cueT(s, 'cue_gauge', 2.2), kg = seg(t, tg, tg + .6); if (kg <= 0) return;
  C.save(); C.globalAlpha *= kg;
  (sc.bands || []).forEach((b, i) => { const xa = X_(b[0]), xb = X_(b[1]); C.fillStyle = b[3] ? toneC(b[3]) : [B.musgo, B.mostaza, B.terracota][i % 3];
    rr(xa + 3, gy - 10, (xb - xa - 6) * ex(kg), 20, 10); C.fill(); txt(b[2], (xa + xb) / 2, gy + 62, { f: F.b, w: 700, s: 28, al: 'center', c: '#3a3a3a' }); });
  if (sc.ref) { const xr = X_(sc.ref.value); C.fillStyle = B.negro; C.fillRect(xr - 1.5, gy - 34, 3, 68); txt(sc.ref.label, xr, gy - 50, { f: F.b, w: 500, s: 24, al: 'center', c: '#3a3a3a' }); }
  const tm = tg + .5, km = eio(seg(t, tm, tm + 1.3)), xm = lerp(gx0, X_(s.value), km);
  C.fillStyle = B.negro; C.beginPath(); C.moveTo(xm, gy - 22); C.lineTo(xm - 18, gy - 52); C.lineTo(xm + 18, gy - 52); C.closePath(); C.fill();
  C.fillStyle = B.arena; C.strokeStyle = B.negro; C.lineWidth = 5; C.beginPath(); C.arc(xm, gy, 20, 0, 7); C.fill(); C.stroke();
  if (s.verdict && km > .98) rise(s.verdict, gx0, 740, seg(t, tm + 1.3, tm + 1.8), { f: F.s, w: 400, s: 70, c: toneC(s.verdict_tone || 'blue') });
  C.restore();
};

R.quote = (s, t) => {
  const ink = B.arena, size = s.size || 70, ls = wrap('“' + s.text + '”', F.s, 400, size, 1500), lh = size * 1.15;
  const y0 = 470 - (ls.length - 1) * lh / 2;
  riseLines(ls, 960, y0, lh, s.t0 + .2, t, { f: F.s, w: 400, s: size, al: 'center', c: ink }, .12);
  const ta = s.t0 + .6 + ls.length * .12;
  if (s.author) rise('— ' + s.author, 960, y0 + ls.length * lh + 30, seg(t, ta, ta + .6), { f: F.d, w: 600, s: 34, al: 'center', c: B.mostaza });
  if (s.source) rise(s.source, 960, y0 + ls.length * lh + 80, seg(t, ta + .2, ta + .8), { f: F.b, w: 500, s: 28, al: 'center', c: ink, a: .75 });
};

R.formula = (s, t) => {
  const ink = inkOf(s); kicker(s.kicker, L, 260, s.t0 + .1, t, ink);
  const parts = (s.parts || []).map(p => typeof p === 'string' ? { t: p } : p), size = s.size || 120;
  const sizes = parts.map(p => (p.op ? .7 : 1) * size), wsum = parts.reduce((a, p, i) => a + tw(p.t, F.d, 800, sizes[i]), 0) + 40 * (parts.length - 1);
  const k0 = Math.min(1, (CW) / wsum); let x = 960 - wsum * k0 / 2;
  let prevT = s.t0 + .4;
  parts.forEach((p, i) => { const tc = p.op ? prevT + .25 : cueOf(p, s.t0 + .4 + i * .45); prevT = tc; const k = seg(t, tc, tc + .45), sz = sizes[i] * k0, w = tw(p.t, F.d, 800, sz);
    const col = p.tone ? toneC(p.tone) : p.op ? (themeOf(s) === 'blue' ? 'rgba(235,230,186,.6)' : '#7a7a7a') : i === parts.length - 1 ? (themeOf(s) === 'blue' ? B.mostaza : B.azul) : ink;
    rise(p.t, x, 540, k, { f: F.d, w: 800, s: sz, c: col }); x += w + 40 * k0; });
  if (s.sub) { const ts = cueT(s, 'cue_sub', .6 + parts.length * .45); riseLines(wrap(s.sub, F.b, 500, 44, CW), 960, 680, 56, ts, t, { f: F.b, w: 500, s: 44, al: 'center', c: sub2(s) }); }
};

R.timeline = (s, t) => {
  const ink = inkOf(s); header(s, t); const ev = s.events || [], n = ev.length, y = 610, x0 = L + 60, x1 = RX - 60;
  const kl = seg(t, s.t0 + .5, s.t0 + 1.4); C.fillStyle = ink; C.fillRect(x0, y - 2, (x1 - x0) * eio(kl), 4);
  ev.forEach((e, i) => { const x = n > 1 ? x0 + (x1 - x0) * i / (n - 1) : (x0 + x1) / 2, tc = cueOf(e, s.t0 + 1 + i * 1.2), k = seg(t, tc, tc + .5); if (k <= 0) return;
    const up = i % 2 === 0, col = toneC(e.tone || 'blue'), al = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center', tx = x + (al === 'left' ? -20 : al === 'right' ? 20 : 0);
    C.save(); C.globalAlpha *= k; C.fillStyle = B.arena; C.strokeStyle = col; C.lineWidth = 5; C.beginPath(); C.arc(x, y, 16 * back(k), 0, 7); C.fill(); C.stroke();
    txt(e.date, tx, up ? y - 110 : y + 80, { f: F.d, w: 800, s: 34, al, c: col });
    const el = fitLines(e.label, F.b, 700, 30, 360, 2, 20);
    el.lines.forEach((l, j) => txt(l, tx, (up ? y - 70 : y + 120) + j * Math.round(el.size * 1.2), { f: F.b, w: 700, s: el.size, al, c: ink }));
    if (e.sub) txt(e.sub, tx, up ? y - 146 : y + 196, { f: F.b, w: 400, s: 24, al, c: sub2(s) });
    C.restore(); });
};

R.table = (s, t) => {
  const ink = inkOf(s); const top = header(s, t) + 10, hd = s.headers || [], rows = s.rows || [], nc = Math.max(hd.length, ...rows.map(r => r.length));
  const cw = CW / nc, rh = Math.min(84, (870 - top - 70) / Math.max(1, rows.length));
  const kh = seg(t, s.t0 + .5, s.t0 + 1);
  hd.forEach((h, j) => txt(String(h).toUpperCase(), L + j * cw + (j ? cw - 20 : 0), top + 30, { f: F.b, w: 500, s: 24, ls: 3, al: j ? 'right' : 'left', c: ink, a: kh * .7 }));
  C.fillStyle = ink; C.fillRect(L, top + 52, CW * ex(kh), 2);
  rows.forEach((r, i) => { const tc = (s.row_cues && typeof s.row_cues[i] === 'number') ? s.row_cues[i] : s.t0 + 1 + i * .5, k = seg(t, tc, tc + .4); if (k <= 0) return;
    const y = top + 52 + rh * (i + 1) - rh * .32, hl = s.highlight === i;
    C.save(); C.globalAlpha *= k; if (hl) { rr(L - 16, y - rh * .72, CW + 32, rh * .95, 14); C.fillStyle = 'rgba(199,163,23,.25)'; C.fill(); }
    r.forEach((c, j) => txt(String(c), L + j * cw + (j ? cw - 20 : 0), y, { f: j ? F.d : F.b, w: j ? 600 : 700, s: j ? 34 : 34, al: j ? 'right' : 'left', c: ink }));
    C.restore(); });
};


// Filas con LOGO + cifra + condición (29 nov 2026). Lo que `table` no puede: una marca identificada
// por su logo, su número grande a la derecha y la letra chica debajo del nombre. Si una fila no trae
// logo, se dibuja una placa con sus iniciales, para que la columna nunca quede coja.
R.rows = (s, t) => {
  const ink = inkOf(s), dk = themeOf(s) === 'blue';
  const top = header(s, t) + 16;
  const rows = s.rows || []; if (!rows.length) return;
  const BOT = s.source ? 856 : 892;
  const rh = Math.min(s.row_h || 132, (BOT - top) / rows.length);
  // Un logotipo de palabra (Mercado Pago, Bitso, cetesdirecto) metido en una caja CUADRADA sale
  // diminuto: 'contain' respeta la proporción, así que 4:1 en 84 px de alto mide 84 de ancho y 20 de
  // alto. El hueco es ancho y la altura es la que manda. (29 nov 2026)
  const LOGO = Math.min(76, rh - 34), LOGOW = s.logo_w || 180, PAD = 22;
  const nameX = L + LOGOW + 34;
  rows.forEach((r, i) => {
    const tc = cueOf(r, cueT(s, 'cue_rows', .9) + i * (s.stagger ?? .55));
    const k = seg(t, tc, tc + .45); if (k <= 0) return;
    const y = top + rh * i, cy = y + rh / 2;
    C.save(); C.globalAlpha *= k;
    C.save(); C.translate(0, (1 - ex(k)) * 18);

    if (r.highlight) { rr(L - 18, y + 6, CW + 36, rh - 12, 16); C.fillStyle = dk ? 'rgba(235,230,186,.12)' : 'rgba(199,163,23,.20)'; C.fill(); }

    // logo, o placa con iniciales
    const im = img(r.logo);
    if (im && r.foto) {                     // retrato: recorte circular, no un logo dentro de una caja
      const d2 = LOGO + 8, ccx = L + LOGOW / 2, ccy = cy;
      C.save(); C.beginPath(); C.arc(ccx, ccy, d2 / 2, 0, 7); C.clip();
      cover(im, ccx - d2 / 2, ccy - d2 / 2, d2, d2, 1, r.focus ? r.focus[0] : .5, r.focus ? r.focus[1] : .38);
      C.restore();
      C.beginPath(); C.arc(ccx, ccy, d2 / 2, 0, 7); C.strokeStyle = dk ? 'rgba(235,230,186,.45)' : 'rgba(10,10,10,.22)';
      C.lineWidth = 3; C.stroke();
    } else if (im) {
      const plate = r.logo_card ? '#FFFFFF' : logoPlate(r.logo, im, dk);
      if (plate) { rr(L - 8, cy - LOGO / 2 - 10, LOGOW + 16, LOGO + 20, 14); C.fillStyle = plate; C.fill(); }
      contain(im, L, cy - LOGO / 2, LOGOW, LOGO);
      if (esBandera(r.logo)) {                       // filete, para que una bandera clara no se funda con el fondo
        const es = Math.min(LOGOW / im.naturalWidth, LOGO / im.naturalHeight);
        const fw = im.naturalWidth * es, fh = im.naturalHeight * es;
        C.strokeStyle = dk ? 'rgba(235,230,186,.45)' : 'rgba(10,10,10,.28)'; C.lineWidth = 2;
        C.strokeRect(L + (LOGOW - fw) / 2, cy - fh / 2, fw, fh);
      }
    } else {
      // Sin logo: placa con la etiqueta. Si no se declara `badge`, NO se inventa una con las dos
      // primeras letras del nombre: junto a 'SMH' una placa que dice 'SM' se lee como un error.
      if (r.badge) { rr(L + (LOGOW - LOGO) / 2, cy - LOGO / 2, LOGO, LOGO, 18);
        C.fillStyle = dk ? 'rgba(235,230,186,.16)' : 'rgba(10,10,10,.08)'; C.fill();
        txt(String(r.badge).toUpperCase(), L + LOGOW / 2, cy + 12, { f: F.d, w: 800, s: fit(String(r.badge), F.d, 800, 34, LOGO - 16, 18), al: 'center', c: ink, a: .8 }); }
    }

    // el valor manda el ancho que le queda al nombre
    let vw = 0, vs = 0, str = '';
    if (r.value != null) {
      const num = typeof r.value === 'number';
      str = num ? (s.prefix || '') + (r.value < 0 ? '(' : '') + fmtNum(Math.abs(r.value), s.decimals ?? (Math.abs(r.value) < 10 && !Number.isInteger(r.value) ? 2 : 0)) + (r.value < 0 ? ')' : '') + (s.suffix || '') : String(r.value);
      vs = fit(str, F.d, 800, s.value_size || 62, 560, 32);
      vw = tw(str, F.d, 800, vs) + 40;
    }
    const maxName = CW - LOGOW - 34 - vw - PAD;
    const ns = fit(r.name || '', F.d, 700, s.name_size || 46, maxName, 26);
    const haySub = !!(r.sub || '').trim();
    // el subtítulo se PARTE, no se encoge (regla de la maquetación): a 30 px en dos líneas se lee;
    // encogido a 18 px en una sola, no. Y el nombre sube cuando el subtítulo ocupa dos líneas.
    const sl = haySub ? wrap(r.sub, F.b, 500, 30, maxName).slice(0, 2) : [];
    txt(r.name || '', nameX, haySub ? cy - 4 - (sl.length - 1) * 16 : cy + ns * .34, { f: F.d, w: 700, s: ns, c: ink });
    sl.forEach((ln, j) => txt(ln, nameX, cy + 30 - (sl.length - 1) * 16 + j * 32, { f: F.b, w: 500, s: 30, c: ink, a: .72 }));
    if (str) {
      const col = r.tone === 'down' ? B.terracota : r.tone === 'up' ? (dk ? '#DDE8B8' : B.musgo) : r.tone === 'flat' ? (dk ? B.azulClaro : B.azul) : ink;
      txt(str, RX, cy + vs * .34, { f: F.d, w: 800, s: vs, al: 'right', c: col });
    }
    C.restore();
    // regla separadora, menos en la última
    if (i < rows.length - 1) { C.globalAlpha *= .18; C.fillStyle = ink; C.fillRect(L, y + rh - 1, CW, 1); }
    C.restore();
  });
};


// La canasta del ETF (JP, 29 nov 2026): "una canasta en la que metes el logo de Tesla y luego el de
// Google". Los logos CAEN dentro, uno por uno, y la pared delantera se dibuja encima de ellos, que es
// lo que hace que se lean como adentro y no como pegados delante.
R.canasta = (s, t) => {
  const ink = inkOf(s), dk = themeOf(s) === 'blue';
  const logos = (s.logos || []).slice(0, 8);
  kicker(s.kicker, L, 250, s.t0 + .1, t, ink);          // la cabecera NO: el título lo pongo yo, a la izquierda

  const CXB = 1340, RIM = 600, BOT = 900;               // la canasta, a la derecha
  const WT = 480, WB = 340, H2 = BOT - RIM;
  const cuerpo = dk ? '#1B2A42' : '#9C7F45';            // mimbre con cuerpo: sobre arena, un tostado claro no se ve
  const mimbre = dk ? 'rgba(235,230,186,.30)' : 'rgba(60,44,18,.34)';

  const ka = seg(t, s.t0 + .2, s.t0 + .9);
  if (ka > 0) { C.save(); C.globalAlpha *= ka; C.strokeStyle = cuerpo; C.lineWidth = 18; C.lineCap = 'round';
    C.beginPath(); C.arc(CXB, RIM, WT * .40, Math.PI * 1.06, Math.PI * 1.94); C.stroke(); C.restore(); }

  // Los logos descansan ASOMANDO por encima del borde: la pared delantera se dibuja después y les tapa
  // solo la parte de abajo. Si se quedan por debajo del borde, la pared opaca los esconde enteros.
  const filas = logos.length > 3 ? 2 : 1, porFila = Math.ceil(logos.length / filas), LS = 112;
  logos.forEach((lg, i) => {
    const im = img(lg); if (!im) return;
    const fila = Math.floor(i / porFila), col = i % porFila;
    const nf = Math.min(porFila, logos.length - fila * porFila);
    const ancho = WT - 40, paso = ancho / nf;
    const dx = CXB - ancho / 2 + paso * (col + .5) + (fila ? paso / 2 * (nf === porFila ? 0 : 1) : 0);
    const dy = RIM - 34 - fila * 100;                   // AMBAS filas asoman: a RIM+18 la de abajo quedaba tapada entera
    const t1 = cueT(s, 'cue_logos', 1.1) + i * .34, k = seg(t, t1, t1 + .62);
    if (k <= 0) return;
    const caida = 1 - Math.pow(1 - k, 2.4);
    const reb = k > .86 ? Math.sin((k - .86) / .14 * Math.PI) * 10 : 0;
    const y = -160 + (dy + 160) * caida + reb;
    C.save(); C.globalAlpha *= Math.min(1, k * 3);
    const plate = logoPlate(lg, im, dk);
    // Ficha SOLO si el logo la necesita (JP, 29 nov 2026): "todos los iconos tienen el fondo blanco,
    // se ve muy mal". Un logo a color sobre el mimbre se lee solo; la ficha era un parche mío.
    if (plate) { rr(dx - LS / 2 - 10, y - LS / 2 - 10, LS + 20, LS + 20, 18); C.fillStyle = plate; C.fill(); }
    contain(im, dx - LS / 2, y - LS / 2, LS, LS);
    C.restore();
  });

  // pared delantera: tapa la mitad de abajo de la fila 0 y mete los logos en la canasta
  const kb = ex(seg(t, s.t0 + .25, s.t0 + 1));
  C.save(); C.globalAlpha *= kb;
  C.beginPath(); C.moveTo(CXB - WT / 2, RIM); C.lineTo(CXB + WT / 2, RIM);
  C.lineTo(CXB + WB / 2, BOT); C.lineTo(CXB - WB / 2, BOT); C.closePath();
  C.fillStyle = cuerpo; C.fill();
  C.save(); C.clip();
  C.strokeStyle = mimbre; C.lineWidth = 3;
  for (let i = -7; i <= 7; i++) C.beginPath(), C.moveTo(CXB + (WT / 2) * (i / 7), RIM), C.lineTo(CXB + (WB / 2) * (i / 7), BOT), C.stroke();
  for (let j = 1; j < 6; j++) { const y = RIM + H2 * j / 6, ww = WT + (WB - WT) * (j / 6);
    C.beginPath(); C.moveTo(CXB - ww / 2, y); C.lineTo(CXB + ww / 2, y); C.stroke(); }
  C.restore();
  rr(CXB - WT / 2 - 16, RIM - 20, WT + 32, 40, 20); C.fillStyle = cuerpo; C.fill();
  C.restore();

  const size = s.size || 78, tl = wrap(s.title || '', F.d, 800, size, 820);
  riseLines(tl, L, 470, size * 1.16, cueT(s, 'cue_title', .3), t, { f: F.d, w: 800, s: size, c: ink });
  if (s.caption) riseLines(wrap(s.caption, F.b, 500, 40, 800), L, 470 + tl.length * size * 1.16 + 50, 54,
    cueT(s, 'cue_caption', 1), t, { f: F.b, w: 500, s: 40, c: ink, a: .8 });
};

// Pantalla de app redibujada (JP, 29 nov 2026: "esas pantallas de las apps hay que redibujarlas,
// pero hay que hacerlo mas dinamico"). NO es una captura: se dibuja entera con cifras inventadas, sin
// nombre, sin CLABE y sin saldos reales. Y se mueve: el saldo cuenta hacia arriba, la curva se traza
// y los movimientos entran uno por uno.
R.app = (s, t) => {
  const ink = inkOf(s), dk = themeOf(s) === 'blue';
  kicker(s.kicker, L, 250, s.t0 + .1, t, ink);

  const PW = s.phone_w || 430, PH = Math.round(PW * 2.03), PX = s.phone_x ?? 1210, PY = s.phone_y ?? 130;
  const k0 = ex(seg(t, s.t0 + .15, s.t0 + .95));
  const marca = s.color || '#1B6B4A', tinta = '#13202B';
  C.save(); C.globalAlpha *= Math.min(1, k0 * 1.5); C.translate(0, (1 - k0) * 50);

  C.shadowColor = 'rgba(0,0,0,.35)'; C.shadowBlur = 40; C.shadowOffsetY = 18;
  rr(PX, PY, PW, PH, 46); C.fillStyle = '#0D1319'; C.fill();                 // carcasa
  C.shadowColor = 'transparent';
  rr(PX + 11, PY + 11, PW - 22, PH - 22, 36); C.fillStyle = '#F6F7F4'; C.fill();   // lienzo
  C.save(); rr(PX + 11, PY + 11, PW - 22, PH - 22, 36); C.clip();
  const ix = PX + 11, iy = PY + 11, iw = PW - 22;

  rr(ix + iw / 2 - 52, iy + 14, 104, 22, 11); C.fillStyle = '#0D1319'; C.fill();   // muesca
  txt('9:41', ix + 26, iy + 32, { f: F.b, w: 700, s: 19, c: tinta, a: .85 });
  C.fillStyle = tinta; C.globalAlpha *= .85;
  for (let i = 0; i < 4; i++) C.fillRect(ix + iw - 74 + i * 9, iy + 26 - i * 2, 6, 8 + i * 2);
  rr(ix + iw - 34, iy + 18, 24, 12, 3); C.fill(); C.globalAlpha /= .85;

  C.fillStyle = marca; C.fillRect(ix, iy + 46, iw, 112);                      // cabecera de la app
  const lg = img(s.logo);
  // Ficha clara bajo el logo de la cabecera: el de cetesdirecto lleva "cetes" en azul oscuro y sobre
  // el verde de la app desaparecía la mitad de la palabra. (29 nov 2026)
  if (lg) { C.save(); C.globalAlpha *= .97;
    if (s.logo_card !== false) { rr(ix + 16, iy + 56, 166, 52, 12); C.fillStyle = '#FFFFFF'; C.fill(); }
    contain(lg, ix + 24, iy + 62, 150, 40); C.restore(); }
  else txt(s.app || '', ix + 22, iy + 92, { f: F.d, w: 800, s: 26, c: '#FFFFFF' });
  txt(s.cuenta || 'Mi inversión', ix + 22, iy + 136, { f: F.b, w: 600, s: 20, c: '#FFFFFF', a: .80 });

  // el saldo CUENTA hacia arriba: es lo que hace que la pantalla se sienta viva
  const tv = cueT(s, 'cue_saldo', 1.2), kv = eo(seg(t, tv, tv + 1.6));
  const saldo = (s.saldo ?? 12480) * kv;
  txt(s.saldo_label || 'Saldo', ix + 22, iy + 200, { f: F.b, w: 600, s: 20, c: tinta, a: .55 });
  txt('$' + fmtNum(saldo, 2), ix + 22, iy + 250, { f: F.d, w: 800, s: fit('$' + fmtNum(s.saldo ?? 0, 2), F.d, 800, 46, iw - 44, 26), c: tinta });

  if (s.tasa != null) {                                                        // la ficha de la tasa
    const kt = seg(t, tv + .5, tv + 1.1);
    C.save(); C.globalAlpha *= kt;
    // La píldora se mide DEL TEXTO (6 dic 2026). Tenía 176 px fijos y "51.34% anual" medía más:
    // el número se salía del subrayado. Nada de anchos fijos cuando el contenido varía.
    const et = fmtNum(s.tasa, s.tasa_dec ?? 2) + '% anual', ef = { f: F.d, w: 800, s: 22 };
    const ew = Math.min(iw - 44, tw(et, ef) + 36);
    rr(ix + 22, iy + 272, ew, 44, 22); C.fillStyle = 'rgba(27,107,74,.13)'; C.fill();
    txt(et, ix + 22 + 18, iy + 301, { ...ef, c: marca });
    C.restore();
  }

  const gx = ix + 22, gy = iy + 340, gw = iw - 44, gh = 150;                   // la curva se traza
  rr(gx, gy, gw, gh, 18); C.fillStyle = 'rgba(19,32,43,.05)'; C.fill();
  const kg = seg(t, tv + .7, tv + 2.2), N = 44;
  C.beginPath();
  for (let i = 0; i <= N * kg; i++) { const u = i / N, yv = gy + gh - 16 - (gh - 34) * Math.pow(u, 1.7);
    i ? C.lineTo(gx + 16 + (gw - 32) * u, yv) : C.moveTo(gx + 16, yv); }
  C.strokeStyle = marca; C.lineWidth = 5; C.lineJoin = 'round'; C.stroke();
  if (kg > 0) { const u = kg, yv = gy + gh - 16 - (gh - 34) * Math.pow(u, 1.7);
    C.beginPath(); C.arc(gx + 16 + (gw - 32) * u, yv, 8, 0, 7); C.fillStyle = marca; C.fill(); }

  (s.movimientos || []).slice(0, 3).forEach((m, i) => {                        // los movimientos entran uno por uno
    const km = seg(t, tv + 1.3 + i * .35, tv + 1.8 + i * .35); if (km <= 0) return;
    const y = iy + 520 + i * 68;
    C.save(); C.globalAlpha *= km; C.translate((1 - ex(km)) * 26, 0);
    C.fillStyle = 'rgba(19,32,43,.07)'; C.fillRect(ix + 22, y - 26, iw - 44, 1);
    C.beginPath(); C.arc(ix + 44, y + 4, 15, 0, 7); C.fillStyle = 'rgba(27,107,74,.16)'; C.fill();
    txt('↑', ix + 44, y + 12, { f: F.d, w: 800, s: 20, al: 'center', c: marca });
    // El monto se reserva su ancho: antes iba alineado a la derecha sobre el mismo renglón y el
    // texto del movimiento se le metía debajo (JP, 29 nov 2026).
    const mstr = '+$' + fmtNum(m.monto || 0, 2), mw = tw(mstr, F.d, 800, 22) + 14;
    const anchoMov = iw - 94 - mw;
    txt(m.texto || '', ix + 72, y + 2, { f: F.b, w: 700, s: fit(m.texto || '', F.b, 700, 21, anchoMov, 15), c: tinta });
    txt(m.fecha || '', ix + 72, y + 26, { f: F.b, w: 500, s: 17, c: tinta, a: .5 });
    txt(mstr, ix + iw - 22, y + 12, { f: F.d, w: 800, s: 22, al: 'right', c: marca });
    C.restore();
  });
  C.restore(); C.restore();

  const size = s.size || 74, tl = wrap(s.title || '', F.d, 800, size, 880);
  riseLines(tl, L, 450, size * 1.16, cueT(s, 'cue_title', .3), t, { f: F.d, w: 800, s: size, c: ink });
  if (s.caption) riseLines(wrap(s.caption, F.b, 500, 38, 850), L, 450 + tl.length * size * 1.16 + 46, 52,
    cueT(s, 'cue_caption', 1), t, { f: F.b, w: 500, s: 38, c: ink, a: .8 });
  if (s.nota) txt(s.nota, L, 900, { f: F.b, w: 600, s: 24, c: ink, a: .55 });
};

R.news = (s, t) => {
  const ink = inkOf(s); let y = header(s, t, { kicker: 'La noticia' }) + 30;
  (s.bullets || []).forEach((b, i) => {
    const tc = cueOf(b, s.t0 + 1.2 + i * 1.2), k = seg(t, tc, tc + .5); if (k <= 0) return;
    C.save(); C.globalAlpha *= k; C.translate((1 - ex(k)) * 40, 0);
    C.fillStyle = b.tone ? toneC(b.tone) : B.azul; C.beginPath(); C.arc(L + 26, y - 14, 26, 0, 7); C.fill();
    txt(String(i + 1), L + 26, y - 3, { f: F.d, w: 800, s: 26, al: 'center', c: B.arena });
    txt(b.text, L + 80, y, { f: F.b, w: 700, s: fit(b.text, F.b, 700, 44, CW - 100, 28), c: ink });
    if (b.sub) txt(b.sub, L + 80, y + 44, { f: F.b, w: 400, s: 32, c: sub2(s), a: seg(t, tc + .3, tc + .8) });
    C.restore(); y += b.sub ? 120 : 84;
  });
};

R.catalyst = (s, t) => {
  const ink = B.arena; kicker(s.kicker || 'Lo que viene', L, 300, s.t0 + .1, t, ink);
  const td = cueT(s, 'cue_date', .5), k = seg(t, td, td + .7);
  if (k > 0) { C.save(); C.globalAlpha *= k; rr(L, 360, 760, 300, 28); C.strokeStyle = ink; C.lineWidth = 4; C.stroke();
    C.save(); C.beginPath(); C.rect(L, 360, 760, 300); C.clip(); const size = fit(s.date, F.d, 800, 180, 680, 80);
    txt(s.date, L + 380, 510 + size * .36 + (1 - ex(k)) * 200, { f: F.d, w: 800, s: size, al: 'center', c: ink }); C.restore(); C.restore(); }
  if (s.label) rise(s.label, 980, 480, seg(t, td + .4, td + 1), { f: F.d, w: 600, s: 56, c: ink });
  if (s.sub) riseLines(wrap(s.sub, F.b, 500, 40, 780), 980, 560, 52, td + .7, t, { f: F.b, w: 500, s: 40, c: ink });
};

R.outro = (s, t) => {
  const ink = B.arena, ta = cueT(s, 'cue_a', .3), tb = cueT(s, 'cue_b', 1.2);
  rise(s.question_a || '', 960, 300, seg(t, ta - .1, ta + .5), { f: F.s, w: 400, s: fit(s.question_a || '', F.s, 400, 120, CW), al: 'center', c: ink });
  rise(s.question_b || '', 960, 430, seg(t, tb - .1, tb + .5), { f: F.s, w: 400, s: fit(s.question_b || '', F.s, 400, 120, CW), al: 'center', c: B.mostaza });
  const tl = tb + .9;
  rise(V.brand.tagline, 960, 530, seg(t, tl, tl + .6), { f: F.s, w: 400, s: 48, al: 'center', c: ink });
  const kc = seg(t, tl + .4, tl + 1);
  if (kc > 0) { const label = s.cta || 'Suscríbete para el próximo video', w = tw(label, F.b, 700, 38) + 90;
    C.save(); C.globalAlpha *= kc; scaleAt(960, 630, .9 + .1 * back(kc)); rr(960 - w / 2, 584, w, 92, 46); C.fillStyle = ink; C.fill();
    txt(label, 960, 643, { f: F.b, w: 700, s: 38, al: 'center', c: B.azul }); C.restore(); }
  const kd = seg(t, tl + .8, tl + 1.3);
  txt(V.brand.handle, 960, 740, { f: F.d, w: 600, s: 38, al: 'center', c: ink, a: kd });
  txt((V.brand.name || '').toUpperCase() + (V.brand.byline ? '  ·  ' + V.brand.byline.toUpperCase() : ''), 960, 784, { f: F.d, w: 800, s: 20, ls: 4, al: 'center', c: B.mostaza, a: kd });
  txt(s.sources ? 'Fuentes: ' + s.sources : '', 960, 832, { f: F.b, w: 400, s: 24, al: 'center', c: ink, a: kd * .85 });
  txt(V.brand.disclaimer, 960, 866, { f: F.b, w: 400, s: 24, al: 'center', c: ink, a: kd * .85 });
};

R.personal = (s, t) => {   // pantalla en primera persona (presentación de JP o pregunta a la audiencia); se narra como las demás
  const ink = B.arena; kicker(s.kicker || 'En primera persona', L, 330, s.t0 + .1, t, ink);
  const ls = wrap(s.title || '', F.s, 400, 120, CW); riseLines(ls, L, 470, 128, s.t0 + .2, t, { f: F.s, w: 400, s: 120, c: ink });
  if (s.sub) rise(s.sub, L, 470 + ls.length * 128, seg(t, s.t0 + .7, s.t0 + 1.3), { f: F.b, w: 500, s: 44, c: B.mostaza });
};

// Foto real. layout: "full" (pantalla completa con texto abajo a la izquierda) · "split" (texto a la izquierda, foto a la derecha)
// · "logo" (logo en ficha blanca a la derecha). Campos: image, kicker, title, caption, credit, focus [fx, fy], cue_title, cue_caption.
R.photo = (s, t) => {
  const im = img(s.image), [fx, fy] = focus(s), lay = s.layout || 'full';
  if (lay === 'full') {
    const tall = im && im.naturalWidth / im.naturalHeight < 1.15;
    if (im && tall) { // foto vertical o cuadrada: completa a la derecha sobre la misma foto desenfocada
      C.save(); C.filter = 'blur(36px) brightness(.5)'; cover(im, -80, -80, W + 160, H + 160, 1.1, fx, fy); C.restore();
      const pw = Math.min(900, 860 * im.naturalWidth / im.naturalHeight); C.save(); rr(RX - pw, 40, pw, 840, 24); C.clip(); cover(im, RX - pw, 40, pw, 840, kb(s, t), fx, fy); C.restore();
    } else if (im) { C.save(); C.filter = 'saturate(.95) contrast(1.04)'; cover(im, 0, 0, W, H, kb(s, t), fx, fy); C.restore(); }
    let g = C.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'rgba(10,10,10,.5)'); g.addColorStop(1, 'rgba(10,10,10,0)'); C.fillStyle = g; C.fillRect(0, 0, W, 200);
    g = C.createLinearGradient(0, 480, 0, H); g.addColorStop(0, 'rgba(10,10,10,0)'); g.addColorStop(.5, 'rgba(10,10,10,.7)'); g.addColorStop(1, 'rgba(10,10,10,.9)'); C.fillStyle = g; C.fillRect(0, 480, W, H - 480);
    const ink = B.arena, size = s.size || 70, tl = wrap(s.title || '', F.d, 800, size, tall ? 820 : 1300), lh = size * 1.15;
    const y0 = 800 - (tl.length - 1) * lh - (s.caption ? 64 : 0);
    if (s.kicker) kicker(s.kicker, L, y0 - size - 24, s.t0 + .2, t, ink);
    riseLines(tl, L, y0, lh, cueT(s, 'cue_title', .35), t, { f: F.d, w: 800, s: size, c: ink });
    if (s.caption) rise(s.caption, L, y0 + (tl.length - 1) * lh + 70, seg(t, cueT(s, 'cue_caption', .8), cueT(s, 'cue_caption', .8) + .6), { f: F.s, w: 400, s: 54, c: B.mostaza });
    credit(s, s.image, RX, 900, ink, 'right', .7 * seg(t, s.t0 + .5, s.t0 + 1));
  } else if (lay === 'split') {
    const k = seg(t, s.t0 + .15, s.t0 + .9), x0 = 1000, w = RX - x0;
    if (im) { C.save(); rr(x0, 150, w, 720 * ex(k), 28); C.clip(); cover(im, x0, 150, w, 720, kb(s, t), fx, fy); C.restore(); }
    credit(s, s.image, RX, 900, '#4a4a4a', 'right', .8 * k);
    kicker(s.kicker, L, 250, s.t0 + .1, t, B.negro);
    const size = s.size || 64, tl = wrap(s.title || '', F.d, 800, size, 780);
    riseLines(tl, L, 360, size * 1.16, cueT(s, 'cue_title', .2), t, { f: F.d, w: 800, s: size });
    if (s.caption) riseLines(wrap(s.caption, F.b, 500, 38, 760), L, 360 + tl.length * size * 1.16 + 40, 52, cueT(s, 'cue_caption', .8), t, { f: F.b, w: 500, s: 38, c: '#3a3a3a' });
  } else { // logo
    const k = seg(t, s.t0 + .15, s.t0 + .8);
    if (im && k > 0) { C.save(); C.globalAlpha *= k; scaleAt(1390, 500, .88 + .12 * back(k));
      // logos PNG transparentes directo sobre el fondo (JP, 8 nov 2026); ficha blanca solo si el logo se perdería en la arena
      const plate = s.logo_card ? '#FFFFFF' : logoPlate(s.image, im, false);   // el layout 'logo' va sobre arena
      if (plate) { rr(1040, 230, 700, 540, 44); C.fillStyle = plate; C.fill(); contain(im, 1110, 300, 560, 400); }
      else contain(im, 1060, 250, 660, 500);
      C.restore(); }
    kicker(s.kicker, L, 330, s.t0 + .1, t, B.negro);
    const size = s.size || 72, tl = wrap(s.title || '', F.d, 800, size, 820);
    riseLines(tl, L, 450, size * 1.16, cueT(s, 'cue_title', .3), t, { f: F.d, w: 800, s: size });
    if (s.caption) riseLines(wrap(s.caption, F.b, 500, 38, 800), L, 450 + tl.length * size * 1.16 + 40, 52, cueT(s, 'cue_caption', .8), t, { f: F.b, w: 500, s: 38, c: '#3a3a3a' });
  }
};

// ---------------- teleprompter ----------------
function teleprompter(t) {
  const CAPS = V.captions || []; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0][0] - .45) ci = i;   // aparece ~0.45 s antes para leer con calma
  if (ci < 0) return;
  const c = CAPS[ci], nx = CAPS[ci + 1];
  const gapEnd = nx ? nx[0][0] - .45 : c[c.length - 1][1] + 1.2; if (t > Math.max(gapEnd, c[c.length - 1][1] + .2) && !nx) return;
  const a = seg(t, c[0][0] - .45, c[0][0] - .2);
  const words = c.map(w => w[2]), line = words.join(' ');
  let S_ = 52; while (tw(line, F.b, 700, S_) > CW - 80 && S_ > 30) S_ -= 2;
  const gap = tw(' ', F.b, 700, S_), ws = words.map(w => tw(w, F.b, 700, S_)), total = ws.reduce((p, q) => p + q, 0) + gap * (words.length - 1);
  X.save(); X.globalAlpha = Math.max(a, ci > 0 ? 1 : a);
  rr(L, TP_Y, CW, TP_H, 30); C.fillStyle = 'rgba(10,10,10,.86)'; C.fill();
  let x = 960 - total / 2; const y = TP_Y + 62;
  c.forEach((w, i) => { const on = t >= w[0] - .04, cur = on && t < w[1] + .06;
    txt(w[2], x, y, { f: F.b, w: 700, s: S_, c: cur ? B.mostaza : on ? B.arena : 'rgba(235,230,186,.55)' }); x += ws[i] + gap; });
  // con voz real (novoice === false) se muestra solo el subtítulo, sin la siguiente frase
  if (nx && V.novoice !== false) { const nl = nx.map(w => w[2]).join(' '); txt(nl, 960, TP_Y + 106, { f: F.b, w: 500, s: fit(nl, F.b, 500, 30, CW - 120, 18), al: 'center', c: 'rgba(235,230,186,.5)' }); }
  X.restore();
}

// ---------------- miniatura ----------------
function renderThumb() {
  const T = V.thumbnail || {}; C = X; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  const th = T.theme || 'blue', ink = th === 'blue' ? B.arena : B.negro, em = th === 'blue' ? B.mostaza : B.azul;
  bg({ type: 'thumb', theme: th, t0: 0, t1: 1, bg_image: T.bg_image, focus: T.focus, bg_alpha: T.bg_alpha }, 0);
  const lg = logoTint(ink); if (lg) X.drawImage(lg, 90, 70, 130, 114);
  txt('FINANCE', 240, 128, { f: F.d, w: 800, s: 34, ls: 8, c: ink }); txt(V.brand.byline || '', 240, 168, { f: F.b, w: 500, s: 30, c: ink, a: .75 });
  const lines = (T.lines || [T.text || '']).slice(0, 3), emw = (T.emphasis || '').toLowerCase();
  const maxW = T.big ? 1060 : 1720;
  let size = T.size || 190; for (const l of lines) size = Math.min(size, fit(l, F.d, 800, size, maxW, 70));
  const lh = size * 1.3, y0 = 560 - (lines.length - 1) * lh / 2 + size * .35;
  lines.forEach((l, i) => { const isE = emw && l.toLowerCase().includes(emw);
    txt(l, 100, y0 + i * lh, { f: isE ? F.s : F.d, w: isE ? 400 : 800, s: isE ? size * 1.45 : size, c: isE ? em : ink }); });
  if (T.big) { const col = T.big_tone === 'down' ? B.terracota : T.big_tone === 'up' ? B.musgo : B.mostaza;
    X.save(); X.translate(1530, 560); X.rotate(-.06); rr(-300, -200, 600, 400, 40); X.fillStyle = col; X.fill();
    txt(T.big, 0, 60, { f: F.d, w: 800, s: fit(T.big, F.d, 800, 230, 540, 60), al: 'center', c: th === 'blue' ? B.negro : B.arena });
    if (T.big_sub) txt(T.big_sub, 0, 145, { f: F.b, w: 700, s: fit(T.big_sub, F.b, 700, 46, 540, 26), al: 'center', c: th === 'blue' ? B.negro : B.arena }); X.restore(); }
  X.save(); X.globalAlpha = .05; X.globalCompositeOperation = 'multiply'; X.drawImage(grain, 0, 0, W, H); X.restore();
}

// ---------------- composición ----------------
function drawScene(ctx, s, t) {
  C = ctx; C.setTransform(1, 0, 0, 1, 0, 0); C.globalAlpha = 1;
  bg(s, t);
  C.save(); scaleAt(W / 2, H * .42, 1 + .014 * seg(t, s.t0, s.t1));
  (R[s.type] || (() => txt('escena desconocida: ' + s.type, L, 500, { s: 50 })))(s, t);
  C.restore();
  // icono de apoyo: grande y tenue en el lado libre, para que la escena no sea solo texto y numero
  if (s.vineta && VINETA[s.vineta]) { const k = seg(t, s.t0 + .4, s.t0 + 1.2);
    if (k > 0) { C.save(); C.globalAlpha *= k; C.translate(0, (1 - ex(k)) * 24);
      VINETA[s.vineta](s.vineta_x ?? 1360, s.vineta_y ?? 500, s.vineta_w ?? 420, t - s.t0, inkOf(s), s.vineta_color); C.restore(); } }
  else if (s.icono && ICON[s.icono]) { const k = seg(t, s.t0 + .4, s.t0 + 1.2);
    if (k > 0) { C.save(); C.globalAlpha *= k * .15; const ic = ICON[s.icono], w = 420, h = w / ic.ar;
      ic.draw(1290, 470 - h / 2 + (1 - ex(k)) * 24, w, h, inkOf(s), inkOf(s), t - s.t0); C.restore(); } }
  // Pie de fuente GLOBAL (29 nov 2026). Vivía dentro de R.news, así que todas las escenas de filas
  // -las del IPAB, Prosofipo, Banxico y las tasas de las apps- salían SIN fuente en pantalla, contra
  // la regla de que todo número lleva la suya. Se aparta del anfitrión si éste va al mismo lado.
  if (s.source) { const hp = s.host ? ((typeof s.host === 'object' && s.host.pos) || 'br') : null;
    const der = hp === 'bl', k = seg(t, s.t0 + 1, s.t0 + 1.6);
    txt('Fuente: ' + s.source, der ? RX : L, 902, { f: F.b, w: 500, s: 23, al: der ? 'right' : 'left', c: inkOf(s), a: k * .62 }); }
  drawProp(s, t);
  drawHost(s, t);
  chrome(s, t);
}
function renderAt(t) {
  const SC = V.scenes; let i = SC.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SC.length - 1;
  const s = SC[i], TR = .65, k = i > 0 ? seg(t, s.t0, s.t0 + TR) : 1;
  drawScene(LA.getContext('2d'), s, t);
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  if (k < 1) {
    drawScene(LB.getContext('2d'), SC[i - 1], t);
    X.drawImage(LB, 0, (-ex(k)) * 60);
    const edge = H - eio(k) * (H + 140);
    X.save(); X.beginPath(); X.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) X.lineTo(x, edge + Math.sin(x / 190 + t * 6) * 30 + Math.sin(x / 77) * 8);
    X.lineTo(W, H); X.closePath(); X.clip(); X.drawImage(LA, 0, (1 - eio(k)) * 80); X.restore();
  } else X.drawImage(LA, 0, 0);
  C = X; teleprompter(t); progress(t);
  X.save(); X.globalAlpha = .05; X.globalCompositeOperation = 'multiply'; X.drawImage(grain, 0, 0, W, H); X.restore();
  const fo = seg(t, V.duration - .6, V.duration); if (fo > 0) { X.fillStyle = `rgba(10,10,10,${fo * .9})`; X.fillRect(0, 0, W, H); }
}
window.renderAt = renderAt; window.renderThumb = renderThumb; window.DUR = V.duration; window.FPS = FPS;
if (!new URLSearchParams(location.search).has('render')) { const s0 = performance.now();
  (function loop() { renderAt(((performance.now() - s0) / 1000) % V.duration); requestAnimationFrame(loop); })(); }
})();
