from gente import *
def refri(fx=.78,fy=1.18,color='#2F5CB4',letrero=False,lleno=True):
    # vitrina de refrescos completa, colgada de un solo objeto: se mueve, tiembla o se copia entera. Devuelve (padre, botellas, puerta)
    antes=set(bpy.data.objects); blanco=mat('blanco','#F3EFE2',.35,coat=.4); azul=mat('mueble',color,.32,coat=.7); metal=mat('metal','#C9CCD2',.3,1); negro=mat('goma','#1B1D22',.6)
    # ---- refri vitrina
    A,P_,H=.92,.74,2.12; caja(fx,fy+P_/2-.03,H/2,A,.06,H,blanco,.01); 
    for sx in (-1,1): caja(fx+sx*(A/2-.03),fy,H/2,.06,P_,H,azul,.02)
    caja(fx,fy,.14,A,P_,.28,azul,.02); caja(fx,fy,H-.15,A,P_,.30,azul,.02); luzf=mat('led','#DCEBFF',.5,emi=9)
    if letrero: texto3d('REFRESCOS',(fx,fy-P_/2-.004,H-.15),.098,mat('letra','#FFF6D8',.4,emi=1.4),fuente=''+os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/fonts/Unbounded-800.ttf')
    else:
        for dz,gr in ((.035,.05),(-.045,.018)): caja(fx,fy-P_/2-.002,H-.15+dz,A-.004,.006,gr,blanco,.002)
    for i in range(4): caja(fx,fy-P_/2-.002,.07+i*.045,A-.2,.012,.016,negro,.003)
    for sx in (-1,1): caja(fx+sx*(A/2-.085),fy-P_/2+.07,1.05,.018,.018,1.5,luzf,0)
    # botellas
    def perfil(h=.24,r=.034): return [(0,0),(r*.8,0),(r,.008),(r,h*.34),(r*.93,h*.42),(r,h*.52),(r*.98,h*.6),(r*.62,h*.78),(r*.36,h*.88),(r*.36,h*.95),(0,h*.95)]
    def bot(col,lab): 
        liq=mat('liq'+col,col,.06,coat=1); B=liq.node_tree.nodes['Principled BSDF']; B.inputs['Transmission Weight'].default_value=.0; me=torno(perfil(),liq); t=torno([(0,.222),(.0145,.222),(.0145,.242),(0,.242)],mat('tapa'+lab,lab,.4)); et=torno([(.0345,.088),(.0345,.122)],mat('eti'+lab,lab,.45)); return me,t,et
    B_=[bot('#2A0F08','#BB2F2A'),bot('#F07A12','#F3EFE2'),bot('#3E8E2F','#F3EFE2'),bot('#C8203A','#F2C230'),bot('#E9EEF0','#2F5CB4'),bot('#F2C230','#3E8E2F')]
    rs=np.random.RandomState(4)
    for f in range(5 if lleno else 0):
        z=.33+f*.315; caja(fx,fy+.02,z,A-.14,P_-.16,.008,metal,0)
        for i in range(9):
            for d in range(2):
                k=(i//2+f*2)%6
                for me in B_[k]: pon(me,(fx-.345+i*.0862,fy-.16+d*.13,z+.005),rs.rand()*6,1.05)
    v=vidrio(); pu=caja(fx,fy-P_/2+.01,1.05,A-.13,.012,1.52,v,0); 
    for a,b,c,d in ((0,.79,A-.09,.035),(0,-.79,A-.09,.035)): caja(fx+a,fy-P_/2+.005,1.05+b,c,.03,d,metal,.006)
    for sx in (-1,1): caja(fx+sx*(A/2-.07),fy-P_/2+.005,1.05,.035,.03,1.6,metal,.006)
    caja(fx-A/2+.10,fy-P_/2-.04,1.1,.022,.03,.5,metal,.01)
    e=bpy.data.objects.new('refri',None); bpy.context.scene.collection.objects.link(e); e.location=(fx,fy,0); bpy.context.view_layer.update(); hijos=[o for o in bpy.data.objects if o not in antes and o is not e and o.parent is None]
    for o in hijos: o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted()
    e['A'],e['P'],e['H']=A,P_,H; return e,B_

def tienda(letrero=False,frente=-4,refri_='#2F5CB4',cierra=None,sin=()):   # sin = utilería que no va en esta escena; frente = hasta dónde llega el piso; refri_ = color del mueble (None: sin refri); cierra = x de la pared derecha
    # ---- cuarto
    pared=mat('pared','#EBE6BA',tex='painted_plaster_wall',esc=.5,tinte=('#F2E3A4',.15,1.5)); zoc=mat('zoclo','#4173D1',tex='painted_plaster_wall',esc=.5,tinte=('#4173D1',0,1.5)); piso=mat('piso','#cccccc',tex='terrazzo_tiles',esc=.9,tinte=('#EFE6D0',.5,1.25)); mad=mat('mad','#8A5A34',.55); blanco=mat('blanco','#F3EFE2',.35,coat=.4); azul=mat('azul','#2F5CB4',.32,coat=.7); metal=mat('metal','#C9CCD2',.3,1); negro=mat('goma','#1B1D22',.6)
    caja(0,(4+frente)/2,-.05,8,4-frente,.1,piso,0); caja(0,1.75,2.2,6,.1,4.4,pared,0); caja(0,1.69,.5,6,.03,1.0,zoc,.004); caja(-2.0,0,2.2,.1,4,4.4,pared,0); caja(-1.945,0,.5,.03,4,1.0,zoc,.004)
    if cierra: caja(cierra,0,1.7,.1,4,3.4,pared,0); caja(cierra-.055,0,.5,.03,4,1.0,zoc,.004)
    REF=None; fx,fy,A,P_,H=.78,1.18,.92,.74,2.12; rs=np.random.RandomState(4); rs.rand(90); B_=[]
    if refri_: REF,B_=refri(fx,fy,refri_,letrero)
    # ---- repisas con abarrote
    for z in (1.12,1.5,1.88): caja(-1.02,1.5,z,1.5,.34,.035,mad,.006)
    pal=['#BB6F58','#C7A317','#7E8C54','#4173D1','#F3EFE2','#2F5CB4','#D9562F','#E8CDB0']
    for j,z in enumerate((1.14,1.52,1.90)):
        x=-1.7
        while x<-.38:
            t=rs.randint(3); c=pal[rs.randint(8)]; c2=pal[rs.randint(8)]
            if t==0: r=.042+rs.rand()*.012; h=.11+rs.rand()*.05; pon(torno([(0,0),(r,0),(r,.006),(r*.97,.01),(r*.97,h-.01),(r,h-.006),(r,h),(0,h)],metal),(x+r,1.44,z)); pon(torno([(r*.985,.016),(r*.985,h-.016)],mat('lata',c,.35,coat=.5)),(x+r,1.44,z)); pon(torno([(r*.99,h*.38),(r*.99,h*.66)],mat('lata2',c2,.4)),(x+r,1.44,z)); x+=2*r+.008
            elif t==1: a=.07+rs.rand()*.05; h=.15+rs.rand()*.09; caja(x+a/2,1.44,z+h/2,a,.06,h,mat('cj',c,.5,coat=.2),.003,rot=(rs.rand()-.5)*.1); caja(x+a/2,1.408,z+h*.55,a*.8,.004,h*.35,mat('cj2',c2,.5),0); x+=a+.008
            else: r=.032; h=.2; pon(torno([(0,0),(r,0),(r,h*.62),(r*.4,h*.8),(r*.4,h*.93),(0,h*.93)],mat('bt',c,.15,coat=1)),(x+r,1.44,z)); x+=2*r+.01
    # ---- mostrador y utilería real
    caja(-1.2,.72,.5,1.35,.5,1.0,zoc,.01); caja(-1.2,.70,1.02,1.45,.6,.045,mad,.01)
    for a in [('CashRegister_01',(-1.55,.72,1.045),math.pi*.06,1.0),('bananas',(-.72,.62,1.045),.5,1),('plastic_monobloc_chair_01',(-1.45,-.35,0),-.7+math.pi,1),('plastic_crate_02',(1.55,.55,0),.2,1),('plastic_crate_01',(1.52,.55,.3),-.12,1),('wall_clock',(-.05,1.69,2.45),0,1.0),('plastic_broom',(-.03,1.5,0),0,1)]:
        if a[0] in sin: continue
        try: p=prop(*a); print(a[0],[round(x,2) for x in p['dim']],flush=True)
        except Exception as ex_: print('NO',a[0],ex_)

    return dict(fx=fx,fy=fy,A=A,P=P_,H=H,bot=B_,refri=REF)
def luces(L,fx,fy):
    C=cabeza_mundo(L); luz('AREA',(-1.9,-2.6,2.6),130,1.5,(1,.90,.76),mira=(0,.3,1.15)); luz('AREA',(2.0,-2.4,1.6),34,2.4,(.80,.88,1),mira=(0,.3,1.1)); luz('AREA',(-.6,1.35,2.7),40,.9,(1,.9,.75),mira=C); luz('AREA',(fx,fy-.5,1.25),8,.7,(.8,.9,1),mira=(-.3,-.4,1.1)); luz('AREA',(0,0,3.3),60,2.6,(1,.95,.86),mira=(0,.5,0))
def calidad(S,n,w,h,umbral=.08):
    S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=n; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.use_adaptive_sampling=True; c.adaptive_threshold=umbral; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=1; c.transparent_max_bounces=12; c.use_fast_gi=True; c.fast_gi_method='REPLACE'; c.ao_bounces_render=1; S.world.light_settings.distance=1.2; S.render.use_persistent_data=True; S.render.resolution_x=w; S.render.resolution_y=h; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.3
