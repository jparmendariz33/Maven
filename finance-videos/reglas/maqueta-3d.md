# La maqueta 3D — el manual del motor

> **Se abre SIEMPRE antes de tocar un `story.js`**, junto con `reglas/defectos.md`.
> Aquí están los números exactos. Ninguno se estima a ojo: todos salieron de un defecto que JP cazó.

---

## 0. Las seis leyes de la maqueta

1. **Todo es sólido.** Ningún objeto se encima ni traspasa a otro. Nunca. (JP lo ha dicho cinco veces.)
2. **La franja de arriba (49%) es del rótulo.** Nada del mundo entra ahí.
3. **Ninguna pantalla se ve negra.** Si está en cuadro, está encendida.
4. **El mundo persiste.** Lo que una escena enciende, la siguiente lo apaga a propósito.
5. **Nada se corta en el borde del cuadro**, y menos si es texto.
6. **El mundo se mueve**: gente cruzando en los DOS sentidos, pantallas que cambian, objetos que caen.

---

## 1. Sólidos: las cuentas de la profundidad

| Qué | La cuenta |
|---|---|
| Un objeto detrás de un personaje | `z_objeto + fondo_objeto/2 < z_personaje` |
| Dos superficies paralelas (un texto sobre una tapa) | **mínimo 5 cm de separación**, o el z-buffer se come una |
| Enrasar al frente | manda la pieza **más atrasada que tiene que verse**, no el bulto |
| Un objeto SOBRE una barra y delante de las vecinas | **imposible**: hace falta una huella que sobresalga |

**El z-fighting no avisa.** Un número a 5 mm de la tapa del chocolate parpadeaba y desaparecía; a 10.5 cm se lee
siempre. Si un texto pegado a una superficie "a veces no sale", no es la luz: es la distancia.

**Antes de pelearte con los valores, escribe las desigualdades.** Si se contradicen, hay que cambiar la
estructura, no los números.

---

## 2. Anatomía del actor (`engine3d/cine.js`)

| Pieza | Altura sobre `root.y` |
|---|---|
| cadera | **+0.52** |
| torso (centro) | +0.50 |
| cabeza | +1.62 (+1.72 con cuello) |
| **alto total con pelo** | **2.35** — úsalo en `encuadra`, no 1.95 |

- **Sentarlo:** `y = y_del_cojín − 0.57`. (Con −1.34 queda enterrado dentro del sillón; con 0 queda flotando.)
  Y la z: pegado al respaldo se le entierran las piernas, muy al frente parece de pie delante del sillón.
- **`collar: 'suit'` dibuja un cono BLANCO en el pecho** (0, .82, .385). Eso era "el objeto blanco que
  traspasa a la cajera". Para una camisa usa `collar: 'crew'` + `trim`.
- **Dos personajes en la misma escena nunca llevan el mismo `hairStyle` ni el mismo color de pelo.**
  Disponibles: `mop`, y el color se da en `hair`. Si uno es el protagonista, el otro cambia los dos.
- **La mirada:** a cámara solo cuando LLEGA a algo; mientras camina, de perfil, `yaw ≈ −0.40` (nunca −1.05:
  a 60° la cara se deforma).
- **El personaje nunca se escala.** Si tiene que "entrar" en algo, que el objeto lo tape.

---

## 3. Encuadre: `encuadra()` y la trampa del techo

```js
const TEXTO = .49;
function encuadra(w, { cx, yBot, yTop, ancho, aire = 1.15, texto = TEXTO, tilt = 0, cz = 0 }) {
  const d  = Math.max(((yTop - yBot) * aire) / (.536 * (1 - texto)), ancho / .3015);
  const yc = (yBot + yTop) / 2 + .536 * d * texto / 2;
  cam(w, [cx, yc + tilt, cz + d], [cx, yc, cz]);
}
```
`fov` 30 vertical → `media_altura = 0.268 × d`, `media_anchura = media_altura × 0.5625 = 0.1508 × d`.

### LA TRAMPA DEL TECHO (JP, 11 dic 2026)
**`yc` crece con `d`.** O sea: cuanto más ancho pides, más alto apunta la cámara, y en un interior eso
llena media pantalla de techo. **La única cura es apretar `ancho`.** Bajar el `tilt` no sirve; alejarse,
tampoco.

