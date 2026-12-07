import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium'
].filter(Boolean);
const executablePath = CANDIDATES.find((candidate) => existsSync(candidate));
if (!executablePath) {
  console.error('No se encontró Chrome/Edge. Define CHROME_PATH.');
  process.exit(1);
}

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173/';
try {
  const response = await fetch(BASE);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
} catch {
  console.error(`No hay servidor en ${BASE}. Ejecuta "npm run dev" en otra terminal.`);
  process.exit(1);
}

const browser = await puppeteer.launch({
  executablePath,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-crash-reporter', '--disable-breakpad', '--hide-scrollbars']
});

const passes = [];
const failures = [];
const consoleErrors = [];

function ok(condition, message) {
  if (condition) passes.push(message);
  else failures.push(message);
}

function equal(actual, expected, message) {
  if (actual === expected) passes.push(message);
  else failures.push(`${message} (esperado ${JSON.stringify(expected)}, recibido ${JSON.stringify(actual)})`);
}

async function open(route, viewport, mobile = false) {
  const page = await browser.newPage();
  await page.setViewport({
    width: viewport[0],
    height: viewport[1],
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1
  });
  await page.evaluateOnNewDocument(() => {
    try {
      window.localStorage.clear();
    } catch {
      // sin almacenamiento
    }
  });
  page.on('pageerror', (error) => consoleErrors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto(`${BASE}?qa=${Date.now()}#/${route}`, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForSelector('.titlebar', { timeout: 10000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((resolve) => setTimeout(resolve, 250));
  return page;
}

async function noOverflow(page, label) {
  const metrics = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    width: window.innerWidth,
    app: document.querySelector('#app')?.getBoundingClientRect().width ?? 0,
    screen: document.querySelector('#screen')?.getBoundingClientRect().width ?? 0
  }));
  ok(metrics.doc <= metrics.width + 1, `${label}: sin scroll horizontal (${metrics.doc}px / ${metrics.width}px)`);
  ok(metrics.body <= metrics.width + 1, `${label}: body dentro del viewport`);
  ok(metrics.app <= metrics.screen + 1, `${label}: app dentro de la pantalla CRT`);
}

// 1. Rutas y viewports
const viewports = [
  { label: '1920x1080', size: [1920, 1080], mobile: false, routes: ['dashboard', 'tienda'] },
  { label: '1366x768', size: [1366, 768], mobile: false, routes: ['dashboard', 'tienda', 'inventario', 'ventas', 'clientes', 'reportes'] },
  { label: '768x1024', size: [768, 1024], mobile: true, routes: ['dashboard', 'tienda'] },
  { label: '390x844', size: [390, 844], mobile: true, routes: ['dashboard', 'tienda', 'inventario'] },
  { label: '360x800', size: [360, 800], mobile: true, routes: ['dashboard', 'tienda'] }
];

for (const viewport of viewports) {
  for (const route of viewport.routes) {
    const page = await open(route, viewport.size, viewport.mobile);
    await noOverflow(page, `${viewport.label}/${route}`);
    const basics = await page.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      titlebar: Boolean(document.querySelector('.titlebar')),
      view: Boolean(document.querySelector('#view')),
      emptyButtons: Array.from(document.querySelectorAll('button')).filter((button) => {
        const text = (button.textContent ?? '').trim();
        return text.length === 0 && !button.getAttribute('aria-label') && !button.getAttribute('title');
      }).length,
      duplicateIds: (() => {
        const ids = Array.from(document.querySelectorAll('[id]')).map((node) => node.id);
        return ids.length - new Set(ids).size;
      })()
    }));
    ok(basics.h1 > 0, `${viewport.label}/${route}: contiene h1`);
    ok(basics.titlebar, `${viewport.label}/${route}: contiene titlebar`);
    ok(basics.view, `${viewport.label}/${route}: contiene #view`);
    ok(basics.emptyButtons === 0, `${viewport.label}/${route}: botones con nombre accesible`);
    equal(basics.duplicateIds, 0, `${viewport.label}/${route}: sin IDs duplicados`);
    await page.close();
  }
}

