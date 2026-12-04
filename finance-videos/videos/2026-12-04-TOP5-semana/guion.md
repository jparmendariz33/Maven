# Short RANKING · **Cómo cerró la bolsa esta semana** (borrador, 3 dic 2026, 23:40 CDMX)

**Formato:** `/short` · 🏆 ranking del viernes · cuenta regresiva · vertical · **8 escenas** · **175 palabras**
**Duración estimada:** **~70 s** (175 ÷ 150 palabras/min con voz de IA).
**Voz:** IA (Francisco, vidIQ), **UNA toma**. Medido con `spoken()`, números ya convertidos a palabras:
**957 caracteres = UN bloque = 14 créditos.** Margen: 43 caracteres — hace falta, porque las cifras del viernes
pueden ser más largas que las de hoy ("quince" → "dieciséis" son 3 caracteres más).
**Se publica:** **viernes 4 de diciembre, 19:00 CDMX.**
**Estado:** 🚦 **PRIMERA PUERTA — esperando OK.** ⚠️ **Y faltará una sesión de datos hasta el viernes** (§2).

---

## 0 · Tenías razón, y de dónde salió mi error

Lo comprobé antes de contestarte. El plan dice, en dos sitios y sin ambigüedad:

> `CLAUDE.md`, línea 42: **«Viernes 19:00 · 🏆 Ranking — cómo cierra la semana»**
> `plan/tareas.md`, línea 86: **«El lunes cuenta cómo ARRANCA la semana y el viernes cómo CIERRA; dilo en el guion
> con el día explícito.»**

**El viernes es el resumen de la semana de la bolsa.** Mi borrador anterior —las cinco empresas del gasto de
diciembre— se agarró de la parte del plan que habla de **alternar el tipo de ranking** y se saltó la que define de
qué es el hueco. Es el mismo error que ya me corregiste con la tarjeta de crédito: me quedé con un detalle correcto
del plan y perdí de vista para qué existe la pieza. **El guion viejo queda descartado**; esta hoja lo sustituye.
*(Lo que sí sobrevive de él: el formato de cuenta regresiva con la pausa antes del número uno, que es del hueco.)*

**Y el ranking alterna igual**, solo que dentro del tema correcto: **toca el de dato verificable**, que es
justamente lo que es un resumen de semana. El de *"5 empresas que estamos vigilando"* toca el **lunes**.

---

## 1 · La semana, con datos reales (lunes a jueves)

Esto **ya está bajado y es real**, cierre del jueves 3 contra el cierre del viernes 27:

| | Semana (27 nov → 3 dic) |
|---|---|
| **Nasdaq** | **+2.67%** |
| S&P 500 | +1.49% |
| Dow Jones | +0.75% |
| **IPC de la Bolsa Mexicana** | **+0.10%** |
| **Índice del miedo (VIX)** | **−22.47%** |

| Empresa | Semana | | Empresa | Semana |
|---|---|---|---|---|
| **AMD** | **+15.52%** | | Microsoft | **−5.22%** |
| Broadcom | +10.16% | | Nubank | −5.81% |
| Tesla | +6.19% | | Apple | −3.26% |
| Alphabet | +6.09% | | Mercado Libre | −2.38% |
| **Nvidia** | **+0.05%** | | **Bitcoin** | **−13.95%** |

**La historia de la semana, leyendo eso:** el dinero de la inteligencia artificial **se movió de silla**. AMD subió
15% y Broadcom 10% **mientras Nvidia se quedó exactamente en cero**, y las dos primeras venden lo mismo que la
tercera. Al lado: Microsoft y Apple **bajaron** en una semana en que el Nasdaq subió 2.7%, o sea que "las grandes"
dejaron de moverse como un bloque. Bitcoin se desplomó 14% **mientras las bolsas subían**, que es lo contrario de lo
que hizo durante años. Y el miedo se desinfló 22%.

**La bolsa mexicana, otra vez parada**: +0.10% en la semana. Entra en el ranking porque es nuestro público y porque
es verdad, no para pegarle.

---

## 2 · ⚠️ Lo que falta, y es importante que lo sepas

**Falta la sesión del viernes, y es justo la que da nombre a la pieza.** Todo lo de arriba es de lunes a jueves. El
viernes puede cambiar cualquiera de los cinco puntos: si AMD devuelve 8% o Nvidia rebota, **el número uno se cae y
el ranking se reordena**. Por eso:

