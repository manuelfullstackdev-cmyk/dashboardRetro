import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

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
const OUT = resolve('shots');
mkdirSync(OUT, { recursive: true });

const viewports = [
  { name: 'desktop-fullhd', width: 1920, height: 1080, mobile: false },
  { name: 'desktop-budget', width: 1366, height: 768, mobile: false },
  { name: 'tablet-ipad', width: 768, height: 1024, mobile: true },
  { name: 'mobile-iphone-modern', width: 390, height: 844, mobile: true },
  { name: 'mobile-android-dominant', width: 360, height: 800, mobile: true }
];

const browser = await puppeteer.launch({
  executablePath,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--disable-crash-reporter', '--disable-breakpad', '--hide-scrollbars'],
  defaultViewport: null
});

const stamp = Date.now();
const results = [];

async function newPage(view, route) {
  const page = await browser.newPage();
  await page.setViewport({
    width: view.width,
    height: view.height,
    isMobile: view.mobile,
    hasTouch: view.mobile,
    deviceScaleFactor: 1
  });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument(() => {
    try {
      window.localStorage.clear();
    } catch {
      // Sin almacenamiento disponible.
    }
  });
  await page.goto(`${BASE}?v=${stamp}#/${route}`, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForSelector('.titlebar', { timeout: 10000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((resolveWait) => setTimeout(resolveWait, 250));
  return page;
}

async function shot(view, route, tag = '') {
  const page = await newPage(view, route);
  const metrics = await page.evaluate(() => {
    const rect = (selector) => {
      const node = document.querySelector(selector);
      if (!node) return null;
      const box = node.getBoundingClientRect();
      return { x: Math.round(box.x), y: Math.round(box.y), w: Math.round(box.width), h: Math.round(box.height) };
    };
    return {
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      app: rect('#app'),
      screen: rect('#screen'),
      view: rect('#view'),
      titlebar: rect('.titlebar'),
      nav: rect('.app-nav')
    };
  });
  const filename = `${view.name}-${route}${tag ? `-${tag}` : ''}.png`;
  await page.screenshot({ path: resolve(OUT, filename) });
  results.push({ viewport: view.name, route: route + tag, file: filename, metrics });
  console.log(filename, JSON.stringify(metrics));
  await page.close();
}

for (const view of viewports) {
  await shot(view, 'dashboard');
}

await shot(viewports[2], 'tienda');
await shot(viewports[3], 'tienda');
await shot(viewports[4], 'tienda');
await shot(viewports[3], 'inventario');
await shot(viewports[1], 'tienda');
await shot(viewports[1], 'inventario');
await shot(viewports[1], 'ventas');
await shot(viewports[1], 'clientes');
await shot(viewports[1], 'reportes');
await shot(viewports[0], 'tienda');

// Captura a la resolución nativa de las referencias.
const referenceView = { name: 'desktop-reference', width: 1408, height: 768, mobile: false };
await shot(referenceView, 'dashboard');
await shot(referenceView, 'tienda');

// Interacción: carrito con artículos y modal.
{
  const view = viewports[1];
  const page = await newPage(view, 'tienda');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('[data-action="buy"]'));
    for (const button of buttons.slice(0, 2)) {
      if (button instanceof HTMLElement) button.click();
    }
  });
  await new Promise((resolveWait) => setTimeout(resolveWait, 400));
  await page.screenshot({ path: resolve(OUT, `${view.name}-tienda-carrito.png`) });
  await page.evaluate(() => {
    const button = document.querySelector('[data-action="open-cart"]');
    if (button instanceof HTMLElement) button.click();
  });
  await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  await page.screenshot({ path: resolve(OUT, `${view.name}-carrito-modal.png`) });
  console.log('capturado carrito-modal');
  await page.close();
}

// Interacción móvil: drawer de filtros.
{
  const view = viewports[3];
  const page = await newPage(view, 'inventario');
  await page.screenshot({ path: resolve(OUT, `${view.name}-inventario.png`) });
  await page.evaluate(() => {
    const button = document.querySelector('[data-action="open-filters"]');
    if (button instanceof HTMLElement) button.click();
  });
  await new Promise((resolveWait) => setTimeout(resolveWait, 500));
  await page.screenshot({ path: resolve(OUT, `${view.name}-drawer.png`) });
  console.log('capturado drawer-movil');
  await page.close();
}

await browser.close();

const overflow = results.filter(
  (result) =>
    result.metrics.docScrollWidth > result.metrics.innerWidth + 1 ||
    (result.metrics.app && result.metrics.app.w > result.metrics.screen.w + 1)
);
console.log('\nRESUMEN');
console.log('Capturas:', results.length);
console.log('Viewports con desbordamiento:', overflow.length);
for (const item of overflow) {
  console.log(' -', item.viewport, item.route, item.metrics);
}
