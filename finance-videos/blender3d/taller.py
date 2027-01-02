#!/usr/bin/env python3
"""LA PUERTA del 3D. Un solo comando por paso, y sin control limpio no hay render.
   python3 blender3d/taller.py qc     videos/<id>            # revisa TODAS las escenas: texto encimado, tapado, cortado o bajo los subtítulos
   python3 blender3d/taller.py prueba videos/<id> e3 8.5,9.2 # cuadros sueltos a 360x640 (5 s cada uno), en build/prueba
   python3 blender3d/taller.py render videos/<id>            # 720x1280 a 12 cuadros/s, dos escenas a la vez. Si se corta, el mismo comando lo retoma
   python3 blender3d/taller.py hoja   videos/<id>            # build/hoja.jpg: 24 cuadros ya con subtítulos y fuentes
   python3 blender3d/taller.py monta  videos/<id>            # el MP4 final
El visto bueno del qc guarda la huella de escenas.py y de las piezas del taller: si algo cambia después, hay que volver a pasarlo."""
import sys,os,glob,json,hashlib,subprocess,time
from concurrent.futures import ThreadPoolExecutor
paso,V=sys.argv[1],sys.argv[2].rstrip('/'); A=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(A); E=V+'/escenas.py'; B=V+'/build'; os.makedirs(B,exist_ok=True)
C=os.environ.setdefault('COSTA3D',os.path.expanduser('~/.costa3d')); os.environ.setdefault('BLENDER_USER_RESOURCES',C+'/home'); PY=C+'/v/bin/python'
if not os.path.exists(PY): sys.exit('Falta el taller: bash blender3d/instalar.sh')
huella=lambda: hashlib.sha1(b''.join(open(f,'rb').read() for f in [E]+[f'{A}/{m}.py' for m in ('datos','rodaje','tienda','calle','reparto','gente')])).hexdigest()
corre=lambda *a,hilos='2': subprocess.run([PY,'-W','ignore',E,*map(str,a)],capture_output=True,text=True,env=dict(os.environ,HILOS=hilos))
nombres=lambda: corre('lista').stdout.split()[-50:]
if paso=='qc':
    def una(e): r=corre(e,360,640,4,B+'/qc','qc'); return e,r.returncode,[l for l in (r.stdout+r.stderr).splitlines() if '✗' in l or l.startswith('QC') or ('Error' in l and 'CUEW' not in l)]
    with ThreadPoolExecutor(3) as P: T=list(P.map(una,nombres()))
    for e,c,l in T: print(e,'·',' '.join(l) if c==0 else '\n'.join(l))
    mal=[e for e,c,_ in T if c]
    if mal: sys.exit(f'NO PASA: {", ".join(mal)}. Se corrige; no se salta.')
    json.dump(dict(huella=huella(),escenas=[e for e,_,_ in T]),open(B+'/qc.json','w')); print('PASA: ya se puede renderizar')
elif paso=='prueba':
    e,s=sys.argv[3:5]; r=corre(e,360,640,5,f'{B}/prueba/{e}','s'+s); print(*[l for l in r.stdout.splitlines() if l.startswith('f ') or 'Error' in l] or [r.stderr[-800:]],sep='\n'); print(f'{B}/prueba/{e}')
elif paso=='render':
    q=json.load(open(B+'/qc.json')) if os.path.exists(B+'/qc.json') else {}
    if q.get('huella')!=huella(): sys.exit('ALTO: falta el control, o algo cambió después de pasarlo. Corre:  taller.py qc '+V)
    def una(e):
        t=time.time()
        for k in range(2):
            r=corre(e,720,1280,10,B+'/cuadros')
            if r.returncode==0: break
        print(e,'listo' if r.returncode==0 else 'FALLÓ '+r.stderr[-300:],round((time.time()-t)/60,1),'min',flush=True)
    with ThreadPoolExecutor(2) as P: list(P.map(una,sys.argv[3].split(',') if len(sys.argv)>3 else q['escenas']))
elif paso in('hoja','monta'):
    sal=B+'/hoja.jpg' if paso=='hoja' else f'{V}/{os.path.basename(V)}.mp4'; c=subprocess.run([R+'/.venv/bin/python',A+'/monta.py',V,os.environ.get('CUADROS',B+'/cuadros'),sal]+(['--hoja'] if paso=='hoja' else [])).returncode
    if c==0: print(sal)
    sys.exit(c)
