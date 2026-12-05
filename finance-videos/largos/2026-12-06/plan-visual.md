# Plan de acción visual · largo del 6 de diciembre
### Hecho después de revisar el largo del 29 de noviembre, escena por escena

---

## 1. El diagnóstico, medido (no opinado)

Conté los recursos visuales de los dos storyboards. **Todas las categorías empeoraron, y la de
"solo texto" subió.**

| Recurso | 29 nov (52 escenas) | **6 dic (34 escenas)** | |
|---|---|---|---|
| **Solo texto** (`statement` + `chapter`) | 42% | **59%** | 🔴 peor |
| Gráfica o tabla | 35% | **18%** | 🔴 la mitad |
| Logos en pantalla | 31% | **6%** | 🔴 |
| Iconos animados | 17% | **9%** | 🔴 |
| **JP en 3D** | 10% (5 escenas) | **6% (2 escenas)** | 🔴 **rompe la regla** |
| Banderas | 8% | **0%** | 🔴 |
| Viñeta animada (tormenta) | 6% | **3%** | 🔴 |
| Objeto 3D (canasta) | 4% (2 escenas) | 3% (1 escena) | 🟡 |
| **Pantalla de app** | 1 escena | **0** | 🔴 |

**Veinte de las 34 escenas son una frase sobre un fondo de color.** Eso es el video.

Y una regla rota de frente: **JP en 3D va "al inicio, en 3–5 puntos intermedios y al cierre"**. Tiene
inicio y cierre y **cero puntos intermedios**.

## 2. Lo que el motor ya sabe hacer y no estoy usando

`engine/long.js` tiene **23 renderers. Usé 9.** Los que faltan y aquí sí aplican:

| Renderer | Para qué sirve aquí | Costo |
|---|---|---|
| **`cascade`** | **A dónde se va tu aguinaldo**, paso por paso. Es la columna vertebral del video y no está. La regla de la casa ya la pide "siempre que el video explique cómo se reparte el dinero". | 0 |
| **`app`** | Pantalla redibujada de cetesdirecto (escalón 3) y **el saldo de la tarjeta bajando** (escalón 1). En el del 29 fue de lo mejor. | 0 |
| **`line`** | La deuda encogiéndose mes a mes; el fondo de emergencia llenándose. | 0 |
| **`timeline`** | Diciembre: cuándo cae el aguinaldo y el 20 como fecha tope. | 0 |
| **`metric`** | Fichas de cifra con su unidad, en vez de otro `statement`. | 0 |
| **`photo`** | Las dos escenas que el motor ya me marcó (gancho y cierre). | falta la foto |

Y de los **9 iconos** (`billete, escudo, flecha, moneda, paraguas, reloj, tarjeta, vela`) uso 3.

## 3. Qué cambio, escena por escena

**La narración NO se toca.** Son las mismas 736 palabras que aprobaste; cambia solo lo que se ve, y
varias escenas se parten en dos para que haya corte (la regla de la retención: la pieza pasa de 34 a
~46 escenas sin mover una coma).

| # | Hoy | Pasa a ser |
|---|---|---|
| 1 | Gancho plano, JP en un escritorio | **Foto de fondo** + el sobre de nómina abriéndose + `ICON.billete` ondeando |
| 2 | "20" con el rótulo colgado arriba | `timeline` de diciembre: los días corren y el 20 se enciende. **Arregla además el defecto de redacción** (hoy se lee "de diciembre, a más tardar" encima del número) |
| 5–7 | 3 escenas de texto | `rows` ya existe; **+ `metric`** con los 15 días y la fecha, y **JP en 3D señalando** |
| 8–10 | Texto + número + comparación | **`cascade`: aguinaldo bruto → parte exenta → parte gravable.** El número deja de estar solo |
| 11–15 | Capítulo + 4 statements seguidos | **`app` con el saldo de la tarjeta bajando** + la `bars` pictórica que ya está + **JP en 3D** |
| 16–18 | Capítulo + número + texto | La `tormenta` que ya está **+ `line`**: el fondo llenándose de un jalón contra a cuentagotas |
| 19–20 | Capítulo + filas | **`app` de cetesdirecto** (como el del 29) con su tasa de 6.20% |
| 21–23 | Capítulo + canasta + texto | La canasta se queda y **se le suma un segundo plano** (en el del 29 salía en dos escenas, no en una) |
| 24–28 | Capítulo + 4 statements + 2 donas | **`cascade` del reparto** (50/30/20, `ilustrativo`) en vez de la segunda dona, + **JP en 3D** |
| 29–30 | Lista + texto | La lista se queda; **los 5 iconos alineados a la derecha**, como pediste el 29 |
| 31–33 | Número + 2 statements | `timeline` de cierre + **JP en 3D** |

**Resultado esperado:** solo texto baja de **59% a ~30%**, gráficas suben de **18% a ~40%**, y JP en 3D
pasa de 2 a **7 escenas** (inicio + 5 intermedios + cierre), que es lo que manda la regla.

## 4. Lo único que necesita decisión tuya

1. **La foto del gancho.** La busqué y no encontré nada que pase el mínimo de 1600 px: los billetes
   mexicanos en Wikimedia son de 1915, los modernos tienen derechos de diseño de Banxico, y las de
   alta resolución que hay son de **dólares**, que para un video del aguinaldo está mal.
   → **Si tienes una foto que te guste, mándala** (como hiciste con la de Cathie Wood) y la meto. Si
   no, el gancho se arma con el sobre dibujado y el billete animado, sin foto.
2. **¿Apruebas que parta escenas?** No cambia ni una palabra tuya, solo reparte las mismas frases en
   más pantallas para que haya corte cada ~6 s.

## 5. Tiempo y costo

**Cero créditos.** Todo es tiempo de máquina: ~1 h de rearmado + 40 min de render. El guion no se
regenera porque no cambia.

**El reloj:** el largo se publica el domingo a las 10:00. Si me dices que sí esta noche, mañana
sábado queda armado, te mando la hoja de QA nueva y renderizo con tu OK.

## 6. La lección, para que no se repita

Esto no fue falta de recursos: **el motor ya tenía todo y yo armé el storyboard a base de
`statement`.** Es el camino fácil: una frase bonita sobre un color es rápido de escribir y se siente
terminado al leerlo, pero en pantalla son 20 láminas sin nada que pase.
**La regla que propongo anotar en `CLAUDE.md`:** antes de dar un storyboard por bueno, **se cuenta el
reparto de recursos y se compara contra el último largo**. Si "solo texto" pasa del 35%, el
storyboard no está terminado, por buenas que sean las frases.
