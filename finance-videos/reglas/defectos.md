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
