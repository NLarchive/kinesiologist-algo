#!/usr/bin/env node
// Builds dist/ (static, deployable to any HTTPS host) via the infra.static_builder tool.
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../src/infrastructure/tools/static-builder/main.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const r = build({ root: ROOT });
console.log(`✓ build: ${r.fileCount} archivos en ${r.outDir} (abrir dist/index.html vía HTTPS o 'npm run serve -- --dist')`);
