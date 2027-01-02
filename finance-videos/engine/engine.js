/* Motor de shorts financieros — estilo Costa Studio.
 * Lee window.VIDEO (generado por scripts/build_timeline.py) y expone renderAt(t).
 * Reglas de diseño: una idea por pantalla, mucho aire, movimiento suave (revelados, mareas),
 * paleta Costa (arena / azul costa / terracota / musgo / mostaza / negro).
 */
(() => {
const V = window.VIDEO, W = 1080, H = 1920, FPS = 30;
const B = V.brand.colors;
const F = { d: '"Unbounded", sans-serif', b: '"Space Grotesk", sans-serif', s: '"Instrument Serif", serif' };
const cv = document.getElementById('c'), X = cv.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const LA = mk(), LB = mk();
const D = V.data, S = D.series || [];

// ---------------- helpers ----------------
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const seg = (t, a, b) => cl((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const ex = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
// ---- VIDA: lo que SIGUE moviéndose cuando la animación de entrada ya terminó ----
// JP, 14 dic 2026: "siento que puede mejorar mucho más... el dinamismo". No era impresión suya:
// medido con `scripts/dinamismo.py`, los shorts 2D estaban quietos el 65-78% del tiempo (mediana
// de cambio 0.85-1.43) contra el 25-27% de una historia 3D (mediana 4.4-5.4). La causa no era el
// guion: cada gráfica se dibujaba en ~2.5 s y se CONGELABA los otros ~7.5 s de la escena.
// Las dos funciones son lentas a propósito (0.4-0.7 Hz, amplitudes de 1-3%): se tiene que sentir
// que la lámina respira, no que vibra. Una amplitud grande aquí se lee como error de render.
// La misma transformación que aplica drawScene, para colocar al anfitrión (que se dibuja FUERA
// de ella) exactamente encima de la gráfica: el carrito y la escalera lo necesitan.
const camK = (s, t) => eio(seg(t, s.t0, s.t1));
const camPt = (s, t, x, y) => { const k = camK(s, t), z = 1 + .045 * k, d = (V.scenes.indexOf(s) % 2) ? -1 : 1;
  return [540 + (x - 540) * z + d * 16 * (k - .5), 960 + (y - 960) * z - 8 * (k - .5)]; };
const resp = (t, f = .6, a = .02, ph = 0) => 1 + a * Math.sin((t + ph) * Math.PI * 2 * f);
const vaiven = (t, f = .45, a = 6, ph = 0) => a * Math.sin((t + ph) * Math.PI * 2 * f);
const MON = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const fmtD = s => { const [y, m, d] = s.split('-'); return (+d) + ' ' + MON[m - 1]; };
const money = (v, dec) => { if (v == null) return 'n/d'; const a = Math.abs(v), sg = v < 0 ? '−' : '';
  for (const [d, u] of [[1e12, ' T'], [1e9, ' B'], [1e6, ' M']]) if (a >= d) return sg + '$' + (a / d).toFixed(dec ?? (a / d >= 100 ? 0 : 1)) + u;
  return sg + '$' + a.toFixed(2); };
const toneC = t => t === 'down' ? B.terracota : t === 'up' ? B.musgo : t === 'accent' ? B.mostaza : t === 'blue' ? B.azul : B.negro;
const fmtNum = (v, dec = 0) => { const s = Math.abs(v).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (v < 0 ? '−' : '') + s; };

// ---------------- colores de la empresa (brand_colors en el storyboard) ----------------
// Reglas de JP (8 nov 2026):
//  · GANCHO, CATALIZADOR y CIERRE llevan DE FONDO el color de la empresa.
//  · El resto usa UN fondo institucional por video, el que combine con la marca:
//      marca de color FUERTE (rojo, verde, naranja, amarillo intenso, azul marino…) → ARENA;
//      marca TENUE / PASTEL (amarillo pastel, verde menta, rosa palo…)             → AZUL (si no, se ve demasiado colorido).
//    En los fondos de marca: color brillante o pastel → exacto con texto negro; oscuro → oscurecido lo justo con texto arena.
//    (se puede forzar con brand_colors.base: "arena" | "azul").
//  · En esas escenas, los DATOS de la empresa (nombre, cifras, barras, métricas, gráfica) van en su color; sube/baja en musgo/
//    terracota; nunca bloques rellenos del color de la empresa sobre el azul. "brand": false apaga la marca en una escena.
Object.assign(B, { g3: '#3a3a3a', g4: '#4a4a4a', grid: 'rgba(10,10,10,.12)', gridt: 'rgba(10,10,10,.45)' });
const B0 = { ...B };
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = a => '#' + a.map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => toHex(hex(a).map((v, i) => lerp(v, hex(b)[i], k)));
const lum = h => { const [r, g, b] = hex(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
// mezcla c hacia `to` (negro o blanco) hasta que contraste ≥ ratio con `ink`
function toward(c, to, ink, ratio) { let k = 0, o = c; while (contrast(o, ink) < ratio && k < 1) { k += .03; o = mix(c, to, k); } return o; }
const inkOn = f => ['#FFFFFF', '#0A0A0A'].sort((a, b) => contrast(b, f) - contrast(a, f))[0];
const BC = V.brand_colors && V.brand_colors.primary ? V.brand_colors : null;
// tono "pastel / tenue": muy claro, o claro y poco saturado (HSL). Solo estos usan el fondo base AZUL.
function hsl(h) { const [r, g, b] = hex(h).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  return { s: d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l }; }
const isPastel = c => { const { s, l } = hsl(c); return l >= .78 || (s <= .35 && l >= .62); };
const BRAND = BC ? (() => { const P = BC.primary, base = BC.base || (isPastel(P) ? 'azul' : 'arena'), bright = lum(P) > .45;
  return { P, base,
    // fondo de marca (gancho, catalizador, cierre): color brillante/pastel → exacto con texto negro; oscuro → oscurecido lo justo con texto arena
    bg: bright ? toward(P, '#FFFFFF', B0.negro, 4.5) : toward(P, '#0A0A0A', B0.arena, 3.6),
    ink: bright ? B0.negro : B0.arena,
    data: base === 'azul' ? toward(P, '#FFFFFF', B0.azul, 3) : toward(P, '#0A0A0A', B0.arena, 3) };   // datos sobre el fondo base
})() : null;
const BG_TYPES = { hook: 1, catalyst: 1, outro: 1 };
let BR = null, BGB = null; // marca activa en la escena · fondo de marca de la escena
function applyBrand(s) {
  Object.assign(B, B0); B.marca = B0.negro; BR = null; BGB = null;
  if (!BRAND || s.brand === false) return;
  const th = themeOf(s);
  if (th === 'brand') {
    BGB = B.azul = BRAND.bg; B.arena = BRAND.ink;
    if (contrast(B0.mostaza, BGB) < 2.4) B.mostaza = BRAND.ink;
    return;
  }
  if (th === 'blue') return;   // foto a pantalla completa u otra escena azul fija: Costa
  BR = BRAND; B.azul = B.marca = BRAND.data;
  if (th === 'dark' || th === 'negro') Object.assign(B, { negro: B0.arena, g3: rgba(B0.arena, .88), g4: rgba(B0.arena, .72), grid: rgba(B0.arena, .2), gridt: rgba(B0.arena, .6),
    musgo: '#DDE8B8', terracota: '#F3C3B4' });   // sube/baja en tonos claros para que se lean sobre el azul
}

let C; // contexto activo
if (typeof iconosInit === 'function') iconosInit({ rr, txt, rgba, F, B });
function font(f, w, s) { C.font = `${w} ${s}px ${f}`; }
function txt(s, x, y, o = {}) {
  C.save(); font(o.f || F.b, o.w || 500, o.s || 40);
  C.textAlign = o.al || 'left'; C.textBaseline = o.bl || 'alphabetic';
  if (o.ls) C.letterSpacing = o.ls + 'px';
  C.globalAlpha *= o.a == null ? 1 : o.a; C.fillStyle = o.c || B.negro; C.fillText(s, x, y); C.restore();
}
function tw(s, f, w, size, ls) { C.save(); font(f, w, size); if (ls) C.letterSpacing = ls + 'px'; const m = C.measureText(s).width; C.restore(); return m; }
function wrap(s, f, w, size, maxW) {
  const words = String(s).split(/\s+/), lines = []; let cur = '';
  for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (tw(t, f, w, size) > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
// texto que "sube" desde una máscara (revelado editorial)
function rise(s, x, y, k, o = {}) {
  if (k <= 0) return; const size = o.s || 40;
  C.save(); C.beginPath(); C.rect(0, y - size * 1.15, W, size * 1.45); C.clip();
  txt(s, x, y + (1 - ex(k)) * size * 1.2, o); C.restore();
}
function riseLines(lines, x, y, lh, t0, t, o = {}, stagger = .09) {
  lines.forEach((l, i) => rise(l, x, y + i * lh, seg(t, t0 + i * stagger, t0 + i * stagger + .6), o));
}
function fit(s, f, w, size, maxW, min = 40) { while (tw(s, f, w, size) > maxW && size > min) size -= 2; return size; }
// como fit, pero para varias líneas: achica hasta que QUEPA en maxLines. Nunca recorta palabras (bug visto el 13 nov 2026).
function fitLines(s, f, w, size, maxW, maxLines = 2, min = 16) {
  let ls = wrap(s, f, w, size, maxW);
  while (ls.length > maxLines && size > min) { size -= 2; ls = wrap(s, f, w, size, maxW); }
  return { lines: ls, size };
}
function rr(x, y, w, h, r) { C.beginPath(); C.roundRect(x, y, w, h, r); }
function scaleAt(x, y, s) { C.translate(x, y); C.scale(s, s); C.translate(-x, -y); }
function kicker(s, x, y, t0, t, col) {
  const k = seg(t, t0, t0 + .5); if (k <= 0) return;
  C.save(); C.globalAlpha *= k; C.fillStyle = col; C.fillRect(x, y - 11, 46 * ex(k), 3);
  txt(s.toUpperCase(), x + 64, y, { f: F.b, w: 500, s: 28, ls: 4, c: col }); C.restore();
}
function cueT(s, name, def) { const v = s[name]; return typeof v === 'number' ? v : s.t0 + def; }

// ---------------- textura de grano y logo ----------------
const grains = [0, 1, 2, 3].map(i => { const g = document.createElement('canvas'); g.width = 360; g.height = 640;
  const c = g.getContext('2d'), im = c.createImageData(360, 640);
  for (let p = 0; p < im.data.length; p += 4) { const v = rnd(p, i) * 255; im.data[p] = im.data[p + 1] = im.data[p + 2] = v; im.data[p + 3] = 255; }
  c.putImageData(im, 0, 0); return g; });
const logo = new Image(); logo.src = V.brand.logo_data || '';
const tinted = {};
function logoTint(col) {
  if (!logo.complete || !logo.naturalWidth) return null;
  if (!tinted[col]) { const c = document.createElement('canvas'); c.width = logo.naturalWidth; c.height = logo.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(logo, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); tinted[col] = c; }
  return tinted[col];
}

// ---------------- imágenes reales (logos, sucursales, productos) ----------------
// build_timeline.py incrusta en V.images {"images/x.jpg": dataURL} y en V.credits {"images/x.jpg": "Foto: …"}.
const IMG = {}, imgWait = [];
for (const [k, src] of Object.entries(V.images || {})) { const im = new Image(); imgWait.push(new Promise(r => { im.onload = im.onerror = r; })); im.src = src; IMG[k] = im; }
// anfitrión 3D (JP): recortes con fondo transparente (engine3d/render_host.js) que se dibujan ENCIMA de la escena, chicos, en una esquina.
// El protagonista es el tema: la foto o la gráfica ocupa toda la pantalla y JP solo reacciona a ella.
const HOSTF = {};
for (const [i, h] of Object.entries(V.host || {})) { HOSTF[i] = []; for (let k = 0; k < h.n; k++) { const im = new Image(); imgWait.push(new Promise(r => { im.onload = im.onerror = r; }));
  im.src = h.dir + String(k).padStart(4, '0') + '.png'; HOSTF[i].push(im); } }
const isHost = s => !!(s.host && (V.host || {})[V.scenes.indexOf(s)]);
function drawHost(s, t) {
  const i = V.scenes.indexOf(s), fr = HOSTF[i], h = (V.host || {})[i]; if (!fr || !fr.length) return;
  const im = fr[Math.max(0, Math.min(fr.length - 1, Math.floor((t - s.t0) * h.fps + 1e-6)))]; if (!im.complete || !im.naturalWidth) return;
  const o = typeof s.host === 'object' ? s.host : {}, size = o.size || (s.type === 'outro' ? 420 : 500), pos = o.pos || 'br';
  const x = o.x ?? (pos === 'bl' ? 0 : pos === 'bc' ? (W - size) / 2 : W - size), yb = o.y ?? 1585, k = seg(t, s.t0 + .05, s.t0 + .5);
  C.save(); C.globalAlpha *= Math.min(1, k * 2); C.shadowColor = 'rgba(0,0,0,.45)'; C.shadowBlur = 34; C.shadowOffsetY = 10;
  C.drawImage(im, x, yb - size + (1 - back(k)) * 140, size, size); C.restore();
}
window.IMAGES_READY = Promise.all(imgWait);
function img(k) { const im = k && IMG[k]; return im && im.complete && im.naturalWidth ? im : null; }
// dibuja la imagen cubriendo el rectángulo (como CSS cover), con zoom z y punto de foco (fx, fy)
function cover(im, x, y, w, h, z = 1, fx = .5, fy = .5) {
  const s = Math.max(w / im.naturalWidth, h / im.naturalHeight) * z, dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  C.drawImage(im, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
}
function contain(im, x, y, w, h) {
  const s = Math.min(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
  C.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
// Logos (PNG transparente): se dibujan directo sobre el fondo del video (JP, 8 nov 2026). Solo si el logo casi no contrasta con
// el fondo (p. ej. un logo blanco sobre arena) se pone sobre una ficha blanca.
const logoTone = {};
function logoNeedsCard(k, im, bgc) {
  if (!(k in logoTone)) { const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
    g.drawImage(im, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    logoTone[k] = n ? toHex([r / n, gg / n, b / n]) : null; }
  return !logoTone[k] || contrast(logoTone[k], bgc) < 1.22;   // solo si es casi invisible (JP, 14 nov 2026: la tarjeta se veía como fondo blanco pegado)
}
const kb = (s, t) => 1.04 + .09 * seg(t, s.t0, s.t1 + .6);           // zoom lento tipo Ken Burns
const focus = s => s.focus || [.5, .5];
// El crédito de una foto es obligatorio: si no se lee, la foto no se puede usar. Por eso ahora
// cabe a la fuerza en el ancho que le toque (17 dic 2026: con JP sentado al escritorio, la línea
// "Foto: … · CC BY-SA 3.0 · Wikimedia Commons" se metía debajo del mueble).
function credit(s, key, x, y, col, al = 'left', a = .75, w = 900) {
  const c = s.credit || (V.credits || {})[key]; if (!c) return;
  txt(c, x, y, { f: F.b, w: 500, s: fit(c, F.b, 500, 21, w, 14), c: col, al, a });
}

// ---------------- fondos ----------------
const THEME = { hook: 'blue', statement: 'blue', catalyst: 'blue', outro: 'blue' };
function themeOf0(s) { return s.theme || (s.type === 'photo' ? (!s.layout || s.layout === 'full' ? 'blue' : 'sand') : THEME[s.type]) || 'sand'; }
// fotos a pantalla completa (fondo negro): el texto va en el color base del video (arena, o azul si la marca es pastel)
const photoInk = () => BRAND && BRAND.base === 'azul' ? B0.azul : B0.arena;
const isFullPhoto = s => s.type === 'photo' && (!s.layout || s.layout === 'full');
// con brand_colors: 'brand' (fondo de la empresa) en gancho/catalizador/cierre; el resto, el fondo base (arena = 'sand', azul = 'dark' o 'blue')
function themeOf(s) {
  if (s.bg_full && s.bg_image) return s.theme || 'blue';          // foto a pantalla completa: texto claro (un theme explícito manda)
  const t = themeOf0(s);
  if (!BRAND || s.brand === false || s.theme) return t;
  if (s.brand_bg ?? BG_TYPES[s.type]) return 'brand';
  if (s.type === 'photo' && t === 'blue') return t;           // foto a pantalla completa: sin cambios
  if (BRAND.base === 'azul') return t === 'sand' ? 'dark' : t;
  return t === 'blue' ? 'sand' : t;
}
const isDarkBg = th => th === 'blue' || th === 'brand' || th === 'dark' || th === 'negro';
// El color de fondo de un tema, en UN solo sitio: lo necesitan bg() y el hueco de la dona de R.pie,
// y tenerlo dos veces es como se desincronizan los temas.
function bgColor(th) {
  return th === 'brand' ? BGB : th === 'negro' ? B0.negro : isDarkBg(th) ? B0.azul : th === 'white' ? B.gris : B0.arena;
}
function bg(s, t) {
  const th = themeOf(s), lt = t - s.t0;
  C.fillStyle = bgColor(th); C.fillRect(0, 0, W, H);
  const bf = s.bg_full && img(s.bg_image);
  if (bf) { const [fx, fy] = focus(s);                            // foto del tema a TODO el fondo, a color, con velo oscuro para leer el texto
    C.save(); C.filter = 'saturate(.92) contrast(1.05)'; cover(bf, 0, 0, W, H, kb(s, t), fx, fy); C.restore();
    const g = C.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(6,9,20,.78)'); g.addColorStop(.5, 'rgba(6,9,20,.5)'); g.addColorStop(1, 'rgba(6,9,20,.62)'); C.fillStyle = g; C.fillRect(0, 0, W, H);
    credit(s, s.bg_image, 60, 1560, B0.arena, 'left', .6); return; }
  const bi = img(s.bg_image);
  if (bi) { // foto de fondo en duotono con el color del tema (la escena sigue siendo legible)
    const [fx, fy] = focus(s); C.save(); C.filter = 'grayscale(1) contrast(1.15)'; cover(bi, 0, 0, W, H, kb(s, t), fx, fy); C.restore();
    C.fillStyle = th === 'brand' ? rgba(BGB, .80) : th === 'negro' ? rgba(B0.negro, .74) : isDarkBg(th) ? rgba(B0.azul, .85) : th === 'white' ? 'rgba(245,245,245,.88)' : rgba(B0.arena, .87); C.fillRect(0, 0, W, H);
  }
  // línea de marea: horizonte suave que respira
  C.save(); C.strokeStyle = isDarkBg(th) ? rgba(B.arena, .28) : rgba(B0.azul, .22); C.lineWidth = 2;
  for (let k = 0; k < 2; k++) { C.beginPath();
    for (let x = 0; x <= W; x += 12) { const y = 1490 + k * 26 + Math.sin(x / 140 + t * .9 + k) * 9; x ? C.lineTo(x, y) : C.moveTo(x, y); }
    C.stroke(); }
  C.restore();
  // sol / círculo de marca
  if (isDarkBg(th) && th !== 'negro') { C.save(); C.globalAlpha = .08; C.fillStyle = B.arena; C.beginPath(); C.arc(860, 300 - lt * 4, 260, 0, 7); C.fill(); C.restore(); }
}
function chrome(s, t) {
  const th = themeOf(s), col = isFullPhoto(s) ? photoInk() : isDarkBg(th) ? B.arena : B.negro;
  const lg = logoTint(col); C.save(); C.globalAlpha = .9;
  if (lg) C.drawImage(lg, 60, 150, 102, 90);
  if (V.brand.division) {   // sub-marca: "COSTA STUDIO" (logo) + "FINANCE"
    txt(V.brand.division, 180, 192, { f: F.d, w: 800, s: 26, ls: 7, c: col });
    const sub = [V.brand.byline, V.brand.handle].filter(Boolean).join('  ·  ');
    if (sub) txt(sub, 180, 230, { f: F.b, w: 500, s: 24, c: col, a: .7 });
  } else if (V.brand.handle) txt(V.brand.handle, 180, 205, { f: F.b, w: 500, s: 28, c: col, a: .8 });
  C.restore();
}

// ---------------- ESCENAS ----------------
const R = {};

R.hook = (s, t) => {
  const lt = t - s.t0, ink = B.arena;
  kicker(s.kicker || `${D.exchange || ''} · ${D.ticker}`, 90, 360, s.t0 + .1, t, ink);
  // Logo de la empresa arriba a la derecha: el gancho tiene que decir DE QUIÉN habla desde el primer cuadro
  // (JP, 14 nov 2026 — el short de Nubank abría sin ninguna marca). Acepta "logo" propio o el del video.
  // El logo ya NO va arriba a la derecha: ahí quedaba chico y perdía protagonismo (JP, 21 nov 2026).
  // Va grande, al lado de la cifra del gancho, que es donde se posa la vista. Se dibuja más abajo,
  // cuando ya se conoce la posición de la cifra (yV).
  const hlg = img(s.logo || (V.scenes.find(z => z.logo) || {}).logo), conLogo = !!hlg && s.logo !== false;
  // layout en cascada: el título se acomoda primero y TODO lo demás cuelga de su última línea real.
  // (13 nov 2026: con un título de 4 líneas la cifra se encimaba encima del texto.)
  const COL = 900, BOT = 1150;                                     // 1150 = donde empieza JP en 3D
  const tt = fitLines(s.title || D.short_name || D.name, F.d, 800, 104, COL, 3, 68);
  const tlh = Math.round(tt.size * 1.14);
  riseLines(tt.lines, 90, 500, tlh, s.t0 + .2, t, { f: F.d, w: 800, s: tt.size, c: ink });
  const yT = 500 + (tt.lines.length - 1) * tlh + tt.size * .26;     // debajo de la última línea
  const tv = cueT(s, 'cue_value', .9), k = eo(seg(t, tv, tv + 1.4));
  const v = (s.value || 0) * k, dec = s.decimals ?? 1;
  // fmtNum, no toFixed: sin separador de miles '7100' se lee mal (JP, 28 nov 2026)
  const str = (s.prefix || '') + (s.value < 0 ? '−' : s.signed ? '+' : '') + fmtNum(Math.abs(v), dec) + (s.unit ?? '%');
  const LW = 250, COLV = conLogo ? COL - LW - 40 : COL;   // ancho útil: el logo ocupa la derecha de la cifra Y del pie
  const cp = s.caption ? fitLines(s.caption, F.b, 500, 54, COLV, 2, 38) : null;   // el pie también se parte en vez de salirse
  const capH = cp ? cp.lines.length * Math.round(cp.size * 1.22) + 46 : 0;
  let size = 230; while (tw(str, F.d, 800, size) > COLV && size > 120) size -= 10;
  while (size > 112 && yT + 44 + size * 1.0 + capH > BOT) size -= 6;  // que la cifra Y el pie quepan antes de JP
  const yV = yT + 44 + size * .78;
  const a = seg(t, tv - .1, tv + .3);
  C.save(); C.globalAlpha *= a; scaleAt(90, yV - size * .3, .94 + .06 * ex(seg(t, tv, tv + .6)));
  txt(str, 90, yV, { f: F.d, w: 800, s: size, c: BGB ? ink : s.tone === 'down' ? '#F3C3B4' : s.tone === 'up' ? '#DDE8B8' : ink });
  C.restore();
  if (conLogo) { const k = seg(t, s.t0 + .2, s.t0 + .8); if (k > 0) {
    const lx = W - 90 - LW, lcy = yV - size * .30, ly = lcy - LW / 2;
    C.save(); C.globalAlpha *= k; scaleAt(lx + LW / 2, lcy, .85 + .15 * back(k));
    const hbg = BGB || (themeOf(s) === 'sand' ? B0.arena : B.azul);   // el fondo REAL de la escena, no una suposición
    if (s.logo_card || s.bg_full || logoNeedsCard(s.logo, hlg, hbg)) {
      rr(lx, ly, LW, LW, 34); C.fillStyle = '#FFFFFF'; C.fill(); contain(hlg, lx + 26, ly + 26, LW - 52, LW - 52); }
    else contain(hlg, lx, ly, LW, LW);
    C.restore(); } }
  if (cp) riseLines(cp.lines, 90, yV + 46 + cp.size * .62, Math.round(cp.size * 1.22), tv + .8, t, { f: F.b, w: 500, s: cp.size, c: ink });
  // La pregunta se achica para caber a la IZQUIERDA de JP en 3D (empieza en x≈690): a 150 px fijos
  // una pregunta de más de ~10 caracteres le quedaba detrás (JP, 21 nov 2026).
  if (s.question) { const tq = cueT(s, 'cue_question', 3); rise(s.question, 90, 1300, seg(t, tq - .1, tq + .5), { f: F.s, w: 400, s: fit(s.question, F.s, 400, 150, 580, 64), c: B.mostaza }); }
};

// fila de logos muy tenues y desenfocados al fondo: llena el espacio de la apertura sin competir con el texto
function logoWall(s, t) {
  const ls = (s.logos || []).map(img).filter(Boolean); if (!ls.length) return;
  const k = seg(t, s.t0 + .2, s.t0 + 1.4); if (k <= 0) return;
  const lay = s.logo_layout || 'fila';
  C.save(); C.globalAlpha *= .95 * k;
  const dy = (1 - ex(k)) * 24;
  if (lay === 'bloque') {            // 3 arriba + 2 abajo, grandes, a la izquierda de JP
    const fil = [ls.slice(0, 3), ls.slice(3)];
    fil.forEach((row, r) => { const cw = 630 / 3, y = 1128 + r * 162, off = 70 + (row.length === 3 ? 0 : cw / 2);
      row.forEach((im, i) => contain(im, off + cw * i + 10, y + dy, cw - 20, 124)); });   // abajo del subtítulo y arriba de los subtítulos de voz
  } else if (lay === 'esparcido') {  // escalonados, aprovechando el hueco libre
    const pos = [[70, 1032, 250], [330, 1122, 230], [84, 1218, 215], [320, 1306, 235], [548, 1024, 215]];
    ls.forEach((im, i) => { const q = pos[i % pos.length]; contain(im, q[0], q[1] + dy, q[2], q[2] * .5); });
  } else {
    const n = ls.length, cw = (W - 140) / n, y = 1070;
    ls.forEach((im, i) => contain(im, 70 + cw * i + 8, y + dy, cw - 16, 92));
  }
  C.restore();
}

R.statement = (s, t) => {
  logoWall(s, t);
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, em = dk ? B.mostaza : B.azul;
  const size = s.size || 84, lines = wrap(s.text, F.d, 600, size, 900), lh = size * 1.22;
  // Con icono o viñeta el texto SUBE y le deja la mitad de abajo entera: cada cosa en su banda,
  // que es la regla de JP del 11 dic 2026. Sin visual, el rótulo se queda centrado como siempre.
  const vivo = s.vineta || s.icon;
  const y0 = (vivo ? 660 : 840) - (lines.length - 1) * lh / 2, emw = (s.emphasis || '').toLowerCase();
  // El antetítulo cuelga de la PRIMERA línea del rótulo, no de una Y fija: con icono el bloque
  // sube y a tres líneas la fija (520) caía dentro del título (JP, 11 dic 2026: cada palabra su
  // espacio medido). Es la regla de que nada se dibuja en una Y fija si arriba hay texto variable.
  if (s.kicker) kicker(s.kicker, 90, Math.max(330, Math.min(520, y0 - size - 54)), s.t0 + .1, t, ink);
  lines.forEach((l, i) => {
    const k = seg(t, s.t0 + .15 + i * .12, s.t0 + .75 + i * .12); if (k <= 0) return;
    C.save(); C.beginPath(); C.rect(0, y0 + i * lh - size * 1.15, W, size * 1.45); C.clip();
    let x = 90; const y = y0 + i * lh + (1 - ex(k)) * size * 1.2;
    l.split(' ').forEach(wd => { const isE = emw && wd.toLowerCase().replace(/[^\p{L}\p{N}%]/gu, '').includes(emw.replace(/[^\p{L}\p{N}%]/gu, ''));
      txt(wd, x, y, { f: isE ? F.s : F.d, w: isE ? 400 : 600, s: isE ? size * 1.25 : size, c: isE ? em : ink }); x += tw(wd + ' ', isE ? F.s : F.d, isE ? 400 : 600, isE ? size * 1.25 : size); });
    C.restore();
  });
  if (s.sub) riseLines(wrap(s.sub, F.b, 500, 44, 820), 90, y0 + lines.length * lh + 50, 56, s.t0 + .9, t, { f: F.b, w: 500, s: 44, c: ink, a: .85 });
  // Dónde acaba el texto, para que el icono se centre en el hueco que queda y no en una Y fija.
  const yFin = s.sub ? y0 + lines.length * lh + 50 + 44 : y0 + (lines.length - 1) * lh + size * .3;
  dibujaVivo(s, t, ink, dk, yFin);
};

// Dibuja el icono vivo o la viñeta de una escena de rótulo, en la banda de abajo.
// Es lo que permite cumplir "ninguna escena es solo texto" sin depender de encontrar una foto:
// `"icon": "moneda"` (regalo, tarjeta, billete, vela, moneda, reloj, escudo, paraguas, flecha)
// o `"vineta": "tormenta" | "curva"`. Los dibuja engine/iconos.js, compartido con los largos.
function dibujaVivo(s, t, ink, dk, yFin) {
  const ph = Math.max(0, t - s.t0), acc = s.icon_tone ? toneC(s.icon_tone) : (dk ? B.mostaza : B.azul);
  const k = ex(seg(t, s.t0 + .5, s.t0 + 1.2));
  if (k <= 0) return;
  // El icono se centra en el hueco que deja el texto, con su borde de abajo SIEMPRE por encima del
  // pie de fuente (JP, 24 dic 2026: el reloj se encimaba en la fuente y dejaba un hueco negro
  // enorme arriba). Antes iba clavado en 1330 pasara lo que pasara con su tamaño.
  const SUELO = 1440;                                    // el pie de fuente vive en 1508
  const alto = s.vineta ? (s.icon_size || 520)
    : (s.icon && typeof ICON !== 'undefined' && ICON[s.icon] ? (s.icon_size || 360) / ICON[s.icon].ar : 0);
  const techo = (yFin || 1000) + 80;
  const cy = s.icon_y || Math.min(Math.max((techo + SUELO) / 2, techo + alto / 2), SUELO - alto / 2);
  C.save(); C.globalAlpha *= k;
  if (s.vineta && typeof VINETA !== 'undefined' && VINETA[s.vineta]) {
    VINETA[s.vineta](540, cy, s.icon_size || 520, ph, ink, acc);
  } else if (s.icon && typeof ICON !== 'undefined' && ICON[s.icon]) {
    const ic = ICON[s.icon], w = s.icon_size || 360, h = w / ic.ar;
    // Un objeto clavado en el centro exacto se lee como pegado, aunque por dentro se mueva:
    // flota y respira (JP, 29 nov 2026, los objetos están vivos). Medido en el rótulo del short
    // del 15 dic: 85% de la escena sin cambio en pantalla con la tarjeta quieta.
    C.translate(vaiven(ph, .26, 11), vaiven(ph, .35, 16, .8));
    scaleAt(540, cy, (.86 + .14 * k) * resp(ph, .31, .035));
    ic.draw(540 - w / 2, cy - h / 2, w, h, acc, ink, ph);
  }
  C.restore();
}

// ---------------- TORNEO: una ronda por métrica y la tabla final (plan/torneo.md) ----------------
// Cada fila: logo · nombre · barra proporcional · valor rotulado · puntos. Gana el mayor, salvo invert:true (PEG).
R.ronda = (s, t) => {
  const dk = isDarkBg(themeOf(s)), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .7) : B.g4;
  kicker(`RONDA ${s.round} DE ${s.rounds} · ${(s.unit_label || '').toUpperCase()}`, 90, 360, s.t0 + .1, t, ink);
  const ti = s.title || ''; const tl2 = fitLines(ti, F.d, 800, 70, 900, 2, 44), tlh2 = Math.round(tl2.size * 1.14);
  riseLines(tl2.lines, 90, 470, tlh2, s.t0 + .2, t, { f: F.d, w: 800, s: tl2.size, c: ink });
  let yW = 470 + (tl2.lines.length - 1) * tlh2 + tl2.size * .30;   // todo cuelga del final real del título
  if (s.why) { const wl = fitLines(s.why, F.b, 500, 40, 900, 2, 28), wlh = Math.round(wl.size * 1.3);
    riseLines(wl.lines, 90, yW + 56, wlh, s.t0 + .4, t, { f: F.b, w: 500, s: wl.size, c: soft });
    yW += 56 + (wl.lines.length - 1) * wlh; }
  const rows = (s.rows || []).slice(0, 5), inv = !!s.invert;
  const vals = rows.map(r => Math.abs(r.value)), mx = Math.max(1e-9, ...vals);
  const y0 = Math.round(yW + 86), H2 = 152, x0 = 90, bx = 476, bw = 236;   // barra más corta: el valor va fuera y no se encima (JP, 14 nov 2026)
  rows.forEach((r, i) => {
    const tc = typeof r.cue === 'number' ? r.cue : s.t0 + .9 + i * .45, k = ex(seg(t, tc, tc + .5)); if (k <= 0) return;
    const y = y0 + i * H2, win = r.points === 5;
    C.save(); C.globalAlpha *= Math.min(1, k * 1.2);
    const lg = img(r.logo); if (lg) contain(lg, x0, y + 8, 104, 76);
    txt(r.name, x0 + 118, y + 60, { f: F.d, w: 800, s: fit(r.name, F.d, 800, 38, 274, 22), c: ink });
    const w = Math.max(6, bw * (Math.abs(r.value) / mx) * k);
    rr(bx, y + 26, w, 44, 12); C.fillStyle = win ? B0.musgo : (dk ? B0.azulClaro : B0.azul); C.fill();
    const vt = r.text || (r.value < 0 ? '(' + Math.abs(r.value) + (s.suffix || '') + ')' : r.value + (s.suffix || ''));
    txt(vt, 886, y + 60, { f: F.d, w: 800, s: 36, al: 'right', c: r.value < 0 ? mix(B0.terracota, '#C0241C', .55) : ink });
    C.beginPath(); C.arc(952, y + 48, 31, 0, 7); C.fillStyle = win ? B0.musgo : rgba(ink, .13); C.fill();
    txt(String(r.points), 952, y + 60, { f: F.d, w: 800, s: 34, al: 'center', c: win ? B0.arena : ink });
    C.restore();
  });
  if (inv) txt('Aquí gana el número más bajo', 984, y0 + rows.length * H2 + 30, { f: F.s, w: 400, s: 38, al: 'right', c: ink, a: .9 * seg(t, s.t0 + 1, s.t0 + 1.6) });
};

// Ranking simple (JP, 27 nov 2026): el MISMO dibujo de `ronda` —logo, nombre, barra que crece y el
// valor a la derecha— pero sin nada de torneo: sin "RONDA 1 DE 6" y sin los círculos de puntos. Sirve
// para cualquier lista ordenada (categorías que más subieron, acciones del día, etc.).
// Una fila con `ref: true` es la línea de referencia (p. ej. el índice): barra apagada y sin destacar.
R.ranking = (s, t) => {
  const dk = isDarkBg(themeOf(s)), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .7) : B.g4;
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const ti = s.title || '', tl2 = fitLines(ti, F.d, 800, 70, 900, 2, 44), tlh2 = Math.round(tl2.size * 1.14);
  riseLines(tl2.lines, 90, 470, tlh2, s.t0 + .2, t, { f: F.d, w: 800, s: tl2.size, c: ink });
  let yW = 470 + (tl2.lines.length - 1) * tlh2 + tl2.size * .30;
  if (s.sub) { const wl = fitLines(s.sub, F.b, 500, 40, 900, 2, 28), wlh = Math.round(wl.size * 1.3);
    riseLines(wl.lines, 90, yW + 56, wlh, s.t0 + .4, t, { f: F.b, w: 500, s: wl.size, c: soft });
    yW += 56 + (wl.lines.length - 1) * wlh; }
  const rows = (s.rows || []).slice(0, 5);
  const mx = Math.max(1e-9, ...rows.map(r => Math.abs(r.value)));
  const y0 = Math.round(yW + 86), H2 = 152, x0 = 90, hasLogo = rows.some(r => r.logo);
  // `bar_x` / `bar_w` ensanchan la barra cuando la lámina compara un rango muy ancho (25% contra 900%):
  // con el ancho por defecto las filas chicas quedan en nada y la gráfica se ve vacía (JP, 11 dic 2026).
  const bx = s.bar_x || (hasLogo ? 530 : 470), bw = s.bar_w || (hasLogo ? 190 : 250);   // la barra arranca DESPUÉS del nombre, nunca encima
  rows.forEach((r, i) => {
    const tc = typeof r.cue === 'number' ? r.cue : s.t0 + .9 + i * .45, k = ex(seg(t, tc, tc + .5)); if (k <= 0) return;
    const y = y0 + i * H2, neg = r.value < 0;
    C.save(); C.globalAlpha *= Math.min(1, k * 1.2); if (r.ref) C.globalAlpha *= .72;
    // EL PUESTO SE ESCRIBE (JP, 1 ene 2027): "hay que poner el número 4 y luego el número 3, como un
    // bullet". Un ranking sin su número obliga al espectador a contar filas para saber en qué puesto
    // va, y si la voz entra diciendo "número cuatro" sin nada que lo sostenga en pantalla, se pierde.
    const numW = s.numerar === false ? 0 : 72;
    if (numW) { C.save();
      C.beginPath(); C.arc(x0 + 28, y + 48, 28, 0, 7); C.fillStyle = rgba(ink, .15); C.fill();
      txt(String(i + 1), x0 + 28, y + 60, { f: F.d, w: 800, s: 34, al: 'center', c: ink });
      C.restore(); }
    const lg = img(r.logo);
    if (lg) contain(lg, x0 + numW, y + 8, 104, 76);
    else if (hasLogo) {                       // sin logo propio: placa con la inicial, para no dejar el hueco
      C.save(); rr(x0 + numW + 10, y + 10, 72, 72, 18); C.fillStyle = rgba(ink, .14); C.fill();
      txt((r.badge || r.name).slice(0, 2).toUpperCase(), x0 + numW + 46, y + 61, { f: F.d, w: 800, s: 30, al: 'center', c: rgba(ink, .85) });
      C.restore(); }
    const nx = x0 + numW + (hasLogo ? 118 : 0);
    txt(r.name, nx, y + 60, { f: F.d, w: 800, s: fit(r.name, F.d, 800, 36, bx - nx - 24, 20), c: ink });
    const w = Math.max(6, bw * (Math.abs(r.value) / mx) * k);
    rr(bx, y + 26, w, 44, 12);
    // `bar` fija el color de las barras de ese ranking: verde | azul | rojo (JP, 28 nov 2026).
    // Sin `bar`, lo positivo va verde y lo negativo rojo, como antes.
    const PAL = { verde: B.musgo, azul: dk ? B0.azulClaro : B0.azul, rojo: B.terracota };
    C.fillStyle = r.ref ? rgba(ink, .28) : neg ? B.terracota : (PAL[s.bar] || B.musgo); C.fill();
    const vt = r.text || ((neg ? '−' : '+') + Math.abs(r.value) + (s.suffix || ''));
    txt(vt, 984, y + 60, { f: F.d, w: 800, s: 40, al: 'right', c: r.ref ? soft : neg ? B.terracota : ink });
    C.restore();
  });
  if (s.note) txt(s.note, 90, y0 + rows.length * H2 + 36, { f: F.s, w: 400, s: 32, c: soft, a: .9 * seg(t, s.t0 + 1.2, s.t0 + 1.8) });
};

// Tabla de posiciones: una fila por empresa con sus puntos acumulados; la ganadora, destacada.
R.tabla = (s, t) => {
  const dk = isDarkBg(themeOf(s)), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .7) : B.g4;
  kicker(s.kicker || 'TABLA FINAL', 90, 360, s.t0 + .1, t, ink);
  const ti = s.title || 'El resultado'; rise(ti, 90, 480, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(ti, F.d, 800, 84, 900), c: ink });
  const rows = (s.rows || []).slice().sort((a, b) => b.points - a.points).slice(0, 5);   // la tabla se ordena sola
  rows.forEach((r, i) => {
    const tc = typeof r.cue === 'number' ? r.cue : s.t0 + .8 + i * .4, k = ex(seg(t, tc, tc + .5)); if (k <= 0) return;
    const y = 660 + i * 158, win = i === 0;
    C.save(); C.globalAlpha *= Math.min(1, k * 1.2);
    if (win) { rr(76, y - 10, 928, 132, 24); C.fillStyle = rgba(B0.musgo, .16); C.fill(); C.strokeStyle = rgba(B0.musgo, .6); C.lineWidth = 3; C.stroke(); }
    txt(String(i + 1), 120, y + 76, { f: F.d, w: 800, s: 58, al: 'center', c: win ? B0.musgo : soft });
    const lg = img(r.logo); if (lg) contain(lg, 176, y + 20, 96, 80);
    txt(r.name, 296, y + 62, { f: F.d, w: 800, s: fit(r.name, F.d, 800, 44, 430, 26), c: ink });
    txt(String(r.points) + ' pts', 984, y + 70, { f: F.d, w: 800, s: 54, al: 'right', c: win ? B0.musgo : ink });
    C.restore();
  });
};

R.company = (s, t) => {
  kicker(s.kicker || 'La empresa', 90, 360, s.t0 + .1, t, B.negro);
  const lg = img(s.logo);
  // "name": false → el LOGO es el nombre: va grande en el lugar del texto, y no se escribe la palabra.
  // Tener el logo y el nombre escrito al lado repetía lo mismo dos veces (JP, 21 nov 2026).
  const logoEsNombre = s.name === false && !!lg;
  if (lg && !logoEsNombre) { const k = seg(t, s.t0 + .25, s.t0 + .85); if (k > 0) { C.save(); C.globalAlpha *= k; scaleAt(815, 415, .85 + .15 * back(k));
    if (s.logo_card || logoNeedsCard(s.logo, lg, themeOf(s) === 'dark' ? B0.azul : B0.arena)) {
      rr(700, 300, 230, 230, 34); C.fillStyle = '#FFFFFF'; C.fill(); C.strokeStyle = B.grid; C.lineWidth = 2; C.stroke(); contain(lg, 726, 326, 178, 178); }
    else contain(lg, 700, 300, 230, 230);
    C.restore(); } }
  let yN;
  if (logoEsNombre) {
    const k = seg(t, s.t0 + .2, s.t0 + .8);
    if (k > 0) { C.save(); C.globalAlpha *= k; scaleAt(90 + 250, 478, .9 + .1 * back(k));
      // y 410: por debajo del rótulo, que va en 360 (si arranca antes, el logo se le encima)
      if (s.logo_card || logoNeedsCard(s.logo, lg, themeOf(s) === 'dark' ? B0.azul : B0.arena)) {
        rr(90, 408, 540, 150, 28); C.fillStyle = '#FFFFFF'; C.fill(); C.strokeStyle = B.grid; C.lineWidth = 2; C.stroke(); contain(lg, 118, 430, 484, 106); }
      else contain(lg, 90, 412, 500, 142);
      C.restore(); }
    yN = 586;
  } else {
    // el nombre manda: lo de abajo cuelga de su última línea real (con nombres de 2 líneas se encimaba — 14 nov 2026)
    const nm = fitLines(s.name || D.short_name || D.name, F.d, 800, 96, lg ? 580 : 900, 2, 56), nlh = Math.round(nm.size * 1.15);
    riseLines(nm.lines, 90, 490, nlh, s.t0 + .2, t, { f: F.d, w: 800, s: nm.size, c: B.marca });
    yN = Math.max(586, 490 + (nm.lines.length - 1) * nlh + nm.size * .30);   // 586 = la posición de siempre con una sola línea
  }
  const ll = wrap(s.line || '', F.b, 500, 46, 880);
  riseLines(ll, 90, yN + 54, 60, s.t0 + .6, t, { f: F.b, w: 500, s: 46, c: B.g3 });
  let y = yN + 114 + ll.length * 60, x = 90;
  (s.chips || []).forEach((c, i) => {
    const label = typeof c === 'string' ? c : c.label, tc = typeof c === 'object' && typeof c.cue === 'number' ? c.cue : s.t0 + 1.2 + i * .25;
    const k = seg(t, tc, tc + .45); const w = tw(label, F.b, 700, 38) + 64;
    if (x + w > 990) { x = 90; y += 96; }
    if (k > 0) { C.save(); C.globalAlpha *= k; C.translate(0, (1 - ex(k)) * 30);
      rr(x, y, w, 76, 38); C.fillStyle = i === 0 ? B.azul : 'rgba(255,255,255,.35)'; C.fill(); C.strokeStyle = B.negro; C.lineWidth = 2; if (i) C.stroke();
      txt(label, x + 32, y + 51, { f: F.b, w: 700, s: 38, c: i === 0 ? (BR ? inkOn(B.azul) : B.arena) : B.negro }); C.restore(); }
    x += w + 18;
  });
  y += 170;
  (s.stats || []).forEach((st, i) => {
    const tc = typeof st.cue === 'number' ? st.cue : s.t0 + 1.8 + i * .3, k = seg(t, tc, tc + .5); if (k <= 0) return;
    C.save(); C.globalAlpha *= k; C.fillStyle = B.negro; C.fillRect(90, y + i * 130, 900 * ex(k), 2);
    rise(st.label.toUpperCase(), 90, y + i * 130 + 70, k, { f: F.b, w: 500, s: 28, ls: 3, c: B.g4 });
    rise(st.value, 990, y + i * 130 + 82, k, { f: F.d, w: 800, s: 56, al: 'right', c: st.tone && st.tone !== 'blue' ? toneC(st.tone) : BR ? B.marca : toneC(st.tone) });
    C.restore();
  });
};

// ---------------- EL CARRIL DEL NÚMERO (1 ene 2027) ----------------
// Regla de JP, repetida cinco veces: un número y su gráfica nunca se tocan. Hasta hoy cada número buscaba
// hueco DENTRO de la gráfica, y siempre había un trazo que acababa pasándole por encima. Ahora no viven ahí:
//   · el eje Y tiene su columna a la izquierda, fuera del área;
//   · lo que se señala hacia arriba va en una franja ENCIMA del área, y lo de abajo en otra DEBAJO;
//   · las etiquetas de una franja se separan entre ellas a lo ancho y se encogen juntas si no caben.
// La gráfica se hace más baja para pagar esas franjas: lo que cede espacio es el dibujo, nunca el dato.
const AIRE = 26, PISO = 1426;                                     // PISO: debajo de esta Y solo vive la línea de "Fuente:"
function carril(items, o = {}) {                                   // items: [{x, label, sub, ...}] → les pone cx, ls, ss
  const X0 = o.x0 || 90, X1 = o.x1 || 990, n = items.length; if (!n) return { alto: 0 };
  const cupo = (X1 - X0 - AIRE * (n - 1)) / n, ordenados = items.slice().sort((a, b) => a.x - b.x);
  let esc = 1;
  for (; esc > .5; esc -= .06) {
    ordenados.forEach(m => { const lw = Math.max(cupo, 240);
      m.ls = fit(m.label || '', F.d, m.w || 600, Math.round((o.size || 38) * esc), lw, 20); m.ss = m.sub ? fit(m.sub, F.b, 500, Math.round((o.sub || 27) * esc), lw, 17) : 0;
      m.an = Math.max(m.label ? tw(m.label, F.d, m.w || 600, m.ls) : 0, m.sub ? tw(m.sub, F.b, 500, m.ss) : 0); });
    if (ordenados.reduce((a, m) => a + m.an, 0) + AIRE * (n - 1) <= X1 - X0) break;
  }
  let izq = X0; ordenados.forEach(m => { m.cx = Math.max(izq + m.an / 2, cl(m.x, X0 + m.an / 2, X1 - m.an / 2)); izq = m.cx + m.an / 2 + AIRE; });
  let der = X1; ordenados.slice().reverse().forEach(m => { m.cx = Math.min(m.cx, der - m.an / 2); der = m.cx - m.an / 2 - AIRE; });
  const L = Math.max(...items.map(m => m.ls)), Sx = Math.max(0, ...items.map(m => m.ss));
  return { L, S: Sx, alto: L + (Sx ? Sx + 12 : 0) };
}
// Reserva las franjas ANTES de dibujar y devuelve dónde se escribe cada etiqueta. Encoge `box`, no el texto.
function reserva(pts, marks, box, o = {}) {
  const n = pts.length, vals = pts.map(p => p[1]);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = (hi - lo) * .12 || 1; lo -= pad; hi += pad;
  const step = niceStep((hi - lo) / 4); let ejeW = 0;
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ejeW = Math.max(ejeW, tw('$' + fmtNum(v, step < 1 ? 1 : 0), F.b, 500, 24));
  box.x0 = Math.max(box.x0, 84 + ejeW + 20);
  const px = i => box.x0 + (box.x1 - box.x0) * i / (n - 1), sube = [], baja = [];
  marks.forEach(m => { m.x = px(m.i); (m.dir < 0 ? sube : baja).push(m); });
  const A = carril(sube), Z = carril(baja), cab = o.cabeza || 0;    // cabeza: lo que mide el personaje montado en la curva
  if (A.alto) { const y0 = Math.max(box.y0, (o.techo || 0) + A.alto + AIRE + 14 + cab); box.y0 = y0;
    sube.forEach(m => { m.ly = y0 - cab - AIRE - (A.S ? A.S + 12 : 0); m.sy = y0 - cab - AIRE; m.punta = m.sy + 12; }); }
  if (Z.alto) { const debajo = o.debajo || 0, y1 = Math.min(box.y1, (o.piso || PISO) - Z.alto - AIRE - debajo); box.y1 = y1;
    baja.forEach(m => { m.ly = y1 + debajo + AIRE + Z.L; m.sy = m.ly + (Z.S ? Z.S + 12 : 0); m.punta = m.ly - m.ls - 6; }); }
  return { A, Z };
}

// --- gráfica de línea compartida por price y zoom ---
// Sobre azul, el terracota y el musgo no se leen (contraste menor a 2): ahí el color se aclara hasta que sí.
function claro(col) { let c = col, k = 0; while (contrast(c, B.azul) < 2.6 && k < .8) { k += .05; c = toward0(col, k); } return c; }
function toward0(c, k) { const [r, g, b] = hex(c), [R_, G_, B_] = hex('#FFF6DC'); return '#' + [[r, R_], [g, G_], [b, B_]].map(([p, q]) => Math.round(p + (q - p) * k).toString(16).padStart(2, '0')).join(''); }
function lineChart(s, t, pts, box, opt) {
  const dkL = isDarkBg(themeOf(s)), trazo = dkL ? B.arena : B.negro, rej = dkL ? rgba(B.arena, .18) : B.grid, rot = dkL ? rgba(B.arena, .8) : B.gridt;
  const n = pts.length, vals = pts.map(p => p[1]);
  let lo = Math.min(...vals), hi = Math.max(...vals); const pad = (hi - lo) * .12 || 1; lo -= pad; hi += pad;
  const px = i => box.x0 + (box.x1 - box.x0) * i / (n - 1), py = v => box.y1 - (v - lo) / (hi - lo) * (box.y1 - box.y0);
  // rejilla
  C.save(); C.strokeStyle = rej; C.lineWidth = 2;
  const step = niceStep((hi - lo) / 4);
  // El rótulo del eje vive FUERA del área, a la izquierda: ahí no hay trazo que lo pueda tachar.
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) { const y = py(v); C.beginPath(); C.moveTo(box.x0, y); C.lineTo(box.x1, y); C.stroke();
    txt('$' + fmtNum(v, step < 1 ? 1 : 0), box.x0 - 16, y + 8, { f: F.b, w: 500, s: 24, al: 'right', c: rot }); }
  C.restore();
  // progreso con keyframes por cue
  const K = [[s.t0 + .5, 0]];
  (opt.marks || []).slice().sort((a, b) => a.i - b.i).forEach(m => { const tt = Math.max(K[K.length - 1][0] + .3, m.t - .15); K.push([tt, m.i]); });
  K.push([Math.max(K[K.length - 1][0] + .6, opt.endT), n - 1]);
  let p = 0; if (t >= K[K.length - 1][0]) p = n - 1; else for (let i = 1; i < K.length; i++) if (t < K[i][0]) { p = lerp(K[i - 1][1], K[i][1], eio(seg(t, K[i - 1][0], K[i][0]))); break; }
  if (t < K[0][0]) p = 0;
  const m = Math.floor(p), fr = p - m;
  const head = m < n - 1 ? [lerp(px(m), px(m + 1), fr), lerp(py(vals[m]), py(vals[m + 1]), fr)] : [px(n - 1), py(vals[n - 1])];
  // ÁREA. Con `zones` el relleno se parte en tramos de color: el de la caída en rojo y el de la
  // recuperación en verde, que es la gráfica que pidió JP el 11 dic 2026 ("toda la gráfica de
  // color rojo... y del punto rojo en adelante, verde"). Sin zonas, el azul de siempre.
  const zonaDe = i => (opt.zones || []).find(z => i > z.i0 && i <= z.i1);
  const area = (i0, i1, col) => {
    const hasta = Math.min(i1, m); if (hasta < i0 && p < i0) return;
    C.beginPath(); C.moveTo(px(i0), box.y1);
    for (let i = i0; i <= hasta; i++) C.lineTo(px(i), py(vals[i]));
    if (p > i0 && p < i1) C.lineTo(head[0], head[1]), C.lineTo(head[0], box.y1);
    else C.lineTo(px(Math.min(i1, Math.max(i0, Math.floor(p)))), box.y1);
    C.closePath();
    const g = C.createLinearGradient(0, box.y0, 0, box.y1);
    g.addColorStop(0, rgba(col, .42)); g.addColorStop(1, rgba(col, .06));
    C.fillStyle = g; C.fill();
  };
  if (opt.zones && opt.zones.length) opt.zones.forEach(z => area(z.i0, z.i1, dkL ? claro(toneC(z.tone)) : toneC(z.tone)));
  else area(0, n - 1, dkL ? B.arena : B.azul);
  // línea: el color lo manda la zona; sin zonas, los tramos de bajada en terracota
  C.lineCap = 'round'; C.lineJoin = 'round';
  for (let i = 1; i <= Math.ceil(p); i++) {
    const k = i <= m ? 1 : fr; if (k <= 0) continue;
    const x0 = px(i - 1), y0 = py(vals[i - 1]), x1 = lerp(x0, px(i), k), y1 = lerp(y0, py(vals[i]), k);
    const z = zonaDe(i);
    const dn = opt.toneSegments && vals[i] < vals[i - 1] * (1 - (opt.toneThreshold || 0));
    C.strokeStyle = z ? (dkL ? claro(toneC(z.tone)) : toneC(z.tone)) : dn ? (dkL ? '#F0A58C' : B.terracota) : trazo;
    C.lineWidth = opt.thick || 5; C.beginPath(); C.moveTo(x0, y0); C.lineTo(x1, y1); C.stroke();
  }
  if (opt.dots) for (let i = 0; i <= m; i++) { C.fillStyle = trazo; C.beginPath(); C.arc(px(i), py(vals[i]), 6, 0, 7); C.fill(); }
  // cabeza
  if (t > K[0][0]) { const pulse = (t * 1.2) % 1;
    C.strokeStyle = rgba(dkL ? B.mostaza : B.azul, 1 - pulse); C.lineWidth = 3; C.beginPath(); C.arc(head[0], head[1], 12 + 22 * pulse, 0, 7); C.stroke();
    C.fillStyle = dkL ? B.mostaza : B.azul; C.beginPath(); C.arc(head[0], head[1], 12, 0, 7); C.fill(); }
  return { px, py, p, vals, head, n };
}
function niceStep(r) { const e = Math.pow(10, Math.floor(Math.log10(r))), f = r / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
function idxOf(pts, date) { let best = 0; for (let i = 0; i < pts.length; i++) if (pts[i][0] <= date) best = i; return best; }
function pin(t, x, y, m, col, inks) {                            // la etiqueta ya trae su sitio (carril + reserva)
  const k = seg(t, m.t, m.t + .45); if (k <= 0) return;
  const e = ex(k), codo = m.punta + (m.punta < y ? 22 : -22);      // baja recta por su X (una curva solo la toca en su punto) y dobla al final
  C.save(); C.globalAlpha *= k;
  C.strokeStyle = col; C.lineWidth = 3; C.setLineDash([7, 8]); C.beginPath(); C.moveTo(x, y); C.lineTo(x, lerp(y, codo, e));
  if (k >= 1) C.lineTo(m.cx, m.punta); C.stroke(); C.setLineDash([]);
  C.fillStyle = B.arena; C.strokeStyle = col; C.lineWidth = 4; C.beginPath(); C.arc(x, y, 10, 0, 7); C.fill(); C.stroke();
  if (m.label) rise(m.label, m.cx, m.ly, k, { f: F.d, w: m.w || 600, s: m.ls, al: 'center', c: col });
  if (m.sub) rise(m.sub, m.cx, m.sy, seg(t, m.t + .15, m.t + .6), { f: F.b, w: 500, s: m.ss, al: 'center', c: inks || B.g4 });
  C.restore();
}

R.price = (s, t) => {
  kicker(s.kicker || 'Últimos 12 meses', 90, 360, s.t0 + .1, t, B.negro);
  const first = S[0][1], lastv = S[S.length - 1][1];
  const pt = s.title || `De $${fmtNum(first, 0)} a $${fmtNum(lastv, 0)}`;
  rise(pt, 90, 480, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(pt, F.d, 800, 84, 900) });
  if (s.subtitle) rise(s.subtitle, 90, 545, seg(t, s.t0 + .4, s.t0 + 1), { f: F.b, w: 500, s: fit(s.subtitle, F.b, 500, 40, 900, 26), c: B.g3 });
  const box = { x0: 90, x1: 930, y0: 760, y1: 1200 };
  const marks = (s.annotations || []).map(a => ({ ...a, i: idxOf(S, a.date), t: typeof a.cue === 'number' ? a.cue : s.t0 + 1.5 }));
  const endT = typeof s.cue_end === 'number' ? s.cue_end : Math.max(...marks.map(m => m.t), s.t0 + 1) + 1.2;
  const mitad = (Math.max(...S.map(p => p[1])) + Math.min(...S.map(p => p[1]))) / 2;
  marks.forEach(m => { m.dir = m.dir || (S[m.i][1] > mitad ? -1 : 1); });
  reserva(S, marks, box, { techo: s.subtitle ? 575 : 520, piso: (s.chips || []).length ? 1272 : PISO });
  const G = lineChart(s, t, S, box, { marks, endT: Math.min(endT, s.t1 - .8), toneSegments: false });
  marks.forEach(m => pin(t, G.px(m.i), G.py(S[m.i][1]), m, toneC(m.tone)));
  (s.chips || []).forEach((c, i) => {
    const tc = typeof c.cue === 'number' ? c.cue : s.t1 - 2.2 + i * .25, k = seg(t, tc, tc + .45); if (k <= 0) return;
    const w = 280, x = 90 + i * 310, y = 1300;
    C.save(); C.globalAlpha *= k; C.translate(0, (1 - ex(k)) * 30);
    rr(x, y, w, 150, 20); C.fillStyle = 'rgba(255,255,255,.4)'; C.fill(); C.strokeStyle = B.negro; C.lineWidth = 2; C.stroke();
    txt(c.label.toUpperCase(), x + 24, y + 46, { f: F.b, w: 500, s: 24, ls: 2, c: B.g4 });
    txt(c.value, x + 24, y + 116, { f: F.d, w: 800, s: 50, c: toneC(c.tone) }); C.restore();
  });
};

R.zoom = (s, t) => {
  const N = s.sessions || 15, pts = S.slice(-N);
  kicker(s.kicker || `Últimas ${N} sesiones`, 90, 360, s.t0 + .1, t, B.negro);
  const zt = s.title || `${fmtD(pts[0][0])} → ${fmtD(pts[N - 1][0])}`;
  rise(zt, 90, 470, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(zt, F.d, 800, 72, 600) });
  const box = { x0: 100, x1: 920, y0: 640, y1: 1010 }, vb = { y0: 1060, y1: 1200 };
  const marks = (s.events || []).map(e => ({ ...e, i: idxOf(pts, e.date), t: typeof e.cue === 'number' ? e.cue : s.t0 + 1.5 }));
  const endT = Math.min(s.t1 - .8, Math.max(...marks.map(m => m.t), s.t0 + 1) + 1.6);
  marks.forEach(m => { m.dir = m.dir || 1; });
  const conVol = s.show_volume !== false, hueco = conVol ? 246 : 62;   // volumen + fechas: la franja de etiquetas va debajo de las dos
  reserva(pts, marks, box, { techo: 500, debajo: hueco });
  if (conVol) { vb.y0 = box.y1 + 50; vb.y1 = box.y1 + 190; } else vb.y1 = box.y1 + 6;
  const G = lineChart(s, t, pts, box, { marks, endT, toneSegments: true, dots: true, thick: 6 });
  // precio en vivo
  const m = Math.floor(G.p), cur = m < N - 1 ? lerp(pts[m][1], pts[m + 1][1], G.p - m) : pts[N - 1][1], chg = (cur / pts[0][1] - 1) * 100;
  const ka = seg(t, s.t0 + .4, s.t0 + .9);
  txt('$' + fmtNum(cur, 2), 990, 360, { f: F.d, w: 800, s: 54, al: 'right', a: ka });
  txt((chg >= 0 ? '+' : '−') + Math.abs(chg).toFixed(1) + '%', 990, 410, { f: F.b, w: 700, s: 38, al: 'right', c: chg < 0 ? B.terracota : B.musgo, a: ka });
  // volumen
  if (s.show_volume !== false) {
    const vmax = Math.max(...pts.map(p => p[2])), ev = new Set(marks.map(x => x.i));
    { const xs = marks.filter(m => m.dir > 0).map(m => G.px(m.i)), w = tw('VOLUMEN', F.b, 500, 20, 2);   // donde no baje ninguna guía
      const x = [box.x0, box.x0 + 160, box.x0 + 320, box.x1 - w].find(x => !xs.some(v => v > x - 14 && v < x + w + 14));
      if (x != null) txt('VOLUMEN', x, vb.y0 - 12, { f: F.b, w: 500, s: 20, ls: 2, c: B.g4 }); }
    pts.forEach((p, i) => { const g = cl(G.p - i + 1); if (g <= 0) return; const h = p[2] / vmax * (vb.y1 - vb.y0) * eo(g);
      C.fillStyle = ev.has(i) ? B.terracota : rgba(B.azul, .45); rr(G.px(i) - 18, vb.y1 - h, 36, h, 6); C.fill(); });
  }
  // la fecha del eje no se escribe donde baja la guía de una marca: esa marca ya trae su fecha
  [0, Math.floor((N - 1) / 2), N - 1].filter(i => !marks.some(m => m.dir > 0 && Math.abs(G.px(m.i) - G.px(i)) < 60)).forEach(i => txt(fmtD(pts[i][0]), G.px(i), vb.y1 + 40, { f: F.b, w: 500, s: 24, al: 'center', c: B.g4 }));
  marks.forEach(mm => { const v = pts[mm.i][1]; pin(t, G.px(mm.i), G.py(v), mm, toneC(mm.tone || (mm.i > 0 && v < pts[mm.i - 1][1] ? 'down' : 'up'))); });
};

R.news = (s, t) => {
  const dkN = isDarkBg(themeOf(s)), inkN = dkN ? B.arena : B.negro;   // sobre negro, el texto iba en negro
  kicker(s.kicker || 'La noticia', 90, 360, s.t0 + .1, t, inkN);
  const ni = img(s.image), off = ni ? 430 : 0;
  if (ni) { const k = seg(t, s.t0 + .1, s.t0 + .8), [fx, fy] = focus(s);
    C.save(); rr(90, 400, 900, 380 * ex(k), 26); C.clip(); cover(ni, 90, 400, 900, 380, kb(s, t), fx, fy); C.restore();
    credit(s, s.image, 90, 808, dkN ? rgba(B.arena, .7) : B.g4, 'left', .8 * k); }
  const hl = wrap(s.headline || '', F.d, 600, 60, 900);
  riseLines(hl, 90, 480 + off, 76, s.t0 + .25, t, { f: F.d, w: 600, s: 60, c: inkN });
  let y = 480 + off + hl.length * 76 + 60;
  const kc = seg(t, s.t0 + .6, s.t0 + 1.1);
  C.save(); C.globalAlpha *= kc; C.fillStyle = inkN; C.fillRect(90, y - 30, 900 * ex(kc), 2); C.restore();
  y += 50;
  (s.bullets || []).forEach((b, i) => {
    const tc = typeof b.cue === 'number' ? b.cue : s.t0 + 1.4 + i * 1.2, k = seg(t, tc, tc + .5); if (k <= 0) return;
    const lines = wrap(b.text, F.b, 700, 46, 800);
    C.save(); C.globalAlpha *= k; C.translate((1 - ex(k)) * 40, 0);
    const bf = BR ? B.azul : b.tone ? toneC(b.tone) : B.azul;   // con brand_colors, todas las viñetas en el color de la empresa
    C.fillStyle = bf; C.beginPath(); C.arc(116, y - 15, 26, 0, 7); C.fill();
    txt(String(i + 1), 116, y - 3, { f: F.d, w: 800, s: 28, al: 'center', c: BR ? inkOn(bf) : B.arena });
    lines.forEach((l, j) => txt(l, 170, y + j * 56, { f: F.b, w: 700, s: 46, c: inkN }));
    // El sub se partía: se dibujaba en UNA línea con txt() mientras el texto de arriba sí usaba wrap(),
    // así que cualquier sub largo se salía por la derecha (JP, 21 nov 2026 — regla de la maquetación).
    const subl = b.sub ? wrap(b.sub, F.b, 400, 34, 820) : [];
    subl.forEach((l, j) => txt(l, 170, y + lines.length * 56 - 4 + j * 42, { f: F.b, w: 400, s: 34, c: dkN ? rgba(B.arena, .72) : B.g4, a: seg(t, tc + .4, tc + .9) }));
    C.restore();
    y += lines.length * 56 + (b.sub ? 70 + (subl.length - 1) * 42 : 30) + 40;
  });
  // la fuente la dibuja el pie de página global (ver drawScene)
};

R.bars = (s, t) => {
  kicker(s.kicker || 'Resultados trimestrales', 90, 360, s.t0 + .1, t, B.negro);
  const bt = s.title || 'Ingresos y utilidad neta';
  rise(bt, 90, 470, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(bt, F.d, 800, 70, 900) });
  const Q = (s.quarters || D.quarterly || []).slice(-(s.count || 6));
  const maxv = Math.max(...Q.map(q => Math.max(q.revenue || 0, Math.abs(q.net_income || 0))));
  // Los montos van en una TABLA bajo el eje, no sobre las barras: con dos barras juntas, el número de una
  // siempre caía encima de la otra ($642M contra la barra vecina).
  const x0 = 110, x1 = 970, base = 1130, top = 660, gw = (x1 - x0) / Q.length, bw = Math.min(56, gw * .32);
  const tr = cueT(s, 'cue_revenue', .9), tn = cueT(s, 'cue_net', 2.2);
  // leyenda
  [[B.azul, 'Ingresos', tr], [B.negro, 'Utilidad neta', tn]].forEach(([c, l, tt], i) => { const k = seg(t, tt - .2, tt + .3); if (k <= 0) return;
    C.save(); C.globalAlpha *= k; C.fillStyle = c; rr(90 + i * 300, 540, 34, 34, 8); C.fill(); txt(l, 140 + i * 300, 568, { f: F.b, w: 700, s: 34 }); C.restore(); });
  C.fillStyle = B.negro; C.fillRect(x0 - 20, base, x1 - x0 + 40, 2);
  Q.forEach((q, i) => {
    const cx = x0 + gw * (i + .5), last = i === Q.length - 1;
    const kr = eo(seg(t, tr + i * .1, tr + i * .1 + .7)), kn = eo(seg(t, tn + i * .1, tn + i * .1 + .7));
    const hr = (q.revenue || 0) / maxv * (base - top) * kr, hn = Math.abs(q.net_income || 0) / maxv * (base - top) * kn;
    C.fillStyle = B.azul; rr(cx - bw - 4, base - hr, bw, hr, [10, 10, 0, 0]); C.fill();
    C.fillStyle = (q.net_income || 0) < 0 ? B.terracota : B.negro; rr(cx + 4, base - hn, bw, hn, [10, 10, 0, 0]); C.fill();
    const celda = (v, y, c, a) => { const m_ = money(v, Math.abs(v) >= 1e9 ? 1 : 0).replace(' ', ''); txt(m_, cx, y, { f: F.b, w: 700, s: fit(m_, F.b, 700, 30, gw - 14, 18), al: 'center', c, a }); };
    if (q.revenue != null) celda(q.revenue, base + 104, B.azul, seg(kr, .7, 1));
    if (q.net_income != null) celda(q.net_income, base + 150, q.net_income < 0 ? B.terracota : B.negro, seg(kn, .7, 1));
    const d = new Date(q.period + 'T00:00:00Z'), qq = Math.floor(d.getUTCMonth() / 3) + 1;
    txt(`T${qq} '${String(d.getUTCFullYear()).slice(2)}`, cx, base + 44, { f: F.b, w: last ? 700 : 500, s: 26, al: 'center', c: last ? B.negro : B.g4, a: seg(t, s.t0 + .5, s.t0 + 1) });
    if (last && s.note) { const k = seg(t, cueT(s, 'cue_note', 3.4), cueT(s, 'cue_note', 3.4) + .5); if (k > 0) { C.save(); C.globalAlpha *= k; C.fillStyle = B.mostaza; C.fillRect(cx - gw / 2 + 6, base + 166, gw - 12, 5); C.restore(); } }
  });
  if (s.note) { const tc = cueT(s, 'cue_note', 3.4);
    rise(s.note, 90, 1366, seg(t, tc, tc + .6), { f: F.d, w: 600, s: fit(s.note, F.d, 600, 52, 900, 32), c: toneC(s.note_tone || 'up') });
    if (s.note_sub) rise(s.note_sub, 90, 1420, seg(t, tc + .2, tc + .8), { f: F.b, w: 500, s: fit(s.note_sub, F.b, 500, 36, 900, 24), c: B.g4 }); }
};

// ---------------- COLUMNAS VERTICALES con eje X y eje Y (regla del 20 nov 2026, repetida por JP el 11 dic) ----------------
// Para COMPARAR cantidades. `ranking` (barras horizontales) sigue existiendo para listas con logo; esto es la gráfica.
// rows: [{name, value, tone?, text?, cue?}] · suffix · base/top mueven el área de dibujo.
R.columnas = (s, t) => {
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .62) : B.g4;
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const tf = fitLines(s.title || '', F.d, 800, 76, 900, 2, 48), lh = Math.round(tf.size * 1.14);
  riseLines(tf.lines, 90, 480, lh, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size, c: ink });
  let y = 480 + (tf.lines.length - 1) * lh;                       // todo cuelga del final REAL del título
  if (s.sub) { const sf = fitLines(s.sub, F.b, 500, 42, 900, 2, 28), slh = Math.round(sf.size * 1.3);
    riseLines(sf.lines, 90, y + 66, slh, s.t0 + .4, t, { f: F.b, w: 500, s: sf.size, c: soft });
    y += 66 + (sf.lines.length - 1) * slh; }
  const rows = (s.rows || []).slice(0, 6); if (!rows.length) return;
  const base = Math.min(s.base || 1290, PISO - (s.note ? 150 : 86)), top = Math.max(y + 140, 780);
  const mx = Math.max(1e-9, ...rows.map(r => Math.abs(r.value)));
  const step = niceStep(mx / 4);                                   // eje Y: rejilla tenue rotulada
  // El rótulo del eje Y cuelga a la IZQUIERDA del eje, así que su ancho decide dónde puede empezar la
  // gráfica. Con valores de seis cifras ("600,000") se salía del lienzo en cuanto la cámara hacía su
  // zoom del 4.5% y se leía "0,000" (17 dic 2026). Es la regla de que nada se ancla a una X fija si lo
  // que cuelga de ella cambia de ancho, vista desde el otro lado.
  let ejeW = 0;
  for (let v = step; v <= mx * 1.02; v += step) ejeW = Math.max(ejeW, tw(fmtNum(v, 0) + (s.suffix || ''), F.b, 500, 24));
  const x0 = Math.max(140, 104 + ejeW), x1 = 960, gw = (x1 - x0) / rows.length, bw = Math.min(s.bar_w || 150, gw * .62);
  C.save(); C.strokeStyle = dk ? rgba(B.arena, .16) : B.grid; C.lineWidth = 2;
  for (let v = step; v <= mx * 1.02; v += step) { const yy = base - v / mx * (base - top);
    C.beginPath(); C.moveTo(x0 - 28, yy); C.lineTo(x1, yy); C.stroke();
    txt(fmtNum(v, 0) + (s.suffix || ''), x0 - 42, yy + 8, { f: F.b, w: 500, s: 24, al: 'right', c: soft }); }
  C.restore();
  C.fillStyle = ink; C.fillRect(x0 - 28, top - 24, 3, base - top + 26); C.fillRect(x0 - 28, base, x1 - x0 + 28, 5);
  // Unidad de la pila: sale del ALTO del cuadro, no del ancho de la barra (JP, 29 nov 2026).
  const icono = n => n && typeof ICON !== 'undefined' && ICON[n] ? n : null;
  const uh = (base - top) / (s.unidades || 7);
  rows.forEach((r, i) => {
    const tc = typeof r.cue === 'number' ? r.cue : s.t0 + .9 + i * .5, k = eo(seg(t, tc, tc + 1.7)); if (k <= 0) return;
    // LATIDO: terminada de crecer, la columna no se queda muerta; respira (14 dic 2026).
    const viva = k >= 1 ? resp(t, .45, .022, i * .4) : 1;
    const cx = x0 + gw * (i + .5), h = Math.abs(r.value) / mx * (base - top) * k * viva;
    const col = r.tone ? toneC(r.tone) : (dk ? B0.azulClaro : B0.azul);
    const ic = icono(r.icon || s.pila);
    if (ic) {                                                      // la columna hecha de la COSA
      C.save(); C.globalAlpha *= .20; C.fillStyle = col; rr(cx - bw / 2, base - h, bw, h, [14, 14, 0, 0]); C.fill(); C.restore();
      pila(ic, cx, base, Math.min(uh, bw * .92 / ICON[ic].ar), h, col, ink, t - s.t0 + i * .7);
    } else { C.fillStyle = col; rr(cx - bw / 2, base - h, bw, h, [14, 14, 0, 0]); C.fill(); }
    C.fillStyle = ink; C.fillRect(cx - 2, base, 4, 14);            // marca del eje X, una por categoría
    const nm = r.name || ''; txt(nm, cx, base + 66, { f: F.b, w: 700, s: fit(nm, F.b, 700, 32, gw - 14, 20), al: 'center', c: ink, a: k });
    // 48 px de aire, no 26, y sin vaivén: pegado al tope de la barra el número se leía montado
    // (JP, 1 ene 2027: "tiene que estar totalmente separado una de otra en todos los videos").
    if (k > .9) txt(r.text != null ? r.text : fmtNum(r.value, 0) + (s.suffix || ''), cx, base - h - 48,
      { f: F.d, w: 800, s: fit(String(r.text != null ? r.text : fmtNum(r.value, 0) + (s.suffix || '')), F.d, 800, 46, gw - 12, 22), al: 'center', c: r.tone ? toneC(r.tone) : ink });   // el valor no se escribe hasta que la columna llegó
  });
  if (s.note) { const tc = cueT(s, 'cue_note', 3.2);
    rise(s.note, 90, base + 150, seg(t, tc, tc + .6), { f: F.b, w: 500, s: fit(s.note, F.b, 500, 34, 900, 22), c: soft }); }
};

// ---------------- ESCALERA: un número que crece y el personaje que lo sube ----------------
// La regla permanente de JP del 20 nov 2026 ("ventas, ingresos, algo que crece año con año → el
// personaje SUBE unas escaleras, y cada escalón es un año o un periodo") existía SOLO en el motor
// de largos (`long.js`, 16:9). En vertical no estaba, y es justo el visual de "La cuenta", que es
// la pieza más vista del canal (104,976 vistas). Portada el 14 dic 2026.
// pasos: [{label, value, tone?, cue?, icon?}] · el anfitrión sube con `host` (act "camina").
const AIRE_HOST = 60;      // aire mínimo entre la cabeza del personaje y el número de su escalón
R.escalera = (s, t) => {
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .62) : B.g4;
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const tf = fitLines(s.title || '', F.d, 800, 76, 900, 2, 48), lh = Math.round(tf.size * 1.14);
  riseLines(tf.lines, 90, 480, lh, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size, c: ink });
  let y = 480 + (tf.lines.length - 1) * lh;
  if (s.sub) { const sf = fitLines(s.sub, F.b, 500, 42, 900, 2, 28), slh = Math.round(sf.size * 1.3);
    riseLines(sf.lines, 90, y + 66, slh, s.t0 + .4, t, { f: F.b, w: 500, s: sf.size, c: soft });
    y += 66 + (sf.lines.length - 1) * slh; }
  const pasos = (s.pasos || []).slice(0, 6), n = pasos.length; if (!n) return;
  const x0 = 110, x1 = 970, baseY = s.base || 1330;
  // Con personaje la escalera se hace MÁS BAJA, para que encima del escalón más alto quepan su
  // cuerpo y el número de ese escalón sin tocarse ni meterse en el bloque de título (24 dic 2026).
  const hostPedido = isHost(s) ? ((typeof s.host === 'object' ? s.host.size : 0) || 280) : 0;
  const topY = Math.min(Math.max(y + 180, 840, hostPedido ? y + 96 + AIRE_HOST + hostPedido : 0), baseY - 200);
  const sw = (x1 - x0) / n, sh = (baseY - topY) / n, HUELLA = 16;
  // El avance se calcula ANTES de dibujar, porque hay que saber en qué escalón va el personaje: el
  // valor de ESE escalón se escribe por encima de su cabeza. Centrado como los demás, JP se paraba
  // justo encima y el número se leía "$6[JP]M" (19 dic 2026).
  const ks = pasos.map((p, i) => eo(seg(t, typeof p.cue === 'number' ? p.cue : cueT(s, 'cue_pasos', 1) + i * 1.0,
    (typeof p.cue === 'number' ? p.cue : cueT(s, 'cue_pasos', 1) + i * 1.0) + .55)));
  const avance = ks.reduce((a, b) => a + b, 0);
  const hostPaso = isHost(s) ? Math.round(Math.max(0, Math.min(n - 1, avance - 1))) : -1;
  // El valor va SIEMPRE encima de su escalón, como los demás: nunca dentro de la columna
  // (JP, 24 dic 2026: "ningún data label puede estar sobre la columna"). Si el personaje no cabe
  // entre el escalón y ese número, el que se encoge es el personaje, no el número el que se mete.
  let hostSize = hostPedido;
  if (hostPaso >= 0) {
    const topePaso = baseY - (hostPaso + 1) * sh;          // altura final de SU escalón
    const libre = topePaso - (y + 96) - AIRE_HOST;         // lo que queda bajo el bloque de título
    if (libre < hostSize) hostSize = Math.max(110, libre);
  }
  pasos.forEach((p, i) => {
    const tc = typeof p.cue === 'number' ? p.cue : cueT(s, 'cue_pasos', 1) + i * 1.0;
    const k = ks[i]; if (k <= 0) return;
    const px = x0 + i * sw, alto = (i + 1) * sh;
    // el escalón crece desde su base y después respira, como las columnas
    const viva = k >= 1 ? resp(t, .5, .012, i * .4) : 1, h = alto * k * viva;
    const col = p.tone ? toneC(p.tone) : (i === n - 1 ? B.mostaza : (dk ? B0.azulClaro : B0.azul));
    C.save(); C.globalAlpha *= Math.min(1, k * 1.4);
    const ic = p.icon || s.pila;
    if (ic && typeof ICON !== 'undefined' && ICON[ic]) {
      C.save(); C.globalAlpha *= .22; C.fillStyle = col; rr(px + 7, baseY - h, sw - 14, h, 12); C.fill(); C.restore();
      pila(ic, px + sw / 2, baseY, Math.min(sh * .92, (sw - 20) / ICON[ic].ar), h, col, ink, t - s.t0 + i * .6);
    } else {
      C.fillStyle = col; rr(px + 7, baseY - h, sw - 14, h, 12); C.fill();
      C.fillStyle = dk ? 'rgba(235,230,186,.22)' : 'rgba(255,255,255,.34)';
      rr(px + 7, baseY - h, sw - 14, Math.min(HUELLA, h), 6); C.fill();          // la huella: da relieve
    }
    const lt = fitLines(p.label || '', F.b, 700, 34, sw - 16, 2, 20);
    lt.lines.forEach((l, j) => txt(l, px + sw / 2, baseY + 62 + j * Math.round(lt.size * 1.16),
      { f: F.b, w: 700, s: lt.size, al: 'center', c: ink, a: seg(t, tc + .15, tc + .55) }));
    // El valor del escalón donde va el personaje sube por encima de su cabeza, con aire medido.
    // Nunca se mete dentro del escalón: el hueco ya se garantizó encogiendo al personaje arriba
    // (24 dic 2026; antes se metía dentro y se leía encimado con la columna).
    let ly = baseY - h - 24;
    if (i === hostPaso) ly = Math.max(Math.min(ly, baseY - h - hostSize - AIRE_HOST), y + 96);
    if (p.value != null) txt(String(p.value), px + sw / 2, ly + vaiven(t, .4, 3, i * .5),
      { f: F.d, w: 800, s: fit(String(p.value), F.d, 800, 44, sw + 20, 24), al: 'center',
        c: col, a: seg(t, tc + .35, tc + .75) });
    C.restore();
  });
  C.fillStyle = ink; C.fillRect(x0 - 24, baseY, x1 - x0 + 24, 5);                 // eje X: nadie flota
  // El personaje SUBE: va en el escalón que acaba de aparecer, con los pies sobre su huella.
  if (isHost(s)) {
    const o = typeof s.host === 'object' ? s.host : (s.host = {});
    const pr = Math.max(0, Math.min(n - 1, avance - 1)), size = hostSize;
    const hx = x0 + pr * sw + sw / 2, hy = baseY - (Math.floor(pr) + 1) * sh - (pr % 1) * sh + 12;
    const [sx, sy] = camPt(s, t, hx, hy);
    o.size = size; o.x = sx - size / 2; o.y = sy;
  }
};

// ---------------- CURVA de precio a partir de puntos EN LÍNEA ----------------
// `price` solo sabe leer la serie de data.json (una empresa real). Esto explica una MECÁNICA
// —una caída y lo que cuesta volver— sin nombrar ninguna acción. JP, 11 dic 2026.
// points: [valor, ...] o [[x, valor], ...] · marks: [{i, label, value?, tone, cue, dir}]
R.curva = (s, t) => {
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .62) : B.g4;
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const tf = fitLines(s.title || '', F.d, 800, 78, 900, 2, 48), lh = Math.round(tf.size * 1.14);
  riseLines(tf.lines, 90, 490, lh, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size, c: ink });
  let y = 490 + (tf.lines.length - 1) * lh;
  if (s.sub) { const sf = fitLines(s.sub, F.b, 500, 42, 900, 2, 28), slh = Math.round(sf.size * 1.3);
    riseLines(sf.lines, 90, y + 64, slh, s.t0 + .4, t, { f: F.b, w: 500, s: sf.size, c: soft });
    y += 64 + (sf.lines.length - 1) * slh; }
  const pts = (s.points || []).map((p, i) => Array.isArray(p) ? p : [i, p]);
  if (pts.length < 2) return;
  // Con el carrito, la gráfica EMPIEZA más abajo: si no, el muñeco que va montado en la cabeza de
  // la curva se mete en la banda del rótulo y le come el subtítulo (visto el 14 dic 2026 en el
  // cuadro completo: "ilustrati…"). La franja de arriba es del texto, siempre.
  const conHost = isHost(s) && s.carrito !== false;
  const box = { x0: 120, x1: 960, y0: Math.max(y + 130, conHost ? 930 : 790), y1: s.base || 1330 };
  const marks = (s.marks || []).map(m => ({ ...m, i: Math.max(0, Math.min(pts.length - 1, m.i | 0)),
    t: typeof m.cue === 'number' ? m.cue : s.t0 + 1.5 }));
  // El trazo ocupa CASI TODA la escena, no los primeros 2.5 s. Antes la curva terminaba de dibujarse
  // y se quedaba congelada el resto (14 dic 2026: "una escena larga no es mala por larga; lo que la
  // mata es que no pase nada dentro"). Con el carrito encima, además, es el personaje el que avanza.
  const endT = typeof s.cue_end === 'number' ? s.cue_end
    : Math.max(s.t0 + 1.6, ...marks.map(m => m.t), (s.t1 || s.t0 + 8) - 1.2);
  // ZONAS: tramos de la curva con su propio color y su propia etiqueta. La etiqueta vive DENTRO
  // del ancho de su zona, sin línea de conexión, así que no hay forma de que cruce la de al lado
  // (JP, 11 dic 2026: "no pueden interrumpir nada los data labels de otro").
  const zones = (s.zones || []).map(z => ({ ...z,
    i0: Math.max(0, Math.min(pts.length - 1, z.i0 | 0)),
    i1: Math.max(0, Math.min(pts.length - 1, z.i1 | 0)),
    t: typeof z.cue === 'number' ? z.cue : s.t0 + 1.2 }));
  // ZONAS y marcas comparten el mismo orden: gráfica, debajo la etiqueta grande de cada zona (con un corchete
  // que dice de qué tramo habla) y debajo las marcas. Nada se escribe dentro del área.
  marks.forEach(m => { m.dir = m.dir || 1; });
  const px0 = i => box.x0 + (box.x1 - box.x0) * i / (pts.length - 1);
  zones.forEach(z => { z.x = (px0(z.i0) + px0(z.i1)) / 2; z.w = 800; });
  const ZC = carril(zones, { size: 66, sub: 32 }), zAlto = ZC.alto ? ZC.alto + 48 : 0;
  const notaAlto = s.note ? 62 : 0;
  box.y1 = Math.min(box.y1, PISO - notaAlto - zAlto);
  reserva(pts, marks, box, { techo: y + 24, piso: PISO - notaAlto, debajo: zAlto, cabeza: conHost ? (typeof s.host === 'object' && s.host.size || 200) + 24 : 0 });
  if (box.y1 - box.y0 < 230) box.y0 = Math.max(y + 60, box.y1 - 230);
  const G = lineChart(s, t, pts, box, { marks, zones, endT: Math.min(endT, (s.t1 || endT + 1) - .6),
    toneSegments: !zones.length, thick: s.thick || 7, dots: !!s.dots });
  zones.forEach(z => {
    const k = seg(t, z.t, z.t + .5); if (k <= 0) return;
    const col = dk ? claro(toneC(z.tone)) : toneC(z.tone), xa = G.px(z.i0) + 4, xb = G.px(z.i1) - 4, yc = box.y1 + 20;
    C.save(); C.globalAlpha *= k; C.fillStyle = col; rr(xa, yc, Math.max(10, (xb - xa) * ex(k)), 7, 3.5); C.fill(); C.restore();   // el corchete
    const ly = yc + 28 + ZC.L;
    if (z.label) rise(z.label, z.cx, ly, k, { f: F.d, w: 800, s: z.ls, al: 'center', c: col });
    if (z.sub) rise(z.sub, z.cx, ly + ZC.S + 12, seg(t, z.t + .15, z.t + .65), { f: F.b, w: 500, s: z.ss, al: 'center', c: dk ? B.arena : col });
  });
  // EL CARRITO (JP, 20 nov 2026, regla permanente: "una curva con movimiento → el personaje va en
  // un carrito sobre la línea; sube con ella, se le cae encima cuando baja"). Llevaba 24 días
  // escrita y solo existía en el motor de largos. El anfitrión 3D se coloca en la cabeza de la
  // curva cuadro a cuadro; `drawHost` ya respeta x/y/size, igual que en `long.js`.
  if (conHost) {
    const o = typeof s.host === 'object' ? s.host : (s.host = {});
    const size = o.size || 200, hx = G.head[0], hy = G.head[1];
    const rw = 22, plat = 14;
    C.save(); C.globalAlpha *= seg(t, s.t0 + .5, s.t0 + 1.1);
    C.fillStyle = ink; rr(hx - 52, hy - plat, 104, plat, 6); C.fill();          // plataforma
    const giro = (G.p / Math.max(1, G.n - 1)) * 26;                             // las ruedas giran con el avance
    [-32, 32].forEach(dx => { C.fillStyle = ink; C.beginPath(); C.arc(hx + dx, hy + rw - 2, rw, 0, 7); C.fill();
      C.strokeStyle = rgba(B.arena, .85); C.lineWidth = 4; C.beginPath();
      C.moveTo(hx + dx - Math.cos(giro) * rw * .7, hy + rw - 2 - Math.sin(giro) * rw * .7);
      C.lineTo(hx + dx + Math.cos(giro) * rw * .7, hy + rw - 2 + Math.sin(giro) * rw * .7); C.stroke(); });
    C.restore();
    const [sx, sy] = camPt(s, t, hx, hy - plat + 6);                // compensa la deriva de drawScene
    o.size = size; o.x = sx - size / 2; o.y = sy;
  }
  marks.forEach(m => pin(t, G.px(m.i), G.py(pts[m.i][1]), m, dk ? claro(toneC(m.tone)) : toneC(m.tone), soft));
  if (s.note) { const tc = cueT(s, 'cue_note', 3.4);
    rise(s.note, 90, PISO, seg(t, tc, tc + .6), { f: F.b, w: 500, s: fit(s.note, F.b, 500, 36, 900, 22), c: soft }); }
};

