# «El refri que Coca le presta a la tiendita». Nueve escenas, escritas con los tiempos de la primera voz; tiempo.json las lleva a la definitiva.
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','blender3d'))
from rodaje import *; from calle import *
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; ROJO='#C4232B'; AZUL='#2F5CB4'
COBRE=dict(n='cobre',col='#C4643C')
def rampa(t,a,b): return max(0,min(1,(t-a)/(b-a)))
def relleno(p,mira,e=8,z=1.9,x=0): return luz('AREA',(p[0]+x,p[1]+.4,z),e,.3,(1,.97,.92),mira=mira)

# ---------- 1 · 0.0–3.6 · «¡Doña Lety estrena refri! ¡Y no le costó ni un peso!»
def e1():
    cielo_tienda(); L=lety(); T=tienda(refri_=ROJO,sin=('wall_clock',)); R=T['refri']; refri_mono(R); z0=R.location.z
    # el gancho se entiende sin sonido desde el cuadro 1; al decir «ni un peso» el cartel voltea y da la cifra
    h1=cartel('¿Gratis?',(-.42,1.20,2.16),'El refri de Doña Lety',tam=.20,tsub=.40); h2=cartel('$0',(-.42,1.20,2.16),'Lo que le costó',tam=.24,tsub=.36,tinta='#8E2A1C')
    A=actor(L,-.22,.28,6,1.48,[
      (0,dict(torso=(-14,-6,0),cara=(-20,-10,0),ojos=(.8,.6,2.4),manoL=(.20,-.30,1.22),munL=(.1,-.3,.9),codoL=(1,.2,-1),dedosL=12,manoR=(-.20,-.30,1.22),munR=(-.1,-.3,.9),codoR=(-1,.2,-1),dedosR=12,f_jawOpen=.5,f_browInnerUp=.9,f_browOuterUp=.9,f_eyeWide=.9,f_mouthSmile=.15)),
      (.36,dict(cadera=(-.02,.03,-.05))),(.62,dict(cadera=(0,0,0),f_jawOpen=.35,f_mouthSmile=.7,cara=(-14,2,0),ojos=(.8,.6,1.3))),
      (1.15,dict(g='arriba',torso=(2,-7,2),cara=(0,-4,5),ojos=(.3,-4,1.4),f_jawOpen=.45,f_mouthSmile=1.0,f_cheekSquint=.55)),
      (1.42,dict(cadera=(0,0,-.035),manoL=(.38,-.24,1.44),manoR=(-.38,-.24,1.42))),(1.66,dict(cadera=(0,0,.0),manoL=(.40,-.20,1.57),manoR=(-.40,-.20,1.55))),
      (2.15,dict(g='abre',torso=(2,-4,0),cara=(4,-3,-4),f_jawOpen=.25)),
      (2.75,dict(cara=(6,2,4),manoL=(.33,-.24,1.08),manoR=(-.33,-.24,1.08),f_browOuterUp=1.0)),
      (3.35,dict(torso=(14,0,2),cara=(16,2,6),ojos=(.8,.8,1.5),manoL=(.50,.30,1.20),munL=(.15,.55,.85),codoL=(1,-.3,-.8),dedosL=3,manoR=(-.24,-.26,.92),munR=(.5,-.5,.1),codoR=(-1,.5,-.5),dedosR=22,f_jawOpen=.12)),(4,dict())],parpadeos=(.75,2.05,3.2))
    luces(L,T['fx'],T['fy']); relleno((.35,-2.9),cabeza_mundo(L))
    def cuadro(t):
        g=eio(rampa(t,1.95,2.35)); h1.rotation_euler[2]=math.pi*min(.5,g); h2.rotation_euler[2]=math.pi*(max(.5,g)-1)
        for e in (h1,h2): e.location.y=1.20-(e['w']/2+.02)*math.sin(math.pi*g)   # se adelanta mientras voltea, para no cortar el anaquel
        for e,v in ((h1,g<.5),(h2,g>=.5)): e.scale=(1 if v else 1e-4,)*3; e.hide_render=not v
        # cae, aplasta tantito, rebota y se queda
        if t<.30: z,s=1.15*(1-(t/.30)**2),1.03
        else: u=t-.30; z=.075*abs(math.sin(u*9.5))*math.exp(-u*6.5); s=1-.055*math.exp(-u*10)*math.cos(u*26)
        R.location.z=z0+z; R.scale=(1+(1-s)*.6,1+(1-s)*.6,s); R.rotation_euler=(0,math.radians(1.6*math.exp(-max(0,t-.3)*5)*math.sin(max(0,t-.3)*22)),0)
    return dict(t0=0,t1=3.64,actores=[A],cuadro=cuadro,tiembla=((.30,.030),),f=3.2,cam=[(0,(.34,-3.75,1.02),(.24,.7,1.22),40,4.1),(1.2,(.26,-3.45,1.20),(.20,.6,1.16),40,3.8),(3.6,(.18,-3.05,1.32),(.16,.5,1.16),41,3.4)])

