---
name: largo
description: Produce el video largo semanal (6–7 min, 16:9) de Costa Studio Finance, by JP Armendáriz, listo para que JP solo le ponga su voz — guion con datos verificados, storyboard, render 1920x1080 con teleprompter, miniatura y youtube.md. Úsala cuando digan "/largo", "haz el video largo de la semana", "produce el video del domingo", o cuando la tarea programada de los lunes lo pida.
---

> # 🎬 TODO VA EN EL 3D NUEVO (JP, 1 ene 2027) — esto manda sobre lo que diga abajo
> *"Actualiza absolutamente todo para que mantengamos este diseño en 3D."* Ninguna pieza nueva sale de `engine/` ni de `engine3d/`.
> 1. `guion.md` + `montaje.json` (texto, fuentes, efectos) + `escenas.py`, copiando `finance-videos/videos/2027-01-08-REFRI/`.
> 2. Voz: Francisco **actuado**, UNA llamada con etiquetas (`reglas/audio.md`). Transcribir → `build/palabras.json` → cortar escenas.
> 3. `python3 blender3d/taller.py prueba …` → `qc` → `render` → `hoja` → `monta`. Sin `qc` limpio, el render se niega.
> 4. Las gráficas son objetos: tabla "antes → ahora" en `finance-videos/blender3d/LEEME.md`.
> **Este formato:** en pausa hasta febrero. El primero sale del short que haya ganado, a 1280×720 con las mismas escenas reencuadradas.
> Lo que sigue abajo sobre storyboard, motores viejos y `process_voice.py` es historia: sirve para entender piezas ya publicadas.

> # 🔁 CAMBIÓ EL 1 ENE 2027 — esto manda sobre lo que diga abajo
> **Una sola aprobación por semana** (mensaje del lunes) en lugar de las puertas pieza por pieza, y lo aprobado se publica
> solo. Calendario nuevo: 3 shorts por semana; largos en pausa hasta febrero. Los personajes nuevos salen de `blender3d/`.
> Lee `finance-videos/reglas/ANTES-DE-EMPEZAR.md`: con esa hoja basta para planear.

> **ANTES DE EMPEZAR, abre `finance-videos/CLAUDE.md`** (el mapa) y de ahi el archivo que toque:
> `reglas/editorial.md` para el guion | `reglas/maqueta-3d.md` + `reglas/defectos.md` para cualquier maqueta 3D |
> `reglas/audio.md` para la voz y la mezcla | `reglas/produccion.md` para entregar.
> **Esta skill es el FLUJO** (los comandos en orden y lo propio del formato), no el reglamento.

> # ⚠️ LEE ESTO PRIMERO: `finance-videos/plan/anatomia-formatos.md`
> Ahí está **qué debe llevar** cada pieza. Este skill es **cómo** se hace.
>
> # 🚦 LAS DOS PUERTAS Y EL CHECKLIST (JP, 27 nov 2026 — manda sobre todo lo demás)
> La historia del interés compuesto se llevó el **32% de los créditos de la semana de JP** en **seis
> renders**, porque las correcciones llegaron después de renderizar en vez de antes.
> **1) `guion.md` con el formato de `finance-videos/plan/guion-de-rodaje.md` → OK de JP → recién
> entonces se construye. 2) Hoja de QA + cuadros sueltos → OK de JP → recién entonces voz y render.**
> "Haz el contenido de hoy" **no** es la luz verde de ninguna de las dos.
> **Antes de gastar máquina, corre el CHECKLIST ANTES DE RENDERIZAR** de
> `finance-videos/plan/anatomia-formatos.md` (sección "Limpieza visual y eficiencia"), que es donde
> viven las reglas de capas, bandas, data labels, estado, audio y verificación, comunes a los 4 formatos.
> **Y nunca renderices para comprobar algo que un cuadro suelto prueba:** un cuadro cuesta ~40 s y cero
> créditos; un render completo, 36–68 minutos. Junta las correcciones, verifícalas en cuadros, y
> renderiza UNA vez.
>
> **Traducción a 16:9:** las bandas cambian de proporción pero la regla no — el teleprompter y la firma
> tienen su franja y nada se mete ahí. `scripts/render.js` todavía NO verifica que el MP4 no salga
> truncado (`render3d.js` sí): comprueba la duración con `ffprobe` antes de entregar.
>
> **El gancho:** hasta 15 s, pero **en los primeros 5 ya se dijo qué va a aprender el espectador**. Nada de presentarse
> antes de prometer.
> **El tema y el título se eligen con `keyword_research` de vidIQ, no por intuición** (20 nov 2026): la búsqueda es el
> mejor tráfico del canal, con 68.4% de retención y 61 s de duración promedio, y hoy se elige a ciegas.
>
> **El largo NO es negociable:** la historia 3D del jueves anterior lo anuncia en pantalla con un pizarrón.
> Su borrador (guion, visuales y fuentes verificadas) empieza **el lunes anterior**.
> **Voz de JP (obligatorio en todo guion):** antes de escribir, lee `finance-videos/plan/voz-jp.md` y redacta con ese tono. El guion no debe sonar a IA.


