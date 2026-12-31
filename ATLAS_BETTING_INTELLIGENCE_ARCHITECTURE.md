# ATLAS BETTING INTELLIGENCE — Arquitectura del ecosistema

Estado: diseño de implementación incremental en la rama `v2-development`.
Restricciones: coste cero salvo autorización expresa; no tocar la versión pública estable; nunca realizar apuestas ni acceder a cuentas de casas de apuestas.

## Misión

Descubrir automáticamente eventos y mercados con datos suficientes, contrastar las señales con fuentes permitidas y producir informes auditables. El sistema puede investigar con autonomía, pero no coloca apuestas. "Mejor mercado" significa mejor calidad de evidencia y posible valor ajustado por incertidumbre, no mayor probabilidad de ganar.

## Equipo especializado

1. **SCOUT** — inventaría eventos y mercados realmente devueltos por los proveedores; deduplica eventos; prioriza cobertura y preparación de datos. No inventa cobertura.
2. **DATA AUDITOR** — verifica identidad del evento, mercado, línea, periodo, reglas de liquidación, vigencia, marcas de tiempo y procedencia.
3. **ODDS INTELLIGENCE** — normaliza cuotas comparables, calcula probabilidades implícitas y margen del mercado; compara operadores solo cuando el contrato de mercado coincide exactamente.
4. **SPORT ANALYST** — reúne variables deportivas específicas del deporte. No mezcla modelos entre deportes.
5. **FORECAST LAB** — ejecuta únicamente modelos independientes que hayan superado backtesting temporal y calibración. Registra versión, muestra, intervalo de incertidumbre y simulaciones reproducibles (mínimo 1.000 por selección evaluada).
6. **ANOMALY DETECTOR** — busca discrepancias entre operadores, movimientos bruscos, cuotas congeladas, feeds atípicos y mercados incompletos. Un outlier aislado se etiqueta como posible anomalía, nunca como error confirmado.
7. **RED TEAM** — busca explicaciones alternativas, errores de mapeo, sesgos, noticias contrarias y condiciones que invaliden la señal.
8. **RISK MANAGER** — aplica márgenes conservadores y vetos. No propone stake por defecto ni fomenta recuperar pérdidas.
9. **ATLAS CENTRAL** — coordina, resuelve conflictos y redacta el informe final en español. Una señal positiva no es garantía.

## Flujo de trabajo

`DISCOVER → NORMALIZE → VERIFY → ANALYZE → FORECAST → COMPARE → CHALLENGE → DECIDE → REPORT`

Cada etapa produce un registro estructurado con hora, agente, estado, evidencia y motivo. No se debe mostrar progreso ficticio. Si falta un proveedor, una estadística o una cuota fresca, el estado será `INSUFFICIENT_DATA`.

## Estados públicos

- `WATCH`: señal interesante que requiere vigilancia o confirmación.
- `PASS`: no existe ventaja robusta o una regla de rechazo se ha activado.
- `INSUFFICIENT_DATA`: no se puede evaluar con rigor.

No existe estado "apuesta segura".

## Cobertura y estrategia de despliegue

El Radar puede explorar todos los deportes que devuelvan las fuentes conectadas. No se anunciará cobertura universal: cada informe identifica proveedores, ligas, mercados, hora de actualización y límites de cuota. OddsPapi es la fuente de fixtures/cuotas ya conectada; no aporta por sí sola historial deportivo, lesiones o alineaciones. API-Football es una fuente candidata de fútbol si su secreto, cobertura y cuota gratuita están realmente configurados. Añadir un deporte requiere adaptador, datos históricos suficientes y validación propia.

## Autonomía y límites

- Investigación, análisis, contraste, descarte y elaboración de informes automáticos.
- Ninguna conexión a cuentas personales de bookmakers, ninguna colocación automática, ningún scraping autenticado ni evasión de límites.
- No pagar planes, dominios, hosting ni servicios sin aprobación expresa.
- No exponer claves en frontend, Git ni informes.
- Las oportunidades no son consejos financieros ni garantías; el usuario conserva la decisión de apostar.

## Fases de construcción

### Fase A — contratos y orquestación
Contratos de agentes, estados comunes, trazabilidad y pruebas unitarias. La primera implementación es conservadora: no puede emitir una señal positiva sin un pronóstico independiente validado.

### Fase B — adaptadores y Radar
Inventariar la cobertura real de OddsPapi; añadir adaptadores deportivos con caché, límites, deduplicación y procedencia. Programar escaneos solo después de comprobar el entorno y sus cuotas.

### Fase C — modelos por deporte
Empezar por el deporte con datos históricos verificables suficientes. Backtesting temporal, calibración, baselines, intervalos y 1.000+ escenarios reproducibles. El modelo experimental Poisson actual no se usa para recomendar apuestas.

### Fase D — Atlas Live e informes
Mostrar eventos reales de trabajo, hallazgos, cambios y razones de rechazo. Si no hay stream real, indicar actualización periódica.

### Fase E — validación y despliegue
Pruebas, seguridad, auditoría de fuentes, uso móvil iPhone y rollback. La rama `main` y la versión estable no se modifican hasta superar los criterios de aceptación.
