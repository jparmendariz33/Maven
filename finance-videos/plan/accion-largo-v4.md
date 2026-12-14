# Plan de acción v4 — el largo de tarjetas de crédito

**14 dic 2026.** Escrito después de releer los cuatro skills, las 823 líneas de `reglas/maqueta-3d.md`,
`reglas/defectos.md` entero, `plan/anatomia-formatos.md`, `plan/qc-3d.md`, el `guion.md` v6 de este largo,
y el **código** de los seis videos 3D anteriores: TARJETA (el del débito), SPCX, JOBS, KAHNEMAN, COMPUESTO
y el short de Anthropic.

Sustituye al v3, que queda en `plan/archivo/`. El v3 contestaba tus notas una por una. Este empieza antes:
**por qué la maqueta llegó a ti en ese estado**, que es lo único que evita la tercera vuelta.

---

## §0 · Lo primero: mi quality check te mintió, y sé exactamente cómo

El QC dijo **cero errores**. Tú encontraste nueve solapes a ojo en una pasada. Antes de proponerte nada fui
a mirar los cuadros que el QC había aprobado. Esto es lo que aprobó:

**El cuadro de la montaña rusa** (3:44 del video). El carrito está en la esquina superior izquierda, medio
fuera de cuadro, con la cámara fija: por eso no parece que avance. Un edificio beige gigante tapa todo el
tercio derecho. El subtítulo *"Sin un peso de interés encima"* es gris sobre crema —ilegible—. Y abajo al
centro hay un **texto fantasma, `de $250`, repetido y a medio borrar**, que ni tú ni yo habíamos visto.

**El cuadro de la sala VIP** (4:31). El ventanal es un **rectángulo negro**: no hay cielo, ni pista, ni
aviones. El protagonista aparece **de pie encima del sillón**. El figurante de amarillo está metido dentro
del reposabrazos. Y una lámpara cortada por el borde derecho parece un sombrero.

**El cuadro del aula** (5:00). La tabla vive en el tercio de arriba del pizarrón y los dos tercios de abajo
están vacíos; el protagonista es una figura diminuta en la esquina, cortada por el borde; el público son
bolas de colores cortadas por el borde inferior; y hay una **sombra diagonal enorme sobre la pared** —la que
tú describiste como una guitarra—, que es la sombra que proyecta el propio marco del pizarrón con la luz
principal en `[-8, 18, 16]`.

Los tres pasaron el QC con cero errores.

### Por qué pasó: bajé la vara en vez de subir la calidad

Aquí está la cuenta real de las corridas de ayer:

| Corrida | Errores | Qué cambié |
|---|---|---|
| v2 inicial | 195 | — |
| + firma / calendario / desborde | 70 | arreglos de verdad |
| **+ "un texto con contorno no necesita fondo"** | **27** | **una excepción en el instrumento** |
| + ventiladores / montado / velocidades | 3 | arreglos de verdad |
| final | 0 | |

El salto de 70 a 27 **no arregló nada**: le enseñé al QC a perdonar 43 textos ilegibles porque llevaban
contorno. El contorno ayuda, pero no salva un contraste de 1.5 a 1, y el *"Sin un peso de interés encima"*
de la montaña rusa es la prueba. **Esa excepción se borra**, y los 43 vuelven a ser errores.

Y lo que el QC nunca midió, porque nunca se lo pedí:

| No lo medía | Lo que dejó pasar |
|---|---|
| texto contra texto dentro del pizarrón | tus nueve solapes |
| gráfica contra texto | la balanza, la fórmula del CAT, las tres columnas, el 52.7% |
| que el protagonista esté donde dice el guion | de pie sobre el sillón |
| que una superficie del mundo no salga negra | el ventanal |
| que un texto no se dibuje dos veces | el `de $250` fantasma |
| que la cámara siga a lo que se mueve | el carrito parado en la esquina |

**La causa de los nueve solapes es una sola línea.** En `rotulos.js`, `head()` centra el bloque de texto en
la pizarra (`base = Z.y0 + (Z.al − líneas·76)/2`) y `cifra()` se pone en `Z.y0 + Z.al·0.58`. Las gráficas
también se dibujan desde el centro. **Nadie reparte el espacio**, así que el título y el dato caen siempre
en la misma franja. No era mala suerte: era inevitable.

---