1. **La estructura y el orden de esta hoja son una propuesta sobre cuatro sesiones**, no el guion final.
2. **El viernes, después de las 15:00 CDMX**, corro `market_close.py`, vuelvo a bajar los diez datos, **reordeno el
   ranking si hace falta** y relleno todas las cifras.
3. **Cada frase se vuelve a leer contra el dato nuevo.** Si "Nvidia no se movió" deja de ser cierto, la frase se
   reescribe, no se maquilla.
4. **Y se vuelve a medir la voz**, porque cambiar cifras cambia los caracteres (por eso dejé 43 de margen).

Esto es exactamente lo que manda la regla del borrador anticipado: se adelanta todo lo que no depende del cierre
—el ángulo, la estructura, las fotos, los rótulos— y las cifras esperan.

**Dos avisos de fuente, de los que ya nos han mordido:**
- **El peso no va con datos de Yahoo.** Si entra el tipo de cambio, la fuente es el **FIX de Banxico**, porque el
  mercado de divisas no tiene cierre único y la barra diaria de Yahoo depende de a qué hora se muestreó. En este
  guion **el peso no entra**: la semana se cuenta bien sin él y hay cinco puntos mejores.
- **El cierre se vuelve a bajar justo antes de entregar**, no solo a los 30 minutos. Ya publicamos un 3.09% que en
  realidad era 3.11%.

### Conflictos
Ninguna de las empresas nombradas está en `plan/clientes-agencia.md`. **Mercado Libre sí aparece en
`plan/posiciones-jp.md`** —uno de los dos renglones que añadí y que sigo esperando que me digas si borro—: en este
guion **MELI no se nombra en la voz**, solo aparece en la tabla de arriba, que es trabajo interno. Si decides que
entre al video, se declara la posición en la voz y en la descripción.

---

## 3 · Estilo

- **Fotos y logos reales** (es un short, no una historia 3D): el logo de cada empresa nombrada, bajado con
  `fetch_images.py`, crédito en `images/credits.json`. **Nada de fotos de agencia.**
- **JP en 3D**, obligatorio, **solo en el gancho y en el cierre**, chico y recortado sobre la foto a pantalla
  completa. Nada 3D en medio. Acto y vestuario distintos al short anterior.
- **El gancho identifica desde el primer cuadro:** los logos de **AMD y Nvidia**, uno al lado del otro, que es de
  lo que habla la primera frase.
- **Cada cifra con su unidad y su sujeto.** Nunca `+15%` suelto: `AMD, en la semana: +15.5%`.
- **Las comparaciones van en columnas con eje**, no en barras sueltas, y **con línea de cero**, porque hay signos
  mezclados (AMD +15 y Microsoft −5 en la misma lámina). Si no, la barra más larga sería la mayor caída.
- **Contador de posición** fijo arriba: `5 · 4 · 3 · 2 · 1`.
- **El día, explícito**, como pide el plan: `viernes 4 de diciembre`, nunca "hoy".

---

# Las 8 escenas

### 1 · GANCHO (0:00 – 0:10 · 9.6 s)
**NARRA:** «Esta semana AMD subió 15% y Nvidia no se movió. Las dos venden lo mismo. Las cinco cosas que de verdad
pasaron.»
**SE VE:** Foto a pantalla completa de un chip o una sala de servidores. Los **logos de AMD y Nvidia**, lado a
lado, uno con una flecha arriba y el otro con una raya plana. **JP en 3D**, chico, abajo a la derecha.
**RÓTULO:** `AMD +15.5% · Nvidia +0.05%` · **letra chica:** `semana del 27 de noviembre al 4 de diciembre de 2026`.
> Cumple la regla del gancho: es una **contradicción** (dos empresas del mismo negocio, resultados opuestos), cae en
> las primeras ocho palabras y **no se puede cambiar por la de otro video del canal**.

---

### 2 · NÚMERO 5 · LA BOLSA MEXICANA (0:10 – 0:20 · 10.4 s)
**NARRA:** «Número cinco: la bolsa mexicana se quedó parada. 0.1% en la semana, mientras el Nasdaq subía 2.7%.»
**SE VE:** Dos columnas con eje, de distinta altura. Contador en `5`.
**RÓTULOS:** `IPC de la Bolsa Mexicana, en la semana: +0.10%` · `Nasdaq, en la semana: +2.67%`.

---

