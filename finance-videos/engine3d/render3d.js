#!/usr/bin/env node
/* Renderiza una historia 3D (Costa Diorama).
 *   node engine3d/render3d.js videos/<id>              → videos/<id>/<id>.mp4 (con audio/mix.wav si existe; si no, animatic mudo)
 *   node engine3d/render3d.js videos/<id> --qa         → build/qa.jpg (2 cuadros por escena)
 *   node engine3d/render3d.js videos/<id> --at 3.5 12  → build/frame_3.5.png ...
 *   --fps 30 (por defecto) · --jobs 3 (procesos en paralelo) · --hq (3D al 100% y sombras suaves VSM: ~2.5x más lento)
 *   Siempre escribe build/sfx.json (los efectos de sonido que declara cada escena) para scripts/make_audio.py.
 */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

(async () => {
  const vdir = path.resolve(process.argv[2] || ''), mode = process.argv[3] || 'video';
  const fpsArg = process.argv.indexOf('--fps'), FPS = fpsArg > 0 ? +process.argv[fpsArg + 1] : 30;
  if (!fs.existsSync(path.join(vdir, 'story.js'))) { console.error('Falta ' + path.join(vdir, 'story.js')); process.exit(1); }
  if (!fs.existsSync(path.join(__dirname, 'node_modules', 'three'))) execFileSync('npm', ['i', '--silent'], { cwd: __dirname, stdio: 'inherit' });
  const build = path.join(vdir, 'build'); fs.mkdirSync(build, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  // formato: el story puede declarar `export const FORMATO = 'largo'` (16:9). Por defecto, vertical.
  const src = fs.readFileSync(path.join(vdir, 'story.js'), 'utf8');
  const LARGO = /export\s+const\s+FORMATO\s*=\s*['"]largo['"]/.test(src);
  const CW = LARGO ? 1920 : 1080, CH = LARGO ? 1080 : 1920;
  if (LARGO) console.log('formato: largo 16:9 (1920x1080)');
  const pg = await b.newPage({ viewport: { width: CW, height: CH } });
  pg.on('pageerror', e => console.log('ERROR en el motor:', e.message));
  pg.on('console', m => { if (m.type() === 'error') console.log('consola:', m.text()); });
  // calidad: por defecto el 3D se renderiza al 75% y con sombras PCF (≈2.5x más rápido; el texto sigue a 1080x1920). --hq = 100% + sombras VSM.
  const HQ = process.argv.includes('--hq'), qs = (HQ ? '' : '&rs=.75&shadow=pcf') + '&w=' + CW + '&h=' + CH;
  await pg.goto('file://' + path.join(__dirname, 'index.html') + '?render=1' + qs + '&v=' + encodeURIComponent('file://' + path.join(vdir, 'story.js')));
  await pg.waitForFunction(() => window.ENGINE_READY, null, { timeout: 120000 });
  const DUR = await pg.evaluate(() => window.DUR), TL = await pg.evaluate(() => window.TIMELINE);
  if (!process.argv.includes('--range')) fs.writeFileSync(path.join(build, 'sfx.json'), JSON.stringify({ duration: DUR, scenes: TL }, null, 1));   // efectos por acción para make_audio.py
  const frame = async (t, type = 'jpeg', q = .92) => Buffer.from((await pg.evaluate(([t, type, q]) => { renderAt(t); return document.getElementById('c').toDataURL('image/' + type, q); }, [t, type, q])).split(',')[1], 'base64');

  if (mode === '--qa' || mode === '--at') {
    const times = mode === '--at' ? process.argv.slice(4).filter(x => !isNaN(+x)).map(Number)
      : TL.flatMap(s => [+(s.t0 + Math.min(1.4, (s.t1 - s.t0) * .3)).toFixed(2), +(s.t1 - .5).toFixed(2)]);
    const files = [];
    for (const [i, t] of times.entries()) { const f = path.join(build, mode === '--qa' ? `qa_${String(i).padStart(2, '0')}.jpg` : `frame_${t}.png`);
      fs.writeFileSync(f, await frame(t, mode === '--qa' ? 'jpeg' : 'png', .88)); files.push(f); }
    if (mode === '--qa') {
      const cols = LARGO ? 4 : 8, rows = Math.ceil(files.length / cols), esc = LARGO ? '480:270' : '360:640';
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(build, 'qa_%02d.jpg'), '-vf', `scale=${esc},tile=${cols}x${rows}`, '-frames:v', '1', path.join(build, 'qa.jpg')]);
      files.forEach(f => fs.unlinkSync(f)); console.log('hoja de revisión: ' + path.join(build, 'qa.jpg') + '  tiempos: ' + times.join(', '));
    } else console.log(files.join('\n'));
    await b.close(); return;
  }

  // miniatura propia (regla del gancho, 20 nov 2026): el cuadro del gancho a 1080x1920, no un fotograma del MP4 comprimido.
  //   node engine3d/render3d.js <carpeta> --mini [segundos]    (se corre solo al final del render completo, con --hq)
  if (mode === '--mini') {
    const dado = process.argv.slice(4).map(Number).find(x => !isNaN(x) && x > 0);
    const e1 = TL[0] || { t0: 0, t1: 3 };
    const t = dado != null ? dado : +Math.min(2.2, Math.max(.8, e1.t1 - .4)).toFixed(2);
    await pg.evaluate(() => { window.SIN_SUBS = true; });
    const png = path.join(build, 'mini_full.png'); fs.writeFileSync(png, await frame(t, 'png'));
    const out = path.join(vdir, 'miniatura.jpg');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-vf', `scale=${CW}:${CH}:flags=lanczos`, '-q:v', '2', out]);
    fs.unlinkSync(png);
    console.log(`miniatura (gancho a ${t} s) → ${out}`);
    await b.close(); return;
  }

  const id = path.basename(vdir), mix = path.join(vdir, 'audio', 'mix.wav'), hasAudio = fs.existsSync(mix);
  const out = path.join(vdir, hasAudio ? `${id}.mp4` : `${id}_animatic.mp4`);
  const N = Math.round(DUR * FPS), s0 = Date.now(), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

  // modo hijo: --range a b archivo → renderiza los cuadros [a, b) a un intermedio de alta calidad
  if (arg('--range')) {
    const i = process.argv.indexOf('--range'), a = +process.argv[i + 1], z = +process.argv[i + 2], part = process.argv[i + 3];
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', part], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = a; f < z; f++) { if (!ff.stdin.write(await frame(f / FPS, 'jpeg', .95))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - a) % 30 === 0) fs.writeFileSync(part + '.progress', `${f - a}/${z - a}`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(part + '.progress', 'ok'); await b.close(); return;
  }
  await b.close();
  // modo padre: reparte los cuadros entre --jobs procesos (por defecto 3), une las partes y agrega el audio
  const JOBS = Math.max(1, +(arg('--jobs') || 3)), per = Math.ceil(N / JOBS), parts = [];
  await Promise.all(Array.from({ length: JOBS }, (_, j) => { const a = j * per, z = Math.min(N, a + per); if (a >= z) return null; const part = path.join(build, `part_${j}.mp4`); parts.push(part);
    return new Promise((res, rej) => { const c = spawn(process.execPath, [__filename, vdir, 'video', '--fps', String(FPS), '--range', String(a), String(z), part].concat(HQ ? ['--hq'] : []), { stdio: 'inherit' }); c.on('close', code => code === 0 ? res() : rej(new Error('parte ' + j + ' falló'))); }); }));
  const list = path.join(build, 'parts.txt'); fs.writeFileSync(list, parts.map(p => `file '${p}'`).join('\n'));
  const tmp = path.join(build, 'render.part.mp4'), args = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list];
  if (hasAudio) args.push('-i', mix, '-c:a', 'aac', '-b:a', '192k', '-shortest');
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', tmp);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  // ffmpeg puede SALIR EN 0 aunque el concat se rompa a la mitad: con un paquete corrupto escupe
  // "Invalid NAL unit size", deja de leer y deja un MP4 truncado que parece bueno. Pasó el 27 nov 2026
  // (la historia del interés compuesto perdió la escena de cierre y el render dijo "listo").
  // Comprobar la duración es la única forma de cacharlo antes de dárselo a JP.
  const esperado = N / FPS;
  const real = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]).toString().trim();
  if (!(real > esperado - 0.25)) throw new Error(
    `el MP4 salió TRUNCADO: ${real.toFixed(2)} s de los ${esperado.toFixed(2)} s esperados. Casi siempre es ` +
    `una parte corrupta. Las partes NO se borraron: revisa ${build}/part_*.mp4 y vuelve a renderizar.`);
  fs.renameSync(tmp, out); parts.forEach(p => { fs.unlinkSync(p); try { fs.unlinkSync(p + '.progress'); } catch (e) {} });
  console.log(`listo en ${Math.round((Date.now() - s0) / 1000)} s → ${out} · ${real.toFixed(1)} s verificados`);
  try { execFileSync(process.execPath, [__filename, vdir, '--mini', '--hq'], { stdio: 'inherit' }); }
  catch (e) { console.log('la miniatura no salio (el video si): ' + e.message); }
})();
