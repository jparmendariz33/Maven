# Short RANKING · **5 empresas donde acaba el sueldo extra de diciembre** (borrador, 3 dic 2026, 23:10 CDMX)

**Formato:** `/short` · ranking en cuenta regresiva · vertical · **8 escenas** · **171 palabras**
**Duración estimada:** **~68 s** (171 ÷ 150 palabras/min, voz de IA).
**Voz:** IA (Francisco, vidIQ), **UNA toma**. Medido con `spoken()`, números ya convertidos a palabras:
**965 caracteres = UN bloque = 14 créditos.** Margen: 35 caracteres.
**Se publica:** **viernes 4 de diciembre, 19:00 CDMX** (JP graba su voz o se usa la de IA, y lo sube él).
**Estado:** 🚦 **PRIMERA PUERTA — esperando OK. No se ha construido nada.**
⚠️ **Y una parte de los datos todavía no existe:** ver §2.

---

## 0 · Antes que nada, dos cosas de calendario

**Las fechas con las que estoy trabajando.** En México son las **23:10 del jueves 3 de diciembre de 2026**.
"Mañana" es el **viernes 4**. Lo digo porque mencionaste *"el día 13"* y no me cuadra con ningún hueco de esta
semana; si te referías a otra fecha, dímelo y muevo las dos piezas, que todavía no se ha construido nada.

**Entonces el viernes salen dos piezas**, que es lo que pediste:

| Hora | Pieza | Estado |
|---|---|---|
| viernes 4 ·  12:00 | 🎬 **Historia 3D de Mercado Libre** (la del jueves, corrida un día) | guion v3 **entregado**, construyendo |
| viernes 4 ·  19:00 | 🏆 **Este ranking** | **este guion**, esperando tu OK |

La carpeta de la historia ya se llama `2026-12-04-MELI-historia`, así que no hay que renombrar nada, y su
escena 9 sigue diciendo `ESTE DOMINGO 10:00`, que sigue siendo cierto.

---

## 1 · Qué ranking es éste y por qué

El calendario alterna cada semana entre **(a)** un ranking por un dato verificable y **(b)** *"5 empresas que Costa
Studio Finance está vigilando y por qué"*. El último fue el **torneo del 15 de noviembre**, que era (a), así que
**toca (b)**.

Lo escribí con **columna vertebral de dato**, no de opinión: **se ordenan por en cuántos países opera cada una**,
que es comprobable, y lo que aporta el ranking es **por qué la estamos viendo y qué le puede salir mal**. Así no
depende de que yo tenga razón sobre nada.

**Y amarra la semana entera**, que es lo que más me gusta de este tema: el viernes al mediodía sale la historia de
Mercado Libre —de dónde pasa tu dinero—, el viernes a las 19:00 este ranking —dónde acaba—, y el domingo el largo
—qué hacer con él antes de que se vaya—. Las tres piezas son del **mismo dinero**.

**Por qué estas cinco y no otras:** la regla nueva del canal dice que las empresas se eligen también por alcance,
que las reconozca un argentino, un colombiano y un mexicano. **Las cinco operan en varios países** y las cinco
viven del gasto de diciembre. **Dos son mexicanas** (la cuota pide al menos una).
**Mercado Libre no entra**, aunque encajaría perfecto: sale al mediodía de ese mismo día y repetirla en la pieza de
la tarde sería cansar. **Nubank tampoco**: salió el 13 de noviembre.

---

## 2 · Los datos: lo que ya está y lo que falta

### ⚠️ Lo que todavía NO existe
**Las cifras de mercado son las del cierre del viernes 4, y el viernes 4 no ha pasado.** La regla del cierre dice
que nada con datos del día se termina antes de que cierre la sesión, y la regla del borrador anticipado dice que
todo lo demás se adelanta. Eso es exactamente lo que es esta hoja: **el guion completo, con los huecos de cifra
marcados.** Los relleno el viernes después de las 15:00 CDMX, antes de entregar.

Comprobé esta noche que los cinco se pueden bajar (precio de referencia del cierre del jueves 3, solo para saber
que la fuente responde — **ninguno de estos números va al video**):

| Empresa | Clave | Responde | Cierre del jue 3 |
|---|---|---|---|
| Volaris | `VLRS` | ✅ | $7.96 USD |
| Cencosud | `CENCOSUD.SN` | ✅ | 1,744 CLP |
| Walmart de México | `WALMEX.MX` | ✅ | $53.34 MXN |
| Coca-Cola FEMSA | `KOF` | ✅ | $114.90 USD |
| Arcos Dorados | `ARCO` | ✅ | $7.00 USD |

