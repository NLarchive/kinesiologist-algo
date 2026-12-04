import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { BROWSER_PATHS, build } from '../src/infrastructure/tools/static-builder/main.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CHECKER = 'tools/check-task-graph.mjs';
const load = (file) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'));
const run = (root, ...flags) => spawnSync(process.execPath, [join(root, CHECKER), ...flags], { encoding: 'utf8' });

function fixture(t) {
  const temp = realpathSync(tmpdir());
  const folder = mkdtempSync(join(temp, 'kine-release-'));
  t.after(() => {
    assert.equal(dirname(realpathSync(folder)), temp);
    rmSync(folder, { recursive: true, force: true });
  });
  const put = (path, content) => {
    const file = join(folder, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof content === 'string' ? content : JSON.stringify(content));
    return file;
  };
  return { folder, put };
}

test('the project graph remains valid during development', () => {
  const checked = run(ROOT);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  console.log(checked.stdout.split('\n')[0]);
});

test('release accepts directly sourced claims and checks unresolved evidence and artwork', (t) => {
  const { folder, put } = fixture(t);
  copyFileSync(join(ROOT, CHECKER), put(CHECKER, ''));
  copyFileSync(join(ROOT, 'tools/claim-review.mjs'), put('tools/claim-review.mjs', ''));
  const registryPath = 'src/core/domain/evidence/main.js';
  put(registryPath, "export const REFERENCES = [{ id: 'strong', type: 'guideline-international', url: 'https://example.org/guideline' }];");
  const policyPath = 'src/core/domain/evidence/claims-policy.json';
  put(policyPath, load(policyPath));
  put('package.json', { type: 'module' });
  const graph = load('node.tasks.json');
  graph.tasks = graph.tasks.filter((task) => ['ROOT-12', 'ROOT-16'].includes(task.task_key));
  const release = graph.tasks.find((task) => task.task_key === 'ROOT-16');
  const clinical = graph.tasks.find((task) => task.task_key === 'ROOT-12');
  const art = load('src/ui/node.tasks.json').tasks.find((task) => task.task_key === 'UI-17');
  graph.tasks.push(art);
  graph.navigation.modules = [{ path: 'node.tasks.json', taskIds: graph.tasks.map((task) => task.task_id) }];
  for (const task of graph.tasks) task.dependencies = [];
  const close = (task) => {
    task.status = 'Done';
    task.progress_percentage = 100;
    task.verification.evidence = { result: 'pass' };
  };
  close(clinical);
  close(art);
  graph.project.definition_of_done.release_evidence_tasks = ['UI-17'];
  graph.project.closure = { sign_off_by: 'fixture', sign_off_date: '2026-12-04', release_version: 'fixture-1' };
  art.verification.evidence = { result: 'pass', date: '2026-12-04', reviewer: 'fixture', version: 'fixture-1', report: 'reports/fixture.md' };
  put('reports/fixture.md', '# Resultados de aceptación');
  put('node.tasks.json', graph);
  const registry = { units: [
    { id: 'core.fixture', layer: 'core/domain', path: 'src/core/domain/fixture' },
    { id: 'ui.pwa', lifecycle: 'active_development' }
  ] };
  put('src/registry.json', registry);
  const claims = { claims: [{ id: 'TEST-01', validation: { status: 'discrepancy' }, clinical_review: { status: 'changes-requested' } }] };
  const images = { images: [{ path: 'images/fixture.webp', status: 'ready', clinicalReview: 'pending' }] };
  put('src/core/domain/fixture/claims.json', claims);
  put('src/ui/pwa/images/images.json', images);
  put('src/ui/pwa/manifest.json', { lifecycle: 'active_development' });

  let checked = run(folder, '--ready-for-release');
  assert.equal(checked.status, 1, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /ROOT-12: 0\/1/);
  assert.match(checked.stdout, /UI-17: 0\/1/);
  claims.claims[0].clinical_review = { status: 'approved', reviewer: 'fixture', date: '2026-12-04' };
  images.images[0].clinicalReview = 'approved';
  put('src/core/domain/fixture/claims.json', claims);
  put('src/ui/pwa/images/images.json', images);
  put('src/ui/pwa/images/fixture.webp', 'fixture');
  checked = run(folder, '--ready-for-release');
  assert.equal(checked.status, 1, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /discrepancias documentales abiertas: TEST-01/);
  const claim = claims.claims[0];
  claim.validation.status = 'validated';
  put('src/core/domain/fixture/claims.json', claims);
  checked = run(folder, '--ready-for-release');
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);

  claim.clinical_review = { status: 'pending' };
  claim.sources = [{ ref: 'strong', role: 'primary', locator: 'Section 1', checked: '2026-12-04', verification: 'abstract', agreement: 'agrees' }];
  put('src/core/domain/fixture/claims.json', claims);
  checked = run(folder);
  assert.match(checked.stdout, /TEST-01 \(needs-review\)/);
  claim.sources[0].verification = 'guideline-text';
  claim.sources[0].agreement = 'partial';
  put('src/core/domain/fixture/claims.json', claims);
  assert.match(run(folder).stdout, /TEST-01 \(needs-review\)/);
  claim.sources[0].agreement = 'agrees';
  claim.clinical_review.status = 'changes-requested';
  put('src/core/domain/fixture/claims.json', claims);
  assert.match(run(folder).stdout, /TEST-01 \(changes-requested\)/);
  claim.clinical_review.status = 'pending';
  put('src/core/domain/fixture/claims.json', claims);
  checked = run(folder, '--ready-for-release');
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  const validEvidence = { ...art.verification.evidence };
  for (const invalid of [
    { report: 'reports/missing.md' },
    { report: 'reports/../package.json' },
    { version: 'fixture-previous' },
    { date: '2026-02-30' },
    { reviewer: '' }
  ]) {
    art.verification.evidence = { ...validEvidence, ...invalid };
    put('node.tasks.json', graph);
    checked = run(folder, '--ready-for-release');
    assert.equal(checked.status, 1, checked.stdout + checked.stderr);
    assert.match(checked.stdout, /UI-17: falta evidencia de aceptación/);
  }
  art.verification.evidence = validEvidence;
  const closure = graph.project.closure;
  graph.project.closure = {};
  put('node.tasks.json', graph);
  checked = run(folder);
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
  graph.project.closure = closure;

  close(release);
  graph.project.status = 'Completed';
  put('node.tasks.json', graph);
  checked = run(folder, '--require-complete');
  assert.equal(checked.status, 1, checked.stdout + checked.stderr);
  assert.match(checked.stdout, /ui\.pwa debe estar stable/);
  registry.units[1].lifecycle = 'stable';
  put('src/registry.json', registry);
  put('src/ui/pwa/manifest.json', { lifecycle: 'stable' });
  checked = run(folder, '--require-complete');
  assert.equal(checked.status, 0, checked.stdout + checked.stderr);
});

