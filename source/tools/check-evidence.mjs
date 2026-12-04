#!/usr/bin/env node
// Evidence integrity gate: every citation used by an algorithm resolves to a complete
// Vancouver reference; manifests declare the same citations as the code; no orphan sources;
// every [REF-ID] cited in docs/ALGORITHMS.md exists.
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ev = await import(pathToFileURL(join(ROOT, 'src/core/domain/evidence/main.js')).href);
const reg = JSON.parse(readFileSync(join(ROOT, 'src/registry.json'), 'utf8'));
const problems = [];
const audit = ev.auditReferences();
if (!audit.ok) problems.push(...audit.problems);

const used = new Set();
for (const u of reg.units.filter((x) => x.layer === 'core/domain' && x.id !== 'core.evidence')) {
  const mod = await import(pathToFileURL(join(ROOT, u.entry)).href);
  const man = JSON.parse(readFileSync(join(ROOT, u.manifest), 'utf8'));
  const cites = mod.CITATIONS || [];
  if (!cites.length) problems.push(`${u.id}: algoritmo sin citas`);
  for (const c of cites) { used.add(c); if (!ev.hasReference(c)) problems.push(`${u.id}: cita inexistente ${c}`); }
  const claimsPath = join(ROOT, u.path, 'claims.json');
  if (existsSync(claimsPath)) {
    const { claims } = JSON.parse(readFileSync(claimsPath, 'utf8'));
    for (const claim of claims) for (const source of claim.sources) used.add(source.ref);
  }
  const a = [...cites].sort().join(','); const b = [...(man.citations || [])].sort().join(',');
  if (a !== b) problems.push(`${u.id}: manifest.citations ≠ CITATIONS del código`);
  for (const coll of ['TECHNIQUES', 'CONTRAINDICATED', 'NOT_RECOMMENDED']) {
    const items = mod[coll] ? Object.values(mod[coll]) : [];
    for (const it of items) for (const s of it.sources || []) { used.add(s); if (!ev.hasReference(s)) problems.push(`${u.id}.${coll}: fuente inexistente ${s}`); }
  }
}
for (const r of ev.REFERENCES) if (!used.has(r.id)) problems.push(`referencia huérfana (no usada por ningún algoritmo): ${r.id}`);

const doc = join(ROOT, 'docs/ALGORITHMS.md');
if (existsSync(doc)) {
  const ids = [...readFileSync(doc, 'utf8').matchAll(/\[([A-Z][A-Z0-9-]+-\d{4}[A-Z0-9-]*|NICE-NG9)\]/g)].map((m) => m[1]);
  for (const id of new Set(ids)) if (!ev.hasReference(id)) problems.push(`docs/ALGORITHMS.md cita id inexistente [${id}]`);
} else problems.push('falta docs/ALGORITHMS.md');

if (problems.length) { console.log('✗ evidencia:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else console.log(`✓ evidencia íntegra: ${audit.count} referencias completas (DOI/URL), todas usadas, citas de código = manifiestos = documento`);
