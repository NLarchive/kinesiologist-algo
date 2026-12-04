#!/usr/bin/env node
// Claims gate: every clinical rule in core/domain is traceable code ↔ claim ↔ source ↔ test,
// and no claim is past its review date.
//  - claims.json of every domain unit validates against evidence/claims.schema.json
//  - every source ref exists in the bibliography registry; ≥ 1 primary source per claim
//  - every `@claim ID` marker in main.js has a claim, and every claim has its marker
//  - every listed test case exists in the unit's tests/unit.json
//  - review.next_due = last_reviewed + interval of the stability tier; overdue → FAIL
// --write regenerates docs/evidence/claims-index.json and docs/evidence/REVIEW-SCHEDULE.md
// --today=YYYY-MM-DD overrides the date (used to test the overdue rule).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validate } from '../src/infrastructure/tools/schema-validator/main.js';

import { claimReview, isClaimCleared } from './claim-review.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}`));
const today = arg('today') ? arg('today').split('=')[1] : new Date().toISOString().slice(0, 10);
const write = !!arg('write');
const reg = JSON.parse(readFileSync(join(ROOT, 'src/registry.json'), 'utf8'));
const ev = await import(pathToFileURL(join(ROOT, 'src/core/domain/evidence/main.js')).href);
const schema = JSON.parse(readFileSync(join(ROOT, 'src/core/domain/evidence/claims.schema.json'), 'utf8'));
const policy = JSON.parse(readFileSync(join(ROOT, 'src/core/domain/evidence/claims-policy.json'), 'utf8'));
const references = new Map(ev.REFERENCES.map((ref) => [ref.id, ref]));
const problems = [];
const all = [];

function addMonths(d, m) {
  let [y, mo, da] = d.split('-').map(Number);
  mo += m; y += Math.floor((mo - 1) / 12); mo = ((mo - 1) % 12) + 1;
  return `${String(y).padStart(4, '0')}-${String(mo).padStart(2, '0')}-${String(Math.min(da, 28)).padStart(2, '0')}`;
}

const seen = new Set();
for (const u of reg.units.filter((x) => x.layer === 'core/domain' && x.id !== 'core.evidence')) {
  const f = join(ROOT, u.path, 'claims.json');
  if (!existsSync(f)) { problems.push(`${u.id}: falta claims.json`); continue; }
  const doc = JSON.parse(readFileSync(f, 'utf8'));
  const r = validate(schema, doc);
  if (!r.valid) problems.push(`${u.id}/claims.json: ${r.errors.slice(0, 5).join('; ')}`);
  if (doc.unit !== u.id) problems.push(`${u.id}/claims.json: unit = ${doc.unit}`);
  const code = readFileSync(join(ROOT, u.entry), 'utf8');
  const markers = new Set([...code.matchAll(/@claim ([A-Z0-9]+-\d{2})/g)].map((m) => m[1]));
  const testNames = new Set((JSON.parse(readFileSync(join(ROOT, u.tests), 'utf8')).cases || []).map((c) => c.name));
  const ids = new Set();
  for (const c of doc.claims || []) {
    const tag = `${u.id} ${c.id}`;
    if (seen.has(c.id)) problems.push(`${tag}: id duplicado entre unidades`);
    seen.add(c.id); ids.add(c.id);
    if (!markers.has(c.id)) problems.push(`${tag}: falta marcador @claim en ${u.entry}`);
    if (c.code?.symbol && !code.includes(c.code.symbol)) problems.push(`${tag}: símbolo ${c.code.symbol} no existe en el código`);
    if (c.type !== 'comparator' && !c.sources.some((s) => s.role === 'primary')) problems.push(`${tag}: sin fuente primaria`);
    for (const s of c.sources) if (!ev.hasReference(s.ref)) problems.push(`${tag}: fuente inexistente ${s.ref}`);
    if (c.validation.status === 'discrepancy' && !c.sources.some((s) => s.agreement === 'differs' && s.note?.trim())) {
      problems.push(`${tag}: discrepancia sin nota vinculada a una fuente divergente`);
    }
    if (!c.tests.length && c.type !== 'comparator') problems.push(`${tag}: sin casos de prueba`);
    for (const t of c.tests) {
      const [unitId, name] = t.split('#');
      if (unitId !== u.id || !testNames.has(name)) problems.push(`${tag}: test inexistente «${t}»`);
    }
    const tier = policy.stability_tiers[c.stability];
    if (!tier) problems.push(`${tag}: nivel de estabilidad desconocido`);
    else {
      if (c.review.interval_months !== tier.interval_months) problems.push(`${tag}: intervalo ${c.review.interval_months} ≠ política ${tier.interval_months}`);
      const due = addMonths(c.review.last_reviewed, c.review.interval_months);
      if (c.review.next_due !== due) problems.push(`${tag}: next_due ${c.review.next_due} ≠ ${due}`);
      if (today > c.review.next_due) problems.push(`${tag}: REVISIÓN VENCIDA desde ${c.review.next_due} (${c.stability})`);
    }
    all.push({ unit: u.id, file: `${u.path}/claims.json`, ...c, release_review: claimReview(c, policy, references) });
  }
  for (const m of markers) if (!ids.has(m)) problems.push(`${u.id}: marcador @claim ${m} sin entrada en claims.json`);
}

