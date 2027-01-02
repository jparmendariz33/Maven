# Los datos como objetos: pilas de monedas, carteles, bloques, mapa. Nada de gráficas planas.
# Regla de JP: el número nunca se encima con la gráfica. Aquí el cartel se coloca DESPUÉS de medir la pila (pila.alto) y lleva
# su propia tabla sólida detrás, así que se lee sobre cualquier fondo.
from gente import *
_F=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'assets','fonts')+'/'
TITULO,TEXTO=_F+'Unbounded-800.ttf',_F+'SpaceGrotesk-700.ttf'
CREMA,TINTA='#F6F0D6','#1F48A0'
def vacio(n,loc=(0,0,0)): e=bpy.data.objects.new(n,None); e.location=loc; bpy.context.scene.collection.objects.link(e); return e
def cuelga(o,e):
    # o pasa a ser hijo de e sin moverse de su lugar
    bpy.context.view_layer.update(); o.parent=e; o.matrix_parent_inverse=e.matrix_world.inverted(); return o
def tabla(w,h,m,r=.05,g=.022,nombre='tabla'):
    # rectángulo con esquinas redondas, de pie y de cara a la cámara (-Y)
    r=min(r,w/2,h/2); P=[]
    for cx,cz,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for k in range(9): a=math.radians(a0+k*90/8); P.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    return lamina([P],m,g,nombre,(math.pi/2,0,0))
def lamina(polis,m,g=.02,nombre='lamina',rot=(0,0,0),canto=.004):
    c=bpy.data.curves.new(nombre,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=g/2; c.bevel_depth=canto; c.bevel_resolution=2
    for P in polis:
        s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
        for q,(x,y) in zip(s.points,P): q.co=(x,y,0,1)
    o=bpy.data.objects.new(nombre,c); o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o); c.materials.append(m); return o
def cartel(txt,loc,sub=None,tam=.15,tinta=TINTA,fondo=CREMA,tsub=.5,aire=.055,g=.03):
    # cartel sólido: cifra grande y, abajo, qué es. Su tamaño sale de medir el texto. e['w'], e['h'] = lo que ocupa
    e=vacio('cartel'); mt=mat('tinta'+tinta,tinta,.45); mn=mat('tinta2','#14161C',.5); mf=mat('cartulina'+fondo,fondo,.6,emi=.30)
    a=texto3d(txt,(0,0,0),tam,mt,fuente=TITULO,grueso=.007); b=texto3d(sub,(0,0,0),tam*tsub,mn,fuente=TEXTO,grueso=.003) if sub else None
    bpy.context.view_layer.update(); wa,ha=a.dimensions.x,a.dimensions.y; wb,hb=(b.dimensions.x,tam*tsub*.72) if b else (0,0); sep=tam*.30 if b else 0
    w=max(wa,wb)+2*aire*1.35; h=ha+hb+sep+2*aire; t=tabla(w,h,mf,r=.055,g=g); a.location=(0,-g/2-.012,h/2-aire-ha/2)
    if b: b.location=(0,-g/2-.008,-h/2+aire+hb/2)
    for o in (t,a,b):
        if o: o.parent=e
    e.location=loc; e['w'],e['h']=w,h; return e
# ---------- monedas: cada moneda vale una cantidad fija y se dice cuánto
def oro(n='oro',col='#F7BE3A'): return mat(n,col,.27,.92,emi=.10)   # con un pelín de luz propia: sin ella el oro refleja el cuarto vacío y se ve café
def moneda(m,r=.15,g=.024):
    n=bpy.data.meshes.get('moneda'+m.name)
    return n or torno([(0,0),(r*.965,0),(r,g*.14),(r,g*.86),(r*.965,g),(r*.86,g),(r*.83,g*.86),(r*.34,g*.86),(r*.32,g*.97),(0,g*.97)],m,'moneda'+m.name,40)
