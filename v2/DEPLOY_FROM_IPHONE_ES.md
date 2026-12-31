# Despliegue de Atlas v2 desde iPhone

No publiques todavía la aplicación v2 en GitHub Pages. Este procedimiento despliega únicamente el Worker de datos de la rama v2-build.

## 1. Crear las cuentas gratuitas
- Cloudflare: crea una cuenta gratuita y abre Workers & Pages.
- API-Football: opcional. Si creas la cuenta gratuita, su clave habilita un benchmark externo y datos adicionales; el plan anuncia 100 consultas/día y 10/minuto.
- OddsPapi: usa tu clave privada si ya tienes acceso. Si no tienes una clave válida, Radar y cuotas no se conectarán.

## 2. Crear el token de Cloudflare
En Cloudflare abre Manage account → Settings → Account API tokens → Create Token y elige la plantilla **Edit Cloudflare Workers**. Limita el recurso a tu cuenta cuando el panel lo permita. Esta plantilla concede permisos de Workers y algunos permisos auxiliares; no elijas permisos de DNS ni de facturación. Copia el token y guárdalo en el gestor de contraseñas del iPhone. No lo compartas por el chat. La primera creación del Worker puede exigir rol Admin de Workers; si Cloudflare rechaza la creación, ajusta el token a Workers Admin para esa cuenta y vuelve a intentarlo.

Copia también el Account ID desde el panel de Workers & Pages de tu cuenta. El Worker incluye `ATLAS_ALLOWED_ORIGINS` como lista CORS explícita; por defecto solo permite `https://hh373396-cell.github.io`. Cuando se decida el alojamiento HTTPS de vista previa, añade su origen exacto a esa lista, separado por comas. No uses `*` ni dominios comodín.

## 3. Añadir los cuatro secretos obligatorios y uno opcional a GitHub
Desde Safari en el iPhone:
1. Abre el repositorio y entra en Settings.
2. En el menú lateral, abre Secrets and variables → Actions.
3. Pulsa New repository secret y crea los cuatro secretos obligatorios. Añade APISPORTS_KEY solo si también vas a conectar API-Football.

| Nombre del secreto | Qué contiene |
|---|---|
| CLOUDFLARE_API_TOKEN | Token de despliegue de Cloudflare |
| CLOUDFLARE_ACCOUNT_ID | Account ID de Cloudflare |
| ATLAS_ACCESS_TOKEN | Token aleatorio largo creado por ti |
| ODDSPAPI_KEY | Clave privada de OddsPapi |
| APISPORTS_KEY (opcional) | Clave privada de API-Football para benchmark externo y datos adicionales |

No pongas ninguna de estas claves en archivos del repositorio ni en el chat.

## 4. Desplegar el Worker de prueba (solo con autorización)

**No lo ejecutes todavía.** El workflow de despliegue está en la rama `v2-build`, no en la rama predeterminada. GitHub solo permite iniciar `workflow_dispatch` cuando el archivo existe en la rama predeterminada; no hay que fusionar este PR para desbloquearlo.

Cuando Cloudflare esté recuperado, los secretos estén configurados y el propietario autorice expresamente el despliegue, se creará una etiqueta `atlas-v2-preview-deploy-AAAA-MM-DD-HHMM` sobre el commit actual de `v2-build`. Esa etiqueta inicia el workflow. Antes de desplegar, el propio workflow comprueba que la etiqueta apunta al último commit de `v2-build` y valida los secretos obligatorios. No se crea esa etiqueta ni se despliega nada sin autorización expresa.

Si en el futuro el workflow ya está disponible en la rama predeterminada, también podrá ejecutarse desde Actions eligiendo `v2-build` y escribiendo `DEPLOY-V2`.

El registro de Wrangler mostrará la dirección pública del Worker llamado `atlas-bet-watcher-api`, con formato `https://atlas-bet-watcher-api.<subdominio-de-cuenta>.workers.dev`. Copia esa URL exacta y guárdala. La aplicación rechaza cualquier otro Worker o dominio para impedir que el token de Atlas se envíe a un endpoint ajeno.

## 5. Alojar y conectar la aplicación de prueba

**La vista previa web todavía no está publicada.** GitHub Pages de este repositorio sirve la rama `main`; no abras la URL de producción esperando encontrar la rama `v2-build`, y no cambies el origen de Pages porque eso afectaría al sitio actual.

Antes de probar el Worker, hay que habilitar un alojamiento HTTPS separado para los archivos de `v2-build` (por ejemplo, un proyecto Cloudflare Pages independiente o un repositorio Pages de vista previa). La política CORS del Worker debe permitir exactamente el origen HTTPS elegido; no debe abrirse a `*`. Esta preparación no está hecha y queda como parte del despliegue de vista previa, no como una prueba superada.

Cuando exista ese alojamiento, abre `v2/ATLAS_BET_WATCHER_2_RELEASE_5.html`, introduce la URL del Worker y el mismo `ATLAS_ACCESS_TOKEN`. Pulsa primero «Probar conexión» para cargar el catálogo de deportes habilitados. La nueva sección «Descubrir mercados» explora hasta dos deportes por día, según cuota disponible. La versión de producción v1.3.3 permanece intacta.

## Límites importantes
- Sin APISPORTS_KEY, Atlas puede usar el histórico abierto CC0 2025/26 para LaLiga, Premier League, Bundesliga, Serie A y Ligue 1. Solo se activa si la competición y ambos equipos coinciden; otras ligas quedan bloqueadas.
- El plan gratuito de API-Football restringe las temporadas históricas disponibles. Atlas consulta la cobertura real y recurre al histórico CC0 cuando la temporada API es demasiado antigua.
- La primera descarga de una temporada puede consumir varias consultas; las páginas se almacenan en caché durante 12 horas y se espacian para respetar el límite por minuto.
- No se realizan apuestas automáticas.
- No se publica v2 en el dominio principal hasta superar pruebas con datos reales y validación del modelo.


## Exploración multideporte y cuota
- El radar usa exclusivamente los `sport_ids` de la suscripción activa.
- La exploración multideporte rota por deportes y limita cada ejecución a dos; solo se puede ejecutar una vez al día desde el mismo dispositivo.
- Antes de consultar eventos/cuotas, Atlas lee el saldo de solicitudes. Si no queda cuota suficiente, se detiene.
- El plan gratuito de OddsPapi publica 250 solicitudes facturables al mes. Evita pulsar repetidamente «Buscar eventos» y «Analizar» si no es necesario.
- Los resultados son una lista de vigilancia de cobertura y posibles discrepancias; no son apuestas recomendadas. El modelo predictivo validado solo está disponible para fútbol cuando supera sus controles.
