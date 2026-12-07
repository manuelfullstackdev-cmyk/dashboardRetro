import { ApiError, apiConfig, createOrder, getDashboard, getInventoryHistory, getOrders, getReports, listClients, listProducts } from './api.js';
import { COVER_THEMES, GENRES, LOYALTY_TIERS, PLATFORMS } from './domain.js';
import { addToCart, cartCount, cartDetails, cartTotal, clearCart, clientRows, hashForRoute, inventoryRows, pageCount, persistState, removeFromCart, resetClientsFilters, resetInventoryFilters, routeFromHash, routeLabel, setCartQty, setClientsFilter, setInventoryFilter, state, getProduct } from './state.js';
import { articleCountLabel, clamp, csvDateStamp, downloadTextFile, escapeHtml, formatDate, formatLongDate, formatMoney, toCSV } from './utils.js';
import { elfMarkup, keyboardMarkup } from './ui/sprites.js';
import { icon } from './ui/icons.js';
import { closeModal, focusModalFirstField, openModal, renderDock, renderErrorState, renderTitlebar, renderNav, showToast } from './ui/shell.js';
import { renderStore, renderStoreCount, renderStoreGrid } from './views/store.js';
import { renderDashboard } from './views/dashboard.js';
import { renderSales } from './views/sales.js';
import { renderInventory } from './views/inventory.js';
import { renderClients } from './views/clients.js';
import { renderReports } from './views/reports.js';
import { APP_VERSION } from './version.js';
function byId(id) {
    const element = document.getElementById(id);
    if (!element)
        throw new Error(`No se encontró el elemento #${id}`);
    return element;
}
const app = byId('app');
const dockContent = byId('dockContent');
const drawerBody = byId('filtersDrawerBody');
const drawerElement = byId('filtersDrawer');
const screenElement = byId('screen');
const monitorElement = byId('monitor');
const standbyElement = byId('standby');
const osdElement = byId('osd');
const cartFabElement = byId('cartFab');
const cartFabCount = byId('cartFabCount');
const modalElement = byId('appModal');
let openModalKind = null;
let osdTimer = 0;
let knobDrag = null;
/* -------------------------------------------------------------------------
   Render
   ------------------------------------------------------------------------- */
function bootMarkup() {
    return `<div class="boot" role="status" aria-live="polite">
    <span class="boot__brand">GAME QUEST</span>
    <span class="boot__sub">CRT-OS 1.0</span>
    <span class="boot__bar"><span></span></span>
    <span class="boot__text">CARGANDO SISTEMA...</span>
  </div>`;
}
function renderViewContent() {
    if (state.loadState === 'error' && state.loadError) {
        return renderErrorState(state.loadError.status, state.loadError.code, state.loadError.message);
    }
    switch (state.route) {
        case 'store':
            return renderStore();
        case 'inventory':
            return renderInventory();
        case 'sales':
            return renderSales();
        case 'clients':
            return renderClients();
        case 'reports':
            return renderReports();
        case 'dashboard':
        default:
            return renderDashboard();
    }
}
function renderShell(options = {}) {
    const isStore = state.route === 'store';
    app.innerHTML = `${renderTitlebar(state.route)}${isStore ? '' : renderNav(state.route)}
    <main class="view view--${state.route}${state.loadState === 'error' ? ' view--error' : ''}" id="view" tabindex="0">
      ${renderViewContent()}
    </main>
    <p class="route-announcer" id="routeAnnouncer" aria-live="polite"></p>`;
    document.title = `${routeLabel(state.route)} · Game Quest Store`;
    renderDockNow();
    applyScreenPreferences();
    updateCartBadges();
    if (options.focusView) {
        window.requestAnimationFrame(() => {
            const view = document.getElementById('view');
            view?.focus({ preventScroll: true });
            view?.scrollTo({ top: 0 });
        });
    }
}
function renderMainView(options = {}) {
    const view = document.getElementById('view');
    if (!view) {
        renderShell();
        return;
    }
    const previousScroll = view.scrollTop;
    view.className = `view view--${state.route}${state.loadState === 'error' ? ' view--error' : ''}`;
    view.innerHTML = renderViewContent();
    view.scrollTop = options.toTop === true ? 0 : options.keepScroll === true ? previousScroll : 0;
}
function renderDockNow() {
    dockContent.innerHTML = renderDock(state.route, 'monitor');
    drawerBody.innerHTML = renderDock(state.route, 'drawer');
    syncKnobVisuals();
    updateCartBadges();
}
function renderLoading() {
    app.innerHTML = bootMarkup();
    renderDockNow();
}
function applyScreenPreferences() {
    screenElement.style.setProperty('--screen-brightness', String((state.brightness / 100).toFixed(3)));
    screenElement.style.setProperty('--screen-contrast', String((state.contrast / 100).toFixed(3)));
}
function syncKnobVisuals() {
    document.querySelectorAll('[data-knob]').forEach((knob) => {
        const kind = knob.dataset.knob === 'contrast' ? 'contrast' : 'brightness';
        const value = kind === 'brightness' ? state.brightness : state.contrast;
        const min = kind === 'brightness' ? 55 : 60;
        const max = kind === 'brightness' ? 140 : 135;
        const angle = ((value - min) / (max - min) - 0.5) * 240;
        knob.setAttribute('aria-valuenow', String(value));
        knob.setAttribute('aria-valuetext', `${value}%`);
        const dial = knob.querySelector('.knob__dial');
        dial?.style.setProperty('--angle', `${angle.toFixed(1)}deg`);
    });
}
function updateCartBadges() {
    const count = cartCount();
    cartFabCount.textContent = String(count);
    const fabCountLabel = document.getElementById('cartFabCountLabel');
    if (fabCountLabel)
        fabCountLabel.textContent = ` ${articleCountLabel(count)}`;
    cartFabElement.classList.toggle('is-empty', count === 0);
    app.querySelectorAll('.titlebar [data-action="open-cart"]').forEach((titleCart) => {
        let badge = titleCart.querySelector('.icon-btn__badge');
        if (count > 0) {
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'icon-btn__badge';
                titleCart.appendChild(badge);
            }
            badge.textContent = String(count);
            titleCart.setAttribute('aria-label', `Abrir carrito, ${articleCountLabel(count)}`);
        }
        else {
            badge?.remove();
            titleCart.setAttribute('aria-label', 'Abrir carrito');
        }
    });
}
function renderAfterDataChange() {
    renderMainView({ keepScroll: true });
    renderDockNow();
}
/* -------------------------------------------------------------------------
   Carga de datos
   ------------------------------------------------------------------------- */
