/**
 * Contrato de dominio de Game Quest Store.
 * Estos tipos son la única fuente de verdad para la UI, la capa API y los mocks.
 */

export type RouteId = 'store' | 'dashboard' | 'inventory' | 'sales' | 'clients' | 'reports';

export type Platform = 'Switch' | 'PC' | 'PS5' | 'Xbox' | 'SNES' | 'Genesis' | 'Arcade';

export type Genre = 'Acción' | 'RPG' | 'Aventura' | 'Clásicos' | 'Indie';

export type LoyaltyTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';

export type OrderStatus = 'Pagado' | 'Pendiente' | 'Reembolsado';

export type CoverTheme =
  | 'space'
  | 'knight'
  | 'dungeon'
  | 'shooter'
  | 'adventure'
  | 'platform'
  | 'clock'
  | 'castle'
  | 'fighter'
  | 'speed'
  | 'crystal'
  | 'robot'
  | 'forest'
  | 'racing';

export type LogoAlign = 'left' | 'center' | 'right' | 'bottom';
export type LogoTone = 'gold' | 'cream' | 'cyan' | 'green' | 'red';
export type LogoSize = 'md' | 'sm' | 'xs';

export interface CoverLogo {
  readonly lines: readonly string[];
  readonly align: LogoAlign;
  readonly tone: LogoTone;
  readonly size?: LogoSize;
}

export interface Product {
  readonly id: string;
  readonly sku: string;
  readonly title: string;
  readonly price: number;
  readonly platform: Platform;
  readonly genre: Genre;
  readonly tags: readonly string[];
  readonly stock: number;
  readonly cover: CoverTheme;
  readonly logo: CoverLogo;
  readonly releaseYear: number;
  readonly rating: number;
  readonly sold: number;
  readonly storeVisible: boolean;
}

export interface Client {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly tier: LoyaltyTier;
  readonly totalSpent: number;
  readonly registeredAt: string;
  readonly orders: number;
  readonly lastOrder: string;
  readonly active: boolean;
}

export interface Order {
  readonly id: string;
  readonly user: string;
  readonly productId: string;
  readonly productTitle: string;
  readonly amount: number;
  readonly date: string;
  readonly status: OrderStatus;
}

export interface Alert {
  readonly label: string;
  readonly count: number;
  readonly tone: 'warning' | 'danger';
}

export interface TopGame {
  readonly productId: string;
  readonly sold: number;
}

export interface ChartPoint {
  readonly label: string;
  readonly value: number;
}

export interface PieSlice {
  readonly label: string;
  readonly value: number;
  readonly color: string;
}

export interface WeeklySale {
  readonly label: string;
  readonly online: number;
  readonly retail: number;
  readonly refunds: number;
}

export interface DashboardKpis {
  readonly avgRevenue: number;
  readonly conversion: number;
  readonly activeUsers: number;
}

export interface AdminKpis {
  readonly salesToday: number;
  readonly salesDelta: number;
  readonly revenueToday: number;
  readonly ordersToday: number;
}

export interface DashboardData {
  readonly salesSummary: readonly ChartPoint[];
  readonly salesTotal: number;
  readonly revenueTrend: readonly number[];
  readonly pie: readonly PieSlice[];
  readonly registrations: readonly ChartPoint[];
  readonly recentOrders: readonly Order[];
  readonly kpis: DashboardKpis;
  readonly adminKpis: AdminKpis;
  readonly weeklySales: readonly WeeklySale[];
  readonly topGames: readonly TopGame[];
  readonly alerts: readonly Alert[];
}

export interface MonthReport {
  readonly month: string;
  readonly revenue: number;
  readonly orders: number;
  readonly avgTicket: number;
  readonly growth: number;
}

export interface PlatformShare {
  readonly platform: Platform;
  readonly share: number;
  readonly revenue: number;
}

export interface ReportFile {
  readonly id: string;
  readonly name: string;
  readonly period: string;
  readonly generatedAt: string;
  readonly format: 'CSV' | 'PDF';
  readonly rows: number;
}

export interface ReportsData {
  readonly months: readonly MonthReport[];
  readonly platforms: readonly PlatformShare[];
  readonly files: readonly ReportFile[];
  readonly totalRevenue: number;
  readonly totalOrders: number;
  readonly avgGrowth: number;
}

export type HistoryEventType = 'inventory' | 'client';

export interface HistoryEvent {
  readonly id: string;
  readonly type: HistoryEventType;
  readonly title: string;
  readonly detail: string;
  readonly occurredAt: string;
  readonly delta?: number;
  readonly entityId?: string;
}

export interface CartLine {
  readonly productId: string;
  readonly qty: number;
}

export interface Meta {
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly generatedAt: string;
}

export interface ApiEnvelope<T> {
  readonly data: T;
  readonly meta: Meta;
}

export interface ApiErrorBody {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: Record<string, unknown>;
  };
}

export type ProductList = ApiEnvelope<readonly Product[]>;
export type ClientList = ApiEnvelope<readonly Client[]>;
export type OrderList = ApiEnvelope<readonly Order[]>;
export type OrderResponse = ApiEnvelope<Order>;
export type DashboardResponse = ApiEnvelope<DashboardData>;
export type ReportsResponse = ApiEnvelope<ReportsData>;
export type HistoryList = ApiEnvelope<readonly HistoryEvent[]>;

export interface ProductQuery {
  readonly q?: string;
  readonly category?: string;
  readonly platform?: string;
  readonly status?: 'ok' | 'low' | 'out';
  readonly page?: number;
  readonly pageSize?: number;
}

export interface ClientQuery {
  readonly q?: string;
  readonly tier?: string;
  readonly spend?: string;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface CreateOrderInput {
  readonly lines: readonly CartLine[];
  readonly customer: string;
}

export type LoadState = 'loading' | 'ready' | 'error' | 'empty';