// ---------------- PIE CHART: repartir un todo en sus partes ----------------
// JP lo pidió por su nombre el 11 dic 2026 en la lista de lo que cuenta como visual.
// Es la gráfica para "de cada 100 pesos, X se va en...". Para comparar cantidades entre sí
// sigue mandando `columnas`: un pie con seis porciones no se lee y es el error clásico.
// slices: [{name, value, tone?, text?}] · hole (0 = pastel macizo, .55 = dona)
R.pie = (s, t) => {
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .62) : B.g4;
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const tf = fitLines(s.title || '', F.d, 800, 76, 900, 2, 48), lh = Math.round(tf.size * 1.14);
  riseLines(tf.lines, 90, 480, lh, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size, c: ink });
  let y = 480 + (tf.lines.length - 1) * lh;
  if (s.sub) { const sf = fitLines(s.sub, F.b, 500, 42, 900, 2, 28), slh = Math.round(sf.size * 1.3);
    riseLines(sf.lines, 90, y + 66, slh, s.t0 + .4, t, { f: F.b, w: 500, s: sf.size, c: soft });
    y += 66 + (sf.lines.length - 1) * slh; }

  const sl = (s.slices || []).slice(0, 5); if (!sl.length) return;   // más de 5 porciones no se leen
  const tot = sl.reduce((a, r) => a + Math.abs(r.value), 0) || 1;
  // El pastel se ENCOGE hasta que la leyenda quepa encima del pie de fuente (y=1508).
  // Con radio fijo, la primera fila de la leyenda caía justo sobre "Fuente: ..." (JP, 11 dic 2026:
  // cada cosa necesita su espacio medido), y el radio no es un dato: es lo que sobra.
  // La leyenda se ANCLA ABAJO (su última fila termina en LEG_BOT, muy por encima del pie de
  // fuente de y=1508) y el pastel vive en lo que queda entre el subtítulo y la leyenda. Antes se
  // encogía el pastel contra un tope de 1460 y la última fila seguía cayendo sobre "Fuente: ..."
  // (visto el 14 dic 2026 en el cuadro completo, no en la hoja de contacto).
  const LEG_BOT = 1396, ROW = 64, cx = 540;
  const legTop = LEG_BOT - sl.length * ROW;                          // dónde empieza la leyenda
  const top = y + 110;                                               // debajo del subtítulo
  let R_ = s.radius || Math.min(285, Math.max(120, Math.floor((legTop - 40 - top) / 2)));
  let cy = Math.max(top + R_, (top + legTop - 40) / 2);
  const hole = s.hole == null ? .52 : s.hole;                        // dona por defecto: deja sitio al total
  const PAL = [dk ? B0.azulClaro : B0.azul, B.mostaza, B.terracota, B.musgo, dk ? rgba(B.arena, .5) : B.g4];
  const t0 = cueT(s, 'cue_pie', .7), k = ex(seg(t, t0, t0 + 2.6));   // el pastel se BARRE, no aparece
  // Una vez barrido, el pastel GIRA despacio (4 grados/s) y la porción protagonista se separa y
  // vuelve. Sin esto la dona quedaba inmóvil 7 s (regla de la vida, 14 dic 2026).
  const gira = k >= 1 ? (t - (t0 + 2.6)) * .13 : 0;
  const prot = s.slices ? sl.reduce((b, r, i) => (r.pop ? i : b), sl.reduce((b, r, i, A) => Math.abs(r.value) > Math.abs(A[b].value) ? i : b, 0)) : 0;
  let a0 = -Math.PI / 2 + gira;
  sl.forEach((r, i) => {
    const frac = Math.abs(r.value) / tot, a1 = a0 + frac * Math.PI * 2 * k;
    if (a1 > a0) {
      const mid = (a0 + a1) / 2, sep = i === prot && k >= 1 ? 9 + vaiven(t, .33, 7) : 0;
      const ox = Math.cos(mid) * sep, oy = Math.sin(mid) * sep;
      C.beginPath(); C.moveTo(cx + ox, cy + oy); C.arc(cx + ox, cy + oy, R_, a0, a1); C.closePath();
      C.fillStyle = r.tone ? toneC(r.tone) : PAL[i % PAL.length]; C.fill();
      C.strokeStyle = th === 'sand' ? B.arena : (dk ? B.azul : B.arena); C.lineWidth = 6; C.stroke(); }
    a0 = a0 + frac * Math.PI * 2 * k;
  });
  if (hole > 0) {                                                    // el hueco, y el total dentro
    C.beginPath(); C.arc(cx, cy, R_ * hole, 0, 7); C.fillStyle = bgColor(th); C.fill();
    if (s.center) { const cs = fit(s.center, F.d, 800, 76, R_ * hole * 1.7, 34);
      txt(s.center, cx, cy + (s.center_sub ? 0 : cs * .34), { f: F.d, w: 800, s: cs, al: 'center', c: ink, a: k });
      if (s.center_sub) txt(s.center_sub, cx, cy + cs * .78,
        { f: F.b, w: 500, s: fit(s.center_sub, F.b, 500, 30, R_ * hole * 1.7, 18), al: 'center', c: soft, a: k }); }
  }
  // Leyenda DEBAJO, una fila por porción: en 1080 px de ancho no caben etiquetas alrededor del pastel
  // sin encimarse, que es justo lo que JP marcó el 11 dic.
  let ly = legTop + ROW - 24;
  sl.forEach((r, i) => {
    const kk = seg(t, t0 + .8 + i * .22, t0 + 1.4 + i * .22); if (kk <= 0) return;
    C.save(); C.globalAlpha *= kk;
    C.fillStyle = r.tone ? toneC(r.tone) : PAL[i % PAL.length]; rr(90, ly - 24, 34, 34, 10); C.fill();
    const val = r.text != null ? r.text : Math.round(Math.abs(r.value) / tot * 100) + '%';
    const vw = tw(val, F.d, 800, 42);
    txt(val, 990, ly + 4, { f: F.d, w: 800, s: 42, al: 'right', c: ink });
    const nm = r.name || '';
    txt(nm, 146, ly + 4, { f: F.b, w: 500, s: fit(nm, F.b, 500, 38, 990 - vw - 190, 24), c: soft });
    C.restore(); ly += ROW;
  });
  // La nota solo se dibuja si queda sitio por encima del pie de fuente: antes se estampaba
  // a 1660 px, encima de la píldora del subtítulo.
  if (s.note && ly + 44 <= LEG_BOT + 20) { const tc = cueT(s, 'cue_note', 4.0);
    rise(s.note, 90, ly + 44, seg(t, tc, tc + .6),
      { f: F.b, w: 500, s: fit(s.note, F.b, 500, 34, 900, 22), c: soft }); }
};

