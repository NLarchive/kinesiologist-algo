#!/usr/bin/env node
// Contract test runner. For every unit in src/registry.json with a tests file:
//  - imports the unit entry and runs each case (unit.json / e2e.json),
//  - validates case inputs and outputs against the unit's schema.json function contract,
//  - runs port-contract checks for adapters (tests.port_contract),
//  - supports expect, expect_error, expect_length, expect_contains, expect_not_contains.
// Usage: node tools/run-tests.mjs [--unit <id>] [--json]
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { validate } from '../src/infrastructure/tools/schema-validator/main.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT);
const args = process.argv.slice(2);
const only = args.includes('--unit') ? args[args.indexOf('--unit') + 1] : null;
const asJson = args.includes('--json');
const registry = JSON.parse(readFileSync(join(ROOT, 'src/registry.json'), 'utf8'));

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}
function mockPort() {
  const m = new Map();
  return { get: (k) => (m.has(k) ? m.get(k) : null), set: (k, v) => { m.set(k, v); }, remove: (k) => { m.delete(k); }, keys: () => [...m.keys()].sort() };
}
function resolvePlaceholders(v) {
  if (v === '$mockPort') return mockPort();
  if (v === '$memoryStorage') return memoryStorage();
  if (Array.isArray(v)) return v.map(resolvePlaceholders);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolvePlaceholders(x)]));
  return v;
}

function subset(expected, actual, path = '$') {
  if (expected === null || typeof expected !== 'object') {
    return Object.is(expected, actual) || expected === actual ? [] : [`${path}: esperado ${JSON.stringify(expected)}, obtenido ${JSON.stringify(actual)}`];
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) return [`${path}: se esperaba arreglo`];
    if (expected.length !== actual.length) return [`${path}: largo esperado ${expected.length}, obtenido ${actual.length} (${JSON.stringify(actual).slice(0, 200)})`];
    return expected.flatMap((e, i) => subset(e, actual[i], `${path}[${i}]`));
  }
  if (!actual || typeof actual !== 'object') return [`${path}: se esperaba objeto, obtenido ${JSON.stringify(actual)}`];
  return Object.entries(expected).flatMap(([k, e]) => subset(e, actual[k], `${path}.${k}`));
}
function at(obj, path) {
  if (path === '$') return obj;
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

const results = [];
for (const unit of registry.units) {
  if (only && unit.id !== only) continue;
  if (!unit.tests || !unit.entry) continue;
  const testsPath = join(ROOT, unit.tests);
  if (!existsSync(testsPath)) { results.push({ unit: unit.id, case: '(tests file)', ok: false, errors: ['archivo de tests no existe'] }); continue; }
  const spec = JSON.parse(readFileSync(testsPath, 'utf8'));
  if (spec.runner && !spec.runner.includes('tools/run-tests.mjs')) continue; // delegated to another runner (UI smoke)
  const contract = existsSync(join(ROOT, unit.contract)) ? JSON.parse(readFileSync(join(ROOT, unit.contract), 'utf8')) : {};
  const mod = await import(pathToFileURL(join(ROOT, unit.entry)).href);

  for (const c of spec.cases || []) {
    const fnName = c.fn || spec.fn;
    const errors = [];
    const fn = mod[fnName];
    if (typeof fn !== 'function') { results.push({ unit: unit.id, case: c.name, ok: false, errors: [`export ${fnName} no existe`] }); continue; }
    const fc = contract.functions && contract.functions[fnName];
    const callArgs = resolvePlaceholders(c.args || []);
    if (fc && fc.input && !c.expect_error) {
      callArgs.forEach((a, i) => {
        if (fc.input[i] && typeof c.args[i] !== 'string' || (fc.input[i] && !String(c.args[i]).startsWith('$'))) {
          const r = validate(fc.input[i], a);
          if (!r.valid) errors.push(`entrada[${i}] viola contrato: ${r.errors.join('; ')}`);
        }
      });
    }
    let out; let thrown = null;
    try { out = await fn(...callArgs); } catch (e) { thrown = e; }
    if (c.expect_error) {
      if (!thrown) errors.push(`se esperaba error ${c.expect_error}, no hubo error`);
      else if (thrown.code !== c.expect_error) errors.push(`error esperado ${c.expect_error}, obtenido ${thrown.code}: ${thrown.message}`);
      else if (contract.error && contract.error.properties && contract.error.properties.code && contract.error.properties.code.enum && !contract.error.properties.code.enum.includes(thrown.code)) {
        errors.push(`código ${thrown.code} no declarado en schema.json`);
      }
    } else if (thrown) {
      errors.push(`error inesperado ${thrown.code || ''}: ${thrown.message}`);
    } else {
      if (fc && fc.output) {
        const r = validate(fc.output, out === undefined ? null : out);
        if (!r.valid) errors.push(`salida viola contrato: ${r.errors.slice(0, 5).join('; ')}`);
      }
      if (c.expect !== undefined && c.expect !== null) errors.push(...subset(c.expect, out));
      for (const [p, n] of Object.entries(c.expect_length || {})) {
        const v = at(out, p);
        if (!Array.isArray(v) || v.length !== n) errors.push(`${p}: largo esperado ${n}, obtenido ${Array.isArray(v) ? v.length : typeof v}`);
      }
      for (const item of c.expect_contains || []) if (!Array.isArray(out) || !out.includes(item)) errors.push(`no contiene ${item}`);
      for (const item of c.expect_not_contains || []) if (Array.isArray(out) && out.includes(item)) errors.push(`no debería contener ${item}`);
    }
    results.push({ unit: unit.id, case: c.name, ok: errors.length === 0, errors });
  }

  if (spec.port_contract) {
    const pc = spec.port_contract;
    const port = JSON.parse(readFileSync(join(ROOT, pc.port), 'utf8'));
    const errors = [];
    const adapter = mod[pc.factory](...resolvePlaceholders(pc.factory_args || []));
    for (const m of Object.keys(port.methods)) if (typeof adapter[m] !== 'function') errors.push(`no implementa ${m}()`);
    if (!errors.length) {
      const check = (m, v) => { const r = validate(port.methods[m].output, v === undefined ? null : v); if (!r.valid) errors.push(`${m}() salida: ${r.errors.join('; ')}`); };
      check('set', adapter.set('pref.contract_test', 'ok'));
      const got = adapter.get('pref.contract_test'); check('get', got); if (got !== 'ok') errors.push('get() no devuelve lo guardado');
      check('keys', adapter.keys());
      check('remove', adapter.remove('pref.contract_test'));
      if (adapter.get('pref.contract_test') !== null) errors.push('remove() no elimina');
    }
    results.push({ unit: unit.id, case: `contrato de puerto ${pc.port}`, ok: errors.length === 0, errors });
  }
}

const failed = results.filter((r) => !r.ok);
if (asJson) {
  process.stdout.write(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed }, null, 2) + '\n');
} else {
  const byUnit = {};
  for (const r of results) { byUnit[r.unit] ??= { ok: 0, fail: 0 }; byUnit[r.unit][r.ok ? 'ok' : 'fail']++; }
  for (const [u, s] of Object.entries(byUnit)) console.log(`${s.fail ? '✗' : '✓'} ${u.padEnd(34)} ${s.ok} ok${s.fail ? `, ${s.fail} FALLAN` : ''}`);
  for (const f of failed) console.log(`  ✗ [${f.unit}] ${f.case}\n      ${f.errors.join('\n      ')}`);
  console.log(`\n${results.length - failed.length}/${results.length} casos OK`);
}
process.exitCode = failed.length ? 1 : 0;
