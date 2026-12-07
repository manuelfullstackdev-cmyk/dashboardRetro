import { inventoryRows, pageCount, paginate, state } from '../state.js';
import type { Product } from '../types.js';
import { escapeHtml, formatMoney, stockState } from '../utils.js';
import { icon } from '../ui/icons.js';
import { renderEmptyState } from '../ui/shell.js';

function sortHeader(label: string, key: 'sku' | 'title' | 'platform' | 'stock' | 'price', extra = ''): string {
  const active = state.inventory.sortKey === key;
  const direction = active ? (state.inventory.sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
  const indicator = active ? (state.inventory.sortDir === 'asc' ? '▲' : '▼') : '';
  return `<th scope="col" aria-sort="${direction}"${extra}>
    <button type="button" class="th-sort" data-sort="${key}">${escapeHtml(label)}${
      indicator ? `<span class="sort-indicator">${indicator}</span>` : ''
    }</button>
  </th>`;
}

function row(product: Product): string {
  const status = stockState(product.stock);
  const selected = state.inventory.selectedId === product.id;
  return `<tr tabindex="0" data-select-inventory="${escapeHtml(product.id)}" aria-selected="${selected}" class="${selected ? 'is-selected' : ''}">
    <td data-label="ID" class="cell-id">${product.sku}</td>
    <td data-label="Nombre del Juego" class="cell-name">${escapeHtml(product.title)}</td>
    <td data-label="Plataforma">${escapeHtml(product.platform)}</td>
    <td data-label="Cantidad">${product.stock}</td>
    <td data-label="Precio" class="cell-price">${formatMoney(product.price)}</td>
    <td data-label="Estado"><span class="status ${status.className}">${status.label}</span></td>
  </tr>`;
}

export function renderInventory(): string {
  const allRows = inventoryRows();
  const pages = pageCount(allRows.length);
  const page = Math.min(state.inventory.page, pages);
  const rows = paginate(allRows, page);
  const selected = allRows.find((product) => product.id === state.inventory.selectedId);
  const critical = allRows.filter((product) => product.stock < 30).length;

  return `<section class="panel management" aria-labelledby="inventory-title">
    <h1 class="sr-only" id="inventory-title">Gestión de inventario</h1>
    <div class="management__head">
      <div>
        <h2 class="management__title">GESTIÓN DE INVENTARIO</h2>
        <p class="management__meta" aria-live="polite">
          ${allRows.length} productos · ${critical} con stock crítico${selected ? ` · seleccionado: <strong>${escapeHtml(selected.title)}</strong>` : ''}
        </p>
      </div>
      <span class="chip chip--gold">${icon('box')} ${allRows.length} SKU</span>
    </div>
    <div class="table-wrap">
      <table class="retro-table">
        <caption class="sr-only">Inventario de videojuegos. Usa las cabeceras para ordenar y las filas para seleccionar un producto.</caption>
        <thead>
          <tr>
            ${sortHeader('ID', 'sku')}
            ${sortHeader('Nombre del Juego', 'title')}
            ${sortHeader('Plataforma', 'platform')}
            ${sortHeader('Cantidad', 'stock')}
            ${sortHeader('Precio', 'price')}
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${
            rows.length === 0
              ? `<tr><td colspan="6" class="cell-empty">No hay productos que coincidan con los filtros.<br><button type="button" class="btn-pixel btn-pixel--sm mt-2" data-action="reset-inventory">Limpiar filtros</button></td></tr>`
              : rows.map(row).join('')
          }
        </tbody>
      </table>
    </div>
    <div class="management__actions">
      <button type="button" class="btn-pixel btn-pixel--primary" data-action="add-product">${icon('plus')} Añadir Producto</button>
      <button type="button" class="btn-pixel" data-action="edit-product"${selected ? '' : ' disabled'}>${icon('edit')} Editar</button>
      <button type="button" class="btn-pixel" data-action="export-inventory">${icon('download')} Exportar</button>
      <button type="button" class="btn-pixel" data-action="history-inventory">${icon('history')} Historial</button>
      <div class="management__pager">
        <button type="button" class="pager-btn pager-btn--prev" data-page="inventory" data-page-dir="-1" aria-label="Página anterior"${page <= 1 ? ' disabled' : ''}>${icon('chevron')}</button>
        <span>Página <strong>${page}</strong> de ${pages}</span>
        <button type="button" class="pager-btn" data-page="inventory" data-page-dir="1" aria-label="Página siguiente"${page >= pages ? ' disabled' : ''}>${icon('chevron')}</button>
      </div>
    </div>
    <p class="sr-only" aria-live="polite">Existen ${allRows.length} productos, mostrando la página ${page} de ${pages}.</p>
  </section>`;
}

export function renderInventoryEmpty(): string {
  return renderEmptyState('Inventario vacío', 'Agrega tu primer producto para comenzar a operar la tienda.', {
    label: 'Añadir producto',
    action: 'add-product'
  });
}
