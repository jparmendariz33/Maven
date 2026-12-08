# La escalera de los cien mil
### Short vertical 3D · para subir el 9 de diciembre de 2026

**Formato:** historia 3D vertical, 9:16. **Duración estimada:** 62 s.
**Moneda:** dólares (decisión de JP, 8 dic).
**Sustituye** al short `2026-12-07-CUENTA-100K`, rechazado por JP el 8 de diciembre.

---

## La idea, dictada por JP

> *"Imagina que tienes 100,000. Esos te costaron 10 años en conseguir. Pero luego los siguientes
> 100,000 te van a costar 5 años. Y luego los siguientes 100,000 te van a costar 3 años."*

El video es **una escalera que se construye en pantalla**, con un escalón por cada cien mil dólares.
Cada escalón es más corto que el anterior. Eso es todo el argumento, y se ve antes de entenderse.

---

## La aritmética

**Quinientos dólares al mes, al diez por ciento anual.** Recalculado hoy:

| Meta | Tarda | Acumulado | Aportado de tu bolsa |
|---|---|---|---|
| $100,000 | **9 años 10 meses** | 9 a 10 m | $59,000 |
| $200,000 | **4 años 11 meses** | 14 a 9 m | $88,000 |
| $300,000 | **3 años 3 meses** | 18 a 0 m | $108,000 |
| $400,000 | **2 años 6 meses** | 20 a 6 m | **$123,000** |

**El primer tramo tarda exactamente cuatro veces lo que el cuarto** (9.85 ÷ 2.46 = 4.00). Dato exacto,
no redondeado, y mejor gancho que el "3.9 veces" de la versión anterior.

Al llegar a los $400,000 pusiste **$123,000**. Los otros **$277,000** no los depositó nadie.

**Sin decimales en ningún número hablado**, para que el TTS no vuelva a decir "diez punto uno años".

---

## Paleta: UNA sola

Regla de JP del 20 de noviembre, que la versión anterior rompió cuatro veces. Aquí: **la familia
azul, de noche a amanecer.** Cambia la luz, no el color — la disciplina de `ANT-short3d`.

`cuarto` noche `#17233F` → `escalera` madrugada `#1E3357` → `mecanismo` media `#2A4675`
→ `ciudad` amanecer `#4173D1` → `cierre` claro `#5A86DA`

El arco de luz **es** la historia: empiezas en un cuarto oscuro y acabas sobre la ciudad encendida.

---

## Reuso (JP, 8 dic: *"ser inteligente y ver de lo que hemos construido qué es lo que más hace sentido"*)

| Escena | De dónde sale | Qué se toma | Qué cambia |
|---|---|---|---|
| 1 | `JOBS-historia/story.js` → `garage(L)` | el banco de trabajo, el tablero, la lámpara única | sin herramientas: una libreta y una lámpara. No se menciona ningún garaje ni ningún año: es **tu** cuarto, no el de nadie |
| 2–5 | `COMPUESTO-historia/story.js` → `camino(L)` | la escalera de billetes, el personaje que trepa (`MIRA_SUBIENDO` → `MIRA_CAMARA`), las dos fichas del contador, `encuadra()` | 4 escalones gigantes en vez de 40 chicos; cada uno rotulado con su monto **y** su tiempo |
| 4 | `COMPUESTO` → `texBillete()` | la columna de billetes vista de cerca, verde abajo y dorado arriba | los dos montos van rotulados y narrados |
| 5 | `BIMBO-historia/story.js` → `ciudad(L)` | la ciudad que sube del suelo y enciende ventanas | amanece en vez de anochecer |
| 5 | `COMPUESTO` → `w.casa` | la casa como hito al pie del escalón 2 | — |

**Nada se nombra como un lugar real.** No hay obelisco, no hay Buenos Aires, no hay garaje de 1976:
son objetos, no escenarios citados. Es exactamente lo que pediste evitar.

---

## Las reglas nuevas, aplicadas

- **Todo lo que se ve, se narra.** Abajo, cada escena lleva su tabla de dos columnas. Ningún número
  aparece en pantalla sin que la voz lo diga, y la escena dura lo que tarda en decirse.
- **Ninguna palabra con carga se repite** dentro de dos frases seguidas.
- **El cierre lee su propia pregunta**, palabra por palabra.
- Ficha fija, visible todo el video: `$500 al mes · 10% anual · ilustrativo`. Se narra en la escena 1.

---

# ESCENAS

## 1 · El cuarto · 11 s · `cuarto` · noche

**Voz:** «Imagina que juntas cien mil dólares. Quinientos al mes, al diez por ciento anual.
Te tomó nueve años y diez meses.»

