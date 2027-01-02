# Fábrica de personas: cuerpo MakeHuman (CC0) + piel, pelo y ropa reales + proporción estilizada.
import bpy,os,glob,math,time
CASA=os.environ.get('COSTA3D',os.path.expanduser('~/.costa3d'))+'/'   # Blender, muñecos y utilería: ~3 GB, fuera del repo (instalar.sh)
AQ=CASA+'packs/'
SYS=AQ+'makehuman_system_assets_cc0/'
def nuevo():
    bpy.ops.wm.read_homefile(use_empty=True)
    for a in ('cycles',): bpy.ops.preferences.addon_enable(module=a)
    if 'bl_ext.user_default.mpfb' not in bpy.context.preferences.addons: bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
def _srv():
    from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
    from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
    return H,T
def busca(nombre,ext):
    g=glob.glob(f'{AQ}*/**/{nombre}{ext}',recursive=True)
    if not g: g=[x for x in glob.glob(f'{AQ}*/**/{nombre}/*{ext}',recursive=True)]
    assert g,nombre+ext; return g[0]
def persona(nombre,macro,rasgos={},piel='',pelo=None,cejas='eyebrow001',pestanas='eyelashes02',ropa=(),cabeza=1.0,ojos='high-poly',caras=True):
    H,T=_srv()
    m=dict(T.get_default_macro_info_dict()); m.update(macro)
    b=H.create_human(macro_detail_dict=m,detailed_helpers=True); b.name=nombre
    for k,v in rasgos.items():
        p=T.target_full_path(k); assert p,k
        T.load_target(b,p,weight=v,name=k)
    H.set_character_skin(busca(piel,'.mhmat'),b,skin_type='ENHANCED_SSS')
    rig=H.add_builtin_rig(b,'default')
    partes={}; rutas={}
    for tipo,n in [('Eyes',ojos),('Eyebrows',cejas),('Eyelashes',pestanas),('Teeth','teeth_base'),('Tongue','tongue01'),('Hair',pelo)]:
        if n: rutas[tipo]=busca(n,'.mhclo'); partes[tipo]=H.add_mhclo_asset(rutas[tipo],b,asset_type=tipo,subdiv_levels=1)
    for n in ropa: partes[n]=H.add_mhclo_asset(busca(n,'.mhclo'),b,asset_type='Clothes',subdiv_levels=1)
    if cabeza!=1.0: rig.pose.bones['head'].scale=(cabeza,)*3
    return dict(cuerpo=b,rig=rig,partes=partes,rutas=rutas)
def gira(rig,hueso,x=0,y=0,z=0):
    from mathutils import Euler
    pb=rig.pose.bones[hueso]; pb.rotation_mode='XYZ'; pb.rotation_euler=Euler([math.radians(a) for a in (x,y,z)])
def render(ruta,w,h,n,cam,mira,lente=50,rebotes=6):
    from mathutils import Vector
    S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=n; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'
    S.cycles.max_bounces=rebotes; S.cycles.transparent_max_bounces=16; S.render.resolution_x=w; S.render.resolution_y=h; S.render.use_persistent_data=True
    c=bpy.data.cameras.new('c'); c.lens=lente; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=cam
    o.rotation_euler=(Vector(mira)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); S.camera=o; S.render.filepath=ruta
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
    t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',ruta,round(time.time()-t,1),'s',flush=True)
def luz(tipo,loc,e,tam=1,col=(1,1,1),mira=(0,0,1.2)):
    from mathutils import Vector
    l=bpy.data.lights.new('l',tipo); l.energy=e; l.color=col
    if tipo=='AREA': l.size=tam
    o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(mira)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o); return o
def fondo(hexa,f=1.0):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(*lin(hexa),1); w.node_tree.nodes['Background'].inputs[1].default_value=f
def lin(h):
    h=h.lstrip('#'); h=''.join(x*2 for x in h) if len(h)==3 else h; c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
# ---------- expresión: unidades faciales ARKit en el cuerpo Y en lo que va pegado (cejas, pestañas, dientes, ojos)
UNI=['eyeBlinkLeft','eyeBlinkRight','eyeWideLeft','eyeWideRight','eyeSquintLeft','eyeSquintRight','browDownLeft','browDownRight','browInnerUp','browOuterUpLeft','browOuterUpRight','jawOpen','mouthSmileLeft','mouthSmileRight','mouthFrownLeft','mouthFrownRight','mouthPucker','mouthFunnel','mouthClose','mouthStretchLeft','mouthStretchRight','mouthPressLeft','mouthPressRight','cheekPuff','cheekSquintLeft','cheekSquintRight','mouthUpperUpLeft','mouthUpperUpRight','mouthLowerDownLeft','mouthLowerDownRight','noseSneerLeft','noseSneerRight','mouthRollLower','mouthRollUpper','eyeLookUpLeft','eyeLookUpRight','eyeLookDownLeft','eyeLookDownRight','mouthLeft','mouthRight','mouthShrugUpper']
def unidades(p,lista=UNI):
    import numpy as np
    from bl_ext.user_default.mpfb.services.clothesservice import ClothesService as C
    from bl_ext.user_default.mpfb.entities.clothes.mhclo import Mhclo
    H,T=_srv(); b=p['cuerpo']; M={}
    for k in p['rutas']:
        m=Mhclo(); m.load(p['rutas'][k]); m.clothes=p['partes'][k]; M[p['partes'][k].name]=m
    hijos=[p['partes'][k] for k in ('Eyes','Eyebrows','Eyelashes','Teeth','Tongue') if k in p['partes']]
    def co(o): a=np.empty(len(o.data.vertices)*3,'f'); o.data.vertices.foreach_get('co',a); return a
    base={o.name:co(o) for o in hijos}; d={o.name:{} for o in hijos}
    for o in hijos: C.fit_clothes_to_human(o,b,mhclo=M[o.name],set_parent=False)
    ref={o.name:co(o) for o in hijos}
    for u in lista:
        f=AQ+f'faceunits01/targets/faceunits/{u}.target'
        if not os.path.exists(f): f+='.gz'
        T.load_target(b,f,weight=1.0,name=u)
        for o in hijos: C.fit_clothes_to_human(o,b,mhclo=M[o.name],set_parent=False); d[o.name][u]=co(o)-ref[o.name]
        b.data.shape_keys.key_blocks[u].value=0
    for o in hijos:
        o.data.vertices.foreach_set('co',base[o.name]); o.shape_key_add(name='Basis',from_mix=False)
        for u,v in d[o.name].items():
            k=o.shape_key_add(name=u,from_mix=False); k.data.foreach_set('co',base[o.name]+v); k.value=0