// ---------------- FÓRMULA: una cuenta DIBUJADA, no descrita ----------------
// JP, 11 dic 2026: "o una fórmula... no puede haber solamente texto, tiene que haber algo".
// La escena 3 del short de ese día decía "lo que cayó, entre lo que quedó" y la pintamos como
// un titular. Era una división: va dibujada como división.
// Se revela en cuatro tiempos, que es justo lo que llena una escena de 7 s SIN añadir palabras:
// numerador → se traza la raya → denominador → "= resultado" → el mismo cálculo con números.
// num / den / result: texto. example: {num, den, result} con las cifras.
R.formula = (s, t) => {
  const th = themeOf(s), dk = isDarkBg(th), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .62) : B.g4;
  const acc = s.tone ? toneC(s.tone) : (dk ? B.mostaza : B.terracota);
  if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, ink);
  const tf = fitLines(s.title || '', F.d, 800, 76, 900, 2, 48), lh = Math.round(tf.size * 1.14);
  riseLines(tf.lines, 90, 480, lh, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size, c: ink });
  let y = 480 + (tf.lines.length - 1) * lh;                        // cuelga del final REAL del título
  if (s.sub) { const sf = fitLines(s.sub, F.b, 500, 42, 900, 2, 28), slh = Math.round(sf.size * 1.3);
    riseLines(sf.lines, 90, y + 66, slh, s.t0 + .4, t, { f: F.b, w: 500, s: sf.size, c: soft });
    y += 66 + (sf.lines.length - 1) * slh; }

  const cx = 540, AW = 880;                                        // la fracción vive centrada y sola
  const num = s.num || '', den = s.den || ''; if (!num && !den) return;
  const sz = Math.min(fit(num, F.d, 800, 66, AW, 32), fit(den, F.d, 800, 66, AW, 32));
  const bar = Math.min(AW, Math.max(tw(num, F.d, 800, sz), tw(den, F.d, 800, sz)) + 90);
  const yTop = Math.max(y + 190, 860), yBar = yTop + Math.round(sz * .95), yDen = yBar + Math.round(sz * 1.05);

  const kN = seg(t, cueT(s, 'cue_num', .6), cueT(s, 'cue_num', .6) + .6);
  rise(num, cx, yTop, kN, { f: F.d, w: 800, s: sz, al: 'center', c: ink });
  const tB = cueT(s, 'cue_num', .6) + .5, kB = ex(seg(t, tB, tB + .5));   // la raya se TRAZA
  if (kB > 0) { C.fillStyle = acc; C.fillRect(cx - bar / 2, yBar, bar * kB, 7);
    if (kB >= 1) {                                                        // y después un brillo la recorre
      const gx = cx - bar / 2 + ((t * .42) % 1) * bar, g = C.createLinearGradient(gx - 90, 0, gx + 90, 0);
      g.addColorStop(0, rgba(acc, 0)); g.addColorStop(.5, rgba('#FFFFFF', .55)); g.addColorStop(1, rgba(acc, 0));
      C.save(); C.beginPath(); C.rect(cx - bar / 2, yBar, bar, 7); C.clip();
      C.fillStyle = g; C.fillRect(gx - 90, yBar, 180, 7); C.restore(); } }
  const kD = seg(t, cueT(s, 'cue_den', 1.5), cueT(s, 'cue_den', 1.5) + .6);
  rise(den, cx, yDen, kD, { f: F.d, w: 800, s: sz, al: 'center', c: ink });

  let yb = yDen;
  if (s.result) {                                                  // el "=" va en su PROPIA línea:
    const tR = cueT(s, 'cue_result', 2.6);                         // en vertical no caben dos bloques de lado
    const rs = fit(s.result, F.d, 800, 58, 760, 30);
    const kR = seg(t, tR, tR + .6);
    if (kR > 0) { C.save(); C.globalAlpha *= kR;
      txt('=', cx - tw(s.result, F.d, 800, rs) / 2 - 56, yDen + 150, { f: F.d, w: 800, s: rs, al: 'center', c: soft });
      C.restore(); }
    // el resultado LATE una vez revelado: es la única cifra de la lámina y se tiene que notar
    C.save(); if (kR >= 1) scaleAt(cx + 30, yDen + 150 - rs * .3, resp(t, .5, .055));
    rise(s.result, cx + 30, yDen + 150, kR, { f: F.d, w: 800, s: rs, al: 'center', c: acc });
    C.restore();
    yb = yDen + 150;
  }
  const ex_ = s.example;
  if (ex_ && ex_.num != null) {                                    // la misma cuenta, ya con cifras
    const tE = cueT(s, 'cue_example', 4.2), kE = seg(t, tE, tE + .6);
    const line = `${ex_.num} ÷ ${ex_.den}` + (ex_.result != null ? ` = ${ex_.result}` : '');
    rise(line, cx, Math.min(1560, yb + 130), kE,
      { f: F.b, w: 700, s: fit(line, F.b, 700, 44, 820, 26), al: 'center', c: soft });
    yb = Math.min(1560, yb + 130);
  }
  if (s.note) { const tc = cueT(s, 'cue_note', 5.2);
    rise(s.note, 90, Math.min(1620, yb + 110), seg(t, tc, tc + .6),
      { f: F.b, w: 500, s: fit(s.note, F.b, 500, 34, 900, 22), c: soft }); }
};

