# finance-videos — Costa Studio Finance (división de finanzas de Costa Studio)

Costa Studio es una agencia de influencer marketing; **Costa Studio Finance** es su canal de finanzas, aparte pero con la misma
marca. Firma en pantalla: logo + "FINANCE". Reglas de separación y sinergias: `plan/PLAN.md` §0. Nunca analizar una empresa que
sea cliente de la agencia sin declararlo.

**Videos largos (16:9, 6–7 min):** skill **`/largo`** (`../.claude/skills/largo/SKILL.md`), motor `engine/long.js`, carpetas
`largos/<domingo AAAA-MM-DD>/`. Plan, calendario y metas en `plan/`. Costo cero: sin vidIQ; JP pone su voz (modo sin voz por defecto).

**Historias 3D (verticales, 75–90 s, miércoles y sábados 12:00):** skill **`/historia`** (`../.claude/skills/historia/SKILL.md`), motor `engine3d/`
(Three.js: `lib.js` + `cine.js` con luz de cine y actores articulados), carpetas `videos/<sábado>-<SLUG>-historia/` con `story.js`.
Flujo CON voz de IA (el de ahora): `story.js` → `render3d.js --qa` + cuadros `--at` → **capturas a JP y su OK** → voz en UNA toma →
`process_voice.py` → `scripts/voz3d.py --aire 0.7` → `make_audio.py` (partitura al 60% de la voz) → `render3d.js`.
Sin voz de IA (JP graba encima): igual pero con `scripts/pace3d.py` en lugar de la voz y `voz3d.py`.
Ideas en `plan/banco-historias.md`. Aquí NO van fotos: todo es maqueta 3D propia, sin logotipos reales.

**JP en 3D (anfitrión del canal; aprobado el 11 nov 2026, obligatorio):** el personaje 3D de JP sale como recorte con fondo transparente,
chico (≈1/8 de la pantalla), encima de la escena y reaccionando a ella; el protagonista es el tema (foto a toda la pantalla con
`"bg_full": true`), no JP. Shorts: SOLO en el gancho y el cierre. Largos: inicio, 3–5 puntos intermedios y cierre. Publicaciones: primera y
última imagen. Personas famosas: su propio muñeco (`"who"`). Sin párpados en ningún personaje. `"host": {"act", "mood", "pos"}` en la escena;
`node engine3d/render_host.js <carpeta>` después de `build_timeline.py`. Detalle: `/short` §2c.

**Qué hace cada formato (plan del 11 nov 2026, `plan/PLAN.md` §2b):** publicaciones = lo de hoy (skill `/publicacion`, lun/mié/vie);
shorts = contexto que dura meses (sin "hoy"; `/short` §1c); historia 3D = alcance y marca; largos = horas de reproducción y búsqueda.

**Imágenes reales en TODOS los videos** (shorts y largos): logos, sucursales, productos, sedes, personas. `scripts/fetch_images.py`
(Openverse / Wikimedia Commons / simple-icons / salas de prensa; solo licencias libres; nunca IA de marcas o personas reales) →
`videos|largos/<id>/images/` + `images/credits.json`. En el storyboard: escena `photo`, `bg_image`, `company.logo`, `news.image`.
`build_timeline.py` las incrusta; el motor pone el pie de foto. Detalle en `/short` §2b. **Calidad (JP, 11 nov 2026):** solo fotos nítidas (≥ 1600 px), limpias, con el sujeto solo y sin ruido de fondo; nada de fotos de calle cargadas.

**Ritmo: UNA PIEZA AL DÍA (JP, 27 nov 2026 — sustituye las 9 por semana del 20 nov):**
*"Mis créditos de Claude no alcanzan para tanto, hay que priorizar. Con que sea uno de cada cosa cada día, es más
que suficiente."* El recurso escaso ya no son los créditos de vidIQ: es el **tiempo de sesión de Claude**. Siete
piezas, una por día, y **solo dos caras por semana**.

| Día | Qué | Costo |
|---|---|---|
| Lunes 19:00 | 🏆 **Ranking** — cómo arranca la semana | medio |
| Martes ≈17:00 | 📌 Publicación del día | ligero |
| Miércoles 19:00 | **Análisis + Potencial** | medio |
| **Jueves 12:00** | 🎬 **Historia 3D puente** — anuncia el largo del domingo | **caro** |
| Viernes 19:00 | 🏆 **Ranking** — cómo cierra la semana | medio |
| Sábado ≈17:00 | 📌 Publicación — el dato de la semana (**la primera que se cae** si no alcanza) | ligero |
| **Domingo 10:00** | **Largo** (16:9, 6–7 min) | **el más caro** |

La historia 3D **se queda en jueves** a propósito: su trabajo es anunciar el largo del domingo y a cinco días se
enfría. Lo que se perdió del ritmo viejo: la segunda historia 3D (la del martes, tema libre) y los shorts reactivos.

Qué cambió y por qué (JP, 19 nov 2026): las historias pasan a **martes y jueves** porque son el formato con más alcance y
sirven de calentamiento; **la del jueves es la puente** y lleva una escena con un pizarrón que anuncia el largo del domingo
("ESTE DOMINGO 10:00" + el título). El **short de contexto se va al viernes**, que es cuando ya cerró la semana y el
contexto está completo, y **Análisis + Potencial al sábado**. Antes eran: historias miércoles y sábado, shorts de contexto
martes y jueves, A+P el viernes.
**La regla que nace de esto:** si la historia del jueves promete el largo en pantalla, ese largo deja de ser negociable.
Por eso el borrador del largo empieza el lunes anterior (ver "Regla del borrador anticipado").
Los videos con datos del día se hacen DESPUÉS del cierre de la bolsa (ver "Regla del cierre"). Música: partitura de órgano y piano en las
historias; cama cálida en shorts y largos.

**Antes de construir cualquier pieza (JP, 27 nov 2026):** el `guion.md` con el formato de
[`plan/guion-de-rodaje.md`](plan/guion-de-rodaje.md) va **primero** y necesita el OK de JP; y antes de
renderizar se corre el **CHECKLIST ANTES DE RENDERIZAR** de
[`plan/anatomia-formatos.md`](plan/anatomia-formatos.md) § "Limpieza visual y eficiencia", que reúne las
reglas de capas, bandas, data labels, estado, audio, verificación y eficiencia para los cuatro formatos.
La historia del interés compuesto costó el **32% de los créditos de una semana** en **seis renders** por
saltarse justo eso.

Para crear un short, sigue la skill **`/short`** (`../.claude/skills/short/SKILL.md`). Resumen del flujo:
`setup.sh` → `market_close.py` (¿ya cerró?) → `fetch_data.py` → storyboard.json → `script_check.py` → **OK del usuario** → voz (vidIQ) →
`process_voice.py` → `build_timeline.py` → `engine3d/render_host.js` (JP en 3D) → `render.js --qa` (revisar) → `make_audio.py` → `render.js` → youtube.md → commit.

**Rama y tareas:** todo el proyecto vive en la rama `costa-studio-finance` de `jparmendariz33/Maven` (Costa Studio, la agencia, es otra
empresa: no mezclar nombres). Las instrucciones de las tareas programadas están en `plan/tareas.md`. Un solo MP4 por pieza en GitHub
(sin renders de prueba ni versiones alternas: el repo crece con cada video).

---

## Cómo está ordenado esto

Las reglas nacen de correcciones de JP y hasta el 20 nov 2026 estaban en orden cronológico, que no sirve para
buscar. Ahora van en **seis bloques**, cada regla con su fecha intacta. Si añades una, va al bloque que le toca,
no al final.

- **Bloque 1 — El gancho y el guion — qué se dice y en qué orden**
- **Bloque 2 — Datos, fuentes y límites editoriales**
- **Bloque 3 — Imagen: maquetación, 3D y miniatura**
- **Bloque 4 — Audio: voz, aire y música**
- **Bloque 5 — Producción: calendario, aprobaciones y créditos**
- **Bloque 6 — El proyecto: estructura y reglas base**


---

# 1. El gancho y el guion — qué se dice y en qué orden

## Regla del gancho (JP, 20 nov 2026 — la más importante del canal)
"Creo que la primera parte es muy buena, pero no engancha. Hay que enganchar en 3 o 5 segundos."
**No es opinión: está medido.** En la historia de Steve Jobs solo el **27.84%** se quedó a mirar —7 de cada 10
deslizaron— pero quien se quedaba veía el **51.76%**. El contenido no era el problema; el primer segundo sí.
Un video que nadie ve no sirve por bien hecho que esté, así que el gancho se trabaja **antes** que el resto del guion.
- **Shorts e historias 3D: 3 segundos, y el gancho son TRES CAPAS juntas** (JP, 20 nov 2026):
  1. **La narración.** La primera frase hablada ES el gancho: sin entrada, sin respiración previa, la voz arranca
     antes de 0.1 s. La cifra o la contradicción cae en las primeras 8 palabras.
  2. **El texto en pantalla**, desde el cuadro 1, que se basta solo porque mucha gente ve en silencio — lo cual no
     quiere decir que el video vaya mudo.
  3. **La música**, con cuerpo desde el cuadro 1. Hasta el 20 nov entraba al 15% de su máximo y crecía: el gancho
     era la parte con menos música del video. Ahora `music3d.py` entra al 36% y se asienta.
  Y el contenido: una cifra que choque, una contradicción, algo que el espectador ya conoce. Nunca una presentación
  ("hoy vamos a hablar de…") ni un contexto previo.
- **Largos: hasta 15 s**, pero la promesa concreta va en los primeros 5.
- **Publicaciones:** el gancho es el título de la primera lámina. Mismo filtro.
- **El filtro, antes de escribir nada más:** si la primera frase se puede cambiar por la de otro video del canal sin que
  se note, no es un gancho. Y si hay que esperar a la segunda frase para entender por qué importa, tampoco.
- Lo que SÍ engancha, por orden de lo que ha funcionado: una contradicción ("reportó récord y la acción cayó"), una
  cifra con escala ("perdió 104 mil millones y casi no perdió dinero"), un resultado prometido ("gana Alphabet, 25 de 30").
- Sigue vigente que el gancho **identifica a la empresa** (logo o foto): enganchar y decir de quién hablas no compiten.

## El gancho se investiga antes de escribirlo (JP, 20 nov 2026)
JP tumbó mi gancho del short de Anthropic —"perdió 104 mil millones y casi no perdió dinero"— por dos razones: repite
"perdió" dos veces y, sobre todo, **no estaba construido sobre la noticia**. Yo lo saqué de los datos del prospecto
sin haber leído un solo titular. Al buscarlos, el titular que dominó en todo el mundo era otro y yo ni lo tenía:
**fue la salida a bolsa más grande de la historia**, 81.3 mil millones, y le quitó el récord a SpaceX.

**La regla: antes de escribir la primera frase de cualquier pieza sobre una noticia, se buscan los titulares reales.**
No para copiarlos: para saber qué ya oyó el espectador y qué no.
1. **Busca en español y en inglés** (los titulares mexicanos y los gringos no destacan lo mismo; El Financiero y CNN
   en Español importan más para nuestro público que CNBC).
2. **Apunta qué dijeron TODOS.** Ese es el hecho que el espectador reconoce, y es con lo que se abre: si no reconoce
   la historia en los primeros 3 segundos, no sabe de qué le hablas y desliza.
3. **Apunta qué dijo CASI NADIE.** Ese es el cuerpo del video y la razón para quedarse. Es nuestra ventaja: no
   competimos por dar la noticia primero, competimos por darla completa.
4. **La fórmula del gancho: lo que ya oyeron + el giro que no.** "Le quitó el récord a SpaceX" (lo oyeron) "y cerró
   ganando la mitad de lo que abrió" (no lo oyeron). El cuerpo entra después con lo que nadie contó.
5. **Las cifras en las que los medios NO coinciden son una alerta roja**, no un dato. En Anthropic el valor de
   mercado iba de 1.5 a 2 billones según quién lo contara, y el monto levantado era 81.3 o 107.3 mil millones según
   si se cuenta una colocación privada. Esas se verifican con fuente primaria o se omiten (regla del número que no se
   puede verificar). Las que sí coinciden en todos lados y además cuadran con el documento original son las seguras.
6. **Mejor si el gancho engancha con algo del canal.** SpaceX es nuestro video con más retención (86.5% se quedó a
   mirar): abrir con "le quitó el récord a SpaceX" le habla a gente que ya vio eso.
Esto **no** cambia la jerarquía de fuentes: los titulares sirven para elegir el ángulo, los números siguen saliendo de
la fuente primaria. Un titular es una pista de qué contar, nunca la fuente de una cifra.

## El gancho identifica a la empresa (JP, 14 nov 2026)
La primera escena lleva **siempre** el logo (`"logo"` en el `hook`, arriba a la derecha, con tarjeta blanca si no
contrasta) o la foto del tema a toda pantalla, o las dos. Un gancho sin marca no dice de quién habla. Detalle en `/short` §0.

