# Componentes y API interna

La interfaz se compone de funciones que devuelven HTML (strings), más un puñado de helpers de UI y selectores de estado. No hay componentes de framework: Bootstrap 5 aporta comportamiento, y las vistas se hidratan con delegación de eventos en `main.ts`.

## 1. Shell de la aplicación

Archivo: [`src/ts/ui/shell.ts`](../src/ts/ui/shell.ts)

| Función | Devuelve | Uso |
| --- | --- | --- |
| `renderTitlebar(route)` | `<header class="titlebar">` | Marca, página, acciones, avatar/dropdown |
| `renderNav(route)` | `<nav class="app-nav">` | 5 tabs de admin + enlace a tienda |
| `renderDock(route, variant)` | `<div class="dock__inner">` | Controles físicos, filtros/KPIs, carrito |
| `renderEmptyState(title, text, action?)` | `.empty-state` | Estados vacíos de tienda, tablas y paneles |
| `renderErrorState(status, code, message)` | `.error-state` | Error 401/500 con reintento |
| `showToast(title, message, tone)` | efecto | Avisos no bloqueantes con Bootstrap Toast |
| `openModal(title, body, footer, options)` | efecto | Modal compartido (`#appModal`) |
| `closeModal()` | efecto | Cierra el modal activo |
| `focusModalFirstField()` | efecto | Foco diferido en el primer campo |

### Titlebar

La cabecera cambia según la ruta:

- En tienda: marca + `PANEL` + carrito móvil + avatar. No hay nav.
- En admin: marca + página (`- Inventario`, etc.) + ayuda, pantalla completa, power + carrito móvil + avatar.
- En móvil se ocultan ayuda/pantalla completa y la marca usa `GAME QUEST` (`.brand-store` se oculta bajo 620 px).

```html
<header class="titlebar">
  <div class="titlebar__brand"><a href="#/tienda">…</a></div>
  <div class="titlebar__spacer"></div>
  <div class="titlebar__actions">…</div>
</header>
```

### Nav

`renderNav` pinta `ROUTES` desde `state.ts`. La ruta activa recibe `.is-active` y `aria-current="page"`. El icono de tienda a la derecha es un acceso directo. En mobile ≤400 px se ocultan iconos y el enlace de tienda para que los 5 tabs quepan.

### Dock

El dock es el panel físico derecho del monitor. Muestra:

- Dos knobs (`data-knob="brightness|contrast"`) con `role="slider"`.
- Botón de power con `aria-pressed`.
- Sección contextual: categorías (tienda), KPIs (dashboard), filtros (inventario/clientes), periodo (ventas/reportes).
- Carrito compacto (`data-action="open-cart"`).

El mismo HTML se reutiliza en el drawer móvil (`renderDock(route, 'drawer')`). Los estilos del drawer están en `.drawer-retro` y usan px/rem, no `cqw`.

## 2. Vistas

| Archivo | Función | Contenido |
| --- | --- | --- |
| [`src/ts/views/store.ts`](../src/ts/views/store.ts) | `renderStore` | Buscador, grid, tarjetas |
| [`src/ts/views/dashboard.ts`](../src/ts/views/dashboard.ts) | `renderDashboard` | Resumen, tendencia, pedidos, top, usuarios |
| [`src/ts/views/inventory.ts`](../src/ts/views/inventory.ts) | `renderInventory` | Tabla de inventario, filtros, acciones, pager |
| [`src/ts/views/sales.ts`](../src/ts/views/sales.ts) | `renderSales` | KPIs, top juegos, pedidos, ventas semanales, alertas |
| [`src/ts/views/clients.ts`](../src/ts/views/clients.ts) | `renderClients` | Tabla de clientes y acciones |
| [`src/ts/views/reports.ts`](../src/ts/views/reports.ts) | `renderReports` | Ingresos, crecimiento, plataformas, archivos |

Cada vista recibe datos de `state` (no de `data.ts`) y devuelve el contenido interno de `<main class="view">`.

### Store

- `renderStoreGrid()` se usa para actualizar solo el grid al escribir en el buscador.
- `renderStoreCount()` actualiza el contador `#storeCount`.
- Las tarjetas usan `renderCover(product)`.
- Las tarjetas con título largo reciben `.game-card__title--long`.

### Dashboard

- `salesBarChart`, `revenueLineChart`, `pieChart`, `registrationsChart` en [`src/ts/ui/charts.ts`](../src/ts/ui/charts.ts).
- Los paneles usan `.panel`, `.panel__head`, `.panel__title`.
- El layout usa `.dash-grid` y `.dash-col`.

### Inventario y clientes

- Tabla `.retro-table`; en clientes `.retro-table--clients` aplica `table-layout: fixed` y cabeceras en dos líneas.
- Cada `td` incluye `data-label="..."` para el modo tarjeta (`@container (max-width: 540px)`).
- Filas seleccionables: `tabindex="0"`, `aria-selected`, `data-select-inventory` / `data-select-client`.
- Pager: `data-page="inventory|clients"`, `data-page-dir="-1|1"`.
- La selección habilita los botones Editar/Correo/Historial.