R.metric = (s, t) => {
  const dkM = isDarkBg(themeOf(s)), inkM = dkM ? B.arena : B.negro, numM = dkM ? B.mostaza : B.azul;
  kicker(s.kicker || 'Valuación', 90, 360, s.t0 + .1, t, inkM);
  rise(s.label, 90, 520, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(s.label, F.d, 800, 120, 900), c: inkM });
  if (s.fullname) rise(s.fullname, 90, 590, seg(t, s.t0 + .35, s.t0 + .9), { f: F.b, w: 500, s: fit(s.fullname, F.b, 500, 38, 900, 22), c: dkM ? rgba(B.arena, .8) : B.g3 });
  const tv = cueT(s, 'cue_value', .7), k = eo(seg(t, tv, tv + 1.1));
  const str = (s.prefix || '') + fmtNum((s.value || 0) * k, s.decimals ?? 1) + (s.suffix || '');
  const fin = (s.prefix || '') + fmtNum(s.value || 0, s.decimals ?? 1) + (s.suffix || '');   // se mide la cifra FINAL: así no cambia de tamaño mientras cuenta
  txt(str, 90, 850, { f: F.d, w: 800, s: fit(fin, F.d, 800, 210, 900, 60), c: numM, a: seg(t, tv - .1, tv + .25) });
  if (s.explain) { const te = cueT(s, 'cue_explain', 1.6); riseLines(wrap(s.explain, F.b, 500, 46, 900), 90, 960, 60, te, t, { f: F.b, w: 500, s: 46, c: inkM }); }
  // regla tipo "horizonte" con bandas
  const sc = s.scale; if (!sc) return;
  const gx0 = 110, gx1 = 900, gy = 1280, X_ = v => gx0 + (gx1 - gx0) * cl((v - sc.min) / (sc.max - sc.min));
  const tg = cueT(s, 'cue_gauge', 2.2), kg = seg(t, tg, tg + .6);
  if (kg <= 0) return;
  C.save(); C.globalAlpha *= kg;
  (sc.bands || []).forEach((b, i) => { const xa = X_(b[0]), xb = X_(b[1]); C.fillStyle = b[3] ? toneC(b[3]) : [B.musgo, B.mostaza, B.terracota][i % 3];
    rr(xa + 3, gy - 14, (xb - xa - 6) * ex(kg), 28, 14); C.fill();
    txt(b[2], (xa + xb) / 2, gy + 70, { f: F.b, w: 700, s: 34, al: 'center', c: dkM ? rgba(B.arena, .82) : B.g3 }); });
  if (sc.ref) { const xr = X_(sc.ref.value); C.fillStyle = dkM ? B.arena : B.negro; C.fillRect(xr - 1.5, gy - 36, 3, 72);
    txt(sc.ref.label, xr, gy - 52, { f: F.b, w: 500, s: 26, al: 'center', c: dkM ? rgba(B.arena, .82) : B.g3 }); }
  const tm = tg + .5, km = eio(seg(t, tm, tm + 1.3)), xm = lerp(gx0, X_(s.value), km);
  const mk = dkM ? B.arena : B.negro;                                  // sobre fondo oscuro la aguja va en arena, no en negro
  C.fillStyle = mk; C.beginPath(); C.moveTo(xm, gy - 22); C.lineTo(xm - 18, gy - 52); C.lineTo(xm + 18, gy - 52); C.closePath(); C.fill();
  C.fillStyle = dkM ? B.mostaza : B.arena; C.strokeStyle = mk; C.lineWidth = 5; C.beginPath(); C.arc(xm, gy, 22, 0, 7); C.fill(); C.stroke();
  if (s.verdict && km > .98) rise(s.verdict, 90, 1430, seg(t, tm + 1.3, tm + 1.8), { f: F.s, w: 400, s: 72, c: toneC(s.verdict_tone || 'blue') });
  C.restore();
};

