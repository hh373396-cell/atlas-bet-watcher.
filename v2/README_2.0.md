# ATLAS BET WATCHER 2.0 — preview privada

La versión estable pública sigue siendo v1.3.3. Esta preview vive en la rama v2-build y no se ha publicado.

## Incluye
- Catálogo dinámico de los deportes habilitados en la suscripción OddsPapi.
- Radar multideporte rotatorio: explora hasta dos deportes por día, consulta primero el saldo de solicitudes y reserva cuota antes de continuar.
- Agentes de descubrimiento SCOUT, DATA AUDITOR, ODDS HUNTER, ANOMALY DETECTOR, SPORT ANALYST y RISK MANAGER; clasifican cobertura de mercado y posibles anomalías sin emitir órdenes de apuesta.
- Nueva preview: `ATLAS_BET_WATCHER_2_RELEASE_5.html`.
- Radar manual de eventos reales desde OddsPapi.
- Selector de evento y consulta de cuotas.
- Atlas Live con registro de operaciones reales de la sesión.
- Detector exploratorio de precios atípicos con al menos tres cuotas activas y mapeadas de una misma respuesta OddsPapi, con `changedAt` válido; no descarta un precio solo porque lleve horas sin cambiar y no confirma fallas ni arbitrajes.
- Adaptador privado API-Football para datos de fútbol, estadísticas de equipos y benchmark externo.
- Motor Atlas Poisson experimental v0.2: 10.000 simulaciones reproducibles, probabilidades 1X2, ambos marcan y over 2.5, intervalos Wilson de error Monte Carlo, intervalos bootstrap de incertidumbre de parámetros y backtest cronológico.

## Limitaciones importantes
El modelo Atlas es experimental y no está calibrado para producción. Incluye un backtest cronológico inicial y compara Brier/log-loss con una línea base de frecuencias históricas; solo supera la puerta inicial si hay al menos 100 casos y mejora ambas métricas. Si no alcanza esa muestra o no mejora ambas, queda como NOT_VALIDATED. Incluso si supera esa puerta, el estado es PROMISING_NOT_CALIBRATED: no equivale a validación de producción ni genera recomendaciones de apuesta. Los intervalos Wilson reflejan error de simulación; el bootstrap estima variabilidad de parámetros, pero ninguno cubre todos los errores estructurales o sesgos posibles. El benchmark API-Football es de un proveedor externo, no del modelo Atlas. Las estadísticas y predicciones dependen de la cobertura real de la competición/temporada. El radar multideporte se ejecuta al pulsar Explorar, rota por los deportes incluidos en la suscripción y tiene un límite local de una exploración diaria y dos deportes por exploración para proteger la cuota. No es un servicio en segundo plano ni envía alertas push. El plan gratuito de OddsPapi documenta 250 solicitudes facturables al mes; cada consulta de eventos o cuotas consume solicitudes, por lo que Atlas comprueba el uso antes de explorar. El detector de outliers es exploratorio y puede confundir diferencias reales con errores de feed o mapeo.

Configura el Worker según WORKER_SETUP.md. El CORS usa `ATLAS_ALLOWED_ORIGINS` con una lista explícita de orígenes HTTPS; por defecto solo permite GitHub Pages de producción. Añade el origen exacto del alojamiento preview cuando exista. No pongas claves API en el navegador o el repositorio. No desplegar en producción hasta ampliar la validación temporal fuera de muestra, completar calibración por competición/mercado, pruebas con datos reales, revisión de seguridad y aceptación en iPhone.


La búsqueda de eventos limita la ventana a menos de 48 horas, de acuerdo con las condiciones del endpoint OddsPapi cuando se filtra por deporte y fechas sin torneo/participante. El escaneo usa una ventana UTC de 36 horas. Solo se consultan deportes incluidos en `sport_ids` de la suscripción activa.