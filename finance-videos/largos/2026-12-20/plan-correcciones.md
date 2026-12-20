# Plan de acción · correcciones del largo del 20 dic

Revisión de JP del domingo 20 de diciembre, 12:38. Once observaciones.
Diagnóstico hecho sobre el código, no sobre la impresión: cada punto dice la **causa medida**.

**Lo primero, porque cambia todo lo demás:** no hace falta volver a generar la voz.
Las correcciones son de maqueta, de montaje y de rótulos. **Costo en créditos: 0.**

---

## A · EL RITMO — una sola causa explica tres de tus quejas

Tres cosas que marcaste por separado son el mismo defecto:

> *"en cada cambio de escena se ve la escena de las dos partes"* ·
> *"no se escucha tan fluida la narración"* ·
> *"están habiendo demasiados cambios de escena"*

### A1 · La ola. Esto es lo que ves, y no es el mundo partido

El motor hace una **transición de ola** en cada corte: la escena nueva sube desde abajo con un
borde ondulado y espuma blanca, durante **0.7 segundos**. Mientras dura, **se ven las dos escenas
a la vez**, separadas por esa línea blanca.

En tu primer screenshot (3:50) se ve clarísimo: arriba la montaña rusa, abajo asoman el sillón y
la mesa de la sala VIP, y entre las dos, la línea blanca ondulada cruzando la pantalla. No es que
se cuele el mundo partido: es la ola mostrándote la escena siguiente.

Lo medí: **40 de las 43 transiciones llevan ola**. Una cada 8.5 segundos.

Y aquí está lo peor: **31 de esas 40 son entre dos tomas del MISMO mundo.** El motor hace una
transición dramática de ola para pasar de una toma del aula… a otra toma del aula. Eso no es un
cambio de escena, es un cambio de encuadre, y no debería llevar ola ninguna.

**Corrección:** la ola se queda **solo en los 9 cambios de mundo de verdad** (tienda → aula →
montaña rusa → sala → aula → partido → mercado → cajero). Las otras 31 pasan a plano continuo.

### A2 · Veinticuatro tomas seguidas en el aula, una por frase

Tenías razón exacta en esto. El bloque del aula va de 0:49 a 3:29 y son **18 escenas seguidas**,
más 6 después. Una frase, un corte. Una frase, un corte.

**Corrección:** fundir las vecinas que cuentan la misma idea, en bloques con una idea completa
cada uno. De **44 escenas a ~26**. La cámara se queda y acompaña dentro del bloque en vez de
saltar.

### A3 · Las pausas

Culpa mía y es del render de anoche. La voz de IA leyó el guion en 4:37, no en los 6:00 que
prometes en la narración. Para llegar a 6:03 le metí **2 segundos planos de silencio entre las 43
escenas**. Por eso respira igual de fuerte entre dos frases seguidas de la misma idea que entre
dos mundos distintos. Suena entrecortado porque lo está.

**Corrección:** aire variable, que el script ya sabe hacer (`--corte`). Medio segundo dentro de un
bloque, tres segundos al cambiar de mundo. **El total sigue siendo 6:03**, así que tu frase
"quédate estos seis minutos" se mantiene cierta, pero respira donde hay corte de verdad.

---

## B · TRASPASOS Y GEOMETRÍA

