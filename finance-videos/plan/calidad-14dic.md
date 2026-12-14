# Quality check de producción · 14 de diciembre de 2026

Pedido por JP: *"haz un quality check de la calidad, tanto de la data como del video… el estilo, los
visuales, el dinamismo, las fotos… puede mejorar infinitamente más. Haz un análisis plan para ver qué
hacer, cómo hacerlo, dónde hacerlo y por qué hacerlo."*

Todo lo que sigue está **medido**, no opinado. Los métodos están al final para que cualquiera lo repita.

---

# PARTE 1 · El diagnóstico, en números

## 1. El dinamismo: el short 2D está QUIETO el 65–78% del tiempo

Herramienta nueva: `scripts/dinamismo.py` (un cuadro cada 0.5 s, se recorta la banda de subtítulos
porque siempre cambia y falsea la cuenta, y se mide el cambio de un cuadro al siguiente).

| Pieza | Formato | Cambio medio | **Mediana** | **% casi quieto** |
|---|---|---:|---:|---:|
| Kahneman (20 nov) | **Historia 3D** | 10.29 | **5.41** | **25%** |
| Interés compuesto (28 nov) | **Historia 3D** | 6.80 | **4.36** | **27%** |
| ETF (14 dic) | Short 2D | 6.14 | 1.02 | 65% |
| Récord y cayó (15 dic) | Short 2D | 5.27 | 0.85 | 68% |
| Inflación (14 dic) | Short 2D | 4.64 | 1.43 | 76% |
| Pago mínimo (15 dic) | Short 2D | 4.13 | 0.89 | **78%** |

**La mediana del short 2D es 5 veces menor que la de una historia 3D.** El promedio engaña (los
cortes de escena lo inflan): lo que de verdad ve el espectador es la mediana, y 0.85 quiere decir
*lámina parada*. La razón estructural: en una escena de 10 s, la gráfica se dibuja en ~2.5 s y los
otros ~7.5 s no se mueve nada más que el Ken Burns de una foto y la píldora del subtítulo.

**Y lo peor es que el motor YA sabe hacerlo y no lo estamos usando.** Medido sobre los 24
storyboards de `videos/`:

| Recurso que existe en el código | Veces usado en un short |
|---|---:|
| `icon` (moneda, tarjeta, billete, reloj, escudo, paraguas, flecha… vivos) | **0** en las últimas 4 piezas |
| `vineta` (tormenta con rayo, curva que no para de subir) | **0** |
| `prop` 3D (objetos de `engine3d`, recorte PNG sobre la escena) | **0** |
| `sfx` (11 efectos diseñados: monedas, whoosh, thud, rise, fall, shine…) | **0 de 24 storyboards** |
| `escalera` (el personaje sube un escalón por año) | **no existe en el motor 2D**, solo en `long.js` |

O sea: la regla de JP del 20 nov —*"las gráficas llevan personaje, siempre; una gráfica donde solo se
mueve la línea está prohibida"*— **lleva 24 días escrita y nunca se cableó en el motor de shorts**. Es
exactamente el caso que CLAUDE.md llama "una regla solo existe donde está cableada".

En sonido pasa igual: un short lleva música + 2 plucks por escena y **nada más**. La moneda no suena
cuando aparece, la columna no suena cuando crece, la caída no suena cuando cae.

## 2. El estilo: las últimas cuatro piezas son la misma plantilla

| Pieza | Escenas | Orden de escenas |
|---|---:|---|
| ETF (14 dic) | 7 | photo · pie · formula · columnas · curva · statement · outro |
| Inflación (14 dic) | 7 | photo · curva · formula · columnas · pie · statement · outro |
| Pago mínimo (15 dic) | 7 | photo · formula · curva · columnas · pie · statement · outro |
| Récord y cayó (15 dic) | 7 | photo · formula · columnas · curva · pie · statement · outro |

Son **los mismos siete ladrillos barajados**, en la misma paleta `sand`, con el mismo azul en la
penúltima y el mismo negro en el cierre. Cuatro días seguidos. Quien vea dos seguidos ve el mismo
video. Falta además:
- **Miniatura propia**: `render.js --thumb` solo existe para largos; los shorts dejan que YouTube
  elija un fotograma.
