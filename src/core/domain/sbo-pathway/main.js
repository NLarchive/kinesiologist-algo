// core.sbo_pathway — Ring 0 (core/domain). Zero imports.
// Acute wheezing / asthma exacerbation in children ≤ 5 years (síndrome bronquial obstructivo),
// following GINA 2026 chapter 12 (severity, immediate transfer, initial treatment and
// reassessment by setting, discharge). The MINSAL GES 2013 "hospitalización
// abreviada" protocol is shown only as a local comparator. Infants < 12 months with a first episode
// are redirected to the bronchiolitis pathway (PREDICT 2025 R8a: no beta-2 agonists < 12 months).
// Drugs and doses always require a medical order.

export const CITATIONS = ['GINA-2026', 'PREDICT-2025', 'FLEMING-2011', 'MINSAL-2013-GES-IRA'];

const SETTINGS = ['aps_sapu', 'hospital'];
const STAGES = ['inicial', 'hora1', 'hora3_4'];

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

// @claim SBO-02
export function severeFeatures(i) {
  const out = [];
  if (i.lifeThreateningConsciousness) out.push('Somnolencia o confusión');
  if (i.onOxygen !== true && i.spo2 != null && i.spo2 < 92) out.push('SpO2 < 92% en aire ambiente');
  if (i.speechWordsOnly || i.unableToSpeakOrDrink || i.unableToLieDown) out.push('Dificultad para hablar según su desarrollo, beber o acostarse');
  if (i.rr != null && i.rr > 40) out.push('FR > 40; interpretar según edad');
  if (i.centralCyanosis) out.push('Cianosis central');
  if (i.quietChest || i.inspiratoryWheezeOnly) out.push('Tórax silente con disnea o sibilancias solo inspiratorias');
  if (i.markedRetractions) out.push('Retracciones marcadas o uso de escalenos');
  if (i.pramScore >= 8 && i.ageMonths >= 24) out.push('PRAM ≥ 8 (desde 2 años)');
  return out;
}

function recordedSeverity(input) {
  const pram = input.pramScore;
  if (pram == null || input.ageMonths < 24) return input.assessedSeverity ?? null;
  if (pram >= 11) return 'riesgo_vital';
  if (pram >= 8) return 'grave';
  if (pram >= 4 && input.assessedSeverity !== 'grave' && input.assessedSeverity !== 'riesgo_vital') return 'moderada';
  return input.assessedSeverity ?? 'leve';
}

// @claim SBO-03
export function immediateTransfer(i) {
  const out = [];
  if (i.unableToSpeakOrDrink) out.push('No puede hablar ni beber');
  if (i.centralCyanosis) out.push('Cianosis');
  if (i.rr != null && i.rr > 40) out.push('FR > 40');
  if (i.onOxygen !== true && i.spo2 != null && i.spo2 < 92) out.push('SpO2 < 92% en aire ambiente');
  if (i.quietChest) out.push('Tórax silente durante la disnea');
  if (i.noResponseToInitialBronchodilator) out.push('Sin respuesta al tratamiento broncodilatador inicial administrado según pauta');
  if (i.persistentTachypneaAfter3Doses) out.push('Taquipnea persistente tras 3 dosis de salbutamol');
  if (i.setting !== 'hospital' && i.unsafeHome) out.push('Entorno limita el tratamiento agudo o el manejo seguro en casa');
  return out;
}

const ASSESSED_SEVERITIES = ['leve', 'moderada', 'grave', 'riesgo_vital'];

