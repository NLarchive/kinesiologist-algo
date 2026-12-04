// Declarative page specs for the PWA. Pure data + compute functions (no DOM), so the smoke
// test can import this file in Node and run every page's `sample` through the real service.
// Each section: fields → values → compute(values, svc) → { ok, view } (service envelope).

const opt = (arr) => arr.map((label, i) => [String(i), `${i} · ${label}`]);
const yes = (id, label, hint) => ({ id, type: 'toggle', label, hint });

const FIELD_SIGNS = {
  triage: {
    appearanceAbnormal: ['tep_apariencia'], breathingAbnormal: ['tep_trabajo_respiratorio'],
    circulationAbnormal: ['tep_circulacion'], redFlags: ['apnea', 'aleteo_quejido', 'cianosis']
  },
  signos: { rr: ['frecuencia_respiratoria'], hr: ['frecuencia_cardiaca'] },
  tal: {
    rr: ['frecuencia_respiratoria'], wheeze: ['sibilancias_crepitos'], spo2: ['oximetria'],
    cyanosis: ['cianosis'], retractions: ['retraccion']
  },
  bronquiolitis: {
    spo2: ['oximetria'], rr: ['frecuencia_respiratoria'], fluidIntakePct: ['hidratacion_ingesta'],
    apnea: ['apnea'], severeDistress: ['aleteo_quejido', 'retraccion'], centralCyanosis: ['cianosis']
  },
  sbo: {
    spo2: ['oximetria'], rr: ['frecuencia_respiratoria'], hr: ['frecuencia_cardiaca'],
    alteredConsciousness: ['gravedad_gina'], accessoryMuscles: ['retraccion'], centralCyanosis: ['cianosis']
  },
  desobstruccion: { nasalObstruction: ['secreciones_nasales'], apnea: ['apnea'] },
  oxigeno: { spo2: ['oximetria'], hrAfter: ['frecuencia_cardiaca'] },
  alta: { spo2: ['oximetria'], adequateIntake: ['hidratacion_ingesta'] }
};

