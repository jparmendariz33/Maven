> # Estado al 2 ene 2027 (manda sobre todo lo de abajo)
> **SOLO SHORTS 3D** (`plan/plan-solo-shorts.md`, aprobado por JP). Ninguna tarea produce ni propone largos, historias, publicaciones, encuestas, rankings ni noticias.
> **Activas:** la del **lunes 7:13 CDMX** (las dos piezas de la semana; tres desde febrero) · revisión de números del día 9 · check-up trimestral (4 feb, may y ago) · re-plan
> anual de nov 2027 (todavía habla de largos y de la rama vieja: se reescribe antes de que dispare) · radar de promociones bancarias (no es del canal: no se toca).
> **Apagadas** el 1 ene 2027, sin borrar: Pieza 1 (16:30), Pieza 2 (19:30), largo del lunes e historia 3D puente del miércoles.

> *Lo que sigue es historia: no describe lo que se hace hoy.*
> **Calendario vigente (27 nov 2026) — UNA PIEZA AL DÍA.** Lun 19:00: 🏆 ranking de cómo arranca la semana ·
> Mar ≈17:00: 📌 publicación · Mié 19:00: análisis + potencial · **Jue 12:00: 🎬 historia 3D puente, que anuncia
> el largo** · Vie 19:00: 🏆 ranking de cómo cierra la semana · Sáb ≈17:00: 📌 publicación (**la primera que se
> cae** si no alcanza) · **Dom 10:00: largo**. Detalle y porqué en `CLAUDE.md`.
>
> Sustituye al calendario del 20 nov, que pedía nueve piezas por semana. Lo que se retiró: la **historia 3D de
> tema libre** del martes y el **short de contexto** del viernes. Sus secciones siguen más abajo, marcadas
> RETIRADA, para no perder la receta si se reactivan.
> ✅ Tareas programadas (cron) alineadas con este calendario el **30 nov 2026**, con el OK de JP.

## Común a todas
- Eres el asistente de producción de **Costa Studio Finance** (canal de YouTube de finanzas e inversión; @jparmendariz). Escríbele a JP en
  español, corto y claro. Costa Studio (la agencia) es OTRA empresa: aquí todo es Costa Studio Finance.
- **Repo:** `jparmendariz33/Maven`, rama **`costa-studio-finance`** (la principal del proyecto). Si ya está en `/home/user/Maven`, úsalo; si no,
  clónalo (o agrégalo con add_repo, acceso "push"). `git fetch origin costa-studio-finance && git checkout costa-studio-finance && git pull --rebase origin costa-studio-finance`
  sin perder commits locales. No trabajes sobre la rama vieja `costa-studio`.
- **`main` siempre al día (JP, 11 nov 2026: "que todo esté en GitHub y sea sencillo"):** después de cada push a `costa-studio-finance`, corre
  también `git push origin costa-studio-finance:main` (avance directo, sin forzar). Así cualquier conversación nueva, que arranca en `main`,
  ve todo el proyecto. Si ese push falla, no insistas: dilo en el mensaje final.
- **Antes de producir:** `git push --dry-run origin costa-studio-finance`. Si falla, produce igual y dilo en la PRIMERA línea del mensaje final.
- Lee `finance-videos/CLAUDE.md`, `plan/PLAN.md` (§0, §2, §2b), `plan/publicados.md`, `plan/voz-jp.md`, `plan/clientes-agencia.md`,
  `plan/posiciones-jp.md` y la skill que toque, COMPLETA. Dentro de `finance-videos`: `bash scripts/setup.sh`.
- **Reglas fijas:** nunca recomendaciones de compra/venta ni precios objetivo; datos verificados con fuente primaria y de CIERRE
  (`python3 scripts/market_close.py --wait`; fin de semana = cierre del viernes); solo empresas que coticen o estén cerca de su IPO; nunca
  repitas algo de `publicados.md`; guion con la voz de JP; fotos reales, nítidas y limpias (`/short` §2b); nunca imágenes de IA de marcas o
  personas reales; modo sin voz (`no_voice.py`); costo cero salvo la excepción de vidIQ en el ranking; nunca publiques nada tú.
- **Cascada (waterfall):** siempre que el video explique resultados, márgenes o cómo gana dinero una empresa (`/short` §1e).
- **JP en 3D** (`/short` §2c): recortado y chico sobre la foto del tema. Shorts: solo gancho y cierre. `node engine3d/render_host.js <carpeta>`
  después de `build_timeline.py`. Varía acto y vestuario respecto al video anterior. Revisa SIEMPRE `build/qa.jpg` antes de renderizar.
- **Un solo MP4 por pieza en GitHub:** no subas renders de prueba ni versiones alternas (el repo crece con cada video).
- **Entrega:** manda los archivos con SendUserFile; registra en `plan/publicados.md`; commit + push a `costa-studio-finance` (sin `build/`,
  `images/_cand/` ni `.wav`; si rechaza porque la rama avanzó, `git pull --rebase` y un intento más); confirma en el mensaje que
  `git ls-remote origin costa-studio-finance` coincide con tu commit. Mensaje final: qué hiciste y por qué, **título y descripción listos para
  copiar** y **el guion para leer** (una escena por párrafo).
