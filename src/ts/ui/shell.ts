import { CATEGORIES } from '../domain.js';
import type { Client, Product, RouteId } from '../types.js';
import {
  categoryCounts,
  cartCount,
  cartTotal,
  clientRows,
  inventoryRows,
  routeLabel,
  state,
  storeProducts
} from '../state.js';
import { escapeHtml, formatMoney, formatNumber, formatPercent } from '../utils.js';
import { icon } from './icons.js';

const NAV_ITEMS: readonly { readonly route: RouteId; readonly label: string; readonly icon: string }[] = [
  { route: 'dashboard', label: 'Dashboard', icon: 'grid' },
  { route: 'inventory', label: 'Inventario', icon: 'box' },
  { route: 'sales', label: 'Ventas', icon: 'chart' },
  { route: 'clients', label: 'Clientes', icon: 'users' },
  { route: 'reports', label: 'Reportes', icon: 'receipt' }
];

export function renderTitlebar(route: RouteId): string {
  const store = route === 'store';
  const cartBadge = cartCount();
  return `
  <header class="titlebar">
    <div class="titlebar__brand">
      <a href="#/tienda" title="Volver a la tienda" aria-label="Game Quest Store, ir a la tienda"><span class="brand-main">GAME QUEST</span><span class="brand-store"> STORE</span></a>
      ${store ? '' : `<span class="titlebar__page">${escapeHtml(routeLabel(route))}</span>`}
    </div>
    <div class="titlebar__spacer"></div>
    <div class="titlebar__actions">
      <button type="button" class="win-btn win-btn--teal mobile-only" data-action="open-filters" aria-label="Abrir filtros y controles" title="Filtros y controles">
        ${icon('filter')}
      </button>
      ${store
        ? `<button type="button" class="admin-btn" data-action="go-admin" aria-label="Abrir panel de administración">
             ${icon('grid')}<span>PANEL</span>
           </button>`
        : `<button type="button" class="win-btn win-btn--gold" data-action="about" aria-label="Acerca de Game Quest Store" title="Acerca de">
             ${icon('help')}
           </button>
           <button type="button" class="win-btn win-btn--blue win-btn--optional" data-action="fullscreen" aria-label="Alternar pantalla completa" title="Pantalla completa">
             ${icon('expand')}
           </button>
           <button type="button" class="win-btn win-btn--red" data-action="power" aria-label="${state.powered ? 'Apagar el monitor' : 'Encender el monitor'}" aria-pressed="${state.powered}" title="Encender / apagar CRT">
             ${icon('power')}
           </button>`}
      <button type="button" class="icon-btn icon-btn--dark mobile-only" data-action="open-cart" aria-label="Abrir carrito (${cartBadge} artículos)" title="Carrito">
        ${icon('cart')}${cartBadge > 0 ? `<span class="icon-btn__badge">${cartBadge}</span>` : ''}
      </button>
      <div class="dropdown">
        <button type="button" class="avatar-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Menú de la cuenta demo" title="Cuenta demo">
          ${icon('user')}
        </button>
        <ul class="dropdown-menu dropdown-menu-end menu-retro">
          <li><h6 class="dropdown-header text-gold">OPERADOR DEMO</h6></li>
          <li><a class="dropdown-item" href="#/tienda">${icon('store')} Tienda</a></li>
          <li><a class="dropdown-item" href="#/dashboard">${icon('grid')} Dashboard</a></li>
          <li><a class="dropdown-item" href="#/reportes">${icon('file')} Reportes</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><button type="button" class="dropdown-item" data-action="about">${icon('help')} Acerca de</button></li>
          <li><button type="button" class="dropdown-item" data-action="demo-logout">${icon('logout')} Cerrar sesión demo</button></li>
        </ul>
      </div>
    </div>
  </header>`;
}

export function renderNav(route: RouteId): string {
  return `
  <nav class="app-nav" aria-label="Secciones del panel">
    ${NAV_ITEMS.map(
      (item) => `<a class="app-tab${route === item.route ? ' is-active' : ''}" href="#/${item.route === 'inventory' ? 'inventario' : item.route === 'clients' ? 'clientes' : item.route === 'reports' ? 'reportes' : item.route === 'sales' ? 'ventas' : 'dashboard'}"${
        route === item.route ? ' aria-current="page"' : ''
      }>
        ${icon(item.icon)}
        <span>${item.label}</span>
      </a>`
    ).join('')}
    <span class="nav-spacer"></span>
    <a class="nav-store-link" href="#/tienda" aria-label="Ir a la tienda" title="Ir a la tienda">${icon('store')}</a>
  </nav>`;
}

