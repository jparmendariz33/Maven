# Plan de acción — 11 dic 2026: DOS piezas al día (publicación + short)

**Pedido de JP (11 dic 2026):** *"Las publicaciones las hago yo, tú me las haces y yo las subo. Quiero una
publicación diaria, muy visualmente impactante, con imágenes y gráficas, como el ejemplo de Pepe Nieves. Y además
quiero que tú subas diario un short, muy pero muy bien hecho, en 2D con elementos en 3D, con una foto al inicio y
un hook. Uno de tema imperecedero (educativo) y otro de noticias o un evento relevante. Revisa siempre el skill y
todo lo que hemos hecho."*

---

## 0. Lo que YA existe y no hay que inventar

Revisé el repo completo antes de escribir esto. Esto ya está construido y es exactamente lo que JP pide:

| Lo que pide JP | Lo que ya existe |
|---|---|
| "2D con elementos en 3D" | Es **el motor de `/short`**: `render.js` (2D) + `engine3d/render_host.js`, que pega a JP en 3D recortado sobre la escena. No hay que hacer motor nuevo. |
| "Una foto al inicio con un hook" | Ya es regla: *Regla del gancho* (CLAUDE.md §1) + `bg_full: true` con la foto del tema a toda pantalla + JP en 3D solo en gancho y cierre (`/short` §2c). |
| "Publicación con imágenes y gráficas" | Skill `/publicacion` + `scripts/make_post.js`. La lección del 15 nov ya dice: *"las láminas no son párrafos; si es una lista de cifras, conviértela en gráfica"*. |
| "Imperecedero" | `/short` §1c: el short es **contexto que dura meses**, nunca "hoy" ni "ayer", fechas absolutas. |
| Fotos reales | `scripts/fetch_images.py` (Openverse/Wikimedia/simple-icons), ≥1600 px, licencias libres. |

**Conclusión: no se construye nada nuevo. Se cambia el CALENDARIO y se cambia QUIÉN SUBE el short.**

---

## 1. Los tres choques que hay que resolver antes de arrancar

### Choque 1 — "una pieza al día" vs. "dos piezas al día"
La regla vigente es de JP, del 27 nov 2026: *"Mis créditos de Claude no alcanzan para tanto, hay que priorizar.
Con que sea uno de cada cosa cada día, es más que suficiente."* Sustituyó un calendario de 9 piezas por semana
precisamente porque no alcanzaba el **tiempo de sesión de Claude** (no los créditos de vidIQ).

Lo que se pide ahora son **14 piezas por semana** (7 publicaciones + 7 shorts), más el largo del domingo y la
historia 3D del jueves = **16**. Eso es más del doble de lo que se retiró por no alcanzar.

**Propuesta: las dos piezas diarias SUSTITUYEN el calendario, no se suman a él.**

| | Lunes | Martes | Miércoles | Jueves | Viernes | Sábado | Domingo |
|---|---|---|---|---|---|---|---|
| **≈17:00 — 📌 Publicación** (JP la sube) | noticia | noticia | noticia | noticia | noticia | dato de la semana | el ranking |
| **19:00 — 🎬 Short** (lo subo yo) | educativo | contexto | educativo | contexto | educativo | contexto | educativo |
| Extra | | | | | | | 10:00 **largo** |

- La **historia 3D del jueves se retira** (es el formato más caro y el más lento). Si JP la quiere conservar, se
  cae el short de ese día.
- El **largo del domingo se queda**, pero es el día de dos piezas + largo: el domingo es el riesgo real del plan.
- Los shorts **alternan**: impar = educativo atemporal, par = contexto (noticia como pretexto).

### Choque 2 — Si yo subo el short, JP ya no puede ponerle su voz
Hoy todos los shorts se hacen en **modo sin voz** (`no_voice.py`) y JP graba encima con "Voz en off" de la app de
YouTube. Si **yo** subo el MP4 directo a YouTube, ese paso desaparece: el video sube con el audio que ya tiene.

Son dos caminos y hay que elegir uno:

- **A) Yo subo → voz de IA obligatoria.** Francisco (`EK54is7sa3aPFLD9BwCC`), la única masculina latinoamericana
  del catálogo, una sola toma, ~28 créditos de vidIQ por pieza. Costo: **≈840 créditos/mes** sobre un ciclo de
  2,000. Cabe. Pero el canal deja de sonar a JP todos los días.
- **B) JP pone su voz → JP sube el short.** Costo cero, suena a él, y yo solo entrego el MP4 + título +
  descripción. Es lo de hoy.