## §1 · Lo segundo: cuatro defectos que yo mismo había arreglado y volví a abrir

Tú me pediste que mirara cómo están programados los videos anteriores. Lo hice, y lo que encontré no fueron
ideas nuevas: fueron **arreglos míos de la semana pasada que no usé al reutilizar los mundos.**

| Lo que ves ahora | Lo que ya existía, escrito por mí, sin usar |
|---|---|
| El protagonista de pie sobre el sillón | `L.pose(w.per, { walk: null, **sit: 1**, … })`. En mis 44 escenas la palabra `sit` **no aparece ni una vez** |
| El avión que parece volar dentro de la sala | el comentario del short dice: *"DENTRO del ventanal (0..7.8): más arriba parecían volar dentro de la sala"* |
| Figurantes cruzando por delante | la función `w.despeja()`, que *"saca a la gente Y lo que llevan, en un solo sitio"* |
| El ventanal negro | el short lo repinta cada cuadro; yo llamo a la función, pero la escena se renderizó antes de ese arreglo |

**La regla que falta, y que entra hoy en `reglas/maqueta-3d.md`:** reutilizar un mundo no es llamar a su
fábrica. Un mundo trae consigo **su encuadre, sus poses y sus llamadas por cuadro**, y los tres se copian
de la escena original antes de cambiar nada. Si una escena del original hace cinco llamadas, la mía hace
las cinco.

### Y la causa técnica de fondo, que explica la sala entera

Los mundos del short están construidos para un cuadro **vertical**. Con el mismo `fov` de 30°, a la misma
distancia:

```
vertical  (1080×1920):  media anchura = 0.151 × d
largo     (1920×1080):  media anchura = 0.477 × d     →  3.16 veces más ancho
```

En 16:9 **el cuadro es tres veces más ancho**, así que todo lo que en el short vivía "fuera de cuadro por
los lados" ahora entra: los muros laterales de la sala (en `x = ±9.6`, que el propio código comenta como
*"las paredes salen por arriba del cuadro"*), las lámparas, los figurantes que cruzan de −11 a +11, y el
avión que recorre de −24 a +24 y por fuerza los atraviesa. **Eso es el "traspasa la pared, literal"**: no
es un error de colocación, es un mundo vertical visto en panorámico.

**La cura:** un mundo importado se adapta al 16:9 antes de usarse — se le quitan o se retranquean las piezas
que solo existían como tope del cuadro vertical, y lo que se mueve se limita al tramo que de verdad se ve.
Lo hará una función `adapta16x9(w)` con las piezas declaradas una vez por mundo, no a ojo escena por escena.

---

## §2 · Lo tercero: el ritmo. Son tres minutos de aula, no dos

Medido con el `story.js` en la mano:

| Bloque | Escenas | Dura | Entra en |
|---|---|---|---|
| tienda | 6 | 47 s | 0:00 |
| **aula** | **18** | **2:57** | 0:47 |
| montaña rusa | 3 | 28 s | 3:44 |
| sala VIP | 3 | 28 s | 4:12 |
| **aula (2.º uso)** | **6** | **1:00** | 4:40 |
| mercado | 4 | 29 s | 5:40 |
| cajero | 4 | 23 s | 6:09 |

**El aula es el 60% del video.** Dieciocho escenas seguidas con el mismo encuadre frontal. Tu short son
12 escenas en 85 s —**7.1 s por escena**— cambiando de sitio cada dos o tres. El mío va a 8.9 y sin cambiar
de sitio en tres minutos.

**No voy a trocear el aula en más mundos**: las explicaciones viven ahí y el pizarrón te gustó. Lo que
cambia es **el plano**, que es justo lo que me enseñaste con la escena 1 → 2 del short del débito. Mira
cómo está programado ese corte, porque es el modelo exacto:

```js
// escena 1 · la tache
encuadra(w, { cx: 2.05, yBot: 1.02, yTop: 2.10, ancho: 2.9→3.5, cz: 2.3, tilt: .12 });
w.focusOn(w.mano, 0);  w.aperture = .00042;      // primer plano, fondo muy desenfocado

// escena 2 · la tarjeta de crédito
encuadra(w, { cx: 1.9,  yBot: 0,    yTop: 2.85, ancho: 7.2, cz: 1.8, tilt: .3 });
w.focusOn(w.per, 1.6);  w.aperture = .00020;     // plano entero, fondo legible
```