function knobMarkup(kind: 'brightness' | 'contrast', label: string): string {
  const value = kind === 'brightness' ? state.brightness : state.contrast;
  const min = kind === 'brightness' ? 55 : 60;
  const max = kind === 'brightness' ? 140 : 135;
  const angle = ((value - min) / (max - min) - 0.5) * 240;
  return `<div class="knob-wrap">
    <span class="dock__label">${label}</span>
    <button type="button" class="knob" data-knob="${kind}" role="slider" aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${value}%">
      <span class="knob__dial" style="--angle:${angle.toFixed(1)}deg"></span>
    </button>
  </div>`;
}

function powerMarkup(): string {
  return `<div class="dock__power">
    <span class="dock__label">POWER</span>
    <button type="button" class="power-btn" data-action="power" aria-label="${state.powered ? 'Apagar el monitor' : 'Encender el monitor'}" aria-pressed="${state.powered}" title="Encender / apagar"></button>
    <span class="dock__power-led" aria-hidden="true"></span>
  </div>`;
}

function categorySection(): string {
  const counts = categoryCounts();
  const all = storeProducts().length;
  const items = ['Todas', ...CATEGORIES.filter((category) => counts.has(category))];
  return `<div class="dock__section">
    <p class="dock__section-title">CATEGORÍAS</p>
    <ul class="dock-list">
      ${items
        .map(
          (category) =>
            `<li><button type="button" class="dock-link${state.category === category ? ' is-active' : ''}" data-category="${escapeHtml(category)}">
              <span>${escapeHtml(category)}</span><span class="dock-link__count">${category === 'Todas' ? all : counts.get(category) ?? 0}</span>
            </button></li>`
        )
        .join('')}
    </ul>
  </div>`;
}

function kpiSection(): string {
  const dashboard = state.dashboard;
  if (!dashboard) {
    return `<div class="dock__section"><p class="dock__section-title">KPIs CLAVE</p><p class="dock__section-sub">Cargando indicadores…</p></div>`;
  }
  return `<div class="dock__section">
    <p class="dock__section-title">KPIs CLAVE</p>
    <div class="dock-kpi"><span class="dock-kpi__label">Ingreso Promedio</span><span class="dock-kpi__value">${formatMoney(dashboard.kpis.avgRevenue)}</span></div>
    <div class="dock-kpi"><span class="dock-kpi__label">Tasa de Conversión</span><span class="dock-kpi__value"><strong>${formatPercent(dashboard.kpis.conversion)}</strong></span></div>
    <div class="dock-kpi"><span class="dock-kpi__label">Usuarios Activos</span><span class="dock-kpi__value"><strong>${formatNumber(dashboard.kpis.activeUsers)}</strong></span></div>
  </div>`;
}

function periodSection(): string {
  return `<div class="dock__section">
    <p class="dock__section-title">PERIODO</p>
    <span class="dock-filter-label">Rango de consulta</span>
    <select class="dock-select" data-period aria-label="Periodo de los reportes">
      <option value="month"${state.period === 'month' ? ' selected' : ''}>Este mes</option>
      <option value="quarter"${state.period === 'quarter' ? ' selected' : ''}>Este trimestre</option>
      <option value="year"${state.period === 'year' ? ' selected' : ''}>Este año</option>
    </select>
    <p class="dock__section-sub">Los gráficos se recalculan con el periodo seleccionado.</p>
  </div>`;
}

