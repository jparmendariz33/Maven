# Producción — calendario, puertas y entrega

> Antes de entregarle algo a JP.
> Se abre desde `CLAUDE.md`. Ahí está el mapa; aquí el detalle.

---

# 5. Producción: calendario, aprobaciones y créditos

## La retención se arregla CORTANDO, no decorando (JP, 29 nov 2026)

JP, mirando los analytics: *"el problema que estamos teniendo es la retención de los videos largos y
cortos. Hay que hacer esos primeros 15 segundos sumamente entretenidos."*
Medido en el largo del 29: **el gancho era UNA lámina fija de 23 segundos.** Por muchos elementos que
le metiéramos, 23 segundos sin corte es donde la gente se va. Eso no se arregla con más adornos.
- **Los primeros 15 segundos llevan al menos tres planos distintos**, con corte cada ~6 s. El del 29
  quedó: canasta 3D con las acciones → corte a las plataformas y las banderas → corte a los seis pasos.
- **Partir una escena no toca el guion.** Las mismas palabras en más pantallas. En este largo se pasó
  de 26 a 52 escenas sin cambiar una coma, y el script compara la concatenación de los `say` contra el
  guion aprobado y **truena si difiere en un solo carácter**. Esa verificación es obligatoria al
  repartir escenas.
- **Una escena larga no es mala por larga** (JP, 29 nov): *"hay veces que una escena larga puede ser
  mejor."* Lo que la mata es que no pase nada dentro. 16–24 s con un objeto vivo retiene mejor que
  tres cortes a láminas fijas.

## Objetos 3D en cualquier formato: la tubería de `prop` (29 nov 2026)

Hasta hoy lo único 3D que entraba en un largo era JP. Ahora hay una tubería gemela para **objetos**:
`engine3d/canasta.js` + `prop_player.js` + `prop.html` + `render_prop.js` sacan recortes PNG
transparentes a 12 c/s en `build/prop/<n>/`, `build_timeline.py` escribe el bloque `prop` y
`engine/long.js` los compone con `drawProp()`. En el storyboard:
`"prop": {"tipo": "canasta", "logos": [...], "size": 600, "x": 1180, "y": 330}`.
Cuesta tiempo de máquina y **cero créditos**. Sirve para cualquier objeto nuevo, no solo la canasta.
**Y dentro del 3D siguen mandando las reglas del diorama:** una placa de la canasta asomaba por el
mimbre hasta que el radio se acotó contra el ancho del cono **a su altura** (nadie atraviesa nada).

## Nunca publiques una foto de agencia (29 nov 2026)

JP mandó una foto de Cathie Wood llamada `1x-1.webp` — el patrón del CDN de Bloomberg. No tiene
licencia libre y en un video monetizado es un reclamo de derechos esperando a pasar. **Se le dijo
antes de meterla y la decisión fue suya.**
Lo que sí funcionó para encontrar la buena, y es la receta: **la API de Wikimedia Commons con
`generator=search&gsrnamespace=6`**, que devuelve tamaño y licencia de cada archivo de una vez.
Apareció `Cathie Wood ARK Invest Photo.jpg`, 1445×1790, CC BY-SA 4.0 de Caroline Wood. Flickr y
Openverse no la tenían; Wikimedia sí. **Y se baja por la URL de miniatura** (`/thumb/.../1280px-...`),
que es lo que esquiva el 429.

## No te saltes `make_audio.py` (29 nov 2026)

El primer render del largo del 29 dibujó los 21,000 cuadros y **murió al final**, cuando ffmpeg fue a
buscar `audio/mix.wav` y no existía. Cuarenta minutos de máquina tirados por un paso del flujo que no
corrí. El orden no se improvisa:
`build_timeline.py` → `render_host.js` → `render_prop.js` → **`make_audio.py`** → `render.js`.
Y antes de todo eso: **si hay un `build/whisper.json` viejo, bórralo.** El del 29 era de otro borrador
de seis días antes y el timeline se alineó contra esa voz: salió un video de 5.4 min con escenas de
0.0 s. Lo delata la línea `alineación: N% de las palabras del guion coinciden con la voz`; por debajo
del 80% algo está mal.