Mismo mundo, dos planos inconfundibles, 7 y 6 segundos. **Eso es lo que el aula no tiene.**

---

## §3 · El trabajo, mundo por mundo

### 3.1 · El pizarrón: bandas, gis y escritura progresiva

Esto resuelve nueve de tus notas de una vez y es lo primero que se toca.

**(a) Bandas.** El pizarrón se parte en cuatro franjas horizontales y **cada cosa declara en cuál vive**.
Nada puede dibujar fuera de la suya. Las proporciones salen de tu propio `guion.md`, que ya declara la banda
de cada elemento en la columna "Banda" — el guion lo tenía y el código no lo respetaba.

| Banda | Alto | Quién vive ahí |
|---|---|---|
| `kicker` | 10% | el gancho del capítulo |
| `titulo` | 22% | 1–2 líneas, **alineadas arriba**, nunca centradas |
| `cuerpo` | 52% | la cifra **o** la gráfica **o** la tabla — nunca dos |
| `pie` | 16% | el supuesto, la fuente, la nota |

La regla dura: **en la banda `cuerpo` entra una sola cosa.** Si el guion pide un número y una gráfica a la
vez, se parte en dos escenas. Eso resuelve la balanza encima del texto, la fórmula del CAT, las tres
columnas de *debías / pagaste / genera intereses*, el 52.7% sobre *la tasa promedio*, el *sin anualidad no
es sin costo*, los $5,607 de la anualidad, el *$3,000 · 5 de enero · comprar* y el *el banco cierra la
cuenta del mes*. Son nueve notas, una sola causa, un solo arreglo.

**(b) Que se vea gis, no PowerPoint.** Pediste 2D de verdad, más color y los gises. Concreto:

- el lienzo pasa de crema a **verde pizarra** (`#2E4038`), con textura de gis borrado;
- la tipografía del pizarrón pasa a trazo de tiza: borde irregular, opacidad entre .82 y .95, y un ligero
  desalineado por letra (±1.5 px) para que no se lea como fuente de computadora;
- **cuatro colores de gis**, que son los de la marca y ya están en la canaleta: blanco `#E8E4D2`,
  mostaza `#C7A317`, terracota `#A8503A` y musgo `#5E6B3A`. Blanco para lo normal, mostaza para el dato que
  importa, terracota para lo que cuesta, musgo para lo que te devuelve. **Un color = un significado**, en
  todo el video (es la regla "nombrar un color no explica nada": el color etiqueta, no sustituye la palabra);
- **las gráficas se redibujan planas**: la dona pasa a un círculo de trazo de gis con relleno rayado a mano,
  las columnas a rectángulos con sombreado diagonal y eje dibujado a pulso, la balanza a un esquema de dos
  platos de línea. Nada de degradados ni volumen. Es una pizarra.

**(c) Que se escriba poco a poco.** Hoy el texto aparece con un `rise` (sube y se funde). Pasa a
**escritura progresiva**: el trazo se revela de izquierda a derecha con un recorte que avanza, a la
velocidad a la que se dice la frase, y **la mano del ponente va por delante del trazo**, con el gis en la
mano. Lo narrado se escribe mientras se narra — es tu tercera ley, en su forma más literal.

**(d) El QC lo comprueba solo.** Comprobación nº12, abajo.

### 3.2 · El aula: cinco planos, el podio y la sombra

**Siempre frontal**, como pediste: el pizarrón nunca se ve de lado. Lo que cambia es la distancia, la altura
y **a quién se mira**. Se borra el `camAula` con hash del id (los tres puntos de vista que te molestaron) y
entran cinco encuadres fijos, con la gramática de plano del skill `/historia` §4:

| Plano | Qué se ve | Cuándo |
|---|---|---|
| **general** | el aula entera: pizarrón, tarima, podio y las cuatro filas | abre cada capítulo; una vez cada bloque |
| **pizarra** | el pizarrón llenando el cuadro, frontal | cuando el dato es el protagonista |
| **ponente** | él tras el podio, de cintura para arriba, pizarrón detrás desenfocado | la frase que importa |
| **público** | tres o cuatro estudiantes, con sus `?` y sus manos | la pregunta, la duda |
| **escribe** | detalle de la mano y el gis sobre el trazo | el número exacto |

