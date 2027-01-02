# Plantillas de datos en el taller 3D, con cifras ya verificadas del short del 1 ene 2027 (Yahoo Finance: MXN=X, ^MXX, ^GSPC, ^IXIC).
#   python escena_datos.py ranking|curva W H muestras carpeta [s<segundos>]
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from rodaje import *
def ranking():
    cielo_tienda(); foro(yp=1.45,hz=.42); luces_foro(0,.9,1.4,1.1); luz('AREA',(0,-1.8,2.2),30,1.2,(1,.97,.92),mira=(0,1.2,1.5))
    p=repisas([('El dólar frente al peso',11.29,'#F7BE3A'),('Bolsa Mexicana',9.69,'#7E8C54'),('S&P 500',6.14,'#4173D1'),('Nasdaq',5.38,'#BB6F58')]); cartel('Ranking 2026',(0,1.15,2.70),'Del cierre de 2025 al de 2026',tam=.15,tsub=.46)
    def cuadro(t): p(t/1.0)
    return dict(t0=0,t1=5,cuadro=cuadro,f=5,cam=[(0,(0,-2.70,1.55),(0,1.2,1.66),40,3.9),(5,(.05,-2.62,1.55),(0,1.2,1.66),40,3.8)])
def curva():
    P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','videos','2027-01-01-RANKING','storyboard.json')))['scenes'][1]['points']; P=[p[1] if isinstance(p,list) else p for p in P]
    cielo_tienda(); foro(yp=1.3); luces_foro(0,.1,1.0,1.1); luz('AREA',(0,-2.4,1.9),26,1.2,(1,.97,.92),mira=(0,0,1)); n=len(P); b=P.index(min(P)); C=['#BB6F58' if i<b else '#7E8C54' for i in range(n-1)]   # terracota baja, musgo sube
    Q=liston(P,-.70,.66,.92,1.66,y=.1,cols=C); mo=pon(moneda_filo(oro(),.085,.022),(0,0,0)); a=cartel('$%.2f'%P[b],(0,0,0),'Julio',tam=.11); z=cartel('$%.2f'%P[-1],(0,0,0),'Diciembre',tam=.11,tinta='#8E2A1C'); cartel('El dólar en 2026',(-.02,.6,2.56),'Pesos por dólar, cierre de cada mes',tam=.135,tsub=.46); print(P,b)
    xa,_=Q.en(b); xz=Q.P[-1][0]-z['w']/2+.10
    def cuadro(t):
        k=(n-1)*eio(max(0,min(1,t/4))); Q.pon(k); x,h=Q.en(k); mo.location=(x,.1,h+.027+.085); mo.rotation_euler=(math.pi/2,-(x+.68)/.085,0); s=sale(t,2.3); a.scale=(s+1e-4,)*3; a.location=(xa,-.02,Q.P[b][1]-a['h']/2-.10); s=sale(t,4.0); z.scale=(s+1e-4,)*3; z.location=(xz,-.02,max(Q.libre(xz,z['w']),0)+.17+z['h']/2+.05)
    return dict(t0=0,t1=5,cuadro=cuadro,f=4.5,cam=[(0,(-.25,-3.45,1.35),(0,.1,1.40),42,3.5),(5,(.10,-3.35,1.38),(0,.1,1.42),42,3.45)])
def anfitrion():
    cielo_tienda(); foro(yp=1.3); J=jp(); pl=pila(.46,-.05,14,g=.030); c=cartel('+11.29%',(.44,-.10,.95),'Subió el dólar en 2026',tam=.10,tsub=.46)
    A=actor(J,-.26,.10,8,1.50,[(0,dict(manoL=(.40,-.28,1.28),munL=(.75,-.2,.45),codoL=(.6,.4,-1),dedosL=6,cara=(6,-4,4),ojos=(-.02,-3.2,1.40),f_mouthSmile=.72,f_cheekSquint=.30,f_browOuterUp=.55,f_browInnerUp=.30,f_eyeWide=.35,f_jawOpen=.12)),(3,dict())],parpadeos=())
    luces(J,.5,1.0); relleno=luz('AREA',(-.1,-2.6,1.75),22,.5,(1,.97,.92),mira=cabeza_mundo(J))
    def cuadro(t): pl.pon(14); c.location.z=pl.alto()+c['h']/2+.08
    return dict(t0=0,t1=3,actores=[A],cuadro=cuadro,f=3.2,cam=[(0,(.02,-3.1,1.45),(.02,.1,1.16),42,3.1)])
# Las cuatro de abajo llevan cifras DE MUESTRA, redondas a propósito: son plantillas, no datos.
def _set(y=.9,z=1.4): cielo_tienda(); foro(yp=1.45,hz=.42); luces_foro(0,y,z,1.1); luz('AREA',(0,-1.9,2.2),30,1.2,(1,.97,.92),mira=(0,y,z))
def cascada():
    _set(); p=repisas([('Ventas',100,'#F7BE3A'),('Lo que costó hacerlo',-60,'#BB6F58'),('Sueldos y rentas',-25,'#BB6F58'),('Lo que queda',15,'#7E8C54')],numera=False,cascada=True,fmt='${:.0f}',dec=''); cartel('De cada $100',(0,1.15,2.70),'Plantilla: cifras de muestra',tam=.15,tsub=.46)
    return dict(t0=0,t1=5,cuadro=lambda t:p(t),f=5,cam=[(0,(0,-2.70,1.55),(0,1.2,1.66),40,3.9)])
def pastel():
    _set(.2,1.2); p=rueda_queso([('Renta',45,'#F0C75E'),('Comida',30,'#BB6F58'),('Lo demás',25,'#7E8C54')]); cartel('El gasto del mes',(0,.9,2.42),'Plantilla: cifras de muestra',tam=.13,tsub=.46)
    return dict(t0=0,t1=3,cuadro=lambda t:p(t/2),f=5,cam=[(0,(0,-3.35,1.45),(0,.2,1.38),40,3.3)])
def escalera():
    _set(.2,1.1); q=escalones([('Año 1',10,'$10'),('Año 2',16,'$16'),('Año 3',24,'$24'),('Año 4',36,'$36')]); cartel('Cómo creció',(0,.9,2.02),'Plantilla: cifras de muestra',tam=.14,tsub=.46)
    return dict(t0=0,t1=5,cuadro=lambda t:q.pon(t),f=5,cam=[(0,(-.1,-3.25,1.20),(0,.2,.96),40,3.3)])
def fecha():
    _set(1.2,1.5); calendario('ENERO',8,(0,1.36,1.62),'Viernes',1.5); return dict(t0=0,t1=2,f=3,cam=[(0,(.15,-1.6,1.60),(0,1.4,1.60),42,3.0)])
if __name__=='__main__': rueda(dict(ranking=ranking,curva=curva,anfitrion=anfitrion,cascada=cascada,pastel=pastel,escalera=escalera,fecha=fecha))