# /largo — video largo semanal (Costa Studio Finance)



Proyecto: `finance-videos/` (todo se ejecuta desde ahí: `cd finance-videos`). Usuario: **Juan Pablo Armendáriz (@jparmendariz)**;
escríbele en español, corto y claro. Lee antes: `plan/PLAN.md` (§0 marca y conflictos de interés, §4 formato, §6b monetización),
`plan/calendario-largos.md` y `plan/clientes-agencia.md`. **vidIQ sí se usa** para elegir tema y título (`keyword_research`, `score_title`); la voz de IA solo si JP la pide (~141 créditos).

### Gráficas con personaje y una sola paleta (JP, 20 nov 2026 — vale para todos los formatos)
- **Ventas / algo que crece → el personaje SUBE escaleras**, un escalón por periodo (el estilo de Steve Jobs).
- **Una curva con movimiento → el personaje va EN UN CARRITO** sobre la línea (el estilo de SpaceX).
- **Comparar dos cantidades → columnas VERTICALES con eje X y eje Y visibles**, no barras horizontales.
- **Una gráfica donde solo se mueve la línea está prohibida.**
- **Un video entero lleva UNA paleta.** Los mundos cambian de luz y de valor, no de familia de color: naranja
  profundo → naranja medio → naranja claro, nunca naranja → beige → blanco. Mira la hoja de QA entrecerrando los
  ojos: si un cuadro parece de otro video, está mal.
- **Máximo 6–8 efectos de sonido en toda la pieza**, ninguno repetido seguido, y la "ola" solo al cambiar de mundo.

## 0. Preparar
```bash
bash scripts/setup.sh
D=AAAA-MM-DD            # domingo de publicación (la semana del calendario)
mkdir -p largos/$D/data
```
Si `largos/$D/*_largo.mp4` ya existe, no lo rehagas.

### Antes del gancho: busca los titulares (JP, 20 nov 2026)
**Obligatorio en toda pieza sobre una noticia, ANTES de escribir la primera frase.** Busca en español y en inglés
(El Financiero y CNN en Español pesan más para nuestro público que CNBC). Anota tres listas:
- **Lo que dijeron TODOS** → con eso se ABRE. Si el espectador no reconoce la historia en 3 segundos, desliza.
- **Lo que dijo CASI NADIE** → ese es el cuerpo y la razón para quedarse.
- **Las cifras en las que los medios NO coinciden** → alerta roja: se verifican con fuente primaria o se omiten.
**La fórmula: lo que ya oyeron + el giro que no.** Y si engancha con algo que el canal ya publicó, mejor.
Los titulares eligen el ÁNGULO; los números siguen saliendo de la fuente primaria. Un titular nunca es la fuente de
una cifra.

## 1. Investigar y verificar (WebSearch; fuentes primarias cuando se pueda)
- Toma de `calendario-largos.md` la semana $D: título, búsqueda objetivo, gancho, capítulos, visuales y datos a verificar. (La columna
  "short derivado" quedó obsoleta el 13 nov 2026: ese puente lo hace ahora la **Historia 3D del JUEVES**, con el mismo tema del largo.)
- Cada número del guion sale de una fuente que anotas en `largos/$D/fuentes.md` (URL + dato). México: Banxico, INEGI, CONSAR, SAT, CNBV, BMV.
  Empresas: reportes en la SEC o de la empresa. Estudios (Behavioral Finance): el paper original o una fuente académica seria;
  nada de estudios retractados.