| # | Qué marcaste | Causa medida | Corrección |
|---|---|---|---|
| **B1** | Los aviones pasan por delante de los postes de la sala VIP | Los aviones están en **z −12.3** y los parteluces del ventanal en **z −12.38**. Los aviones están 8 centímetros **delante** del marco | Cielo al fondo (z −13.6) y aviones entre el cielo y el cristal (z −13.0). Quedan detrás del marco y más chicos |
| **B2** | La sala VIP se corta: cambia el piso y el techo | El piso y el techo heredados de la historia del 10 dic no llegan al borde del cuadro 16:9. En vertical nunca se vio | Ampliar piso y techo, y cerrar ese lado. Las tomas cerradas de la sala **no se tocan**: son las que te gustaron |
| **B3** | La cabeza del personaje traspasa el techo (montaña rusa, 3:50) | El carrito sube y la cabeza entra en la cubierta de la estación "Llegada mes 12" | Bajar al personaje en el carro o subir la cubierta |
| **B4** | Los pies del personaje sentado traspasan la banca (parque, 5:49) | La postura `sit` coloca la cadera a una altura fija; la banca del parque es más baja que el sillón para el que se midió | Ajustar la altura al asiento de la banca |
| **B5** | En "paga el total" los de fondo se traspasan, van muy rápido y tienen el mismo peinado | Los transeúntes del mercado caminan sobre un mismo carril sin separación, a velocidad única, y salen del mismo molde | Separarlos en carriles, velocidades distintas, y repartir peinados y ropa |
| **B6** | En "quédate estos seis minutos" un personaje tapa la cámara | La toma cierra a `ancho 4.4` (plano corto) y un comprador cruza entre la cámara y el protagonista | Apagar a los que cruzan delante cuando la toma es cerrada |

---

## C · RÓTULOS

- **C1 · El "$3,000" se ve mal.** De acuerdo. Es un número enorme en tipografía muy pesada y
  apretada que, a ese tamaño, se empasta. Va con el peso y el espaciado del resto de las cifras
  del video.
- **C2 · La gráfica de "la tercera parte de tu límite" está muy arriba y se corta.** Está anclada
  arriba y se sale del cuadro. Baja a la zona libre y entra completa, con su rótulo, para que se
  entienda de entrada.

---

## D · LA ESCENA DEL PONENTE

> *"nada más estás viendo por un costado al ponente en el salón... no está haciendo ninguna
> acción, él está viendo hacia otro lado"*

Es el mismo problema del pizarrón que te señalé el miércoles y que quedó sin decidir: **en casi
todas las tomas del aula el pizarrón está vacío** —una línea delgada y un texto chico arriba a la
izquierda— y el ponente no hace nada con él.

Como la corrección A2 ya reconstruye el bloque del aula, **este es el momento de arreglarlo**: que
lo que se explica esté escrito en el pizarrón y que el ponente lo señale, lo escriba o lo tape
cuando toca. Si no se hace ahora, hay que volver a abrir el aula después.

---

## Orden de trabajo y tiempos

Todo se verifica con **cuadros sueltos** (40 segundos, gratis) antes de renderizar. Un solo render
al final.

| Paso | Qué | Tiempo |
|---|---|---|
| 1 | A1 — quitar la ola de los 31 cortes del mismo mundo | 20 min |
| 2 | B1, B2, B3, B4, B6 — traspasos, cada uno con su cuadro de prueba | 1 h 30 |
| 3 | C1, C2 — rótulos | 30 min |
| 4 | A2 + D — refundir el aula y poner el pizarrón a trabajar | 2 h |
| 5 | B5 — los transeúntes del mercado | 30 min |
| 6 | A3 — rehacer el aire, variable | 20 min |
| 7 | Hoja de QA completa y revisión a tamaño real | 30 min |
| 8 | Render | 1 h 10 |

**Total ≈ 7 horas.** Empezando ahora, el video corregido estaría cerca de las **20:00 de hoy**.

### La versión corta, por si prefieres publicar antes

Los pasos **1, 2, 3 y 6** (la ola, los traspasos, los rótulos y el aire) son los que resuelven lo
que se ve y se oye mal. Son **2 h 40 de trabajo + 1 h 10 de render → listo cerca de las 17:00.**

Quedaría pendiente el bloque del aula (A2 + D): seguiría teniendo demasiadas tomas y el pizarrón
vacío. Eso se arregla para el largo del domingo siguiente, con calma.

---

## Lo que necesito que decidas

1. **¿Completa (20:00) o corta (17:00)?**
2. **La historia del jueves prometió "este domingo"**, así que lo lógico es que salga hoy. Si
   prefieres moverlo al lunes, se puede, pero hay que asumir que la promesa en pantalla se rompe.
