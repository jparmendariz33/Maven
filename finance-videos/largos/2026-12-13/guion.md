# Largo · CÓMO ELEGIR TU TARJETA DE CRÉDITO · domingo 13 de diciembre de 2026

**Formato:** `/largo` (16:9, motor 2D `engine/long.js`) · 34 escenas · **849 palabras** (el rango del formato es 720–850)
**Duración estimada:** **7 min 04 s** con la voz de JP (~120 palabras/min, medido en los largos anteriores).
Ninguna escena pasa de 45 palabras. Si al grabarlo se te hace largo, lo primero que se cae son las
escenas 9 y 19, que refuerzan sin aportar dato nuevo (−47 palabras → 6:40).
**Se publica:** domingo 13 de diciembre, 10:00 · **la voz la graba JP** (no hay voz de IA, no se gastan créditos).
**Estado:** 🚦 PRIMERA PUERTA — esperando tu OK. No hay `storyboard.json` ni imágenes bajadas todavía.

> **Este largo es la promesa de la historia 3D del jueves.** En el segundo 61 de la historia el pizarrón
> dice *"Este domingo: cómo elegir tu tarjeta"*. Así que el video tiene que cumplir dos cosas concretas:
> **cómo se elige** y **cómo se le saca provecho**. Lo demás es relleno.

---

## 1 · El ángulo

**Lo que dicen todos:** "las tarjetas de crédito son peligrosas, cobran tasas altísimas, mejor no las uses".
Es el titular de siempre y es por donde el espectador llega.

**Lo que no dice casi nadie, y es el cuerpo del video:** que en México **casi 6 de cada 10 tarjetas no
pagan un solo peso de intereses**. No es un truco ni una minoría rara: es la mayoría. El reporte de
Banxico las llama *clientela totalera* y su tasa efectiva es **cero**. O sea, la tarjeta no tiene una
tasa: tiene dos, y cuál te toca lo decides tú cada mes, no el banco.

**Las cifras donde los medios no coinciden:** el 9 de diciembre circuló en prensa un 51.34% y un 51.20%
para la misma cosa. No pude abrir el SIE para confirmarlo, así que **esas cifras no entran**. En su
lugar va el **52.7%** del reporte oficial de junio de 2025, que sí leí completo.

**Por qué dura meses:** no hay ninguna noticia aquí. Las proporciones de Banxico se mueven décimas al
año y la mecánica — fecha de corte, totalero, anualidad contra beneficios — no cambia. Dentro de seis
meses sigue siendo cierto todo.

**El motor narrativo:** *la misma tarjeta, dos personas distintas.* Todo el video es la comparación
entre el que paga el total y el que no, y cada capítulo la mide con una cifra distinta.

---

## 2 · La tabla de verdad de los datos

| Cifra | Estado | Fuente | ¿Entra? |
|---|---|---|---|
| 57.9% de las tarjetas son de clientela totalera | Hecho medido | Banxico, RIB junio 2025, p. 13 | **Sí**, es el gancho |
| Tasa efectiva de la clientela totalera: cero | Hecho medido | Banxico, RIB junio 2025, p. 11 | **Sí**, es la tesis |
| 23.9% / 37.1% / 52.7% | Hecho medido | Banxico, RIB junio 2025, Cuadro 1 y p. 26 | **Sí**, las tres juntas |
| Anualidad promedio $567 · $415 / $525 / $1,646 | Hecho medido | Banxico, RIB junio 2025, Cuadro 1 | **Sí**, es el capítulo 3 |
| TEPP por nivel: 25.8% / 25.4% / 18.8% | Hecho medido | Banxico, RIB junio 2025, Cuadro 1 | **Sí**, y es contraintuitivo |
| 24.2% de los no-totaleros paga el mínimo | Hecho medido | Banxico, RIB junio 2025, nota 26 | **Sí**, es el error común |
| Cetes 28 días 6.20% | Hecho ocurrido | Banxico, subasta del 8 dic 2026 | **Sí**, con fecha explícita |
| $403 de rendimiento al año | **Cálculo propio** | $6,500 × 6.20% | **Sí**, con el supuesto rotulado |
| $960 de puntos al año | **Cálculo propio** | $8,000 × 12 × 1% | **Sí**, con el supuesto rotulado |
| $13,717 al mes para que una Platino se pague sola | **Cálculo propio** | $1,646 ÷ 1% ÷ 12 | **Sí**, con el supuesto rotulado |
| 22.82% · 36.29% · 51.34% (prensa, ene–feb 2026) | **No verificada** | Notas de prensa citando el SIE | **No.** Los medios no coinciden y no abrí la fuente |
| Beneficios de Mastercard por nivel | **No verificada** | — | **No.** Su sitio bloquea el acceso automatizado |
| Cuál tarjeta conviene / cuál banco es mejor | — | — | **No.** Es recomendación, y este canal no recomienda |