| Dónde | `ancho` que funciona |
|---|---|
| Primer plano de un personaje y un objeto | 2.5 – 3.0 |
| Un personaje y su mueble | 4 – 6 |
| Sala o cuarto cerrado entero | **8 – 10** (con 11–12 ya es puro techo) |
| Calle o ciudad | 18 – 25 |

**Y el ancho se verifica contra lo que de verdad hay en el cuadro:** calcula `cx ± 0.1508 × d` y comprueba que
ningún rótulo del mundo, poste o letrero cae dentro. Un poste en `x = 2.9` arruinó dos planos cerrados seguidos.

### Reencuadrar cuando algo se movió
Si mueves un mueble, **revisa todas las escenas que lo encuadraban**. La escena 5 de la historia de la tarjeta
seguía apuntando a donde estaba el celular antes de mover el sillón: tres segundos de pared vacía.

---

## 4. Texto dentro del 3D: `label3d`

`label3d(texto, ancho, alto, { bg, ink, font, pw, ls })`

- Las opciones son **`ink` y `font`** (cadena CSS completa). `fg`/`size` se ignoran **en silencio** y el
  texto sale NEGRO.
- `ph = round(pw × alto / ancho)`.
- **Límite horizontal:** `caracteres × 0.62 × tamaño + ls × caracteres ≤ pw`.
- **Límite vertical, que nadie había escrito:** el tamaño de fuente tiene que caber en `ph`. Una fuente de
  190 px sobre un lienzo de 192 px de alto **no dibuja nada**.
- Si no cabe: **sube `pw` (a 2048) o baja la fuente. Nunca angostes el plano.**
- Un rótulo en zona oscura necesita `emissive` + `emissiveMap`, o se lee gris.

**Un texto cortado casi nunca es el lienzo: a veces es la z.** `DESPENSA` perdía letras porque el rótulo
estaba a 2 cm de la fachada y el z-buffer se las comía.

**Y si un rótulo 3D repite lo que ya dice el rótulo 2D, se borra.** La placa "10 accesos al año" duplicaba el
título y además se encimaba con la cabeza: fuera. Lo narrado ya se ve en el título.

---

## 5. El mundo vivo

- **Pantallas:** `p.visible = true; p.material.emissiveIntensity = Math.max(.55, 1.15 * k);`
  Nunca `visible = k > .01`: las pantallas no aparecen de la nada, ya estaban ahí.
- **Peatones en los dos sentidos** (JP, 11 dic 2026). Uno al menos camina al revés:
  ```js
  const alReves = i === 1;
  const x = alReves ? -11 + ((t * 1.28 + i * 7.4) % 22) : 9 - ((t * 1.45 + i * 7.4) % 22);
  a.rotation.y = alReves ? Math.PI / 2 : -Math.PI / 2;
  ```
  Todos en el mismo sentido se lee como una cinta transportadora.
- **Variedad en el fondo:** edificios de alturas y anchos distintos (`4.2 + ((i*37)%11)*.92`), ventanas de
  varios colores por ciclo, no un color único.
- **Cada escena declara el estado COMPLETO** de las piezas opcionales, aunque sea para apagarlas.

---

## 6. Materiales y suelos

- Piso de duela: `CanvasTexture` con la junta dibujada, plano en `y = .014` (no en 0: pelea con la sombra).
- `rbox` sale de `ExtrudeGeometry` y sus **UV están en unidades del mundo**: `repeat = 1 / medida`.
- Una tecla de teclado **ES** el `label3d`, no un `label3d` encima de una base: dos planos a la misma altura
  hacen z-fighting.

---

## 7. Qué revisar antes de dar una maqueta por buena

```
node engine3d/render3d.js <carpeta> --qa      # 24 cuadros, gratis
node engine3d/render3d.js <carpeta> --at 57   # un cuadro a tamaño completo
```
- [ ] Ningún objeto encima de otro, en ninguno de los 24 cuadros.
- [ ] Ningún texto cortado por el borde del cuadro ni por el lienzo.
- [ ] Ninguna pantalla negra.
- [ ] Ningún rótulo 2D encima de texto del mundo.
- [ ] En interiores, el techo ocupa menos de un quinto del cuadro.
- [ ] Gente cruzando en los dos sentidos donde haya calle o sala.
- [ ] Entrecerrando los ojos, ningún cuadro parece de otro video (una sola paleta).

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

