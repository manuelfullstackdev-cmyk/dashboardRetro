import { CLIENTS, DASHBOARD, ORDERS, PRODUCTS, REPORTS } from './data.js';
import type {
  ApiEnvelope,
  Client,
  ClientQuery,
  CreateOrderInput,
  DashboardData,
  HistoryEvent,
  Meta,
  Order,
  Product,
  ProductQuery,
  ReportsData
} from './types.js';

export type Scenario = 'default' | 'empty' | 'error' | 'unauthorized' | 'slow';

export interface ApiConfig {
  readonly useMock: boolean;
  readonly baseUrl: string;
  readonly latency: number;
  readonly scenario: Scenario;
}

declare global {
  interface Window {
    __GQ_CONFIG__?: Partial<ApiConfig>;
  }
}

function readScenario(): Scenario {
  const raw = new URLSearchParams(window.location.search).get('scenario');
  if (raw === 'empty' || raw === 'error' || raw === 'unauthorized' || raw === 'slow') {
    return raw;
  }
  return 'default';
}

const runtimeConfig: ApiConfig = {
  useMock: window.__GQ_CONFIG__?.useMock ?? true,
  baseUrl: window.__GQ_CONFIG__?.baseUrl ?? '/api',
  latency: window.__GQ_CONFIG__?.latency ?? 220,
  scenario: window.__GQ_CONFIG__?.scenario ?? readScenario()
};

export const apiConfig: ApiConfig = runtimeConfig;

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function simulateNetwork(): Promise<void> {
  if (!apiConfig.useMock) return;
  const latency = apiConfig.scenario === 'slow' ? Math.max(1400, apiConfig.latency) : apiConfig.latency;
  await wait(latency);
  if (apiConfig.scenario === 'error') {
    throw new ApiError(500, 'GQ_MOCK_500', 'La base de datos de la tienda no responde.');
  }
  if (apiConfig.scenario === 'unauthorized') {
    throw new ApiError(401, 'GQ_MOCK_401', 'La sesión del operador ha caducado.');
  }
}

function makeMeta(total: number, page: number, pageSize: number): ApiEnvelope<never>['meta'] {
  return {
    total,
    page,
    pageSize,
    generatedAt: new Date().toISOString()
  };
}

function normalize(text: string): string {
  return text
    .toLocaleLowerCase('es-MX')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function paginate<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const safePage = Math.max(1, Math.trunc(page));
  const safeSize = Math.max(1, Math.trunc(pageSize));
  return items.slice((safePage - 1) * safeSize, safePage * safeSize);
}

function filterProducts(query: ProductQuery): Product[] {
  if (apiConfig.scenario === 'empty') return [];
  const search = normalize(query.q ?? '');
  const category = query.category ?? '';
  const platform = query.platform ?? '';

  return PRODUCTS.filter((product) => {
    if (search && !normalize(`${product.title} ${product.genre} ${product.tags.join(' ')}`).includes(search)) {
      return false;
    }
    if (category && !product.tags.includes(category)) return false;
    if (platform && product.platform !== platform) return false;
    if (query.status === 'ok' && product.stock < 30) return false;
    if (query.status === 'low' && (product.stock === 0 || product.stock >= 30)) return false;
    if (query.status === 'out' && product.stock !== 0) return false;
    return true;
  });
}

function filterClients(query: ClientQuery): Client[] {
  if (apiConfig.scenario === 'empty') return [];
  const search = normalize(query.q ?? '');
  const tier = query.tier ?? '';
  const spend = query.spend ?? '';

  return CLIENTS.filter((client) => {
    if (search && !normalize(`${client.name} ${client.email}`).includes(search)) return false;
    if (tier && client.tier !== tier) return false;
    if (spend === 'low' && client.totalSpent >= 20000) return false;
    if (spend === 'mid' && (client.totalSpent < 20000 || client.totalSpent >= 60000)) return false;
    if (spend === 'high' && client.totalSpent < 60000) return false;
    return true;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isMeta(value: unknown): value is Meta {
  if (!isRecord(value)) return false;
  return (
    typeof value.total === 'number' &&
    typeof value.page === 'number' &&
    typeof value.pageSize === 'number' &&
    typeof value.generatedAt === 'string'
  );
}

function isArrayOf<T>(guard: (value: unknown) => value is T): (value: unknown) => value is T[] {
  return (value: unknown): value is T[] => Array.isArray(value) && value.every(guard);
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.price === 'number' &&
    typeof value.stock === 'number' &&
    typeof value.platform === 'string'
  );
}

function isClient(value: unknown): value is Client {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.tier === 'string'
  );
}

function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.amount === 'number' &&
    typeof value.status === 'string'
  );
}

function isHistoryEvent(value: unknown): value is HistoryEvent {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.detail === 'string' &&
    typeof value.occurredAt === 'string' &&
    (value.type === 'inventory' || value.type === 'client')
  );
}

function isDashboardData(value: unknown): value is DashboardData {
  if (!isRecord(value)) return false;
  return (
    Array.isArray(value.salesSummary) &&
    Array.isArray(value.revenueTrend) &&
    Array.isArray(value.recentOrders) &&
    Array.isArray(value.weeklySales) &&
    Array.isArray(value.topGames) &&
    Array.isArray(value.alerts)
  );
}