# ---------- 2 · 3.64–8.38 · «Se lo prestó el refresquero. ¿Regalo? Pues… échale cuentas.»
def e2():
    L=lety(); B=beto(); T=tienda(refri_=ROJO,frente=-2.0); calle(); diablito(1.12,-3.35,.35,T['bot'])
    La=dict(cadera=(0,0,-.01),giro=0,dedosL=24,dedosR=24,codoL=(1,.6,-.4),codoR=(-1,.6,-.4),f_browDown=0,f_mouthFrown=0,f_eyeSquint=0,f_jawOpen=0,f_mouthPucker=0,f_eyeBlink=0)
    A=actor(L,-.62,-2.75,10,1.48,[
      (3.6,dict(La,torso=(6,-2,0),cara=(18,-2,4),ojos=(.4,-3.4,1.6),manoL=(-.40,-2.98,.90),munL=(-.6,-.3,.2),manoR=(-.86,-2.98,.90),munR=(.6,-.3,.2),f_mouthSmile=.9,f_cheekSquint=.4,f_browOuterUp=.5,f_browInnerUp=.4,f_eyeWide=.25)),
      (5.15,dict()),(5.55,dict(torso=(2,-4,2),cara=(4,-2,-8),ojos=(.2,-7,1.45),f_mouthSmile=.35,f_browOuterUp=.9,f_browInnerUp=.5,f_eyeWide=.45)),
      (6.7,dict()),(7.15,dict(torso=(4,2,0),cara=(8,4,8),manoR=(-.66,-3.05,1.07),munR=(.15,-.25,.9),codoR=(-1,.2,-1),dedosR=14,f_mouthSmile=.15,f_browOuterUp=.3,f_browInnerUp=.1,f_browDown=.45,f_eyeSquint=.35)),(8.4,dict(cara=(6,2,6)))],parpadeos=(4.3,5.45,7.0),local=False)
    K=actor(B,.50,-3.30,-14,1.56,[
      (3.6,dict(La,torso=(-4,-3,0),cara=(-6,-2,-4),ojos=(.2,-7,1.5),manoL=(.845,-3.30,1.33),munL=(.55,-.35,.05),codoL=(.5,.5,-1),dedosL=52,manoR=(.10,-3.42,1.62),munR=(-.25,-.1,.9),codoR=(-.7,.1,-1),dedosR=4,f_mouthSmile=.9,f_cheekSquint=.45,f_browOuterUp=.6,f_browInnerUp=.3,f_jawOpen=.18,f_eyeWide=.2)),
      (3.95,dict(manoR=(.02,-3.42,1.66),munR=(-.55,-.1,.8))),(4.25,dict(manoR=(.14,-3.42,1.64),munR=(.05,-.1,.95))),(4.55,dict(manoR=(.02,-3.42,1.66),munR=(-.55,-.1,.8))),(4.85,dict(manoR=(.12,-3.42,1.63),munR=(-.1,-.1,.95))),
      (5.35,dict(manoR=(.22,-3.55,1.02),munR=(.5,-.4,-.1),codoR=(-1,.5,-.5),dedosR=26,f_jawOpen=0)),
      (6.6,dict(cara=(-10,0,-4),f_mouthSmile=.55)),(7.1,dict(cara=(14,-12,0),ojos=(2.4,-5,3.2),f_mouthSmile=.0,f_mouthPucker=.75,f_browInnerUp=.8,f_browOuterUp=.3,f_cheekSquint=0,f_eyeWide=.35)),(8.4,dict(cara=(18,-14,2)))],parpadeos=(4.0,5.2,7.05),local=False,semilla=-.4)
    sol(); luz('AREA',(0,-.3,3.3),150,2.4,(1,.86,.66),mira=(0,0,0)); ca=luz('AREA',(-.9,-6.6,1.35),95,1.5,(1,.93,.84),mira=(.1,-3,1.45))
    return dict(t0=3.64,t1=8.38,actores=[A,K],chispa=420,f=2.4,cam=[(3.64,(.34,-8.5,1.38),(.12,-2.6,1.72),36,5.2),(5.2,(.20,-7.7,1.40),(.05,-2.7,1.62),38,4.5),(8.3,(.10,-7.25,1.42),(.02,-2.8,1.66),39,4.1)])