// @claim SBO-05
function initialMedicationPlan(severity, setting) {
  if (!severity) return ['Registrar la gravedad evaluada por el equipo tratante para mostrar la pauta inicial por contexto.'];
  if (severity === 'riesgo_vital') return [
    'Iniciar manejo médico inmediato con salbutamol, ipratropio, oxígeno y corticoide sistémico, con monitorización continua.',
    setting === 'hospital' ? 'Solicitar apoyo de cuidados intensivos pediátricos o anestesia.' : 'Gestionar traslado inmediato a urgencia hospitalaria.'
  ];
  const spacer = 'por aerocámara, 100 mcg por inhalación y una inhalación a la vez';
  if (severity === 'leve') return [
    `Salbutamol 4 inhalaciones ${spacer}. Reevaluar la respuesta y repetir una vez a los 30-60 min si se necesita.`
  ];
  const dose = severity === 'moderada' && setting === 'aps_sapu' ? '4' : '4-6';
  const timing = severity === 'grave' && setting === 'aps_sapu'
    ? 'Cada 20 min durante la estabilización y el traslado según indicación médica.'
    : 'Hasta 3 administraciones si se requieren, separadas por 20-30 min.';
  const ipratropium = setting === 'aps_sapu'
    ? 'Si está disponible, agregar ipratropio 4 inhalaciones (20 mcg por inhalación) con salbutamol hasta 3 veces si se requiere.'
    : 'Agregar ipratropio 4 inhalaciones (20 mcg por inhalación) o 250 mcg nebulizado con salbutamol hasta 3 veces, separadas por 20-30 min, según indicación.';
  return [
    `Salbutamol ${dose} inhalaciones ${spacer}, o 2,5 mg por nebulización. ${timing}`,
    ipratropium,
    'Iniciar corticoide sistémico según indicación: prednisolona oral 1-2 mg/kg (máximo 20 mg en menores de 2 años y 30 mg entre 2 y 5 años) o dexametasona oral 0,3-0,6 mg/kg (máximo 12 mg).'
  ];
}

