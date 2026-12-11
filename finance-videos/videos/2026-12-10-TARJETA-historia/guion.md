# Guion de rodaje v5 — "Deja de pagar con débito"
Historia 3D vertical · 12 escenas · 86.7 s · puente al largo del domingo 13 dic

**Qué es este documento.** No es un guion nuevo: **la narración no cambia ni una coma** respecto a
la v4 que ya aprobaste (977 caracteres hablados = 1 bloque = 14 créditos). Lo que cambia es **la
columna de lo que se ve**, con las correcciones que diste el 10 de diciembre sobre la maqueta.
Cada escena dice qué se queda, **qué cambia y dónde**, para que puedas aprobar sobre texto y no
sobre un render.

---

## 0 · La corrección de fondo: el mundo es un volumen, no un telón

Tu nota más importante no fue sobre un objeto sino sobre la arquitectura: *"la pared llega hasta la
mitad de la pantalla y ya está… hay que aprovechar que las paredes fueran hasta arriba."*

Tenías razón y explica por qué la sala del aeropuerto es la única que te gustó: **es la única que
construí como cuarto cerrado** — ventanal de piso a techo, techo visible, y algo vivo al otro lado
del vidrio.

**Regla nueva, para este video y para todos los que siguen:**

> Un mundo es un volumen cerrado: pared que llega arriba del cuadro, **techo visible con sus
> luminarias**, y al fondo una **abertura** (ventanal, puerta, pasillo que continúa) que dé
> profundidad. En exterior el techo es el cielo: azul, nubes, sol, edificios detrás. Nunca un borde
> superior de pared a media pantalla.

**El porqué técnico, que es el que me falló:** con la cámara a nivel, el horizonte cae siempre en el
50% del cuadro, así que una pared de 7.2 de alto a 11 de distancia termina justo ahí. No se arregla
alejando la cámara —eso la acerca más al horizonte—; se arregla **subiendo la pared por encima del
tope del cuadro y cerrando con techo**. Ya está escrito en CLAUDE.md como la trampa del horizonte y
no lo apliqué.

**Pisos, uno distinto por mundo** (tu nota: que el piso no sea del color de la pared):

| Mundo | Piso | Por qué |
|---|---|---|
| Tienda | **Madera oscura** con reflejo del pasillo | Tus fotos de Liverpool: el pasillo espejea |
| Casa | **Madera media**, mate | Es una sala, no un comercio |
| Calle | **Asfalto gris** con rayas blancas | Exterior |
| Sala VIP | **Madera clara** + tapete | Tu nota exacta sobre esta escena |

---

## 1 · MUNDO 1 · TIENDA DEPARTAMENTAL (escenas 1, 2, 11, 12)

**Lo que se ve, de atrás hacia adelante.** Pasillo que se pierde al fondo con más secciones
iluminadas, no una pared ciega. Techo blanco con luminarias empotradas en perspectiva y un letrero
colgante de sección. Pared de seis pantallas que suben hasta arriba del cuadro. A media distancia,
a los dos lados, perchas con ropa colgada de colores, maniquíes y mesas con **cajas de regalo
envueltas**. En primer plano el mostrador con la terminal, y la cajera detrás.

**Lo que se mueve.** La gente **cruza el cuadro de verdad**: alguien con carrito de compras, alguien
con bolsa. Las prendas de las perchas se mecen cuando alguien pasa cerca. Las seis pantallas
**cambian de contenido** y están desfasadas entre sí.

### Qué cambia respecto a la maqueta actual

| # | Defecto que marcaste | Qué se hace, y dónde |
|---|---|---|
| 1.1 | Todo blanco y gris | Piso de madera oscura, ropa de colores, cajas de regalo, techo cálido |
| 1.2 | La pared muere a media pantalla | Pared a 11.5 de alto + techo con luminarias + pasillo al fondo |
| 1.3 | Faltan la ropa y los elementos | Dos perchas con 8 prendas cada una, dos maniquíes, mesa de cajas envueltas |
| 1.4 | Nadie pasa | Un figurante con carrito y otro con bolsa cruzan en cada escena |
| 1.5 | Las pantallas dicen OFERTA y están quietas | Seis láminas que rotan: `50%`, `2x1`, `OFERTA`, `TEMPORADA`, una prenda, un icono de descuento; cada pantalla con su color y su desfase |
| 1.6 | A la terminal le faltan los números | **Teclado numérico con los dígitos 1–9, 0, borrar y aceptar**, visibles |
| 1.7 | La pantalla "INSERTE" está tumbada y abajo | Sube a la **cara vertical** del aparato, de frente a cámara y más grande |
| 1.8 | La señora pasa POR DETRÁS del mostrador | **Se corrige por geometría, no a ojo:** el mostrador fija una línea. Detrás solo puede estar la cajera; el protagonista y todos los figurantes van delante. Queda como función del mundo para que no se repita |
| 1.9 | La palomita del cierre se ve rara y se sale de su recuadro | Palomita construida como pieza sólida, centrada en su placa, **separada del cuerpo** del personaje |
| 1.10 | El texto verde/dorado no se lee | El acento del rótulo se elige contra ESTE fondo, no por paleta fija |

