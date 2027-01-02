# Audio — voz, aire, música y créditos

> Antes de generar voz o de mezclar.
> Se abre desde `CLAUDE.md`. Ahí está el mapa; aquí el detalle.

---

# 4. Audio: voz, aire y música

## Regla del aire (JP, 14 nov 2026 — oyó demasiadas pausas en el short de Nubank)
El cambio de pantalla **absorbe** la pausa del punto final, no se le suma: antes se encadenaban 0.6 s + 0.6 s y quedaba 1.2 s de
silencio entre TODAS las escenas (13 s muertos en un short de 88). Ahora el hueco es el mayor de los dos (`no_voice.py`), y la cola
después de la última palabra es de 1.4 s, no 2.2 (`build_timeline.py` → `TAIL`). Si un video se pasa de formato, lo primero que se
revisa es el aire, no el guion.

## Regla de la mezcla (JP, 19 nov 2026)
**La música va al 60% del nivel de la voz, medido, no a ojo.** Estaba en 8% y JP casi no la oía. Lo controla
`make_audio.py --musica N`, y la mezcla imprime el balance real en dB durante los tramos hablados: para las historias
3D, `--musica 2.50` da el 60%. El ducking de la historia es más suave que el de un short, para que la partitura no
desaparezca bajo la voz. Verifica siempre después de mezclar: pico por debajo de −0.5 dBFS y ninguna palabra con el
audio tapado.

## La partitura se ancla al FINAL, no a la escena 7 (JP, 20 nov 2026)
`music3d.py` se escribió para historias de 8 escenas y colgaba su acorde de cierre en `S(7)`. En la historia de
Kahneman, que acabó con 10 escenas, eso dejó **16 segundos de un órgano sostenido** después de que la música ya había
terminado: JP lo describió como "aturde". Ahora el arco se cuenta **desde el final** (`S(N-3)`, `S(N-2)`, `S(N-1)`) y
el acorde de cierre entra en `max(S(N-1), DUR - 5.5)`, así que dura ~5.5 s con cualquier número de escenas (con 8 da
exactamente lo mismo que antes). **Al cambiar el número de escenas, revisa el balance de la mezcla otra vez**: con la
partitura más densa al final, el mismo `--musica` subió del 61% al 71%.
Cómo se verifica sin oír: mide los ataques de piano por segundo en los últimos 20 s (`music3d.score(...)`, picos por
encima de 2.5× la media del segundo). Si los últimos segundos marcan "solo órgano", el cierre está colgado.

## El tiempo de un efecto es una FRACCIÓN, nunca segundos (27 nov 2026)

JP, oyendo la historia del interés compuesto: *"hay sonidos de más, de fondo, que no hacen sentido porque no hay
ningún cambio de escena ni nada."* No sobraban: **sonaban en la escena equivocada**.

En `story.js` cada escena declara `sfx: [[t, nombre, volumen?, duración?]]` y **`t` es una fracción de la escena
(0..1)**, porque `engine3d/player.js` la convierte con `t_absoluto = t0 + t × (t1 − t0)`. Yo los escribí en
segundos, así que `[[2.4, 'wave']]` se leyó como "240% de la escena" y cayó dos escenas más adelante. Nueve de
once efectos sonaban fuera de su sitio, incluido uno **después de que acababa el video**.

Cómo se comprueba en diez segundos, y hay que hacerlo siempre antes de mezclar: `build/sfx.json` trae el tiempo
ya convertido. Si algún efecto cae fuera de su `[t0, t1]`, están en segundos.

```python
for sc in json.load(open('build/sfx.json'))['scenes']:
    for e in sc['sfx']:
        assert sc['t0'] <= e[0] <= sc['t1'], f"{sc['id']}: {e[1]} se sale"
```

Y lo segundo que oyó JP: `make_audio.py` metía una **"ola" automática en CADA frontera de escena**, incluso entre
las marcadas `trans: 'cont'`, donde la cámara no corta. Nueve "whooshes" sin nada que los justifique. Corregido:
el `TIMELINE` ahora lleva `trans` y la ola **solo suena en cortes de verdad**, como ya mandaba la regla de la casa
("la ola solo va entre lugares distintos").

