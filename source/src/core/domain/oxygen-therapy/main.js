// core.oxygen_therapy — Ring 0 (core/domain). Zero imports.
// Oxygen thresholds and high-flow nasal cannula (HFNC) decisions from international sources:
// NICE NG9 (2021 thresholds), PREDICT 2025 (R12, R14, Figure 3), Franklin NEJM 2018 (failure
// criteria), BIDS 2015 (90% target), GINA 2026 (wheeze target ≥ 92%). MINSAL kept as comparator.

export const CITATIONS = ['NICE-NG9', 'PREDICT-2025', 'FRANKLIN-2018', 'KEPREOTES-2017', 'CUNNINGHAM-2015', 'AAP-2014', 'GINA-2026', 'CHQ-NHF-2025', 'SANTOS-2024', 'PARIS-2015', 'MINSAL-2024-BQL'];

const CONDITIONS = ['bronquiolitis', 'sibilancias'];

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

function num(v, lo, hi, name) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) fail('INVALID_INPUT', `${name} fuera de rango (${lo}-${hi})`);
  return v;
}

// @claim O2-01 @claim O2-02
export function oxygenThreshold({ condition = 'bronquiolitis', ageMonths, ageWeeks, comorbidity = false }) {
  if (!CONDITIONS.includes(condition)) fail('INVALID_INPUT', `condition: ${CONDITIONS.join('|')}`);
  if (condition === 'sibilancias') return { start: 92, target: 92, rule: 'GINA 2026 (≤ 5 años): iniciar si SpO2 < 92% despierto; objetivo con oxígeno ≥ 92%' };
  const ageUncertain = ageWeeks == null && num(ageMonths, 0, 72, 'Edad (meses)') <= 2;
  const under6Weeks = ageWeeks != null && num(ageWeeks, 0, 320, 'Edad (semanas)') < 6;
  const t = under6Weeks || ageUncertain || comorbidity ? 92 : 90;
  const reason = under6Weeks ? '< 6 semanas' : comorbidity ? 'condición de base' :
    ageUncertain ? 'hasta 2 meses sin semanas confirmadas: verificar edad' : '≥ 6 semanas sin comorbilidad';
  return { start: t, target: t, rule: `NICE 2021 / PREDICT 2025: oxígeno si SpO2 persistente < ${t}% (${reason})` };
}

export function oxygenPlan(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const spo2 = num(input.spo2, 50, 100, 'SpO2');
  const th = oxygenThreshold(input);
  const onOxygen = input.onOxygen === true;
  const condition = input.condition || 'bronquiolitis';
  const assessAwake = condition === 'sibilancias' && input.sleeping === true && !onOxygen;
  const plan = { condition, startOxygen: (!assessAwake && spo2 < th.start) || onOxygen, assessAwake, threshold: th.start, rule: th.rule, reasons: [], device: null, target: null, escalation: null, capillaryBloodGas: false, notes: [] };
  if (assessAwake) plan.reasons.push('Medir SpO2 despierto para decidir inicio de oxígeno.');
  if (!assessAwake && spo2 < th.start) plan.reasons.push(`SpO2 ${spo2}% < ${th.start}%`);
  // @claim O2-03
  if (condition === 'bronquiolitis' && input.respiratoryDistress === true && spo2 >= th.start) plan.notes.push('No usar oxígeno solo por trabajo respiratorio aumentado (PREDICT 2025 R12a).');
  plan.device = 'Cánula nasal de bajo flujo; titular para mantener el objetivo';
  plan.target = `SpO2 ≥ ${th.target}%`;
  if (condition === 'bronquiolitis') {
    // Bronchiolitis-only evidence and local comparator (they do not apply to wheeze ≤ 5 years).
    plan.notes.push('Evidencia: BIDS (ECA) mostró que un objetivo ≥ 90% es tan seguro como ≥ 94% en lactantes ≥ 6 semanas hospitalizados por bronquiolitis.');
    plan.notes.push('Comparador local MINSAL 2024: iniciar O2 con SpO2 ≤ 93% o dificultad respiratoria.');
  }
  // @claim O2-04
  const fio2 = input.fio2 == null ? null : num(input.fio2, 21, 100, 'FiO2');
  const suspectedFailure = condition === 'bronquiolitis' && input.suspectedRespiratoryFailure === true;
  plan.capillaryBloodGas = condition === 'bronquiolitis' &&
    (suspectedFailure || (onOxygen && input.severeWorseningDistress === true && fio2 > 50));
  if (suspectedFailure) {
    plan.escalation = 'Sospecha de insuficiencia respiratoria inminente: escalar de inmediato para evaluación médica y considerar CPAP/UPC.';
  } else if (onOxygen && (spo2 < th.start || input.persistentDistress === true)) {
    plan.escalation = condition === 'bronquiolitis'
      ? 'Falla de oxígeno de bajo flujo: evaluar CNAF (si hipoxemia) o CPAP/UPC si hay insuficiencia respiratoria inminente.'
      : 'Hipoxemia o dificultad persistente con oxígeno: reevaluación médica urgente según la vía de sibilancias.';
  }
  return plan;
}

