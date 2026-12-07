# Seguridad

## Alcance

Game Quest Store Dashboard es una demo estática. No procesa pagos reales, no autentica usuarios y no almacena datos personales reales. La superficie de riesgo está en el frontend, las dependencias y una eventual integración API.

## Reportar una vulnerabilidad

Abre un issue privado en el repositorio del template o contacta al mantenedor. Incluye:

- Versión (`package.json` / `CHANGELOG.md`).
- Navegador y sistema.
- Pasos de reproducción.
- Impacto esperado.
- Evidencia (sin datos personales).

No publiques exploits ni datos sensibles en issues públicos.

## Buenas prácticas incluidas

- TypeScript estricto.
- Escape de textos de producto/cliente con `escapeHtml`.
- Sin `eval`, `innerHTML` con datos no escapados de usuario, ni scripts inline.
- Sin secretos en el repositorio.
- Dependencias con versión fijada en `package-lock.json`.
- `Cache-Control: no-store` en el servidor de desarrollo.
- Validación nativa de formularios.
- `localStorage` limitado a carrito y preferencias visuales.

## Riesgos conocidos

- El modo live debe validar y escapar los datos del backend; la demo no confía en un servidor real.
- El carrito se guarda en `localStorage`; no incluye información sensible.
- Las capturas y los datos demo no deben usarse como datos reales.
- El servidor de `scripts/serve.mjs` es para desarrollo, no para producción.

## Dependencias

Ejecuta `npm audit` antes de publicar. Las actualizaciones de Bootstrap, fuentes e iconos requieren revisar licencias y capturas.

## Versiones soportadas

La rama `1.x` recibe correcciones de seguridad hasta la siguiente versión mayor.
