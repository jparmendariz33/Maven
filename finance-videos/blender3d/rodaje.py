# El rodaje: cada video trae su escenas.py con una función por escena; aquí vive lo que todas comparten.
#   $COSTA3D/v/bin/python videos/<id>/escenas.py <escena> <ancho> <alto> <muestras> <carpeta> [a-b | a,b,c]
# El cuadro i es el segundo i/FPS del VIDEO (no de la escena): así la voz, los subtítulos y la imagen usan el mismo reloj.
# tiempo.json (opcional, junto a escenas.py) = [[segundo del video, segundo en que se escribió la escena], …]. Si la voz cambia, se cambia esto y no las escenas.
import sys,os,math,time,json; from reparto import *; from tienda import *; from datos import *
FPS=30   # cuadros de verdad. A 12 se veía trabado (JP, 2 ene 2027); 30 cae parejo en la pantalla de un celular (60 Hz)
REPOSO=dict(cadera=(0,0,0),giro=0,torso=(0,0,0),cara=(0,0,0),ojos=(0,-4,1.4),manoL=(.28,-.25,.88),codoL=(1,.6,-.4),munL=(-.5,-.5,.1),dedosL=24,manoR=(-.28,-.25,.88),codoR=(-1,.6,-.4),munR=(.5,-.5,.1),dedosR=24,
  f_browInnerUp=.3,f_browOuterUp=.25,f_browDown=0,f_mouthSmile=.5,f_mouthFrown=0,f_cheekSquint=.25,f_eyeWide=.28,f_eyeSquint=0,f_jawOpen=0,f_mouthPucker=0,f_eyeBlink=0)
# gestos en coordenadas del propio personaje (pies en el origen, viendo hacia -Y). Medidos en Doña Lety (1.5 m)
GESTOS=dict(
  arriba=dict(manoL=(.40,-.20,1.55),munL=(.25,-.15,.95),codoL=(1,.1,-.6),dedosL=6,manoR=(-.40,-.20,1.53),munR=(-.25,-.15,.95),codoR=(-1,.1,-.6),dedosR=6),
  abre=dict(manoL=(.31,-.23,1.03),munL=(.62,-.60,.30),codoL=(.7,.5,-1),dedosL=8,manoR=(-.31,-.23,1.03),munR=(-.62,-.60,.30),codoR=(-.7,.5,-1),dedosR=8),   # brazos cortos: más allá de .35 de lado quedan tiesos, en cruz
  junta=dict(manoL=(.09,-.33,1.05),munL=(-.55,-.35,.55),codoL=(1,.3,-.9),dedosL=30,manoR=(-.09,-.33,1.05),munR=(.55,-.35,.55),codoR=(-1,.3,-.9),dedosR=30),
  cadera=dict(manoL=(.25,-.09,1.00),munL=(-.45,-.55,-.55),codoL=(1,.45,.1),dedosL=30,manoR=(-.25,-.09,1.00),munR=(.45,-.55,-.55),codoR=(-1,.45,.1),dedosR=30))
def planta(p,x,y,giro,cab,abre=.06):
    r=p['rig']; r.location=(x,y,0); r.rotation_euler=(0,0,math.radians(giro)); bpy.context.view_layer.update(); piernas(p,abre); M=r.matrix_world
    return dict(x=x,y=y,z=r.location.z-.005,giro=giro,cabeza=cab,pies={l:list(M@r.pose.bones['foot.'+l].head) for l in 'LR'},dpie={l:list((M@r.pose.bones['foot.'+l].tail)-(M@r.pose.bones['foot.'+l].head)) for l in 'LR'})