- **Gramática de plano**: la regla de "dos escenas seguidas nunca comparten tamaño de plano" vive solo
  en las historias 3D. En 2D todas las escenas son el mismo "plano": lámina completa.

## 3. Las fotos: pocas, chicas, genéricas y repetidas

| Foto | En cuántas carpetas | Tamaño |
|---|---:|---|
| `graficas.jpg` (una calculadora) | **6** | 960×640 |
| `tablero.jpg` (pantalla del Nasdaq) | **6** | 2048×1365 |
| `cuenta.jpg` (escritorio con calculadora) | **4** | 960×638 |

- Las últimas cuatro piezas usan **3 fotos en total**, y dos de ellas se repiten dentro de la misma
  pieza (statement + outro).
- Todas son banco de imágenes CC0 **sin México por ningún lado**: ni un billete de peso, ni una
  sucursal, ni una calle, ni una cara. En la pieza de inflación llegamos a usar un **supermercado
  noruego**.
- Usadas como `bg_image` en duotono, una foto horizontal en un lienzo vertical es **textura, no
  imagen** (regla del 11 dic): no se distingue qué es.
- La causa no es que no haya fotos: es que el paso de buscarlas cuesta minutos y se está resolviendo
  con "copio las de ayer". Openverse con `size=large` y `license_type=commercial` sí devuelve
  fotografía grande y libre (lección del 6 dic).

## 4. Los datos: las últimas cuatro piezas no llevan UN SOLO dato real

Cada número de las cuatro va marcado `ilustrativo`, que es honesto, pero el resultado es que **el canal
de finanzas no está diciendo nada verificable**. Y lo grave: *para esos mismos temas existe el dato
real, gratis y citable.*

| Pieza | Lo que publicamos | Lo que existe, gratis |
|---|---|---|
| ETF | reparto por sector "ilustrativo" 34/14/10/42 | los pesos reales del S&P 500 por sector, públicos |
| Inflación | "supone 4% anual · ilustrativo" | **INPC de México (INEGI)** y la serie del Banco Mundial |
| Pago mínimo | "tasa de ejemplo 40%" | **CAT promedio de tarjetas (Banxico/Condusef)**, que es un dato oficial |
| Récord y cayó | 98 contra 100, inventado | cualquier reporte real con su consenso |

Comprobado hoy desde el contenedor:

| Fuente | Respuesta | Qué hace falta |
|---|---|---|
| Banco Mundial (`api.worldbank.org`) | **200 OK**, sin token | nada: se puede usar ya |
| Banxico SIE (`SieAPIRest`) | 400 = vive, pide token | **token gratis** (registro de 2 min) |
| INEGI BIE | 400 = vive, pide token | **token gratis** |
| Yahoo Finance | 429 ahora mismo (límite), normalmente sirve | ya está cableado en `fetch_data.py` |

**Dicho de otra forma: tenemos tubería de datos (`fetch_data.py`, `fetch_series.py`) y las últimas
cuatro piezas no la tocaron.** "Ilustrativo" dejó de ser la excepción y se volvió el formato.

## 5. Y el dato que ordena todo lo demás: el formato que funciona no es el que producimos

Datos del canal, bajados hoy (vidIQ · `vidiq_user_videos`):

| Pieza | Formato | Vistas | Likes | Likes/vistas |
|---|---|---:|---:|---:|
| Cinco dólares al día (28 nov) | **Historia 3D** | **104,976** | 7,455 | **7.1%** |
| Por qué aguantas la que pierde (20 nov) | **Historia 3D** | **11,987** | 918 | **7.7%** |
| Mercado Libre (5 dic) | Short 2D | 164 | 5 | 3.0% |
| Los primeros $100,000 (9 dic) | Short 2D | 141 | 2 | 1.4% |
| ASUR (22 nov) | Short 2D | 109 | 2 | 1.8% |
| Si tu acción cae 50% (11 dic) | Short 2D | 49 | 1 | 2.0% |
| Chips (8 dic) | Short 2D | 32 | 2 | 6.3% |
| Largo "Así invertiría hoy" (30 nov) | Largo | 766 | 7 | 0.9% |

