/** Iconos pixelarticons (MIT) usados con máscara CSS y currentColor. */
export function icon(name: string, extraClass = ''): string {
  const safeName = name.replace(/[^a-z0-9-]/gi, '');
  return `<span class="pixel-icon icon-${safeName}${extraClass ? ` ${extraClass}` : ''}" aria-hidden="true"></span>`;
}

/** Icono con texto accesible para botones que solo muestran un símbolo. */
export function iconLabel(name: string, label: string, extraClass = ''): string {
  return `<span class="pixel-icon icon-${name}${extraClass ? ` ${extraClass}` : ''}" role="img" aria-label="${label}"></span>`;
}