---

## 2 · MUNDO 2 · CASA FRENTE AL MAR (escenas 3, 4, 5) — **replanteada entera**

Es la escena que dijiste que no se entendía. Se rehace completa, con tu idea del ventanal al mar.

**Lo que se ve.** Sala de departamento. Al fondo, **ventanal de piso a techo**: horizonte, cielo con
nubes, **el mar** y **dos botes**. Cortinas a los lados. Techo liso con una lámpara. Un cuadro en la
pared, una planta, un tapete. Él **sentado en un sillón** (no de pie, no flotando), con una mesa baja
enfrente.

**Lo que se mueve.** Las olas avanzan, los botes se desplazan despacio, las nubes corren. En la mesa
aparecen primero el calendario, después el chocolate.

### Las tres escenas, replanteadas

- **Escena 3 — plano del cuarto completo.** Él sentado. En la pared, **el diagrama del ciclo**, que
  es tu referencia de RappiCard y es el mejor hallazgo de esta ronda. **Aparece por partes**, no de
  golpe: primero la barra del **periodo de compras**, luego cae la **fecha de corte**, luego crece la
  barra del **periodo de pago** hasta la **fecha límite**. Rotulado `según tu banco`, porque el
  calendario exacto es de cada emisor y no se le atribuye a todos.
- **Escena 4 — plano detalle sobre la mesa.** La barra de chocolate de 12 cuadros ocupando el cuadro,
  un cuadro que se desprende, el calendario al lado. Antes el chocolate ni salía en pantalla.
- **Escena 5 — el teléfono casi a pantalla completa.** Cetes 28 días 6.20%, la curva subiendo y el
  saldo llegando a $402. Esto además da el cambio de tamaño de plano que faltaba entre 4 y 5.

| # | Defecto | Qué se hace |
|---|---|---|
| 2.1 | "No se entiende nada" | Mundo nuevo: sala con ventanal al mar, él sentado, tres planos distintos |
| 2.2 | El celular no se lee | En la escena 5 ocupa casi toda la pantalla |
| 2.3 | Faltan elementos | Ventanal, mar, botes, nubes, cortinas, cuadro, planta, tapete, lámpara, sillón, mesa |
| 2.4 | El ciclo de la tarjeta | Entra como diagrama animado por partes (tu referencia) |

---

## 3 · MUNDO 3 · CALLE (escenas 6, 7, 8)

**Lo que se ve.** Cielo azul con nubes y sol. Edificios al fondo. Asfalto gris con **rayas blancas**.
Banqueta. Tres comercios **distintos entre sí**, con tus fotos como referencia: la **tiendita** con
su toldo, su refrigerador en la banqueta y cajas apiladas; la **gasolinera** con techo volado, dos
postes de despacho y poste de precios; el **café** con terraza y mesas. **Placa con el nombre de la
calle** en la esquina.

**Lo que se mueve.** Coches que cruzan —**con ventanas y línea de puerta**, no cajas lisas—, nubes,
gente en la banqueta.

| # | Defecto | Qué se hace |
|---|---|---|
| 3.1 | El título verde sobre fondo verde no se lee | Acento recalculado contra este fondo |
| 3.2 | "DESPENSA" y "GASOLINA" salen cortados | El rótulo se achica solo hasta caber; nunca se acorta la palabra |
| 3.3 | Los tres comercios son el mismo cajón | Tres construcciones distintas, con su color y su silueta |
| 3.4 | No se ve que sea exterior | Cielo, nubes, sol, edificios al fondo |
| 3.5 | Los coches son bloques | Ventanas, línea de puerta, llantas |
| 3.6 | Falta contexto de calle | Placa con nombre de calle, banqueta, rayas del asfalto |