function inventoryFilters(): string {
  const rows = inventoryRows();
  const pageCount = Math.max(1, Math.ceil(rows.length / 6));
  return `<div class="dock__section">
    <p class="dock__section-title">FILTROS DE BÚSQUEDA</p>
    <span class="dock-filter-label">Plataforma</span>
    <select class="dock-select" data-filter="inventory-platform" aria-label="Filtrar inventario por plataforma">
      <option value="">Todas</option>
      ${['Switch', 'PC', 'PS5', 'Xbox', 'SNES', 'Genesis', 'Arcade']
        .map((platform) => `<option value="${platform}"${state.inventory.platform === platform ? ' selected' : ''}>${platform}</option>`)
        .join('')}
    </select>
    <span class="dock-filter-label">Género</span>
    <select class="dock-select" data-filter="inventory-genre" aria-label="Filtrar inventario por género">
      <option value="">Todos</option>
      ${['Acción', 'RPG', 'Aventura', 'Clásicos', 'Indie']
        .map((genre) => `<option value="${genre}"${state.inventory.genre === genre ? ' selected' : ''}>${genre}</option>`)
        .join('')}
    </select>
    <span class="dock-filter-label">Estado</span>
    <select class="dock-select" data-filter="inventory-status" aria-label="Filtrar inventario por estado">
      <option value="">Todos</option>
      <option value="ok"${state.inventory.status === 'ok' ? ' selected' : ''}>En Stock</option>
      <option value="low"${state.inventory.status === 'low' ? ' selected' : ''}>Bajo Stock</option>
      <option value="out"${state.inventory.status === 'out' ? ' selected' : ''}>Agotado</option>
    </select>
    <button type="button" class="dock-reset" data-action="reset-inventory">Limpiar filtros</button>
    <p class="dock__section-sub">${rows.length} productos · página ${state.inventory.page}/${pageCount}</p>
  </div>`;
}

function clientFilters(): string {
  const rows = clientRows();
  const pageCount = Math.max(1, Math.ceil(rows.length / 6));
  return `<div class="dock__section">
    <p class="dock__section-title">FILTROS DE CLIENTE</p>
    <span class="dock-filter-label">Nivel de Lealtad</span>
    <select class="dock-select" data-filter="clients-tier" aria-label="Filtrar clientes por nivel de lealtad">
      <option value="">Todos</option>
      ${['Bronze', 'Silver', 'Gold', 'Platinum']
        .map((tier) => `<option value="${tier}"${state.clientsView.tier === tier ? ' selected' : ''}>${tier}</option>`)
        .join('')}
    </select>
    <span class="dock-filter-label">Rango de Gasto</span>
    <select class="dock-select" data-filter="clients-spend" aria-label="Filtrar clientes por rango de gasto">
      <option value="">Todos</option>
      <option value="low"${state.clientsView.spend === 'low' ? ' selected' : ''}>Menos de $200</option>
      <option value="mid"${state.clientsView.spend === 'mid' ? ' selected' : ''}>$200 a $600</option>
      <option value="high"${state.clientsView.spend === 'high' ? ' selected' : ''}>Más de $600</option>
    </select>
    <button type="button" class="dock-reset" data-action="reset-clients">Limpiar filtros</button>
    <p class="dock__section-sub">${rows.length} clientes · página ${state.clientsView.page}/${pageCount}</p>
  </div>`;
}

function cartMarkup(): string {
  const count = cartCount();
  return `<button type="button" class="dock-cart" data-action="open-cart" aria-label="Abrir carrito, ${count} artículos, total ${formatMoney(cartTotal())}">
    ${icon('cart')}
    <span class="dock-cart__title">CARRITO</span>
    <span class="dock-cart__meta">${count} artículo${count === 1 ? '' : 's'} · <strong>${formatMoney(cartTotal())}</strong></span>
  </button>`;
}

export function renderDock(route: RouteId, variant: 'monitor' | 'drawer' = 'monitor'): string {
  let section = '';
  switch (route) {
    case 'store':
      section = categorySection();
      break;
    case 'dashboard':
      section = kpiSection();
      break;
    case 'inventory':
      section = inventoryFilters();
      break;
    case 'clients':
      section = clientFilters();
      break;
    case 'sales':
    case 'reports':
      section = periodSection();
      break;
    default:
      section = '';
  }
  return `<div class="dock__inner${variant === 'drawer' ? ' dock__inner--drawer' : ''}">
    ${knobMarkup('brightness', 'BRIGHTNESS')}
    ${knobMarkup('contrast', 'CONTRAST')}
    ${powerMarkup()}
    ${section}
    ${cartMarkup()}
  </div>`;
}