## Regla del rótulo (JP, 14 nov 2026)
**Todo lo que dice la voz se ve en pantalla, y ningún número va sin decir qué es.** "Brasil · 120 M" no significa nada: va
"Brasil · 120 M de clientes". "¿Está cara?" sin nombrar la acción es ambiguo: va "La acción se paga a 16 veces las ganancias".
Distingue siempre **utilidad de operación** de **utilidad neta**. Detalle y checklist en `/short` §0.

## Regla de que se entienda sin saber nada (JP, 19 nov 2026)
"Este tipo de videos deben ser súper digeribles para cualquier público, incluso los que no sepan de finanzas, de
economía, de cualquier edad." El filtro: **si la frase le pide al espectador que deduzca algo, está mal.** Las que
cayeron en la historia de Kahneman y por qué:
- "decides con **una calculadora en la cabeza**" → metáfora que hay que descifrar. Quedó: "todos hacemos **cuentas
  mentales** y elegimos lo que más nos conviene".
- "tu peor enemigo no está en la pantalla, **está de este lado**" → "de este lado" es espacial y abstracto. Quedó:
  "**no es el mercado. Eres tú**".
- "el Nobel **no se entrega póstumo**" → palabra culta. Quedó: "**no se le da a quien ya murió**".
- "lanzar una moneda por 200" → quedó "**un volado: 200 o nada**", que además calca lo que dicen las cartas en pantalla.
Y el remate: **la imagen tiene que decir lo mismo que la frase, al mismo tiempo.** "Eres tú" no se entendía con un
espejo (el reflejo se leía como otra persona detrás); se entiende con un teléfono que muestra el portafolio y una
cámara que se mueve de la pantalla a su cara. Si hace falta explicar la escena, la escena está mal.

## Las historias cierran con una PREGUNTA (convención de la casa, 19 nov 2026)
Lo tenía la historia de Steve Jobs ("¿Genio irrepetible… o una empresa capaz de reinventarse?") y a la de Kahneman se
me olvidó: terminaba con una afirmación y se acababa. La escena de cierre es propia y lleva **la pregunta centrada en
serif itálica, la línea "Desde la costa, todo se ve con claridad." y el aviso legal**. Si la historia es el puente a un
largo, va **antes** una escena de aviso (pizarrón "ESTE DOMINGO 10:00" + el título) y la pregunta cierra al final.

## Regla del cierre de un ranking (JP, 15 nov 2026)
La última frase es **un principio general, nunca un veredicto sobre una acción**. "El crecimiento es una métrica, no una
tesis" sirve; "Mercado Libre no es buena inversión" o "no es buen momento para entrar" son recomendación y están
prohibidas. La buena señal: la frase sigue siendo cierta en el torneo del domingo siguiente, con otras empresas.
Tampoco frases tajantes de más ("crecer rápido no es ser un buen negocio" se descartó por injusta con quien lidera
en ventas y en PEG).

## Regla de los números (descubierta en nov 2026 — aplica a TODO: shorts, largos, voz propia o de IA)
Un número mide pocos caracteres pero tarda mucho en decirse: "45" son 2 caracteres y se dice "cuarenta y cinco";
"1950" → "mil novecientos cincuenta" (8 sílabas); "46%" → "cuarenta y seis por ciento"; "$45,765" → 20 sílabas.
- **Tiempos (teleprompter sin voz):** `scripts/no_voice.py` convierte cada número, %, $ y monto a palabras (`spoken()`) y mide
  por SÍLABAS habladas, no por letras, a ~120 palabras/min. Nunca calcules tiempos por caracteres.
- **Voz de IA:** `scripts/tts_prep.py` escribe los números como se pronuncian (y siglas: S&P 500, CNBV, Nasdaq, JP) antes de
  enviarlos, para que la voz no lea "10,000" como "diez coma cero", y calcula el costo real en créditos.
- **Guiones:** en `say` escribe números con dígitos (se ven bien en subtítulos y alinean con whisper); las herramientas hacen la
  conversión. Si un tramo tiene muchas cifras seguidas, divídelo en más pantallas: se dice más lento de lo que parece.

## Regla de la voz humana con IA (JP, 17 nov 2026 — las dos correcciones del mismo día)
JP corrigió dos veces el mismo short y las dos juntas dan la regla:

1. **"Suena muy robotizado."** Cierto, pero el problema casi nunca es la voz: es que el guion esté escrito para leerse.
2. **"Demasiadas muletillas, se ve demasiado informal."** Al reescribirlo con "a ver", "o sea", "¿sabes?", "¡súper bien!"
   quedó peor: informal y falso.

**La conclusión: `plan/voz-jp.md` describe cómo habla JP cuando LÉE ÉL.** Sus muletillas suenan naturales porque son
suyas y las dice con su propio ritmo. Puestas en una voz de IA suenan actuadas. **Con narración de IA se mantiene el
registro escrito de siempre —limpio, profesional, una idea por frase— y lo humano se consigue con la PROSODIA, no con
palabras de relleno.**

Qué sí mueve la entonación de la voz, y dónde ponerlo:
- **`…` para respirar**, 2 o 3 veces en un short, justo antes del dato que importa. No en cada línea.
- **Frases de largo desigual.** Una corta de golpe, luego una larga que explica. El monótono viene de frases iguales.
- **Signos de interrogación reales** (una pregunta genuina, no retórica en cadena): suben el tono al final.
- **Alargar una vocal, una sola vez por video** y solo si la palabra lo pide (`muchíiisimo`). Dos veces ya es caricatura.
- **Comas donde de verdad se pausa al hablar**, aunque la gramática no las pida.

Qué NO se usa con voz de IA: "a ver", "o sea", "pues", "¿sabes?", "¿no?", "¡súper!", exclamaciones de entusiasmo.
Esas se quedan para cuando grabe JP.

## NINGUNA escena baja de 7 segundos (JP, 11 dic 2026 — regla dura)

*"Cada escena a fuerzas debe durar al menos 7 segundos. Cambias muy rápido de escena y es muy
difícil seguirte la pista visualmente. No me podía ni detener a ver las escenas de qué eran."*

Medido en el short del 11 dic: **7 de 9 escenas bajaban de 7 s**, la más corta era de **3.5 s** y el
promedio **5.3 s**. El video entero iba a **174 palabras/min**, con escenas sueltas a **239**.

- **Mínimo 7 segundos por escena, sin excepción.** A 150 palabras/min eso son **~18 palabras
  habladas**: una frase entera con su respiración. Una escena con menos de 18 palabras no es una
  escena, es un parpadeo: fúndela con la de al lado.
- **Máximo 190 palabras/min dentro de una escena** (subió de 165 el mismo 11 dic 2026: ver
  abajo). La voz **nunca** se frena con `atempo` para cumplir un número.
- Lo revisa `python3 scripts/ritmo_check.py videos/<id>`, y `script_check.py` ya lo corre solo:
  **no deja generar voz** si una escena baja de 7 s, va a más de 165 pal/min o no tiene visual.
- **Una escena larga sigue sin ser mala por larga** (regla del 29 nov): lo que la mata es que no pase
  nada dentro. 7 s con la columna creciendo retienen mejor que dos cortes a láminas fijas.

**Esto corrige lo que yo había concluido el 20 nov 2026.** Aquel día medí tres shorts de referencia
que le gustaron a JP (190, 177 y 197 palabras/min), deduje que nuestras 145 se quedaban cortas y
aceleré. La conclusión estaba mal, y el error fue comparar peras con manzanas: **esos shorts van
rápido de voz pero cortan poquísimo** — la imagen se queda quieta mientras la voz corre. El nuestro
corría la voz *y* cortaba nueve veces. Lo que agota no son las palabras por minuto: es
**palabras por minuto × cortes de escena**. Queda zanjada la nota de "pendiente de calibrar con el
oído de JP": ya lo oyó, y la respuesta fue más despacio.

## Lo que cansa son los CORTES, no las palabras por minuto (JP, 11 dic 2026)

JP corrigió en las dos direcciones el mismo día, y las dos juntas son la regla:
1. *"Va sumamente rápido, demasiada información en tan poco tiempo"* — con escenas de 3.5 s.
2. Bajé la voz a 143 palabras/min alentándola con `atempo 0.84`: *"ahora va demasiado lento,
   incluyendo la voz"*.

**El error fue mío, no del guion: traté un ritmo hablado como si fuera la regla.** La regla que
JP dio es el **mínimo de 7 segundos por escena**; las 150 palabras/min me las inventé yo para
cumplirla, y la forma de cumplirlas —frenar a Francisco un 16%— suena a grabación trabada.
- **El espacio lo dan los cortes, no el narrador.** Voz a su velocidad natural (`--wpm 200`,
  o sea tempo ≈ 1.0) y el aire va **entre escenas** (`voz3d.py --aire 1.5`).
- El tope por escena sube a **190 palabras/min**, que es donde van los tres shorts de referencia
  que le gustan (190, 177 y 197) — y van así porque **cortan poquísimo**. Con escenas de 7 s o
  más, 190 se sigue sin esfuerzo.
- Medido en la versión buena: **70 s, 166 palabras/min, 8 escenas de 7.2 a 10.5 s.**

## El ritmo se fija con la voz REAL, no con el estimado (11 dic 2026)

El short v2 pasó `ritmo_check.py` sobre el storyboard a 150 palabras/min y, con la voz ya
pagada, salió a **200**: ninguna escena cumplía la regla de JP. El estimado de 150 es una
suposición; **Francisco lee a ~200 palabras/min de fábrica**, y eso no lo arregla el guion.
- `process_voice.py --wpm 150` deja de apuntar a una duración y apunta a un **ritmo hablado**:
  calcula el tempo que hace falta (puede ser menor que 1, o sea alentar la voz).
- Alentar sola la voz pide `atempo 0.79`, que suena a grabación frenada. El reparto bueno es
  **tempo ~0.84 más aire en los cortes**: `--wpm 170` y luego `voz3d.py <carpeta> --aire 1.6`.
- `voz3d.py` ya no es solo de historias 3D: sin `story.js` lee los `say` del storyboard y mete
  el silencio **en el corte de escena**, no donde la voz respiró, que es la diferencia entre
  escenas parejas y tres escenas atropelladas. Reescribe `whisper.json` con los tiempos corridos
  porque `build_timeline.py` los usa.
- **Y el orden importa:** `ritmo_check.py --real` después de `build_timeline.py`. El visto bueno
  sobre el storyboard no vale; el que cuenta es el de la voz que va a salir en el video.

## Regla del reloj con voz de IA (16 nov 2026)
La voz de IA lee a ~150 palabras/min; `no_voice.py` presupuesta 120 para la voz de JP. **El mismo guion sale ~25% más
corto con IA**: el largo de Apple pasó de 6:52 (teleprompter) a 5:21 (Francisco). Si un largo tiene que durar 6–7 min
con voz de IA, el guion necesita ~25% más contenido. Y nunca escribas la duración dentro del guion ("en 10 minutos"):
cambia con cada recorte y con la voz, y hay que regenerar audio para corregirla (ya pasó dos veces).

---

# 2. Datos, fuentes y límites editoriales

## Regla del cierre (pedida por JP, 9 nov 2026 — aplica a TODO video que lleve datos de mercado)
**Ningún video con precios, porcentajes del día o valor de mercado se termina ni se entrega antes del cierre de la sesión ordinaria
de Wall Street** (16:00 de Nueva York = 15:00 CDMX en invierno y 14:00 CDMX durante el horario de verano de EE.UU.; la BMV cierra a
la misma hora). Los datos son SIEMPRE los de cierre, lo más actualizados posible. JP publica a las 19:00, así que hay margen.
- Antes de escribir una cifra: `python3 scripts/market_close.py` (CERRADO = usa los datos; ABIERTO = todavía no; SIN SESIÓN = fin de
  semana o festivo: usa el último cierre y nombra ese día). `--wait` espera solo hasta 12 min después del cierre.
- **Si JP da una idea durante el día** ("hoy haz el de Nvidia"): se adelanta todo lo que no depende del cierre (investigación,
  fuentes, imágenes, guion con las cifras pendientes) y, al cerrar la bolsa, se bajan los datos finales, se ajusta el guion si el
  movimiento cambió (si ya no es cierto, se reescribe), se renderiza y **se entrega UNA sola vez, ya final**. Nada de versiones
  preliminares con datos intradía, salvo que JP las pida. En una sesión de chat: avísale que llega después del cierre y prográmalo
  (`send_later` a las 16:20 de Nueva York, o `market_close.py --wait` en segundo plano).
- Las tareas automáticas con datos del día corren a las **16:25 de Nueva York** (15:25 o 14:25 CDMX) y el video llega ~30 min después.
- No dependen del cierre: el largo (atemporal), su short derivado del miércoles y los shorts de sábado y domingo (no hay mercado: usan
  el cierre del viernes).

## Un número que no se puede verificar no se publica (20 nov 2026)
En el debut de Anthropic las fuentes daban valor de mercado entre 1.3 y 2 billones, el prospecto no publicaba cifra
final y las acciones en circulación que sí reportaba excluían opciones y RSUs. **Se omitió el dato.** Calcularlo
habría sido inventar precisión. Mejor una publicación sin la cifra más vistosa que una con un número que no aguanta.

