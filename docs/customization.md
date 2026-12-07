# Personalización

Esta guía explica cómo cambiar la apariencia y el contenido sin romper la escena CRT ni el layout responsivo. Los tokens están centralizados en `assets/css/theme.css`; los componentes de la pantalla en `assets/css/app.css`; la adaptación en `assets/css/responsive.css`.

## 1. Tokens de diseño

Los tokens viven en `:root` de `assets/css/theme.css`:

| Token | Valor | Uso |
| --- | --- | --- |
| `--gq-bg` | `#08070f` | Fondo de la sala |
| `--gq-screen` | `#1a172d` | Fondo de la pantalla |
| `--gq-panel` | `#211e38` | Paneles y tarjetas |
| `--gq-line` | `#5d4e80` | Bordes principales |
| `--gq-gold` | `#f4c97e` | Títulos, precios y acentos |
| `--gq-gold-bright` | `#ffe0a3` | Hover y énfasis |
| `--gq-cream` | `#f7f1e1` | Texto principal |
| `--gq-muted` | `#aaa1c0` | Texto secundario |
| `--gq-teal` | `#58e1d1` | Datos, foco y enlaces |
| `--gq-green` | `#63ea87` | Valores positivos y stock |
| `--gq-red` | `#ef5b52` | Errores, alertas y apagado |
| `--gq-purple` | `#8a68be` | Acentos del marco |
| `--font-pixel` | `Pixelify Sans` | UI general |
| `--font-block` | `Press Start 2P` | OSD, standby y etiquetas técnicas |

Para un cambio de tema global, modifica los tokens, no los valores sueltos de cada componente. Si necesitas una variante, añade un bloque `[data-theme="..."]` sobre `:root` y aplícalo en `<html>`.

### Colores directos en componentes

`app.css` conserva colores directos en degradados, sombras y estados concretos de la piel CRT. Los más repetidos son `#5b4c7d` (borde de paneles), `#6b5a8f` (borde en hover) y `#3d3150` (divisores). Se mantienen como excepciones documentadas para no romper degradados de un solo uso; si re-tematizas el template, sustituye primero los tokens de `:root` y después revisa estos valores con `grep -n "#5b4c7d\\|#6b5a8f\\|#3d3150" assets/css/app.css`. No añadas nuevos colores sueltos si existe un token equivalente (`--gq-line`, `--gq-line-soft`, `--gq-panel-2`, etc.).

## 2. Escena CRT

La escena está construida por capas en `index.html` y `theme.css`:

```text
.room                 fondo de la habitación y centrado
  .stage              lienzo 1408:768 con container-type: inline-size
    .stage__wall      pared, brillo ambiental y vetas
    .desk             superficie de madera
    .console          consola parcialmente fuera de cuadro
    .monitor          marco de madera + bisel + pantalla + dock
      .monitor__wood  vetas, biseles y sombras
      .monitor__face  chasis oscuro con rejilla
      .monitor__screen-frame  bisel metálico
      .screen         contenido de la app + capas de cristal
      .dock           controles físicos y filtros
    .keyboard         teclado generado por JS
    .mouse            ratón y cable
    .elf              figurita pixel-art
    .stage__vignette  viñeta final
```

Puntos clave:

- `.stage` usa `width: min(100vw, 1920px, 183vh)` y `aspect-ratio: 1408 / 768`.
- El modo escena se activa desde **1200 px** de ancho y **621 px** de alto. Por debajo, `.stage` pasa a `100vw × 100dvh` y el monitor ocupa la pantalla.
- La pantalla es un contenedor (`container-type: inline-size`), por lo que `1cqw` dentro de `.screen` equivale al 1 % del ancho de la pantalla, no al viewport.
- El dock está fuera de `.screen`: sus `cqw` son del `.stage`. No mezcles ambos contextos al ajustar tamaños.
- Las capas `.screen__glass`, `.screen__scanlines` y `.screen__glare` son decorativas y tienen `pointer-events: none`.
- El apagado se controla con `.monitor--off` en `#monitor`; el standby se muestra y el botón POWER del dock cambia `aria-pressed`.
- El brillo y el contraste se aplican con variables CSS en `.screen`: `--screen-brightness` y `--screen-contrast`. No pongas `filter` directamente al `.screen`; el apagado usa `!important`.

### Cambiar la madera

Edita el `background` de `.monitor__wood` y los tonos de `.desk`. Mantén el bisel interior y las sombras para conservar el volumen. Si cambias la paleta, revisa también `.stage__wall` y `.stage__vignette` para que la luz ambiental siga teniendo sentido.

### Cambiar el teclado, ratón o elfo

- El teclado se genera con `keyboardMarkup()` en `src/ts/ui/sprites.ts`; los colores de teclas están en `.kb-key--red`, `.kb-key--teal`, `.kb-key--dark`, `.kb-key--space`.
- El elfo se genera con `elfMarkup()` y el sprite `ELF`; su contenedor es `.elf` y su sombra `.elf__shadow`.
- El ratón y la consola son CSS puro en `theme.css` (`.mouse`, `.console`).