- Datos de mercado: `python3 scripts/fetch_data.py TICKER largos/$D/data` (empresa) y
  `python3 scripts/fetch_series.py SIMBOLO DESDE [1mo|1wk|1d] largos/$D/data/x.json` (series para gráficas: ^GSPC, ^IXIC, ^MXX, ^N225, MXN=X…).
  Si Yahoo responde 429, reintenta con espera creciente.
- Si la empresa del tema está en `clientes-agencia.md`, decláralo en el guion y la descripción (o avisa a JP).

## 2. Guion + storyboard (`largos/$D/storyboard.json`)
```json
{ "format": "long", "slug": "que-es-una-accion", "title": "…", "intro_title": "Introducción",
  "thumbnail": {"lines": ["¿QUÉ ES UNA", "ACCIÓN?"], "emphasis": "acción", "big": "×108", "big_sub": "Apple desde 2009", "big_tone": "up"},
  "scenes": [ {"type": "…", "say": "…", …} ] }
```
Ejemplo completo y probado: `largos/2026-11-15/storyboard.json` (úsalo como plantilla de ritmo y estilo).

**Estructura (PLAN §4):** gancho (≤15 s) → la promesa en una línea → **presentación de JP** (escena `personal`, una frase) → 3–4 capítulos (cada uno abre con
escena `chapter`) → error común / mito → resumen en 3 puntos (`list`) → `outro` con pregunta y el tema de la próxima semana.

### El primer minuto decide todo (dato real del canal, 13 nov 2026)
La audiencia se va **al minuto**, dure el video 3 o 9 minutos: la retención del largo de "¿Qué es una acción?" (8:38) fue de 11.6% y el
tiempo visto, 1:00. Por eso:
- **Un dato o un ejemplo concreto en los primeros 15 segundos.** Nada de introducciones teóricas, definiciones ni saludos largos; la
  presentación de JP va DESPUÉS del gancho y dura una frase.
- Enseguida, **la promesa de la estructura en una línea**: "en 6 minutos vas a saber qué mueve el precio, cómo leerlo y qué hacer con eso".
  Le da al espectador una razón concreta para pasar del primer minuto.
- Nada de "antes de empezar", "suscríbete" ni contexto largo en la apertura: el CTA va al final.
- Al revisar el guion, léete solo el primer minuto: si en ese minuto no hay ni un dato sorprendente ni un ejemplo, reescríbelo.

**Reglas de escritura** (voz de JP): español de México, tuteo, frases cortas, tono sereno, números con dígitos ("26%", "10,000 dólares"),
decimales solo en pantalla. Una idea por pantalla: cada `say` ≤ 45 palabras (≈ 6–18 s). Total **720–850 palabras** (6–7 min al ritmo de lectura de JP; cambio del 13 nov 2026, antes 9–11 min: la audiencia se va al minuto, así que el largo se concentra).
Nunca recomendar comprar/vender; cerrar siempre con "contenido educativo, no asesoría financiera". Los `cue` son palabras del `say`
de esa misma escena (evita números como cue si puedes).

**Todo se lee tal cual (regla de JP):** el video se sube como está, con la voz de JP encima. Por eso NO hay pantallas de
"habla libre", indicaciones ni temporizadores: **cada escena lleva su texto completo en `say`** y lo que se ve en pantalla es parte del
video para la audiencia. Incluye siempre:
- **NADA de presentación al inicio (JP, 28 nov 2026).** Se quitó para siempre: "soy JP Armendáriz y esto es Costa
  Studio Finance" no va en ningún largo. El video arranca con el gancho y se queda en el tema; quién habla ya está en
  la firma de pantalla y en el canal. (Me lo pidió una vez, no lo anoté aquí, y volvió a salir en el largo del 29.)
- Una escena `personal` a mitad del video con una **pregunta a la audiencia** ("Ahora piénsalo tú: …") que invite a comentar.
- **Nunca inventes datos personales de JP** (edad, experiencias, cuánto invierte, anécdotas). Usa solo lo que sabemos: su nombre, que
  hace Costa Studio Finance (división de finanzas de la agencia Costa Studio) y que comparte lo que aprende sobre inversiones.
- Protección contra la política de contenido no auténtico: su voz real, guiones originales y variedad de pantallas entre semanas.

