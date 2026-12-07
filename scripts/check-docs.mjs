import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';

const root = resolve(process.cwd());
const errors = [];
const checked = [];

const required = [
  'README.md',
  'AGENTS.md',
  'CHANGELOG.md',
  'LICENSE',
  'THIRD-PARTY-NOTICES.md',
  'LICENSES.md',
  'AGENT_EVALS.md',
  'docs/README.md',
  'docs/privacy.md',
  'docs/customization.md',
  'docs/integration.md',
  'docs/components.md',
  'docs/recipes.md',
  'docs/accessibility.md',
  'docs/handoff.md',
  'docs/maintenance.md',
  'docs/quality.md',
  'docs/openapi.yaml',
  'docs/licenses.md',
  'docs/third-party-notices.md',
  'docs/agent-brief.md',
  'docs/agent-evals.md',
  'docs/agent-compatibility.md',
  'agent/brief.md',
  'agent/evals.md',
  'agent/evals.json',
  'agent/compatibility.md',
  '.github/workflows/ci.yml'
];

for (const file of required) {
  if (!existsSync(join(root, file))) errors.push(`Falta el archivo obligatorio: ${file}`);
}

function markdownFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === '.git' || entry === '.npm-cache' || entry === 'shots') continue;
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) markdownFiles(full, out);
    else if (extname(entry) === '.md') out.push(full);
  }
  return out;
}

const files = markdownFiles(root);
const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  let inFence = false;
  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    let match;
    while ((match = linkPattern.exec(line)) !== null) {
      let target = (match[1] ?? '').trim();
      if (target.startsWith('<') && target.endsWith('>')) target = target.slice(1, -1);
      target = target.split(/\s+/)[0] ?? '';
      if (!target) continue;
      if (/^(https?:|mailto:|tel:|data:|#)/i.test(target)) continue;
      const withoutAnchor = target.split('#')[0]?.split('?')[0] ?? '';
      if (!withoutAnchor) continue;
      const decoded = decodeURI(withoutAnchor);
      const absolute = resolve(dirname(file), decoded);
      checked.push(`${relative(root, file)} -> ${decoded}`);
      if (!existsSync(absolute)) {
        errors.push(`Enlace roto en ${relative(root, file)}: ${decoded}`);
      }
    }
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const versionFile = readFileSync(join(root, 'src/ts/version.ts'), 'utf8');
const appVersion = /APP_VERSION\s*=\s*'([^']+)'/.exec(versionFile)?.[1];
const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const changelogVersion = /^##\s*\[([^\]]+)\]/m.exec(changelog)?.[1];

if (!appVersion) errors.push('src/ts/version.ts no declara APP_VERSION.');
if (appVersion !== pkg.version) errors.push(`APP_VERSION (${appVersion}) no coincide con package.json (${pkg.version}).`);
if (changelogVersion !== pkg.version) errors.push(`CHANGELOG (${changelogVersion}) no coincide con package.json (${pkg.version}).`);

const readme = readFileSync(join(root, 'README.md'), 'utf8');
for (const doc of ['docs/customization.md', 'docs/integration.md', 'docs/components.md', 'docs/recipes.md']) {
  if (!readme.includes(doc)) errors.push(`README.md no enlaza ${doc}`);
}

const readmeRelease = /Release-v([0-9]+\.[0-9]+\.[0-9]+)/.exec(readme)?.[1];
if (readmeRelease !== pkg.version) {
  errors.push(`El badge Release de README.md (${readmeRelease ?? 'ausente'}) no coincide con package.json (${pkg.version}).`);
}

const handoff = readFileSync(join(root, 'docs/handoff.md'), 'utf8');
const handoffVersion = /Versión:\s*\*\*([0-9]+\.[0-9]+\.[0-9]+)\*\*/.exec(handoff)?.[1];
if (handoffVersion !== pkg.version) {
  errors.push(`docs/handoff.md declara ${handoffVersion ?? 'una versión ausente'} y package.json ${pkg.version}.`);
}
if (!handoff.includes(`game-quest-store-dashboard-${pkg.version}.zip`)) {
  errors.push(`docs/handoff.md no menciona game-quest-store-dashboard-${pkg.version}.zip.`);
}

const openapi = readFileSync(join(root, 'docs/openapi.yaml'), 'utf8');
const openapiHead = openapi.split(/\r?\n/).slice(0, 12).join('\n');
const openapiVersion = /^ {2}version:\s*([0-9]+\.[0-9]+\.[0-9]+)/m.exec(openapiHead)?.[1];
if (openapiVersion !== pkg.version) {
  errors.push(`docs/openapi.yaml declara la versión ${openapiVersion ?? 'ausente'} y package.json ${pkg.version}.`);
}

const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
if (lock.packages?.['']?.version !== pkg.version) {
  errors.push('package-lock.json no está sincronizado con package.json.');
}

if (errors.length > 0) {
  console.error(`docs:check falló con ${errors.length} problema(s):`);
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}

console.log(`docs:check OK · ${files.length} archivos Markdown · ${checked.length} enlaces locales verificados · versión ${pkg.version}`);