- **C) Mixto (mi recomendación):** el **educativo** lo subo yo con voz de IA (es atemporal, no urge, y si suena a
  IA importa menos); el de **contexto** lo graba JP con su voz, porque es el que lleva su criterio.

### Choque 3 — El primer comentario y la referencia de Pepe Nieves
- **El primer comentario NO lo puedo publicar.** YouTube solo me deja *responder* comentarios existentes
  (`vidiq_reply_to_comment`, 1 crédito), no crear uno nuevo en un video propio. Te lo dejo redactado en el
  mensaje y lo pegas y fijas tú (10 segundos). No hay forma de automatizarlo.
- **La referencia de Pepe Nieves no está documentada en el repo.** Solo aparece en `plan/torneo.md` como
  referencia de *títulos*, no de estilo visual. Si "visualmente impactante como Pepe Nieves" va a ser el estándar
  de las publicaciones, hay que escribir qué significa: hace falta que JP vuelva a mandar el ejemplo para
  convertirlo en reglas (paleta, densidad de texto, tipo de gráfica, uso de la cara). Mientras no exista eso, las
  publicaciones siguen la lección del 15 nov: gráfica en lugar de viñetas, máximo 3 viñetas, lámina 1 = gancho.

---

## 2. Qué es cada pieza

### 📌 Publicación diaria (≈17:00, la sube JP)
Skill `/publicacion`, sin cambios de fondo, con tres aprietes:
1. **Al menos una lámina es gráfica de verdad** (`grafica` con `series` de `data.json`), con personaje: ventas que
   crecen → escaleras; curva → carrito; comparar dos → columnas verticales con ejes. *Una gráfica donde solo se
   mueve la línea está prohibida* (regla del 20 nov).
2. 4 láminas: **portada (gancho + foto a todo el fondo + JP en 3D) → qué pasó → gráfica → pregunta (JP en 3D)**.
3. Entrega: imágenes en orden por SendUserFile + **la descripción en bloque para copiar**. Encuesta, una por semana.

### 🎬 Short diario (19:00) — dos sabores que se alternan

**Sabor "educativo" (imperecedero).** Un concepto, no una empresa: qué es el interés compuesto, qué es un
dividendo, por qué sube un P/E, qué pasa cuando sube la tasa. Ideas de `plan/banco-historias.md` y de los largos
ya publicados. Gancho con una cifra con escala, no con una definición. **Nunca una fecha de mercado**: este short
tiene que servir igual en 2031. 8–10 escenas, 60–75 s.

**Sabor "contexto".** `/short` §1c tal cual: la noticia es el **pretexto** para elegir el tema, pero el short
cuenta qué le pasa a la empresa en un periodo largo, por qué, y qué viene. **Nunca "hoy", "ayer", "esta semana"**;
fechas absolutas ("desde su máximo del 6 de octubre de 2026"). Empresas gigantes y conocidas: son las que
retienen (Nvidia 47–48 s, Meta 45 s vs. 28–35 s de las de nicho).

> **Ojo con lo que pediste:** dijiste "un short de noticias o algún evento relevante". Tu propia regla dice que un
> short **nunca** es de noticias, porque se ve durante meses y se siente viejo al día siguiente; lo del día vive en
> las publicaciones. El sabor "contexto" es la forma de hacer lo que quieres **sin romper esa regla**. Si de
> verdad quieres shorts noticiosos con fecha del día, dime y lo cambiamos, pero va contra la regla del 20 nov.

**Las dos puertas siguen en pie, y aquí importan más que nunca:** `guion.md` → **tu OK** → se construye. Hoja de
QA + cuadros sueltos → **tu OK** → voz y render. Un cuadro suelto cuesta ~40 s; un render completo, 36–68 min. La
historia del interés compuesto se llevó el 32% de los créditos de una semana en seis renders por saltarse esto.
Con dos piezas diarias, saltarse las puertas ya no es un riesgo: es el final del plan.

---

## 3. Cómo subo yo el short (la parte técnica nueva)

Canal verificado: `UCw4ju50RUNzmswmU08RYOtQ` (@jparmendariz, 4,010 subs), conectado con `canPublish: true`.

```
vidiq_video_upload (MP4 → uploadId)
  → vidiq_social_post_draft_create  (YOUTUBE: title, text=descripción, tags, privacyStatus, publishAt)
  → [capturas + título + descripción a JP]  → su OK
  → vidiq_social_post_publish
```
- `privacyStatus` **lo elige JP**, no yo. Por defecto programado a las 19:00 CDMX como `private` + `publishAt`,
  que es como YouTube lo hace público a esa hora.
- El **primer comentario** va en el mensaje final, para que JP lo pegue y lo fije.
- La miniatura: solo canales verificados pueden poner una propia; si YouTube la rechaza, no tumba la subida.
- Registro en `plan/publicados.md` + commit y push, igual que hoy.