### Si el largo va en maqueta 3D (motor `engine3d/`): lo divertido y las bandas (JP, 14 dic 2026)
Un largo de 6–7 minutos en 3D se cae por aburrimiento antes que por un error de dato. Dos cosas lo sostienen:

**Lo divertido se programa, escena por escena, antes de renderizar.** *"Hazlo divertido… la gente en el salón de
aulas, cuando no entienden algo, salen signos de exclamación o signos de interrogación. Como call outs."* Cada
mundo lleva **su propio gag**, y los gags de rótulo (`?`, `!`) solo donde hay público; en los demás el gag es de
acción: alguien que se columpia, un perro que cruza, alguien que se asoma detrás de un poste, una luz que falla.
Un mundo sin nada que se mueva por su cuenta se lee como una foto por mucho que el protagonista hable.

**Las bandas del cuadro se declaran, no se improvisan.** Arriba el título, en medio el dato o la gráfica, abajo el
teleprompter, y la firma donde no choque (`w.firmaAbajo` cuando la cámara mira a un marco). El orden para probar
dónde cae un rótulo es siempre: **primero que no choque con el teleprompter, después que no corte a quien actúa.**
Y si una banda del pizarrón se queda vacía escena tras escena, el pizarrón se ve desértico: o entra ahí la gráfica,
o entra el dato, o se cierra el encuadre.

**Y antes de cada render: `node engine3d/qc3d.js <carpeta>` en CERO errores.** Un cuadro suelto
(`--at <seg>`) cuesta 20 segundos y cero créditos; el render completo, casi una hora.

### Tipos de escena (motor `engine/long.js`, 1920x1080)
Comunes: `kicker`, `title`, `subtitle`, `theme` ("blue" | "sand" | "white"), `say`, `cue*`.
- `hook` (azul): `title`, `value` (número o texto), `prefix`, `unit`, `decimals`, `signed`, `tone`, `caption`, `question`, `cue_value`, `cue_question`.
- `statement` (azul por defecto): `text`, `emphasis` (palabra(s) en serif mostaza), `sub`, `size`.
- `chapter` (azul): `number`, `title`, `sub`, `chapter_name` (texto del capítulo de YouTube).
- `personal` (azul): `kicker`, `title` (frase grande en serif), `sub`, `say` (texto completo que JP lee). Sin `adlib`.
- `bignum`: `label`, `value`, `prefix`, `suffix`, `decimals`, `signed`, `tone`, `sub`, `cue_value`, `cue_sub`.
- `list`: `items` [{`text`, `sub`, `tone`, `cue`}] (≤ 4 en una columna; 5–8 en dos).
- `compare`: `items` [{`label`, `value`, `sub`, `tone`, `highlight`, `cue`}] (2–3 tarjetas).
- `line`: `series` [{`name`, `points` [[fecha|etiqueta, valor]…], `tone`, `cue`}] o `use_price: true` (+ `sessions`) con data.json;
  `prefix`, `suffix`, `decimals`, `axis_decimals`, `zero`, `y_min`, `y_max`, `x_labels` (índices), `x_fmt: "raw"` (etiquetas tal cual),
  `annotations` [{`date` o `i`, `label`, `sub`, `tone`, `cue`, `dir` (-1 arriba, 1 abajo), `len`}] (máx. 3; prefiere `dir: -1`).
- `bars`: `items` [{`label`, `value`, `value2`, `tone`, `display`}] (+ `stack: true`, `legend` [a, b]) o trimestres de data.json
  (`quarters` para sobrescribir); `prefix`, `suffix`, `decimals`, `cue_bars`.
- **Regla de JP (11 nov 2026): siempre que el largo hable del estado de resultados, márgenes o cómo gana dinero una empresa, lleva una `cascade`** (de ingresos a utilidad neta; detalle en `/short` §1e).
- `cascade` (estado de resultados): `items` [{`label`, `value`, `kind`: "total"}]; el 1º es el total inicial, los demás restan salvo `kind: "total"`.
  Se ve igual que en los shorts (`/short` §1e): % sobre las ventas arriba, monto debajo, negativos entre paréntesis y nunca con signo.
