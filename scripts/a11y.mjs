/**
 * Auditoría de accesibilidad con axe-core sobre la app servida en BASE_URL.
 * Cubre las seis rutas de escritorio, móvil/tablet, carrito vacío/lleno y los
 * estados de error y vacío. Además comprueba el skip link, el foco de #view,
 * el plural del carrito y la ausencia de mojibake visible.
 */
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

const failures = [];
const summary = [];
let checks = 0;

function fail(message) {
  failures.push(message);
}

function record(label, violations) {
  checks += 1;
  if (violations.length === 0) {
    summary.push(`${label}: OK`);
    return;
  }
  summary.push(`${label}: ${violations.length} violación(es)`);
  for (const violation of violations) {
    for (const node of violation.nodes.slice(0, 3)) {
      const target = Array.isArray(node.target) ? node.target.join(' ') : String(node.target);
      fail(`${label}: [${violation.impact}] ${violation.id} · ${target} · ${violation.help}`);
    }
    if (violation.nodes.length > 3) {
      fail(`${label}: ${violation.id} afecta a ${violation.nodes.length} nodos en total`);
    }
  }
}

const AXE_OPTIONS = {
  runOnly: {
    type: 'tag',
    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
  }
};

async function open(path, viewport, { scenario = '', mobile = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: viewport[0], height: viewport[1], isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => {
    try {
      window.localStorage.clear();
    } catch {
      // Sin almacenamiento: la app funciona igual.
    }
  });
  page.on('pageerror', (error) => fail(`Error de página: ${String(error)}`));
  page.on('console', (message) => {
    if (message.type() === 'error') fail(`Error de consola: ${message.text()}`);
  });
  const query = `?a11y=${Date.now()}${scenario ? `&scenario=${scenario}` : ''}`;
  await page.goto(`${BASE}${query}#/${path}`, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForSelector('.titlebar, .error-state, .empty-state', { timeout: 10000 });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((resolve) => setTimeout(resolve, 200));
  return page;
}

async function runAxe(page, label) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const results = await page.evaluate(async (options) => {
    const axe = window.axe;
    if (!axe) throw new Error('axe-core no está disponible');
    const result = await axe.run(document, options);
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.map((node) => ({ target: node.target }))
    }));
  }, AXE_OPTIONS);
  record(label, results);
}

async function assertText(page, label, predicate, message) {
  const text = await page.evaluate(() => document.body.innerText);
  checks += 1;
  if (predicate(text)) {
    summary.push(`${label}: OK`);
  } else {
    fail(`${label}: ${message}`);
  }
}

function noMojibake(text) {
  return !/\u00C3[\u0080-\u00BF]|\u00C2[\u0080-\u00BF]|\u00E2\u20AC|\u00F0\u0178|\uFFFD/.test(text);
}

// 1. Seis rutas de escritorio
for (const route of ['dashboard', 'tienda', 'inventario', 'ventas', 'clientes', 'reportes']) {
  const page = await open(route, [1366, 768]);
  await assertText(page, `${route}: sin mojibake`, noMojibake, 'hay texto con acentos corruptos');
  await runAxe(page, `${route} 1366x768`);
  await page.close();
}

// 2. Móvil y tablet
for (const [route, viewport, mobile] of [
  ['dashboard', [390, 844], true],
  ['tienda', [390, 844], true],
  ['dashboard', [768, 1024], true]
]) {
  const page = await open(route, viewport, { mobile });
  await runAxe(page, `${route} ${viewport[0]}x${viewport[1]}`);
  await page.close();
}

// 3. Carrito vacío, con un artículo y modal abierto
{
  const page = await open('tienda', [1366, 768]);
  await runAxe(page, 'carrito vacío');
  await page.click('[data-action="buy"]');
  await new Promise((resolve) => setTimeout(resolve, 250));
  await assertText(page, 'carrito: plural singular', (text) => !text.includes('1 artículos'), 'aparece "1 artículos"');
  await assertText(page, 'carrito: nombre del dock', (text) => text.includes('CARRITO') && text.includes('1 artículo'), 'el dock no muestra el texto visible esperado');
  await runAxe(page, 'carrito con un artículo');
  await page.click('.dock-cart');
  await new Promise((resolve) => setTimeout(resolve, 500));
  await runAxe(page, 'modal de carrito');
  await page.close();
}

// 4. Estado de error y estado vacío
for (const scenario of ['error', 'empty']) {
  const page = await open('dashboard', [1366, 768], { scenario });
  await runAxe(page, `scenario ${scenario}`);
  await page.close();
}

// 5. Skip link: apunta a #view, mueve el foco y el foco es visible
{
  const page = await open('dashboard', [1366, 768]);
  const href = await page.$eval('.skip-link', (link) => link.getAttribute('href'));
  checks += 1;
  if (href !== '#view') fail(`Skip link: href es ${href}, se esperaba #view`);
  const tabindex = await page.$eval('#view', (view) => view.getAttribute('tabindex'));
  checks += 1;
  if (tabindex !== '0') fail(`Skip link: #view tiene tabindex ${tabindex ?? 'null'}, se esperaba 0`);

  await page.keyboard.press('Tab');
  await new Promise((resolve) => setTimeout(resolve, 100));
  const skipFocused = await page.evaluate(() => document.activeElement?.classList.contains('skip-link') ?? false);
  checks += 1;
  if (!skipFocused) fail('Skip link: no recibe el foco al pulsar Tab');

  await page.keyboard.press('Enter');
  await new Promise((resolve) => setTimeout(resolve, 200));
  const activeId = await page.evaluate(() => document.activeElement?.id ?? '');
  checks += 1;
  if (activeId !== 'view') fail(`Skip link: el foco queda en #${activeId || 'body'} tras Enter`);

  const ring = await page.$eval('#view', (view) => {
    const style = getComputedStyle(view);
    return { width: style.outlineWidth, style: style.outlineStyle };
  });
  checks += 1;
  if (ring.style === 'none' || ring.width === '0px') fail('Skip link: #view no muestra anillo de foco visible');
  await page.close();
}

await browser.close();

console.log(`\nAccesibilidad · ${checks} comprobaciones · ${failures.length} fallos`);
for (const line of summary) console.log(` - ${line}`);
if (failures.length > 0) {
  console.error('\nFallos:');
  for (const message of failures) console.error(` - ${message}`);
  process.exit(1);
}
console.log('Accesibilidad OK · axe sin violaciones graves/críticas y skip link funcional.');