def moneda_filo(m,r=.15,g=.024):
    # la misma moneda con cantos marcados: para verla de cara o acostada en rollo (la otra, apilada, se ve más suave)
    k='filo'+m.name; me=bpy.data.meshes.get(k)
    if me: return me
    me=torno([(0,0),(r*.97,0),(r,g*.12),(r,g*.88),(r*.97,g),(r*.86,g),(r*.84,g*.84),(r*.30,g*.84),(r*.28,g*.96),(0,g*.96)],m,k,48); me.set_sharp_from_angle(angle=math.radians(28)); return me
class pila:
    # n monedas que caen una tras otra. pon(k): k = cuántas ya cayeron (con decimales). alto(k) = altura en ese momento
    def __init__(s,x,y,n,mats=None,g=.024,r=.15,cae=.9,cola=5,z0=0,semilla=1):
        rs=np.random.RandomState(semilla); s.x,s.y,s.n,s.g,s.cae,s.cola,s.z0=x,y,n,g,cae,cola,z0; s.r=r
        s.m=[pon(moneda(mats[j] if mats else oro(),r,g),(x+rs.randn()*.0035,y+rs.randn()*.0035,0),rs.rand()*6) for j in range(n)]; s.pon(0)
    def _k(s,k): return k*(s.n+s.cola-1)/s.n-(s.cola-1)     # k=0: ninguna en el aire. k=n: todas abajo. Así no se quedan monedas flotando
    def pon(s,k):
        k=s._k(k)
        for j,o in enumerate(s.m):
            u=max(0,min(1,(k-j+s.cola-1)/s.cola)); o.hide_render=u<=0; o.location.z=s.z0+j*s.g+(1-u**1.8)*s.cae; o.rotation_euler[0]=(1-u)*.5*(1 if j%2 else -1)
    def alto(s,k=None): return s.z0+s.g*min(s.n,max(0,s.n if k is None else s._k(k)))
# ---------- foro: pared arena, zoclo azul, piso de la tienda. Para comparar cosas sin distracciones
def foro(ancho=7,zoclo='#4173D1',pared='#EBE6BA',yp=1.5,hz=1.0):   # hz = alto del zoclo: bájalo si va a quedar detrás de un texto
    p=mat('pared',pared,tex='painted_plaster_wall',esc=.5,tinte=('#F2E3A4',.15,1.5)); z=mat('zoclo',zoclo,tex='painted_plaster_wall',esc=.5,tinte=(zoclo,0,1.5)); s=mat('piso','#cccccc',tex='terrazzo_tiles',esc=.9,tinte=('#EFE6D0',.5,1.25))
    caja(0,-1.5,-.05,ancho,7,.1,s,0); caja(0,yp+.05,2.2,ancho,.1,4.4,p,0); caja(0,yp-.01,hz/2,ancho,.03,hz,z,.004)
# ---------- moño, etiqueta, marranito: utilería con intención
def mono(x,y,z,m,esc=1,alto=0,ancho=0):
    # moño de regalo; con alto/ancho pone además los listones cruzados
    e=vacio('mono',(x,y,z))
    for sx in (-1,1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.085*esc,minor_radius=.026*esc,location=(x+sx*.088*esc,y-.01,z+.030*esc),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.scale=(1,.62,1.5); o.rotation_euler=(math.pi/2,-sx*.38,0); o.data.materials.append(m); bpy.ops.object.shade_smooth(); cuelga(o,e)
        c=caja(x+sx*.055*esc,y-.008,z-.115*esc,.055*esc,.012,.20*esc,m,.005); c.rotation_euler=(0,sx*-.38,0); cuelga(c,e)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.042*esc,location=(x,y-.03*esc,z+.01*esc)); o=bpy.context.object; o.scale=(1,.8,1.1); o.data.materials.append(m); bpy.ops.object.shade_smooth(); cuelga(o,e)
    return e
