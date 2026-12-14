# Plan de acción · maqueta v3 del largo de tarjetas
**14 dic 2026 · a partir de la revisión de JP sobre la maqueta v2**

---

## 0. Por qué el QC dijo "cero errores" con el pizarrón amontonado

Es lo primero que hay que entender, porque si no, el QC vuelve a mentir.

`qc3d.js` medía once cosas. Dos de ellas eran sobre encimarse: **texto encima del personaje** y
**texto fuera del pizarrón**. Ninguna medía **texto encima de texto** ni **gráfica encima de texto**.
JP encontró nueve casos de eso a ojo en una sola pasada: el calendario bajo "una lavadora de $3,000",
los $567 sobre el titular, las columnas de "debías / pagaste / genera intereses", el 52.7% sobre "la
tasa promedio", la fórmula del CAT, la balanza, y la gráfica de "sin anualidad no es sin costo".

**La causa raíz es una sola:** `head()` centra el texto verticalmente en el pizarrón, y las gráficas
también se dibujan desde el centro. Nadie reparte el espacio, así que los dos ocupan el mismo sitio.

**El arreglo de raíz:** el pizarrón deja de ser un rectángulo libre y pasa a tener **bandas**.
Una banda de título arriba, una de cuerpo abajo, una de pie. Cada cosa declara en qué banda vive y
no puede pintar fuera. Y el QC gana su comprobación nº12: **ninguna caja de texto o de gráfica puede
solaparse con otra**, en ninguna escena. Esa comprobación habría cazado los nueve casos sola.

**Lección para la bitácora:** un QC que pasa no dice que la pieza está bien; dice que no mide lo que
falla. Cada vez que JP encuentre a ojo algo que el QC no vio, la comprobación que faltaba entra antes
que el arreglo.

---

## 1. Lo que ya estaba resuelto y yo volví a romper

En el short de la tarjeta, el código dice, textualmente, en el mundo de la sala:

> `a.position.set(mix(-24, 24, ph), 4.4 + i * 1.1, -11.9);  // DENTRO del ventanal (0..7.8): más arriba parecían volar dentro de la sala`

O sea: **JP ya había reportado que los aviones parecían volar dentro de la sala, y ya estaba
arreglado.** Yo cambié el encuadre al reutilizar el mundo y el defecto volvió.

Y en el gancho del short hay una llamada que yo no usé: `w.despeja()`, con el comentario *"nadie —ni
nada— se le cruza por delante en el gancho"*. La función que evita justo lo que JP me volvió a
señalar existía desde hace días.

**Regla nueva:** al reutilizar un mundo, el encuadre original es parte del arreglo. Si cambio la
cámara, tengo que releer los comentarios de ese mundo y comprobar uno por uno los defectos que ya
estaban cerrados. Van al QC como lista de regresión.

---

## 2. Las notas de JP, agrupadas por causa

### A · El pizarrón (el bloque grande)
| # | Nota de JP | Qué se hace |
|---|---|---|
| A1 | "la toma va cambiando de ángulo; preferiría que se mantuviera siempre de frente" | Se revierte lo de los tres puntos de vista. **Toma frontal fija**, y la variedad sale del zoom in / zoom out, no del ángulo. |
| A2 | "Costa Studio y JP Armendáriz se transponen con el pizarrón" | Se aleja la cámara y el pizarrón baja, para que la firma caiga sobre la pared, no sobre la pizarra. |
| A3 | "una lavadora de $3,000 / el banco cierra la cuenta del mes / 35 días: se amontonan las letras, el timeline sigue ahí" | Bandas (punto 0). El calendario vive en la banda baja y el título en la alta; no pueden tocarse. |
| A4 | "$567 se pone encima del texto de atrás" | Igual: la cifra grande es un elemento de banda, no flota. |
| A5 | "las columnas debías/pagaste/genera intereses se transponen" | Igual. |
| A6 | "52.7% se transpone con la tasa promedio" | Igual. |
| A7 | "la fórmula del CAT se transpone" | Igual. |
| A8 | "la balanza se pone encima del texto" | Igual. |
| A9 | "sin anualidad no es sin costo: la gráfica encima del texto" | Igual. |
| A10 | "ese estilo de gráfica no me encantó; que no se vea 3D, que se vea 2D porque es un pizarrón" | Las gráficas se redibujan planas: sin volumen, sin sombras, sin degradados. Trazo de gis, relleno plano. |
| A11 | "usa más colores" | Se amplía la paleta del pizarrón a los gises: blanco, mostaza, musgo, terracota y azul pizarra, que siguen siendo la familia del canal. |
| A12 | "agrega los gises" | Gises en la canaleta, y la mano del ponente con un gis cuando escribe. |
| A13 | "como si literal le estuvieras escribiendo, que se vea que va escribiendo poco a poco" | El texto del pizarrón se escribe de izquierda a derecha, no aparece de golpe. |
| A14 | "hazlo mucho más sencillo; es para gente que no entiende mucho" | Menos elementos por lámina: una idea y una gráfica, nunca dos gráficas. |
| A15 | "añadiría un podio para el personaje que está exponiendo" | Podio de madera en la tarima. |
| A16 | "se ve una sombra atrás del personaje, parece una guitarra" | A investigar: casi seguro la sombra de los gises o del podio sobre la pared. Se caza con un cuadro suelto. |
| A17 | "dura muchísimo esa escena y no es dinámica; ahí se te van 2 minutos" | **Lo más importante del bloque.** Ver punto 3. |
| A18 | "los del salón, cuando no entienden, que salgan signos de interrogación como call-outs" | Globos de ? y ! sobre las cabezas del público. |

