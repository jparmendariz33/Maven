#!/usr/bin/env python3
"""La canción del video, montada como banda sonora: cada cambio de mundo cae en un golpe del compás.
   .venv/bin/python blender3d/partitura.py videos/<id> [--mapa]
Lee audio/musica.mp3 y montaje.json → "partitura": un renglón por corte, [tiempo de la canción donde entra, dB, "qué siente la escena"].
El tiempo de la canción va en BEATS contados desde su primer uno de compás. Cada tramo se estira lo justo (tope 6%) para durar lo que dura la escena.
--mapa enseña la canción compás por compás (fuerza, graves, brillo) para elegir de dónde sale cada tramo. Escribe audio/musica_montada.wav."""
import sys,json,subprocess,wave,numpy as np
V=sys.argv[1].rstrip('/'); M=json.load(open(V+'/montaje.json')); SR=44100
def ff(*a,inp=None): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error',*a,'-f','f32le','-'],input=inp,capture_output=True,check=True).stdout,np.float32)
x=ff('-i',V+'/audio/musica.mp3','-ar',str(SR),'-ac','2').reshape(-1,2).astype(float); m=x.mean(1)
def golpes(y,h=256,n=1024):
    w=np.hanning(n); F=np.array([np.abs(np.fft.rfft(y[i:i+n]*w)) for i in range(0,len(y)-n,h)]); L=np.log1p(30*F); d=np.maximum(0,np.diff(L,axis=0))
    return d.sum(1),d[:,:6].sum(1),SR/h,F
o,g,fps,F=golpes(m); N=len(o)
def peine(e,b,f): t=np.arange(f,N/fps-.1,b); return np.interp(t*fps,np.arange(N),e).mean()
pulso=M.get('pulso',96); _,BT,F0=max((peine(o,60/bp,f),60/bp,f) for bp in np.arange(pulso*.97,pulso*1.03,.05) for f in np.arange(0,60/bp,.01))
k=max(range(4),key=lambda q:peine(g,BT*4,F0+q*BT)); F0+=k*BT
while F0-4*BT>-.05: F0-=4*BT
F0=max(F0,0); print(f'{60/BT:.2f} pulsos por minuto · primer uno de compás en {F0:.2f} s')
if '--mapa' in sys.argv or 'partitura' not in M:
    fr=np.fft.rfftfreq(1024,1/SR); db=lambda v:20*np.log10(v+1e-9)
    for c in range(int((len(m)/SR-F0)/(4*BT))):
        a,b=F0+c*4*BT,F0+(c+1)*4*BT; q=F[int(a*fps):int(b*fps)]; print(f'beat {c*4:3d} · {a:5.1f} s · fuerza {db(np.sqrt((m[int(a*SR):int(b*SR)]**2).mean())):6.1f} · graves {db(q[:,fr<200].mean()):5.1f} · brillo {db(q[:,(fr>2000)&(fr<9000)].mean()):6.1f} · golpes {(o[int(a*fps):int(b*fps)]>o.mean()+1.2*o.std()).sum():2d}')
    if 'partitura' not in M: sys.exit('Falta "partitura" en montaje.json')
    sys.exit()
C=M['cortes']; P=M['partitura']; assert len(C)==len(P),f'{len(C)} cortes y {len(P)} renglones de partitura'
X=int(.03*SR); sal=np.zeros((int((M['dur']+.5)*SR),2)); malo=0
for (a,b),(b0,dB,que) in zip(C,P):
    n=max(1,round((b-a)/BT)); r=(b-a)/(n*BT); i=int((F0+b0*BT)*SR); i=max(0,i); seg=x[i:i+int((n*BT+.25)*SR)]
    if abs(r-1)>.002: seg=ff('-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'rubberband=tempo={1/r:.5f}:transients=crisp:pitchq=quality',inp=seg.astype('<f4').tobytes()).reshape(-1,2).astype(float)
    L=int(round((b-a)*SR))+X; s=np.vstack([seg,np.zeros((max(0,L-len(seg)),2))])[:L].copy()*10**(dB/20); j=int(round(a*SR)); u=np.linspace(0,1,X)[:,None]
    if j: s[:X]*=np.sqrt(u)
    s[-X:]*=np.sqrt(1-u); e=min(len(sal),j+L); sal[j:e]+=s[:e-j]; malo|=abs(r-1)>.06
    print(f'{a:5.2f}–{b:5.2f} · {n:2d} beats desde el {b0:3d} · estirado {100*(r-1):+.1f}%{" ← DEMASIADO" if abs(r-1)>.06 else ""} · {que}')
sal=sal[:int(M['dur']*SR)]; sal/=max(1,np.abs(sal).max()*1.05); w=wave.open(V+'/audio/musica_montada.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sal*32767).astype('<i2').tobytes()); w.close()
o2,_,_,_=golpes(sal.mean(1)); lim=np.median(o2)+1*o2.std()
for a,_ in C[1:]:
    q=int((a-.09)*fps),int((a+.12)*fps); k=q[0]+int(np.argmax(o2[q[0]:q[1]])); ok=o2[k]>lim; malo|=not ok; print(f'corte {a:5.2f} s · golpe a {1000*((k+2)/fps-a):+4.0f} ms {"✓" if ok else "✗ SIN GOLPE"}')
sys.exit('La banda sonora no cae con los cortes' if malo else 0)
