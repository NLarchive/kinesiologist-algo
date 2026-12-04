#!/usr/bin/env node
// Registry completeness and manifest consistency gate.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const reg = JSON.parse(readFileSync(join(ROOT, 'src/registry.json'), 'utf8'));
const problems = [];
const byId = new Map(reg.units.map((u) => [u.id, u]));
const LEGAL_RELATIONS = new Set(['depends_on', 'calls_port', 'implements', 'delegate', 'orchestrator', 'uses_tool']);

if (byId.size !== reg.units.length) problems.push('ids de unidad duplicados en registry.json');
for (const u of reg.units) {
  if (!reg.dependency_rules[u.layer]) problems.push(`${u.id}: capa ${u.layer} sin regla de dependencias`);
  if (!u.path.replace(/^src\//, '').startsWith(u.layer.split('/')[0])) problems.push(`${u.id}: ruta ${u.path} no coincide con capa ${u.layer}`);
  for (const k of ['manifest', 'contract', 'entry', 'tests']) {
    if (u[k] && !existsSync(join(ROOT, u[k]))) problems.push(`${u.id}: falta ${k} → ${u[k]}`);
  }
  const isPort = u.layer === 'core/ports';
  if (!isPort && (!u.entry || !u.tests)) problems.push(`${u.id}: unidad sin implementación o tests (slots requeridos)`);
  if (isPort && u.entry) problems.push(`${u.id}: un puerto no debe tener implementación`);
  if (!existsSync(join(ROOT, u.manifest))) continue;
  const m = JSON.parse(readFileSync(join(ROOT, u.manifest), 'utf8'));
  if (m.id !== u.id) problems.push(`${u.id}: manifest.id = ${m.id}`);
  if (m.layer !== u.layer) problems.push(`${u.id}: manifest.layer = ${m.layer}`);
  if (m.lifecycle !== u.lifecycle) problems.push(`${u.id}: lifecycle registro (${u.lifecycle}) ≠ manifest (${m.lifecycle})`);
  for (const r of m.relations || []) {
    if (!LEGAL_RELATIONS.has(r.kind)) continue;
    const t = byId.get(r.ref);
    if (!t) { problems.push(`${u.id}: relación a unidad inexistente ${r.ref}`); continue; }
    if (t.layer !== u.layer && !reg.dependency_rules[u.layer].includes(t.layer)) problems.push(`${u.id} (${u.layer}) → ${r.ref} (${t.layer}): dependencia ilegal`);
  }
  if (existsSync(join(ROOT, u.contract))) JSON.parse(readFileSync(join(ROOT, u.contract), 'utf8'));
}

// every folder with a manifest.json must be registered
function walk(d) { return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; }); }
const registeredPaths = new Set(reg.units.map((u) => u.path));
for (const f of walk(join(ROOT, 'src')).filter((f) => f.endsWith('manifest.json'))) {
  const dir = relative(ROOT, dirname(f)).split('\\').join('/');
  if (!registeredPaths.has(dir)) problems.push(`unidad no registrada: ${dir}`);
}
for (const cr of reg.composition_roots || []) if (!existsSync(join(ROOT, cr.file))) problems.push(`composition root inexistente: ${cr.file}`);

if (problems.length) { console.log('✗ registry.json inválido:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else console.log(`✓ registry.json válido: ${reg.units.length} unidades, todas con manifest/contrato/tests coherentes`);
