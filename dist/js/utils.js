/** Utilidades puras compartidas por la UI y los tests. */
export function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}
export function formatMoney(cents) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(cents / 100);
}
export function formatMoneyCompact(cents) {
    const value = cents / 100;
    if (Math.abs(value) >= 1_000_000) {
        return `$${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (Math.abs(value) >= 1_000) {
        return `$${(value / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
    }
    return `$${value.toFixed(0)}`;
}
export function formatNumber(value) {
    return new Intl.NumberFormat('es-MX').format(value);
}
/**
 * Etiqueta de cantidad con plural correcto. Se usa en el carrito, el dock y los
 * resúmenes para que "1 artículo" nunca se muestre como "1 artículos".
 */
export function articleCountLabel(count) {
    return `${count} ${count === 1 ? 'artículo' : 'artículos'}`;
}
export function formatPercent(value, digits = 1) {
    return `${value.toFixed(digits).replace('.', ',')}%`;
}
export function formatDate(isoDate) {
    const date = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(date.getTime()))
        return isoDate;
    return new Intl.DateTimeFormat('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit'
    }).format(date);
}
export function formatLongDate(isoDate) {
    const date = new Date(`${isoDate}T12:00:00`);
    if (Number.isNaN(date.getTime()))
        return isoDate;
    return new Intl.DateTimeFormat('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).format(date);
}
export function stockState(stock) {
    if (stock <= 0)
        return { key: 'out', label: 'Agotado', className: 'status--out' };
    if (stock < 30)
        return { key: 'low', label: 'Bajo Stock', className: 'status--low' };
    return { key: 'ok', label: 'En Stock', className: 'status--ok' };
}
export function loyaltyClass(tier) {
    switch (tier) {
        case 'Platinum':
            return 'loyalty-platinum';
        case 'Gold':
            return 'loyalty-gold';
        case 'Silver':
            return 'loyalty-silver';
        default:
            return 'loyalty-bronze';
    }
}
export function toCSV(rows) {
    return rows
        .map((row) => row
        .map((cell) => {
        const text = String(cell);
        return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
    })
        .join(','))
        .join('\n');
}
export function downloadTextFile(filename, contents, mime = 'text/csv;charset=utf-8') {
    const blob = new Blob([`\uFEFF${contents}`], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
export function debounce(callback, delay = 180) {
    let handle = 0;
    return (...args) => {
        window.clearTimeout(handle);
        handle = window.setTimeout(() => callback(...args), delay);
    };
}
export function sum(values) {
    return values.reduce((total, value) => total + value, 0);
}
export function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function pad2(value) {
    return String(value).padStart(2, '0');
}
export function csvDateStamp(date = new Date()) {
    return `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}`;
}
//# sourceMappingURL=utils.js.map