def etiqueta(txt,loc,w=.30,h=.15,tam=.042):
    # etiqueta de cartón con cordón; gira sobre su propio hilo (e)
    e=vacio('etiqueta',loc); k=mat('carton','#D9B77E',.85); r=.018; a=.055; P=[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2-a),(w/2-a,h/2),(-w/2+a,h/2),(-w/2,h/2-a)]; t=lamina([P],k,.006,'eti',(math.pi/2,0,0),.0015); t.location=(loc[0],loc[1],loc[2]-.13-h/2); cuelga(t,e)
    x=texto3d(txt,(loc[0],loc[1]-.006,loc[2]-.13-h/2-.008),tam,mat('tintaeti','#8E2A1C',.6),fuente=TITULO,grueso=.0015); cuelga(x,e)
    bpy.ops.mesh.primitive_torus_add(major_radius=.011,minor_radius=.0035,location=(loc[0],loc[1]-.005,loc[2]-.13-.022),rotation=(math.pi/2,0,0)); o=bpy.context.object; o.data.materials.append(mat('ojillo','#C9CCD2',.3,1)); cuelga(o,e)
    bpy.ops.mesh.primitive_cylinder_add(radius=.0028,depth=.125,location=(loc[0],loc[1],loc[2]-.065)); o=bpy.context.object; o.data.materials.append(mat('hilo','#F3EED2',.9)); cuelga(o,e); return e
def marranito(x,y,z,rz=0,esc=1,col='#C4704E'):
    # alcancía de barro
    e=vacio('marranito',(0,0,0)); m=mat('barro',col,.5,coat=.25); f=mat('flor','#F3EED2',.6); n=mat('ojito','#17130F',.2,coat=1)
    def bola(p,s,mm):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=p,segments=40,ring_count=24); o=bpy.context.object; o.scale=s; o.data.materials.append(mm); bpy.ops.object.shade_smooth(); return cuelga(o,e)
    bola((0,0,.13),(.115,.145,.108),m); bola((0,-.125,.150),(.078,.072,.075),m); bola((0,-.196,.143),(.036,.022,.030),m)
    for sx in (-1,1):
        bola((sx*.014,-.216,.145),(.0065,.005,.009),n); bola((sx*.034,-.180,.178),(.011,.009,.012),n); o=bola((sx*.050,-.118,.222),(.024,.012,.034),m); o.rotation_euler=(-.3,sx*.45,0)
        for sy in (-.08,.085): bola((sx*.062,sy,.032),(.028,.028,.036),m)
        for a in range(6): bola((sx*.1115,.012+.026*math.cos(a*1.047),.145+.026*math.sin(a*1.047)),(.005,.0125,.0125),f)
        bola((sx*.1145,.012,.145),(.005,.010,.010),mat('centro','#C7A317',.5))
    caja(0,.0,.2375,.010,.058,.006,n,.001).parent=e; e.location=(x,y,z); e.rotation_euler=(0,0,rz); e.scale=(esc,)*3; return e
# ---------- miniaturas para contar en el mapa (1 objeto = una cantidad fija)
def une(obs,nombre):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    for o in obs:
        bpy.context.view_layer.objects.active=o
        for q in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=q.name)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); o=obs[0]; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); me=o.data; me.name=nombre; bpy.data.objects.remove(o); return me
def mini_refri(col='#C8252B'):
    r=mat('mr'+col,col,.35,coat=.6); v=mat('mv','#DFF0FF',.2,emi=.75); cs=['#2A0F08','#F07A12','#3E8E2F','#C8203A','#F2C230']; o=[caja(0,0,.085,.075,.060,.17,r,.006),caja(0,-.0305,.088,.056,.004,.105,v,.001)]
    for f in range(3):
        for i in range(4): o.append(caja(-.0195+i*.013,-.0335,.050+f*.034,.0075,.003,.020,mat('mb'+str((i+f)%5),cs[(i+f)%5],.3),0))
    return une(o,'mini_refri'+col)
def mini_tienda():
    c=mat('mc','#F3EED2',.7); a=mat('ma','#4173D1',.5); p=mat('mp','#2F5CB4',.5); b=mat('mbl','#FFFFFF',.6); o=[caja(0,0,.045,.095,.075,.09,c,.003),caja(0,0,.094,.103,.083,.009,a,.002),caja(-.020,-.038,.028,.024,.004,.052,p,0),caja(.022,-.038,.040,.034,.004,.026,mat('mvn','#FFD98A',.4,emi=.8),0)]
    for i in range(6): q=caja(-.0395+i*.0158,-.052,.066,.0158,.034,.004,a if i%2 else b,0); q.rotation_euler=(.55,0,0); o.append(q)
    return une(o,'mini_tienda')
