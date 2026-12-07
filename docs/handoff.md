# Handoff del template

Versión: **1.2.0**. Este documento describe qué se entrega, cómo verificarlo y cómo empaquetarlo.

## 1. Contenido

| Bloque | Incluido |
| --- | --- |
| App estática | `index.html`, `assets/css`, `assets/fonts`, `assets/vendor`, `dist/js` |
| Código fuente | `src/ts` con TypeScript estricto |
| Datos demo | 15 productos, 10 clientes, 7 pedidos, dashboard y reportes |
| Contrato | `docs/openapi.yaml` |
| Documentación | README, AGENTS, docs de personalización, integración, componentes, recetas, accesibilidad, calidad, mantenimiento |
| Evidencia visual | `docs/screenshots` |
| Pruebas | `tests`, `scripts/qa.mjs`, `scripts/a11y.mjs`, `scripts/screenshots.mjs` |
| Automatización | `.github/workflows/ci.yml`, `npm run check`, `npm run a11y` |
| Empaquetado | `scripts/package.mjs`, `npm run package` |
| Arte | Portadas y sprites originales generados en `src/ts/ui` |
| Terceros | Bootstrap, Pixelarticons, fuentes OFL con licencias locales |

## 2. Excluido del ZIP

- `node_modules/`.
- `.git/`.
- `.npm-cache/`.
- Perfiles de navegador (`.chrome-profile`, `.edge-profile`).
- Capturas crudas de `shots/` (se incluyen las curadas de `docs/screenshots/`).
- `refs/` (imágenes de referencia originales; no se redistribuyen).
- Archivos temporales de depuración.

El script de empaquetado recorre una lista blanca (`scripts/package.mjs`) y excluye el propio ZIP y su checksum.

## 3. Verificación del handoff

```bash
npm ci
npm run check
npm run dev
# En otra terminal:
npm run shots
npm run qa
npm run a11y
npm run package
```

Comprobaciones mínimas:

1. `npm run check` termina sin errores.
2. `npm run shots` termina con **0 viewports con desbordamiento**.
3. `npm run qa` termina con **0 fallos** y **0 errores de consola**.
4. `npm run a11y` termina con **0 violaciones WCAG 2.2 A/AA** y el skip link funcional.
5. `dist/game-quest-store-dashboard-1.2.0.zip` existe.
6. El SHA-256 de `dist/game-quest-store-dashboard-1.2.0.zip.sha256` coincide con el ZIP.
7. `docs/screenshots/` tiene las capturas finales.
8. La app se abre en `http://127.0.0.1:4173/#/dashboard` sin backend.

## 4. Paquete

```bash
npm run package
```

Salida:

```text
dist/game-quest-store-dashboard-1.2.0.zip
dist/game-quest-store-dashboard-1.2.0.zip.sha256
```

El ZIP incluye `package-lock.json`, `dist/js`, `docs/screenshots`, `agent/` y `.github/`. El hash se publica junto al archivo; no se incluye dentro del ZIP para evitar recursión.

## 5. Instalación en un proyecto existente

1. Copia el contenido del ZIP a una carpeta servida por HTTP.
2. No abras `index.html` con `file://`: los módulos ES necesitan un servidor.
3. Ejecuta `npm install` y `npm run build` si modificas `src/ts`.
4. Ajusta `window.__GQ_CONFIG__` antes de cargar `dist/js/main.js` si conectas una API real.
5. Revisa `docs/integration.md` y `docs/openapi.yaml` antes de tocar el contrato.

## 6. Licencia y propiedad

- Código y documentación: MIT (`LICENSE`).
- Arte original de la demo: misma licencia del template.
- Bootstrap, Pixelarticons y fuentes: licencias de terceros en `THIRD-PARTY-NOTICES.md`.
- Marcas de videojuegos: pertenecen a sus titulares; la demo no está afiliada ni redistribuye ROMs, capturas o portadas oficiales.

## 7. Soporte

- Issues: repositorio del template (no hay canal privado en la demo).
- Seguridad: ver `SECURITY.md`.
- Mantenimiento: ver `docs/maintenance.md`.
- Contexto para asistentes: `AGENTS.md`.

## 8. Checklist de entrega

- [ ] `npm ci` reproducible.
- [ ] `npm run check` verde.
- [ ] `npm run a11y` verde (0 violaciones WCAG 2.2 A/AA).
- [ ] Capturas de 5 viewports revisadas.
- [ ] Sin overflow horizontal.
- [ ] `docs:check` verde.
- [ ] ZIP y SHA-256 generados.
- [ ] Licencias y créditos incluidos.
- [ ] Variables de integración documentadas.
- [ ] No hay secretos ni datos personales reales.

