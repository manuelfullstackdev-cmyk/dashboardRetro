# Integración con API

La app funciona por defecto con una capa mock tipada. Está preparada para apuntar a un backend real sin cambiar las vistas: la UI consume `src/ts/api.ts` y los tipos de `src/ts/types.ts`.

Contrato formal: [`openapi.yaml`](openapi.yaml).

## 1. Modos de datos

`src/ts/api.ts` resuelve la configuración en este orden:

1. `window.__GQ_CONFIG__` si existe antes de cargar el módulo.
2. `?scenario=` de la URL.
3. Valores por defecto (`useMock: true`, `baseUrl: '/api'`, latencia 220 ms, timeout 8000 ms).

```html
<script>
  window.__GQ_CONFIG__ = {
    useMock: false,
    baseUrl: 'https://api.midominio.com',
    latency: 220,
    timeout: 8000,
    scenario: 'default'
  };
</script>
<script type="module" src="dist/js/main.js"></script>
```

`timeout` es el máximo por petición live. Al agotarse, los `GET` se reintentan una vez y después lanzan `GQ_TIMEOUT` (504). Los `POST` no se reintentan para no duplicar pedidos; un fallo de red se normaliza como `GQ_NETWORK` (0).

`scenario` acepta `default`, `empty`, `slow`, `error` y `unauthorized`. Los escenarios solo aplican al modo mock.

## 2. Endpoints

| Método | Ruta | Respuesta | Notas |
| --- | --- | --- | --- |
| `GET` | `/products` | `ApiEnvelope<Product[]>` | `q`, `category`, `platform`, `status`, `page`, `pageSize` |
| `GET` | `/clients` | `ApiEnvelope<Client[]>` | `q`, `tier`, `spend`, `page`, `pageSize` |
| `GET` | `/orders` | `ApiEnvelope<Order[]>` | Pedidos recientes |
| `POST` | `/orders` | `ApiEnvelope<Order>` | Crea un pedido demo; 201 en el contrato live |
| `GET` | `/dashboard` | `ApiEnvelope<DashboardData>` | KPIs, series y alertas |
| `GET` | `/reports` | `ApiEnvelope<ReportsData>` | Meses, plataformas y archivos |
| `GET` | `/inventory/history` | `ApiEnvelope<HistoryEvent[]>` | Implementado en el mock y disponible para live |

### Sobre de respuesta

Todas las respuestas tienen la misma forma:

```json
{
  "data": [],
  "meta": {
    "total": 15,
    "page": 1,
    "pageSize": 100,
    "generatedAt": "2026-06-14T18:00:00.000Z"
  }
}
```

### Error

```json
{
  "error": {
    "code": "GQ_STOCK_EMPTY",
    "message": "El producto no tiene stock.",
    "details": { "productId": "racing-mania" }
  }
}
```

La UI usa `ApiError` (`status`, `code`, `message`, `details`) y muestra un panel de error con reintento. No se muestran stack traces. El cliente live valida el sobre y las entidades antes de entregarlos a la UI; si no coinciden con el contrato lanza `GQ_CONTRACT_INVALID` con estado `502`.

La validación es estricta: `Product` exige id, SKU con patrón, título, precio entero positivo, plataforma/género/tema de portada dentro de los enums, tags, stock, logo con líneas/alineación/tono, año 1970–2100, rating 0–5, vendidos y `storeVisible`. `Client`, `Order`, `HistoryEvent`, `DashboardData` (incluidos `kpis`, `adminKpis`, `recentOrders`, `weeklySales`, `alerts`), `ReportsData` y `Meta` se validan campo a campo, incluidas estructuras anidadas y rangos. Un backend que omita `tags`, `logo`, `kpis` o un mes de reportes no pasa el guard.

### Códigos

| Código | Cuándo |
| --- | --- |
| `200` | Lectura correcta |
| `201` | Pedido creado (live) |
| `400` | Query inválida |
| `401` | Sesión caducada |
| `404` | Recurso inexistente |
| `422` | Regla de negocio (carrito vacío, stock) |
| `500` | Error del servidor |
| `502` | Respuesta fuera del contrato (`GQ_CONTRACT_INVALID`) |
| `504` | Timeout de la API (`GQ_TIMEOUT`), tras un reintento en GET |

## 3. Modelo de datos