**Las dos Historias 3D son 100 veces el mejor short 2D.** Y antes de atribuirlo a la pauta: la pauta
compra vistas, no likes. El **like por vista** es 7.1% y 7.7% en 3D contra 1.4–3% en 2D. De la gente
que llega, al triple le gusta lo que ve.

Aquí está la contradicción grande del calendario actual: **las dos piezas diarias que produzco son del
formato más débil del canal, y el formato que ya demostró 100 mil vistas está reservado a JP** (CLAUDE.md:
"el largo y la historia 3D los sigue haciendo JP en persona"). Esa regla se escribió por costo de
créditos; hoy el costo real es tiempo de máquina, que no se paga en créditos.

---

# PARTE 2 · El plan

Cuatro fases. **Las tres primeras cuestan 0 créditos de vidIQ** (solo tiempo de máquina y de sesión);
la cuarta cambia el calendario y es decisión de JP.

## FASE 1 · Que el motor 2D deje de ser una diapositiva · *esta semana*

**Por qué primero:** es lo que JP señaló ("el dinamismo"), está medido (mediana 0.85 contra 5.41), no
cuesta créditos y se puede re-renderizar sobre voces ya pagadas.

**Dónde:** `engine/engine.js`, `engine/iconos.js`, `scripts/make_audio.py`, `scripts/dinamismo.py`.

**Qué, en orden de impacto:**
1. **Los objetos siguen vivos después de dibujarse.** Hoy `curva`, `columnas`, `pie` y `formula`
   terminan su animación en los primeros 2–3 s y se congelan. Cambio: la línea respira y el punto del
   final late; la columna tiene textura de billete que se desplaza; la dona gira lento; la fórmula
   pulsa el resultado cuando la voz lo nombra. *Es la regla "los objetos están vivos" del 29 nov,
   aplicada al motor que no la tiene.*
2. **`escalera` y `carrito` portados al vertical.** La regla permanente de JP del 20 nov: ventas o algo
   que crece → el personaje sube escalones; una curva con movimiento → el personaje va en un carrito
   sobre la línea. Existe en `long.js` (16:9) y hay que hacerlo en 1080×1920. Con esto una gráfica deja
   de ser una gráfica y se vuelve una escena.
3. **Iconos y viñetas obligatorios en toda escena de rótulo.** `statement`, `outro` y `photo` aceptan
   `icon`/`vineta` y no los usamos nunca. Regla nueva: una escena sin gráfica lleva icono vivo, sin
   excepción.
4. **Diseño de sonido de verdad: 6–8 efectos por pieza**, de la librería que ya existe (`coins` cuando
   aparece dinero, `rise`/`fall` con la curva, `thud` en la caída, `shine` en el resultado). Hoy: 0.
5. **La puerta nueva:** `dinamismo.py` corre antes de subir. **Meta: mediana ≥ 3.0 y quieto < 40%.** Si
   no pasa, no se sube — igual que el mínimo de 7 s por escena.

**Cómo se verifica:** se re-renderiza con la misma voz una de las piezas ya hechas (ETF) y se comparan
los tres números antes/después. Cuesta 0 créditos.

## FASE 2 · Que dos piezas seguidas no se parezcan · *esta semana y la que viene*

**Por qué:** cuatro piezas con la misma plantilla y las mismas tres fotos se leen como el mismo video.

**Dónde:** `plan/anatomia-formatos.md`, la skill `/short`, `scripts/fetch_images.py`.

**Qué:**
1. **Tres plantillas distintas**, y se rota: **"La cuenta"** (hitos de tiempo con un número que crece y
   el personaje subiendo — la fórmula de los 104 mil), **"El desmontaje"** (un titular que casi todos
   creen y la cuenta dice otra cosa) y **"Construido desde cero"** (problema → pieza que lo resuelve →
   problema nuevo). Están descritas en CLAUDE.md y ninguna está implementada en 2D.
2. **Paleta por plantilla**, no `sand` siempre. Un video entero sigue teniendo UNA paleta (regla del
   20 nov); lo que cambia es de pieza a pieza.
3. **Regla de fotos:** mínimo 4 fotos distintas por pieza, **ninguna repetida de la pieza anterior**, y
   al menos una con **marca mexicana** (billete, calle, tienda, letrero en español) cuando el tema es
   México. Búsqueda con `size=large` y preferencia CC0. Si hace falta una persona, se le pide a JP —no
   existe fotografía libre de gente con cara y emoción (medido el 11 dic).
