# finance-videos — Costa Studio Finance

**Este archivo es el MAPA, no el manual.** Dice qué es el canal, las reglas que no se negocian nunca y
**a qué archivo ir antes de cada tipo de trabajo**. El detalle vive en `reglas/`, y se abre solo cuando toca.

Costa Studio es una agencia de influencer marketing; **Costa Studio Finance** es su canal de finanzas, aparte
pero con la misma marca. Firma en pantalla: «Costa Studio Finance / by JP Armendáriz», sin tarjeta ni fondo (JP, 2 ene 2027). El canal es de **JP Armendáriz** (@jparmendariz),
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
| **hacer CUALQUIER video nuevo, también los de datos** | **`blender3d/LEEME.md`** (todo va en el 3D nuevo desde el 1 ene 2027) |
| **tocar un `story.js` o cualquier maqueta 3D** | **`reglas/maqueta-3d.md` + `reglas/defectos.md`** |
| generar voz (Francisco actuado, elegida por JP) o mezclar música | **`reglas/audio.md`** |
| entregarle una pieza a JP | **`reglas/produccion.md`** |
| **tocar `engine/engine.js` o un `storyboard.json` de short** | **`reglas/maqueta-3d.md` + `reglas/defectos.md`** |
| programar o reemplazar un video en YouTube | **`reglas/produccion.md`** |
| ejecutar el flujo de un formato (comandos en orden) | la skill: `/historia`, `/short`, `/largo`, `/publicacion` |

**`reglas/defectos.md` es la bitácora de todo lo que JP ha corregido**, con la causa real de cada defecto.
Cada corrección nueva se anota ahí **el mismo día**, en un renglón. Esa es la regla que evita repetirlos.

---

## ⛔ LAS DIEZ QUE NO SE NEGOCIAN

1. **Solo se publica lo que JP aprobó en el mensaje del lunes.** Lo aprobado se publica solo, a su hora, también en 3D
   *(decisión de JP, 1 ene 2027: "una sola aprobación por semana, y lo aprobado se publica solo")*. Lo que no está
   aprobado no sale, aunque JP no conteste.
2. **Nunca recomendaciones de compra/venta ni precios objetivo.**
3. **Datos siempre verificados con fuente primaria.** Un número que no se puede verificar, no se publica.
4. **Solo empresas que coticen en bolsa o estén cerca de su IPO, durante los primeros cinco temas de «La cuenta de la
   calle».** Después se abre a dinero cotidiano mexicano (JP, 1 ene 2027). **Nada de religión ni política, nunca.**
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
9. **UNA aprobación por semana** (JP, 1 ene 2027; sustituye a las tres puertas). El lunes se le manda un solo mensaje con
   las dos piezas de la semana (tres desde febrero): gancho, guion, costo y **un cuadro real** de cada una. Contesta con números. Entre semana solo se le
   interrumpe por tres cosas: **un gasto fuera de lo aprobado, un dato que no se pudo verificar, o algo que toque sus
   posiciones.** Sin ese OK no se gasta voz ni render completo.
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

## 📅 El calendario: SOLO SHORTS 3D (aprobado por JP el 2 ene 2027)

*"Por ahora solamente hay que enfocarnos en hacer este tipo de shorts… hay que enfocarnos en algo que funcione y que hagamos bien."* Detalle: `plan/plan-solo-shorts.md`.

| Cuándo | Qué |
|---|---|
| Lunes | **El mensaje de la semana**: las piezas con gancho, guion, cuadro real y costo → JP contesta con números |
| 14–30 ene | **2 shorts por semana** de «La cuenta de la calle»: jueves y sábado, 19:00 CDMX |
| Febrero | **3 por semana** (martes, jueves y sábado) **solo si** los de enero salieron a la primera y hay uno terminado de reserva |
| Marzo | 3 por semana; la pregunta que más jaló se vuelve serie |
| 1 de cada 6 o 7 | Liga sutil con **influencer marketing**: mismo barrio y personajes. La agencia no se anuncia en el video; se declara que Costa Studio es una agencia de influencer marketing |

**EN PAUSA, no se produce ni se propone:** largos, historias 3D, publicaciones, encuestas, rankings y noticias del día. **Cero pauta.** Cuándo vuelve cada uno, en el plan.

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
  blender3d/             taller 3D realista (Blender): personas, utilería, labios
  engine3d/              motor anterior de las historias 3D (Three.js: lib.js + cine.js)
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

## 🎬 Los motores, en una línea cada uno

**Taller 3D realista — EL MOTOR DEL CANAL** (desde el 1 ene 2027) — `blender3d/`: personas de verdad, utilería real y **las gráficas
convertidas en objetos** (monedas, repisas, listón, maqueta). JP: *"actualiza absolutamente todo para que mantengamos este diseño en 3D"*.
```
python3 blender3d/taller.py qc|render|hoja|monta videos/<id>      # en ese orden; sin qc limpio, render se niega
```
Plantilla de video completo: `videos/2027-01-08-REFRI/`. Plan y estado por formato: `plan/plan-3d.md`.
**Los dos motores de abajo quedan solo para lo ya publicado.** Ningún video nuevo sale de ahí.

**Historias 3D** (verticales, 75–90 s) — `engine3d/`, carpeta `videos/<fecha>-<SLUG>-historia/` con `story.js`.
```
node engine3d/render3d.js <carpeta> --qa        # hoja de 24 cuadros, gratis
node engine3d/render3d.js <carpeta> --at 57     # un cuadro suelto
node engine3d/render3d.js <carpeta>             # el MP4 (~30 min)
```
Todo es maqueta propia: aquí no entran fotos ni logos reales.

**Largos y shorts** — `engine/`, `scripts/render.js`, con fotos reales de licencia libre
(`scripts/fetch_images.py`, solo Openverse/Wikimedia/salas de prensa, `size=large`).

**JP en 3D** *(su versión nueva, `reparto.py → jp()`, es prototipo: no sale hasta que la apruebe; la de abajo ya no se usa en piezas nuevas)* sale como recorte pequeño (≈1/8 de pantalla) en shorts (gancho y cierre), largos (inicio, 3–5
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
