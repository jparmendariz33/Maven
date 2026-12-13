# Plan de acción · reconstruir la maqueta 3D del largo + el quality check
**Pedido por JP el 13 dic 2026**, después de revisar la maqueta v1 (44 escenas, 6:33).

---

## 0 · El dato que ordena el plan

Clasifiqué tus 40 notas una por una. **31 son mecánicas y medibles**; 9 necesitan ojo.

| Tipo | Cuántas | Ejemplos tuyos |
|---|---|---|
| **Medible por script** | 31 | texto fuera del pizarrón · número partido entre dos fondos · fondo negro · personaje flotando · objetos que se traspasan · mundo repetido · piso y pared del mismo color · nada se mueve en el fondo · rótulo encima del personaje |
| **Necesita ojo** | 9 | "esa escena se ve horrible" · "la balanza, más bonita" · "como un aula de Harvard" · si la explicación se entiende |

Es el mismo reparto del 21 de noviembre (14 de 19). **Por eso el QC va primero, no al final:** si lo
escribo después de reconstruir, me va a encontrar los mismos errores cuando ya los cometí otra vez.

---

## 1 · Las nueve reglas, ya anotadas ✅

Hechas antes de escribir este plan, en `reglas/maqueta-3d.md` y `reglas/editorial.md`:

1. Todas las gráficas van en un pizarrón. Única excepción: la gráfica que el personaje recorre (el carrito de SpaceX).
2. Un mundo, un bloque. Dos como máximo.
3. Piso y pared siempre de colores distintos.
4. Ningún fondo negro: cielo claro de día, azul oscuro con estrellas y aviones de noche.
5. Todo el fondo en movimiento, en todas las escenas.
6. Los pasos numerados van arriba.
7. Ningún texto encima del personaje si hay cuadro libre.
8. Un número, un solo fondo. Y las cifras en mostaza llevan contorno negro.
9. Los figurantes nunca cruzan delante del protagonista.
10. *(editorial)* Todo texto lleva contorno y se colorea contra el fondo de ESA escena.

---

## 2 · Fase QC · `qc3d.py` aprende a ver (≈1 h, cero créditos)

El script ya existe y revisa 15 cosas. Le agrego **once comprobaciones nuevas**, todas sacadas de tus notas.
Corre sobre la hoja de QA que ya se genera, así que **no cuesta render extra**.

| # | Comprobación nueva | La nota tuya que la motivó | Cómo la mide |
|---|---|---|---|
| 1 | Texto fuera del pizarrón | "las palabras Tarjeta, Anualidad y CAT se salen" | proyecta el rect del lienzo 3D al cuadro 2D y compara con la caja de cada texto |
| 2 | Texto sobre dos fondos | "los primeros dígitos tienen de fondo el mar y los otros la pared" | muestrea el cuadro detrás de la caja del texto; si la varianza de color pasa el umbral, error |
| 3 | Contraste insuficiente | "las letras negras no se ven" | luminancia media del fondo vs la del texto; mínimo 4.5:1 |
| 4 | Texto sin contorno | "siempre las letras deben estar subrayadas" | busca `borde` en cada llamada a `txt`/`rise`/`cifra` |
| 5 | Fondo negro | "no entiendo por qué el fondo es negro" | luminancia del tercio superior del cuadro |
| 6 | Mundo en más de 2 bloques | "no hay que repetir escenas" | cuenta bloques continuos por mundo en el story |
| 7 | Piso y pared del mismo color | "deben ser de colores totalmente distintos" | distancia de color entre los materiales de piso y pared del mundo |
| 8 | Fondo quieto | "siempre tiene que haber movimiento" | renderiza 2 cuadros con 0.4 s de diferencia y mide el cambio fuera de la silueta del protagonista |
| 9 | Personaje flotando | "el tipo está flotando en un punto" | distancia de los pies a la superficie que le toca |
| 10 | Sólidos que se traspasan | "la lavadora está traspasando al personaje principal" · "los coches traspasan el asfalto" | solape de cajas envolventes entre los objetos nombrados de cada escena |
| 11 | Rótulo encima del personaje | "están por encima del personaje cuando tienes todo un espacio al ladito" | solape de la caja del texto con la silueta proyectada |

**Resultado:** `qc3d.py` imprime una lista de ERRORES por escena. Mientras haya uno, no se renderiza.