| Se ve | Se narra |
|---|---|
| JP sentado al banco, una lámpara | — (es el ambiente) |
| Ficha `$500 AL MES · 10% ANUAL · ILUSTRATIVO` | "quinientos al mes, al diez por ciento anual" |
| Ficha izquierda `AÑOS 9.10` | "nueve años y diez meses" |
| Ficha derecha `$100,000` | "cien mil dólares" |
| El primer escalón se construye, alto y largo | — (la voz dice el tiempo que tardó) |

**Gancho visual:** el escalón se levanta del suelo mientras se dice el plazo. A los 8 s entra el
segundo, **visiblemente más corto**, antes de explicar por qué. Ahí se decide quién se queda.

---

## 2 · La escalera se acorta · 13 s · `escalera` · madrugada

**Voz:** «Los cien mil que siguen no tardan otros diez años. Tardan cuatro años y once meses.
Los que vienen después, tres años y tres meses. Y los últimos, dos años y medio.»

| Se ve | Se narra |
|---|---|
| Escalón 2 · `$200,000` · `4 años 11 meses` | "cuatro años y once meses" |
| Escalón 3 · `$300,000` · `3 años 3 meses` | "tres años y tres meses" |
| Escalón 4 · `$400,000` · `2 años 6 meses` | "dos años y medio" |
| JP trepa, de perfil, un escalón por dato | — (se ve lo que la voz cuenta) |
| Ficha `AÑOS` subiendo a `20.6` | se narra en la escena 3 |

**Nada de "los segundos" ni "los cuartos".** "Los que siguen", "los que vienen después", "los últimos".

---

## 3 · Cuatro veces · 9 s · `escalera` · madrugada

**Voz:** «El primer tramo te costó cuatro veces lo que el último. El mismo dinero. Veinte años y seis
meses para los cuatrocientos mil.»

| Se ve | Se narra |
|---|---|
| `×4` grande, y debajo `más lento el primer tramo` **en su propia línea** | "cuatro veces lo que el último" |
| Ficha `AÑOS 20.6` | "veinte años y seis meses" |
| Ficha `$400,000` | "los cuatrocientos mil" |

**Arreglo de motor:** el sufijo baja a una segunda línea. Nunca más un `×3.9 má` cortado.

---

## 4 · Quién puso el dinero · 12 s · `mecanismo` · luz media

**Voz:** «De esos cuatrocientos mil, tú depositaste ciento veintitrés mil. El resto, doscientos
setenta y siete mil, lo pagó el interés. Nadie lo trabajó.»

| Se ve | Se narra |
|---|---|
| Columna de billetes de cerca | — |
| Tramo verde rotulado `$123,000 · lo que depositaste` | "tú depositaste ciento veintitrés mil" |
| Tramo dorado rotulado `$277,000 · lo que pagó el interés` | "doscientos setenta y siete mil, lo pagó el interés" |

Es el dato que vuelve útil al video: explica **por qué** los escalones se acortan.

---

## 5 · Sobre la ciudad · 10 s · `ciudad` · amanece

**Voz:** «No es que ganes más al final. Es que el dinero acumulado rinde más que tu depósito.
Y amanece con la casa pagada.»

| Se ve | Se narra |
|---|---|
| La cámara sube, la ciudad enciende ventanas | "amanece" |
| La casa al pie del escalón 2 | "la casa pagada" |
| Los cuatro escalones, completos, desde arriba | — (ya narrados) |

---

## 6 · El escalón que se pierde · 9 s · `ciudad` · amanece

**Voz:** «Si arrancas diez años tarde, no te faltan diez años de depósitos: te faltan doscientos
noventa mil dólares. Terminas con ciento diez mil, no con cuatrocientos.»

| Se ve | Se narra |
|---|---|
| El escalón 4 se apaga y se desvanece, y luego el 3 | — (lo dice la cifra) |
| `$110,000` contra `$400,000` | "ciento diez mil, no con cuatrocientos" |
| `−$290,000` | "te faltan doscientos noventa mil dólares" |

**Verificado:** $500 al mes al 10% durante 10 años 6 meses da $109,867; durante 20 años 6 meses da
$399,836. La diferencia es $289,970. Los diez años que faltan no son los primeros: son los últimos,
los que más rinden.

## 7 · Cierre · 7 s · `cierre` · claro

**Voz:** «¿En qué escalón vas tú?»

| Se ve | Se narra |
|---|---|
| `¿En qué escalón vas tú?` | **la misma frase, palabra por palabra** |
| Ficha `$500 al mes · 10% anual · ilustrativo` | ya narrada en la escena 1 |

Sin veredicto, sin recomendación, sin precio objetivo.

---

## Lo que falta antes de producir

1. **Tu OK a este guion.** Sin él no monto nada.
2. Después: **maqueta** — cuadros fijos, sin voz y sin render. Y hasta tu OK a la maqueta, nada de
   créditos de voz ni de render.
