# AGENT EVALS

Evaluaciones reproducibles para asistentes. La versión extendida está en [`agent/evals.md`](agent/evals.md) y [`docs/agent-evals.md`](docs/agent-evals.md).

## Formato

Cada caso indica prompt, archivos esperados, comandos y criterio de pase. Un caso se considera superado si `npm run check` pasa, no hay regresiones visuales y la documentación se actualiza.

## Casos

1. **Añadir juego** — `data.ts`, portada, tienda, inventario, tests.
2. **Nueva vista** — `RouteId`, `ROUTES`, vista, nav, responsive.
3. **Error 500** — estado, reintento, sin errores de consola.
4. **Accesibilidad carrito** — teclado, foco, ARIA, contraste.
5. **Overflow** — 0 en 1920/1366/768/390/360.
6. **Endpoint nuevo** — tipos, API, OpenAPI, UI, tests.
7. **Exportación CSV** — escapado, fecha, toast.
8. **Release 1.1.0** — versiones, capturas, ZIP, SHA-256.

## Criterios transversales

- No importar `data.ts` desde la UI.
- No imágenes externas de juegos.
- No `alert`/`confirm`.
- Respetar `prefers-reduced-motion`.
- No dejar TODOs sin documentar.

## Evidencia

`npm run check`, `npm run qa`, `npm run shots`, `npm run package`.
