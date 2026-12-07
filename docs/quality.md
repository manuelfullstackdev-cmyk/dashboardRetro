# Calidad y verificación

Este documento reúne la evidencia de calidad de la entrega y las desviaciones conscientes respecto a las referencias.

## 1. Comandos

```bash
npm run typecheck   # TypeScript estricto
npm run lint        # ESLint (fuentes, scripts y tests)
npm run build       # tsc -> dist/js
npm test            # utilidades, dominio, render, estado y API
npm run docs:check  # enlaces, archivos y versión
npm run encoding:check # detecta mojibake en fuentes y documentación
npm run check       # typecheck + lint + encoding + docs + tests
npm run shots       # 5 viewports + overflow (Chrome/Edge)
npm run qa          # smoke test funcional (servidor encendido)
npm run a11y        # axe-core WCAG 2.2 AA (servidor encendido)
npm run check:live  # Pages, OG 1200x630, 404, assets y release
npm run package     # ZIP de handoff
```

`check:live` consulta la URL publicada y GitHub Releases. Para probar localmente:

```bash
LIVE_URL=http://127.0.0.1:4174/dashboardRetro/ EXPECT_CANONICAL=0 EXPECT_RELEASE=0 npm run check:live
```

`shots` y `qa` requieren `npm run dev` en otra terminal y un navegador Chromium. `CHROME_PATH` permite indicar el ejecutable.

## 2. Matriz responsiva

La línea base de `scripts/screenshots.mjs` son 5 viewports; además se captura 1408×768 (resolución de las referencias) para la comparación visual:

| Viewport | Resolución | Resultado esperado |
| --- | --- | --- |
| desktop-fullhd | 1920×1080 | Escena CRT, 4 columnas, dock visible |
| desktop-budget | 1366×768 | Escena CRT, 4 columnas, sin recortes |
| tablet-ipad | 768×1024 | Kiosco, tienda 3 columnas, tablas completas |
| mobile-iphone-modern | 390×844 | 1 columna, tablas tarjeta, drawer, nav de 5 tabs |
| mobile-android-dominant | 360×800 | Igual que 390, marca compacta |

Cada captura registra `innerWidth`, `docScrollWidth`, `#app`, `#screen` y `#view`. El script falla si `docScrollWidth > innerWidth + 1` o si `#app` excede `#screen`.

### Correcciones realizadas durante la auditoría

- Se alineó el cambio escena/kiosco con el breakpoint **xl (1200 px)** de Bootstrap.
- Se eliminó el padding extra de 1900 px que provocaba 30 px de overflow en Full HD.
- Se ocultó el offcanvas cerrado con `display:none` para que no contribuyera al scroll horizontal.
- Se movió el carrito móvil a la titlebar para eliminar el solapamiento del FAB con las tarjetas.
- Se fijó la tabla de clientes con `table-layout: fixed` y cabeceras de dos líneas.
- Se redujo la altura del gráfico de registros y se retiró la nota redundante para que el dashboard quepa a 1366×768.
- Se mantiene el scroll interno en vistas largas; el contenido nunca se recorta horizontalmente.
- Se añadió una página `404.html` retro para GitHub Pages, metadatos Open Graph/Twitter y un workflow de release con ZIP + SHA-256.
- La demo pública se verificó en `https://manuelfullstackdev-cmyk.github.io/dashboardRetro/` con captura real.

## 3. Pruebas automatizadas

### `node:test`

- `tests/utils.test.mjs`: dinero, fechas, CSV, stock, clamp.
- `tests/domain.test.mjs`: 15 productos, 12 visibles, SKUs únicos, integridad de pedidos, dashboard y reportes.
- `tests/render.test.mjs`: portadas SVG, gráficos, teclado, elfo y sprites.
- `tests/state.test.mjs`: búsqueda, filtros, paginación, persistencia y límite de stock del carrito.
- `tests/api.test.mjs`: sobre live válido, producto y dashboard incompletos, timeout con reintento, esquema de error y checkout con stock.
- Total: 34 pruebas; `npm test` compila antes de ejecutarlas.

### Accesibilidad automatizada

`scripts/a11y.mjs` inyecta **axe-core 4.14** y recorre seis rutas de escritorio, tablet, móvil, el carrito vacío/lleno, el modal y los escenarios `error`/`empty`. Falla ante cualquier violación de las etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `wcag22aa`, incluidas `label-content-name-mismatch`, `scrollable-region-focusable` y `target-size`. Además valida con interacción real que el skip link mueve el foco a `#view`, que la región muestra anillo visible y que no reaparece `1 artículos` ni mojibake.

### QA de navegador

`scripts/qa.mjs` comprueba:

