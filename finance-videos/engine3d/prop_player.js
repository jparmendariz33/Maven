// Reproductor de objetos 3D sueltos (hoy: la canasta de ETFs) con fondo transparente, 640x640.
// Vista previa: prop.html?d=8   ·   render: engine3d/render_prop.js
import * as L0 from './lib.js';
import * as CINE from './cine.js';
import { buildCanasta } from './canasta.js';
const L = new Proxy({}, { get: (_, k) => k in CINE ? CINE[k] : L0[k] });
const N = 640; L.renderer.setSize(N, N, false); L.renderer.shadowMap.type = L.THREE.PCFSoftShadowMap;
const X = document.getElementById('c').getContext('2d'); let cur = null;
window.setProp = async cfg => { await L0.loadImgs(cfg.imgs || {}, cfg.base || location.href); cur = buildCanasta(L, cfg); return true; };
window.renderProp = (lt, d, bg) => { cur.update(lt, d); cur.render(); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, N, N);
  if (bg) { X.fillStyle = bg; X.fillRect(0, 0, N, N); } X.drawImage(L.renderer.domElement, 0, 0, N, N); };
window.ENGINE_READY = true;