## Regla del borrador anticipado (JP, 19 nov 2026)
**Todo lo atemporal se trabaja en borrador días antes, no el día de publicarlo.** Los largos, las historias 3D y los
rankings no dependen del cierre de la bolsa, así que no hay ninguna razón para empezarlos el mismo día. Lo que se
adelanta: **el guion, el storyboard y capturas de cómo se vería**, y se le mandan a JP para que corrija con calma.
Lo que NO se adelanta: generar la voz y renderizar — eso se ejecuta el día que toca, ya con todo aprobado y corregido.
Así el día de publicar es solo ejecución, no diseño.
- **Largo del domingo:** borrador desde el lunes anterior (guion + visuales + fuentes verificadas).
- **Historia 3D:** borrador en cuanto se sepa el tema (sale del largo de ese domingo).
- **Ranking / torneo:** la mecánica y las empresas, en borrador; solo las cifras de mercado esperan al cierre.
- **Shorts de contexto y Análisis + Potencial:** la empresa, el ángulo y el guion se adelantan con las cifras
  pendientes; al cerrar la bolsa se rellenan los números y se revisa que el ángulo siga siendo cierto.
Cuando una pieza atemporal se produce el mismo día, se pierde la vuelta de correcciones de JP, que es justo donde
estos videos mejoran. La de Kahneman necesitó cinco vueltas de encuadre y tres de guion.

## Regla del guion de rodaje: PRIMERA puerta, antes de construir nada (JP, 27 nov 2026)
Esta semana ejecuté tres veces sin luz verde y la tercera costó un render de 45 min y una historia que JP
describió como "el peor video que has hecho". La causa no fue el render: fue que **JP nunca vio qué se iba a
ver antes de que yo lo construyera**, así que el retrabajo era inevitable.
**Antes de escribir una línea de `story.js`, de storyboard o de maqueta, se le manda a JP un GUION DE RODAJE
completo, como si fuera de película**, y no se avanza hasta que lo apruebe. Lleva:
- **Cuántas escenas son** y cuánto dura cada una.
- **Por escena, las dos columnas: lo que se NARRA** (el texto exacto, palabra por palabra) **y lo que se VE**
  (encuadre, qué hace el personaje, qué objetos entran, qué hay en el fondo, qué dice el rótulo).
- La aritmética o los datos detrás, con su fuente, y lo que va rotulado `ilustrativo`.
- Las decisiones de estilo (paleta, motor narrativo, comparables) dichas en una línea cada una.
Se guarda como `guion.md` en la carpeta de la pieza, para que JP corrija sobre texto —que es barato— en vez de
sobre un MP4 —que cuesta créditos y media hora de máquina.
**Las dos puertas, en orden, y ninguna se salta:**
1. **`guion.md` → OK de JP.** Recién entonces se construye la maqueta.
2. **Hoja de QA (+ cuadros `--at`) → OK de JP.** Recién entonces se genera voz y se renderiza.
**"Haz el contenido de hoy" NO es la luz verde de ninguna de las dos.** Pedir la pieza y aprobar cómo se ve son
cosas distintas; si JP pide el contenido, lo que se entrega es el `guion.md`, no el video. La luz verde es
explícita y sobre lo que ya vio.

## El archivo final NUNCA viaja solo (JP, 8 dic 2026)

*"Siempre que me mandes el archivo ya final, ya sea el video short o la publicación o lo que sea,
mándamelo con la descripción y con el título, porque pues no lo puedo subir así sin nada."*

Tenía razón y era un fallo mío repetido: yo entregaba el MP4 y dejaba el título y la descripción en
`youtube.md`, dentro del repo, que es donde JP no está cuando va a subir el video desde el teléfono.
**El mensaje que acompaña al archivo final lleva, pegados y listos para copiar: el TÍTULO, la
DESCRIPCIÓN completa y las etiquetas.** No una ruta a un archivo, no un resumen: el texto.
`youtube.md` se sigue guardando, pero es el respaldo, no la entrega.

## Entregar tarde es entregar mal (JP, 8 dic 2026)

*"Te estás tardando mucho en mandarme las cosas. Ayer, por ejemplo, ya no me dio tiempo de subir el
short."* El canal publica a diario; una pieza que llega cuando JP ya no puede subirla **no se
publicó**, por buena que esté.
- **La hora de entrega es parte del encargo**, igual que el dato o el encuadre. Si una pieza no va a
  llegar a tiempo, se avisa en cuanto se sabe, no al final.
