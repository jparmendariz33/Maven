# ⛔ ANTES DE EMPEZAR — la hoja única

**Se lee ENTERA antes de planear o tocar cualquier pieza, del formato que sea.** Es la condensación de
`CLAUDE.md` + `reglas/*` + lo que JP ha corregido. Está hecha para caber en una lectura: si una regla
necesita su porqué, el porqué está en `reglas/defectos.md`, pero **para cumplirla basta esta hoja**.

> Regla de JP, 1 ene 2027: *"Cada vez que vayas a empezar a hacer o planear un video, cualquiera que
> sea, siempre tienes que explorar todos los archivos para ver cuáles son las reglas."* Esta hoja es
> la forma eficiente de cumplirlo. Si la hoja y otro archivo se contradicen, **manda el más reciente**,
> y esta hoja se corrige el mismo día.

---

## 1. Cómo se aprueba y cuándo se publica *(cambió el 1 ene 2027)*

1. **UNA aprobación por semana.** Lunes: un mensaje con las dos piezas, tres desde febrero (gancho, guion, costo y **un cuadro real** de cada una).
   JP contesta con números. **Lo aprobado se publica solo, también en 3D. Lo no aprobado no sale**, aunque no conteste.
2. Entre semana solo se le interrumpe por: **gasto fuera de lo aprobado · dato sin verificar · algo que toque sus posiciones.**
3. **Nada de voz ni render completo antes de ese OK.** Un cuadro suelto sí: es lo que se le enseña.
4. **SOLO SHORTS 3D** *(JP, 2 ene 2027)*: 2 por semana en enero (jueves y sábado, 19:00 CDMX), 3 desde febrero (martes, jueves y sábado) si salen a la primera. **Largos,
   historias, publicaciones, encuestas, rankings y noticias del día: en pausa.** Cero pauta. La receta de todos es la del refri: `videos/2027-01-08-REFRI/`.
5. **Nunca toques `main`** (solo el espejo `git push origin costa-studio-finance:main`).
   **`plan/posiciones-jp.md` solo lo llena JP.**

## 2. Contenido: lo que no se publica jamás

- Recomendaciones de compra/venta o precios objetivo.
- Un número sin **fuente primaria**. Si no se puede verificar, no se publica.
- Empresas que no coticen (ni cerca de su IPO) **durante los primeros cinco temas de «La cuenta de la calle»**; después se
  abre a dinero cotidiano mexicano. Nada de religión ni política, nunca.
- Imágenes de IA de marcas o personas reales; fotos de agencia (Getty, Bloomberg, Reuters).
  Capturas de la app de JP: ni se usan ni se guardan.
  *Sí* se permiten logos reales (Wikimedia / sala de prensa) en maqueta 3D cuando el video compara
  productos con nombre: nunca generados ni redibujados, sin deformar, sin sugerir patrocinio.
- Un portafolio con nombres de empresas reales (va por sectores).
- Un número proyectado sin su **SUPUESTO** rotulado. Nunca la palabra `ilustrativo`.
- **Posiciones de JP: GAPB.MX / PAC y MELI.** Si salen, se declara en pantalla y en la descripción.
  Cualquier relación con la empresa analizada se declara aunque nadie pregunte. **La agencia no tiene relación con ninguna empresa** (un solo cliente, muy
  pequeño; JP, 2 ene 2027): no se le pregunta tema por tema, salvo que avise de un cliente nuevo.

## 3. Composición: lo que se revisa en CADA hoja de QA

1. **Nada se transpone con TEXTO. Nada.** Ni un data label sobre su columna o su línea, ni el
   personaje sobre una palabra. Si no cabe, se mueve **lo que no es el dato**.
   → **Un número y su trazo no se tocan en NINGÚN punto del recorrido.** Si no hay sitio, el número
   sale del área de la gráfica: vale más leerlo fuera que encimado. *(1 ene 2027)*
2. **Única excepción: las FOTOS.** Transponer sobre una imagen está bien; tapar **texto** sobre esa
   foto, no.
   → **TIENE que haber fotos, y sobre todo en la PRIMERA ESCENA.** *(1 ene 2027)* **El gancho lleva
   foto de fondo siempre.** Las imágenes son lo que hace la pieza visualmente impactante; un video sin
   ellas se cae. Donde no pueden entrar es sobre una gráfica, porque taparían datos.
   → **Y la foto tiene que ser DE LO QUE SE ESTÁ DICIENDO.** No vale una foto bonita del mundo
   financiero: si la escena habla del dólar, no va la fachada de Banxico. **Antes de poner una foto,
   léete el `say` de esa escena y pregúntate si la foto es de eso.** Las dos cosas a la vez: si no
   encuentras una que corresponda, **no se deja el hueco — se busca hasta encontrarla**.
   → **El crédito NO se escribe a mano en el storyboard.** Sale de `images/credits.json`, que es la
   fuente real. Un `credit` escrito a mano sobrevive al cambio de foto y acaba acreditando a quien no
   es. Y si el crédito es tan largo que el personaje lo tapa, se acorta: el muñeco puede ir sobre la
   foto, nunca sobre texto.
