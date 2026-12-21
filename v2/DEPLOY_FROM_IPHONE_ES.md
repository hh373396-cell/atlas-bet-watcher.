# Despliegue de Atlas v2 desde iPhone

No publiques todavía la aplicación v2 en GitHub Pages. Este procedimiento despliega únicamente el Worker de datos de la rama v2-build.

## 1. Crear las cuentas gratuitas
- Cloudflare: crea una cuenta gratuita y abre Workers & Pages.
- API-Football: crea la cuenta gratuita. El plan anuncia 100 consultas/día y 10/minuto; no requiere tarjeta según su página de precios.
- OddsPapi: usa tu clave privada si ya tienes acceso. Si no tienes una clave válida, Radar y cuotas no se conectarán.

## 2. Crear el token de Cloudflare
En Cloudflare abre Manage account → Settings → Account API tokens → Create Token y elige la plantilla **Edit Cloudflare Workers**. Limita el recurso a tu cuenta cuando el panel lo permita. Esta plantilla concede permisos de Workers y algunos permisos auxiliares; no elijas permisos de DNS ni de facturación. Copia el token y guárdalo en el gestor de contraseñas del iPhone. No lo compartas por el chat. La primera creación del Worker puede exigir rol Admin de Workers; si Cloudflare rechaza la creación, ajusta el token a Workers Admin para esa cuenta y vuelve a intentarlo.

Copia también el Account ID desde el panel de Workers & Pages de tu cuenta.

## 3. Añadir los cinco secretos a GitHub
Desde Safari en el iPhone:
1. Abre el repositorio y entra en Settings.
2. En el menú lateral, abre Secrets and variables → Actions.
3. Pulsa New repository secret y crea los cinco nombres siguientes, cada uno con su valor privado.

| Nombre del secreto | Qué contiene |
|---|---|
| CLOUDFLARE_API_TOKEN | Token de despliegue de Cloudflare |
| CLOUDFLARE_ACCOUNT_ID | Account ID de Cloudflare |
| ATLAS_ACCESS_TOKEN | Token aleatorio largo creado por ti |
| ODDSPAPI_KEY | Clave privada de OddsPapi |
| APISPORTS_KEY | Clave privada de API-Football |

No pongas ninguna de estas claves en archivos del repositorio ni en el chat.

## 4. Desplegar el Worker de prueba
1. Abre la pestaña Actions del repositorio.
2. Selecciona Deploy Atlas v2 Worker.
3. Pulsa Run workflow, selecciona la rama v2-build y escribe exactamente DEPLOY-V2 en el campo de confirmación.
4. Espera a que termine. Si falla, abre el registro del paso fallido; no repitas el despliegue hasta corregir el error.

El registro de Wrangler mostrará la dirección pública workers.dev del Worker. Copia esa URL y guárdala.

## 5. Conectar la aplicación de prueba
Abre el archivo ATLAS_BET_WATCHER_2_RELEASE_BUILD4.html desde la rama v2-build mediante un alojamiento HTTPS de prueba, introduce la URL del Worker y el mismo ATLAS_ACCESS_TOKEN. La versión de producción v1.3.3 permanece intacta.

## Límites importantes
- El plan gratuito de API-Football restringe las temporadas históricas disponibles. Atlas consultará la cobertura real de la liga y bloqueará predicciones si el historial disponible es demasiado antiguo.
- La primera descarga de una temporada puede consumir varias consultas; las páginas se almacenan en caché durante 12 horas y se espacian para respetar el límite por minuto.
- No se realizan apuestas automáticas.
- No se publica v2 en el dominio principal hasta superar pruebas con datos reales y validación del modelo.