### Reportes

- `reportsBarChart` para ingresos mensuales.
- Barras de progreso con `.progress` y `.progress-bar` (variantes `--gold`, `--red`, `--blue`).
- Lista de informes con `data-action="download-report"` y `data-id`.

## 3. UI primitives

### Panel

```html
<section class="panel" aria-labelledby="panel-title">
  <div class="panel__head">
    <h2 class="panel__title" id="panel-title">TÍTULO</h2>
    <span class="panel__hint">Contexto</span>
  </div>
  …
</section>
```

Clases: `.panel`, `.panel__head`, `.panel__title`, `.panel__hint`, `.panel__sub`.

### Botones

- `.btn-pixel` — botón principal retro.
- `.btn-pixel--primary` — CTA dorado (añadir, pagar).
- `.btn-pixel--success`, `--danger`, `--ghost`, `--sm`, `--block`.
- `.btn-buy` — botón `COMPRAR` de tarjetas.
- `.win-btn` — controles de ventana de la titlebar.
- `.icon-btn` — acciones compactas.
- `.admin-btn` — acceso al panel.

Todos pueden combinarse con `data-action` para la delegación de `main.ts`.

### Tarjetas de juego

```html
<article class="game-card">
  <h2 class="game-card__title">…</h2>
  <div class="cover">…</div>
  <div class="game-card__meta">…</div>
  <button class="btn-buy" data-action="buy" data-id="…">COMPRAR</button>
</article>
```

`renderCover(product)` genera el SVG, el logo y el precio.

### Tabla

```html
<table class="retro-table">
  <caption class="sr-only">…</caption>
  <thead><tr><th scope="col">…</th></tr></thead>
  <tbody><tr tabindex="0" data-select-inventory="…"><td data-label="…">…</td></tr></tbody>
</table>
```

### Charts

Todas las funciones de `charts.ts` devuelven SVG con `role="img"` y `aria-label`. No hay dependencia de Chart.js.

### Estados

- `.empty-state` / `.error-state`.
- `.boot` para la carga inicial.
- `.view--error` para centrar errores.
- `.standby` para el CRT apagado.

### Formularios

Dentro de `.retro-form`:

- `.form-label`, `.form-control`, `.form-select`, `.form-check-input`.
- Validación nativa (`required`, `type="email"`, `min`, `step`, `pattern`) y `.was-validated`.
- Mensajes `.invalid-feedback`.
- Los modales usan `#appModalBody` y `#appModalFooter`; el botón submit puede usar `form="productForm"`.

## 4. Estado y selectores

Archivo: [`src/ts/state.ts`](../src/ts/state.ts)

| Selector/función | Devuelve |
| --- | --- |
| `filteredStoreProducts()` | Productos visibles filtrados por búsqueda/categoría |
| `storeProducts()` | Productos con `storeVisible` en orden de tienda |
| `categoryCounts()` | Conteo por categoría |
| `inventoryRows()` | Inventario filtrado y ordenado |
| `clientRows()` | Clientes filtrados |
| `paginate(items, page)` | Página de 6 elementos |
| `cartDetails()` | Líneas con producto, cantidad y total |
| `cartCount()` / `cartTotal()` | Badges y total |
| `addToCart` / `setCartQty` / `removeFromCart` / `clearCart` | Mutaciones persistentes |

El estado se hidrata desde `api.ts`; no se importa el mock en las vistas.

## 5. Utilidades

Archivo: [`src/ts/utils.ts`](../src/ts/utils.ts)

- `formatMoney`, `formatMoneyCompact`, `formatNumber`, `formatPercent`, `formatDate`, `formatLongDate`.
- `stockState`, `loyaltyClass`.
- `escapeHtml`, `toCSV`, `downloadTextFile`.
- `clamp`, `debounce`, `prefersReducedMotion`, `csvDateStamp`.

## 6. Bootstrap 5 en uso

- Grid (`row`, `col-*`, `g-*`) en formularios de modal.
- `form-control`, `form-select`, `form-check-input`, `invalid-feedback`.
- `modal`, `offcanvas`, `dropdown`, `toast`, `progress`, `badge`.
- `btn-close` no se usa: el cierre es `.btn-close-retro` para preservar la estética pixel.

No se usa el JS de Bootstrap para datos: la app controla el estado con TypeScript; Bootstrap se usa para modales, offcanvas, dropdown y toast.

## 7. Accesibilidad de componentes

- Los iconos son `aria-hidden`; los botones icon-only tienen `aria-label`.
- Las tarjetas de juego tienen `aria-label` en el botón de compra.
- Las tablas incluyen `caption` y `scope`.
- Los sliders tienen `role="slider"` y valores ARIA.
- Los paneles con título usan `aria-labelledby`.
- Los estados de carga usan `role="status"`; los toasts usan `role="status"` o `role="alert"`.

Ver también: [Recetas](recipes.md) · [Personalización](customization.md) · [Accesibilidad](accessibility.md).