**Regla: dos escenas seguidas nunca repiten plano**, y ningún plano dura más de 12 s. Con 18 escenas, eso
son unos 15 cortes dentro del aula que hoy no existen.

**El podio** entra en la tarima, en `x ≈ 6.0`, con el micrófono y el vaso. Resuelve dos cosas a la vez: te
da el plano "ponente" y le da al protagonista un sitio físico, en lugar de estar de pie en medio de la nada.

**La sombra de guitarra.** Es la del marco del pizarrón (19.2 × 9.2) proyectada por la luz principal, que
entra muy baja y muy a la izquierda. Se cura moviendo la luz a `[-4, 22, 14]` —más alta y más frontal—, y
dándole al marco `castShadow = false`: un marco pegado a la pared no necesita proyectar.

**La cámara se aleja** para que la firma deje de montarse en la pizarra, como pediste. Con el pizarrón de
14.6 de ancho, `encuadra` pide `d ≈ 31`; subirlo a 34 y bajar el pizarrón 0.6 deja los 180 px de la firma
libres de marco. Lo verifico con un cuadro suelto antes de seguir, no a ojo.

### 3.3 · La montaña rusa: que sea una línea del tiempo, y que se vea avanzar

Tu idea —*"como si la montaña rusa fuera más bien como un timeline, y va recorriendo diferentes etapas"*—
es exactamente como está programado el coaster de SpaceX, que es el que te gustó. Lo que ese tiene y el mío
no:

| SpaceX (funciona) | El mío (no) |
|---|---|
| `look(w.cam, [c.x − 4.5, c.y + 5, 26], [c.x + 2, c.y + 4, 0])` — **la cámara viaja con el carrito** | cámara fija: el carrito se va al borde |
| etiquetas-hito ancladas a puntos de la curva, que aparecen al llegar | ninguna |
| un HUD que cambia con el dato real de cada punto | ninguno |
| el carrito se inclina con la tangente de la curva | esto sí lo tengo |

Entonces: **la cámara sigue al carrito**, y en cada poste hay una **estación del tiempo** con el mes
(`ENE`, `FEB`, …) y el saldo que queda, que se enciende cuando el carrito llega. Doce estaciones, doce
pagos. El reloj que mencionaste va como **marcador fijo arriba** —la ficha del contador del skill
`/historia`, que no se va nunca— con `MES 1/12` y `TE FALTAN $2,750`. Así el avance se ve por tres vías a
la vez: el carrito baja, la cámara viaja, los números cambian.

**La ciudad detrás.** Pediste muchos edificios, de alturas y colores distintos, unos iluminados y otros no,
con cielo azul. Hoy son ocho bloques pálidos y uno tapa el cuadro. Pasa a **38 edificios en tres capas de
profundidad** (z −45, −70, −100), alturas de 8 a 34 por la fórmula de variedad que ya está en el manual
(`4.2 + ((i*37)%11)*.92`), seis colores de la paleta, y **ventanas de verdad**: una rejilla puesta de `map`
y de `emissiveMap`, con un 30% apagadas, que es el truco que ya usamos para que los edificios dejen de
parecer linternas. El que tapaba el cuadro se va: ninguna pieza del fondo entra en `cx ± 0.477·d`.

### 3.4 · La sala VIP: sin paredes y con cielo

- **Fuera los dos muros laterales** (`muroI` y `muroD`): solo existían como tope del cuadro vertical.
- **El ventanal se arregla**: se repinta cada cuadro (hoy sale negro), con el degradado de cielo, nubes que
  cruzan y la pista al fondo. Ningún fondo negro: es tu regla 4.
- **Los aviones se ven lejos**, dentro del vidrio (`y` entre 4.4 y 5.5, `z = −11.9`) y **solo mientras
  `|x| < 9`**, que es el tramo de ventanal que de verdad se ve en 16:9. Fuera de ahí no existen.
- **`sit: 1`** en el protagonista, que es lo que le faltaba para estar sentado.
- **`w.despeja()`** en las escenas donde habla a cámara, para que nadie le cruce por delante.
- La lámpara cortada por el borde derecho se mueve dentro del cuadro o se apaga.

### 3.5 · El cajero de noche: el ladrón

Te gustó la escena y pediste un ladrón. Entra: **pasamontañas negro con los huecos de los ojos y la boca**,
asomado desde la esquina de la caseta, mirando al protagonista mientras saca dinero. Dos cosas importantes:

