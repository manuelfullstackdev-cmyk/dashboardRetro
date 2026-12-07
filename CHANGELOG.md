# Changelog

Todas las versiones notables de Game Quest Store Dashboard.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado semántico.

## [1.2.0] - 2026-12-07

### Añadido

- Validación runtime del sobre `{ data, meta }` y de las entidades del modo live; `GQ_CONTRACT_INVALID` (502) cuando el backend no cumple el contrato.
- Tests de estado, filtros, paginación, persistencia, límite de stock, sobre live, timeout y errores de API (34 pruebas en total).
- ESLint con flat config, script `lint` y ejecución en CI.
- QA de navegador en CI y comprobación de que `dist/` coincide con las fuentes.
- Texto de autor/contacto en el README y guía de reporte privado en `SECURITY.md`.
- Timeout configurable en modo live con reintento único de GET y `GQ_TIMEOUT` (504).
- Type guards estrictos para productos, clientes, pedidos, dashboard, reportes e historial, incluidas estructuras anidadas y rangos.
- `docs/openapi.yaml` documenta `securitySchemes`, la respuesta 502 `GQ_CONTRACT_INVALID` y sincroniza su versión con la app.
- Auditoría `scripts/a11y.mjs` con axe-core WCAG 2.2 A/AA en CI.
- Check `encoding:check` contra mojibake y verificación de versión en README, handoff y OpenAPI.
- Sección de rebranding y despliegue en el README.

### Corregido

- Mojibake en las etiquetas accesibles de los gráficos (`género`, `distribución`, `día`, `línea`).
- El skip link apunta a `#view`, mueve el foco, no altera la ruta hash y `main#view` es focusable con anillo visible.
- El botón del carrito del dock usa su texto visible como nombre accesible; plural correcto en dock, FAB, titlebar y resumen.
- Un SKU o correo duplicado ya no bloquea el formulario después de corregir el valor.
- El carrito ya no permite superar el stock disponible ni 99 unidades de un producto con menos existencias.
- El checkout mock rechaza cantidades inválidas, productos desconocidos y stock insuficiente.
- El checkout demo inserta el pedido en `state.orders`, descuenta stock y refresca la vista.
- Los IDs de producto y archivo se escapan también en atributos HTML.
- Los botones de ventana y enlaces del dock cumplen el objetivo táctil mínimo de 24×24 px.
- El `dist/` commiteado se regeneró para eliminar la deriva respecto a `src/`.

## [1.1.0] - 2026-12-07

### Añadido

- Tarjeta social Open Graph/Twitter con `assets/img/og-image.jpg` a 1200×630 y metadatos canónicos.
- Página `404.html` retro “SEÑAL PERDIDA” para GitHub Pages.
- `robots.txt` y `sitemap.xml`.
- Release automática con tag `v*`, ZIP y SHA-256 adjuntos.
- `npm run check:live` para verificar Pages, OG, 404, assets y release.
- Workflow **Live Check** manual y semanal.
- Servidor local con `BASE_PATH` para reproducir la ruta `/dashboardRetro/`.

### Corregido

- La captura del 404 se tomó con la base path de producción y las fuentes correctas.
- `serve.mjs` devuelve `404.html` con estado 404 en rutas inexistentes.

## [1.0.0] - 2026-12-07

### Añadido

- Escena CRT completa: marco de madera, bisel metálico, scanlines, viñeta, reflejo, teclado, ratón, consola y elfo pixel-art.
- Vistas de tienda, dashboard, inventario, ventas, clientes y reportes con navegación hash.
- Catálogo demo de 15 productos, 10 clientes, 7 pedidos, dashboard y reportes.
- Portadas pixel-art originales generadas como SVG para 14 temas.
- Carrito persistente con checkout demo, edición de cantidades y modal.
- Controles funcionales de brillo, contraste y encendido con OSD y standby.
- Filtros de categoría, plataforma, género, stock, lealtad y gasto.
- Tablas con ordenación, selección, paginación, modo tarjeta y exportación CSV.
- Formularios de alta/edición de producto y cliente con validación nativa.
- Capa API mock/live con `ApiEnvelope`, `ApiError`, latencia y escenarios `empty`, `slow`, `error` y `unauthorized`.
- Contrato OpenAPI 3.1 en `docs/openapi.yaml`.
- Documentación de personalización, integración, componentes, recetas, accesibilidad, calidad, handoff y mantenimiento.
- Pruebas de utilidades, dominio y render; QA de navegador; CI de GitHub Actions.
- Scripts de capturas responsivas, empaquetado ZIP y verificación de documentación.
- Soporte de `prefers-reduced-motion`, foco visible, skip link y anuncios ARIA.
- Responsive verificado a 1920×1080, 1366×768, 768×1024, 390×844 y 360×800.

### Corregido

- Alineación del breakpoint escena/kiosco con Bootstrap xl (1200 px).
- Overflow horizontal a 1920×1080 por padding del `room` y offcanvas oculto.
- Cabeceras de la tabla de clientes con `table-layout: fixed`.
- Recorte del dashboard a 1366×768.
- Solapamiento del carrito móvil con las tarjetas (movido a la titlebar).
- Botones de cierre de modal/drawer con estilo pixel consistente.

### Conocido

- No hay backend real; el modo live espera el contrato documentado.
- El PDF de reportes se simula con un CSV equivalente.
- El arte es original y no representa carátulas oficiales.
