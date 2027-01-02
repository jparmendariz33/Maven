# Taller 3D realista

JP, 1 ene 2027: *"que parezcan lo más humanos posible o lo más realistas posibles, manteniendo este diseño 3D… dar un paso
más allá"*. Los muñecos anteriores (`engine3d/`) están hechos de cápsulas; estos son personas: cuerpo, piel, pelo de hebras,
ropa, gestos y labios que siguen la voz. Siguen siendo 3D estilizado: cabeza y ojos grandes, sin imitar a nadie real.

## Instalar (una vez por contenedor)
```
bash blender3d/instalar.sh                     # ~3 GB en ~/.costa3d, fuera del repo
export COSTA3D=~/.costa3d BLENDER_USER_RESOURCES=~/.costa3d/home
```

## Usar
```
ffmpeg -i voz.mp3 -ac 1 -ar 16000 -f f32le voz.f32
.venv/bin/python blender3d/labios.py voz.f32 12 "El texto exacto de la línea" labios.json
LABIOS=labios.json $COSTA3D/v/bin/python blender3d/escena_prueba.py 540 960 8 1 salida/ 5,12,31   # cuadros sueltos
LABIOS=labios.json $COSTA3D/v/bin/python blender3d/escena_prueba.py 720 1280 10 1 salida/ 0-27    # un tramo
CARA=1 …                                                                                          # solo el recorte de la cara
```
Argumentos: ancho, alto, muestras, paso, carpeta, y cuadros (`a-b` o `a,b,c`). Si un cuadro ya existe, lo salta: un render
cortado se retoma con el mismo comando.

## El flujo de un video (desde el 1 ene 2027)
Cada video tiene `escenas.py` (una función por escena) y `montaje.json` (texto, fuentes, efectos). **Plantilla: `videos/2027-01-08-REFRI/`.**
```
python3 blender3d/taller.py prueba videos/<id> e3 8.5,9.2   # cuadros sueltos, ~7 s cada uno
python3 blender3d/taller.py qc     videos/<id>              # LA PUERTA: sin esto limpio, render se niega
python3 blender3d/taller.py render videos/<id>              # se retoma solo si se corta
python3 blender3d/taller.py hoja   videos/<id>              # 24 cuadros ya con subtítulos y fuentes
python3 blender3d/taller.py monta  videos/<id>              # el MP4
```
Un short de 55 s a 30 cuadros por segundo son 1,656 cuadros: unas 4 horas y media de render con 4 núcleos, en dos carriles. Se hace una vez, y no se abre otro Blender pesado mientras tanto (se llena la memoria).

## Datos como objetos (`datos.py`): así se ven ahora las gráficas
| Antes (2D) | Ahora | Pieza |
|---|---|---|
| Cifra gigante sobre fondo plano | Cartel sólido parado en la escena | `cartel` |
| Columnas | Pilas de monedas, 1 moneda = una cantidad redonda que se dice | `pila` |
| Ranking de barras | Una repisa por puesto, con su ficha y su rollo de monedas | `repisas` |
| Estado de resultados (cascada) | Las mismas repisas: cada resta empieza donde acaba lo que queda | `repisas(cascada=True)` |
| Curva | Listón de madera con patas y una moneda que rueda por encima | `liston` |
| Pastel | Rueda que se parte en rebanadas, con el cartel afuera | `rueda_queso` |
| Escalera | Escalones de madera; arriba cabe un personaje | `escalones` |
| Mapa | Maqueta de México con objetos encima | `mexico.json` + `mini_refri`, `mini_tienda` |
| Fecha o catalizador | Calendario de pared | `calendario` |
| Precio o etiqueta | Etiqueta de cartón con cordón | `etiqueta` |

Todas están probadas en `escena_datos.py` (`ranking`, `curva`, `cascada`, `pastel`, `escalera`, `fecha`, `anfitrion`).
**El cartel nunca se sienta sobre la pieza:** va arriba, al lado o afuera. `revisa()` comprueba en cada cuadro que nada
quede bajo la firma, la fuente o los subtítulos (también mientras el letrero crece) y que ningún objeto lo atraviese; lo tapado, cada cuarto de segundo. Si algo cae detrás, el letrero va por delante (y = −.27 con pilas en y = −.05).
**Un mapa o una fila que debe verse completa** se declara en la escena con `entero=(desde, [objeto, …])`: el `qc` la rechaza si queda a menos de 2.5% de cualquier orilla.