class actor:
    # K = [(segundo, cambios)]; los cambios se acumulan. 'g':'arriba' mete un gesto. Con local=True las manos van en coordenadas del personaje
    def __init__(s,p,x,y,giro,cab,K,parpadeos=(),local=True,semilla=1.0):
        s.p,s.parp,s.sem=p,parpadeos,semilla; s.base=planta(p,x,y,giro,cab); R=Matrix.Rotation(math.radians(giro),3,'Z'); C=[]; ac=dict(REPOSO) if local else {}
        for t,d in K:
            d={**GESTOS.get(d.get('g'),{}),**{k:v for k,v in d.items() if k!='g'}}; ac={**ac,**d}; m=dict(ac)
            if local:
                for k,v in ac.items():
                    if k[:4]=='mano': q=R@Vector(v); m[k]=(q.x+x,q.y+y,q.z)
                    elif k[:4]=='codo' or (k[:3]=='mun' and v is not None): m[k]=tuple(R@Vector(v))
            C.append((t,m))
        s.K=C; s.P={}
    def resuelve(s,ts):
        sin_mallas(s.p)
        for i,t in ts: s.P[i]=resuelve(s.p,s.K,t,s.base,s.sem)
        sin_mallas(s.p,False)
    def actua(s,i,t):
        r=s.p['rig']; hb,mw,ex=s.P[i]; r.matrix_world=Matrix(mw)
        for n,m in hb.items(): r.pose.bones[n].matrix_basis=Matrix(m)
        d=dict(ex); par=max([0]+[1-abs(t-x)/.11 for x in s.parp]); d['eyeBlink']=min(1,max(d.get('eyeBlink',0),par*1.4)); cara(s.p,**d)
        if 'bigote' in s.p or 'borde_gorra' in s.p: bigote_sigue(s.p)
