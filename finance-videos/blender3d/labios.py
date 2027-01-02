# voz → boca: palabras con tiempo (whisper) + letras en español + volumen real
import numpy as np,json,sys,unicodedata
from faster_whisper import WhisperModel
a=np.fromfile(sys.argv[1],dtype=np.float32); txt=sys.argv[3].split() if len(sys.argv)>3 else None
m=WhisperModel('small',compute_type='int8',cpu_threads=4); s,_=m.transcribe(a,language='es',word_timestamps=True,initial_prompt=sys.argv[3] if txt else None); W=[(w.word.strip(),w.start,w.end) for x in s for w in x.words]; print(W)
V=dict(a=dict(jawOpen=.55,mouthStretch=.1),e=dict(jawOpen=.32,mouthStretch=.35),i=dict(jawOpen=.14,mouthStretch=.5),o=dict(jawOpen=.34,mouthFunnel=.6),u=dict(jawOpen=.16,mouthPucker=.7))
C=dict(m=dict(jawOpen=0,mouthPress=.5),b=dict(jawOpen=0,mouthPress=.5),p=dict(jawOpen=0,mouthPress=.6),f=dict(jawOpen=.06,mouthRollLower=.5),v=dict(jawOpen=.05,mouthPress=.3))
ev=[]
for w,t0,t1 in W:
    w=''.join(c for c in unicodedata.normalize('NFD',w.lower()) if c.isalpha()).replace('qu','k').replace('gue','ge').replace('gui','gi').replace('h',''); ps=[(2.2 if c in V else 1.0) for c in w]; t=t0; u=(t1-t0)/max(1,sum(ps))
    for c,p in zip(w,ps): ev.append((t+u*p/2,V.get(c) or C.get(c) or dict(jawOpen=.14,mouthStretch=.12))); t+=u*p
fps=int(sys.argv[2]); n=int(len(a)/16000*fps); env=np.array([np.sqrt((a[int(max(0,(i/fps-.04))*16000):int((i/fps+.06)*16000)]**2).mean()+1e-9) for i in range(n)]); env=np.clip(env/np.percentile(env,90),0,1.15)
ks=['jawOpen','mouthStretch','mouthFunnel','mouthPucker','mouthPress','mouthRollLower']; out=[]
for i in range(n):
    t=i/fps; d=dict.fromkeys(ks,0.0); tot=0
    for te,v in ev:
        g=np.exp(-((t-te)/.055)**2); tot+=g
        for k,x in v.items(): d[k]+=g*x
    d={k:(x/max(tot,.35)) for k,x in d.items()}; d['jawOpen']*=.35+.75*env[i]; d['vol']=float(env[i]); out.append({k:round(float(x),3) for k,x in d.items()})
json.dump(dict(fps=fps,cuadros=out,palabras=W),open(sys.argv[4] if len(sys.argv)>4 else 'labios.json','w')); print(n,'cuadros')
