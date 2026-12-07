# AGENTS.md · contexto operativo para asistentes

Este archivo es la guía de entrada para agentes de código que trabajen en **Game Quest Store Dashboard**. Está escrito para que una sesión nueva pueda modificarlo sin romper la estética, el contrato de datos ni la accesibilidad.

## 1. Objetivo del proyecto

Dashboard retro CRT de una tienda de videojuegos ficticia. La prioridad es la **fidelidad visual** a las referencias de `refs/` (monitor, sala, teclado, dock físico, tipografía pixel, paleta morada/dorada y CRT) sin sacrificar una UI usable y responsiva.

La aplicación es estática. Bootstrap 5 pone la base; el resto es CSS y TypeScript propios.

## 2. Comandos

```bash
npm install
npm run dev        # http://127.0.0.1:4173/#/dashboard
npm run typecheck
npm run lint       # ESLint
npm run build
npm test
npm run docs:check
npm run encoding:check # detecta mojibake
npm run check      # typecheck + lint + encoding + docs + tests
npm run shots      # requiere Chrome/Edge; genera shots/
npm run qa         # smoke test funcional; requiere servidor en 4173
npm run a11y       # axe-core WCAG 2.2 AA; requiere servidor en 4173
npm run package    # ZIP de handoff
```

`npm run dev` debe estar corriendo para `shots` y `qa`. Si el navegador no está en una ruta estándar, define `CHROME_PATH`. El servidor y los scripts respetan `BASE_URL`.

## 3. Reglas de arquitectura

