import { clientRows, pageCount, paginate, state } from '../state.js';
import type { Client } from '../types.js';
import { escapeHtml, formatDate, formatMoney, loyaltyClass } from '../utils.js';
import { icon } from '../ui/icons.js';

function clientRow(client: Client): string {
  const selected = state.clientsView.selectedId === client.id;
  return `<tr tabindex="0" data-select-client="${escapeHtml(String(client.id))}" aria-selected="${selected}" class="${selected ? 'is-selected' : ''}">
    <td data-label="ID" class="cell-id">${client.id}</td>
    <td data-label="Nombre de Usuario" class="cell-name">${escapeHtml(client.name)}${client.active ? '' : ' <span class="chip">inactivo</span>'}</td>
    <td data-label="Correo Electrónico" class="cell-email">${escapeHtml(client.email)}</td>
    <td data-label="Nivel de Lealtad"><span class="${loyaltyClass(client.tier)}">${escapeHtml(client.tier)}</span></td>
    <td data-label="Total Gastado" class="cell-price">${formatMoney(client.totalSpent)}</td>
    <td data-label="Fecha de Registro">${formatDate(client.registeredAt)}</td>
  </tr>`;
}

export function renderClients(): string {
  const allRows = clientRows();
  const pages = pageCount(allRows.length);
  const page = Math.min(state.clientsView.page, pages);
  const rows = paginate(allRows, page);
  const selected = allRows.find((client) => client.id === state.clientsView.selectedId);
  const active = allRows.filter((client) => client.active).length;

  return `<section class="panel management" aria-labelledby="clients-title">
    <h1 class="sr-only" id="clients-title">Gestión de clientes</h1>
    <div class="management__head">
      <div>
        <h2 class="management__title">GESTIÓN DE CLIENTES</h2>
        <p class="management__meta" aria-live="polite">
          ${allRows.length} clientes · ${active} activos${selected ? ` · seleccionado: <strong>${escapeHtml(selected.name)}</strong>` : ''}
        </p>
      </div>
      <span class="chip chip--teal">${icon('users')} ${active} activos</span>
    </div>
    <div class="table-wrap">
      <table class="retro-table retro-table--clients">
        <caption class="sr-only">Clientes registrados. Usa las filas para seleccionar un cliente y las acciones inferiores para editarlo.</caption>
        <colgroup>
          <col style="width:8%">
          <col style="width:22%">
          <col style="width:26%">
          <col style="width:14%">
          <col style="width:16%">
          <col style="width:14%">
        </colgroup>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Nombre de Usuario</th>
            <th scope="col">Correo Electrónico</th>
            <th scope="col">Nivel de Lealtad</th>
            <th scope="col">Total Gastado</th>
            <th scope="col">Fecha de Registro</th>
          </tr>
        </thead>
        <tbody>
          ${
            rows.length === 0
              ? `<tr><td colspan="6" class="cell-empty">No hay clientes que coincidan con los filtros.<br><button type="button" class="btn-pixel btn-pixel--sm mt-2" data-action="reset-clients">Limpiar filtros</button></td></tr>`
              : rows.map(clientRow).join('')
          }
        </tbody>
      </table>
    </div>
    <div class="management__actions">
      <button type="button" class="btn-pixel btn-pixel--primary" data-action="add-client">${icon('plus')} Añadir Cliente</button>
      <button type="button" class="btn-pixel" data-action="edit-client"${selected ? '' : ' disabled'}>${icon('edit')} Editar</button>
      <button type="button" class="btn-pixel" data-action="email-client"${selected ? '' : ' disabled'}>${icon('mail')} Enviar Correo</button>
      <button type="button" class="btn-pixel" data-action="history-client"${selected ? '' : ' disabled'}>${icon('history')} Historial</button>
      <div class="management__pager">
        <button type="button" class="pager-btn pager-btn--prev" data-page="clients" data-page-dir="-1" aria-label="Página anterior"${page <= 1 ? ' disabled' : ''}>${icon('chevron')}</button>
        <span>Página <strong>${page}</strong> de ${pages}</span>
        <button type="button" class="pager-btn" data-page="clients" data-page-dir="1" aria-label="Página siguiente"${page >= pages ? ' disabled' : ''}>${icon('chevron')}</button>
      </div>
    </div>
    <p class="sr-only" aria-live="polite">Existen ${allRows.length} clientes, mostrando la página ${page} de ${pages}.</p>
  </section>`;
}
