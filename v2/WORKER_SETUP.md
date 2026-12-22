# Atlas 2.0 — configuración privada de datos

Añade en Cloudflare Workers como Secrets: ODDSPAPI_KEY, ATLAS_ACCESS_TOKEN y APISPORTS_KEY. Nunca pegues claves en el navegador, repositorio o chat.

La integración API-Football ofrece rutas privadas /api/football/status, /fixtures?date=YYYY-MM-DD, /predictions?fixture=ID, /injuries?fixture=ID, /lineups?fixture=ID, /statistics?fixture=ID y /teams-statistics?league=ID&season=YYYY&team=ID. El Worker restringe parámetros, protege claves, aplica timeouts y cachea resultados según tipo de dato.

El plan gratuito oficial de API-Football anuncia 100 solicitudes diarias; la cobertura de temporadas/competiciones depende del proveedor. Revisa cuota y cobertura en tu panel. El endpoint /status no consume cuota según la documentación oficial. Fuentes: https://www.api-football.com/pricing y https://www.api-football.com/documentation-v3.

El endpoint /predictions es un benchmark externo, nunca predicción propia de Atlas. Atlas v0.1 calcula un baseline Poisson experimental con estadísticas locales/visitantes y 10.000 simulaciones reproducibles. No está calibrado ni backtesteado; no debe generar recomendaciones hasta validar histórico, incertidumbre y rendimiento fuera de muestra.

Configura APISPORTS_KEY como secreto en Cloudflare. La preview solo solicita URL del Worker y ATLAS_ACCESS_TOKEN.