# ---------- 3 · 8.38–14.86 · «La luz de ese refri, en diez años… cuarenta y ocho mil pesos. ¡Casi el doble de lo que cuesta nuevo!»
# 1 moneda = $1,000 → 48 monedas de luz ($47,791) contra 26 del refri nuevo ($25,978)
def e3():
    cielo_tienda(); L=lety(); foro(); G=.030; R,_=refri(.86,.98,ROJO); m=oro(); P1=pila(-.13,-.05,48,g=G); P2=pila(.42,-.05,26,g=G,semilla=3)
    luzon=mat('foco','#9BE26B',.4,emi=6)
    # medidor de luz en la pared, con su disco girando, y el cable que sale del refri
    gr=mat('medidor','#C9CCD2',.45,.4); bl=mat('caratula','#F3EFE2',.5); caja(-.66,1.44,2.02,.30,.12,.42,gr,.03); bpy.ops.mesh.primitive_cylinder_add(radius=.125,depth=.09,location=(-.66,1.36,2.08),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(bl)
    bpy.ops.mesh.primitive_cylinder_add(radius=.07,depth=.006,location=(-.66,1.305,2.065)); disco=bpy.context.object; disco.data.materials.append(mat('disco','#B9BDC4',.25,1)); marca=caja(-.66,1.235,2.065,.022,.006,.012,mat('marca','#C4232B',.4),0); cuelga(marca,disco)
    for i in range(5): caja(-.725+i*.0325,1.312,2.135,.026,.006,.040,mat('num','#14161C',.4),.002)
    cable([(-.66,1.43,1.82),(-.66,1.43,.10),(.30,1.40,.06),(.62,1.34,.20)],.0,mat('cablen','#1B1D22',.5),r=.012)
    A=actor(L,-.74,.34,20,1.48,[
      (8.3,dict(torso=(10,-3,0),cara=(6,0,0),ojos=(-.2,-.05,.6),g='junta',f_mouthSmile=.55)),(9.6,dict(ojos=(-.15,-.05,1.0),cara=(6,4,0),f_browInnerUp=.6,f_browOuterUp=.5,f_mouthSmile=.3)),
      (10.9,dict(ojos=(-.1,-.05,1.45),cara=(8,-6,0),torso=(12,-6,0),f_eyeWide=.8,f_browInnerUp=.9,f_browOuterUp=.8,f_jawOpen=.25,f_mouthSmile=.0)),
      (11.7,dict(manoL=(.10,-.24,1.20),munL=(-.45,-.1,.85),codoL=(1,.1,-1),dedosL=14,manoR=(-.13,-.25,1.20),munR=(.45,-.1,.85),codoR=(-1,.1,-1),dedosR=14,f_jawOpen=.55)),
      (12.7,dict(cara=(14,2,4),ojos=(.42,-.1,.8))),(13.6,dict(cara=(-6,0,-6),torso=(0,-3,0),ojos=(.1,-4,1.35),f_browOuterUp=1.0,f_jawOpen=.35)),(15,dict(cara=(-8,2,-8)))],parpadeos=(8.9,10.4,12.45,13.5))
    luces(L,.86,.98); relleno((0,-3.2),cabeza_mundo(L))
    c1=cartel('$48 mil',(0,0,0),'De luz en 10 años',tam=.125); c2=cartel('$26 mil',(0,0,0),'El refri nuevo',tam=.100,tinta='#8E2A1C')
    def cuadro(t):
        k1=48*eio(rampa(t,8.55,11.6)); k2=26*eio(rampa(t,12.5,13.9)); P1.pon(k1); P2.pon(k2); disco.rotation_euler[2]=t*5
        s1=sale(t,9.58); c1.scale=(s1+1e-4,)*3; c1.location=(-.13,-.27,P1.alto(k1)+c1['h']/2+.07); s2=sale(t,13.18); c2.scale=(s2+1e-4,)*3; c2.location=(.44,-.27,P2.alto(k2)+c2['h']/2+.07); R.location.z=0
    return dict(t0=8.38,t1=14.86,actores=[A],cuadro=cuadro,f=4.0,cam=[(8.38,(-.10,-3.20,.98),(-.10,.2,.94),40,3.2),(11.6,(-.08,-3.55,1.14),(-.09,.2,1.12),40,3.55),(14.8,(-.06,-3.40,1.16),(-.07,.2,1.12),40,3.4)])

# ---------- 4 · 14.86–21.08 · «Se llama comodato: el refri sigue siendo de la embotelladora. Doña Lety pone el espacio… y la luz.»
def e4():
    cielo_tienda(); T=tienda(refri_=ROJO); R=T['refri']; fx,fy=T['fx'],T['fy']; yf=fy-T['P']/2
    et=etiqueta('PRESTADO',(fx+.02,yf-.075,1.62),w=.46,h=.19,tam=.066); gancho=caja(fx+.02,yf-.045,1.625,.03,.07,.018,mat('gancho','#C9CCD2',.3,1),.004)
    # contacto en la pared, y la clavija que entra cuando la voz dice «y la luz»
    bl=mat('contacto','#F3EFE2',.35,coat=.4); ng=mat('clavija','#1B1D22',.5); X,Y=.16,1.662; caja(X,Y,.42,.11,.016,.17,bl,.012)
    for dz in (-.035,.035):
        for sx in (-1,1): caja(X+sx*.013,Y-.009,.42+dz,.005,.004,.018,ng,0)
    cl=vacio('clavija',(X,Y-.012,.455)); cuelga(caja(X,Y-.055,.455,.05,.07,.045,ng,.012),cl)
    for sx in (-1,1): cuelga(caja(X+sx*.013,Y-.014,.455,.005,.022,.015,mat('pata','#D8B05A',.25,1),0),cl)
    crv=bpy.data.curves.new('cab','CURVE'); crv.dimensions='3D'; crv.bevel_depth=.009; crv.bevel_resolution=3; s=crv.splines.new('BEZIER'); s.bezier_points.add(3); oc=bpy.data.objects.new('cab',crv); bpy.context.scene.collection.objects.link(oc); crv.materials.append(ng)
    def cabo(dy):
        for b,(q,h) in zip(s.bezier_points,[((X,Y-.09-dy,.455),(0,-.09,-.03)),((X+.04,Y-.20-dy*.7,.09),(.06,-.03,-.06)),((X+.18,Y-.18,.013),(.07,.02,0)),((fx-.44,fy+.18,.11),(.08,.02,.06))]): b.co=q; b.handle_left=Vector(q)-Vector(h); b.handle_right=Vector(q)+Vector(h)
    led=bpy.data.materials.get('led'); E=led.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; lr=luz('AREA',(fx,yf-.25,1.2),0,.8,(.82,.91,1),mira=(.2,1.6,.5)); lr.visible_glossy=False; ch=luz('POINT',(X,Y-.10,.50),0,1,(1,.82,.45))
    luces_foro(.3,.6,1.2,.8); relleno((.6,-1.2),(fx,yf,1.4),6)
    def cuadro(t):
        u=t-14.86; et.rotation_euler=(0,math.radians(17*math.exp(-u*.85)*math.cos(u*5.4)),math.radians(7*math.exp(-u*.9)*math.sin(u*3.7)))
        k=eio(rampa(t,20.05,20.55)); dy=.17*(1-k)+.02*(1-k)*math.sin(t*5); cl.location.y=Y-.012-dy; cabo(dy)
        on=rampa(t,20.55,20.62)*(1-.7*(20.68<t<20.74)); E.default_value=.6+14*on; lr.data.energy=9*on; ch.data.energy=7*math.exp(-abs(t-20.58)*16) if t>20.5 else 0
    return dict(t0=14.86,t1=21.08,cuadro=cuadro,f=2.2,cam=[(14.86,(fx+.10,-.55,1.50),(fx+.02,yf,1.46),58,1.36),(18.3,(fx-.16,-.85,1.48),(fx-.02,yf,1.42),54,1.66),(19.3,(.60,-1.75,1.15),(.46,1.2,.92),40,2.8),(20.2,(.46,-.35,.62),(.30,1.5,.42),42,1.95),(21.08,(.52,-.75,.72),(.36,1.5,.58),40,2.3)])

# ---------- 5a · 21.08–24.28 · «¿Y qué gana la embotelladora? Que el refresco se venda frío.»
def e5a():
    cielo_tienda(.35); R,bot=refri(0,0,ROJO,lleno=False); R.location=(3,0,0); met=mat('charola','#C9CCD2',.3,1); fr=mat('fondofrio','#DCEBFF',.5,emi=.55); caja(0,.34,1.2,1.4,.02,1.2,fr,0)
    for z in (1.0,1.43):
        caja(0,.12 if z>1.2 else .035,z-.006,1.4,.40 if z>1.2 else .57,.012,met,.002)   # la de abajo sale más: la botella avanza SOBRE ella
        for i in range(24): caja(-.66+i*.0575,-.085,z+.012,.006,.006,.030,met,.001) if z>1.2 else None
    rs=np.random.RandomState(8); orden=[3,1,0,2,0,5,3,2,1,4]
    for i in range(9):
        for d in range(3):
            if i==4 and d==0: continue
            for me in bot[orden[(i+d)%10]]: pon(me,(-.40+i*.10,-.03+d*.105,1.0),rs.rand()*6,1.30); pon(me,(-.40+i*.10,-.03+d*.105,1.43),rs.rand()*6,1.30)
    h=vacio('heroe',(0,-.03,1.0))
    for me in bot[0]: o=pon(me,(0,0,0),0,1.30); o.parent=h
    gota=mat('gota','#F4FAFF',.02); B=gota.node_tree.nodes['Principled BSDF']; B.inputs['Transmission Weight'].default_value=.85; B.inputs['IOR'].default_value=1.33; bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=12,ring_count=8,location=(0,0,-5)); g=bpy.context.object; g.data.materials.append(gota); bpy.ops.object.shade_smooth()
    # cada gota se pega donde un rayo toca la botella de verdad: así ninguna queda separada del vidrio
    from mathutils.bvhtree import BVHTree
    vs,ps=[],[]
    for me in bot[0]: n0=len(vs); vs+=[x.co*1.30 for x in me.vertices]; ps+=[[n0+q for q in pl.vertices] for pl in me.polygons]
    BV=BVHTree.FromPolygons(vs,ps)
    for i in range(760):
        a=rs.uniform(0,math.tau); z=rs.uniform(.006,.205)*1.30; s=rs.choice([.0008,.0012,.0018,.0026],p=[.45,.3,.17,.08]); d=Vector((math.cos(a),math.sin(a),0)); q,_,_,_=BV.ray_cast(d*.3+Vector((0,0,z)),-d)
        if q is None: continue
        o=pon(g.data,tuple(q),0,1); o.scale=(s,s*.8,s*1.25); o.parent=h
    vap=bpy.data.materials.new('vaho'); vap.use_nodes=True; nt=vap.node_tree; nt.nodes.clear(); N=nt.nodes.new; K=nt.links.new; o_=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); em.inputs[0].default_value=(.85,.93,1,1); em.inputs[1].default_value=.9; tr=N('ShaderNodeBsdfTransparent'); mx=N('ShaderNodeMixShader'); co=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(2.2,2.2,1); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.4; no.inputs['Detail'].default_value=5; gr=N('ShaderNodeTexGradient'); gr.gradient_type='SPHERICAL'; m2=N('ShaderNodeMapping'); m2.inputs['Location'].default_value=(-1,-1,0); m2.inputs['Scale'].default_value=(2,2,1); mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; rp=N('ShaderNodeMapRange'); rp.inputs['From Min'].default_value=.42; rp.inputs['From Max'].default_value=.78; rp.inputs['To Max'].default_value=.75
    K(co.outputs['UV'],mp.inputs[0]); K(mp.outputs[0],no.inputs[0]); K(no.outputs[0],rp.inputs[0]); K(co.outputs['UV'],m2.inputs[0]); K(m2.outputs[0],gr.inputs[0]); K(gr.outputs[1],mu.inputs[0]); K(rp.outputs[0],mu.inputs[1]); K(mu.outputs[0],mx.inputs[0]); K(tr.outputs[0],mx.inputs[1]); K(em.outputs[0],mx.inputs[2]); K(mx.outputs[0],o_.inputs[0])
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-.20,1.03),rotation=(math.pi/2,0,0)); v=bpy.context.object; v.scale=(.75,.26,1); v.data.materials.append(vap); v.location.y=.02
    luz('AREA',(-.5,-.9,1.7),16,.5,(1,.95,.88),mira=(0,0,1.15)); luz('AREA',(.55,-.5,1.35),9,.3,(.75,.88,1),mira=(0,0,1.12)); luz('AREA',(0,.25,1.40),5,.5,(.8,.92,1),mira=(0,0,1.1))
    def cuadro(t):
        k=eio(rampa(t,22.0,23.3)); h.location=(0,-.03-.13*k,1.0); h.rotation_euler=(0,0,(t-21)*.30); mp.inputs['Location'].default_value=(t*.16,-t*.10,t*.05)
    return dict(t0=21.08,t1=24.28,cuadro=cuadro,f=2.0,brillo=True,cam=[(21.08,(.26,-1.15,1.25),(.03,0,1.19),50,1.15),(22.6,(.06,-.92,1.19),(0,-.1,1.16),56,.80),(24.2,(-.05,-.80,1.17),(0,-.1,1.155),58,.64)])