---

## Las tres leyes del 3D (JP, 13 dic 2026 — "sí o sí siempre")

Dichas palabra por palabra al autorizar el largo en 3D. Mandan sobre cualquier otra nota de maqueta.

### 1 · Todo objeto es sólido: nada se traspasa, nada se encima
*"Todos los objetos en el video 3D deben de ser sólidos. Entonces no deben de traspasarse, no deben
de encimarse."*

No se resuelve a ojo cuadro por cuadro: **se resuelve con geometría**. Cada mundo declara sus líneas
(el mostrador, la pared, el borde del tapete) y los personajes se colocan **respecto a esa línea**,
no en coordenadas sueltas. Una tarjeta en la mano se escala contra el ancho de la mano, no contra la
pantalla. Si dos piezas comparten plano, una se separa en Z lo suficiente para que la sombra lo diga.

### 2 · Cada mundo lleno, y la mayoría de sus elementos en movimiento
*"Si el mundo es una ciudad, que haya los edificios con luces y luego coches pasando por la
carretera y se ve el asfalto, pero luego también se ve el pasto, las nubes, el sol, personas
pasando, pero pasando de un lado y al otro en direcciones totalmente distintas."*

Mínimo por mundo: **fondo que continúa** (no pared ciega), **techo o cielo**, **tres capas de
profundidad** y **al menos cuatro cosas animadas que no sean el protagonista**, con direcciones y
velocidades distintas entre sí. Un figurante que camina en la misma dirección que otro no cuenta
como dos.

### 3 · El video demuestra literalmente lo que dice la narración
*"Siempre la narración debe demostrar lo que dice el video. O al revés… si estás explicando algo de
la tasa de interés, por favor acuérdate que siempre debe de aparecer literal lo que dice."*

Si la voz dice un número, **ese número está en pantalla**. Si la voz dice "cuarenta y cinco días",
se ven los días contándose. Si dice "el límite", se ve el techo del límite. La prueba es tapar el
audio: un cuadro suelto tiene que decir la misma frase que la narración de ese segundo.

---

## Las nueve de la revisión del 13 dic 2026 (JP, sobre la maqueta v1 del largo)

La primera maqueta 3D del largo se llevó **40 correcciones en una sola vuelta**. Al clasificarlas salió
el mismo dato del 21 de noviembre: **31 de las 40 son mecánicas y medibles**. Por eso cada una de estas
nueve reglas está escrita para que `scripts/qc3d.py` pueda comprobarla sola.

### 1 · Todas las gráficas van en un pizarrón
*"Todas las gráficas y todo eso siempre tienen que aparecer en un pizarrón, y eso hay que hacerlo ley
porque se ve muy mal cuando están así como en alguna escena como esta."*

Dona, columnas, tablas, fórmulas, balanzas: **dentro del lienzo de un pizarrón o una pantalla que exista
en el mundo**. Nunca flotando sobre una sala, una calle o un ventanal.

**La única excepción**, dicha por JP: la gráfica que el personaje **recorre**, como el carrito sobre la
curva de la historia de SpaceX. Ahí la gráfica es el mundo, y entonces sí se vale.

**Corolario:** el texto **nunca se sale del pizarrón**. Si no cabe, se parte en dos láminas o se achica
la fuente, nunca se desborda.

### 2 · Un mundo, un bloque. Dos bloques como máximo
*"Si ya usaste esa escena de la tienda departamental, no hay que repetirla… máximo debe de reutilizarse
dos veces."*

Un mundo entra, cuenta su parte y se va. Volver a él una tercera vez es error. Y volver a él **después de
otro mundo** ya cuenta como segundo uso.

### 3 · Piso y pared, siempre de colores distintos
*"Siempre el piso y la pared tienen que ser de colores totalmente distintos para que contraste."*

La referencia que JP nombró: **el piso de madera de la tienda departamental**. En el aula, asientos rojos,
piso oscuro tipo cine y pared de otro color — un aula de universidad, no un cuarto de un solo tono.

### 4 · Ningún fondo negro
*"Si es de noche, pues está bien, pero añádele estrellas a la vista o igual aviones pasando."*

De día: cielo azul claro con nubes y sol. De noche: azul oscuro **con estrellas, luces y aviones**. Un
fondo negro plano es un error, no una decisión de luz.