// Foto real. layout: "full" (por defecto: pantalla completa sobre negro; el texto en el color base del video, arena o azul — JP,
// 8 nov 2026) · "framed" (foto en tarjeta redondeada sobre el fondo del video, texto debajo) · "card" (título arriba, foto grande) ·
// "logo" (logo grande en ficha blanca)
R.photo = (s, t) => {
  const im = img(s.image), [fx, fy] = focus(s), lay = s.layout || 'full';
  // Si JP en 3D está en la escena, el texto se queda en SU columna: el muñeco vive en la
  // mitad derecha de la banda baja y se comía la última palabra del titular y del pie
  // (JP, 11 dic 2026: cada palabra necesita su espacio medido). Es la regla que ya tenía
  // engine/long.js para viñetas y objetos 3D, que aquí no estaba cableada.
  const AW = s.host ? 620 : 900;
  if (lay === 'framed') {
    const size = s.size || 72, tl = wrap(s.title || '', F.d, 800, size, AW), lh = size * 1.16;
    const textH = (s.kicker ? 70 : 0) + tl.length * lh + (s.caption ? 84 : 0) + 40;
    const ar = im ? im.naturalWidth / im.naturalHeight : 1.5, maxH = 1530 - 290 - 60 - textH;
    const ph = Math.max(380, Math.min(900 / ar * 1.35, maxH));                  // fotos horizontales: algo más altas (recorta los lados)
    const top = 290 + Math.max(0, 1530 - 290 - (ph + 60 + textH)) * .45, k = seg(t, s.t0, s.t0 + .9);   // bloque centrado
    if (im) { C.save(); rr(90, top, 900, ph * ex(k), 30); C.clip(); C.filter = 'saturate(.95) contrast(1.04)'; cover(im, 90, top, 900, ph, kb(s, t), fx, fy); C.restore();
      credit(s, s.image, 990, top + ph + 34, B.g4, 'right', .8 * k); }
    let y = top + ph + 60 + (s.kicker ? 50 : 0);
    if (s.kicker) kicker(s.kicker, 90, y - 50 + 28, s.t0 + .2, t, B.negro);
    y += size * .9;
    riseLines(tl, 90, y, lh, cueT(s, 'cue_title', .35), t, { f: F.d, w: 800, s: size });
    if (s.caption) rise(s.caption, 90, y + (tl.length - 1) * lh + 84, seg(t, cueT(s, 'cue_caption', .8), cueT(s, 'cue_caption', .8) + .6),
      { f: F.s, w: 400, s: fit(s.caption, F.s, 400, 60, AW, 36), c: BR ? B.marca : B.azul });
  } else if (lay === 'full') {
    const wide = im && im.naturalWidth / im.naturalHeight > .8 && s.fit !== 'cover';
    const tl = wrap(s.title || '', F.d, 800, s.size || 80, Math.min(AW, 860)), lh = (s.size || 80) * 1.16;
    const y0 = (wide ? 1470 : 1430) - (tl.length - 1) * lh - (s.caption ? 70 : 0), top = y0 - (s.size || 80) - (s.kicker ? 120 : 30);
    if (im && wide) { // foto horizontal: completa arriba del texto, sobre la misma foto desenfocada (sin recortes extremos)
      C.save(); C.filter = 'blur(38px) brightness(.5) saturate(.8)'; cover(im, -80, -80, W + 160, H + 160, 1.1, fx, fy); C.restore();
      const room = top - 40 - 270, ph = Math.min(room, W / (im.naturalWidth / im.naturalHeight)), py = 270 + (room - ph) / 2, k = seg(t, s.t0, s.t0 + .9);
      C.save(); C.beginPath(); C.rect(0, py + ph * (1 - ex(k)) / 2, W, ph * ex(k)); C.clip(); C.filter = 'saturate(.95) contrast(1.04)';
      cover(im, 0, py, W, ph, kb(s, t), fx, fy); C.restore();
    } else if (im) { C.save(); C.filter = 'saturate(.92) contrast(1.04)'; cover(im, 0, 0, W, H, kb(s, t), fx, fy); C.restore(); }
    let g = C.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(10,10,10,.55)'); g.addColorStop(1, 'rgba(10,10,10,0)'); C.fillStyle = g; C.fillRect(0, 0, W, 420);
    // El velo arranca arriba del antetítulo, no en una Y fija: con un título de tres líneas el
    // antetítulo quedaba sobre la foto limpia y se perdía (comprobado en el cuadro 4 s del ETF).
    const gy = Math.min(wide ? 1200 : 900, top - 170);
    g = C.createLinearGradient(0, gy, 0, H); g.addColorStop(0, 'rgba(10,10,10,0)'); g.addColorStop(.3, 'rgba(10,10,10,.78)'); g.addColorStop(1, 'rgba(10,10,10,.92)');
    C.fillStyle = g; C.fillRect(0, gy, W, H - gy);
    const ink = photoInk();
    if (s.kicker) kicker(s.kicker, 90, y0 - 110, s.t0 + .2, t, ink);
    riseLines(tl, 90, y0, lh, cueT(s, 'cue_title', .35), t, { f: F.d, w: 800, s: s.size || 80, c: ink });
    if (s.caption) rise(s.caption, 90, y0 + (tl.length - 1) * lh + 86, seg(t, cueT(s, 'cue_caption', .8), cueT(s, 'cue_caption', .8) + .6), { f: F.s, w: 400, s: fit(s.caption, F.s, 400, 62, AW, 38), c: B.mostaza });
    // Con JP en 3D (siempre en br en una escena con foto) el crédito de la derecha le queda
    // debajo: se pasa a la izquierda, que es donde vive en el resto de las escenas.
    credit(s, s.image, s.host ? 90 : 990, 1555, ink, s.host ? 'left' : 'right', .7 * seg(t, s.t0 + .5, s.t0 + 1));
  } else if (lay === 'card') {
    if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, B.negro);
    const tf = fitLines(s.title || '', F.d, 800, 70, AW, 2, 44), tl = tf.lines, tlh2 = Math.round(tf.size * 1.17);
    riseLines(tl, 90, 470, tlh2, s.t0 + .2, t, { f: F.d, w: 800, s: tf.size });
    // El pie se mide ANTES de repartir el alto: si no cabe de un renglón en su carril, se parte en
    // dos y la foto se encoge para hacerle sitio. Antes se encogía la letra hasta el tope y, cuando
    // ni así cabía, se salía del carril y el personaje le tapaba la última palabra
    // (JP, 26 dic 2026: "nada puede transponerse con texto").
    const capW0 = (isHost(s) && (typeof s.host === 'object' ? s.host.pos : '') === 'br') ? 490 : 900;
    const cf = s.caption ? fitLines(s.caption, F.b, 700, 46, capW0, 2, 30) : null;
    const clh = cf ? Math.round(cf.size * 1.2) : 0, capH = cf ? (cf.lines.length - 1) * clh : 0;
    const y = 470 + tl.length * tlh2 + 10, h = 1440 - y - (s.caption ? 120 + capH : 40), k = seg(t, s.t0 + .3, s.t0 + 1.1);
    if (im) { C.save(); rr(90, y, 900, h * ex(k), 30); C.clip(); cover(im, 90, y, 900, h, kb(s, t), fx, fy); C.restore(); }
    // Con JP en 3D abajo a la derecha, el pie de la tarjeta ya no tiene los 900 px de siempre: el
    // muñeco ocupa el tercio derecho y le comía la última palabra al pie (17 dic 2026). El ancho lo
    // decide quién más está en esa banda, no una constante.
    // 610 era el ancho del muñeco DE PIE. Con el acto de escritorio el mueble empieza en x≈575 y se
    // comía la última palabra igual, así que el carril libre se mide por el más ancho de los actos.
    const capW = capW0;
    if (cf) riseLines(cf.lines, 90, y + h + 74, clh, cueT(s, 'cue_caption', 1), t, { f: F.b, w: 700, s: cf.size });
    credit(s, s.image, 90, Math.min(1545, y + h + (s.caption ? 124 + capH : 40)), B.g4, 'left', .8 * k, capW);
  } else { // logo
    const k = seg(t, s.t0 + .15, s.t0 + .8);
    if (s.kicker) kicker(s.kicker, 90, 360, s.t0 + .1, t, B.negro);
    if (im && k > 0) { C.save(); C.globalAlpha *= k; scaleAt(540, 760, .88 + .12 * back(k));
      if (s.logo_card || logoNeedsCard(s.image, im, themeOf(s) === 'dark' ? B0.azul : B0.arena)) { rr(140, 470, 800, 580, 48); C.fillStyle = '#FFFFFF'; C.fill(); contain(im, 220, 540, 640, 440); }
      else contain(im, 160, 490, 760, 540);
      C.restore(); }
    if (s.title) rise(s.title, 540, 1210, seg(t, cueT(s, 'cue_title', .6), cueT(s, 'cue_title', .6) + .6), { f: F.d, w: 800, s: fit(s.title, F.d, 800, 78, 880, 40), al: 'center' });
    if (s.caption) riseLines(wrap(s.caption, F.b, 500, 44, 860), 540, 1290, 58, cueT(s, 'cue_caption', 1), t, { f: F.b, w: 500, s: 44, al: 'center', c: B.g3 });
  }
};