---

## 4. Riesgos, dichos de frente

1. **El tiempo de sesión.** Es el límite real, y es el que tumbó el calendario de 9 piezas. Dos piezas al día con
   dos puertas de aprobación cada una son 4 idas y vueltas diarias conmigo. **Si un día no alcanza, se cae la
   publicación y se salva el short** (el short es el que yo subo y el que trae alcance nuevo).
2. **Créditos de vidIQ.** Hoy hay **429 de 2,000**, y se recargan el **17 de diciembre**. Con voz de IA diaria, de
   aquí al 17 **no alcanza** para los 6 shorts que faltan: alcanza para ~4 y medio con el tope de 28 por pieza. O
   arrancamos el plan completo el 17, o de aquí al 17 los shorts van con tu voz (opción B).
3. **La rama.** `CLAUDE.md` y todas las tareas programadas dicen `costa-studio-finance`, pero esa rama **no existe
   en este clon** (solo `main` y `claude/peaceful-dirac-oxrbq0`, que es donde están los commits de los videos).
   Hay que arreglarlo antes de automatizar nada, o las tareas van a fallar al hacer checkout.
4. **Calidad vs. cantidad.** Pediste shorts "muy pero muy bien hechos". Dos piezas diarias empujan en la dirección
   contraria. La forma de sostener las dos cosas es que el short educativo salga de una **plantilla probada** y no
   se reinvente cada día.

---

## 5. Orden de ejecución

1. **Decisiones de JP** (las 4 preguntas abiertas: voz, historia 3D, arranque, Pepe Nieves).
2. Arreglar la rama `costa-studio-finance`.
3. Escribir la **plantilla del short educativo** y probarla con una pieza real, de punta a punta, **incluida la
   subida por mí a YouTube como `private`**, para ver que la tubería funciona antes de automatizar.
4. Actualizar `CLAUDE.md` (calendario), `plan/tareas.md` (secciones nuevas) y `/short` (sabor educativo + subida).
5. Reconfigurar las tareas programadas: dos al día. Las viejas se **desactivan**, no se borran (se perderían sus
   conversaciones).
6. Correr una semana completa y revisar números.

**Nada de los pasos 2–6 se toca sin el OK de JP.**

---

# ADENDA — 11 dic 2026, 2ª ronda: volumen automatizable y comentarios

**Decisiones de JP (11 dic 2026), ya firmes:**
1. **Voz de IA en TODO.** *"Siempre me gustaría que fuera voz con AI, no me gustaría que fuera la mía en ningún
   video."* Se retira el modo sin voz (`no_voice.py`) de las piezas automatizadas.
2. **La historia 3D y el largo NO se retiran, y NO se automatizan.** *"Esos yo los hago ya contigo de forma
   personal."* Son las dos piezas que JP revisa al 100%.
3. **Los shorts sí pueden ser de noticias, si la noticia es imperecedera** (ver "sabor hito" abajo).
4. **Contestar comentarios es trabajo mío de ahora en adelante.**
5. **Arranca ya.**

## A. Los números reales (de `vidiq_credit_usage_list`, no estimaciones)

| Concepto | Costo real |
|---|---|
| Voz de IA de un **short** (una toma) | **14 créditos** |
| Voz de IA de un **largo** | 42–70 |
| Voz de una **historia 3D** | 70 |
| Miniatura generada | 22 |
| Analytics / keyword research | 5 por llamada |
| Responder un comentario | 1 |
| **Ciclo** | **2,000 créditos, se recargan el 17 de cada mes** |

**El hallazgo:** los créditos de vidIQ **nunca fueron el cuello de botella**. Un short completo con voz de IA cuesta
14 créditos; con 2,000 al mes caben más de 100. Lo que de verdad limita es el **tiempo de sesión de Claude** y el
**tiempo de render**. El plan se dimensiona por eso, no por créditos.

## B. El calendario propuesto

| Día | ≈17:00 — 📌 Publicación | 19:00 — 🎬 Short | Pieza grande |
|---|---|---|---|
| Lunes | noticia del día | **educativo** | |
| Martes | noticia del día | **hito de mercado** | |
| Miércoles | noticia del día | **contexto de empresa** | |
| **Jueves** | noticia del día | — *(colchón)* | 🎬 **Historia 3D 12:00** (manual, con JP) |
| Viernes | noticia del día | **educativo** | |
| Sábado | el dato de la semana | **hito de mercado** | |
| **Domingo** | el ranking | — *(colchón)* | **Largo 10:00** (manual, con JP) |

