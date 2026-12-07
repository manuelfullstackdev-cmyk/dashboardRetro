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

const { ApiError, apiConfig, createOrder, listProducts } = await import('../dist/js/api.js');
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
}

test.after(() => {
  globalThis.fetch = originalFetch;
});

test('el modo live acepta un sobre válido', async () => {
  live();
  globalThis.fetch = async () =>
    response({
      data: [{ id: 'p1', title: 'Juego', price: 100, stock: 2, platform: 'PC' }],
      meta: { total: 1, page: 1, pageSize: 100, generatedAt: '2026-01-01T00:00:00.000Z' }
    });

  const result = await listProducts();
  assert.equal(result.data[0]?.id, 'p1');
  assert.equal(result.meta.total, 1);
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
