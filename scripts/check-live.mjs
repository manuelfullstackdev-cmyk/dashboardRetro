import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const BASE = (process.env.LIVE_URL ?? 'https://manuelfullstackdev-cmyk.github.io/dashboardRetro/').replace(/\/?$/, '/');
const EXPECT_RELEASE = process.env.EXPECT_RELEASE !== '0';
const EXPECT_CANONICAL = process.env.EXPECT_CANONICAL !== '0';
const RELEASE_TAG = process.env.RELEASE_TAG ?? `v${pkg.version}`;
const passes = [];
const failures = [];

function ok(name, detail = '') {
  passes.push(detail ? `${name}: ${detail}` : name);
  console.log(`ok   ${name}${detail ? ` · ${detail}` : ''}`);
}

function fail(name, detail) {
  failures.push(`${name}: ${detail}`);
  console.error(`FAIL ${name} · ${detail}`);
}

async function get(url, options) {
  return fetch(url, {
    redirect: 'follow',
    ...options,
    headers: { 'user-agent': 'game-quest-live-check/1.0', ...(options?.headers ?? {}) }
  });
}

function metaContent(html, key) {
  const tag = html.match(new RegExp(`<meta[^>]*(?:property|name)=["']${key}["'][^>]*>`, 'i'))?.[0];
  return tag?.match(/content=["']([^"']*)["']/i)?.[1] ?? null;
}