## 3. Tipografía

Las fuentes están locales en `assets/fonts/` y se cargan con `@font-face`:

- `PixelifySans-*.ttf` (400/500/600/700).
- `PressStart2P-Regular.ttf`.

Para cambiar la fuente principal:

1. Copia los archivos a `assets/fonts/`.
2. Añade el `@font-face` y actualiza `--font-pixel`.
3. Revisa los `clamp()` de tamaños; Pixelify Sans es más ancha que una sans convencional.
4. Actualiza las licencias en `THIRD-PARTY-NOTICES.md` y `assets/fonts/`.

No uses `font-size` en `vw` para la UI de la pantalla: usa `cqw` con `clamp()` para que escale con el monitor.

## 4. Paleta de portadas

Cada producto tiene un `cover` (`space`, `knight`, `dungeon`, `shooter`, `adventure`, `platform`, `clock`, `castle`, `fighter`, `speed`, `crystal`, `robot`, `forest`, `racing`) y un `logo` con líneas, alineación, tono y tamaño.

- Los temas y escenas están en `src/ts/ui/cover.ts`.
- Los sprites en `src/ts/ui/sprites.ts`.
- El logo y el precio se renderizan en HTML sobre el SVG para mantener la tipografía y la accesibilidad.
- Para una portada nueva, añade el tema a `COVER_THEMES` en `src/ts/domain.ts`, implementa la escena en `cover.ts` y añade la opción al formulario de producto.

## 5. Layout de la app

Los contenedores principales son:

- `.titlebar`: cabecera tipo ventana retro; altura fluida con `min-height: max(34px, 5.1cqw)`.
- `.app-nav`: tabs de admin; en tienda no se renderiza.
- `.view`: área desplazable con `overflow-y: auto`; en escritorio el contenido cabe, en móvil se apila.
- `.panel`: doble borde; usado en dashboard, ventas, inventario, clientes y reportes.
- `.store-grid`: 4 columnas por defecto, 2 en container ≤620 px y 3 en tablet (621–900 px de viewport).
- `.dash-grid` / `.sales-grid` / `.reports-grid`: 2 columnas en escritorio; 1 columna bajo 620 px de pantalla.

### Breakpoints

| Rango | Modo | Cambios |
| --- | --- | --- |
| ≥1200 px y ≥621 px | Escena CRT | Monitor escalado, dock visible, 4 columnas |
| <1200 px o <621 px | Kiosco | Monitor a pantalla completa, dock oculto, botón de filtros |
| Pantalla ≤620 px | Móvil/tablet estrecha | 1 columna, tienda 2 columnas, título corto, menos acciones |
| Pantalla ≤540 px | Tablas | Filas convertidas en tarjetas con `data-label` |
| Pantalla ≤400 px | Móvil pequeño | Sin iconos en tabs, marca compacta, sin enlace de tienda en nav |

Los breakpoints de Bootstrap usados como referencia son `lg` (992), `xl` (1200) y `md` (768). El modo kiosco se alinea con `xl`; no introduzcas un breakpoint arbitrario sin actualizar `docs/quality.md`.

## 6. Cambiar textos y copy

- Títulos de vistas: `src/ts/views/*.ts`.
- Navegación y cabecera: `src/ts/ui/shell.ts` (`NAV_ITEMS`, `renderTitlebar`, `renderDock`).
- Datos demo: `src/ts/data.ts`.
- Constantes de dominio: `src/ts/domain.ts`.
- Contrato: `src/ts/types.ts` y `docs/openapi.yaml`.

Mantén los `h1` de cada vista y las etiquetas `aria-label` en español si el resto de la UI sigue en español.

## 7. Controles del monitor

- **Brillo/contraste:** arrastra el knob o usa flechas/Home/End. Los valores se guardan en `localStorage` (`gq-store-state-v1`).
- **Power:** apaga la pantalla y muestra el standby; se enciende desde el standby o el botón POWER del dock.
- **Pantalla completa:** botón azul de la titlebar.
- **Filtros móviles:** botón verde de la titlebar; abre un offcanvas con los mismos controles y filtros.
- **OSD:** muestra el valor mientras ajustas; se oculta a los 1.1 s.

## 8. Qué no cambiar sin revisar

- No quites `container-type` de `.stage`/`.screen`: toda la escala depende de eso.
- No conviertas `.view` en `overflow: visible` en escritorio; el contenido podría tapar el borde del monitor.
- No añadas `position: fixed` para toasts o drawers dentro del CRT; rompería la escena. Los modales viven fuera del stage.
- No pongas `filter` o `transform` en un ancestro del modal/dropdown; afecta al cálculo de posición de Bootstrap.
- No uses imágenes externas de juegos reales; las portadas son arte original generado.

## 9. Enlaces relacionados

- [Componentes](components.md)
- [Recetas](recipes.md)
- [Integración](integration.md)
- [Accesibilidad](accessibility.md)
- [Calidad](quality.md)
