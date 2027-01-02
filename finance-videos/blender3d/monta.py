#!/usr/bin/env python3
"""Cuadros de Blender + voz + música → MP4 final, con firma, subtítulos que siguen la voz y la fuente de cada cifra.
Uso:  python3 blender3d/monta.py videos/<id> <carpeta_de_cuadros> <salida.mp4> [--hoja]
Lee de la carpeta del video: montaje.json (texto, fuentes, sfx, dur), build/palabras.json (palabras con tiempo) y audio/mix.wav.
--hoja: en vez del MP4, una hoja con 24 cuadros ya montados (build/hoja.jpg). Es lo que se revisa antes de entregar.
Las franjas que usa aquí el texto son las mismas de ZONAS en rodaje.py: si cambias una, cambia la otra."""
import json,sys,os,re,subprocess,unicodedata,difflib,multiprocessing as mp
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
V,D,SAL=sys.argv[1:4]; HOJA='--hoja' in sys.argv; B=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets')+'/'
M=json.load(open(V+'/montaje.json')); W=json.load(open(V+'/build/palabras.json')); FPS=IN=30; CREMA,AZUL,NEGRO=(246,240,214),'#1F48A0','#0A0A0A'
F=lambda n,s: ImageFont.truetype(B+'fonts/'+n+'.ttf',s); nz=lambda s: ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if c.isalnum())
# ---- el texto que se lee es el del guion; el tiempo, el de la voz
T=M['texto'].split(); w=[]
for a,b,c in W:
    if a.startswith('-') and w: w[-1]=[w[-1][0]+a,w[-1][1],c]
    else: w.append([a,b,c])
sm=difflib.SequenceMatcher(None,[nz(x) for x in T],[nz(x[0]) for x in w],autojunk=False); tt=[None]*len(T)
for i,j,n in sm.get_matching_blocks():
    for k in range(n): tt[i+k]=(w[j+k][1],w[j+k][2])
malas=[T[i] for i in range(len(T)) if tt[i] is None]; print('palabras',len(T),'· sin tiempo propio:',malas)
for i in range(len(T)):
    if tt[i] is None:
        a=next((tt[k][1] for k in range(i-1,-1,-1) if tt[k]),0); b=next((tt[k][0] for k in range(i+1,len(T)) if tt[k]),a+.3); tt[i]=(a,max(a+.08,b))
G=[]; g=[]
for i,x in enumerate(T):
    if g and (len(g)>=4 or sum(len(T[k])+1 for k in g)+len(x)>21): G.append(g); g=[]
    g.append(i)
    if re.search(r'[.!?…:,]$',x) and (len(g)>1 or re.search(r'[.!?…]$',x)): G.append(g); g=[]
if g: G.append(g)
FS,FF=F('SpaceGrotesk-700',58),F('SpaceGrotesk-500',27); CM,MA=(246,240,214),(16,24,48)
def _firma(tinta,halo):
    # la firma va directo sobre la imagen, sin tarjeta (JP, 2 ene 2027); un halo suave la separa de lo que tenga detrás
    o=Image.new('RGBA',(1080,220),(0,0,0,0)); d=ImageDraw.Draw(o); d.text((56,128),'Costa Studio Finance',font=F('Unbounded-600',30),fill=tinta+(255,),anchor='ls'); d.text((56,164),'by JP Armendáriz',font=F('SpaceGrotesk-500',25),fill=tinta+(255,),anchor='ls')
    q=o.split()[3]; h=Image.new('RGBA',o.size,halo+(0,)); h.putalpha(ImageChops.lighter(q.filter(ImageFilter.GaussianBlur(4)).point(lambda p:min(215,int(p*1.7))),q.filter(ImageFilter.GaussianBlur(13)).point(lambda p:min(150,int(p*1.5))))); return Image.alpha_composite(h,o)