# ---------- 5b · 24.28–33.46 · «Arca Continental… 485 mil refris prestados en México. ¡Más refris que tiendas a las que visita!»
# Rojo: 1 refrito = 5,000 refris de Arca (97) y 1 tiendita = 5,000 puntos de venta (72), solo en los 14 estados donde opera.
# Verde: otras embotelladoras en los otros 18, sin escala (no hay cifra verificada). JP vio vacío el centro y el sur: el país se llena, pero sin atribuirle a Arca lo que no es suyo.
def e5b():
    fondo('#BFD3EE',.55); E=.1; M=json.load(open(AQUI+'../../blender3d/mexico.json')); Q=json.load(open(AQUI+'puntos-mapa.json')); O=json.load(open(AQUI+'puntos-resto.json')); O.sort(key=lambda q:-q[1]+q[0]*.35)
    mar=mat('mar','#4173D1',.28,coat=.6); tierra=mat('tierra','#E9DDA6',.85); base=mat('basem','#CDB878',.8)
    caja(0,20,-.06,90,60,.1,mar,0); lamina([[(x*E,y*E) for x,y in p] for p in M],tierra,.07,'mexico',canto=.012).location.z=.03; lamina([[(x*E,y*E) for x,y in p] for p in M],base,.03,'playa',canto=.03).location.z=-.01
    top=.077; mr,mt,mv=mini_refri(),mini_tienda(),mini_refri('#5F7A3A'); rs=np.random.RandomState(5); ix=list(range(169)); rs.shuffle(ix); RI,TI=sorted(ix[:97],key=lambda i:Q[i][0]),sorted(ix[97:],key=lambda i:Q[i][0])
    fr=[(pon(mr,(Q[i][0]*E,Q[i][1]*E,top),rs.uniform(-.2,.2),1),26.15+1.9*k/96) for k,i in enumerate(RI)]; ti=[(pon(mt,(Q[i][0]*E,Q[i][1]*E,top),rs.uniform(-.15,.15)),31.6+1.2*k/71) for k,i in enumerate(TI)]
    ot=[(pon(mv,(x*E,y*E,top),rs.uniform(-.2,.2),1),27.35+1.25*k/len(O)) for k,(x,y) in enumerate(O)]
    # los carteles van de pie detrás del mapa, sobre el mar: nunca encima de él
    c1=cartel('485 mil',(-.05,1.75,.50),'Prestados por Arca Continental',tam=.36,tsub=.38); c2=cartel('358 mil',(-.05,1.75,.50),'Tiendas que visita',tam=.36,tsub=.38,tinta='#8E2A1C')
    c3=cartel('Otras embotelladoras',(-.68,-1.02,.16),tam=.110,tinta='#46602A',aire=.05); c3.rotation_euler=(-.62,0,0)
    s=bpy.data.lights.new('s','SUN'); s.energy=3.6; s.angle=math.radians(3); s.color=(1,.90,.76); o=bpy.data.objects.new('s',s); o.rotation_euler=(math.radians(38),math.radians(-26),0); bpy.context.scene.collection.objects.link(o)
    def cuadro(t):
        for q,a in fr: k=sale(t,a,.42,.5); b=.030*max(0,math.sin((t-31.6)*9+q.location.x*4))*(1 if 31.5<t<33.0 else 0); q.scale=(.98,.98,.98*k+1e-4) if k>0 else (1e-4,)*3; q.hide_render=k<=0; q.location.z=top+b
        for q,a in ti: k=sale(t,a,.4,.4); q.scale=(.86*k+1e-4,)*3; q.hide_render=k<=0
        for q,a in ot: k=sale(t,a,.42,.5); q.scale=(.98,.98,.98*k+1e-4) if k>0 else (1e-4,)*3; q.hide_render=k<=0
        k=sale(t,27.9); c3.scale=(k+1e-4,)*3; c3.hide_render=k<=0
        k=sale(t,28.5); c1.scale=(k+1e-4,)*3; c1.location.z=.50+.80*eio(rampa(t,31.4,32.0)); k2=sale(t,32.2); c2.scale=(k2+1e-4,)*3; c2.hide_render=k2<=0
    return dict(t0=24.28,t1=33.46,cuadro=cuadro,entero=(26.5,[bpy.data.objects['mexico']]+[q for q,_ in fr+ot]),f=5.6,brillo=True,cam=[(24.28,(-1.30,-1.30,1.15),(-.80,.50,.05),42,2.1),(26.5,(-.08,-4.05,5.1),(.07,.22,.12),39,6.6),(31.3,(.07,-4.15,5.2),(.07,.26,.15),39,6.7),(33.4,(.11,-4.25,5.3),(.06,.40,.25),39,6.9)])