- **Se entrega en cuanto está lista, pieza por pieza**, nunca las dos juntas al terminar la segunda.
- **Lo que se puede adelantar, se adelanta** (regla del borrador anticipado): de lo que depende del
  cierre solo esperan los números.
- **Antes de pulir, pregúntate si lo que falta cambia la decisión de JP.** Una tercera vuelta de QA
  que retrasa la entrega una hora cuesta más de lo que arregla.

## Regla de la aprobación visual antes de producir (JP, 19 nov 2026 — aplica a TODO formato)
**Antes de renderizar cualquier pieza —y SIEMPRE antes de generar voz— JP tiene que ver capturas de las escenas.**
No es un trámite: los créditos de voz son el recurso escaso del canal y un render son ~30 min de máquina. Una
corrección detectada en una captura cuesta cero; la misma corrección detectada en el MP4 cuesta otra voz y otro render.
- **Historias 3D:** hoja de `render3d.js <carpeta> --qa` (2 cuadros por escena, gratis y rápida) + cuadros sueltos con
  `--at <segundos>` de cada momento con acción. Mándale las dos cosas, con una leyenda que diga qué pasa en cada una.
- **Shorts, largos y publicaciones:** lo mismo con `render.js --qa` / las imágenes del post, antes de pedir la voz.
- En las capturas, **di qué está pendiente de aprobación**. Si los rótulos todavía traen el texto viejo porque la frase
  no está decidida, se avisa; si no, JP revisa creyendo que ya es definitivo.
- Hasta que JP diga que sí, no se genera voz ni se renderiza.

## Regla de la eficiencia en créditos (JP, 19 nov 2026)
vidIQ cobra **14 créditos por cada bloque de 1,000 caracteres, redondeando hacia arriba** (comprobado contra los
cargos reales el 30 nov 2026; antes aquí decía 28). Un guion de 1,010 caracteres cuesta el doble que uno de 990. Antes de mandar la voz, **mide el texto ya convertido a palabras habladas** y di en
cuántos bloques cae y cuánto margen queda; si está apenas encima de un múltiplo de 1,000, recorta ahí. La historia de
Kahneman quedó en 791 caracteres: un bloque, 28 créditos, el mínimo posible para una toma única.
Lo demás que ahorra créditos: la toma única ya es lo más barato (no partir en piezas), **`voice_raw.mp3` no se borra
nunca** (reprocesar la mezcla, el ritmo y el render sale gratis a partir de él), y todo lo que no sea el texto hablado
—nivel de música, aire entre escenas, encuadres, animación— se ajusta y se re-renderiza **sin gastar un solo crédito**.

## El ranking del domingo es un TORNEO (JP, 14 nov 2026, estrena el 22 nov)
Las empresas compiten en 5 rondas (ventas, utilidad de operación, margen, ROE y PEG), con puntos 5-4-3-2-1, minigráfica
de evolución en las dos primeras y tabla final con una ganadora. El título promete un resultado; "5 empresas que estamos
vigilando" no dice nada. Plan de acción completo en `plan/torneo.md`; reglas en `/short` §1d.


---

# 6. El proyecto: estructura y reglas base

## Estructura
- `assets/brand/brand.json` — marca: colores, handle, tagline, CTA, aviso legal, voz (id de Daniel).
- `assets/fonts/` — Unbounded, Space Grotesk, Instrument Serif (licencia OFL, uso comercial libre).
- `assets/brand/logo_mask*.png` — logo de Costa Studio como máscara (se tiñe según el fondo).
- `engine/index.html` + `engine/engine.js` — motor Canvas 1080x1920 que dibuja `window.VIDEO`.
  Abrir en navegador: `engine/index.html?v=../videos/<id>/build/video.js` (vista previa en loop).
- `scripts/` — pipeline (ver docstring de cada script). Voz de IA en largos: `tts_prep.py` → vidIQ por piezas →
  `audio/voice_part1.mp3, voice_part2.mp3…` → `process_voice.py` (las une; en largos no acelera la voz) → `build_timeline.py`.
- `videos/<AAAA-MM-DD>-<TICKER>/` — un folder por video: `data.json`, `summary.md`, `storyboard.json`, `narration.txt`, `images/`,
  `audio/voice_raw.mp3` (la voz pagada: no borrar), `<TICKER>_short.mp4`, `youtube.md`. `build/` y los .wav no se versionan.