// Cascada (waterfall): de los ingresos a la utilidad, paso a paso. steps: [{label, value, kind: "total" | "minus" | "result", text?, pct?, cue?}]
// Cada barra muestra su % sobre las ventas (grande) y el monto (chico). "percent": false lo apaga; "pct" en un paso fuerza el texto.
// "callout" {label, value, cue, step?}: al llegar su cue, parte esa barra y pinta la porción del segmento en el mismo color más claro, con su % dentro.
// "total" arranca en 0; "minus" resta desde donde va la cuenta; "result" es lo que queda (si no trae value, se calcula).
R.waterfall = (s, t) => {
  const dk = isDarkBg(themeOf(s)), ink = dk ? B.arena : B.negro, soft = dk ? rgba(B.arena, .7) : B.g4;
  kicker(s.kicker || 'De los ingresos a la utilidad', 90, 360, s.t0 + .1, t, ink);
  const tl_ = s.title || ''; rise(tl_, 90, 470, seg(t, s.t0 + .2, s.t0 + .8), { f: F.d, w: 800, s: fit(tl_, F.d, 800, 72, 900), c: ink });
  if (s.subtitle) rise(s.subtitle, 90, 545, seg(t, s.t0 + .4, s.t0 + 1), { f: F.b, w: 500, s: fit(s.subtitle, F.b, 500, 38, 900, 26), c: soft });
  const st = s.steps || [], n = st.length || 1, x0 = 96, x1 = 984, y0 = 720, y1 = 1290, gap = 22, bw = (x1 - x0 - gap * (n - 1)) / n;
  const ROJO = mix(B0.terracota, '#C0241C', .55);   // lo que resta: terracota de la casa, llevado al rojo
  const CO = s.callout ? { step: 0, ...s.callout } : null;
  const col0 = dk ? B.mostaza : (BR ? B.marca : B0.azul);   // el dato de la empresa va en su color (§1b)   // callout: {label, value, sub?, kicker?, step?, cue} → parte la barra y pone la tarjeta
  let run = 0; const lv = st.map(p => { let a, b; if (p.kind === 'minus') { a = run; b = run - p.value; } else { a = 0; b = p.kind === 'result' && p.value == null ? run : p.value; } run = b; return [a, b]; });
  const mx = Math.max(1e-9, ...lv.flat()), py = v => y1 - (y1 - y0) * v / mx;
  C.save(); C.strokeStyle = dk ? rgba(B.arena, .35) : B.grid; C.lineWidth = 3; C.beginPath(); C.moveTo(x0 - 10, y1); C.lineTo(x1 + 10, y1); C.stroke(); C.restore();
  st.forEach((p, i) => {
    const tc = typeof p.cue === 'number' ? p.cue : s.t0 + .8 + i * .6, k = ex(seg(t, tc, tc + .55)); if (k <= 0) return;
    const [a, b] = lv[i], x = x0 + i * (bw + gap), hi = py(Math.max(a, b)), lo = py(Math.min(a, b)), h = (lo - hi) * k, minus = p.kind === 'minus';
    const col = minus ? ROJO : p.kind === 'result' ? B0.musgo : (dk ? B0.azulClaro : B0.azul), y = minus ? hi : lo - h;   // colores funcionales, nunca el de la marca (JP, 12 nov 2026): azul entra · terracota sale · verde queda       // lo que se resta cae desde arriba; los totales crecen desde abajo
    C.save(); C.fillStyle = col; rr(x, y, bw, Math.max(2, h), 12); C.fill();
    if (CO && CO.step === i && b > 0) {        // de dónde vienen las ventas: la porción del segmento, en el MISMO color un poco más claro
      const ctc = typeof CO.cue === 'number' ? CO.cue : s.t0 + .8 + n * .6, ck = ex(seg(t, ctc, ctc + .5));
      if (ck > 0) {
        const ph = h * Math.min(1, CO.value / b) * ck, ytop = y + h - ph;
        C.save(); C.beginPath(); C.rect(x, ytop, bw, ph); C.clip();
        C.fillStyle = mix(col, dk ? '#000000' : '#FFFFFF', .15); rr(x, y, bw, Math.max(2, h), 12); C.fill(); C.restore();   // mismo color, un punto más claro
        C.strokeStyle = rgba(dk ? B.negro : '#FFFFFF', .55); C.lineWidth = 2; C.beginPath(); C.moveTo(x, ytop); C.lineTo(x + bw, ytop); C.stroke();
        // la etiqueta no debe competir con el % de la barra: serif en itálica, delgada y más chica
        const ka2 = seg(t, ctc + .3, ctc + .7), pc2 = Math.round(CO.value / b * 100) + '%', iw2 = bw - 14;
        const tin = contrast('#0A0A0A', mix(col, '#FFFFFF', .15)) > 3.2 ? B.negro : B0.arena;
        const cl2 = fitLines(CO.label || '', F.b, 500, 20, iw2, 2, 14), lsz2 = cl2.size, ll2 = cl2.lines;
        const need = 48 + ll2.length * (lsz2 + 6);
        if (ph > need) {
          txt(pc2, x + bw / 2, ytop + 50, { f: F.s, w: 400, s: fit(pc2, F.s, 400, 34, iw2, 22), al: 'center', c: tin, a: ka2 });
          ll2.forEach((l, j) => txt(l, x + bw / 2, ytop + 80 + j * (lsz2 + 6), { f: F.b, w: 500, s: lsz2, al: 'center', c: tin, a: ka2 * .92 }));
        }
      }
    }
    C.restore();
    if (i < n - 1 && k > .9) { const yy = py(b); C.save(); C.strokeStyle = soft; C.lineWidth = 2; C.setLineDash([8, 8]); C.beginPath(); C.moveTo(x + bw, yy); C.lineTo(x + bw + gap, yy); C.stroke(); C.restore(); }
    // encima de cada barra: el PORCENTAJE sobre las ventas (lo que de verdad se entiende) y, más chico, el monto.
    const base0 = lv[0] ? lv[0][1] : 0, pv = p.kind === 'minus' ? p.value : b, neg = minus || pv < 0;
    const uu = s.unit ? ' ' + s.unit : '';                                                                 // "M" / "mil M": los montos van en su escala real, nunca normalizados a 100 (JP, 14 nov 2026)
    const val = p.text || (neg ? '($' + fmtNum(Math.abs(pv), 0) + uu + ')' : '$' + fmtNum(Math.abs(pv), 0) + uu);   // negativo = paréntesis, nunca signo; positivo = limpio
    const pct = s.percent === false ? null : (p.pct || (base0 ? Math.round(Math.abs(pv) / base0 * 100) + '%' : null));   // sin signo: el color y la caída ya dicen que resta (JP, 12 nov 2026)
    const ka = seg(t, tc + .25, tc + .6), pcol = dk ? (p.kind === 'result' ? '#DDE8B8' : col) : toward(col, B.negro, B0.arena, 2.6);   // cada % en el color de su barra
    if (pct) {
      const cxp = x + bw / 2;
      txt(pct, cxp, hi - 52, { f: F.d, w: 800, s: fit(pct, F.d, 800, p.kind === 'result' ? 52 : 44, bw + gap - 6, 26), al: 'center', c: pcol, a: ka });           // % arriba
      txt(val, cxp, hi - 18, { f: F.s, w: 400, s: fit(val, F.s, 400, 29, bw + gap - 6, 20), al: 'center', c: soft, a: ka });                                      // monto debajo, chico y en itálica
    } else txt(val, x + bw / 2, hi - 18, { f: F.d, w: 800, s: fit(val, F.d, 800, p.kind === 'result' ? 46 : 38, bw + gap - 6, 22), al: 'center', c: pcol, a: ka });
    const lb = fitLines(p.label || '', F.b, 500, 27, bw + gap - 20, 2, 18);   // cabe entero o se achica; nunca se corta (13 nov 2026)
    lb.lines.forEach((l, j) => txt(l, x + bw / 2, y1 + 46 + j * Math.round(lb.size * 1.2), { f: F.b, w: 500, s: lb.size, al: 'center', c: ink, a: seg(t, tc, tc + .4) }));
  });
  // logo de la empresa en el hueco que deja la escalera (si cabe y si el video tiene logo)
  const lk = s.logo || (V.scenes.find(z => z.logo) || {}).logo, lim = img(lk);
  if (lim) {
    let hole = null;
    for (let j = 1; j < n; j++) {
      const top = Math.min(...lv.slice(j).map(([a2, b2]) => py(Math.max(a2, b2)) - 104)), cx0 = x0 + j * (bw + gap), w = x1 - cx0, h2 = top - 600;
      if (w >= 280 && h2 >= 140) { const ar = w * h2; if (!hole || ar > hole.ar) hole = { x: cx0, y: 600, w, h: h2, ar }; }
    }
    if (hole) {
      const z = Math.min(hole.w * .62, hole.h * .74, 230), k2 = seg(t, s.t0 + .5, s.t0 + 1.1);
      C.save(); C.globalAlpha *= k2 * .9; contain(lim, hole.x + (hole.w - z) / 2, hole.y + (hole.h - z) / 2, z, z); C.restore();
    }
  }
  if (s.note) { const tn = cueT(s, 'cue_note', .8 + n * .6 + .3); rise(s.note, 90, 1470, seg(t, tn, tn + .6), { f: F.s, w: 400, s: fit(s.note, F.s, 400, 64, 900, 36), c: dk ? B.mostaza : B.azul }); }
};

