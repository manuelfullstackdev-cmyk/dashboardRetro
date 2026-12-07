import { CLIENTS, DASHBOARD, ORDERS, PRODUCTS, REPORTS } from './data.js';
import { COVER_THEMES, GENRES, LOYALTY_TIERS, PLATFORMS } from './domain.js';
import type {
  AdminKpis,
  Alert,
  ApiEnvelope,
  ChartPoint,
  Client,
  ClientQuery,
  CoverLogo,
  CreateOrderInput,
  DashboardData,
  DashboardKpis,
  HistoryEvent,
  Meta,
  MonthReport,
  Order,
  OrderStatus,
  PieSlice,
  PlatformShare,
  Product,
  ProductQuery,
  ReportFile,
  ReportsData,
  TopGame,
  WeeklySale
} from './types.js';

export type Scenario = 'default' | 'empty' | 'error' | 'unauthorized' | 'slow';

export interface ApiConfig {
  readonly useMock: boolean;
  readonly baseUrl: string;
  readonly latency: number;
  readonly timeout: number;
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
  timeout: window.__GQ_CONFIG__?.timeout ?? 8000,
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

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value);
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function oneOf<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

function isMeta(value: unknown): value is Meta {
  if (!isRecord(value)) return false;
  return (
    isInteger(value.total) &&
    value.total >= 0 &&
    isInteger(value.page) &&
    value.page >= 1 &&
    isInteger(value.pageSize) &&
    value.pageSize >= 1 &&
    isIsoDate(value.generatedAt)
  );
}

function isArrayOf<T>(guard: (value: unknown) => value is T): (value: unknown) => value is T[] {
  return (value: unknown): value is T[] => Array.isArray(value) && value.every(guard);
}

function isStringArray(value: unknown): value is string[] {
  return isArrayOf(isString)(value);
}

const LOGO_ALIGNS = ['left', 'center', 'right', 'bottom'] as const;
const LOGO_TONES = ['gold', 'cream', 'cyan', 'green', 'red'] as const;
const LOGO_SIZES = ['md', 'sm', 'xs'] as const;
const ORDER_STATUSES: readonly OrderStatus[] = ['Pagado', 'Pendiente', 'Reembolsado'];
const ALERT_TONES = ['warning', 'danger'] as const;

function isCoverLogo(value: unknown): value is CoverLogo {
  return (
    isRecord(value) &&
    Array.isArray(value.lines) &&
    value.lines.length >= 1 &&
    value.lines.length <= 3 &&
    value.lines.every((line) => isNonEmptyString(line) && line.length <= 24) &&
    oneOf(LOGO_ALIGNS, value.align) &&
    oneOf(LOGO_TONES, value.tone) &&
    (value.size === undefined || oneOf(LOGO_SIZES, value.size))
  );
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    typeof value.sku === 'string' &&
    /^[0-9]{3,4}$/.test(value.sku) &&
    isNonEmptyString(value.title) &&
    value.title.length <= 64 &&
    isInteger(value.price) &&
    value.price >= 1 &&
    oneOf(PLATFORMS, value.platform) &&
    oneOf(GENRES, value.genre) &&
    isStringArray(value.tags) &&
    isInteger(value.stock) &&
    value.stock >= 0 &&
    oneOf(COVER_THEMES, value.cover) &&
    isCoverLogo(value.logo) &&
    isInteger(value.releaseYear) &&
    value.releaseYear >= 1970 &&
    value.releaseYear <= 2100 &&
    isFiniteNumber(value.rating) &&
    value.rating >= 0 &&
    value.rating <= 5 &&
    isInteger(value.sold) &&
    value.sold >= 0 &&
    typeof value.storeVisible === 'boolean'
  );
}

function isClient(value: unknown): value is Client {
  return (
    isRecord(value) &&
    isInteger(value.id) &&
    value.id > 0 &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.email) &&
    value.email.includes('@') &&
    oneOf(LOYALTY_TIERS, value.tier) &&
    isFiniteNumber(value.totalSpent) &&
    value.totalSpent >= 0 &&
    isIsoDate(value.registeredAt) &&
    isInteger(value.orders) &&
    value.orders >= 0 &&
    isIsoDate(value.lastOrder) &&
    typeof value.active === 'boolean'
  );
}

function isOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.user) &&
    isNonEmptyString(value.productId) &&
    isNonEmptyString(value.productTitle) &&
    isFiniteNumber(value.amount) &&
    value.amount >= 0 &&
    isIsoDate(value.date) &&
    oneOf(ORDER_STATUSES, value.status)
  );
}

function isHistoryEvent(value: unknown): value is HistoryEvent {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    (value.type === 'inventory' || value.type === 'client') &&
    isNonEmptyString(value.title) &&
    isString(value.detail) &&
    isIsoDate(value.occurredAt) &&
    (value.delta === undefined || isFiniteNumber(value.delta)) &&
    (value.entityId === undefined || isString(value.entityId))
  );
}

function isChartPoint(value: unknown): value is ChartPoint {
  return isRecord(value) && isString(value.label) && isFiniteNumber(value.value);
}

function isPieSlice(value: unknown): value is PieSlice {
  return isRecord(value) && isString(value.label) && isFiniteNumber(value.value) && isString(value.color);
}

