# Guion de rodaje · 🧮 La cuenta · lunes 7 de diciembre de 2026

**Formato:** short vertical 1080×1920 · **~55 s** · 157 palabras
**Título de trabajo:** Los primeros $100,000 tardan 10 años. Los cuartos, dos y medio.
**Estado:** PRIMERA PUERTA — esperando el OK de JP. No hay storyboard todavía.

---

## Por qué esta pieza y no el ranking

Hoy la tarea programada pidió el **ranking del lunes**. El plan del 7 de diciembre que aprobaste
(*"venga, lo podemos intentar como tú dices"*) **reemplaza ese slot por "La cuenta"** y deja un solo
ranking, el del viernes. Así que esto es lo que toca hoy.

**Si prefieres el ranking, dilo y lo hago:** todavía es lunes y la bolsa ya cerró.

> **Un matiz que salió al revisar `publicados.md` y que corrige algo de mi propio plan:** la pieza de
> los 65 mil ("Cinco dólares al día") **no era un short barato, era la Historia 3D del 26 de
> noviembre** publicada como Short. Eso NO tumba la conclusión —se comparó contra SpaceX y Jobs, que
> también son historias 3D, así que el formato era constante y lo que cambió fue el tema— pero sí
> significa que parte del mérito es del 3D. **Esta pieza es un short 2D**, que es lo que cabe en el
> lunes sin romper el presupuesto. Si en dos semanas "La cuenta" no rinde, lo primero a probar no es
> cambiar de tema: es subirla a 3D.

---

## La aritmética (toda ilustrativa, y así va rotulada)

Supuesto único, dicho en voz y en pantalla: **$500 al mes, 10% anual, aportación constante.**

| Meta | Tiempo total | Lo que tardó ESE tramo |
|---|---|---|
| $100,000 | 10.1 años | **10.1 años** |
| $200,000 | 15.1 años | 5.0 años |
| $300,000 | 18.4 años | 3.3 años |
| $400,000 | 21.0 años | **2.6 años** |

- El primer tramo es **3.9 veces más lento** que el cuarto.
- Al llegar a $400,000: **tú pusiste $126,000** y **el interés puso $275,312**.

**No es un dato de ningún producto. Es aritmética.** Por eso cada número lleva pegado
`supone 10% anual · ilustrativo`, y la moneda se dice en genérico ("cien mil"), sin peso ni dólar,
porque la proporción no cambia con la moneda y el canal se ve desde varios países.

Reproducible: interés mensual compuesto `(1+0.10)^(1/12)−1`, aportación al final de cada mes.

---

## Escenas

| # | Se NARRA (tal cual) | Se VE |
|---|---|---|
| 1 | Llegar a tus primeros cien mil te va a tomar diez años. Los segundos cien mil, cinco. Y los cuartos, dos años y medio. | **GANCHO.** Cuatro escalones apareciendo de golpe, uno tras otro, con su número de años cayendo encima: `10.1` · `5.0` · `3.3` · `2.6`. JP en 3D abajo a la izquierda, chico, mirando hacia arriba. Texto en pantalla desde el cuadro 1: **"Los primeros 100 mil tardan 10 años"**. |
| 2 | Es la misma cantidad cada vez. Y cada vez tarda menos. | Los cuatro escalones, todos del mismo alto, se iluminan a la vez. Etiqueta: **"mismo monto"**. |
| 3 | La cuenta, con quinientos al mes y diez por ciento anual: diez punto uno años para los primeros cien mil. | Escalón 1 solo, grande. Ficha: `$500/mes · supone 10% anual · ilustrativo`. |
| 4 | Cinco años más para los doscientos mil. | Escalón 2 entra. El personaje sube un escalón. |
| 5 | Tres años y medio para los trescientos mil. | Escalón 3 entra. Sube otro. |
| 6 | Dos años y medio para los cuatrocientos mil. | Escalón 4 entra. Sube al último. |
| 7 | El primer tramo es casi cuatro veces más lento que el cuarto. | `compare`: barra larga **10.1 años** contra barra corta **2.6 años**. Etiqueta **×3.9**. |
| 8 | ¿Por qué? Porque al principio casi todo lo pones tú. Al final, casi todo lo pone el interés. | Dos colores que se cruzan: lo que aporta la persona baja, lo que aporta el interés sube. |
| 9 | Cuando llegas a los cuatrocientos mil, tú pusiste ciento veintiséis mil. El interés puso doscientos setenta y cinco mil. | `cascade` o dos columnas: **$126,000 tú** · **$275,312 el interés**. Ficha `ilustrativo`. |
| 10 | Por eso los primeros cien mil se sienten imposibles: son los únicos que haces casi solo. | `statement` en dos tiempos; el remate *"casi solo"* en mostaza. JP en 3D. |
| 11 | No es que lo estés haciendo mal. Es que esa parte es así. | Cierre de marca + aviso legal. JP en 3D despidiéndose. |

---

## Decisiones

- **El gancho es el resultado, no la pregunta** (regla de los 3 segundos): la primera frase ya trae
  los cuatro números. Nada de "¿alguna vez te has preguntado…?".
- **Progresión por hitos**, que es lo que hizo funcionar la pieza de los 65 mil: el espectador se
  queda para ver hasta dónde baja el tiempo.
- **La escalera es la gráfica**, y lleva personaje, como manda la convención de la casa. En 2D ya
  existe el renderer `escalera` que construí el 6 de diciembre, pero vive en `engine/long.js`
  (16:9). **Para este short hay que portarlo a `engine/engine.js` (1080×1920)**, que es trabajo de
  motor, no de guion. Si no da tiempo hoy, el respaldo son cuatro columnas con el personaje al lado.
- **Sin moneda.** Se dice "cien mil", no "cien mil pesos": la proporción es la misma en cualquier
  moneda y el canal se ve fuera de México. (Tu corrección del aguinaldo, aplicada.)
- **Sonido:** con el ajuste del 7 de diciembre, sin ola en los cortes.

## Lo que esta pieza NO dice

- No recomienda ningún producto, fondo ni ETF.
- No promete el 10%: lo nombra como supuesto, rotulado, tres veces.
- No dice cuánto debes ahorrar tú.
- No hay empresa, ni acción, ni precio objetivo.

---

## JP decide

1. **¿Va "La cuenta" hoy, o prefieres el ranking?**
2. **¿Con voz de IA o la grabas tú?** Son 157 palabras: **~51 s** con voz de IA (14 créditos),
   **~78 s** si la grabas tú.
3. **¿Porto la escalera al motor vertical**, o salgo hoy con el respaldo de cuatro columnas?
