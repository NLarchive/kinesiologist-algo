// app.assessment_service — Ring 2 (application/services).
// Use-case layer: orchestrates the pure domain algorithms and turns their results into
// uniform, UI-ready view models with the supporting bibliography attached.
// Imports: core/domain only. The storage port is injected (never an adapter import).

import { referencesFor, REFERENCES, EVIDENCE_TYPES, formatVancouver } from '../../../core/domain/evidence/main.js';
import * as vitals from '../../../core/domain/vital-signs/main.js';
import * as tal from '../../../core/domain/tal-score/main.js';
import * as triage from '../../../core/domain/triage/main.js';
import * as bql from '../../../core/domain/bronchiolitis-pathway/main.js';
import * as sbo from '../../../core/domain/sbo-pathway/main.js';
import * as clearance from '../../../core/domain/airway-clearance/main.js';
import * as oxygen from '../../../core/domain/oxygen-therapy/main.js';
import * as discharge from '../../../core/domain/discharge/main.js';
import * as guidance from '../../../core/domain/clinical-guidance/main.js';
import * as signs from '../../../core/domain/clinical-signs/main.js';
import * as report from '../../../core/domain/encounter-report/main.js';
import { CLAIMS_BY_UNIT } from '../../../core/domain/evidence/claims-index.js';

export const DISCLAIMER = 'Herramienta de apoyo a la decisión clínica basada en guías internacionales publicadas. No reemplaza el juicio clínico, la evaluación médica ni los protocolos locales.';

const LABELS = Object.freeze({
  rojo: 'Rojo · inmediato',
  amarillo: 'Amarillo · prioritario',
  verde: 'Verde · estable',
  info: 'Información'
});

const UNIT_OF_KIND = {
  triage: 'core.triage', vitals: 'core.vital_signs', tal: 'core.tal_score', tal_compare: 'core.tal_score',
  bronchiolitis: 'core.bronchiolitis_pathway', sbo: 'core.sbo_pathway', clearance: 'core.airway_clearance',
  oxygen: 'core.oxygen_therapy', hfnc: 'core.oxygen_therapy', hfnc_response: 'core.oxygen_therapy', discharge: 'core.discharge'
};

// "Next steps" for the state a result establishes (core.clinical_guidance). Bronchiolitis states
// also list the treatments NOT recommended (owned by core.bronchiolitis_pathway, claim BQL-08).
export function guidanceView(state) {
  const g = guidance.guidanceFor(state);
  const avoid = state.startsWith('bql_') || state === 'hipoxemia_o2'
    ? bql.NOT_RECOMMENDED.map((n) => ({ text: n.item, sources: n.sources })) : [];
  const ids = [...new Set([...g.sources, ...avoid.flatMap((a) => a.sources)])];
  const claims = (CLAIMS_BY_UNIT['core.clinical_guidance'] || []).filter((c) => g.claims.includes(c.id));
  return { ...g, avoid, citations: referencesFor(ids), claims };
}

function stateGuidance(kind, data) {
  try {
    const state = data ? guidance.stateFor(kind, data) : null;
    return state ? guidanceView(state) : null;
  } catch { return null; }
}

function view(kind, level, headline, { details = [], actions = [], cautions = [], citations = [], data = null } = {}) {
  const claims = CLAIMS_BY_UNIT[UNIT_OF_KIND[kind]] || [];
  return { kind, badge: { level, label: LABELS[level] }, headline, details, actions, cautions, citations: referencesFor(citations), claims, data, guidance: stateGuidance(kind, data) };
}

const SEVERITY_LEVEL = { leve: 'verde', moderada: 'amarillo', grave: 'rojo' };

export function viewTriage(input) {
  const r = triage.assessTriage(input);
  return view('triage', r.level, r.kinesiologyAllowedNow ? 'Puede continuar evaluación kinésica' : 'Estabilización médica inmediata: no iniciar kinesiterapia', {
    details: r.reasons.length ? r.reasons : ['TEP normal, sin banderas rojas ni factores de riesgo marcados'],
    actions: r.actions,
    citations: triage.CITATIONS,
    data: r
  });
}