// 2. Escritorio: búsqueda, carrito, filtros, alta de producto y apagado
{
  const page = await open('tienda', [1366, 768]);
  const cards = await page.$$('.game-card');
  equal(cards.length, 12, 'Tienda: 12 tarjetas visibles');

  await page.type('#storeSearch', 'Chrono');
  await new Promise((resolve) => setTimeout(resolve, 250));
  equal(await page.$$eval('.game-card', (nodes) => nodes.length), 1, 'Búsqueda: filtra a 1 resultado');
  ok((await page.$eval('.game-card__title', (node) => node.textContent ?? '')).includes('Chrono'), 'Búsqueda: resultado correcto');

  await page.click('[data-action="clear-search"]');
  await new Promise((resolve) => setTimeout(resolve, 200));
  equal(await page.$$eval('.game-card', (nodes) => nodes.length), 12, 'Búsqueda: limpiar restaura el catálogo');

  await page.click('[data-action="buy"]');
  await new Promise((resolve) => setTimeout(resolve, 250));
  ok((await page.$eval('.dock-cart__meta', (node) => node.textContent ?? '')).includes('1 artículo'), 'Carrito: añadir actualiza el contador');

  await page.click('.dock-cart');
  await new Promise((resolve) => setTimeout(resolve, 450));
  ok(await page.$eval('#appModal', (modal) => modal.classList.contains('show')), 'Carrito: el modal se abre');
  ok((await page.$eval('#appModalTitle', (node) => node.textContent ?? '')).includes('CARRITO'), 'Carrito: título correcto');
  await page.click('#appModal .btn-close-retro');
  await new Promise((resolve) => setTimeout(resolve, 400));
  await page.close();
}

{
  const page = await open('inventario', [1366, 768]);
  await page.select('select[data-filter="inventory-status"]', 'out');
  await new Promise((resolve) => setTimeout(resolve, 250));
  const tableText = await page.$eval('.retro-table tbody', (node) => node.textContent ?? '');
  ok(tableText.includes('Racing Mania'), 'Inventario: filtro agotado muestra Racing Mania');
  ok(!tableText.includes('Cosmic Odyssey'), 'Inventario: filtro agotado excluye En Stock');

  await page.click('[data-action="reset-inventory"]');
  await new Promise((resolve) => setTimeout(resolve, 250));
  await page.click('[data-action="add-product"]');
  await new Promise((resolve) => setTimeout(resolve, 400));
  await page.type('#productTitle', 'Test Quest');
  await page.$eval('#productSku', (input) => {
    input.value = '';
  });
  await page.type('#productSku', '099');
  await page.$eval('#productPrice', (input) => {
    input.value = '';
  });
  await page.type('#productPrice', '19.99');
  await page.$eval('#productStock', (input) => {
    input.value = '';
  });
  await page.type('#productStock', '5');
  await page.click('button[form="productForm"]');
  await page.waitForFunction(() => !document.querySelector('#appModal')?.classList.contains('show'), { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector('.modal-backdrop'), { timeout: 10000 });
  const toast = await page.$eval('#toastHost', (node) => node.textContent ?? '');
  ok(toast.includes('Producto añadido'), 'Producto: toast de confirmación');
  ok((await page.$eval('.management__meta', (node) => node.textContent ?? '')).includes('16 productos'), 'Producto: contador de inventario sube a 16');

  await page.click('.titlebar [data-action="power"]');
  await new Promise((resolve) => setTimeout(resolve, 200));
  ok(await page.$eval('#monitor', (node) => node.classList.contains('monitor--off')), 'CRT: el botón de apagado funciona');
  await page.click('#standby');
  await new Promise((resolve) => setTimeout(resolve, 200));
  ok(!(await page.$eval('#monitor', (node) => node.classList.contains('monitor--off'))), 'CRT: el standby vuelve a encender');
  await page.close();
}

// 3. Tablet y móvil: breakpoint, drawer y navegación compacta
{
  const page = await open('tienda', [768, 1024], true);
  const columns = await page.$eval('.store-grid', (node) => getComputedStyle(node).gridTemplateColumns.split(' ').length);
  equal(columns, 3, 'Tablet: la tienda usa 3 columnas');
  await page.close();
}

{
  const page = await open('dashboard', [390, 844], true);
  const navFits = await page.$eval('.app-nav', (node) => node.scrollWidth <= node.clientWidth + 1);
  ok(navFits, 'Móvil: los 5 tabs caben sin recorte');
  const title = await page.$eval('.titlebar__brand', (node) => node.textContent ?? '');
  ok(title.includes('GAME QUEST'), 'Móvil: la marca compacta está presente');
  await page.click('[data-action="open-filters"]');
  await new Promise((resolve) => setTimeout(resolve, 500));
  ok(await page.$eval('#filtersDrawer', (node) => node.classList.contains('show')), 'Móvil: el drawer de filtros se abre');
  await page.click('#filtersDrawer .btn-close-retro');
  await new Promise((resolve) => setTimeout(resolve, 450));
  ok(!(await page.$eval('#filtersDrawer', (node) => node.classList.contains('show'))), 'Móvil: el drawer se cierra');
  await page.close();
}

await browser.close();

console.log(`\nQA · ${passes.length} comprobaciones OK, ${failures.length} fallos`);
if (consoleErrors.length > 0) {
  console.log(`Errores de consola (${consoleErrors.length}):`);
  for (const error of consoleErrors.slice(0, 10)) console.log(` - ${error}`);
}
if (failures.length > 0) {
  console.error('Fallos:');
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
if (consoleErrors.length > 0) {
  process.exit(1);
}
