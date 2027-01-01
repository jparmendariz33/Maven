# finance-videos — Costa Studio Finance

**Este archivo es el MAPA, no el manual.** Dice qué es el canal, las reglas que no se negocian nunca y
**a qué archivo ir antes de cada tipo de trabajo**. El detalle vive en `reglas/`, y se abre solo cuando toca.

Costa Studio es una agencia de influencer marketing; **Costa Studio Finance** es su canal de finanzas, aparte
pero con la misma marca. Firma en pantalla: logo + "FINANCE". El canal es de **JP Armendáriz** (@jparmendariz),
en español, para público mexicano. Todo vive en la rama **`costa-studio-finance`** de `jparmendariz33/Maven`.

---

## 🚦 LA TABLA DE RUTEO — antes de trabajar, abre el archivo que toca

> # 0. SIEMPRE, ANTES DE PLANEAR NADA: **`reglas/ANTES-DE-EMPEZAR.md`**
> Regla de JP del **1 ene 2027**: *"Cada vez que vayas a empezar a hacer o planear un video, cualquiera
> que sea, siempre tienes que explorar todos los archivos para ver cuáles son las reglas, qué hacer,
> qué no hacer."* Esa hoja es la condensación de todo — una sola lectura corta, en vez de abrir media
> docena de archivos. **Se lee entera antes del primer mensaje a JP sobre la pieza**, no a mitad de
> camino. El detalle sigue en los archivos de abajo, para cuando una regla necesite su porqué.

| Antes de… | Abre |
|---|---|
| **planear o empezar CUALQUIER pieza** | **`reglas/ANTES-DE-EMPEZAR.md`** (la hoja única) |
| escribir un `guion.md` (cualquier formato) | **`reglas/editorial.md`** |
| **tocar un `story.js` o cualquier maqueta 3D** | **`reglas/maqueta-3d.md` + `reglas/defectos.md`** |
| generar voz, meter aire o mezclar música | **`reglas/audio.md`** |
| entregarle una pieza a JP | **`reglas/produccion.md`** |
| **tocar `engine/engine.js` o un `storyboard.json` de short** | **`reglas/maqueta-3d.md` + `reglas/defectos.md`** |
| programar o reemplazar un video en YouTube | **`reglas/produccion.md`** |
| ejecutar el flujo de un formato (comandos en orden) | la skill: `/historia`, `/short`, `/largo`, `/publicacion` |

**`reglas/defectos.md` es la bitácora de todo lo que JP ha corregido**, con la causa real de cada defecto.
Cada corrección nueva se anota ahí **el mismo día**, en un renglón. Esa es la regla que evita repetirlos.

---

## ⛔ LAS DIEZ QUE NO SE NEGOCIAN

1. **Nunca publiques nada tú.** JP sube todo a mano.
   **Excepción vigente, y solo para los shorts 2D (JP, 13 dic 2026):** *"Si no te contesto porque estoy
   ocupado, tú sube el video."* Los shorts se programan con `publishAt` a su hora y salen sin que JP
   conteste. El largo y la historia 3D **los sigue subiendo él**. El detalle, con lo que el silencio NO
   autoriza, en `reglas/produccion.md`.
2. **Nunca recomendaciones de compra/venta ni precios objetivo.**
3. **Datos siempre verificados con fuente primaria.** Un número que no se puede verificar, no se publica.
4. **Solo empresas que coticen en bolsa o estén cerca de su IPO.** Nada de religión ni política.
5. **Nunca imágenes de IA de marcas o personas reales**, nunca fotos de agencia (Getty, Bloomberg,
   Reuters). Las capturas de la app de JP no se usan ni se guardan.
   **Cambio del 14 dic 2026, decidido por JP:** los **logos reales sí pueden entrar en una maqueta 3D**
   cuando el video compara productos con nombre y el dato viene de una fuente primaria (el comparativo
   de tarjetas de Banxico, por ejemplo). JP lo pidió para el largo de tarjetas: *"agrégale literalmente
   la tarjeta Infinite BBVA que se ve ahí, o la tarjeta Black Amex"*. Condiciones que siguen en pie:
   el logo es el de verdad (de Wikimedia o de la sala de prensa del emisor), **nunca uno generado por
   IA ni redibujado**; no se deforma ni se recolorea; y nada de dar a entender patrocinio.
6. **Un portafolio en pantalla va por sectores, nunca con nombres de empresas reales.**
7. **Cualquier relación entre quien escribe y la empresa analizada se declara**, aunque nadie pregunte.
8. **Un número proyectado o simulado se rotula con su SUPUESTO** ("Supone 1% sobre $8,000 al mes"),
   nunca con la palabra `ilustrativo`. Y **toda frase en pantalla empieza con mayúscula.**