# ---------- 6 · 33.46–42.54 · «Y esto casi nadie se lo cuenta… En 2007, Coca-Cola se comprometió… a no exigirles exclusividad a los pequeños comercios.»
def e6():
    cielo_tienda(); L=lety(); B=beto(); T=tienda(refri_=ROJO,sin=('wall_clock',))
    A=actor(L,-.34,-.35,10,1.48,[
      (33.3,dict(torso=(-4,8,3),cara=(-6,-2,-6),ojos=(.0,-4,1.35),manoR=(-.19,-.36,1.13),munR=(.35,-.25,.85),codoR=(-1,.1,-1),dedosR=10,manoL=(.27,-.25,.90),f_mouthPucker=.45,f_mouthSmile=.25,f_browInnerUp=.7,f_browOuterUp=.8,f_eyeWide=.5)),
      (34.4,dict(ojos=(.6,-.1,1.5),cara=(14,0,-2))),(35.0,dict(ojos=(.0,-4,1.35),cara=(-4,-2,-8),f_mouthPucker=.2,f_mouthSmile=.5)),
      (36.3,dict(torso=(6,-2,0),cara=(20,-4,2),ojos=(.55,.0,1.6),g='cadera',f_mouthPucker=0,f_mouthSmile=.05,f_browDown=.35,f_browOuterUp=.5,f_browInnerUp=.2,f_eyeWide=.2,f_eyeSquint=.25)),
      (39.2,dict()),(39.9,dict(torso=(-8,-4,0),cara=(-16,2,4),ojos=(-.9,-.5,1.1),g='abre',f_browDown=0,f_browOuterUp=.9,f_browInnerUp=.6,f_mouthSmile=.75,f_eyeWide=.5,f_eyeSquint=0,f_jawOpen=.15)),(41.4,dict(cara=(-2,0,-5),torso=(-2,-4,0),ojos=(.1,-4,1.35),f_mouthSmile=.95,f_jawOpen=.2)),(42.6,dict())],parpadeos=(34.2,36.0,38.4,39.7,41.2))
    K=actor(B,.44,.20,-12,1.56,[
      (33.3,dict(g='cadera',manoL=(.33,-.10,.98),manoR=(-.33,-.10,.98),cara=(-10,2,0),ojos=(-.4,-.6,1.4),f_mouthSmile=.4)),(35.3,dict()),
      (36.2,dict(cara=(16,-20,4),torso=(4,-3,0),ojos=(1.8,-1.5,3.4),f_mouthSmile=0,f_mouthPucker=.9,f_browInnerUp=.9,f_browOuterUp=.5,f_cheekSquint=0,g='junta')),(37.4,dict(cara=(10,-22,-4))),(38.8,dict(cara=(18,-18,6))),
      (40.0,dict(cara=(-16,2,-2),ojos=(-1.0,-.9,1.0),f_mouthPucker=.1,f_browOuterUp=.8,f_eyeWide=.5)),(41.4,dict(cara=(-10,6,6),f_mouthSmile=.5,f_mouthPucker=0,f_browInnerUp=.9)),(42.6,dict())],parpadeos=(34.6,37.2,39.6,41.7),semilla=.6)
    # aguas de otras marcas que van apareciendo en el mostrador: eso es no tener exclusividad
    vd=vidrio('jarra','#F4FAFF',.2); J=[]; jar=torno([(0,.004),(.062,.004),(.070,.02),(.074,.15),(.064,.20),(.068,.225)],vd,'jarra'); cols=['#F07A12','#7A1F4F','#3E8E2F','#F2C230']
    for i,c in enumerate(cols):
        e=vacio('jarra%d'%i,(-.98+i*.165,.50+.05*(i%2),1.044)); q=pon(jar,(0,0,0)); q.parent=e; a=pon(torno([(0,.01),(.060,.01),(.067,.022),(.070,.145),(0,.145)],mat('agua'+c,c,.12,coat=.6),'agua'+str(i)),(0,0,0)); a.parent=e; ta=pon(torno([(0,.222),(.072,.222),(.072,.236),(0,.240)],mat('tapaj'+c,c,.4),'tapaj'+str(i)),(0,0,0)); ta.parent=e; J.append((e,39.5+i*.38))
    luces(L,T['fx'],T['fy']); relleno((-.05,-3.1),cabeza_mundo(L)); luz('AREA',(1.3,-1.9,2.1),45,.8,(1,.93,.84),mira=cabeza_mundo(B))
    c=cartel('2007',(.04,.0,2.02),'Compromiso de Coca-Cola',tam=.22,tsub=.36); c.location=(.0,.35,2.14)
    def cuadro(t):
        k=sale(t,35.75,.45); c.scale=(k+1e-4,)*3; c.rotation_euler=(0,0,math.radians(3*math.sin(t*1.3)))
        for e,a in J: s=sale(t,a,.45,.5); e.scale=(s+1e-4,)*3
    return dict(t0=33.46,t1=42.54,actores=[A,K],cuadro=cuadro,f=3.2,cam=[(33.46,(-.20,-2.35,1.36),(-.13,-.2,1.24),42,1.95),(35.2,(-.14,-2.50,1.38),(-.07,-.1,1.26),41,2.1),(36.3,(.02,-3.20,1.42),(.02,.1,1.36),42,2.95),(39.2,(.02,-3.15,1.42),(.02,.1,1.36),42,2.95),(40.1,(-.10,-3.25,1.44),(-.14,.1,1.34),41,3.0),(42.5,(-.08,-3.15,1.44),(-.12,.1,1.34),41,2.9)])

