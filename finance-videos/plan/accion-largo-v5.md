# Plan de acción · largo de tarjetas v5 · las 56 notas de JP del 14 dic 2026

Revisión de JP sobre `2026-12-20_animatic.mp4` (44 escenas, 392 s). Este plan no se ejecuta sin su OK.

**Lo que funcionó, con sus palabras:** el pizarrón *(«se ve padrísimo», «en serio se ve increíble»)*, la
escena del límite en 1:18 *(«se ve súper súper bien»)*, la montaña rusa *(«se ve muy padre cómo va
bajando»)* y el producto que se cae de la repisa *(«eso me gustó»)*. Nada de eso se toca de raíz: se
corrige y se extiende.

---

## 0 · El dato que lo explica casi todo

| | |
|---|---|
| El aula se lleva | **24 de 44 escenas · 237 s · el 60% del video** |
| Seguidas, sin salir | **0:47 → 3:44** (18 escenas) y **4:40 → 5:40** |
| Planos distintos del aula | 6, y tres de ellos (`pizarra`, `escribe`, `pizarra_lejos`) son **20 escenas** mirando el mismo pizarrón de frente desde casi el mismo sitio |

Por eso JP escribe *«llevas 2 minutos con la misma escena, solamente diciendo distintas cosas»* y lo repite
en 2:11, 2:30, 2:40, 3:00 y 3:40. **No es una impresión: es el reparto.**

**Y el QC ya lo avisaba.** En las cuatro pasadas salió siempre el mismo renglón: *«el mundo "aula" se
lleva 24 de 44 escenas; se va a sentir monótono»*. Yo lo traté como *«el aviso que siempre queda»* y lo
dejé pasar. Fue un error de criterio mío, no del QC: el aviso tenía razón y era el defecto principal.
Por eso la primera regla del QC nuevo es que **esto deja de ser aviso y pasa a ser error**.

---

## 1 · El quality check nuevo (lo que JP pidió explícitamente)

El QC de hoy dio **0 errores** sobre un video con todos estos defectos. No está roto: está midiendo
otras cosas. Lo que hay que añadirle, y por qué hoy no lo ve:

### 1.1 La causa raíz de que no viera ni un traspaso

`mundos.js:15` ya dice que *«`w.__solidos` lista las piezas que no pueden traspasarse, para que el QC las
compruebe»*. Pero lo que cada mundo registra de verdad es esto:

```
w.__solidos = [w.per];                 // tienda, mercado, …
w.__solidos = [w.carro];               // coaster
w.__solidos = [w.per, g, w.ladron];    // cajero
```

**Entre uno y tres objetos por mundo. El aula no lo declara siquiera**, y tiene 34 actores de público.
`qc3d.js:174` hace `(w.__solidos || []).filter(...)` → lista vacía → no compara nada. El QC decía la
verdad: no encontró traspasos porque no estaba mirando a nadie.

### 1.2 Las diez comprobaciones nuevas

| # | Qué mide | Qué nota de JP caza |
|---|---|---|
| **QC-A** | **Interpenetración.** Cada mundo registra en `__solidos` a *todos* los actores, muebles, piso y paredes, con su caja. Se comparan todos los pares por cuadro: si dos cajas se solapan más del 15% de la menor, es error | 0:05 tres personas mezcladas · 0:10 camisa amarilla en la mesa · 0:12 el naranja en otro personaje · 0:20 y 0:34 todos · 0:58 el protagonista en el podio |
| **QC-B** | **Texto fuera de cuadro.** Cada rótulo se proyecta a píxeles y se mide contra el margen seguro (5% por lado). Si sale, error con el texto literal | «seis minutos» · «los 3 … números de México» · «26.5 millones» · 0:53 · 0:58 |
| **QC-C** | **Apariciones y desapariciones.** Un actor visible en el cuadro *t* que no está en *t+1* sin haber salido por un borde | 0:16 el público aparece de la nada · 0:20 la caja aparece de golpe |
| **QC-D** | **Teletransporte.** Salto de posición mayor a la zancada posible entre dos cuadros | 0:20 *«desaparece un cuate y vuelve a aparecer en otro lugar totalmente distinto»* |
| **QC-E** | **Pies que patinan.** `walk` activo con la posición quieta, o posición que cambia con `walk` apagado | 4:16 *«parece que está caminando pero nada más está dando pasos sin moverse»* |
| **QC-F** | **Objetos que se mueven solos.** Un sólido que se desplaza sin ningún actor a menos de 1.5 m y sin nadie mirándolo | 0:07 la caja · 0:16 la caja con rueditas · 0:20 la caja frente al personaje azul |
| **QC-G** | **Repetición de toma.** Error, no aviso, cuando: 3 escenas seguidas comparten mundo **y** plano, o un mundo pasa del 35% del metraje, o dos escenas seguidas tienen el mismo encuadre | Las 18 escenas seguidas de aula y todas sus repeticiones |
| **QC-H** | **Rótulo 3D cortado.** `label3d` pinta siempre sobre 1024 px de ancho (`mundos.js:364`): si el texto es más ancho que su plano, se corta | *«dice nada más barrotes»* — el código sí dice `ABARROTES` |
| **QC-I** | **Alineación de piezas fijas.** La repisa de los gises y cualquier pieza pegada al pizarrón, contra el marco | 0:52 *«la repisa está más a la derecha»* |
| **QC-J** | **Oclusión entre rótulos.** Dos rótulos cuyas cajas se pisan | el 57.9% tapado bajo la dona · 4:10 el de $3,000 sobre «mes 11 de 10» |

