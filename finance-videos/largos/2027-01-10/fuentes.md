# Fuentes · Largo del domingo 10 de enero de 2027

**Tema:** CETES vs. bolsa vs. inflación: ¿dónde crece de verdad tu dinero?
**Pilar:** 🛡️ Patrimonio en México (Defensa) · semana 9 del calendario de largos
**Estado:** investigación hecha el 31 de diciembre de 2026. Guion sin escribir.

---

## 1 · Tasas de CETES — FUENTE PRIMARIA, Banco de México

`https://www.banxico.org.mx/apps/dao-web/4/58/programa-cetes-directo-venta.html`
"Resumen de valores gubernamentales y del IPAB vendidos al público en general de conformidad con el
programa denominado 'CETES Directo'". **Corte del 31 de diciembre de 2026** (consultado ese mismo día).

| Título | Clave de emisión | Plazo (días) | Tasa de descuento (venta) |
|---|---|---|---|
| CETES | BI270128 | 28 | **6.47 %** |
| CETES | BI270401 | 91 | **6.45 %** |
| CETES | BI270624 | 175 | **6.52 %** |
| CETES | BI281123 | 693 | **6.91 %** |

### ⚠️ El matiz que este video NO puede equivocar: descuento ≠ rendimiento

Banxico publica la **tasa de descuento de venta**, no el rendimiento. Un CETE se compra por debajo de su
valor nominal y se cobra completo al vencimiento; lo que ganas es esa diferencia, calculada sobre lo que
**pagaste**, que es menos que el valor nominal. Por eso el rendimiento siempre sale **un poco arriba** de
la tasa de descuento.

Con valor nominal de $10 y la tasa del 31 de diciembre:

- Precio del CETE a 28 días = $10 × (1 − 0.0647 × 28/360) = **$9.9497**
- Rendimiento anualizado = ($10 / $9.9497 − 1) × 360/28 = **6.50 %**

**Así que el número que va en pantalla para 28 días es 6.50 %, no 6.47 %**, y la escena que lo explique
tiene que mostrar las dos cifras y por qué difieren. Es exactamente la clase de detalle que distingue al
canal: casi todos los videos de CETES copian la tasa de descuento y la llaman rendimiento.

**Comparación útil:** el 19 de noviembre de 2026 la tasa de 28 días era **6.16 %** (verificada para el largo
del 29 de noviembre, misma página de Banxico). Al 31 de diciembre es **6.47 %**: subió 31 puntos base en
seis semanas.

---

## 2 · Inflación — FUENTE PRIMARIA, INEGI

`https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/inpc/inpc_1q2026_12.pdf`
**Boletín de indicador 807/26**, Índice Nacional de Precios al Consumidor, primera quincena,
**publicado el 23 de diciembre de 2026**. Extraído con `pdftotext`. Textual:

> *"En la primera quincena de diciembre de 2026, el INPC registró un nivel de 149.754 puntos: aumentó
> 1.02 % respecto a la quincena anterior. Con este resultado, la inflación general anual se ubicó en
> 4.68 por ciento. En el mismo periodo de 2025, la inflación quincenal fue de 0.17 % y la anual, de 3.72 %"*

| Medida | 1.ª quincena dic 2026 · quincenal | · anual |
|---|---|---|
| **General** | ▲ 1.02 % | **▲ 4.68 %** |
| **Subyacente** | ▲ 0.45 % | **▲ 3.77 %** |
| **No subyacente** | ▲ 2.91 % | **▲ 7.76 %** |

Dentro del no subyacente, **frutas y verduras +13.49 %** quincenal; energéticos y tarifas de gobierno
+0.29 %. En el subyacente, mercancías +0.38 % y servicios +0.52 %.

**El dato que vale como gancho, y sale del propio boletín:** la gráfica 1 compara la variación quincenal
de la primera quincena de diciembre año con año, y el **1.02 % de 2026 es la más alta de la serie que
muestra** (los otros años visibles: 0.56, 0.52, 0.44, 0.42, 0.35). La inflación anual pasó de **3.72 % a
4.68 %** en un año.

**⚠️ Hay que actualizar este número antes de publicar.** Este es el dato de la primera quincena. El INPC
del **mes de diciembre completo** se publica en los primeros días de enero (el boletín anuncia la próxima
publicación *quincenal* para el 22 de enero, que ya sería tarde). **El largo sale el domingo 10 de enero**,
así que el dato mensual de diciembre debe estar disponible y hay que sustituirlo.

---

## 3 · El cálculo central del video

