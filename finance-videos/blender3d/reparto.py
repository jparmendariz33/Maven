from gente import *
def lety():
    R=dict([(f'{s}-cheek-volume-incr',.35) for s in 'lr']+[('nose-volume-incr',.3),('nose-point-width-incr',.45),('head-round',.35),('mouth-upperlip-volume-incr',.35),('mouth-lowerlip-volume-incr',.35),('neck-scale-horiz-decr',.5)])
    L=persona('Lety',dict(gender=0.0,age=.80,muscle=.4,weight=.66,height=.3,proportions=.55,cupsize=.6,firmness=.4,race=dict(asian=.3,caucasian=.55,african=.15)),rasgos=R,
      piel='old_asian_female',pelo='rehmanpolanski_hair_bun_brown',cejas='eyebrow001',pestanas='mindfront_eyelashes_02',ropa=['female_elegantsuit01','toigo_ballet_flats'],cabeza=1.48)
    unidades(L); l,r,q=centros_ojos(L); my=(l+r)/2
    esculpe(L,[infla(l,(q*3.9,q*7,q*3.7),1.66),infla(r,(q*3.9,q*7,q*3.7),1.66),infla(my+np.array([0,-q*1.6,-q*2.6]),(q*2.2,q*3.2,q*2.4),.84),mueve(my+np.array([0,0,-q*7.5]),(q*5,q*7,q*3.5),(0,0,q*.55)),infla(my+np.array([0,q*5,q*5.5]),(q*10,q*12,q*8),1.07)])
    iris(L,1.08); piel_mat(L,'#EBC0A0',.8,.86,1.12,arruga=.6); ojos_mat(L,claro='#6B3A1C',oscuro='#241008',esclera='#F6F2EC'); sin_pestana_baja(L); parpados(L); cornea(L)
    tinta(L['partes']['Hair'],None,0,.3,.55); tinta(L['partes']['Eyebrows'],None,0,.5,.55); tinta(L['partes']['female_elegantsuit01'],'#F3D9C4',1,.25,2.3); tinta(L['partes']['toigo_ballet_flats'],None,0,1,1)
    hebras(L,n=26000,largo=.085,col='#54453B',canas=.42,grosor=.0003); mandil(L,'female_elegantsuit01')
    return L
def beto():
    R=dict([(f'{s}-cheek-volume-incr',.45) for s in 'lr']+[('nose-volume-incr',.5),('nose-point-width-incr',.6),('head-round',.35),('chin-width-incr',.3),('mouth-lowerlip-volume-incr',.3)])
    B=persona('Beto',dict(gender=1.0,age=.56,muscle=.55,weight=.74,height=.42,proportions=.42,cupsize=.5,firmness=.5,race=dict(asian=.3,caucasian=.5,african=.2)),rasgos=R,
      piel='middleage_asian_male',pelo='short02',cejas='eyebrow009',pestanas=None,ropa=['namuhekam_male_polo_shirt','cortu_cargo_pants','toigo_ankle_boots_male'],cabeza=1.56)
    unidades(B); l,r,q=centros_ojos(B); my=(l+r)/2; h=l[2]
    esculpe(B,[infla(l,(q*3.9,q*7,q*3.7),1.58),infla(r,(q*3.9,q*7,q*3.7),1.58),mueve(my+np.array([0,0,-q*7.5]),(q*5,q*7,q*3.5),(0,0,q*.45)),infla(my+np.array([0,q*5,q*5.5]),(q*10,q*12,q*8),1.05),
      mueve((0,-.10,h*.655),(.27,.36,.27),(0,-.115,0))])
    quita_piel(B,lambda v:(.14<v.z<h*.585 and abs(v.x)<.27) or (h*.58<v.z<h*.86 and abs(v.x)<.15 and v.z<h*.80+(.6 if v.y<-.02 else 0)))
    iris(B,1.08); piel_mat(B,'#D09A74',.9,.9,1.0,arruga=.45); ojos_mat(B,claro='#5A3016',oscuro='#1D0D06',esclera='#F4EFE8'); parpados(B); cornea(B)
    tinta(B['partes']['Hair'],None,0,.5,.3); tinta(B['partes']['Eyebrows'],None,0,.4,.35); tinta(B['partes']['namuhekam_male_polo_shirt'],'#D0765A',1,0,1.25); tinta(B['partes']['cortu_cargo_pants'],'#8FA6D8',1,0,1.5)
    gorra(B,sep=.020); c,n=B['borde_gorra']; hebras(B,n=42000,largo=.036,col='#2A1C14',canas=.06,grosor=.0003,oculta=True,alza=.002,solo=lambda v:(v-c).dot(n)<-.004); bigote(B,ancho=1.62,alto=.5,sube=.62)
    return B
def jp(camisa='#2F5CB4'):
    # JP, el anfitrión: caricatura (cabeza y ojos grandes), con los rasgos fijos de engine3d/host.js: pelo oscuro corto con copete, cejas marcadas, sin barba.
    # PROTOTIPO: no sale en ningún video hasta que JP lo apruebe.
    R=dict([(f'{s}-cheek-volume-incr',.35) for s in 'lr']+[('head-round',.55),('nose-volume-incr',.25),('nose-point-width-incr',.30),('chin-width-incr',.2),('mouth-lowerlip-volume-incr',.3)])
    J=persona('JP',dict(gender=1.0,age=.34,muscle=.55,weight=.58,height=.46,proportions=.50,cupsize=.5,firmness=.5,race=dict(asian=.25,caucasian=.65,african=.10)),rasgos=R,
      piel='young_caucasian_male',pelo='culturalibre_hair_05',cejas='eyebrow009',pestanas=None,ropa=['namuhekam_male_polo_shirt','cortu_cargo_pants','shoes04'],cabeza=1.60)
    unidades(J); l,r,q=centros_ojos(J); my=(l+r)/2; h=l[2]
    esculpe(J,[infla(l,(q*3.9,q*7,q*3.7),1.70),infla(r,(q*3.9,q*7,q*3.7),1.70),infla(my+np.array([0,-q*1.6,-q*2.6]),(q*2.2,q*3.2,q*2.4),.86),mueve(my+np.array([0,0,-q*7.5]),(q*5,q*7,q*3.5),(0,0,q*.55)),infla(my+np.array([0,q*5,q*5.5]),(q*10,q*12,q*8),1.06)])
    quita_piel(J,lambda v:(.14<v.z<h*.585 and abs(v.x)<.27) or (h*.58<v.z<h*.86 and abs(v.x)<.15 and v.z<h*.80+(.6 if v.y<-.02 else 0)))
    iris(J,1.10); piel_mat(J,'#E6BC9A',.85,.95,1.05,arruga=.05); ojos_mat(J,claro='#6A4220',oscuro='#22120A',esclera='#F6F2EC'); parpados(J); cornea(J)
    tinta(J['partes']['Hair'],None,0,.45,.62); tinta(J['partes']['Eyebrows'],None,0,.35,.22); tinta(J['partes']['namuhekam_male_polo_shirt'],camisa,1,0,1.3); tinta(J['partes']['cortu_cargo_pants'],'#D9C49A',1,0,3.6)
    hebras(J,n=22000,largo=.030,col='#2A1C14',canas=0,grosor=.00028,alza=.002); return J
