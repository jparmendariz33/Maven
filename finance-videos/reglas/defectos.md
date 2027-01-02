# Bitácora de defectos — lo que viste, por qué pasaba, cómo se cura

> **Se lee junto con `reglas/maqueta-3d.md`, antes de construir.** Y **cada corrección de JP se anota aquí
> el mismo día, en un renglón.** Es lo más barato que hacemos y es justo lo que no estábamos haciendo:
> la historia de la tarjeta necesitó dos rondas de 24 y 20 correcciones, y la mitad eran repeticiones de
> defectos de piezas anteriores.

La columna que importa es **la causa real**, porque casi nunca es la obvia.

---

## Historia "Deja de pagar con débito" (dic 2026) — las dos rondas

| Lo que se vio | La causa real | La cura |
|---|---|---|
| Teclas ✓ y C encimadas con los números | la cuña del teclado era más angosta que la rejilla | ensanchar la cuña y correr las teclas a `x .62` |
| Un pico blanco cruzando el pecho de la cajera | `collar: 'suit'` dibuja un cono blanco en (0, .82, .385) | `collar: 'crew'` + `trim` |
| Dos personajes con el mismo peinado | nadie lo estaba mirando | pelo y color distintos por personaje |
| `TEMPORADA` cortada | 9 × .62 × 128 = 714 px sobre un lienzo de 512 | `pw: 1024` |
| `AV. DEL FARO` leía "V. DEL FAR" | 1,152 px sobre 1,024 | `pw: 2048` |
| `DESPENSA` perdía letras en los extremos | **no era el lienzo: el rótulo estaba a 2 cm de la fachada** | separarlo a 18 cm |
| `EVENTO` leía "VENT" | 558 px sobre 512 | `pw: 1024` |
| El personaje hundido dentro del sillón | la cadera está a `+0.52` del root, no en el suelo | `y = y_cojín − 0.57` |
| Los números del chocolate invisibles | dos causas: giraba al revés (se veía el reverso) **y** estaban a 5 mm de la tapa | girar `+1.18` y subirlos a 10.5 cm |
| Una escena encuadrando pared vacía | seguía apuntando a donde estaba el celular **antes** de mover el sillón | reencuadrar sobre el personaje |
| Aviones invisibles | los puse en `z −24`, detrás del plano de cielo en `z −12.6` | `z −11.9` |
| Media escena de puro techo | `ancho` de 11.2 → `d ≈ 38` → `yc ≈ 8` | apretar a `ancho 8.2–9.8` |
| Pantallas que aparecen de la nada | `visible = k > .01` | `visible = true` + `emissiveIntensity` mínima |
| Título encima del texto de un pizarrón | los pizarrones colgaban a `y 5.4`, dentro de la franja del rótulo | bajarlos a `y 4.25` |
| Placa "…tarjet" cortada y duplicando el chip 2D | un rótulo 3D repetía el rótulo 2D | borrar el 3D |
| Letras gigantes `CAF` cruzando el título | el rótulo del local (4.4 de ancho) entraba en un plano de 2.9 | mover la acción al hueco entre locales |
| Un poste atravesando al personaje | el poste estaba en `x 2.9` y el plano nuevo iba de 2.6 a 5.5 | mover el poste, no la cámara |
| Premios encimados con la cara y con el celular | la pila salía a `+.66` del celular, que mide .75 de ancho | separarla a `+.88` |
| `TEMPORADA DE REGALOS` cortado por el borde | el letrero no cabía en **ninguno** de sus dos encuadres | borrarlo: la pirámide de regalos lo dice sola |
| Toda la gente caminando hacia el mismo lado | un solo sentido cableado en el bucle | uno al revés con `rotation.y` invertida |

---

## Lo que se repite de piezas anteriores (y por eso está arriba del todo)

- **Texto cortado en `label3d`** — van cinco veces. La cuenta está en `maqueta-3d.md` §4.
- **Objetos que se traspasan** — van seis. Las desigualdades están en `maqueta-3d.md` §1.
- **Un hijo posicionado en coordenadas de mundo** dentro de un grupo: desaparece sin dar error.
- **Un grupo escalado no mide lo que crees:** el factor es `objetivo / altura_construida`.
- **Un efecto de sonido en segundos en vez de fracción (0..1):** suena dos escenas más adelante.
- **`pace3d.py` deja `audio/NO_VOICE`** y el render sale mudo.
- **Un `build/whisper.json` viejo** alinea el video contra otra voz.

---

## Cómo se usa esto

Antes de construir una maqueta, lee la tabla entera. Son dos minutos y evita media jornada de correcciones.
Al terminar la hoja de QA, vuelve a leer **solo la primera columna**: es una lista de qué buscar.

## Publicaciones — 11 dic 2026 (Grab)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| Columnas de la tabla encimadas | La tabla no existía; se dibujó sin anchos fijos por columna | Tipo `tabla` en `engine/post.html`: 3 columnas con tope de ancho y cada celda se encoge hasta caber |
| La última fila de la tabla cortada abajo | El alto de fila se calculó con `870` en vez de `870 − y` | `H = ((s.note ? 866 : 924) − y) / filas` |
| Viñetas de `dato` desbordadas | Tamaño fijo de 40 px: cualquier texto largo se salía | Se premide y se encoge hasta 28 px para caber antes del pie |
| Título y bajada de `portada` fuera de la lámina | Tamaño fijo de 84/42 px | Se encogen juntos hasta el tope (700 px con personaje, 880 sin él) |
| Eje de la gráfica con `$5 $4 $4 $3` | Redondeaba a enteros, y con precios chicos repite valores | `axis_dec`: 2 decimales cuando el rango es menor a 20 |
| La nota de la gráfica se salía por la derecha | Era un `T()` de una línea, sin `wrap` | Se parte en renglones, anclada abajo |
| El pie de fuentes se metía debajo del personaje | Ancho fijo de 940 px con el recorte 3D encima | El ancho del pie se reduce con `host_size` cuando hay personaje |

## Historia TARJETA — tercera vuelta (JP, 11 dic 2026)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| "El primero…" sin saber el primero de qué | No había puente entre el mundo 1 y el 2: se pasaba de "cero intereses" a "El primero" | La escena 2 crece a 10 s y cierra anunciando "estos son los tres beneficios que estás perdiendo" |
| El "cero intereses" no se veía | Chip verde con borde, del mismo tamaño que una nota al pie | `chip(..., { s: 58, relleno: true })` en ROJO: píldora sólida, letra blanca |
| El pizarrón del ciclo, tapado y cortado | Estaba en x 6.3 (se salía del cuadro) y en crema sobre crema | A x 4.20, fondo azul oscuro y texto blanco; el plano abre a cx 2.3 para dejar pared |
| `tiempo · puntos · beneficios` en minúscula y las tres desde el inicio | La etiqueta se dibujaba siempre, llena o no | Mayúscula inicial y `if (etiquetas[i] && on)`: la palabra llega con su mundo |
| Los cuadros de chocolate se evaporaban | Volaban y `visible = false` | Se desprenden, suben a la boca y se encogen; el hueco sobre el papel ES el mordisco |
| El personaje hundido / mezclado en el sofá | `yCojin − .57` y z −3.12: la cadera quedaba 5 cm dentro del cojín y las piernas en él | `yCojin − .55` y z −2.92: muslos sobre el cojín, piernas colgando del filo |
| La taza traspasada por el celular, y luego por el chocolate | Moverla a la izquierda la metió dentro de la barra de chocolate | A x 1.00 (frente derecho de la mesa) y apagada en el plano cerrado de Cetes |
| El personaje corriendo entre los tres locales | 17.8 unidades en 8 s = 5.6 u/s | Un local por trozo de frase: camina a la puerta, entra y sale con la compra. El salto cae en el corte |
| La bolsa parecía una caja | Era un `rbox` liso | Asa de medio toro + fruta asomando; y la manguera pasó a ser un bidón que sí se puede cargar |
| El personaje traspasando la sombrilla y a los transeúntes | La sombrilla en el carril de paso y la gente a 1 m en z | Sombrilla fuera del cuadro (x 15.5) y los extras parqueados fuera del encuadre |
| El rótulo del evento no se entendía | Una placa que solo decía EVENTO | Un boleto con troquel, código de barras, ciudad, fila y asiento, y cada renglón achicado hasta caber antes del talón |
| Las "pirámides" de la pantalla de EVENTOS | Un escenario abstracto con triángulos | Tres filas que se leen: CONCIERTO 2x1 · TEATRO −25% · FESTIVAL PREVENTA |
| El avión parecía volar dentro de la sala VIP | A y 9.2, por encima del ventanal (0..7.8) | Bajan a 4.4 + i·1.1: siempre dentro del vidrio |
| Una tira negra temblando en el mostrador | `banda.position.x = -.9 + ((t*.3) % .4)`: saltaba 40 cm y volvía | Quieta |
| Alguien cruzaba por delante en el cierre | Los extras caminan en z 6.55/7.35, entre cámara y personaje | Se parquean fuera del cuadro en las escenas 11 y 12 |
| La tarjeta tapaba la palomita | Mano a y 1.95; la palomita, a 2.30, empezaba abajo de la tarjeta | `w.mano.position.y -= .40` solo en el cierre |
| El mar mareaba y el bote no lo seguía | Olas a `t*.055` con amplitud 3+u·9, y el bote con su propia fase | Olas a `t*.018`, amplitud 1.4+u·3, y el bote con la MISMA fase que la ola |

**Regla que cambia:** la palabra `ilustrativo` ya no se escribe (JP, 11 dic 2026). Una cifra simulada
se marca con su SUPUESTO —"Supone 1% sobre $8,000 al mes"—, que dice lo mismo y se entiende.
Y **toda frase en pantalla empieza con mayúscula**, chips y data labels incluidos.

## Historia TARJETA — cuarta vuelta (JP, 11 dic 2026)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| Pagaba sin ver la terminal | `rotation.y = -.5` es de cara a cámara y de espaldas al aparato | Gira a `.30 → .76` mientras mete la tarjeta: el cuerpo acompaña a la mano |
| La tarjeta se encajaba de lado | Bajaba con el giro de la MANO (0) mientras la terminal está girada −.35, y tumbada −.62 | La mano toma el giro de la terminal y la tarjeta se endereza a −.08: entra de canto y alineada |
| Al "0%" le faltaba un circulito | `label3d('0%', …, font 420px, pw 512)`: la glifa no cabía en el lienzo y el % se cortaba al pintarlo | 300px en un lienzo de 1024, y placa crema con tinta ROJO en vez de verde sobre tienda oscura |
| "Pagar el total cada mes" no se notaba | Crema sobre crema, y detrás del personaje | Azul oscuro con blanco, mayúscula inicial, y movido a x 3.55 (lado libre del mostrador) |
| Dos rótulos repitiendo lo que ya estaba en 3D | Se añadieron chips de "0% de intereses" y "Estos son los tres que pierdes" sobre una escena que ya los decía | Fuera los dos: lo que está en la maqueta no se repite arriba |
| El pizarrón del ciclo montado en el ventanal | El muro derecho empezaba en x 3.6 y el ventanal acababa en 2.4: entre los dos había un hueco de 1.2 y el pizarrón caía justo ahí | El muro arranca en 2.6 (pega al ventanal) y el pizarrón se centra en 4.90: pared a los dos lados |
| La barra de chocolate acostada hasta la mitad de la escena | `choMira` se animaba de 0 a 1 entre el 66% y el 94% | `choMira(1)` desde el primer cuadro |
| La taza desaparecida en la escena de Cetes | Se apagó porque tapaba el celular | Vuelve, pero al fondo derecho de la mesa (x 1.10, z −2.30): se ve y no toca el celular |
| Corría entre los tres locales | 2.2 unidades de acercamiento por local en 1.6 s | 1.1 en el primero (sigue donde lo dejó la escena 6) y 1.6 en los otros, y el paso baja de 5.2 a 4.2 |
| Entraba al local a medias | `pz` llegaba a −2.2 y la fachada empieza en −1.85 | `pz` a −3.2 y se apaga con `dentro > .88`: entra entero |
| Atravesaba un tubo en la gasolinera | Una columna del techo de la bomba caía en (0, −1.8), que es la línea de entrada | Fuera techo y columnas, y la bomba a x 2.5 |
| Título y subtítulo perdidos sobre fondo claro | El velo del encabezado estaba al .80 y la calle y el aeropuerto son casi blancos | .94 en la calle y .96 en la sala, y el velo llega a 1000 px |