// @claim O2-05
export const HFNC_SAFETY = Object.freeze({
  no_iniciar: Object.freeze({
    altered_consciousness: 'Disminución de conciencia con protección de vía aérea comprometida',
    blocked_nares: 'Fosas nasales obstruidas por alteración anatómica',
    oropharyngeal_mucositis: 'Mucositis orofaríngea grave',
    nasopharyngeal_esophageal_trauma: 'Trauma o cirugía nasofaríngea o esofágica',
    untreated_pneumothorax: 'Neumotórax significativo sin tratar'
  }),
  consultar_especialista: Object.freeze({
    craniofacial_malformation: 'Malformación craneofacial: evaluar seguridad de vía aérea',
    apnoea_history: 'Apnea del sueño, apnea central grave o persistente: aprobación de especialista respiratorio o de sueño',
    upper_airway_or_cardiac_caution: 'Alteración de vía aérea superior o cardiopatía: valoración especializada'
  }),
  escalar: Object.freeze({
    impending_failure: 'Insuficiencia respiratoria inminente o deterioro durante CNAF',
    apnea: 'Apnea aguda',
    hemodynamic_instability: 'Inestabilidad hemodinámica',
    post_arrest: 'Paro cardiorrespiratorio recuperado'
  })
});
export const HFNC_CONTRAINDICATIONS = Object.freeze(Object.assign({}, ...Object.values(HFNC_SAFETY)));

// @claim O2-06
export function hfncEligibility(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const present = input.contraindications || [];
  for (const c of present) if (!HFNC_CONTRAINDICATIONS[c]) fail('INVALID_INPUT', `Contraindicación desconocida: ${c}`);
  const hypoxaemic = input.hypoxaemic === true;
  const failedLowFlow = input.failedLowFlow === true;
  const severe = input.severeDisease === true;
  const reasons = [];
  let recommendation;
  if (present.length) {
    if (present.some((c) => Object.hasOwn(HFNC_SAFETY.escalar, c))) recommendation = 'no_cnaf_escalar';
    else if (present.some((c) => Object.hasOwn(HFNC_SAFETY.no_iniciar, c))) recommendation = 'no_iniciar_cnaf';
    else recommendation = 'consultar_antes_cnaf';
    reasons.push(...present.map((c) => HFNC_CONTRAINDICATIONS[c]));
  } else if (hypoxaemic && failedLowFlow) {
    recommendation = 'considerar_cnaf';
    reasons.push('Hipoxémico que falló con oxígeno de bajo flujo (PREDICT 2025 R14iii, condicional).');
  } else if (severe) {
    recommendation = 'considerar_cnaf_antes_de_cpap';
    reasons.push('Enfermedad grave: considerar CNAF antes de CPAP (PREDICT 2025 R14iv, condicional).');
  } else if (hypoxaemic) {
    recommendation = 'bajo_flujo_primero';
    reasons.push('Moderada hipoxémica: CNAF no es primera línea; iniciar bajo flujo (PREDICT 2025 R14ii).');
  } else {
    recommendation = 'no_usar_cnaf';
    reasons.push('Leve/moderada sin hipoxemia: no usar CNAF de rutina (PREDICT 2025 R14i).');
  }
  return { eligible: recommendation.startsWith('considerar'), recommendation, reasons };
}