9. **Las tres puertas, en orden, y ninguna se salta:** tema → **OK** → `guion.md` → **OK** → maqueta/QA → **OK**
   → voz y render. *"Haz el contenido de hoy" NO es luz verde de ninguna.*
   **En los shorts 2D, desde el 11 dic 2026, las dos últimas son UNA sola:** JP pidió ver solo la maqueta
   (*"nada más enséñame las maquetas… si quieres renderiza y súbelo ya directo"*). Sigue sin gastarse un
   crédito de voz antes de esa maqueta.
10. **El archivo final nunca viaja solo:** el mensaje lleva pegados el TÍTULO, la DESCRIPCIÓN y las etiquetas.

---

## 🧱 LAS TRES DE COMPOSICIÓN (JP, 26 dic 2026)

**1. Nada se transpone con TEXTO. Nada.** Ni un data label sobre su columna o sobre la línea de la
gráfica, ni un título sobre su subtítulo, ni el personaje 3D sobre una palabra, ni el pie de una
tarjeta bajo el muñeco. Si algo no cabe, se encoge o se mueve **lo que no es el dato**: la foto, la
escalera, el personaje. El texto nunca se esconde ni se deja tapar.
> **Reforzada el 1 ene 2027, porque volvió a pasar** (*"tiene que estar totalmente separado una de otra
> en todos los videos"*): un número y el trazo al que pertenece **nunca se tocan, en ningún punto del
> recorrido**. Si no hay sitio, el número sale del área de la gráfica: vale más leerlo fuera que
> encimado. Está garantizado en el motor (zonas de `curva` y valores de `columnas`); el detalle y las
> dos causas, en `reglas/defectos.md`.
> Y **un icono que no se reconoce de un vistazo al tamaño al que sale, no se usa**: se rehace o se
> cambia por un dato dibujado. Dos filtros ahora, no uno: cuántas veces se usó este mes y si se lee.

**2. La excepción, y solo esa: las FOTOS.** Transponer sobre una imagen está bien y además queda
bien — el personaje 3D trabajando en su escritorio sobre la foto del gancho es exactamente lo que
JP quiere, en este y en todos los videos. Lo que no puede es tapar **texto** que esté sobre esa foto.
> **Ampliada el 1 ene 2027:** *"Es muy importante que hayan imágenes, hacerlo visualmente impactante.
> Sobre todo en el inicio: la primera escena tiene que tener esa imagen."* **El gancho lleva foto
> siempre**, y la foto tiene que ser **de lo que dice esa escena** — si no aparece una a la primera,
> se busca hasta encontrarla, no se deja el hueco. El **crédito sale de `images/credits.json`**, nunca
> escrito a mano en el storyboard (sobrevive al cambio de foto y acredita a quien no es), y si es tan
> largo que el personaje lo tapa, se acorta el crédito.

**3. Los fondos se mezclan — y el NEGRO ya no existe.** *(Corregida el 1 ene 2027 por JP: "el fondo
está de color negro y eso nunca debe pasar… tiene que siempre estar el fondo de los colores
institucionales o en todo caso una foto, pero nunca en negro, se ve muy mal".)* Los únicos fondos son
**arena**, **azul** y **una foto**, alternados y nunca dos iguales seguidos. El azul se usa poco y
debería usarse mucho más. Si tanta alternancia deja demasiada arena, lo que entra no es negro: es una
foto de fondo (`bg_image`). **`scripts/ritmo_check.py` lo rechaza en la primera puerta**, antes de que
se gaste un crédito de voz.

Y una cuarta, de la misma conversación: **los iconos se agotan.** El reloj llevaba ocho apariciones
y la moneda seis cuando JP lo señaló. Antes de poner un icono, revisa si ya se usó este mes y
pregúntate si la escena no estaría mejor como `formula`, `metric`, `columnas` o `curva` — un dato
dibujado siempre gana a un pictograma repetido.

Y dos de operación: **nunca toques `main`** (solo el espejo `git push origin costa-studio-finance:main`), y
**`plan/posiciones-jp.md` solo lo llena JP**.

---

## 📅 DOS piezas al día: 16:30 y 19:30 (JP, 11 dic 2026)

*"Súbelo uno a las 4:30 y otro a las 7:30. Siempre, siempre, siempre."* Hora de CDMX. Sustituye el ritmo
de **una pieza al día** del 27 nov. La tabla de abajo sigue diciendo **qué formato** toca cada día; lo que
cambió es cuántas piezas y a qué hora. El largo y la historia 3D los sigue haciendo JP en persona.


| Día | Qué | Formato |
|---|---|---|
| Lunes 19:00 | 🏆 Ranking — cómo arranca la semana | short |
| Martes ≈17:00 | 📌 Publicación del día | publicación |
| Miércoles 19:00 | Análisis + Potencial | short |
| **Jueves 19:00** | 🎬 **Historia 3D puente** — anuncia el largo del domingo | historia |
| Viernes 19:00 | 🏆 Ranking — cómo cierra la semana | short |
| Sábado ≈17:00 | 📌 Publicación — el dato de la semana (la primera que se cae) | publicación |
| **Domingo** | **Largo** (16:9, 6–7 min) | largo |

**El calendario es una PROPUESTA, no una orden.** El primer mensaje a JP cada día es: qué toca según el
calendario, qué alternativa veo mejor y por qué. Se espera su respuesta antes de escribir nada. Es la puerta
cero y es la más barata de todas.

**La historia del jueves promete el largo del domingo en pantalla**, así que ese largo deja de ser negociable:
su borrador empieza el lunes anterior. Y **la hora ya no se dice ni se rotula nunca.**

Lo que hace cada formato: publicaciones = lo de hoy · shorts = contexto que dura meses · historia 3D = alcance
y marca · largos = horas de reproducción y búsqueda.

**Los videos con datos del día se hacen DESPUÉS del cierre** (`python3 scripts/market_close.py`).

---

## 🗂 Dónde está cada cosa

```
finance-videos/
  CLAUDE.md              ← este mapa
  reglas/
    editorial.md         gancho, guion, datos, fuentes, límites
    maqueta-3d.md        el manual del motor 3D (medidas exactas)
    defectos.md          la bitácora de correcciones de JP
    audio.md             voz, aire, música, créditos
    produccion.md        calendario, puertas, entrega
  engine3d/              motor de las historias 3D (Three.js: lib.js + cine.js)
  engine/                motor 2D de shorts y largos (long.js, engine.js)
  scripts/               la tubería (cada uno con su docstring)
  videos/<fecha>-<SLUG>/ historias 3D y shorts
  largos/<domingo>/      los largos
  assets/brand/          marca, colores, fuentes, logo
  plan/                  calendario, bancos de ideas, tareas, posiciones de JP
  plan/archivo/          planes de acción ya ejecutados
```

**Archivos de `plan/` que sí se usan:** `tareas.md` (las tareas programadas), `calendario-largos.md`,
`banco-historias.md`, `banco-empresas.md`, `voz-jp.md` (el tono), `posiciones-jp.md`, `publicados.md`,
`guion-de-rodaje.md` (el formato del guion), `qc-3d.md` (las cuatro puertas y el script `qc3d.py`).

---

## 🎬 Los dos motores, en una línea cada uno

**Historias 3D** (verticales, 75–90 s) — `engine3d/`, carpeta `videos/<fecha>-<SLUG>-historia/` con `story.js`.
```
node engine3d/render3d.js <carpeta> --qa        # hoja de 24 cuadros, gratis
node engine3d/render3d.js <carpeta> --at 57     # un cuadro suelto
node engine3d/render3d.js <carpeta>             # el MP4 (~30 min)
```
Todo es maqueta propia: aquí no entran fotos ni logos reales.

**Largos y shorts** — `engine/`, `scripts/render.js`, con fotos reales de licencia libre
(`scripts/fetch_images.py`, solo Openverse/Wikimedia/salas de prensa, `size=large`).

**JP en 3D** sale como recorte pequeño (≈1/8 de pantalla) en shorts (gancho y cierre), largos (inicio, 3–5
puntos y cierre) y publicaciones (primera y última imagen). `node engine3d/render_host.js <carpeta>`.

---

## ✍️ Las cinco que más se me olvidan al escribir

Están desarrolladas en `reglas/editorial.md`, pero aquí van para no tener que abrirlo:

1. **El gancho son 3 segundos y TRES capas juntas:** la voz arranca antes de 0.1 s, el texto se basta solo
   desde el cuadro 1, la música entra con cuerpo. Una cifra que choque o una contradicción.
2. **Cada escena se escribe partida en trozos de frase, y cada trozo lleva al lado lo que se ve justo ahí.**
   Si un trozo no tiene nada que poner al lado, esa frase sobra.
3. **Lo narrado se ve, y lo que se ve tiene un porqué.** Que aparezca el avión no basta: aparece porque alguien
   canjeó sus puntos. **Y antes de una lista, un ranking o una comparación, la voz ANUNCIA lo que viene**
   *(JP, 1 ene 2027: "tienes que decir 'a continuación, el ranking de los mejores ganadores del año'…
   porque empiezas como cuarto y yo no entendí")*: el puente va al final de la escena ANTERIOR, y los
   puestos se dicen con su número ("número cuatro"), no en ordinal suelto ("cuarto"). En pantalla, cada
   fila del ranking lleva su número; lo pone el motor.
4. **El mundo se escribe con detalle, no se nombra.** Qué hay dentro y qué se mueve, en dos párrafos.
5. **Que se entienda sin saber nada de finanzas.** Si la frase le pide al espectador que deduzca algo, está mal.

Y las historias **cierran con una pregunta**.

---

## Para cambiar el estilo

Editar `assets/brand/brand.json` o el motor, y probar con `videos/ejemplo-SE` (re-render sin gastar créditos).
Un solo MP4 por pieza en GitHub: sin renders de prueba ni versiones alternas.