## Historia TARJETA — el gancho (JP, 11 dic 2026)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| Los primeros 12 s no enganchaban | El gancho describía un trámite ("así pagas casi siempre") y luego gastaba 10 s enseñando a usar la tarjeta: 17 s antes de decir qué se pierde | Dos frases y arranca: "Si tú eres de los que pagan todo con débito, deja de hacerlo" → "Estos son los tres beneficios que estás perdiendo y ni siquiera te estás dando cuenta". La promesa llega en el segundo 5 |
| La escena de "paga el total cada mes · cero intereses" | Explicaba el cómo en el lugar del qué, y costó tres vueltas de correcciones | Se quitó entera, con su sello y su 0% |
| La tarjeta asomaba por debajo de la terminal | La metía hasta y 1.21 y el cuerpo de la terminal acaba antes | Hasta 1.34: entra y no sale por abajo |
| Una tarjeta flotando sola junto a la terminal | Al girarse a cámara, la mano deja de estar donde queda la tarjeta | Se apaga en cuanto la guarda |
| Un extra cruzando por delante en el gancho | Los que pasan caminan en z 6.5, entre cámara y personaje | Se parquean fuera del cuadro, igual que en el cierre |
| El amarillo del título perdido sobre fondo claro | Un solo acento (ORO) para doce escenas, la mitad con cielo o pared clara | Acento por mundo: azul fuerte en la casa, rojo vivo en la calle y en el aeropuerto |
| "AV. DEL FARO" partida por el poste | Placa y poste en el mismo z (2.9) | La placa pasa a 3.06, por delante |
| El fondo negro detrás de cada pantalla de la tienda | Marco hundido contra el muro: se leía como una mancha, no como un monitor | Marco y lienzo .34 hacia adelante: quedan montados sobre el muro |

**El personaje viaja de blanco y con lentes negros en la sala VIP**: es el único mundo donde está de viaje
y la ropa lo dice sin una sola palabra.

## Historia TARJETA — últimos remates (JP, 11 dic 2026)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| "Sale completo de tu cuenta" en el gancho | Era el rótulo de la narración vieja; la frase ya no se dice | Fuera: un rótulo sin voz detrás es ruido |
| "Con débito" en rojo sobre la pantalla amarilla | Un acento por mundo no basta cuando el fondo cambia dentro del mismo mundo | Azul claro en esa línea |
| La tache y la tarjeta desaparecían a media frase | La escena 2 heredaba el estado de la 1 y lo apagaba en pantalla | En la escena 2 no existen: lo que se fue, se fue en el corte |
| Una caja cruzando sola el cuadro | `w.bolsa` es un objeto suelto que mueve `mueve`: al parquear solo a la persona, la bolsa seguía su camino | `w.despeja()` saca a la gente Y lo que llevan, en un solo sitio |
| El azul claro de los títulos de la casa | Un azul de fondo oscuro puesto sobre cielo y mar claros | `AZUL_MAR` #1D3C6E: marino, casi negro, que es lo que pedía el fondo |
| Un sonido de hoja rompiéndose cerca del final | El sfx `whoosh` del aviso | Fuera |
| El corte 1→2 se sentía lento | `--aire` metía los mismos 0.7 s en los once cortes | `voz3d.py --corte N=S` da aire distinto a un corte: 0.2 s en el primero |
| La liga del plazo no se notaba | Tendida sobre la mesa, de canto a cámara y de 2 cm de alto | La sostiene con las manos a la altura del pecho y la ABRE con los brazos: el estirón es la imagen |

## Sexta vuelta · el acento en oro y la tarjeta de crédito (11 dic 2026)

| Lo que se vio | La causa real | La cura |
|---|---|---|
| Cada escena parecía de otro video: azul marino en la casa, rojo vivo en la calle, azul claro en el gancho | Resolvimos "el título se pierde con el fondo claro" cambiando de COLOR por mundo, cuando el problema era de CONTRASTE | `txt()` de `engine3d/lib.js` acepta `o.borde`: dibuja un `strokeText` con `lineJoin: 'round'` antes del relleno. El acento vuelve a ser siempre `ORO` y se despega con contorno `#0E1116`. Los 12 llamados de `head()` pasan a `ORO` y las constantes por mundo se borran |
| El gancho decía "deja de usar tu débito" y nunca decía con qué sí | La historia se escribió por lo que se PIERDE y nunca nombró la alternativa. Un gancho que solo quita, no mueve a nada | Una frase al arrancar la escena 2: "Empieza a usar tu tarjeta de crédito". La escena 1 no se tocó |
| — | — | La tarjeta de crédito ya existía (`w.tCre`, mismo molde que la de débito): solo cambió a oro `#C9A227` y se enciende en la escena 2 con `L.back`, **sin apagarse nunca** hasta el corte. Un objeto que nace a media escena se queda hasta el final; el que se desvanece se lee como error de render |
| La tarjeta apareció pegada a la terminal, no en la mano | `w.mano` es un grupo con posición propia: no cuelga del brazo del actor. Hay que colocarlo a ojo y verificarlo en un cuadro | Tres cuadros sueltos (6.6 · 9.5 · 12.2) hasta dejarla en `(1.24, 1.44, 3.92)` a escala 1.25: sujeta por el puño, por delante de la terminal y por debajo de la cara |

**Y una de método:** `scripts/voz3d.py` **no es idempotente**. Corre sobre el audio ya padeado, así que
dos pasadas acumulan el aire y tiran palabras fuera de su hueco ("28 palabras quedaron sin audio").
Si hay que repetirlo: `rm -f build/timing.js build/whisper.json` → `process_voice.py` → `voz3d.py` UNA vez.

## Séptima vuelta · la tarjeta, la liga y los Cetes (11 dic 2026)

| Lo que se vio | La causa real | La cura |
|---|---|---|
| La tarjeta de crédito se le encajaba en el pecho | Escala 1.25 y `z` 3.92: quedaba DENTRO del volumen del torso, no delante | Escala .92 en `z` 4.26 y `x` 1.30. Vive por delante del cuerpo y lo único que la cruza es el puño que la sujeta, que asoma por su borde derecho |
| La liga cruzaba la pantalla entera en la escena de los bonos | La escena 5 llamaba `w.plazo(1)`, que la estira a **6 unidades** sobre la mesa. `estiraLiga` y `plazo` son dos funciones distintas para el mismo objeto y la escena usaba la vieja | La escena 5 llama `w.estiraLiga(1, 1.80)`: una vez estirada en la escena 4, la liga se queda en sus manos y no vuelve a moverse. El máximo del estirón baja de 1.45 a 1.05 |
| La liga le cruzaba el cuello | Sentado, las manos bajan; la altura 2.16 estaba calculada para la pose de pie de la escena 4 | `estiraLiga` acepta un segundo argumento `alto`. Sentado va a 1.80 |
| "Cetes" no dice nada fuera de México | El público es de toda Latinoamérica y el rótulo daba por sabido un nombre local | En pantalla y en la voz se dice **bonos del gobierno**; el celular rotula "BONOS DEL GOBIERNO / (CETES) · 28 DÍAS" y un data label aclara "En México, Certificados de la Tesorería (Cetes)". La fuente de Banxico se queda como estaba |
| El gancho saltaba de "empieza a usar una tarjeta de crédito" a "tres beneficios" sin costura | Dos frases seguidas sin nexo: la segunda no decía de qué se está perdiendo | "...que te estás perdiendo **por no usarla**". Se eligió el pronombre sobre "por no usar una" porque la frase anterior ya dice "una" y repetirlo se traba al oído |

**Octava vuelta (11 dic 2026):** la voz decía "al seis punto dos" y la frase quedaba colgada. Un
porcentaje hablado lleva **"por ciento" escrito en `narration.txt`**: el motor de voz lee el guion tal
cual y no interpreta el signo. En pantalla el `%` sigue siendo signo; en la voz, palabras.
Y una de costo: **el guion de voz se cobra por tramos de 1.000 caracteres.** Con 1.009 se pagaba el
doble; mandar el guion con saltos de línea sencillos en vez de párrafos separados lo dejó en 998 sin
tocar una sola palabra, porque el aire entre escenas lo pone `voz3d.py` después, no el motor de voz.

---

## Largo del 13 dic · ocho reglas incumplidas en una sola pieza (11 dic 2026)

JP revisó la maqueta y pidió que repasara el reglamento antes de seguir: *"estás haciendo muchas cosas que
ya habíamos platicado que no se debían de hacer y estás haciendo otras que no sé por qué las estás
haciendo."* Tenía razón ocho veces. **La causa común de las tres graves es la misma: construí primero y
leí el reglamento después.** El mapa (`CLAUDE.md`) tiene una tabla de ruteo que dice exactamente qué
archivo abrir antes de cada trabajo, y no la abrí.

| # | Defecto | Causa real | Regla que lo prohibía |
|---|---|---|---|
| 1 | El `guion.md` no estaba en la plantilla de rodaje: era una tabla de tres columnas | Inventé un formato en vez de abrir la plantilla | `plan/guion-de-rodaje.md`, obligatoria desde el 27 nov |
| 2 | Llevaba la presentación "Bienvenido a Costa Studio Finance, de Jota Pe Armendáriz" | La tomé del párrafo de voz de IA de la skill, que **todavía la manda usar** | `/largo`: *"NADA de presentación al inicio… se quitó para siempre"* (28 nov) |
| 3 | **Cero imágenes reales en 59 escenas** | Nunca abrí la sección de imágenes de la skill | `/largo`: obligatorio 10–20, una `photo` cada 1–2 min |
| 4 | Faltaba la escena `personal` con pregunta a la audiencia | Idem | `/largo`, estructura |
| 5 | El cierre no llevaba CTA al siguiente video | Idem | `anatomia-formatos.md` § LARGO, "el cierre" |
| 6 | No existía `youtube.md` ni se corrió `guion_lectura.py` | Entregué antes de terminar los entregables | `/largo` §4 |
| 7 | Ningún SFX escrito | Idem | `anatomia-formatos.md` L5 |
| 8 | **No corrí `keyword_research`** y puse el título por intuición | Pedí permiso para algo que la regla ya manda | `/largo`: *"el tema y el título se eligen con keyword_research, no por intuición"* |

**Lo que costó el #8 y por qué vale la pena acordarse:** el título que había puesto por intuición,
*"Cómo elegir tu tarjeta de crédito"*, tiene **volumen 0** — menos de 750 búsquedas al mes. La frase buena
era *"cómo usar tarjeta de crédito"*: **33,580 búsquedas al mes, competencia 34 y +64.3%** de crecimiento.
Cinco créditos de `keyword_research` cambiaron el título del video. **Correrlo no es opcional y no se
pregunta: es parte de elegir el tema.**

**⚠️ Contradicción dentro de la propia skill `/largo`, pendiente de arreglar:** la línea 117 prohíbe la
presentación "para siempre" y la línea 207, en el párrafo de voz de IA, manda decir *"Bienvenido a Costa
Studio Finance, de Jota Pe Armendáriz"*. Yo seguí la 207. **Hay que borrar esa frase de la 207** o volverá
a pasar. Lo mismo con la línea 194, que todavía pide verificar una duración de 9.5–12.5 min cuando el
formato son 6–7 desde el 13 nov.

### Y tres defectos visuales de la misma maqueta, encontrados en las hojas de QA

| Defecto | Causa |
|---|---|
| El anfitrión tapaba la leyenda de la dona del 57.9% y el último escalón de la cascada (el `$796 a favor`) | Lo puse en `br` sin mirar dónde terminaba el contenido. La skill lo dice: en `bignum`, `line`, `bars` y `table` el dato llega a la derecha |
| "Beneficios" ×3 y "Intermedio"/"Completo" salían cortados y encimados en `compare` de tres columnas | A tres columnas, un `value` no admite más de ~6 caracteres a ese tamaño. No es un bug: es la regla L3.4, el texto que no cabe se recorta en silencio |
| `render_host.js` reusó recortes 3D de una versión anterior del storyboard | Indexa por posición de escena y no detecta que cambiaron. **Hay que borrar `build/host` antes de volver a generarlo** si se movieron escenas |

### Y un error de dato, que es el más grave de todos

La escena de la "trampa de sin anualidad" **decía en la voz "un CAT de cuarenta" mientras la pantalla
enseñaba la Oro BBVA con 66.8%**. El cuarenta era de la Win de Banregio, de la tabla anterior. Nadie lo
habría notado al oírlo, y habría quedado un número falso en un video sobre verificar números. Lo cacé al
escribir la casilla **DATOS DE ESTA ESCENA** de la plantilla de rodaje, que obliga a poner la fuente de
cada cifra al lado de la frase que la dice. **Esa casilla es la que lo encontró: ésa es la razón de ser
de la plantilla.**

### 13 dic 2026 · el quality check mecánico (`engine3d/qc3d.js`)
JP pidió "un plan de acción para hacer un quality check de absolutamente todo". Once de sus reglas ya se
miden solas. Corrido contra la maqueta v1 del largo encontró **293 errores y 200 avisos**, y cada montón
coincide con algo que JP había visto a ojo: 119 de contraste ("las letras negras no se ven"), 62 de texto
fuera del pizarrón ("las palabras Tarjeta, Anualidad y CAT se salen"), 60 de un número partido entre dos
fondos, 29 de personaje flotando, 17 de fondo congelado ("la escena del mar es estática"), 3 de fondo negro.

Tres lecciones del propio instrumento, que valen para cualquier medición futura:
1. **Medir dentro del navegador, no a través de él.** La primera versión devolvía los 8.3 millones de
   píxeles del cuadro por el puente de Playwright: 88 cuadros así no terminaban en media hora. Calculando
   la luminancia dentro de la página y devolviendo una rejilla a paso 8, la corrida entera tarda 5 minutos.
