#!/usr/bin/env node
// Definition-of-done gate. Runs every automated gate (8) in order and writes
// reports/verify-latest.json. Exit code 0 only when all gates pass.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GATES = [
  ['unit+e2e contract tests', 'tools/run-tests.mjs'],
  ['hexagonal boundaries', 'tests/architecture/boundary-rules.test.mjs'],
  ['registry completeness', 'tools/validate-registry.mjs'],
  ['evidence integrity', 'tools/check-evidence.mjs'],
  ['clinical claims traceability + review dates', 'tools/check-claims.mjs'],
  ['task graph and release safeguards', 'tests/release-readiness.test.mjs'],
  ['static build', 'tools/build.mjs'],
  ['built PWA + Chromium (required)', 'tools/ui-smoke.mjs']
];
const results = [];
for (const [name, script] of GATES) {
  const t0 = Date.now();
  const env = script === 'tools/ui-smoke.mjs' ? { ...process.env, UI_SMOKE_BROWSER: '1', UI_SMOKE_DIST: '1' } : process.env;
  const buildFailed = script === 'tools/ui-smoke.mjs' && results.some((result) => result.script === 'tools/build.mjs' && !result.pass);
  const r = buildFailed ? { status: 1, stdout: 'Build fallido; Chromium requiere un artefacto recién generado.' } : spawnSync(process.execPath, [join(ROOT, script)], { cwd: ROOT, env, encoding: 'utf8', timeout: 170000 });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
  const summary = out.split('\n').filter((l) => /^[✓✗]|casos OK|verificaciones UI OK/.test(l)).slice(-1)[0] || out.split('\n').slice(-1)[0];
  results.push({ gate: name, script, pass: r.status === 0, ms: Date.now() - t0, summary });
  console.log(`${r.status === 0 ? '✓' : '✗'} ${name.padEnd(34)} ${summary}`);
  if (r.status !== 0) console.log(out.split('\n').map((l) => '    ' + l).join('\n'));
}
const pass = results.every((r) => r.pass);
mkdirSync(join(ROOT, 'reports'), { recursive: true });
writeFileSync(join(ROOT, 'reports/verify-latest.json'), JSON.stringify({ date: new Date().toISOString(), node: process.version, pass, results }, null, 2) + '\n');
console.log(`\n${pass ? '✓ TODAS LAS PUERTAS PASAN' : '✗ HAY PUERTAS FALLANDO'} — reporte en reports/verify-latest.json`);
process.exitCode = pass ? 0 : 1;