function canonicalHref(html) {
  const tag = html.match(/<link[^>]*rel=["']canonical["'][^>]*>/i)?.[0];
  return tag?.match(/href=["']([^"']*)["']/i)?.[1] ?? null;
}

function jpegSize(buffer) {
  let index = 2;
  while (index + 9 < buffer.length) {
    if (buffer[index] !== 0xff) {
      index += 1;
      continue;
    }
    const marker = buffer[index + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      index += 2;
      continue;
    }
    const length = (buffer[index + 2] << 8) | buffer[index + 3];
    const isStartOfFrame = [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker);
    if (isStartOfFrame) {
      return {
        height: (buffer[index + 5] << 8) | buffer[index + 6],
        width: (buffer[index + 7] << 8) | buffer[index + 8]
      };
    }
    if (length < 2) break;
    index += 2 + length;
  }
  return null;
}

async function checkPage() {
  const response = await get(BASE);
  if (!response.ok) {
    fail('page 200', `${BASE} devolvió ${response.status}`);
    return;
  }
  const html = await response.text();
  ok('page 200', `${BASE} · ${html.length} bytes`);

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1] ?? '';
  if (title.includes('Game Quest Store')) ok('document title', title);
  else fail('document title', title || 'sin <title>');

  if (EXPECT_CANONICAL) {
    const canonical = canonicalHref(html);
    if (canonical === BASE) ok('canonical', canonical);
    else fail('canonical', `esperado ${BASE}, recibido ${canonical}`);

    const ogUrl = metaContent(html, 'og:url');
    if (ogUrl === BASE) ok('og:url', ogUrl);
    else fail('og:url', `esperado ${BASE}, recibido ${ogUrl}`);

    const expectedImage = new URL('assets/img/og-image.jpg', BASE).href;
    const ogImage = metaContent(html, 'og:image');
    if (ogImage === expectedImage) ok('og:image', ogImage);
    else fail('og:image', `esperado ${expectedImage}, recibido ${ogImage}`);

    const twitterImage = metaContent(html, 'twitter:image');
    if (twitterImage === expectedImage) ok('twitter:image', twitterImage);
    else fail('twitter:image', `esperado ${expectedImage}, recibido ${twitterImage}`);

    const ogTitle = metaContent(html, 'og:title');
    const ogDescription = metaContent(html, 'og:description');
    if (ogTitle && ogDescription) ok('og:title + og:description');
    else fail('og:title + og:description', 'faltan metadatos');

    const imageResponse = await get(expectedImage);
    if (!imageResponse.ok) {
      fail('og image 200', `${expectedImage} devolvió ${imageResponse.status}`);
    } else {
      const imageBuffer = new Uint8Array(await imageResponse.arrayBuffer());
      const contentType = imageResponse.headers.get('content-type') ?? '';
      if (contentType.startsWith('image/jpeg')) ok('og image content-type', contentType);
      else fail('og image content-type', contentType);
      if (imageBuffer.length < 500 * 1024) ok('og image size', `${(imageBuffer.length / 1024).toFixed(1)} KB`);
      else fail('og image size', `${(imageBuffer.length / 1024).toFixed(1)} KB > 500 KB`);
      const size = jpegSize(imageBuffer);
      if (size?.width === 1200 && size?.height === 630) ok('og image dimensions', '1200x630');
      else fail('og image dimensions', size ? `${size.width}x${size.height}` : 'no se pudo leer el JPEG');
    }
  } else {
    console.log('skip canonical/social · EXPECT_CANONICAL=0');
  }

  const assets = [
    'dist/js/main.js',
    'assets/css/theme.css',
    'assets/fonts/PixelifySans-Bold.ttf',
    'docs/screenshots/desktop-dashboard.png',
    'robots.txt',
    'sitemap.xml'
  ];
  for (const asset of assets) {
    const responseAsset = await get(new URL(asset, BASE));
    if (responseAsset.ok) ok(`asset ${asset}`, String(responseAsset.status));
    else fail(`asset ${asset}`, String(responseAsset.status));
  }
}

async function check404() {
  const direct = await get(new URL('404.html', BASE));
  if (!direct.ok) {
    fail('404.html directa', String(direct.status));
    return;
  }
  const html = await direct.text();
  if (html.includes('SEÑAL PERDIDA')) ok('404 copy');
  else fail('404 copy', 'no contiene SEÑAL PERDIDA');
  if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html) || /content=["'][^"']*noindex["'][^>]*name=["']robots["']/i.test(html)) {
    ok('404 noindex');
  } else {
    fail('404 noindex', 'falta meta robots noindex');
  }
  if (html.includes('href="/dashboardRetro/#/dashboard"')) ok('404 enlace al dashboard');
  else fail('404 enlace al dashboard', 'falta href absoluto');

  const unknown = await get(new URL('ruta-inexistente-qa-404', BASE));
  if (unknown.status === 404) ok('ruta inexistente devuelve 404');
  else fail('ruta inexistente devuelve 404', String(unknown.status));
  if ((await unknown.text()).includes('SEÑAL PERDIDA')) ok('ruta inexistente muestra 404.html');
  else fail('ruta inexistente muestra 404.html', 'contenido inesperado');
}

async function checkRelease() {
  if (!EXPECT_RELEASE) {
    console.log('skip release · EXPECT_RELEASE=0');
    return;
  }
  const api = `https://api.github.com/repos/manuelfullstackdev-cmyk/dashboardRetro/releases/tags/${RELEASE_TAG}`;
  const response = await get(api, { headers: { accept: 'application/vnd.github+json' } });
  if (!response.ok) {
    fail(`release ${RELEASE_TAG}`, `GitHub API devolvió ${response.status}`);
    return;
  }
  const release = await response.json();
  const names = Array.isArray(release.assets) ? release.assets.map((asset) => asset.name) : [];
  if (names.some((name) => name.endsWith('.zip'))) ok('release ZIP', names.find((name) => name.endsWith('.zip')));
  else fail('release ZIP', 'no hay asset .zip');
  if (names.some((name) => name.endsWith('.sha256'))) ok('release SHA-256', names.find((name) => name.endsWith('.sha256')));
  else fail('release SHA-256', 'no hay asset .sha256');
}

console.log(`Live check: ${BASE}`);
await checkPage();
await check404();
await checkRelease();

console.log(`\n${passes.length} OK · ${failures.length} fallos`);
if (failures.length > 0) process.exitCode = 1;
