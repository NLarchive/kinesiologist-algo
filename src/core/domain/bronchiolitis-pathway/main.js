// core.bronchiolitis_pathway — Ring 0 (core/domain). Zero imports.
// Disposition for acute bronchiolitis based on the highest-grade international guidelines:
// NICE NG9 (2015, oxygen thresholds updated 2021), Australasian PREDICT 2025 and AAP 2014.
// The Chilean MINSAL 2024 rule is computed only as a local comparator.
// Each decision rule carries a claim id (see claims.json) linking it to its sources.

export const CITATIONS = ['NICE-NG9', 'PREDICT-2025', 'AAP-2014', 'CUNNINGHAM-2015', 'COCHRANE-BD-2014', 'COCHRANE-CPT-2023', 'HAS-2019', 'MINSAL-2024-BQL'];

// @claim BQL-08
export const NOT_RECOMMENDED = Object.freeze([
  { item: 'Salbutamol / broncodilatadores beta-2, bromuro de ipratropio', sources: ['NICE-NG9', 'PREDICT-2025', 'AAP-2014', 'COCHRANE-BD-2014'] },
  { item: 'Adrenalina nebulizada', sources: ['NICE-NG9', 'PREDICT-2025', 'AAP-2014'] },
  { item: 'Corticoides sistémicos o inhalados', sources: ['NICE-NG9', 'PREDICT-2025', 'AAP-2014'] },
  { item: 'Suero hipertónico nebulizado (fuera de ensayos)', sources: ['NICE-NG9', 'PREDICT-2025', 'HAS-2019'] },
  { item: 'Antibióticos de rutina, montelukast', sources: ['NICE-NG9', 'PREDICT-2025', 'AAP-2014'] },
  { item: 'Kinesiterapia torácica sin comorbilidad relevante', sources: ['NICE-NG9', 'PREDICT-2025', 'AAP-2014', 'COCHRANE-CPT-2023'] }
]);

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

const BOOL_FIELDS = [
  'apnea', 'seriouslyUnwell', 'severeDistress', 'centralCyanosis', 'dehydration', 'comorbidity',
  'riskFactors', 'onOxygen', 'exhaustion', 'recurrentApnea', 'socialConcerns', 'difficultyBreastfeeding',
  'severeWorseningDistress', 'suspectedRespiratoryFailure', 'firstObstructiveEpisode', 'respiratoryDistress', 'poorOralTolerance'
];
const SETTINGS = ['aps_sapu', 'hospital'];

// Conversión aproximada para consumidores de esta función.
export function ageInWeeks(input) {
  if (typeof input.ageWeeks === 'number') return input.ageWeeks;
  return (input.ageMonths * 30.44) / 7;
}

// @claim BQL-02
export function saturationThreshold({ under6Weeks, comorbidity }) {
  return under6Weeks || comorbidity ? 92 : 90;
}

// @claim BQL-09
function minsalComparator(i) {
  if (i.ageMonths >= 12 || i.firstObstructiveEpisode === false) return 'fuera_de_ambito';
  const scopeConfirmed = i.firstObstructiveEpisode === true;
  if (!scopeConfirmed) return 'confirmar_primer_episodio';
  const reasonsForHospital = [
    i.ageMonths < 3,
    i.respiratoryDistress || i.severeDistress,
    !i.onOxygen && i.spo2 <= 93,
    i.talAfterIRA != null && i.talAfterIRA >= 6,
    i.apnea,
    i.poorOralTolerance,
    i.comorbidity,
    i.socialConcerns
  ];
  return reasonsForHospital.some(Boolean) ? 'hospitalizar' : 'sin_criterio_registrado';
}