function isReportsData(value: unknown): value is ReportsData {
  return (
    isRecord(value) &&
    Array.isArray(value.months) &&
    Array.isArray(value.platforms) &&
    Array.isArray(value.files)
  );
}

const isProductList = isArrayOf(isProduct);
const isClientList = isArrayOf(isClient);
const isOrderList = isArrayOf(isOrder);
const isHistoryList = isArrayOf(isHistoryEvent);

async function liveRequest<T>(
  path: string,
  isValidData: (value: unknown) => value is T,
  init?: RequestInit
): Promise<ApiEnvelope<T>> {
  const response = await fetch(`${apiConfig.baseUrl}${path}`, {
    headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
    ...init
  });
  const payload = (await response.json().catch(() => null)) as unknown;
  if (!response.ok) {
    const maybeError = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
    const code = maybeError && typeof maybeError.code === 'string' ? maybeError.code : `HTTP_${response.status}`;
    const message = maybeError && typeof maybeError.message === 'string'
      ? maybeError.message
      : 'No fue posible completar la solicitud.';
    throw new ApiError(response.status, code, message, maybeError?.details);
  }
  if (!isRecord(payload) || !isMeta(payload.meta) || !isValidData(payload.data)) {
    throw new ApiError(
      502,
      'GQ_CONTRACT_INVALID',
      'La respuesta de la API no cumple el contrato esperado.',
      { path }
    );
  }
  return { data: payload.data, meta: payload.meta };
}

export async function listProducts(query: ProductQuery = {}): Promise<ApiEnvelope<Product[]>> {
  await simulateNetwork();
  if (!apiConfig.useMock) {
    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    if (query.category) params.set('category', query.category);
    if (query.platform) params.set('platform', query.platform);
    if (query.status) params.set('status', query.status);
    params.set('page', String(query.page ?? 1));
    params.set('pageSize', String(query.pageSize ?? 100));
    return liveRequest(`/products?${params.toString()}`, isProductList);
  }
  const filtered = filterProducts(query);
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 100;
  return {
    data: paginate(filtered, page, pageSize),
    meta: makeMeta(filtered.length, page, pageSize)
  };
}

export async function listClients(query: ClientQuery = {}): Promise<ApiEnvelope<Client[]>> {
  await simulateNetwork();
  if (!apiConfig.useMock) {
    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    if (query.tier) params.set('tier', query.tier);
    if (query.spend) params.set('spend', query.spend);
    params.set('page', String(query.page ?? 1));
    params.set('pageSize', String(query.pageSize ?? 100));
    return liveRequest(`/clients?${params.toString()}`, isClientList);
  }
  const filtered = filterClients(query);
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 100;
  return {
    data: paginate(filtered, page, pageSize),
    meta: makeMeta(filtered.length, page, pageSize)
  };
}

export async function getOrders(): Promise<ApiEnvelope<Order[]>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest('/orders', isOrderList);
  return {
    data: apiConfig.scenario === 'empty' ? [] : [...ORDERS],
    meta: makeMeta(ORDERS.length, 1, 100)
  };
}

export async function getDashboard(): Promise<ApiEnvelope<DashboardData>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest('/dashboard', isDashboardData);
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

export async function getInventoryHistory(): Promise<ApiEnvelope<HistoryEvent[]>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest('/inventory/history', isHistoryList);
  const empty = apiConfig.scenario === 'empty';
  const events: HistoryEvent[] = empty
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

export async function getReports(): Promise<ApiEnvelope<ReportsData>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest('/reports', isReportsData);
  const empty = apiConfig.scenario === 'empty';
  return {
    data: empty
      ? { ...REPORTS, months: [], platforms: [], files: [], totalRevenue: 0, totalOrders: 0, avgGrowth: 0 }
      : REPORTS,
    meta: makeMeta(1, 1, 1)
  };
}

export async function createOrder(input: CreateOrderInput): Promise<ApiEnvelope<Order>> {
  await simulateNetwork();
  if (!apiConfig.useMock) {
    return liveRequest('/orders', isOrder, {
      method: 'POST',
      body: JSON.stringify(input)
    });
  }
  if (input.lines.length === 0) {
    throw new ApiError(422, 'GQ_CART_EMPTY', 'El carrito está vacío.', {
      field: 'lines'
    });
  }
  for (const line of input.lines) {
    const product = PRODUCTS.find((item) => item.id === line.productId);
    if (!product) {
      throw new ApiError(422, 'GQ_UNKNOWN_PRODUCT', 'El producto ya no está disponible.', {
        field: 'lines',
        productId: line.productId
      });
    }
    if (!Number.isInteger(line.qty) || line.qty < 1) {
      throw new ApiError(422, 'GQ_INVALID_QTY', 'La cantidad del carrito no es válida.', {
        field: 'lines',
        productId: line.productId
      });
    }
    if (line.qty > product.stock) {
      throw new ApiError(422, 'GQ_OUT_OF_STOCK', `Solo quedan ${product.stock} unidades de ${product.title}.`, {
        field: 'lines',
        productId: line.productId,
        available: product.stock
      });
    }
  }
  const amount = input.lines.reduce((sum, line) => {
    const product = PRODUCTS.find((item) => item.id === line.productId);
    return sum + (product ? product.price * line.qty : 0);
  }, 0);
  const order: Order = {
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
