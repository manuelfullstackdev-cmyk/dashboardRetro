# GAME QUEST STORE · Dashboard retro CRT

[![Demo en vivo](https://img.shields.io/badge/DEMO-EN%20VIVO-58e1d1?style=flat-square)](https://manuelfullstackdev-cmyk.github.io/dashboardRetro/)
[![CI](https://github.com/manuelfullstackdev-cmyk/dashboardRetro/actions/workflows/ci.yml/badge.svg)](https://github.com/manuelfullstackdev-cmyk/dashboardRetro/actions/workflows/ci.yml)
[![Live Check](https://github.com/manuelfullstackdev-cmyk/dashboardRetro/actions/workflows/live.yml/badge.svg)](https://github.com/manuelfullstackdev-cmyk/dashboardRetro/actions/workflows/live.yml)
[![Node](https://img.shields.io/badge/Node-%E2%89%A520.19-63ea87?style=flat-square)](.nvmrc)
[![License: MIT](https://img.shields.io/badge/License-MIT-f4c97e.svg)](LICENSE)
[![Release](https://img.shields.io/badge/Release-v1.2.0-f4c97e.svg)](https://github.com/manuelfullstackdev-cmyk/dashboardRetro/releases/tag/v1.2.0)

**Demo en vivo:** [manuelfullstackdev-cmyk.github.io/dashboardRetro](https://manuelfullstackdev-cmyk.github.io/dashboardRetro/)  
**404 retro:** [manuelfullstackdev-cmyk.github.io/dashboardRetro/404.html](https://manuelfullstackdev-cmyk.github.io/dashboardRetro/404.html)

Dashboard de demostración para una tienda de videojuegos ficticia. Reproduce una escena de cuarto oscuro con un monitor CRT de madera, controles físicos de brillo/contraste, teclado, ratón, consola y una figurita pixel-art; dentro de la pantalla conviven la tienda, el dashboard analítico, inventario, ventas, clientes y reportes.

**Stack:** Bootstrap 5.3.3 · TypeScript 5.7 estricto · CSS con container queries · datos demo tipados · sin bundler (solo `tsc`).

![Dashboard principal](docs/screenshots/desktop-dashboard.png)

## Inicio rápido

Requisitos: Node.js **20.19+** (ver `.nvmrc`) y un navegador moderno con soporte de container queries.

```bash
npm install
npm run dev
# http://127.0.0.1:4173/#/dashboard
```

Build de producción y verificación:

```bash
npm run typecheck
npm run build
npm test
npm run docs:check
```

La app es estática: `index.html` + `assets/` + `dist/js/`. No necesita backend para funcionar con los datos mock.

## Rutas

| Ruta | Vista | Contenido principal |
| --- | --- | --- |
| `#/tienda` | Tienda | Buscador, categorías, 12 juegos visibles y carrito |
| `#/dashboard` | Dashboard | Resumen de ventas, tendencia, pedidos, top juegos y registros |
| `#/inventario` | Inventario | Tabla de 15 SKU, stock, filtros, paginación y exportación CSV |
| `#/ventas` | Ventas | KPIs de hoy, pedidos recientes, top juegos, ventas semanales y alertas |
| `#/clientes` | Clientes | 10 clientes, lealtad, gasto, filtros y acciones |
| `#/reportes` | Reportes | Ingresos mensuales, crecimiento, plataformas y descargas |

La tienda se abre desde la marca o desde el icono de tienda del panel. El botón `PANEL` de la cabecera de tienda lleva al dashboard.

## Funcionalidad

- **Escena CRT completa** con marco de madera, bisel metálico, scanlines, viñeta, reflejo y LEDs.
- **Controles físicos funcionales:** brillo y contraste con arrastre o teclado; botón de encendido con standby; OSD.
- **Carrito persistente** en `localStorage`, cantidades, eliminación, total y checkout simulado con validación.
- **Catálogo demo** de 15 productos con portadas pixel-art originales generadas en SVG (sin imágenes externas).
- **Buscador y filtros** por categoría, plataforma, género, estado de stock, lealtad y gasto.
- **Tablas accesibles** con ordenación, selección de fila, paginación y modo tarjeta en móvil.
- **Formularios** de alta/edición de producto y cliente con validación nativa y feedback Bootstrap.
- **Reportes CSV** generados en el navegador; PDF marcado como simulación para el backend real.
- **Estados** de carga, vacío, error 401/500 y modo lento.
- **404 retro** “SEÑAL PERDIDA” para GitHub Pages.
- **Responsive** de 360 px a 1920 px con verificación automatizada.
- **GitHub Pages + CI + Release** con ZIP y SHA-256 automatizados.

## Datos demo y escenarios

La capa API vive en `src/ts/api.ts` y devuelve sobres tipados `{ data, meta }`. Los datos están en `src/ts/data.ts` y los tipos de dominio en `src/ts/types.ts`.

| Escenario | URL | Comportamiento |
| --- | --- | --- |
| Normal | `#/dashboard` | 15 productos, 10 clientes, 7 pedidos |
| Vacío | `?scenario=empty#/dashboard` | catálogo, tablas y gráficos vacíos |
| Lento | `?scenario=slow#/dashboard` | latencia de ~1.4 s |
| Error 500 | `?scenario=error#/dashboard` | panel de error y reintento |
| No autorizado | `?scenario=unauthorized#/dashboard` | error 401 |

Configuración de integración:

```html
<script>
  window.__GQ_CONFIG__ = {
    useMock: false,
    baseUrl: 'https://api.ejemplo.com',
    latency: 220,
    scenario: 'default'
  };
</script>
```

El contrato completo está en [`docs/openapi.yaml`](docs/openapi.yaml) y la guía de integración en [`docs/integration.md`](docs/integration.md).

## Responsive verificado

| Viewport | Resolución | Comportamiento |
| --- | --- | --- |
| Desktop Full HD | 1920 × 1080 | Escena CRT completa, 4 columnas, dock lateral |
| Desktop budget | 1366 × 768 | Escena CRT completa, 4 columnas, sin recortes |
| Tablet iPad | 768 × 1024 | Monitor a pantalla completa, tienda a 3 columnas |
| iPhone moderno | 390 × 844 | Una columna, tablas en tarjetas, drawer de filtros |
| Android dominante | 360 × 800 | Igual que 390, navegación compacta |

La verificación visual y de overflow se puede repetir con `npm run shots` (5 viewports base + 1408×768 de referencia, genera `shots/`) y la comprobación funcional con `npm run qa`. Requiere Chrome o Edge; se puede apuntar con `CHROME_PATH`.

## Capturas

| Escritorio | Tablet | Móvil |
| --- | --- | --- |
| ![Tienda](docs/screenshots/desktop-store.png) | ![Dashboard tablet](docs/screenshots/tablet-dashboard.png) | ![Tienda móvil](docs/screenshots/mobile-store.png) |
| ![Inventario](docs/screenshots/desktop-inventory.png) | ![Drawer móvil](docs/screenshots/mobile-drawer.png) | ![Dashboard móvil](docs/screenshots/mobile-dashboard.png) |

**404 retro:** [ver captura](docs/screenshots/404-page.png) · [abrir página](https://manuelfullstackdev-cmyk.github.io/dashboardRetro/404.html)

Más evidencia en [`docs/quality.md`](docs/quality.md). Las capturas se generan con Puppeteer Core y Edge/Chrome en `scripts/screenshots.mjs`.

## Arquitectura

```text
index.html                  shell HTML, CRT, modales, offcanvas y metadatos sociales
404.html                    página “SEÑAL PERDIDA” para GitHub Pages
robots.txt / sitemap.xml    SEO de la landing pública
assets/
  img/og-image.jpg          tarjeta social 1200×630
  css/theme.css             escena, pantalla, dock, iconos, accesorios
  css/app.css               chrome, vistas, componentes y estados
  css/responsive.css        kiosco, container queries y viewports
  fonts/                    Pixelify Sans + Press Start 2P (OFL)
  vendor/bootstrap/         Bootstrap 5.3.3 local (MIT)
  vendor/pixelarticons/     iconos pixel (MIT)
src/ts/
  domain.ts                 constantes de dominio (sin datos)
  types.ts                  contrato tipado de la app
  data.ts                   dataset demo
  api.ts                    API mock/live + escenarios + errores
  state.ts                  estado, selectores, carrito, filtros
  utils.ts                  formato, CSV, fechas, validación
  main.ts                   arranque, router, eventos, modales
  ui/                       iconos, sprites, portadas, gráficos, shell
  views/                    tienda, dashboard, ventas, inventario, clientes, reportes
scripts/                    serve, screenshots, QA, docs y packaging
tests/                      pruebas de utilidades, dominio y render
docs/                       documentación, OpenAPI y capturas
agent/                      brief, evaluaciones y compatibilidad para asistentes
```

No hay framework de UI adicional: Bootstrap 5 aporta grid, modales, offcanvas, dropdowns, formularios y utilidades; la piel retro es CSS propio.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor estático en `127.0.0.1:4173` |
| `npm run build` | Compila TypeScript a `dist/js` |
| `npm run typecheck` | Comprueba tipos sin emitir |
| `npm run lint` | ESLint sobre fuentes, scripts y tests |
| `npm test` | Build + 34 pruebas de `node:test` |
| `npm run check` | Typecheck + lint + encoding + docs + tests |
| `npm run docs:check` | Verifica enlaces, versión y archivos obligatorios |
| `npm run encoding:check` | Detecta mojibake en fuentes, estilos y documentación |
| `npm run shots` | Capturas de 5 viewports y auditoría de overflow |
| `npm run qa` | Smoke test funcional con Puppeteer |
| `npm run a11y` | Auditoría axe-core WCAG 2.2 A/AA con Puppeteer |
| `npm run check:live` | Verifica Pages, OG image, 404 y release (URL publicada) |
| `npm run package` | Genera el ZIP de handoff en `dist/` |

La release se publica automáticamente al subir un tag `v*`; el workflow `.github/workflows/release.yml` ejecuta build, tests, empaquetado y adjunta el ZIP + `.sha256` al release. El workflow **CI** ejecuta además lint, encoding, QA de navegador, axe y una comprobación de que `dist/` coincide con las fuentes.

## Rebranding y despliegue

La base path vive en un único sitio (`scripts/serve.mjs` la recibe por `BASE_PATH`, y `LIVE_URL`/`BASE_URL` permiten probarla), pero la URL pública de GitHub Pages está hardcodeada en los metadatos y la documentación. Para rebautizar el proyecto cambia exactamente estos puntos:

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | `canonical`, `og:url`, `og:image`, `twitter:image` y `<title>` |
| `404.html` | Enlace de vuelta a la demo (si se personaliza) |
| `robots.txt` | `Sitemap:` absoluto |
| `sitemap.xml` | `<loc>` absoluto |
| `README.md` | Badges, demo, 404 y enlaces de release/autor |
| `scripts/check-live.mjs` | `LIVE_URL` por defecto y `RELEASE_TAG` |
| `.github/workflows/live.yml` y `release.yml` | URLs y rutas de Pages/Release |
| `package.json` | `name`, `description` y metadatos |
| `assets/img/og-image.jpg` y `assets/img/favicon.svg` | Marca social y favicon |
| `docs/handoff.md`, `docs/quality.md` | Referencias a la URL publicada |

Si cambias la base path, verifica con `BASE_URL=http://127.0.0.1:4173/` y `BASE_PATH=/nueva-ruta npm run dev`, y actualiza también `LIVE_URL` al comprobar la demo.

## Autor

**Manuel Fernández** · [github.com/manuelfullstackdev-cmyk](https://github.com/manuelfullstackdev-cmyk) · [demo en vivo](https://manuelfullstackdev-cmyk.github.io/dashboardRetro/)

## Accesibilidad

Incluye skip link funcional hacia `main#view`, jerarquía de encabezados, `aria-current` en navegación, etiquetas en formularios, `aria-live` para toasts y contadores, tablas con `caption`/`scope`, navegación por teclado en filas y sliders, foco visible, objetivos táctiles de 24×24 px, soporte de `prefers-reduced-motion` y contraste alto en texto principal. `npm run a11y` ejecuta axe-core WCAG 2.2 A/AA en CI. Detalle y limitaciones en [`docs/accessibility.md`](docs/accessibility.md).

## Documentación

- [Personalización](docs/customization.md): tokens, escena, fuentes y breakpoints.
- [Integración](docs/integration.md): API, modos, contrato y ejemplos curl.
- [Componentes](docs/components.md): shell, vistas, UI y clases reutilizables.
- [Recetas](docs/recipes.md): añadir juego, ruta, gráfico, endpoint o exportación.
- [OpenAPI](docs/openapi.yaml): contrato formal de la API.
- [Accesibilidad](docs/accessibility.md): evidencias y checklist.
- [Calidad](docs/quality.md): comandos, capturas, QA y resultados.
- [Handoff](docs/handoff.md): qué se entrega, cómo empaquetar y verificar.
- [Mantenimiento](docs/maintenance.md): versionado, soporte y actualizaciones.
- [Índice de documentación](docs/README.md) · [Licencias](docs/licenses.md) · [Licencias (raíz)](LICENSES.md) · [Terceros](docs/third-party-notices.md) · [Privacidad](docs/privacy.md).
- [Contexto para asistentes](AGENTS.md) · [Brief](agent/brief.md) · [Evaluaciones](agent/evals.md) · [Compatibilidad](agent/compatibility.md) · [Brief en docs](docs/agent-brief.md) · [Evals en docs](docs/agent-evals.md) · [Compatibilidad en docs](docs/agent-compatibility.md) · [Evals raíz](AGENT_EVALS.md) · [Evals JSON](agent/evals.json).
- [Terceros y licencias](THIRD-PARTY-NOTICES.md) · [Licencia MIT](LICENSE) · [Changelog](CHANGELOG.md) · [Seguridad](SECURITY.md).

## License scope split / Alcance de la licencia

| Elemento | Licencia | Alcance |
| --- | --- | --- |
| Código TypeScript, HTML y CSS | MIT | Uso, modificación, distribución y venta |
| Documentación y capturas | MIT | Misma licencia del template |
| Arte pixel-art original | MIT | Portadas y sprites de `src/ts/ui` |
| Fuentes | SIL OFL 1.1 | Pixelify Sans y Press Start 2P |
| Terceros | MIT | Bootstrap y Pixelarticons |
| Marcas de videojuegos | No licenciadas | Uso nominativo, sin afiliación |

- **Código y documentación:** MIT, ver [`LICENSE`](LICENSE), [`LICENSES.md`](LICENSES.md) y [`docs/licenses.md`](docs/licenses.md).
- **Arte pixel-art:** original, generado para esta demo en `src/ts/ui/cover.ts` y `src/ts/ui/sprites.ts`; se entrega bajo la misma licencia del template.
- **Terceros:** Bootstrap, Pixelarticons y las fuentes tienen sus propias licencias; ver [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) y [`docs/third-party-notices.md`](docs/third-party-notices.md).
- **Marcas:** los nombres de videojuegos se usan de forma nominativa en datos ficticios. No hay ROMs, capturas de juegos reales ni afiliación con sus titulares.

### Third-party notices / Avisos de terceros

- Bootstrap 5.3.3 — MIT — [`assets/vendor/bootstrap/LICENSE`](assets/vendor/bootstrap/LICENSE).
- Pixelarticons 2.0.0 — MIT — [`assets/vendor/pixelarticons/LICENSE`](assets/vendor/pixelarticons/LICENSE).
- Pixelify Sans — SIL OFL 1.1 — [`assets/fonts/OFL-PixelifySans.txt`](assets/fonts/OFL-PixelifySans.txt).
- Press Start 2P — SIL OFL 1.1 — [`assets/fonts/OFL-PressStart2P.txt`](assets/fonts/OFL-PressStart2P.txt).

### AI-generated art provenance / Procedencia del arte

Las portadas y sprites son arte original determinista creado en el código; no se generaron con un modelo de imágenes y no reproducen carátulas oficiales. Las referencias de `refs/` no se redistribuyen.

## Qué incluye y qué no

Incluye la interfaz completa, datos demo, capa API mock, contrato OpenAPI, documentación, pruebas, CI, capturas y script de empaquetado. No incluye backend real, autenticación, pasarela de pago, generación real de PDF ni imágenes de portadas de terceros. El modo live está preparado para conectar un backend compatible.

Hecho con cariño por píxeles, scanlines y tipos estrictos.