### 1.3 Cómo se corre

`node engine3d/qc3d.js largos/2026-12-20` sigue costando ~30 s por escena (~22 min las 44) y **cero
créditos**. QC-A a QC-F necesitan dos cuadros seguidos por muestra, así que el QC pasa de 2 a 4 muestras
por escena: unos 45 min. Sigue siendo gratis y sigue siendo más barato que un render de 72 minutos.

---

## 2 · Los arreglos, por bloque

### 2.1 Solidez (la regla que JP pidió para todo el video)
Regla nueva: **ningún objeto sólido atraviesa a otro, nunca.** Personas, piso, paredes, muebles.
- Registrar en `__solidos` a los 34 del público del aula, a los transeúntes y a los muebles.
- Dar a cada actor un radio y resolver empujándolo, no dejándolo pasar.
- Las filas del público se reparten con `zF = ZT + 7.5 + fila*3.4` y `n = 7 + fila`: hay que comprobar que
  esa retícula no deja a dos actores dentro del mismo hueco.

### 2.2 Texto (dos cosas distintas)
1. **Que no se salga del cuadro.** Es QC-B más el arreglo de cada rótulo que falle.
2. **El cambio de diseño que JP pidió:** *«todos los callouts son los que deben de estar en cuadros. Los
   títulos y subtítulos, no… como ya estaban antes, sin ningún cuadro de fondo»*. Es decir: `chip` y los
   callouts conservan su cápsula; `head` y `sub` pierden la placa y vuelven a texto limpio. Esto toca
   `rotulos.js` en `head()`, `sub()` y `placa()`.

### 2.3 Que cada escena sea otra toma
Lo que JP pide: *«como si fuera una película… muchos cambios de toma, pero cada toma muy distinta a la
anterior, aunque sea en el mismo contexto»*. Concretamente:
- **Romper las dos rachas de aula** (0:47→3:44 y 4:40→5:40) con escenas intercaladas: caras del público
  mirando a cámara, alguien asintiendo, un perfil, una toma desde atrás del público.
- **Más planos del aula**, no tres variantes del mismo eje frontal: lateral del pizarrón, contrapicado
  desde la primera fila, sobre el hombro del ponente, plano cerrado de una mano escribiendo.
- **Caras distintas en el público:** hoy todos sonríen. Unos confundidos, otros asintiendo, otros alegres.
- **La tienda** (6 escenas seguidas, 0:00→0:47) también se parte.

### 2.4 Los arreglos puntuales, uno por uno

| Dónde | Qué | Nota |
|---|---|---|
| E1 `gancho` 0:00 | El «barandal» de la repisa sobresale de la mesa → que la medida llegue justo a la mesa | |
| E1 `gancho` | Que un personaje **mire** el producto que se cae y lo siga con la vista | lo que más le gustó, sin causa |
| E7 `permiso` 0:52 | La repisa de gises, alineada al marco del pizarrón y siempre a la misma altura | |
| E9 `plazo` 1:09 | «Sin intereses» aparece de golpe → que se escriba poco a poco, como el resto del gis | mi `dibujo()` traza la línea pero suelta la etiqueta entera |
| E10 `limite` 1:18 | Falta rotular el **eje Y**. El X ya dice Clásica/Oro/Platino | |
| dona del 57.9% | El número queda tapado por algo bajo la dona | |
| E22 `faltan` 3:21 | Los `?` son carteles planos (`label3d`, `mundos.js:366`): fondo blanco sobre pared oscura, y tapan a otros. Que los lleven los de **delante**, con cara de confundidos, y que no sean un cartel | |
| E25 `msi` 3:48 | El casco del protagonista es terracota y no se lee como casco | es mi gag de la gorra que se vuela |
| E25–E27 coaster | Se ve dónde empieza y dónde acaba la vía → que venga de más atrás y acabe en un andén con gente | |
| E25 coaster | Que se vea **por qué** frena, atado a lo que se narra | |
| E27 `repartido` 4:10 | El callout de $3,000 tapa el de «mes 11 de 10» | QC-J |
| E28 `puntos` 4:16 | Sala VIP: pies que patinan, actores que se frenan contra nada, el piso con dos tonos de café | |
| E32 `clasicas` 4:49 | Nombres de tarjetas sin ningún apoyo visual | **decisión pendiente, ver §3** |
| E38 `si1` 5:47 | Los cuatro changarros son iguales; `ABARROTES` sale cortado; faltan edificios al fondo | QC-H |
| «un tercio» | No se entiende el símbolo de la columna verde y blanca | |
| exteriores | Falta pasto, pájaros, aviones, rayas de viento | |
| ciudad / cajero | Los vidrios y ventanas sobresalen de los edificios | |
| cajero | El ATM no parece un ATM | |
| ladrón | Se lee como una silueta negra. Rayas en la cara, o fuera | **decisión pendiente, ver §3** |