test('static build refreshes the worker version when an offline asset changes', (t) => {
  const { folder, put } = fixture(t);
  for (const path of BROWSER_PATHS) put(`${path}/sample.js`, '// fixture');
  put('src/ui/pwa/sw.js', "const CACHE_VERSION = '%%BUILD_VERSION%%';");
  const art = 'src/ui/pwa/images/images.json';
  put(art, { images: [{ clinicalReview: 'pending' }] });
  const buildWorker = () => readFileSync(join(build({ root: folder }).outDir, 'src/ui/pwa/sw.js'), 'utf8');
  const initial = buildWorker();
  assert.match(initial, /'[a-f0-9]{64}'/);
  assert.equal(buildWorker(), initial);
  put(art, { images: [{ clinicalReview: 'approved' }] });
  assert.notEqual(buildWorker(), initial);
});

test('static build refuses a dist directory redirected by a filesystem link', (t) => {
  const { folder, put } = fixture(t);
  for (const path of BROWSER_PATHS) put(`${path}/sample.js`, '// fixture');
  const marker = put('keep/marker.txt', 'preserve');
  symlinkSync(resolve(folder, 'keep'), join(folder, 'dist'), 'junction');
  assert.throws(() => build({ root: folder }), { code: 'UNSAFE_OUTPUT' });
  assert.equal(readFileSync(marker, 'utf8'), 'preserve');
});
