import { CLIENTS, DASHBOARD, ORDERS, PRODUCTS, REPORTS } from './data.js';
import type {
  ApiEnvelope,
  Client,
  ClientQuery,
  CreateOrderInput,
  DashboardData,
  HistoryEvent,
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

async function liveRequest<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const response = await fetch(`${apiConfig.baseUrl}${path}`, {
    headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
    ...init
  });
  const payload = (await response.json().catch(() => null)) as unknown;
  if (!response.ok) {
    const maybeError = payload as { error?: { code?: string; message?: string; details?: unknown } } | null;
    throw new ApiError(
      response.status,
      maybeError?.error?.code ?? `HTTP_${response.status}`,
      maybeError?.error?.message ?? 'No fue posible completar la solicitud.',
      maybeError?.error?.details
    );
  }
  return payload as ApiEnvelope<T>;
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
    return liveRequest<Product[]>(`/products?${params.toString()}`);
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
    return liveRequest<Client[]>(`/clients?${params.toString()}`);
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
  if (!apiConfig.useMock) return liveRequest<Order[]>('/orders');
  return {
    data: apiConfig.scenario === 'empty' ? [] : [...ORDERS],
    meta: makeMeta(ORDERS.length, 1, 100)
  };
}

export async function getDashboard(): Promise<ApiEnvelope<DashboardData>> {
  await simulateNetwork();
  if (!apiConfig.useMock) return liveRequest<DashboardData>('/dashboard');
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
  if (!apiConfig.useMock) return liveRequest<HistoryEvent[]>('/inventory/history');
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
  if (!apiConfig.useMock) return liveRequest<ReportsData>('/reports');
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
    return liveRequest<Order>('/orders', {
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
