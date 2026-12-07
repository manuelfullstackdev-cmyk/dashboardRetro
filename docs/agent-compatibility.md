# Compatibilidad del agente

Versión en `docs/` del documento de compatibilidad. El original está en [`../agent/compatibility.md`](../agent/compatibility.md).

## Entornos

DSH, Claude Code, Cursor, Copilot Chat y Codex CLI. Requisitos: Node.js 20.19+, npm 10+, Chrome/Edge solo para capturas y QA.

## Contexto mínimo

1. [`../AGENTS.md`](../AGENTS.md).
2. [`../README.md`](../README.md).
3. [`components.md`](components.md) y [`customization.md`](customization.md).
4. `src/ts/types.ts`, `state.ts`, `api.ts`.
5. [`openapi.yaml`](openapi.yaml) si se toca el contrato.

## Herramientas

`npm run check`, `npm run qa`, `npm run shots`, `npm run package`. La app no está conectada al servidor de `design_fidelity_check`; usa las capturas locales.

## Limitaciones

Container queries, `mask` y fuentes locales; navegadores antiguos degradan. Las capturas se generan con Chromium y pueden variar en WebKit/Firefox.
