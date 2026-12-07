import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { zipSync } from 'fflate';

const root = resolve(process.cwd());
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const outputDir = join(root, 'dist');
const outputName = `game-quest-store-dashboard-${pkg.version}.zip`;
const outputPath = join(outputDir, outputName);

const includes = [
  'index.html',
  '404.html',
  '.nojekyll',
  'robots.txt',
  'sitemap.xml',
  'assets',
  'dist/js',
  'docs',
  'agent',
  'src',
  'scripts',
  'tests',
  '.github',
  '.editorconfig',
  '.gitignore',
  '.nvmrc',
  'eslint.config.js',
  'AGENTS.md',
  'AGENT_EVALS.md',
  'CHANGELOG.md',
  'LICENSE',
  'LICENSES.md',
  'README.md',
  'SECURITY.md',
  'THIRD-PARTY-NOTICES.md',
  'package-lock.json',
  'package.json',
  'tsconfig.json'
];

const excludedNames = new Set([
  'node_modules',
  '.git',
  '.npm-cache',
  '.chrome-profile',
  '.edge-profile',
  'shots',
  'refs',
  'debug-overflow.mjs',
  outputName,
  `${outputName}.sha256`
]);

const files = Object.create(null);

function addFile(fullPath) {
  const rel = relative(root, fullPath);
  if (rel.split(sep).some((part) => excludedNames.has(part))) return;
  if (rel.startsWith('dist/') && rel.endsWith('.zip')) return;
  if (rel.startsWith('dist/') && rel.endsWith('.sha256')) return;
  if (rel === 'scripts/debug-overflow.mjs') return;
  files[rel.split(sep).join('/')] = new Uint8Array(readFileSync(fullPath));
}

function walk(target) {
  if (!existsSync(target)) return;
  const info = statSync(target);
  if (info.isFile()) {
    addFile(target);
    return;
  }
  for (const entry of readdirSync(target)) {
    const full = join(target, entry);
    if (excludedNames.has(entry)) continue;
    const child = statSync(full);
    if (child.isDirectory()) walk(full);
    else addFile(full);
  }
}

for (const entry of includes) walk(join(root, entry));

mkdirSync(outputDir, { recursive: true });
const zipped = zipSync(files, { level: 9 });
writeFileSync(outputPath, zipped);
const hash = createHash('sha256').update(zipped).digest('hex');
writeFileSync(`${outputPath}.sha256`, `${hash}  ${outputName}\n`);

console.log(`Handoff creado: dist/${outputName}`);
console.log(`Archivos incluidos: ${Object.keys(files).length}`);
console.log(`Tamaño: ${(zipped.length / 1024 / 1024).toFixed(2)} MB`);
console.log(`SHA-256: ${hash}`);
