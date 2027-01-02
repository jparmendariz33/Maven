#!/usr/bin/env python3
"""Voz + efectos + LA CANCIÓN DE ESTE VIDEO → audio/mix.wav
   .venv/bin/python blender3d/sonido.py videos/<id>
Lee montaje.json (dur, cortes, sfx, partitura, musica_db opcional), audio/voice.wav y audio/musica.mp3, que partitura.py monta escena por escena. Cada video lleva su propia canción (JP, 2 ene 2027):
sin musica.mp3 no hay mezcla; la cama de siempre ya no se usa. La canción se agacha sola cuando habla la voz y respira en las pausas.
Imprime a cuánto queda la música respecto a la voz mientras habla: entre 10 y 18%. Menos no se oye; más la tapa."""
import sys,os,json,subprocess,wave,numpy as np
V=sys.argv[1].rstrip('/'); A=os.path.dirname(os.path.abspath(__file__)); M=json.load(open(V+'/montaje.json')); D=M['dur']; SR=44100
if not os.path.exists(V+'/audio/musica.mp3'): sys.exit('Falta audio/musica.mp3: cada video lleva su propia canción. Ver reglas/audio.md')
esc=[]
for a,b in M['cortes']: esc.append(dict(type='3d',t0=a,t1=b,sfx=[[round((e[0]-a)/(b-a),4),*e[1:3]] for e in M['sfx'] if a<=e[0]<b] or [[0,'nada']]))
json.dump(dict(duration=D,offset=0,scenes=esc),open(V+'/build/timeline.json','w'))
subprocess.run([sys.executable,A+'/../scripts/make_audio.py',V,'--musica','0'],check=True,stdout=subprocess.DEVNULL); os.replace(V+'/audio/mix.wav',V+'/build/voz_fx.wav')
lee=lambda f,*x: np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,*x,'-ar',str(SR),'-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
n=int(D*SR); pon=lambda x: np.vstack([x,np.zeros((max(0,n-len(x)),2))])[:n]
fx=pon(lee(V+'/build/voz_fx.wav')); vz=pon(lee(V+'/audio/voice.wav')).mean(1); subprocess.run([sys.executable,A+'/partitura.py',V],check=True); mu=lee(V+'/audio/musica_montada.wav')
if len(mu)<n: print(f'OJO: la canción dura {len(mu)/SR:.1f} s y el video {D} s: se queda en silencio al final')
mu=pon(mu); caja=lambda y,w:(lambda z:(z[w:]-z[:-w])/w)(np.cumsum(np.concatenate([[0],np.pad(y,(w//2,w-1-w//2),'edge')])))      # media móvil, instantánea
w=int(.20*SR); e=np.sqrt(np.maximum(0,caja(vz**2,w))); hab=e>e.max()*.12
g=np.where(hab,1.0,1.9); c=int(.35*SR); g=caja(g,c)      # en las pausas sube 5.6 dB, con rampa
db=lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); k=10**((db(fx[hab])+M.get('musica_db',-17)-db(mu[hab]))/20); mu=mu*(g*k)[:,None]
a,b=int(.01*SR),int(.45*SR); mu[:a]*=np.linspace(0,1,a)[:,None]; mu[-b:]*=(np.linspace(1,0,b)**1.5)[:,None]
x=np.tanh((fx+mu)*1.02); x/=np.abs(x).max()*1.07
o=wave.open(V+'/audio/mix.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x*32767).astype('<i2').tobytes()); o.close()
print(f'música a {10**((db(mu[hab])-db(fx[hab]))/20)*100:.0f}% de la voz mientras habla · {10**((db(mu[~hab])-db(fx[hab]))/20)*100:.0f}% en las pausas · {D} s')