async function loadData() {
    state.loadState = 'loading';
    state.loadError = null;
    renderLoading();
    try {
        const [products, clients, orders, history, dashboard, reports] = await Promise.all([
            listProducts({ pageSize: 100 }),
            listClients({ pageSize: 100 }),
            getOrders(),
            getInventoryHistory(),
            getDashboard(),
            getReports()
        ]);
        state.products = products.data;
        state.clients = clients.data;
        state.orders = orders.data;
        state.history = history.data;
        state.dashboard = dashboard.data;
        state.reports = reports.data;
        state.loadState = products.data.length === 0 && clients.data.length === 0 ? 'empty' : 'ready';
        renderShell();
        if (apiConfig.scenario === 'empty') {
            showToast('Modo vacío activo', 'Los datos demo están desactivados mediante ?scenario=empty.');
        }
        if (apiConfig.scenario === 'slow') {
            showToast('Modo lento activo', 'La simulación de red añadió latencia al cargar los datos.');
        }
    }
    catch (error) {
        const apiError = error instanceof ApiError
            ? error
            : new ApiError(0, 'GQ_UNKNOWN', error instanceof Error ? error.message : 'No fue posible cargar la tienda.');
        state.loadState = 'error';
        state.loadError = { status: apiError.status, code: apiError.code, message: apiError.message };
        renderShell();
        showToast('Error de conexión', apiError.message, 'danger');
    }
}
/* -------------------------------------------------------------------------
   Navegación
   ------------------------------------------------------------------------- */
function navigate(route) {
    const hash = hashForRoute(route);
    if (window.location.hash === hash) {
        state.route = route;
        renderShell();
        return;
    }
    window.location.hash = hash;
}
function hideDrawer() {
    const instance = window.bootstrap?.Offcanvas?.getInstance(drawerElement);
    instance?.hide();
}
function showDrawer() {
    const instance = window.bootstrap?.Offcanvas?.getOrCreateInstance(drawerElement);
    if (instance) {
        instance.show();
    }
    else {
        drawerElement.classList.add('show');
        drawerElement.style.visibility = 'visible';
        drawerElement.style.transform = 'none';
    }
}
function handleRouteChange() {
    const nextRoute = routeFromHash(window.location.hash);
    if (nextRoute === state.route)
        return;
    state.route = nextRoute;
    openModalKind = null;
    closeModal();
    hideDrawer();
    renderShell({ focusView: true });
    const announcer = document.getElementById('routeAnnouncer');
    if (announcer)
        announcer.textContent = `Sección ${routeLabel(nextRoute)}`;
}
/* -------------------------------------------------------------------------
   Energía, brillo y contraste
   ------------------------------------------------------------------------- */
function applyPowerState() {
    monitorElement.classList.toggle('monitor--off', !state.powered);
    standbyElement.hidden = state.powered;
    document.querySelectorAll('[data-action="power"]').forEach((button) => {
        button.setAttribute('aria-pressed', String(state.powered));
        button.setAttribute('aria-label', state.powered ? 'Apagar el monitor' : 'Encender el monitor');
    });
}
function togglePower(force) {
    state.powered = force ?? !state.powered;
    applyPowerState();
    if (state.powered) {
        screenElement.classList.remove('is-powering-on');
        void screenElement.offsetWidth;
        screenElement.classList.add('is-powering-on');
        window.setTimeout(() => screenElement.classList.remove('is-powering-on'), 420);
    }
}
function showOsd(kind, value) {
    const label = kind === 'brightness' ? 'BRIGHTNESS' : 'CONTRAST';
    const min = kind === 'brightness' ? 55 : 60;
    const max = kind === 'brightness' ? 140 : 135;
    const percent = clamp(((value - min) / (max - min)) * 100, 0, 100);
    osdElement.innerHTML = `<div>${label} ${value}%</div><div class="osd__bar"><span style="width:${percent.toFixed(0)}%"></span></div>`;
    osdElement.classList.add('is-visible');
    window.clearTimeout(osdTimer);
    osdTimer = window.setTimeout(() => osdElement.classList.remove('is-visible'), 1100);
}
function setKnob(kind, rawValue, options = {}) {
    const min = kind === 'brightness' ? 55 : 60;
    const max = kind === 'brightness' ? 140 : 135;
    const value = Math.round(clamp(rawValue, min, max));
    state[kind] = value;
    applyScreenPreferences();
    syncKnobVisuals();
    if (options.osd !== false)
        showOsd(kind, value);
    if (options.persist !== false)
        persistState();
}
/* -------------------------------------------------------------------------
   Carrito
   ------------------------------------------------------------------------- */