### 5 · Todo el fondo en movimiento, en todas las escenas
*"Siempre tiene que haber movimiento y actividad, siempre, siempre, en todas las escenas."*

Mínimo cuatro cosas animadas que no sean el protagonista, en direcciones distintas. Lo que JP nombró:
aviones que pasan, coches que se mueven, árboles que se mecen, el mar, las estrellas, **el pizarrón que
cambia de contenido**, y el público que **levanta la mano o asiente**, no que está quieto mirando.

### 6 · Los pasos numerados van ARRIBA
*"Los iconos de 1, 2 y 3 tienen que ir más bien arriba. Siempre cuando queramos decir como los pasos o
cosas así, todo eso tiene que ir arriba."*

### 7 · Ningún texto encima del personaje
*"Están por encima del personaje, se están poniendo enfrente, cuando tienes todo un espacio al ladito."*

Si hay cuadro libre, el rótulo va ahí. El personaje no es fondo de pantalla.

### 8 · Un número, UN SOLO fondo
*"Ese número está dividido en dos partes: los primeros dígitos tienen de fondo el mar y los otros la pared.
Siempre tiene que estar en un mismo fondo."*

Una cifra no puede quedar partida entre dos superficies de distinto color. Y las cifras en mostaza
**llevan delineado negro**, porque sobre fondo claro se pierden.

### 9 · Los figurantes nunca cruzan delante del protagonista
*"Un personaje con playera amarilla pasa enfrente de la escena y eso se ve muy mal, se ve muy raro."*

Igual que la regla del mostrador del 10 de diciembre, pero al revés: la línea del protagonista es la que
manda, y los figurantes caminan **detrás** de ella. Y ningún figurante aparece dos veces seguidas en
escenas contiguas.

### Y la que ya estaba, que se volvió a romper
**Nada se traspasa.** En esta vuelta: la lavadora cruzaba el cuerpo del protagonista, los coches
atravesaban el asfalto y el personaje del camino **flotaba** sin tocar el escalón. Los pies tocan el
suelo que les toca, siempre.

---

## Lo que entró el 14 dic 2026 (el largo de tarjetas, 16:9)

### 10 · En 16:9 el cuadro es 3.16 veces más ancho que en vertical
Con `fov` 30 vertical, `media_altura = 0.268 × d` en los dos formatos, pero `media_anchura = 0.4765 × d`
en 16:9 contra `0.1508 × d` en vertical. **Ésa es la causa raíz** de los muros cortados y de los aviones
que se salen: un mundo construido para el vertical enseña de golpe tres veces más mundo a los lados.
Todo mundo importado se revisa a lo ancho antes de usarlo, y lo que aparezca de más o se quita o se llena.

### 11 · Los planos del aula: `pos.x === tgt.x`, siempre
*"Como que va cambiando de ángulo la toma del pizarrón. Yo preferiría que se mantuviera siempre mirando
hacia el frente… si quieres hacer zoom in o zoom out, perfecto."*

Cinco encuadres fijos —`general`, `pizarra`, `ponente`, `publico`, `escribe`— y en todos la cámara mira en
−Z o +Z **puro**. El zoom se hace acercando la cámara en z (`cerca`), nunca girándola. Y los planos que
miran al pizarrón llevan la firma **abajo** (`w.firmaAbajo`), porque arriba se encima con el marco.

### 12 · Una toma partida tiene la raya en el píxel 960 y no se mueve
Cámara en `x = 0` mirando a `x = 0`: así la línea que separa las dos mitades cae en el centro exacto del
cuadro y `noche()` puede teñir siempre a partir de ahí. La cámara es **fija**: si se mueve, la raya del
3D y la del 2D se separan. Un título centrado en una toma partida cruza dos fondos, así que va sobre su
propia banda (`tituloPartido`), nunca suelto.

### 13 · Un rótulo nunca se pone donde actúa alguien
En la toma partida las dos etiquetas empezaron abajo (chocaban con el teleprompter), pasaron a media
altura (cortaban por la cintura a los dos de la calle y tapaban las manos arriba de la víctima) y
acabaron en el tercio alto. **El orden de prueba es ése: teleprompter primero, actores después.**

