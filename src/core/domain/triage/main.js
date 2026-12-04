// core.triage — Ring 0 (core/domain). Zero imports.
// Step 1 of every encounter: "is this infant safe for a kinesiology intervention now?"
// Pediatric Assessment Triangle (Dieckmann 2010; validated in ED triage, Horeczko 2013,
// Fernandez 2017) + red flags from NICE NG9 (immediate referral) and MINSAL 2024 (transfer
// to higher-level care). Output gates any kinesiology intervention.

export const CITATIONS = ["DIECKMANN-2010","HORECZKO-2013","FERNANDEZ-2017","NICE-NG9","PREDICT-2025","GINA-2025","MINSAL-2024-BQL","NICE-NG143","GINA-2026"];

// @claim TRI-02
export const RED_FLAGS = Object.freeze({
  apnea: 'Apneas (observadas o referidas)',
  central_cyanosis: 'Cianosis central',
  looks_seriously_unwell: 'Impresiona gravemente enfermo',
  grunting: 'Quejido espiratorio',
  marked_retractions: 'Retracción marcada / tiraje supraesternal / cabeceo',
  exhaustion: 'Signos de agotamiento (decaimiento, menor esfuerzo respiratorio)',
  altered_consciousness: 'Compromiso importante de conciencia',
  wakes_only_prolonged_stimulation: 'Despierta solamente con estímulo prolongado',
  suspected_shock: 'Signos de shock clínico',
  quiet_chest_with_dyspnea: 'Tórax silente durante la disnea',
  capillary_refill_3s: 'Llene capilar ≥ 3 s',
  rr_over_70: 'FR > 70 rpm',
  spo2_below_92: 'SpO2 persistente < 92% respirando aire ambiente'
});

// @claim TRI-03
export const RISK_FACTORS = Object.freeze({
  age_under_3_months: 'Edad < 3 meses',
  prematurity: 'Prematurez (especialmente < 32 semanas)',
  chronic_lung_disease: 'Enfermedad pulmonar crónica (incluida DBP)',
  congenital_heart_disease: 'Cardiopatía congénita hemodinámicamente significativa',
  immunodeficiency: 'Inmunodeficiencia',
  neuromuscular: 'Enfermedad neuromuscular / neurológica crónica',
  genetic_condition: 'Trisomía 21 u otra condición genética',
  smoke_exposure: 'Exposición a humo de tabaco',
  social_risk: 'Riesgo social / distancia o acceso limitado a control'
});

// @claim TRI-01
const PAT_CATEGORIES = {
  '000': 'estable',
  '100': 'disfuncion_snc_metabolica',
  '010': 'dificultad_respiratoria',
  '110': 'insuficiencia_respiratoria',
  '001': 'shock_compensado',
  '101': 'shock_descompensado',
  '111': 'falla_cardiopulmonar',
  '011': 'dificultad_respiratoria_con_compromiso_circulatorio'
};

export const PAT_LABELS = Object.freeze({
  estable: 'Estable',
  disfuncion_snc_metabolica: 'Disfunción SNC / metabólica',
  dificultad_respiratoria: 'Dificultad respiratoria',
  insuficiencia_respiratoria: 'Insuficiencia respiratoria',
  shock_compensado: 'Shock compensado',
  shock_descompensado: 'Shock descompensado',
  falla_cardiopulmonar: 'Falla cardiopulmonar',
  dificultad_respiratoria_con_compromiso_circulatorio: 'Dificultad respiratoria con compromiso circulatorio'
});

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

function bool(v, name) {
  if (typeof v !== 'boolean') fail('INVALID_INPUT', `${name} debe ser verdadero/falso`);
  return v;
}

export function classifyPAT(pat) {
  if (!pat || typeof pat !== 'object') fail('INVALID_INPUT', 'Triángulo de evaluación requerido');
  const a = bool(pat.appearanceAbnormal, 'Apariencia');
  const w = bool(pat.breathingAbnormal, 'Trabajo respiratorio');
  const c = bool(pat.circulationAbnormal, 'Circulación');
  const key = `${+a}${+w}${+c}`;
  return { key, category: PAT_CATEGORIES[key], abnormalSides: +a + +w + +c };
}

const CONTEXTS = ['general', 'febrile_ng143', 'bronchiolitis_ng9_primary', 'bronchiolitis_ng9_secondary',
  'wheeze_gina_2026', 'bronchiolitis_minsal_2024'];

