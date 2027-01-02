import sys,time; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from reparto import *; from calle import *; from tienda import *; t0=time.time()
W,H,SP,DEST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
nuevo(); S=bpy.context.scene
def planta(p,x,y,giro,cab,**kw):
    r=p['rig']; r.location=(x,y,0); r.rotation_euler=(0,0,math.radians(giro)); bpy.context.view_layer.update(); piernas(p,.06); M=r.matrix_world
    b=dict(x=x,y=y,z=r.location.z-.004,giro=giro,cabeza=cab,pies={l:list(M@r.pose.bones['foot.'+l].head) for l in 'LR'},dpie={l:list((M@r.pose.bones['foot.'+l].tail)-(M@r.pose.bones['foot.'+l].head)) for l in 'LR'})
    d=dict(cadera=(0,0,-.01),giro=0,torso=(0,0,0),cara=(0,0,0),ojos=(.3,-7,1.5),codoL=(1,.6,-.4),codoR=(-1,.6,-.4),munL=(-.5,-.5,.1),munR=(.5,-.5,.1),dedosL=24,dedosR=24); d.update(kw)
    _,_,ex=resuelve(p,[(0,d)],0,b,semilla=giro*.1+1); cara(p,**ex); bigote_sigue(p)
L=lety(); B=beto(); T_=tienda(letrero=False,frente=-2.0); calle(); diablito(1.12,-3.35,.35,T_['bot'])
planta(L,-.62,-2.75,10,1.48,torso=(6,-2,0),cara=(8,-2,4),ojos=(.4,-3.4,1.6),manoL=(-.40,-2.98,.90),munL=(-.6,-.3,.2),manoR=(-.86,-2.98,.90),munR=(.6,-.3,.2),f_mouthSmile=.9,f_cheekSquint=.4,f_browOuterUp=.5,f_browInnerUp=.4,f_eyeWide=.25)
planta(B,.50,-3.30,-14,1.56,torso=(-4,-3,0),cara=(-6,-2,-4),ojos=(.2,-7,1.5),manoL=(.845,-3.30,1.33),munL=(.55,-.35,.05),codoL=(.5,.5,-1),dedosL=52,manoR=(.10,-3.42,1.62),munR=(-.25,-.1,.9),codoR=(-.7,.1,-1),dedosR=4,f_mouthSmile=.9,f_cheekSquint=.45,f_browOuterUp=.6,f_browInnerUp=.3,f_jawOpen=.18,f_eyeWide=.2)
sol(); luz('AREA',(0,-.3,3.3),150,2.4,(1,.86,.66),mira=(0,0,0)); calidad(S,SP,W,H); ca=luz('AREA',(-.9,-6.6,1.35),95,1.5,(1,.93,.84),mira=(.1,-3,1.45)); ca.visible_glossy=False
ch=luz('AREA',(-.4,-6.2,2.5),420,.7,(1,1,1),mira=(0,-3,1.5)); ch.visible_diffuse=False; cc=bpy.data.collections.new('chispa'); [cc.objects.link(p['partes']['cornea']) for p in (L,B)]; ch.light_linking.receiver_collection=cc
if os.environ.get('CAJA'): S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=eval(os.environ['CAJA'])
c=bpy.data.cameras.new('c'); c.lens=36; o=bpy.data.objects.new('c',c); S.collection.objects.link(o); S.camera=o; a=Vector((.30,-8.3,1.35)); m=Vector((.12,-2.6,1.75)); o.location=a; o.rotation_euler=(m-a).to_track_quat('-Z','Y').to_euler(); c.dof.use_dof=True; c.dof.focus_distance=5.1; c.dof.aperture_fstop=2.0
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.render.threads_mode='FIXED'; S.render.threads=int(os.environ.get('HILOS','2')); S.render.filepath=os.path.abspath(DEST); print('armado',round(time.time()-t0,1),flush=True); t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',round(time.time()-t,1))