**Ojo con una cosa:** están en **cuatro monedas distintas**. Un precio en pesos chilenos al lado de uno en dólares
no se puede comparar y confunde. Por eso **el ranking NO se ordena por precio ni por valor de mercado**: se ordena
por países, y de cada una se dice **cómo cerró la semana en porcentaje**, que sí es comparable entre monedas.

### ⚠️ Lo que hay que verificar antes de rotular
**El número de países de cada una es el esqueleto del ranking, así que ninguno se pone en pantalla sin fuente
primaria** (el reporte anual de cada empresa o su página de inversionistas). Lo que tengo que confirmar:

| | Empresa | Países que voy a verificar | Dónde |
|---|---|---|---|
| 5 | Volaris | México, Estados Unidos y Centroamérica | reporte anual / BMV |
| 4 | Cencosud | Chile, Argentina, Perú, Colombia y Brasil → **5** | memoria anual (CMF Chile) |
| 3 | Walmart de México | México y Centroamérica → **6** | informe anual / BMV |
| 2 | Coca-Cola FEMSA | **10** | 20-F ante la SEC |
| 1 | Arcos Dorados | **20** | 20-F ante la SEC |
**Si alguno no cuadra, cambia el orden del ranking**, y por eso el orden no se da por bueno hasta tenerlos.

### Conflictos y posiciones
Ninguna de las cinco está en `plan/clientes-agencia.md`. **Ninguna está en `plan/posiciones-jp.md`** (ahí solo
aparecen GAP y MELI, los dos renglones que añadí y que te pregunté si borro). **Si tienes alguna de estas cinco,
dímelo y se declara en la voz y en la descripción**, como la regla manda.

---

## 3 · Estilo

- **Fotos reales**, que es lo propio de un short: el logo de cada empresa y una imagen que la explique (un avión,
  un pasillo de supermercado, una caja registradora). Se bajan con `fetch_images.py` y su licencia va a
  `images/credits.json`. **Nada de fotos de agencia** (la regla del CDN de Bloomberg).
- **JP en 3D**, obligatorio, **solo en el gancho y en el cierre**, chico y recortado, sobre la foto a pantalla
  completa. Nada 3D en medio. Acto y vestuario distintos al short anterior.
- **El gancho identifica desde el primer cuadro**: bloque de los cinco logos en **3 + 2**, nunca en fila.
- **Cada cifra con su unidad y su sujeto.** Nunca "10" suelto: `Opera en 10 países`. Nunca "+2%" suelto:
  `La acción, en la semana: +2%`.
- **Color:** el de cada marca, verificado en su logo, uno por escena.
- **Un contador de posición** fijo arriba (`5 · 4 · 3 · 2 · 1`), que es lo que hace que la gente se quede.

---

# Las 8 escenas

### 1 · GANCHO (0:00 – 0:10 · 10.0 s)
**NARRA:** «En diciembre a millones de personas les cae un sueldo extra. Estas son cinco empresas donde ese dinero
acaba, y el riesgo de cada una.»
**SE VE:** Foto a pantalla completa de una calle comercial en diciembre. **JP en 3D**, chico, abajo a la derecha.
Entra el **bloque de los cinco logos en 3 + 2**, a su altura.
**RÓTULO:** `5 empresas donde acaba el sueldo extra de diciembre` · **letra chica:** `aguinaldo · prima ·
gratificación · décimo tercero`.

---

### 2 · NÚMERO 5 · VOLARIS (0:10 – 0:19 · 9.2 s)
**NARRA:** «Número cinco: Volaris. Diciembre es cuando la gente vuela a ver a su familia. Su riesgo: cobra en pesos
y paga en dólares.»
**SE VE:** Foto de un avión suyo. Logo arriba a la derecha. Contador en `5`.
**RÓTULOS:** `Vuela a: México, Estados Unidos y Centroamérica` · `La acción, en la semana: ___%` ·
**el riesgo, en su propia ficha:** `Riesgo: ingresos en pesos, costos en dólares`.

---

### 3 · NÚMERO 4 · CENCOSUD (0:19 – 0:27 · 8.0 s)
**NARRA:** «Número cuatro: Cencosud. Supermercados en cinco países de Sudamérica. Su riesgo: si la gente deja de
gastar, lo siente primero.»
**SE VE:** Foto de un supermercado suyo. Contador en `4`.
**RÓTULOS:** `Opera en 5 países: Chile, Argentina, Perú, Colombia y Brasil` · `La acción, en la semana: ___%` ·
`Riesgo: vive del consumo, y el consumo es lo primero que se recorta`.

