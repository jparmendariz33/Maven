#!/usr/bin/env python3
"""LA PUERTA de la voz. Mide el tono de cada frase y rechaza una toma que cambia de ánimo a media idea.
   .venv/bin/python blender3d/voz.py <voz.mp3> <carpeta_salida> "palabras que ayudan a transcribir" [--mundos 0,5,8,...]
Escribe voice.wav (-16 LUFS, sin estirar), palabras.json (palabra, inicio, fin) y dice cuántos semitonos salta cada frase respecto a la anterior.
Regla de JP (2 ene 2027): el tono solo cambia al cambiar de mundo; dentro de uno se mantiene. --mundos = número de la frase con la que empieza cada mundo.
Dentro de un mundo el tope es 5 semitonos (una pregunta puede subir 7). La toma que JP rechazó caía 11 de golpe en la tercera frase."""
import sys,json,subprocess,os,numpy as np
A,D=sys.argv[1:3]; AY=sys.argv[3] if len(sys.argv)>3 and not sys.argv[3].startswith('--') else ''; MU=[int(x) for x in sys.argv[sys.argv.index('--mundos')+1].split(',')] if '--mundos' in sys.argv else [0]
os.makedirs(D,exist_ok=True); SR=44100
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',A,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar',str(SR),'-ac','1',D+'/voice.wav'],check=True)
lee=lambda sr: np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',D+'/voice.wav','-ar',str(sr),'-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
from faster_whisper import WhisperModel
s,_=WhisperModel('small',compute_type='int8',cpu_threads=4).transcribe(lee(16000),language='es',word_timestamps=True,initial_prompt=AY or None)
W=[(w.word.strip(),round(w.start,2),round(w.end,2)) for x in s for w in x.words]; json.dump(W,open(D+'/palabras.json','w'),ensure_ascii=False)
x=lee(SR).astype(float); F=[]; g=[]
for a in W:
    g.append(a)
    if a[0][-1] in '.!?…': F.append(g); g=[]
if g: F.append(g)
def tono(s):
    o=[]; n=int(.04*SR)
    for i in range(0,len(s)-n,n//2):
        f=s[i:i+n]
        if np.sqrt((f**2).mean())<.02: continue
        f=f-f.mean(); a=np.correlate(f,f,'full')[n-1:]; lo,hi=SR//320,SR//70; k=lo+a[lo:hi].argmax()
        if a[k]>.45*a[0]: o.append(SR/k)
    return float(np.median(o)) if o else 0
ant=None; mal=0
for i,g in enumerate(F):
    s=x[int(g[0][1]*SR):int(g[-1][2]*SR)]; p=tono(s); db=20*np.log10(np.sqrt((s**2).mean())+1e-9); st=12*np.log2(p/ant[0]) if ant and p else 0; nuevo=i in MU; tope=7 if g[-1][0][-1]=='?' or (ant and ant[2]) else 5; m=bool(ant) and not nuevo and (abs(st)>tope or abs(db-ant[1])>5); mal+=m
    print(f"{i:2d} {'MUNDO' if nuevo else '     '} {g[0][1]:5.1f}–{g[-1][2]:5.1f}  {p:4.0f} Hz {st:+5.1f} st  {db:5.1f} dB  {len(g)/(g[-1][2]-g[0][1])*60:3.0f} ppm {'✗' if m else ' '} "+' '.join(q[0] for q in g)[:70]); ant=(p or ant[0],db,g[-1][0][-1]=='?')
print('TONO','PAREJO' if not mal else f'NO PASA: {mal} saltos a media idea',f'· {W[-1][2]:.1f} s · {len(W)/W[-1][2]*60:.0f} ppm'); sys.exit(1 if mal else 0)