### 14 · `label3d` pinta sobre un canvas de 1024 px de ancho
El `font` va en píxeles de ESE canvas, no del mundo: `800 64px` en una burbuja de 1 unidad es una mota, y
lo que se lee es `800 760px`. Además marca `receiveShadow`, así que un cartel entre figuras queda en
sombra: se le pone el mismo mapa como `emissiveMap` al **.30** (más alto quema el texto). Y si lo van a
ver cámaras que miran a +Z y a −Z, `side: DoubleSide`, no un `lookAt`.

### 15 · Una caja redondeada necesita su tablero
`rbox` no devuelve el rayo que el QC lanza hacia abajo desde los pies del protagonista. Toda superficie
que alguien pise —tarima, escalón, andén— lleva encima un `PlaneGeometry` horizontal a su altura exacta.
Sin él, el QC dice "flota" con un número que es, clavada, la altura de la pieza.

### 16 · Lo divertido se programa, no se improvisa
*"Hazlo divertido… la gente en el salón de aulas, cuando no entienden algo, salen signos de exclamación o
signos de interrogación. Como call outs."*

En el aula: seis burbujas `?` y `!`, repartidas **a propósito** entre las filas de abajo y las de arriba
de la grada (en un plano casi horizontal, una burbuja de la última fila se sale por arriba y una de la
primera se la come la cabeza de quien está más cerca), cada una 2.2 s de cada 7.5, desfasadas 1.27 s. En
los demás mundos el gag es de acción, no de rótulo: los niños columpiándose, el perro que cruza el parque,
el ladrón que se asoma detrás de la farola, el farol que parpadea.

### 17 · Un rótulo se escribe en coordenadas absolutas, nunca dentro de un `translate`

`L.txt` y `P.tiza` registran para el QC **las coordenadas que les pasas**, no las que el canvas acaba
usando. Si el rótulo se pinta dentro de un `C.translate(...)` o un `C.scale(...)`, pasan dos cosas a la
vez: todos los textos de esa lista quedan registrados en el mismo punto —el QC los canta encimados al
100%— y la luminancia del fondo se mide en la esquina del cuadro, no debajo del texto, así que el
contraste que te da es inventado. Si la figura necesita transformación, se dibuja la figura
transformada, se guardan las posiciones de las etiquetas y se escriben **después del `restore()`**.

### 18 · Un rótulo se mide en fracciones de su banda, nunca en píxeles

`yBase + 42` funciona con la cámara donde estaba el día que lo escribiste. Cambia la distancia, la banda
mide la mitad en pantalla y esos 42 px se salen por abajo. Todo en `P.al * .93`, `P.an * .5`, etc.

### 19 · Dibujar en el pizarrón exige que el pizarrón esté EN EL CUADRO

No basta con que el mundo lo tenga. `camAula` deja dicho en `w.__enPizarron` si el plano lo enfoca, y
`zona()` lo respeta: en los planos que miran al público, al ponente o al aula entera, `Z` es `null` y el
rótulo cae a la placa de la columna izquierda. **Una escena que dibuja una gráfica —calendario,
columnas, dona, balanza, tabla— va siempre en un plano que vea el pizarrón.** Por eso hay tres
(`pizarra`, `escribe`, `pizarra_lejos`): con dos no se puede alternar sin repetir.

Y los tres se centran **en el pizarrón** (x −1.6, que va de −9.5 a 6.6), no en la cámara que había antes
(x −4.1): la banda del cuerpo dibuja de lado a lado y con el eje corrido se salía por la derecha.

### 20 · El verde del pizarrón no puede llenar el tercio de arriba

Es verde oscuro, y el QC mide el tercio superior del cuadro buscando fondos negros (mínimo 34 de
luminancia). Si el plano lo recorta de borde a borde, lo suspende. Hay que dejar ver el canto de arriba
y un palmo de pared — que además es como se ve un pizarrón de verdad.

### 21 · El QC es el suelo; los cuadros sueltos son la prueba

`qc3d.js` imprime **todos los ERROR al final**, no escena por escena: un `grep` sobre el archivo a medio
escribir dice «0 errores» cuando lo que pasa es que aún no ha llegado al resumen. Y aun con el QC en
cero puede haber escenas sin un solo rótulo en pantalla. Antes de entregar, un cuadro suelto de cada
familia de plano: 20 s y cero créditos cada uno.

---

# El motor 2D de los shorts (11–14 dic 2026)

> `engine/engine.js` + `engine/iconos.js`. Se abre antes de tocar un `storyboard.json`.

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
