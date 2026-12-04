// core.tal_score — Ring 0 (core/domain). Zero imports.
// Modified Tal score (0-12). Two published variants:
//  - 'spo2'     : MINSAL 2024 bronchiolitis guidance / Golan-Tripto 2018 (SpO2 replaces cyanosis)
//  - 'cyanosis' : MINSAL GES 2013 IRA baja guide (Chilean Tal modification, used for SBO)
// Severity: ≤5 leve, 6-8 moderada, ≥9 grave (both sources).

// International guidelines (PREDICT 2025 R6) advise against using a formal score to predict admission:
// the score here describes severity and tracks response; it does not decide disposition.
export const CITATIONS = ['GOLAN-TRIPTO-2018', 'TAL-1983', 'LUARTE-2019', 'PREDICT-2025', 'MINSAL-2024-BQL', 'MINSAL-2013-GES-IRA'];

// @claim TAL-02 @claim TAL-04 @claim TAL-05
export const ITEM_DESCRIPTORS = Object.freeze({
  wheeze: [
    'Sin sibilancias/crépitos',
    'Sibilancias solo espiratorias (con fonendoscopio)',
    'Sibilancias inspiratorias y espiratorias (con fonendoscopio)',
    'Sibilancias inspiratorias y espiratorias audibles sin fonendoscopio'
  ],
  retractions: [
    'Sin uso de musculatura accesoria',
    'Retracción leve subcostal (+)',
    'Retracción moderada intercostal (++)',
    'Retracción marcada con cabeceo o tiraje supraesternal/supraclavicular (+++)'
  ],
  cyanosis: [
    'Sin cianosis',
    'Cianosis peribucal al llanto',
    'Cianosis peribucal en reposo',
    'Cianosis generalizada en reposo'
  ],
  spo2: ['SpO2 ≥ 95% sin cianosis', 'SpO2 92-94%', 'SpO2 90-91%', 'SpO2 ≤ 89%']
});

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

function intInRange(v, lo, hi, name) {
  if (!Number.isInteger(v) || v < lo || v > hi) fail('INVALID_INPUT', `${name} debe ser un entero entre ${lo} y ${hi}`);
  return v;
}

// @claim TAL-01
export function respiratoryRateItem(ageMonths, rr) {
  if (typeof ageMonths !== 'number' || ageMonths < 0) fail('INVALID_INPUT', 'Edad inválida');
  if (typeof rr !== 'number' || rr <= 0 || rr > 150) fail('INVALID_INPUT', 'FR inválida');
  const cut = ageMonths < 6 ? [40, 55, 70] : [30, 45, 60];
  if (rr <= cut[0]) return 0;
  if (rr <= cut[1]) return 1;
  if (rr <= cut[2]) return 2;
  return 3;
}

// @claim TAL-03
export function spo2Item(spo2) {
  if (typeof spo2 !== 'number' || spo2 < 50 || spo2 > 100) fail('INVALID_INPUT', 'SpO2 inválida (50-100)');
  if (spo2 >= 95) return 0;
  if (spo2 >= 92) return 1;
  if (spo2 >= 90) return 2;
  return 3;
}

// @claim TAL-06
export function severityFor(total) {
  if (total <= 5) return 'leve';
  if (total <= 8) return 'moderada';
  return 'grave';
}

export function computeModifiedTal(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const variant = input.variant || 'spo2';
  if (!['spo2', 'cyanosis'].includes(variant)) fail('INVALID_INPUT', "variant debe ser 'spo2' o 'cyanosis'");
  const rrItem = respiratoryRateItem(input.ageMonths, input.rr);
  const wheeze = intInRange(input.wheeze, 0, 3, 'Sibilancias');
  const retractions = intInRange(input.retractions, 0, 3, 'Retracción');
  let oxygenItem;
  if (variant === 'spo2') {
    oxygenItem = spo2Item(input.spo2);
  } else {
    oxygenItem = intInRange(input.cyanosis, 0, 3, 'Cianosis');
  }
  const total = rrItem + wheeze + oxygenItem + retractions;
  const warnings = [];
  if (input.ageMonths >= 36) warnings.push('La escala de Tal modificada se usa en menores de 3 años.');
  if (variant === 'spo2' && input.onOxygen) warnings.push('SpO2 medida con oxígeno suplementario: el ítem subestima la gravedad.');
  // @claim TAL-08
  warnings.push('Confiabilidad interobservador baja en estudio chileno: reevaluar con el mismo evaluador.');
  // @claim TAL-09
  warnings.push('Describe gravedad y respuesta; las guías internacionales no usan puntajes para decidir hospitalización.');
  return {
    variant,
    items: { respiratoryRate: rrItem, wheeze, oxygenation: oxygenItem, retractions },
    total,
    severity: severityFor(total),
    warnings
  };
}

// Descriptive change between two observations.
// (MINSAL 2024: salbutamol trial; also used as HFNC response criterion).
// @claim TAL-07
export function compareTal(before, after) {
  const b = typeof before === 'number' ? before : before.total;
  const a = typeof after === 'number' ? after : after.total;
  intInRange(b, 0, 12, 'Tal previo');
  intInRange(a, 0, 12, 'Tal posterior');
  const delta = a - b;
  return { before: b, after: a, delta };
}