Precios y montos se expresan en **centavos enteros** para evitar errores de coma flotante.

```ts
interface Product {
  id: string;
  sku: string;
  title: string;
  price: number;          // 5999 = $59.99
  platform: 'Switch' | 'PC' | 'PS5' | 'Xbox' | 'SNES' | 'Genesis' | 'Arcade';
  genre: 'Acción' | 'RPG' | 'Aventura' | 'Clásicos' | 'Indie';
  tags: string[];
  stock: number;
  cover: CoverTheme;
  logo: { lines: string[]; align: 'left'|'center'|'right'|'bottom'; tone: string; size?: string };
  releaseYear: number;
  rating: number;
  sold: number;
  storeVisible: boolean;
}
```

`Client`, `Order`, `DashboardData`, `ReportsData` y `Meta` están en `src/ts/types.ts` y espejados en `openapi.yaml`.

## 4. Ejemplos curl

```bash
# Productos visibles, página 1
curl -s "https://api.midominio.com/products?page=1&pageSize=100"

# Buscar por texto y filtrar por categoría
curl -s "https://api.midominio.com/products?q=chrono&category=Cl%C3%A1sicos"

# Inventario agotado
curl -s "https://api.midominio.com/products?status=out"

# Clientes Platinum
curl -s "https://api.midominio.com/clients?tier=Platinum"

# Crear pedido
curl -s -X POST "https://api.midominio.com/orders" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"lines":[{"productId":"cosmic-odyssey","qty":1}],"customer":"Operador Demo"}'
```

## 5. Modo live

1. Sirve el backend en el mismo origen o habilita CORS para el origen del dashboard.
2. Define `window.__GQ_CONFIG__.useMock = false` y `baseUrl` antes de cargar `main.js`.
3. Implementa los endpoints con el sobre y el esquema de error.
4. Verifica que `meta.total` y `meta.page` coinciden con la paginación real.
5. Si el backend devuelve `401`, la app muestra el estado de sesión caducada.
6. Si el backend devuelve `422`, el checkout muestra el mensaje del servidor.
7. Si el backend tarda más de `timeout`, la app muestra `GQ_TIMEOUT` (504) tras reintentar el GET.
8. El contrato declara `securitySchemes.demoSession` (cookie opcional) y la respuesta `502` en todas las operaciones; la demo pública funciona sin credenciales.

No se requiere token en la demo. Para producción, añade autenticación en el backend y envía cookies o un header `Authorization` desde un wrapper de `fetch`; no guardes secretos en el frontend.

## 6. Paginación y filtros

- `page` empieza en 1; `pageSize` por defecto 100 para la carga inicial.
- Las tablas de inventario y clientes paginan en cliente con 6 registros por página.
- El buscador de tienda filtra en cliente sobre los 12 productos visibles; el backend puede aplicar el mismo filtro si se migra.
- `status` acepta `ok`, `low`, `out`.
- `spend` acepta `low` (< $200), `mid` ($200–$600) y `high` (> $600).

## 7. Rendimiento y caché

- El servidor de desarrollo envía `Cache-Control: no-store`; en producción usa hashes en los assets.
- Los datos se cargan en paralelo con `Promise.all`; no hay cascadas.
- Los gráficos son SVG generados en cliente; no hay librerías de charts.
- Evita bloquear el hilo principal con listas enormes: el dataset demo es de 15 productos y 10 clientes.

## 8. Pruebas de integración

La QA actual valida el modo mock mediante `npm run qa`. Para el modo live, configura `window.__GQ_CONFIG__` y añade pruebas contractuales contra `openapi.yaml` (por ejemplo, `schemathesis` o `dredd`); el smoke test de la demo no cambia de modo por sí solo porque necesita datos deterministas.

```bash
BASE_URL=http://127.0.0.1:4173 npm run qa
```

## 9. Seguridad

- No incluyas claves, tokens ni datos personales reales en `data.ts`.
- El carrito y los knobs se guardan en `localStorage`; no son datos sensibles.
- Escapa cualquier texto que venga del backend antes de insertarlo en HTML. Las vistas actuales usan `escapeHtml` para datos de producto/cliente.
- El checkout demo no procesa pagos.

Ver también: [Componentes](components.md) · [Recetas](recipes.md) · [OpenAPI](openapi.yaml) · [Privacidad](privacy.md) · [Mantenimiento](maintenance.md).