2. **El contraste se mide ANTES de pintar la letra.** Medirlo después lee el propio trazo del glifo y da
   un número falso. `lib.js` ahora guarda la luminancia del fondo justo antes del `fillText`.
3. **Un umbral se calibra contra una pieza aprobada, no se elige a ojo.** "Pies flotando" daba 29 falsos
   positivos con 0.35 porque el modelo del actor deja su caja medio metro sobre el piso en TODOS los
   mundos, incluidos los del short que JP aprobó. Con 0.90 quedan solo las dos flotaciones reales.

### 14 dic 2026 · el largo de tarjetas, segunda vuelta (los diez pasos del plan v4)
Trece defectos nuevos. Lo que los une: **casi ninguno se veía en el código y todos se veían en un cuadro
suelto**, que cuesta 20 segundos y cero créditos. Las causas reales, que es lo que sirve para la próxima:

| Lo que se veía | La causa de verdad |
|---|---|
| El ponente flotaba sobre la tarima | `enClase` lo plantaba en `zTarima + 3.4`, y la tarima acaba en `zTarima + 3.0` |
| Una sombra en forma de guitarra tras el ponente | la **pared lateral** del aula (20 de alto) con la luz principal a 18 |
| «El pizarrón no parece pizarrón» | el texto iba en Unbounded 800, tipo de cartel. Es **Patrick Hand** (OFL), y solo dentro del pizarrón |
| Una orla sucia alrededor de la tiza | una copia desenfocada que yo mismo pintaba: `filter: blur()` **no existe** en este canvas, así que quedaba un calco sólido desplazado 1 px |
| Los aviones de la sala VIP no aparecían | estaban en z −16.5, **detrás** del lienzo del cielo, que está en z −12.6 |
| Las manos del público flotaban sueltas | `armL/armR: [.05, .10, 1.45]`; con `[.46, .03, 1.18]` descansan en las piernas |
| El ladrón del mundo partido se salía del cuadro | `vive()` **reescribía su `position.x` cada cuadro**: moverlo en la construcción no servía de nada |
| El ladrón y su víctima, de espaldas | el actor mira a **+Z local**: `rotation.y = -PI/2` lo pone mirando a −X, no a +X |
| La mitad de noche, negra sobre negro | la **viñeta** (`w.vig = .22`) apagaba justo la esquina donde estaba la ciudad. En una toma partida va a .07 |
| Los signos de duda salían diminutos | `label3d` pinta **siempre** sobre un canvas de 1024 px de ancho: el `font` va en píxeles de ESE canvas, no del mundo |
| …y torcidos en diagonal | `vive()` corre **antes** que la cámara, así que un `lookAt` usa la cámara de la escena anterior |
| …y grises, sin signo | `label3d` marca `receiveShadow`: entre las cabezas la burbuja quedaba en sombra |
| «Flota 1.19» en una sola escena del aula | el **canto redondeado** de `rbox` no devolvía el rayo del QC; el rayo seguía hasta el piso y daba justo la altura de la tarima |

**La lección que vale más que las trece:** cuando el QC marca un número que coincide *exactamente* con una
medida del mundo (1.19 ≈ la tarima de 1.2), no es ruido: es que el rayo atravesó esa pieza. Una caja
redondeada necesita su **tablero plano** en la cara que se pisa.

**Y la segunda:** el orden dentro de un cuadro es `update` → `overlay` → `chrome`. Todo lo que dependa de
dónde está la cámara tiene que calcularse en `update` **después** de colocarla, nunca en `vive()`.

---

## 14 dic 2026 · el largo de tarjetas, tercera vuelta (el QC en cero de verdad)

Lo que destapó esta vuelta fue un error de método mío: **`qc3d.js` imprime todos los ERROR al final**,
no escena por escena. Estuve leyendo el archivo a medio escribir y dando por bueno un «0 errores» que
sólo era «todavía no ha impreso nada». El QC daba **21**.

| Qué salía mal | La causa real |
|---|---|
| «Seguros de viaje» y «Descuentos» se enciman al 100% | `chip` y `balanza` pintaban su texto dentro de un `C.translate(...)`: `L.txt` registra las coordenadas **crudas**, así que los tres chips de una lista quedaban en el mismo punto |
| …y con 1.9:1 de contraste contra un fondo que no era el suyo | el muestreo de luminancia también usa esas coordenadas crudas: medía el cielo de la esquina del cuadro, no la cápsula |
| Musgo sobre arena, 2.1:1 · mostaza sobre arena, 1.9:1 | medido bien, el color de marca sobre la placa clara **no se lee**. Las letras van en negro y el color se queda en el aro |
| Terracota de gis sobre el verde, 2.3:1 | el pizarrón no es negro: es verde medio. El gis de color necesita **delineado negro**, que es lo que JP pidió desde el principio |
| Diez «repite el plano de la escena anterior» | tienda, sala, mercado y cajero tenían el encuadre **literalmente idéntico** copiado entre escenas seguidas |
| Mancha apagada del 4.4% en plano cerrado | el marco del pizarrón era `#2E2A24`, casi negro. Un marco de aula es de **madera** |
| «El tercio superior es casi negro (33)» | al recentrar el plano sobre el pizarrón, el verde llenaba el tercio de arriba de borde a borde. Hay que dejar ver el canto y un palmo de pared |
| El nombre de la columna invadía la gráfica | iba a `yBase + 42`, en **píxeles fijos**: con el pizarrón visto de lejos la banda mide menos y esos 42 px se salen |

**Y el defecto que el QC no vio y un cuadro suelto sí:** siete escenas del aula dibujaban su gráfica
—calendario, columnas, dona, balanza— **en un pizarrón que estaba fuera de cuadro o a espaldas de la
cámara**. Son 65 s de video, el 17% de la pieza, sin un solo rótulo en pantalla. `zona()` miraba si el
mundo *tenía* pizarrón, no si el plano lo *enfocaba*.

**Las tres lecciones:**

1. **Un rótulo nunca se pinta dentro de una transformación del canvas.** El QC mide donde tú dices que
   escribes, no donde el canvas acaba pintando. Si hay `translate`, `scale` o `rotate`, se guardan las
   posiciones y se escribe fuera, en coordenadas absolutas. Si no, el QC te aprueba texto ilegible y te
   inventa encimados que no existen.
2. **El QC es un suelo, no un techo.** Da cero con escenas enteras vacías. Antes de entregar hay que
   **mirar cuadros sueltos** de cada familia de plano: cuestan 20 s y cero créditos.
3. **Una medida de rótulo en píxeles fijos es una bomba de relojería.** En cuanto cambia la distancia de
   cámara, la banda mide otra cosa y el rótulo se sale. Todo en fracciones de su banda.

## 14 dic 2026 · el defecto que casi cuesta 70 créditos: los archivos de la versión anterior

Al cerrar el largo de tarjetas encontré que **`narration.txt`, `capitulos.txt` y `storyboard.json` seguían
siendo de la v5 del guion**, la que JP rechazó escena por escena con 20 notas. El guion v6 es del 13 dic;
esos tres archivos son del 11. Nadie los regeneró.

| Archivo | Qué tenía | Qué pasa si se usa |
|---|---|---|
| `narration.txt` | Las 7 frases que JP mandó quitar: *"no te estoy diciendo que gastes más"*, *"qué es realmente"*, *"casi nadie"* (×4), *"si la devuelves completa"* | La voz le lee de vuelta lo que pidió borrar |
| `capitulos.txt` | El título de la v5 (*"Cómo elegir tu tarjeta de crédito"*, volumen de búsqueda **0**) y los tiempos de un video de 8:54 | Capítulos que no caen donde cambia el tema |
| `storyboard.json` | 59 escenas en 2D con el `say` de la v5 | **Es el que leen `tts_prep.py`, `process_voice.py` y `no_voice.py`.** 70 créditos de voz sobre el guion rechazado |

**Por qué no se notó.** El render 3D **no lee ninguno de los tres**: lee `story.js`. Así que el animatic salió
correcto y los tres archivos podridos pasaron el QC, la hoja de QA y los cuadros sueltos sin que nada chillara.
El peligro no estaba en lo que se veía, estaba en el paso siguiente.

**Lo que lo habría cazado antes:** al renombrar la carpeta del 13 al 20 corrí un `sed` sobre `storyboard.json`
para cambiarle el slug. Tocar un archivo sin mirar lo que dice es creerle la fecha de modificación.

### Reglas nuevas (22 a 24)

22. **Cuando cambia la versión del guion, se regeneran TODOS sus derivados**, no solo el que se está mirando.
    La lista para un largo en 3D: `narration.txt`, `capitulos.txt`, `storyboard.json`, `youtube.md`.
    La fuente de verdad es **`story.js`**, que es lo que de verdad se renderizó, no el `guion.md`.
23. **Antes de pedir la voz, se comprueba que `storyboard.json` coincide con `story.js`:** mismo número de
    escenas y mismo texto. Son dos tuberías distintas (3D y voz) leyendo dos archivos distintos, y nada las ata.
24. **Un derivado de una versión muerta no se borra: se renombra a `*-vN-banco.*`** y se le deja dentro la nota
    de por qué está ahí. Borrarlo pierde la receta; dejarlo con su nombre bueno hace que alguien lo vuelva a leer.

---

## 14 dic 2026 (tarde) · las 56 notas de JP sobre el animatic, y lo que enseñaron

El animatic del largo de tarjetas se renderizó entero antes de que nadie mirara un cuadro suelto. JP
lo vio y dictó ~56 notas con su segundo exacto. **Cuatro de los defectos más visibles los había
metido yo esa misma mañana**, en líneas escritas para arreglar otra cosa. Ese es el patrón que hay
que romper: un arreglo sin verificar es un defecto nuevo con mejor coartada.

Lo que cada uno enseñó, en un renglón:

### Reglas nuevas (25 a 31)