Comprobaciones aritméticas y supuestos: en `fuentes.md`, al final.

---

## 3 · Estructura · 3 capítulos, 34 escenas

Los primeros 15 segundos llevan **tres planos distintos** y el dato va en el primero, antes que nada.
Nadie se presenta: el video arranca con la cifra.

---

### GANCHO · escenas 1–4 · 0:00–0:22

| # | Se NARRA (tal cual) | Se VE |
|---|---|---|
| 1 | De cada diez tarjetas de crédito que hay en México, casi **seis** no pagan un solo peso de intereses. | `bignum` **57.9%** en mostaza, sobre `bg_image` en duotono azul de una terminal de pago. Ficha chica: `Banxico · junio de 2025`. **JP en 3D** abajo a la izquierda (`pos: "bl"`, size 300), mirando el número. |
| 2 | Ni uno. Su tasa de interés, medida por Banxico, es **cero**. | CORTE a `statement` azul: **"Tasa efectiva: 0%"**, con *cero* en serif mostaza. Sub: `Clientela totalera · Banxico, junio de 2025`. Sin JP. |
| 3 | Y no tienen una tarjeta especial. Es la misma que la tuya. Lo único distinto es **cuándo** pagan. | CORTE a `compare` de 2 tarjetas idénticas en gris, con un solo renglón distinto abajo: *Paga el total* / *Paga una parte*. Nada de cifras todavía. |
| 4 | En los próximos seis minutos: cómo funciona de verdad una tarjeta de crédito, **cómo** se elige el nivel que te conviene, y qué tiene que pasar para que te deje dinero en vez de quitártelo. | `list` de 3 puntos entrando uno a uno: *Cómo funciona · Cómo se elige · Cómo te deja dinero*. **JP en 3D** `bl`, señalando. |

---

### CAPÍTULO 1 · La tarjeta tiene dos tasas, y tú eliges · escenas 5–13 · 0:22–2:20

| # | Se NARRA | Se VE |
|---|---|---|
| 5 | — | `chapter` **1 · La tarjeta tiene dos tasas** · sub *Y cuál te toca lo decides cada mes* |
| 6 | Banxico publica un reporte que se llama Indicadores Básicos de Tarjetas de Crédito. El último trae datos a junio de 2025 y mide **veintiséis punto cinco millones** de tarjetas. | `photo` layout `split`: a la izquierda el texto, a la derecha foto del edificio de Banco de México. Rótulo: `26.5 millones de tarjetas`. |
| 7 | Ahí separa a los tarjetahabientes en dos grupos. A los que pagan el **total** de su estado de cuenta cada mes les dice *totaleros*. A los que dejan un saldo, *no totaleros*. | `compare` de 2 tarjetas: **Totalero** (mostaza) y **No totalero** (terracota), con la definición de Banxico citada chiquita debajo de la primera. |
| 8 | Y aquí está el dato que casi nadie conoce: el **cincuenta y siete punto nueve por ciento** de las tarjetas son del primer grupo. | `donut` de 2 rebanadas: 57.9% mostaza, 42.1% terracota. Centro: `57.9%`. **JP en 3D** `br`, reaccionando. |
| 9 | Si pagas el total, no generas intereses. Así está diseñado el producto, no es ningún premio. Por eso su tasa efectiva sale en cero. | `statement` azul: **"No generas intereses"** con *cero* en mostaza. |
| 10 | Ahora, del otro lado. La tasa promedio de **todas** las tarjetas fue veintitrés punto nueve por ciento. | `bars` verticales, primera barra: **23.9%** · *Todas las tarjetas*. Eje Y visible. |
| 11 | Pero si solo cuentas a los que sí pagan intereses, sube a **treinta y siete punto uno**. | Entra la segunda barra: **37.1%** · *Solo clientela no-totalera*. |
| 12 | Y si además esa deuda no trae ninguna promoción, llega a **cincuenta y dos punto siete por ciento**. | Entra la tercera barra, terracota y la más alta: **52.7%** · *No-totalera, sin promociones*. Las tres barras juntas en pantalla. **JP en 3D** `bl`, size 300, para no tapar la tercera. |
| 13 | O sea, la misma tarjeta puede costarte cero o puede costarte más de la mitad al año. Y eso no lo decide el banco: lo decides tú el día que pagas. | Las tres barras se quedan; entra una llave que une la primera y la última con el rótulo **"0% → 52.7%"**. |