3. **FONDOS: solo arena, azul o una foto. EL NEGRO ESTÁ PROHIBIDO.** *(1 ene 2027)* Alternados, nunca
   dos iguales seguidos. El azul se usa poco y debería usarse más. Si sobra arena, entra una foto de
   fondo (`bg_image`), nunca un negro. `ritmo_check.py` lo rechaza solo.
4. **Los iconos se agotan**, y además **tienen que leerse**. Dos filtros: cuántas veces se usó este mes
   y si se reconoce de un vistazo **al tamaño al que sale**. Si no, se rehace o se cambia por un dato
   dibujado. Una **punta de flecha es un triángulo**, no una campana: el trazo acaba ANTES de la punta.
5. **Toda frase en pantalla empieza con mayúscula.**
   **El número NO vive dentro de la gráfica: tiene su carril** (eje a la izquierda, etiquetas encima o debajo del área,
   montos de barras en una tabla bajo el eje). Lo hace el motor desde el 1 ene 2027; no se le ponen `len` ni posiciones a mano.
   **El render 2D se niega a salir si un texto toca algo** (`node scripts/qc2d.js <carpeta>`): se corrige, no se salta.
6. Gráficas: crece algo → **escaleras con el personaje** · curva con movimiento → **personaje en
   carrito** · comparar cantidades → **columnas verticales con ejes visibles**. Una gráfica donde solo
   se mueve la línea está prohibida. **Un video, UNA paleta.**
7. Estado de resultados / márgenes / cómo gana dinero → lleva **cascada**. Negativos entre paréntesis
   y sin signo: `($709 M)`.

## 3b. TODO va en el 3D nuevo *(JP, 1 ene 2027: "actualiza absolutamente todo para que mantengamos este diseño en 3D")*

**Ningún video nuevo sale del motor 2D ni de los muñecos de cápsulas.** También los de datos: la gráfica se vuelve objeto (monedas, repisas,
listón, maqueta, calendario). La tabla "antes → ahora" está en `blender3d/LEEME.md`. La regla de la imagen en el
gancho sigue en pie y aquí se cumple con la escena misma: **el primer cuadro enseña el tema, con alguien haciendo algo y un cartel que se lee solo.**
**La puerta:** `taller.py qc` limpio, o `taller.py render` se niega. Plantilla de video completo: `videos/2027-01-08-REFRI/`.


*"Que parezcan lo más humanos posible o lo más realistas posibles, manteniendo este diseño 3D."* Todo personaje nuevo sale de
`blender3d/` (`LEEME.md`), no de los muñecos de cápsulas. **Un personaje tiene nombre, edad, oficio y un gesto propio**, y
actúa lo que se dice: se sorprende, señala, voltea. Los labios siguen la voz. Nada de logos en la utilería.
**Ojo de párpado:** la piel siempre por fuera del ojo (`parpados()`); se mide con `mide_ojo.py`.

## 4. Escritura

- Español de México, tuteo, frases cortas, tono sereno. **Lee `plan/voz-jp.md`: no debe sonar a IA.**
- **Gancho de 3 segundos**, tres capas juntas (voz, texto que se basta solo, música con cuerpo). Una
  cifra que choque o una contradicción. En los largos, la promesa en una línea justo después.
- **NADA de presentación al inicio**, tampoco con voz de IA. Sin muletillas de JP si la voz es de IA.
- Cada escena partida en trozos de frase, y cada trozo con lo que se ve al lado. Si un trozo no tiene
  nada que poner al lado, sobra.
- **Nunca "hoy" ni "ayer" en shorts**: fechas explícitas. La fecha se comprueba **en hora de México**,
  no la del contenedor (UTC).
- Cierra siempre con una pregunta y con *"Contenido educativo. No es asesoría financiera."*
- Antes del gancho de una pieza de noticia: busca titulares (ES + EN) y anota qué dijeron **todos**,
  qué dijo **casi nadie** y en qué cifras **no coinciden** (esas se verifican o se omiten).

## 5. Números duros del flujo

