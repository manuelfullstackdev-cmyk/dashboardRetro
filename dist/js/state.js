const STORAGE_KEY = 'gq-store-state-v1';
export const PAGE_SIZE = 6;
export const ROUTES = [
    { key: 'store', hash: '#/tienda', label: 'Tienda', short: 'Tienda' },
    { key: 'dashboard', hash: '#/dashboard', label: 'Dashboard', short: 'Dashboard' },
    { key: 'inventory', hash: '#/inventario', label: 'Inventario', short: 'Inventario' },
    { key: 'sales', hash: '#/ventas', label: 'Ventas', short: 'Ventas' },
    { key: 'clients', hash: '#/clientes', label: 'Clientes', short: 'Clientes' },
    { key: 'reports', hash: '#/reportes', label: 'Reportes', short: 'Reportes' }
];
export function routeFromHash(hash) {
    const clean = hash.replace(/^#\/?/, '').toLowerCase();
    const found = ROUTES.find((route) => route.hash === `#/${clean}`);
    return found?.key ?? 'dashboard';
}
export function hashForRoute(route) {
    return ROUTES.find((item) => item.key === route)?.hash ?? '#/dashboard';
}
export function routeLabel(route) {
    return ROUTES.find((item) => item.key === route)?.label ?? 'Dashboard';
}
function readStoredCart() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.cart))
            return [];
        return parsed.cart
            .filter((line) => {
            if (!line || typeof line !== 'object')
                return false;
            const candidate = line;
            return typeof candidate.productId === 'string' && typeof candidate.qty === 'number' && candidate.qty > 0;
        })
            .slice(0, 30)
            .map((line) => ({ productId: line.productId, qty: Math.min(99, Math.floor(line.qty)) }));
    }
    catch {
        return [];
    }
}
function readStoredPreferences() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return { brightness: 100, contrast: 100 };
        const parsed = JSON.parse(raw);
        const brightness = typeof parsed.brightness === 'number' ? Math.min(140, Math.max(55, parsed.brightness)) : 100;
        const contrast = typeof parsed.contrast === 'number' ? Math.min(135, Math.max(60, parsed.contrast)) : 100;
        return { brightness, contrast };
    }
    catch {
        return { brightness: 100, contrast: 100 };
    }
}
export const state = {
    route: routeFromHash(window.location.hash),
    loadState: 'loading',
    loadError: null,
    products: [],
    clients: [],
    orders: [],
    history: [],
    dashboard: null,
    reports: null,
    cart: readStoredCart(),
    search: '',
    category: 'Todas',
    inventory: {
        platform: '',
        genre: '',
        status: '',
        page: 1,
        selectedId: null,
        sortKey: 'sku',
        sortDir: 'asc'
    },
    clientsView: {
        tier: '',
        spend: '',
        page: 1,
        selectedId: null
    },
    period: 'month',
    brightness: readStoredPreferences().brightness,
    contrast: readStoredPreferences().contrast,
    powered: true
};
export function persistState() {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
            cart: state.cart,
            brightness: state.brightness,
            contrast: state.contrast
        }));
    }
    catch {
        // El modo privado o un almacenamiento lleno no deben romper la demo.
    }
}
export function getProduct(id) {
    return state.products.find((product) => product.id === id);
}
const STORE_ORDER = [
    'cosmic-odyssey',
    'pixel-heroes-2',
    'dungeon-master',
    'galactic-wars',
    'legend-of-zelda-altp',
    'super-mario-world',
    'chrono-trigger',
    'castlevania-iv',
    'street-fighter-ii',
    'sonic-the-hedgehog-2',
    'final-fantasy-iii',
    'mega-man-x',
    'racing-mania',
    'mystic-woods',
    'galaxy-invaders'
];
export function storeProducts() {
    const rank = (id) => {
        const index = STORE_ORDER.indexOf(id);
        return index === -1 ? STORE_ORDER.length : index;
    };
    return state.products.filter((product) => product.storeVisible).sort((a, b) => rank(a.id) - rank(b.id));
}
export function normalizeText(text) {
    return text
        .toLocaleLowerCase('es-MX')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}
