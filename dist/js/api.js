import { CLIENTS, DASHBOARD, ORDERS, PRODUCTS, REPORTS } from './data.js';
function readScenario() {
    const raw = new URLSearchParams(window.location.search).get('scenario');
    if (raw === 'empty' || raw === 'error' || raw === 'unauthorized' || raw === 'slow') {
        return raw;
    }
    return 'default';
}
const runtimeConfig = {
    useMock: window.__GQ_CONFIG__?.useMock ?? true,
    baseUrl: window.__GQ_CONFIG__?.baseUrl ?? '/api',
    latency: window.__GQ_CONFIG__?.latency ?? 220,
    scenario: window.__GQ_CONFIG__?.scenario ?? readScenario()
};
export const apiConfig = runtimeConfig;
export class ApiError extends Error {
    status;
    code;
    details;
    constructor(status, code, message, details) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function simulateNetwork() {
    if (!apiConfig.useMock)
        return;
    const latency = apiConfig.scenario === 'slow' ? Math.max(1400, apiConfig.latency) : apiConfig.latency;
    await wait(latency);
    if (apiConfig.scenario === 'error') {
        throw new ApiError(500, 'GQ_MOCK_500', 'La base de datos de la tienda no responde.');
    }
    if (apiConfig.scenario === 'unauthorized') {
        throw new ApiError(401, 'GQ_MOCK_401', 'La sesión del operador ha caducado.');
    }
}
function makeMeta(total, page, pageSize) {
    return {
        total,
        page,
        pageSize,
        generatedAt: new Date().toISOString()
    };
}
function normalize(text) {
    return text
        .toLocaleLowerCase('es-MX')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}
function paginate(items, page, pageSize) {
    const safePage = Math.max(1, Math.trunc(page));
    const safeSize = Math.max(1, Math.trunc(pageSize));
    return items.slice((safePage - 1) * safeSize, safePage * safeSize);
}
function filterProducts(query) {
    if (apiConfig.scenario === 'empty')
        return [];
    const search = normalize(query.q ?? '');
    const category = query.category ?? '';
    const platform = query.platform ?? '';
    return PRODUCTS.filter((product) => {
        if (search && !normalize(`${product.title} ${product.genre} ${product.tags.join(' ')}`).includes(search)) {
            return false;
        }
        if (category && !product.tags.includes(category))
            return false;
        if (platform && product.platform !== platform)
            return false;
        if (query.status === 'ok' && product.stock < 30)
            return false;
        if (query.status === 'low' && (product.stock === 0 || product.stock >= 30))
            return false;
        if (query.status === 'out' && product.stock !== 0)
            return false;
        return true;
    });
}
function filterClients(query) {
    if (apiConfig.scenario === 'empty')
        return [];
    const search = normalize(query.q ?? '');
    const tier = query.tier ?? '';
    const spend = query.spend ?? '';
    return CLIENTS.filter((client) => {
        if (search && !normalize(`${client.name} ${client.email}`).includes(search))
            return false;
        if (tier && client.tier !== tier)
            return false;
        if (spend === 'low' && client.totalSpent >= 20000)
            return false;
        if (spend === 'mid' && (client.totalSpent < 20000 || client.totalSpent >= 60000))
            return false;
        if (spend === 'high' && client.totalSpent < 60000)
            return false;
        return true;
    });
}
async function liveRequest(path, init) {
    const response = await fetch(`${apiConfig.baseUrl}${path}`, {
        headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
        ...init
    });
    const payload = (await response.json().catch(() => null));
    if (!response.ok) {
        const maybeError = payload;
        throw new ApiError(response.status, maybeError?.error?.code ?? `HTTP_${response.status}`, maybeError?.error?.message ?? 'No fue posible completar la solicitud.', maybeError?.error?.details);
    }
    return payload;
}
export async function listProducts(query = {}) {
    await simulateNetwork();
    if (!apiConfig.useMock) {
        const params = new URLSearchParams();
        if (query.q)
            params.set('q', query.q);
        if (query.category)
            params.set('category', query.category);
        if (query.platform)
            params.set('platform', query.platform);
        if (query.status)
            params.set('status', query.status);
        params.set('page', String(query.page ?? 1));
        params.set('pageSize', String(query.pageSize ?? 100));
        return liveRequest(`/products?${params.toString()}`);
    }
    const filtered = filterProducts(query);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 100;
    return {
        data: paginate(filtered, page, pageSize),
        meta: makeMeta(filtered.length, page, pageSize)
    };
}
export async function listClients(query = {}) {
    await simulateNetwork();
    if (!apiConfig.useMock) {
        const params = new URLSearchParams();
        if (query.q)
            params.set('q', query.q);
        if (query.tier)
            params.set('tier', query.tier);
        if (query.spend)
            params.set('spend', query.spend);
        params.set('page', String(query.page ?? 1));
        params.set('pageSize', String(query.pageSize ?? 100));
        return liveRequest(`/clients?${params.toString()}`);
    }
    const filtered = filterClients(query);
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 100;
    return {
        data: paginate(filtered, page, pageSize),
        meta: makeMeta(filtered.length, page, pageSize)
    };
}
export async function getOrders() {
    await simulateNetwork();
    if (!apiConfig.useMock)
        return liveRequest('/orders');
    return {
        data: apiConfig.scenario === 'empty' ? [] : [...ORDERS],
        meta: makeMeta(ORDERS.length, 1, 100)
    };
}
export async function getDashboard() {
    await simulateNetwork();
    if (!apiConfig.useMock)
        return liveRequest('/dashboard');
    const empty = apiConfig.scenario === 'empty';
    return {
        data: empty
            ? {
                ...DASHBOARD,
                salesSummary: [],
                salesTotal: 0,
                revenueTrend: [],
                pie: [],
                registrations: [],
                recentOrders: [],
                weeklySales: [],
                topGames: [],
                alerts: []
            }
            : DASHBOARD,
        meta: makeMeta(1, 1, 1)
    };
}
export async function getInventoryHistory() {
    await simulateNetwork();
    if (!apiConfig.useMock)
        return liveRequest('/inventory/history');
    const empty = apiConfig.scenario === 'empty';
    const events = empty
        ? []
        : PRODUCTS.slice(0, 6).map((product, index) => ({
            id: `hist-${product.sku}`,
            type: 'inventory',
            title: product.title,
            detail: product.stock === 0 ? 'Agotado' : `${product.stock} unidades en stock`,
            occurredAt: new Date(Date.now() - index * 86_400_000).toISOString(),
            delta: product.stock === 0 ? -1 : 1,
            entityId: product.id
        }));
    return {
        data: events,
        meta: makeMeta(events.length, 1, 100)
    };
}
export async function getReports() {
    await simulateNetwork();
    if (!apiConfig.useMock)
        return liveRequest('/reports');
    const empty = apiConfig.scenario === 'empty';
    return {
        data: empty
            ? { ...REPORTS, months: [], platforms: [], files: [], totalRevenue: 0, totalOrders: 0, avgGrowth: 0 }
            : REPORTS,
        meta: makeMeta(1, 1, 1)
    };
}
export async function createOrder(input) {
    await simulateNetwork();
    if (!apiConfig.useMock) {
        return liveRequest('/orders', {
            method: 'POST',
            body: JSON.stringify(input)
        });
    }
    if (input.lines.length === 0) {
        throw new ApiError(422, 'GQ_CART_EMPTY', 'El carrito está vacío.', {
            field: 'lines'
        });
    }
    const amount = input.lines.reduce((sum, line) => {
        const product = PRODUCTS.find((item) => item.id === line.productId);
        return sum + (product ? product.price * line.qty : 0);
    }, 0);
    const order = {
        id: `GQ-${Date.now().toString().slice(-6)}`,
        user: input.customer,
        productId: input.lines[0]?.productId ?? 'unknown',
        productTitle: `${input.lines.length} artículo${input.lines.length === 1 ? '' : 's'}`,
        amount,
        date: new Date().toISOString().slice(0, 10),
        status: 'Pagado'
    };
    return {
        data: order,
        meta: makeMeta(1, 1, 1)
    };
}
//# sourceMappingURL=api.js.map