import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__))); from reparto import *
from mathutils.bvhtree import BVHTree
nuevo(); L=lety(); e=L['partes']['Eyes']; b=L['cuerpo']; r=L['rig']
me=e.data; import bmesh; bm=bmesh.new(); bm.from_mesh(me); bm.normal_update(); X=np.array([v.co for v in bm.verts]); s=X[:,0]>0; c=X[s].mean(0); print('normal hacia fuera?',np.mean([Vector(v.co-Vector(c)).dot(v.normal)>0 for v,k in zip(bm.verts,s) if k]),'ptp',np.ptp(X[s],0).round(4),'centro',c.round(4)); print('hueso',np.array(r.data.bones['eye.L'].head_local).round(4),'mw',e.matrix_world.to_scale(),b.matrix_world.to_scale(),e.matrix_world.translation,b.matrix_world.translation)
def prueba(t):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); E=e.evaluated_get(dg); T=BVHTree.FromPolygons([e.matrix_world@v.co for v in E.data.vertices],[p.vertices[:] for p in E.data.polygons]); B=b.evaluated_get(dg); n=0; peor=0; N=0
    ex=np.array([e.matrix_world@v.co for v in E.data.vertices]); cc=ex[ex[:,0]>0].mean(0); R=np.ptp(ex[ex[:,0]>0],0).max()/2
    for v in B.data.vertices:
        q=b.matrix_world@v.co
        if (q-Vector(cc)).length<R*1.5 and q.x>0:
            N+=1; h,nn,i,d=T.find_nearest(q); sd=(q-h).dot(nn)
            if sd<-1e-5: n+=1; peor=min(peor,sd)
    print(t,'verts',N,'dentro',n,'peor mm',round(peor*1000,2),'R mm',round(R*1000,1),flush=True)
prueba('reposo'); cara(L,eyeBlink=1); prueba('parpadeo')
for m in b.modifiers: print(m.name,m.type,m.show_viewport,m.show_render)
m=b.modifiers['parpado']; m.show_viewport=False; prueba('parpadeo sin'); m.show_viewport=True; cara(L,eyeBlink=0); mira_a(L,(2,-1,1.3)); prueba('mira lado')
g=b.vertex_groups['parpado']; gi=g.index; W=[(v.index,[x.weight for x in v.groups if x.group==gi]) for v in b.data.vertices]; W=[(i,w[0]) for i,w in W if w]; print('grupo',len(W),sum(w>.9 for i,w in W))
V=np.array([b.data.vertices[i].co for i,w in W]); print('caja grupo',V.min(0).round(3),V.max(0).round(3))
hb=b.vertex_groups.get('body'); print([x.name for x in b.vertex_groups if 'help' in x.name.lower() or 'eye' in x.name.lower() or x.name=='body'][:14])
mira_a(L,(0,-9,1.34)); m=b.modifiers['parpado']
for modo in ('OUTSIDE','ON_SURFACE','ABOVE_SURFACE'):
    m.wrap_mode=modo; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); A=np.array([v.co for v in b.evaluated_get(dg).data.vertices]); m.show_viewport=False; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); Z=np.array([v.co for v in b.evaluated_get(dg).data.vertices]); m.show_viewport=True; print(modo,A.shape,Z.shape,'movidos',(np.abs(A-Z).sum(1)>1e-6).sum(),'max mm',round(float(np.abs(A-Z).max()*1000),2))