## Qué hay en cada archivo
| Archivo | Qué hace |
|---|---|
| `taller.py` | El comando único: prueba, control, render, hoja y montaje |
| `rodaje.py` | Actores con poses clave, cámara, el control `revisa()` y las zonas reservadas (`ZONAS`) |
| `datos.py` | Los datos como objetos (tabla de arriba) |
| `voz.py` | La puerta de la voz: tono de cada frase, `voice.wav` y `palabras.json` |
| `sonido.py` | Voz + efectos + la canción de ese video |
| `monta.py` | Firma, subtítulos con la voz, fuente de cada cifra y audio → MP4 |
| `gente.py` | La fábrica: persona, piel, pelo, ojos, párpados, ropa, gestos, poses por dirección del mundo, actuación con poses clave |
| `reparto.py` | Los personajes con nombre. Hoy: **Doña Lety**, 60 y tantos, dueña de la tiendita; **Beto**, el refresquero; y **JP** (`jp()`, prototipo: no sale hasta que él lo apruebe) |
| `tienda.py` | El escenario de la tiendita, sus luces y la calidad del render |
| `labios.py` | Voz → forma de la boca, cuadro por cuadro |
| `escena_prueba.py` | La escena de Lety presumiendo su refri: la plantilla para las siguientes |
| `mide_ojo.py` | Comprueba que ningún punto de la piel se meta en el ojo (en reposo, al parpadear y al mirar de lado) |

## Lo que ya costó aprender
- **Los párpados se apoyan en el ojo** (`parpados()`, al final de la receta del personaje). Al agrandar los ojos, 384 puntos de
  la piel quedaban dentro y el blanco se salía por la orilla.
- **El ojo gira 20° como máximo.** Más que eso, voltea la cabeza: de perfil se le iba la pupila.
- **Las posiciones se piden por dirección del mundo** (`mano(p,'L',(x,y,z))`), nunca por ángulos locales del hueso.
- La cara de MakeHuman es la base MÁS las claves de edad y complexión: para medirla se usa la malla evaluada.
- La utilería va sin marcas. Un letrero que la cámara corta se quita o se encuadra completo.
- Un cuadro de 540×960 tarda de 6 a 8 s; uno de 720×1280, de 10 a 28 s según la escena. **Se anima a 30 cuadros por segundo** (JP vio trabado el de 12): un short de 55 s son ~1,650 cuadros y unas 4.5 horas. Se deja corriendo de noche.
- **Si cambia la voz, no se tocan las escenas:** `tiempo.json` lleva cada segundo del video al segundo en que se escribió la escena.

Cuerpos, ropa, pelo, texturas y objetos son CC0 (MakeHuman y Poly Haven): uso comercial libre y sin crédito obligatorio.

## La cara: lo que hizo que dejara de parecer muñeca (1 ene 2027)
- **Córnea aparte** (`cornea()`): una esfera transparente y pulida sobre el ojo. Sin ella, el ojo se ve mate y sin vida.
- **La chispa de luz la recibe solo la córnea** (`light_linking`). Cuando iluminaba todo, lavaba el iris y la pupila se veía gris.
- **El globo del ojo va liso:** el iris hundido de MakeHuman se veía de lado como una franja que partía la pupila.
- **La mirada sube 11°**, porque el hueco del párpado queda más arriba que el centro del ojo.
- **Sin pestañas de abajo** (`sin_pestana_baja()`): con los ojos abiertos parecían púas.
- **La edad se hace con relieve** (`arruga` en `piel_mat`): los surcos de la foto de piel se vuelven sombra.
- Revisa SIEMPRE la cara de cerca (`CARA=1`) en cinco momentos: reposo, parpadeo, sorpresa, de perfil y sonrisa.

## Beto el refresquero y la calle (1 ene 2027)
- `reparto.py → beto()`: gorra (`gorra`), bigote de hebras que sigue al labio (`bigote` + `bigote_sigue` **después de cada `cara()`**) y panza.
- `calle.py → calle()`: fachada pintada, toldo, azotea con tinaco, varillas y ropa tendida, poste con cables, papel picado, banqueta y
  jacarandas en flor. Va delante de `tienda(frente=-2.0)`, así que por la puerta se ve la tienda de verdad. `sol()` pone el cielo y la luz de la tarde.
- Ejemplo completo: `escena_calle.py W H muestras salida.png` (armado ~50 s; 1080×1920 a 12 muestras, ~2 min). `CAJA="(x0,x1,y0,y1)"` renderiza solo un pedazo.
- **La piel bajo la ropa se borra** (`quita_piel`): si existe, tarde o temprano se asoma por la tela.
- El letrero de la fachada es texto 3D: nada se le pone encima, y el papel picado y los cables pasan por arriba de él.
