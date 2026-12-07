# Changelog

Todas las versiones notables de Game Quest Store Dashboard.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado semántico.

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