export function viewVitals(ageMonths, v) {
  const r = vitals.classifyVitals(ageMonths, v);
  const details = [];
  if (r.rr) details.push(`FR ${r.rr.value} rpm · banda ${r.band} · ${r.rr.centile} (p50 ${r.rr.p50}, p90 ${r.rr.p90}, p99 ${r.rr.p99})`);
  if (r.hr) details.push(`FC ${r.hr.value} lpm · banda ${r.band} · ${r.hr.centile} (p50 ${r.hr.p50}, p90 ${r.hr.p90}, p99 ${r.hr.p99})`);
  const FLAG_TEXT = {
    taquipnea_sobre_p99: 'FR sobre p99 para la edad',
    taquipnea_sobre_p90: 'FR sobre p90 para la edad',
    bradipnea_bajo_p1: 'FR bajo p1: riesgo de agotamiento',
    nice_fr_mayor_70: 'FR > 70: dificultad respiratoria grave (NICE, derivación inmediata)',
    nice_fr_mayor_60: 'FR > 60: considerar derivación (NICE)',
    taquicardia_sobre_p99: 'FC sobre p99 para la edad',
    taquicardia_sobre_p90: 'FC sobre p90 para la edad',
    bradicardia_bajo_p1: 'FC bajo p1: bradicardia'
  };
  return view('vitals', r.level, r.flags.length ? 'Signos vitales fuera de rango' : 'Signos vitales dentro de rango esperado', {
    details,
    cautions: r.flags.map((f) => FLAG_TEXT[f]),
    citations: vitals.CITATIONS,
    data: r
  });
}

export function viewTal(input) {
  const r = tal.computeModifiedTal(input);
  const i = r.items;
  return view('tal', SEVERITY_LEVEL[r.severity], `Tal modificado ${r.total}/12 · obstrucción ${r.severity}`, {
    details: [
      `FR: ${i.respiratoryRate} · Sibilancias: ${i.wheeze} · ${r.variant === 'spo2' ? 'SpO2' : 'Cianosis'}: ${i.oxygenation} · Retracción: ${i.retractions}`,
      'Cortes: ≤ 5 leve · 6-8 moderada · ≥ 9 grave'
    ],
    cautions: r.warnings,
    citations: tal.CITATIONS,
    data: r
  });
}

export function viewTalCompare(before, after) {
  const r = tal.compareTal(before, after);
  const delta = r.delta > 0 ? `+${r.delta}` : r.delta;
  return view('tal_compare', 'info', `Cambio de puntaje de Tal (Δ ${delta})`, {
    details: [`Tal inicial ${r.before}/12 y posterior ${r.after}/12. Compare con la evaluación clínica y, si es posible, con el mismo evaluador.`],
    citations: ['GOLAN-TRIPTO-2018', 'LUARTE-2019', 'MINSAL-2024-BQL'],
    data: r
  });
}

const DISPOSITION = {
  escalar_alta_complejidad: ['rojo', 'Insuficiencia respiratoria inminente: escalar (CPAP / UPC)'],
  derivacion_emergencia: ['rojo', 'Derivación inmediata a urgencia hospitalaria'],
  hospitalizar: ['amarillo', 'Criterio de hospitalización'],
  considerar_derivacion: ['amarillo', 'Considerar derivación a hospital'],
  alta_domicilio: ['verde', 'Manejo en domicilio con información de alarma']
};

export function viewBronchiolitis(input) {
  const r = bql.bronchiolitisDisposition(input);
  const [level, headline] = DISPOSITION[r.disposition];
  return view('bronchiolitis', level, headline, {
    details: [...r.escalationReasons, ...r.immediateReferralReasons, ...r.admissionReasons, ...r.considerReferralReasons,
      `Umbral de SpO2 aplicado: ${r.saturationThreshold}%`, r.oxygen.indicated ? `Oxígeno indicado: ${r.oxygen.reason}. ${r.oxygen.target}` : r.oxygen.reason,
      ...(r.capillaryBloodGas ? ['Considerar gas capilar (NICE NG9 1.4.10)'] : [])],
    actions: r.nextSteps,
    cautions: [...r.warnings, 'No recomendado: ' + r.notRecommended.join(' · '), `Comparador MINSAL 2024 (criterios de hospitalización en urgencia): ${{ hospitalizar: 'criterio de hospitalización', sin_criterio_registrado: 'sin criterio entre los datos registrados', confirmar_primer_episodio: 'confirmar primer episodio', fuera_de_ambito: 'fuera del ámbito' }[r.localComparator.result]}. DIPRECE informa revisión jurídica del documento.`],
    citations: bql.CITATIONS,
    data: r
  });
}

