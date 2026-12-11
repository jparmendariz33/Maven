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
