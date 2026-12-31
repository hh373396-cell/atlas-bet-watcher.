# Configuración del Worker Atlas 2.0

La rama v2 añade un adaptador privado para API-Football (API-SPORTS). No modifica el Worker publicado en la versión estable hasta que se despliegue esta rama.

## Secretos de Cloudflare

Mantén estos valores como secretos (no como variables públicas):
- ODDSPAPI_KEY — clave de OddsPapi para cuotas/eventos.
- ATLAS_ACCESS_TOKEN — token compartido de acceso a tu Worker.
- APISPORTS_KEY — clave de API-Football para datos y referencia predictiva.

La cuenta gratuita de API-Football anuncia 100 solicitudes diarias. La disponibilidad real de ligas, temporadas, estadísticas y predicciones depende de la cobertura del proveedor. Consulta su panel y los límites antes de activar consultas frecuentes. La llamada /status permite revisar la cuenta y no consume cuota según la documentación oficial.

## Rutas nuevas

Las rutas de lectura requieren GET y cabecera X-Atlas-Access. La evaluación requiere POST y la misma cabecera:
- /api/agents — inventario de agentes y capacidades reales.
- /api/agents/evaluate — POST JSON con events, quotes y forecasts; máximo 1.000 elementos por lista y 256 KB. Devuelve trazabilidad y estados WATCH/PASS/INSUFFICIENT_DATA; no coloca apuestas.
- /api/football/status
- /api/football/fixtures?date=YYYY-MM-DD
- /api/football/predictions?fixture=ID
- /api/football/injuries?fixture=ID
- /api/football/lineups?fixture=ID
- /api/football/statistics?fixture=ID
- /api/football/teams-statistics?league=ID&season=YYYY&team=ID

El Worker limita las rutas y parámetros permitidos, mantiene la clave en servidor, aplica timeout y caché por tipo de dato y no permite usarlo como proxy arbitrario.

## Configuración

1. Crea una cuenta gratuita en API-Football: https://www.api-football.com/
2. Copia la clave desde el panel privado.
3. En Cloudflare Workers, abre el Worker Atlas y añade APISPORTS_KEY como Secret.
4. Despliega el código worker/index.js de esta rama cuando se autorice el cambio de backend.
5. Conserva ODDSPAPI_KEY y ATLAS_ACCESS_TOKEN ya configurados.
6. En la preview introduce solo URL del Worker y ATLAS_ACCESS_TOKEN.

Nunca pegues la clave API en ChatGPT, en el navegador, en un archivo del repositorio o en una captura.

## Alcance predictivo

El endpoint /api/football/predictions devuelve un benchmark de API-Football, que declara que sus pronósticos se generan con algoritmos que incluyen distribución de Poisson, estadísticas de equipos, últimos partidos y jugadores, sin utilizar cuotas de casas de apuestas. Atlas lo mostrará identificado como fuente externa. Esto NO es el modelo propio Atlas, no reemplaza backtesting/calibración y no autoriza recomendaciones automáticas.


## Agentes ATLAS

El motor de coordinación está en `worker/agents/pipeline.js`. El endpoint `/api/agents` informa del registro de nueve roles. El endpoint `/api/agents/evaluate` ejecuta la evaluación determinista sobre datos recibidos y autenticados. Esta primera integración no escanea por sí sola el calendario ni se ejecuta en segundo plano: la automatización del descubrimiento requiere completar los adaptadores y el planificador. Los precios atípicos se devuelven como `ANOMALY_REVIEW` no accionable. Sin un pronóstico independiente validado, el resultado será `INSUFFICIENT_DATA`.

## Despliegue de la rama v2

No reemplaces el Worker de producción ni la versión estable hasta que las pruebas, las rutas de datos y la validación en iPhone estén completas. Esta rama todavía necesita despliegue de preview y configuración de secretos en Cloudflare.