const SBO_HEADLINES = {
  usar_via_bronquiolitis: ['info', '< 12 meses, primer episodio: usar vía de bronquiolitis'],
  traslado_inmediato_hospital: ['rojo', 'Traslado inmediato a hospital'],
  escalar_evaluacion_hospitalaria: ['rojo', 'Evaluación médica hospitalaria inmediata'],
  tratar_y_observar_1h: ['verde', 'Evaluar tratamiento inicial y respuesta'],
  tratar_1a_hora_reevaluar: ['amarillo', 'Evaluar tratamiento inicial y respuesta'],
  mejoria_continuar_observacion: ['amarillo', 'Mejoría: continuar observación'],
  registrar_respuesta: ['info', 'Registrar respuesta al tratamiento'],
  sin_respuesta_considerar_ingreso: ['rojo', 'Considerar hospitalización'],
  estable_evaluar_alta: ['verde', 'Estable: evaluar alta'],
  derivar_hospital: ['rojo', 'Sin respuesta en 3-4 h: derivar a hospital']
};

export function viewSbo(input) {
  const r = sbo.sboStep(input);
  const [level, headline] = SBO_HEADLINES[r.decision];
  return view('sbo', level, headline, {
    details: [r.severity ? `Gravedad (GINA 2026): ${r.severity}` : null, ...r.severeFeatures.map((x) => `Signo de gravedad: ${x}`), ...r.transferReasons.map((x) => `Criterio de alarma: ${x}`), r.oxygen, r.next ? `Siguiente reevaluación: ${r.next}` : null].filter(Boolean),
    actions: r.actions,
    cautions: r.cautions,
    citations: sbo.CITATIONS,
    data: { ...r, schedule: [] }
  });
}

export function viewClearance(input) {
  const r = clearance.selectAirwayClearance(input);
  const level = { no_ahora: 'rojo', diferir: 'rojo', no_indicada: 'info', sin_recomendacion_internacional: 'info', evaluacion_kinesica_por_comorbilidad: 'amarillo' }[r.decision];
  const headline = {
    no_ahora: 'No realizar kinesiterapia ahora',
    diferir: 'Diferir kinesiterapia: priorizar manejo médico',
    no_indicada: 'Kinesiterapia torácica no indicada',
    sin_recomendacion_internacional: 'Sin recomendación internacional de kinesiterapia',
    evaluacion_kinesica_por_comorbilidad: 'Evaluación kinésica por comorbilidad'
  }[r.decision];
  return view('clearance', level, headline, {
    details: [...r.rationale, ...r.techniques.map((t) => `${t.name}: ${t.evidence}`)],
    actions: r.upperAirway,
    cautions: [...r.contraindicated.map((c) => `No usar: ${c}`), ...r.localComparator],
    citations: clearance.CITATIONS,
    data: r
  });
}

export function viewOxygen(input) {
  const r = oxygen.oxygenPlan(input);
  const level = r.escalation ? 'rojo' : r.startOxygen ? 'amarillo' : r.assessAwake ? 'info' : 'verde';
  return view('oxygen', level, r.escalation ? 'Escalar atención' : r.startOxygen ? 'Iniciar/mantener oxígeno' : r.assessAwake ? 'Medir SpO2 despierto' : 'Oxígeno no indicado por saturación', {
    details: [r.rule, ...r.reasons, `Dispositivo: ${r.device}`, `Objetivo: ${r.target}`, ...(r.capillaryBloodGas ? ['Considerar gas capilar (NICE NG9 1.4.10)'] : [])],
    actions: r.escalation ? [r.escalation] : [],
    cautions: r.notes,
    citations: oxygen.CITATIONS,
    data: r
  });
}

