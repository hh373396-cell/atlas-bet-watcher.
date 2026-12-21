# ATLAS BET WATCHER

Versión publicada inicialmente: **v1.3.3 (edición HTML autocontenida)**.

## Publicación
Este repositorio contiene `index.html` en la raíz para poder publicarlo con GitHub Pages.

1. Abre **Settings → Pages**.
2. En **Build and deployment**, selecciona **Deploy from a branch**.
3. Selecciona la rama `main` y la carpeta `/(root)`.
4. Pulsa **Save** y espera a que termine el despliegue.

## Alcance de esta edición
Esta edición HTML autocontenida es una primera publicación funcional. No incluye el Service Worker ni el paquete completo PWA, y el conector de cuotas no queda activo por subir este HTML: requiere desplegar por separado el Worker y configurar secretos fuera del repositorio.

No subas claves API, tokens, contraseñas ni datos privados a este repositorio público.

## Uso responsable
Las calculadoras y simulaciones no garantizan resultados ni prueban que exista una ventaja real. No realizar apuestas con datos incompletos o cuotas no verificadas.

## ATLAS BET WATCHER 2.0 — rediseño en preparación

La dirección del producto cambia a una plataforma de análisis automatizado: el cliente selecciona un evento y Atlas recopila los datos disponibles, ejecuta un análisis deportivo y presenta una predicción propia solo cuando exista evidencia suficiente. El Radar descubre eventos disponibles automáticamente.

Documentación de producto y pruebas:
- [Especificación funcional v2](./ATLAS_BET_WATCHER_V2_SPEC.md)
- [Criterios de aceptación y QA](./ATLAS_BET_WATCHER_V2_ACCEPTANCE_TESTS.md)
- [Evaluación de fuentes de datos gratuitas](./ATLAS_BET_WATCHER_V2_DATA_SOURCES.md)

La v2 no se considera terminada ni publicada por añadir estos documentos. La v1.3.3 sigue siendo la versión pública estable hasta que la nueva interfaz, fuentes, modelos, pruebas y despliegue superen los criterios de aceptación.