## Noticias: fuente primaria + al menos tres fuentes del día (JP, 20 nov 2026)
Para una pieza sobre algo que pasó hoy: la **fuente primaria** (SEC, reporte de la empresa, la bolsa) manda, y encima
se confirma con **al menos dos fuentes independientes del mismo día**. En la publicación de Anthropic: prospecto
424(b)(4) ante la SEC + cierre de Yahoo Finance + cobertura de CNBC y CNN, todo del 19 de noviembre. Las tres se citan.
**Y antes de escribir: comprueba la fecha en hora de México, no la del contenedor**, que corre en UTC. Por eso dije
"ayer" de algo que había pasado ese mismo día.

## Un cierre bajado a los 30 minutos TODAVÍA se revisa (1 dic 2026)

La publicación del 30 de noviembre salió con datos bajados 28 minutos después del cierre. Al día
siguiente, los mismos campos de Yahoo habían cambiado:

| Dato | Lo que publicamos | Lo revisado | Efecto |
|---|---|---|---|
| IPC, cierre del 30 nov | 71,934.77 | **71,948.00** | noviembre pasó de 3.09% a **3.11%** |
| USD/MXN, cierre del 30 nov | 19.68 | **19.64** | noviembre pasó de 4.41% a ~4.19% |

El 3.11% lo confirmó después, por su cuenta, la cobertura de cierre de elceo. O sea: **publicamos
3.09% y el número bueno era 3.11%.** La conclusión del video no cambiaba, pero la cifra del titular sí.
- **La ventana de 16:25 de Nueva York sirve para producir, no para dar por definitivo un cierre.**
  Si la cifra va en el titular, vuelve a bajarla justo antes de entregar y compárala.
- **El tipo de cambio es el peor de todos:** el mercado de divisas no tiene un cierre único, así que
  la barra diaria de Yahoo depende de a qué hora se muestreó. Para el peso, la fuente es el **FIX de
  Banxico**, que es la referencia oficial y no se mueve después. Yahoo solo para índices y acciones.
- Y cuando una cobertura independiente dé una cifra distinta de la nuestra, **gana la cobertura hasta
  que la fuente primaria diga otra cosa**: es la señal de que bajamos el dato demasiado pronto.

## Un número que ilustra se marca "ilustrativo" en pantalla (20 nov 2026)
Del short de @DesarmadoYoutube que trajo JP: el velocímetro que sube a 150 lleva pegado, chiquito, **`km/h ·
ilustrativo`**. No es el dato de un coche real y lo dicen ellos mismos, sin que nadie se los pida.
Nos hacía falta. Nuestra regla era "todo número lleva fuente", y tapaba un hueco: **un número que no es un dato sino
una simulación no tiene fuente que citar, y aun así lo vamos a poner en pantalla.** Pasa en cuanto hagamos la
historia del interés compuesto: "$1,000 al 10% anual" no es un dato de nada, es un supuesto que elegimos nosotros.
- Todo número **proyectado, simulado o de ejemplo** lleva la palabra **`ilustrativo`** pegada a la cifra, en chico,
  en la misma ficha. No en la descripción: en pantalla.
- Si el supuesto se puede nombrar en una palabra, se nombra: `supone 10% anual · ilustrativo`.
- Un número **real** nunca lleva la marca: ahí va la fuente. La marca distingue las dos cosas, y si se pone en todo
  deja de distinguir nada.
- Esto **no** convierte una proyección en algo publicable por sí solo: sigue prohibido proyectar el precio de una
  acción. Es para aritmética neutra (interés compuesto, inflación, una comisión), no para pronósticos.

## Una publicación nunca dice "hoy" ni "ayer" (20 nov 2026)
JP no alcanzó a subir la publicación de Nvidia el día que se hizo, y al día siguiente "hoy bajó 2.89%" y "lo que
reportó ayer" ya eran falsas. **En publicaciones y en sus textos las fechas van explícitas** ("el martes", "el
miércoles 18", "en lo que va del año"), para que sigan siendo ciertas el día que se suban. En los shorts de contexto
ya estaba prohibido por otra razón (que no envejezcan); aquí es por exactitud.

## Conflicto de interés: se declara aunque nadie pregunte (20 nov 2026)
La publicación del debut de Anthropic la redactó Claude, que es un producto de Anthropic. Se le dijo a JP antes de
escribir una línea y quedó anotado en `summary.md` y en `publicacion.md`. La regla del canal ya exige declarar las
empresas que son clientes de la agencia; esto es lo mismo por el otro lado: **cualquier relación entre quien escribe
y la empresa analizada se dice, y la decisión de publicarla o no es de JP.**

---

# 3. Imagen: maquetación, 3D y miniatura

## Regla de la maquetación (13 nov 2026, tras el defecto que encontró JP en el short de Nubank)
El motor tiene que aguantar cualquier largo de texto: **nunca** se arregla un encimado acortando el guion.
- `fitLines(txt, f, w, size, maxW, maxLines, min)` achica hasta que quepa. `wrap(...).slice(0, n)` tira palabras en
  silencio (así se perdieron "pagan" e "impuestos" en las etiquetas de una cascada): prohibido.
- Nada se dibuja en una Y fija si arriba hay texto de largo variable: cada bloque cuelga de donde terminó el anterior.
- Antes de entregar, barrido del MP4 completo (un cuadro cada 3 s en contacto), no solo `qa.jpg`. Receta en `/short` §4.

## Los rótulos se ajustan solos (20 nov 2026)
Ni el título ni el subtítulo de `head()` se arreglan acortando el texto (regla de la maquetación). A 78 px caben ~18
caracteres por línea en los 900 px útiles: si una línea se pasa, **todo el bloque se achica** (mínimo 54). El subtítulo
hace lo mismo a partir de ~46 caracteres. Y el degradado (`scrim`) tiene que llegar ~60 px más abajo que la última
línea: si no, el subtítulo cae sobre la escena y, con un fondo oscuro detrás, desaparece.

## Regla de los logos (JP, 15 nov 2026)
- **Siempre el logo oficial de la empresa**, bajado de su propia sala de prensa o sitio (gstatic para Google, newsroom de
  Spotify, el sitio de cada mexicana). El catálogo de iconos monocromo solo como último recurso: da la "G" en vez de la
  palabra Google y pierde el color de marca. Crédito en `images/credits.json`.
- **Nada de tarjeta blanca** salvo que el logo sea casi invisible sobre el fondo (umbral de contraste 1.22). Una tarjeta
  blanca se lee como "PNG mal recortado".
- **Varios logos juntos van en bloque 3 + 2, no en fila.** En fila de cinco quedan diminutos. En el gancho del short el
  bloque va a la altura del personaje (y≈1128), nunca pegado al subtítulo ni encima de los subtítulos de la voz.
  Lo controla `"logo_layout": "bloque" | "fila" | "esparcido"` en la escena.

## Regla de las cascadas (JP, 14 nov 2026)
**Siempre con los montos reales; nunca normalizados a $100.** Con base 100 el porcentaje y el monto dicen lo mismo y la fila de
montos sobra. La escala va en el subtítulo y en `"unit"` de la escena. Detalle en `/short` §1e.

## Regla del encuadre 3D (19 nov 2026 — historia de Kahneman)
La hoja de revisión (`render3d.js <carpeta> --qa`) es obligatoria y casi nunca pasa a la primera: la de Kahneman necesitó
cinco vueltas. Los cuatro defectos que salieron, con su causa real:
- **Texto cortado en una etiqueta 3D.** No es el encuadre: `label3d` dibuja sobre un canvas de `pw` píxeles (1024 por
  defecto) y el texto que no cabe se recorta. "ECONOMETRICA · 1979" a 86px con `ls: 3` mide ~1,070 px y perdía letras en
  los dos extremos. Regla: `caracteres × 0.62 × tamaño + ls × caracteres ≤ pw`. Baja la fuente, no el ancho del plano.
- **Objeto pegado al rótulo.** Para BAJAR algo en el cuadro, el `lookAt` va ARRIBA del objeto, no abajo (es al revés de lo
  que parece). La zona segura de un vertical es de ~800 a ~1650 px de 1920: apunta a `centro_del_objeto + 0.25 × media_altura`.
- **Texto acostado que no se ve.** Un `label3d` plano sobre una mesa se lee pésimo en vertical y con la cámara baja
  desaparece. Las cartas de la apuesta se volvieron **placas verticales de frente a cámara** y se leyeron a la primera.
- **Personaje fuera de cuadro.** Si la cámara panea y el personaje está quieto, se sale. Mueve el `target` lo mismo que el
  personaje, o no lo muevas.
Para calcular distancia: con el vertical, **`media_altura = tan(15°) × distancia = 0.268 × distancia`** y
`media_anchura = media_altura × 0.5625`. (Hasta el 20 nov 2026 aquí decía `tan(25°)`, que era un error mío: el `fov`
del motor es **30°** —`cine.js:82`, `lib.js:52`, nunca se modifica—, así que el semiángulo es 15°. Con tan(25°) salía
un cuadro 74% más grande del real, te creías con aire que no tenías y el objeto quedaba cortado: esa es la causa de
varias de las cinco vueltas de encuadre de Kahneman. Comprobado contra `miniatura.jpg`: la fórmula predice que el
personaje ocupa el 33% del alto y medido ocupa el 34%; con tan(25°) habría predicho 19%.)
Mide el objeto más ancho (incluye lo que se mueve: un plato de balanza que se inclina viaja hacia afuera) y despeja.

## Los tres errores que se repiten en `label3d` (26 nov 2026)
`label3d(texto, ancho, alto, opciones)` del motor 3D me ha mordido tres veces, dos de ellas el mismo día.
Antes de escribir uno, revisa las tres:
- **Las opciones se llaman `ink` y `font`, no `fg` ni `size`.** `font` es una cadena CSS completa
  (`'800 92px Unbounded'`). Si pones `fg`/`size` las **ignora en silencio** y escribe en NEGRO por defecto:
  sobre un pizarrón oscuro el texto desaparece y parece un fallo de luz. Pasó en el letrero de Bimbo y en
  el pizarrón del interés compuesto.
- **El texto que no cabe en el lienzo se recorta**, sin aviso: `caracteres × 0.62 × tamaño + ls × caracteres ≤ pw`.
  "ESTE DOMINGO 10:00" a 92 px con `ls: 3` pide 1,081 px y el `pw` por defecto es 1,024. Sube el `pw` a 2048
  (además queda más nítido) o baja la fuente; nunca angostes el plano.
- **El plano es un objeto del mundo: se encuadra con la fórmula.** Un pizarrón de 6.4 de ancho necesita
  `d ≈ 6.4 / 0.3015 ≈ 21` más aire. A 14 llenaba el cuadro entero.

## Un hijo se posiciona en coordenadas LOCALES, no de mundo (27 nov 2026)