25. **`rbox` centra el origen de la pieza, no lo pone en la base.** Las ventanas de los 72 edificios
    iban a `y = 3 + fila * 4` como si el origen fuera el suelo del edificio: en una torre de 20
    acababan nueve unidades POR ENCIMA del techo, flotando. JP lo vio dos veces ("los vidrios están
    salidos de los edificios"). Antes de colgar un hijo de una pieza, mirar dónde está su origen.
26. **`label3d` no medía el texto.** El canvas es de `pw` px de ancho (1024 por defecto) midiera lo
    que midiera el plano en metros, y el tamaño de letra se escribía a mano en cada llamada: nueve
    letras a 170 px piden 1100 y ABARROTES se leía "BARROTES". Ya se mide y se reduce solo. **Un
    rótulo 3D con texto variable se comprueba con un cuadro, siempre.**
27. **`rbox` es un `ExtrudeGeometry`: su `geometry.parameters` NO tiene `width` ni `height`.** Para
    reconocer una pieza de un mundo importado y quitarla o moverla hay que **medirla con `Box3`**.
    Un filtro que lea `g.width` sobre un `rbox` no falla: no hace nada, en silencio.
28. **Un plano nuevo se verifica con un cuadro ANTES de meterlo en `PLANO_DE`.** El plano `hombro`
    salía como diez segundos de pizarrón verde vacío, porque el lienzo va de y 4.5 a 11.5 y el
    ponente, de pie en la tarima, de 1.2 a 3.0: no comparten ni un centímetro de altura y ninguna
    cámara mete a los dos. Eso no se ve leyendo las coordenadas; se ve en el cuadro.
29. **Un objeto decorativo nuevo se comprueba contra los CARRILES del mundo.** Las jardineras que
    puse para cerrar la sala VIP cayeron en el paso de los transeúntes y en el cuadro de prueba
    salía uno metido dentro de la maceta: el mismo defecto de traspaso que JP marcó en la tienda.
30. **Un logo oscuro sobre un plástico oscuro no se ve.** El de Amex, azul sobre una tarjeta negra,
    era invisible. Las tarjetas de verdad llevan el logo sobre un recuadro claro; la maqueta también.
31. **Un par de ejemplo tiene que demostrar lo que dice la voz.** Mi primer arreglo de la gráfica de
    "la trampa del sin anualidad" comparaba 217.1% contra 40.2% llamándole "la que sí cobra", y la
    de 40.2% es la Win de Banregio, que **tampoco cobra anualidad**; encima le colgué un chip de
    "$1,150" que no salía de ninguna fuente. El par bueno son dos clásicas del mismo cuadro de
    Banxico: Plata cobra $0 y llega a 217.1%, la Azul de BBVA cobra $748 y se queda en 98.6%.
    **Antes de dibujar una comparación, comprobar que las dos patas estén en `fuentes.md`.**

### Y la de fondo

**Un cuadro suelto cuesta ~40 segundos y cero créditos; el render entero, 72 minutos.** Las notas de
JP de este animatic se habrían cazado casi todas con una docena de cuadros repartidos por el video,
que es media hora de máquina. La hoja de QA (`--qa`) es gratis y da 88 cuadros de golpe: **se mira
ANTES de pedir el render, no después.**

### 14 dic 2026 (noche) · el informe del QC, leído y aplicado

El QC de la tarde cantó 144 errores. Casi ninguno era un defecto nuevo: eran **siete causas** repetidas
decenas de veces, y tres ya estaban resueltas antes de leer el informe (el pasillo que traspasaba al
público, el `clamp` de la sala, y el plano `hombro`). Lo que quedó, con su causa real:

| # | Lo que cantaba el QC | La causa de verdad | Lo que se hizo |
|---|---|---|---|
| 32 | 40 rótulos «se sale 6 px por la izquierda» | `COL = 90` y el margen seguro del 5% de 1920 cae en **96**. Los 6 px eran la resta. | `COL = 102`. Un error repetido 40 veces casi siempre es **una constante**, no 40 defectos. |
| 33 | `$550`, `$2,150`, `$3,000` se salen 12 px por la derecha | el marcador tiene x FIJO en 1860 y escribe en 1836; el margen acaba en 1824. | marcador a 1844. |
| 34 | 22 títulos «partido entre dos fondos» | Es una regla de COMPOSICIÓN escrita para la **cifra grande con placa**. JP acababa de quitar la placa de los títulos, así que pedirles una sola superficie era pedir la placa de vuelta. | la regla se limita a lo que no es título (`tit`), y queda escrito por qué. **Un QC que pide algo imposible se corrige a él, no al video — pero se dice.** |
| 35 | «Pagas repartido.» 2.0:1, «y las comisiones» 2.2:1 | ese mismo día yo había **oscurecido** los acentos (#37411F, #6E2C1F) porque el fondo era la placa arena. Sin placa el fondo es el mundo, que va del mar de noche a una pared encalada. | sin placa, **texto CLARO con contorno NEGRO grueso** (`bw .19`): el relleno lo despega de lo oscuro y el contorno de lo claro. Es la convención del subtítulo de cine. |
| 36 | 22 escenas con saltos de 25 a 43 m | **todos** los figurantes iban con `x = inicio + ((t * v) % largo)`, que al cerrar el ciclo teletransporta. Es la nota de JP «de la nada aparecen los personajes del fondo». | `L.vaiven()` en lib.js: van, frenan, giran parados y vuelven. Y el **paso sale de la distancia, no del reloj**, así nunca patina. |
| 37 | el protagonista «salta» 5–8 m en la montaña rusa | **falso positivo**: va montado en un carrito y eso es ir rápido, no teletransportarse. | el QC compara cada paso con la **mediana de los pasos de esa misma pieza**: rápido y sostenido = montado en algo; brinco suelto = cambio de sitio. |
| 38 | la lata «se mueve sin nadie mirándola» en 4 escenas | rodaba 12 s y la cajera solo la miraba 4.3. Ampliar la mirada a 12 s habría sido peor. | la lata **está quieta hasta que alguien la roza** (c<5) y ella voltea cuatro décimas antes. Primero la causa, luego el efecto. |
| 39 | el ladrón del cajero «patina» | `walk: t * 1.6` le daba una zancada por segundo mientras avanzaba medio metro. Es literal la nota de JP: «nada más está dando pasos sin moverse». | `walk` proporcional a la distancia: medio metro = medio paso. |

**La de fondo, que vale para todo:** antes de arreglar 40 cosas, hay que mirar si son 40 o si son una.
Y antes de arreglar un error del QC, hay que comprobar si el error es del video o **de la regla**: dos de
los siete grupos de hoy eran reglas mal puestas, y «arreglar» el video para callarlas lo habría empeorado.

### 14 dic 2026 (noche, segunda vuelta) · tres lecciones de mirar cuadros

**40.** *La hoja de QA toma el primer cuadro de cada escena a ~1.4 s, que es PLENA ENTRADA.* Dos veces
seguidas di por defecto lo que era el fundido: el kicker «FECHA DE CORTE» a alfa 0.44 y la escena `doce`
sin titular porque el título entraba. **Antes de llamar defecto a algo que se ve pálido o ausente en la
hoja, hay que renderizar un cuadro a MITAD de esa escena.** La hoja dice qué mirar; no dice qué está mal.

**41.** *Un contorno grueso sobre letra pequeña no la despega: la borra.* Pasé kicker (28 px), subtítulo
y título a la familia clara con contorno negro de .22, y el titular de 62 px quedó perfecto mientras el
kicker quedó en una mancha gris sobre el cielo. **La regla es de TAMAÑO, no de capa:** de 48 px arriba,
claro con contorno negro grueso; por debajo, tinta oscura con contorno claro, que es como estaba.

**42.** *Un figurante lejano se dibuja por su silueta, no por su detalle.* Los pájaros eran alas de 62 cm
en gris casi negro a 22 m: dos palos formando una V dura, que en el cuadro leían como garabatos de plumón.
Pequeños, grises de silueta, con cuerpo y a 44 m, leen como pájaros. **Lo que está lejos se hace más
suave y más chico, no más detallado.**

### 15 dic 2026 · cerrar el QC: de 144 a 2

**43.** *Si un arreglo no surte efecto, puede que estés corrigiendo el sitio equivocado.* Separé los
carriles de los transeúntes en el mundo heredado y el QC siguió cantando igual: el largo **envuelve**
esa función y le reescribe las z después. Cuando un cambio correcto no cambia nada, hay que buscar quién
lo pisa, no cambiarlo más fuerte.

**44.** *Un actor caminando no mide 40 cm de fondo, mide 85.* El brazo oscila con la zancada y adelanta
la mano unos 22 cm a cada lado. Los carriles de gente que camina se separan **1.3 m como mínimo**;
con 90 cm las cajas van rozándose y se cruzan en algún instante.

**45.** *Un columpio oscila perpendicular a su viga.* Los dos del parque colgaban de una viga en z y se
balanceaban con `rotation.x`, o sea a lo largo de la viga, el uno contra el otro. Antes de animar algo
que cuelga, mirar en qué eje está colgado.

**46.** *Las coordenadas del informe son lo que permite encontrar la pieza.* Mientras el QC decía solo
la x, dos figurantes sin nombre eran imposibles de identificar y estuve a punto de darlos por perdidos.
Con la z en el mensaje, el carril se reconoce de un vistazo y se llega a la línea que lo coloca.
**Un error del QC que no se puede rastrear hasta una línea de código no sirve de nada.**

**47.** *Antes de arreglar un error del QC, comprobar si el error es del video o DE LA REGLA.* De los
siete grupos de este ciclo, **tres eran reglas mal puestas**: la caja medida sin la matriz del canvas
(«26.5 millones se sale 395 px», que era clavada su media anchura), el umbral de fase que no escalaba
con el muestreo, y la regla de «un solo fondo» aplicada a títulos que JP había dejado sin placa.
Arreglar el video para callarlas lo habría empeorado. Y arreglar la primera destapó un defecto real
que estaba escondido debajo: el pie de la cifra caía encima del protagonista.

---

# Diciembre 2026 — los defectos del motor 2D

> Todos verificados **sobre los cuadros del MP4**, no sobre `qa.jpg`: varios de ellos no se veían
> en la hoja de QA.

## Cada palabra y cada número necesitan su espacio medido (JP, 11 dic 2026)

*"Hay muchos números y muchas palabras que se transponen con otras. Cada palabra o cada número o
cada objeto debe tener su espacio y estar muy bien medido."*

La regla de la maquetación ya decía que nada se encima, y aun así el short del 11 dic salió con esto
—todo verificado sobre los cuadros del MP4, no sobre el storyboard—:
- **El contador de `metric` se dibuja DETRÁS del subtítulo.** El "900%" gigante en gris claro quedó
  tapado por el párrafo y en pantalla se lee **"0%"**. Un número grande y un bloque de texto no
  pueden compartir la misma banda vertical.
- **Una píldora de subtítulo fantasma** quedó medio borrada encima del medidor de bandas, que no
  llegó a verse.
- **La columna de "dos tercios" se quedó sin su 200%.** El valor solo se escribe cuando la columna
  llega arriba (`k > .9`) y la escena cortaba antes: dos columnas rotuladas y una muda. Es el mismo
  defecto que las escenas cortas, visto desde la gráfica.
- **Las etiquetas del eje X salieron en tres tamaños distintos** y apretadas, pese a la regla de que
  un nombre se mide contra el más largo de la lámina.
- **`Cae un tercio, sube 50%`** partió en dos líneas dejando el "50%" solo, en otra tipografía y otro
  color: se lee como dos frases.
- **El outro amontona cinco bloques**: la pregunta, el handle, la firma, la ficha de datos, el aviso
  legal y el crédito de foto, con JP en 3D encima.
**La regla operativa: una lámina lleva UN protagonista.** Si hay un número grande, el texto se aparta
de su banda; si hay gráfica, el rótulo vive arriba y no la invade; el crédito de foto, el aviso legal
y la firma no comparten esquina con nada. Y se comprueba **en los cuadros del MP4**, uno por escena,
no en `qa.jpg`.
## El mínimo de 1600 px es de NITIDEZ, no una aduana de descarga (11 dic 2026)

JP preguntó por qué un short llevaba una sola foto repetida cuando los anteriores llevaban
varias. Fui a verlos: **las fotos de Black Friday, Cuervo, TTWO y los dos largos miden 960 y
1024 px**, de stocksnap y rawpixel. Yo había convertido la regla de los ≥1600 px en una
condición para *bajar* una foto, y con ese filtro rechacé todos los resultados — incluidas
las fotos exactas que el canal ya usaba. **Ningún video anterior habría pasado ese filtro.**
- La regla de JP (11 nov 2026) habla de **nitidez y encuadre limpio**: sujeto solo, sin ruido
  de fondo, nada de fotos de calle cargadas. No es un umbral de descarga.
- Una foto de 960 px llena un lienzo de 1080 de ancho. Para duotono y fondo, sobra.
- **La vía que funciona desde este contenedor:**
  `https://api.openverse.org/v1/images/<id>/thumb/?full_size=true` → 960 px, sin 403 ni 429.
  El CDN de stocksnap responde 403 sin Referer, rawpixel entrega 1024, y Wikimedia da 429.
- Es la lección del 6 dic otra vez: **di por imposible algo que solo estaba mal filtrado por mí.**
  Antes de decirle a JP que algo no se puede, mira si los videos anteriores ya lo hacían.
## No hay fotografía de PERSONAS con licencia libre (11 dic 2026)
JP pidió "fotos de gente desesperada". Seis búsquedas en Openverse con licencia comercial
devolvieron **un solo resultado, irrelevante**. Objetos, escritorios, calculadoras y lugares sí
hay; personas con cara y emoción, prácticamente no. Y de 13 candidatas, **7 eran clipart o
ilustración**, no fotografía. Si una pieza necesita una persona, se la pedimos a JP.
## El duotono solo funciona sobre fondo OSCURO (11 dic 2026)
`bg_image` sin `bg_full` pinta la foto en escala de grises teñida con el color del tema. Sobre
`blue` o `negro` da textura. **Sobre `sand` el velo es arena al 87% encima de una foto clara: queda
una mancha beige**, más fea que la lámina limpia. Regla: las fotos en duotono van en las láminas
oscuras; las de arena van limpias.
## Una foto horizontal de fondo en un vertical es TEXTURA, no imagen (11 dic 2026)
Las fotos de banco son 3:2 (relación 1.5) y el lienzo del short es 0.56. Puestas de fondo, `cover`
recorta **el 73% del ancho**: una cartera vacía deja de leerse como cartera y queda como cuero. Sirve
para romper un fondo plano, no para "enseñar" algo. Si la foto tiene que **decir** algo, va en una
escena `photo` con `layout: framed` o `card`, que es lo que hacían los videos que gustaron.
## El medidor de `metric` estaba dibujado para fondo CLARO (11 dic 2026)
La aguja, su marcador y la línea de referencia iban en `B.negro` y las etiquetas de banda en gris:
sobre una lámina `negro` o `blue` **desaparecían**. Ahora se adaptan al fondo y la barra de bandas
subió de 20 a 28 px. Otro caso de "una regla solo existe donde está cableada".
Y el **`verdict` no puede repetir la etiqueta de su propia banda**: sale el mismo texto dos veces,
encimado. Si la banda ya dice "Casi imposible", el veredicto sobra.
## Las barras de `ranking` estaban topadas a 250 px (11 dic 2026)
De los 1080 del lienzo. Comparando 25% contra 400%, la fila chica quedaba en una rayita y la lámina
se veía vacía. Ahora acepta `bar_x` / `bar_w` opcionales; sin ellos nada cambia.
## JP en 3D y el crédito de la foto pelean por la misma esquina (11 dic 2026)
El crédito va **abajo a la izquierda en todas las escenas**. Poner a JP en `bl` lo tapa. En cualquier
escena con foto, JP va en `br`.

---

# 4. Audio: voz, aire y música
## Un ancla no puede depender de la conversión de números (11 dic 2026)
Puse `cue_value: "noventa"` para un `say` que dice "90%". `tts_prep.py` lo convierte antes de mandarlo
a la voz, así que whisper sí oye "noventa"… pero `build_timeline.py` resuelve los cues contra los
tiempos que tenga, y con el teleprompter el ancla no aparece: `⚠️ cue no encontrado`. **Elige una
palabra que exista igual escrita y hablada** ("necesita"), y revisa siempre esa línea de avisos.

---

# 6. El proyecto: estructura y reglas base
## El contenedor nuevo no trae `faster_whisper` (11 dic 2026)
`process_voice.py` truena con `ModuleNotFoundError` **después** de haber gastado la voz. Se instala
con `pip install faster_whisper` (trae ctranslate2, av y tokenizers; ~1 min). Conviene dejarlo en el
script de arranque del entorno para no descubrirlo con la voz ya pagada.

## El rótulo del eje Y se salía del lienzo con valores de seis cifras (17 dic 2026)

En `columnas`, los números del eje Y se dibujan a la izquierda del eje, alineados a la derecha en
`x0 - 42`, con `x0` fijo en 140. Con valores de seis cifras ("600,000") el rótulo arranca cerca de
x = 18, y el zoom del 4.5% que la cámara de la Fase 1 hace sobre el centro del lienzo lo empuja
fuera: en el cuadro se leía **"0,000"**. Los cuatro shorts del 14 dic se salvaron de casualidad,
porque sus valores eran de cuatro cifras.
- Arreglado midiendo el rótulo más ancho con `tw()` y arrancando la gráfica en
  `x0 = max(140, 104 + anchoDelRótulo)`. La gráfica se encoge un poco y nada se sale.
- **Es la regla de "nada cuelga de una Y fija" vista desde el otro lado:** tampoco se ancla nada a
  una X fija si lo que cuelga de ella cambia de ancho. Y el que cambia aquí no es el texto del
  guion: son los datos.

## JP en 3D se comía la última palabra del pie de una foto (17 dic 2026)

El pie de la tarjeta (`photo` con `layout: "card"`) se ajustaba a 900 px de ancho, que es el lienzo
entero menos los márgenes. Con JP en `br` —que es donde la regla del 11 dic lo manda en cualquier
escena con foto— el muñeco ocupa el tercio derecho de esa misma banda y le tapaba el final:
"Lo que se lleva una comisió|n." Ahora, cuando hay anfitrión en `br`, el pie se ajusta a 610 px.

## La línea de la curva tachaba los rótulos de su propio eje (17 dic 2026)

En `lineChart` la rejilla y sus rótulos se dibujaban primero y la curva encima, así que un trazo que
pasara a la altura de un rótulo lo tachaba: en la pieza de los chips se leía `$11,000` con la línea
negra atravesándolo. Ahora los rótulos se **apuntan** en el paso de la rejilla y se dibujan al final,
sobre una placa del color del fondo. Un rótulo que no se lee es un rótulo que no está.

## La etiqueta de una zona se salía del lienzo por la derecha (17 dic 2026)

Una `zone` de dos sesiones al final de la curva centra su etiqueta casi en x=950, y la mitad del
número quedaba fuera del cuadro ("+8.65%" se veía como "8.65"). Ahora la etiqueta se recorre lo justo
para caber (`cl(cx, 90 + w/2, 990 - w/2)`). Misma familia que el eje de columnas del mismo día.

## Con JP sentado al escritorio, el pie y el crédito se metían debajo del mueble (17 dic 2026)

Los 610 px del arreglo de la mañana eran el ancho del muñeco **de pie**. Con el acto de escritorio el
mueble empieza en x≈575, así que el carril libre de la banda de abajo termina antes. Tres cambios:
el pie de la tarjeta y el pie de fuente se ajustan a **490 px** cuando hay anfitrión abajo, y
`credit()` —que dibujaba a 21 px fijos— ahora también se encoge para caber. El crédito de una foto es
obligatorio: si no se lee, la foto no se puede usar.

## `emphasis` de varias palabras no resalta nada (17 dic 2026)

`R.statement` compara **palabra por palabra**: `palabra.includes(emphasis)`. Una frase entera nunca
cabe dentro de una sola palabra, así que `"emphasis": "pesa a cada empresa por lo que vale"` no
resaltaba nada y pasaba inadvertido (la pieza de comisiones del mismo día salió así). **El `emphasis`
es UNA palabra**, la que lleva el golpe: `"vale"`, `"28%"`.

## Whisper parte los números y el subtítulo salía "8 .6 %" (17 dic 2026)

La transcripción devuelve "ocho punto seis por ciento" como tres trozos: `8`, `.6`, `%`. Ahora
`process_voice.py` pega al anterior cualquier trozo que empiece en punto, coma o `%`, con el tiempo
final del último. Aparte, Whisper oyó **"Dow" como "DAO"**: se corrige la palabra a mano en
`build/whisper.json`. Y conviene recordar que los `cue` se buscan en el **`say` del storyboard**, no
en la transcripción: ponerlos como los oye Whisper es lo que falla.

## El valor del escalón quedaba debajo de los pies de JP (19 dic 2026)

En `R.escalera` todos los valores se rotulaban 24 px arriba de su escalón. En el escalón donde se
para el personaje de JP eso cae justo bajo sus pies: el recorte lo tapa entero. Ahora el avance del
personaje se calcula **antes** del bucle (`avance` = suma de las rampas de los pasos, `hostPaso` =
el escalón donde está), y ese escalón rotula su valor **por encima de la cabeza** si cabe bajo el
bloque de título (`alto > y + 70`); si no cabe, el valor se mete **dentro** del escalón (que para eso
es el más alto) y cambia al color de la tinta. Los demás escalones no se tocan.

## El fondo del cierre salió en negro: una descarga en segundo plano pisó la foto buena (20 dic 2026)

`upload.wikimedia.org` contestaba 429 a la foto de la Bodega Aurrera, así que quedó corriendo un
bucle de reintentos en segundo plano. Mientras tanto la foto se consiguió por otra ruta que sí
funciona desde este contenedor —`https://commons.wikimedia.org/wiki/Special:FilePath/<archivo>?width=2000`,
que redirige a los bytes— y se guardó bien. Minutos después el bucle que seguía vivo **sobrescribió
el archivo bueno con la página HTML del 429** (3,641 bytes). `build_timeline.py` la incrustó sin
quejarse (es un archivo que existe), el navegador no pudo decodificarla, `img()` devolvió `null` y
`bg()` simplemente no dibujó nada: el cierre salió negro, sin aviso en ningún log.

Las dos reglas que deja: **nunca dejes corriendo un reintento en segundo plano sobre un archivo que
ya conseguiste por otro lado** (mátalo o escribe en otro nombre), y **después de bajar una imagen,
confírmala con `file`/PIL antes de incrustarla**, porque un HTML con nombre `.jpg` pasa todas las
comprobaciones de existencia. De paso: las fotos se reducen a 2,400 px antes de incrustarlas (el
lienzo es de 1,080); con la original de 6,000 px el `video.js` pesaba 22 MB en vez de 3 MB.

## La tubería de voz de un largo 3D, en cuatro tropiezos (20 dic 2026)

El largo de tarjetas fue el primero que se rodó en `engine3d/` **con voz de IA** en vez de la pista
muda. Esa combinación no existía, y rompió en cuatro sitios distintos. Los cuatro se arreglaron antes
de gastar un crédito, menos el último, que lo rompí yo después.

**1 · `build_timeline.py` no es el script de un largo 3D.** Es la tubería 2D y revienta con
`KeyError: 'type'` sobre un storyboard de `engine3d`. El que toca es **`voz3d.py`** (el gemelo de
`pace3d.py`, pero sincronizando con la voz real en vez de estimar por sílabas). Se reconoce porque
escribe `build/timing.js`, que es lo que lee `player.js`.

**2 · La voz de IA lee a 173 palabras por minuto, no a 122.** El guion v6 se midió a "122 ppm
efectivos", que salían del short del 10 dic *ya con aire*. Las mismas 801 palabras leídas de corrido
duran **4:37**, no 6:32 — un tercio menos. Un largo así se sale del formato, y aquí además la propia
narración dice en voz alta *"quédate estos seis minutos"*. Lo arregla `voz3d.py --aire 2.0`, que mete
2 s entre escenas (nunca dentro de una frase) y lo deja en 6:03. **Regla:** el aire se calcula contra
la duración real de la voz, nunca contra la estimación del guion, y se revisa que la narración no
prometa una duración que ya no se cumple.

**3 · `make_audio.py` decide la música por `format` de `build/timeline.json`, y `voz3d.py` escribe
`story`.** Así que un LARGO 3D se mezcla como historia: partitura de órgano y piano, y encima al 81%
sobre la voz. Un largo lleva la cama cálida al 60%. Mientras `voz3d.py` no distinga, hay que poner
`format: "long"` a mano antes de mezclar. Lo que **sí** se conserva al cambiarlo son los efectos por
acción de `build/sfx.json`: ese bloque no está condicionado a `STORY`.

**4 · `voz3d.py --aire` NO es idempotente, y eso me costó `voice.wav`.** Reescribe `audio/voice.wav`
metiéndole el aire; correrlo otra vez se lo mete **encima del que ya tenía**. Lo volví a correr para
probar un arreglo y la voz pasó de 6:03 a 7:24, con 231 palabras fuera de su sitio. Se salvó porque
`mix.wav` y `timing.js` ya estaban escritos y el render leía esos. **Regla: para cambiar el aire se
reconstruye primero `voice.wav` desde `voice_raw.mp3` con `process_voice.py`.** Y nunca se corre nada
que toque `audio/` o `build/` con un render en vuelo.

**Y el porcentaje, otra vez.** `narration.txt` salía con el signo `%`, que el motor de voz lee tal
cual (es la lección del 11 dic, la octava vuelta de la historia). La conversión estaba en
`pace3d.py` y **no** en `voz3d.py`, así que el defecto estaba condenado a repetirse en cuanto una
pieza llevara voz de IA. Ya está en los dos. En pantalla el `%` sigue siendo signo: solo cambia lo
que se manda a la voz.

---

## Las once de JP sobre el largo de tarjetas (20 dic 2026)

JP vio el MP4 terminado y mandó once observaciones. Nueve se corrigieron el mismo día; las dos que
faltan (A2 y D) están al final. Lo importante de esta tanda es que **la queja más repetida no venía de
ninguna escena: venía del motor.**

**1 · La "ola" estaba en 40 de los 43 cortes, y 31 eran entre dos tomas del MISMO mundo.**
JP lo describió como *"en cada cambio de escena se ve la escena de las dos partes, el de la izquierda
y el de la derecha"* y mandó un screenshot de la montaña rusa con el sillón de la sala VIP debajo y
una línea blanca cruzando. No era el mundo partido: era `L.tide()` (`lib.js:368`), la transición de
ola, que durante 0.7 s **enseña las dos escenas a la vez**. `player.js` se la ponía a todo corte sin
`trans:'cont'`, sin mirar si las dos tomas eran del mismo lugar. **Regla: la ola es un viaje, no un
corte.** Ahora `player.js` compara `SC[i-1].world` con `SC[i].world`: mismo mundo → disolvencia de
0.35 s; mundo distinto → ola de 0.7 s. En este largo bajó de 40 olas a 9.

**2 · El aire no se reparte: se quita alentando la voz.** La locución iba a 184 ppm y el guion duraba
277 s, así que los 86 s que faltaban para los seis minutos prometidos estaban tapados con 2.0 s de
silencio plano entre las 43 escenas. JP: *"no se escucha tan fluida la narración"*. Repartir mejor
esos 86 s no sirve de nada — hay que **generarlos dentro del habla**. `process_voice.py --wpm 160`
(la regla de la casa son 150) y el aire baja a 0.8 s dentro de un mundo y 2.2 s en los nueve cambios.
Misma duración, ritmo de conversación.

**3 · Un contorno del mismo color que la tinta tapa el número.** `cifra()` en `rotulos.js` ponía
`borde: NEGRO` fijo. Con tinta NEGRO a 128 px el contorno es `.19 × 128 = 24 px` de negro que cierra
los huecos del 3 y de los ceros: JP vio *"el tipo de letra del $3,000 se ve muy mal"*. **El contorno
se elige por luminancia de la tinta**, no a mano: `> .55` → NEGRO, si no → ARENA.

**4 · Un ancla de rótulo fuera del encuadre no se nota hasta el render.** `w.objeto` del mercado
estaba en y 5.2 y las tres escenas del mercado encuadran como mucho hasta y 3.8. Las **tres** gráficas
salían cortadas por arriba, no solo la que JP señaló. **Regla: el ancla se comprueba contra el `yTop`
de cada `encuadra()` que la usa, no contra una sola toma.**

**5 · El que tapa la cámara suele ser el protagonista.** JP: *"aparece un personaje literal enfrente
de la cámara y tapa a los personajes de atrás"*. No era un transeúnte: era el propio personaje, con
la toma a `ancho 4.4, cz 2.6`. Un cuadro suelto lo resolvió en 40 s. **Antes de tocar a los extras,
saca el cuadro y mira quién es.**

**6 · Los traspasos, todos por medida, todos verificables sin renderizar.**
- Aviones en z −12.3 con 1.85 de fondo contra cristal en −12.6 y parteluces en −12.38: el hueco es
  de 0.22. Volaban dentro de la sala. Cielo a −15, aviones a −13.8.
- Marquesina de la montaña rusa con cara inferior en `ey+2.29`: la cabeza del pasajero la atravesaba.
  A `ey+3.5`.
- El lector del parque con la cadera en y .46 cuando el asiento tiene su cara superior en y .85, y
  los pies cayendo en z .39 sobre un asiento que va de z −.2 a z .6. A y .53 y z .30.
- Los cuatro del mercado se traspasaban porque sus carriles de escape (−1.0 a −5.2) caían **entre**
  los de paseo (−6 a −0.3), a 20 cm en el peor caso, y corrían a 3.4 m/s. Carril propio en −7.4 y
  1.05–1.75 m/s.
- Y eran el mismo señor cuatro veces porque a `L.actor()` solo se le pasaba `shirt`. Ahora también
  `hairStyle`, `hair`, `skin` y `pants`. **Cuatro extras juntos son cuatro personas, no cuatro camisas.**

**7 · Un error mío que conviene no repetir.** `make_audio.py` imprime `efectos: 0 — ninguna escena
declara una acción que suene` y le dije a JP que la mezcla había perdido los 35 efectos. **Era falso.**
Ese mensaje solo habla de la vía 2D (`if not STORY0`, que deriva efectos de `tl['scenes']`); hay un
**segundo** bloque, en las líneas 234–241, que lee `build/sfx.json` sin condición y mete todos los
efectos con tiempo absoluto. Se comprueba en un minuto comparando el md5 de `mix.wav` con y sin
`sfx.json`. **Regla: antes de decirle a JP que algo se perdió, mídelo.**

**Lo que quedó pendiente de esta tanda:** A2, refundir las 24 tomas seguidas del aula (*"dices nada
más una frase y es un cambio de escena"*), y D, el ponente que no hace nada junto al pizarrón vacío.
Las dos son el mismo trabajo y las dos siguen abiertas.

---

## La API de Wikimedia y Openverse se quedaron en 429 todo el día (21 dic 2026)

Buscar fotos con `scripts/fetch_images.py` dejó de funcionar: **Openverse** devolvió
`Request was throttled… Expected available in 58961 seconds` (16 horas) y **`commons.wikimedia.org/w/api.php`**
contestó 429 a todo, incluso con User-Agent propio y esperando. Lo que SÍ sigue abierto desde este
contenedor, porque no pasa por la API:

- **Buscar**: `https://commons.wikimedia.org/w/index.php?search=<términos>&title=Special:MediaSearch&type=image`
  (página normal, 200). De ahí salen los nombres exactos de archivo con un `grep` de `"File:…"`.
- **Verificar licencia y autor**: la página del archivo, `https://commons.wikimedia.org/wiki/File:<nombre>`
  (también 200). Ahí vienen "Original file" con el tamaño real, Description, Author, Source, Date y la
  plantilla de licencia.
- **Bajar los bytes**: `https://commons.wikimedia.org/wiki/Special:FilePath/<nombre>?width=2400`.

La regla que deja: **cuando la API se cierra, la foto no se da por imposible**; se busca por
`Special:MediaSearch`, se verifica en la página del archivo y se baja por `Special:FilePath`. Y la
otra, de contenido: la mejor candidata del día era una casa de cambio **con el dólar a 20,40** que
resultó ser de **Buenos Aires** (pesos argentinos, 2018). Encajaba perfecto en un video sobre el
dólar en México y por eso mismo se descartó: una foto que el espectador leería como mexicana sin
serlo es un dato falso, aunque la licencia sea impecable. Se usó la fachada del Banco de México.

---

## Ningún número encima de su columna, y ningún icono encima del pie de fuente (JP, 24 dic 2026)

Dos correcciones de JP sobre el short del 24 dic, y dijo lo importante: *"eso no nada más con este,
sino con todos los demás videos. Está pasando exactamente lo mismo."* Las dos eran del motor, no del
storyboard, así que se arreglaron en `engine/engine.js` y valen para todo lo que se renderice a partir
de hoy.

**1. El `$303 mil` se leía encimado con la columna (`R.escalera`).** La regla del 19 dic dejaba una
salida de emergencia: si el número no cabía por encima de la cabeza del personaje, *se metía dentro
del escalón*. Esa salida era el defecto. JP: *"ningún data label puede estar sobre la columna…
siempre hay que ponerla encima como las otras dos"*. Se quitó la rama `dentro` entera y ahora el
hueco se garantiza antes de dibujar: **con personaje, la escalera se hace más baja** (`topY` sube
hasta `y + 96 + 60 + alto del personaje`), de modo que encima del escalón más alto caben el cuerpo y
su número sin tocarse ni invadir el bloque de título. Si aun así no cabe, el que se encoge es el
personaje, nunca el número el que se esconde.

**2. El reloj se metía en el pie de fuente y dejaba un hueco negro enorme arriba (`dibujaVivo`).**
El icono iba clavado en `cy = 1330` pasara lo que pasara con su tamaño: con `icon_size` 340 su borde
inferior caía en 1500, justo donde vive la línea de fuente (1508). Ahora `R.statement` le pasa dónde
acaba el texto y el icono **se centra en el hueco que queda**, con el suelo en 1440. Sube solo, y de
paso se come el espacio muerto del que se quejó JP.

La regla que dejan las dos juntas: **nada se coloca en una Y fija si lo que tiene encima o debajo
cambia de tamaño.** Es la tercera vez que el mismo principio aparece en esta bitácora (11 dic, el
antetítulo; 19 dic, el valor del escalón; hoy, el icono). Cuando un elemento no cabe, se reduce el
elemento flexible —la escalera, el personaje—, nunca se esconde el dato.

**Lo que NO cambia:** los videos ya publicados se quedan como están; el arreglo solo afecta a lo que
se renderice de ahora en adelante.

---

## Las fotos libres, cuando la búsqueda de Commons está caída (25 dic 2026)

Segundo día seguido sin la API de imágenes, y esta vez falló TAMBIÉN la salida de emergencia que
dejé anotada ayer. Lo que pasó, en orden:

1. `scripts/fetch_images.py` → **429** de Openverse, igual que el 21 dic.
2. `Special:MediaSearch` → página de 43 KB **sin un solo nombre de archivo**. Ayer sí los traía.
3. La búsqueda normal de Commons (`index.php?search=…&ns6=1`) → lo mismo, página sin resultados.
4. La API (`/w/api.php?action=query&list=search`) → `cirrussearch-too-busy-error`,
   *"Search is currently too busy"*.

Las cuatro son la misma causa: **el buscador de Wikimedia (CirrusSearch) estaba saturado**, no es un
bloqueo por abuso. Por eso MediaSearch devolvía una página vacía en vez de un error: la página carga,
la búsqueda detrás no.

**La ruta que sí funciona cuando el buscador está caído: las páginas de CATEGORÍA.** No pasan por el
buscador, son HTML plano:

```
https://commons.wikimedia.org/wiki/Category:Christmas_in_Mexico_City
grep -oE 'File:[^"&<]{5,85}\.(jpg|jpeg|JPG)'
```

De ahí salieron las dos fotos del short del aguinaldo. El resto igual que siempre: la página del
archivo para licencia y autor, `Special:FilePath/<nombre>?width=2400` para los bytes, y `file`/PIL
antes de incrustarla. **Las categorías de Commons son la fuente de respaldo real**, no MediaSearch.

Y una de contenido que se repite: la primera búsqueda de "billetes mexicanos" devolvió **puros
billetes de 1914**, de la Revolución. Habrían leído como dinero de museo. Es el mismo error que la
casa de cambio de Buenos Aires del 21 dic: la foto era correcta y el significado no.

---

## Seis slots caídos y luego dos más: el contenedor se congela (21–25 dic 2026)

No es un defecto de diseño, es el que más caro sale. Entre el 21 y el 25 de diciembre se cayeron
**ocho slots**: 21 dic 19:30, los dos del 22, los dos del 23, el de las 16:30 del 24, y los dos del
25. En cada caso el contenedor se durmió a media producción y despertó horas después, con la hora ya
pasada.

**La pieza del aguinaldo se hizo a tiempo para las 16:30 del 25 y no salió por esto**: la voz se
generó a las 14:35 y el contenedor despertó a las 23:15. Se reprogramó para el 26 a las 16:30.

Lo único que lo arregla no está en este repo: **las dos tareas diarias (7:43 y 15:26 CDMX) no tienen
el conector de vidIQ ni permiso de escritura al repo**, así que no pueden producir ni publicar
cuando esta sesión no está despierta. Solo JP puede dárselos, en https://claude.ai/code/routines.
Mientras siga así, cada congelamiento es un slot perdido.

**La regla que deja:** cuando una pieza ya esté renderizada, **se sube y se programa de inmediato**,
aunque falten horas para su slot. Un video programado sobrevive al congelamiento; uno a medio
camino, no.

---

## Nada se transpone con texto, los fondos se mezclan y los iconos se agotan (JP, 26 dic 2026)

Tres reglas nuevas y tres defectos concretos del short de la regla del 72, todos de la misma
revisión. Las reglas quedaron en `CLAUDE.md`; aquí va la causa de cada defecto.

**1. El `$200 mil` encima de la línea de la curva.** `R.curva` dibujaba la etiqueta de cada zona en
`box.y1 - 54`, una Y fija pegada al suelo de la gráfica. En los tramos donde la curva va baja —que
es justo donde está el primer punto de duplicación— la línea negra pasaba por encima del número.
Ahora la etiqueta **se coloca respecto a la línea**: `G.py()` dice a qué altura va la curva en el
centro de la zona, y el número se pone 46 px por encima si hay sitio y 46 px por debajo si no.
Tropiezo al implementarlo: `pts` en `R.curva` son pares `[x, y]`, no números, así que `G.py(pts[i])`
devolvía `NaN` y las dos etiquetas **desaparecían** sin error. Se arregló con `pts[i][1]`.

**2. El personaje 3D tapando la palabra "duplicarse".** El pie de la tarjeta ya tenía su carril
medido (490 px cuando el muñeco está en `br`), pero `fit()` tiene un tamaño mínimo: cuando el texto
no cabe ni al mínimo, **se sale del carril** en vez de partirse. Ahora el pie se mide con `fitLines`
a dos renglones ANTES de repartir el alto de la escena, y la foto se encoge lo necesario para
hacerle sitio. El texto manda; la imagen cede.

**3. El fondo negro vacío, y "cuándo".** La escena de la inflación era un rectángulo negro con una
frase y una sombrilla. JP: *"no entiendo la palabra cuándo"* y *"no sé por qué el fondo es negro,
tiene que haber siempre algo"*. Las dos cosas tenían la misma raíz: la escena no tenía nada que
mostrar, así que se llenó con un icono. Se cambió por una `formula` —la misma de la escena 2, pero
con la inflación abajo— y la frase pasó a decir **"en cuántos años"**, que es concreto. Y el remate,
que también era un icono, pasó a ser una `columnas` que compara las dos cuentas lado a lado:
7.2 años en duplicarse contra 24 en valer la mitad. El video acabó con **un solo icono menos, cero**,
y con ocho escenas de seis tipos distintos.

**La regla que dejan:** cuando una escena no tiene nada que dibujar, el problema no es que le falte
un icono: es que le falta un dato. Y el reparto de fondos (arena/azul/negro) se decide al escribir el
storyboard, no al final.

---

## La búsqueda objetivo del calendario no se midió nunca (30 dic 2026)

**Dos semanas seguidas, la búsqueda objetivo que el calendario fijó mide VOLUMEN 0 en `keyword_research`.**

| Semana | Búsqueda objetivo del calendario | Volumen | Búsquedas/mes |
|---|---|---|---|
| 7 · 27 dic | "acciones 2026" | **0** | <750 |
| 8 · 3 ene | "como hacer un plan financiero personal" | **0** | <750 |

**La causa real:** las búsquedas objetivo del calendario están escritas **como títulos**, no como búsquedas.
Una persona no teclea "como hacer un plan financiero personal": teclea "plan financiero". Nadie midió esas
frases al armar el calendario, así que doce semanas apuntan a frases que pueden no existir.

**Lo que sí tiene demanda** (medido el 30 dic 2026, mercado México):

| Frase | Búsquedas/mes | Competencia | Nota |
|---|---|---|---|
| "plan financiero" | **23,695** | 33 | la corta gana a la larga |
| "como crear un plan financiero" | 11,823 | 31 | |
| "educacion financiera" (sin tilde) | 136,836 | 52 | **MX es el mercado #1 (24%) y crece +42.2%** |
| "educación financiera" (con tilde) | 79,652 | 52 | **cae −49.9%** |
| "finanzas personales" | 807,476 | 59 | MX 15% |
| "finanzas personales para principiantes" | 74,798 | 35 | competencia baja para su tamaño |

**La regla que deja:** la búsqueda objetivo se **mide antes de escribir**, no se hereda del calendario. Si da
volumen 0, el título se cuelga de la frase corta que sí se busca y se le avisa a JP en el mismo mensaje. Y
pendiente: repasar las doce semanas del calendario con el medidor en la mano.

**Hallazgo lateral que vale por sí solo:** "educacion financiera" sin tilde y "educación financiera" con tilde
son dos búsquedas distintas, y van en direcciones opuestas: la de sin tilde crece 42% y la de con tilde cae 50%.
En los títulos conviene la forma que la gente teclea de verdad.

**TERCER caso, medido el 31 dic 2026.** Al empezar el largo del 10 de enero (CETES vs. bolsa vs. inflación)
medí su búsqueda objetivo, *"cuanto rendimiento dan los cetes"*: **volumen 0, menos de 750 al mes**. Van tres
de tres. Ya no es casualidad ni mala suerte de dos semanas: **toda columna "búsqueda objetivo" del calendario
está escrita como título y ninguna se midió nunca.** Lo que sí se busca en México sobre este tema:

| Frase | Al mes (global) | En México | Competencia | Crecimiento |
|---|---|---|---|---|
| **"cetes"** (sola) | 82,716 | **53,175** (68%) | 70 (alta) | — |
| "cetes directo" | 35,243 | 16,266 (55%) | 56 | **−40.3%** |
| "como invertir en cetes" | 11,025 | sin dato | 53 | — |
| "que son los cetes" | <750 | — | 51 | — |
| "rendimiento cetes" | <750 | — | 46 | — |

**El patrón que ya se puede nombrar:** en los tres casos la frase larga y explicativa da cero y la **palabra
sola** (plan financiero, cetes) se lleva todo el volumen. La gente teclea el sustantivo, no la pregunta. Y
otra vez aparece una frase cayendo 40% ("cetes directo", igual que "educación financiera" con tilde): conviene
mirar el crecimiento, no solo el volumen, porque un término grande y en caída es peor apuesta que uno mediano
y estable.

**Y un defecto de dato, no de búsqueda, hallado el mismo día:** la tasa que Banxico publica para CETES es la
**tasa de descuento de venta**, no el rendimiento. A 28 días, 6.47% de descuento son **6.50% de rendimiento**,
porque la ganancia se calcula sobre lo que pagaste, que es menos que el valor nominal. Casi todos los videos
de CETES copian la tasa de descuento y la llaman rendimiento. En el largo del 10 de enero van las dos cifras y
el porqué; el cálculo completo está en `largos/2027-01-10/fuentes.md`.

## Tres datos muy citados que NO aguantan fuente primaria (28–30 dic 2026)

Los tres se verificaron antes de escribir y los tres se cayeron. Queda anotado para no volver a gastarlos:

1. **La historia de la fundación de Fair Isaac** (Bill Fair y Earl Isaac, 1956, San Rafael, $400 cada uno,
   cartas a 50 financieras, el primer FICO Score en 1989 con Equifax). **La propia FICO solo publica el año
   1956.** Ni los nombres de los fundadores, ni la ciudad, ni el capital, ni las cartas, ni 1989 ni Equifax
   aparecen en ninguna página suya. Su línea de tiempo es una imagen, no texto. → **La historia 3D sobre
   Fair Isaac se descartó por esto.**
2. **"La FHFA rompió el monopolio de FICO"** o "FICO Classic quedó a la par". **No existe en fuente primaria.**
   Los dos comunicados de la FHFA (22 abr y 24 nov de 2026) no mencionan "FICO Classic" ni hablan de paridad.
   Lo único verificable: Fannie Mae y Freddie Mac adoptan VantageScore 4.0 y FICO 10T y aceptan desde ya
   hipotecas calificadas con VantageScore. → En el largo se dice **solo eso**: "FICO dejó de ser la única opción".
3. **Las cifras de "Save More Tomorrow"** (de 3.5% a 13.6% de tasa de ahorro, 78% de inscripción, 80% de
   permanencia). **No salen del paper de Thaler y Benartzi** (JPE 2004, 112(S1), pp. S164–S187): salen del
   testimonio de Thaler ante el Comité Económico Conjunto del Senado de EE. UU. del 10 de marzo de 2004, y
   **ese documento ya no existe en jec.senate.gov (404)**. El working paper de 2001 da cifras distintas
   (3.5% a 11.6% en 28 meses). Además, la revisión CLEAR del Departamento del Trabajo califica la evidencia
   causal del estudio como **baja**, porque la comparación no controla las diferencias previas entre quienes
   se inscribieron y quienes no. → **El largo del plan financiero no puede apoyarse en esas cifras.**

**Lo que sí quedó verificado de ese tema:** el paper de Laibson existe y está bien citado — "Golden Eggs and
Hyperbolic Discounting", *Quarterly Journal of Economics*, vol. 112, núm. 2, mayo de 1997, pp. 443–478,
DOI 10.1162/003355397555253.

**La regla que dejan los tres:** la historia conocida de una empresa **no es una fuente**. Antes de montar un
guion sobre una anécdota de fundación, se abre la página de la propia empresa y se comprueba que la cuente
ella. Y una cifra que todo el mundo repite necesita que alguien enseñe de dónde salió: si el documento
original no aparece, la cifra no entra.

---

## 1 de enero de 2027 — los números encimados con la gráfica (JP, tres mensajes seguidos)

JP vio la maqueta del short del ranking y mandó tres correcciones. Las tres son de composición y las
tres valen **para todos los formatos**, no solo para ese short.

### 1. Ningún número toca su gráfica. Nunca.
> *"Se está transponiendo los números encima de la gráfica, o al revés, o sea, la gráfica encima de
> los números, entonces se ve muy mal. Tiene que estar totalmente separado una de otra en todos los
> videos y ponlo como regla."*

Ya existía como la **primera de las tres de composición** del 26 dic ("ni un data label sobre su
columna o sobre la línea"), y **aun así volvió a pasar**. Por eso esta vez no se arregló el video: se
arregló el motor, que es donde la regla se puede garantizar.

**Las dos causas reales, ambas en `engine/engine.js`:**

| Dónde | Qué hacía mal | Arreglo |
|---|---|---|
| `R.curva`, etiqueta de zona | Decidía arriba/abajo mirando la Y del **punto medio** del tramo. Una zona que sube pasa por encima de su propia etiqueta: el `+17.5%` quedó cruzado por la línea. | Se mide contra el punto **más alto** y el **más bajo** de todo el tramo. Si no cabe ni arriba ni abajo, la etiqueta **sale del área** y se va bajo el eje. |
| `R.columnas`, valor de la barra | Se dibujaba a **26 px** del tope de la columna y encima oscilaba 3 px con `vaiven`. | **48 px** fijos y sin vaivén. |

**La regla, para escribir y para revisar:** un número y el trazo al que pertenece nunca se tocan. Si no
hay sitio, lo que se mueve es el número, hasta fuera del área de la gráfica si hace falta — **vale más
leerlo fuera que encimado**. El arreglo del 26 dic falló por mirar un solo punto; al revisar una hoja de
QA, la pregunta no es "¿está separado aquí?" sino "¿lo está en **todo** el recorrido del trazo?".

### 2. Un icono que se lee como garabato no va.
> *"También la flecha se ve muy mal. Pon una diferente, pero que sí sea flecha. O una gráfica que vaya
> creciendo o algo así, ¿sabes?"* · *"Igual pon eso como regla."*

La `flecha` de `engine/iconos.js` era un zigzag de cuatro puntos con una punta pegada: a tamaño de
escena se leía como un garabato, no como una flecha. **Rehecha**: tres barras que crecen (traslúcidas,
respirando) y una flecha diagonal limpia subiendo por encima. Son las dos cosas que JP ofreció, juntas.

**La regla:** antes de poner un icono, míralo al tamaño al que va a salir, no en el código. Si no se
reconoce de un vistazo lo que es, no se usa: se rehace o se cambia por un dato dibujado. Esto se suma a
la cuarta de composición del 26 dic ("los iconos se agotan"): ahora son dos filtros, **cuántas veces se
ha usado** y **si de verdad se lee**.

### 3. Una punta de flecha es un TRIÁNGULO, no una campana.
> *"La punta de la flecha, por ejemplo, es una campana y debería ser un triángulo, ¿sabes? Entonces,
> y eso también ponlo como regla. No sé por qué se ve así."*

**Por qué se veía así, que es lo que hay que recordar:** el trazo de la flecha terminaba **en el centro
del triángulo** y llevaba `lineCap = 'round'`. El semicírculo del remate asomaba por los dos lados de la
punta, y el triángulo más los dos bultos del remate dan exactamente una campana. No era el triángulo:
era el remate de la línea asomando detrás de él.

**La regla, para cualquier flecha que se dibuje en canvas:** el trazo **acaba antes de donde empieza la
punta** (aquí, al 90% del largo del triángulo), nunca dentro de ella ni en su vértice. La punta se dibuja
aparte, como triángulo isósceles con la base plana, y su media base se mide contra el grosor de la línea
(≈1.15×) para que el remate quede escondido dentro. Si una punta se ve abultada, redonda o con "hombros",
la causa es casi siempre ésta: no toques el triángulo, acorta la línea.

*(La flecha 3D del personaje, `engine3d/host.js`, usa un `ConeGeometry` de verdad y no tiene este
problema. El defecto era solo de `engine/iconos.js`.)*

### 4. El fondo negro queda prohibido.
> *"El fondo está de color negro y eso nunca debe pasar. O sea, tiene que siempre estar el fondo de los
> colores institucionales o en todo caso una foto o algo así, ¿sabes? Pero nunca en negro, se ve muy
> mal. Entonces también eso ponlo como regla."*

**Esto corrige la tercera de composición del 26 dic**, que sí permitía el negro ("si una escena va en
negro, que pase algo dentro"). Ya no: no hay versión buena de un fondo negro. Los fondos son **arena**,
**azul** y **una foto**, y nada más.

Y como ya había fallado dos veces hoy confiar en que yo me acuerde, no se quedó escrito solamente:
**`scripts/ritmo_check.py` rechaza cualquier escena con `theme` negro** (`negro`, `black`, `dark`,
`noir`) en la primera puerta, con el mensaje de qué poner en su lugar. Probado haciéndolo fallar a
propósito antes de darlo por bueno.

**Nota de paso:** con solo dos colores y ocho escenas, la alternancia perfecta da cuatro de arena, así
que el viejo tope de "nunca cuatro escenas de arena" ya no aplica tal cual; lo que rompe la monotonía
cuando hay muchas escenas es una **foto de fondo**, no un tercer color.

### 5. La foto de fondo tiene que ser DE LO QUE SE ESTÁ DICIENDO.
> *"Las fotos de fondo siempre tienen que ir acorde a lo que estamos diciendo. Entonces, por ejemplo,
> en la primera imagen o la primera escena estás poniendo de fondo la imagen del Banco de México, pero
> pues realmente no estamos hablando del Banco de México ni nada parecido, estamos hablando del dólar."*

**La causa real, y conviene decirla sin adornos:** esa foto no se eligió por el tema, se eligió porque
ya estaba verificada en la carpeta de otro video y evitaba una descarga. Eso es elegir por comodidad de
producción, no por lo que dice la escena. Banxico es "del mundo financiero mexicano", que no es lo
mismo que ser del dólar.

**La regla:** antes de poner una foto, se lee el `say` de esa escena y se comprueba que la foto sea de
**eso**. Vale igual para `bg_image`, para las escenas `photo` y para las portadas de publicación.
**Si no hay ninguna foto que corresponda, la escena va sin foto:** un fondo institucional limpio es
mejor que una imagen que no es del tema. Reutilizar una foto ya verificada está bien, pero solo si
además encaja.

**Lo que pasó al arreglarlo (para la próxima):** Wikimedia devolvió **HTTP 429 a todo** — Openverse, su
API y hasta `Special:FilePath` — así que no se pudo bajar una foto del dólar y el gancho quedó sin foto,
que es lo correcto según la regla. Dato útil encontrado en el camino: **los billetes mexicanos
posteriores a 1928 están protegidos** (Commons pide autorización de la Secretaría de Hacienda para
reproducir sus diseños), así que una foto de billetes de peso **no es una opción** ni aunque se
encuentre. Para el dólar sí hay material CC0 (p. ej. `Money-1428594_1920.jpg`, de Pixabay vía Commons)
en cuanto el límite de peticiones se libere.

### 6. Sin foto no se queda: el gancho SIEMPRE lleva imagen.
> *"Sí pone imágenes de fondo. O sea, no sé por qué las quitaste. Obviamente quita esas, porque no
> tiene nada que ver con la historia. Pero sí es muy importante que hayan imágenes, hacerlo visualmente
> impactante. Sobre todo en el inicio: la primera escena tiene que tener esa imagen."*

Corrección de mi corrección. Al quitar la foto de Banxico **dejé el hueco**, y eso fue media solución:
la regla no es "quita la foto que no corresponde", es **"pon la que sí corresponde"**. El gancho lleva
foto siempre. Si no aparece ninguna a la primera, se busca hasta encontrarla.

Entró el piso del **New York Stock Exchange** (Carol M. Highsmith · Library of Congress · dominio
público), que sí es de lo que dice el titular: *"El dólar le ganó a las bolsas"*. Estaba ya en el repo,
en dos carpetas y con **dos créditos distintos para el mismo archivo** (md5 idéntico): uno decía
Highsmith/LoC y el otro pingnews/CC BY-SA. El nombre del archivo lo resolvió —
`No_Known_Restrictions_Trading_Floor,_New_York_Stock_Exchange_(Highsmith_LOC)` — es de Highsmith y
pingnews solo la resubió.

**Dos cosas que salieron de ahí y valen para siempre:**
- **El crédito no se escribe a mano en el storyboard.** La escena 1 traía `credit` fijo, así que al
  cambiar la foto siguió acreditando al autor de la anterior. Sale de `images/credits.json` y punto.
- **Un crédito demasiado largo lo tapa el personaje**, y eso es texto tapado, que la segunda de
  composición prohíbe. Se acorta el crédito, no se mueve el texto.

### 7. El teleprompter sale de `whisper.json`, y whisper oye mal.
Revisando esa misma maqueta: el teleprompter mostraba **`ESANP`** y **`ESANPY`** (whisper oyendo el
"es and pi" que `tts_prep.py` escribe en fonética para que la voz pronuncie "S&P"), **`1.798`** por
"mil setecientos noventa y ocho" y **`2001.`** por "dos mil uno" — que en pantalla se lee como el año,
no como $2,001.

**La regla:** con voz de IA, **antes de renderizar se abre `build/whisper.json`** y se corrigen las
palabras mal oídas y los números mal formateados; después, `build_timeline.py` otra vez. Es gratis y
son dos minutos; el render son cuarenta.

### 8. Habla muy rápido: la voz NO se acelera, y las escenas respiran.
> *"Como que está hablando muy rápido, ¿no? ¿Qué pasó con las pausas y todo eso que ya teníamos antes?"*

Tenía razón en las dos mitades de la pregunta, y la causa no era la que yo habría dicho:

**1. La voz iba acelerada un 10%.** `process_voice.py`, en formato short, apunta a una duración fija
(~56 s) y estira el tempo hasta **1.10x** para que quepa. Francisco ya lee a ~162 palabras/min; a 1.10
son ~178. `build/whisper.json` lo decía: `"tempo": 1.1`. No era falta de silencios: era la pista entera
corriendo.

**2. No había pausa entre escenas.** Descargué el MP3 **combinado** de vidIQ, que pega las ocho líneas
sin aire. Las líneas vienen también **una por una** en `result.lines[].audioUrl`.

**Lo que se hace desde ahora, en todo short con voz de IA:**
- Descargar la voz **en piezas, una por escena** → `audio/voice_part1.mp3`, `voice_part2.mp3`… y
  `process_voice.py` las une metiendo silencio entre ellas.
- Correr `process_voice.py --wpm 155 --aire 0.55`. `--wpm` hace que el tempo apunte a un **ritmo hablado**
  en vez de a una duración, así que la voz se alenta en vez de acelerarse; `--aire` ensancha la pausa
  donde cambia la escena. En este short: tempo **0.898x** (más lento que el original) y 83 s de video.
- **Y se comprueba en `whisper.json` que `tempo` no pase de 1.0.** Si pasa, el guion es largo para la
  duración objetivo: se recorta el guion, no se acelera la voz.

El tope de 56 s que empujaba el tempo a 1.10 ya no manda: un short de 83 s está bien si respira.

### 9. El puente: se anuncia lo que viene antes de decirlo.
> *"Siempre tienes que dar un puente de lo que vas a explicar después. Por ejemplo, cuando dices lo del
> ranking, tienes que decir 'a continuación, el ranking de los mejores ganadores del año'. Porque
> empiezas como 'cuarto' y yo no entendí."*

La escena 3 arrancaba en seco con *"Cuarto el Nasdaq…"*. Cuarto ¿de qué, contado desde dónde? El
espectador no sabe que empezó un ranking hasta la segunda o tercera fila, y para entonces ya se perdió
la primera.

**La regla:** **antes de una lista, un ranking, una comparación o una cuenta atrás, la voz anuncia lo
que viene** — *"Ahora sí, el ranking del año, del cuarto lugar al primero"* — y el anuncio va **al final
de la escena anterior**, no al principio de la que enumera: así el puente entra con el visual de la
escena previa y la lista arranca ya con el espectador dentro.

**Y los puestos se dicen con su número:** *"Número cuatro… número tres… número dos… y número uno"*, no
"cuarto, tercero, segunda". El ordinal suelto se confunde con cualquier otra cosa; el número no.

### 10. Un ranking enseña sus números de puesto.
> *"También hay que poner el número 4 y luego el número 3, como un bullet o cosas así."*

El tipo `ranking` dibujaba nombre · barra · valor, y el puesto había que contarlo. Ahora **cada fila
lleva su número en un círculo a la izquierda** (`R.ranking` en `engine/engine.js`; `"numerar": false`
lo apaga si alguna vez estorba). Con la voz diciendo "número cuatro" y el 4 en pantalla, las dos capas
dicen lo mismo, que es la regla de siempre: **lo narrado se ve**.

Efecto secundario que hubo que arreglar: el número empuja el nombre 72 px a la derecha, y
"Bolsa Mexicana (IPC)" se encogía para caber y salía más pequeño que los demás. Se acortó a
"Bolsa Mexicana". **Si meter el puesto encoge un nombre, se acorta el nombre, no el número.**

## Por qué seguían saliendo números encimados: nadie los medía (1 ene 2027)

Medido: 19 de 31 shorts publicados tienen un texto encimado o cortado, y al pasar los mismos guiones por el motor
ya "corregido", 20 siguen fallando. La regla estaba escrita cinco veces y ningún render la comprobaba.
- **`scripts/qc2d.js`** mide cada texto contra cada trazo, figura y borde. **`render.js` ya no renderiza si falla**
  (`--qa` solo avisa; `--sin-qc` lo salta y exige el OK de JP).
- `engine3d/qc3d.js` comparaba brillos sRGB crudos: blanco sobre azul Costa daba 2.3:1 (real, 4.6:1). Corregido.
  Sigue siendo opcional hasta calibrarlo.
- `line` en `engine/long.js` usaba `niceStep`, que vivía solo en `engine.js`. Copiada. **Pendiente:** le falta también
  `pin` (solo afecta a `line` con `annotations`).
- **Resuelto de origen el 1 ene 2027:** el número ya no busca hueco dentro de la gráfica, tiene su **carril** (abajo).
Diagnóstico completo y plan: `plan/diagnostico-2027-01/`.

## El carril del número, y un medidor que medía mal (1 ene 2027)

**Causa de origen de los encimados:** cada número buscaba un hueco DENTRO de la gráfica, y siempre había un trazo que acababa
pasándole por encima. Se arreglaba la escena, no el motor. Ahora `carril()` y `reserva()` (`engine/engine.js`) apartan su
franja antes de dibujar: eje Y en una columna a la izquierda, etiquetas encima o debajo del área, etiquetas vecinas separadas
entre ellas, montos de barras en una tabla bajo el eje. **Lo que se encoge es la gráfica, nunca el dato.**
Medido en los mismos 31 shorts: **motor anterior, 20 con choques (36 en total); motor nuevo, 1**, y ese uno (CUERVO, escena 5)
es un texto cuya palabra clave cae al final de la escena y no alcanza a terminar de entrar: se arregla en el guion.

- **El medidor no cargaba las tipografías de marca**: medía con la de reemplazo, más angosta, y podía dar por bueno un texto
  que en el video sí se encimaba. `qc2d.js` ahora las pide igual que `render.js` y se niega a medir si faltan.
- **Terracota y musgo no se leen sobre azul.** En gráficas sobre azul el color se aclara solo (`claro()`), y línea y eje van en arena.
- `R.metric` se sale con cifras largas: ahora se mide la cifra final. Fuentes largas bajan a dos líneas en vez de salirse.
- Los montos de miles de millones llevan un decimal: "$3B, $3B, $3B" no decía nada.

## Personajes que parecían muñecos (JP, 1 ene 2027)
> *"Que parezcan lo más humanos posible o lo más realistas posibles, manteniendo este diseño 3D."*

El límite no era de ajuste sino de herramienta: `guy()` y `actor()` son cápsulas y esferas. Se montó `blender3d/`. Lo que salió
mal en el camino está en su `LEEME.md` (párpados dentro del ojo, pupila perdida de perfil, piel demasiado naranja).

## Del muñeco al taller, y de la gráfica plana al objeto (1 ene 2027)
| Lo que se vio | La causa real | La cura |
|---|---|---|
| «Los otros videos ya parecen basura comparado con esto» (JP) | los de datos salían de otro motor, con otro lenguaje visual | un solo taller para todo: la gráfica es un objeto de la escena (`datos.py`) |
| La voz robotizada, o muy rápida, o muy lenta (JP, dos veces) | se generaba plana y luego se estiraba o se apretaba con un programa | voz actuada en una toma; el ritmo viene de la actuación y no se toca |
| Triángulos negros en las esquinas del listón | dos tramos con la cara exactamente en el mismo plano | un tramo de cada dos va 3 mm más grueso |
| Monedas acostadas que parecían cápsulas de gelatina | cantos redondeados de más para verse de lado | `moneda_filo` para rollos; `moneda` solo apilada |
| El nombre de la 4ª fila no se leía | texto negro sobre el zoclo azul | `foro(hz=.42)` cuando hay texto abajo |
| JP en 3D con sonrisa exagerada se veía viejo | la sonrisa al 100% marca el surco de la foto de piel | sonrisa ≤ .75, piel joven, cara redonda |
| Una moneda se asomaba a través del «$48 mil» | el letrero iba en el mismo plano por donde caían las monedas | el letrero va por delante de la pila (y = −.27), y `revisa()` cruza cada letrero con todas las mallas en CADA cuadro |
| Cinco monedas flotando quietas cuatro segundos | `pila(0)` ya dejaba cinco en el aire | con 0 no hay ninguna en el aire; con n, todas abajo |
| El letrero decía «$74 mil» con la pila todavía en 48 | salía antes que las monedas que lo justifican | una cifra sale cuando su pila ya va por ahí: primero «$48 mil», luego «$74 mil» |
| «$0» cortaba el anaquel al voltear y «¿Tú qué harías?» iba metido 1 cm en el refri | nadie lo veía a simple vista; lo encontró el control nuevo | el letrero se adelanta mientras gira; el del cierre va delante del refri |
| La botella salía de la repisa y quedaba en el aire, con gotas separadas del vidrio | la repisa terminaba donde la botella empezaba a avanzar; las gotas seguían un perfil calculado, no la malla | la repisa llega hasta donde llega el objeto; lo que va pegado a algo se pega con un rayo a la malla real |
| «$48 mil» y «$26 mil» nacían debajo de la franja del supuesto (menos de medio segundo) | el control se saltaba los letreros mientras crecen, miraba cada cuarto de segundo y su franja empezaba 20 px más abajo que la real | el letrero sale cuando su lugar ya está arriba de la franja; el control mira CADA cuadro, desde que el letrero mide 30% |
| *"Empiezas exclamando… y luego en un tono mucho más bajo"* (JP, 2 ene 2027) | una etiqueta de ánimo distinta por frase: entre la 2 y la 3 la voz caía de 258 a 136 Hz, 11 semitonos | **el tono solo cambia al cambiar de mundo.** `voz.py` mide cada frase y rechaza saltos de más de 5 semitonos a media idea |
| *"Se traba poquito en todas las escenas"* (JP, 2 ene 2027) | se animaba a 12 cuadros por segundo y cada uno se repetía | **30 cuadros de verdad por segundo**, uno de Blender por cada uno del video |
| *"Nada más en el norte se ven"* los refris (JP, 2 ene 2027) | solo estaban los de Arca, que opera en el norte y occidente, y nadie lo explicaba | **un mapa vacío se lee como error.** La voz dice dónde opera, y el resto del país se llena en otro color con su propio letrero, sin cifra inventada |
| *"La música de fondo no me encanta, era para los videos pasados"* (JP, 2 ene 2027) | la misma cama sintética en todos | **cada video lleva su propia canción**, según dónde pasa la historia. `sonido.py` se niega a mezclar sin ella |
| *"Me gustaría que el fondo fuera transparente"* (la firma; JP, 2 ene 2027) | tarjeta crema con logo y «FINANCE» | texto directo sobre la imagen: **Costa Studio Finance / by JP Armendáriz**. La tinta se elige por escena según el fondo |
| El control nuevo aprobó la versión mala | solo miraba mallas, y la base del letrero es una curva | **un control se prueba primero contra el error que debe atrapar**; si no lo atrapa, no existe |
| El mapa completo quedaba al ras: Yucatán tocaba la orilla derecha y un refri se cortaba 3 segundos (lo vi yo antes de entregar, 2 ene 2027) | el encuadre se ajustó a ojo en una miniatura y el control solo medía letreros | **un mapa o una fila completa lleva aire en las cuatro orillas** (2.5% del cuadro o más). La escena lo declara con `entero=(desde, [objetos])` y el `qc` lo rechaza si no cabe |