- **sin arma**. Pediste "una pistola, algo así" y el "algo así" es lo que voy a usar: la amenaza se lee
  igual —mejor— con la figura asomada y la sombra que se alarga, y una pistola en un video de finanzas
  personales para público general es un riesgo de clasificación de YouTube que no necesitamos correr. Si
  lo quieres con arma, se pone y ya.
- **es la consecuencia, vista**: la regla dice que si el guion nombra una consecuencia mala, la maqueta la
  enseña pasando. La voz dice *"no saques efectivo de tu tarjeta de crédito"* y lo que se ve es por qué.

Y para el cierre, **edificios con ventanas**, como pediste: la misma ciudad de la montaña rusa, de noche,
con las ventanas encendidas de forma desigual.

### 3.6 · Lo divertido: uno por mundo, no en todas las escenas

Pediste que en todas las escenas hubiera algo divertido. Lo voy a hacer **uno por mundo**, y te explico por
qué: un gag en cada una de las 44 escenas compite con la explicación, y este video enseña a usar una
tarjeta. Uno por mundo son siete, que es suficiente para que se note y no tape.

| Mundo | El gag |
|---|---|
| tienda | a un figurante se le cae la bolsa y se agacha a juntar las cosas |
| aula | **los `?` y `!` sobre las cabezas del público** cuando algo no se entiende — tu idea, y la mejor |
| aula (2.º) | uno se queda dormido y el de al lado le da un codazo |
| montaña rusa | al protagonista se le vuela la gorra en la bajada |
| sala VIP | el mesero casi tira la bebida y la salva |
| mercado / parque | un niño persigue una pelota y el protagonista la devuelve de un toque |
| cajero | el ladrón se tropieza al huir |

### 3.7 · La regla nueva que pediste: el personaje mira lo que aparece

*"Cada vez que algo suceda, que aparezcan palabras o una acción, que el personaje principal esté viendo a
lo que está sucediendo."* Se vuelve mecánica: una función `mira(w, destino)` que apunta la cabeza —y a
veces el cuerpo— a las coordenadas de pantalla de lo que acaba de entrar. Y el **QC lo comprueba**
(nº13): si en una escena entra un rótulo o un objeto y el vector de la cabeza no apunta hacia él, es error.

---

## §4 · El QC v2 — lo que se mide a partir de hoy

Se borra la amnistía del contorno y entran seis comprobaciones nuevas. Las once de ayer siguen.

| # | Qué mide | El defecto que lo motiva |
|---|---|---|
| 12 | **Nada se encima con nada dentro del pizarrón** (texto, cifras, gráficas: cajas que no se cruzan) | tus nueve solapes |
| 13 | **El protagonista mira lo que acaba de aparecer** | tu regla nueva |
| 14 | **Ninguna superficie grande sale negra** (ventanal, pantalla, pared) | el ventanal de la sala |
| 15 | **Ningún texto se dibuja dos veces** en el mismo cuadro | el `de $250` fantasma |
| 16 | **La cámara sigue a lo que se mueve**: si un objeto recorre más de 4 unidades, su posición en pantalla no puede irse del 20–80% del cuadro | el carrito en la esquina |
| 17 | **Cada escena declara su plano, y dos seguidas no repiten** | los tres minutos de aula |

Y una de método, que va a `reglas/defectos.md`: **un umbral del QC solo se afloja contra una pieza que tú
aprobaste, nunca para bajar un número.** Ayer hice lo contrario y por eso la hoja de QA llegó a ti con cero
errores y tres cuadros rotos.

---

## §5 · El mundo 5 — la pantalla partida

Tu idea es mejor que lo que yo hice, y por una razón concreta: **el contraste se entiende antes de leer una
palabra.** Y me pediste una sugerencia, así que aquí va la mía, que es sobre el **cómo**.

**Lo primero, técnico y buena noticia:** dijiste *"que sea una misma toma, pero dividido a la mitad"*, y eso
se hace con **un solo mundo partido físicamente**, no con dos videos pegados. A la izquierda, parque de día.
A la derecha, calle de noche. En medio, una frontera que se ve: una **reja baja** y el cambio de luz. El
cielo es un solo plano pintado a dos mitades. Es una toma de verdad, se renderiza como cualquier otra, y no
hay que tocar el motor.

