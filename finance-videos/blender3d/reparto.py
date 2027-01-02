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