### 2.5 Audio
- Música de fondo en todo el video.
- **Nada de golpe sonoro en cada cambio de escena** (*«se escucha horrible»*). Hoy hay `sfx` en casi todas
  las escenas: se podan.
- Sonidos de ambiente ocasionales, no continuos: un coche, un pájaro.
- Máximo 6–8 efectos en toda la pieza, ninguno repetido seguido — ya es regla del canal.

---

## 3 · Lo que JP tiene que decidir (no lo decido yo)

1. **Los logos y las tarjetas reales.** JP pide *«agregar literalmente la tarjeta Infinite BBVA que se ve
   ahí, o la tarjeta Black Amex»*. La regla 5 del `CLAUDE.md` dice: *«nunca logos reales en una maqueta
   3D»*. Son incompatibles. Alternativa sin romper la regla: tarjetas de maqueta sin marca, con el **nivel**
   (Clásica / Oro / Platino) y el dato que sí viene de Banxico. Si quiere los logos reales, se cambia la
   regla 5 a propósito, no de lado.
2. **Las paredes de la sala VIP.** Ahora dice que faltan la izquierda y la derecha. Las quité porque él
   mismo pidió: *«La otra sala VIP me había gustado mucho más, era más amplia, no habían paredes… quitar
   las paredes de los lados»* (está escrito en `story.js:60`). ¿Vuelven, o se cierra el fondo de otra forma?
3. **La pistola del ladrón.** Un arma puede mover el video a contenido restringido y afectar su
   monetización en YouTube. El gag funciona igual con el ladrón mirando el cajero y huyendo.
4. **La fecha.** Esto es reconstruir buena parte de la maqueta. Ver §4.

---

## 4 · El calendario, con los números por delante

Hoy es lunes 14. El domingo 20 son 6 días, y en medio van las piezas diarias.

| Opción | Qué sale el domingo 20 | Riesgo |
|---|---|---|
| **A · Todo** | El largo con las 56 notas | Alto. Tocar solidez en 7 mundos + reescribir el reparto de escenas + 10 comprobaciones nuevas del QC, y un render de 72 min al final |
| **B · Por capas (recomendada)** | Primero QC-A/B/G y lo que caigan: solidez, texto fuera de cuadro y la repetición. Lo cosmético (pasto, pájaros, ATM, changarros) va después | Medio. Sale lo que más se nota |
| **C · Correr al 27** | El largo del interés compuesto el 20, tarjetas el 27 | Bajo, pero la historia 3D del jueves 10 ya prometió este tema en pantalla |

**Mi recomendación: B.** Las notas se ordenan por cuánto se notan, no por cuánto cuestan. Lo que rompe el
video son los traspasos, el texto cortado y la repetición; que al mercado le falte pasto no.

**Orden de ejecución propuesto:** el QC nuevo primero. Escribirlo antes que los arreglos significa que cada
arreglo se comprueba solo, y que ninguno de estos 56 defectos puede volver sin que algo chille.

---

*Escrito el 14 dic 2026, después de la revisión de JP del animatic. Ninguna línea de este plan se ejecuta
sin su OK, y las cuatro decisiones de §3 van antes que el código.*

---

## 5 · Las cuatro decisiones, contestadas por JP el 14 dic 2026

1. **Logos reales: SÍ, y se cambia la regla 5.** Entran los logos de verdad de los emisores en la maqueta
   3D, con el nivel y el dato de Banxico. La regla 5 del `CLAUDE.md` ya quedó reescrita: logos reales
   permitidos cuando el video compara productos con nombre y el dato es de fuente primaria; nunca
   generados por IA ni redibujados, sin deformar ni recolorear, y sin dar a entender patrocinio.
2. **Sala VIP: cerrar el fondo, sin muros laterales.** Se mantiene la amplitud que JP pidió en su nota
   anterior y el vacío se resuelve construyendo el fondo: ventanal corrido, plantas, mobiliario y techo.
3. **El ladrón: con pistola.** La saca al acercarse al cajero. Queda anotado en `youtube.md` el riesgo de
   clasificación de edad y de monetización, para que JP lo tenga delante al subirlo.
4. **Alcance: todo, para el domingo 20.** Las 56 notas antes de esa fecha.