---

## 4 · MUNDO 4 · SALA VIP (escenas 9, 10) — la que ya va bien

| # | Defecto | Qué se hace |
|---|---|---|
| 4.1 | Falta el avión | **Un avión cruza el ventanal** mientras habla |
| 4.2 | El piso | Madera clara + tapete |
| 4.3 | Está encima del sofá, no sentado | Cadera hundida en el cojín y rodilla doblada |
| 4.4 | El azul del título se confunde con el fondo | Acento recalculado |
| 4.5 | Falta el mesero | Entra, deja la bebida en la mesa y se va |
| 4.6 | La pantalla está de costado | **De frente a cámara**, con números de vuelo y destinos |
| 4.7 | Falta gente | Dos personas cruzan al fondo con maletas |

---

## 5 · La narración, íntegra y sin cambios (977 caracteres)

Una fila por **trozo de frase**, que es la regla que nace de tu corrección del gancho: lo que se oye
y lo que se ve tienen que coincidir **en el mismo instante**, no en promedio.

| # | Trozo narrado | Qué aparece justo ahí |
|---|---|---|
| 1 | "Así pagas casi siempre:" | Plano general de la tienda: pasillo, ropa, pantallas, gente pasando |
| 1 | "insertas tu tarjeta de débito." | Primer plano de la mano metiendo la tarjeta que dice DÉBITO en la terminal |
| 1 | "Y cada vez que lo haces, pierdes tres beneficios." | **Cae la tache sobre la terminal** + las tres casillas vacías arriba |
| 2 | "Deja de hacerlo." | **Saca** la tarjeta de débito y la guarda |
| 2 | "Paga con la de crédito" | Mete la de CRÉDITO; la terminal aprueba |
| 2 | "y liquídala completa cada mes: cero intereses." | Ficha `cero intereses` sobre la pantalla de la terminal |
| 3 | "El primero: tiempo." | Casilla 1 se enciende · corte a la sala con el mar |
| 3 | "Según tu fecha de corte," | **Cae la fecha de corte** en el diagrama |
| 3 | "tu dinero se queda semanas más en tu cuenta." | Crece la barra del periodo de pago hasta la fecha límite; el saldo no baja |
| 4 | "Y a meses sin intereses se estira:" | Detalle sobre la mesa: entra la barra de chocolate |
| 4 | "12 pagos, como partir una barra de chocolate en 12 cuadros." | **Se desprende un cuadro**; se leen los 12 |
| 5 | "Mientras pagas," | El teléfono crece hasta llenar el cuadro |
| 5 | "ese dinero sigue en Cetes al 6.2:" | `CETES 28 DÍAS 6.20%` + la curva subiendo |
| 5 | "unos 400 pesos extra en el año." | El contador llega a **$402** · `ilustrativo` + fuente Banxico |
| 6 | "El segundo: puntos" | Casilla 2 se enciende · corte a la calle |
| 6 | "por lo que ya compras." | Él caminando con su bolsa frente a los tres comercios |
| 7 | "La despensa, la gasolina, el café:" | Pasa por cada uno; cada fachada se ilumina al nombrarla |
| 7 | "cada compra te suma recompensas." | El contador del teléfono sube con cada compra |
| 8 | "Y las canjeas" | Pantalla de recompensas: 9,600 pts |
| 8 | "por vuelos, ropa o un concierto." | Tres líneas **con sus iconos**: avión, camiseta, boleto |
| 9 | "El tercero: los beneficios." | Casilla 3 se enciende · corte a la sala VIP |
| 9 | "Descuentos, eventos y salas de aeropuerto." | Ventanal con el avión cruzando; él sentado |
| 10 | "Visa tiene concierge para tus reservaciones" | El teléfono confirma la reservación |
| 10 | "y una sala en el aeropuerto capitalino" | **El mesero deja la bebida** |
| 10 | "con 10 accesos al año." | Rótulo `10 accesos al año` |
| 10 | "Solo en ciertos niveles." | Baja la placa `según el nivel de la tarjeta` y se queda |
| 11 | "Este domingo:" | Vuelta a la tienda: las seis pantallas se sincronizan en `ESTE DOMINGO` |
| 11 | "cómo elegir tu tarjeta" | Las pantallas completan `CÓMO ELEGIR TU TARJETA` |
| 11 | "y cómo sacarle el mayor provecho." | Ficha `y cómo sacarle el mayor provecho` |
| 12 | "¿Tu tarjeta te da más de lo que te cuesta?" | Primer plano: paga con crédito, **sale la palomita** donde cayó la tache, las tres casillas llenas |