- **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`). No añadas `any` implícitos ni desactives flags.
- **No importes `data.ts` desde vistas o componentes.** `data.ts` solo puede ser importado por `api.ts` y por los tests. Las vistas reciben datos desde `state` o por parámetros.
- **No metas datos de negocio en la UI.** Constantes como plataformas, géneros, categorías y niveles viven en `domain.ts`; el dataset demo vive en `data.ts`.
- **Contrato primero:** si añades un endpoint o campo, actualiza `types.ts`, `api.ts`, `docs/openapi.yaml` y la documentación de integración.
- **Estado centralizado:** `state.ts` concentra estado mutable y selectores. No dupliques el carrito, filtros o paginación en el DOM.
- **Render por plantillas:** las vistas devuelven strings HTML; `main.ts` hidrata y delega eventos. No añadas frameworks ni bundlers.
- **Bootstrap 5** para grid, modales, offcanvas, dropdown, formularios, badges y utilidades. No sustituyas sus modales por `<dialog>` salvo justificación.
- **CSS:** tokens en `assets/css/theme.css`; componentes y vistas en `assets/css/app.css`; adaptación en `responsive.css`. Evita estilos inline salvo valores dinámicos puntuales (variables CSS, ángulos de knob, barras de progreso).
- **Unidades:** la escena usa `cqw` del contenedor `.stage`; la UI interna usa `cqw` del contenedor `.screen`. Los componentes fuera de la pantalla (modal/drawer) usan `rem`/px. No mezcles unidades a ciegas.
- **Breakpoints:** el modo escena empieza en **1200 px** (Bootstrap xl). El modo kiosco cubre `< 1200 px` y alturas `< 621 px`. Dentro de la pantalla, container queries en 620 px, 540 px y 400 px. Mantén esta jerarquía.

## 4. Mapa de archivos

```text
index.html                  estructura de la escena y hosts de modal/toast/drawer
src/ts/main.ts              arranque, router hash, eventos, formularios, carrito
src/ts/state.ts             estado, filtros, paginación, carrito y persistencia
src/ts/api.ts               mock/live, escenarios, latencia, ApiError
src/ts/data.ts              15 productos, 10 clientes, 7 pedidos, dashboard y reportes
src/ts/domain.ts            enums/constantes de dominio sin datos
src/ts/types.ts             contrato tipado
src/ts/utils.ts             dinero, fechas, CSV, stock, descarga
src/ts/ui/shell.ts          titlebar, nav, dock, drawer, toasts, modales, estados
src/ts/ui/cover.ts          generación de portadas SVG por tema
src/ts/ui/sprites.ts        sprites pixel y teclado/elfo
src/ts/ui/charts.ts         gráficos SVG (barras, línea, pastel, apilado)
src/ts/views/*.ts           plantillas por ruta
tests/*.test.mjs            utilidades, dominio, render, estado y API
eslint.config.js            reglas de lint (flat config)
assets/css/theme.css        escena CRT, dock, iconos, periféricos
assets/css/app.css          chrome de la app, paneles, tarjetas, tablas, modales
assets/css/responsive.css   kiosco, container queries y viewports
```

## 5. Flujo de datos

1. `main.ts` llama a `listProducts`, `listClients`, `getOrders`, `getInventoryHistory`, `getDashboard` y `getReports` en paralelo.
2. `api.ts` aplica escenario (`?scenario=`), latencia y filtros, y devuelve `{ data, meta }`.
3. `state.ts` guarda el resultado y expone selectores (`filteredStoreProducts`, `inventoryRows`, `cartDetails`, etc.).
4. Las vistas reciben el estado y devuelven HTML.
5. Los eventos de `main.ts` mutan `state` y vuelven a renderizar la zona necesaria.

Errores: `ApiError` con `status`, `code`, `message` y `details`. La UI los muestra con `renderErrorState` y un botón de reintento. No muestres stack traces ni detalles internos. El modo live valida el sobre `{ data, meta }` y las entidades con type guards estrictos (enums, rangos y estructuras anidadas); una respuesta fuera de contrato lanza `GQ_CONTRACT_INVALID` (502). Los GET live tienen timeout configurable (`timeout`, 8 s por defecto), se reintentan una vez y terminan en `GQ_TIMEOUT` (504); los POST no se reintentan.

## 6. Convenciones visuales

- Paleta: fondo `#05040a`/`#131126`; paneles `#211e38`; línea `#5d4e80`; dorado `#f4c97e`; crema `#f7f1e1`; teal `#58e1d1`; verde `#63ea87`; rojo `#ef5b52`.
- Tipografía: **Pixelify Sans** para UI; **Press Start 2P** solo en etiquetas técnicas/OSD/standby. No uses fuentes externas sin actualizar licencias.
- Bordes: doble borde interior (`panel::before`), esquinas pequeñas, sombras duras, sin `border-radius` grandes.
- Botones: `btn-pixel` (o `btn-buy` en tarjetas). No uses `btn btn-primary` de Bootstrap sin la clase retro.
- Portadas: `renderCover(product)` y `coverSvg(product)`. Cada tema usa un SVG generado; no añadas imágenes de juegos reales.
- Iconos: `icon(name)` en `src/ts/ui/icons.ts`; usa las máscaras CSS de `assets/vendor/pixelarticons`. Añade la clase `.icon-*` en `theme.css`.
- Animación: respeta `prefers-reduced-motion`; las animaciones son decorativas y cortas.

## 7. Accesibilidad (no negociable)

- Cada vista tiene un `h1` (visible o `.sr-only`) y una jerarquía de encabezados coherente.
- Botones icon-only llevan `aria-label` + `title`.
- El foco es siempre visible (`:focus-visible`). El skip link apunta a `#view`, `main#view` tiene `tabindex="0"` y `.view:focus-visible` dibuja un anillo visible.
- Las tablas tienen `caption`, `th scope="col"` y `data-label` en celdas para el modo tarjeta.
- Las filas seleccionables son `tabindex="0"` y responden a Enter/Espacio.
- Los sliders (brillo/contraste) tienen `role="slider"`, `aria-valuemin/max/now` y flechas/Home/End.
- El carrito y los filtros tienen nombres accesibles y estado (`aria-current`, `aria-expanded`, `aria-pressed`). El nombre accesible del botón del dock debe contener su texto visible; no lo sobreescribas con un `aria-label` que oculte el contador.
- Cualquier cantidad usa `articleCountLabel()` para el plural (`1 artículo` / `N artículos`), también en dock, FAB, titlebar y resumen del carrito.
- Los formularios limpian `setCustomValidity()` al inicio de `saveProduct`/`saveClient` y en el evento `input` del campo; nunca dejes un error de duplicado pegado tras corregir el valor.
- Los objetivos táctiles miden al menos 24×24 px (WCAG 2.2 `target-size`).
- No introduzcas texto principal con contraste inferior a 4.5:1.
- Los cambios importantes se anuncian con `aria-live` o toast.

### Regresiones prohibidas

Estas ya se corrigieron y tienen cobertura automática; no las reintroduzcas:

1. **Mojibake** en textos visibles o `aria-label` (vocales acentuadas partidas en dos caracteres). `npm run encoding:check` falla y `tests/render.test.mjs` comprueba los acentos de los gráficos.
2. **Skip link roto**: el `href` debe ser `#view`, el foco debe terminar en `main#view` y el hash de ruta no debe cambiar al activarlo.
3. **Región con scroll no focusable**: `main#view` mantiene `tabindex="0"`; axe no debe reportar `scrollable-region-focusable`.
4. **Nombre accesible del carrito**: debe coincidir con el texto visible y usar el plural correcto; axe no debe reportar `label-content-name-mismatch`.
5. **Duplicados pegados**: SKU o correo duplicado se valida de nuevo tras editar el campo y el guardado funciona.
6. **IDs sin escapar** en atributos (`data-id`, `data-select-inventory`, `data-select-client`, `data-product-id`): usa `escapeHtml` también en valores de atributo.

## 8. Pruebas antes de entregar

```bash
npm run check
npm run shots
npm run qa
npm run a11y
```

`shots` debe terminar con 0 viewports con desbordamiento. `qa` debe terminar con 0 fallos y 0 errores de consola. `a11y` debe terminar con 0 violaciones WCAG 2.2 A/AA y con el skip link funcional. Revisa visualmente al menos 1366×768, 768×1024 y 390×844. CI ejecuta typecheck, lint, encoding, docs, tests, QA de navegador, axe y `git diff --exit-code -- dist`.

## 9. Documentación

Si cambias comportamiento, actualiza el documento correspondiente:

- Tokens/estilos/breakpoints → `docs/customization.md`
- API/contrato → `docs/integration.md`, `docs/openapi.yaml`
- Componentes/clases → `docs/components.md`
- Flujos nuevos → `docs/recipes.md`
- Accesibilidad → `docs/accessibility.md`
- Evidencia/QA → `docs/quality.md`
- Entrega/ZIP → `docs/handoff.md`
- Licencias/terceros → `docs/licenses.md`, `docs/third-party-notices.md`
- Pack de agente → `agent/brief.md`, `agent/evals.md`, `agent/compatibility.md` y sus espejos en `docs/`
- Versión → `CHANGELOG.md` y `src/ts/version.ts`

`npm run docs:check` falla si un enlace local no existe o si la versión no está sincronizada.

## 10. Límites conocidos

- No hay backend real; el modo live espera el contrato documentado.
- El PDF de reportes es una simulación: se descarga un CSV equivalente.
- Las portadas son arte original, no imágenes de los juegos reales.
- El checkout no cobra: valida stock, crea un pedido demo, lo inserta en `state.orders`, descuenta stock y vacía el carrito. El stock vive solo en memoria (no se persiste entre recargas).
- El CRT apagado obliga a usar el standby o el botón POWER del dock; no hay persistencia del estado de encendido.
- La escena está pensada para navegadores con container queries; en navegadores antiguos el layout degrada a una columna.

## 11. Evaluaciones (agent evals)

El pack de evaluación vive en `agent/evals.md`, `agent/evals.json`, `AGENT_EVALS.md` y `docs/agent-evals.md`. Cada caso debe indicar prompt, archivos esperados, comandos y criterio de pase.

| # | Caso | Criterio de pase |
| --- | --- | --- |
| 1 | Añadir juego | Tienda, inventario, portada, tests |
| 2 | Nueva vista/ruta | Router, nav, h1, responsive, docs |
| 3 | Error 500 | Panel, reintento, consola limpia |
| 4 | A11y carrito | Teclado, foco, ARIA, contraste |
| 5 | Overflow | 0 en 5 viewports |
| 6 | Endpoint nuevo | Tipos, API, OpenAPI, UI |
| 7 | CSV | Escapado, fecha, toast |
| 8 | Release 1.2.0 | Versiones, capturas, ZIP, SHA-256 |

Al cerrar una tarea, ejecuta el caso correspondiente y registra la evidencia en el PR o en la conversación.

## 12. Criterio de aceptación para una tarea

Una tarea está bien hecha si:

1. `npm run check` pasa.
2. `npm run qa` pasa sin errores de consola.
3. `npm run a11y` pasa sin violaciones WCAG 2.2 A/AA.
4. No hay overflow horizontal en los cinco viewports.
5. La tarea mantiene la estética CRT y la paleta.
6. Se actualizó la documentación afectada y el changelog si cambia la versión.
7. No se importó el mock desde la UI ni se añadieron datos hardcodeados en las vistas.
