# Portada del canal (2560x1440): una barda pintada del barrio con el nombre como rótulo, Doña Lety y Beto.
# El celular solo enseña el centro (1546x423) y la computadora la franja completa (2560x423): todo lo que importa vive ahí.
# CUADROS aparte · python canal/portada.py portada 2560 1440 32 <carpeta> 0
import os,sys; RAIZ=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); sys.path.insert(0,os.path.join(RAIZ,'blender3d'))
from rodaje import *; from calle import *
TI='#173C8C'; F=os.path.abspath(RAIZ)+'/assets/fonts/'
def calca(ruta,x,y,z,ancho,col):     # el logo de verdad, pintado en la pared: la forma sale de su propio archivo
    im=bpy.data.images.load(ruta); m=mat('logo',col,.6); nt=m.node_tree; p=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'][0]; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.links.new(t.outputs['Alpha'],p.inputs['Alpha'])
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(ancho,ancho*im.size[1]/im.size[0],1); o.data.materials.append(m); return o
def rotulo(s,x,z,tam,col,fuente,izq=True):
    o=texto3d(s,(x,-.008,z),tam,mat('r'+col,col,.55),fuente=F+fuente,grueso=.004); o.data.align_x='LEFT' if izq else 'CENTER'; return o
def portada():
    P=lambda n,c,e=.5,s=.12,v=1.45: mat(n,c,tex='plastered_wall_04',esc=e,tinte=(c,s,v)); pared=P('barda','#FBE8AC',.5,.1,1.85); zoclo=P('zoc','#3F6FCC',.5,0,1.6); bl=mat('blanco','#F7F1DF',.5); ne=mat('reja','#23324F',.5); con=mat('banq','#CFC6B4',tex='concrete_pavement',esc=.8,tinte=('#FFF3DE',.2,1.2))
    caja(0,.12,1.31,9,.24,2.62,pared,.004); caja(0,.108,.36,9.01,.24,.72,zoclo,.004); caja(0,.09,2.64,9.05,.36,.09,bl,.01); caja(0,-1.2,-.05,12,2.5,.1,con,.01)
    calca(os.path.abspath(RAIZ)+'/assets/brand/logo_mask.png',-1.55,-.006,1.40,.46,TI)
    rotulo('COSTA STUDIO',-1.24,1.63,.228,TI,'Unbounded-800.ttf'); rotulo('FINANCE',-1.24,1.39,.228,'#A03C1C','Unbounded-800.ttf'); rotulo('by JP Armendáriz',-1.23,1.20,.118,'#14203A','SpaceGrotesk-500.ttf'); rotulo('La cuenta de la calle',-1.23,1.00,.185,TI,'InstrumentSerif-400.ttf')
    vd=mat('vidriov','#33507F',.12,coat=1)
    for x in (-2.45,2.48): ventana(x,1.42,.62,.86,0,bl,ne); caja(x,-.012,1.42,.60,.03,.84,vd,0); [caja(x+a,-.035,1.42+b,.105,.13,.105,bl,.004) for a in (-.34,.34) for b in (-.46,.46)]
    picado((-3.6,-.55,2.93),(3.6,-.55,2.93),.22,19)
    for a in [('potted_plant_01',(-1.95,-.42,0),.6,.80),('potted_plant_04',(2.08,-.40,0),.4,1.5),('planter_pot_clay',(-2.80,-.42,0),0,1.0),('jacaranda_tree',(3.2,2.8,-.9),.8,.42)]:
        try: prop(*a)
        except Exception as ex: print('NO',a[0],ex)
    jacaranda_morada(); L=lety(); B=beto()
    A=actor(L,.56,-.66,4,1.48,[(0,dict(torso=(-2,-4,0),cara=(2,-5,0),ojos=(-.1,-6,1.36),manoL=(.20,-.24,.90),munL=(-.6,-.3,.2),codoL=(1,.6,-.4),dedosL=24,manoR=(-.24,-.23,.90),munR=(.6,-.3,.2),codoR=(-1,.6,-.4),dedosR=24,f_mouthSmile=1.0,f_cheekSquint=.5,f_browOuterUp=.55,f_browInnerUp=.35,f_jawOpen=.10))])
    K=actor(B,1.15,-.50,-8,1.56,[(0,dict(torso=(-2,3,0),cara=(-4,3,0),ojos=(.1,-6,1.36),manoL=(.38,-.16,1.50),munL=(.3,-.1,.9),codoL=(.7,.1,-1),dedosL=5,f_mouthSmile=1.0,f_cheekSquint=.45,f_browOuterUp=.55))])
    sol(az=-34,al=32,f=3.4); luz('AREA',(.5,-4.4,1.15),150,2.2,(1,.94,.86),mira=(.95,-.3,1.45)); luz('AREA',(-1.2,-4.0,1.9),60,2.4,(1,.95,.88),mira=(-.6,0,1.3))
    return dict(t0=0,t1=.04,actores=[A,K],chispa=260,f=8,cam=[(0,(0,-7.2,1.36),(0,0,1.36),43,6.7),(1,(0,-7.2,1.36),(0,0,1.36),43,6.7)])
if __name__=='__main__': rueda(dict(portada=portada))