---

## 6 · Datos y fuentes

| Dato en pantalla | Fuente | Estado |
|---|---|---|
| Cetes 28 días **6.20%** | Banxico, portal de mercado de valores, subasta del 08/12/2026 | Verificado |
| **$402** de rendimiento | $6,500 × 6.20% — aritmética propia | Marcado `ilustrativo` + el supuesto en pantalla |
| **Visa Digital Concierge** | visa.com.mx | Verificado |
| **Sala Visa Infinite T1 (AICM), 10 accesos al año** | visa.com.mx | Verificado · lleva `según el nivel de la tarjeta` |
| Periodo de compras y periodo de pago | Mecanismo general; el diagrama lleva `según tu banco` | Sin número duro |
| Beneficios de Mastercard | Resumen de buscador, no fuente del emisor | **Fuera del video** |

**Lo que no dice el video, a propósito, porque es del largo del domingo:** la prueba de la anualidad,
las tasas de Banxico por banco, cómo elegir tarjeta por nivel y el catálogo de beneficios por nivel
de Visa y Mastercard.

**Declaración editorial:** el video dice "paga con la de crédito **y liquídala completa cada mes**".
La condición va dentro de la frase, no en una escena aparte, para no romper el ritmo pero tampoco
dejar una recomendación a medias. Información educativa; no es recomendación de compra ni de venta.

---

## 7 · Lo que NO se toca

La narración, los cuatro mundos, el orden de escenas, los personajes y la música. **No hay
reconstrucción desde cero:** todo lo de arriba es detalle y geometría sobre la maqueta que ya existe.
Cuesta tiempo de máquina y **cero créditos**.

## 8 · Verificación obligatoria antes de renderizar

1. Los 12 `cap:` de `story.js` comparados carácter por carácter contra este documento.
2. **Barrido anti-traspaso** escena por escena: gente contra mostrador, personaje contra sillón,
   letreros contra pantallas, palomita contra cuerpo.
3. Ninguna pared termina dentro del cuadro.
4. Todo rótulo se lee contra su propio fondo.
5. `build/sfx.json`: cada efecto dentro de su escena.


---

## 9 · v6 — la vuelta 3 de maqueta (JP, 10 dic 2026, tras ver la hoja de QA)

**La hora se quita para siempre.** La escena 11 decía *"Este domingo a las 10"*; ahora dice
**"Este domingo: cómo elegir tu tarjeta y cómo sacarle el mayor provecho."** y las seis pantallas
se sincronizan en `ESTE DOMINGO` + `CÓMO ELEGIR TU TARJETA`, sin hora. Es la única frase hablada
que cambia en esta vuelta; las otras once quedan como en v5.

**Reglas nuevas que salen de esta revisión y valen para cualquier pieza:**

1. **Una pantalla nunca se ve negra.** Si una pantalla del mundo no tiene beat en esa escena, no se
   apaga: se queda con su lámina, encendida y en movimiento. Apagarla se lee como un fallo de render.
2. **El cuadro se dibuja a la medida del texto, nunca al revés.** Toda barra, píldora o recuadro que
   lleve texto dentro se mide primero (`measureText`) y se dibuja con ese ancho más su margen. De
   aquí salían los `-30%` fuera del cuadro verde, `PERIODO DE COMPRAS` fuera del subrayado y
   `GASOLINA` cortada en los dos extremos.
3. **El rótulo del 2D no puede chocar con el texto del mundo.** No basta con despejar la franja del
   49%: si el mundo tiene letreros (tableros, pantallas, placas), ninguno entra en esa franja.
4. **Un objeto en la mano va SIEMPRE por delante del cuerpo**, con su z mayor que la del torso, o se
   funde con el personaje. Es el mismo "nadie atraviesa nada" aplicado a lo que se sostiene.
5. **Quien se sienta, se sienta ENCIMA.** La altura sale de la del cojín menos el offset de cadera, y
   la espalda queda delante del respaldo. Nunca a ojo.
6. **Un avión que despega dentro del cuadro rompe la escala.** Los aviones cruzan el fondo en
   horizontal, lejos y pequeños. Nada de pista ni de despegue.
