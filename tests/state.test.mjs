import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.window = {
  location: { hash: '#/dashboard', search: '' },
  localStorage: {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key)
  }
};

const { PRODUCTS } = await import('../dist/js/data.js');
const {
  addToCart,
  cartCount,
  filteredStoreProducts,
  pageCount,
  paginate,
  setCartQty,
  state
} = await import('../dist/js/state.js');

function reset() {
  storage.clear();
  state.products = PRODUCTS;
  state.cart = [];
  state.search = '';
  state.category = 'Todas';
  state.inventory.platform = '';
  state.inventory.genre = '';
  state.inventory.status = '';
  state.inventory.page = 1;
  state.inventory.selectedId = null;
  state.inventory.sortKey = 'sku';
  state.inventory.sortDir = 'asc';
  state.clientsView.tier = '';
  state.clientsView.spend = '';
  state.clientsView.page = 1;
  state.clientsView.selectedId = null;
}

test('el buscador normaliza acentos y filtra la tienda', () => {
  reset();
  state.search = 'chrono';
  assert.deepEqual(filteredStoreProducts().map((product) => product.id), ['chrono-trigger']);
  state.search = 'ACCION';
  assert.ok(filteredStoreProducts().length > 0);
});

test('el filtro de categoría usa los tags del catálogo', () => {
  reset();
  state.category = 'RPG';
  const ids = filteredStoreProducts().map((product) => product.id);
  assert.ok(ids.includes('dungeon-master'));
  assert.ok(ids.every((id) => PRODUCTS.find((product) => product.id === id)?.tags.includes('RPG')));
});

test('la paginación recorta y limita la página', () => {
  reset();
  assert.equal(pageCount(13, 6), 3);
  assert.equal(paginate([1, 2, 3, 4, 5, 6, 7], 2, 6).length, 1);
  assert.deepEqual(paginate([1, 2, 3], 99, 2), [3]);
});

test('el carrito nunca supera el stock disponible', () => {
  reset();
  const product = { ...PRODUCTS[0], id: 'stock-limit', stock: 2 };
  state.products = [product];

  addToCart('stock-limit', 5);
  assert.equal(state.cart[0]?.qty, 2);
  assert.equal(cartCount(), 2);

  addToCart('stock-limit', 5);
  assert.equal(state.cart[0]?.qty, 2);

  setCartQty('stock-limit', 99);
  assert.equal(state.cart[0]?.qty, 2);

  setCartQty('stock-limit', 0);
  assert.equal(state.cart[0]?.qty, 1);
});

test('no se añaden productos agotados y el carrito se persiste', () => {
  reset();
  const product = { ...PRODUCTS[0], id: 'sold-out', stock: 0 };
  state.products = [product];

  addToCart('sold-out');
  assert.equal(state.cart.length, 0);

  state.products = [PRODUCTS[0]];
  addToCart(PRODUCTS[0].id);
  const stored = JSON.parse(storage.get('gq-store-state-v1'));
  assert.equal(stored.cart[0].productId, PRODUCTS[0].id);
  assert.equal(stored.cart[0].qty, 1);
});
