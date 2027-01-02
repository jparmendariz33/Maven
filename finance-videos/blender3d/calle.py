from gente import *
R_=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def franjas(nombre,a,b,ancho=.16,eje='X'):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new; co=N('ShaderNodeTexCoord'); sx=N('ShaderNodeSeparateXYZ'); K(co.outputs['Object'],sx.inputs[0])
    p=N('ShaderNodeMath'); p.operation='PINGPONG'; p.inputs[1].default_value=ancho; K(sx.outputs[eje],p.inputs[0]); g=N('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=ancho/2; K(p.outputs[0],g.inputs[0])
    x=N('ShaderNodeMix'); x.data_type='RGBA'; K(g.outputs[0],x.inputs[0]); x.inputs[6].default_value=(*lin(a),1); x.inputs[7].default_value=(*lin(b),1); K(x.outputs[2],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.85; B.inputs['Sheen Weight'].default_value=.3; return m
def cable(pts,cae,m,r=.011,n=18):
    c=bpy.data.curves.new('cable','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=1
    for (a,b) in zip(pts,pts[1:]):
        s=c.splines.new('POLY'); s.points.add(n-1)
        for i in range(n): u=i/(n-1); q=Vector(a)*(1-u)+Vector(b)*u; s.points[i].co=(q.x,q.y,q.z-cae*4*u*(1-u),1)
    o=bpy.data.objects.new('cable',c); bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def picado(a,b,cae,n=13,w=.30,h=.24,cols=('#4173D1','#F3EED2','#BB6F58','#C7A317')):
    # papel picado: banderines con calado y borde de ondas
    ms=[]
    for c in cols:
        m=bpy.data.materials.new('papel'+c); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new; B.inputs['Base Color'].default_value=(*lin(c),1); B.inputs['Roughness'].default_value=.7
        u=N('ShaderNodeUVMap'); v=N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=5; v.inputs['Randomness'].default_value=0; K(u.outputs[0],v.inputs[0]); g=N('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.27; K(v.outputs['Distance'],g.inputs[0]); K(g.outputs[0],B.inputs['Alpha']); ms.append(m)
    A=Vector(a);Z=Vector(b); rs=np.random.RandomState(8); cable([a,b],cae,mat('hilo','#F3EED2',.8),.004,30)
    for i in range(n):
        u=(i+.5)/n; q=A*(1-u)+Z*u; q.z-=cae*4*u*(1-u); d=(Z-A).normalized(); f=rs.rand()*.25-.12; V=[];F=[]
        for j in range(9):
            for k in range(5): z=-h*(k/4)*(1 if k<4 else 1-.13*abs(math.sin(j/8*math.pi*3))); V.append(tuple(q+d*((j/8-.5)*w)+Vector((0,f*(k/4)**2*.5,z))))
        for j in range(8):
            for k in range(4): s=j*5+k; F.append((s,s+5,s+6,s+1))
        me=bpy.data.meshes.new('pp'); me.from_pydata(V,[],F); uv=me.uv_layers.new(); [setattr(uv.data[l.index],'uv',((l.vertex_index//5)/8,(l.vertex_index%5)/4)) for l in me.loops]; me.materials.append(ms[i%len(ms)]); o=bpy.data.objects.new('pp',me); bpy.context.scene.collection.objects.link(o)
def ventana(x,z,w,h,y,marco,reja,luzc=None):
    caja(x,y+.10,z,w,.05,h,mat('vv','#23324a' if not luzc else luzc,.08,emi=1.2 if luzc else 0,coat=1),0)
    for s in (-1,1): caja(x+s*(w/2+.04),y-.01,z,.08,.10,h+.16,marco,.008); caja(x,y-.01,z+s*(h/2+.04),w+.16,.10,.08,marco,.008)
    for i in range(int(w/.13)): caja(x-w/2+(i+.5)*w/int(w/.13),y-.07,z,.014,.014,h+.06,reja,0)
    for s in (-.3,.3): caja(x,y-.07,z+s*h,w+.08,.014,.02,reja,0)
def calle(nombre='ABARROTES',sub='Doña Lety',yf=-2.0):
    P=lambda n,c,e=.5,s=.12,v=1.45: mat(n,c,tex='plastered_wall_04',esc=e,tinte=(c,s,v)); mu=P('fach','#F1E4B4',.5,.1,1.75); zo=P('fz','#3F6FCC',.5,0,1.6); te=P('vec1','#C0705A'); mo=P('vec2','#D9B33A'); bl=mat('mb','#F3EED2',.6); ne=mat('fe','#2A2F3A',.45,.6); con=mat('con','#B9B2A4',tex='concrete_pavement',esc=.45,tinte=('#FFF3DE',.3,1.15)); asf=mat('asf','#77726b',tex='asphalt_02',esc=.35,tinte=('#E9DCCB',.2,1.35)); oro=mat('guarn','#D9B33A',.75)
    f=yf-.10; A0,A1=-1.3,1.6; X0,X1=-2.25,2.45; H=3.55
    for a,b in ((X0,A0),(A1,X1)): caja((a+b)/2,yf,H/2+.5,b-a,.2,H-1.0,mu,.004); caja((a+b)/2,yf-.012,.5,b-a+.01,.22,1.0,zo,.004)
    caja((A0+A1)/2,yf,(2.4+H)/2,A1-A0,.2,H-2.4,mu,.004); caja((X0+X1)/2,yf-.02,H+.05,X1-X0+.1,.34,.12,bl,.01); caja((X0+X1)/2,0,H,X1-X0,4.2,.1,mu,0); caja(X1-.05,0,H/2,.1,4,H,mu,0)
    for x in (A0-.03,A1+.03): caja(x,yf-.03,1.2,.07,.24,2.4,bl,.006)
    for i in range(7): caja((A0+A1)/2,yf+.02-.012*(i%2),2.38-i*.045,A1-A0,.05,.04,mat('cort','#9AA3AD',.35,.8),.006)          # cortina enrollada
    # letrero pintado en la pared y toldo
    caja((X0+X1)/2,f-.012,3.03,3.9,.03,.72,zo,.01); fu=R_+'/assets/fonts/'; lt=mat('lt','#FFF6D8',.5)
    texto3d(nombre,((X0+X1)/2,f-.034,3.14),.33,lt,fuente=fu+'Unbounded-800.ttf',grueso=.008); texto3d(sub,((X0+X1)/2,f-.034,2.80),.27,mat('lt2','#F2D46B',.5),fuente=fu+'InstrumentSerif-400.ttf',grueso=.005)
    tm=franjas('toldo','#F3EED2','#4173D1',.36); V=[];F=[]; n=60; ax0,ax1=A0-.22,A1+.22
    for i in range(n+1):
        x=ax0+(ax1-ax0)*i/n; on=abs(math.sin((x-ax0)/.18*math.pi/2*1.0)); 
        for (y,z) in ((f-.01,2.60),(f-.42,2.47),(f-.82,2.31),(f-.83,2.31-.13-.045*on)): V.append((x,y,z))
    for i in range(n):
        for k in range(3): s=i*4+k; F.append((s,s+1,s+5,s+4))
    me=bpy.data.meshes.new('toldo'); me.from_pydata(V,[],F); me.materials.append(tm); o=bpy.data.objects.new('toldo',me); bpy.context.scene.collection.objects.link(o); so=o.modifiers.new('g','SOLIDIFY'); so.thickness=.012
    for x in (ax0+.05,ax1-.05): cable([(x,f,2.15),(x,f-.80,2.30)],0,ne,.012,2)
    # vecinos
    caja(-5.3,yf+.15,2.9,6.06,.3,5.8,te,.004); caja(-5.3,yf-.02,.45,6.08,.1,.9,P('z1','#7A3F31',.5,0,1.7),.004); ventana(-3.15,1.75,.95,1.25,yf,bl,ne); ventana(-3.15,4.35,.95,1.35,yf,bl,ne,'#FFD9A0'); caja(-3.15,yf-.28,3.52,1.5,.6,.09,bl,.01)
    for i in range(14): caja(-3.85+i*.108,yf-.55,3.86,.014,.014,.62,ne,0)
    caja(-3.15,yf-.55,4.17,1.46,.03,.03,ne,.004); prop('potted_plant_04',(-3.6,yf-.4,3.57),.4,1.3); prop('planter_pot_clay',(-2.75,yf-.42,3.57),0,.9)
    caja(5.6,yf+.15,2.35,6.26,.3,4.7,mo,.004); caja(5.6,yf-.02,.45,6.28,.1,.9,P('z2','#F3EED2',.5,.1,1.3),.004); ventana(3.35,1.8,.95,1.3,yf,P('mv','#2F5CB4',.5,0,1.7),ne); ventana(3.35,3.75,.85,.95,yf,bl,ne)
    # azotea: tinaco, varillas, tanque, ropa tendida
    ti=mat('tin','#D9CDB8',.55); pf=[(0,0),(.52,0),(.55,.05)]+[(.55+.018*(i%2),.12+i*.09) for i in range(11)]+[(.5,1.16),(.30,1.34),(.20,1.38),(.20,1.46),(0,1.47)]; pon(torno(pf,ti,n=40),(1.55,-.6,H+.3)); caja(1.55,-.6,H+.17,1.1,1.1,.26,mat('tab','#B9684C',tex='red_brick_03',esc=.8),.005)
    va=mat('var','#8A4A30',.7,.5)
    for x in (X0+.18,X1-.2):
        for dx in (0,.1): caja(x+dx,yf+.1,H+.42,.016,.016,.75,va,0)
    prop('small_lpg_tank',(.35,-1.1,H+.06),0,1.1)
    for x in (-2.0,-.25): caja(x,-1.0,H+.75,.04,.04,1.5,va,.004)
    cable([(-2.0,-1.0,H+1.38),(-.25,-1.0,H+1.38)],.05,bl,.006)
    rs=np.random.RandomState(3)
    for i,(c,w,h_) in enumerate((('#F3EED2',.42,.62),('#4173D1',.36,.5),('#BB6F58',.46,.66))):
        x=-1.68+i*.52; V=[];F=[]
        for a in range(9):
            for b in range(8): V.append((x+(a/8-.5)*w,-1.0+.05*math.sin(a*1.1+i)*(b/7)+.06*(b/7)**2*math.sin(i*2+1),H+1.33-h_*b/7))
        for a in range(8):
            for b in range(7): s=a*8+b; F.append((s,s+1,s+9,s+8))
        me=bpy.data.meshes.new('ropa'); me.from_pydata(V,[],F); [setattr(p_,'use_smooth',True) for p_ in me.polygons]; me.materials.append(tela('ropa'+c,c)); o=bpy.data.objects.new('ropa',me); bpy.context.scene.collection.objects.link(o); o.modifiers.new('g','SOLIDIFY').thickness=.006
    # banqueta, guarnición y arroyo
    caja(0,f-1.12,-.078,24,2.25,.16,con,.01); caja(0,f-2.31,-.085,24,.14,.18,oro,.02); caja(0,f-2.38-6,-.19,40,12,.1,asf,0)
    # poste y cables
    pc=mat('poste','#A79F90',tex='concrete_pavement',esc=.8,tinte=('#FFF3DE',.2,1.1)); px,py=-2.35,f-1.95; pon(torno([(0,0),(.15,0),(.10,7.4),(0,7.4)],pc),(px,py,0)); caja(px,py,6.5,1.5,.09,.11,mat('cru','#7A5A40',.8),.01)
    for dx in (-.62,-.2,.2,.62): pon(torno([(0,0),(.03,0),(.045,.03),(.03,.06),(.045,.09),(.02,.13),(0,.13)],mat('ais','#8A5A48',.25,coat=1)),(px+dx,py,6.56)); cable([(px+dx,py,6.68),(px+dx+7,py-.6,6.9)],.35,ne,.010); cable([(px+dx,py,6.68),(px+dx-6,py-.6,6.9)],.3,ne,.010)
    for k,(x,z) in enumerate(((1.9,H-.05),(-1.2,H-.1),(3.6,4.5))): cable([(px,py,5.7-k*.12),(x,yf-.12,z)],.28,ne,.009)
    picado((px,py,4.72),(4.9,f-2.0,4.98),.42,17)
    # utilería de banqueta
    for a in [('potted_plant_01',(-1.78,f-.32,0),.6,.86),('utility_box_01',(2.05,f-.10,1.05),0,.55),('plastic_monobloc_chair_01',(2.02,f-.62,0),math.pi-.5,1),('jacaranda_tree',(4.6,5.2,0),.8,.52),('jacaranda_tree',(-6.5,7.5,0),2.2,.5)]:
        try: prop(*a)
        except Exception as ex: print('NO',a[0],ex)
    jacaranda_morada(); pet=mat('petalo','#8E78D8',.7)                       # pétalos de jacaranda
    me=bpy.data.meshes.new('pet'); me.from_pydata([(-.018,0,0),(0,-.010,.004),(.018,0,0),(0,.010,.006)],[],[(0,1,2,3)]); me.materials.append(pet)
    for i in range(240): y=f-.15-rs.rand()**.8*4.6; pon(me,(rs.rand()*7-2.2,y,.006 if y>f-2.24 else -.136),rs.rand()*6,.8+rs.rand()*.9)
def diablito(x,y,rz,bot,dy=-.16):
    # diablito con tres rejas de refresco
    prop('hand_truck',(x,y,0),rz); R=Matrix.Translation((x,y,0))@Matrix.Rotation(rz,4,'Z'); rs=np.random.RandomState(2)
    for k in range(3): q=R@Vector((0,dy,.075+k*.272)); prop('plastic_crate_03',q,rz,1)
    for i in range(6):
        for j in range(3):
            q=R@Vector((-.185+i*.074,dy-.075+j*.075,.075+2*.272+.02))
            for me in bot[(i//2)%3*1]: pon(me,q,rs.rand()*6,1.28)
def jacaranda_morada():
    # la malla trae follaje verde oscuro: la florecemos
    for o in bpy.data.objects:
        if o.type=='MESH' and 'jacaranda' in o.name.lower():
            for s in o.material_slots:
                m=s.material
                if not m or m.get('ya') : continue
                m['ya']=1; nt=m.node_tree; B=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
                if not B: continue
                hoja=B.inputs['Alpha'].is_linked; print('jac',o.name,m.name,hoja,flush=True)
                if not hoja: continue
                l=B.inputs['Base Color'].links; src=l[0].from_socket if l else None; x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[0].default_value=.82; x.inputs[7].default_value=(*lin('#9C84E6'),1)
                if src: nt.links.new(src,x.inputs[6])
                nt.links.new(x.outputs[2],B.inputs['Base Color']); nt.links.new(x.outputs[2],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=.22; B.inputs['Roughness'].default_value=.8
def sol(az=-40,al=34,f=4.2,cielo=.9,giro=0):
    S=bpy.context.scene; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; N=nt.nodes.new; e=N('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(CASA+'ph/kloofendal_48d_partly_cloudy_puresky.hdr'); co=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(giro)); nt.links.new(co.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=cielo
    l=bpy.data.lights.new('sol','SUN'); l.energy=f; l.angle=math.radians(1.2); l.color=(1,.84,.64); o=bpy.data.objects.new('sol',l); S.collection.objects.link(o); a,h=math.radians(az),math.radians(al); d=Vector((math.sin(a)*math.cos(h),-math.cos(a)*math.cos(h),math.sin(h))); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