export function bronchiolitisDisposition(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const { ageMonths, spo2, rr, fluidIntakePct } = input;
  const setting = input.setting || 'hospital';
  if (!SETTINGS.includes(setting)) fail('INVALID_INPUT', `setting: ${SETTINGS.join('|')}`);
  if (typeof ageMonths !== 'number' || ageMonths < 0) fail('INVALID_INPUT', 'Edad inválida');
  if (typeof spo2 !== 'number' || spo2 < 50 || spo2 > 100) fail('INVALID_INPUT', 'SpO2 inválida');
  if (rr != null && (typeof rr !== 'number' || rr <= 0 || rr > 150)) fail('INVALID_INPUT', 'FR inválida');
  if (fluidIntakePct != null && (typeof fluidIntakePct !== 'number' || fluidIntakePct < 0 || fluidIntakePct > 150)) fail('INVALID_INPUT', 'Ingesta (% de lo habitual) inválida');
  if (input.fio2 != null && (typeof input.fio2 !== 'number' || input.fio2 < 21 || input.fio2 > 100)) fail('INVALID_INPUT', 'FiO2 21-100%');
  for (const k of BOOL_FIELDS) if (input[k] != null && typeof input[k] !== 'boolean') fail('INVALID_INPUT', `${k} debe ser booleano`);
  if (input.talAfterIRA != null && (!Number.isInteger(input.talAfterIRA) || input.talAfterIRA < 0 || input.talAfterIRA > 12)) fail('INVALID_INPUT', 'Tal posterior a medidas IRA debe estar entre 0 y 12');
  const f = (k) => input[k] === true;

  if (input.ageWeeks != null && (!Number.isFinite(input.ageWeeks) || input.ageWeeks < 0)) fail('INVALID_INPUT', 'Edad en semanas inválida');
  // @claim BQL-01
  const ageUncertain = input.ageWeeks == null && ageMonths <= 2;
  const under6Weeks = input.ageWeeks != null && input.ageWeeks < 6;
  const threshold = saturationThreshold({ under6Weeks: under6Weeks || ageUncertain, comorbidity: f('comorbidity') });
  const severeDistress = f('severeDistress') || (rr != null && rr > 70);
  const warnings = [];
  if (ageUncertain) warnings.push('Confirme la edad en semanas cumplidas. Con edad reportada de hasta 2 meses y sin semanas confirmadas se aplica el umbral de SpO2 de 92%.');
  if (ageMonths >= 24) warnings.push('Bronquiolitis se define en < 2 años (PREDICT: < 12 meses); considerar sibilancias preescolares u otro diagnóstico.');
  if (ageMonths >= 12) warnings.push('Entre 12 y 24 meses la incertidumbre diagnóstica es mayor (fuera del alcance de PREDICT 2025).');

  // @claim BQL-06 — impending respiratory failure → high-level care / CPAP
  const escalate = [];
  if (f('exhaustion')) escalate.push('Signos de agotamiento (decaimiento o menor esfuerzo respiratorio)');
  if (f('recurrentApnea')) escalate.push('Apneas recurrentes');
  if (f('onOxygen') && spo2 < threshold) escalate.push(`No mantiene SpO2 ≥ ${threshold}% pese a oxígeno`);
  if (f('suspectedRespiratoryFailure') && !escalate.length) escalate.push('Sospecha clínica de insuficiencia respiratoria inminente');
  const bloodGas = escalate.length > 0 || (f('onOxygen') && f('severeWorseningDistress') && input.fio2 > 50);

  // @claim BQL-03 — immediate referral (primary / urgent care)
  const immediate = [];
  if (f('apnea')) immediate.push('Apnea (observada o referida)');
  if (f('seriouslyUnwell')) immediate.push('Impresiona gravemente enfermo');
  if (severeDistress) immediate.push('Dificultad respiratoria grave (quejido, retracción marcada o FR > 70)');
  if (f('centralCyanosis')) immediate.push('Cianosis central');

  // @claim BQL-04 — consider referral (primary / urgent care)
  const consider = [];
  if (rr != null && rr > 60) consider.push('FR > 60');
  if (f('difficultyBreastfeeding')) consider.push('Dificultad para amamantar');
  if (fluidIntakePct != null && fluidIntakePct <= 75) {
    consider.push(fluidIntakePct < 50
      ? 'Ingesta por debajo de la mitad de lo habitual: valorar hidratación y necesidad de derivación'
      : 'Ingesta de 50 a 75% de lo habitual: valorar factores de riesgo y juicio clínico');
  }
  if (f('dehydration')) consider.push('Deshidratación clínica');
  if (!f('onOxygen') && spo2 < 92) consider.push('SpO2 persistente < 92% en aire ambiente');

  // @claim BQL-05 — admission criteria (secondary care)
  const admit = [];
  if (f('apnea')) admit.push('Apnea (observada o referida)');
  if (spo2 < threshold) admit.push(`SpO2 persistente < ${threshold}% en aire (${under6Weeks ? '< 6 semanas' : f('comorbidity') ? 'condición de base' : ageUncertain ? 'edad en semanas pendiente de confirmar' : '≥ 6 semanas'})`);
  if (fluidIntakePct != null && fluidIntakePct <= 75) admit.push('Ingesta ≤ 75% de lo habitual');
  if (severeDistress) admit.push('Dificultad respiratoria grave persistente (quejido, retracción marcada o FR > 70)');

  // @claim BQL-07 — risk factors modulate the decision
  const riskNote = f('riskFactors') || f('socialConcerns') || ageMonths < 3;

  let disposition;
  let nextSteps;
  if (escalate.length) {
    disposition = 'escalar_alta_complejidad';
    nextSteps = ['Insuficiencia respiratoria inminente: evaluación por equipo senior', 'Considerar CPAP y traslado a UPC/HDU', 'Gas capilar indicado'];
  } else if (setting === 'aps_sapu' && immediate.length) {
    disposition = 'derivacion_emergencia';
    nextSteps = ['Derivación inmediata a urgencia hospitalaria (ambulancia)', 'Oxígeno si SpO2 bajo el umbral durante el traslado'];
  } else if (setting === 'hospital' && admit.length) {
    disposition = 'hospitalizar';
    nextSteps = ['Oxígeno si SpO2 persistentemente bajo el umbral', 'Soporte de hidratación (SNG de primera línea, o EV) si ingesta inadecuada', 'Aspiración nasal superficial solo si secreciones causan dificultad o problemas de alimentación'];
  } else if (setting === 'aps_sapu' && consider.length) {
    disposition = 'considerar_derivacion';
    nextSteps = ['Considerar derivación a hospital según juicio clínico y factores de riesgo', 'Reevaluar antes de decidir alta'];
  } else {
    disposition = 'alta_domicilio';
    nextSteps = ['Alta con información escrita sobre signos de alarma', 'Control según disponibilidad local', 'Ver checklist de alta'];
  }
  if (riskNote && (disposition === 'alta_domicilio' || disposition === 'considerar_derivacion')) {
    warnings.push('Factores de riesgo (edad < 3 meses, prematurez, comorbilidad, contexto social/distancia): considerarlos antes de dar el alta o al derivar.');
  }

  return {
    disposition,
    setting,
    under6Weeks,
    saturationThreshold: threshold,
    escalationReasons: escalate,
    immediateReferralReasons: setting === 'aps_sapu' ? immediate : [],
    considerReferralReasons: setting === 'aps_sapu' ? consider : [],
    admissionReasons: setting === 'hospital' ? admit : [],
    capillaryBloodGas: bloodGas,
    oxygen: spo2 < threshold
      ? { indicated: true, reason: `SpO2 persistente < ${threshold}%`, target: `Mantener SpO2 ≥ ${threshold}%` }
      : { indicated: false, reason: `SpO2 ≥ ${threshold}%: oxígeno no necesario; no usar oxígeno solo por trabajo respiratorio` },
    nextSteps,
    notRecommended: NOT_RECOMMENDED.map((n) => n.item),
    localComparator: { source: 'MINSAL-2024-BQL', result: minsalComparator({ ...input, severeDistress }) },
    warnings
  };
}
