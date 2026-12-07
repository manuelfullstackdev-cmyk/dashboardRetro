import { escapeHtml, formatDate, formatMoney, loyaltyClass } from '../utils.js';
import { coverSvg } from '../ui/cover.js';
import { icon } from '../ui/icons.js';
export function periodLabel(period) {
    switch (period) {
        case 'quarter':
            return 'ESTE TRIMESTRE';
        case 'year':
            return 'ESTE AÑO';
        default:
            return 'ESTE MES';
    }
}
export function renderOrders(orders) {
    if (orders.length === 0) {
        return `<p class="panel__hint">Sin pedidos recientes.</p>`;
    }
    return `<ul class="orders">
    ${orders
        .map((order) => `<li class="order-row" title="${escapeHtml(order.user)} · ${formatDate(order.date)} · ${escapeHtml(order.status)}">
          <span><span class="order-row__id">#${escapeHtml(order.id)}</span> <span class="order-row__name">${escapeHtml(order.productTitle)}</span></span>
          <span class="order-row__amount">${formatMoney(order.amount)}</span>
        </li>`)
        .join('')}
  </ul>`;
}
export function miniCover(product) {
    return `<div class="top-game__cover top-game__cover--${product.sold % 4}">
    ${coverSvg(product)}
  </div>`;
}
export function renderLoyalty(client) {
    return `<span class="${loyaltyClass(client.tier)}">${escapeHtml(client.tier)}</span>`;
}
export function renderPanelHint(text) {
    return `<span class="panel__hint">${escapeHtml(text)}</span>`;
}
export function renderErrorInline(title, text) {
    return `<div class="empty-state">
    <span class="pixel-icon icon-alert empty-state__icon" aria-hidden="true"></span>
    <p class="empty-state__title">${escapeHtml(title)}</p>
    <p class="empty-state__text">${escapeHtml(text)}</p>
  </div>`;
}
export function renderKpi(label, value, note, accent = 'teal') {
    return `<div class="kpi-mini">
    <div class="kpi-mini__label">${escapeHtml(label)}</div>
    <div class="kpi-mini__value text-${accent}"><strong>${escapeHtml(value)}</strong></div>
    <div class="kpi-mini__label">${escapeHtml(note)}</div>
  </div>`;
}
export function renderLock(locked) {
    return locked ? icon('lock') : icon('check');
}
//# sourceMappingURL=common.js.map