function isWeeklySale(value: unknown): value is WeeklySale {
  return (
    isRecord(value) &&
    isString(value.label) &&
    isFiniteNumber(value.online) &&
    isFiniteNumber(value.retail) &&
    isFiniteNumber(value.refunds)
  );
}

function isTopGame(value: unknown): value is TopGame {
  return isRecord(value) && isNonEmptyString(value.productId) && isInteger(value.sold) && value.sold >= 0;
}

function isAlert(value: unknown): value is Alert {
  return isRecord(value) && isString(value.label) && isInteger(value.count) && value.count >= 0 && oneOf(ALERT_TONES, value.tone);
}

function isDashboardKpis(value: unknown): value is DashboardKpis {
  return (
    isRecord(value) &&
    isFiniteNumber(value.avgRevenue) &&
    value.avgRevenue >= 0 &&
    isFiniteNumber(value.conversion) &&
    value.conversion >= 0 &&
    value.conversion <= 100 &&
    isInteger(value.activeUsers) &&
    value.activeUsers >= 0
  );
}

function isAdminKpis(value: unknown): value is AdminKpis {
  return (
    isRecord(value) &&
    isInteger(value.salesToday) &&
    value.salesToday >= 0 &&
    isFiniteNumber(value.salesDelta) &&
    isFiniteNumber(value.revenueToday) &&
    value.revenueToday >= 0 &&
    isInteger(value.ordersToday) &&
    value.ordersToday >= 0
  );
}

function isDashboardData(value: unknown): value is DashboardData {
  return (
    isRecord(value) &&
    isArrayOf(isChartPoint)(value.salesSummary) &&
    isFiniteNumber(value.salesTotal) &&
    value.salesTotal >= 0 &&
    isArrayOf(isFiniteNumber)(value.revenueTrend) &&
    isArrayOf(isPieSlice)(value.pie) &&
    isArrayOf(isChartPoint)(value.registrations) &&
    isArrayOf(isOrder)(value.recentOrders) &&
    isDashboardKpis(value.kpis) &&
    isAdminKpis(value.adminKpis) &&
    isArrayOf(isWeeklySale)(value.weeklySales) &&
    isArrayOf(isTopGame)(value.topGames) &&
    isArrayOf(isAlert)(value.alerts)
  );
}

function isMonthReport(value: unknown): value is MonthReport {
  return (
    isRecord(value) &&
    isString(value.month) &&
    isFiniteNumber(value.revenue) &&
    value.revenue >= 0 &&
    isInteger(value.orders) &&
    value.orders >= 0 &&
    isFiniteNumber(value.avgTicket) &&
    value.avgTicket >= 0 &&
    isFiniteNumber(value.growth)
  );
}

function isPlatformShare(value: unknown): value is PlatformShare {
  return (
    isRecord(value) &&
    oneOf(PLATFORMS, value.platform) &&
    isFiniteNumber(value.share) &&
    value.share >= 0 &&
    value.share <= 100 &&
    isFiniteNumber(value.revenue) &&
    value.revenue >= 0
  );
}

function isReportFile(value: unknown): value is ReportFile {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isString(value.period) &&
    isIsoDate(value.generatedAt) &&
    (value.format === 'CSV' || value.format === 'PDF') &&
    isInteger(value.rows) &&
    value.rows >= 0
  );
}

function isReportsData(value: unknown): value is ReportsData {
  return (
    isRecord(value) &&
    isArrayOf(isMonthReport)(value.months) &&
    isArrayOf(isPlatformShare)(value.platforms) &&
    isArrayOf(isReportFile)(value.files) &&
    isFiniteNumber(value.totalRevenue) &&
    value.totalRevenue >= 0 &&
    isInteger(value.totalOrders) &&
    value.totalOrders >= 0 &&
    isFiniteNumber(value.avgGrowth)
  );
}

const isProductList = isArrayOf(isProduct);
const isClientList = isArrayOf(isClient);
const isOrderList = isArrayOf(isOrder);
const isHistoryList = isArrayOf(isHistoryEvent);

function isAbortError(error: unknown): boolean {
  return isRecord(error) && error.name === 'AbortError';
}

async function liveRequest<T>(
  path: string,
  isValidData: (value: unknown) => value is T,
  init?: RequestInit
): Promise<ApiEnvelope<T>> {
  const method = (init?.method ?? 'GET').toUpperCase();
  // Los GET se reintentan una vez; un POST no se repite para no duplicar pedidos.
  const attempts = method === 'GET' ? 2 : 1;
  const timeout = Number.isFinite(apiConfig.timeout) && apiConfig.timeout > 0 ? apiConfig.timeout : 8000;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(`${apiConfig.baseUrl}${path}`, {
        headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
        ...init,
        signal: controller.signal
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
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError) throw error;
      if (attempt < attempts - 1) continue;
      if (isAbortError(error)) {
        throw new ApiError(504, 'GQ_TIMEOUT', `La API no respondió en ${timeout} ms.`, { path, timeoutMs: timeout });
      }
      throw new ApiError(0, 'GQ_NETWORK', 'No fue posible conectar con la API.', { path });
    } finally {
      clearTimeout(timer);
    }
  }
  throw new ApiError(0, 'GQ_NETWORK', 'No fue posible conectar con la API.', { path, cause: String(lastError) });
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
