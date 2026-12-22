# ATLAS BET WATCHER 2.0 — preview privada

La versión estable pública sigue siendo v1.3.3. Esta preview vive en la rama v2-build y no se ha publicado.

## Incluye
- Radar manual de eventos reales desde OddsPapi.
- Selector de evento y consulta de cuotas.
- Atlas Live con registro de operaciones reales de la sesión.
- Detector exploratorio de precios atípicos con al menos tres cuotas activas y recientes comparables; no confirma fallas ni arbitrajes.
- Adaptador privado API-Football para datos de fútbol, estadísticas de equipos y benchmark externo.
- Motor Atlas Poisson experimental v0.1: 10.000 simulaciones reproducibles y probabilidades 1X2, ambos marcan y over 2.5 a partir de medias de goles local/visitante.

## Limitaciones importantes
El modelo Atlas es un baseline experimental no calibrado ni backtesteado; no genera recomendaciones de apuesta. El benchmark API-Football es de un proveedor externo, no del modelo Atlas. Las estadísticas y predicciones dependen de la cobertura real de la competición/temporada. El radar solo actualiza cuando el usuario pulsa Buscar eventos; no hay tareas programadas ni alertas push. El detector de outliers es exploratorio y puede confundir diferencias reales con errores de feed o mapeo.

Configura el Worker según WORKER_SETUP.md. No pongas claves API en el navegador o el repositorio. No desplegar en producción hasta completar backtesting, calibración, pruebas de mercado y revisión de seguridad.