def cielo_tienda(f=.4):
    S=bpy.context.scene; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(CASA+'ph/suburban_garden.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=f
def luces_foro(x=0,y=0,z=1.1,k=1):
    # las mismas luces de la tienda, para sets sin personaje
    luz('AREA',(x-1.9,y-2.6,z+1.5),150*k,1.5,(1,.90,.76),mira=(x,y,z)); luz('AREA',(x+2.0,y-2.4,z+.5),40*k,2.4,(.80,.88,1),mira=(x,y,z)); luz('AREA',(x,y,z+2.3),70*k,2.6,(1,.95,.86),mira=(x,y+.3,z-.6))
ZONAS=dict(firma=(0,.045,.46,.100),fuente=(.05,.775,.95,.825),subtitulos=(.05,.825,.95,.905))   # franjas que ocupa la capa de texto (x0,y0,x1,y1 desde arriba)
def _choques(dg,F,t):
    # ningún objeto atraviesa un letrero: se cruzan las mallas de verdad, no sus cajas
    from mathutils.bvhtree import BVHTree
    def malla(o):
        e=o.evaluated_get(dg); m=e.to_mesh(); M=o.matrix_world; v=[M@x.co for x in m.vertices]; p=[tuple(q.vertices) for q in m.polygons]; e.to_mesh_clear(); return v,p
    def caja(o): q=[o.matrix_world@Vector(v) for v in o.bound_box]; return [min(v[i] for v in q) for i in range(3)],[max(v[i] for v in q) for i in range(3)]
    V=[e for e in bpy.data.objects if e.name.startswith('cartel') and e.type=='EMPTY' and e.children and not e.hide_render and min(e.matrix_world.to_scale())>.9]
    if not V: return
    O=[(o,*caja(o)) for o in bpy.data.objects if o.type in('MESH','CURVE') and not o.hide_render and (o.type=='CURVE' or o.data.polygons) and not (o.parent and o.parent in V) and not (o.parent and o.parent.hide_render)]
    for e in V:
        for h in e.children:
            if h.type not in('MESH','CURVE'): continue
            a,b=caja(h); T=None
            for o,c,d in O:
                if any(c[i]>b[i] or d[i]<a[i] for i in range(3)): continue
                v,p=malla(o)
                if not p: continue
                T=T or BVHTree.FromPolygons(*malla(h)); n=next((x.data.body for x in e.children if x.type=='FONT'),e.name)
                if T.overlap(BVHTree.FromPolygons(v,p)): F.append((round(t,2),n,'atravesado por '+o.name.split('.')[0]))
def revisa(E,cam,c,cv,paso=.25):
    # CONTROL: ningún texto 3D se sale del cuadro, se encima con otro texto, cae bajo la firma o los subtítulos, ni queda tapado por un objeto
    from bpy_extras.object_utils import world_to_camera_view as w2c
    S=bpy.context.scene; F=[]; t=E['t0']; TX=[o for o in bpy.data.objects if o.type=='FONT' and not o.get('libre')]
    while t<E['t1']:
        for x in E.get('actores',[]): x.resuelve([(-1,t)]); x.actua(-1,t)
        if E.get('cuadro'): E['cuadro'](t)
        p,m,l=cv(t)[:3]; c.lens=float(l); cam.location=Vector(p); cam.rotation_euler=(Vector(m)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); B=[]
        for o in TX:
            if o.hide_render or min(o.matrix_world.to_scale())<.9 or (o.parent and o.parent.hide_render): continue
            q=[o.matrix_world@Vector(v) for v in o.bound_box]; u=[w2c(S,cam,v) for v in q]; x0,x1=min(v.x for v in u),max(v.x for v in u); y0,y1=1-max(v.y for v in u),1-min(v.y for v in u); n=o.data.body
            if x1<0 or x0>1 or y1<0 or y0>1 or max(v.z for v in u)<0: continue
            if x0<.02 or x1>.98 or y0<.02 or y1>.98: F.append((round(t,2),n,'se sale del cuadro'))
            for z,(a,b,d,e) in ZONAS.items():
                if x0<d and x1>a and y0<e and y1>b: F.append((round(t,2),n,'bajo '+z))
            for (a,b,d,e,k,pa) in B:
                if x0<d and x1>a and y0<e and y1>b and pa is not o.parent: F.append((round(t,2),n,'encimado con '+k))
            B.append((x0,y0,x1,y1,n,o.parent)); O=Vector(cam.location); tap=0; cs=[sum((v for v in q),Vector())/8]+[q[i]*.8+q[j]*.2 for i,j in ((0,6),(1,7),(2,4),(3,5))]
            for v in cs:
                d=v-O; ok,loc,_,_,h,_=S.ray_cast(dg,O,d.normalized(),distance=d.length-.02)
                if ok and h.original is not o and h.original.parent is not o.parent and not any(s.material and s.material.name.startswith(('vidrio','vaho')) for s in h.material_slots): tap+=1
            if tap>=2: F.append((round(t,2),n,'tapado por un objeto'))
        # lo que la escena declara `entero` (un mapa, una fila completa) cabe con aire: nada al ras de la orilla
        if 'entero' in E and t>=E['entero'][0]:
            o0=E['entero'][1][0]; e0=o0.evaluated_get(dg); m0=e0.to_mesh(); u=[w2c(S,cam,o0.matrix_world@x.co) for x in m0.vertices]; e0.to_mesh_clear()      # la primera por su contorno real; las demás por su caja
            u+=[w2c(S,cam,o.matrix_world@Vector(v)) for o in E['entero'][1][1:] if not o.hide_render for v in o.bound_box]; g=min(min(v.x for v in u),1-max(v.x for v in u),min(v.y for v in u),1-max(v.y for v in u))
            if g<.025: F.append((round(t,2),E['entero'][1][0].name,'al ras de la orilla o cortado'))
        # los letreros se revisan en CADA cuadro: una moneda cruza uno en menos de un cuarto de segundo
        for k in range(max(1,round(paso*FPS))):
            tk=t+k/FPS
            if tk>=E['t1']: break
            if k:
                if E.get('cuadro'): E['cuadro'](tk)
                p,m,l=cv(tk)[:3]; c.lens=float(l); cam.location=Vector(p); cam.rotation_euler=(Vector(m)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
            if k==0 or E.get('cuadro'): _choques(dg,F,tk)
            for o in TX:      # ni siquiera mientras crece puede nacer debajo de la fuente o de los subtítulos
                if o.hide_render or min(o.matrix_world.to_scale())<.3 or (o.parent and o.parent.hide_render): continue
                u=[w2c(S,cam,o.matrix_world@Vector(v)) for v in o.bound_box]; x0,x1=min(v.x for v in u),max(v.x for v in u); y0,y1=1-max(v.y for v in u),1-min(v.y for v in u)
                for z,(a,b,d,e) in ZONAS.items():
                    if max(v.z for v in u)>0 and x0<d and x1>a and y0<e and y1>b: F.append((round(tk,2),o.data.body,'bajo '+z))
        t+=paso
    R={}
    for t,n,q in F: R.setdefault((n,q),[]).append(t)
    for (n,q),v in R.items(): print(f'  ✗ «{n}» {q}: {min(v)}–{max(v)} s')
    print('QC','LIMPIO' if not R else f'{len(R)} problemas',flush=True); return R
def reloj(carpeta):
    f=os.path.join(carpeta,'tiempo.json'); P=json.load(open(f)) if os.path.exists(f) else [[0,0],[1e4,1e4]]; n,v=[q[0] for q in P],[q[1] for q in P]
    return (lambda t: float(np.interp(t,n,v))),(lambda t: float(np.interp(t,v,n)))      # video → escena, escena → video
def rueda(escenas,args=None):
    a=args or sys.argv[1:]
    if a==['lista']: print(' '.join(escenas)); return
    n,W,H,SP,D=a[0],int(a[1]),int(a[2]),int(a[3]),a[4]; r=a[5] if len(a)>5 else ''; t0=time.time(); nuevo(); E=escenas[n](); S=bpy.context.scene
    aE,aV=reloj(os.path.dirname(os.path.abspath(sys.argv[0])))
    i0,i1=math.ceil(aV(E['t0'])*FPS-.001),math.ceil(aV(E['t1'])*FPS-.001); I=list(range(i0,i1))
    if '-' in r: x,y=map(int,r.split('-')); I=[i for i in I if x<=i<y]
    elif r.startswith('s'): I=[round(float(q)*FPS) for q in r[1:].split(',')]      # s8.5,9.2 = segundos
    elif r=='qc': I=[]
    elif r: I=[int(q) for q in r.split(',')]
    os.makedirs(D,exist_ok=True); I=[i for i in I if not os.path.exists(f'{D}/f_{i:04d}.png')]; A=E.get('actores',[])
    for x in A: x.resuelve([(i,aE(i/FPS)) for i in I])
    print(n,'armado',round(time.time()-t0,1),'s ·',len(I),'cuadros',flush=True); calidad(S,SP,W,H)
    if A or E.get('sin_brillo',True):
        for o in bpy.data.objects:
            if o.type=='LIGHT' and o.data.type!='SUN': o.visible_glossy=E.get('brillo',False)
    c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); S.collection.objects.link(cam); S.camera=cam; c.dof.use_dof=True; c.dof.aperture_fstop=E.get('f',2.8); CK=E['cam']
    def cv(t):
        if t<=CK[0][0]: return CK[0][1:]
        for p,q in zip(CK,CK[1:]):
            if t<q[0]: k=eio((t-p[0])/(q[0]-p[0])); return [np.array(u,'d')*(1-k)+np.array(v,'d')*k for u,v in zip(p[1:],q[1:])]
        return CK[-1][1:]
    if A:
        p0=Vector(cv(E['t0'])[0]); ch=luz('AREA',tuple(p0+Vector((-.7,.25,.92))),E.get('chispa',260),.55,(1,1,1),mira=cabeza_mundo(A[0].p)); ch.visible_diffuse=False; cc=bpy.data.collections.new('chispa'); ch.light_linking.receiver_collection=cc
        for x in A: cc.objects.link(x.p['partes']['cornea'])
    if r=='qc': sys.exit(1 if revisa(E,cam,c,cv) else 0)
    S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('HILOS','2'))
    if os.environ.get('CAJA'): S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=eval(os.environ['CAJA'])
    SUP=E.get('tiembla',())
    for i in I:
        t=aE(i/FPS); f=f'{D}/f_{i:04d}.png'
        for x in A: x.actua(i,t)
        if E.get('cuadro'): E['cuadro'](t)
        p,m,l,*foco=cv(t); p,m=Vector(p),Vector(m); q=sum(g*math.exp(-(t-x)*9)*math.sin((t-x)*58) for x,g in SUP if t>=x); m=m+Vector((q*.3,0,q)); p=p+Vector((math.sin(t*1.1)*.006,0,math.sin(t*.83+1)*.005))
        c.lens=float(l); cam.location=p; cam.rotation_euler=(m-p).to_track_quat('-Z','Y').to_euler(); c.dof.focus_distance=float(foco[0]) if foco else (m-p).length
        S.render.filepath=os.path.abspath(f); t2=time.time(); bpy.ops.render.render(write_still=True); print('f',i,round(time.time()-t2,1),flush=True)
