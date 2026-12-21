# ATLAS BET WATCHER 2.0 — Preview privada

Esta rama contiene una primera interfaz de trabajo; no reemplaza la versión pública 1.3.3.

## Funciones implementadas
- Interfaz móvil centrada en radar y selección de eventos.
- Conexión con el Cloudflare Worker existente mediante URL y token.
- Consulta de eventos prepartido (máximo siete días) y cuotas.
- Registro Atlas Live de operaciones reales de la sesión.
- Detección exploratoria de precios atípicos: exige al menos tres operadores activos y recientes para la misma referencia mercado/resultado; etiqueta el hallazgo como posible anomalía, no como fallo confirmado.
- Consulta opcional de una referencia predictiva externa de API-Football cuando se consigue vincular el mismo partido; se etiqueta expresamente como predicción del proveedor, nunca como predicción propia de Atlas.
- Bloqueo explícito de predicciones propias: no inventa pronósticos mientras no exista un modelo Atlas entrenado y validado.

## Requisitos
El Worker v1.3.3 debe estar desplegado con secretos ODDSPAPI_KEY y ATLAS_ACCESS_TOKEN. Configura la URL del Worker y el token en la aplicación. Nunca introduzcas la clave OddsPapi en el navegador.

## Limitaciones
- No incluye motor predictivo propio ni simulaciones predictivas.
- El detector de outliers es exploratorio y no confirma errores ni arbitrajes.
- El radar consulta al pulsar el botón; no hay escaneo en segundo plano ni alertas push.
- Atlas Live registra operaciones reales de la sesión; no simula agentes autónomos.
- Las rutas actuales de OddsPapi no aportan por sí solas lesiones, alineaciones, árbitros ni estadísticas deportivas.

No publicar como versión final hasta completar motor, datos, validación, seguridad y pruebas.