export function viewHfnc(input) {
  const elig = oxygen.hfncEligibility(input);
  const settings = input.weightKg != null ? oxygen.hfncSettings(input.weightKg) : null;
  const details = [...elig.reasons];
  if (settings && elig.eligible) details.push(`Flujo inicial: ${settings.flowLpm} L/min (${settings.flowRule}) · ${settings.fio2}`);
  const level = ['no_cnaf_escalar', 'no_iniciar_cnaf'].includes(elig.recommendation) ? 'rojo' : elig.eligible || elig.recommendation === 'consultar_antes_cnaf' ? 'amarillo' : 'info';
  const headline = { considerar_cnaf: 'Considerar CNAF', considerar_cnaf_antes_de_cpap: 'Considerar CNAF antes de CPAP', bajo_flujo_primero: 'Bajo flujo primero (CNAF no es primera línea)', no_usar_cnaf: 'No usar CNAF de rutina', no_cnaf_escalar: 'Escalar atención de inmediato', no_iniciar_cnaf: 'Contraindicación: no iniciar CNAF', consultar_antes_cnaf: 'Consultar al especialista antes de iniciar CNAF' }[elig.recommendation];
  return view('hfnc', level, headline, {
    details,
    actions: elig.eligible ? ['Reevaluar FR, FC y PEWS dentro de 4-5 h; escalar en cualquier momento si hay dificultad grave'] : [],
    cautions: settings ? settings.notes : [],
    citations: oxygen.CITATIONS,
    data: { eligibility: elig, settings }
  });
}

export function viewHfncResponse(input) {
  const r = oxygen.hfncResponse(input);
  const level = r.decision === 'responde_mantener' ? 'verde' : r.decision === 'reevaluar_4_5h' ? 'amarillo' : 'rojo';
  return view('hfnc_response', level, r.action, {
    details: [`Criterios de falla Franklin presentes: ${r.franklinCount}/4`, `Mejoría (FR, FC o PEWS): ${r.improving ? 'sí' : 'no'}`, ...(r.sfRatio != null ? [`SpO2/FiO2: ${r.sfRatio} (informativo)`] : [])],
    cautions: [r.sfNote],
    citations: ['PREDICT-2025', 'FRANKLIN-2018', 'SANTOS-2024'],
    data: r
  });
}

export function viewDischarge(input) {
  const r = discharge.dischargeReadiness(input);
  return view('discharge', r.ready ? 'verde' : 'amarillo', r.ready ? 'Cumple criterios de alta' : 'Aún no cumple criterios de alta', {
    details: [...(r.ready ? [r.followUp] : r.unmet), ...(r.observation ? [`Observación: ${r.observation}`] : [])],
    actions: r.caregiverRedFlags.map((f) => `Consultar si: ${f}`),
    citations: discharge.CITATIONS,
    data: r
  });
}

export function catalog() {
  return {
    redFlags: triage.RED_FLAGS,
    riskFactors: triage.RISK_FACTORS,
    talDescriptors: tal.ITEM_DESCRIPTORS,
    hfncContraindications: oxygen.HFNC_CONTRAINDICATIONS,
    hfncSafety: oxygen.HFNC_SAFETY,
    educationItems: discharge.EDUCATION_ITEMS,
    caregiverRedFlags: discharge.CAREGIVER_RED_FLAGS,
    vitalBands: vitals.listBands()
  };
}

export function bibliography() {
  const usedBy = {
    'Triage (TEP)': triage.CITATIONS,
    'Signos vitales': vitals.CITATIONS,
    'Tal modificado': tal.CITATIONS,
    'Bronquiolitis': bql.CITATIONS,
    'Sibilancias ≤ 5 años (SBO)': sbo.CITATIONS,
    'Desobstrucción': clearance.CITATIONS,
    'Oxígeno y CNAF': oxygen.CITATIONS,
    'Alta y educación': discharge.CITATIONS,
    'Guía por estado': guidance.CITATIONS,
    'Signos clínicos': signs.CITATIONS,
    'Informe de atención': report.CITATIONS
  };
  return REFERENCES.map((r, n) => ({
    n: n + 1,
    id: r.id,
    typeLabel: EVIDENCE_TYPES[r.type],
    citation: formatVancouver(r),
    link: r.doi ? `https://doi.org/${r.doi}` : r.url,
    note: r.note || null,
    usedBy: Object.entries(usedBy).filter(([, ids]) => ids.includes(r.id)).map(([k]) => k)
  }));
}

export function buildEncounterSummary(steps) {
  if (!steps || typeof steps !== 'object') {
    const err = new Error('Pasos del encuentro requeridos');
    err.code = 'INVALID_INPUT';
    throw err;
  }
  const lines = ['RESUMEN DE EVALUACIÓN KINÉSICA (apoyo a la decisión)'];
  const order = ['triage', 'vitals', 'tal', 'bronchiolitis', 'sbo', 'clearance', 'oxygen', 'hfnc', 'discharge'];
  for (const k of order) {
    const v = steps[k];
    if (!v) continue;
    lines.push(`- ${k.toUpperCase()}: [${v.badge.label}] ${v.headline}`);
    for (const d of v.details.slice(0, 3)) lines.push(`    · ${d}`);
    if (v.guidance) lines.push(`    → Próximos pasos: ${v.guidance.title} (diferenciales: ${v.guidance.differentials.slice(0, 3).map((x) => x.name).join('; ')})`);
  }
  lines.push(DISCLAIMER);
  return lines.join('\n');
}