- `donut`: `slices` [{`label`, `value`, `tone`, `cue`, `display`}], `center`, `cue_donut`.
- `metric`: igual que en shorts (P/E, PEG, ROE con `scale` y bandas; ver skill /short).
- `quote` (azul): `text`, `author`, `source`.
- `formula`: `parts` [{`t`, `op`: true para ÷ = → ×, `tone`, `cue`}], `sub`, `cue_sub`.
- `timeline`: `events` [{`date`, `label`, `sub`, `tone`, `cue`}] (3–6).
- `table`: `headers`, `rows`, `highlight` (índice), `row_cues`.
- `news`: `bullets` [{`text`, `sub`, `tone`, `cue`}], `source`.
- `catalyst` (azul): `date`, `label`, `sub`, `cue_date`.
- `outro` (azul): `question_a`, `question_b`, `cue_a`, `cue_b`, `cta`, `sources`.
- `photo` (foto real): `image`, `layout` ("full" foto a pantalla completa con texto abajo · "split" texto a la izquierda y foto a la
  derecha · "logo" logo grande; los logos SIEMPRE en PNG transparente, se dibujan sin recuadro sobre el fondo — solo llevan
  ficha blanca si son tan claros que se perderían; `"logo_card": true` la fuerza), `kicker`, `title`, `caption`, `focus` [x, y], `cue_title`, `cue_caption`.
- `bg_image` (cualquier escena): foto de fondo en duotono del color del tema. `thumbnail.bg_image` también funciona.

### Imágenes reales (obligatorio: 10–20 por video)
Que hagan sentido con la historia: logos y tiendas de las empresas que mencionas, sedes, productos, personajes (Buffett,
Kahneman…), lugares históricos (Wall Street, la Bolsa Mexicana, Banxico), objetos (billetes, certificados de acciones).
Mismo proceso y reglas que en la skill `/short` §2b (`scripts/fetch_images.py`: `icon`, `logo`, `commons`, `search`/`pick`, `add`;
solo licencias libres o salas de prensa; nunca IA de marcas o personas reales; mira cada imagen antes de usarla).
- Úsalas para **romper la monotonía**: una escena `photo` cada 1–2 minutos (al abrir un capítulo o al presentar una empresa,
  persona o lugar) y `bg_image` en ganchos, citas y capítulos. No tapes gráficas con fotos.
- Créditos: en `youtube.md` pega la lista de `python3 scripts/fetch_images.py credits largos/$D` (y copia a `fuentes.md`).

```bash
python3 scripts/script_check.py largos/$D      # debe salir ✅ (palabras, capítulos, escenas ≤ 45 palabras)
```

**Calidad de las imágenes:** aplica la regla de `/short` §2b ("Calidad de las imágenes"): nítidas (≥ 1600 px), limpias, con el sujeto solo y sin ruido de fondo.

### JP en 3D en los largos (obligatorio desde el 11 nov 2026)
Misma regla que en los shorts (`/short` §2c): **recorte chico con fondo transparente, encima de la escena, reaccionando al texto, la foto o
la gráfica; nunca grande ni con fondo propio.** En un largo sale en **la primera escena, en 3 a 5 puntos intermedios (al abrir un capítulo o
frente a la gráfica o el dato más importante) y en el cierre.** No lo pongas en escenas seguidas ni en todas.
- En el storyboard: `"host": {"act": "senala", "mood": "up", "pos": "br"}` en la escena. Actos, ánimo, vestuario y `"who"` (personas
  famosas): los de `/short` §2c. Tamaño por defecto 380 px (de 1080 de alto); `pos` `br` | `bl` | `bc`; `"y"` para subirlo o bajarlo.
- Colócalo donde no tape el contenido: en `bignum`, `line`, `bars` y `table` el dato suele llegar hasta la derecha, así que usa `"pos": "bl"`,
  un `size` menor (300) o súbelo/bájalo con `"y"`. Revisa cada hoja de QA: JP nunca encima de una cifra.
- Flujo: `build_timeline.py` → `node engine3d/render_host.js largos/$D` → `render.js --qa`. Si cambian los tiempos, repite `render_host.js`.

