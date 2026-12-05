import json, io, sys
D='/home/user/Maven/finance-videos/largos/2026-12-06/'
E=json.load(open('/tmp/claude-0/-home-user-Maven/0391206f-f583-5c2f-8dbe-804ce8fa11de/scratchpad/esc.json'))
S=lambda i: E[i-1]['say']
def SP(i, marca):
    s=S(i); p=s.index(marca); return s[:p].strip(), s[p:].strip()
BX="Banxico · SIE CF840, bimestre ene-feb 2026"
CET="Banxico · SIE CF107, colocación del 26 nov 2026"
LFT="Ley Federal del Trabajo, art. 87"
ISR="Ley del ISR, art. 93 fr. XIV · UMA 2026, INEGI (DOF 9 ene 2026)"
LOG=["images/logo_tesla.png","images/logo_apple.png","images/logo_google.png",
     "images/logo_meta.png","images/logo_nvidia.png","images/logo_amazon.png"]
DIC=[{"date":"1 dic","label":"Empieza el mes","tone":"blue"},
     {"date":"15 dic","label":"Muchas empresas ya pagaron","tone":"blue"},
     {"date":"20 dic","label":"Fecha límite por ley","tone":"down","cue":"20"},
     {"date":"24 dic","label":"Ya debiste recibirlo","tone":"up"}]
