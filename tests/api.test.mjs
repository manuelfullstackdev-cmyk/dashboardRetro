import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = {
  location: { hash: '#/dashboard', search: '' },
  localStorage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
  }
};

const { ApiError, apiConfig, createOrder, getDashboard, listProducts } = await import('../dist/js/api.js');
const originalFetch = globalThis.fetch;

function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json' }
  });
}

function live() {
  apiConfig.useMock = false;
  apiConfig.baseUrl = 'https://api.test';
  apiConfig.latency = 0;
  apiConfig.timeout = 8000;
}

function validProduct(overrides = {}) {
  return {
    id: 'p1',
    sku: '001',
    title: 'Juego',
    price: 100,
    platform: 'PC',
    genre: 'Acción',
    tags: ['Acción'],
    stock: 2,
    cover: 'space',
    logo: { lines: ['JUEGO'], align: 'center', tone: 'gold', size: 'sm' },
    releaseYear: 2025,
    rating: 4.5,
    sold: 3,
    storeVisible: true,
    ...overrides
  };
}

function validOrder(overrides = {}) {
  return {
    id: 'GQ-1',
    user: 'Demo',
    productId: 'p1',
    productTitle: '1 artículo',
    amount: 100,
    date: '2026-01-01',
    status: 'Pagado',
    ...overrides
  };
}

function validDashboard(overrides = {}) {
  return {
    salesSummary: [{ label: 'Sem 1', value: 100 }],
    salesTotal: 100,
    revenueTrend: [10, 20],
    pie: [{ label: 'Acción', value: 100, color: '#fff' }],
    registrations: [{ label: 'Lun', value: 2 }],
    recentOrders: [validOrder()],
    kpis: { avgRevenue: 100, conversion: 3.5, activeUsers: 8 },
    adminKpis: { salesToday: 1, salesDelta: 0.2, revenueToday: 100, ordersToday: 1 },
    weeklySales: [{ label: 'S1', online: 1, retail: 2, refunds: 0 }],
    topGames: [{ productId: 'p1', sold: 3 }],
    alerts: [{ label: 'Stock bajo', count: 1, tone: 'warning' }],
    ...overrides
  };
}

function envelope(data) {
  return {
    data,
    meta: { total: Array.isArray(data) ? data.length : 1, page: 1, pageSize: 100, generatedAt: '2026-01-01T00:00:00.000Z' }
  };
}

test.after(() => {
  globalThis.fetch = originalFetch;
});

test('el modo live acepta un sobre válido', async () => {
  live();
  globalThis.fetch = async () => response(envelope([validProduct()]));

  const result = await listProducts();
  assert.equal(result.data[0]?.id, 'p1');
  assert.equal(result.meta.total, 1);
});

test('el modo live rechaza un producto incompleto', async () => {
  live();
  globalThis.fetch = async () => response(envelope([validProduct({ tags: undefined, logo: undefined })]));

  await assert.rejects(
    listProducts(),
    (error) => error instanceof ApiError && error.status === 502 && error.code === 'GQ_CONTRACT_INVALID'
  );
});

test('el modo live rechaza un dashboard sin kpis anidados', async () => {
  live();
  globalThis.fetch = async () => response(envelope(validDashboard({ kpis: undefined })));

  await assert.rejects(
    getDashboard(),
    (error) => error instanceof ApiError && error.status === 502 && error.code === 'GQ_CONTRACT_INVALID'
  );
});

test('el modo live acepta un dashboard completo', async () => {
  live();
  globalThis.fetch = async () => response(envelope(validDashboard()));

  const result = await getDashboard();
  assert.equal(result.data.kpis.activeUsers, 8);
  assert.equal(result.data.alerts[0]?.tone, 'warning');
});

test('el modo live aplica timeout con GQ_TIMEOUT y reintenta el GET', async () => {
  live();
  let calls = 0;
  globalThis.fetch = (_url, init) => {
    calls += 1;
    return new Promise((_resolve, reject) => {
      init?.signal?.addEventListener(
        'abort',
        () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        },
        { once: true }
      );
    });
  };
  apiConfig.timeout = 25;

  await assert.rejects(
    listProducts(),
    (error) => error instanceof ApiError && error.status === 504 && error.code === 'GQ_TIMEOUT'
  );
  assert.equal(calls, 2, 'un GET agotado se reintenta una vez');
  apiConfig.timeout = 8000;
});

test('el modo live rechaza un sobre sin meta', async () => {
  live();
  globalThis.fetch = async () => response({ data: [] });

  await assert.rejects(
    listProducts(),
    (error) => error instanceof ApiError && error.status === 502 && error.code === 'GQ_CONTRACT_INVALID'
  );
});

test('el modo live conserva el esquema de error de la API', async () => {
  live();
  globalThis.fetch = async () =>
    response({ error: { code: 'GQ_EXPIRED', message: 'Sesión caducada', details: { field: 'token' } } }, 401);

  await assert.rejects(
    listProducts(),
    (error) =>
      error instanceof ApiError &&
      error.status === 401 &&
      error.code === 'GQ_EXPIRED' &&
      error.message === 'Sesión caducada'
  );
});

test('el checkout mock rechaza cantidades por encima del stock', async () => {
  apiConfig.useMock = true;
  apiConfig.scenario = 'default';
  apiConfig.latency = 0;

  await assert.rejects(
    createOrder({ lines: [{ productId: 'cosmic-odyssey', qty: 999 }], customer: 'Demo' }),
    (error) => error instanceof ApiError && error.status === 422 && error.code === 'GQ_OUT_OF_STOCK'
  );
});

test('el checkout mock calcula el importe con precios del catálogo', async () => {
  apiConfig.useMock = true;
  apiConfig.scenario = 'default';
  apiConfig.latency = 0;

  const result = await createOrder({
    lines: [{ productId: 'cosmic-odyssey', qty: 1 }],
    customer: 'Demo'
  });
  assert.equal(result.data.amount, 5999);
  assert.equal(result.data.status, 'Pagado');
});
