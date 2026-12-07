# Brief del agente

## Encargo

Construir y mantener un dashboard retro CRT para una tienda de videojuegos ficticia, fiel a las referencias visuales de `refs/` y usable en escritorio, tablet y móvil. El resultado debe poder entregarse como template: código, datos demo, contrato API, documentación, pruebas y handoff.

## Audiencia

- Desarrolladores frontend que quieran reutilizar la estética CRT.
- Diseñadores que necesiten un template editable.
- Agentes de código que reciban el ZIP y deban extenderlo.

## Restricciones

- Bootstrap 5 + TypeScript estricto.
- Sin frameworks adicionales ni bundler; solo `tsc` y servidor estático.
- Datos demo tipados, separados de la UI.
- No usar arte oficial de videojuegos; las portadas son originales.
- Mantener la escena y la accesibilidad.
- Documentar cada cambio de contrato o de diseño.
- No introducir secretos ni dependencias innecesarias.

## Entregables

1. App estática funcional (`index.html` + `assets` + `dist/js`).
2. Dataset demo y API mock/live.
3. Contrato OpenAPI.
4. Documentación de uso, integración y mantenimiento.
5. Pruebas automatizadas y QA de navegador.
6. Capturas responsivas.
7. ZIP de handoff con SHA-256.

## Criterios de aceptación

- `npm run check` pasa.
- `npm run qa` pasa sin errores de consola.
- `npm run shots` sin overflow horizontal.
- 1366×768, 768×1024 y 390×844 revisados visualmente.
- Contraste y foco visibles.
- Documentación sin enlaces rotos.
- La estética se mantiene coherente.

## Fuera de alcance

- Backend real, autenticación y pagos.
- Generación real de PDF.
- Emulación de juegos o distribución de ROMs.
- Certificación formal de accesibilidad con un lector concreto.

## Contexto de diseño

La escena no es un mockup: es la app real dentro de un monitor. Cualquier cambio debe preservar la relación monitor/pantalla, el dock físico y la escala `cqw`. Las decisiones de layout están en `docs/customization.md`; los componentes en `docs/components.md`.