---

### CAPÍTULO 2 · Qué ganas si pagas el total · escenas 14–23 · 2:20–4:10

| # | Se NARRA | Se VE |
|---|---|---|
| 14 | — | `chapter` **2 · Qué ganas si pagas el total** · sub *Tiempo, rendimiento y puntos* |
| 15 | Lo primero que ganas es **tiempo**. Tu compra se carga a la tarjeta hoy, pero el dinero sale de tu cuenta hasta la fecha límite de pago. | `timeline` de 3 hitos: *Compras · Corte · Fecha límite de pago*. |
| 16 | Dependiendo de dónde caiga tu fecha de corte, eso pueden ser desde unos días hasta casi cincuenta. | El timeline se estira; entra el rótulo **"hasta ~50 días"** en mostaza sobre el tramo. |
| 17 | ¿Y qué haces mientras tanto con ese dinero? Lo dejas trabajando. Los Cetes a veintiocho días pagaron **seis punto dos por ciento** en la subasta del ocho de diciembre. | `bignum` **6.20%** · sub *Cetes 28 días · Banxico, subasta del 8 de diciembre de 2026*. Ficha: `En México, Certificados de la Tesorería (Cetes)`. |
| 18 | Con un saldo promedio de seis mil quinientos pesos, eso son unos **cuatrocientos tres pesos** al año. Que no es una fortuna, pero es dinero que antes no tenías. | `bignum` **$403** · sub con el supuesto literal: `Supone un saldo promedio de $6,500 a 28 días`. **JP en 3D** `bl`. |
| 19 | Lo segundo que ganas son los **puntos**. Y los puntos no salen de gastar más: salen de pasar por la tarjeta lo que ya ibas a gastar de todos modos. | `list` de 3: *Despensa · Gasolina · Servicios*, con iconos. |
| 20 | Con ocho mil pesos al mes y un punto por cada cien, son unos **novecientos sesenta pesos** al año. | `bignum` **$960** · sub: `Supone $8,000 al mes y 1 punto por cada $100`. |
| 21 | Suma las dos cosas: **mil trescientos sesenta y tres pesos**. | `cascade` de 3 renglones: `Rendimiento $403` + `Puntos $960` = **`$1,363`**. |
| 22 | ¿Y cuánto cuesta la tarjeta? La anualidad promedio que reporta Banxico es de **quinientos sesenta y siete pesos**. | Entra en la misma pantalla el renglón `Anualidad ($567)` en terracota, entre paréntesis y sin signo. |
| 23 | Te quedan **setecientos noventa y seis pesos** a favor. Esa es toda la aritmética. Y solo funciona si pagas el total, porque si no, los intereses se comen esto y mucho más. | El total **+$796** en mostaza. **JP en 3D** `br`, reaccionando al número. Ficha chica: `Anualidad promedio · Banxico, junio de 2025`. |

---

### CAPÍTULO 3 · Cómo se elige el nivel · escenas 24–30 · 4:10–5:45