---

### 4 · NÚMERO 3 · WALMART DE MÉXICO (0:27 – 0:36 · 8.8 s)
**NARRA:** «Número tres: Walmart de México. Su riesgo es el mismo que su fuerza: casi todo su negocio está en un
solo país.»
**SE VE:** Foto de una de sus tiendas. Contador en `3`.
**RÓTULOS:** `Opera en 6 países: México y Centroamérica` · `La acción, en la semana: ___%` ·
`Riesgo: la mayor parte de sus ventas, en un solo país`.
*(El porcentaje exacto de ventas en México se saca de su informe anual; si no sale limpio, el rótulo se queda como
está, sin número.)*

---

### 5 · LA PAUSA (0:36 – 0:43 · 6.8 s)
**NARRA:** «Antes del número uno, sígueme: aquí no te vendo nada, también te digo qué puede salir mal.»
**SE VE:** Pantalla de marca, sin foto. El contador salta de `3` a `2` y se queda esperando. Flecha de suscripción.
**RÓTULO:** `Antes del número 1` · debajo, en acento: `cada una con su riesgo`.
> Es la pausa que manda el formato. Y la frase hace dos cosas a la vez: pide el seguimiento y deja dicho que esto
> no es una recomendación, que es justo lo que el canal no puede hacer.

---

### 6 · NÚMERO 2 · COCA-COLA FEMSA (0:43 – 0:50 · 7.2 s)
**NARRA:** «Número dos: Coca-Cola FEMSA. Vende en diez países. Su riesgo: el azúcar y los impuestos a las bebidas.»
**SE VE:** Foto de una línea de embotellado o un camión de reparto suyo. Contador en `2`.
**RÓTULOS:** `Opera en 10 países` · `La acción, en la semana: ___%` ·
`Riesgo: el costo del azúcar y los impuestos a las bebidas azucaradas`.

---

### 7 · NÚMERO 1 · ARCOS DORADOS (0:50 – 1:00 · 9.6 s)
**NARRA:** «Número uno: Arcos Dorados, dueña de McDonald's en veinte países de la región. Su riesgo: vende comida
barata a quien menos aguanta la inflación.»
**SE VE:** Foto de uno de sus locales en América Latina. Contador en `1`, en grande.
**RÓTULOS:** `Opera McDonald's en 20 países de América Latina y el Caribe` · `La acción, en la semana: ___%` ·
`Riesgo: su cliente es el más golpeado por la inflación`.

---

### 8 · CIERRE (1:00 – 1:09 · 8.8 s)
**NARRA:** «Ninguna es una recomendación. Son cinco negocios que viven de que tú gastes. El domingo te digo qué
hacer con ese dinero.»
**SE VE:** **JP en 3D** otra vez, chico, sobre la foto a pantalla completa. Los cinco logos vuelven en bloque.
Baja un pizarrón: **`ESTE DOMINGO 10:00`** y **`QUÉ HACER CON TU AGUINALDO O TU PRIMA`**.
**RÓTULO:** la frase de cierre de la casa, **«Desde la costa, todo se ve con claridad.»**, y el aviso legal.

> **La frase de cierre pasa la prueba del canal:** *"son cinco negocios que viven de que tú gastes"* es un
> **principio general**, sigue siendo cierto con otras cinco empresas la semana que viene, y no dice de ninguna que
> suba, baje, se compre o se venda.

---

## 4 · Lo que falta para entregarlo

1. **Tu OK a esta hoja.**
2. **Verificar los cinco números de países** en fuente primaria. Si alguno cambia, cambia el orden.
3. **El viernes después de las 15:00 CDMX:** `market_close.py`, bajar los cinco cierres, rellenar los cinco
   `___%` y comprobar que ninguna frase dejó de ser cierta.
4. Fotos y logos, storyboard, `script_check.py`, **tu OK visual**, voz (14 créditos), `render.js`, `youtube.md`.

## 5 · Y una cosa que sí quiero preguntarte

Me pediste ejecutar las dos piezas, y eso hago. Pero la regla de la casa que tú pusiste dice que **"haz el contenido
de hoy" no es luz verde**, y que la segunda puerta —las capturas antes de gastar voz y render— no se salta nunca.
Así que voy a construir la historia de Mercado Libre y **te voy a mandar la hoja de QA antes de generar la voz**.
Son unos minutos de máquina y cero créditos; si algo está mal, ahí sale gratis. Si prefieres que me salte ese paso
y dispare voz y render de corrido, dímelo y lo hago, pero quiero que sea decisión tuya y no mía.