### 3 · NÚMERO 4 · BITCOIN SE SOLTÓ (0:20 – 0:27 · 6.8 s)
**NARRA:** «Número cuatro: bitcoin cayó 14%. Y las bolsas subieron. Ya no se mueven juntos.»
**SE VE:** Dos líneas que se separan: una baja, la otra sube. Contador en `4`.
**RÓTULOS:** `Bitcoin, en la semana: −13.95%` · `S&P 500, en la semana: +1.49%`.

---

### 4 · NÚMERO 3 · EL MIEDO SE DESINFLÓ (0:27 – 0:34 · 7.6 s)
**NARRA:** «Número tres: el índice del miedo se desinfló 22%. Mide qué tan nerviosos están los inversionistas.»
**SE VE:** Un globo que se desinfla, o la línea del VIX cayendo. Contador en `3`.
**RÓTULOS:** `VIX, el índice del miedo, en la semana: −22.5%` · **letra chica:** `mide cuánto movimiento esperan los
inversionistas en los próximos 30 días`.
> La segunda frase existe por la regla de que se entienda sin saber nada: "VIX" no le dice nada a casi nadie.

---

### 5 · NÚMERO 2 · LAS GRANDES SE SEPARARON (0:34 – 0:44 · 10.0 s)
**NARRA:** «Número dos: Microsoft bajó 5% y Apple 3%, en una semana en que el Nasdaq subió. No todas van juntas.»
**SE VE:** Columnas **con línea de cero**: las que suben a la derecha, las que bajan a la izquierda. Contador en `2`.
**RÓTULOS:** `Microsoft, en la semana: −5.22%` · `Apple: −3.26%` · `Nasdaq: +2.67%`.

---

### 6 · LA PAUSA (0:44 – 0:50 · 6.0 s)
**NARRA:** «Antes del número uno, sígueme: aquí no te digo qué comprar, te digo qué pasó.»
**SE VE:** Pantalla de marca, sin foto. El contador salta de `2` a `1` y se queda esperando. Flecha de suscripción.
**RÓTULO:** `Antes del número 1`.

---

### 7 · NÚMERO 1 · EL DINERO DE LA IA CAMBIÓ DE SILLA (0:50 – 1:02 · 11.2 s)
**NARRA:** «Número uno: el dinero de la inteligencia artificial cambió de silla. AMD subió 15%, Broadcom 10%, y
Nvidia se quedó en cero.»
**SE VE:** Tres columnas con eje y los tres logos al pie. Las dos primeras suben; la tercera se queda plana.
Contador en `1`, en grande.
**RÓTULOS:** `AMD, en la semana: +15.52%` · `Broadcom: +10.16%` · `Nvidia: +0.05%`.

---

### 8 · CIERRE (1:02 – 1:10 · 8.4 s)
**NARRA:** «Una semana no es una tendencia. Pero cuando el líder se queda quieto y el segundo corre, vale la pena
mirar.»
**SE VE:** **JP en 3D**, chico, sobre la foto a pantalla completa. Baja un pizarrón: **`ESTE DOMINGO 10:00`** y
**`QUÉ HACER CON TU AGUINALDO O TU PRIMA`**.
**RÓTULO:** **«Desde la costa, todo se ve con claridad.»** y el aviso legal.
> **Pasa la prueba de la frase de cierre:** es un **principio general**, sigue siendo cierta el viernes que viene con
> otras empresas, y no dice de ninguna que suba, baje, se compre o se venda.

---

## 4 · Lo que falta para entregarlo
1. **Tu OK a esta hoja** (al ángulo y al orden; las cifras cambian solas el viernes).
2. **Viernes después de las 15:00 CDMX:** `market_close.py` → bajar los diez datos → **reordenar si hace falta** →
   rellenar cifras → volver a medir la voz.
3. Fotos y logos, storyboard, `script_check.py`, **tu OK visual**, voz (14 créditos), `render.js`, `youtube.md`.

## 5 · Y el ranking del lunes queda resuelto de paso
El del **lunes 7** cuenta **cómo arranca la semana** y le toca el otro tipo: *"5 empresas que Costa Studio Finance
está vigilando y por qué"*. **Ahí sí cabe el borrador que escribí esta noche** —Volaris, Cencosud, Walmex,
Coca-Cola FEMSA y Arcos Dorados, las cinco del gasto de diciembre—, que además llega mejor el lunes, con el
aguinaldo ya en la calle y el largo del domingo recién publicado. No lo tiro: lo guardo para esa tarea.