| # | Se NARRA | Se VE |
|---|---|---|
| 24 | — | `chapter` **3 · Cómo se elige el nivel** · sub *Clásica, Oro o Platino* |
| 25 | Las tarjetas vienen en niveles, y Banxico los mide por separado. Las Clásicas son el **cincuenta y siete por ciento** de todas; las Oro, el treinta y tres; las Platino, apenas el nueve. | `donut` de 3 rebanadas: Clásica 57.3% · Oro 33.2% · Platino 9.4%. |
| 26 | Aquí viene lo contraintuitivo. La anualidad promedio de una Clásica es de cuatrocientos quince pesos; la de una Platino, **mil seiscientos cuarenta y seis**. Casi cuatro veces más. | `table` de 3 renglones (Clásica / Oro / Platino) y una columna: *Anualidad promedio*. $415 · $525 · **$1,646**. |
| 27 | Pero su tasa de interés es la **más baja** de las tres: dieciocho punto ocho por ciento, contra veinticinco punto ocho de una Clásica. | Entra la segunda columna: *Tasa efectiva promedio*. 25.8% · 25.4% · **18.8%**, con la Platino resaltada. **JP en 3D** `bl`, size 300. |
| 28 | Entonces, ¿cuál conviene? Depende de una sola pregunta: **cuánto gastas**. Para que una Platino se pague sola con puntos, necesitas pasarle unos **trece mil setecientos pesos al mes**. Si gastas menos que eso, la Clásica te deja más dinero. | `formula`: `$1,646 ÷ 1% ÷ 12 = $13,717 al mes`. Sub con el supuesto: `Supone 1 punto por cada $100`. |
| 29 | Y los beneficios del nivel alto solo cuentan si de verdad los usas. Visa, por ejemplo, tiene una sala en la Terminal 1 del aeropuerto capitalino, con hasta diez accesos al año según el nivel. Si no viajas, eso vale cero. | `photo` layout `full`: foto de una sala de aeropuerto, con el texto abajo. Ficha: `visa.com.mx, consultado el 10 de diciembre de 2026`. |
| 30 | Así que el orden correcto es al revés de como lo hace casi todo el mundo: primero ves cuánto gastas y qué beneficios vas a usar de verdad, y **hasta el final** eliges el nivel. Nunca al revés. | `list` de 3 numerados: *1. Cuánto gastas · 2. Qué beneficios usarías · 3. Y hasta ahí, el nivel*. |

---

### EL ERROR COMÚN · escenas 31–32 · 5:45–6:15

| # | Se NARRA | Se VE |
|---|---|---|
| 31 | Y el error que más caro sale: el **pago mínimo**. De los que no pagan el total, el veinticuatro por ciento paga exactamente eso. El mínimo está diseñado para que la deuda no crezca, no para que baje. | `bignum` **24.2%** terracota · sub *De la clientela no-totalera paga solo el mínimo · Banxico, junio de 2025*. |
| 32 | Ahora piénsalo tú un momento: ¿tú sabes cuál es tu fecha de corte? Porque si no la sabes, no estás usando la mitad del producto. Dímelo en los comentarios, me da curiosidad cuántos la tienen presente. | `personal` azul · título en serif: **"¿Sabes cuál es tu fecha de corte?"** · **JP en 3D** `bc`, mirando a cámara. |

---

### RESUMEN Y CIERRE · escenas 33–34 · 6:15–6:46

| # | Se NARRA | Se VE |
|---|---|---|
| 33 | Resumiendo. Una: la tarjeta tiene dos tasas y la que te toca la eliges el día que pagas. Dos: si pagas el total, el tiempo y los puntos cubren la anualidad y sobra. Y tres: el nivel se elige por lo que gastas. | `list` de 3 puntos, entrando uno a uno, cada uno con su cifra ancla: `0% o 52.7%` · `+$796 al año` · `$13,717 al mes`. |
| 34 | Esto es contenido educativo, no es asesoría financiera, y no te estoy diciendo que saques una tarjeta. Te estoy diciendo cómo funciona la que ya tienes. El domingo que viene, la regla del setenta y dos: en cuánto tiempo se duplica tu dinero. | `outro` · pregunta fijada: *¿Sabes cuál es tu fecha de corte?* · `cta` · `sources`: Banxico (RIB junio 2025 y subasta del 8 dic 2026) · visa.com.mx. |

---

## 4 · Decisiones de estilo

- **Paleta:** una sola familia — azul profundo para capítulos y afirmaciones, mostaza para todo lo que
  está a favor del espectador, terracota **solo** para los tres números que duelen (52.7%, la anualidad
  entre paréntesis y el 24.2%). Si un cuadro de la hoja de QA parece de otro video, está mal.