def refri_mono(e,col='#F2C230'):
    # le pone moño de regalo a un refri (padre e)
    m=mat('liston',col,.42,coat=.3); x,y=e.location.x,e.location.y-e['P']/2-.02; H=e['H']; o=vacio('regalo',e.location)
    cuelga(caja(x,y,H/2,.075,.012,H+.01,m,.003),o); cuelga(caja(x,e.location.y,H+.004,.075,e['P']+.05,.010,m,.003),o); cuelga(caja(x,y-.002,H*.80,e['A']+.012,.012,.075,m,.003),o); cuelga(mono(x,y-.03,H*.80,m,1.55),o); cuelga(o,e); return o
def sale(t,t0,dur=.35,rebote=.22):
    # 0 → 1 con rebote, para que algo aparezca con vida
    u=(t-t0)/dur
    if u<=0: return 0.0
    if u>=1: return 1.0
    return 1-(1-u)**3*math.cos(u*math.pi*1.5)+rebote*math.sin(u*math.pi)*(1-u)
# ---------- RANKING: una repisa por puesto. El número va en su ficha, el nombre arriba, la barra es un rollo de monedas
def repisas(filas,x0=-.80,x1=.80,z_arriba=2.12,paso=.47,y=1.20,dec='%',fmt='{:+.2f}',numera=True,cascada=False,tam=.092):
    # filas: [(nombre, valor, color)], del primero al último. Regresa pon(k): k = cuántas filas van puestas, contando desde la de ABAJO
    # cascada=True: estado de resultados. La 1ª fila es el total; cada resta empieza donde acaba lo que queda; los negativos van entre paréntesis y la cuenta baja de ARRIBA a abajo
    md=mat('repisa','#8A5A34',.55); mc=mat('ficha',CREMA,.6,emi=.25); mt=mat('tf',TINTA,.45); mn=mat('tn','#14161C',.5); V=max(abs(f[1]) for f in filas); R=[]; sx=.18 if numera else .0; L=(x1-x0)-sx-.56; queda=0
    for j,(n,v,c) in enumerate(filas):
        z=z_arriba-j*paso; caja((x0+x1)/2,y+.16,z-.02,x1-x0+.10,.34,.035,md,.006); e=vacio(f'fila{j}',(0,0,0))
        if numera: bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=.035,location=(x0+.06,y-.01,z+.105),rotation=(math.pi/2,0,0),vertices=64); f=bpy.context.object; f.data.materials.append(mc); cuelga(f,e); cuelga(texto3d(str(j+1),(x0+.06,y-.035,z+.105),.105,mt,fuente=TITULO),e)
        ini=0
        if cascada: ini=(queda+v if v<0 else 0)/V*L; queda=queda+v if v<0 else v
        t=texto3d(n,(0,y-.01,z+.250),.084,mn,fuente=TEXTO,grueso=.004); bpy.context.view_layer.update(); t.location.x=x0+sx+t.dimensions.x/2; cuelga(t,e)
        m=mat('mon'+n,c,.27,.9,emi=.08); k=max(2,round(L*abs(v)/V/.0165)); O=[]
        for i in range(k): o=pon(moneda_filo(m,.080,.0155),(x0+sx+.01+ini+i*.0165,y+.02,z+.082)); o.rotation_euler=(0,math.pi/2,0); cuelga(o,e); O.append(o)
        q=cartel(('('+fmt.format(-v)+dec+')' if v<0 and cascada else fmt.format(v)+dec),(0,0,0),tam=tam,aire=.032,tinta='#8E2A1C' if v<0 else TINTA); q.location=(x0+sx+.01+ini+k*.0165+.05+q['w']/2,y-.02,z+.10); cuelga(q,e); R.append((e,O,q))
    def pon_(k):
        N=len(R)
        for j,(e,O,q) in enumerate(R):
            u=k-(j if cascada else N-1-j); e.hide_render=u<=0
            for h in e.children_recursive: h.hide_render=u<=0
            m=int(round(len(O)*eio(max(0,min(1,u/.7)))))
            for i,o in enumerate(O): o.hide_render=u<=0 or i>=m
            s=max(1e-4,min(1,(u-.6)/.3)) if u>.6 else 1e-4; q.scale=(s,)*3
            for h in q.children_recursive: h.hide_render=u<=.6
    return pon_
