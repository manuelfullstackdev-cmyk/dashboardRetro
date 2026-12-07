import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve(process.cwd());
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? '127.0.0.1';
const basePath = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function stripBase(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0] ?? '/');
  if (!basePath) return decoded;
  if (decoded === basePath) return '/';
  if (decoded.startsWith(`${basePath}/`)) return decoded.slice(basePath.length);
  return decoded;
}

function safePath(urlPath) {
  const decoded = stripBase(urlPath);
  const clean = normalize(decoded).replace(/^([.][.][/\\])+/, '');
  const absolute = join(root, clean);
  if (absolute !== root && !absolute.startsWith(root + sep)) return null;
  return absolute;
}

const server = createServer((req, res) => {
  const urlPath = req.url ?? '/';
  let filePath = safePath(urlPath);
  if (!filePath) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('403');
    return;
  }
  if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, 'index.html');
  }
  if (!existsSync(filePath)) {
    const notFound = join(root, '404.html');
    res.writeHead(404, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    });
    if (existsSync(notFound)) {
      createReadStream(notFound).pipe(res);
    } else {
      res.end('404');
    }
    return;
  }
  const type = MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, {
    'content-type': type,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff'
  });
  createReadStream(filePath).pipe(res);
});

server.listen(port, host, () => {
  const suffix = basePath ? `${basePath}/` : '/';
  console.log(`Game Quest Store listo en http://${host}:${port}${suffix}`);
  console.log('Rutas: #/dashboard  #/inventario  #/ventas  #/clientes  #/reportes  #/tienda');
});