## `pace3d.py` deja una bandera que MATA la narración (27 nov 2026)

JP: *"tampoco hay audio, la narración ya no está."* Y era cierto: el MP4 llevaba música y nada más.

`pace3d.py` y `no_voice.py` escriben **`audio/NO_VOICE`** (es el flujo en el que JP graba encima), y
`make_audio.py` lo lee y **mezcla solo la cama musical**. Yo corrí `pace3d.py` nada más para regenerar
`narration.txt` con una frase cambiada, y de paso volvió a armar la bandera. Nadie la quitó, y el
render salió mudo de voz.

Corregido donde toca: **`process_voice.py` borra `NO_VOICE` al producir `voice.wav`**, porque llegar
ahí significa que sí hay voz. Y la comprobación de diez segundos antes de renderizar: `make_audio.py`
imprime `balance hablando: voz −X dB · música −Y dB` **solo cuando hay voz en la mezcla**. Si esa
línea no sale, el video va a salir sin narración.

## Regla de la toma única (JP, 17 nov 2026)
**La voz de IA se genera en UNA sola llamada, nunca por piezas.** Cada envío tiene su propia entonación y energía, así
que en los cortes se oye un cambio de voz; JP lo notó en el largo de Apple, justo donde terminaba cada pieza. El límite
de un envío son **5,000 caracteres**: si el guion no cabe, se recorta el guion, no se parte el audio. Ojo: `tts_prep.py`
parte en piezas para el flujo viejo; usa su texto concatenado con `\n\n` y mándalo completo. Y borra `voice_raw.mp3`
antes de reprocesar: `process_voice.py` lo reutiliza si existe y ignora las piezas nuevas.

## Regla de la voz de IA en historias 3D (19 nov 2026)
Una historia 3D con voz de IA **no usa `pace3d.py`** (que estima por sílabas para la voz de JP). Usa `scripts/voz3d.py`,
que sincroniza escenas y subtítulos con los tiempos reales de `build/whisper.json`. El flujo completo:
1. Sacar los `cap:` de story.js y convertir números a palabras **conservando la puntuación** (`¿ ? , .`): `spoken()` sola
   se come los signos y la voz pierde la entonación de pregunta. `voz3d.py` documenta el convertidor.
2. **Una sola llamada** a `vidiq_voiceover_generate` (regla de la toma única) → `audio/voice_raw.mp3`.
3. `storyboard.json` con `{"format":"long"}` en la carpeta, para que `process_voice.py` deje el ritmo natural
   (tempo 1.0, pausas amplias) en vez del recorte agresivo de short. Sin eso, la historia sale acelerada.
4. `voz3d.py <carpeta> --aire 0.7` — Francisco lee a ~162 palabras/min, demasiado rápido para una historia: `--aire`
   mete silencio **entre escenas, nunca dentro de una frase**, y deja ~145 palabras/min.
   Tres cosas que costaron varias vueltas y por eso están como están (19–20 nov 2026):
   - Los límites entre escenas salen de la **alineación con difflib**, no de contar palabras por escena. Whisper no
     parte igual que el guion (oye "Amostversky", escribe "1979" donde el guion dice el año en palabras), así que
     contar desplazaba los cortes a media frase y el silencio caía dentro de una palabra.
   - El corte se **pega al punto más callado de la onda** cerca del límite: los tiempos de whisper son aproximados y
     la cola de la última palabra suele seguir sonando después de su t1.
   - Si no hay ningún punto callado cerca, ese corte **se salta**. Mejor una escena sin aire que una palabra partida.
   Al final `voz3d.py` verifica que toda palabra **anclada** tenga audio donde dice tenerlo y truena si no. Solo las
   ancladas: las interpoladas no tienen tiempo real contra el cual comparar y daban falsas alarmas.
