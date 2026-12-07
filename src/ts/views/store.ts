import type { Product } from '../types.js';
import { filteredStoreProducts, state, storeProducts } from '../state.js';
import { escapeHtml, formatMoney } from '../utils.js';
import { renderCover } from '../ui/cover.js';
import { icon } from '../ui/icons.js';
import { renderEmptyState } from '../ui/shell.js';

function gameCard(product: Product): string {
  const soldOut = product.stock <= 0;
  return `<article class="game-card" data-product-id="${escapeHtml(product.id)}">
    <h2 class="game-card__title${product.title.length > 20 ? ' game-card__title--long' : ''}" title="${escapeHtml(product.title)}">${escapeHtml(product.title)}</h2>
    ${renderCover(product)}
    <div class="game-card__meta">
      <span class="game-card__tag">${escapeHtml(product.platform)} · ${escapeHtml(product.genre)}</span>
      <span class="game-card__rating">★ ${product.rating.toFixed(1)}</span>
    </div>
    <button type="button" class="btn-buy" data-action="buy" data-id="${escapeHtml(product.id)}"${
      soldOut ? ' disabled aria-disabled="true"' : ''
    } aria-label="${soldOut ? `${escapeHtml(product.title)} agotado` : `Comprar ${escapeHtml(product.title)} por ${formatMoney(product.price)}`}">
      ${soldOut ? 'AGOTADO' : 'COMPRAR'}
    </button>
  </article>`;
}

export function renderStoreGrid(): string {
  const products = filteredStoreProducts();
  if (products.length === 0) {
    return renderEmptyState(
      'No se encontraron juegos',
      'Prueba con otro título, cambia la categoría desde el panel lateral o limpia la búsqueda.',
      { label: 'Limpiar búsqueda', action: 'clear-search' }
    );
  }
  return products.map(gameCard).join('');
}

export function renderStoreCount(): string {
  const visible = filteredStoreProducts().length;
  const total = storeProducts().length;
  return `<strong>${visible}</strong> de ${total} títulos`;
}

export function renderStore(): string {
  const total = storeProducts().length;
  return `<section aria-labelledby="store-title">
    <h1 class="sr-only" id="store-title">Tienda de videojuegos Game Quest</h1>
    <div class="store-head">
      <div class="search-box">
        <label class="sr-only" for="storeSearch">Buscar juegos por título, género o categoría</label>
        ${icon('search')}
        <input class="search-input" id="storeSearch" type="search" autocomplete="off" spellcheck="false"
          placeholder="Buscar juegos..." value="${escapeHtml(state.search)}" aria-controls="store-grid">
        ${
          state.search
            ? `<button type="button" class="search-clear" data-action="clear-search" aria-label="Limpiar búsqueda">${icon('close')}</button>`
            : ''
        }
      </div>
      <p class="store-count" id="storeCount" aria-live="polite">${renderStoreCount()}</p>
    </div>
    <div class="store-grid" id="store-grid" aria-label="Catálogo de videojuegos">
      ${renderStoreGrid()}
    </div>
    <p class="sr-only" aria-live="polite">Mostrando ${filteredStoreProducts().length} de ${total} juegos.</p>
  </section>`;
}