# ---------- CURVA: un listón de pie sobre el piso, con su valor en cada extremo. El cartel se sienta ARRIBA de lo más alto que pasa debajo de él
class liston:
    def __init__(s,pts,x0,x1,z0,z1,y=0,cols=None,g=.055,fondo_=.16):
        lo,hi=min(pts),max(pts); s.P=[(x0+(x1-x0)*i/(len(pts)-1),z0+(z1-z0)*(p-lo)/(hi-lo)) for i,p in enumerate(pts)]; s.y=y; s.g=g; s.S=[]; s.N=[]; M=[mat('liston%d'%i,(cols[i] if cols else '#4173D1'),.35,coat=.5) for i in range(len(pts)-1)]
        for i,((a,b),(c,d)) in enumerate(zip(s.P,s.P[1:])):
            L=math.hypot(c-a,d-b); o=caja(0,0,0,1,fondo_+(i%2)*.003,g-(i%2)*.001,M[i],0); o.location=((a+c)/2,y,(b+d)/2); o.rotation_euler=(0,-math.atan2(d-b,c-a),0); s.S.append((o,a,b,c,d,L))
        for i,(a,b) in enumerate(s.P):   # codo redondo en cada punto, y una pata al piso: se lee como maqueta, no como línea flotando
            bpy.ops.mesh.primitive_cylinder_add(radius=g/2+.0015,depth=fondo_+.006,location=(a,y,b),rotation=(math.pi/2,0,0),vertices=40); q=bpy.context.object; q.data.materials.append(M[min(i,len(M)-1)]); bpy.ops.object.shade_smooth_by_angle(); s.N.append((q,a)); s.N.append((caja(a,y,(b-g/2)/2,.012,.05,b-g/2,mat('pata','#DCCF8E',.7),.002),a))
    def pon(s,k):   # k de 0 a n-1, con decimales: el tramo que va a la mitad crece hasta donde va la moneda
        xm=s.P[0][0]+(s.P[-1][0]-s.P[0][0])*k/(len(s.P)-1)
        for o,a,b,c,d,L in s.S: u=max(0,min(1,(xm-a)/(c-a))); o.hide_render=u<=.01; o.scale.x=max(1e-3,L*u); o.location=(a+(c-a)*u/2,s.y,b+(d-b)*u/2)
        for q,a in s.N: q.hide_render=a>xm+1e-4
    def en(s,k): i=max(0,min(len(s.P)-2,int(k))); u=k-i; (a,b),(c,d)=s.P[i],s.P[i+1]; return a+(c-a)*u,b+(d-b)*u
    def libre(s,x,w): return max(z for a,z in [s.en(i/10) for i in range(0,10*(len(s.P)-1)+1)] if abs(a-x)<=w/2+.02)+s.g

