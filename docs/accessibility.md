# Accesibilidad

La demo busca un nivel **WCAG 2.2 AA** razonable para una interfaz temática. La estética CRT (scanlines, viñeta, texto pixel) introduce tensiones que se compensan con contraste, tamaño mínimo, foco visible y alternativas de teclado.

## 1. Lo que ya está implementado

- `lang="es"` y `<meta name="viewport">`.
- Skip link `Saltar al contenido` que apunta a `#view`, mueve el foco a la región principal y no cambia la ruta hash. `main#view` lleva `tabindex="0"` para que la región con scroll sea navegable con teclado.
- El foco se dibuja con `:focus-visible` (outline dorado de 2 px); `.view:focus-visible` mantiene el anillo dentro de la pantalla CRT.
- Un `h1` por vista (visible o `.sr-only`) y jerarquía de `h2`/`h3`.
- Navegación con `aria-current="page"` y `aria-label` en el nav.
- Botones icon-only con `aria-label` y `title`.
- El botón del carrito del dock usa como nombre accesible su propio texto visible (`Abrir carrito, CARRITO 1 artículo · $0.00`); el FAB y la titlebar comparten el mismo patrón con un `.sr-only` y no sobreescriben el nombre con un `aria-label` que oculte el texto.
- El plural del carrito se centraliza en `articleCountLabel()`: `1 artículo` / `N artículos`, también en el dock, FAB, titlebar y resumen del modal.
- Formularios con `<label>`, `required`, `type`, `min`, `step`, `pattern` y `invalid-feedback`. La validación de duplicados limpia `setCustomValidity()` al empezar y al editar el campo, y vuelve a comprobar el estado antes de guardar.
- Modales y offcanvas de Bootstrap con foco atrapado y cierre con Esc.
- Tablas con `caption`, `th scope="col"`, `aria-selected` y `data-label` para el modo tarjeta.
- Filas seleccionables con `tabindex="0"` y Enter/Espacio.
- Sliders de brillo/contraste con `role="slider"`, `aria-valuemin`, `aria-valuemax`, `aria-valuenow`, flechas, Home y End.
- `aria-live` en contadores, toasts y anuncios de ruta.
- `:focus-visible` con outline dorado de 2 px.
- `prefers-reduced-motion` desactiva animaciones y transiciones.
- Toasts con `role="status"`/`role="alert"` y cierre accesible.
- Estado del power con `aria-pressed`.
- Sin dependencia de color únicamente: los stock bajos llevan texto (`Bajo Stock`) además de color.
- Iconos decorativos con `aria-hidden`; las portadas SVG no se anuncian (el título de la tarjeta es la fuente de verdad).

## 2. Atajos de teclado

| Tecla | Acción |
| --- | --- |
| `Tab` / `Shift+Tab` | Navegar controles |
| `Enter` / `Espacio` | Activar botón, fila, tab o standby |
| `↑` / `↓` / `←` / `→` | Ajustar knob enfocado |
| `Home` / `End` | Mínimo/máximo del knob |
| `/` | Enfocar el buscador de tienda (navega a tienda si hace falta) |
| `Esc` | Cerrar modal/offcanvas o drawer |
| `F6` (navegador) | Cambiar de región (comportamiento del navegador) |

Los tabs del nav son enlaces y se activan con Enter. El drawer móvil se abre con el botón de filtros y se cierra con Esc o el botón de cierre.

## 3. Contraste

Los pares principales cumplen AA en texto normal:

| Texto | Fondo | Ratio aproximado |
| --- | --- | --- |
| `#f7f1e1` sobre `#211e38` | 12.6:1 | OK |
| `#f4c97e` sobre `#211e38` | 8.9:1 | OK |
| `#58e1d1` sobre `#131126` | 12.1:1 | OK |
| `#63ea87` sobre `#131126` | 12.8:1 | OK |
| `#aaa1c0` sobre `#211e38` | 6.7:1 | OK |
| `#f7f1e1` sobre `#42345f` | 8.5:1 | OK |

Las etiquetas del dock son pequeñas (≈9–12 px). Aumenta el zoom del navegador o el brillo si el monitor real reduce el contraste. El texto crítico (importes, estados, botones) no depende de tamaños menores a 10 px.

## 4. Pruebas manuales recomendadas

1. Navega toda la app solo con teclado desde la URL hasta el checkout. El primer `Tab` debe enfocar el skip link; `Enter` debe dejar el foco en `main#view` con anillo visible.
2. Comprueba el foco visible en botones, tabs, filas, selects y knobs.
3. Abre el drawer móvil con teclado y verifica que el foco entra y sale.
4. Apaga el CRT; comprueba que el standby se puede activar con Enter/Espacio.
5. Ejecuta con `prefers-reduced-motion: reduce` y verifica que no hay animaciones molestas.
6. Prueba con zoom 200 % a 1366×768.
7. Revisa la consola: no debe haber errores.
8. Prueba un lector de pantalla (NVDA + Edge/Chrome o VoiceOver + Safari) en dashboard, inventario y carrito; el dock debe anunciar el mismo texto que se ve.

## 5. Limitaciones conocidas

- Las scanlines y la viñeta son decorativas y pueden reducir ligeramente el contraste percibido en pantallas de baja calidad. No cubren el texto principal con opacidad alta.
- El dock físico usa tipografía muy pequeña por fidelidad al diseño; los controles equivalentes están en el drawer móvil con tamaños mayores.
- La demo no se ha certificado con una versión concreta de NVDA/JAWS; se han seguido patrones ARIA estándar y se recomienda una pasada manual antes de publicar.
- Los gráficos SVG tienen `role="img"` y una etiqueta general; no ofrecen una tabla de datos alternativa. Para producción, añade un `<details>` con la tabla deseries.
- El carrito vacío y los estados vacíos usan texto e iconos; no hay ilustraciones con información esencial.
- El modo live debe escapar los textos del backend; la demo usa `escapeHtml` en los datos de producto/cliente.

## 6. Evidencia

- `npm run qa` comprueba nombres accesibles, IDs duplicados, overflow, skip link, foco de `#view`, plural del carrito, duplicados de SKU/correo y checkout con descuento de stock.
- `npm run a11y` ejecuta axe-core 4.14 en las seis rutas de escritorio, tablet, móvil, carrito vacío/lleno, modal y escenarios `error`/`empty`. Falla con cualquier violación WCAG 2.2 A/AA.
- Reglas cubiertas de forma explícita: `label-content-name-mismatch` (nombre del dock) y `scrollable-region-focusable` (`main#view`). La etiqueta `target-size` obliga a que los botones de ventana y los enlaces del dock midan al menos 24×24 px.
- Capturas: [`docs/screenshots/mobile-drawer.png`](screenshots/mobile-drawer.png), [`docs/screenshots/desktop-clients.png`](screenshots/desktop-clients.png).
- `npm run docs:check` verifica que esta página y sus enlaces existen.

## 7. Cómo reportar un problema

Abre un issue con: vista, viewport, navegador/lector, pasos, resultado esperado y captura. No incluyas datos personales reales.