function cartMarkup() {
    const details = cartDetails();
    if (details.length === 0) {
        return `<div class="cart-empty">
      <span class="pixel-icon icon-cart" aria-hidden="true"></span>
      <p class="empty-state__title">Tu carrito está vacío</p>
      <p class="empty-state__text">Explora el catálogo y añade tus juegos favoritos.</p>
    </div>`;
    }
    return `<ul class="cart-list">
    ${details
        .map((line) => `<li class="cart-line">
          <div>
            <div class="cart-line__name">${escapeHtml(line.product.title)}</div>
            <div class="cart-line__meta">${escapeHtml(line.product.platform)} · ${formatMoney(line.product.price)} c/u</div>
          </div>
          <div class="cart-line__price">${formatMoney(line.lineTotal)}</div>
          <div class="cart-line__controls">
            <button type="button" class="qty-btn" data-action="cart-dec" data-id="${escapeHtml(line.product.id)}" aria-label="Quitar una unidad de ${escapeHtml(line.product.title)}">−</button>
            <span class="cart-line__qty" aria-live="polite">${line.qty}</span>
            <button type="button" class="qty-btn" data-action="cart-inc" data-id="${escapeHtml(line.product.id)}" aria-label="Añadir una unidad de ${escapeHtml(line.product.title)}">+</button>
            <button type="button" class="cart-line__remove" data-action="cart-remove" data-id="${escapeHtml(line.product.id)}">Quitar</button>
          </div>
        </li>`)
        .join('')}
  </ul>
  <div class="cart-summary"><span>${articleCountLabel(cartCount())}</span><strong>${formatMoney(cartTotal())}</strong></div>`;
}
function openCart() {
    openModalKind = 'cart';
    const details = cartDetails();
    if (details.length === 0) {
        openModal('CARRITO DE COMPRAS', `<div class="cart-empty">
        <span class="pixel-icon icon-cart" aria-hidden="true"></span>
        <p class="empty-state__title">Tu carrito está vacío</p>
        <p class="empty-state__text">Añade juegos desde la tienda para probar el flujo de compra demo.</p>
      </div>`, `<button type="button" class="btn-pixel" data-bs-dismiss="modal">Seguir comprando</button>
       <a class="btn-pixel btn-pixel--primary" href="#/tienda" data-bs-dismiss="modal">Ir a la tienda</a>`);
        return;
    }
    openModal('CARRITO DE COMPRAS', cartMarkup(), `<button type="button" class="btn-pixel" data-bs-dismiss="modal">Seguir comprando</button>
     <button type="button" class="btn-pixel btn-pixel--ghost" data-action="clear-cart">Vaciar</button>
     <button type="button" class="btn-pixel btn-pixel--primary" data-action="checkout">Pagar ${formatMoney(cartTotal())}</button>`);
}
function refreshCartModal() {
    if (openModalKind === 'cart' && modalElement.classList.contains('show')) {
        openCart();
    }
}
function updateCartUi() {
    updateCartBadges();
    renderDockNow();
    refreshCartModal();
}
async function checkout() {
    const button = document.querySelector('[data-action="checkout"]');
    if (button) {
        button.disabled = true;
        button.textContent = 'PROCESANDO...';
    }
    try {
        const result = await createOrder({ lines: state.cart, customer: 'Operador Demo' });
        const purchased = [...state.cart];
        // Cierra el flujo demo: el pedido entra en el estado y el stock se descuenta.
        state.products = state.products.map((product) => {
            const line = purchased.find((item) => item.productId === product.id);
            return line ? { ...product, stock: Math.max(0, product.stock - line.qty) } : product;
        });
        state.orders = [result.data, ...state.orders];
        clearCart();
        closeModal();
        openModalKind = null;
        updateCartBadges();
        renderAfterDataChange();
        showToast('Pedido confirmado', `#${result.data.id} · ${formatMoney(result.data.amount)} pagado.`, 'success');
    }
    catch (error) {
        const message = error instanceof ApiError ? error.message : 'No se pudo completar el pago demo.';
        showToast('Pago rechazado', message, 'danger');
        if (button) {
            button.disabled = false;
            button.textContent = `Pagar ${formatMoney(cartTotal())}`;
        }
    }
}
/* -------------------------------------------------------------------------
   Formularios y modales
   ------------------------------------------------------------------------- */