R.catalyst = (s, t) => {
  const ink = B.arena;
  kicker(s.kicker || 'Próximo catalizador', 90, 520, s.t0 + .1, t, ink);
  const td = cueT(s, 'cue_date', .5), k = seg(t, td, td + .7);
  if (k > 0) { C.save(); C.globalAlpha *= k;
    rr(90, 600, 900, 330, 28); C.strokeStyle = ink; C.lineWidth = 4; C.stroke();
    C.save(); C.beginPath(); C.rect(90, 600, 900, 330); C.clip();
    let size = 200; while (tw(s.date, F.d, 800, size) > 820 && size > 90) size -= 10;
    txt(s.date, 540, 770 + size * .36 + (1 - ex(k)) * 200, { f: F.d, w: 800, s: size, al: 'center', c: ink });
    C.restore(); C.restore(); }
  if (s.label) rise(s.label, 540, 1040, seg(t, td + .4, td + 1), { f: F.d, w: 600, s: fit(s.label, F.d, 600, 58, 760, 34), al: 'center', c: ink });
  if (s.sub) riseLines(wrap(s.sub, F.b, 500, 42, 860), 540, 1120, 56, td + .7, t, { f: F.b, w: 500, s: 42, al: 'center', c: ink });
};

R.outro = (s, t) => {
  const ink = B.arena;
  const ta = cueT(s, 'cue_a', .3), tb = cueT(s, 'cue_b', 1.2);
  // Cada pregunta cuelga de donde TERMINÓ la anterior, nunca de una Y fija: con dos preguntas largas
  // (o con uno de los dos textos en varias líneas) se encimaban. Regla de la maquetación, 27 nov 2026.
  // Las dos preguntas comparten un PRESUPUESTO de alto: se busca el tamaño más grande con el que las dos
  // juntas caben antes del pie. Sin esto, dos preguntas de tres líneas empujan el tagline, el botón y el
  // handle hasta la banda del subtítulo y por debajo del personaje (27 nov 2026).
  // Y el presupuesto sale de lo que queda ENTRE la pregunta y los subtítulos (que empiezan en 1590), no de un número fijo:
  // con 680 fijos, dos preguntas de tres líneas mandaban el @handle encima de los subtítulos.
  const hTag = V.brand.tagline ? 130 : 44, budget = Math.min(isHost(s) ? 520 : 680, 1540 - 640 - 30 - hTag - 170 - 150 - (s.disclosure ? 42 : 0));
  const hayB = !!(s.question_b || '').trim();      // con UNA sola pregunta no se reserva hueco para la segunda
  let qa, qb = { lines: [], size: 0 }, lha, lhb = 0, qs = 104;
  for (;; qs -= 6) {
    qa = fitLines(s.question_a || '', F.s, 400, qs, 780, 3, 46); lha = Math.round(qa.size * 1.16);
    if (hayB) { qb = fitLines(s.question_b, F.s, 400, qs, 780, 3, 46); lhb = Math.round(qb.size * 1.16); }
    if (qa.lines.length * lha + (hayB ? 46 + qb.lines.length * lhb : 0) <= budget || qs <= 46) break;
  }
  // con una sola pregunta, ésa lleva el color de acento: es el remate del video
  riseLines(qa.lines, 540, 640, lha, ta - .1, t, { f: F.s, w: 400, s: qa.size, al: 'center', c: hayB ? ink : B.mostaza });
  const yB = 640 + qa.lines.length * lha + (hayB ? 46 : 0);
  if (hayB) riseLines(qb.lines, 540, yB, lhb, tb - .1, t, { f: F.s, w: 400, s: qb.size, al: 'center', c: B.mostaza });
  // Todo lo de abajo cuelga del final REAL de la segunda pregunta, no de una Y fija: con preguntas de
  // dos o tres líneas el tagline, el botón y el handle se encimaban con ellas (27 nov 2026).
  const yFin = yB + (hayB ? qb.lines.length * lhb : 0) + 30;
  const tl = tb + .9;
  if (V.brand.tagline) rise(V.brand.tagline, 540, yFin + 60, seg(t, tl, tl + .6), { f: F.s, w: 400, s: 50, al: 'center', c: ink });
  const yCta = yFin + hTag;
  const kc = seg(t, tl + .4, tl + 1);
  if (kc > 0) { const label = s.cta || V.brand.cta, w = tw(label, F.b, 700, 40) + 90;
    C.save(); C.globalAlpha *= kc; scaleAt(540, yCta + 50, .9 + .1 * back(kc));
    rr(540 - w / 2, yCta, w, 96, 48); C.fillStyle = ink; C.fill(); txt(label, 540, yCta + 62, { f: F.b, w: 700, s: 40, al: 'center', c: B.azul }); C.restore(); }
  // el pie del cierre (handle, fuentes, aviso y la declaración de conflicto) cuelga del FINAL de la escena, no de la
  // última palabra: con la cola corta se quedaba sin aparecer (14 nov 2026). Mínimo ~2.6 s a plena vista.
  const tEnd = s.t1 || (tl + 3), kd = seg(t, Math.max(s.t0 + .5, Math.min(tl + .8, tEnd - 2.6)), Math.max(s.t0 + 1, Math.min(tl + 1.3, tEnd - 2.1)));
  const yPie = Math.max(yCta + 170, 1230);
  if (V.brand.handle) txt(V.brand.handle, 540, yPie, { f: F.d, w: 600, s: 40, al: 'center', c: ink, a: kd });
  if (V.brand.name) txt(V.brand.name.toUpperCase() + (V.brand.byline ? '  ·  ' + V.brand.byline.toUpperCase() : ''), 540, yPie + 48, { f: F.d, w: 800, s: 19, ls: 3, al: 'center', c: B.mostaza, a: kd });
  const src = s.sources ? 'Datos: ' + s.sources : 'Datos: Yahoo Finance';
  const sl_ = fitLines(src, F.b, 400, 28, 740, 2, 18); let yp = yPie + 100;   // una fuente larga baja de línea, no se sale
  sl_.lines.forEach(l => { txt(l, 540, yp, { f: F.b, w: 400, s: sl_.size, al: 'center', c: ink, a: kd * .85 }); yp += Math.round(sl_.size * 1.3); }); yp += 6;
  txt(V.brand.disclaimer, 540, yp, { f: F.b, w: 400, s: fit(V.brand.disclaimer, F.b, 400, 28, 740, 20), al: 'center', c: ink, a: kd * .85 }); yp += 42;
  // declaración de conflicto de interés: tiene que LEERSE. Se parte en dos líneas y va en pastilla (JP, 14 nov 2026).
  // una sola línea, debajo del aviso legal, con fit para que nunca se corte. La declaración FUERTE va como chip en la
  // escena de cada empresa, que es donde el espectador la necesita (14 nov 2026).
  if (s.disclosure) txt(s.disclosure, 540, yp, { f: F.b, w: 700, s: fit(s.disclosure, F.b, 700, 28, 900, 18), al: 'center', c: B.mostaza, a: kd });
};

