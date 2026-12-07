import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIENTS, DASHBOARD, ORDERS, PRODUCTS, REPORTS } from '../dist/js/data.js';
import { CATEGORIES, GENRES, LOYALTY_TIERS, PLATFORMS } from '../dist/js/domain.js';

test('el catálogo demo tiene 15 productos y 12 visibles en tienda', () => {
  assert.equal(PRODUCTS.length, 15);
  assert.equal(PRODUCTS.filter((product) => product.storeVisible).length, 12);
});

test('ids y SKUs de producto son únicos', () => {
  const ids = new Set(PRODUCTS.map((product) => product.id));
  const skus = new Set(PRODUCTS.map((product) => product.sku));
  assert.equal(ids.size, PRODUCTS.length);
  assert.equal(skus.size, PRODUCTS.length);
});

test('los productos respetan los enums de dominio y precios válidos', () => {
  for (const product of PRODUCTS) {
    assert.ok(PLATFORMS.includes(product.platform), `${product.id} plataforma`);
    assert.ok(GENRES.includes(product.genre), `${product.id} género`);
    assert.ok(Number.isInteger(product.price) && product.price > 0, `${product.id} precio`);
    assert.ok(Number.isInteger(product.stock) && product.stock >= 0, `${product.id} stock`);
    for (const tag of product.tags) {
      assert.ok(CATEGORIES.includes(tag), `${product.id} tag ${tag}`);
    }
  }
});

test('clientes y pedidos mantienen integridad referencial', () => {
  assert.equal(CLIENTS.length, 10);
  assert.equal(ORDERS.length, 7);
  for (const client of CLIENTS) {
    assert.ok(LOYALTY_TIERS.includes(client.tier));
    assert.match(client.email, /^[^@\s]+@[^@\s]+\.[a-z]+$/i);
  }
  const productIds = new Set(PRODUCTS.map((product) => product.id));
  for (const order of ORDERS) {
    assert.ok(productIds.has(order.productId), `pedido ${order.id} referencia ${order.productId}`);
    assert.ok(order.amount > 0);
  }
});

test('el dashboard es coherente con el catálogo y los pedidos', () => {
  const productIds = new Set(PRODUCTS.map((product) => product.id));
  for (const top of DASHBOARD.topGames) {
    assert.ok(productIds.has(top.productId), `top game ${top.productId}`);
  }
  const summaryTotal = DASHBOARD.salesSummary.reduce((sum, item) => sum + item.value, 0);
  assert.equal(summaryTotal, DASHBOARD.salesTotal);
  const pieTotal = DASHBOARD.pie.reduce((sum, slice) => sum + slice.value, 0);
  assert.equal(pieTotal, 100);
  assert.equal(DASHBOARD.recentOrders.length, 4);
  assert.equal(DASHBOARD.weeklySales.length, 8);
});

test('los reportes demo tienen meses, plataformas y archivos completos', () => {
  assert.equal(REPORTS.months.length, 6);
  assert.equal(REPORTS.files.length, 4);
  const share = REPORTS.platforms.reduce((sum, platform) => sum + platform.share, 0);
  assert.equal(share, 100);
  assert.ok(REPORTS.totalRevenue > 0);
  assert.ok(REPORTS.totalOrders > 0);
});