def cara(p,**v):
    for o in [p['cuerpo']]+list(p['partes'].values()):
        sk=o.data.shape_keys
        if not sk: continue
        for k,x in v.items():
            for n in (k,k+'Left',k+'Right'):
                if n in sk.key_blocks: sk.key_blocks[n].value=x
def tinta(o,hexa=None,mezcla=1.0,sat=1.0,val=1.0,modo='MULTIPLY',rug=None):
    for s in o.material_slots:
        nt=s.material.node_tree
        for n in [n for n in nt.nodes if n.type=='TEX_IMAGE']:
            ls=[l for l in nt.links if l.from_node==n and l.from_socket.name=='Color' and l.to_socket.type=='RGBA']
            for l in ls:
                to=l.to_socket; h=nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val
                nt.links.new(n.outputs['Color'],h.inputs['Color']); sal=h.outputs['Color']
                if hexa:
                    m=nt.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type=modo; m.inputs[0].default_value=mezcla
                    nt.links.new(sal,m.inputs[6]); m.inputs[7].default_value=(*lin(hexa),1); sal=m.outputs[2]
                nt.links.new(sal,to)
        if rug is not None:
            for n in nt.nodes:
                if n.type=='BSDF_PRINCIPLED' and not n.inputs['Roughness'].is_linked: n.inputs['Roughness'].default_value=rug
def nodos(o):
    for s in o.material_slots:
        for n in s.material.node_tree.nodes: print(o.name,s.material.name,n.type,n.name,[ (i.name,round(i.default_value,3)) for i in n.inputs if i.type=='VALUE' and not i.is_linked][:12] if n.type=='BSDF_PRINCIPLED' else getattr(getattr(n,'image',None),'name',''))
# ---------- ESCULTOR: un campo de deformación que se aplica igual a cuerpo, ojos, pestañas, cejas, dientes y pelo,
# en todas sus claves de expresión. Así nada se despega.
import numpy as np
def _bloques(o):
    sk=o.data.shape_keys
    return [k.data for k in sk.key_blocks] if sk else [o.data.vertices]
def esculpe(p,campos):
    def aplica(v):
        for f in campos: v=f(v)
        return v
    for o in [p['cuerpo']]+list(p['partes'].values()):
        for d in _bloques(o):
            a=np.empty(len(d)*3,'f'); d.foreach_get('co',a); a=aplica(a.reshape(-1,3).astype('d')); d.foreach_set('co',a.astype('f').ravel())
        if o.data.shape_keys:
            a=np.empty(len(o.data.vertices)*3,'f'); o.data.shape_keys.key_blocks[0].data.foreach_get('co',a); o.data.vertices.foreach_set('co',a)
        o.data.update()
def suave(r): r=np.clip(r,0,1); return (1-r*r)**2
def infla(c,radio,esc,eje=(1,1,1),aplana=.0):
    c=np.array(c,'d'); R=np.array(radio if hasattr(radio,'__len__') else (radio,)*3,'d'); e=np.array(eje,'d')
    def f(v):
        d=v-c; k=suave(np.sqrt(((d/R)**2).sum(1)))[:,None]; return v+d*e*(esc-1)*k
    return f
def mueve(c,radio,vec):
    c=np.array(c,'d'); R=np.array(radio if hasattr(radio,'__len__') else (radio,)*3,'d'); u=np.array(vec,'d')
    def f(v): return v+u*suave(np.sqrt((((v-c)/R)**2).sum(1)))[:,None]
    return f
def centros_ojos(p):
    o=p['partes']['Eyes']; a=np.empty(len(o.data.vertices)*3,'f'); _bloques(o)[0].foreach_get('co',a); a=a.reshape(-1,3); L_=a[a[:,0]>0]; R_=a[a[:,0]<0]
    return L_.mean(0),R_.mean(0),float(np.ptp(L_[:,0])/2)
