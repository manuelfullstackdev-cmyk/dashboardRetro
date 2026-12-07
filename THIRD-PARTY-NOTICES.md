# Terceros y licencias

Este proyecto distribuye código propio y varios recursos de terceros. El código y la documentación propios están bajo **MIT** (ver `LICENSE`). Cada recurso conserva su licencia original.

## 1. Runtime y arte

| Recurso | Versión | Licencia | Ubicación | Enlace |
| --- | --- | --- | --- | --- |
| Bootstrap | 5.3.3 | MIT | `assets/vendor/bootstrap/` | https://github.com/twbs/bootstrap |
| Bootstrap Icons (no usado) | — | MIT | — | — |
| Pixelarticons | 2.0.0 | MIT | `assets/vendor/pixelarticons/` | https://github.com/halfmage/pixelarticons |
| Pixelify Sans | v3 | SIL Open Font License 1.1 | `assets/fonts/PixelifySans-*.ttf` | https://fonts.google.com/specimen/Pixelify+Sans |
| Press Start 2P | v16 | SIL Open Font License 1.1 | `assets/fonts/PressStart2P-Regular.ttf` | https://fonts.google.com/specimen/Press+Start+2P |
| Portadas y sprites | — | MIT (arte original de la demo) | `src/ts/ui/cover.ts`, `src/ts/ui/sprites.ts` | — |

Las licencias completas de Bootstrap y Pixelarticons están en:

- `assets/vendor/bootstrap/LICENSE`
- `assets/vendor/pixelarticons/LICENSE`
- `assets/fonts/OFL-PixelifySans.txt`
- `assets/fonts/OFL-PressStart2P.txt`

## 2. Terceros (Third-party notices)

| Herramienta | Uso | Licencia |
| --- | --- | --- |
| TypeScript | Compilación | Apache-2.0 |
| Puppeteer Core | Capturas y QA | Apache-2.0 |
| axe-core | Auditoría de accesibilidad | MPL-2.0 |
| fflate | Empaquetado ZIP | MIT |
| Node.js | Runtime de scripts | MIT |

`axe-core` se usa solo en la auditoría local/CI; su licencia MPL-2.0 no se aplica al código del template y no se redistribuye dentro de la app servida.

Se instalan como `devDependencies` y no forman parte de la aplicación servida.

## 3. Arte y procedencia (AI-generated art provenance)

- Las portadas de los juegos y los sprites (nave, caballero, héroe, coche, elfo, etc.) son **arte pixel-art original** dibujado en mapas de caracteres y generado como SVG en el propio código.
- No se han incluido capturas, carátulas, ROMs, música ni otros recursos de los juegos reales.
- Las imágenes de `refs/` son referencias de diseño y **no se redistribuyen** en el ZIP de handoff.
- No se usó un generador de imágenes externo para las portadas; el arte es determinista y vive en el repositorio.

## 4. Marcas y nombres (Trademarks)

Los nombres de videojuegos (Cosmic Odyssey, Pixel Heroes 2, Dungeon Master, Galactic Wars, Legend of Zelda, Super Mario World, Chrono Trigger, Castlevania, Street Fighter, Sonic, Final Fantasy, Mega Man, Racing Mania, Mystic Woods, Galaxy Invaders) se usan de forma nominativa en datos ficticios para una demo no oficial. Pertenecen a sus respectivos titulares. Este proyecto no está afiliado, patrocinado ni respaldado por ellos.

La demo no incluye ROMs, emuladores, imágenes oficiales ni enlaces de descarga.

## 5. Alcance de la licencia (License scope split)

- **Código TypeScript, CSS, HTML y documentación:** MIT.
- **Portadas y sprites originales:** MIT, como parte del template.
- **Fuentes:** SIL OFL 1.1; se pueden usar, modificar y redistribuir conservando la licencia y sin venderlas por separado.
- **Bootstrap y Pixelarticons:** MIT; conservar avisos de copyright.
- **Marcas:** no se conceden derechos sobre marcas o nombres de juegos.

Si redistribuyes el template, conserva `LICENSE`, este archivo y los archivos de licencia de `assets/`.

## 6. Atribución sugerida

```text
Game Quest Store Dashboard · MIT
Bootstrap © 2011-2024 The Bootstrap Authors · MIT
Pixelarticons © 2019 Gerrit Halfmann · MIT
Pixelify Sans, Press Start 2P · SIL OFL 1.1
Portadas y sprites originales de la demo · MIT
```