- 5 viewports × rutas principales, sin overflow horizontal; se ejecuta también en CI con Chrome de Ubuntu.
- `h1`, titlebar, `#view`, botones con nombre accesible y ausencia de IDs duplicados.
- Búsqueda, limpieza, añadir al carrito, modal, filtro de agotados, alta de producto, power/standby.
- Regresión de validación: SKU y correo duplicados muestran el error y, al corregirlos, el formulario guarda.
- Regresión de checkout: el pedido descuenta stock (45 → 44) y vacía el carrito.
- Skip link: `href="#view"`, `tabindex="0"` y foco real tras `Enter`.
- Tablet con 3 columnas; móvil con 5 tabs visibles, marca compacta y drawer de filtros.
- Errores de consola.

## 4. Fidelidad visual

Referencias: `refs/01-store-front.jpg`, `refs/02-clientes.jpg`, `refs/03-inventario.jpg`, `refs/04-admin-panel.jpg`, `refs/05-dashboard.jpg`.

Decisiones para acercarse a la referencia:

- Monitor de madera con bisel metálico, pantalla 4:3, scanlines y glow teal.
- Dock físico con knobs, power, filtros contextuales y carrito.
- Paleta morada/dorada/teal y tipografía pixel.
- Escena con teclado, ratón, consola y elfo.
- Nav de 5 tabs, tablas de 6 columnas y tarjetas de juego con cover, logo, precio y COMPRAR.
- Anchos y proporciones ajustados a 1408×768 (referencia), 1920×1080 y 1366×768.

Desviaciones conscientes:

- Las portadas son **arte original generado** (SVG pixel-art), no capturas de juegos reales.
- Algunos textos y cifras se normalizaron para que sean coherentes entre vistas (precios, pedidos).
- El dashboard usa un gráfico de pastel con leyenda en lugar de etiquetas radiales; el espacio disponible a 1366 es limitado.
- El dashboard móvil apila paneles y permite scroll; no intenta comprimir 5 paneles en 390 px.
- El dock usa etiquetas pequeñas por fidelidad; el drawer móvil las agranda.
- La vista `Reportes` es una extensión coherente no presente en las referencias.

## 5. Navegadores

| Navegador | Versión mínima | Notas |
| --- | --- | --- |
| Chrome/Edge | 105+ | Container queries, `mask`, `dvh` |
| Firefox | 110+ | Container queries |
| Safari | 16+ | Container queries, `dvh` |
| Navegadores antiguos | — | Degradación a una columna; sin garantía de escena |

## 6. Evidencia visual

- [Dashboard escritorio](screenshots/desktop-dashboard.png)
- [Tienda escritorio](screenshots/desktop-store.png)
- [Inventario](screenshots/desktop-inventory.png)
- [Ventas](screenshots/desktop-sales.png)
- [Clientes](screenshots/desktop-clients.png)
- [Reportes](screenshots/desktop-reports.png)
- [Dashboard tablet](screenshots/tablet-dashboard.png)
- [Dashboard móvil](screenshots/mobile-dashboard.png)
- [Tienda móvil](screenshots/mobile-store.png)
- [Inventario móvil](screenshots/mobile-inventory.png)
- [Drawer móvil](screenshots/mobile-drawer.png)
- [Carrito modal](screenshots/cart-modal.png)

## 7. Resultado de la auditoría de fidelidad

La comparación se hace con evidencia reproducible, no con una captura automática del tool:

1. `npm run shots` genera las capturas de los cinco viewports y falla si hay overflow.
2. `npm run qa` valida interacción, nombres accesibles, skip link, plural, duplicados y checkout.
3. `npm run a11y` ejecuta axe-core WCAG 2.2 AA sobre rutas, carrito, modal y escenarios de error/vacío.
4. `npm run encoding:check` impide que vuelva el mojibake en textos visibles y etiquetas ARIA.
5. La revisión humana compara `shots/` y `docs/screenshots/` con las referencias de `refs/` a 1408×768, 1366×768, 768×1024 y 390×844.

La última pasada terminó con 0 fallos de QA, 0 violaciones de axe y 0 viewports con overflow. Las correcciones de esta iteración se registran en `CHANGELOG.md`.

## 8. Criterio de entrega

Una entrega es aceptable cuando:

1. `npm run check` pasa (incluye lint).
2. `npm run qa` termina con 0 fallos y 0 errores de consola, también en CI.
3. `npm run a11y` termina con 0 violaciones WCAG 2.2 A/AA, también en CI.
4. `npm run shots` termina con 0 viewports con overflow.
5. `git diff --exit-code -- dist` no produce cambios tras el build.
6. Las capturas revisadas a 1366×768, 768×1024 y 390×844 mantienen la estética CRT.
7. `npm run package` genera un ZIP y su SHA-256.
8. La documentación no tiene enlaces rotos.