---

## 3 · Fase MUNDOS · siete mundos, siete bloques (≈3 h)

Hoy hay 9 bloques en 6 mundos, con **tres mundos repetidos** (tienda, casa y auditorio). Propuesta:

| Bloque | Escenas | Mundo | Qué cambia |
|---|---|---|---|
| 1 | 1–6 | **`tienda`** | La compra de la lavadora **se adelanta aquí**, para no volver a la tienda después. El de playera amarilla **sale**: los figurantes caminan detrás de la línea del protagonista y ninguno repite en escenas contiguas. Más luz. |
| 2 | 7–24 | **`aula`** *(nuevo, sobre el auditorio)* | **Aquí se explica todo** y **aquí viven todas las gráficas**, en el pizarrón: qué es, el límite, las dos fechas, la dona del 57.9%, la anualidad, la tasa, el CAT y la balanza. Asientos rojos, piso oscuro tipo cine, pared de otro color, como pediste. El pizarrón **cambia de contenido**; el público **levanta la mano y asiente**. |
| 3 | 25–27 | **`montaña rusa`** *(nuevo)* | **Reemplaza el camino**, que fue la escena que menos te gustó. Tu propia idea: los meses sin intereses como una curva que el personaje **recorre en el carrito**, estilo SpaceX. Es además la única gráfica que la regla 1 permite fuera del pizarrón. |
| 4 | 28–30 | **`sala`** | Puntos y beneficios. Fondo con **aviones que ruedan y despegan**, pantalla de vuelos que cambia, gente que camina. Fuera el figurante que está parado sin hacer nada. |
| 5 | 31–36 | **`aula`** (2.º y último uso) | La tabla comparativa, proyectada **dentro** del pizarrón, con el texto medido para que no se salga. |
| 6 | 37–40 | **`mercado`** *(nuevo)* | **Qué hacer**, en escenas separadas: cada consejo aparece como un objeto que entra, al estilo del canje del short. Nada de panel de ✓ con velo encima. |
| 7 | 41–44 | **`cajero`** *(nuevo)* | **Qué NO hacer**, en su propio mundo y sus propias escenas, como pediste que fueran "totalmente distintas". |

**La `casa` sale del video.** Era estática, el ventanal partía los números en dos fondos y todo lo que
explicaba se va al pizarrón. Es la consecuencia directa de tus notas, pero es la decisión más grande del
plan: **dime si te parece o prefieres conservarla.**

El guion **no cambia de texto**: cambian los mundos y la puesta en cámara. Las 801 palabras y los 70
créditos de voz siguen iguales.

---

## 4 · Fase CONSTRUCCIÓN (≈4 h)

1. `aula` nueva, con sus tres capas de color y su público reactivo.
2. `montaña rusa`, `mercado` y `cajero`.
3. Un helper `pizarron()` que **mide el texto antes de dibujarlo** y parte la lámina si no cabe: así la
   regla 1 deja de depender de que yo me acuerde.
4. Balanza rehecha con detalle: fiel, cadenas, platos con labrado, aguja que oscila.
5. Las 44 escenas re-encuadradas con las reglas 6, 7 y 8.

---

## 5 · Fase REVISIÓN (≈1 h)

1. `qc3d.py` hasta cero errores.
2. Hoja de QA de 88 cuadros, mirada entera.
3. **Cuadros sueltos a tamaño completo** de las seis escenas que marcaste como peores.
4. Te la mando con mi propia lista de lo que todavía veo mal, como esta vez.

---

## 6 · Lo que NO hago hasta tu OK

- Voz de Francisco (**70 créditos**).
- Render completo (**≈58 min**).
- Miniatura 16:9 y `youtube.md`.

---

## 7 · Sobre la fecha

El video era para hoy, domingo 13. Con esta reconstrucción **no sale hoy**. Las opciones:

- **A · Se mueve al domingo 20** y este queda bien hecho.
- **B · Sale hoy una versión corta**, solo con los bloques que ya funcionan (tienda + aula), de unos 3 minutos.
- **C · Sale hoy como está**, con los defectos que marcaste.

Mi recomendación es **A**: los defectos que encontraste no son de acabado, son de arquitectura, y el
canal lleva una semana prometiendo este largo en la historia del jueves. Una semana más es barata
comparada con subir las escenas que tú mismo llamaste horribles.