## Reglas
- **Voz de JP:** todo guion se escribe con el tono de `plan/voz-jp.md` (conversado, suyo, sin frases que suenen a IA). Léelo antes de redactar.
- No generar voz sin aprobación del guion. **Plan Boost desde el 16 nov 2026: 2,000 créditos al mes, se renuevan el 17.**
  La voz cuesta **14 créditos por cada 1,000 caracteres, redondeando hacia arriba**. Un largo de 9 min ≈ 8,800
  caracteres ≈ 126 créditos. *(Aquí decía 28 desde el 19 nov 2026 y era el doble de lo real: medido el 30 nov
  2026 contra los cargos de vidIQ —muestra de 267 caracteres = 14; toma de 4,755 = 70; toma de 4,009 = 70—.
  Esa cifra equivocada nos hizo descartar la voz de IA en largos durante semanas por un costo que no existía.)* **Antes de gastar en el guion completo, genera siempre una muestra de 10–15 s** y que JP
  la apruebe (JP, 16 nov 2026).
- **Voces en español del catálogo:** no hay ninguna mexicana. Francisco (`EK54is7sa3aPFLD9BwCC`) es la única masculina
  latinoamericana y es la más cercana a la voz de JP; Andrea es colombiana, Antonio y Carolina son de España.
- Datos siempre verificados; nunca recomendaciones de compra/venta.
- Para cambiar el estilo, editar `brand.json` / `engine.js` y probar con `videos/ejemplo-SE` (re-render sin gastar créditos:
  `build_timeline.py` → `make_audio.py` → `render.js`).

## Enrasar al frente solo protege lo que de verdad llega al frente (27 nov 2026)

Enrasé los tres hitos con la cara más adelantada de la escalera y la casa y el coche quedaron
limpios, pero el velero seguía cruzado por los escalones. No era un valor mal puesto: **el casco
llega a la cara frontal, pero el mástil y las velas son delgados y viven en el CENTRO del grupo**,
0.8 unidades más atrás. Las huellas de los escalones altos de los años siguientes llegan a esa misma
cara frontal, así que pasaban por encima de la vela.

**La regla: al enrasar un objeto, la medida que cuenta es la de la pieza MÁS ATRASADA que tiene que
verse, no la del bulto.** Un objeto macizo (una casa, un coche) se enrasa por su cara; uno con partes
delgadas en el centro (un velero, una antena, un letrero sobre un poste) se adelanta hasta que esa
parte delgada quede delante del plano que la amenaza. Y la etiqueta se va con él, a su nueva z.

---

# Calendario y publicación automática (11–17 dic 2026)

## Calendario: DOS piezas al día, 16:30 y 19:30 (JP, 11 dic 2026 — sustituye "una pieza al día")
*"Súbelo uno a las 4:30 y otro a las 7:30. Siempre, siempre, siempre."* Hora de CDMX.
- **16:30** — pieza 1. **19:30** — pieza 2. Todos los días, sin excepción.
- Sustituye el ritmo de UNA PIEZA AL DÍA del 27 nov. Lo que no cambia: **el largo y la historia 3D
  los sigue haciendo JP en persona**, y las piezas con datos del día siguen esperando el cierre.
## Las dos puertas pasan a ser UNA: la maqueta (JP, 11 dic 2026)
*"De ahora en adelante nada más enséñame las maquetas y ya te doy visto bueno, y si no, te doy
correcciones. Si quieres renderiza y súbelo ya directo."*
- Se le manda **la hoja de QA** (y el `guion.md` cuando el guion cambió).
- **Si la aprueba: se genera voz, se renderiza y se sube, sin volver a preguntar.**
- Si da correcciones, se corrigen y se le manda otra maqueta.
- Lo que **no** cambia: no se gasta un crédito de voz ni se renderiza antes de que apruebe la maqueta.
  La aprobación es sobre lo que ya vio; "haz el contenido de hoy" sigue sin ser luz verde.

### Las dos tareas diarias: apagadas el 14 dic, encendidas el 17 (17 dic 2026)