function inputValue(form, name) {
    const value = new FormData(form).get(name);
    return typeof value === 'string' ? value.trim() : '';
}
function option(value, label, current) {
    return `<option value="${escapeHtml(value)}"${value === current ? ' selected' : ''}>${escapeHtml(label)}</option>`;
}
function makeLogo(title) {
    const words = title.trim().split(/\s+/).filter(Boolean);
    const midpoint = Math.ceil(words.length / 2);
    const lines = words.length <= 2
        ? words.map((word) => word.toUpperCase())
        : [words.slice(0, midpoint).join(' ').toUpperCase(), words.slice(midpoint).join(' ').toUpperCase()];
    return {
        lines: lines.length > 0 ? lines : [title.toUpperCase()],
        align: 'center',
        tone: 'gold',
        size: title.length > 20 ? 'xs' : 'sm'
    };
}
function slugify(text) {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
}
function nextSku() {
    const numeric = state.products
        .map((product) => Number(product.sku))
        .filter((value) => Number.isFinite(value));
    const max = numeric.length > 0 ? Math.max(...numeric) : 0;
    return String(max + 1).padStart(3, '0');
}
function openProductModal(product) {
    openModalKind = 'product';
    const editing = Boolean(product);
    const selectedSku = product?.sku ?? nextSku();
    const cover = product?.cover ?? 'space';
    const title = product?.title ?? '';
    const body = `<form id="productForm" class="retro-form" novalidate>
    <input type="hidden" name="recordId" value="${escapeHtml(product?.id ?? '')}">
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label" for="productTitle">Nombre del juego</label>
        <input class="form-control" id="productTitle" name="title" required minlength="2" maxlength="64" value="${escapeHtml(title)}" placeholder="Ej. Cosmic Odyssey">
        <div class="invalid-feedback">Escribe un nombre de al menos 2 caracteres.</div>
      </div>
      <div class="col-6">
        <label class="form-label" for="productSku">SKU</label>
        <input class="form-control" id="productSku" name="sku" required pattern="[0-9]{3,4}" value="${escapeHtml(selectedSku)}">
        <div class="invalid-feedback">Tres o cuatro dígitos.</div>
      </div>
      <div class="col-6">
        <label class="form-label" for="productPlatform">Plataforma</label>
        <select class="form-select" id="productPlatform" name="platform">
          ${PLATFORMS.map((item) => option(item, item, product?.platform ?? 'Switch')).join('')}
        </select>
      </div>
      <div class="col-6">
        <label class="form-label" for="productGenre">Género</label>
        <select class="form-select" id="productGenre" name="genre">
          ${GENRES.map((item) => option(item, item, product?.genre ?? 'Acción')).join('')}
        </select>
      </div>
      <div class="col-6">
        <label class="form-label" for="productCover">Portada</label>
        <select class="form-select" id="productCover" name="cover">
          ${COVER_THEMES.map((item) => option(item, item, cover)).join('')}
        </select>
      </div>
      <div class="col-4">
        <label class="form-label" for="productPrice">Precio USD</label>
        <input class="form-control" id="productPrice" name="price" type="number" required min="0.01" step="0.01" value="${product ? (product.price / 100).toFixed(2) : '29.99'}">
        <div class="invalid-feedback">Precio mayor que cero.</div>
      </div>
      <div class="col-4">
        <label class="form-label" for="productStock">Cantidad</label>
        <input class="form-control" id="productStock" name="stock" type="number" required min="0" step="1" value="${product?.stock ?? 10}">
        <div class="invalid-feedback">Cantidad entera no negativa.</div>
      </div>
      <div class="col-4">
        <label class="form-label" for="productYear">Año</label>
        <input class="form-control" id="productYear" name="year" type="number" min="1970" max="2035" step="1" value="${product?.releaseYear ?? new Date().getFullYear()}">
      </div>
      <div class="col-12">
        <div class="form-check">
          <input class="form-check-input" type="checkbox" id="productVisible" name="storeVisible"${product ? (product.storeVisible ? ' checked' : '') : ' checked'}>
          <label class="form-check-label" for="productVisible">Visible en la tienda</label>
        </div>
      </div>
    </div>
  </form>`;
    openModal(editing ? `EDITAR · ${product?.title ?? ''}` : 'AÑADIR PRODUCTO', body, `<button type="button" class="btn-pixel" data-bs-dismiss="modal">Cancelar</button>
     <button type="submit" form="productForm" class="btn-pixel btn-pixel--primary">${editing ? 'Guardar cambios' : 'Añadir producto'}</button>`);
    window.setTimeout(() => focusModalFirstField(), 240);
}
function saveProduct(form) {
    // Un setCustomValidity de un intento anterior bloquearía checkValidity() incluso
    // después de corregir el SKU. Se limpia antes de validar y se revalida al final.
    const skuField = form.querySelector('input[name="sku"]');
    skuField?.setCustomValidity('');
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
        form.querySelector(':invalid')?.focus();
        return;
    }
    const id = inputValue(form, 'recordId');
    const title = inputValue(form, 'title');
    const sku = inputValue(form, 'sku');
    const price = Math.round(Number(inputValue(form, 'price')) * 100);
    const stock = Math.floor(Number(inputValue(form, 'stock')));
    const year = Math.floor(Number(inputValue(form, 'year'))) || new Date().getFullYear();
    const platformValue = inputValue(form, 'platform');
    const genreValue = inputValue(form, 'genre');
    const coverValue = inputValue(form, 'cover');
    const visible = form.querySelector('input[name="storeVisible"]')?.checked ?? true;
    const platform = PLATFORMS.includes(platformValue) ? platformValue : 'Switch';
    const genre = GENRES.includes(genreValue) ? genreValue : 'Acción';
    const cover = COVER_THEMES.includes(coverValue) ? coverValue : 'space';
    if (!Number.isFinite(price) || price <= 0) {
        showToast('Precio inválido', 'Introduce un precio mayor que cero.', 'danger');
        return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
        showToast('Cantidad inválida', 'La cantidad debe ser un entero no negativo.', 'danger');
        return;
    }
    const duplicate = state.products.find((item) => item.sku === sku && item.id !== id);
    if (duplicate) {
        skuField?.setCustomValidity('Este SKU ya existe.');
        skuField?.reportValidity();
        return;
    }
    skuField?.setCustomValidity('');
    const existing = id ? state.products.find((item) => item.id === id) : undefined;
    const baseId = slugify(title) || `producto-${Date.now()}`;
    let productId = existing?.id ?? baseId;
    if (!existing) {
        let suffix = 2;
        while (state.products.some((item) => item.id === productId)) {
            productId = `${baseId}-${suffix}`;
            suffix += 1;
        }
    }
    const nextProduct = {
        id: productId,
        sku,
        title,
        price,
        platform,
        genre,
        tags: existing?.tags ?? (year >= new Date().getFullYear() ? [genre, 'Novedades'] : [genre]),
        stock,
        cover,
        logo: existing?.logo ?? makeLogo(title),
        releaseYear: clamp(year, 1970, 2035),
        rating: existing?.rating ?? 4.5,
        sold: existing?.sold ?? 0,
        storeVisible: visible
    };
    state.products = existing
        ? state.products.map((item) => (item.id === existing.id ? nextProduct : item))
        : [...state.products, nextProduct];
    closeModal();
    openModalKind = null;
    showToast(existing ? 'Producto actualizado' : 'Producto añadido', `${title} · ${sku}`, 'success');
    renderAfterDataChange();
}
function openClientModal(client) {
    openModalKind = 'client';
    const editing = Boolean(client);
    const today = new Date().toISOString().slice(0, 10);
    const body = `<form id="clientForm" class="retro-form" novalidate>
    <input type="hidden" name="recordId" value="${client?.id ?? ''}">
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label" for="clientName">Nombre de usuario</label>
        <input class="form-control" id="clientName" name="name" required minlength="2" maxlength="48" value="${escapeHtml(client?.name ?? '')}" placeholder="Ej. RetroGamer88">
        <div class="invalid-feedback">Escribe un nombre de al menos 2 caracteres.</div>
      </div>
      <div class="col-12">
        <label class="form-label" for="clientEmail">Correo electrónico</label>
        <input class="form-control" id="clientEmail" name="email" type="email" required maxlength="80" value="${escapeHtml(client?.email ?? '')}" placeholder="nombre@email.com">
        <div class="invalid-feedback">Introduce un correo válido.</div>
      </div>
      <div class="col-6">
        <label class="form-label" for="clientTier">Nivel de lealtad</label>
        <select class="form-select" id="clientTier" name="tier">
          ${LOYALTY_TIERS.map((item) => option(item, item, client?.tier ?? 'Bronze')).join('')}
        </select>
      </div>
      <div class="col-6">
        <label class="form-label" for="clientSpent">Total gastado USD</label>
        <input class="form-control" id="clientSpent" name="spent" type="number" required min="0" step="0.01" value="${client ? (client.totalSpent / 100).toFixed(2) : '0.00'}">
        <div class="invalid-feedback">Importe no negativo.</div>
      </div>
      <div class="col-6">
        <label class="form-label" for="clientDate">Fecha de registro</label>
        <input class="form-control" id="clientDate" name="registeredAt" type="date" required value="${client?.registeredAt ?? today}">
        <div class="invalid-feedback">Selecciona una fecha.</div>
      </div>
      <div class="col-6 d-flex align-items-end">
        <div class="form-check mb-2">
          <input class="form-check-input" type="checkbox" id="clientActive" name="active"${client ? (client.active ? ' checked' : '') : ' checked'}>
          <label class="form-check-label" for="clientActive">Cliente activo</label>
        </div>
      </div>
    </div>
  </form>`;
    openModal(editing ? `EDITAR · ${client?.name ?? ''}` : 'AÑADIR CLIENTE', body, `<button type="button" class="btn-pixel" data-bs-dismiss="modal">Cancelar</button>
     <button type="submit" form="clientForm" class="btn-pixel btn-pixel--primary">${editing ? 'Guardar cambios' : 'Añadir cliente'}</button>`);
    window.setTimeout(() => focusModalFirstField(), 240);
}
function saveClient(form) {
    const emailField = form.querySelector('input[name="email"]');
    emailField?.setCustomValidity('');
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
        form.querySelector(':invalid')?.focus();
        return;
    }
    const id = Number(inputValue(form, 'recordId'));
    const name = inputValue(form, 'name');
    const email = inputValue(form, 'email').toLowerCase();
    const tierValue = inputValue(form, 'tier');
    const tier = LOYALTY_TIERS.includes(tierValue) ? tierValue : 'Bronze';
    const spent = Math.round(Number(inputValue(form, 'spent')) * 100);
    const registeredAt = inputValue(form, 'registeredAt');
    const active = form.querySelector('input[name="active"]')?.checked ?? true;
    const duplicate = state.clients.find((client) => client.email.toLowerCase() === email && client.id !== id);
    if (duplicate) {
        emailField?.setCustomValidity('Ya existe un cliente con este correo.');
        emailField?.reportValidity();
        return;
    }
    emailField?.setCustomValidity('');
    const existing = id ? state.clients.find((client) => client.id === id) : undefined;
    if (!Number.isFinite(spent) || spent < 0) {
        showToast('Importe inválido', 'El total gastado no puede ser negativo.', 'danger');
        return;
    }
    const nextId = state.clients.reduce((max, client) => Math.max(max, client.id), 100) + 1;
    const nextClient = {
        id: existing?.id ?? nextId,
        name,
        email,
        tier,
        totalSpent: spent,
        registeredAt,
        orders: existing?.orders ?? 0,
        lastOrder: existing?.lastOrder ?? new Date().toISOString().slice(0, 10),
        active
    };
    state.clients = existing
        ? state.clients.map((client) => (client.id === existing.id ? nextClient : client))
        : [...state.clients, nextClient];
    closeModal();
    openModalKind = null;
    showToast(existing ? 'Cliente actualizado' : 'Cliente añadido', `${name} · ${email}`, 'success');
    renderAfterDataChange();
}
function openEmailModal(client) {
    openModalKind = 'email';
    openModal(`ENVIAR CORREO · ${client.name}`, `<form id="emailForm" class="retro-form" novalidate>
      <input type="hidden" name="clientId" value="${client.id}">
      <p class="panel__hint mb-2">Destinatario: ${escapeHtml(client.email)}</p>
      <div class="mb-2">
        <label class="form-label" for="emailSubject">Asunto</label>
        <input class="form-control" id="emailSubject" name="subject" required maxlength="80" value="Novedades de Game Quest Store">
      </div>
      <div class="mb-0">
        <label class="form-label" for="emailMessage">Mensaje</label>
        <textarea class="form-control" id="emailMessage" name="message" rows="5" required maxlength="800">Hola ${escapeHtml(client.name)}, tenemos nuevos lanzamientos retro para ti. ¡Pasa por la tienda!</textarea>
      </div>
    </form>`, `<button type="button" class="btn-pixel" data-bs-dismiss="modal">Cancelar</button>
     <button type="submit" form="emailForm" class="btn-pixel btn-pixel--primary">${icon('send')} Enviar correo</button>`);
    window.setTimeout(() => focusModalFirstField(), 240);
}
function openAboutModal() {
    openModalKind = 'about';
    openModal('ACERCA DE GAME QUEST STORE', `<div class="about-grid">
      <p class="empty-state__text">Dashboard retro CRT para una tienda de videojuegos ficticia. Construido con Bootstrap 5, TypeScript estricto y datos demo generados.</p>
      <div class="about-block">
        <h3 class="panel__title">ATAJOS</h3>
        <p><span class="kbd">/</span> buscar juegos · <span class="kbd">Esc</span> cerrar · <span class="kbd">↑</span><span class="kbd">↓</span> ajustar brillo o contraste</p>
      </div>
      <div class="about-block">
        <h3 class="panel__title">CRÉDITOS</h3>
        <p>Bootstrap 5 (MIT) · Pixelarticons de Gerrit Halfmann (MIT) · Pixelify Sans y Press Start 2P (SIL OFL). Portadas pixel-art originales generadas para esta demo.</p>
      </div>
      <p class="panel__hint">Las marcas y nombres de videojuegos pertenecen a sus respectivos propietarios. Este proyecto es una demostración no oficial sin fines comerciales.</p>
      <p class="panel__hint">Versión ${APP_VERSION} · <a href="#/tienda" data-bs-dismiss="modal">Volver a la tienda</a></p>
    </div>`, `<button type="button" class="btn-pixel btn-pixel--primary" data-bs-dismiss="modal">Cerrar</button>`);
}
function openInventoryHistory() {
    openModalKind = 'history';
    const fallback = [...state.products].sort((a, b) => a.stock - b.stock).slice(0, 5);
    const rows = state.history.length > 0
        ? state.history
            .map((event) => `<li class="order-row">
              <span>${escapeHtml(event.title)} · <span class="order-row__time">${escapeHtml(event.detail)}</span></span>
              <span class="order-row__amount ${event.delta !== undefined && event.delta < 0 ? 'text-red' : 'text-green'}">
                ${event.delta !== undefined && event.delta < 0 ? '−' : '+'}${Math.abs(event.delta ?? 0)} · ${formatDate(event.occurredAt.slice(0, 10))}
              </span>
            </li>`)
            .join('')
        : fallback
            .map((product) => `<li class="order-row">
              <span>${escapeHtml(product.title)}</span>
              <span class="order-row__amount ${product.stock < 30 ? 'text-red' : 'text-green'}">${product.stock} u.</span>
            </li>`)
            .join('');
    openModal('HISTORIAL DE INVENTARIO', `<ul class="orders">${rows}</ul>
    <p class="panel__hint mt-2">Movimientos de stock de la demo. En producción provienen de <code>GET /api/inventory/history</code>.</p>`, `<button type="button" class="btn-pixel btn-pixel--primary" data-bs-dismiss="modal">Cerrar</button>`);
}
function openClientHistory(client) {
    openModalKind = 'history';
    const related = state.orders.filter((order) => order.user.toLocaleLowerCase('es-MX') === client.name.toLocaleLowerCase('es-MX'));
    const history = (related.length > 0 ? related : state.orders).slice(0, 4);
    openModal(`HISTORIAL · ${client.name}`, `<div class="d-flex justify-between flex-wrap gap-2 mb-2">
      <span class="chip chip--gold">${escapeHtml(client.tier)}</span>
      <span class="panel__hint">Desde ${formatDate(client.registeredAt)} · ${client.orders} pedidos</span>
    </div>
    <ul class="orders">
      ${history
        .map((order) => `<li class="order-row">
            <span>#${escapeHtml(order.id)} · ${escapeHtml(order.productTitle)}</span>
            <span class="order-row__amount">${formatMoney(order.amount)}</span>
          </li>`)
        .join('')}
    </ul>
    <p class="panel__hint mt-2">Último pedido: ${formatLongDate(client.lastOrder)} · Total histórico: ${formatMoney(client.totalSpent)}</p>`, `<button type="button" class="btn-pixel btn-pixel--primary" data-bs-dismiss="modal">Cerrar</button>`);
}
/* -------------------------------------------------------------------------
   Exportaciones demo
   ------------------------------------------------------------------------- */
