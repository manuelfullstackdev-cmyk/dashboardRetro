import type { Client, Order, Product } from '../types.js';
import { escapeHtml, formatDate, formatMoney, loyaltyClass } from '../utils.js';
import { coverSvg } from '../ui/cover.js';
import { icon } from '../ui/icons.js';

export function periodLabel(period: 'month' | 'quarter' | 'year'): string {
  switch (period) {
    case 'quarter':
      return 'ESTE TRIMESTRE';
    case 'year':
      return 'ESTE AÑO';
    default:
      return 'ESTE MES';
  }
}

export function renderOrders(orders: readonly Order[]): string {
  if (orders.length === 0) {
    return `<p class="panel__hint">Sin pedidos recientes.</p>`;
  }
  return `<ul class="orders">
    ${orders
      .map(
        (order) => `<li class="order-row" title="${escapeHtml(order.user)} · ${formatDate(order.date)} · ${escapeHtml(order.status)}">
          <span><span class="order-row__id">#${escapeHtml(order.id)}</span> <span class="order-row__name">${escapeHtml(order.productTitle)}</span></span>
          <span class="order-row__amount">${formatMoney(order.amount)}</span>
        </li>`
      )
      .join('')}
  </ul>`;
}

export function miniCover(product: Product): string {
  return `<div class="top-game__cover top-game__cover--${product.sold % 4}">
    ${coverSvg(product)}
  </div>`;
}

export function renderLoyalty(client: Client): string {
  return `<span class="${loyaltyClass(client.tier)}">${escapeHtml(client.tier)}</span>`;
}

export function renderPanelHint(text: string): string {
  return `<span class="panel__hint">${escapeHtml(text)}</span>`;
}

export function renderErrorInline(title: string, text: string): string {
  return `<div class="empty-state">
    <span class="pixel-icon icon-alert empty-state__icon" aria-hidden="true"></span>
    <p class="empty-state__title">${escapeHtml(title)}</p>
    <p class="empty-state__text">${escapeHtml(text)}</p>
  </div>`;
}

export function renderKpi(label: string, value: string, note: string, accent: 'teal' | 'gold' | 'green' = 'teal'): string {
  return `<div class="kpi-mini">
    <div class="kpi-mini__label">${escapeHtml(label)}</div>
    <div class="kpi-mini__value text-${accent}"><strong>${escapeHtml(value)}</strong></div>
    <div class="kpi-mini__label">${escapeHtml(note)}</div>
  </div>`;
}

export function renderLock(locked: boolean): string {
  return locked ? icon('lock') : icon('check');
}