`PIEZA 1` (`trig_01MjUJ7byifqmqBMCrtV3CaW`, 7:43 CDMX → slot de 16:30) y `PIEZA 2`
(`trig_016D8kyskBTwrvNy7uedm7QT`, 15:26 CDMX → slot de 19:30) se apagaron el 14 dic con el OK de JP:
los cuatro slots del 14 y el 15 ya estaban llenos con las piezas re-renderizadas y del 15 al 16 no
había créditos para una voz.
**Lo que de verdad pasó, y es la lección:** solo se pudo apagar `PIEZA 2`. El permiso para apagar
`PIEZA 1` llegó tres días tarde, cuando apagarla ya habría matado la pieza de ese mismo día, así que
no se ejecutó. Y el 16 dic **los dos slots salieron vacíos**: el de las 16:30 por decisión de JP, y
el de las 19:30 **porque yo había apagado su tarea pensando producir la pieza a mano y esta sesión no
estaba despierta a esa hora.** Apagar la tarea que te cubre y quedarte tú de guardia solo funciona si
de verdad estás ahí. `PIEZA 2` se volvió a encender el 17 dic (próximo disparo 17 dic 15:26 CDMX).
- Apagar una tarea no borra su prompt ni su historial: `update_trigger` con `enabled: true` la
  devuelve a su horario.
- **Antes de apagar una tarea diaria, la pregunta es quién cubre ese slot**, y la respuesta no puede
  ser "yo, si sigo despierto".

### Un slot vacío es preferible a gastar (JP, 14 dic 2026)

*"Dejémoslo vacío ese día y retoma a las 7:30 con el plan ya renovado. O sea, no quiero gastar."*
Con el saldo en 1 crédito y la renovación el 16 dic a las 18:35 CDMX, JP decidió **dejar vacío el
slot del miércoles 16 a las 16:30** y retomar a las 19:30, en vez de comprar créditos.
**La regla que deja:** cuando no alcance el saldo, el slot se queda vacío y se avisa. No se compran
créditos, no se baja el listón (una pieza sin voz no sale) y no se adelanta gasto del mes siguiente.
Antes de cualquier llamada que cueste, `vidiq_balance`, que es gratis.

### El silencio de JP ya NO detiene una publicación (JP, 13 dic 2026)

*"Si no te contesto porque estoy ocupado, tú sube el video. Si llega la hora de la publicación
y no te he contestado acerca de comentarios, súbelo directo a YouTube."*

La puerta de la maqueta sigue existiendo, pero **dejó de ser un bloqueo**: ahora bloquea una
corrección suya, no su silencio. Y como `publishAt` deja cambiar el video hasta el minuto
anterior, no hay que elegir entre esperarlo y llegar a la hora:
1. En cuanto la pieza pasa `script_check.py` y `ritmo_check.py --real`, se le manda la maqueta
   **y se programa** para su hora (16:30 o 19:30), diciéndole las dos cosas en el mismo mensaje.
2. **Si contesta con correcciones antes de esa hora:** se corrigen y se reemplaza el video
   programado (`vidiq_social_post_draft_update` con `replaceScheduled: true`, luego
   `vidiq_social_post_publish`). Comprobado el 11 dic 2026: funciona, y el video viejo se queda
   privado y sin hora.
3. **Si no contesta:** sale a su hora. Eso es lo que pidió, no un descuido.
4. **Si dice que no lo suba:** se cancela y se queda privado.
Lo que el silencio NO autoriza: saltarse las reglas duras. Una pieza que no pasa el mínimo de
7 s por escena, el visual en todas o el barrido del MP4 sin encimados **no se programa**; ahí se
le avisa que ese slot se queda vacío y por qué. El permiso es para no esperarlo, no para bajar
el listón.
## Subir a YouTube: la ruta y la hora las pone `publishAt` (11 dic 2026)

`vidiq_video_upload` **no publica**: solo mete el MP4 en la biblioteca de vidIQ y devuelve un
`uploadId`. Publicar en YouTube son tres llamadas más, y la última es la que cobra la decisión:
1. `vidiq_video_upload` con `localFile` → corre el comando `sh -c` que devuelve (sube por partes y
   se puede reanudar) → vuelve a llamarlo con el `uploadId` hasta que diga `ready`.
2. `vidiq_social_post_draft_create` — `platform: "YOUTUBE"`, `platformAccountId:
   "UCw4ju50RUNzmswmU08RYOtQ"`, `privacyStatus: "public"`, `categoryId: 22`, el título en `title`,
   la descripción en `text`.
