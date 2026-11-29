#!/usr/bin/env node
/* Renderiza objetos 3D sueltos (hoy la canasta de ETFs) como RECORTES con fondo transparente
 * (PNG 640x640, 12 cuadros/s), igual que render_host.js. El motor 2D los dibuja encima de la escena.
 *   node engine3d/render_prop.js largos/<id>          → build/prop/<n>/0000.png ...
 *   node engine3d/render_prop.js largos/<id> --force  → vuelve a renderizar todas
 * En el storyboard, en la escena:  "prop": {"tipo": "canasta", "logos": ["images/logo_tesla.png", ...]}
 * Va DESPUÉS de build_timeline.py y ANTES de render.js.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const FPS = 12, PAD = .75, JOBS = 2;
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'];
const url = 'file://' + path.join(__dirname, 'prop.html') + '?render=1';
const engineKey = ['canasta.js', 'cine.js', 'lib.js', 'prop_player.js'].map(f =>
  fs.statSync(path.join(__dirname, f)).size + ':' + crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, f))).digest('hex').slice(0, 8)).join('|');

async function page() {
  const b = await chromium.launch({ args: ARGS }), pg = await b.newPage({ viewport: { width: 640, height: 640 } });
  pg.on('pageerror', e => console.log('ERROR en el motor 3D:', e.message));
  await pg.goto(url); await pg.waitForFunction(() => window.ENGINE_READY, null, { timeout: 120000 }); return { b, pg };
}
const shotAt = async (pg, lt, d) => Buffer.from((await pg.evaluate(([lt, d]) => {
  renderProp(lt, d); return document.getElementById('c').toDataURL('image/png'); }, [lt, d])).split(',')[1], 'base64');

(async () => {
  const vdir = path.resolve(process.argv[2] || ''), force = process.argv.includes('--force');
  const tlp = path.join(vdir, 'build', 'timeline.json');
  if (!fs.existsSync(tlp)) { console.error('Falta build/timeline.json (corre build_timeline.py antes)'); process.exit(1); }
  const tl = JSON.parse(fs.readFileSync(tlp)), jobs = [];
  tl.scenes.forEach((s, i) => {
    if (!s.prop) return;
    const d = +(s.t1 - s.t0).toFixed(3), n = Math.ceil((d + PAD) * FPS);
    const imgs = {}; (s.prop.logos || []).forEach((rel, k) => {
      const ap = path.join(vdir, rel);
      if (fs.existsSync(ap)) imgs['L' + k] = 'file://' + ap; else console.log('⚠️  no existe ' + rel);
    });
    const cfg = { ...s.prop, logos: Object.keys(imgs), imgs, base: 'file://' + vdir + '/' };
    const dir = path.join(vdir, 'build', 'prop', String(i));
    const key = crypto.createHash('md5').update(JSON.stringify([cfg, d, n, FPS, engineKey])).digest('hex');
    const kf = path.join(dir, 'key.txt');
    if (!force && fs.existsSync(kf) && fs.readFileSync(kf, 'utf8') === key) { console.log(`escena ${i + 1}: sin cambios`); return; }
    jobs.push({ i, d, n, cfg, dir, key, kf });
  });
  if (!jobs.length) { console.log('objetos 3D: nada que renderizar'); return; }
  const s0 = Date.now(); let next = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, jobs.length) }, async () => {
    const { b, pg } = await page();
    for (;;) { const j = jobs[next++]; if (!j) break;
      fs.rmSync(j.dir, { recursive: true, force: true }); fs.mkdirSync(j.dir, { recursive: true });
      await pg.evaluate(c => setProp(c), j.cfg);
      for (let f = 0; f < j.n; f++) fs.writeFileSync(path.join(j.dir, String(f).padStart(4, '0') + '.png'), await shotAt(pg, f / FPS, j.d));
      fs.writeFileSync(j.kf, j.key); console.log(`escena ${j.i + 1}: canasta con ${j.cfg.logos.length} logos → ${j.n} cuadros`); }
    await b.close(); }));
  console.log(`objetos 3D listos en ${Math.round((Date.now() - s0) / 1000)} s`);
})();