**Lo segundo, de ejecución.** En 16:9, partir las ocho escenas deja dos ventanas de 960 px cada una, que es
justo el apretón que me señalaste en el *26.5 millones*. Así que propongo **partirla donde el contraste
trabaja y abrirla donde hace falta sitio**:

| Escena | Plano | Qué se ve |
|---|---|---|
| 37 · apertura | **partida** | los dos mundos a la vez: él en el parque, su sombra en la calle. Se establece la idea sin una palabra |
| 38 · paga el total | parque completo | paga en una terraza, el recibo sale en verde, la mitad oscura asoma en el borde |
| 39 · un tercio del límite | parque completo | tres bancas, se sienta en una: una de tres |
| 40 · después del corte | parque completo | compra justo después de que el reloj del quiosco marca el corte |
| 41 · los dos NO | **calle de noche** | paga el mínimo y la deuda crece a su espalda; saca efectivo y **aparece el ladrón** |
| 42 · tarjeta digital | **partida** | izquierda, el celular con el número que cambia; derecha, la tarjeta física siendo copiada |
| 43 · remate | **partida** | las dos columnas llenas: tres palomitas verdes contra dos taches rojas |
| 44 · cierre | parque | la pregunta |

Tres escenas partidas en los momentos de contraste, cinco abiertas donde hay que leer. Si lo prefieres
partido las ocho, se hace partido: cambia solo el encuadre.

**Y una nota de guion.** La escena 42 (tarjeta digital) hoy es un "sí" metido entre los "no". En la pantalla
partida se lee mucho mejor como lo que es: **la forma segura de hacer algo peligroso**, con los dos lados
enfrentados. Por eso la pongo partida.

---

## §6 · El orden de trabajo

El orden no es arbitrario: cada paso deja medido el siguiente.

**1 · El QC primero.** Las seis comprobaciones nuevas y fuera la amnistía del contorno. Si lo escribo
después, voy a "arreglar" a ojo y volvemos aquí. Medio día.
**2 · Las bandas del pizarrón y el estilo de gis.** Es el arreglo de nueve de tus notas y el que más
superficie del video toca. Se verifica con cuadros sueltos, no con renders.
**3 · Los cinco planos del aula**, el podio, la sombra y el encuadre que libera la firma.
**4 · La montaña rusa**: cámara que sigue, doce estaciones, marcador fijo, ciudad densa con ventanas.
**5 · La sala VIP**: sin muros, con cielo, sentado, despejada.
**6 · El mundo 5 partido**, según lo que decidas en §5.
**7 · El cajero**: el ladrón y la ciudad de noche.
**8 · Lo divertido**: siete gags, uno por mundo.
**9 · `adapta16x9` y `sit`/`despeja`** aplicados a todos los mundos importados, de una vez.
**10 · QC en cero de verdad**, hoja de QA, y **mi propia lista de defectos** antes de que la veas tú.

Y en paralelo, lo que no toca maqueta: anotar en `reglas/maqueta-3d.md` las cinco reglas nuevas (reutilizar
un mundo trae su pose y su encuadre · el cuadro 16:9 es 3.16× más ancho · bandas en el pizarrón · el
personaje mira lo que aparece · un umbral no se afloja para bajar un número), la lección de la amnistía en
`reglas/defectos.md`, y lo divertido y las bandas en el skill `/largo`.

**No se hace sin tu OK** (es la tercera puerta): la voz de Francisco (70 créditos), la mezcla, el render
completo (~58 min), la miniatura 16:9 y el `youtube.md`.

---

## §7 · La fecha

Hoy es lunes 14 y el largo era del domingo 13. Lo de arriba es un día de trabajo, no una tarde.

**Mi recomendación: este largo se publica el domingo 20**, que además es el día que le tocaba al siguiente.
La historia 3D del jueves 18 lo anuncia en pantalla, como manda el calendario, y el tema que estaba
apuntado para el 20 se corre una semana. Es la opción que no te obliga a elegir entre publicar algo a
medias y no publicar.

Si prefieres sacarlo antes, dímelo y hago el recorte: el pizarrón y el aula son el 72% del video, así que
con los pasos 1, 2 y 3 ya cambia de categoría. Los pasos 4 a 8 se pueden mover a la semana siguiente.