| | |
|---|---|
| **«La cuenta de la calle»** | **45–60 s · 130–155 palabras · cambio de plano cada 2–3 s · marcador de dinero siempre visible** |
| Short 2D: escena mínima | **7 s** → ≥ **22 palabras** (`ritmo_check.py`, 185 wpm, tope 190) |
| Short 2D: duración | 60–95 s · **guion ≤ 1,000 caracteres** (pasarse sube un escalón el coste de voz) |
| Largo | 720–850 palabras (6–7 min) · cada `say` ≤ 45 palabras |
| Historia 3D | 75–90 s |
| **Voz** | **Francisco ACTUADO** (`EK54is7sa3aPFLD9BwCC`) en todos los formatos, una sola llamada. **Un tono por mundo: no cambia a media idea** (`blender3d/voz.py` lo mide; sin TONO PAREJO no se usa). La eligió JP a ciegas el 1 ene 2027. Ver `reglas/audio.md` |
| **Música** | **Una canción original por video**, según dónde pasa la historia (JP, 2 ene 2027). 25 créditos: se aprueba el lunes con el guion. `blender3d/sonido.py` |
| **Fluidez** | **30 cuadros de verdad por segundo.** Nunca 12 repetidos |
| **Firma** | Sin tarjeta ni fondo: «Costa Studio Finance / by JP Armendáriz» sobre la imagen. La pone `monta.py` |
| Coste voz | Una voz: **14 créditos por cada 1,000 caracteres** (medido el 1 ene 2027; la herramienta anuncia 28 como máximo) · **diálogo: 1 por cada 100 caracteres** |
| vidIQ | `score_title` y `keyword_research`: 5 créditos cada llamada |
| Efectos de sonido | máximo 6–8 por pieza, ninguno repetido seguido |

## 6. Antes de gastar máquina o créditos

- **Un cuadro suelto (`--at N`) cuesta ~40 s y cero créditos. Un render completo, 36–68 min.** Junta
  las correcciones, compruébalas en cuadros, y renderiza UNA vez.
- **La voz NUNCA se acelera ni se estira.** La actuada va en UNA llamada y sin `process_voice.py`. *Lo que sigue es solo para piezas
  viejas con voz plana:* descarga la voz **en piezas, una por escena** (`result.lines[].audioUrl` →
  `audio/voice_part1.mp3`…), no el MP3 combinado, que las pega sin aire. Y corre
  `process_voice.py --wpm 155 --aire 0.55`: sin `--wpm`, el script estira el tempo hasta **1.10x** para
  cuadrar una duración fija. **Comprueba que `whisper.json` no traiga `tempo` mayor que 1.0**; si lo trae,
  recorta el guion, no aceleres la voz.
- **Con voz de IA, revisa `build/whisper.json` antes de renderizar.** El teleprompter sale de ahí, y la
  transcripción oye mal lo que `tts_prep.py` escribió en fonética ("es and pi" → `ESANP`) y pasa los
  números a dígitos ("dos mil uno" → `2001`, que se lee como el año). Se corrigen las palabras en ese
  archivo y se vuelve a correr `build_timeline.py`. *(1 ene 2027)*
- El tema y el título se eligen con **`keyword_research`**, no por intuición. *(Ojo: van tres búsquedas
  objetivo seguidas con volumen 0 — la palabra sola se lleva el volumen, la frase larga da cero.)*
- **Taller nuevo: `python3 blender3d/taller.py qc <carpeta>` limpio** antes de cualquier render. (Piezas viejas: `node engine3d/qc3d.js`.)
- Comprueba la duración del MP4 con `ffprobe` antes de entregar.
- **Un solo MP4 por pieza en GitHub:** sin renders de prueba ni versiones alternas.

## 7. Al entregar

- **El archivo final nunca viaja solo:** el mensaje lleva pegados **TÍTULO, DESCRIPCIÓN y etiquetas**.
- Commit + push a `costa-studio-finance` (sin `build/`, `images/_cand/` ni .wav) y espejo a `main`.
- Cada corrección nueva de JP se anota en **`reglas/defectos.md` el mismo día**, con su causa real, y
  si cambia una regla, **esta hoja se actualiza en el mismo commit**.

---

### Dónde está el detalle, si hace falta
`reglas/editorial.md` (guion) · `reglas/maqueta-3d.md` (motor 3D) · `reglas/defectos.md` (la bitácora,
con la causa de cada defecto) · `reglas/audio.md` · `reglas/produccion.md` · las skills `/short`,
`/largo`, `/historia`, `/publicacion` para los comandos en orden.
