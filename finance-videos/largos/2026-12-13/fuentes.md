# Fuentes · Largo del 13 de diciembre de 2026 · La burbuja puntocom

Bajadas y verificadas el **7 de diciembre de 2026**. Cada cifra se puede reproducir con el comando
que viene abajo.

## Índice Nasdaq Composite (^IXIC)

Serie diaria de cierres, Yahoo Finance:

```
python3 scripts/fetch_series.py "^IXIC" 1999-01-01 1d salida.json
python3 scripts/fetch_series.py "^IXIC" 1995-01-01 1mo salida.json
```

| Dato | Cifra |
|---|---|
| Cierre del 2 de enero de 1995 | 755.20 |
| **Máximo de cierre: 10 de marzo de 2000** | **5,048.62** |
| Multiplicador 1995 → pico | ×6.68 (se dice "seis punto siete") |
| **Mínimo de cierre: 9 de octubre de 2002** | **1,114.11** |
| Caída pico → fondo | **−77.93%** |
| Primer cierre por encima del máximo: **23 de abril de 2015** | 5,056.06 |
| Tiempo en recuperar | **15.1 años** |

De $10,000 al pico quedaban $2,207 en el fondo (10,000 × 0.2207). **Va rotulado `ilustrativo`**: es
aritmética sobre el índice, no el rendimiento de un producto real.

## Amazon (AMZN)

Precios: misma serie diaria de Yahoo, **ajustados por splits** (incluye el 20:1 de 2022; por eso el
pico sale en $5.33 y no en los ~$106 nominales de 1999). El porcentaje no cambia con el ajuste.

| Dato | Cifra |
|---|---|
| Máximo: 10 de diciembre de 1999 | $5.33 |
| Mínimo: 28 de septiembre de 2001 | $0.30 |
| Caída | **−94.4%** |
| Volvió a su máximo: 23 de octubre de 2009 | **9.9 años** |
| Cierre del 4 de diciembre de 2026 | $254.52 = **×47.8** sobre el pico de 1999 |

**Pérdida neta del año 2000 — fuente primaria:**
SEC, formulario **10-K405** presentado el **23 de marzo de 2001**, número de acceso
**0001032210-01-500087**, documento `d10k405.txt`.
Estado de resultados: `Net loss ... $(1,411,273)` en miles de dólares = **$1,411 millones**.
(El mismo estado da 1999: $(719,968) miles, y 1998: $(124,546) miles.)

```
https://www.sec.gov/Archives/edgar/data/1018724/000103221001500087/d10k405.txt
```

## Cisco (CSCO)

| Dato | Cifra |
|---|---|
| Máximo: 27 de marzo de 2000 | $80.06 |
| Mínimo: 8 de octubre de 2002 | $8.60 |
| Caída | **−89.3%** |
| Volvió a su máximo: **10 de diciembre de 2025** | **25.7 años** |
| Cierre del 4 de diciembre de 2026 | $109.46 = **+36.7%** sobre el pico de 2000 |

⚠️ **Los 25.7 años son de PRECIO, no de rendimiento total.** Cisco paga dividendo desde 2011, así
que un inversionista que los reinvirtió recuperó antes. **En pantalla va `solo precio · sin
dividendos`** en las dos escenas donde sale la cifra (la 1 y la 30). Sin esa marca, el número engaña.

En el guion se dice "cuarenta por ciento más" por +36.7%: es redondeo hacia arriba de menos de cuatro
puntos y la frase va acompañada del número exacto en pantalla.

## Nvidia (NVDA)

**Utilidad neta del año fiscal 2026, cerrado el 25 de enero de 2026: $120,067 millones de dólares.**

Fuente primaria: SEC, datos XBRL del 10-K, concepto `us-gaap:NetIncomeLoss`.

```
https://data.sec.gov/api/xbrl/companyconcept/CIK0001045810/us-gaap/NetIncomeLoss.json
```

Para dar escala, del mismo origen: año fiscal 2024, $29,760 millones; 2025, $72,880 millones.

## Lo que se buscó y NO se publica

- **Múltiplos de valuación.** Para comparar "qué tan caro está" lo natural era el CAPE de Shiller.
  Las fuentes consultadas el 7 de diciembre dan, para el mismo mes, **37.3 · 37.77 · 39.37 · 39.4**.
  Por la regla del número que no se puede verificar, una dispersión así es alerta roja, no un dato.
  Se bajó la hoja original de Robert Shiller
  (`https://img1.wsimg.com/blobby/go/e5e77e0b-59d1-44d9-ab25-4763ac982e53/downloads/ie_data.xls`,
  autor `RShiller`) y está guardada en **septiembre de 2024**: sirve para el pico de 1999, no para
  hoy. **Se omite toda comparación de múltiplos** y el video compara en cambio algo verificable: si
  las empresas ganan dinero o no.
- **"Cisco fue la empresa más valiosa del mundo en marzo de 2000."** Se cita en todos lados y es casi
  seguro cierto, pero no se encontró fuente primaria. No se dice.
- **Cuánto se invierte hoy en centros de datos.** Las estimaciones varían demasiado entre casas de
  análisis. Se dice el hecho cualitativo, sin cifra.

## Conflicto de interés

- `plan/clientes-agencia.md` está vacío: ninguna de las empresas del video es cliente de la agencia.
- `plan/posiciones-jp.md` lista GAP y Mercado Libre. **Ninguna sale en este video**, así que no hay
  nada que declarar en pantalla.
- Las tres empresas nombradas (Amazon, Cisco, Nvidia) cotizan en bolsa, como pide la regla.
