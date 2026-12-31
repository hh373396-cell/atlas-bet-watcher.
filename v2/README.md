# ATLAS BET WATCHER 2.0 — Preview privada

Esta rama contiene la interfaz de trabajo y el primer motor coordinador de agentes. No reemplaza la versión pública 1.3.3.

## Funciones implementadas en esta rama
- Interfaz móvil centrada en radar y selección de eventos.
- Conexión con Cloudflare Worker mediante URL y token.
- Catálogo de deportes dinámico desde OddsPapi; el catálogo se cachea en el Worker.
- Consulta de eventos prepartido por deporte, en ventanas de hasta 48 horas para respetar el contrato documentado del proveedor.
- Consulta de cuotas por evento.
- Registro Atlas Live de operaciones reales de la sesión.
- Panel de estado de nueve agentes servido por `GET /api/agents`.
- Evaluación autenticada de datos recibidos mediante `POST /api/agents/evaluate`.
- Trazabilidad de agentes y estados WATCH / PASS / INSUFFICIENT_DATA.
- Detección exploratoria de precios atípicos etiquetados como `ANOMALY_REVIEW` no accionable.
- Bloqueo explícito de predicciones independientes: no inventa pronósticos mientras no exista un modelo validado.

## Equipo registrado
SCOUT, DATA_AUDITOR, ODDS_INTELLIGENCE, SPORT_ANALYST, FORECAST_LAB, ANOMALY_DETECTOR, RED_TEAM, RISK_MANAGER y ATLAS_CENTRAL.

El registro de nueve agentes y su pipeline ya están integrados. No son nueve procesos autónomos permanentes: el pipeline actual se ejecuta bajo demanda cuando recibe datos. La exploración automática en segundo plano, el almacenamiento de trabajos y las alertas programadas siguen pendientes.

## Fuentes y presupuesto
- OddsPapi aporta catálogo de deportes, eventos prepartido y cuotas según la cobertura real de la cuenta.
- La documentación pública del plan gratuito indica 250 solicitudes facturables al mes. `/v4/account` no consume cuota; `/v4/historical-odds` tampoco. Los endpoints `sports`, `fixtures` y `odds` sí consumen una solicitud cada uno.
- Por eso ATLAS no debe rastrear todos los deportes y cada evento continuamente. Debe consultar el uso de cuenta, cachear catálogos y reservar cuota para los eventos con mayor interés.
- API-Football es una fuente candidata de fútbol; requiere configurar `APISPORTS_KEY` como secreto y comprobar la cobertura de la cuenta.
- Ningún plan de pago está autorizado.

## Seguridad y límites
- No se conecta a cuentas personales de casas de apuestas.
- No coloca apuestas, no calcula stakes automáticos y no intenta recuperar pérdidas.
- Las claves permanecen como secretos en Cloudflare.
- La evaluación rechaza cuerpos mayores de 256 KB y listas mayores de 1.000 elementos.
- Sin un pronóstico independiente validado y una cuota reciente con contrato coincidente, el resultado será INSUFFICIENT_DATA.
- Una anomalía de precio no es una ventaja demostrada.

## Requisitos para completar y publicar
1. Desplegar esta rama en un Worker de preview separado; conservar intacta la versión estable.
2. Probar los endpoints y el panel desde Safari en iPhone.
3. Diseñar el radar programado y persistencia con presupuesto de cuota, sin activar escaneos masivos.
4. Añadir adaptadores y datos históricos por deporte; entrenar y validar un modelo por deporte.
5. Completar pruebas de seguridad, accesibilidad y regresión antes de abrir un PR de publicación.

## Configuración
El Worker necesita `ODDSPAPI_KEY` y `ATLAS_ACCESS_TOKEN`; `APISPORTS_KEY` solo es necesario para rutas de fútbol. Nunca introduzcas la clave OddsPapi en el navegador.
