# Mantenimiento

## 1. Versionado

- Semver: `MAJOR.MINOR.PATCH`.
- La versión debe coincidir en `package.json`, `package-lock.json`, `src/ts/version.ts`, `CHANGELOG.md`, el badge de `README.md`, `docs/handoff.md` y `docs/openapi.yaml`.
- `npm run docs:check` falla si hay desincronización.
- Cambios visuales que no rompen contrato: `MINOR`.
- Cambios de API o de estructura de datos: `MAJOR`.
- Correcciones y ajustes de copy: `PATCH`.

## 2. Flujo de release

1. Actualiza la versión y el changelog.
2. Ejecuta `npm run check`.
3. Levanta `npm run dev` y ejecuta `npm run shots`, `npm run qa` y `npm run a11y`.
4. Revisa las capturas finales y cópialas a `docs/screenshots/`.
5. Ejecuta `npm run package` y publica el ZIP + SHA-256.
6. Etiqueta el commit con `vX.Y.Z`.

## 3. Dependencias

- **Bootstrap 5.3.3** se sirve local; cualquier actualización requiere revisar `assets/vendor/bootstrap`, el CSS de override y las pruebas visuales.
- **Pixelarticons 2.0.0** se sirve local; los iconos se referencian por clase CSS. Añadir un icono implica descargar el SVG y declarar `.icon-*`.
- **Pixelify Sans / Press Start 2P** están localizadas; actualizar requiere descargar TTF y conservar las licencias OFL.
- **TypeScript** se actualiza con `npm outdated` y `npm run check`.
- **puppeteer-core / fflate** son devDependencies para QA y empaquetado; no se envían al runtime.

No se aceptan dependencias de UI adicionales sin justificar el impacto en peso, licencias y fidelidad.

## 4. Compatibilidad

- Node.js 20.19+ para scripts.
- Navegadores con container queries (`Chrome/Edge 105+`, `Firefox 110+`, `Safari 16+`).
- El layout degrada a una columna en navegadores antiguos; no se garantiza la escena CRT.
- El servidor de desarrollo no es de producción: usa un hosting estático con compresión y caché de assets.

## 5. Cambios de contrato

1. Actualiza `src/ts/types.ts`.
2. Actualiza `docs/openapi.yaml`.
3. Actualiza `docs/integration.md` con ejemplos.
4. Añade/ajusta pruebas en `tests/` y `scripts/qa.mjs`.
5. Si el cambio es incompatible, sube `MAJOR` y documenta migración en `CHANGELOG.md`.

## 6. Datos y privacidad

- `data.ts` contiene datos ficticios; no añadas datos personales reales.
- El carrito, brillo y contraste se guardan en `localStorage` (`gq-store-state-v1`). No hay cookies de seguimiento.
- No hay backend, autenticación ni pagos reales.
- Para producción, revisa retención, consentimiento y minimización de datos.

## 7. Seguridad

- No incluyas tokens, claves ni secretos en el frontend.
- Escapa los textos que vengan de una API real antes de insertarlos en HTML.
- Mantén las dependencias actualizadas; usa `npm audit` en CI o en local.
- El checkout demo no cobra ni almacena tarjetas.

## 8. Soporte

- Ventana de soporte: la versión `1.x` se mantiene hasta la siguiente `MAJOR`.
- Issues: usa la plantilla de bug con vista, viewport, navegador y captura.
- Cambios de diseño: adjunta referencia y captura actual; respeta los tokens y breakpoints.
- No se aceptan cambios que rompan `npm run check`, `npm run qa`, `npm run a11y` o la accesibilidad básica.

## 9. Checklist de mantenimiento trimestral

- [ ] Revisar dependencias y licencias.
- [ ] Ejecutar `npm run check`, `npm run qa`, `npm run a11y`, `npm run shots`.
- [ ] Revisar capturas y contraste.
- [ ] Comprobar enlaces de documentación.
- [ ] Verificar que los escenarios mock siguen funcionando.
- [ ] Actualizar changelog si hay cambios.