FIRMA=[_firma(MA,CM),_firma(CM,(18,26,56))]; TN=[]      # 0 = tinta oscura, 1 = tinta clara
def tinta(t):
    # cada sexto de segundo mira qué tan clara es la zona de la firma; cambia de tinta solo si la diferencia es franca, y en un cuarto de segundo, sin parpadeo
    if not TN:
        C=[a for a,_ in M['cortes']]; n=int(M['dur']*6)+2; L=[np.asarray(base(min(int(k/6*IN),int(M['dur']*IN)-1))[1].resize((270,480)).crop((14,24,118,43)).convert('L')).mean() for k in range(n)]; e=None
        for k,l in enumerate(L):
            nuevo=k==0 or any((k-1)/6<c<=k/6 for c in C); sig=np.median(L[k:k+4]) if nuevo else np.median(L[max(0,k-2):k+3])
            e=int(sig<152) if nuevo else 1 if sig<138 else 0 if sig>166 else e; TN.append(e)
    c=max([a for a,_ in M['cortes'] if a<=t+1e-6]); i=int(np.ceil(c*6-1e-6)); f=lambda x: TN[min(len(TN)-1,max(i,int(x*6)))]; v=np.mean([f(t-.25+.05*k) for k in range(11)])
    return FIRMA[int(v)] if v in(0,1) else Image.blend(FIRMA[0],FIRMA[1],float(v))
def capa(t):
    o=Image.new('RGBA',(1080,1920),(0,0,0,0)); o.paste(tinta(t),(0,0)); d=ImageDraw.Draw(o)
    for a,b,s in M.get('fuentes',[]):
        if a<=t<b:
            L=s.split('\n'); tw=max(d.textlength(x,font=FF) for x in L); hh=34*len(L)+16; y=1584-hh-4; d.rounded_rectangle((540-tw/2-24,y,540+tw/2+24,y+hh),20,fill=CREMA+(232,))
            for k,x in enumerate(L): d.text((540,y+8+17+34*k),x,font=FF,fill=(20,22,28,255),anchor='mm')
    for k,g in enumerate(G):
        a=tt[g[0]][0]-.06; z=min(tt[g[-1]][1]+.45,tt[G[k+1][0]][0]-.06 if k+1<len(G) else 1e9)
        if a<=t<z:
            ws=[d.textlength(T[i],font=FS) for i in g]; tw=sum(ws)+18*(len(g)-1); x=540-tw/2; y=1610; d.rounded_rectangle((x-36,y-16,x+tw+36,y+84),50,fill=CREMA+(255,))
            for i,l in zip(g,ws):
                act=tt[i][0]-.04<=t<tt[i][1]+.06; d.text((x,y-3),T[i],font=FS,fill=AZUL if act else NEGRO if t>=tt[i][0]-.04 else (10,10,10,120)); x+=l+18
            break
    return o
def base(i):
    while not os.path.exists(f'{D}/f_{i:04d}.png') and i>0: i-=1
    return i,Image.open(f'{D}/f_{i:04d}.png').convert('RGB').resize((1080,1920),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,55,2))
N=int(M['dur']*FPS)
if HOJA:
    H=Image.new('RGB',(8*270,3*480))
    for k in range(24):
        t=(k+.5)*M['dur']/24; im=base(int(t*IN))[1].convert('RGBA'); H.paste(Image.alpha_composite(im,capa(t)).convert('RGB').resize((270,480),Image.LANCZOS),(k%8*270,k//8*480))
    H.save(SAL,quality=90); sys.exit()
falta=[i for i in range(int(M['dur']*IN)) if not os.path.exists(f'{D}/f_{i:04d}.png')]
if falta: sys.exit(f'faltan {len(falta)} cuadros: {falta[:12]}…')
def cuadro(k): return Image.alpha_composite(base(k)[1].convert('RGBA'),capa(k/FPS)).convert('RGB').tobytes()
CTX=mp.get_context('fork'); tinta(0)      # la tinta de la firma se calcula una vez, antes de repartir
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate',str(FPS),'-i','-','-i',V+'/audio/mix.wav','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',str(M['dur']),SAL],stdin=subprocess.PIPE)
with CTX.Pool(os.cpu_count()) as P:      # los cuadros se arman en paralelo, por bloques para no llenar la memoria, y salen en orden
    for a in range(0,N,48):
        for x in P.map(cuadro,range(a,min(N,a+48)),2): p.stdin.write(x)
p.stdin.close(); sys.exit(p.wait())