**Rendimiento real = lo que te pagan − lo que suben los precios.**

| Concepto | Cifra | Fuente |
|---|---|---|
| Rendimiento de CETES a 28 días | 6.50 % | Banxico, calculado sobre la tasa de descuento del 31 dic |
| Inflación general anual | 4.68 % | INEGI, boletín 807/26, 1.ª quincena de diciembre |
| **Rendimiento real aproximado** | **1.82 %** | la resta |
| Rendimiento real exacto (Fisher) | 1.74 % | (1.0650 / 1.0468) − 1 |

**Cuál se pone en pantalla:** la **resta, 1.82 %**, porque es la que entiende cualquiera y es la que usa
todo el mundo, incluido Banxico en su comunicación al público. La fórmula de Fisher da 1.74 % y la
diferencia son 8 puntos base: se menciona en una línea, no se convierte en el tema. Lo importante del
video es que 6.5 % **no es** lo que ganas.

**Rótulo obligatorio del supuesto** (regla 8 de `CLAUDE.md`): cualquier proyección a 10 años lleva su
supuesto escrito — "Supone que la tasa y la inflación se quedan donde están hoy", nunca la palabra
*ilustrativo*.

---

## 4 · Lo que falta verificar antes de escribir el guion

- [ ] **INPC del mes de diciembre de 2026 completo** (INEGI, primeros días de enero) — sustituye el 4.68 %.
- [ ] **El S&P 500 en pesos**, que es la comparación honesta para un mexicano: el índice en dólares más
      el movimiento del tipo de cambio. Los datos del cierre de 2026 llegan con el recálculo de hoy
      (`fin_GSPC.json` y `fin_MXNX.json`). En 2026 el peso se depreció ~10.9 % al 21 de diciembre, así que
      **el S&P en pesos subió bastante más que en dólares** y eso cambia la conclusión del capítulo 3.
- [ ] **El IPC de la BMV**, que es la bolsa que de verdad compara contra CETES sin riesgo cambiario.
- [ ] **Monto mínimo de cetesdirecto**: $100. Ya verificado el 29 de noviembre en la guía oficial
      "Aprende a Invertir cetesdirecto" (`gob.mx/cms/uploads/attachment/file/755268/`). Reutilizable.
- [ ] **El ISR sobre los intereses**, que casi ningún video menciona y cambia el rendimiento real otra vez.
      Fuente: SAT / Ley del ISR, tasa de retención anual sobre el capital. **Sin verificar: no entra.**

---

## 5 · Búsqueda y título

**La búsqueda objetivo del calendario volvió a dar volumen 0.** `keyword_research` sobre
*"cuanto rendimiento dan los cetes"* (MX, 31 dic 2026): volumen 0, <750 búsquedas al mes. Es el **tercer
caso seguido** del mismo defecto, ya anotado en `reglas/defectos.md` el 30 de diciembre: las búsquedas
objetivo del calendario están escritas como títulos, no como lo que la gente teclea.

Lo que sí tiene demanda, medido en la misma llamada:

| Búsqueda | Al mes (global) | En México | Competencia | Crecimiento |
|---|---|---|---|---|
| **cetes** | 82,716 | **53,175** (68 %) | 70 (alta) | — |
| cetes directo | 35,243 | 16,266 (55 %) | 56 | **−40.3 %** |
| como invertir en cetes | 11,025 | sin dato | 53 | — |
| finanzas personales | 798,723 | 100,661 (14 %) | 61 | — |
| educación financiera | 79,398 | sin dato | 52 | **−39.2 %** |

**Conclusión para el título:** la palabra que la gente busca es **CETES, sola**, y conviene que vaya al
principio. "cetes directo" y "educación financiera" están cayendo ~40 %, así que no se construye el título
sobre ellas. Títulos a medir con `score_title` cuando se escriba el guion, ninguno medido todavía:

1. "Los CETES pagan 6.5% y la inflación va en 4.68%: esto es lo que de verdad ganas"
2. "CETES o bolsa: dónde crece de verdad tu dinero en 2027"
3. "Lo que nadie te dice de los CETES: la tasa que ves no es la que ganas"

---

## 6 · Conflicto de interés

Las posiciones declaradas de JP (`plan/posiciones-jp.md`) son **GAPB.MX / PAC** y **MELI**. Ninguna de las
dos aparece en este video, que habla de instrumentos (CETES, índices), no de empresas. **No hay conflicto
que declarar**, salvo que el capítulo 3 termine nombrando una emisora, cosa que no está prevista.
