/**
 * Falla si aparece mojibake (UTF-8 leído como Latin-1) en fuentes o documentación.
 * El caso típico es una "e" acentuada convertida en dos caracteres; también
 * detecta el carácter de reemplazo U+FFFD.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const root = resolve(process.cwd());
const IGNORED_DIRS = new Set(['node_modules', '.git', '.npm-cache', 'shots', 'dist', 'refs']);
const EXTENSIONS = new Set([
  '.ts',
  '.js',
  '.mjs',
  '.html',
  '.css',
  '.md',
  '.yaml',
  '.yml',
  '.json',
  '.txt',
  '.xml'
]);

// Secuencias que delatan texto UTF-8 degradado a Latin-1/Win-1252.
const MOJIBAKE = /\u00C3[\u0080-\u00BF]|\u00C2[\u0080-\u00BF]|\u00E2\u20AC[\u2122\u0153\u017E]|\u00F0\u0178|\uFFFD/;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('.') && entry !== '.github') continue;
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) {
      if (!IGNORED_DIRS.has(entry)) walk(full, files);
    } else if (EXTENSIONS.has(extname(entry))) {
      files.push(full);
    }
  }
  return files;
}

const problems = [];
for (const file of walk(root)) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    if (MOJIBAKE.test(line)) {
      problems.push(`${relative(root, file)}:${index + 1}: ${line.trim()}`);
    }
  });
}

if (problems.length > 0) {
  console.error(`encoding:check falló con ${problems.length} línea(s) con mojibake:`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log('encoding:check OK · sin mojibake en fuentes, estilos, scripts ni documentación.');