# ---------- 7 · 42.54–48.08 · «Si Doña Lety compra el suyo, paga la misma luz, más veintiséis mil pesos del refri.»
def e7():
    cielo_tienda(); foro(); G=.0235; a,_=refri(-.53,.98,ROJO); b,_=refri(.53,.98,AZUL); o,c=oro(),oro(**COBRE)
    P1=pila(-.36,-.05,48,g=G,r=.14); P2=pila(.36,-.05,48,g=G,r=.14,semilla=5); P3=pila(.36,-.05,26,g=G,r=.14,mats=[c]*26,z0=48*G,semilla=6); luces_foro(0,.2,1.1,1.0); relleno((0,-3.3),(0,0,1.2),10)
    c1=cartel('$48 mil',(0,0,0),'Prestado: luz',tam=.128,tsub=.43); c2=cartel('$74 mil',(0,0,0),'Propio: luz + refri',tam=.128,tsub=.43); c3=cartel('$48 mil',(0,0,0),'Propio: la misma luz',tam=.128,tsub=.43)
    def cuadro(t):
        k1=48*eio(rampa(t,42.9,44.4)); k2=48*eio(rampa(t,43.9,45.6)); k3=26*eio(rampa(t,45.95,47.2)); P1.pon(k1); P2.pon(k2); P3.pon(k3)
        s=sale(t,43.5); c1.scale=(s+1e-4,)*3; c1.location=(-.36,-.27,P1.alto(k1)+c1['h']/2+.06); z=(P3.alto(k3) if k3>0 else P2.alto(k2))+c2['h']/2+.06; s=sale(t,44.9)*(t<46.1); c3.scale=(s+1e-4,)*3; c3.location=(.35,-.27,z); s=sale(t,46.1); c2.scale=(s+1e-4,)*3; c2.location=(.35,-.27,z)   # dice 74 solo cuando ya caen las del refri
    return dict(t0=42.54,t1=48.08,cuadro=cuadro,f=4.0,sin_brillo=True,cam=[(42.54,(0,-3.20,1.05),(0,.2,1.00),38,3.2),(45.5,(.02,-3.55,1.20),(0,.2,1.13),38,3.5),(48,(.05,-3.45,1.24),(.03,.2,1.18),38,3.4)])