const KIND_TITLE = {
  triage: 'Triage', vitals: 'Signos vitales', tal: 'Escala de Tal', tal_compare: 'Cambio de puntaje (Tal antes/después)', bronchiolitis: 'Bronquiolitis',
  sbo: 'Sibilancias ≤ 5 años', clearance: 'Desobstrucción', oxygen: 'Oxígeno', hfnc: 'CNAF', hfnc_response: 'Respuesta a CNAF', discharge: 'Alta'
};
const REPORT_ORDER = ['triage', 'vitals', 'tal', 'tal_compare', 'bronchiolitis', 'sbo', 'clearance', 'oxygen', 'hfnc', 'hfnc_response', 'discharge'];

// Pre-filled report values from the views of the session (plain results only).
export function reportPrefill(views = {}) {
  const data = Object.fromEntries(Object.entries(views || {}).filter(([, v]) => v && v.data).map(([k, v]) => [k, v.data]));
  return report.prefillFromResults(data);
}

// Encounter report: official variables (DS 41/2012 art. 6) + session findings + per-state guidance.
// `values` come from the UI form and are never persisted.
export function viewReport({ values = {}, views = {}, generatedAt } = {}) {
  const merged = { ...reportPrefill(views), ...values };
  const ordered = REPORT_ORDER.filter((k) => views && views[k]).map((k) => views[k]);
  const findings = ordered.map((v) => ({ kind: v.kind, badge: v.badge.label, level: v.badge.level, title: KIND_TITLE[v.kind] || v.kind, headline: v.headline, details: v.details.slice(0, 4) }));
  const seen = new Set();
  const guidanceList = ordered.map((v) => v.guidance).filter((g) => g && !seen.has(g.state) && seen.add(g.state));
  const r = report.buildReport({ values: merged, findings, guidance: guidanceList, generatedAt });
  return { ...r, text: report.reportToText(r), disclaimer: DISCLAIMER, citations: referencesFor(report.CITATIONS) };
}

const WRAP = {
  triage: viewTriage, tal: viewTal, bronchiolitis: viewBronchiolitis, sbo: viewSbo,
  clearance: viewClearance, oxygen: viewOxygen, hfnc: viewHfnc, hfncResponse: viewHfncResponse, discharge: viewDischarge
};

// Service factory. `storage` must satisfy ports.storage_port (get/set/remove/keys).
export function createAssessmentService({ storage = null } = {}) {
  const safe = (fn) => (...args) => {
    try { return { ok: true, view: fn(...args) }; } catch (e) {
      return { ok: false, error: { code: e.code || 'UNEXPECTED', message: e.message } };
    }
  };
  const svc = Object.fromEntries(Object.entries(WRAP).map(([k, fn]) => [k, safe(fn)]));
  svc.vitals = safe(viewVitals);
  svc.talCompare = safe(viewTalCompare);
  svc.catalog = catalog;
  svc.bibliography = bibliography;
  svc.summary = safe(buildEncounterSummary);
  svc.disclaimer = DISCLAIMER;
  svc.guidance = safe(guidanceView);
  svc.guidanceStates = guidance.listStates;
  svc.signs = signs.listSigns;
  svc.signsForRoute = (route) => { try { return signs.signsForRoute(route); } catch { return []; } };
  svc.reportTemplate = report.reportTemplate;
  svc.report = safe(viewReport);
  svc.getPreference = (key, fallback = null) => {
    if (!storage) return fallback;
    try { return storage.get(`pref.${key}`) ?? fallback; } catch { return fallback; }
  };
  svc.setPreference = (key, value) => {
    if (!storage) return false;
    try { storage.set(`pref.${key}`, String(value)); return true; } catch { return false; }
  };
  return svc;
}

// Use case "remember a display preference" exercised through the injected port.
export function preferencesRoundTrip(storage, key, value) {
  const svc = createAssessmentService({ storage });
  const saved = svc.setPreference(key, value);
  return { saved, read: svc.getPreference(key), fallback: createAssessmentService().getPreference(key, 'sin-puerto') };
}
