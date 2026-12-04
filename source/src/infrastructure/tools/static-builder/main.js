// infra.static_builder — Ring 2 (infrastructure/tools). Standalone IO utility, no business logic.
// Copies the browser-delivered rings into dist/ preserving relative import paths and writes a
// root redirect, producing a static folder deployable to any HTTPS host (required for the PWA).

import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, rmSync, writeFileSync, existsSync, readdirSync, statSync, lstatSync, realpathSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const BROWSER_PATHS = [
  'src/core/domain',
  'src/application/services',
  'src/infrastructure/adapters',
  'src/ui/pwa'
];

const SKIP = (p) => /[\\/]tests[\\/]/.test(p) || /[\\/](manifest|schema|claims|claims-policy|claims\.schema)\.json$/.test(p) || /node\.tasks\.json$/.test(p);
const WORKER = 'src/ui/pwa/sw.js';

function listFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listFiles(p));
    else out.push(p);
  }
  return out;
}

export function planBuild(root) {
  const files = [];
  for (const rel of BROWSER_PATHS) {
    const abs = join(root, rel);
    if (!existsSync(abs)) {
      const err = new Error(`Ruta faltante: ${rel}`);
      err.code = 'MISSING_PATH';
      throw err;
    }
    for (const f of listFiles(abs)) if (!SKIP(f)) files.push(relative(root, f).split('\\').join('/'));
  }
  return files.sort();
}

export function build({ root, outDir = 'dist' }) {
  const files = planBuild(root);
  const project = realpathSync(root);
  const out = resolve(project, outDir);
  if (out !== join(project, 'dist') || lstatSync(out, { throwIfNoEntry: false })?.isSymbolicLink()) {
    const err = new Error('El destino de compilación debe ser la carpeta dist del proyecto, sin enlaces.');
    err.code = 'UNSAFE_OUTPUT';
    throw err;
  }

  const hash = createHash('sha256').update(JSON.stringify(files));
  for (const f of files) hash.update(createHash('sha256').update(readFileSync(join(root, f))).digest());
  const version = hash.digest('hex');
  const worker = readFileSync(join(root, WORKER), 'utf8').replace('%%BUILD_VERSION%%', version);

  rmSync(out, { recursive: true, force: true });
  for (const f of files) {
    const dest = join(out, f);
    mkdirSync(join(dest, '..'), { recursive: true });
    if (f === WORKER) writeFileSync(dest, worker);
    else copyFileSync(join(root, f), dest);
  }
  writeFileSync(join(out, 'index.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Kine Algoritmos</title><meta http-equiv="refresh" content="0; url=./src/ui/pwa/"><a href="./src/ui/pwa/">Abrir aplicación</a>\n');
  return { outDir: out, fileCount: files.length + 1 };
}