# ---------- materiales propios
def piel_mat(p,tono='#D9A07A',mezcla=.8,sat=1.1,val=1.0,rubor=.5,arruga=0):
    b=p['cuerpo']; img=None
    def busca_img(nt):
        for n in nt.nodes:
            if n.type=='TEX_IMAGE' and n.image: return n.image
            if n.type=='GROUP':
                r=busca_img(n.node_tree)
                if r: return r
    for s in b.material_slots:
        img=img or busca_img(s.material.node_tree)
    m=bpy.data.materials.new(b.name+'.piel'); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    t=N('ShaderNodeTexImage'); t.image=img; h=N('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; K(t.outputs[0],h.inputs['Color'])
    x=N('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=mezcla; K(h.outputs[0],x.inputs[6]); x.inputs[7].default_value=(*lin(tono),1); K(x.outputs[2],B.inputs['Base Color'])
    B.inputs['Subsurface Weight'].default_value=.22; B.inputs['Subsurface Radius'].default_value=(1,.32,.16); B.inputs['Subsurface Scale'].default_value=.018
    B.inputs['Roughness'].default_value=.46; B.inputs['Specular IOR Level'].default_value=.42
    nz=N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=420; nz.inputs['Detail'].default_value=3; bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.07; bu.inputs['Distance'].default_value=.002; K(nz.outputs[0],bu.inputs['Height']); K(bu.outputs[0],B.inputs['Normal'])
    if arruga:   # los surcos de la foto de piel (oscuros) se vuelven relieve: la edad se lee en la luz, no solo en el color
        bw=N('ShaderNodeRGBToBW'); K(t.outputs[0],bw.inputs[0]); b2=N('ShaderNodeBump'); b2.inputs['Strength'].default_value=arruga; b2.inputs['Distance'].default_value=.012; K(bw.outputs[0],b2.inputs['Height']); K(bu.outputs[0],b2.inputs['Normal']); K(b2.outputs[0],B.inputs['Normal'])
    for s in b.material_slots: s.material=m
    return m
# ---------- PELO DE HEBRAS: peina miles de hebras siguiendo la dirección (UV) del peinado de malla
def hebras(p,n=14000,largo=.10,pasos=7,col='#3A2A20',canas=0,grosor=.00042,alza=.004,rizo=.0,semilla=3,oculta=False,vel=.5,solo=None):
    import bmesh; from mathutils.bvhtree import BVHTree; from mathutils import Vector
    o=p['partes']['Hair']; me=o.data; rs=np.random.RandomState(semilla); me.calc_loop_triangles(); uv=me.uv_layers[0].data
    V=[v.co.copy() for v in me.vertices]; tri=[tuple(t.vertices) for t in me.loop_triangles]; lo=[tuple(t.loops) for t in me.loop_triangles]
    D=[];A=[]
    for t,l in zip(tri,lo):
        a,b_,c=(V[i] for i in t); ua,ub,uc=(uv[i].uv for i in l); e1,e2=b_-a,c-a; d1,d2=ub-ua,uc-ua; det=d1.x*d2.y-d2.x*d1.y
        g=(e2*d1.x-e1*d2.x)/det if abs(det)>1e-12 else Vector((0,0,1)); D.append(-g.normalized() if g.length>0 else Vector((0,0,-1))); A.append(e1.cross(e2).length/2)
    bvh=BVHTree.FromPolygons(V,tri); A=np.array(A); idx=rs.choice(len(tri),n,p=A/A.sum()); pts=[];rad=[]
    for i in idx:
        r1,r2=rs.rand(2)
        if r1+r2>1: r1,r2=1-r1,1-r2
        a,b_,c=(V[j] for j in tri[i]); q=a+(b_-a)*r1+(c-a)*r2
        if solo and not solo(q): continue
        d=D[i]; L_=largo*(.55+.6*rs.rand()); al=alza*(.3+rs.rand()); fase=rs.rand()*6.28; ruido=Vector(rs.randn(3)*.16); cur=[]
        for k in range(pasos):
            h,nor,fi,_=bvh.find_nearest(q)
            if h is None: break
            dd=D[fi]; 
            if dd.dot(d)<0: dd=-dd
            d=(d*.5+dd*.5).normalized(); s=k/(pasos-1); w=nor.cross(d)*math.sin(fase+s*9)*rizo
            cur.append(h+nor*(al*(s**1.3)+.0015)+w); q=h+(d+ruido*.35).normalized()*L_/(pasos-1)
        if len(cur)==pasos: pts+=cur; rad+=[grosor*(1-.75*(k/(pasos-1))**2) for k in range(pasos)]
    nc=len(pts)//pasos; hc=bpy.data.hair_curves.new(o.name+'.hebras'); hc.add_curves([pasos]*nc)
    hc.points.foreach_set('position',np.array([tuple(v) for v in pts],'f').ravel()); hc.points.foreach_set('radius',np.array(rad,'f'))
    h=bpy.data.objects.new(o.name+'.hebras',hc); bpy.context.scene.collection.objects.link(h)
    m=bpy.data.materials.new('pelo'); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    inf=N('ShaderNodeHairInfo'); r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements; c0=np.array(lin(col)); e[0].color=(*(c0*.55),1); e[1].color=(*np.clip(c0*1.7,0,1),1)
    if canas>0: e[1].position=1-canas; x=e.new(min(.999,1-canas+.03)); x.color=(.62,.6,.57,1); 
    K(inf.outputs['Random'],r.inputs[0]); K(r.outputs[0],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.38; B.inputs['Specular IOR Level'].default_value=.55; B.inputs['Anisotropic'].default_value=.6
    hc.materials.append(m); h.parent=p['rig']; h.parent_type='BONE'; h.parent_bone='head'
    bone=p['rig'].data.bones['head']; from mathutils import Matrix
    h.matrix_parent_inverse=(p['rig'].matrix_world@bone.matrix_local@Matrix.Translation((0,bone.length,0))).inverted()
    o.hide_render=oculta; p['hebras']=h; return h

def cabeza_mundo(p):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); o=p['partes']['Eyes'].evaluated_get(dg); m=o.to_mesh(); M=o.matrix_world
    c=sum((M@v.co for v in m.vertices),start=M.to_translation()*0)/len(m.vertices); o.to_mesh_clear(); return (c.x,c.y+.03,c.z-.01)
def iris(p,k=1.4):
    # iris más grande: encoge el UV alrededor del centro de cada iris de la textura
    o=p['partes']['Eyes']; uv=o.data.uv_layers[0].data
    for d in uv:
        for cx,cy in ((.705,1-.297),(.292,1-.71)):
            dx,dy=d.uv.x-cx,d.uv.y-cy; r=(dx*dx+dy*dy)**.5
            if r<.28: f=1/k+(1-1/k)*min(1,(r/.28))**2.2; d.uv=(cx+dx*f,cy+dy*f); break
# ---------- POSE por direcciones del mundo (nada de adivinar ejes locales)
from mathutils import Vector,Matrix,Quaternion
def apunta(rig,hueso,direc,rollo=0):
    bpy.context.view_layer.update(); pb=rig.pose.bones[hueso]; M=rig.matrix_world.to_3x3().inverted()
    act=(pb.tail-pb.head).normalized(); d=(M@Vector(direc)).normalized(); q=act.rotation_difference(d)
    if rollo: q=Quaternion(d,math.radians(rollo))@q
    pb.matrix=Matrix.Translation(pb.head)@q.to_matrix().to_4x4()@Matrix.Translation(-pb.head)@pb.matrix; bpy.context.view_layer.update()
def mano(p,lado,meta,codo=(0,1,-.6),muneca=None):
    # brazo de dos huesos: la mano llega a `meta` (mundo) con el codo hacia `codo`
    r=p['rig']; bpy.context.view_layer.update(); W=r.matrix_world; P=r.pose.bones; A=W@P['upperarm01.'+lado].head; E_=W@P['lowerarm01.'+lado].head; H_=W@P['wrist.'+lado].head
    a=(E_-A).length; b=(H_-E_).length; T_=Vector(meta); d=T_-A; L_=min(d.length,(a+b)*.995); u=d.normalized(); x=(a*a-b*b+L_*L_)/(2*L_); h=max(0,a*a-x*x)**.5
    c=Vector(codo); c=(c-u*c.dot(u)).normalized(); E2=A+u*x+c*h; T2=A+u*L_
    apunta(r,'upperarm01.'+lado,E2-A); E3=W@P['lowerarm01.'+lado].head; apunta(r,'lowerarm01.'+lado,T2-E3)
    if muneca is not None: apunta(r,'wrist.'+lado,muneca)
def dedos(p,lado,curva=22,pulgar=8,salvo=()):
    for f in (2,3,4,5):
        for s in (1,2,3):
            pb=p['rig'].pose.bones[f'finger{f}-{s}.{lado}']; pb.rotation_mode='XYZ'; pb.rotation_euler[0]=math.radians(0 if f in salvo else curva*(.7+.12*f))
def gira_mundo(p,hueso,eje,grados):
    bpy.context.view_layer.update(); r=p['rig']; pb=r.pose.bones[hueso]; a=(r.matrix_world.to_3x3().inverted()@Vector(eje)).normalized()
    pb.matrix=Matrix.Translation(pb.head)@Matrix.Rotation(math.radians(grados),4,a)@Matrix.Translation(-pb.head)@pb.matrix; bpy.context.view_layer.update()
# ---------- materiales de escenario
def mat(nombre,col,rug=.6,metal=0,emi=0,coat=0,tex=None,esc=1.0,tinte=None,bump=.0):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    B.inputs['Base Color'].default_value=(*lin(col),1); B.inputs['Roughness'].default_value=rug; B.inputs['Metallic'].default_value=metal; B.inputs['Coat Weight'].default_value=coat
    if emi: B.inputs['Emission Color'].default_value=(*lin(col),1); B.inputs['Emission Strength'].default_value=emi
    if tex:
        co=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(esc,)*3; K(co.outputs['Object'],mp.inputs[0]); d=CASA+f'ph/tex_{tex}/'
        def im(f,nc=False):
            t=N('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(d+f),check_existing=True); t.projection='BOX'; t.projection_blend=.15
            if nc: t.image.colorspace_settings.name='Non-Color'
            K(mp.outputs[0],t.inputs[0]); return t
        c=im('c.jpg'); sal=c.outputs[0]
        if tinte:
            bw=N('ShaderNodeHueSaturation'); bw.inputs['Saturation'].default_value=tinte[1]; bw.inputs['Value'].default_value=tinte[2]; K(sal,bw.inputs['Color']); x=N('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; K(bw.outputs[0],x.inputs[6]); x.inputs[7].default_value=(*lin(tinte[0]),1); sal=x.outputs[2]
        K(sal,B.inputs['Base Color']); K(im('r.jpg',1).outputs[0],B.inputs['Roughness']); nm=N('ShaderNodeNormalMap'); nm.inputs[0].default_value=.8; K(im('n.jpg',1).outputs[0],nm.inputs[1]); K(nm.outputs[0],B.inputs['Normal'])
    return m
def vidrio(nombre='vidrio',tinte='#EAF4FF',refl=.12):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N=nt.nodes.new; K=nt.links.new
    o=N('ShaderNodeOutputMaterial'); t=N('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(*lin(tinte),1); g=N('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.03; f=N('ShaderNodeFresnel'); f.inputs[0].default_value=1.45; x=N('ShaderNodeMixShader'); K(f.outputs[0],x.inputs[0]); K(t.outputs[0],x.inputs[1]); K(g.outputs[0],x.inputs[2]); K(x.outputs[0],o.inputs[0]); return m
def caja(x,y,z,a,b,c,m,bisel=.01,nombre='caja',rot=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,rot)); o=bpy.context.object; o.name=nombre; o.scale=(a,b,c); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(m)
    if bisel: w=o.modifiers.new('b','BEVEL'); w.width=bisel; w.segments=3; w.limit_method='ANGLE'; bpy.ops.object.shade_smooth_by_angle()
    return o
def torno(perfil,m,nombre='torno',n=28):
    import bmesh; bm=bmesh.new(); vs=[bm.verts.new((r,0,z)) for r,z in perfil]; es=[bm.edges.new((vs[i],vs[i+1])) for i in range(len(vs)-1)]
    bmesh.ops.spin(bm,geom=vs+es,axis=(0,0,1),cent=(0,0,0),steps=n,angle=math.tau); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); me=bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); me.materials.append(m)
    for p_ in me.polygons: p_.use_smooth=True
    return me
def pon(me,loc,rz=0,esc=1,nombre='inst'):
    o=bpy.data.objects.new(nombre,me); o.location=loc; o.rotation_euler=(0,0,rz); o.scale=(esc,)*3; bpy.context.scene.collection.objects.link(o); return o
_cache={}
def prop(n,loc,rz=0,esc=1,solo=None):
    # utilería Poly Haven (CC0). `solo`: toma nada más las piezas cuyo nombre contiene ese texto, recentradas
    if n not in _cache:
        antes=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=CASA+f'ph/{n}/{n}.gltf'); nv=[o for o in bpy.data.objects if o not in antes]; _cache[n]=[o for o in nv if o.type=='MESH']
        for o in nv: o.hide_render=True; o.hide_viewport=True
    ms=[o for o in _cache[n] if not solo or solo in o.name]; e=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(e)
    cs=[(o.matrix_world@Vector(c)) for o in ms for c in o.bound_box]; mn=Vector([min(c[i] for c in cs) for i in range(3)]); mx=Vector([max(c[i] for c in cs) for i in range(3)]); cen=Vector(((mn.x+mx.x)/2,(mn.y+mx.y)/2,mn.z))
    for o in ms:
        k=bpy.data.objects.new(o.name+'.i',o.data); bpy.context.scene.collection.objects.link(k); k.matrix_world=Matrix.Translation(-cen)@o.matrix_world; k.parent=e
    e.location=loc; e.rotation_euler=(0,0,rz); e.scale=(esc,)*3; e['dim']=list(mx-mn); return e
def texto3d(s,loc,tam,m,rot=(math.pi/2,0,0),fuente=None,grueso=.006):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=tam; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=grueso
    if fuente: c.font=bpy.data.fonts.load(fuente,check_existing=True)
    o=bpy.data.objects.new('t',c); o.location=loc; o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
# ---------- mandil: sale de la propia ropa, así se mueve con ella
def piernas(p,abre=.03,ade=(0,0)):
    # piernas rectas bajo la cadera y pies planos; ade=(izq,der) adelanta cada pie (metros por metro de pierna)
    r=p['rig']; bpy.context.view_layer.update()
    for i,l in enumerate('LR'):
        sg=1 if l=='L' else -1; pie=r.pose.bones['foot.'+l]; d0=(r.matrix_world@pie.tail-r.matrix_world@pie.head).normalized(); fr=r.matrix_world.to_3x3()@Vector((1,0,0)); af=r.matrix_world.to_3x3()@Vector((0,-1,0))
        d=fr*(abre*sg)+af*ade[i]+Vector((0,0,-1))
        for b in ('upperleg01.','upperleg02.','lowerleg01.','lowerleg02.'): apunta(r,b+l,d)
        apunta(r,'foot.'+l,d0)
    bpy.context.view_layer.update(); z=min((r.matrix_world@r.pose.bones['toe1-1.'+l].tail).z for l in 'LR'); z0=(r.matrix_world@r.data.bones['toe1-1.L'].tail_local).z
    r.location.z-= (z-z0)
# ---------- ojo procedural: esclera limpia, iris con profundidad, pupila y aro; el brillo lo pone la luz, no un punto pintado
def ojos_mat(p,claro='#8A4B22',oscuro='#2A130A',esclera='#F2ECE4'):
    o=p['partes']['Eyes']; m=bpy.data.materials.new(o.name+'.ojo'); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    u=N('ShaderNodeUVMap'); ds=[]
    for c in ((.705,.703),(.292,.29)):
        d=N('ShaderNodeVectorMath'); d.operation='DISTANCE'; d.inputs[1].default_value=(*c,0); K(u.outputs[0],d.inputs[0]); ds.append(d)
    mn=N('ShaderNodeMath'); mn.operation='MINIMUM'; K(ds[0].outputs['Value'],mn.inputs[0]); K(ds[1].outputs['Value'],mn.inputs[1])
    nz=N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=60; K(u.outputs[0],nz.inputs[0]); ad=N('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.012; K(nz.outputs[0],ad.inputs[0]); K(mn.outputs[0],ad.inputs[2])
    r=N('ShaderNodeValToRGB'); K(ad.outputs[0],r.inputs[0]); e=r.color_ramp.elements; e[0].position=.050; e[0].color=(.003,.002,.002,1); e[1].position=.140; e[1].color=(*lin(esclera),1)
    for pos,c in ((.058,claro),(.088,claro),(.112,oscuro),(.124,'#120806')): x=e.new(pos); x.color=(*lin(c),1)
    K(r.outputs[0],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.4; B.inputs['Coat Weight'].default_value=1; B.inputs['Coat Roughness'].default_value=.03; B.inputs['Subsurface Weight'].default_value=.08; B.inputs['Subsurface Scale'].default_value=.004
    o.data.materials.clear(); o.data.materials.append(m); co=bpy.data.materials.new('cornea'); co.use_nodes=True; ct=co.node_tree; ct.nodes.clear(); tr=ct.nodes.new('ShaderNodeBsdfTransparent'); ot=ct.nodes.new('ShaderNodeOutputMaterial'); ct.links.new(tr.outputs[0],ot.inputs[0]); o.data.materials.append(co)  # la córnea reflejaba el azul del refri: el brillo lo da el barniz del ojo
    uv=o.data.uv_layers[0].data
    for f in o.data.polygons:
        a=[uv[i].uv for i in f.loop_indices]; cx=sum(q.x for q in a)/len(a); cy=sum(q.y for q in a)/len(a); f.material_index=1 if cx>.84 and cy<.16 else 0
    B.inputs['Coat Weight'].default_value=.8; B.inputs['Roughness'].default_value=.5
def tela(nombre,col,col2=None,rug=.85):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new; B.inputs['Base Color'].default_value=(*lin(col),1); B.inputs['Roughness'].default_value=rug; B.inputs['Sheen Weight'].default_value=.25
    u=N('ShaderNodeUVMap')
    if col2:
        sx=N('ShaderNodeSeparateXYZ'); K(u.outputs[0],sx.inputs[0]); par=[]
        for k in ('X','Y'):
            a=N('ShaderNodeMath'); a.operation='PINGPONG'; a.inputs[1].default_value=1; K(sx.outputs[k],a.inputs[0]); g=N('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.5; K(a.outputs[0],g.inputs[0]); par.append(g)
        ad=N('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.5; hb=N('ShaderNodeMath'); hb.operation='MULTIPLY'; hb.inputs[1].default_value=.5; K(par[1].outputs[0],hb.inputs[0]); K(par[0].outputs[0],ad.inputs[0]); K(hb.outputs[0],ad.inputs[2])
        x=N('ShaderNodeMix'); x.data_type='RGBA'; K(ad.outputs[0],x.inputs[0]); x.inputs[6].default_value=(*lin(col2),1); x.inputs[7].default_value=(*lin(col),1); K(x.outputs[2],B.inputs['Base Color'])
    return m
def recorte(p,ropa,nombre,prueba,planos,m,sep=.011,cuadro=.022,grueso=.004):
    # prenda nueva cortada de otra (o del cuerpo) con tijera limpia: planos = [(punto,normal)], prueba(centro,normal) = qué caras se quedan
    import bmesh; s=p['partes'].get(ropa) or p['cuerpo']; o=s.copy(); o.data=s.data.copy(); o.name=nombre; bpy.context.scene.collection.objects.link(o)
    if o.data.shape_keys: o.shape_key_clear()
    bm=bmesh.new(); bm.from_mesh(o.data); uv=bm.loops.layers.uv.verify(); bm.normal_update()
    for v in bm.verts: v.co+=v.normal*sep
    for c,n in planos: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=c,plane_no=n)
    bm.normal_update(); bmesh.ops.delete(bm,geom=[f for f in bm.faces if not prueba(f.calc_center_median(),f.normal)],context='FACES')
    for f in bm.faces:
        for l in f.loops: l[uv].uv=(l.vert.co.x/cuadro,l.vert.co.z/cuadro)
    bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(m); so=o.modifiers.new('g','SOLIDIFY'); so.thickness=grueso; so.offset=1; p['partes'][nombre]=o; return o
def mandil(p,ropa,zb=.50,zc=.885,zt=1.045,xf=.235,xb=.135):
    X=(1,0,0);Z=(0,0,1); t=tela('mandil','#4173D1','#F3EED2')
    recorte(p,ropa,'mandil',lambda c,n:n.y<.05 and ((zb<c.z<zc and abs(c.x)<xf) or (zc<=c.z<zt and abs(c.x)<xb) or (c.z>=zt and xb-.032<abs(c.x)<xb and c.z>zt)),
      [((0,0,zb),Z),((0,0,zc),Z),((0,0,zt),Z)]+[((s*x,0,0),X) for s in (-1,1) for x in (xf,xb,xb-.032)],t)
    recorte(p,ropa,'cinta',lambda c,n:zc-.016<c.z<zc+.016 and abs(c.x)<.3,[((0,0,zc-.016),Z),((0,0,zc+.016),Z)],tela('cinta','#2F5CB4'),sep=.0125)
# ---------- ACTUACIÓN: poses clave con suavizado + micro movimiento. Se resuelve una vez (rápido, sin mallas) y se guarda.
def mira_a(p,meta,abre=3.0,sube=11.0):
    r=p['rig']; bpy.context.view_layer.update()
    for l,sg in (('L',1),('R',-1)):
        pb=r.pose.bones['eye.'+l]; c=r.matrix_world@pb.head; d=(Vector(meta)-c).normalized(); d=Matrix.Rotation(math.radians(abre*sg),3,'Z')@d
        h=r.pose.bones['head']; fr=(r.matrix_world.to_3x3()@(h.matrix@h.bone.matrix_local.inverted()).to_3x3()@Vector((0,-1,0))).normalized(); a=fr.angle(d); tope=math.radians(20)
        if a>tope: d=(Quaternion(fr.cross(d).normalized(),tope)@fr)   # el ojo humano no gira más que esto sin que gire la cabeza
        d=Quaternion((1,0,0),-math.radians(sube))@d   # el hueco del párpado queda más arriba que el centro del ojo: sin esto mira al piso
        apunta(r,'eye.'+l,d)
def pierna_ik(p,l,pie,rod=(0,-1,0)):
    r=p['rig']; bpy.context.view_layer.update(); W=r.matrix_world; P=r.pose.bones; A=W@P['upperleg01.'+l].head; a=(W@P['lowerleg01.'+l].head-A).length; E_=W@P['lowerleg01.'+l].head; b=(W@P['foot.'+l].head-E_).length
    T_=Vector(pie); d=T_-A; L_=min(d.length,(a+b)*.998); u=d.normalized(); x=(a*a-b*b+L_*L_)/(2*L_); h=max(0,a*a-x*x)**.5; c=Vector(rod); c=(c-u*c.dot(u)).normalized(); E2=A+u*x+c*h
    for h_ in ('upperleg01.','upperleg02.'): apunta(r,h_+l,E2-A)
    E3=W@P['lowerleg01.'+l].head
    for h_ in ('lowerleg01.','lowerleg02.'): apunta(r,h_+l,T_-E3)
def eio(k): k=max(0,min(1,k)); return k*k*k*(k*(k*6-15)+10)
def mezcla_claves(C,t):
    if t<=C[0][0]: return dict(C[0][1])
    for (t0,a),(t1,b) in zip(C,C[1:]):
        if t<t1:
            k=eio((t-t0)/(t1-t0)); return {q:(np.array(a[q],'d')*(1-k)+np.array(b[q],'d')*k) for q in a}
    return dict(C[-1][1])
def completa(C):
    act={}; out=[]
    for t,d in C: act={**act,**d}; out.append((t,dict(act)))
    return out
def resuelve(p,C,t,base,semilla=1.0):
    # pose completa del instante t → {hueso: matrix_basis}
    r=p['rig']; k=mezcla_claves(C,t); n=lambda f,a,s=0:a*math.sin(t*f*6.283+semilla*7+s)
    for pb in r.pose.bones:
        if pb.name!='head': pb.matrix_basis=Matrix.Identity(4)
        else: pb.matrix_basis=Matrix.Diagonal((base['cabeza'],)*3).to_4x4()
    c=k['cadera']; r.location=(base['x']+c[0]+n(.31,.004),base['y']+c[1],base['z']+c[2]+n(.27,.003,1)); r.rotation_euler=(0,0,math.radians(base['giro']+float(k['giro']))); bpy.context.view_layer.update()
    for l in 'LR': pierna_ik(p,l,base['pies'][l]); apunta(r,'foot.'+l,base['dpie'][l])
    y,i,ro=k['torso']
    for h,f in (('spine04',.35),('spine02',.35),('spine01',.3)): gira_mundo(p,h,(0,0,1),y*f); gira_mundo(p,h,(1,0,0),(i+n(.27,.6))*f); gira_mundo(p,h,(0,1,0),ro*f)
    for l in 'LR':
        m=k['mano'+l]; gira_mundo(p,'clavicle.'+l,(0,1,0),(-1 if l=='L' else 1)*max(0,(m[2]-1.05))*28)
        mano(p,l,(m[0]+n(.4,.004,2),m[1],m[2]+n(.33,.005,3)),codo=k['codo'+l],muneca=k['mun'+l]); dedos(p,l,float(k['dedos'+l]))
    y,i,ro=k['cara']
    for h,f in (('neck01',.3),('neck03',.2),('head',.5)): gira_mundo(p,h,(0,0,1),(y+n(.23,1.2))*f); gira_mundo(p,h,(1,0,0),(i+n(.37,.8,1))*f); gira_mundo(p,h,(0,1,0),(ro+n(.19,.8,2))*f)
    mira_a(p,k['ojos']); return {pb.name:[list(f) for f in pb.matrix_basis] for pb in r.pose.bones},[list(f) for f in r.matrix_world],{q[2:]:float(v) for q,v in k.items() if q.startswith('f_')}
def sin_mallas(p,si=True):
    for o in [p['cuerpo']]+list(p['partes'].values()):
        for m in o.modifiers: m.show_viewport=not si
def parpados(p,encoge=.95,aire=.0006):
    # el párpado SIEMPRE por fuera del ojo: la piel cercana se apoya en la superficie del ojo (también al parpadear y al voltear la mirada)
    import bmesh; o=p['partes']['Eyes']; bm=bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==1],context='FACES'); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS'); bm.to_mesh(o.data); bm.free()
    bl=[k.data for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else []; xs=np.array([v.co for v in o.data.vertices]); C=[]
    for s in (xs[:,0]>0,xs[:,0]<0):
        c=(xs[s].max(0)+xs[s].min(0))/2; R=(xs[s][:,0].max()-xs[s][:,0].min())/2; C.append((c,R)); ix=np.where(s)[0]
        for i in ix: o.data.vertices[i].co=Vector(c+(xs[i]-c)*encoge)
        for b in bl:
            for i in ix: b[i].co=Vector(c+(np.array(b[i].co)-c)*encoge)
    for m,ai in [(p['cuerpo'],aire)]+([(p['partes']['Eyelashes'],aire*1.2)] if 'Eyelashes' in p['partes'] else []):
        g=m.vertex_groups.new(name='parpado'); est=[(x,x.show_viewport) for x in m.modifiers]
        for x,_ in est: x.show_viewport=False
        bpy.context.view_layer.update(); V=np.array([v.co for v in m.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices])  # la cara real = base + claves de edad y complexión
        for x,k in est: x.show_viewport=k
        W=np.max([np.clip((1.75-np.linalg.norm(V-c,axis=1)/R)/.45,0,1) for c,R in C],axis=0)
        for i in np.where(W>0)[0]: g.add([int(i)],float(W[i]),'REPLACE')
        w=m.modifiers.new('parpado','SHRINKWRAP'); w.target=o; w.wrap_method='NEAREST_SURFACEPOINT'; w.wrap_mode='OUTSIDE'; w.offset=ai; w.vertex_group='parpado'
        sub=[i for i,x in enumerate(m.modifiers) if x.type=='SUBSURF']
        if sub: m.modifiers.move(len(m.modifiers)-1,sub[0])
    print('ojos',[(c.round(4).tolist(),round(float(R),4)) for c,R in C],[ (x.type) for x in p['cuerpo'].modifiers],flush=True)
def cornea(p,brillo=.55):
    # capa transparente y pulida sobre el ojo: da la chispa de luz. Sin ella el ojo se ve mate, como de muñeco
    o=p['partes']['Eyes']; c_=o.copy(); c_.data=o.data.copy(); c_.name='cornea'; bpy.context.scene.collection.objects.link(c_)
    if c_.data.shape_keys: c_.shape_key_clear()
    X=np.array([v.co for v in c_.data.vertices])
    for s in (X[:,0]>0,X[:,0]<0):
        c=(X[s].max(0)+X[s].min(0))/2; R=np.ptp(X[s][:,0])/2*1.006
        for bl in [o.data.vertices]+([k.data for k in o.data.shape_keys.key_blocks] if o.data.shape_keys else []):   # ojo = esfera lisa: el iris hundido se veía de lado como una franja
            Y=np.array([bl[int(i)].co for i in np.where(s)[0]]); cy=(Y.max(0)+Y.min(0))/2; r_=np.ptp(Y[:,0])/2
            for i,y in zip(np.where(s)[0],Y): d=y-cy; bl[int(i)].co=Vector(cy+d/max(1e-9,np.linalg.norm(d))*r_)
        for i in np.where(s)[0]: d=X[i]-c; c_.data.vertices[i].co=Vector(c+d/max(1e-9,np.linalg.norm(d))*R)
    m=bpy.data.materials.new('cornea2'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new
    tr=N('ShaderNodeBsdfTransparent'); gl=N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.012; fr=N('ShaderNodeFresnel'); fr.inputs[0].default_value=1.38; mx=N('ShaderNodeMixShader'); ot=N('ShaderNodeOutputMaterial')
    mu=N('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=brillo; t.links.new(fr.outputs[0],mu.inputs[0]); t.links.new(mu.outputs[0],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(gl.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],ot.inputs[0])
    c_.data.materials.clear(); c_.data.materials.append(m)
    for f in c_.data.polygons: f.material_index=0; f.use_smooth=True
    c_.visible_shadow=False; p['partes']['cornea']=c_; B=o.data.materials[0].node_tree.nodes['Principled BSDF']; B.inputs['Coat Weight'].default_value=0; B.inputs['Roughness'].default_value=.6; B.inputs['Specular IOR Level'].default_value=0   # el brillo lo pone solo la córnea
def sin_pestana_baja(p):
    import bmesh; o=p['partes'].get('Eyelashes')
    if not o: return
    bm=bmesh.new(); bm.from_mesh(o.data); l,r,q=centros_ojos(p); z=(l[2]+r[2])/2
    isl=[]; vis=set()   # cada pestaña es una isla: se quita la que cuelga del párpado de abajo
    for v in bm.verts:
        if v in vis: continue
        pila=[v]; g_=[]
        while pila:
            a=pila.pop()
            if a in vis: continue
            vis.add(a); g_.append(a); pila+=[e.other_vert(a) for e in a.link_edges]
        isl.append(g_)
    k=o.data.shape_keys.reference_key.data if o.data.shape_keys else None
    med=[sum((k[v.index].co.z if k else v.co.z) for v in g_)/len(g_) for g_ in isl]; pass
    fuera=[v for g_,m in zip(isl,med) if m<z for v in g_]
    bmesh.ops.delete(bm,geom=fuera,context='VERTS'); bm.to_mesh(o.data); bm.free()
# ---------- BIGOTE de hebras que sigue al labio de arriba
def _linea_labio(p):
    # centro del labio de arriba: el vértice del centro que más sube con 'mouthUpperUp'
    b=p['cuerpo']; kb=b.data.shape_keys.key_blocks; n=len(b.data.vertices); g=lambda k:(lambda a:(k.data.foreach_get('co',a),a.reshape(-1,3))[1])(np.empty(n*3,'f'))
    B=g(kb[0]); d=np.zeros(n)
    for k in kb:
        if k.name.startswith('mouthUpperUp'): d+=np.linalg.norm(g(k)-B,axis=1)
    l,r,q=centros_ojos(p); ok=(np.abs(B[:,0])<q*.25)&(B[:,2]<l[2]-q*2)&(d>d.max()*.5)
    return B,B[ok][np.argmin(B[ok][:,1])],q
def bigote(p,n=5200,ancho=2.15,alto=.62,largo=.020,sube=.55,col='#2A1C14',canas=0,grosor=.00026,semilla=5,pasos=5,caida=.9):
    from mathutils.bvhtree import BVHTree; b=p['cuerpo']; B,c,q=_linea_labio(p); rs=np.random.RandomState(semilla)
    cara_=[tuple(f.vertices) for f in b.data.polygons if all(abs(B[v][0])<q*4 and abs(B[v][2]-c[2])<q*4 and B[v][1]<c[1]+q*3 for v in f.vertices)]
    bvh=BVHTree.FromPolygons([Vector(v) for v in B],cara_); P=[];Ro=[]
    while len(P)<n:
        u=rs.rand()*2-1; v=rs.rand(); h=alto*(1-.45*abs(u)**2.2); x=c[0]+u*ancho*q; z=c[2]+q*(sube+v*h-abs(u)**2*.55)
        if abs(u)<.05 and rs.rand()<.75: continue        # el surco del centro
        h_,no,_,_=bvh.ray_cast(Vector((x,c[1]-q*6,z)),Vector((0,1,0)))
        if h_ is None: continue
        d=(Vector((math.copysign(.35+.75*abs(u),u),-.12,-caida))+Vector(rs.randn(3)*.13)).normalized(); L_=largo*(.65+.5*rs.rand())*(1-.25*abs(u)); cur=[]; pt=h_.copy()
        for k in range(pasos):
            s=k/(pasos-1); near,nn,_,_=bvh.find_nearest(pt); cur.append(near+nn*(.0004+.0028*math.sin(math.pi*min(1,s*.9+.1)))); pt=near+d*L_/(pasos-1)
        P.append(cur); Ro.append(h_)
    hc=bpy.data.hair_curves.new('bigote'); hc.add_curves([pasos]*n); base=np.array([[tuple(a) for a in c_] for c_ in P],'f'); hc.points.foreach_set('position',base.ravel())
    hc.points.foreach_set('radius',np.tile([grosor*(1-.7*(k/(pasos-1))**2) for k in range(pasos)],n).astype('f'))
    h=bpy.data.objects.new('bigote',hc); bpy.context.scene.collection.objects.link(h); hc.materials.append(mat_pelo(col,canas)); amarra_cabeza(p,h)
    from mathutils.kdtree import KDTree; kd=KDTree(len(B)); [kd.insert(Vector(v),i) for i,v in enumerate(B)]; kd.balance(); idx=np.array([kd.find(r_)[1] for r_ in Ro])
    D={}
    for k in b.data.shape_keys.key_blocks[1:]:
        a=np.empty(len(B)*3,'f'); k.data.foreach_get('co',a); d=a.reshape(-1,3)[idx]-B[idx]
        if np.abs(d).max()>1e-5: D[k.name]=d
    p['bigote']=(h,base,D); return h
def bigote_sigue(p):
    if 'bigote' not in p: return
    h,base,D=p['bigote']; kb=p['cuerpo'].data.shape_keys.key_blocks; s=sum((D[k]*kb[k].value for k in D if abs(kb[k].value)>1e-4),start=np.zeros((len(base),3),'f'))
    h.data.points.foreach_set('position',(base+s[:,None,:]).astype('f').ravel()); h.data.update_tag()
def mat_pelo(col,canas=0):
    m=bpy.data.materials.new('pelo'); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    inf=N('ShaderNodeHairInfo'); r=N('ShaderNodeValToRGB'); e=r.color_ramp.elements; c0=np.array(lin(col)); e[0].color=(*(c0*.55),1); e[1].color=(*np.clip(c0*1.7,0,1),1)
    if canas>0: e[1].position=1-canas; x=e.new(min(.999,1-canas+.03)); x.color=(.62,.6,.57,1)
    K(inf.outputs['Random'],r.inputs[0]); K(r.outputs[0],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.38; B.inputs['Specular IOR Level'].default_value=.55; B.inputs['Anisotropic'].default_value=.6; return m
def amarra_cabeza(p,h):
    bone=p['rig'].data.bones['head']; h.parent=p['rig']; h.parent_type='BONE'; h.parent_bone='head'; h.matrix_parent_inverse=(p['rig'].matrix_world@bone.matrix_local@Matrix.Translation((0,bone.length,0))).inverted()
def quita_piel(p,prueba):
    # borra la piel que va debajo de la ropa: lo que no existe no se puede asomar
    import bmesh; o=p['cuerpo']; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if prueba(v.co)],context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update()
def gorra(p,col='#2F5CB4',col2='#F3EED2',alza=.45,sep=.017):
    # cachucha cortada del cráneo: le queda exacta a cualquier cabeza. `alza` = qué tanto sube el borde sobre los ojos (en ojos)
    l,r,q=centros_ojos(p); my=(l+r)/2; zf=l[2]+q*(2.6+alza); yb=my[1]+q*9.5; za=zf-q*1.0
    n=Vector((0,(zf-za)/(yb-my[1]),1)).normalized(); c=Vector((0,my[1],zf)); m=tela('gorra',col)
    o=recorte(p,None,'gorra',lambda a,no:(a-c).dot(n)>0 and a.z>zf-q*3 and a.y<my[1]+q*14,[(tuple(c),tuple(n))],m,sep=sep,grueso=.003)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data)          # solo la pieza más grande (fuera pestañas y ojos del modelo)
    for _ in range(6): bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    ce=Vector((0,my[1]+q*4.6,zf))
    for v in bm.verts:
        k=max(0,min(1,(v.co-c).dot(n)/(q*5))); v.co+=Vector((0,-.004,.020))*k
    bm.to_mesh(o.data); bm.free()
    for f in o.data.polygons: f.use_smooth=True
    X=np.array([v.co for v in o.data.vertices]); d=np.abs((X-np.array(c))@np.array(n)); bo=X[(d<q*.35)&(X[:,1]<my[1]+q*3.2)]; 
    ang=np.arctan2(bo[:,0],-(bo[:,1]-(my[1]+q*4.6))); bo=bo[np.argsort(ang)]; ang=np.sort(ang); A=np.linspace(-1.02,1.02,25); V=[];F=[]; R=np.hypot(bo[:,0],bo[:,1]-(my[1]+q*4.6))
    for i,a in enumerate(A):
        r0=np.interp(a,ang,R)+.001; z0=np.interp(a,ang,bo[:,2]); la=q*3.9*(1-(abs(a)/1.02)**2.6)**.5
        for j in range(6):
            s=j/5; rr=r0+la*s; V.append((math.sin(a)*rr,my[1]+q*4.6-math.cos(a)*rr,z0+.002-q*.8*s*s-q*.75*(abs(a)/1.02)**2*s))
    for i in range(24):
        for j in range(5): k=i*6+j; F.append((k,k+1,k+7,k+6))
    me=bpy.data.meshes.new('visera'); me.from_pydata(V,[],F); me.polygons.foreach_set('use_smooth',[True]*len(F)); v=bpy.data.objects.new('visera',me); bpy.context.scene.collection.objects.link(v); me.materials.append(tela('visera',col2)); so=v.modifiers.new('g','SOLIDIFY'); so.thickness=.0035; su=v.modifiers.new('s','SUBSURF'); su.levels=su.render_levels=1; amarra_cabeza(p,v)
    bt=torno([(0,0),(.006,0),(.006,.003),(0,.005)],m,'boton'); z=X[:,2].max(); t=X[X[:,2].argmax()]; b_=pon(bt,(float(t[0]),float(t[1]),float(z)-.014)); amarra_cabeza(p,b_); p['partes']['gorra']=o; p['visera']=v; p['borde_gorra']=(c,n); return o
