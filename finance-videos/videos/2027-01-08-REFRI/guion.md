# «La cuenta de la calle» 1 · El refri que Coca le presta a la tiendita

**Formato:** short 3D realista (`blender3d/`), 9:16, 50–58 s · **Publica:** viernes 8 de enero de 2027, 19:00 CDMX, si JP lo aprueba
**Estado:** guion, fuentes y cuadro real (`cuadro.jpg`, hecho con `blender3d/escena_calle.py`) listos. Falta el OK de JP. No se ha gastado voz ni render.
**Empresa:** Arca Continental (BMV: AC). JP no tiene posición declarada. **Por confirmar con JP:** si la agencia Costa Studio
trabaja o ha trabajado con Coca-Cola, Arca Continental o FEMSA (`plan/clientes-agencia.md` está vacío). Si la respuesta es sí, se declara.

## El ángulo
- **Lo que todos creen:** el refri es un regalo.
- **Lo que casi nadie sabe:** es un préstamo con nombre legal, la luz la paga la tienda, y en diez años esa luz cuesta casi el
  doble que el refri. Y desde 2007 hay un compromiso de Coca-Cola de no exigir exclusividad a los pequeños comercios.
- **Lo justo:** comprar uno propio tampoco ahorra la luz. El trato le quita a Doña Lety un gasto de ~26 mil pesos. Por eso es dilema
  y no denuncia.

## Guion (150 palabras, 825 caracteres)
| # | Quién | Lo que se oye | Lo que se ve | Marcador |
|---|---|---|---|---|
| 1 | Beto | *(esfuerzo)* «¡Ahí le va, Doña Lety!» | Beto mete el refri de un empujón. Cae y tiembla todo el anaquel | |
| 2 | Lety | «¡Y no me costó ni un peso! Me lo prestó el refresquero.» | Lety palmea el refri, orgullosa | **Le costó $0** |
| 3 | Narra | «Comprarlo, no. Pero en diez años, la luz de ese refri suma unos cuarenta y ocho mil pesos. Casi el doble de lo que vale nuevo.» | El cable se enchufa solo; el medidor de la pared empieza a girar. Lety voltea despacio hacia él | **Luz: $48 mil en 10 años** |
| 4 | Narra | «Se llama comodato: el refri sigue siendo de la embotelladora. La tienda pone el espacio y la luz.» | Detalle: una etiqueta "Prestado" cuelga de la puerta. Beto la acomoda con cariño | |
| 5 | Narra | «¿Y qué gana la embotelladora? Que el refresco se venda frío. Arca Continental, que embotella Coca-Cola, tiene cuatrocientos ochenta y cinco mil refris prestados en México. Más refris que tiendas a las que visita.» | La cámara sale a la calle y sube: en cada esquina se prende un refri | **485,000 refris · 358,209 puntos de venta** |
| 6 | Narra | «Y algo que casi nadie le cuenta: en dos mil siete, Coca-Cola se comprometió ante la autoridad de competencia a no exigirle exclusividad a los pequeños comercios.» | Lety mira a Beto. Beto mira al techo | **Compromiso de 2007** |
| 7 | Narra | «Ahora, si Doña Lety compra el suyo, paga la misma luz… más veintiséis mil pesos del refri.» | Dos refris lado a lado, cada uno con su cuenta | **Prestado $48 mil · Propio $74 mil** |
| 8 | Lety | «¿Entonces qué hago? ¿Me lo quedo, o junto para el mío?» | Lety, a cámara, con la mano en la puerta | *Contenido educativo. No es asesoría financiera.* |

## Tabla de verdad
| Cifra | Estado | Fuente primaria | Cómo entra |
|---|---|---|---|
| 485 mil refrigeradores en comodato en México | Hecho, al 31 dic 2025 | Arca Continental, Reporte Anual BMV 2025, p. 99 | "Tiene 485 mil refris prestados en México" |
| Más de 358,209 puntos de venta visitados | Hecho, misma fecha | Mismo reporte, p. 99 | "Más refris que tiendas a las que visita" (1.35 por punto de venta) |
| Los refris se colocan en comodato | Hecho | Mismo reporte, p. 101 | Escena 4 |
| La temperatura es "parte vital en la estrategia" | Hecho | Mismo reporte, p. 101 | Sostiene la escena 5 |
| El comodato es gratuito y se devuelve; los gastos ordinarios de uso son de quien lo recibe | Ley | Código Civil Federal, arts. 2497 y 2508 | Escena 4. Que la luz sea gasto ordinario es interpretación: el contrato puede decir otra cosa |
| Consumo 3.291 kWh por día | Ficha comercial | Imbera VR17, código 1024175, ficha del distribuidor Equipamiento Élite | Supuesto rotulado |
| $3.4298 por kWh, sin IVA | Hecho, nov 2026 | DOF, Tarifas Finales del Suministro Básico desde el 1 nov 2026, PDBT, División Golfo Norte | Supuesto rotulado. **Revisar si ya salió la de enero antes del render** |
| $48 mil en 10 años | **Cálculo propio** | 3.291 × 365 × 10 × 3.4298 × 1.16 = **$47,791** | Rotulado con su supuesto |
| El refri nuevo vale ~$26 mil | Precio de tienda, ene 2027 | Mismo modelo: $25,978 (Equipamiento Élite) y $27,079 (Torrey Store), con IVA | "Más veintiséis mil pesos" |
| Propio: $74 mil | Cálculo propio | 47,791 + 25,978 = **73,769** | Redondeado |
| Diez años | Hecho | Vida útil contable de "refrigeradores y equipo de venta", p. 343 | Justifica el plazo |
| Compromiso de no exclusividad | Hecho, 17 jul 2007 | CFC, Comunicado 07-2007 | En pasado, con el año. **No se afirma que siga vigente**: la vigilancia era por cinco años |

**Supuesto en pantalla (escena 3):** "Supone 3.3 kWh al día y la tarifa de negocio de CFE en el noreste (nov 2026), con IVA y sin cambios de precio."
Según la región, la misma cuenta va de $45 mil a $59 mil.

## Lo que NO se dice
- Que Coca-Cola prohíbe meter otras marcas al refri: no hay contrato verificado. La multa de 2000 por exclusividad quedó sin efecto
  con el amparo de la Suprema Corte en 2010; no se menciona.
- Cuánto gana la tienda por refresco frío: no encontré fuente primaria.
- Nada sobre comprar o vender acciones de AC.

## Imagen
Utilería sin marcas ni logos: refri rojo liso. Encuesta de la semana: «¿Refri prestado o propio?»
