# Qué está funcionando en shorts de finanzas en español (investigado el 11 dic 2026)

**Pedido por JP:** *"busca en vidIQ los shorts con más vistas, cópialos, tropicalízalos y hazlos al español."*

> **Matiz, dicho de frente:** no se copia el contenido de nadie — eso es plagio y, con material con
> derechos, un reclamo en un canal monetizado. Lo que sí se copia, y es legítimo, es la **mecánica**:
> la estructura del gancho, el ritmo de cortes, cómo se usa el texto en pantalla. Es exactamente lo
> que ya hicimos con @DesarmadoYoutube y @SoySR.J, donde quedó anotado *"de ese short NO copiamos el
> aspecto"*. Este documento es el mismo ejercicio, con datos de vidIQ.

## Lo que dicen los números (vidIQ outliers · shorts · español · últimos 3 meses · 25 resultados)

**El hallazgo incómodo: en finanzas en español, casi todo lo que explota es CARA HABLANDO.**
Andrés Garza (5.6M subs, MX) 3.1M y 1.2M vistas · Fede Esses (150K, AR) cuatro shorts entre 118K y
521K, con breakouts de 11x a 182x · Tengo un Plan (2.5M) · InvierteConPepe (1.4M, MX) 496K con 7.4%
de engagement, el más alto de la muestra. Los de gráficas animadas no aparecen.

Y el segundo bloque que se repite: **resúmenes de libros y reglas de Buffett** — "La psicología del
dinero" 264K, "5 libros que los ricos no quieren que leas" 546K, "Las reglas del dinero" 331K.

**Lo que esto significa para nosotros:** nuestro formato (2D animado con JP en 3D) no es el que
domina el nicho. No es razón para cambiarlo — es lo único que es nuestro y es reconocible —, pero sí
para robarle a los que ganan **la mecánica**, no el aspecto.

## El desarme del #1: "Invertir VS Gastar" de Andrés Garza (3.1M vistas, 18x breakout, MX)

Analizado con `vidiq_watch_shortform_content` (10 créditos). Mecánica, no contenido:

| Lo que hace | Cómo lo hace | ¿Nos sirve? |
|---|---|---|
| **Gancho A/B** | Pantalla partida: dos versiones de la misma persona, playera azul vs. roja, con un flash + sonido en el primer segundo y medio | **Sí**, y es lo más valioso: dos columnas comparándose es justo lo que nuestro motor sabe dibujar |
| **HUD de videojuego** | Arriba un marcador de TIEMPO (`Día 1`), abajo un marcador de MÉTRICA (`Patrimonio: $900`), fijos todo el video | **Sí.** Es nuestro "contador" de `/historia` §4, pero en 2D y con DOS cifras compitiendo |
| **Escalada temporal exponencial** | Día 1 → Mes 3 → Mes 6 → Año 2 → Año 4 → Año 7 → Año 20. Los saltos crecen y la brecha se vuelve absurda ($860,000 vs $8,000) | **Sí.** Es el motor "contador" con el que ya hicimos el interés compuesto |
| **Cortes cada 7–11 s, micro-estímulos cada 1–2 s** | Entre corte y corte no para nada: stickers, emojis animados, sonidos, subtítulos que cambian | **A medias.** Nuestra regla es máximo 6–8 efectos por pieza; la suya es lo contrario. **No la adoptamos**: JP ya dijo "hay muchos sonidos que se repiten". Lo que sí adoptamos es el corte cada ~7 s |
| **Subtítulos de retención** | Palabra por palabra al centro, y la palabra de impacto se agranda y cambia de color | **Sí, y ya lo tenemos a medias:** nuestra píldora de subtítulo resalta en mostaza. Falta que la palabra de impacto CREZCA |
| **CTA orgánico** | El que pierde pregunta "¿cómo le hiciste?" y el que gana contesta "sigo a Andrés Garza", con el botón de seguir animado | **Sí, adaptado.** Nuestro outro ya lleva la píldora de suscripción; le falta que alguien la MOTIVE dentro de la historia |

## Las tres reglas que salen de esto, para los shorts diarios

1. **El formato "A vs B" es el que más rinde y el que mejor le cae a nuestro motor.** Dos cantidades
   que se separan en el tiempo, con las dos cifras en pantalla todo el rato. Debería ser el molde del
   short educativo al menos una vez por semana.
2. **Corte cada ~7 segundos, sin excepción.** Es la misma conclusión a la que llegó JP el 29 nov
   mirando sus propios analytics (*"el gancho era UNA lámina fija de 23 segundos"*). Ahora hay un
   segundo testigo, de un canal con 3.1M de vistas en una pieza.
3. **Lo que NO copiamos:** la saturación de efectos y emojis, las caras actuadas, y cualquier promesa
   de enriquecerse. Tampoco los títulos tipo "lo que los ricos no quieren que leas": funcionan, y son
   justo la frontera que este canal no cruza.

## Lo que falta en el motor para poder hacerlo (pendiente, no hecho)

- **No hay gráfica de columnas verticales con ejes** en el motor 2D de shorts (`engine/engine.js`).
  Verificado: los tipos son hook, statement, ronda, ranking, tabla, company, price, zoom, news, bars,
  metric, photo, waterfall, catalyst, outro. `ranking` dibuja barras HORIZONTALES.
- **Las barras de `ranking` miden como máximo 250 px** de un lienzo de 1080 cuando la fila no lleva
  logo (`bw = hasLogo ? 190 : 250`). En una comparación con mucho rango —25% contra 900%— las tres
  barras chicas quedan en nada y la lámina se ve vacía. **Es el defecto que más pesa hoy.**
- **No existe el HUD de dos contadores** (tiempo arriba, dos métricas compitiendo abajo).
- **La convención de "las gráficas llevan personaje"** (escalera, carrito) corre en `engine3d/` y en
  `engine/long.js`, **no** en el motor de shorts.

Los cuatro son trabajo de ingeniería, no de guion. Ninguno está hecho.