function exportInventory() {
    const rows = inventoryRows();
    const data = [
        ['SKU', 'Nombre', 'Plataforma', 'Genero', 'Cantidad', 'Precio USD', 'Estado', 'Visible'],
        ...rows.map((product) => [
            product.sku,
            product.title,
            product.platform,
            product.genre,
            product.stock,
            (product.price / 100).toFixed(2),
            product.stock <= 0 ? 'Agotado' : product.stock < 30 ? 'Bajo Stock' : 'En Stock',
            product.storeVisible ? 'Si' : 'No'
        ])
    ];
    downloadTextFile(`inventario-game-quest-${csvDateStamp()}.csv`, toCSV(data));
    showToast('Inventario exportado', `${rows.length} productos en CSV.`, 'success');
}
function downloadReport(reportId) {
    const file = state.reports?.files.find((item) => item.id === reportId);
    if (!file) {
        showToast('Informe no encontrado', 'El archivo solicitado no existe.', 'danger');
        return;
    }
    let rows = [];
    switch (reportId) {
        case 'rep-mensual':
            rows = [
                ['Mes', 'Ingresos USD', 'Pedidos', 'Ticket promedio USD', 'Crecimiento %'],
                ...(state.reports?.months ?? []).map((month) => [
                    month.month,
                    (month.revenue / 100).toFixed(2),
                    month.orders,
                    (month.avgTicket / 100).toFixed(2),
                    month.growth.toFixed(1)
                ])
            ];
            break;
        case 'rep-clientes':
            rows = [
                ['ID', 'Nombre', 'Correo', 'Lealtad', 'Total gastado USD', 'Registro'],
                ...state.clients.map((client) => [client.id, client.name, client.email, client.tier, (client.totalSpent / 100).toFixed(2), client.registeredAt])
            ];
            break;
        case 'rep-inventario':
            rows = [
                ['SKU', 'Nombre', 'Plataforma', 'Cantidad', 'Precio USD'],
                ...state.products.map((product) => [product.sku, product.title, product.platform, product.stock, (product.price / 100).toFixed(2)])
            ];
            break;
        case 'rep-plataformas':
            rows = [
                ['Plataforma', 'Participacion %', 'Ingresos USD'],
                ...(state.reports?.platforms ?? []).map((platform) => [platform.platform, platform.share, (platform.revenue / 100).toFixed(2)])
            ];
            break;
        default:
            rows = [['Sin datos']];
    }
    const filename = `${reportId}-${csvDateStamp()}.csv`;
    downloadTextFile(filename, toCSV(rows));
    showToast('Informe descargado', file.format === 'PDF'
        ? 'La demo entrega un CSV equivalente; el PDF se genera en el backend real.'
        : `${file.name} listo para abrir.`, 'success');
}
/* -------------------------------------------------------------------------
   Eventos
   ------------------------------------------------------------------------- */
