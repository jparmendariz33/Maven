# Plan de acción v2 · largo del aguinaldo
### Con datos de vidIQ, y con el bloqueo real de las fotos sobre la mesa

---

## 1. Lo que dice vidIQ (10 créditos · quedan 630)

**El tema está en su mejor momento:** "aguinaldo" trae **+73.7% de crecimiento** en búsquedas,
181 mil búsquedas mensuales, y México es el 25% de ese mercado.

**Y el hallazgo que cambia el video:** busqué los videos de aguinaldo que más funcionan y el
ganador por mucho **no es de inversión, es del impuesto.**

| Video | Vistas | VPH | Likes | Duración |
|---|---|---|---|---|
| **"¿IMPUESTOS al AGUINALDO? Esto dice el SAT"** | 352,243 | **2.61** | 20,738 (**5.9%**) | **1:57** |
| "Dónde invertir el aguinaldo" (short) | 647,963 | — | 44,556 (**6.9%**) | 1:00 |
| "Así puedes CRECER TU AGUINALDO" (Omar) | 101,261 | 0.04 | 3,982 | 18:29 |
| "En qué invertir el AGUINALDO" (Inverarg) | 41,830 | 0.34 | 2,191 | 18:43 |

**Tres conclusiones, y las tres cambian el guion:**
1. **El ISR es el gancho, no el capítulo dos.** El video del SAT tiene el VPH más alto del tema con
   un 5.9% de likes. La gente no busca "dónde invertir": busca **"¿cuánto me van a quitar?"**.
   Nuestro dato de los **$3,519.30 exentos** es exactamente esa respuesta y hoy está enterrado en el
   minuto 1:30.
2. **Los largos que funcionan prometen un entregable concreto al final.** Inverarg lo escribe literal:
   *"al final, de regalo, armamos juntos un portafolio… para que salgas del video sabiendo exactamente
   qué hacer con tu plata."* Nosotros tenemos ese entregable (el reparto) y **no lo prometemos al
   principio**.
3. Todos los largos del tema llevan **capítulos con minutos en la descripción**. Nosotros no.

## 2. El video, replanteado como tú lo dijiste

Tu frase fue: *"liquidar deudas, ahorrar, invertir, pero también darte tu gustito… que sea un
porcentaje y que de ese presupuesto no te salgas, porque luego la persona se gasta de más y ya valió."*

Eso **no es lo que dice el guion actual**. Hoy el "gusto" es el escalón 5 y suena a permiso. En tu
versión es una **advertencia con número**: el gusto va, pero con un tope, y pasarse del tope es el
error que arruina todo lo anterior. **Ese es el conflicto del video y hoy no está.**

Cambia así:
- El gusto deja de ser "el último escalón" y se vuelve **"el que te puede tirar los otros cuatro"**.
- Entra una escena nueva, **la consecuencia vista, no nombrada**: un carrito de compras que se llena,
  pasa la línea del presupuesto y se desfonda. La regla de la casa lo pide: *si el guion nombra una
  consecuencia mala, la maqueta tiene que enseñarla pasando.*

## 3. El gancho: los primeros 10 segundos, con promesa

Hoy abre con una definición ("el aguinaldo no es un regalo"). Correcto y frío. **Dijiste que tiene
que prometer qué se llevan si se quedan.** Propuesta:

> «El 20 de diciembre vas a tener tu aguinaldo en la mano. Antes de que te lo gastes: cuánto te va a
> quitar el SAT, los cinco pasos en orden, y al final un reparto exacto, con porcentajes, para que no
> se te vaya sin darte cuenta.»

Tres cortes en esos 10 segundos: **el sobre que se abre → la cifra de lo que el SAT NO te quita →
los cinco pasos**. Y la promesa del reparto queda abierta hasta el final, que es lo que sostiene la
retención.

## 4. Las fotos: el bloqueo real, y es de infraestructura

Probé las dos fuentes que tiene `fetch_images.py` buscando lo que pides (personas, Navidad, compras,
familias, dinero en la mano):

| Fuente | Resultado |
|---|---|
| **Wikimedia Commons** | Es un archivo enciclopédico, no una fototeca. "Regalos de Navidad": **cero** resultados ≥1600 px. Lo que hay son terminales de pago en Berlín y alcancías genéricas. |
| **Openverse** (anónimo) | De cinco búsquedas, **cero** resultados ≥1600 px, y dos me bloquearon con 429. |

**No es falta de intentos: son las fuentes equivocadas para fotografía de gente.** Por eso llevo tres
videos entregándote láminas de color.

**La solución, y necesito que decidas:** agregar **Pexels** a `fetch_images.py`. Es gratis, su licencia
permite uso comercial sin atribución, y tiene justo lo que falta: personas, manos contando dinero,
compras navideñas, familias, oficinas. **Necesita una llave de API gratuita** (se saca en 2 minutos en
pexels.com/api). Si me dices que sí, te mando la solicitud segura para que la pegues —nunca por chat—
y queda guardada para todos los videos, no solo este.

**Sin esa llave, este video se queda sin fotos de personas.** Es honesto decírtelo así.

## 5. Lo 3D nuevo, que NO es copia del video pasado

Tienes razón: el paraguas con lluvia ya se usó el 29 de noviembre. Lo quito. La tubería de `prop`
sirve para **cualquier objeto nuevo** y cuesta cero créditos. Tres piezas nuevas para este video:

| Objeto nuevo | Qué hace en pantalla | Dónde |
|---|---|---|
| **El sobre de aguinaldo** | Se abre y los billetes salen volando y se reparten **en cuatro montones** que crecen: deuda, fondo, inversión, gusto. Es la tesis del video en un objeto. | Gancho y cierre |
| **Cuatro frascos** | Se llenan al ritmo de los porcentajes. El del gusto tiene una **línea marcada** y se queda abajo de ella. | El reparto |
| **El carrito que se pasa** | Se llena de regalos, cruza la línea del presupuesto y **se desfonda**. La consecuencia, vista. | La advertencia nueva |

Y se queda la canasta de ETFs, que sí es del tema.

## 6. Qué dejo de copiar del largo del 29

- **El paraguas y la tormenta** — ya se usó.
- **La escalera de capítulos numerados** tal cual — aquí los cinco pasos son **los cuatro montones del
  sobre**, que es el mismo orden contado con el objeto de este video.
- La canasta se queda, pero **con otro encuadre** (no los dos planos iguales del 29).

## 7. Lo que cuesta y lo que necesito de ti

**Créditos: cero** (los 10 de vidIQ ya se gastaron en esta investigación). Tiempo: ~2 h de
construcción de los tres objetos 3D + 40 min de render.

**Tres decisiones:**
1. **¿Pido la llave de Pexels?** Sin ella no hay fotos de personas.
2. **¿Apruebas mover el ISR al gancho** y reescribir las primeras frases con la promesa? Cambia la
   narración que ya habías aprobado, por eso no lo toco solo.
3. **¿Apruebas la escena nueva del carrito** que se pasa del presupuesto? Es tu idea, pero suma ~15 s
   y narración nueva.

**Y el reloj:** el largo estaba para mañana domingo 10:00. Con estos cambios **no llega**. Propongo
moverlo al **domingo 13** y que el del 13 (la burbuja puntocom) se recorra una semana — el aguinaldo
sigue en temporada todo diciembre y con +73.7% de búsquedas aguanta de sobra. Tú decides si prefieres
publicar mañana la versión que ya está aprobada y hacer esta bien para el 13.
