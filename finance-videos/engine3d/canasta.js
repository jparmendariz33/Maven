// Canasta 3D con las acciones dentro (JP, 29 nov 2026: "esa canasta pues la haría en 3D también, y
// también pondría los logos en 3D"). Misma idea que el anfitrión: se renderiza como recorte con
// fondo transparente y el motor 2D la compone encima de la escena.
export function buildCanasta(L, cfg = {}) {
  const { THREE, clay2, rbox, mesh, canvasTex, imgPlane, seg, ex, eio, back, lerp, clamp } = L;
  const claves = cfg.logos || [];                       // claves de IMGS, en orden de caída
  const MIMBRE = cfg.color || '#B8873F';

  const S = new THREE.Scene(), R = new THREE.Group(); S.add(R);
  S.add(new THREE.HemisphereLight('#FFF6E8', '#4A5570', .85));
  const key = new THREE.DirectionalLight('#FFE6C2', 3.0);
  key.position.set(-4.5, 8, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6; key.shadow.bias = -.0006;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3, near: 1, far: 40 });
  S.add(key); S.add(new THREE.DirectionalLight('#BFD4FF', .9).translateX(6));

  // ── el cesto: tronco de cono tejido ────────────────────────────────────────────────────────────
  const RT = 1.85, RB = 1.30, HC = 1.70;
  const tex = canvasTex((g, W, H) => {                  // mimbre: trama horizontal sobre urdimbre vertical
    g.fillStyle = MIMBRE; g.fillRect(0, 0, W, H);
    const cols = 26, rows = 13, cw = W / cols, rh = H / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const sobre = (r + c) % 2 === 0;
      g.fillStyle = sobre ? 'rgba(255,245,220,.17)' : 'rgba(40,22,4,.26)';
      g.beginPath(); g.roundRect(c * cw + 1, r * rh + 1, cw - 2, rh - 2, Math.min(cw, rh) * .35); g.fill();
    }
    g.strokeStyle = 'rgba(40,22,4,.22)'; g.lineWidth = 2;
    for (let r = 1; r < rows; r++) { g.beginPath(); g.moveTo(0, r * rh); g.lineTo(W, r * rh); g.stroke(); }
  }, 1024, 512);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  const matC = clay2(MIMBRE, .95, 1); matC.map = tex; matC.side = THREE.DoubleSide;
  const cesto = mesh(new THREE.CylinderGeometry(RT, RB, HC, 48, 1, true), matC);
  cesto.position.y = HC / 2; R.add(cesto);
  const fondo = mesh(new THREE.CircleGeometry(RB, 40), clay2('#8A6228', .95, 1));
  fondo.rotation.x = -Math.PI / 2; fondo.position.y = .02; R.add(fondo);
  const borde = mesh(new THREE.TorusGeometry(RT, .13, 12, 48), clay2('#9A6E2E', .9, 1));
  borde.rotation.x = Math.PI / 2; borde.position.y = HC; R.add(borde);
  const asa = mesh(new THREE.TorusGeometry(RT * .80, .085, 10, 40, Math.PI), clay2('#9A6E2E', .9, 1));
  asa.position.y = HC; R.add(asa);

  // ── las acciones: placas con volumen y el logo al frente ───────────────────────────────────────
  const placas = claves.map((k, i) => {
    const g = new THREE.Group();
    const w = .78, h = .78;   // ancho de placa; lo usa el tope de radio de update()
    const cuerpo = rbox(w, h, .11, .14, clay2('#FFFFFF', .72, .6)); g.add(cuerpo); g.userData_w = w;
    const lg = imgPlane(k, w * .80, h * .80, { pad: .05 }); lg.position.z = .058; g.add(lg);
    const at = (i / Math.max(1, claves.length)) * Math.PI * 2 + .6;
    g.userData = { at, anillo: i % 2 ? .62 : 1.0, fase: i * .37, w };   // dos anillos bien separados: con .52/.86 las placas se encabalgaban y solo se veian 3 de 6
    R.add(g); return g;
  });

  const cam = new THREE.PerspectiveCamera(32, 1, .1, 100);

  function update(lt, d) {
    const t = lt, k = clamp(lt / Math.max(.001, d));
    R.rotation.y = -.35 + t * .22;                               // gira despacio: nunca queda quieta
    placas.forEach((p, i) => {
      const u = p.userData;
      const t0 = .35 + i * .30, kk = seg(t, t0, t0 + .70);
      if (kk <= 0) { p.visible = false; return; }
      p.visible = true;
      const caida = 1 - Math.pow(1 - kk, 2.6);
      const reb = kk > .84 ? Math.sin((kk - .84) / .16 * Math.PI) * .18 : 0;
      const yFin = HC * .66 + (i % 2 ? .46 : .10);
      // El radio tiene que caber DENTRO del cono a esa altura, menos la media placa: con .80 la
      // esquina de una placa asomaba por el mimbre (regla de que nadie atraviesa nada).
      const rPared = RB + (RT - RB) * (yFin / HC), rMax = rPared - u.w * .62;
      const rr0 = Math.min(RT * u.anillo * .80, rMax);
      p.position.set(Math.cos(u.at) * rr0, lerp(5.2, yFin, caida) + reb, Math.sin(u.at) * rr0 * .78);
      p.rotation.set(lerp(.9, .14 * Math.sin(t * .8 + u.fase), caida),
                     -R.rotation.y + Math.sin(t * .5 + u.fase) * .08,
                     lerp(.7, Math.cos(u.at) * .20, caida));   // abanico: cada placa se inclina hacia su lado
      p.scale.setScalar(lerp(.55, 1, ex(kk)));
    });
    const z = lerp(7.4, 6.9, eio(k));                            // empuje muy leve hacia la canasta
    cam.position.set(0, 3.25, z); cam.lookAt(0, 1.25, 0);
  }
  function render() { L.renderer.setClearColor(0x000000, 0); L.renderer.render(S, cam); }
  return { update, render };
}