## 3. Tiempos, revisión y render (sin voz; JP graba encima)
```bash
python3 scripts/no_voice.py largos/$D           # ritmo de lectura ~120 palabras/min, cuenta sílabas reales (números incluidos)
python3 scripts/build_timeline.py largos/$D     # sin cues "no encontrados"; revisa escenas <3.5 s o >16 s
node scripts/render.js largos/$D --qa           # build/qa_1.jpg … qa_N.jpg
```
**Mira TODAS las hojas** (Read): textos encimados o fuera de cuadro, etiquetas que chocan con ejes o con el teleprompter (y > 900),
escenas vacías, datos correctos. Corrige el storyboard y repite. Revisa 2–3 cuadros sueltos con `--at`.
```bash
node scripts/render.js largos/$D --thumb        # miniatura.jpg 1280x720 (revísala: texto grande, máx. 4 palabras)
.venv/bin/python scripts/make_audio.py largos/$D
node scripts/render.js largos/$D                # <slug>_largo.mp4 (≈15–20 min, en paralelo; córrelo en segundo plano)
```
Verifica con `ffprobe` (1920x1080, h264 + aac, duración 6–7 min) y mira 3 cuadros del MP4.

Si JP sube su audio (`largos/$D/audio/voice_raw.*`): quita `audio/NO_VOICE`, corre `.venv/bin/python scripts/process_voice.py largos/$D`
(nota: ajusta tempo solo si hace falta), `build_timeline.py`, `make_audio.py` y `render.js`: los visuales se sincronizan con su voz.


### Regla de los números y voz de IA
- Los tiempos sin voz se calculan por sílabas habladas: `no_voice.py` convierte números, %, $ y montos a palabras ("45" =
  "cuarenta y cinco"). Si una pantalla tiene muchas cifras, divídela: se dicen más lento de lo que miden.
- **Solo si JP pide voz de IA** (cuesta créditos de vidIQ; pide su OK con el costo exacto): `python3 scripts/tts_prep.py largos/$D <créditos>`
  → envía cada pieza de `tts_chunks.json` con la voz Daniel (`onwK4e9ZLuTAKqWW03F9`), primero la pieza 1 como prueba; revisa la
  pronunciación transcribiendo con whisper; guarda `audio/voice_part1.mp3`, `voice_part2.mp3`…; borra `audio/NO_VOICE`; corre
  `process_voice.py` (une piezas, sin acelerar), `build_timeline.py`, QA, `make_audio.py`, `render.js`. La voz de IA **tampoco se presenta**:
  la regla de "nada de presentación al inicio" (arriba) vale igual con voz de IA. El video arranca con el gancho.
  *(Corregido el 13 dic 2026: este párrafo pedía justo la frase que la otra regla prohíbe.)* En `youtube.md`: contenido alterado o sintético = **Sí**.

## 4. Entregables
1. `largos/$D/youtube.md`, empezando con **`## ✅ Para copiar y pegar`** (igual que los shorts): **Título** listo en un bloque de
   código (la búsqueda objetivo al inicio, ≤ 70 caracteres, sin hashtags en el título del largo) y **Descripción** lista en otro bloque
   (en el mensaje a JP pega SIEMPRE ambos bloques); debajo, 2 títulos alternativos. La descripción lleva: (2–3 líneas con la promesa,
   **capítulos** de `capitulos.txt`, fuentes con URL, créditos de imágenes, "Contenido educativo. No es asesoría financiera.",
   "Costa Studio Finance, by JP Armendáriz, es la división de finanzas de Costa Studio.", 3–5 hashtags), lista de reproducción del
   pilar, comentario fijado (la pregunta del outro), pantalla final (video sugerido del mismo pilar) y el **guion para leer** completo
   (`python3 scripts/guion_lectura.py largos/$D`).
2. **El puente al largo lo hace la Historia 3D del miércoles** (`/historia`), con el tema de este mismo largo: "Video relacionado" → este
   video y comentario fijado con la liga. Ya no se produce el short derivado (cambio del 13 nov 2026): el puente es la Historia 3D del jueves.

3. Commit + push a la rama `costa-studio-finance` (sin `build/`, `images/_cand/` ni .wav). Si el push falla, entrega igual: MP4 y miniatura
   por el chat (SendUserFile) y el contenido de `youtube.md` pegado en el mensaje.
4. Mensaje a JP: tema, duración, **el título y la descripción completos listos para copiar** (los bloques de "Para copiar y pegar"), rutas (MP4, miniatura, short) y recordatorio:
   "Graba tu voz con CapCut (importa el MP4 → Audio → Grabar → lee el teleprompter de principio a fin) y prográmalo
   para el domingo 10:00. El jueves 12:00 sale la Historia 3D de este mismo tema, con 'Video relacionado' → este largo."
