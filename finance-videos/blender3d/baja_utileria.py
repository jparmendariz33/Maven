import json,os,sys,urllib.request,concurrent.futures as cf
OUT=os.environ.get('COSTA3D',os.path.expanduser('~/.costa3d'))+'/ph'; UA={'User-Agent':'asset-fetch/1.0'}
def get(u,t=60): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
M='plastic_monobloc_chair_01 CashRegister_01 plastic_crate_01 plastic_crate_02 plastic_crate_03 steel_frame_shelves_01 steel_frame_shelves_03 worn_metal_rack plastic_broom metal_trash_can wall_clock food_lime_01 food_avocado_01 bananas yellow_onion sweet_potato lemon long_life_food multi_cleaner_bottle bleach_bottle all_purpose_cleaner cardboard_box_01 rollershutter_door modular_electricity_poles modular_electric_cables street_lamp_01 jacaranda_tree exterior_aircon_unit wooden_crate_01 potted_plant_01 potted_plant_04 planter_pot_clay utility_box_01 food_pomegranate_01 food_apple_01 hanging_industrial_lamp mounted_fluorescent_lights plastic_bottle_gallon wicker_basket_01 standing_chalkboard_01 painted_wooden_shelves wooden_display_shelves_01 small_lpg_tank hand_truck'.split()
def modelo(a):
    try:
        d=json.loads(get(f'https://api.polyhaven.com/files/{a}')); r='1k'; g=d['gltf'][r]['gltf']; p=f'{OUT}/{a}'; os.makedirs(p,exist_ok=True)
        jobs=[(g['url'],f'{p}/{a}.gltf')]+[(v['url'],f'{p}/{k}') for k,v in g['include'].items()]
        for u,f in jobs:
            os.makedirs(os.path.dirname(f),exist_ok=True)
            if not os.path.exists(f): open(f,'wb').write(get(u))
        return a,'ok',sum(os.path.getsize(f) for _,f in jobs)//1024
    except Exception as e: return a,'FALLA',str(e)[:80]
T='red_brick_03 plastered_wall_04 painted_plaster_wall concrete_pavement asphalt_02 floor_tiles_06 terrazzo_tiles square_tiles_03 beige_wall_001 worn_plaster_wall patterned_concrete_pavers'.split()
def textura(a):
    try:
        d=json.loads(get(f'https://api.polyhaven.com/files/{a}')); p=f'{OUT}/tex_{a}'; os.makedirs(p,exist_ok=True)
        for k,n in (('Diffuse','c'),('nor_gl','n'),('Rough','r')):
            if k in d: open(f'{p}/{n}.jpg','wb').write(get(d[k]['1k']['jpg']['url']))
        return a,'ok',''
    except Exception as e: return a,'FALLA',str(e)[:80]
with cf.ThreadPoolExecutor(12) as ex:
    fs=[ex.submit(modelo,a) for a in M]+[ex.submit(textura,a) for a in T]
    for f in fs: print(*f.result())
for h in ('kloofendal_48d_partly_cloudy_puresky','suburban_garden'):
    d=json.loads(get(f'https://api.polyhaven.com/files/{h}')); open(f'{OUT}/{h}.hdr','wb').write(get(d['hdri']['1k']['hdr']['url'])); print(h,'ok')