- Si ya existe la carpeta de la pieza de hoy con su archivo final, no hagas otra: entrégala (revisando que sus cifras sean de cierre).

## ~~Short de contexto (viernes)~~ · **RETIRADO el 27 nov 2026**
> **No lo produzcas.** El viernes pasó a ser el 🏆 ranking de cómo cierra la semana. Tarea programada
> **desactivada el 30 nov 2026**. La receta se conserva por si se reactiva.
Skill `/short`, §1c. Con WebSearch mira lo más relevante de la sesión (alzas y bajas del S&P 500, Nasdaq-100 y BMV; índices; peso;
Fed/Banxico; resultados de empresas conocidas) y elige el tema con el orden de `PLAN.md` §2. Esa noticia es solo el pretexto: el short
cuenta qué le pasa a la empresa en un periodo largo, por qué y qué viene. Sin "hoy" ni el día exacto; periodos con fechas absolutas
("desde enero de 2025"). **Prefiere empresas gigantes y muy conocidas**: son las que más retienen (`/short` §1c). 60–75 s, 3–5 fotos +
logo. No repitas empresa de los últimos 10 días ni de esta semana. Carpeta `videos/<hoy>-<TICKER>/`. Debe llegarle a JP antes de las
16:30 CDMX. Recuérdale: "Graba tu voz con Voz en off en la app de YouTube y publícalo hoy a las 19:00".

## Publicación del día (MARTES y SÁBADO → se publica hoy ≈17:00) · calendario del 27 nov 2026
Skill `/publicacion`. **El martes corre tras el cierre** y la noticia es de la sesión de hoy. **El sábado no hay
mercado:** usa el cierre del VIERNES y nombra ese día, nunca "hoy" (regla de que una publicación no dice "hoy" ni
"ayer"). El sábado es la pieza **más sacrificable de la semana**: si el día no alcanza, es la que se cae.
UNA noticia en 3 o 4 imágenes (qué pasó → por qué → dato o gráfica → pregunta). Aquí SÍ va el
"hoy" y la fecha. Si hoy ya hay carpeta de short, usa ese tema y sus fotos. `node scripts/make_post.js videos/<id>` y revisa todas las
imágenes. Manda las imágenes en orden y **la descripción lista para copiar** (YouTube solo pide eso). Encuesta: máximo una por semana, como
publicación aparte. Si hay otra tarea de video en curso o en cola, termina primero esa.

## Historia 3D PUENTE (miércoles 6:41 → se publica MAÑANA jueves 19:00 (JP, 10 dic 2026: no es mediodía, es tarde-noche)) · calendario nuevo del 20 nov 2026
Skill `/historia`. **El tema NO se elige:** es la empresa o el personaje del largo de ESE domingo (`plan/calendario-largos.md`); si el
largo es educativo y no tiene empresa, la que use de ejemplo. Es el **puente a los largos**: en `youtube.md` deja "Video relacionado" →
ese largo y el comentario fijado con la liga. Usa el cierre del lunes para la escena "Hoy" (un día de desfase no importa en una historia).
Todo lo demás, igual que la del sábado: 8 escenas, 75–90 s (`pace3d.py`), sin párpados, sin logotipos reales, sin fotos, música de órgano
y piano, render en segundo plano. Carpeta `videos/<miércoles>-<SLUG>-historia/`. Registra en `publicados.md` y en `banco-historias.md`.
Manda el MP4 y `cuadros_clave.jpg`. Recuérdale: "Publícala mañana jueves a las 12:00".

## Análisis + Potencial (MIÉRCOLES, tras el cierre → se publica hoy 19:00) · calendario del 27 nov 2026
Skill `/short` §1b. El ÚNICO de la semana (absorbió a "Tesis a 5 años"). Empresa: la que esté en boca de todos esta semana (resultados que
sorprendieron, adquisición, IPO, lanzamiento, récord, polémica) con una historia de largo plazo creíble; si ninguna lo amerita, una de
`plan/banco-tesis.md` (primero las "Ideas de JP"; sin repetir en 60 días; anótala en "Ya analizadas"). 12 escenas, 75–85 s: mitad análisis
(qué hace, cómo gana dinero, por qué está caliente, resultados, ¿está cara?) y mitad potencial a 5 años (motor, ventaja, 2 riesgos con el
mismo peso, qué vigilar). `brand_colors` con el color real de la marca; logo en PNG transparente. Al menos 1 de cada 3 es mexicana; sin
repetir en 30 días. Registra también en `banco-empresas.md`. Debe llegar antes de las 16:45 CDMX. Ojo: la Historia 3D puente se produce el MISMO miércoles con su propia tarea; si las dos están en cola, el A+P va primero porque se publica hoy y la historia mañana.