**Totales por semana:** 7 publicaciones (las sube JP) + **5 shorts que produzco y subo yo** + 2 piezas grandes
manuales = **14 piezas**.

**El margen de emergencia está diseñado, no es sobrante:** jueves y domingo **no llevan short automático** a
propósito. Son los días de las piezas grandes, y son el hueco donde cabe rehacer lo que haya salido mal entre lunes
y sábado sin atrasar nada. Si una semana sale limpia, esos dos días simplemente no se usan.

**Consumo mensual estimado:** 5 shorts × 14 × 4.3 semanas ≈ 300 · historias ≈ 300 · largos ≈ 300 · extras
(analytics, miniaturas, comentarios) ≈ 150. **Total ≈ 1,050 de 2,000.** Quedan ~950 de margen, que son ~65 shorts
rehechos. El presupuesto de créditos deja de ser un riesgo.

## C. Los tres sabores de short (rotan; nunca dos iguales seguidos)

**1. Educativo (lunes, viernes).** Un concepto, no una empresa: qué es un dividendo, por qué sube un P/E, qué pasa
cuando sube la tasa, por qué el interés compuesto tarda. Gancho con una cifra con escala, nunca con una definición.
Cero fechas de mercado: tiene que servir igual en 2031.

**2. Hito de mercado (martes, sábado) — el sabor nuevo que pidió JP.** Noticia, pero imperecedera. El ejemplo de JP:
*"la bolsa de Estados Unidos lleva 23 años…"*. La prueba para saber si una noticia entra aquí: **¿seguirá siendo
cierta e interesante dentro de 5 años?**
- ✅ Sí entra: un récord histórico, un nivel que no se veía desde una fecha concreta, la primera vez en X años, un
  cambio estructural (una empresa entra o sale del índice, una fusión que cierra, un umbral que se cruza por
  primera vez), una racha medida en años.
- ❌ No entra: que algo subió o bajó hoy, un reporte trimestral suelto, una declaración, un movimiento de un día.
- **Siempre con fecha absoluta y el periodo medido** ("por primera vez desde octubre de 2007"), nunca "esta semana".
- El gancho es el número con escala, y la escala se **ve**, no se dice: aquí es donde entra la gráfica con personaje.

**3. Contexto de empresa (miércoles).** `/short` §1c tal cual: la noticia es el pretexto, el short cuenta el periodo
largo, el porqué y qué viene. Empresas gigantes y conocidas, que son las que retienen.

## D. Comentarios: cómo va a funcionar

**Hoy mismo no puedo contestar: `canReply` está en `false`.** Falta que JP abra el enlace de autorización de Google y
marque todas las casillas. Sin eso, cero comentarios contestados.

Una vez autorizado, el protocolo, por una razón concreta: esto es un canal de finanzas y una respuesta mía mal
calibrada es asesoría financiera firmada con el nombre de JP.

- **Primera tanda: yo redacto, JP aprueba.** Leo todos los comentarios sin responder del canal, los agrupo por tema
  y le paso las respuestas para que las apruebe. Así calibro su voz (`plan/voz-jp.md`) con su visto bueno.
- **Después, respondo directo** los de rutina: agradecimientos, dudas de dato que ya está en el video, preguntas de
  concepto, correcciones de español.
- **Nunca respondo solo, siempre le pregunto primero:** cualquier *"¿qué compro?"* / *"¿entro ahora?"* / *"¿me
  recomiendas X?"*, cualquier crítica al canal o a JP, cualquier cosa sobre su vida personal o su portafolio,
  cualquier oferta comercial, y cualquier comentario que corrija un dato nuestro (si tiene razón, hay que arreglar el
  video, no solo contestar).
- Toda respuesta cierra igual que el canal: contenido educativo, no asesoría financiera, cuando el tema lo roce.
- Costo: 1 crédito por respuesta. Irrelevante.

## E. Qué falta para arrancar (en orden)

1. **JP abre el enlace de autorización de YouTube** y marca todas las casillas → desbloquea comentarios.
2. **Arreglar la rama `costa-studio-finance`**, que no existe en este clon y a la que le hacen checkout TODAS las
   tareas programadas.
3. **Pieza piloto de punta a punta:** un short educativo con voz de IA, subido por mí como **privado**, para
   comprobar la tubería completa antes de automatizar. Con las dos puertas de siempre.
4. Actualizar `CLAUDE.md`, `plan/tareas.md` y `/short` (sabor hito + voz de IA + subida directa).
5. Reconfigurar tareas programadas: 7 publicaciones + 5 shorts. Las viejas se **desactivan**, nunca se borran.
6. Primera semana completa y revisión de números.