# ---------- 8 · 48.08–53.6 · «¿Tú qué harías? ¿Te quedas con el prestado… o juntas para el tuyo?»
def e8():
    cielo_tienda(); L=lety(); T=tienda(refri_=ROJO,sin=('bananas','wall_clock')); fin=cartel('¿Tú qué harías?',(.0,.70,2.10),'Prestado o propio',tam=.115,tsub=.48); et=etiqueta('PRESTADO',(.70,.735,1.70),w=.40,h=.165,tam=.056)
    # banquito con la alcancía
    md=mat('banco','#8A5A34',.55); caja(-.33,-.44,.66,.34,.34,.035,md,.01)
    for sx in (-1,1):
        for sy in (-1,1): caja(-.33+sx*.13,-.44+sy*.13,.325,.035,.035,.65,md,.006)
    mr=marranito(-.33,-.45,.678,.80,1.05); mo=pon(moneda(oro(),.075,.013),(-.33,-.45,1.3),.80)
    A=actor(L,.10,.26,-2,1.48,[
      (48.0,dict(g='abre',torso=(0,-4,0),cara=(-2,-3,-6),ojos=(.0,-4,1.38),f_browOuterUp=.9,f_browInnerUp=.6,f_mouthSmile=.6,f_jawOpen=.15,f_eyeWide=.45)),(48.7,dict(cara=(2,-2,6),manoL=(.33,-.24,1.08),manoR=(-.33,-.24,1.08))),
      (49.4,dict(torso=(14,0,2),cara=(20,2,6),ojos=(.8,.7,1.5),manoL=(.36,.36,1.20),munL=(.15,.55,.85),codoL=(1,-.3,-.8),dedosL=3,manoR=(-.26,-.26,.90),munR=(.5,-.5,.1),codoR=(-1,.5,-.5),dedosR=22,f_jawOpen=0,f_mouthSmile=.5)),
      (50.2,dict()),(50.75,dict(torso=(-12,-3,-3),cara=(-18,-12,-4),ojos=(-.6,-.3,.9),manoL=(.27,-.25,.9),munL=(-.5,-.5,.1),codoL=(1,.6,-.4),dedosL=24,manoR=(-.40,-.36,1.24),munR=(-.25,-.55,-.45),codoR=(-1,.2,-.6),dedosR=34,f_mouthSmile=.45,f_browInnerUp=.7)),
      (51.5,dict()),(52.05,dict(g='junta',torso=(0,-4,0),cara=(-2,-3,-7),ojos=(.0,-4,1.38),f_mouthSmile=.9,f_cheekSquint=.35,f_browOuterUp=.95,f_eyeWide=.4)),(53.6,dict(cara=(0,-2,-9)))],parpadeos=(48.5,49.2,50.6,51.9,53.1))
    luces(L,T['fx'],T['fy']); relleno((.0,-2.9),cabeza_mundo(L))
    def cuadro(t):
        k=sale(t,48.15,.45); fin.scale=(k+1e-4,)*3
        et.rotation_euler=(0,math.radians(8*math.exp(-abs(t-49.5)*.9)*math.cos((t-49.5)*5)),0)
        u=rampa(t,51.05,51.45); mo.location.z=1.20-.255*u**2; mo.rotation_euler=(math.pi/2,0,.80+math.pi/2); mo.hide_render=t<50.7 or u>=1; mr.scale=(1,1,1-.10*math.exp(-max(0,t-51.45)*7)*math.cos(max(0,t-51.45)*24)*(t>51.45))
    return dict(t0=48.08,t1=53.6,actores=[A],cuadro=cuadro,f=3.0,cam=[(48.08,(.08,-3.15,1.34),(.11,.3,1.18),41,3.3),(50.3,(.09,-3.15,1.34),(.12,.3,1.17),41,3.3),(51.2,(.05,-3.10,1.32),(.05,.2,1.12),41,3.2),(53.5,(.10,-2.80,1.36),(.10,.3,1.20),43,2.95)])

if __name__=='__main__': rueda(dict(e1=e1,e2=e2,e3=e3,e4=e4,e5a=e5a,e5b=e5b,e6=e6,e7=e7,e8=e8))