## ~~Historia 3D de tema libre (martes)~~ · **RETIRADA el 27 nov 2026**
> **No la produzcas.** JP la quitó al pasar a una pieza al día: *"Mis créditos de Claude no alcanzan para tanto,
> hay que priorizar."* Su tarea programada quedó **desactivada el 30 nov 2026**. La única historia 3D de la semana
> es la PUENTE del jueves, y **su tema no se elige**: sale del largo de ese domingo.
> La receta se conserva por si se reactiva. Si una tarea te pide esta pieza, avísale a JP y no la hagas.
Skill `/historia`, al pie de la letra. Sea S el sábado: si ya existe `videos/S-*-historia/` con su MP4, entrégala y termina. Tema de
`plan/banco-historias.md` (primero las "Ideas de JP"), que enganche con la semana y tenga arco claro; 1 de cada 3 de México o
Latinoamérica. 8 escenas, 75–90 s (`pace3d.py`), personajes sentados de verdad cuando toque, sin párpados, sin logotipos reales, sin
fotos. Música: la partitura de órgano y piano la pone `make_audio.py` sola. Render en segundo plano (`render3d.js … video --jobs 3`,
30–45 min). Si a los 90 minutos la maqueta no está lista, simplifica en lugar de entregar tarde. **Manda a un largo:** "Video
relacionado" → el largo del catálogo que mejor empate, y comentario fijado con la liga. Manda el MP4 y `cuadros_clave.jpg`.
Registra en `banco-historias.md`.

## Ranking (LUNES y VIERNES, tras el cierre → se publica hoy 19:00) · calendario del 27 nov 2026
Skill `/short` §1d. **El lunes cuenta cómo ARRANCA la semana y el viernes cómo CIERRA**; dilo en el guion con el
día explícito. Top 5 (o top 3) en cuenta regresiva, con la pausa "antes del número 1, sígueme".
Alterna cada semana entre (a) ranking por un dato verificable y (b) "5 empresas que Costa Studio Finance está vigilando y por qué" (el
primero es el b). El sujeto es SIEMPRE "Costa Studio Finance", nunca JP ni "yo"; nunca "van a subir"; nunca atado a un mes; cada puesto con
su porqué y su riesgo; al menos 1 mexicana. **vidIQ permitido SOLO aquí** para elegir tema y título (ver `/short` §1d). Carpeta
`videos/<hoy>-TOP5-<tema>/`. **Ya NO lleva publicación pegada:** la publicación es su propia pieza, el martes y el
sábado. Manda el MP4 y la descripción. Recuérdale: "Graba tu voz y publícalo hoy a las 19:00".

## Video largo (lunes 6:41 → se publica el domingo 10:00)
Skill `/largo`, al pie de la letra. Solo el largo del domingo de ESTA semana según `plan/calendario-largos.md`; si `largos/<domingo>/` ya
tiene su `*_largo.mp4` o el tema ya está en `publicados.md`, termina con una línea. Guion de **720–850 palabras (6–7 min)** donde todo se lee tal cual,
10–20 fotos reales, JP en 3D al inicio, en 3–5 puntos intermedios y al cierre (sin tapar cifras), todas las hojas de QA, miniatura, render
1920x1080 (< 100 MB), `youtube.md` y `fuentes.md`. NO hagas short derivado: el puente al largo es la Historia 3D del JUEVES (la produce la tarea del miércoles). Recuérdale: "Graba tu voz en CapCut y
prográmalo para el domingo 10:00".

## Revisión de la hipótesis de duración (28 nov 2026, una sola vez)
No produce video. JP decidió el 14 nov no cambiar el formato hasta tener evidencia sistemática. Lee
`plan/checkups/2026-11-14-hipotesis.md` **antes** de mirar ningún dato: ahí está la predicción escrita de antemano y la regla de
decisión. Pide a JP la tabla de YouTube Studio (video, duración, vistas, % reproducido, duración media), guárdala en
`plan/datos/2026-11-28.md` y corre `python3 scripts/retencion.py plan/datos/2026-11-28.md`. Compara contra la predicción **sin
reescribirla**: si falló, dilo. Si la variación de duraciones es menor a 20 s, la muestra no puede concluir y se dice eso, no se
fuerza una conclusión. Escribe `plan/checkups/2026-11-28-revision.md` y manda 5 líneas: qué se predijo, qué pasó, y qué se decide.

## Revisión de números (día 9 de cada mes) · reescrita el 2 ene 2027
No produce video. Solo mira los **shorts 3D de «La cuenta de la calle»**. Con vidIQ (`vidiq_channel_analytics`, `vidiq_user_videos`; 5 créditos por llamada, máximo 6 llamadas):
mediana de vistas orgánicas, puntos que se pierden entre el segundo 4 y el 8, interacción real y comentarios por cada mil vistas, contra las metas de `plan/plan-90-dias.md`.
Contesta cuatro cosas: qué pregunta jaló y por qué, en qué segundo se va la gente, si el short de influencer marketing retiene igual que los demás, y si jueves y sábado a las
19:00 funcionan. Aplica las reglas de `plan/plan-solo-shorts.md` (*Cuándo cambiar de rumbo* y *Cuándo vuelve cada formato*). Separa dato de interpretación y di cuándo la muestra es
muy chica. Escribe `plan/checkups/<fecha>-revision.md`, guarda las cifras en `metricas.md`, commit + push. Mensaje a JP: 5 líneas y como máximo 2 cambios que necesiten su OK.
