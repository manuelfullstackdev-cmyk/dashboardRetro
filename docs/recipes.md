# Recetas

Recetas concretas para extender la demo sin romper el contrato ni el layout. Cada una termina con la verificación recomendada.

## 1. Añadir un juego al catálogo

1. Añade un `Product` en [`src/ts/data.ts`](../src/ts/data.ts). Los precios van en centavos.
2. Usa un `cover` existente o crea uno nuevo en [`src/ts/ui/cover.ts`](../src/ts/ui/cover.ts).
3. Añade el id al orden de tienda si debe aparecer en una posición concreta (`STORE_ORDER` en [`src/ts/state.ts`](../src/ts/state.ts)).
4. Actualiza el inventario si el SKU debe existir; el inventario se deriva de `state.products`.
5. Añade una prueba de integridad en [`tests/domain.test.mjs`](../tests/domain.test.mjs) si cambia el volumen.
6. Ejecuta `npm run check` y `npm run qa`.

```ts
{
  id: 'neon-drift',
  sku: '016',
  title: 'Neon Drift',
  price: 2499,
  platform: 'PC',
  genre: 'Indie',
  tags: ['Novedades', 'Indie'],
  stock: 18,
  cover: 'robot',
  logo: { lines: ['NEON', 'DRIFT'], align: 'center', tone: 'cyan', size: 'sm' },
  releaseYear: 2026,
  rating: 4.4,
  sold: 0,
  storeVisible: true
}
```

Si el juego no debe aparecer en la tienda, usa `storeVisible: false` y aparecerá solo en inventario.

## 2. Añadir una portada nueva

1. Añade el tema a `COVER_THEMES` en [`src/ts/domain.ts`](../src/ts/domain.ts).
2. Implementa `miEscena(uid, seed)` en [`src/ts/ui/cover.ts`](../src/ts/ui/cover.ts).
3. Añade el caso en `sceneFor`.
4. Añade el tema al `<select>` del formulario de producto en [`src/ts/main.ts`](../src/ts/main.ts) (se genera desde `COVER_THEMES`).
5. Añade un test de render en [`tests/render.test.mjs`](../tests/render.test.mjs).

Las escenas usan `viewBox="0 0 120 48"` y `shape-rendering="crispEdges"`. No uses `<script>` ni recursos externos.

## 3. Añadir una vista y una ruta

1. Define la ruta en `RouteId` en [`src/ts/types.ts`](../src/ts/types.ts).
2. Añádela a `ROUTES` en [`src/ts/state.ts`](../src/ts/state.ts) con hash y etiqueta.
3. Crea `src/ts/views/mi-vista.ts` con una función que devuelva el contenido interno de `<main class="view">`.
4. Añade el caso en `renderViewContent` de [`src/ts/main.ts`](../src/ts/main.ts).
5. Añade el icono y el item en `NAV_ITEMS` de [`src/ts/ui/shell.ts`](../src/ts/ui/shell.ts) si debe ir en la nav.
6. Añade el hash a `scripts/screenshots.mjs` y `scripts/qa.mjs`.
7. Actualiza README, `docs/components.md` y `docs/quality.md`.

La vista debe tener su `h1` (visible o `.sr-only`) y un `aria-labelledby` en la sección principal.

## 4. Añadir un gráfico

1. Implementa una función pura en [`src/ts/ui/charts.ts`](../src/ts/ui/charts.ts) que devuelva `<svg class="chart-svg">`.
2. Incluye `role="img"` y `aria-label`.
3. Usa ids únicos para gradientes (`chartId`).
4. Renderízalo desde la vista con datos de `state`.
5. Añade un test en [`tests/render.test.mjs`](../tests/render.test.mjs) si la salida es estable.

Para gráficos con muchos puntos, usa `viewBox` y no dependas de dimensiones del DOM. La app no usa Chart.js.

## 5. Conectar un endpoint real

1. Añade el tipo en [`src/ts/types.ts`](../src/ts/types.ts).
2. Documenta el endpoint y el esquema en [`docs/openapi.yaml`](openapi.yaml).
3. Implementa la función en [`src/ts/api.ts`](../src/ts/api.ts) con la rama mock/live.
4. Añade el estado a `AppState` si se reutiliza entre vistas.
5. Carga el dato en `loadData` de [`src/ts/main.ts`](../src/ts/main.ts).
6. Maneja 400/401/404/422/500 con `ApiError`.
7. Prueba el escenario vacío y el error.

Ejemplo de firma:

```ts
export async function getInventoryHistory(): Promise<ApiEnvelope<HistoryEvent[]>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest<HistoryEvent[]>('/inventory/history');
  return { data: [], meta: makeMeta(0, 1, 100) };
}
```

## 6. Añadir un filtro

1. Añade el campo al estado correspondiente en [`src/ts/state.ts`](../src/ts/state.ts).
2. Aplícalo en el selector (`inventoryRows`, `clientRows`, etc.).
3. Añade el `<select>` en `inventoryFilters`/`clientFilters` de [`src/ts/ui/shell.ts`](../src/ts/ui/shell.ts).
4. Maneja el cambio en `onDocumentChange` de [`src/ts/main.ts`](../src/ts/main.ts).
5. Añade el reset si aplica.
6. Añade una comprobación en `scripts/qa.mjs`.

Los filtros deben resetear la página a 1 y limpiar la selección.

## 7. Exportar un CSV

Usa `toCSV` y `downloadTextFile` de [`src/ts/utils.ts`](../src/ts/utils.ts):

```ts
const rows = [
  ['SKU', 'Nombre', 'Stock'],
  ...state.products.map((product) => [product.sku, product.title, product.stock])
];
downloadTextFile(`inventario-${csvDateStamp()}.csv`, toCSV(rows));
showToast('Inventario exportado', `${rows.length - 1} productos.`, 'success');
```

El nombre debe incluir un sello de fecha (`csvDateStamp`) para evitar colisiones.

## 8. Añadir un formulario modal

1. Crea un `<form id="miForm" class="retro-form" novalidate>` dentro de `openModal`.
2. Añade campos Bootstrap (`form-control`, `form-select`) y `invalid-feedback`.
3. Añade el botón submit con `form="miForm"` en el footer.
4. Maneja el `submit` en `onDocumentSubmit` de [`src/ts/main.ts`](../src/ts/main.ts).
5. Valida con `form.checkValidity()` y `form.classList.add('was-validated')`.
6. Cierra el modal, muestra un toast y re-renderiza la vista.

No uses `alert()` ni `confirm()`: usa `openModal` y `showToast`.

## 9. Revisar accesibilidad de un cambio

Checklist rápida:

- ¿El nuevo control se puede usar con Tab, Enter/Espacio y flechas?
- ¿Tiene nombre accesible si es icon-only?
- ¿El foco visible se conserva?
- ¿El texto nuevo tiene contraste suficiente?
- ¿La tabla nueva tiene `caption`, `scope` y `data-label`?
- ¿El cambio se anuncia con `aria-live` si es asíncrono?
- ¿Se respeta `prefers-reduced-motion`?

Ejecuta `npm run qa` y revisa la pestaña de accesibilidad del navegador para el flujo modificado.

## 10. Preparar una release

1. Sube la versión en `package.json` y `src/ts/version.ts`.
2. Añade la entrada en `CHANGELOG.md`.
3. Ejecuta `npm run check`.
4. Ejecuta `npm run shots` y `npm run qa` con el servidor encendido.
5. Copia las capturas finales a `docs/screenshots/`.
6. Ejecuta `npm run package` y revisa `dist/game-quest-store-dashboard-<version>.zip`.
7. Adjunta el SHA-256 de `dist/*.sha256` al handoff.

La versión debe coincidir en `package.json`, `package-lock.json`, `src/ts/version.ts` y `CHANGELOG.md`; `npm run docs:check` lo verifica.

## 11. Cambiar el breakpoint de la escena

1. Modifica las tres media queries de `assets/css/responsive.css` (escena, kiosco y ajustes de tablet).
2. Actualiza `docs/customization.md` y `docs/quality.md`.
3. Revisa 1200×800, 1199×800, 1366×768 y 768×1024.
4. Si cambias el rango de tablet, ajusta `.store-grid` (3 columnas) y las pruebas de `scripts/qa.mjs`.

No cambies solo una de las media queries: la escena y el kiosco deben ser mutuamente excluyentes.

## 12. Añadir un toast o un estado vacío

```ts
showToast('Guardado', 'Los cambios se aplicaron en la demo.', 'success');
```

```ts
renderEmptyState('Sin resultados', 'Prueba con otro filtro.', { label: 'Limpiar', action: 'reset-inventory' });
```

Los toasts viven en `#toastHost` dentro de la pantalla y se apilan; los estados vacíos deben ofrecer una acción cuando sea posible.

Ver también: [Componentes](components.md) · [Integración](integration.md) · [Personalización](customization.md).