export function renderEmptyState(title: string, text: string, action?: { readonly label: string; readonly action: string }): string {
  return `<div class="empty-state">
    <span class="pixel-icon icon-gamepad empty-state__icon" aria-hidden="true"></span>
    <p class="empty-state__title">${escapeHtml(title)}</p>
    <p class="empty-state__text">${escapeHtml(text)}</p>
    ${action ? `<button type="button" class="btn-pixel btn-pixel--sm" data-action="${escapeHtml(action.action)}">${escapeHtml(action.label)}</button>` : ''}
  </div>`;
}

export function renderErrorState(status: number, code: string, message: string): string {
  return `<div class="error-state">
    <span class="pixel-icon icon-alert empty-state__icon error-state__icon" aria-hidden="true"></span>
    <p class="error-state__code">ERROR ${status} · ${escapeHtml(code)}</p>
    <p class="error-state__title">Señal interrumpida</p>
    <p class="error-state__text">${escapeHtml(message)}</p>
    <div class="d-flex gap-2 flex-wrap align-center">
      <button type="button" class="btn-pixel btn-pixel--primary" data-action="retry">${icon('history')} Reintentar</button>
      <button type="button" class="btn-pixel" data-action="open-filters">${icon('settings')} Revisar controles</button>
    </div>
  </div>`;
}

export interface ProductMiniContext {
  readonly product: Product;
}

export interface ClientContext {
  readonly client: Client;
}

export function statusBadgeForClient(client: Client): string {
  return `<span class="status ${client.active ? 'status--ok' : 'status--low'}">${client.active ? 'Activo' : 'Inactivo'}</span>`;
}

export function showToast(title: string, message: string, tone: 'info' | 'success' | 'danger' = 'info'): void {
  const host = document.getElementById('toastHost');
  if (!host) return;
  const element = document.createElement('div');
  element.className = `toast retro-toast${tone === 'success' ? ' retro-toast--success' : tone === 'danger' ? ' retro-toast--danger' : ''}`;
  element.setAttribute('role', tone === 'danger' ? 'alert' : 'status');
  element.setAttribute('aria-live', tone === 'danger' ? 'assertive' : 'polite');
  element.setAttribute('aria-atomic', 'true');
  element.innerHTML = `
    <div class="toast-header">
      <span class="pixel-icon icon-${tone === 'danger' ? 'alert' : tone === 'success' ? 'check' : 'info'}" aria-hidden="true"></span>
      <strong class="me-auto ms-1">${escapeHtml(title)}</strong>
      <button type="button" class="btn-close-retro" data-bs-dismiss="toast" aria-label="Cerrar aviso"></button>
    </div>
    <div class="toast-body">${escapeHtml(message)}</div>`;
  host.appendChild(element);
  const toastApi = window.bootstrap?.Toast;
  if (toastApi) {
    const toast = new toastApi(element, { delay: tone === 'danger' ? 5200 : 3600 });
    element.addEventListener('hidden.bs.toast', () => element.remove());
    toast.show();
  } else {
    element.classList.add('show');
    window.setTimeout(() => element.remove(), 3600);
  }
}

export function openModal(title: string, body: string, footer: string, options: { readonly wide?: boolean } = {}): void {
  const modal = document.getElementById('appModal');
  const titleNode = document.getElementById('appModalTitle');
  const bodyNode = document.getElementById('appModalBody');
  const footerNode = document.getElementById('appModalFooter');
  if (!modal || !titleNode || !bodyNode || !footerNode) return;
  titleNode.textContent = title;
  bodyNode.innerHTML = body;
  footerNode.innerHTML = footer;
  modal.querySelector('.modal-dialog')?.classList.toggle('modal-retro--wide', options.wide === true);
  const instance = window.bootstrap?.Modal.getOrCreateInstance(modal);
  if (instance) {
    instance.show();
  } else {
    modal.classList.add('show', 'd-block');
  }
}

export function closeModal(): void {
  const modal = document.getElementById('appModal');
  if (!modal) return;
  const instance = window.bootstrap?.Modal.getOrCreateInstance(modal);
  instance?.hide();
}

export function focusModalFirstField(): void {
  window.setTimeout(() => {
    const modal = document.getElementById('appModal');
    const field = modal?.querySelector<HTMLElement>('input, select, textarea');
    field?.focus();
  }, 220);
}
