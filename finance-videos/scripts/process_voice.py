#!/usr/bin/env python3
"""Limpia la voz en off y obtiene el tiempo de cada palabra.

Uso:  .venv/bin/python scripts/process_voice.py videos/<id>
Entrada:  videos/<id>/audio/voice_raw.mp3
Salida:   videos/<id>/audio/voice.wav      (pausas recortadas, tempo ajustado, volumen normalizado)
          videos/<id>/build/whisper.json   (palabras con tiempos, en segundos de voice.wav)

Reglas shorts: pausas internas máx 0.32 s, entre párrafos 0.55 s, tempo 1.04x (hasta 1.10x si la voz pasa de 56 s).
Reglas largos (storyboard "format": "long"): pausas internas máx 0.55 s, entre párrafos 0.8 s, tempo 1.0 (voz natural).
Varias piezas: pon audio/voice_part1.mp3, voice_part2.mp3… y se unen solas (0.8 s entre piezas) en voice_raw.mp3.
"""
import argparse, sys, os, json, subprocess, wave
import numpy as np

SR = 44100


def run(cmd):
    subprocess.run(cmd, check=True)


def read_wav(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; w.close(); return x


def write_wav(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()


def silences(x, thr_db=-38, min_len=.25):
    hop = int(.01 * SR); n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (rms.max() + 1e-12))
    quiet = db < thr_db; out = []; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if (j - i) * .01 >= min_len: out.append((i * .01, j * .01))
            i = j
        else: i += 1
    return out


def main(vdir, wpm_meta=None, aire=None):
    a = os.path.join(vdir, 'audio'); b = os.path.join(vdir, 'build'); os.makedirs(b, exist_ok=True)
    sbp = os.path.join(vdir, 'storyboard.json')
    SB = json.load(open(sbp, encoding='utf-8')) if os.path.exists(sbp) else {}
    # `format: long` también cambia el aspecto del video en render.js, así que para pedir SOLO la voz
    # sin acelerar (pausas amplias, tempo 1.0) en un vertical hay una llave aparte (JP, 28 nov 2026).
    LONG = SB.get('format') == 'long' or SB.get('voz') == 'natural'
    # El tempo apunta a la duración que pide CADA formato, no siempre a 56 s: el short de contexto dura
    # 45–60 s, pero "Análisis + Potencial" dura 75–85 y acelerarlo a 56 lo dejaba corto (JP, 21 nov 2026).
    OBJETIVO = 75.0 if SB.get('mode') == 'empresa' else 56.0
    raw = os.path.join(a, 'voice_raw.mp3'); tmp = os.path.join(a, '_raw.wav')
    pieces = sorted(f for f in os.listdir(a) if f.startswith('voice_part') and f.endswith('.mp3'))
    if pieces and not os.path.exists(raw):   # une las piezas con 0.8 s de silencio entre ellas
        inp = []; fl = ''
        for i, f in enumerate(pieces): inp += ['-i', os.path.join(a, f)]
        n = len(pieces); inp += ['-f', 'lavfi', '-t', '0.8', '-i', f'anullsrc=r={SR}:cl=mono']
        seq = ''.join(f'[{i}:a][{n}:a]' if i < n - 1 else f'[{i}:a]' for i in range(n))
        run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', f'{seq}concat=n={2 * n - 1}:v=0:a=1[o]', '-map', '[o]', '-b:a', '192k', raw])
        print('piezas unidas:', ', '.join(pieces))
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-ac', '1', '-ar', str(SR), tmp])
    x = read_wav(tmp)
    sil = silences(x)
    # recorta silencio inicial/final y comprime pausas
    parts, pos = [], 0.0
    for s0, s1 in sil:
        d = s1 - s0
        if s0 <= .02:
            pos = max(0, s1 - .05); continue
        if s1 >= len(x) / SR - .02:
            parts.append(x[int(pos * SR):int((s0 + .15) * SR)]); pos = None; break
        keep = (.8 if d > 1.0 else min(d, .55)) if LONG else (.55 if d > .85 else min(d, .32))   # largos: pausas naturales
        # Con --aire, la pausa ENTRE PÁRRAFOS (que es donde cambia la escena) se ensancha en vez de
        # recortarse: es lo que separa una escena de la siguiente sin tocar el ritmo dentro de la frase.
        if aire and d > .5: keep = max(keep, aire)
        parts.append(x[int(pos * SR):int((s0 + keep / 2) * SR)])
        pos = s1 - keep / 2
    if pos is not None: parts.append(x[int(pos * SR):])
    y = np.concatenate(parts); tight = os.path.join(a, '_tight.wav'); write_wav(tight, y)
    dur = len(y) / SR
    # LA VOZ NO SE TOCA (JP, 1 ene 2027: "te estás yendo a los dos extremos, te estás yendo al extremo
    # de que hable muy rápido y ahora habla muy lento y no se escucha natural").
    # Hasta hoy, en shorts el tempo apuntaba a una DURACIÓN (~56 s) y PODÍA subir hasta 1.10x para que
    # el guion cupiera. (No se sabe cuántos salieron acelerados: plan/publicados.md registra los de
    # diciembre a velocidad natural.) Al corregirlo me fui al otro lado y la frené a 0.898x,
    # que es una grabación ralentizada y suena igual de artificial — justo lo que la regla del 11 dic
    # ya advertía: "alentar sola la voz pide atempo 0.79, que suena a grabación frenada".
    # Por defecto, en los cuatro formatos, el tempo es 1.0: la voz sale como la grabó el modelo.
    # El ritmo se arregla donde de verdad se nota: el AIRE entre escenas (--aire) y la longitud del
    # guion. Si un guion no cabe en su duración, se recorta el guion.
    tempo = 1.0
    # --wpm queda para casos puntuales, y avisa cuando lo que pide es manipular la locución.
    if wpm_meta:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from no_voice import spoken
        txtp = os.path.join(vdir, 'narration.txt')
        base = open(txtp, encoding='utf-8').read() if os.path.exists(txtp) else ''
        nw = sum(len(spoken(tok).split()) for tok in base.split())
        if nw:
            objetivo = nw / wpm_meta * 60.0
            tempo = max(.75, min(1.10, dur / objetivo))
            print(f'ritmo pedido: {wpm_meta:.0f} pal/min · {nw} palabras → {objetivo:.1f}s de voz → tempo {tempo:.3f}x')
            if abs(tempo - 1.0) > .05:
                print(f'  ⚠️  tempo {tempo:.3f}x: eso es {"acelerar" if tempo > 1 else "frenar"} la locución '
                      f'un {abs(tempo - 1) * 100:.0f}% y se OYE. Lo natural es 1.0 (aquí, --wpm '
                      f'{nw / dur * 60:.0f}). Mete aire con --aire o cambia el guion, no la voz.')
    out = os.path.join(a, 'voice.wav')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tight, '-af',
         f'atempo={tempo:.3f},highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5:LRA=7',
         '-ar', str(SR), '-ac', '1', out])
    for f in (tmp, tight): os.remove(f)
    final = len(read_wav(out)) / SR
    # Si antes se corrió pace3d/no_voice, quedó audio/NO_VOICE y make_audio.py mezclaría SOLO música,
    # sin narración. Llegar aquí significa que SÍ hay voz, así que la bandera se retira.
    _nv = os.path.join(vdir, 'audio', 'NO_VOICE')
    if os.path.exists(_nv): os.remove(_nv); print('quitada la marca NO_VOICE (ya hay voz)')
    print(f'voz original {len(x) / SR:.1f}s → sin pausas largas {dur:.1f}s → tempo {tempo:.3f}x → final {final:.1f}s')
    # tiempos por palabra (faster-whisper; se le pasa un arreglo para evitar problemas con PyAV)
    raw16 = os.path.join(a, '_16k.f32')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', out, '-ac', '1', '-ar', '16000', '-f', 'f32le', raw16])
    from faster_whisper import WhisperModel
    audio = np.fromfile(raw16, dtype=np.float32); os.remove(raw16)
    model = WhisperModel(os.environ.get('WHISPER_MODEL', 'small'), device='cpu', compute_type='int8')
    segs, _ = model.transcribe(audio, language='es', word_timestamps=True)
    words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for sg in segs for w in sg.words]
    # Whisper parte los números: "ocho punto seis por ciento" sale como "8" + ".6" + "%", y el
    # subtítulo quedaba "subió 8 .6 %". Un trozo que empieza en punto, coma o % se pega al anterior
    # (17 dic 2026). Solo toca el texto del subtítulo; los tiempos siguen siendo los del audio.
    peg = []
    for w in words:
        if peg and w[2] and w[2][0] in '.,%' and not peg[-1][2].endswith(('.', ',')):
            peg[-1][1] = w[1]; peg[-1][2] += w[2]
        else: peg.append(w)
    words = peg
    json.dump({'duration': final, 'tempo': tempo, 'words': words}, open(os.path.join(b, 'whisper.json'), 'w'), ensure_ascii=False)
    print('transcripción:', ' '.join(w[2] for w in words))


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    ap = argparse.ArgumentParser(); ap.add_argument('vdir')
    ap.add_argument('--wpm', type=float, default=None,
                    help='ritmo hablado objetivo (p. ej. 150): alenta o acelera la locución hasta alcanzarlo')
    ap.add_argument('--aire', type=float, default=None,
                    help='segundos mínimos de pausa entre párrafos (los cortes de escena)')
    A = ap.parse_args()
    main(A.vdir, wpm_meta=A.wpm, aire=A.aire)
