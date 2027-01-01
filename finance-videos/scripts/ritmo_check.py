#!/usr/bin/env python3
"""Revisa ESCENA POR ESCENA que el video se pueda seguir con los ojos.

    python3 scripts/ritmo_check.py videos/<id>          # sobre el storyboard (antes de la voz)
    python3 scripts/ritmo_check.py videos/<id> --real   # sobre build/timeline.json (tiempos reales)

Nace de tres reglas que pidió JP el 11 dic 2026 viendo el short de ese día, y que
`script_check.py` no podía cazar porque solo miraba el total del video:

  1. NINGUNA escena dura menos de 7 segundos. En ese short 7 de 9 escenas bajaban
     de 7 s y la más corta era de 3.5 s: "no me podía ni detener a ver las escenas
     de qué eran".
  2. TODA escena lleva un visual: una gráfica, un número que crece, una foto, un
     icono en movimiento. Nunca solo texto. En ese short 2 escenas eran puro texto.
  3. Nadie habla a más de 165 palabras por minuto dentro de una escena. Ahí había
     escenas a 239.

Cuenta como visual: una gráfica, una curva de precio, columnas, un medidor, un número
que crece, UNA FÓRMULA DIBUJADA (tipo `formula`), una foto real, un logo o un icono en
movimiento. NO cuenta: texto grande, por bien maquetado que esté.

Por qué el mínimo son 7 s y no 5: a 150 palabras/min (el ritmo cómodo del canal)
7 s son ~18 palabras, que es una frase entera con su respiración. Por debajo de eso
la escena cambia antes de que el ojo termine de leer el rótulo.
"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from no_voice import spoken


def palabras(say):
    """Cuántas palabras se DICEN de verdad.

    Contar los tokens del guion subestima cualquier escena con cifras: "50%" es un token
    y se dice "cincuenta por ciento", que son tres. Es la regla de los números del proyecto
    ("nunca calcules tiempos por caracteres") aplicada aquí, y en la primera versión de este
    script se me olvidó: una escena de "Cae 90%. Sube 900%" parecía de 4 palabras y son 10.
    """
    return sum(len(spoken(tok).split()) for tok in (say or '').split())

MIN_SEC = 7.0          # duración mínima de una escena (JP, 11 dic 2026) — ESTA es la regla dura
# El ritmo hablado es una GUÍA, no la regla, y el tope subió de 165 a 190 el 11 dic 2026.
# JP corrigió en las dos direcciones el mismo día: primero "va sumamente rápido" (el video
# atropellaba con escenas de 3.5 s) y, tras bajar la voz a 143 pal/min, "ahora va demasiado
# lento, incluyendo la voz". Lo que cansa no son las palabras por minuto: son los CORTES.
# Sus tres shorts de referencia van a 190, 177 y 197 pal/min y cortan poquísimo; con escenas
# de 7 s o más, 190 se sigue a la perfección. Y la voz nunca se frena con atempo para cumplir
# un número: alentar a Francisco un 16% se oye como una grabación trabada.
WPM_META = 185.0       # ritmo real de la voz: con esto se calculan los segundos estimados
WPM_MAX = 190.0        # por encima de esto sí atropella
TEMAS_NEGROS = {'negro', 'black', 'dark', 'noir'}   # fondos prohibidos (JP, 1 ene 2027)
MIN_WORDS = 18         # 7 s a 150 palabras/min

# Tipos de escena que YA son un visual: la gráfica o la foto es la escena.
# Solo tipos que el motor DIBUJA de verdad (comprobado contra engine/engine.js):
# una lista aspiracional daría un visto bueno falso.
TIPOS_VISUALES = {
    'curva', 'columnas', 'bars', 'ranking', 'metric', 'waterfall', 'price',
    'tabla', 'ronda', 'company', 'photo', 'news', 'zoom', 'formula', 'pie',
    'escalera',
}
# Tipos que son un rótulo: solo cuentan como visual si traen una de estas claves.
CLAVES_VISUALES = (
    'bg_image', 'image', 'logo', 'logos', 'flags', 'icon', 'iconos',
    'prop', 'points', 'rows', 'value', 'big', 'vineta', 'num', 'den', 'slices',
    'pasos',
)


def visual_de(s):
    """Devuelve el nombre del visual de la escena, o None si va desnuda."""
    if s.get('type') in TIPOS_VISUALES:
        return s['type']
    for k in CLAVES_VISUALES:
        if s.get(k):
            return k
    return None


def revisa(vdir, real=False):
    if real:
        t = json.load(open(os.path.join(vdir, 'build', 'timeline.json')))
        escenas = [(s, s['t1'] - s['t0']) for s in t['scenes']]
        fuente = 'tiempos reales de la voz'
    else:
        sb = json.load(open(os.path.join(vdir, 'storyboard.json')))
        escenas = [(s, palabras(s.get('say')) / WPM_META * 60) for s in sb['scenes']]
        fuente = f'estimado a {WPM_META:.0f} palabras/min'

    print(f'{len(escenas)} escenas · {fuente}\n')
    print('  #  tipo         dur     pal   pal/min  visual')
    fallos = []
    total_w = total_d = 0.0
    for i, (s, d) in enumerate(escenas, 1):
        w = palabras(s.get('say'))
        wpm = w / d * 60 if d > 0 else 0
        vis = visual_de(s)
        total_w += w
        total_d += d
        marcas = ''
        if d < MIN_SEC:
            marcas += ' ⏱'
            fallos.append(f'escena {i} ({s["type"]}): dura {d:.1f} s, el mínimo son {MIN_SEC:.0f}. '
                          f'Necesita al menos {MIN_WORDS} palabras habladas (tiene {w}) o fundirse con la de al lado.')
        if not vis:
            marcas += ' 👁'
            fallos.append(f'escena {i} ({s["type"]}): no tiene ningún visual, es solo texto. '
                          f'Ponle una gráfica, una foto, un icono en movimiento o un número que crezca.')
        if wpm > WPM_MAX:
            marcas += ' 🏃'
            fallos.append(f'escena {i} ({s["type"]}): va a {wpm:.0f} palabras/min, el tope son {WPM_MAX:.0f}. '
                          f'Quítale palabras o dale más segundos.')
        # FONDO NEGRO: PROHIBIDO (JP, 1 ene 2027). "Eso nunca debe pasar. Tiene que siempre estar el
        # fondo de los colores institucionales o en todo caso una foto, pero nunca en negro." Se
        # comprueba aquí, en la primera puerta, para no depender de que me acuerde al maquetar.
        if str(s.get('theme', '')).strip().lower() in TEMAS_NEGROS:
            marcas += ' ⬛'
            fallos.append(f'escena {i} ({s["type"]}): fondo negro, y el negro está prohibido. '
                          f'Usa "sand" o "blue", o una foto de fondo con bg_image.')
        print('  %-2d %-11s %5.1f s %5d %8.0f  %s%s'
              % (i, s['type'], d, w, wpm, vis or '— SOLO TEXTO', marcas))

    glob = total_w / total_d * 60 if total_d else 0
    print(f'\ntotal: {total_d:.0f} s · {int(total_w)} palabras · {glob:.0f} palabras/min global')
    cortos = sum(1 for _, d in escenas if d < MIN_SEC)
    desnudas = sum(1 for s, _ in escenas if not visual_de(s))
    print(f'escenas por debajo de {MIN_SEC:.0f} s: {cortos} · escenas sin visual: {desnudas}')

    if fallos:
        print('\n❌ ' + f'{len(fallos)} cosas que arreglar antes de gastar voz:')
        for f in fallos:
            print('   · ' + f)
        return False
    print('\n✅ Ritmo y visuales en regla: toda escena pasa de '
          f'{MIN_SEC:.0f} s, lleva visual y va por debajo de {WPM_MAX:.0f} palabras/min.')
    return True


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(0 if revisa(sys.argv[1], '--real' in sys.argv) else 1)
