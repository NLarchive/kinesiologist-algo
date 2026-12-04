#!/usr/bin/env node
// Validates the task graph: root node.tasks.json + every child node.tasks.json listed in
// navigation.modules. Checks template enums, required fields, dependency existence, acyclicity,
// FS ordering, Done-means-verified, parent↔child roll-up and project status.
// Prints open tasks. --ready-for-release checks prerequisites before closing ROOT-16.
// --require-complete checks the signed, closed project after ROOT-16 is recorded.
import { readFileSync, existsSync, realpathSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

import { REFERENCES } from '../src/core/domain/evidence/main.js';
import { claimReview, isClaimCleared } from './claim-review.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const requireComplete = process.argv.includes('--require-complete');
const requireReleaseReady = process.argv.includes('--ready-for-release');
const problems = [];
const load = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const rootGraph = load('node.tasks.json');
const E = rootGraph.enums;
const CLOSED = new Set(['Done', 'Cancelled']);

const graphs = new Map();
for (const mod of rootGraph.navigation.modules) {
  if (!existsSync(join(ROOT, mod.path))) { problems.push(`módulo inexistente ${mod.path}`); continue; }
  graphs.set(mod.path, { mod, g: mod.path === rootGraph.navigation.rootModule ? rootGraph : load(mod.path) });
}

function checkGraph(path, g) {
  const ids = new Map();
  if (g.template_type !== 'project_task_template' || g.version !== '3.3') problems.push(`${path}: template_type/version`);
  for (const t of g.tasks) {
    const tag = `${path}#${t.task_id}`;
    for (const f of ['task_id', 'task_name', 'start_date', 'end_date', 'due_date', 'priority', 'status', 'progress_percentage']) if (t[f] === undefined) problems.push(`${tag}: falta ${f}`);
    if (ids.has(t.task_id)) problems.push(`${tag}: task_id duplicado`);
    ids.set(t.task_id, t);
    if (!E.status.includes(t.status)) problems.push(`${tag}: status inválido ${t.status}`);
    if (!E.priority.includes(t.priority)) problems.push(`${tag}: priority inválida`);
    if (t.complexity && !E.complexity.includes(t.complexity)) problems.push(`${tag}: complexity inválida`);
    if (t.status === 'Done') {
      if (t.progress_percentage !== 100) problems.push(`${tag}: Done con progreso ${t.progress_percentage}`);
      if (!t.verification || !t.verification.commands || !t.verification.commands.length) problems.push(`${tag}: Done sin comandos de verificación`);
      else if (!t.verification.evidence || t.verification.evidence.result !== 'pass') problems.push(`${tag}: Done sin evidencia de verificación 'pass'`);
    }
    if (t.status === 'Blocked' && !t.blocker_reason) problems.push(`${tag}: Blocked sin blocker_reason`);
    if (t.needs_human && !t.help_needed) problems.push(`${tag}: needs_human sin help_needed`);
    for (const d of t.dependencies || []) if (!E.dependency_type.includes(d.type)) problems.push(`${tag}: tipo de dependencia inválido`);
  }
  return ids;
}

// Dependencies: same graph by default; `graph` points to another node.tasks.json (cross-graph edge).
function checkDependencies(path, g) {
  for (const t of g.tasks) for (const d of t.dependencies || []) {
    const where = d.graph || path;
    const p = index.get(where)?.get(d.predecessor_task_id);
    if (!p) problems.push(`${path}#${t.task_id}: predecesor inexistente ${where}#${d.predecessor_task_id}`);
    else if (d.type === 'FS' && t.status === 'Done' && !CLOSED.has(p.status)) problems.push(`${path}#${t.task_id}: Done antes que su predecesor FS ${where}#${p.task_id}`);
  }
}

function checkCycles() {
  const state = new Map();
  const visit = (path, id, stack) => {
    const task = index.get(path)?.get(id);
    if (!task) return;
    const key = `${path}#${id}`;
    if (state.get(key) === 1) { problems.push(`ciclo ${[...stack, key].join(' → ')}`); return; }
    if (state.get(key) === 2) return;
    state.set(key, 1);
    for (const d of task.dependencies || []) visit(d.graph || path, d.predecessor_task_id, [...stack, key]);
    state.set(key, 2);
  };
  for (const [path, ids] of index) for (const id of ids.keys()) visit(path, id, []);
}

function checkNavigation(path, mod, ids) {
  const listed = [...(mod.taskIds || [])].sort((a, b) => a - b).join(',');
  const actual = [...ids.keys()].sort((a, b) => a - b).join(',');
  if (listed !== actual) problems.push(`${path}: navigation.taskIds (${listed}) ≠ tareas (${actual})`);
}

const index = new Map();
for (const [path, { g }] of graphs) index.set(path, checkGraph(path, g));
for (const [path, { g, mod }] of graphs) {
  checkDependencies(path, g);
  checkNavigation(path, mod, index.get(path));
}
checkCycles();

// parent ↔ child roll-up
for (const [path, { g, mod }] of graphs) {
  if (path === rootGraph.navigation.rootModule) continue;
  const link = g.parent_link;
  if (!link) { problems.push(`${path}: falta parent_link`); continue; }
  const parentTask = index.get(link.graph)?.get(link.task_id);
  if (!parentTask) { problems.push(`${path}: parent_link apunta a tarea inexistente ${link.graph}#${link.task_id}`); continue; }
  if (parentTask.child_graph !== path) problems.push(`${link.graph}#${link.task_id}: child_graph debe ser ${path}`);
  const kids = g.tasks;
  const allClosed = kids.every((k) => CLOSED.has(k.status));
  if (allClosed && parentTask.status !== 'Done') problems.push(`${link.graph}#${link.task_id}: todas las subtareas cerradas pero el padre está ${parentTask.status}`);
  if (!allClosed && parentTask.status === 'Done') problems.push(`${link.graph}#${link.task_id}: Done con subtareas abiertas en ${path}`);
  const active = kids.filter((k) => k.status !== 'Cancelled');
  const avg = Math.round(active.reduce((s, k) => s + k.progress_percentage, 0) / Math.max(active.length, 1));
  if (Math.abs(avg - parentTask.progress_percentage) > 1) problems.push(`${link.graph}#${link.task_id}: progreso ${parentTask.progress_percentage}% ≠ promedio hijos ${avg}%`);
  if (mod.parent_task_id !== link.task_id) problems.push(`${path}: navigation.parent_task_id inconsistente`);
}

const all = [...graphs.entries()].flatMap(([path, { g }]) => g.tasks.map((t) => ({ path, t })));
const open = all.filter(({ t }) => !CLOSED.has(t.status));
const leafOpen = open.filter(({ t }) => !t.child_graph);
const complete = open.length === 0;
const release = rootGraph.tasks.find((t) => t.task_key === 'ROOT-16');
const closure = rootGraph.project.closure;
const signed = Boolean(closure?.sign_off_by?.trim() && closure?.sign_off_date?.trim());
const releaseReady = Boolean(release && signed && !open.some(({ t }) => t !== release));
const finalRelease = requireComplete || release?.status === 'Done';
const clinical = all.find(({ t }) => t.task_key === 'ROOT-12')?.t;
const artwork = all.find(({ t }) => t.task_key === 'UI-17')?.t;
const releaseCheck = requireReleaseReady || finalRelease;

if (releaseCheck || clinical?.status === 'Done') {
  const registry = load('src/registry.json');
  const claims = registry.units.filter((u) => u.layer === 'core/domain' && u.id !== 'core.evidence')
    .flatMap((u) => load(join(u.path, 'claims.json')).claims);
  const policy = load('src/core/domain/evidence/claims-policy.json');
  const references = new Map(REFERENCES.map((ref) => [ref.id, ref]));
  const reviews = claims.map((claim) => ({ id: claim.id, ...claimReview(claim, policy, references) }));
  const pending = reviews.filter((review) => !isClaimCleared(review));
  const discrepancies = reviews.filter((review) => review.status === 'discrepancy').map((review) => review.id);
  if (clinical?.status !== 'Done' || !claims.length || pending.length) {
    problems.push(`ROOT-12: ${claims.length - pending.length}/${claims.length} afirmaciones resueltas; se requiere tarea Done`);
  }
  if (pending.length) problems.push(`ROOT-12: ${pending.map((review) => `${review.id} (${review.status})`).join(', ')}`);
  if (discrepancies.length) problems.push(`ROOT-12: discrepancias documentales abiertas: ${discrepancies.join(', ')}`);
}
if (releaseCheck || artwork?.status === 'Done') {
  const images = load('src/ui/pwa/images/images.json').images;
  const approved = images.filter((img) => img.clinicalReview === 'approved' &&
    img.status === 'ready' && existsSync(join(ROOT, 'src/ui/pwa', img.path))).length;
  if (artwork?.status !== 'Done' || !images.length || approved !== images.length) {
    problems.push(`UI-17: ${approved}/${images.length} ilustraciones aprobadas y disponibles; se requiere tarea Done`);
  }
}
function isEvidenceReport(path) {
  if (typeof path !== 'string' || isAbsolute(path) || !path.startsWith('reports/')) return false;
  try {
    const target = realpathSync(resolve(ROOT, path));
    const rel = relative(realpathSync(ROOT), target).replaceAll('\\', '/');
    return rel.startsWith('reports/') && statSync(target).isFile() && statSync(target).size > 0;
  } catch {
    return false;
  }
}

if (releaseCheck) {
  const version = typeof closure?.release_version === 'string' ? closure.release_version.trim() : '';
  const requiredEvidence = rootGraph.project.definition_of_done?.release_evidence_tasks;
  if (!version) problems.push('ROOT-16: falta identificador de la versión candidata (project.closure.release_version)');
  if (!Array.isArray(requiredEvidence) || !requiredEvidence.length) problems.push('ROOT-16: falta la lista de evidencias de liberación');
  for (const key of Array.isArray(requiredEvidence) ? requiredEvidence : []) {
    const task = all.find(({ t }) => t.task_key === key)?.t;
    const evidence = task?.verification?.evidence;
    const validDate = typeof evidence?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(evidence.date) &&
      Number.isFinite(Date.parse(evidence.date)) && new Date(evidence.date).toISOString().slice(0, 10) === evidence.date;
    if (task?.status !== 'Done' || evidence?.result !== 'pass' || !version || evidence.version !== version ||
        typeof evidence.reviewer !== 'string' || !evidence.reviewer.trim() || !validDate || !isEvidenceReport(evidence.report)) {
      problems.push(`${key}: falta evidencia de aceptación de la versión candidata (responsable, fecha, resultado y archivo en reports/)`);
    }
  }
}
if (finalRelease) {
  const pwa = load('src/registry.json').units.find((u) => u.id === 'ui.pwa');
  if (pwa?.lifecycle !== 'stable' || load('src/ui/pwa/manifest.json').lifecycle !== 'stable') {
    problems.push('ROOT-16: ui.pwa debe estar stable en el registro y en el manifiesto de la unidad');
  }
}
if (complete && rootGraph.project.status !== 'Completed') problems.push('todas las tareas cerradas: project.status debe ser Completed');
if (!complete && rootGraph.project.status === 'Completed') problems.push('project.status Completed con tareas abiertas');
if (release?.status === 'Done' && !signed) problems.push('ROOT-16 cerrada sin firmante o fecha en project.closure');

if (problems.length) console.log('✗ grafo de tareas inválido:\n  ' + problems.join('\n  '));
else console.log(`✓ grafo de tareas válido: ${graphs.size} grafos, ${all.length} tareas (${all.length - open.length} cerradas, ${open.length} abiertas)`);
if (leafOpen.length) {
  console.log('\nTareas pendientes:');
  for (const { path, t } of leafOpen) console.log(`  · [${t.status}] ${t.task_key || path + '#' + t.task_id} ${t.task_name}${t.needs_human ? '  ← requiere ayuda: ' + t.help_needed : ''}`);
}
if (requireReleaseReady && !releaseReady) console.log('\n✗ --ready-for-release: quedan tareas previas o falta firma de cierre.');
if (requireComplete && (!complete || !signed)) console.log('\n✗ --require-complete: el proyecto aún no cumple la condición de término.');
process.exitCode = problems.length || (requireReleaseReady && !releaseReady) || (requireComplete && (!complete || !signed)) ? 1 : 0;