const count = (k) => all.reduce((acc, c) => { const v = k(c); acc[v] = (acc[v] || 0) + 1; return acc; }, {});
const summary = {
  total: all.length,
  by_stability: count((c) => c.stability),
  by_validation: count((c) => c.validation.status),
  by_release_review: count((c) => c.release_review.status),
  release_review_open: all.filter((c) => !isClaimCleared(c.release_review)).length,
  by_standard: count((c) => c.evidence.standard),
  clinical_review_pending: all.filter((c) => c.clinical_review.status === 'pending').length,
  unresolved_discrepancies: all.filter((c) => c.validation.status === 'discrepancy').length,
  next_due: [...all].sort((a, b) => a.review.next_due.localeCompare(b.review.next_due))[0]?.review.next_due
};

// Browser module (domain data, zero imports) consumed by the service to show review status in the UI.
const moduleText = '// GENERATED by tools/check-claims.mjs --write from src/core/domain/*/claims.json. Do not edit.\n' +
  'export const CLAIMS_BY_UNIT = Object.freeze(' + JSON.stringify(all.reduce((acc, c) => {
    (acc[c.unit] ||= []).push({ id: c.id, section: c.section, stability: c.stability, lastReviewed: c.review.last_reviewed, nextDue: c.review.next_due, validation: c.validation.status, clinicalReview: c.clinical_review.status, releaseReview: c.release_review.status });
    return acc;
  }, {}), null, 2) + ');\n';
const modulePath = join(ROOT, 'src/core/domain/evidence/claims-index.js');
if (!write && (!existsSync(modulePath) || readFileSync(modulePath, 'utf8') !== moduleText)) problems.push('src/core/domain/evidence/claims-index.js desactualizado: ejecutar npm run claims:index');

const indexPath = join(ROOT, 'docs/evidence/claims-index.json');
const index = {
  generated: today, note: 'Generado por tools/check-claims.mjs --write. Editar los claims.json de cada unidad, no este archivo.',
  policy: 'src/core/domain/evidence/claims-policy.json', summary,
  claims: all.map((c) => ({ id: c.id, unit: c.unit, file: c.file, section: c.section, statement: c.statement, stability: c.stability, next_due: c.review.next_due,
    validation: c.validation.status, release_review: c.release_review, clinical_review: c.clinical_review.status, primary_sources: c.sources.filter((s) => s.role === 'primary').map((s) => s.ref),
    comparators: c.sources.filter((s) => s.role === 'comparator').map((s) => s.ref),
    sources: c.sources.map((s) => ({ ...s, link: s.locator_url || (ev.hasReference(s.ref) ? ev.referencesFor([s.ref])[0].link : null) })) }))
};
if (!write) {
  const current = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf8')) : {};
  if (JSON.stringify({ ...current, generated: today }) !== JSON.stringify(index)) {
    problems.push('docs/evidence/claims-index.json desactualizado: ejecutar npm run claims:index');
  }
}
if (write) {
  writeFileSync(modulePath, moduleText);
  mkdirSync(join(ROOT, 'docs/evidence'), { recursive: true });
  writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  const rows = [...all].sort((a, b) => a.review.next_due.localeCompare(b.review.next_due) || a.id.localeCompare(b.id));
  const md = [
    '# Calendario de revisión de afirmaciones clínicas', '',
    '> Generado por `node tools/check-claims.mjs --write`. Fuente de verdad: `src/core/domain/*/claims.json`.', '',
    '| Nivel | Intervalo | Significado |', '|---|---|---|',
    ...Object.entries(policy.stability_tiers).map(([k, v]) => `| ${k} | ${v.interval_months} meses | ${v.meaning} |`), '',
    `Total: ${summary.total} afirmaciones · respaldo o resolución pendiente: ${summary.release_review_open} · discrepancias abiertas: ${summary.unresolved_discrepancies}`, '',
    '| Próxima revisión | ID | Nivel | Validación | Sección | Fuentes primarias | Disparadores |', '|---|---|---|---|---|---|---|',
    ...rows.map((c) => `| ${c.review.next_due} | ${c.id} | ${c.stability} | ${c.validation.status} | ${c.section} | ${c.sources.filter((s) => s.role === 'primary').map((s) => s.ref).join(', ')} | ${c.review.triggers.join('; ')} |`), ''
  ].join('\n');
  writeFileSync(join(ROOT, 'docs/evidence/REVIEW-SCHEDULE.md'), md);
}

if (problems.length) { console.log('✗ afirmaciones clínicas:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
else console.log(`✓ afirmaciones clínicas: ${summary.total} trazables código↔fuente↔test, ninguna vencida (próxima ${summary.next_due}); respaldo o resolución pendiente en ${summary.release_review_open}`);