export function sboStep(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const { stage, ageMonths, setting = 'aps_sapu', assessedSeverity } = input;
  if (assessedSeverity != null && !ASSESSED_SEVERITIES.includes(assessedSeverity)) fail('INVALID_INPUT', 'Gravedad evaluada inválida');
  if (input.pramScore != null && (!Number.isInteger(input.pramScore) || input.pramScore < 0 || input.pramScore > 12)) fail('INVALID_INPUT', 'PRAM debe ser un entero entre 0 y 12');
  const response = input.response ?? (input.respondedToTreatment === true ? 'mejoria_marcada' : input.respondedToTreatment === false ? 'sin_mejoria' : null);
  if (response && !['mejoria_marcada', 'mejoria_parcial', 'sin_mejoria', 'deterioro'].includes(response)) fail('INVALID_INPUT', 'Respuesta al tratamiento inválida');
  if (!SETTINGS.includes(setting)) fail('INVALID_INPUT', 'Contexto debe ser APS o urgencia hospitalaria');
  if (!STAGES.includes(stage)) fail('INVALID_INPUT', `stage debe ser uno de ${STAGES.join(', ')}`);
  if (typeof ageMonths !== 'number' || ageMonths < 0 || ageMonths >= 72) fail('INVALID_INPUT', 'Edad 0-71 meses (≤ 5 años)');
  for (const k of ['spo2', 'rr', 'hr']) if (input[k] != null && (typeof input[k] !== 'number' || input[k] <= 0)) fail('INVALID_INPUT', `${k} inválido`);
  if (input.spo2 != null && input.spo2 > 100) fail('INVALID_INPUT', 'SpO2 inválida');

  // @claim SBO-08
  const cautions = ['Fármacos y dosis requieren indicación médica.', 'Comparador histórico GES 2013, crisis moderada en menores de 3 años: 2 inhalaciones de salbutamol cada 10 min por 5 administraciones, con reevaluación por Tal.'];
  // @claim SBO-01
  if (ageMonths < 12 && input.recurrentWheeze !== true) {
    return {
      stage, severity: null, severeFeatures: [], transferReasons: [], oxygen: null, decision: 'usar_via_bronquiolitis', next: null,
      actions: ['Lactante < 12 meses con primer episodio: usar la vía de bronquiolitis (no usar broncodilatadores; PREDICT 2025 R8a).'],
      cautions
    };
  }
  if (input.rr != null && ageMonths < 12) cautions.push('En < 12 meses una FR > 40 puede ser normal (p50 37-43 según Fleming 2011): interpretar el criterio de GINA con juicio clínico.');

  const sev = severeFeatures(input);
  if (input.pramScore != null && ageMonths < 24) cautions.push('PRAM queda fuera de la clasificación antes de los 2 años.');
  const recorded = recordedSeverity(input);
  const lifeThreatening = recorded === 'riesgo_vital' || input.lifeThreateningConsciousness === true || input.centralCyanosis === true;
  const severity = lifeThreatening ? 'riesgo_vital' : sev.length ? 'grave' : recorded;
  const transfer = immediateTransfer({ ...input, setting });
  // @claim SBO-04
  const underTargetOnOxygen = input.onOxygen === true && input.spo2 != null && input.spo2 < 92;
  let oxygen;
  if (input.onOxygen === true) oxygen = 'Titular el oxígeno para mantener SpO2 ≥ 92% (GINA 2026).';
  else if (input.sleeping === true || input.spo2 == null) oxygen = 'Verificar SpO2 estando despierto para decidir inicio de oxígeno (GINA 2026).';
  else if (input.spo2 < 92) oxygen = 'Iniciar oxígeno y titular para mantener SpO2 ≥ 92% (GINA 2026).';
  else oxygen = 'SpO2 ≥ 92% en aire ambiente: no iniciar oxígeno por saturación.';
  const actions = [];
  let decision;
  let next = null;

  // Box 12-3 applies at any assessment in primary care.
  const urgentAssessment = lifeThreatening || (setting === 'aps_sapu' && severity === 'grave');
  const worsening = stage !== 'inicial' && response === 'deterioro';
  if (transfer.length || underTargetOnOxygen || urgentAssessment || worsening) {
    const inHospital = setting === 'hospital';
    decision = inHospital ? 'escalar_evaluacion_hospitalaria' : 'traslado_inmediato_hospital';
    actions.push(inHospital
      ? 'Reevaluación médica hospitalaria inmediata y escalamiento según respuesta.'
      : 'Traslado inmediato al hospital. Durante el traslado, continuar salbutamol, titular oxígeno si se requiere y comenzar corticoide sistémico según indicación médica.');
    if (lifeThreatening) actions.push(...initialMedicationPlan('riesgo_vital', setting));
    else if (stage === 'inicial' && severity === 'grave') actions.push(...initialMedicationPlan(severity, setting));
  } else if (stage === 'inicial') {
    actions.push(...initialMedicationPlan(severity, setting));
    actions.push('Evaluar respuesta a la hora o antes según evolución.');
    decision = severity === 'leve' ? 'tratar_y_observar_1h' : 'tratar_1a_hora_reevaluar';
    next = 'hora1';
  } else {
    // @claim SBO-06 @claim SBO-07
    const hospital = setting === 'hospital';
    const admissionRisk = hospital && (input.frequentSalbutamol === true || input.persistentDyspneaAfterSteroids === true);
    if (admissionRisk || response === 'sin_mejoria') {
      decision = hospital ? 'sin_respuesta_considerar_ingreso' : 'traslado_inmediato_hospital';
      actions.push(hospital ? 'Considerar ingreso y reevaluar la necesidad de tratamiento adicional.' : 'Derivar de inmediato a urgencia hospitalaria por falta de mejoría.');
      if (hospital && ageMonths >= 24 && severity === 'grave') actions.push('En exacerbación grave persistente tras el tratamiento inicial, el equipo médico puede valorar magnesio IV.');
    } else if (response === 'mejoria_marcada' && severity === 'leve') {
      decision = 'estable_evaluar_alta';
      actions.push('Completar la evaluación de alta para sibilancias, incluida la observación desde la última dosis.');
    } else if (response) {
      decision = 'mejoria_continuar_observacion';
      actions.push('Continuar observación y reevaluar el esfuerzo respiratorio, la entrada de aire, la frecuencia respiratoria y la saturación.');
      if (hospital) actions.push('Si se necesita salbutamol adicional, monitorizar la respuesta y vigilar signos de toxicidad.');
      next = 'hora1';
    } else {
      decision = 'registrar_respuesta';
      actions.push('Registrar la respuesta al tratamiento para orientar la reevaluación.');
    }
  }

  return { stage, severity, severeFeatures: sev, transferReasons: transfer, oxygen, decision, next, actions, cautions };
}

// Arithmetic helper for a schedule chosen by the treating team.
export function haSchedule(startMinute = 0, doses = 3, intervalMin = 20) {
  if (!Number.isInteger(doses) || doses < 1 || doses > 10) fail('INVALID_INPUT', 'doses 1-10');
  return Array.from({ length: doses }, (_, i) => ({ dose: i + 1, minute: startMinute + i * intervalMin }));
}
