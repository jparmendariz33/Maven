import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from reparto import *; from tienda import *; import time,json; t0=time.time()
W_,H_,SP,PASO,DEST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; RANGO=[int(x) for x in sys.argv[6].split('-')] if len(sys.argv)>6 and '-' in sys.argv[6] else [0,9999]; LISTA=[int(x) for x in sys.argv[6].split(',')] if len(sys.argv)>6 and '-' not in sys.argv[6] else None
nuevo(); S=bpy.context.scene; w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(CASA+'ph/suburban_garden.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=.4
L=lety(); T_=tienda(letrero=False); r=L['rig']
r.location=(-.13,.34,0); bpy.context.view_layer.update(); piernas(L,.05); Wm=r.matrix_world
base=dict(x=-.13,y=.34,z=r.location.z-.006,giro=4,cabeza=1.48,pies={l:list(Wm@r.pose.bones['foot.'+l].head) for l in 'LR'},dpie={l:list((Wm@r.pose.bones['foot.'+l].tail)-(Wm@r.pose.bones['foot.'+l].head)) for l in 'LR'})
cam0=(.10,-3.55,1.34); z=.0
POSE0=dict(cadera=(0,0,0),giro=0,torso=(0,0,0),cara=(0,0,0),ojos=(.1,-3.5,1.35),manoL=(.20,.10,.88),codoL=(1,.6,-.4),munL=(-.5,-.5,.1),dedosL=24,manoR=(-.36,.08,.88),codoR=(-1,.6,-.4),munR=(.5,-.5,.1),dedosR=24,f_browInnerUp=.35,f_browOuterUp=.3,f_mouthSmile=.55,f_cheekSquint=.3,f_eyeWide=.30,f_eyeSquint=0)
K=completa([(0,{**POSE0,**dict(torso=(0,-4,0),cara=(-3,6,0))}),
 (.34,dict(cadera=(0,0,-.03),torso=(-4,5,0),cara=(-4,-3,-2),manoL=(.16,.02,.95),manoR=(-.34,.0,.95))),
 (.80,dict(cadera=(0,0,0),torso=(2,-5,0),cara=(2,-4,5),manoL=(.44,-.02,1.22),munL=(.75,-.25,.6),codoL=(1,.3,-1),dedosL=4,manoR=(-.58,-.02,1.20),munR=(-.75,-.25,.6),codoR=(-1,.3,-1),dedosR=4,f_browInnerUp=.65,f_browOuterUp=.7,f_eyeWide=.6,f_mouthSmile=.75,f_cheekSquint=.45)),
 (1.75,dict(torso=(-2,-4,1),cara=(-2,-2,-6),manoL=(.42,-.04,1.18),manoR=(-.56,-.04,1.16))),
 (2.10,dict(cadera=(.01,0,-.01),torso=(8,2,0),cara=(10,3,0),manoL=(.28,.16,1.12),codoL=(.8,.3,-1),munL=(.4,.8,.3),manoR=(-.36,.06,.95),codoR=(-1,.5,-.5),munR=(.5,-.4,.1),dedosR=22,f_eyeWide=.3)),
 (2.50,dict(cadera=(.03,.01,0),giro=10,torso=(16,-1,2),cara=(26,2,4),ojos=(.8,.8,1.5),manoL=(.352,.765,1.20),codoL=(1,-.3,-.8),munL=(.15,.55,.85),dedosL=3,manoR=(-.33,.08,.90),f_browInnerUp=.45,f_browOuterUp=.55,f_mouthSmile=.9,f_cheekSquint=.3)),
 (2.72,dict(manoL=(.335,.70,1.23))),(2.88,dict(manoL=(.352,.765,1.19))),(3.06,dict(manoL=(.338,.71,1.23))),(3.22,dict(manoL=(.352,.765,1.19),ojos=(.8,.8,1.5),cara=(24,1,5))),
 (3.62,dict(cara=(-2,-1,-5),ojos=(.1,-3.5,1.35),torso=(10,-2,0),f_mouthSmile=1.0,f_cheekSquint=.35,f_browOuterUp=.75)),(4.5,dict(cara=(-3,0,-6)))])
J=json.load(open(os.environ.get('LABIOS','labios.json'))); fps=J['fps']; sin_mallas(L); t1=time.time(); P=[]
for i in range(len(J['cuadros'])): P.append(resuelve(L,K,i/fps,base))
sin_mallas(L,False); print('actuación resuelta',round(time.time()-t1,1),'s',len(P),flush=True)
luces(L,T_['fx'],T_['fy']); luz('AREA',(-.35,-2.3,1.9),7,.22,(1,.97,.92),mira=cabeza_mundo(L)); calidad(S,SP,W_,H_)
for o_ in bpy.data.objects:
    if o_.type=='LIGHT': o_.visible_glossy=False
ch=luz('AREA',(-.65,-2.47,2.30),260,.55,(1,1,1),mira=cabeza_mundo(L)); ch.visible_diffuse=False; cc=bpy.data.collections.new('chispa'); cc.objects.link(L['partes']['cornea']); ch.light_linking.receiver_collection=cc   # solo la córnea recibe esta luz
c=bpy.data.cameras.new('c'); c.lens=56; cam=bpy.data.objects.new('c',c); S.collection.objects.link(cam); S.camera=cam; c.dof.use_dof=True; c.dof.focus_distance=3.9; c.dof.aperture_fstop=2.4
PAR=[1.08,2.33,3.92]
os.makedirs(DEST,exist_ok=True)
for i in (LISTA or range(max(0,RANGO[0]),min(len(P),RANGO[1]),PASO)):
    f=f'{DEST}/f_{i:03d}.png'
    if os.path.exists(f): continue
    hb,mw,ex=P[i]; r.matrix_world=Matrix(mw)
    for n,m in hb.items(): r.pose.bones[n].matrix_basis=Matrix(m)
    q=J['cuadros'][i]; t=i/fps; par=max(0,1-min(abs(t-x) for x in PAR)/.10); o=min(1,q['mouthFunnel']+q['mouthPucker'])
    d=dict(ex); d['mouthSmile']*=1-.55*o; d['mouthUpperUp']=.5*q['jawOpen']+.12*(1-o)*q['vol']; d['mouthLowerDown']=.35*q['jawOpen']; d['eyeBlink']=min(1,par*1.4)
    for k in ('jawOpen','mouthStretch','mouthFunnel','mouthPucker','mouthPress','mouthRollLower'): d[k]=q[k]
    d['browOuterUp']+=.15*q['vol']; cara(L,**d)
    k=eio(t/4.5); a=Vector((.06,-2.72,1.40))*(1-k)+Vector((.10,-2.30,1.39))*k; m=Vector((.075,.4,1.17))*(1-k)+Vector((.07,.4,1.21))*k; cam.location=a; cam.rotation_euler=(m-a).to_track_quat('-Z','Y').to_euler(); c.dof.focus_distance=(Vector((0,.3,1.2))-a).length
    if os.environ.get('CARA'): S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=eval(os.environ.get('CAJA','(0,.55,.48,.74)'))
    S.render.filepath=os.path.abspath(f); t2=time.time(); bpy.ops.render.render(write_still=True); print('f',i,round(time.time()-t2,1),flush=True)