export function buildPages(catalog) {
  const d = catalog.talDescriptors;
  const toChoices = (obj) => Object.entries(obj).map(([k, v]) => [k, v]);
  return [
    {
      route: 'triage', title: 'Triage y banderas rojas', short: 'Triage', icon: '🚦', step: 1,
      intro: '¿Está el lactante en condiciones de recibir una intervención kinésica ahora? Triángulo de Evaluación Pediátrica (30-60 s, sin instrumentos) + banderas rojas de NICE.',
      sections: [{
        title: 'Triángulo de Evaluación Pediátrica',
        fields: [
          yes('appearanceAbnormal', 'Apariencia alterada', 'Tono, interacción, consolabilidad, mirada, llanto/habla'),
          yes('breathingAbnormal', 'Trabajo respiratorio aumentado', 'Ruidos anormales, posición, retracciones, aleteo'),
          yes('circulationAbnormal', 'Circulación cutánea alterada', 'Palidez, moteado, cianosis'),
          { id: 'conditionContext', type: 'select', label: 'Contexto de evaluación', choices: [
            ['general', 'Evaluación general'], ['febrile_ng143', 'Fiebre en menores de 5 años (NICE)'],
            ['bronchiolitis_ng9_primary', 'Bronquiolitis · derivación en atención primaria (NICE)'],
            ['bronchiolitis_ng9_secondary', 'Bronquiolitis · ingreso en urgencia hospitalaria (NICE)'],
            ['wheeze_gina_2026', 'Sibilancias o asma hasta 5 años · atención primaria (GINA)'],
            ['bronchiolitis_minsal_2024', 'Bronquiolitis · ingreso en urgencia (comparador MINSAL en revisión jurídica)']
          ], default: 'general' },
          { id: 'roomAirSpo2', type: 'number', label: 'SpO2 en aire ambiente confirmada', unit: '%', min: 50, max: 100, hint: 'Para bronquiolitis, ingresar la saturación persistente.' },
          { id: 'youngOrUnderlyingCondition', type: 'select', label: 'Menor de 6 semanas o con condición de base', choices: [['', 'No confirmado'], ['si', 'Sí'], ['no', 'No']], showIf: (v) => v.conditionContext === 'bronchiolitis_ng9_secondary' },
          { id: 'redFlags', type: 'multi', label: 'Hallazgos de alarma', choices: toChoices(catalog.redFlags).filter(([id]) => id !== 'spo2_below_92') },
          { id: 'riskFactors', type: 'multi', label: 'Factores de riesgo', choices: toChoices(catalog.riskFactors) }
        ],
        compute: (v, svc) => svc.triage({
          pat: { appearanceAbnormal: !!v.appearanceAbnormal, breathingAbnormal: !!v.breathingAbnormal, circulationAbnormal: !!v.circulationAbnormal },
          conditionContext: v.conditionContext, roomAirSpo2: v.roomAirSpo2, youngOrUnderlyingCondition: v.youngOrUnderlyingCondition ? v.youngOrUnderlyingCondition === 'si' : undefined,
          redFlags: v.redFlags || [], riskFactors: v.riskFactors || []
        }),
        sample: { breathingAbnormal: true, riskFactors: ['prematurity'] }
      }]
    },
    {
      route: 'signos', title: 'Signos vitales por edad', short: 'Signos vitales', mobileLabel: 'Signos', icon: '💓', step: 2,
      intro: 'Centiles de FR y FC por edad (revisión sistemática de 69 estudios). Sobre p90: alerta; sobre p99 o bajo p1: alarma.',
      sections: [{
        title: 'Clasificar',
        fields: [
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 71, step: 0.5, required: true },
          { id: 'rr', type: 'number', label: 'Frecuencia respiratoria', unit: 'rpm', min: 5, max: 150 },
          { id: 'hr', type: 'number', label: 'Frecuencia cardiaca', unit: 'lpm', min: 30, max: 260 }
        ],
        compute: (v, svc) => svc.vitals(v.ageMonths, { rr: v.rr, hr: v.hr }),
        sample: { ageMonths: 4, rr: 62, hr: 150 }
      }],
      table: 'vitals'
    },
    {
      route: 'tal', title: 'Escala de Tal modificada', short: 'Tal modificado', mobileLabel: 'Tal', icon: '🧮', step: 3,
      intro: 'Puntaje 0-12 (≤ 5 leve · 6-8 moderada · ≥ 9 grave) para describir gravedad y seguir la respuesta. No decide hospitalización (PREDICT 2025). Reevaluar con el mismo evaluador.',
      sections: [{
        title: 'Calcular',
        fields: [
          { id: 'variant', type: 'select', label: 'Variante', choices: [['spo2', 'SpO2 (MINSAL 2024, bronquiolitis)'], ['cyanosis', 'Cianosis (GES 2013, SBO)']], default: 'spo2' },
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 36, step: 0.5, required: true },
          { id: 'rr', type: 'number', label: 'Frecuencia respiratoria', unit: 'rpm', min: 5, max: 150, required: true, hint: '< 6 m: ≤40·41-55·56-70·≥71 — ≥ 6 m: ≤30·31-45·46-60·≥61' },
          { id: 'wheeze', type: 'select', label: 'Sibilancias / crépitos', choices: opt(d.wheeze), required: true, int: true },
          { id: 'spo2', type: 'number', label: 'SpO2 aire ambiente', unit: '%', min: 50, max: 100, required: true, showIf: (v) => (v.variant || 'spo2') === 'spo2' },
          { id: 'cyanosis', type: 'select', label: 'Cianosis', choices: opt(d.cyanosis), required: true, int: true, showIf: (v) => v.variant === 'cyanosis' },
          { id: 'retractions', type: 'select', label: 'Uso de musculatura accesoria', choices: opt(d.retractions), required: true, int: true },
          yes('onOxygen', 'Medido con oxígeno suplementario')
        ],
        compute: (v, svc) => svc.tal({ ...v, variant: v.variant || 'spo2' }),
        sample: { variant: 'spo2', ageMonths: 4, rr: 58, wheeze: 2, spo2: 93, retractions: 1 }
      }, {
        title: 'Comparar puntajes antes y después',
        fields: [
          { id: 'before', type: 'number', label: 'Tal antes', min: 0, max: 12, step: 1, required: true, int: true },
          { id: 'after', type: 'number', label: 'Tal después', min: 0, max: 12, step: 1, required: true, int: true }
        ],
        compute: (v, svc) => svc.talCompare(v.before, v.after),
        sample: { before: 8, after: 5 }
      }]
    },
    {
      route: 'bronquiolitis', title: 'Bronquiolitis: decisión de destino', short: 'Bronquiolitis', mobileLabel: 'Bronq.', icon: '🫁', step: 4,
      intro: 'Criterios internacionales (NICE 2021, PREDICT 2025, AAP): umbral de SpO2 90% (92% si < 6 semanas o condición de base). Broncodilatadores, corticoides, suero hipertónico y kinesiterapia torácica NO recomendados.',
      sections: [{
        title: 'Evaluar',
        fields: [
          { id: 'setting', type: 'select', label: 'Contexto', choices: [['aps_sapu', 'APS / SAPU / SAR (decide derivación)'], ['hospital', 'Urgencia hospitalaria (decide ingreso)']], default: 'aps_sapu', required: true },
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 24, step: 0.25, required: true },
          { id: 'ageWeeks', type: 'number', label: 'Edad en semanas cumplidas (si tiene hasta 2 meses)', hint: 'Si no se conoce, se usa provisionalmente el umbral de 92%.', min: 0, max: 13, step: 1 },
          { id: 'spo2', type: 'number', label: 'SpO2 persistente', hint: 'Ingresar la medición con el soporte actual e indicar abajo si recibe oxígeno.', unit: '%', min: 50, max: 100, required: true },
          { id: 'rr', type: 'number', label: 'Frecuencia respiratoria', unit: 'rpm', min: 5, max: 150 },
          { id: 'fluidIntakePct', type: 'number', label: 'Ingesta respecto de lo habitual', unit: '%', min: 0, max: 150 },
          yes('comorbidity', 'Condición de base', 'Cardiopatía significativa, DBP/enfermedad pulmonar crónica, neuromuscular, inmunodeficiencia…'),
          yes('apnea', 'Apnea (observada o referida)'),
          yes('severeDistress', 'Dificultad grave: quejido o retracción marcada'),
          yes('seriouslyUnwell', 'Impresiona gravemente enfermo'),
          yes('centralCyanosis', 'Cianosis central'),
          yes('dehydration', 'Deshidratación clínica'),
          yes('riskFactors', 'Factores de riesgo', '< 3 meses, prematurez < 32 sem, comorbilidad, humo de tabaco'),
          yes('socialConcerns', 'Riesgo social o dificultad de acceso a atención'),
          yes('firstObstructiveEpisode', 'Primer episodio obstructivo confirmado (comparador MINSAL)'),
          { ...yes('respiratoryDistress', 'Dificultad respiratoria, incluso con SpO2 normal'), showIf: (v) => v.firstObstructiveEpisode === true && v.ageMonths < 12 },
          { ...yes('poorOralTolerance', 'Mala tolerancia oral'), showIf: (v) => v.firstObstructiveEpisode === true && v.ageMonths < 12 },
          { id: 'talAfterIRA', type: 'number', label: 'Tal después de medidas generales en Sala IRA', min: 0, max: 12, step: 1, showIf: (v) => v.firstObstructiveEpisode === true && v.ageMonths < 12 },
          yes('onOxygen', 'Ya recibe oxígeno'),
          { id: 'fio2', type: 'number', label: 'FiO2 requerida para mantener la SpO2', unit: '%', min: 21, max: 100, showIf: (v) => v.onOxygen === true },
          { ...yes('severeWorseningDistress', 'Empeoramiento de la dificultad respiratoria grave'), showIf: (v) => v.onOxygen === true },
          yes('suspectedRespiratoryFailure', 'Sospecha de insuficiencia respiratoria inminente'),
          yes('exhaustion', 'Agotamiento (decaimiento o menor esfuerzo respiratorio)'),
          yes('recurrentApnea', 'Apneas recurrentes')
        ],
        compute: (v, svc) => svc.bronchiolitis({ ...v, firstObstructiveEpisode: v.firstObstructiveEpisode || undefined, setting: v.setting || 'aps_sapu' }),
        sample: { setting: 'hospital', ageMonths: 5, spo2: 89 }
      }]
    },
    {
      route: 'sbo', title: 'Sibilancias ≤ 5 años (SBO)', short: 'SBO / sibilancias', mobileLabel: 'SBO', icon: '⏱️', step: 4,
      intro: 'Exacerbación de sibilancias recurrentes o asma hasta los 5 años (GINA 2026). En menores de 12 meses con primer episodio, use la vía de bronquiolitis. Fármacos según indicación médica.',
      sections: [{
        title: 'Evaluación y reevaluación',
        fields: [
          { id: 'setting', type: 'select', label: 'Contexto', choices: [['aps_sapu', 'APS / SAPU / SAR'], ['hospital', 'Urgencia hospitalaria']], default: 'aps_sapu', required: true },
          { id: 'stage', type: 'select', label: 'Momento', choices: [['inicial', 'Ingreso'], ['hora1', 'Reevaluación a 1 h o antes'], ['hora3_4', 'Reevaluación posterior']], default: 'inicial', required: true },
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 71, step: 1, required: true },
          yes('recurrentWheeze', 'Sibilancias recurrentes / asma conocida'),
          { id: 'assessedSeverity', type: 'select', label: 'Gravedad evaluada por el equipo tratante', choices: [
            ['', 'Sin clasificación registrada'], ['leve', 'Leve'], ['moderada', 'Moderada'], ['grave', 'Grave'], ['riesgo_vital', 'Riesgo vital']
          ] },
          { id: 'pramScore', type: 'number', label: 'Puntaje PRAM ya evaluado', min: 0, max: 12, step: 1, showIf: (v) => v.ageMonths >= 24 },
          { id: 'spo2', type: 'number', label: 'SpO2', unit: '%', min: 50, max: 100 },
          yes('onOxygen', 'Ya recibe oxígeno'),
          { ...yes('sleeping', 'Medición durante el sueño'), showIf: (v) => v.onOxygen !== true },
          { id: 'rr', type: 'number', label: 'FR', unit: 'rpm', min: 5, max: 150 },
          { id: 'hr', type: 'number', label: 'FC', unit: 'lpm', min: 30, max: 260 },
          yes('alteredConsciousness', 'Conciencia alterada (agitado, confuso, somnoliento)'),
          yes('lifeThreateningConsciousness', 'Somnolencia o confusión durante la exacerbación'),
          yes('speechWordsOnly', 'Solo dice palabras, según su desarrollo habitual'),
          yes('unableToSpeakOrDrink', 'No puede hablar ni beber'),
          yes('markedRetractions', 'Retracciones marcadas o uso de escalenos'),
          yes('unableToLieDown', 'Disnea le impide acostarse'),
          yes('inspiratoryWheezeOnly', 'Sibilancias solo inspiratorias'),
          yes('centralCyanosis', 'Cianosis central'),
          yes('quietChest', 'Tórax silente durante la disnea'),
          { id: 'response', type: 'select', label: 'Respuesta al tratamiento', choices: [
            ['', 'Sin evaluación registrada'], ['mejoria_marcada', 'Mejoría marcada'], ['mejoria_parcial', 'Mejoría parcial'], ['sin_mejoria', 'Sin mejoría'], ['deterioro', 'Deterioro']
          ], showIf: (v) => v.stage !== 'inicial' },
          { ...yes('frequentSalbutamol', 'Necesita salbutamol con más frecuencia que cada 1-2 horas'), showIf: (v) => v.setting === 'hospital' && v.stage !== 'inicial' },
          { ...yes('persistentDyspneaAfterSteroids', 'Persiste disnea a las 4-6 h del corticoide sistémico'), showIf: (v) => v.setting === 'hospital' && v.stage !== 'inicial' },
          { ...yes('noResponseToInitialBronchodilator', 'Sin respuesta a pauta broncodilatadora inicial', 'Pauta administrada según indicación, hasta tres administraciones durante la primera hora.'), showIf: (v) => v.stage && v.stage !== 'inicial' },
          { ...yes('persistentTachypneaAfter3Doses', 'Taquipnea persistente tras 3 dosis'), showIf: (v) => v.stage && v.stage !== 'inicial' },
          { ...yes('unsafeHome', 'Entorno limita el tratamiento agudo o el manejo en casa'), showIf: (v) => v.setting !== 'hospital' }
        ],
        compute: (v, svc) => svc.sbo({ ...v, stage: v.stage || 'inicial' }),
        sample: { stage: 'inicial', ageMonths: 30, recurrentWheeze: true, spo2: 93, rr: 34 }
      }],
      timer: true
    },
    {
      route: 'desobstruccion', title: 'Kinesiterapia y aspiración de vía aérea', short: 'Desobstrucción', mobileLabel: 'Vía aérea', icon: '🌬️', step: 5,
      intro: 'Guías internacionales (NICE, PREDICT 2025, AAP, HAS): NO kinesiterapia torácica en bronquiolitis sin comorbilidad relevante. Aspiración nasal solo si las secreciones causan dificultad respiratoria o para alimentarse; siempre ante apnea.',
      sections: [{
        title: 'Seleccionar',
        fields: [
          { id: 'diagnosis', type: 'select', label: 'Diagnóstico', choices: [['bronquiolitis', 'Bronquiolitis'], ['sbo', 'Sibilancias ≤ 5 años (SBO)']], default: 'bronquiolitis', required: true },
          { id: 'triageLevel', type: 'select', label: 'Nivel de triage', choices: [['verde', 'Verde'], ['amarillo', 'Amarillo'], ['rojo', 'Rojo']], default: 'verde' },
          yes('relevantComorbidity', 'Comorbilidad relevante con dificultad para movilizar secreciones', 'Atrofia muscular espinal, traqueomalacia grave, neuromuscular'),
          yes('nasalObstruction', 'Secreciones nasales / obstrucción alta'),
          yes('respiratoryDistressFromSecretions', 'Las secreciones causan dificultad respiratoria'),
          yes('feedingDifficultyFromSecretions', 'Las secreciones dificultan la alimentación'),
          yes('apnea', 'Apnea'),
          yes('bronchialHypersecretion', 'Hipersecreción bronquial'),
          yes('ineffectiveCough', 'Tos ineficaz'),
          yes('atelectasis', 'Atelectasia en radiografía'),
          { ...yes('severeExacerbation', 'Exacerbación grave (GINA)'), showIf: (v) => v.diagnosis === 'sbo' }
        ],
        compute: (v, svc) => svc.clearance({ ...v, diagnosis: v.diagnosis || 'bronquiolitis', triageLevel: v.triageLevel || 'verde' }),
        sample: { diagnosis: 'bronquiolitis', nasalObstruction: true, feedingDifficultyFromSecretions: true }
      }]
    },
    {
      route: 'oxigeno', title: 'Oxigenoterapia y CNAF', short: 'Oxígeno / CNAF', mobileLabel: 'Oxígeno', icon: '🫧', step: 6,
      intro: 'Umbrales internacionales: bronquiolitis 90% (92% si < 6 semanas o condición de base); sibilancias ≤ 5 años: iniciar si SpO2 < 92% despierto, objetivo ≥ 92% (GINA 2026). CNAF solo en hipoxemia que falla con bajo flujo o enfermedad grave (PREDICT 2025).',
      sections: [{
        title: 'Oxígeno',
        fields: [
          { id: 'condition', type: 'select', label: 'Condición', choices: [['bronquiolitis', 'Bronquiolitis'], ['sibilancias', 'Sibilancias ≤ 5 años']], default: 'bronquiolitis', required: true },
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 71, step: 0.25, required: true },
          { id: 'ageWeeks', type: 'number', label: 'Edad en semanas cumplidas (si tiene hasta 2 meses)', hint: 'Si no se conoce, se usa provisionalmente el umbral de 92%.', min: 0, max: 13 },
          yes('comorbidity', 'Condición de base'),
          { id: 'spo2', type: 'number', label: 'SpO2', unit: '%', min: 50, max: 100, required: true },
          { ...yes('sleeping', 'Medición durante el sueño'), showIf: (v) => v.condition === 'sibilancias' && v.onOxygen !== true },
          yes('respiratoryDistress', 'Trabajo respiratorio aumentado'),
          yes('onOxygen', 'Ya recibe oxígeno'),
          { id: 'fio2', type: 'number', label: 'FiO2 requerida para mantener la SpO2', unit: '%', min: 21, max: 100, showIf: (v) => v.condition !== 'sibilancias' && v.onOxygen === true },
          { ...yes('severeWorseningDistress', 'Empeoramiento de la dificultad respiratoria grave'), showIf: (v) => v.condition !== 'sibilancias' && v.onOxygen === true },
          { ...yes('suspectedRespiratoryFailure', 'Sospecha de insuficiencia respiratoria inminente'), showIf: (v) => v.condition !== 'sibilancias' },
          yes('persistentDistress', 'Dificultad persistente con oxígeno')
        ],
        compute: (v, svc) => svc.oxygen({ ...v, condition: v.condition || 'bronquiolitis' }),
        sample: { condition: 'bronquiolitis', ageMonths: 4, spo2: 89 }
      }, {
        title: 'Indicación y parámetros de CNAF',
        fields: [
          yes('hypoxaemic', 'Hipoxémico (bajo el umbral)'),
          yes('failedLowFlow', 'Falló oxígeno de bajo flujo'),
          yes('severeDisease', 'Enfermedad grave'),
          { id: 'contraindications', type: 'multi', label: 'Contraindicaciones para iniciar CNAF', choices: toChoices(catalog.hfncSafety.no_iniciar) },
          { id: 'specialistReview', type: 'multi', label: 'Requiere revisión especializada antes de iniciar', choices: toChoices(catalog.hfncSafety.consultar_especialista) },
          { id: 'urgentEscalation', type: 'multi', label: 'Deterioro o necesidad de escalamiento inmediato', choices: toChoices(catalog.hfncSafety.escalar) },
          { id: 'weightKg', type: 'number', label: 'Peso', unit: 'kg', min: 1.5, max: 25, step: 0.1 }
        ],
        compute: (v, svc) => svc.hfnc({ ...v, contraindications: [...(v.contraindications || []), ...(v.specialistReview || []), ...(v.urgentEscalation || [])] }),
        sample: { hypoxaemic: true, failedLowFlow: true, weightKg: 6.5 }
      }, {
        title: 'Respuesta / falla de CNAF',
        fields: [
          { id: 'minutesOnHFNC', type: 'number', label: 'Minutos en CNAF', min: 0, max: 1440, required: true },
          { id: 'hrBefore', type: 'number', label: 'FC al inicio', unit: 'lpm', min: 30, max: 260, required: true },
          { id: 'hrAfter', type: 'number', label: 'FC actual', unit: 'lpm', min: 30, max: 260, required: true },
          { id: 'rrBefore', type: 'number', label: 'FR al inicio', unit: 'rpm', min: 5, max: 150, required: true },
          { id: 'rrAfter', type: 'number', label: 'FR actual', unit: 'rpm', min: 5, max: 150, required: true },
          { id: 'fio2', type: 'number', label: 'FiO2 actual', unit: '%', min: 21, max: 100, required: true },
          { id: 'spo2', type: 'number', label: 'SpO2 actual (opcional)', unit: '%', min: 50, max: 100 },
          { id: 'pewsBefore', type: 'number', label: 'PEWS al inicio (opcional)', min: 0, max: 20 },
          { id: 'pewsAfter', type: 'number', label: 'PEWS actual (opcional)', min: 0, max: 20 },
          yes('earlyWarningTriggered', 'Escala de alerta temprana gatilló revisión médica'),
          yes('severeDistress', 'Dificultad respiratoria grave')
        ],
        compute: (v, svc) => svc.hfncResponse(v),
        sample: { minutesOnHFNC: 120, hrBefore: 170, hrAfter: 175, rrBefore: 70, rrAfter: 72, fio2: 45 }
      }]
    },
    {
      route: 'alta', title: 'Alta y educación', short: 'Alta', icon: '🏠', step: 7,
      intro: 'Alta desde urgencia (PREDICT 2025), tras hospitalización (NICE 2021) o en sibilancias (GINA 2026), y checklist de educación.',
      sections: [{
        title: 'Criterios',
        fields: [
          { id: 'context', type: 'select', label: 'Situación', choices: [['urgencia', 'Bronquiolitis: urgencia / SAPU'], ['hospital', 'Bronquiolitis: tras hospitalización'], ['sibilancias', 'Sibilancias ≤ 5 años']], default: 'urgencia', required: true },
          { id: 'ageMonths', type: 'number', label: 'Edad', unit: 'meses', min: 0, max: 60, step: 0.25, required: true, showIf: (v) => (v.context || 'urgencia') !== 'sibilancias' },
          { id: 'ageWeeks', type: 'number', label: 'Edad en semanas cumplidas', min: 0, max: 13, step: 1, hint: 'Si no se conoce, se usa provisionalmente el umbral de 92%.', showIf: (v) => v.context !== 'sibilancias' && v.ageMonths != null && v.ageMonths <= 2 },
          { id: 'spo2', type: 'number', label: 'SpO2 en aire ambiente', unit: '%', min: 50, max: 100, required: true },
          { ...yes('comorbidity', 'Condición de base'), showIf: (v) => (v.context || 'urgencia') !== 'sibilancias' },
          { ...yes('receivedOxygenOrSupport', 'Recibió oxígeno o soporte'), showIf: (v) => (v.context || 'urgencia') === 'urgencia' },
          { id: 'hoursObservedRoomAir', type: 'number', label: 'Horas observado en aire ambiente', min: 0, max: 48, step: 0.5, showIf: (v) => (v.context || 'urgencia') !== 'sibilancias' },
          { ...yes('sleepObserved', 'Incluyó un período de sueño'), showIf: (v) => (v.context || 'urgencia') !== 'sibilancias' },
          yes('clinicallyStable', 'Clínicamente estable'),
          { ...yes('mildAfterTreatment', 'Mantiene criterios clínicos de presentación leve tras el tratamiento'), showIf: (v) => v.context === 'sibilancias' },
          { id: 'hoursSinceLastSalbutamol', type: 'number', label: 'Horas desde la última dosis de salbutamol', min: 0, step: 'any', showIf: (v) => v.context === 'sibilancias' },
          { ...yes('furtherSalbutamolNeeded', 'Ha necesitado más salbutamol durante la observación actual'), showIf: (v) => v.context === 'sibilancias' },
          { ...yes('homeResources', 'Cuenta con recursos y seguimiento en domicilio'), showIf: (v) => v.context === 'sibilancias' },
          { ...yes('adequateIntake', 'Ingesta ≥ la mitad de lo habitual y pañales mojados'), showIf: (v) => (v.context || 'urgencia') !== 'sibilancias' },
          { ...yes('caregiverConfident', 'Cuidador confiado'), showIf: (v) => (v.context || 'urgencia') === 'urgencia' },
          { ...yes('socialOk', 'Situación social, transporte y hora adecuados'), showIf: (v) => (v.context || 'urgencia') === 'urgencia' },
          { id: 'education', type: 'multi', label: 'Educación realizada', choices: toChoices(catalog.educationItems) }
        ],
        compute: (v, svc) => svc.discharge({ ...v, context: v.context || 'urgencia', education: v.education || [] }),
        sample: { context: 'urgencia', ageMonths: 5, spo2: 96, clinicallyStable: true, adequateIntake: true, caregiverConfident: true, socialOk: true, education: ['red_flags', 'follow_up'] }
      }],
      links: [['#/cuidadores', 'Abrir hoja para cuidadores (imprimible)']]
    }
  ].map((page) => ({
    ...page,
    sections: page.sections.map((section) => ({
      ...section,
      fields: section.fields.map((field) => ({
        ...field, signs: FIELD_SIGNS[page.route]?.[field.id] || []
      }))
    }))
  }));
}

export const STATIC_ROUTES = ['', 'cuidadores', 'bibliografia', 'resumen', 'acerca'];
