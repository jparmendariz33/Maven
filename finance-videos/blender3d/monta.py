#!/usr/bin/env python3
"""Cuadros de Blender + voz + música → MP4 final, con firma, subtítulos que siguen la voz y la fuente de cada cifra.
Uso:  .venv/bin/python blender3d/monta.py videos/<id> <carpeta_de_cuadros> <salida.mp4> [--hoja]
Lee de la carpeta del video: montaje.json (texto, fuentes, sfx, dur), build/palabras.json (palabras con tiempo) y audio/mix.wav.
--hoja: en vez del MP4, una hoja con 24 cuadros ya montados (build/hoja.jpg). Es lo que se revisa antes de entregar.
Las franjas que usa aquí el texto son las mismas de ZONAS en rodaje.py: si cambias una, cambia la otra."""
import json,sys,os,re,subprocess,unicodedata,difflib
from PIL import Image,ImageDraw,ImageFont,ImageFilter
V,D,SAL=sys.argv[1:4]; HOJA='--hoja' in sys.argv; B=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets')+'/'
M=json.load(open(V+'/montaje.json')); W=json.load(open(V+'/build/palabras.json')); FPS,IN=24,12; CREMA,AZUL,NEGRO=(246,240,214),'#1F48A0','#0A0A0A'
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
FS,FF,FL=F('SpaceGrotesk-700',58),F('SpaceGrotesk-500',27) if os.path.exists(B+'fonts/SpaceGrotesk-500.ttf') else F('SpaceGrotesk-700',27),F('Unbounded-800',26); h=86; lg=Image.open(B+'brand/costa_logo.png').convert('RGBA'); lg=lg.resize((int(lg.width*h/lg.height),h),Image.LANCZOS)
def capa(t):
    o=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(o); wl=lg.width+18+d.textlength('FINANCE',font=FL); d.rounded_rectangle((44,118,44+wl+40,118+h+28),28,fill=CREMA+(255,)); o.paste(lg,(64,132),lg); d.text((64+lg.width+18,132+h/2),'FINANCE',font=FL,fill=NEGRO,anchor='lm')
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
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate',str(FPS),'-i','-','-i',V+'/audio/mix.wav','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-profile:v','high','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',str(M['dur']),SAL],stdin=subprocess.PIPE); u=None
for k in range(N):
    t=k/FPS
    if k//2!=u: u=k//2; im=base(u)[1].convert('RGBA')
    p.stdin.write(Image.alpha_composite(im,capa(t)).convert('RGB').tobytes())
p.stdin.close(); sys.exit(p.wait())