// ---------------- subtítulos ----------------
function captions(t) {
  const CAPS = V.captions || []; let ci = -1;
  for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0][0] - .08) ci = i;
  if (ci < 0) return;
  const c = CAPS[ci], nextT = CAPS[ci + 1] ? CAPS[ci + 1][0][0] - .08 : Infinity, endT = Math.min(nextT, c[c.length - 1][1] + 1.0);
  if (t > endT) return;
  const a = seg(t, c[0][0] - .08, c[0][0] + .05) * (1 - seg(t, endT - .1, endT));
  const S_ = 52, gap = 20, ws = c.map(w => tw(w[2], F.b, 700, S_)), total = ws.reduce((p, q) => p + q, 0) + gap * (c.length - 1);
  let x = W / 2 - total / 2; const y = 1650;
  C.save(); C.globalAlpha *= a; rr(W / 2 - total / 2 - 32, y - 60, total + 64, 86, 43); C.fillStyle = 'rgba(10,10,10,.86)'; C.fill();
  c.forEach((w, i) => { const on = t >= w[0] - .05, cur = on && (t < w[1] + .05 || (i === c.length - 1 && t < w[1] + .4));
    txt(w[2], x, y, { f: F.b, w: 700, s: S_, c: cur ? B.mostaza : on ? B.arena : 'rgba(235,230,186,.4)' }); x += ws[i] + gap; });
  C.restore();
}

// ---------------- composición ----------------
function drawScene(ctx, s, t) {
  C = ctx; C.setTransform(1, 0, 0, 1, 0, 0); C.globalAlpha = 1;
  if (typeof iconosCtx === 'function') iconosCtx(ctx);   // engine/iconos.js dibuja con el mismo contexto
  applyBrand(s);
  bg(s, t);
  // DERIVA DE CÁMARA (14 dic 2026). Era 1.8% en toda la escena: imperceptible. Ahora 4.5% de zoom
  // y un paneo lateral de ±16 px que alterna de sentido en cada escena, así dos escenas seguidas
  // no se mueven igual. Es lo que hace que una lámina se sienta filmada y no escaneada; sigue
  // siendo lento (toda la escena para recorrerlo) y no saca nada de cuadro: el margen útil son 90 px.
  const kcam = camK(s, t), dir = (V.scenes.indexOf(s) % 2) ? -1 : 1;
  C.save(); C.translate(dir * 16 * (kcam - .5), -8 * (kcam - .5));
  scaleAt(W / 2, H / 2, 1 + .045 * kcam);
  if (isHost(s) && s.type === 'outro') C.translate(0, -275);        // cierre con JP: el bloque sube para dejarle la esquina de abajo
  (R[s.type] || (() => txt('escena desconocida: ' + s.type, 90, 900, { s: 50 })))(s, t);
  C.restore();
  if (isHost(s)) drawHost(s, t);
  // Pie de página de fuentes (JP, 28 nov 2026): TODA fuente va abajo, en la misma banda y con el mismo
  // tamaño, en vez de colgada del final de cada escena. Encima de la banda del subtítulo (1560).
  if (s.source) { const dkF = isDarkBg(themeOf(s)) || isFullPhoto(s) || (s.bg_full && img(s.bg_image));
    C.save(); C.setTransform(1, 0, 0, 1, 0, 0);
    // si hay personaje 3D abajo, el pie se va al lado contrario para no cruzarle encima
    const hp = isHost(s) ? ((s.host && s.host.pos) || 'br') : null;
    const fx = hp === 'bl' ? 990 : 90, fal = hp === 'bl' ? 'right' : 'left';
    const fw = hp ? 490 : 900, ft = 'Fuente: ' + s.source;
    const fl = fitLines(ft, F.b, 500, 28, fw, 2, 18), fh = Math.round(fl.size * 1.25);          // fuente larga: dos líneas, nunca fuera del cuadro
    fl.lines.forEach((l, i) => txt(l, fx, 1508 - (fl.lines.length - 1 - i) * fh + (fl.lines.length > 1 ? 14 : 0), { f: F.b, w: 500, s: fl.size, al: fal,
      c: dkF ? rgba(B0.arena, .62) : rgba(B0.negro, .55), a: seg(t, s.t0 + .8, s.t0 + 1.4) }));
    C.restore(); }
  chrome(s, t);
  Object.assign(B, B0); BR = null; BGB = null;
}
function renderAt(t) {
  const SC = V.scenes; let i = SC.findIndex(s => t >= s.t0 && t < s.t1); if (i < 0) i = SC.length - 1;
  const s = SC[i], TR = .65, k = i > 0 ? seg(t, s.t0, s.t0 + TR) : 1;
  drawScene(LA.getContext('2d'), s, t);
  X.setTransform(1, 0, 0, 1, 0, 0);
  if (k < 1) { // transición de marea: la escena nueva sube con borde de ola
    drawScene(LB.getContext('2d'), SC[i - 1], t);
    X.drawImage(LB, 0, (-ex(k)) * 90);
    const edge = H - eio(k) * (H + 160);
    X.save(); X.beginPath(); X.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) X.lineTo(x, edge + Math.sin(x / 150 + t * 6) * 38 + Math.sin(x / 61) * 10);
    X.lineTo(W, H); X.closePath(); X.clip(); X.drawImage(LA, 0, (1 - eio(k)) * 120); X.restore();
  } else X.drawImage(LA, 0, 0);
  C = X; captions(t);
  // grano de película
  const fr = Math.round(t * FPS); X.save(); X.globalAlpha = .055; X.globalCompositeOperation = 'multiply';
  X.drawImage(grains[0], 0, 0, W, H); X.restore(); // grano fijo: se ve igual y el MP4 pesa ~4x menos
  // fundido de entrada/salida
  const fo = seg(t, V.duration - .5, V.duration); // sin fundido inicial: el 1er cuadro es la miniatura
  if (fo > 0) { X.fillStyle = `rgba(10,10,10,${fo * .9})`; X.fillRect(0, 0, W, H); }
}
window.renderAt = renderAt; window.DUR = V.duration; window.FPS = FPS;
if (!new URLSearchParams(location.search).has('render')) { const s0 = performance.now();
  (function loop() { renderAt(((performance.now() - s0) / 1000) % V.duration); requestAnimationFrame(loop); })(); }
})();