function handleAction(action, element) {
    switch (action) {
        case 'buy': {
            const productId = element.dataset.id ?? '';
            const product = getProduct(productId);
            if (!product)
                return true;
            addToCart(productId);
            updateCartUi();
            showToast('Añadido al carrito', `${product.title} · ${formatMoney(product.price)}`, 'success');
            return true;
        }
        case 'open-cart':
            openCart();
            return true;
        case 'cart-inc': {
            const productId = element.dataset.id ?? '';
            const line = state.cart.find((item) => item.productId === productId);
            if (line)
                setCartQty(productId, line.qty + 1);
            updateCartUi();
            return true;
        }
        case 'cart-dec': {
            const productId = element.dataset.id ?? '';
            const line = state.cart.find((item) => item.productId === productId);
            if (line) {
                if (line.qty <= 1)
                    removeFromCart(productId);
                else
                    setCartQty(productId, line.qty - 1);
            }
            updateCartUi();
            return true;
        }
        case 'cart-remove':
            removeFromCart(element.dataset.id ?? '');
            updateCartUi();
            return true;
        case 'clear-cart':
            clearCart();
            updateCartUi();
            showToast('Carrito vaciado', 'Puedes seguir explorando el catálogo.', 'success');
            return true;
        case 'checkout':
            void checkout();
            return true;
        case 'open-filters':
            showDrawer();
            return true;
        case 'go-admin':
            navigate('dashboard');
            return true;
        case 'go-store':
            navigate('store');
            return true;
        case 'power':
            togglePower();
            return true;
        case 'fullscreen':
            void toggleFullscreen();
            return true;
        case 'about':
            openAboutModal();
            return true;
        case 'demo-logout':
            showToast('Sesión demo', 'No hay autenticación real: tus datos y tu carrito se conservan.', 'info');
            return true;
        case 'clear-search':
            state.search = '';
            renderShell();
            window.requestAnimationFrame(() => document.getElementById('storeSearch')?.focus());
            return true;
        case 'reset-inventory':
            resetInventoryFilters();
            renderMainView({ toTop: true });
            renderDockNow();
            return true;
        case 'reset-clients':
            resetClientsFilters();
            renderMainView({ toTop: true });
            renderDockNow();
            return true;
        case 'add-product':
            openProductModal();
            return true;
        case 'edit-product': {
            const selected = state.inventory.selectedId ? getProduct(state.inventory.selectedId) : undefined;
            if (selected)
                openProductModal(selected);
            else
                showToast('Selecciona un producto', 'Haz clic en una fila de la tabla para editarla.', 'info');
            return true;
        }
        case 'add-client':
            openClientModal();
            return true;
        case 'edit-client': {
            const selected = state.clientsView.selectedId
                ? state.clients.find((client) => client.id === state.clientsView.selectedId)
                : undefined;
            if (selected)
                openClientModal(selected);
            else
                showToast('Selecciona un cliente', 'Haz clic en una fila de la tabla para editarla.', 'info');
            return true;
        }
        case 'email-client': {
            const selected = state.clientsView.selectedId
                ? state.clients.find((client) => client.id === state.clientsView.selectedId)
                : undefined;
            if (selected)
                openEmailModal(selected);
            else
                showToast('Selecciona un cliente', 'Elige una fila antes de enviar un correo.', 'info');
            return true;
        }
        case 'history-client': {
            const selected = state.clientsView.selectedId
                ? state.clients.find((client) => client.id === state.clientsView.selectedId)
                : undefined;
            if (selected)
                openClientHistory(selected);
            else
                showToast('Selecciona un cliente', 'Elige una fila para ver su historial.', 'info');
            return true;
        }
        case 'history-inventory':
            openInventoryHistory();
            return true;
        case 'export-inventory':
            exportInventory();
            return true;
        case 'download-report':
            downloadReport(element.dataset.id ?? '');
            return true;
        case 'retry':
            void loadData();
            return true;
        default:
            return false;
    }
}
function onDocumentClick(event) {
    const target = event.target;
    if (!(target instanceof Element))
        return;
    const actionElement = target.closest('[data-action]');
    if (actionElement && handleAction(actionElement.dataset.action ?? '', actionElement)) {
        return;
    }
    const category = target.closest('[data-category]');
    if (category) {
        state.category = category.dataset.category ?? 'Todas';
        renderShell();
        return;
    }
    const sortButton = target.closest('[data-sort]');
    if (sortButton) {
        const key = sortButton.dataset.sort;
        if (key === 'sku' || key === 'title' || key === 'platform' || key === 'stock' || key === 'price') {
            if (state.inventory.sortKey === key) {
                state.inventory.sortDir = state.inventory.sortDir === 'asc' ? 'desc' : 'asc';
            }
            else {
                state.inventory.sortKey = key;
                state.inventory.sortDir = 'asc';
            }
            state.inventory.page = 1;
            renderMainView({ toTop: true });
        }
        return;
    }
    const pager = target.closest('[data-page]');
    if (pager) {
        const direction = Number(pager.dataset.pageDir ?? 0);
        if (pager.dataset.page === 'inventory') {
            const total = pageCount(inventoryRows().length);
            state.inventory.page = clamp(state.inventory.page + direction, 1, total);
            state.inventory.selectedId = null;
        }
        else if (pager.dataset.page === 'clients') {
            const total = pageCount(clientRows().length);
            state.clientsView.page = clamp(state.clientsView.page + direction, 1, total);
            state.clientsView.selectedId = null;
        }
        renderMainView({ toTop: false });
        renderDockNow();
        return;
    }
    const inventoryRow = target.closest('[data-select-inventory]');
    if (inventoryRow) {
        const id = inventoryRow.dataset.selectInventory ?? '';
        state.inventory.selectedId = state.inventory.selectedId === id ? null : id;
        renderMainView({ keepScroll: true });
        return;
    }
    const clientRow = target.closest('[data-select-client]');
    if (clientRow) {
        const id = Number(clientRow.dataset.selectClient ?? 0);
        state.clientsView.selectedId = state.clientsView.selectedId === id ? null : id;
        renderMainView({ keepScroll: true });
    }
}
function onDocumentChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement))
        return;
    if (target.matches('[data-filter]')) {
        const filter = target.dataset.filter ?? '';
        switch (filter) {
            case 'inventory-platform':
                setInventoryFilter('platform', target.value);
                break;
            case 'inventory-genre':
                setInventoryFilter('genre', target.value);
                break;
            case 'inventory-status':
                setInventoryFilter('status', target.value);
                break;
            case 'clients-tier':
                setClientsFilter('tier', target.value);
                break;
            case 'clients-spend':
                setClientsFilter('spend', target.value);
                break;
            default:
                break;
        }
        renderMainView({ toTop: true });
        renderDockNow();
        return;
    }
    if (target.matches('[data-period]')) {
        const value = target.value;
        state.period = value === 'quarter' || value === 'year' ? value : 'month';
        renderMainView({ toTop: false });
        renderDockNow();
    }
}
function onDocumentInput(event) {
    const target = event.target;
    if (target instanceof HTMLInputElement && (target.name === 'sku' || target.name === 'email')) {
        // Al editar se retira el error de duplicado; saveProduct/saveClient lo
        // vuelven a comprobar contra el estado actual antes de guardar.
        target.setCustomValidity('');
    }
    if (!(target instanceof HTMLInputElement) || target.id !== 'storeSearch')
        return;
    state.search = target.value;
    const grid = document.getElementById('store-grid');
    if (grid)
        grid.innerHTML = renderStoreGrid();
    const count = document.getElementById('storeCount');
    if (count)
        count.innerHTML = renderStoreCount();
    const box = target.closest('.search-box');
    if (box) {
        const existing = box.querySelector('.search-clear');
        if (state.search && !existing) {
            box.insertAdjacentHTML('beforeend', `<button type="button" class="search-clear" data-action="clear-search" aria-label="Limpiar búsqueda">${icon('close')}</button>`);
        }
        else if (!state.search && existing) {
            existing.remove();
        }
    }
}
function onDocumentSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement))
        return;
    // Usa getAttribute: un control llamado "id" puede ensombrecer form.id.
    const formId = form.getAttribute('id');
    if (formId === 'productForm') {
        event.preventDefault();
        saveProduct(form);
        return;
    }
    if (formId === 'clientForm') {
        event.preventDefault();
        saveClient(form);
        return;
    }
    if (formId === 'emailForm') {
        event.preventDefault();
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            form.querySelector(':invalid')?.focus();
            return;
        }
        const clientId = Number(inputValue(form, 'clientId'));
        const client = state.clients.find((item) => item.id === clientId);
        closeModal();
        openModalKind = null;
        showToast('Correo en cola', `Mensaje preparado para ${client?.email ?? 'el cliente'}.`, 'success');
    }
}
function onDocumentKeydown(event) {
    const target = event.target;
    const isTyping = target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable);
    if (event.key === '/' && !isTyping) {
        event.preventDefault();
        if (state.route !== 'store') {
            navigate('store');
            window.setTimeout(() => document.getElementById('storeSearch')?.focus(), 120);
        }
        else {
            document.getElementById('storeSearch')?.focus();
        }
        return;
    }
    if (event.key === 'Escape') {
        hideDrawer();
    }
    const knob = target instanceof Element ? target.closest('[data-knob]') : null;
    if (knob) {
        const kind = knob.dataset.knob === 'contrast' ? 'contrast' : 'brightness';
        const current = kind === 'brightness' ? state.brightness : state.contrast;
        let next = null;
        if (event.key === 'ArrowUp' || event.key === 'ArrowRight')
            next = current + 2;
        if (event.key === 'ArrowDown' || event.key === 'ArrowLeft')
            next = current - 2;
        if (event.key === 'Home')
            next = kind === 'brightness' ? 55 : 60;
        if (event.key === 'End')
            next = kind === 'brightness' ? 140 : 135;
        if (next !== null) {
            event.preventDefault();
            setKnob(kind, next);
        }
    }
    if ((event.key === 'Enter' || event.key === ' ') && target instanceof HTMLElement) {
        const row = target.closest('[data-select-inventory], [data-select-client]');
        if (row && target === row) {
            event.preventDefault();
            row.click();
        }
        if (target === standbyElement) {
            event.preventDefault();
            togglePower(true);
        }
    }
}
function onPointerDown(event) {
    const target = event.target;
    if (!(target instanceof Element))
        return;
    const knob = target.closest('[data-knob]');
    if (!knob)
        return;
    if (event.button !== 0)
        return;
    const kind = knob.dataset.knob === 'contrast' ? 'contrast' : 'brightness';
    event.preventDefault();
    knobDrag = {
        kind,
        startX: event.clientX,
        startY: event.clientY,
        startValue: kind === 'brightness' ? state.brightness : state.contrast
    };
    knob.setPointerCapture?.(event.pointerId);
    document.body.classList.add('is-knob-dragging');
}
function onPointerMove(event) {
    if (!knobDrag)
        return;
    const delta = (knobDrag.startY - event.clientY) + (event.clientX - knobDrag.startX) * 0.3;
    setKnob(knobDrag.kind, knobDrag.startValue + delta * 0.7, { persist: false });
}
function onPointerUp() {
    if (!knobDrag)
        return;
    knobDrag = null;
    document.body.classList.remove('is-knob-dragging');
    persistState();
}
async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        }
        else {
            await document.exitFullscreen();
        }
    }
    catch {
        showToast('Pantalla completa no disponible', 'El navegador bloqueó la solicitud de pantalla completa.', 'danger');
    }
}
function bindEvents() {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('change', onDocumentChange);
    document.addEventListener('input', onDocumentInput);
    document.addEventListener('submit', onDocumentSubmit, true);
    document.addEventListener('keydown', onDocumentKeydown);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('hashchange', handleRouteChange);
    // El skip link no debe cambiar el hash: el router usa hash y "#view" se
    // interpretaría como una ruta. Movemos el foco al contenido de forma explícita.
    document.querySelector('.skip-link')?.addEventListener('click', (event) => {
        event.preventDefault();
        focusMainContent();
    });
    modalElement.addEventListener('hidden.bs.modal', () => {
        openModalKind = null;
    });
    cartFabElement.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openCart();
        }
    });
    standbyElement.addEventListener('click', () => togglePower(true));
}
function focusMainContent() {
    const view = document.getElementById('view');
    const target = view ?? app;
    target.focus({ preventScroll: true });
    if (view)
        view.scrollTo({ top: 0 });
}
/* -------------------------------------------------------------------------
   Arranque
   ------------------------------------------------------------------------- */
function initSceneDecorations() {
    byId('keyboardKeys').innerHTML = keyboardMarkup();
    byId('elfFigure').innerHTML = elfMarkup();
}
function init() {
    initSceneDecorations();
    state.route = routeFromHash(window.location.hash);
    if (!window.location.hash || window.location.hash === '#/' || window.location.hash === '#') {
        window.history.replaceState(null, '', hashForRoute('dashboard'));
        state.route = 'dashboard';
    }
    document.title = `${routeLabel(state.route)} · Game Quest Store`;
    applyScreenPreferences();
    applyPowerState();
    bindEvents();
    void loadData();
}
init();
//# sourceMappingURL=main.js.map