Si el objeto se añade a un grupo (`grupo.add(x)`), su `position` es relativa al grupo. Poner ahí las
coordenadas del mundo lo manda al doble de la distancia y **desaparece de cuadro sin dar ningún
error**: así perdí el rótulo `$160 al mes` durante seis renders. Antes de escribir un `position.set`,
mira de quién cuelga el objeto. (El recorte de texto de `label3d` está en "Los tres errores que se
repiten en `label3d`".)

## Un grupo que se escala NO mide lo que crees (26 nov 2026)
La columna de monedas del interés compuesto se arma con 36 discos de .5 = **18 unidades de alto**. Yo le
puse `scale.y = ALTO(n)` creyendo que 1 unidad = $1,000, y al año 0 ya medía 18 unidades y tapaba la
pantalla. El factor es `ALTO(n) / altura_construida`. **Antes de escalar un grupo, calcula cuánto mide
armado**, que casi nunca es 1.

## Los objetos están VIVOS, también en 2D (JP, 29 nov 2026)

*"Lo que estaría buenísimo es que esos objetos estuvieran vivos. Por ejemplo, que hubiera una tormenta
y que un rayo pegara y pues justo está ahí el paraguas."*

Es **la regla del dinamismo de las historias 3D**, que llevaba meses escrita y que nunca habíamos
bajado a los largos: *un objeto cambia de estado POR UNA CAUSA, no solo se dibuja.* Un icono quieto al
lado de un número es decoración; el mismo icono moviéndose es la escena.
- Todo icono de `engine/long.js` recibe el **tiempo** y se mueve: la tarjeta se balancea, la moneda
  gira sobre su eje, el billete ondea, el reloj avanza sus manecillas, el escudo late, la flecha flota.
- Para algo más que un icono está `VINETA`: **escenas pequeñas que pasan**. `tormenta` llueve, el rayo
  cae cada 3.6 s y el paraguas aguanta el golpe deteniendo la lluvia bajo su copa. `curva` traza una
  línea que no para de subir.
- **Un icono que gira no puede quedarse de canto.** La moneda llegaba a ancho cero y en un cuadro
  suelto se leía como una rayita; ahora oscila entre el 55% y el 100%.
- **Un icono tiene que reconocerse al tamaño en que se usa.** La vela japonesa a 90 px parecía una
  pala y se cambió por monedas; el reloj sin esfera ni marcas parecía una palomita y necesitó aro,
  marcas de las 12-3-6-9 y dos manecillas de grosor distinto.
- **Cuando la escena lleva viñeta u objeto 3D, el texto se queda en su columna** (≈960 px). A ancho
  completo la tormenta cayó sobre "3 meses" y la canasta sobre el subtítulo del ETF. Pasó en
  `bignum` y en `statement`: los dos lo corrigen con un `AW` propio.

## Las columnas están hechas de la cosa (JP, 29 nov 2026)

*"En vez de que la columna sea solamente azul, puedes literal poner una tarjeta de crédito."*
`ICON` + `pila()` en `engine/long.js` dibujan una barra como una **pila del objeto repetido**: siete
tarjetas de crédito para el 36.7% contra una moneda para el 6% y tres billetes para el 15%. La
comparación entra por los ojos antes que el número.
- **La unidad sale del ALTO del cuadro, no del ancho de la barra** (`s.unidades`, 7 por defecto).
  Derivada del ancho, en la barra más alta solo cabían cuatro piezas.
- **Los ejes no son opcionales:** sin eje X una columna pictórica flota en el aire. `R.bars` dibuja
  eje Y tenue con marcas y valores y eje X grueso con una marca por categoría.
- **El valor no se escribe hasta que la pila está completa** (`k > .9`). Antes salía a `k > .6` y
  había cuadros con un "6.0%" flotando sobre nada.

## Una placa detrás de un logo tiene que CONTRASTAR, no acompañar (29 nov 2026)

`logoLight()` detecta si un logo es claro, y durante un año lo que se hacía con esa respuesta era
ponerlo sobre una tarjeta **blanca**: un logo blanco sobre fondo blanco desaparecía del todo
(Actinver, Klar y GBM son blancos). Ahora `logoPlate()` devuelve el color que de verdad contrasta:
oscura para un logo claro, blanca para uno oscuro sobre fondo oscuro, **ninguna** cuando el logo ya
se ve solo.
**Y una ficha no es gratis:** JP la cazó dos veces (*"se tiene que ver el fondo del video, literal"*).
Ocho logos cada uno en su cajita blanca se leen como un collage mal recortado. Si un logo no contrasta
con el fondo de la escena, **se cura la lista** —se usan los que sí leen— antes que meterle una caja.

## Las fotos SÍ existen: a Openverse hay que pedirle `size=large` (6 dic 2026)

Durante tres videos le dije a JP que no había fotografía con licencia libre utilizable, y que
Wikimedia y Openverse solo devolvían miniaturas. **Era falso, y la culpa era de un parámetro que yo
nunca mandaba.** La API de Openverse acepta `size` (`small|medium|large`) y sin él devuelve de todo,
casi siempre chico. Con `size=large` y `license_type=commercial` aparecen fotos de banco de imágenes
—rawpixel, stocksnap— en **CC0 y de hasta 7952×5304**.

```
https://api.openverse.org/v1/images/?q=<tema>&license_type=commercial&size=large&page_size=20
```
- **Prefiere `cc0` y `pdm`** sobre `by`/`by-sa`: no obligan a atribuir y evitan el crédito en pantalla.
- **Limita a ~1 petición cada 9 s.** Anónimo, Openverse responde 429 muy rápido; con esa pausa bajé
  quince fotos seguidas sin un solo corte.
- **Wikimedia Commons no es una fototeca:** es un archivo enciclopédico. Para "regalos de Navidad"
  devuelve cero resultados usables, y lo que trae son cosas como un niño en un centro comercial de
  Tiumén. Sirve para banderas, logos y lugares reales; no para fotografía de gente.
- El crédito de cada foto (autor, licencia, liga) va en `images/credits.json` y en `creditos.md`.

**La lección de fondo, que es la que duele:** di por imposible algo que solo estaba mal consultado, y
lo repetí como un hecho tres veces. Antes de decirle a JP que algo no se puede, hay que agotar los
parámetros de la herramienta, no solo las consultas.

## `bg_alpha` es la opacidad del VELO, no la de la foto (6 dic 2026)

Para que una foto se viera MENOS le bajé el `bg_alpha` y conseguí lo contrario: el velo es lo que se
dibuja encima, así que **menos alpha = menos velo = más foto**. Un billete de veinte dólares que
quería esconder en el gancho de un video sobre el SAT mexicano quedó perfectamente legible.
Y la cura de fondo no era la opacidad: **si una foto dice algo equivocado, se cambia la foto**. No
hay alpha que arregle una moneda extranjera en un video sobre impuestos de otro país.

## Una barra con signo necesita LÍNEA DE CERO (30 nov 2026)

La lámina que comparaba el rendimiento de noviembre dibujó el **+3.09% de la BMV y el (3.10%) del
S&P 500 como la misma barra**: `rondas` escalaba por `Math.abs(value)` y todas crecían hacia la
derecha desde el mismo borde. Resultado: la barra más larga era la de la **mayor pérdida**, que se
lee como el número más grande, y el contraste que era el tema de la lámina —uno subió, el otro bajó
lo mismo— no se veía. El color (terracota para negativos) no lo salva: la longitud habla más fuerte.
- Si los valores tienen **los dos signos**, las barras salen de una **línea de cero**: a la derecha
  las que ganan, a la izquierda las que pierden, escaladas sobre el rango completo (`vmax - vmin`),
  no sobre el máximo absoluto. La línea lleva su `0%` rotulado.
- Se activa **sola** cuando hay signos mezclados, y `signed: false` la apaga: el torneo del domingo
  puntúa cantidades positivas y ahí la barra desde el borde está bien.
- De paso: **un nombre de fila se mide contra el MÁS LARGO de la lámina, no contra el suyo.** Cada
  fila calculaba su propio tamaño de fuente y salían cinco tamaños distintos en la misma gráfica.

## Una regla solo existe donde está cableada (29 nov 2026)

Tres defectos del mismo día, los tres por creer que una regla escrita estaba aplicada en todas partes:
- **El pie de fuente vivía DENTRO de `R.news`.** Todas las escenas de filas —IPAB, Prosofipo, Banxico,
  las tasas de las apps— salían **sin fuente en pantalla**, justo las que más la necesitan. Ahora es
  global en `drawScene`.
- **El recolector de imágenes de `build_timeline.py` solo conocía `image`, `bg_image`, `logo` y
  `logos`.** La clave `flags` no estaba, así que la bandera de México —la única que solo vivía en el
  gancho— nunca se incrustaba. Las otras cuatro entraban de rebote por las filas de países.
- **`R.compare` escribía el valor en UNA línea sin partirlo y colgaba el subtítulo de una Y fija.**
  Dos violaciones de la regla de la maquetación dentro de la misma función.
**Antes de dar por buena una regla, búscala en el código y comprueba que corre en todos los tipos de
escena**, no solo en el que la estrenó.

## Un ancla tiene que ser una palabra que SOLO salga en su sitio (29 nov 2026)

La cuarta viñeta de una lista se adelantaba a la tercera porque su ancla era `cuándo` y la frase
empezaba con *"y **cuando** terminen los seis"*. Es el mismo fallo que ordenó mal los titulares del
Black Friday. **Elige el ancla leyendo la frase completa**, no la palabra que primero viene a la
cabeza, y comprueba el orden en la hoja de QA.

## Las gráficas llevan personaje, siempre (JP, 20 nov 2026 — regla permanente)
JP, viendo la gráfica de precios del short de Anthropic: *"no me gusta. La gráfica que más me ha gustado que hemos
hecho es la de SpaceX y Steve Jobs, en la que se ve a Jobs escalando las ventas y a Musk en un carrito. Te propongo
que siempre mantengamos ese estilo."*
**Dos convenciones de la casa, de aquí en adelante y en todos los formatos:**
- **Ventas, ingresos, algo que crece año con año → el personaje SUBE unas escaleras**, y cada escalón es un año o un
  periodo. La altura del escalón es el dato; el personaje da la escala.
- **Una curva con movimiento (un precio, una sesión, una caída) → el personaje va EN UN CARRITO** sobre la línea:
  sube con ella, se le cae encima cuando baja. La línea deja de ser un dibujo y se vuelve un recorrido.
**Una gráfica donde solo se mueve la línea está prohibida.** Si el dato no admite ni escalera ni carrito, busca otra
acción física antes de dibujar ejes sueltos: algo que el personaje haga o que le pase.
Para **comparar dos cantidades** (no una evolución): **columnas verticales con eje X y eje Y visibles**, no barras
horizontales ni bloques sueltos. JP lo pidió así para el récord de SpaceX contra Anthropic.

## Un video entero tiene UNA paleta (JP, 20 nov 2026)
*"El fondo de la nada aparece blanco y amarillo, cuando en realidad todo estaba siendo de color naranja. Cambió mucho
hasta el fondo en diferentes escenas. Hay que ser constantes, y eso anótalo para todos los demás skills."*
Tenía razón: el short de Anthropic empezaba en naranja quemado y a media pieza saltaba a beige y luego a crema casi
blanco. Leído seguido, parecen tres videos pegados.
**La regla: los mundos de un mismo video son variaciones de UNA paleta, no paletas distintas.** Cambia la luz y el
valor (más oscuro, más claro), no la familia de color. El arco de luz sigue valiendo —el mundo del problema más
oscuro que el de la salida— pero **dentro del mismo tono**: naranja profundo → naranja medio → naranja claro, nunca
naranja → beige → blanco. Antes de renderizar, mira la hoja de QA **entrecerrando los ojos**: si un cuadro parece de
otro video, está mal. Vale para historias, shorts, largos y publicaciones.

## Menos efectos, y ninguno repetido (JP, 20 nov 2026)
*"Hay muchos sonidos que se repiten, demasiados en el video."* Cierto, y la cuenta lo confirma: 18 efectos escritos
en `story.js` **más** una "ola" automática en cada cambio de escena (`make_audio.py`) **más** un `pluck` por cada
`cue`. En 87 segundos eso es un efecto cada dos segundos y medio.
- **Máximo 6–8 efectos en todo un short o una historia**, no 3–7 por escena como decía antes `/historia`.
- **Ninguno se repite dos veces seguidas**, y la "ola" de transición va solo cuando se cambia de MUNDO, no entre dos
  escenas del mismo sitio.
- El efecto se gana su lugar: suena cuando algo **golpea, cae, se rompe o aparece de golpe**. Un movimiento suave no
  lleva efecto.
- El silencio también es un recurso: un par de segundos sin nada antes del dato que importa pega más que un `shine`.

## Si sale un lugar real, investiga cómo se ve (JP, 20 nov 2026)
*"No se parece mucho a Nueva York; busca fotos de Times Square e inténtalo replicar lo más posible."* Yo hice
edificios de ladrillo con ventanitas y UNA pantalla, que es como se ve cualquier plaza, no Times Square.
Lo que de verdad lo define, verificado: **las fachadas enteras son pantallas, por ley** —la norma de zonificación
obliga a los edificios de la plaza a llevar miles de metros de anuncios luminosos—, el edificio en cuña de One Times
Square con un panel LED de ~100 metros de alto, letreros apilados unos sobre otros sin pared visible entre ellos, y
las **escaleras rojas translúcidas del TKTS**. No es una plaza con una pantalla: es una plaza hecha de pantallas.
**La regla: antes de maquetar un lugar reconocible, busca cómo es y quédate con los tres o cuatro rasgos que lo hacen
identificable.** Si la maqueta no se reconoce sin rótulo, no es ese lugar, es una plaza genérica.

## La franja de arriba es del texto, y la cámara la despeja SOLA (JP, 27 nov 2026)

JP, viendo la maqueta del interés compuesto: *"muchas veces el título y el subtítulo como que se
contraponen contra algo y no deja ver lo que dice… se vale que lo pongas como en el cielo, donde todo
es negro y ahí se ve increíble, pero no sobre la persona."*

**El rótulo vive en el 49% de arriba del cuadro. Nada de la maqueta entra ahí.** Y no se consigue
moviendo la cámara a ojo escena por escena: se consigue con una función que recibe **los límites de la
acción** (dónde empieza, dónde acaba, qué tan ancha es) y despeja la franja ella sola.

```js
const TEXTO = .49;                                   // la franja de arriba, del rótulo
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0 }) {
  const d  = Math.max(((yTop - yBot) * aire) / (.536 * (1 - texto)), ancho / .3015);
  const yc = (yBot + yTop) / 2 + .536 * d * texto / 2;   // centra la acción en lo que queda libre
  cam(w, [cx, yc + tilt, cz + d], [cx, yc, cz]);
}
```

**Dos trampas que me costaron dos pasadas de QA:**

1. **Con la cámara a nivel el horizonte cae SIEMPRE en el 50% del cuadro.** O sea que *cualquier objeto
   más alto que la cámara se mete por fuerza en la franja del texto*, por lejos que lo pongas: alejarlo
   solo lo acerca al horizonte, nunca lo baja. En la historia del interés compuesto los edificios del
   fondo tapaban los títulos y no había distancia que lo arreglara. La cura no es bajar el texto ni
   oscurecer más: es que **el fondo crezca con la historia** (`b.scale.y = q * (.2 + .8 * k)`), porque
   para cuando la ciudad es alta la cámara ya está alta también.
2. **Hay que darle a `encuadra` la medida REAL, no la que crees.** Le puse 1.95 al personaje y mide
   **2.35** (cuello 1.62 + radio de la cabeza .62 + pelo), así que el rótulo le rozaba la coronilla en
   el gancho y, en el primer plano del final, la cabeza se le metía encima del número. Mide o deriva la
   altura; no la estimes a ojo. Guarda la medida en una constante (`ALTO_PERSONA`) y úsala en todas las
   escenas, porque el error se repite en cada una.

## Nombrar un color no es explicar nada (JP, 27 nov 2026)

JP, sobre el rótulo *"los dorados pagan más dorados"*: *"eso no me dice nada. ¿Qué es un dorado? Al
final es dinero. Más bien es el dinero de los intereses genera más intereses. Hay que usar lenguaje
entendible, pero que al mismo tiempo deje explícito lo que significa."*

**Un color de la maqueta es una etiqueta, no un concepto.** En cuanto el guion dice "los verdes" o "los
dorados" como si fueran cosas, el espectador que no vio los 10 segundos anteriores se queda fuera.
- Mal: «esos dorados pagan más dorados».
- Bien: «los intereses también generan intereses» — y el color va en una **etiqueta que apunta**
  (`VERDE · el dinero que tú pones`), que es donde el color sí sirve.

## Lo que se ve tiene que ser dinero, no una barra de color (JP, 27 nov 2026)

*"Se ve nada más como si fueran montañitas verdes, pero al final simboliza el dinero. Valdría la pena
poner el símbolo."* Una columna de color plano no se lee como dinero. Se le pone **textura de billete
con su "$"**, repetida a lo alto, del mismo tamaño en toda la gráfica.

`rbox` sale de `ExtrudeGeometry`, y sus **UV están en unidades del mundo** (la `x` y la `y` del
vértice), no en 0..1. Eso lo vuelve fácil: `repeat = 1 / medida` da exactamente un billete por ese
tramo, mida lo que mida la barra. Y como la barra se escala en `y`, el repeat se recalcula cada cuadro
(`repeat.y = alto / ALTO_BILLETE`) para que el billete nunca se estire.

El mismo truco sirve para que los edificios dejen de parecer linternas: una rejilla de ventanas (con
unas apagadas) puesta de `map` **y** de `emissiveMap`, así las divisiones se ven aunque la ciudad esté
apagada y al encender solo brillen los vidrios.

## Nadie flota, y lo que se ganó no se desaparece (JP, 27 nov 2026)

Dos cosas que rompen la ilusión del diorama y que JP cazó de inmediato:

- **Pies en el aire.** Si pones personajes encima de algo, el "algo" tiene que ser **más ancho que el
  grupo** y tener **cara visible** (una terraza, un descanso), o se ven flotando. Si no caben, no
  ensanches el suelo hasta que se despegue de la columna: **baja el número de personajes**.
- **Un hito, una vez puesto, no se vuelve a esconder.** Escondí el coche del año 5 para que la casa del
  18 luciera sola, y JP vio un cuadro donde *"la casa está antes que el coche"*. Si la historia es
  acumulativa, la maqueta también: lo ganado se queda en cuadro aunque le reste protagonismo a lo nuevo.
- **La mirada dice en qué momento está.** Mirando a cámara solo cuando **llega** a algo; mientras
  **sube**, de perfil, hacia donde camina. **Pero con medida: `yaw ≈ -0.40`, no -1.05.** A 60 grados se ve el
  perfil puro y la cara se rompe —los ojos y la nariz están puestos sobre una esfera y desde ahí se deforman—;
  JP lo cazó en dos capturas. Mirar a cámara mientras trepa lo vuelve un muñeco posando; girarle 60 grados la
  cabeza lo vuelve un muñeco roto.

## Nadie atraviesa nada: el fondo de las piezas manda (27 nov 2026)

JP mandó capturas del personaje metido DENTRO de la casa y DENTRO del coche mientras subía la escalera.
La causa no era la x: era el **fondo** (la dimensión z) y había dos errores encadenados.

- **El que camina tiene que ir SOBRE la pieza que pisa.** Lo puse a `z = 1.4` cuando las barras medían `0.9`
  de fondo (o sea, de −0.45 a 0.45): iba flotando un metro por delante de la escalera, y eso solo se nota
  cuando pasa al lado de algo.
- **Un objeto "al fondo del descanso" no basta: hay que restar su propio fondo.** Mandé la casa a `z = −0.6`
  creyendo que la dejaba atrás, pero la casa mide `1.6` de fondo, así que su cara frontal quedó en `+0.2` y el
  personaje a `z = 0` seguía dentro. **La cuenta es `z_objeto + fondo_objeto/2 < z_personaje`**, no "ponlo en
  negativo".
- La solución fue **darle fondo a las barras** (1.5 las normales, 3.0 los descansos) para que quepan los dos
  planos: los hitos atrás, el personaje a `z = 0.55`, pisando y por delante.

## Un objeto SOBRE una barra no puede quedar delante de las barras vecinas (27 nov 2026)

JP, tres veces seguidas: *"la gráfica se está poniendo enfrente de la casa… va a tapar el barco…
hasta atrás tiene que ir la gráfica, luego el objeto y luego el personaje."* Yo lo intenté moviendo
los hitos al fondo del descanso, luego al frente, luego dando más fondo a las barras. Las tres veces
volvió el mismo defecto, porque **no era un valor mal puesto: era un imposible geométrico.**

Si el objeto se apoya ENCIMA de una barra, su cara frontal está a la misma z que la de las barras
vecinas. Escrito como desigualdades, lo que se pedía era:

```
frente_barra < fondo_objeto      (que ninguna barra tape al objeto)
frente_objeto < z_personaje      (que el personaje vaya delante)
z_personaje ≤ frente_barra       (que el personaje pise la barra)
```

Las tres juntas dan `frente_barra < frente_objeto ≤ frente_barra`. No hay solución. Antes de pelearte
con los números, **escribe las desigualdades**: si se contradicen, ninguna combinación va a funcionar
y hay que cambiar la estructura, no los valores.

**La estructura que sí funciona son DOS NIVELES:**
- **Nivel de atrás:** la escalera y los objetos, **enrasados** en la misma cara frontal. Al estar en
  el mismo plano, una barra nunca tapa a un objeto: quedan lado a lado.
- **Nivel de adelante:** una **huella que sobresale** en cada escalón (una pasarela). Por ahí camina
  el personaje, siempre por delante de todo.

De paso la escalera dejó de ser una fila de columnas y parece una escalera. Cuando la física de la
maqueta no cuadra, casi siempre falta una pieza, no sobra un ajuste.

## No encojas al personaje para contar una acción (JP, 27 nov 2026)

Para que "se subiera al coche" lo escalaba al 4%. JP: *"se hace muy pequeño el personaje."* Tenía razón: no se
lee como que entra, se lee como que se rompió la escala del muñeco, y además mata lo único que da sentido del
tamaño a la maqueta. **El personaje mantiene su escala SIEMPRE.** Si tiene que desaparecer dentro de algo, que
lo tape el objeto (pasa por detrás); si solo hay que decir "esto ya es tuyo", basta con que camine hasta él y
**apoye la mano**. Es más barato de animar y se entiende mejor.

## El mundo es UNO y persiste: lo que enciendes, apágalo (27 nov 2026)

En una historia 3D todas las escenas comparten el mismo objeto `w`. Lo que una escena enciende **sigue
encendido en la siguiente si nadie lo apaga**, porque el motor no reconstruye el mundo entre escenas.
Puse la flecha exponencial para la escena del golpe y apareció atravesada encima del coche en la
escena del año 5, que ni la menciona.

**Cada escena declara el estado completo de lo que le importa, no solo lo que cambia.** Si hay cinco
piezas opcionales, las cinco se fijan en todas las escenas (`w.traza(0)`, `w.dato(k, 0)`), aunque sea
para apagarlas. Es más código y es el único que no se rompe al reordenar escenas.

## Un rótulo 3D no se agranda con el plano, sino con la FUENTE (27 nov 2026)

Hice la palabra "exponencial" de 8.6 unidades de ancho y seguía ilegible. El plano era grande; el
texto, no. `label3d` dibuja sobre un lienzo de `pw` píxeles de ancho y **`ph = pw × alto / ancho`**:
con `pw 2048` en un plano de 8.6 × 1.5, el lienzo mide 2048 × 357, y una fuente de 150 px ocupa el
42% de esa altura. Para que el texto llene el plano, **la fuente tiene que acercarse a `ph`**
(250 px sobre 357 = 70%), sin pasarse del ancho: `caracteres × 0.62 × tamaño + ls × caracteres ≤ pw`.
Y si el rótulo cae en una zona oscura, dale `emissive` + `emissiveMap` con su propio `map`, o la luz
de escena no lo alcanza y se lee gris.

## La etiqueta de un objeto va a SU misma profundidad (27 nov 2026)

JP pidió la cifra encima del coche y de la casa. La puse a `z = .45` con el coche en `z = −.5` y
quedó encima del techo: **más cerca de la cámara = más abajo en el cuadro**, así que la etiqueta
bajó lo suficiente para encimarse. Una etiqueta que nombra un objeto va **a la z de ese objeto**, y
se separa solo en altura. El texto se calcula del mismo dato que el contador (`VAL(y)`), nunca a
mano, o un día dirán cosas distintas.

## Un rastro de marcas se reparte por DISTANCIA, no por el eje (27 nov 2026)

Dibujé la flecha exponencial poniendo un cubo cada 0.4 años y JP vio el rastro roto justo arriba,
que es donde más se nota. La causa: en una curva exponencial **el paso en el eje no es el paso en la
pantalla**. Al principio 0.4 años suben 0.02 unidades y los cubos se amontonan; al final suben 0.8 y
el cubo mide 0.5, así que se abren.

Se camina la curva en pasos finos y se pone una marca cada vez que la **distancia real** desde la
última pasa el umbral (`Math.hypot(dx, dy) >= .32` con cubos de .5). Vale para cualquier rastro,
trayectoria o línea punteada sobre una curva que no sea recta.

## `burst` ata el tamaño de la partícula al del estallido (27 nov 2026)

Puse confeti sobre la celebración con `L.burst(seed, .6)` y en el plano general se veía bien, pero el
video cierra con un **primer plano a 5 unidades de cámara** y ahí cada papelito es una pelota que tapa
la pantalla entera. `burst(seed, size)` escala con `size` **tanto el radio de cada partícula como su
dispersión**, así que no hay un tamaño que sirva para los dos planos.
**Un efecto de partículas se calibra para el plano MÁS CERRADO en el que va a salir, y se apaga en
los demás.** Aquí: partículas chicas, cinco estallidos repartidos en vez de tres juntos, y un
parámetro aparte (`conf`) que lo extingue antes de que la cámara cierre.

## La cámara también narra: gramática de plano (JP, 20 nov 2026)
JP trajo un short de @SoySR.J y dijo: "todas las tomas son a la misma altura de la persona, la toma no cambia,
mantiene el mismo tamaño la persona". **Medido en la historia de Kahneman, tenía razón exacta:** las 10 escenas van
entre **−1.9° y +7.8°** de ángulo, a distancias de 9.4 a 21.6, con el personaje ocupando siempre el **20–33% del alto
del cuadro**. Cero primeros planos, cero detalles, cero picados, cero contrapicados. Siete mundos de distinto color y
aun así se siente estático: son diez variaciones del mismo plano medio.
**La regla: en una historia de 8–10 escenas va al menos un plano de cada familia (general, entero, medio, primer
plano, detalle) y dos escenas seguidas nunca comparten tamaño de plano.** El tamaño del plano dice qué sentir:
contrapicado agranda (el Nobel, el logro), picado empequeñece (la pérdida, el error), cenital convierte la escena en
un esquema (las cartas, un portafolio sobre la mesa). La tabla con las distancias y alturas exactas está en
`/historia` §4. Para acercarte más que el primer plano, **baja el `fov`** (`w.cam.fov = 18`), no metas la cámara: a
menos de 3 unidades la cara se deforma. Y en plano cerrado mete algo a media distancia, o el fondo se lee vacío.
Lo mismo con los mundos: los nuestros son **piso + pared** repintados. Un mundo necesita tres profundidades (algo
pegado a cámara, el sujeto, algo al fondo) y **hacer algo durante la escena** — que los edificios suban del suelo
escalonados con `scale.y`, que la mesa se llene, que la luz pase de día a noche.

## Un cambio de escena tiene que VERSE como un cambio de escena (JP, 20 nov 2026)
JP vio el short de Anthropic: *"la primera escena y la segunda sí se distingue que son dos escenas distintas,
porque hay un cambio repentino en el movimiento de cabeza de la persona. Cada vez que hagamos un cambio de escena,
tienen que hacer cambios de escena."* Tenía razón: yo había encadenado cuatro escenas seguidas en el mismo mundo
con `trans: 'cont'` y cámaras continuas, y el único indicio del corte era que al personaje le saltaba la cabeza.
Eso no se lee como una escena nueva: se lee como un error de render.
**La regla: entre dos escenas consecutivas tiene que cambiar el LUGAR o el TAMAÑO DEL PLANO, y de forma visible.**
Un desplazamiento pequeño de cámara dentro del mismo encuadre no es un corte; si eso es todo lo que cambia, **las dos
escenas son una sola** y hay que fundirlas, o darle a la segunda otro mundo u otro tamaño de plano.
`trans: 'cont'` sigue siendo correcto para una toma continua, pero continuo no quiere decir parecido: en el short de
Anthropic las escenas 1 y 2 siguen encadenadas y ahora la cámara pasa de **plano general de la plaza** a **la pantalla
llenando el cuadro**. Es continuo y aun así es inconfundible.

## El gancho se ve antes de entenderse (JP, 20 nov 2026)
Mi primera escena era un plano detalle de la línea del precio que se abría a general. JP: *"se ve espantoso… se ve
algo totalmente en zoom pero no se logra distinguir qué es, y cuando haces el zoom out tampoco entiendes qué tiene
que ver con la historia."* El defecto de fondo: **elegí el plano por la gramática (quería un detalle en la lista) en
vez de por lo que la imagen tenía que decir.** Un plano detalle de algo abstracto no es un gancho, es un acertijo.
**El primer cuadro tiene que ser una imagen que cualquiera reconozca al instante**, y para eso sirve la iconografía
del tema: JP propuso *"literal cuando tocan la campana en la bolsa, o cuando presionan el botón en el Nasdaq, y todo
el equipo empieza a celebrar; o Times Square, la pantalla famosa donde aparece cuando una acción sale a bolsa."*
Quedó así: plaza al atardecer, la pantalla de la torre encendida con el ticker, confeti y el equipo con los brazos
arriba. **Y hay que ser creativos con las escenas**: antes de aceptar un encuadre, pregunta qué imagen del mundo real
cuenta ese momento sin una sola palabra. Si la respuesta es "una gráfica", busca otra vez.
Detalle técnico: una pantalla de la calle **tiene que brillar sola** (`material.emissive` + `emissiveMap` con la
misma textura). Iluminada solo por las luces de la escena queda como un cartel apagado.

## El rótulo se revela en dos tiempos, y la consecuencia se VE (20 nov 2026)
Dos cosas del short de @DesarmadoYoutube (206 mil likes, el más visto de los tres que trajo JP):
- **El rótulo no es un subtítulo: es un remate en dos tiempos.** Primero entra `lo peor:` solo. Un instante después
  cae debajo, **en rojo**, `pisar a fondo`. La frase importante no aparece de golpe con el resto del texto; **se
  revela**. Nuestro `head()` dibuja el título entero de una vez, y para el golpe de la historia eso lo desperdicia.
  Úsalo **una o dos veces por video**, en el gancho y en el remate: la primera línea en el color de siempre, la
  segunda entrando ~0.3 s después en el color de acento. En todas las demás escenas, el rótulo normal.
- **La consecuencia se ve, no se nombra.** Dice "el que termina abrazado a un poste eres tú" y **el coche choca**:
  estrellas girando, parabrisas roto, la equis. Nuestra regla del dinamismo pide que un objeto cambie de estado por
  una causa; esto es el escalón siguiente y aplica a todo video sobre un error: **si el guion nombra una consecuencia
  mala, la maqueta tiene que enseñarla pasando.** La torre que se deshace del short de Anthropic es justo eso.
(De ese short NO copiamos el aspecto: es plano, de pocos polígonos y de noche. El nuestro es plastilina mate con luz
de cine y ya es reconocible; cambiarlo por parecernos a alguien sería tirar lo único que es nuestro.)

## Anotar encima de la maqueta (20 nov 2026)
Del video completo de @DesarmadoYoutube. Cuatro herramientas para explicar un mecanismo sin que la voz lo describa:
**trayectoria dibujada** (línea luminosa sobre el 3D; verde el protagonista, rojo la amenaza), **etiqueta que
APUNTA** (píldora con línea punteada hasta la parte exacta que nombra), **anillo de foco** (círculo alrededor de lo
que importa en ese segundo) y **recuadro esquema** abajo a la izquierda (el concepto dibujado abstracto mientras la
maqueta enseña la cosa real: las dos a la vez, y por eso se entiende a la primera). La cuarta es la que más nos
sirve para un mecanismo financiero. La segunda mejora nuestra regla del rótulo: en vez de nombrar el dato en el
titular, se señala la cosa. **Y las amarra una regla: el color de la palabra resaltada del rótulo es el mismo color
con el que se anota el objeto en la escena.** Detalle en `/historia` §4.
También el **arco de luz**: ese video pasa de noche y termina en una gasolinera iluminada con gente. Si la historia
tiene un problema y una salida, **el mundo del problema va más oscuro que el de la salida**, y el cambio se ve.

## Primero la historia, después la técnica (JP, 20 nov 2026)
En un solo día le metí ocho recursos nuevos al skill de historias y JP puso el freno: *"cada video va a ser
distinto… no es que tengas que meter todo en todos los videos, sino agarrar lo que más te sirva para cierto tipo de
videos."* Tenía razón: leídos en fila, los recursos parecen una lista de pendientes y el riesgo es producir videos
que son un muestrario en vez de una historia.
**El orden no se invierte nunca:** (1) escribes la historia en prosa, sin pensar en recursos; (2) preguntas qué tipo
de historia es; (3) eliges **UN motor narrativo** y **dices por qué en el borrador**; (4) los recursos de la base
van en todos, de los demás **máximo dos**.
**Una historia a la que hay que meterle un recurso para que funcione no está bien contada.** Si el guion en prosa no
se sostiene leído en voz alta, ningún contador lo salva.
Los cinco motores, con la tabla de cuándo va cada uno y qué NO mezclar, en `/historia` §4:
**el contador** (una cantidad que crece hasta volverse absurda) · **construido desde cero** (cómo funciona algo) ·
**el alejamiento** (un hecho humano que necesita contexto: la misma cosa a tres escalas, que es lo que JP describió
como "alejas la toma y luego la vuelves a alejar a la ciudad") · **lo peor que puedes hacer** (un error común) ·
**el desmontaje** (un titular que casi todos creen y la cuenta dice otra cosa — el motor más usado de este canal,
aunque no estaba escrito).
**No son una jaula.** Salieron de seis videos de dos canales. Cuando una historia no quepa en ninguno, **se le
inventa el motor a esa historia y se anota**, en vez de forzarla al que menos mal le quede (JP, 20 nov 2026). Lo que
no cambia nunca es la estructura de la casa: el gancho de 3 s en tres capas, que se entienda sin saber nada, la
gramática de plano, el cierre con pregunta y los límites editoriales.

## "Construido desde cero": derivar el mecanismo (20 nov 2026)
Segundo video de @DesarmadoYoutube, 227 mil likes: *"Ese techo del estadio NO tiene ni una columna"*. No explica un
estadio, **lo construye, y cada problema nuevo obliga a inventar la siguiente pieza**: cancha + gente → *solo la
primera fila ve* → escalones → *las esquinas quedan vacías* → cerrar el anillo → *llueve* → techo con columnas →
*hay quien ve detrás de un poste* → lo cuelgas. El título promete el final y la última frase lo entrega.
**Cada frase es un problema o su arreglo, encadenados con "pero" y "así que". Nada más**: ni presentación, ni
recapitulación, ni cierre de relleno. 116 palabras para nueve pasos.
Es el formato natural de casi todo lo que enseñamos y no lo teníamos (`¿por qué existe la bolsa?`, `¿por qué existe
un banco?`, `¿qué es una acción?`). **Tropicalizado:** el problema en **terracota**, la pieza que lo resuelve en
**mostaza**, y la pieza nueva se resalta en mostaza cuando aparece y se apaga cuando ya es parte del mundo. El
**cenital es la regla** y el **3D a la altura de la gente es la consecuencia**: se alternan a propósito. Y el
entorno mete el siguiente problema (empieza a llover), no la voz. Detalle en `/historia` §4.
**Ojo con el reloj:** caben nueve pasos en 45 s porque van a 203 palabras/min. A nuestras 145 la cadena no cabe.

## El contador, para historias cuyo tema ES un número (JP, 20 nov 2026)
Del mismo short ("¿cuántas veces hay que doblar un papel para llegar a la Luna?"): dos fichas fijas arriba que nunca
se van y suben con la voz (`DOBLECES 0→30`, `GROSOR 0,1 mm→107 km`) mientras el mundo cambia de escala para que el
número quepa, con el objeto clavado en el mismo punto de la pantalla. Funciona porque el espectador **se queda para
ver hasta dónde llega el número**, no por la historia.
**Solo se usa cuando el tema ES una cantidad que crece o se encoge** (interés compuesto, inflación, el 1% de comisión,
cuánto tardas en contar un billón). En una biografía NO va: ahí lo que falta es la gramática de plano, no un contador.
JP lo dijo así: depende del tipo de video. Reglas y los cuatro temas listos, en `/historia` §4.

## Regla del dinamismo en 3D (JP, 19 nov 2026 — vio la primera historia de Kahneman)
"Los personajes no están haciendo mucho." Una escena donde solo se mueve la cámara está mal, aunque el encuadre sea
perfecto. La referencia es la historia de Steve Jobs: en cada escena **pasa algo**. La lista de lo que hay que mover:
- **El personaje actúa**: camina (`walk` + `position`), gira (`rotation.y`), voltea a ver lo que importa (`head`),
  se le caen los hombros (`lean`, `bob`), se encoge de hombros, señala. No basta con `talk`.
- **Un objeto cambia de estado por una causa**: las monedas CAEN sobre el plato y por eso la balanza se hunde; las
  cartas ENTRAN deslizándose; la que gana SE VA volando; la medalla BAJA; el reflejo IMITA al personaje.
- **Los rótulos del mundo 3D aparecen cuando se dicen**, no están puestos desde el cuadro uno.
Dos trampas que ya costaron un render: un objeto que cae sobre otro acaba DENTRO de él si no se calcula la tapa
(usa `getWorldPosition` del grupo, no las coordenadas locales), y lo que baja desde arriba del cuadro pasa por detrás
del rótulo: que llegue pronto a la zona visible (y_px 800–1650) y se quede ahí, en vez de animar el recorrido completo.

## La ola solo va entre lugares distintos (20 nov 2026)
La transición `L.tide()` —la ola con espuma— es de marca y está bien para **cambiar de sitio**. Entre dos escenas que
pasan en el MISMO mundo se siente como un parche en medio de una toma. En esas va **`trans: 'cont'`** en la escena que
sigue, y además hay que **encadenar las cámaras**: la posición y el objetivo con que arranca cada escena continuada
son los que tenía la anterior al terminar. Sin eso, quitar la ola deja un corte seco. Y en un plano continuo los
objetos **se encogen** para salir, no desaparecen de golpe.

## Gráficas y portafolios dentro del 3D (19 nov 2026)
`L.plaque(ancho, alto, dibuja, pw)` da un plano con una textura de canvas: con eso se dibujan **gráficas de línea de
verdad** dentro de la escena, que es lo que JP pidió para la escena de la bolsa. El helper `grafica()` de la historia
de Kahneman es reutilizable: mete el plano en un grupo anclado a la IZQUIERDA, así que **escalando el grupo en x la
línea se va trazando** de izquierda a derecha mientras habla la voz.
Un portafolio en pantalla (teléfono, monitor) va **por sectores, nunca con nombres de empresas reales**: un portafolio
con tickers reales se lee como que estamos diciendo qué comprar, y eso está prohibido.

## La miniatura la hace el render, no se saca del MP4 (20 nov 2026)
Hasta hoy las historias 3D se subían sin miniatura propia y YouTube elegía un fotograma al azar. Ahora
`render3d.js` saca **`miniatura.jpg` a 1080x1920 solo, al terminar el render**, volviendo a dibujar el cuadro del
gancho en el motor (no extrayéndolo del MP4 ya comprimido, que llega lavado). Dos detalles que importan:
- **Va sin la píldora del subtítulo.** El subtítulo del momento sale cortado a media frase ("dos psicólogos
  publicaron un") y en una miniatura se lee como un error. Lo apaga `window.SIN_SUBS` en `lib.js`.
- **El cuadro por defecto es el del gancho**, `min(2.2 s, fin de la escena 1 − 0.4)`: ya entró el rótulo completo y
  los personajes están en cuadro. Para elegir otro: `node engine3d/render3d.js <carpeta> --mini <segundos> --hq`.
Shorts y largos ya la tenían con `scripts/render.js <carpeta> --thumb` (1280x720, lámina diseñada con `renderThumb()`);
esa sigue igual y se corre aparte.

## TODA escena lleva un visual; ninguna es solo texto (JP, 11 dic 2026 — regla dura)

*"Todas las escenas, absolutamente todas, deben tener un visual. Una gráfica, un número que
visualmente aumente o disminuya, un pie chart, una gráfica de acciones, al menos una foto, iconos
que estén en movimiento, o una foto de una persona o de algo real. Siempre tiene que haber algo
visual para que la gente se quede entretenida. No nada más texto."*

En el short del 11 dic **dos escenas eran puro texto** (las dos `statement` sin foto), y otras tres
llevaban foto de fondo en duotono, que esta misma guía ya define como **textura, no imagen**: en la
del teclado y la de la cartera no se distingue qué son. O sea que **5 de 9 escenas no tenían nada
que mirar** mientras la voz soltaba datos.

**Qué cuenta como visual** (JP, 11 dic 2026): una gráfica, una curva de precio, columnas, un
medidor, un número que crece o decrece, **una fórmula dibujada**, una foto de algo real, un logo, o
iconos en movimiento. **No cuenta el texto**, por bien maquetado que esté.
- Tipos que YA son un visual: `curva`, `columnas`, `bars`, `ranking`, `metric`, `waterfall`,
  `price`, `tabla`, `ronda`, `company`, `photo`, `news`, `zoom`, **`formula`**, **`pie`**.
- **`formula` (nuevo, 11 dic 2026)** — una cuenta DIBUJADA, no descrita. JP: *"o una fórmula… no
  puede haber solamente texto, tiene que haber algo"*. La escena 3 de ese short decía "lo que cayó,
  entre lo que quedó" y la pintamos como un titular; era una división y va dibujada como división.
  Claves: `num`, `den`, `result`, `example: {num, den, result}`, `tone`, y los cues `cue_num`,
  `cue_den`, `cue_result`, `cue_example`. Se revela en cuatro tiempos —numerador, la raya que se
  traza, denominador, "= resultado", y por último la misma cuenta con cifras—, que es **justo lo que
  llena una escena de 7 s sin añadir una sola palabra al guion**. Ahí está la salida al dilema de
  "más segundos pero menos texto": el tiempo lo llena el dibujo, no la voz.
  Ojo: con la escena de 4.2 s que tenía el short, `cue_example` caía FUERA de la escena y el
  ejemplo numérico no llegaba a verse. Comprobado al renderizarlo.
- Tipos que son un rótulo y necesitan ganarse el visual: **`statement`**, `hook`, `outro`,
  `catalyst`. Se les pone `bg_image`/`image`, un logo, un número que crece, o un icono vivo.
- Lo revisa `ritmo_check.py` y bloquea la voz.
- **Ya resuelto (11 dic 2026):** los iconos vivos dejaron de ser exclusivos de los largos.
  `ICON`, `VINETA` y `pila()` salieron de `engine/long.js` a **`engine/iconos.js`**, que cargan los
  dos motores. Una escena de rótulo lleva movimiento sin depender de encontrar una foto:
  `"icon": "moneda"` (regalo, tarjeta, billete, vela, moneda, reloj, escudo, paraguas, flecha), con
  `icon_tone`, `icon_size` e `icon_y`, o `"vineta": "tormenta" | "curva"`. Con un visual el texto
  **sube solo** y le deja la mitad de abajo entera, que es la regla de que cada cosa tenga su banda.
- **`pie` (nuevo, 11 dic 2026)** — el pie chart que pidió JP por su nombre. `slices` (máximo 5: con
  más no se lee), `hole` (.52 por defecto, o sea dona), `center` y `center_sub` para el total dentro
  del hueco, `cue_pie`. El pastel se **barre**, no aparece. La leyenda va **debajo**, una fila por
  porción: en 1080 px de ancho las etiquetas alrededor del pastel se enciman, que es justo el
  defecto que JP marcó. Para comparar cantidades entre sí sigue mandando `columnas`.
- **Lo que se aprendió al portarlo:** los dos motores viven dentro de un IIFE, así que su contexto
  `C` y sus ayudantes de dibujo (`rr`, `txt`, `rgba`) son **privados**. `iconos.js` no los ve. Por eso
  recibe sus dependencias explícitamente (`iconosInit`, `iconosCtx`) en vez de dar por hecho un scope
  global, que fue lo que falló a la primera. Y se extrajo en vez de copiarse: un icono arreglado en
  un formato queda arreglado en el otro.

## JP en 3D también se sube a UNA gráfica del short (14 dic 2026)

La regla del 11 nov dice que en un short JP sale **solo en el gancho y el cierre**. La del 20 nov
dice que **toda gráfica lleva personaje**: escalera si algo crece, carrito si hay una curva. En los
shorts 2D las dos no se habían cruzado nunca porque el motor 2D no sabía poner a JP en una gráfica.
Desde la Fase 1 sí sabe, y el conflicto es real. Queda así: **gancho, cierre y UNA escena de
gráfica**, la de la curva. Tres apariciones, no más: el protagonista sigue siendo el tema.
Dos cosas que hay que cuidar al ponerlo ahí:
- `drawHost` se dibuja **fuera** de la transformación de cámara de `drawScene`, así que una gráfica
  que coloca a JP tiene que convertir sus coordenadas con `camPt(s, t, x, y)`. Si no, el muñeco se
  despega del carrito en cuanto la cámara deriva.
- Con el carrito, la caja de la curva sube a `y0 = 930` y JP se dibuja a 200 px. Sin eso le tapaba
  el subtítulo, que es la regla de que cada cosa tiene su banda.

## Nada cuelga de una Y fija si arriba hay texto de largo variable (14 dic 2026)

La regla de la maquetación lo decía desde el 13 nov y aun así dos encimados salieron el mismo día,
los dos por lo mismo, y ninguno se veía en la hoja de QA: aparecieron en los **cuadros del MP4**.
- El antetítulo de `statement` vivía en `y = 520`. Al darle un icono a la escena el bloque de texto
  **sube** (`vivo ? 660 : 840`), y con tres líneas el título empezaba en 557: el antetítulo quedaba
  dentro de la primera línea. Ahora cuelga de ella: `max(330, min(520, y0 - size - 54))`.
- El velo (`scrim`) de una foto a pantalla completa empezaba en `y = 900`, pero con un título de
  tres líneas el antetítulo cae en 964, o sea **sobre la foto limpia**: gris sobre una sala de
  bolsa llena de gente, ilegible. Ahora arranca en `top - 170`, encima del primer elemento.
**Lo que hay que llevarse:** cada vez que una escena gane un elemento nuevo (un icono, una línea más
de título), hay que mirar qué bloque se movió y qué seguía anclado. Y mirar los cuadros del MP4, no
la hoja de QA, que es donde los dos se veían perfectos.

## Cada palabra y cada número necesitan su espacio medido (JP, 11 dic 2026)

*"Hay muchos números y muchas palabras que se transponen con otras. Cada palabra o cada número o
cada objeto debe tener su espacio y estar muy bien medido."*

La regla de la maquetación ya decía que nada se encima, y aun así el short del 11 dic salió con esto
—todo verificado sobre los cuadros del MP4, no sobre el storyboard—:
- **El contador de `metric` se dibuja DETRÁS del subtítulo.** El "900%" gigante en gris claro quedó
  tapado por el párrafo y en pantalla se lee **"0%"**. Un número grande y un bloque de texto no
  pueden compartir la misma banda vertical.
- **Una píldora de subtítulo fantasma** quedó medio borrada encima del medidor de bandas, que no
  llegó a verse.
- **La columna de "dos tercios" se quedó sin su 200%.** El valor solo se escribe cuando la columna
  llega arriba (`k > .9`) y la escena cortaba antes: dos columnas rotuladas y una muda. Es el mismo
  defecto que las escenas cortas, visto desde la gráfica.
- **Las etiquetas del eje X salieron en tres tamaños distintos** y apretadas, pese a la regla de que
  un nombre se mide contra el más largo de la lámina.
- **`Cae un tercio, sube 50%`** partió en dos líneas dejando el "50%" solo, en otra tipografía y otro
  color: se lee como dos frases.
- **El outro amontona cinco bloques**: la pregunta, el handle, la firma, la ficha de datos, el aviso
  legal y el crédito de foto, con JP en 3D encima.
**La regla operativa: una lámina lleva UN protagonista.** Si hay un número grande, el texto se aparta
de su banda; si hay gráfica, el rótulo vive arriba y no la invade; el crédito de foto, el aviso legal
y la firma no comparten esquina con nada. Y se comprueba **en los cuadros del MP4**, uno por escena,
no en `qa.jpg`.

## El mínimo de 1600 px es de NITIDEZ, no una aduana de descarga (11 dic 2026)

JP preguntó por qué un short llevaba una sola foto repetida cuando los anteriores llevaban
varias. Fui a verlos: **las fotos de Black Friday, Cuervo, TTWO y los dos largos miden 960 y
1024 px**, de stocksnap y rawpixel. Yo había convertido la regla de los ≥1600 px en una
condición para *bajar* una foto, y con ese filtro rechacé todos los resultados — incluidas
las fotos exactas que el canal ya usaba. **Ningún video anterior habría pasado ese filtro.**
- La regla de JP (11 nov 2026) habla de **nitidez y encuadre limpio**: sujeto solo, sin ruido
  de fondo, nada de fotos de calle cargadas. No es un umbral de descarga.
- Una foto de 960 px llena un lienzo de 1080 de ancho. Para duotono y fondo, sobra.
- **La vía que funciona desde este contenedor:**
  `https://api.openverse.org/v1/images/<id>/thumb/?full_size=true` → 960 px, sin 403 ni 429.
  El CDN de stocksnap responde 403 sin Referer, rawpixel entrega 1024, y Wikimedia da 429.
- Es la lección del 6 dic otra vez: **di por imposible algo que solo estaba mal filtrado por mí.**
  Antes de decirle a JP que algo no se puede, mira si los videos anteriores ya lo hacían.

## No hay fotografía de PERSONAS con licencia libre (11 dic 2026)
JP pidió "fotos de gente desesperada". Seis búsquedas en Openverse con licencia comercial
devolvieron **un solo resultado, irrelevante**. Objetos, escritorios, calculadoras y lugares sí
hay; personas con cara y emoción, prácticamente no. Y de 13 candidatas, **7 eran clipart o
ilustración**, no fotografía. Si una pieza necesita una persona, se la pedimos a JP.

## El duotono solo funciona sobre fondo OSCURO (11 dic 2026)
`bg_image` sin `bg_full` pinta la foto en escala de grises teñida con el color del tema. Sobre
`blue` o `negro` da textura. **Sobre `sand` el velo es arena al 87% encima de una foto clara: queda
una mancha beige**, más fea que la lámina limpia. Regla: las fotos en duotono van en las láminas
oscuras; las de arena van limpias.

## Una foto horizontal de fondo en un vertical es TEXTURA, no imagen (11 dic 2026)
Las fotos de banco son 3:2 (relación 1.5) y el lienzo del short es 0.56. Puestas de fondo, `cover`
recorta **el 73% del ancho**: una cartera vacía deja de leerse como cartera y queda como cuero. Sirve
para romper un fondo plano, no para "enseñar" algo. Si la foto tiene que **decir** algo, va en una
escena `photo` con `layout: framed` o `card`, que es lo que hacían los videos que gustaron.

## Columnas verticales y curvas inventadas: ya están en el motor 2D (11 dic 2026)
La regla del 20 nov pedía **columnas verticales con eje X y eje Y** para comparar cantidades, y
llevaba tres semanas existiendo solo escrita: el motor 2D únicamente sabía barras horizontales
(`ranking`) o columnas cableadas a datos trimestrales (`bars`). JP la volvió a pedir el 11 dic.
- **`columnas`** — `rows: [{name, value, tone?, text?, cue?}]`, `suffix`, `base`, `bar_w`. Eje Y con
  rejilla rotulada, eje X grueso con una marca por categoría, el valor **no se escribe hasta que la
  columna llegó arriba**. Es la gráfica para comparar; `ranking` queda para listas con logo.
- **`curva`** — `points: [v, ...]` en línea (no de data.json, o sea sin empresa real) y
  `marks: [{i, label, sub, tone, cue, dir}]`. El tramo que baja se dibuja en terracota y el que sube
  en negro. Reaprovecha `lineChart`, que ya aceptaba los puntos por parámetro.
- Los dos caen por defecto en tema `sand`.
- **Las etiquetas de una curva se enciman si las dos apuntan al mismo lado:** la del fondo va con
  `dir: -1` (arriba del punto) y la del final con `dir: 1`, o chocan con el pie de fuente y con el
  subtítulo. Y el `note` de una `curva` cae donde ya vive el pie: o uno, o el otro.

## El medidor de `metric` estaba dibujado para fondo CLARO (11 dic 2026)
La aguja, su marcador y la línea de referencia iban en `B.negro` y las etiquetas de banda en gris:
sobre una lámina `negro` o `blue` **desaparecían**. Ahora se adaptan al fondo y la barra de bandas
subió de 20 a 28 px. Otro caso de "una regla solo existe donde está cableada".
Y el **`verdict` no puede repetir la etiqueta de su propia banda**: sale el mismo texto dos veces,
encimado. Si la banda ya dice "Casi imposible", el veredicto sobra.

## Las barras de `ranking` estaban topadas a 250 px (11 dic 2026)
De los 1080 del lienzo. Comparando 25% contra 400%, la fila chica quedaba en una rayita y la lámina
se veía vacía. Ahora acepta `bar_x` / `bar_w` opcionales; sin ellos nada cambia.

## JP en 3D y el crédito de la foto pelean por la misma esquina (11 dic 2026)
El crédito va **abajo a la izquierda en todas las escenas**. Poner a JP en `bl` lo tapa. En cualquier
escena con foto, JP va en `br`.

---

# 4. Audio: voz, aire y música

## Regla del aire (JP, 14 nov 2026 — oyó demasiadas pausas en el short de Nubank)
El cambio de pantalla **absorbe** la pausa del punto final, no se le suma: antes se encadenaban 0.6 s + 0.6 s y quedaba 1.2 s de
silencio entre TODAS las escenas (13 s muertos en un short de 88). Ahora el hueco es el mayor de los dos (`no_voice.py`), y la cola
después de la última palabra es de 1.4 s, no 2.2 (`build_timeline.py` → `TAIL`). Si un video se pasa de formato, lo primero que se
revisa es el aire, no el guion.

## Regla de la mezcla (JP, 19 nov 2026)
**La música va al 60% del nivel de la voz, medido, no a ojo.** Estaba en 8% y JP casi no la oía. Lo controla
`make_audio.py --musica N`, y la mezcla imprime el balance real en dB durante los tramos hablados: para las historias
3D, `--musica 2.50` da el 60%. El ducking de la historia es más suave que el de un short, para que la partitura no
desaparezca bajo la voz. Verifica siempre después de mezclar: pico por debajo de −0.5 dBFS y ninguna palabra con el
audio tapado.

## La partitura se ancla al FINAL, no a la escena 7 (JP, 20 nov 2026)
`music3d.py` se escribió para historias de 8 escenas y colgaba su acorde de cierre en `S(7)`. En la historia de
Kahneman, que acabó con 10 escenas, eso dejó **16 segundos de un órgano sostenido** después de que la música ya había
terminado: JP lo describió como "aturde". Ahora el arco se cuenta **desde el final** (`S(N-3)`, `S(N-2)`, `S(N-1)`) y
el acorde de cierre entra en `max(S(N-1), DUR - 5.5)`, así que dura ~5.5 s con cualquier número de escenas (con 8 da
exactamente lo mismo que antes). **Al cambiar el número de escenas, revisa el balance de la mezcla otra vez**: con la
partitura más densa al final, el mismo `--musica` subió del 61% al 71%.
Cómo se verifica sin oír: mide los ataques de piano por segundo en los últimos 20 s (`music3d.score(...)`, picos por
encima de 2.5× la media del segundo). Si los últimos segundos marcan "solo órgano", el cierre está colgado.

## El tiempo de un efecto es una FRACCIÓN, nunca segundos (27 nov 2026)

JP, oyendo la historia del interés compuesto: *"hay sonidos de más, de fondo, que no hacen sentido porque no hay
ningún cambio de escena ni nada."* No sobraban: **sonaban en la escena equivocada**.

En `story.js` cada escena declara `sfx: [[t, nombre, volumen?, duración?]]` y **`t` es una fracción de la escena
(0..1)**, porque `engine3d/player.js` la convierte con `t_absoluto = t0 + t × (t1 − t0)`. Yo los escribí en
segundos, así que `[[2.4, 'wave']]` se leyó como "240% de la escena" y cayó dos escenas más adelante. Nueve de
once efectos sonaban fuera de su sitio, incluido uno **después de que acababa el video**.

Cómo se comprueba en diez segundos, y hay que hacerlo siempre antes de mezclar: `build/sfx.json` trae el tiempo
ya convertido. Si algún efecto cae fuera de su `[t0, t1]`, están en segundos.

```python
for sc in json.load(open('build/sfx.json'))['scenes']:
    for e in sc['sfx']:
        assert sc['t0'] <= e[0] <= sc['t1'], f"{sc['id']}: {e[1]} se sale"
```

Y lo segundo que oyó JP: `make_audio.py` metía una **"ola" automática en CADA frontera de escena**, incluso entre
las marcadas `trans: 'cont'`, donde la cámara no corta. Nueve "whooshes" sin nada que los justifique. Corregido:
el `TIMELINE` ahora lleva `trans` y la ola **solo suena en cortes de verdad**, como ya mandaba la regla de la casa
("la ola solo va entre lugares distintos").

## `pace3d.py` deja una bandera que MATA la narración (27 nov 2026)

JP: *"tampoco hay audio, la narración ya no está."* Y era cierto: el MP4 llevaba música y nada más.

`pace3d.py` y `no_voice.py` escriben **`audio/NO_VOICE`** (es el flujo en el que JP graba encima), y
`make_audio.py` lo lee y **mezcla solo la cama musical**. Yo corrí `pace3d.py` nada más para regenerar
`narration.txt` con una frase cambiada, y de paso volvió a armar la bandera. Nadie la quitó, y el
render salió mudo de voz.

Corregido donde toca: **`process_voice.py` borra `NO_VOICE` al producir `voice.wav`**, porque llegar
ahí significa que sí hay voz. Y la comprobación de diez segundos antes de renderizar: `make_audio.py`
imprime `balance hablando: voz −X dB · música −Y dB` **solo cuando hay voz en la mezcla**. Si esa
línea no sale, el video va a salir sin narración.

## Regla de la toma única (JP, 17 nov 2026)
**La voz de IA se genera en UNA sola llamada, nunca por piezas.** Cada envío tiene su propia entonación y energía, así
que en los cortes se oye un cambio de voz; JP lo notó en el largo de Apple, justo donde terminaba cada pieza. El límite
de un envío son **5,000 caracteres**: si el guion no cabe, se recorta el guion, no se parte el audio. Ojo: `tts_prep.py`
parte en piezas para el flujo viejo; usa su texto concatenado con `\n\n` y mándalo completo. Y borra `voice_raw.mp3`
antes de reprocesar: `process_voice.py` lo reutiliza si existe y ignora las piezas nuevas.

## Regla de la voz de IA en historias 3D (19 nov 2026)
Una historia 3D con voz de IA **no usa `pace3d.py`** (que estima por sílabas para la voz de JP). Usa `scripts/voz3d.py`,
que sincroniza escenas y subtítulos con los tiempos reales de `build/whisper.json`. El flujo completo:
1. Sacar los `cap:` de story.js y convertir números a palabras **conservando la puntuación** (`¿ ? , .`): `spoken()` sola
   se come los signos y la voz pierde la entonación de pregunta. `voz3d.py` documenta el convertidor.
2. **Una sola llamada** a `vidiq_voiceover_generate` (regla de la toma única) → `audio/voice_raw.mp3`.
3. `storyboard.json` con `{"format":"long"}` en la carpeta, para que `process_voice.py` deje el ritmo natural
   (tempo 1.0, pausas amplias) en vez del recorte agresivo de short. Sin eso, la historia sale acelerada.
4. `voz3d.py <carpeta> --aire 0.7` — Francisco lee a ~162 palabras/min, demasiado rápido para una historia: `--aire`
   mete silencio **entre escenas, nunca dentro de una frase**, y deja ~145 palabras/min.
   Tres cosas que costaron varias vueltas y por eso están como están (19–20 nov 2026):
   - Los límites entre escenas salen de la **alineación con difflib**, no de contar palabras por escena. Whisper no
     parte igual que el guion (oye "Amostversky", escribe "1979" donde el guion dice el año en palabras), así que
     contar desplazaba los cortes a media frase y el silencio caía dentro de una palabra.
   - El corte se **pega al punto más callado de la onda** cerca del límite: los tiempos de whisper son aproximados y
     la cola de la última palabra suele seguir sonando después de su t1.
   - Si no hay ningún punto callado cerca, ese corte **se salta**. Mejor una escena sin aire que una palabra partida.
   Al final `voz3d.py` verifica que toda palabra **anclada** tenga audio donde dice tenerlo y truena si no. Solo las
   ancladas: las interpoladas no tienen tiempo real contra el cual comparar y daban falsas alarmas.
5. `make_audio.py` → `render3d.js`.
**Pendiente de calibrar con el oído de JP (20 nov 2026):** JP trajo tres shorts de referencia que le gustan y los tres
van mucho más rápido que nosotros — **190, 177 y 197 palabras/min** — y el de 197 no es un arranque: son 150 palabras en 46 s del video
completo, el de las 206 mil likes —, contra las **145**
que deja `--aire 0.7`. Tres de tres ya es un patrón, no una muestra. El `0.7` lo elegí yo por criterio propio y la
evidencia dice que me quedé corto. **No lo cambio sin que JP oiga las versiones**, porque es su canal y su oído; y
probarlo es gratis: `--aire` se aplica sobre `voice.wav`, que sale de `voice_raw.mp3`, que ya está pagado.
Ojo: `--aire` se aplica una sola vez sobre `voice.wav`; para repetirlo hay que volver a correr `process_voice.py`.

## Cambiar solo el audio no exige volver a renderizar (20 nov 2026)
Si el arreglo es de mezcla —nivel de música, aire, partitura— el video no cambia. Se rehace `make_audio.py` y se
sustituye la pista con `ffmpeg -i video.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k
-shortest salida.mp4`. El flujo de video se copia tal cual, así que son segundos en vez de los ~35 min de un render.

## La cama de un SHORT necesita `--musica` explícito (11 dic 2026)
`make_audio.py` sin el flag deja la cama de un short **al 7% de la voz**, que es exactamente el
defecto que JP marcó el 19 nov ("estaba en 8% y casi no la oía"). El `2.50` documentado es de las
**historias 3D**; en un short no aplica, porque `cama_mul` solo se usa cuando `MUS` no es `None`.
- Medido en el short del 11 dic: **`--musica 8.2` → 60% exacto.**
- **No se copia el número: se mide.** La línea `balance hablando: … música a N% de la voz` sale en
  cada mezcla. Si no dice ~60%, se ajusta y se vuelve a mezclar — es gratis y no toca el render.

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

### Las dos tareas diarias están APAGADAS hasta el 17 dic (14 dic 2026)

`PIEZA 1` (`trig_01MjUJ7byifqmqBMCrtV3CaW`, 7:43 CDMX) y `PIEZA 2`
(`trig_016D8kyskBTwrvNy7uedm7QT`, 15:26 CDMX) se apagaron el 14 dic con el OK de JP, por dos
razones que se acaban juntas: los cuatro slots del 14 y el 15 ya están llenos con las piezas
re-renderizadas, y del 15 al 16 no hay créditos para una voz. **Hay que volver a encenderlas el
jueves 17 de diciembre**, cuando el plan ya renovó; si no, el canal se queda sin piezas nuevas.
Apagar una tarea no borra su prompt ni su historial: `update_trigger` con `enabled: true` la
devuelve a su horario.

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

## La rama `costa-studio-finance` no existe (11 dic 2026)

El proyecto vive en **`main`**. La rama que nombran CLAUDE.md y casi todas las tareas programadas
—`costa-studio-finance`, y antes `costa-studio`— **no está en el remoto**: solo hay `main` y las
ramas `claude/*`. Cualquier tarea que empiece con `git checkout costa-studio-finance` falla en el
primer paso, y su `last_run: SUCCEEDED` no lo delata, porque eso solo dice que el disparo se
entregó, no que el trabajo saliera.
Y una trampa de las tareas programadas: **el prompt de una tarea solo se puede editar desde la
conversación en la que esa tarea publica.** Desde otra sesión `update_trigger` rechaza el cambio de
prompt (el nombre, el horario y el encendido sí se pueden). Las tres tareas que quedaron con la rama
vieja —el borrador del largo del lunes, la historia 3D puente del miércoles y la revisión de números
del día 9— hay que arreglarlas desde su propia conversación.

## El contenedor nuevo no trae `faster_whisper` (11 dic 2026)
`process_voice.py` truena con `ModuleNotFoundError` **después** de haber gastado la voz. Se instala
con `pip install faster_whisper` (trae ctranslate2, av y tokenizers; ~1 min). Conviene dejarlo en el
script de arranque del entorno para no descubrirlo con la voz ya pagada.

## Un ancla no puede depender de la conversión de números (11 dic 2026)
Puse `cue_value: "noventa"` para un `say` que dice "90%". `tts_prep.py` lo convierte antes de mandarlo
a la voz, así que whisper sí oye "noventa"… pero `build_timeline.py` resuelve los cues contra los
tiempos que tenga, y con el teleprompter el ancla no aparece: `⚠️ cue no encontrado`. **Elige una
palabra que exista igual escrita y hablada** ("necesita"), y revisa siempre esa línea de avisos.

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
