# Compatibilidad para asistentes

## Entornos probados

| Entorno | Estado | Notas |
| --- | --- | --- |
| DeepSeek Harness (DSH) | Objetivo | `design_fidelity_check`, terminal, workspace-write |
| Claude Code / Cursor | Compatible | Leer `AGENTS.md` y `docs/` |
| GitHub Copilot Chat | Compatible | El contexto cabe en `AGENTS.md` + README |
| Codex CLI | Compatible | Comandos estándar de npm |

## Requisitos

- Node.js 20.19+.
- npm 10+.
- Chrome/Edge para `npm run shots`, `npm run qa` y `npm run a11y` (Puppeteer Core).
- No requiere backend para la demo.

## Contexto mínimo recomendado

1. `AGENTS.md`.
2. `README.md`.
3. `docs/components.md` y `docs/customization.md`.
4. `src/ts/types.ts`, `state.ts`, `api.ts`.
5. `docs/openapi.yaml` si se toca el contrato.

Evita cargar todas las capturas en el contexto; usa `docs/quality.md` como índice.

## Herramientas

- `npm run check` es la puerta de calidad (incluye `encoding:check`).
- `npm run qa` requiere servidor (`npm run dev`).
- `npm run a11y` requiere servidor y ejecuta axe-core WCAG 2.2 A/AA.
- `npm run shots` genera capturas y métricas.
- `npm run package` genera el ZIP.
- `design_fidelity_check` se puede invocar con una referencia de `refs/`, pero no tiene acceso al workspace ni a una captura renderizada propia: devuelve listas vacías o falsos negativos. Úsalo como apoyo visual y valida siempre con `npm run qa`, `npm run a11y`, `npm run shots` y `npm run encoding:check`.

## Convenciones para modelos

- No inventes datos de producto fuera de `data.ts`.
- No modifiques el contrato sin actualizar OpenAPI y docs.
- No uses `!important` salvo el apagado del CRT y utilidades justificadas.
- No añadas dependencias de UI.
- Respeta los tokens y breakpoints.
- Si una herramienta no está disponible, documenta el fallback.

## Limitaciones

- El renderizado de la escena depende de container queries y `mask`; navegadores antiguos degradan.
- Las capturas se generan con Chromium; WebKit/Firefox pueden variar en fuentes y sombras.
- La app no está conectada al servidor de `design_fidelity_check`; usa las capturas locales para la revisión humana.
