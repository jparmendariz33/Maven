#!/usr/bin/env python3
"""Mide cuánto SE MUEVE un video, en números, para no discutir el dinamismo a ojo.

Uso:  python3 scripts/dinamismo.py videos/<id>/video_short.mp4 [otro.mp4 ...]

Toma un cuadro cada 0.5 s, recorta la banda baja (los subtítulos siempre cambian y falsean la
cuenta) y mide el cambio medio de luminancia contra el cuadro anterior. Da tres números:
  · cambio medio    — el promedio; lo inflan dos o tres golpes (una transición) aunque el resto esté quieto.
  · mediana         — el número honesto: cómo se ve el video la mayor parte del tiempo.
  · tramos quietos  — % de medios segundos con cambio < 2.0, o sea lámina parada.

Referencia medida el 14 dic 2026:
  Historia 3D (las dos piezas más vistas del canal)  mediana 4.4–5.4 · quieto 25–27%
  Short 2D de láminas (lo que producimos a diario)   mediana 0.85–1.0 · quieto 65–78%
Meta para un short 2D: mediana >= 3.0 y quieto < 40%.
"""
import subprocess,sys,os,numpy as np
from PIL import Image
def movimiento(mp4, paso=0.5, banda=(0.0,0.80)):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp4],capture_output=True,text=True).stdout)
    tmp='/tmp/claude-0/s/290839454674/scratchpad/_mv'; os.makedirs(tmp,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-i',mp4,'-vf',f'fps=1/{paso},scale=180:-1','-y',f'{tmp}/f%04d.png'],check=True)
    fs=sorted(os.listdir(tmp)); prev=None; difs=[]
    for f in fs:
        a=np.asarray(Image.open(f'{tmp}/{f}').convert('L'),dtype=np.float32)
        h=a.shape[0]; a=a[int(h*banda[0]):int(h*banda[1])]      # recorta la banda de subtítulos
        if prev is not None: difs.append(float(np.abs(a-prev).mean()))
        prev=a
    for f in fs: os.remove(f'{tmp}/{f}')
    difs=np.array(difs)
    return d,difs
for mp4 in sys.argv[1:]:
    d,difs=movimiento(mp4)
    quieto=(difs<2.0).mean()*100
    print(f"{os.path.basename(os.path.dirname(mp4)):34s} {d:5.1f}s · cambio medio {difs.mean():5.2f} · mediana {np.median(difs):5.2f} · tramos casi quietos {quieto:4.0f}%")
