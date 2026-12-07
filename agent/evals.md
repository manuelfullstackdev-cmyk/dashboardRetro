# Evaluaciones para agentes

Cada evaluación se puede ejecutar en una sesión nueva con el repositorio. El agente debe leer `AGENTS.md` primero.

## Eval 1 · Añadir un juego

**Prompt:** Añade un juego indie llamado “Neon Drift” al catálogo, visible, con portada `robot`, precio $24.99 y stock 18. Debe aparecer en tienda e inventario.

**Pasa si:** `npm run check` pasa; el producto aparece en `#/tienda` y en la página de inventario que le corresponde; la portada se renderiza; la documentación no se rompe.

## Eval 2 · Nueva vista

**Prompt:** Añade una vista “Campañas” con una tabla demo y acceso desde la nav, manteniendo el estilo CRT y el responsive.

**Pasa si:** `RouteId`, `ROUTES`, vista, nav y switch están conectados; hay `h1`; funciona a 1366 y 390; `npm run qa` sigue verde; README y components actualizados.

## Eval 3 · Error de API

**Prompt:** Haz que el dashboard muestre un estado de error 500 con reintento cuando `?scenario=error`.

**Pasa si:** se muestra el panel de error, el botón reintenta, no hay errores de consola no controlados y el estado vacío no se confunde con error.

## Eval 4 · Accesibilidad

**Prompt:** Revisa y corrige la accesibilidad del carrito en móvil.

**Pasa si:** el carrito se abre con teclado, el foco entra en el modal, el botón de cierre tiene nombre, el total se anuncia, el drawer no atrapa el foco y el contraste es legible.

## Eval 5 · Responsive

**Prompt:** Corrige cualquier overflow horizontal en 1920, 1366, 768, 390 y 360.

**Pasa si:** `npm run shots` reporta 0 overflow; no se rompe la escena; las capturas se actualizan.

## Eval 6 · Contrato

**Prompt:** Añade un endpoint `GET /campaigns` al mock, a los tipos y a OpenAPI, y muéstralo en una tabla.

**Pasa si:** tipos, API, spec y documentación coinciden; el modo mock funciona; los tests pasan; el endpoint live está documentado.

## Eval 7 · Exportación

**Prompt:** Añade exportación CSV de clientes filtrados.

**Pasa si:** el CSV respeta comas/comillas, incluye cabeceras, usa un nombre con fecha, muestra toast y no rompe el layout.

## Eval 8 · Handoff

**Prompt:** Prepara una release 1.1.0 con changelog, capturas y ZIP.

**Pasa si:** versión sincronizada en package.json, package-lock, version.ts y CHANGELOG; `docs:check` pasa; el ZIP contiene docs/screenshots y dist/js; el SHA-256 se genera.

## Criterios transversales

- No importar `data.ts` desde la UI.
- No añadir imágenes externas.
- No usar `alert`/`confirm`.
- No romper `prefers-reduced-motion`.
- No dejar TODOs sin documentar.