4. **Miniatura propia para shorts**: extender `renderThumb()` a 1080×1920. Hoy la elige YouTube.

## FASE 3 · Que cada pieza diga algo verificable · *la semana que viene*

**Por qué:** un canal de finanzas que solo publica aritmética "ilustrativa" no construye autoridad, y
el dato real es gratis.

**Dónde:** `scripts/` (dos fetchers nuevos), `plan/` (fuentes), CLAUDE.md (la regla editorial).

**Qué:**
1. **Dos tokens gratis que necesito de JP** (o los pido con el formulario seguro, sin que los escriba
   en el chat): **Banxico SIE** (CAT de tarjetas, TIIE, FIX, INPC) e **INEGI BIE** (inflación oficial,
   canasta). Con eso las piezas de deuda, inflación y peso pasan a llevar el dato real con su fuente.
2. **`fetch_mx.py`**: un script que baja esas series y las deja en `data.json` como ya hace
   `fetch_data.py` con Yahoo. Mientras llegan los tokens, el **Banco Mundial ya responde 200** y sirve
   para inflación anual de México.
3. **Regla editorial nueva:** *toda pieza lleva al menos un número real con fuente en pantalla. La
   marca `ilustrativo` se reserva para la proyección que acompaña a ese dato, nunca para la pieza
   entera.* Ejemplo: "el CAT promedio de una tarjeta en México es X% (Banxico, nov 2026)" y encima la
   simulación de los diez años, marcada ilustrativo.

## FASE 4 · Volver al formato que sí funciona · *decisión de JP*

**Por qué:** 104,976 y 11,987 vistas, con 7% de likes, contra 32–164 del formato que produzco a diario.
Es la diferencia más grande que hay en todo este documento, y ninguna mejora de la Fase 1 la iguala.

**La propuesta concreta, que JP aprueba o no:**
- **La pieza de las 19:30 pasa a Historia 3D dos o tres veces por semana**, producida por mí con
  `engine3d/` (el motor que hizo las dos que pegaron), y JP solo ve la hoja de QA.
- La de las 16:30 se queda como short 2D, ya con las Fases 1 y 2 encima.
- Lo que cuesta: **~30–40 min de máquina por historia** y los mismos 14 créditos de voz. No cuesta
  créditos extra.
- Lo que cambia en las reglas: CLAUDE.md dice hoy que la historia 3D la hace JP en persona. Esto lo
  cambiaría, y por eso no lo hago sin su sí.

---

# PARTE 3 · Qué necesito de JP

1. **El sí o el no a la Fase 4** (que yo produzca historias 3D para el slot de las 19:30).
2. **Dos tokens gratis**: Banxico SIE e INEGI. Se piden en un formulario seguro; nunca van en el chat.
3. **Fotos suyas** cuando una pieza necesite una persona (no hay fotografía libre de gente).
4. Confirmar si la **campaña de pauta sigue corriendo**: sin eso, ninguna cifra de retención del
   canal sirve para decidir (queda pendiente desde el 30 de noviembre).

# Método, para que esto se pueda repetir

- **Dinamismo:** `python3 scripts/dinamismo.py <mp4>` — cuadro cada 0.5 s, se recorta el 20% inferior
  (subtítulos), cambio medio de luminancia contra el cuadro anterior; "quieto" = cambio < 2.0.
- **Estilo y recursos:** recuento sobre los 24 `storyboard.json` de `videos/` (tipos de escena, claves
  usadas, fotos por carpeta y su tamaño con PIL).
- **Datos:** `curl` a las cuatro fuentes, código de respuesta y tamaño.
- **Rendimiento:** `vidiq_user_videos` del canal `UCw4ju50RUNzmswmU08RYOtQ`, 20 videos más recientes
  (5 créditos). Likes/vistas calculado a mano.
- **Lo que NO está medido y por eso no se afirma:** la retención real de las piezas nuevas (las del 14
  y 15 dic todavía no se publican) y cuánto de los 104 mil es pauta (el reparto por fuente necesita
  YouTube Analytics, no vidIQ).
