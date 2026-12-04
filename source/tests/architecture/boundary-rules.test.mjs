#!/usr/bin/env node
// GUARDIAN TEST — enforces hexagonal import rules from src/registry.json by static scan.
//  1. Layer isolation: cross-unit imports must target a layer allowed for the source layer.
//  2. Domain purity: core/domain has no imports at all except other... none (zero deps) and no I/O globals.
//  3. Port purity: core/ports never imports infrastructure.
//  4. No third-party packages anywhere in src (zero runtime dependencies).
//  5. node: builtins only in layers listed in node_builtins_allowed.
//  6. Single composition root: only the declared file may import infrastructure/adapters outside infra.
// Includes a self-test proving the checker detects violations.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const reg = JSON.parse(readFileSync(join(ROOT, 'src/registry.json'), 'utf8'));
const units = [...reg.units].sort((a, b) => b.path.length - a.path.length);
const unitOf = (rel) => units.find((u) => rel === u.path || rel.startsWith(u.path + '/'));
const roots = new Set((reg.composition_roots || []).map((c) => c.file));
const IO_GLOBALS = /\b(fetch\(|localStorage|sessionStorage|document\.|window\.|process\.|XMLHttpRequest|indexedDB)/;

export function importsOf(code) {
  const out = [];
  const re = /(?:^|[\s;])(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/gm;
  let m;
  while ((m = re.exec(code))) out.push(m[1] || m[2]);
  return out;
}

export function checkFile(relFile, code) {
  const v = [];
  const src = unitOf(relFile);
  if (!src) return [`${relFile}: archivo fuera de cualquier unidad registrada`];
  const isRoot = roots.has(relFile);
  if (src.layer === 'core/domain' && IO_GLOBALS.test(code.replace(/\/\/.*$/gm, ''))) v.push(`${relFile}: dominio con acceso a E/S o globals de plataforma`);
  for (const spec of importsOf(code)) {
    if (spec.startsWith('node:')) {
      if (!reg.node_builtins_allowed.includes(src.layer)) v.push(`${relFile}: builtin ${spec} prohibido en ${src.layer}`);
      continue;
    }
    if (!spec.startsWith('.')) { v.push(`${relFile}: paquete externo '${spec}' prohibido (cero dependencias)`); continue; }
    const target = relative(ROOT, normalize(join(ROOT, dirname(relFile), spec))).split('\\').join('/');
    const tu = unitOf(target);
    if (!tu) { v.push(`${relFile}: importa ${target} fuera de unidades registradas`); continue; }
    if (tu.id === src.id) continue;
    if (src.layer === 'core/domain') { v.push(`${relFile}: core/domain no puede importar (${tu.id})`); continue; }
    if (src.layer === 'core/ports' && tu.layer.startsWith('infrastructure')) { v.push(`${relFile}: puerto importa infraestructura`); continue; }
    const allowed = reg.dependency_rules[src.layer] || [];
    if (allowed.includes(tu.layer)) continue;
    if (isRoot && reg.composition_roots.find((c) => c.file === relFile).may_import.includes(tu.layer)) continue;
    v.push(`${relFile} (${src.layer}) → ${tu.id} (${tu.layer}): importación ilegal`);
  }
  return v;
}

function walk(d) { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; }); }

// Self-test: the guardian must catch planted violations.
const planted = [
  ['src/core/domain/tal-score/main.js', "import { x } from '../../../infrastructure/adapters/web-storage-adapter/main.js';"],
  ['src/application/services/assessment-service/main.js', "import { createWebStorageAdapter } from '../../../infrastructure/adapters/web-storage-adapter/main.js';"],
  ['src/ui/pwa/app.js', "import { createWebStorageAdapter } from '../../infrastructure/adapters/web-storage-adapter/main.js';"],
  ['src/core/domain/triage/main.js', "import fs from 'node:fs';"],
  ['src/gateway/cli/kine-cli/main.js', "import lodash from 'lodash';"],
  ['src/core/domain/discharge/main.js', 'const x = localStorage.getItem("a");']
];
const selfTest = planted.map(([f, c]) => ({ f, caught: checkFile(f, c).length > 0 }));

const files = walk(join(ROOT, 'src')).filter((f) => /\.(m?js)$/.test(f)).map((f) => relative(ROOT, f).split('\\').join('/'));
const violations = files.flatMap((f) => checkFile(f, readFileSync(join(ROOT, f), 'utf8')));
const missed = selfTest.filter((s) => !s.caught);

if (missed.length) console.log('✗ autoprueba: el guardián NO detectó violaciones plantadas en ' + missed.map((m) => m.f).join(', '));
if (violations.length) console.log('✗ violaciones de frontera:\n  ' + violations.join('\n  '));
if (!missed.length && !violations.length) console.log(`✓ fronteras hexagonales OK: ${files.length} archivos escaneados, ${planted.length}/${planted.length} violaciones plantadas detectadas`);
process.exitCode = missed.length || violations.length ? 1 : 0;
