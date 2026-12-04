// workflows.urgent_care_encounter — Ring 4 (workflows). Composition only, no clinical logic.
// Runs a full urgent-care infant encounter through the registered units in the order declared
// in workflow.json: triage → vitals → Tal → pathway (bronchiolitis | SBO) → airway clearance →
// oxygen → discharge. A red triage halts the pipeline before any kinesiology step.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createAssessmentService } from '../../application/services/assessment-service/main.js';
import { assertValid } from '../../infrastructure/tools/schema-validator/main.js';
import { createEncounterState } from './state.js';

const here = dirname(fileURLToPath(import.meta.url));
const schema = JSON.parse(readFileSync(join(here, 'schema.json'), 'utf8'));
export const workflow = JSON.parse(readFileSync(join(here, 'workflow.json'), 'utf8'));

function unwrap(result, step) {
  if (!result.ok) {
    const err = new Error(`Paso ${step}: ${result.error.message}`);
    err.code = result.error.code;
    throw err;
  }
  return result.view;
}

export function runEncounter(encounter) {
  assertValid(schema.properties.input, encounter, 'Entrada del encuentro');
  const svc = createAssessmentService();
  const state = createEncounterState();
  const steps = {};

  state.go('triage');
  steps.triage = unwrap(svc.triage(encounter.triage), 'triage');
  if (steps.triage.badge.level === 'rojo') {
    state.go('halted');
    const out = { status: 'halted', path: state.history, levels: { triage: 'rojo' }, steps, summary: unwrap(svc.summary(steps), 'summary') };
    assertValid(schema.properties.output, out, 'Salida del encuentro');
    return out;
  }

  state.go('vitals');
  steps.vitals = unwrap(svc.vitals(encounter.ageMonths, encounter.vitals), 'vitals');

  state.go('tal');
  steps.tal = unwrap(svc.tal({ ageMonths: encounter.ageMonths, rr: encounter.vitals.rr, spo2: encounter.spo2, ...encounter.tal }), 'tal');
  const talTotal = steps.tal.data.total;

  let severity;
  if (encounter.diagnosis === 'bronquiolitis') {
    state.go('bronchiolitis');
    steps.bronchiolitis = unwrap(svc.bronchiolitis({ ageMonths: encounter.ageMonths, spo2: encounter.spo2, rr: encounter.vitals.rr, talLatest: talTotal, ...encounter.bronchiolitis }), 'bronchiolitis');
    severity = steps.tal.data.severity;
  } else {
    state.go('sbo');
    steps.sbo = unwrap(svc.sbo({ stage: 'inicial', ageMonths: encounter.ageMonths, spo2: encounter.spo2, rr: encounter.vitals.rr, hr: encounter.vitals.hr, ...encounter.sbo }), 'sbo');
    severity = steps.sbo.data.severity === 'riesgo_vital' ? 'grave' : steps.sbo.data.severity || steps.tal.data.severity;
  }

  state.go('clearance');
  steps.clearance = unwrap(svc.clearance({ diagnosis: encounter.diagnosis, severity, severeExacerbation: severity === 'grave', triageLevel: steps.triage.badge.level, ...encounter.clearance }), 'clearance');

  state.go('oxygen');
  steps.oxygen = unwrap(svc.oxygen({ condition: encounter.diagnosis === 'sbo' ? 'sibilancias' : 'bronquiolitis', ageMonths: encounter.ageMonths, spo2: encounter.spo2, ...encounter.oxygen }), 'oxygen');

  const pathway = steps.bronchiolitis || steps.sbo;
  const goingHome = steps.bronchiolitis && steps.bronchiolitis.data.disposition === 'alta_domicilio';
  if (goingHome && encounter.discharge) {
    state.go('discharge');
    steps.discharge = unwrap(svc.discharge({ context: 'urgencia', ageMonths: encounter.ageMonths, spo2: encounter.spo2, ...encounter.discharge }), 'discharge');
  }
  state.go('done');

  const levels = Object.fromEntries(Object.entries(steps).map(([k, v]) => [k, v.badge.level]));
  const out = {
    status: 'completed',
    path: state.history,
    disposition: pathway.data.disposition || pathway.data.decision,
    talTotal,
    levels,
    steps,
    guidanceStates: [...new Set(Object.values(steps).map((v) => v.guidance && v.guidance.state).filter(Boolean))],
    report: reportDigest(unwrap(svc.report({ views: steps }), 'report')),
    summary: unwrap(svc.summary(steps), 'summary')
  };
  assertValid(schema.properties.output, out, 'Salida del encuentro');
  return out;
}

// Pre-filled encounter report (official variables): only the clinical pre-fill and how many
// mandatory variables remain for the professional to complete (no patient data in the workflow).
function reportDigest(r) {
  const value = (id) => r.sections.flatMap((s) => s.rows).find((x) => x.id === id)?.value ?? null;
  return { diagnostico: value('diagnostico'), destino: value('destino'), missing: r.missing.length, findings: r.findings.length };
}