3. `vidiq_social_post_publish` con el `postId` **y la `revision`**, y después
   `vidiq_social_post_status` hasta que la publicación quede `completed`: publicar corre en segundo
   plano y devuelve `submitted`, no la liga. La liga sale en `postUrl`.
**Lo que esto desbloquea, y es lo que hace posible el calendario de 16:30 y 19:30:** el borrador
acepta `publishAt` (ISO 8601 con zona, p. ej. `2026-12-12T16:30:00-06:00`). YouTube guarda el video
privado y lo hace público a esa hora. O sea que **la hora de publicación no depende de que la sesión
esté despierta a esa hora**: la pieza se produce cuando se puede y se programa para su hora. No hay
que amarrar las tareas programadas al minuto de publicación.
Ojo: `unlisted` no se puede programar, y sin `publishAt` el video sale de inmediato.
## Reemplazar un video YA programado cuando vidIQ no puede (14 dic 2026)

La receta del 11 dic (`vidiq_social_post_draft_update` con `replaceScheduled: true`) **falla cuando
la publicación ya está `completed`**, que es como queda todo lo que se programa con `publishAt`: el
video ya está en YouTube, privado y con hora. vidIQ contesta
`temporarilyUnavailable · "YouTube kept its video's publish time"` y no guarda nada.
Lo que sí funciona, y son dos pasos:
1. **`vidiq_update_video` con `privacyStatus: "unlisted"`** sobre el video viejo. YouTube no admite
   hora de publicación en un video no listado, así que la programación se cancela sola. (Poner
   `private` NO la cancela: un video programado ya es privado con hora.) **Cuesta 5 créditos.**
2. Post nuevo de cero (`vidiq_social_post_draft_create` + `publish`) con el MP4 nuevo, el mismo
   título, la misma descripción y el mismo `publishAt`.
El video viejo se queda no listado, sin hora, accesible solo por liga. **Y el nuevo no hereda las
etiquetas**: `draft_create` solo pone las que se le manden en `tags`.
## Las herramientas de video de vidIQ cuestan DECENAS de créditos por llamada (14 dic 2026)

El 14 dic a mediodía el saldo pasó de ~200 a **1 crédito**, y no fue nuestra tubería: entre las
00:05 y las 08:49 CDMX se cargaron `vidiq_compose` tres veces (47 cada una), `vidiq_audio_generate`
(25) y un `vidiq_voiceover_generate` de 42 — **208 créditos** —, y nada de eso llegó a YouTube. Son
las herramientas que arman el video dentro de vidIQ, no las que usa este proyecto. **De dónde
salieron no se puede saber desde aquí**: los horarios no coinciden con ningún disparo de las tareas
programadas, así que no se les echa la culpa a ellas (yo lo hice y me tuve que corregir).
- **Este canal NO las usa.** El video lo arma `scripts/render.js` con el motor propio, la música sale
  de `make_audio.py` y lo único que se le compra a vidIQ es la voz: **14 créditos por cada 1,000
  caracteres**. Una pieza entera cuesta 14.
- Si una sesión sin el contexto del repo intenta producir un short con `vidiq_compose`, gasta en una
  pieza lo que aquí cuesta **ocho**. Las tareas programadas que disparan sesiones nuevas tienen que
  apuntar al repo y a la skill, no a las herramientas de vidIQ.
- Antes de cualquier llamada que no sea la voz, `vidiq_balance` (gratis) y decirle el costo a JP.

## La rama del proyecto es `costa-studio-finance`, y `main` es su espejo (corregido el 17 dic 2026)

El 11 dic anoté aquí que la rama `costa-studio-finance` **no existía** y que el proyecto vivía en
`main`. Ya no es cierto —si es que lo fue—: hoy `costa-studio-finance` y `main` apuntan al mismo
commit, así que la regla de siempre vuelve a valer tal cual está escrita en `CLAUDE.md`: se trabaja
en `costa-studio-finance` y a `main` solo se le empuja el espejo.
Lo que sí sigue en pie de aquella nota, porque se comprobó: **una tarea programada que empieza con
`git checkout <rama>` no avisa si falla**. Su `last_run: SUCCEEDED` solo dice que el disparo se
entregó, no que el trabajo saliera. Y **el prompt de una tarea solo se puede editar desde la
conversación en la que esa tarea publica**; desde otra sesión `update_trigger` acepta el nombre, el
horario y el encendido, pero rechaza el prompt.