a1,b1=SP(1,"Es una parte"); a6,b6=SP(6,"Eso es el mínimo"); a9,b9=SP(9,"Lo que recibas")
a13,b13=SP(13,"Ponlo junto"); a20,b20=SP(20,"Esto lo expliqué"); a22,b22=SP(22,"También lo vimos")
a25,b25=SP(25,"gastarte una parte")
sc=[
 {"type":"hook","kicker":"COSTA STUDIO FINANCE · GUÍA COMPLETA","title":"Qué hacer con tu aguinaldo","sub":"5 opciones, ordenadas por riesgo","host":{"act":"saluda","mood":"up","pos":"bl"},"say":a1},
 {"type":"statement","text":"Es una parte de tu sueldo, no un regalo.","emphasis":"no un regalo","icon":"billete","say":b1},
 {"type":"timeline","kicker":"Cuándo te lo tienen que pagar","title":"Diciembre, día por día","events":DIC,"source":LFT,"say":S(2)},
 {"type":"bignum","kicker":"Lo que casi nadie hace","value":51.34,"suffix":"%","decimals":2,"label":"Tasa efectiva anual de tarjeta de crédito, para quien NO liquida su saldo y no trae promoción a meses","cue_value":"51.34","tone":"up","source":BX,"say":S(3)},
 {"type":"list","theme":"blue","kicker":"Los cinco escalones","title":"De la que más te conviene a la que menos","items":[{"text":"Tu deuda de tarjeta","cue":"ordenar","icon":"tarjeta"},{"text":"Tu fondo de emergencia","cue":"cosas","icon":"paraguas"},{"text":"El corto plazo","cue":"conviene","icon":"moneda"},{"text":"El largo plazo","cue":"menos","icon":"billete"},{"text":"Un gusto","cue":"primera","icon":"escudo"}],"host":{"act":"senala","mood":"up","pos":"br"},"say":S(4)},
 {"type":"chapter","title":"Primero: ¿cuánto es tuyo?","sub":"No todo lo que dice tu recibo llega a tu cuenta","chapter_name":"Cuánto es tuyo","say":S(5)},
 {"type":"metric","kicker":"Lo que dice la ley","value":15,"suffix":" días de salario","decimals":0,"label":"El mínimo que marca la ley","explain":"Es el mínimo legal. Tu empresa te puede dar más, nunca menos.","icon":"billete","source":LFT,"say":a6},
 {"type":"rows","kicker":"El mínimo y la fecha","title":"Lo que la ley te garantiza","rows":[{"name":"Mínimo legal","sub":"Tu empresa te puede dar más, nunca menos.","value":"15 días","cue":"mínimo"},{"name":"Fecha límite","sub":"Antes del día veinte, por ley.","value":"20 de diciembre","cue":"empresa"}],"value_size":44,"source":LFT,"say":b6},
 {"type":"statement","text":"Si entraste a medio año, te toca la parte proporcional.","emphasis":"parte proporcional","icon":"reloj","source":LFT+", segundo párrafo","host":{"act":"explica","mood":"neutral","pos":"br"},"say":S(7)},
 {"type":"chapter","title":"Y luego, el ISR","sub":"Una parte está exenta; el resto, no","chapter_name":"El impuesto","say":S(8)},
 {"type":"metric","kicker":"Lo que NO paga impuesto","value":3519.30,"prefix":"$","decimals":2,"label":"30 días de UMA","explain":"La UMA de 2026 es de $117.31 diarios. Treinta días dan esta cifra.","icon":"escudo","source":ISR,"say":a9},
 {"type":"cascade","kicker":"A dónde se va tu aguinaldo · ilustrativo","title":"Qué parte paga impuesto","items":[{"label":"Tu aguinaldo","value":9000,"kind":"total","cue":"Lo que recibas"},{"label":"Paga ISR","value":5480.70,"cue":"pase de ahí"},{"label":"Libre de impuesto","value":3519.30,"kind":"total","cue":"por debajo"}],"prefix":"$","note":"Sueldo de ejemplo · ilustrativo","source":ISR,"say":b9},
 {"type":"compare","kicker":"Dos ejemplos","title":"Depende de cuánto ganes","items":[{"label":"Ganas $7,000 al mes","value":"No te retienen nada","sub":"Tus 15 días caen completos dentro de la parte exenta. · ilustrativo","cue":"siete mil","highlight":True,"icon":"moneda"},{"label":"Ganas $18,000 al mes","value":"Pagas ISR por la diferencia","sub":"Tu aguinaldo pasa el umbral y lo que sobra es ingreso gravable. · ilustrativo","cue":"Si ganas más","icon":"billete"}],"source":ISR,"say":S(10)},
 {"type":"chapter","number":1,"title":"Tu deuda de tarjeta","sub":"El escalón que más dinero te hace","chapter_name":"Deuda cara","say":S(11)},
 {"type":"app","kicker":"Tu estado de cuenta","title":"Si pagas completo, no pagas intereses","caption":"Cifras redondas de ejemplo · ilustrativo","app":"tarjeta","cuenta":"Saldo de tu tarjeta","color":"#BB6F58","saldo":12000,"saldo_label":"Lo que debes","tasa":51.34,"tasa_dec":2,"movimientos":[{"texto":"Intereses del mes","fecha":"si no liquidas","monto":-513.40},{"texto":"Pago total","fecha":"si liquidas","monto":0}],"source":BX,"say":S(12)},
 {"type":"bars","kicker":"Lo que te cobran contra lo que te pagan","title":"Ocho veces de diferencia","items":[{"label":"Tarjeta de crédito","value":51.34,"cue":"51.34","icon":"tarjeta","tone":"down"},{"label":"CETES a 28 días","value":6.20,"cue":"CETE","icon":"moneda","tone":"up"}],"suffix":"%","decimals":2,"unidades":7,"note":"Tarjeta: clientes que no liquidan su saldo, sin promoción","source":"Banxico · SIE CF840 (ene-feb 2026) y CF107 (26 nov 2026)","say":a13},
 {"type":"metric","kicker":"La diferencia, en una cifra","value":8,"suffix":"×","decimals":0,"label":"más que un CETE","explain":"51.34% contra 6.20%. Ninguna inversión te ofrece eso sin riesgo.","icon":"flecha","source":BX,"say":b13},
 {"type":"statement","text":"51.34% seguro, sin riesgo y sin impuestos.","emphasis":"sin riesgo","icon":"escudo","say":S(14)},
 {"type":"statement","text":"Si traes saldo en la tarjeta, ahí va tu aguinaldo.","emphasis":"ahí va tu aguinaldo","icon":"tarjeta","host":{"act":"explica","mood":"up","pos":"br"},"say":S(15)},
 {"type":"chapter","number":2,"title":"Tu fondo de emergencia","sub":"No es una inversión, es un seguro","chapter_name":"Fondo de emergencia","say":S(16)},
 {"type":"bignum","kicker":"Cuánto guardar","value":3,"suffix":"","decimals":0,"label":"meses de tus gastos, en algo de donde puedas sacarlo el mismo día","cue_value":"Tres","tone":"up","vineta":"tormenta","say":S(17)},
 {"type":"compare","kicker":"Dos caminos al mismo fondo · ilustrativo","title":"De un jalón, no a cuentagotas","items":[{"label":"A cuentagotas","value":"12 meses","sub":"Apartando $750 cada mes, todo el año. · ilustrativo","cue":"cuentagotas","icon":"reloj"},{"label":"De un jalón","value":"Un solo día","sub":"El aguinaldo entra completo y el fondo arranca hoy. · ilustrativo","cue":"aguinaldo","highlight":True,"icon":"billete"}],"host":{"act":"explica","mood":"up","pos":"br"},"say":S(18)},
 {"type":"chapter","number":3,"title":"El dinero de corto plazo","sub":"Lo que vas a necesitar en menos de 2 años","chapter_name":"Corto plazo","say":S(19)},
 {"type":"app","kicker":"México · cetesdirecto","title":"Le prestas al Gobierno Federal","caption":"Desde $100. Cifras redondas de ejemplo · ilustrativo","logo":"images/logo_cetesdirecto.png","app":"cetesdirecto","cuenta":"CETES a 28 días","color":"#1B6B4A","saldo":10000,"saldo_label":"Tu inversión","tasa":6.20,"tasa_dec":2,"movimientos":[{"texto":"Intereses pagados","fecha":"28 días","monto":47.56}],"source":CET,"say":a20},
 {"type":"rows","kicker":"Y la otra opción","title":"Algo que no se mueva","rows":[{"name":"CETES a 28 días","sub":"Le prestas al Gobierno Federal. Desde $100 en cetesdirecto.","value":"6.20%","cue":"expliqué","logo":"images/logo_cetesdirecto.png"},{"name":"Pagaré a plazo","sub":"En un banco o una sofipo regulada. La tasa depende de la institución.","value":"según la institución","cue":"plataforma"}],"value_size":44,"source":CET,"host":{"act":"explica","mood":"neutral","pos":"br"},"say":b20},
 {"type":"chapter","number":4,"title":"El largo plazo","sub":"Más de dos años","chapter_name":"Largo plazo","say":S(21)},
 {"type":"statement","text":"Un ETF es una canasta de muchas empresas en una sola compra.","emphasis":"una canasta","prop":{"tipo":"canasta","logos":LOG,"size":560,"x":1180,"y":360},"say":a22},
 {"type":"statement","text":"Una sola compra, muchas empresas dentro.","emphasis":"muchas empresas","prop":{"tipo":"canasta","logos":LOG,"size":680,"x":1120,"y":320},"say":b22},
 {"type":"statement","text":"El aguinaldo es dinero que no estaba en tu mes.","emphasis":"no estaba en tu mes","icon":"flecha","host":{"act":"explica","mood":"up","pos":"br"},"say":S(23)},
 {"type":"chapter","number":5,"title":"Un gusto","sub":"En serio, y con presupuesto","chapter_name":"Un gusto","say":S(24)},
 {"type":"list","theme":"blue","kicker":"Las tres condiciones","title":"Si ya cumpliste estas tres","items":[{"text":"Pagaste tu deuda cara","cue":"pagaste","icon":"tarjeta"},{"text":"Tienes tu fondo","cue":"fondo","icon":"paraguas"},{"text":"Ya guardaste algo","cue":"guardaste","icon":"moneda"}],"say":a25},
 {"type":"statement","text":"Gastarte una parte no es un error financiero.","emphasis":"no es un error","icon":"escudo","say":b25},
 {"type":"statement","text":"Ponle un número antes de salir a gastarlo.","emphasis":"antes de salir","icon":"reloj","say":S(26)},
 {"type":"cascade","kicker":"Un reparto que funciona · ilustrativo","title":"Si traes deuda o te falta fondo","items":[{"label":"Tu aguinaldo","value":9000,"kind":"total","cue":"reparto"},{"label":"Deuda o fondo","value":4500,"cue":"mitad"},{"label":"Invertir","value":2700,"cue":"treinta"},{"label":"Te queda de gusto","value":1800,"kind":"total","cue":"veinte"}],"prefix":"$","note":"ilustrativo · es un ejemplo, no una regla","say":S(27)},
 {"type":"donut","kicker":"Y si ya no traes deuda · ilustrativo","title":"El mismo dinero, otro reparto","slices":[{"label":"Invertir","value":50,"cue":"mitad"},{"label":"Corto plazo","value":30,"cue":"fondo"},{"label":"Un gusto","value":20,"cue":"invertir"}],"center":"100%","suffix":"%","note":"ilustrativo","say":S(28)},
 {"type":"list","theme":"blue","kicker":"Los cinco, en orden","title":"De mayor a menor beneficio seguro","items":[{"text":"Deuda de tarjeta","cue":"orden","icon":"tarjeta"},{"text":"Fondo de emergencia","cue":"porque","icon":"paraguas"},{"text":"Corto plazo","cue":"único","icon":"moneda"},{"text":"Largo plazo","cue":"verdad","icon":"billete"},{"text":"Un gusto","cue":"importa","icon":"escudo"}],"host":{"act":"senala","mood":"up","pos":"br"},"say":S(29)},
 {"type":"statement","text":"De mayor a menor beneficio seguro, no de mayor a menor emoción.","emphasis":"beneficio seguro","say":S(30)},
 {"type":"timeline","kicker":"Que no se te pase","title":"La fecha la fija la ley","events":DIC,"source":LFT,"say":S(31)},
 {"type":"statement","text":"Es el único dinero del año que llega sin estar comprometido.","emphasis":"sin estar comprometido","icon":"billete","say":S(32)},
 {"type":"statement","text":"Lo que decidas en diciembre lo cargas todo el año que entra.","emphasis":"todo el año","icon":"reloj","say":S(33)},
 {"type":"outro","question_a":"¿Ya sabes qué vas a hacer con el tuyo?","question_b":"¿Cuál de los cinco escalones te falta?","cue_a":"Nos vemos","cue_b":"domingo","host":{"act":"cierre"},"sources":"Ley Federal del Trabajo · Ley del ISR · INEGI (UMA 2026, DOF) · Banxico (SIE CF840 y CF107)","say":S(34)},
]
doc={"format":"long","voz":False,"slug":"2026-12-06-aguinaldo",
     "title":"Qué hacer con tu aguinaldo: 5 opciones ordenadas por riesgo",
     "intro_title":"Qué hacer con tu aguinaldo",
     "thumbnail":{"title":"QUÉ HACER CON TU AGUINALDO","sub":"5 opciones, de menor a mayor riesgo"},
     "scenes":sc}
json.dump(doc, io.open(D+'storyboard.json','w',encoding='utf-8'), ensure_ascii=False, indent=1)
orig=' '.join(' '.join(e['say'].split()) for e in E)
nuevo=' '.join(' '.join(s['say'].split()) for s in sc)
assert orig==nuevo, "LA NARRACIÓN CAMBIÓ"
from collections import Counter
t=Counter(s['type'] for s in sc); tot=len(sc)
solo=t['statement']+t['chapter']
graf=sum(t[k] for k in ('bars','donut','cascade','compare','rows','timeline','metric','app','list'))
host=sum(1 for s in sc if s.get('host'))
print(f"OK {tot} escenas · narración idéntica al guion aprobado")
print(f"   solo texto {solo} ({100*solo/tot:.0f}%) · gráficas {graf} ({100*graf/tot:.0f}%) · JP en 3D {host}")
print("   tipos:", dict(t))
