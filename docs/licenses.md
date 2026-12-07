# Licencias

Este documento separa el alcance de la licencia del template y la de sus dependencias. El texto legal completo está en [`../LICENSE`](../LICENSE) y en los archivos de cada recurso.

## 1. Código, documentación y arte (License scope split)

| Elemento | Licencia | Dónde |
| --- | --- | --- |
| Código TypeScript/HTML/CSS | MIT | `src/`, `assets/css/`, `index.html` |
| Documentación | MIT | `README.md`, `AGENTS.md`, `docs/` |
| Portadas pixel-art y sprites | MIT (arte original de la demo) | `src/ts/ui/cover.ts`, `src/ts/ui/sprites.ts` |
| Capturas de la demo | MIT, salvo marcas de terceros | `docs/screenshots/` |

El código se puede usar, modificar, distribuir y vender conservando el aviso de copyright y la licencia. No se concede ningún derecho sobre las marcas de videojuegos mencionadas.

## 2. Terceros (Third-party notices)

| Recurso | Versión | Licencia | Archivo |
| --- | --- | --- | --- |
| Bootstrap | 5.3.3 | MIT | [`../assets/vendor/bootstrap/LICENSE`](../assets/vendor/bootstrap/LICENSE) |
| Pixelarticons | 2.0.0 | MIT | [`../assets/vendor/pixelarticons/LICENSE`](../assets/vendor/pixelarticons/LICENSE) |
| Pixelify Sans | v3 | SIL OFL 1.1 | [`../assets/fonts/OFL-PixelifySans.txt`](../assets/fonts/OFL-PixelifySans.txt) |
| Press Start 2P | v16 | SIL OFL 1.1 | [`../assets/fonts/OFL-PressStart2P.txt`](../assets/fonts/OFL-PressStart2P.txt) |

## 3. Herramientas de desarrollo

TypeScript (Apache-2.0), Puppeteer Core (Apache-2.0), axe-core (MPL-2.0), fflate (MIT) y Node.js (MIT) se usan solo para compilar, probar, capturar y empaquetar. No forman parte del runtime servido. La licencia MPL-2.0 de `axe-core` se limita a esa dependencia de desarrollo.

## 4. Marcas y contenido de juegos

Los nombres de juegos son datos ficticios usados de forma nominativa. No hay ROMs, capturas, carátulas, música ni recursos oficiales. El proyecto no está afiliado a los titulares de las marcas.

## 5. Datos demo

Los clientes usan alias y correos en el dominio reservado `example.com`. No representan personas reales. No introduzcas PII real en `src/ts/data.ts`.

## 6. Redistribución

Si publicas el template:

1. Conserva `LICENSE`.
2. Conserva `THIRD-PARTY-NOTICES.md` y los archivos de licencia de `assets/`.
3. Conserva la atribución de Bootstrap, Pixelarticons y las fuentes.
4. No presentes el arte como carátulas oficiales.
5. No redistribuyas `refs/` ni capturas de juegos reales.

Ver también: [Terceros](third-party-notices.md) · [Handoff](handoff.md) · [Mantenimiento](maintenance.md).