### B · La primera escena
| # | Nota | Qué se hace |
|---|---|---|
| B1 | "el cuadro de fondo del 26.5 millones lo veo chico y cortado; tiene que quedar espacio para el texto" | La placa de la cifra crece y se ancla, con margen fijo al borde. Regla: ningún rótulo a menos de 80 px del borde del cuadro. |

### C · La montaña rusa
| # | Nota | Qué se hace |
|---|---|---|
| C1 | "parece que no está avanzando" | Es verdad: el carrito avanza, pero la cámara se mueve con él, así que no se nota. La cámara se queda **fija** y el carrito la cruza. |
| C2 | "yo lo haría relacionado con el tiempo, como si fuera un reloj, o que la montaña rusa fuera un timeline recorriendo etapas" | La pista pasa a ser **la línea del tiempo de los 12 meses**: cada poste es un mes, rotulado, y el carrito los va pasando. Un reloj grande al fondo marca el paso. |
| C3 | "pon edificios, muchísimos, de diferentes colores y alturas, unos iluminados y otros no; cielo azul con luz" | Ciudad densa de día, con ventanas. |

### D · La sala VIP
| # | Nota | Qué se hace |
|---|---|---|
| D1 | "un personaje con camisa amarilla traspasa la pared" | Los figurantes se quedan dentro del volumen de la sala. |
| D2 | "el avión parece que está traspasando una pared / parece que está dentro de la sala" | Se recupera el encuadre del short, que ya tenía esto resuelto (punto 1). |
| D3 | "la otra sala VIP me gustaba más: más amplia, sin paredes a los lados" | Se quitan las paredes laterales. |
| D4 | "el cielo azul con nubes y los aviones pasando, pero a lo lejos" | Cielo y aviones al fondo del ventanal, no en la sala. |

### E · Qué hacer / qué no (el mundo 5) — ver punto 4
### F · El cajero de noche
| # | Nota | Qué se hace |
|---|---|---|
| F1 | "me gusta la noche porque estás diciendo que no te pongas en riesgo" | Se queda. |
| F2 | "ahí yo pondría un ladrón, con máscara negra, hoyos en ojos y boca, con una pistola" | Se construye. **Es una maqueta de plastilina, nadie real, y la escena es sobre el riesgo de sacar efectivo, no sobre nadie en concreto.** |

### G · Reglas nuevas, que van al skill y a `reglas/maqueta-3d.md`
| # | Regla de JP | Dónde vive |
|---|---|---|
| G1 | "cada vez que aparezca algo —palabras, una acción, un objeto— el personaje principal tiene que estar viéndolo" | `maqueta-3d.md`, ley nueva. **Medible:** el QC puede comprobar que la mirada del personaje apunta al objeto que acaba de entrar. |
| G2 | "más cambios de escena, para que sea más dinámico; como en el short: cae la X con zoom out, y la siguiente escena ya es el personaje viendo a cámara con la tarjeta" | `maqueta-3d.md`. **Medible:** ninguna escena puede pasar de X segundos sin cambio de plano. |
| G3 | "el ambiente siempre tiene que ver con lo que se está explicando" | `editorial.md`. Es la que explica por qué el mundo 5 no funcionaba. |
| G4 | "hazlo divertido: alguien se tropieza, alguien se ríe, los del salón preguntan con call-outs" | `maqueta-3d.md`. Una cosa divertida por mundo, como mínimo. |
| G5 | "los edificios tienen que tener ventanas" | `maqueta-3d.md`. |