export function filteredStoreProducts() {
    const search = normalizeText(state.search.trim());
    return storeProducts().filter((product) => {
        if (state.category !== 'Todas' && !product.tags.includes(state.category))
            return false;
        if (!search)
            return true;
        return normalizeText(`${product.title} ${product.genre} ${product.tags.join(' ')}`).includes(search);
    });
}
export function categoryCounts() {
    const counts = new Map();
    for (const product of storeProducts()) {
        for (const tag of product.tags) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
    }
    return counts;
}
export function inventoryRows() {
    const filters = state.inventory;
    const rows = state.products.filter((product) => {
        if (filters.platform && product.platform !== filters.platform)
            return false;
        if (filters.genre && product.genre !== filters.genre)
            return false;
        if (filters.status === 'ok' && product.stock < 30)
            return false;
        if (filters.status === 'low' && (product.stock <= 0 || product.stock >= 30))
            return false;
        if (filters.status === 'out' && product.stock > 0)
            return false;
        return true;
    });
    const dir = filters.sortDir === 'asc' ? 1 : -1;
    return rows.sort((a, b) => {
        switch (filters.sortKey) {
            case 'title':
                return a.title.localeCompare(b.title, 'es') * dir;
            case 'platform':
                return a.platform.localeCompare(b.platform, 'es') * dir;
            case 'stock':
                return (a.stock - b.stock) * dir;
            case 'price':
                return (a.price - b.price) * dir;
            case 'sku':
            default:
                return a.sku.localeCompare(b.sku, 'en') * dir;
        }
    });
}
export function clientRows() {
    const filters = state.clientsView;
    return state.clients.filter((client) => {
        if (filters.tier && client.tier !== filters.tier)
            return false;
        if (filters.spend === 'low' && client.totalSpent >= 20000)
            return false;
        if (filters.spend === 'mid' && (client.totalSpent < 20000 || client.totalSpent >= 60000))
            return false;
        if (filters.spend === 'high' && client.totalSpent < 60000)
            return false;
        return true;
    });
}
export function pageCount(total, pageSize = PAGE_SIZE) {
    return Math.max(1, Math.ceil(total / pageSize));
}
export function paginate(items, page, pageSize = PAGE_SIZE) {
    const safePage = Math.min(Math.max(1, page), pageCount(items.length, pageSize));
    return items.slice((safePage - 1) * pageSize, safePage * pageSize);
}
export function cartDetails() {
    return state.cart.flatMap((line) => {
        const product = getProduct(line.productId);
        if (!product)
            return [];
        return [{ product, qty: line.qty, lineTotal: product.price * line.qty }];
    });
}
export function cartCount() {
    return state.cart.reduce((total, line) => total + line.qty, 0);
}
export function cartTotal() {
    return cartDetails().reduce((total, line) => total + line.lineTotal, 0);
}
export function addToCart(productId, qty = 1) {
    const product = getProduct(productId);
    if (!product || product.stock <= 0)
        return;
    const maxQty = Math.min(99, product.stock);
    const increment = Math.max(1, Number.isFinite(qty) ? Math.floor(qty) : 1);
    const index = state.cart.findIndex((line) => line.productId === productId);
    if (index >= 0) {
        const existing = state.cart[index];
        if (existing) {
            state.cart[index] = { productId, qty: Math.min(maxQty, existing.qty + increment) };
        }
    }
    else {
        state.cart = [...state.cart, { productId, qty: Math.min(maxQty, increment) }];
    }
    persistState();
}
export function setCartQty(productId, qty) {
    const product = getProduct(productId);
    if (!product)
        return;
    const maxQty = Math.min(99, product.stock);
    if (maxQty <= 0) {
        removeFromCart(productId);
        return;
    }
    const nextQty = Math.min(maxQty, Math.max(1, Number.isFinite(qty) ? Math.floor(qty) : 1));
    const index = state.cart.findIndex((item) => item.productId === productId);
    if (index < 0)
        return;
    state.cart = state.cart.map((line, lineIndex) => (lineIndex === index ? { productId, qty: nextQty } : line));
    persistState();
}
export function removeFromCart(productId) {
    state.cart = state.cart.filter((line) => line.productId !== productId);
    persistState();
}
export function clearCart() {
    state.cart = [];
    persistState();
}
export function productById(id) {
    return state.products.find((product) => product.id === id);
}
export function setInventoryFilter(key, value) {
    state.inventory[key] = value;
    state.inventory.page = 1;
    state.inventory.selectedId = null;
}
export function setClientsFilter(key, value) {
    state.clientsView[key] = value;
    state.clientsView.page = 1;
    state.clientsView.selectedId = null;
}
export function resetInventoryFilters() {
    state.inventory.platform = '';
    state.inventory.genre = '';
    state.inventory.status = '';
    state.inventory.page = 1;
    state.inventory.selectedId = null;
}
export function resetClientsFilters() {
    state.clientsView.tier = '';
    state.clientsView.spend = '';
    state.clientsView.page = 1;
    state.clientsView.selectedId = null;
}
//# sourceMappingURL=state.js.map