5. `make_audio.py` → `render3d.js`.
**Pendiente de calibrar con el oído de JP (20 nov 2026):** JP trajo tres shorts de referencia que le gustan y los tres
van mucho más rápido que nosotros — **190, 177 y 197 palabras/min** — y el de 197 no es un arranque: son 150 palabras en 46 s del video
completo, el de las 206 mil likes —, contra las **145**
que deja `--aire 0.7`. Tres de tres ya es un patrón, no una muestra. El `0.7` lo elegí yo por criterio propio y la
evidencia dice que me quedé corto. **No lo cambio sin que JP oiga las versiones**, porque es su canal y su oído; y
probarlo es gratis: `--aire` se aplica sobre `voice.wav`, que sale de `voice_raw.mp3`, que ya está pagado.
Ojo: `--aire` se aplica una sola vez sobre `voice.wav`; para repetirlo hay que volver a correr `process_voice.py`.

## Cambiar solo el audio no exige volver a renderizar (20 nov 2026)
Si el arreglo es de mezcla —nivel de música, aire, partitura— el video no cambia. Se rehace `make_audio.py` y se
sustituye la pista con `ffmpeg -i video.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k
-shortest salida.mp4`. El flujo de video se copia tal cual, así que son segundos en vez de los ~35 min de un render.

---

## La cama de un SHORT necesita `--musica` explícito (11 dic 2026)
`make_audio.py` sin el flag deja la cama de un short **al 7% de la voz**, que es exactamente el
defecto que JP marcó el 19 nov ("estaba en 8% y casi no la oía"). El `2.50` documentado es de las
**historias 3D**; en un short no aplica, porque `cama_mul` solo se usa cuando `MUS` no es `None`.
- Medido en el short del 11 dic: **`--musica 8.2` → 60% exacto.**
- **No se copia el número: se mide.** La línea `balance hablando: … música a N% de la voz` sale en
  cada mezcla. Si no dice ~60%, se ajusta y se vuelve a mezclar — es gratis y no toca el render.

---

# 5. Producción: calendario, aprobaciones y créditos

## La voz de un short NO se acelera (JP, 1 ene 2027)
*"Como que está hablando muy rápido, ¿no? ¿Qué pasó con las pausas y todo eso que ya teníamos antes?"*

Dos causas, las dos mías, las dos con arreglo fijo:

**1. El tempo.** `process_voice.py` en formato short apunta a una **duración** (~56 s) y estira la voz
hasta **1.10x** para que quepa. Francisco ya lee a ~162 pal/min; a 1.10 van ~178. Se veía en
`build/whisper.json`: `"tempo": 1.1`.
→ **Siempre con `--wpm`**, que hace que el tempo apunte a un **ritmo hablado** y no a una duración:
`process_voice.py <carpeta> --wpm 155 --aire 0.55`. En el ranking del 1 de enero dejó tempo **0.898x**
—más lento que la locución original— y 83 s de video.
→ **Puerta:** si `whisper.json` trae `tempo` > 1.0, el guion es largo para la duración objetivo. Se
recorta el guion. No se acelera la voz.

**2. El aire entre escenas.** Bajé el MP3 **combinado** de vidIQ, que pega las líneas sin silencio.
→ La respuesta viene con las líneas separadas: **`result.lines[].audioUrl`**, una por escena. Se
guardan como `audio/voice_part1.mp3`, `voice_part2.mp3`… y `process_voice.py` las une metiendo aire
entre ellas (y `--aire` lo ensancha). Cuesta lo mismo: `scriptLines` cobra todas las líneas juntas.

**Nota sobre las 190 pal/min de referencia (20 nov 2026):** los tres shorts que JP trajo como ejemplo
iban a 190, 177 y 197 pal/min y yo anoté que me quedaba corto con `--aire 0.7`. Hoy JP dijo lo
contrario oyendo el nuestro. **Manda su oído sobre el mío y sobre la estadística:** en velocidad de
locución ganan las pausas, y lo que media rápido en pal/min no es lo mismo que una pista acelerada al
1.10x, que suena comprimida aunque el conteo salga igual.