function roomAirFinding(input, context, flags) {
  const spo2 = input.roomAirSpo2;
  if (spo2 == null && !flags.includes('spo2_below_92')) return null;
  if (context === 'bronchiolitis_minsal_2024') {
    if (spo2 != null && spo2 > 93) return null;
    return ['amarillo', 'MINSAL 2024: SpO2 ≤ 93% es criterio de hospitalización. Orientación en revisión jurídica.'];
  }
  if (spo2 != null && spo2 >= 92) return null;
  if (context === 'bronchiolitis_ng9_primary') return ['amarillo', 'NICE NG9: SpO2 persistente < 92% en aire ambiente, considerar derivación.'];
  if (context === 'bronchiolitis_ng9_secondary') {
    if (input.youngOrUnderlyingCondition === true || (spo2 != null && spo2 < 90)) {
      return ['amarillo', 'NICE NG9: se cumple el criterio de saturación para ingreso hospitalario.'];
    }
    if (input.youngOrUnderlyingCondition == null || spo2 == null) return ['amarillo', 'NICE NG9: confirmar saturación y si es menor de 6 semanas o tiene una condición de base para valorar ingreso.'];
    return null;
  }
  if (context === 'wheeze_gina_2026') return ['rojo', 'GINA 2026: SpO2 < 92% en aire ambiente; traslado inmediato desde atención primaria.'];
  if (context === 'febrile_ng143') return ['rojo', 'NICE NG143: SpO2 < 92% en aire ambiente; administrar oxígeno y realizar evaluación médica inmediata.'];
  return ['rojo', 'SpO2 persistente < 92% en aire ambiente: evaluación médica inmediata según condición y ámbito.'];
}

export function assessTriage(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const pat = classifyPAT(input.pat);
  const flags = input.redFlags || [];
  const context = input.conditionContext || 'general';
  if (!CONTEXTS.includes(context)) fail('INVALID_INPUT', 'Contexto asistencial desconocido');
  if (input.roomAirSpo2 != null && (!Number.isFinite(input.roomAirSpo2) || input.roomAirSpo2 < 50 || input.roomAirSpo2 > 100)) fail('INVALID_INPUT', 'SpO2 en aire ambiente inválida');
  const risks = input.riskFactors || [];
  for (const f of flags) if (!RED_FLAGS[f]) fail('INVALID_INPUT', `Bandera roja desconocida: ${f}`);
  for (const r of risks) if (!RISK_FACTORS[r]) fail('INVALID_INPUT', `Factor de riesgo desconocido: ${r}`);

  // @claim TRI-04
  const reasons = [];
  let level = 'verde';
  if (input.pat.appearanceAbnormal || input.pat.circulationAbnormal) {
    level = 'rojo';
    reasons.push(`TEP: ${PAT_LABELS[pat.category]}`);
  } else if (input.pat.breathingAbnormal) {
    level = 'amarillo';
    reasons.push('TEP: dificultad respiratoria (apariencia y circulación normales)');
  }
  for (const flag of flags) {
    if (flag === 'spo2_below_92') continue;
    const intermediate = flag === 'wakes_only_prolonged_stimulation' ||
      (context !== 'general' && flag === 'capillary_refill_3s');
    if (intermediate) {
      if (level === 'verde') level = 'amarillo';
      reasons.push(`Evaluación prioritaria: ${RED_FLAGS[flag]}`);
    } else {
      level = 'rojo';
      reasons.push(`Bandera roja: ${RED_FLAGS[flag]}`);
    }
  }
  const saturation = roomAirFinding(input, context, flags);
  if (saturation) {
    if (saturation[0] === 'rojo' || level === 'verde') level = saturation[0];
    reasons.push(saturation[1]);
  }
  if (level === 'verde' && risks.length > 0) {
    level = 'amarillo';
    for (const r of risks) reasons.push(`Factor de riesgo: ${RISK_FACTORS[r]}`);
  }

  const actions = {
    rojo: [
      'Activar evaluación médica inmediata y estabilización (ABC, oxígeno, monitorización).',
      'NO iniciar kinesiterapia hasta estabilización y indicación médica.',
      'Evaluar derivación a nivel de mayor complejidad (UPC) según criterios MINSAL.'
    ],
    amarillo: [
      'Evaluación médica prioritaria. Resolver los criterios de derivación o ingreso según el contexto.',
      'Medir SpO2, FR, FC y Tal modificado; aspiración nasal suave si hay obstrucción alta.',
      'Kinesiterapia solo si está indicada tras evaluación (ver selector de técnicas).'
    ],
    verde: [
      'Continuar evaluación habitual: signos vitales por edad y Tal modificado.',
      'Educación a cuidadores sobre signos de alarma.'
    ]
  }[level];

  return {
    pat,
    level,
    kinesiologyAllowedNow: level !== 'rojo',
    reasons,
    actions
  };
}