---

## 3. El bloque del aula: el problema de los dos minutos

Es la nota más cara de arreglar y la que más cambia el video.

**El dato:** el short que a JP le gustó son 12 escenas en 85 segundos, **7.1 s por escena**, repartidas
en 5 mundos: cambia de sitio cada 2 o 3 escenas. Mi aula son **24 escenas seguidas con el mismo
encuadre**: 3 minutos y medio mirando la misma pared.

**Lo que NO se hace:** trocear el aula en más mundos. JP ya dijo que en el pizarrón es donde tienen
que vivir las explicaciones, y tiene razón.

**Lo que sí:** dentro del aula, cambiar de plano. Cinco planos, siempre con el pizarrón de frente:

| Plano | Qué se ve | Para qué sirve |
|---|---|---|
| **General** | aula entera: pizarrón, podio, ponente, público | abrir un apartado |
| **Pizarra** | zoom frontal al pizarrón, el ponente fuera | cuando lo que importa es el número |
| **Ponente** | plano medio del ponente en el podio, pizarrón detrás desenfocado | cuando habla, no cuando muestra |
| **Público** | las caras del salón, asintiendo o con sus call-outs de ? | los remates y las preguntas |
| **Escribe** | la mano con el gis, muy cerca del trazo | cuando una cifra se escribe |

Con eso, las 24 escenas del aula pasan a tener **un cambio de plano cada 7–9 segundos**, el ritmo del
short, sin salirse del aula ni una vez.

---

## 4. El mundo 5 · la propuesta de JP y la mía

**La de JP:** pantalla partida por la mitad. Izquierda, parque verde de día, niños jugando, el
personaje haciendo lo correcto. Derecha, ciudad de noche, lo asaltan, el personaje se asusta o pierde
dinero.

**Es la idea correcta y es mejor que lo que yo había hecho.** El contraste bueno/malo se ve antes de
entender una sola palabra, que es justo lo que JP pide ("es para gente que no entiende mucho").

**Mi aportación, que es de ejecución, no de concepto:** en 16:9, partir la pantalla las ocho escenas
deja dos ventanas de 960 px cada una, demasiado estrechas para que el texto y la maqueta respiren —
que es exactamente el defecto B1 que JP acaba de señalar. Así que:

1. **Escena de apertura: pantalla partida.** Se establecen los dos mundos de un golpe. Aquí vive el
   contraste y es lo que el espectador recuerda.
2. **Los tres consejos buenos: plano completo del parque.** La mitad oscura sigue ahí, asomando por
   el borde derecho, para que no se olvide que existe.
3. **Los dos avisos: plano completo de la ciudad de noche**, con el ladrón que JP pidió.
4. **El remate: vuelve la pantalla partida**, ahora con las dos columnas llenas: lo que hiciste bien
   a un lado, lo que te costó al otro.

Se gana el contraste de JP y el tamaño que el texto necesita. Si prefiere las ocho escenas partidas,
se hacen partidas: es su video.

---

## 5. El orden de trabajo

1. **El QC primero**, otra vez, y por la misma razón que la vez pasada: la comprobación nº12
   (nada se encima con nada dentro del pizarrón) y la nº13 (el personaje mira lo que aparece).
   Si las escribo después, voy a "arreglar" a ojo y volveremos aquí.
2. **Las bandas del pizarrón** y el estilo plano de gis. Resuelve A3–A11 de un golpe.
3. **Los cinco planos del aula** (punto 3) y el podio.
4. **La montaña rusa como línea del tiempo** y la ciudad densa.
5. **La sala VIP**: encuadre del short, sin paredes laterales.
6. **El mundo 5** según se decida en el punto 4.
7. **El ladrón** del cajero y los edificios con ventanas del cierre.
8. **Lo divertido**: una por mundo (el que se tropieza, los call-outs del salón, el que se ríe).
9. QC en cero, hoja de QA, y mi propia lista de defectos antes de dártela.

**Lo que no se toca sin OK de JP:** la voz de Francisco (70 créditos), la mezcla, el render completo
(~58 min), la miniatura y el `youtube.md`.

---

## 6. La fecha

El largo era para el domingo 13 y ya es lunes 14. Este plan es de un día de trabajo, no de una tarde.
Lo honesto es apuntarlo al **domingo 20**, que además es cuando toca el siguiente largo, y que la
historia 3D del jueves 18 lo anuncie, como manda el calendario.