## Costo real de la voz (medido el 1 ene 2027)
Un monólogo de ~300 caracteres costó **14 créditos**, no 28: la herramienta anuncia 28 como máximo por cada 1,000 caracteres.
Un **diálogo** de 306 caracteres costó **4** (1 por cada 100). Las etiquetas de actuación van en inglés y entre corchetes
(`[excited]`, `[whispers]`): se actúan, no se leen. 

## LA VOZ DEL CANAL: Francisco actuado (JP, 1 ene 2027: "Vámonos por la voz C")
JP la eligió a ciegas entre tres. Vale para todos los formatos, también largos (Daniel queda retirado).
- **Una sola llamada** con `script` (no `scriptLines`, no piezas), voz `EK54is7sa3aPFLD9BwCC`.
- **UN TONO POR MUNDO** *(JP, 2 ene 2027: "siempre que haya un cambio de mundo, ahí puedes cambiar de tono; si no, hay que mantener uno")*. El ánimo del gancho se
  sostiene en todo el gancho: la misma etiqueta (`[cheerful]`) se repite al inicio de cada frase suya, porque sola se apaga a las dos frases. Del cuerpo en
  adelante, sin etiquetas o una suave (`[curious]`) donde cambia el mundo. Nada de `[whispers]`, `[excited]` ni signos de admiración sueltos a media idea.
- **Las preguntas de una palabra se caen de tono** («¿Regalo?» bajó 11 semitonos): se escriben completas («¿Entonces fue un regalo?»).
- **Puerta:** `.venv/bin/python blender3d/voz.py <mp3> <carpeta> "palabras guía" --mundos 0,4,6…` mide cada frase, hace `voice.wav` y `palabras.json`. Si no dice
  TONO PAREJO, se reescribe la frase que falla y se pide otra toma (14 créditos; el refri salió en tres).
- **Se escribe para actuarse:** puntos suspensivos, comas, preguntas completas. Números con letra en lo que se manda a la voz.
- **No se acelera ni se estira** (`process_voice.py` no se usa con esta voz). Solo volumen: `loudnorm` a −16. El ritmo lo pone la actuación:
  el short del refri salió en 51.9 s para 147 palabras (~170 por minuto) con pausas de verdad.
- El tiempo de cada palabra sale de la transcripción (`build/palabras.json`) y **las escenas se cortan donde cambia la idea**, no al revés.
- Esto sustituye lo de arriba sobre `--wpm`, `--aire` y las piezas por escena: eso era para la voz plana.

## LA CANCIÓN DE CADA VIDEO (JP, 2 ene 2027)
*"La música de fondo no me encanta, eso era para los videos pasados… crear una canción diferente según el video, y que haga sentido."*
- **Una canción original por video**, instrumental, que suene al lugar donde pasa la historia (la tiendita: cumbia de barrio). Va en `audio/musica.mp3`.
- Se hace con `vidiq_audio_generate` (`lyria_3_pro`, instrumental): **25 créditos**. Como pasa de 20, el costo va en el mensaje del lunes y se aprueba junto con el guion.
- **Es una BANDA SONORA, no un fondo** *(JP, 2 ene 2027: "que haga todo el sentido del mundo, cada escena, con cada tono… que sea literal como un soundtrack diseñado
  para el video en sí. Y eso mismo para todos los videos")*. El pedido se escribe DESPUÉS de tener la voz, con los segundos reales y una línea por escena: qué siente y qué
  instrumentos suenan, con un tema corto que es del personaje y vuelve cambiado. Plantilla del pedido: `videos/2027-01-08-REFRI/musica.md`.
- `blender3d/partitura.py videos/<id> --mapa` enseña la canción compás por compás; en `montaje.json` va `partitura`, un renglón por corte. Sale con error si un cambio de
  escena no cae en un golpe o si un tramo se estira más de 6%.
- Se mezcla con `.venv/bin/python blender3d/sonido.py videos/<id>`: 10–18% de la voz mientras habla y más arriba en las pausas.
- **Canciones famosas, no desde aquí:** la biblioteca con licencia de Shorts solo se puede poner a mano en la app de YouTube. Un video que se sube ya con la
  canción pegada puede recibir un reclamo de derechos, y la ganancia se va al dueño o lo bloquean.