- **Fotos reales previstas (12):** edificio de Banxico · terminal de pago · estado de cuenta en papel ·
  despensa · gasolinera · sala de aeropuerto · tres de tarjetas genéricas sin marca legible · dos de
  calendario/agenda para la fecha de corte · una de la Bolsa Mexicana para el bloque de Cetes.
  Todas de licencia libre, y **ninguna con un logo de banco reconocible**.
- **JP en 3D en 6 escenas** (1, 4, 8, 12, 18, 23, 27, 32, 34 → se recorta a 6 al construir, nunca en
  escenas seguidas). En `bignum` y `bars` va `pos: "bl"` y size 300, porque el dato llega hasta la derecha.
- **Regla de la casa que rompo a propósito:** el skill pide una `cascade` siempre que se hable de cómo
  gana dinero una empresa. Aquí la uso para el **presupuesto de una persona**, no de una empresa
  (escenas 21–23). Es el mismo dibujo y se lee igual, y era la única forma de que la resta
  `beneficios − anualidad` se viera como una sola cuenta y no como tres pantallas sueltas.
- **Lo que NO lleva:** ningún banco por nombre, ninguna comparación de emisores, ninguna recomendación
  de tarjeta, y cero cifras de Mastercard.

---

## 5 · Título y descripción, listos para copiar

**Título** (62 caracteres, con la búsqueda objetivo al inicio):
```
Cómo elegir tu tarjeta de crédito (y que te deje dinero)
```
Alternativos: `Tarjeta de crédito: lo que Banxico dice y nadie te cuenta` (57) ·
`Tu tarjeta tiene dos tasas: 0% o 52.7%. Tú eliges` (49)

> **Nota:** el skill pide elegir el título con `keyword_research` de vidIQ. **No lo corrí todavía**:
> cuesta créditos y quería tu OK del guion primero. Si me dices que sí, lo corro antes de construir y
> te traigo los tres títulos con su volumen de búsqueda, por si alguno gana.

**Descripción:**
```
En México, casi 6 de cada 10 tarjetas de crédito no pagan un solo peso de intereses. No tienen una tarjeta especial: pagan el total cada mes. En este video te explico cómo funciona de verdad una tarjeta de crédito, cómo se elige el nivel que te conviene y qué tiene que pasar para que te deje dinero en vez de quitártelo.

Capítulos:
00:00 Casi 6 de cada 10 no pagan intereses
00:22 La tarjeta tiene dos tasas, y tú eliges
02:20 Qué ganas si pagas el total
04:10 Cómo se elige el nivel
05:45 El error del pago mínimo
06:15 Resumen

Fuentes:
· Banco de México, "Indicadores Básicos de Tarjetas de Crédito. Datos a junio de 2025": https://www.banxico.org.mx/publicaciones-y-prensa/rib-tarjetas-de-credito/
· Banco de México, subasta de Cetes del 8 de diciembre de 2026.
· visa.com.mx (Visa Digital Concierge y sala Visa Infinite de la Terminal 1 del AICM), consultado el 10 de diciembre de 2026.

Los montos de rendimiento y de puntos son cálculos propios y llevan su supuesto escrito en pantalla.

Contenido educativo. No es asesoría financiera.
Costa Studio Finance, by JP Armendáriz, es la división de finanzas de Costa Studio.

#TarjetaDeCredito #FinanzasPersonales #Banxico #EducacionFinanciera #Mexico
```
*(Los créditos de las imágenes se agregan al final cuando se bajen, con `fetch_images.py credits`.)*

**Comentario fijado:** ¿Sabes cuál es tu fecha de corte? Porque si no la sabes, no estás usando la mitad del producto.

---

## 6 · Registro de cambios

| v | Fecha | Qué cambió |
|---|---|---|
| 1 | 11 dic 2026 | Primera versión. Sustituye al guion de la burbuja puntocom, que queda en `guion-puntocom-banco.md` como banco de ideas (cambio pedido por JP el 10 dic). Todas las cifras de Banxico salen del PDF oficial de junio de 2025, leído completo; se descartaron las cifras de prensa del bimestre ene–feb 2026 por no poder verificarlas. |