# ---------- PASTEL: una rueda de queso que se parte. Cada rebanada con su cartel AFUERA de la rueda, nunca encima
def rueda_queso(partes,loc=(0,.2,1.15),r=.40,g=.16,inclina=62,sep=.035):
    # partes: [(nombre, porcentaje, color)], suman 100. Regresa pon(k): 0 = rueda entera, 1 = rebanadas separadas y carteles puestos
    e=vacio('rueda'); a=math.pi/2; R=[]; X=math.radians(inclina); M_=Matrix.Translation(loc)@Matrix.Rotation(X,4,'X')
    for n,v,c in partes:
        d=-math.tau*v/sum(p[1] for p in partes); P=[(0,0)]+[(r*math.cos(a+d*i/40),r*math.sin(a+d*i/40)) for i in range(41)]; m=a+d/2; o=lamina([P],mat('queso'+n,c,.45,coat=.3),g,'rebanada',canto=.008); o.parent=e; dx,dy=math.cos(m),math.sin(m)
        q=cartel(f'{v:g}%',(0,0,0),n,tam=.105,tsub=.52); W_=M_@Vector((dx*(r+sep),dy*(r+sep),g/2)); q.location=(W_.x+dx*(q['w']/2+.05),loc[1]-.28,W_.z+dy*(q['h']/2+.07)*(1 if dy>0 else 1.5)); R.append((o,dx,dy,q)); a+=d
    e.matrix_world=M_
    def pon_(k):
        for j,(o,dx,dy,q) in enumerate(R): u=eio(max(0,min(1,k*1.6-.1*j))); o.location=(dx*sep*u,dy*sep*u,0); h=sale(k,.35+.12*j,.25); q.scale=(h+1e-4,)*3
    return pon_
# ---------- ESCALERA: cada periodo es un escalón de madera; arriba cabe un personaje (pies en tope(i))
class escalones:
    def __init__(s,vals,x0=-.66,x1=.66,zmax=1.05,y=.1,cols=('#C79A5E','#B98A4F'),fondo_=.42):
        # vals: [(etiqueta, valor, texto)]. La etiqueta va pintada en la cara del escalón; la cifra, en cartel arriba
        n=len(vals); w=(x1-x0)/n; V=max(v for _,v,_ in vals); s.T=[]; s.y=y; s.C=[]
        for i,(l,v,t) in enumerate(vals):
            h=max(.20,zmax*v/V); x=x0+w*(i+.5); b=caja(x,y,h/2,w-.008,fondo_,h,mat('esc%d'%(i%2),cols[i%2],.6),.008); q=texto3d(l,(x,y-fondo_/2-.004,h-.085),.072,mat('tesc','#14161C',.5),fuente=TEXTO,grueso=.003); cuelga(q,b); c=cartel(t,(x,y-.05,h+.14),tam=min(.095,w*.24),aire=.030); s.T.append((x,h)); s.C.append((b,h,c))
    def pon(s,k):
        for i,(b,h,c) in enumerate(s.C): u=eio(max(0,min(1,(k-i)/.8))); b.scale.z=max(1e-3,u); b.location.z=h*u/2; b.hide_render=u<=0; q=sale(k-i,.55,.3); c.scale=(q+1e-4,)*3
    def tope(s,i): return s.T[i]
# ---------- CALENDARIO de pared, de los que regalan en la tiendita: para fechas
def calendario(mes,dia,loc,sub=None,esc=1,col='#C4232B'):
    e=vacio('calendario'); w,h=.46,.56; hoja=mat('hojacal','#F6F0D6',.7,emi=.25); ro=mat('rojocal',col,.5); me=mat('argolla','#C9CCD2',.3,1)
    for k in range(3): t=tabla(w-.004*k,h-.004*k,hoja,.02,.008); t.location=(.003*k,.012*k,-.004*k); t.parent=e
    b=tabla(w,.15,ro,.02,.012); b.location=(0,-.006,h/2-.075); b.parent=e; a=texto3d(mes,(0,-.018,h/2-.078),.078,mat('blancocal','#FFF8E4',.5,emi=.3),fuente=TITULO,grueso=.003); a.parent=e; d=texto3d(str(dia),(0,-.014,-.045 if not sub else -.01),.25,mat('tcal',TINTA,.45),fuente=TITULO); d.parent=e
    if sub: u=texto3d(sub,(0,-.010,-h/2+.060),.050,mat('tcal2','#14161C',.5),fuente=TEXTO,grueso=.002); u.parent=e
    for sx in (-1,1): bpy.ops.mesh.primitive_torus_add(major_radius=.020,minor_radius=.004,location=(sx*.12,0,h/2+.004),rotation=(0,math.pi/2,0)); o=bpy.context.object; o.data.materials.append(me); o.parent=e
    e.location=loc; e.scale=(esc,)*3; return e