// @claim O2-07
export function hfncSettings(weightKg) {
  const w = num(weightKg, 1.5, 25, 'Peso (kg)');
  return {
    weightKg: w,
    flowLpm: Math.min(Math.round(w * 2 * 10) / 10, 25),
    flowRule: '2 L/kg/min, máximo 25 L/min (protocolo PARIS)',
    fio2: 'Titular FiO2 para mantener el umbral de SpO2',
    notes: ['Verificar límite máximo de flujo del equipo y protocolo local.']
  };
}

// @claim O2-08 @claim O2-09 @claim O2-10
export function hfncResponse(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const minutes = num(input.minutesOnHFNC, 0, 1440, 'Minutos en CNAF');
  const hrb = num(input.hrBefore, 30, 260, 'FC previa');
  const hra = num(input.hrAfter, 30, 260, 'FC actual');
  const rrb = num(input.rrBefore, 5, 150, 'FR previa');
  const rra = num(input.rrAfter, 5, 150, 'FR actual');
  const fio2 = num(input.fio2, 21, 100, 'FiO2 (%)');
  const spo2 = input.spo2 != null ? num(input.spo2, 50, 100, 'SpO2') : null;
  const pewsDrop = input.pewsBefore != null && input.pewsAfter != null ? input.pewsBefore - input.pewsAfter : null;

  const improving = hra < hrb || rra < rrb || (pewsDrop != null && pewsDrop > 0);
  const franklin = {
    tachycardiaPersists: hra >= hrb,
    tachypneaPersists: rra >= rrb,
    hypoxaemiaPersists: fio2 >= 40,
    earlyWarningTriggered: input.earlyWarningTriggered === true
  };
  const franklinCount = Object.values(franklin).filter(Boolean).length;

  let decision;
  if (input.severeDistress === true) decision = 'escalar_ahora';
  else if (franklinCount >= 3) decision = 'falla_escalar';
  else if (improving) decision = 'responde_mantener';
  else if (minutes < 240) decision = 'reevaluar_4_5h';
  else decision = 'sin_respuesta_escalar';

  const sfRatio = spo2 != null ? Math.round((spo2 / (fio2 / 100)) * 10) / 10 : null;
  return {
    improving,
    franklin,
    franklinCount,
    decision,
    sfRatio,
    sfNote: 'Razón SpO2/FiO2 informativa. En un estudio de bronquiolitis con CNAF, la discriminación de intubación a las 12 h fue baja (AUC 0,64).',
    action: {
      escalar_ahora: 'Dificultad respiratoria grave: escalar de inmediato (evaluación senior, CPAP/UPC).',
      falla_escalar: 'Cumple ≥ 3 de 4 criterios de falla (Franklin 2018): escalar el nivel de atención.',
      responde_mantener: 'Respuesta: descenso de FR, FC o PEWS. Mantener y planificar destete.',
      reevaluar_4_5h: 'Sin mejoría aún: reevaluar FR, FC y PEWS dentro de 4-5 h desde el inicio.',
      sin_respuesta_escalar: 'Sin descenso de FR, FC ni PEWS a las 4-5 h: escalar (evaluación senior, CPAP/UPC).'
    }[decision]
  };
}
