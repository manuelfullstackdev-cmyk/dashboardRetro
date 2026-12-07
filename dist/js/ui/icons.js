/** Iconos pixelarticons (MIT) usados con máscara CSS y currentColor. */
export function icon(name, extraClass = '') {
    const safeName = name.replace(/[^a-z0-9-]/gi, '');
    return `<span class="pixel-icon icon-${safeName}${extraClass ? ` ${extraClass}` : ''}" aria-hidden="true"></span>`;
}
/** Icono con texto accesible para botones que solo muestran un símbolo. */
export function iconLabel(name, label, extraClass = '') {
    return `<span class="pixel-icon icon-${name}${extraClass ? ` ${extraClass}` : ''}" role="img" aria-label="${label}"></span>`;
}
//# sourceMappingURL=icons.js.map