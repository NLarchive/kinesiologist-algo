// core.clinical_guidance — Ring 0 (core/domain). Zero imports.
// "What next?" once an algorithm has established a clinical state: differential diagnoses to
// consider, exams/measurements (routine vs NOT routine), monitoring and supportive treatment.
// Idea taken from the reference project test-neurologico-vet (differentials + exams per lesion),
// rebuilt on the international sources used by this project: NICE NG9 (bronchiolitis),
// GINA 2025 (wheeze ≤ 5 years) and PREDICT 2025. Every item carries its sources; every rule a @claim.
// Drug lists already owned by other units (e.g. BQL-08 not-recommended treatments, SBO doses)
// are NOT duplicated here: the application service merges them.

export const CITATIONS = ['NICE-NG9', 'GINA-2025', 'GINA-2026', 'PREDICT-2025', 'LUARTE-2019'];

const it = (text, sources, extra = {}) => Object.freeze({ text, sources, ...extra });

// ---- Differentials -------------------------------------------------------------------------
// @claim CG-01
export const BRONCHIOLITIS_DIFFERENTIALS = Object.freeze([
  it('Neumonía (y considerar sepsis)', ['NICE-NG9'], { clue: 'Fiebre > 39 °C y/o crépitos focales persistentes' }),
  it('Sibilancias inducidas por virus o asma de inicio precoz', ['NICE-NG9'], { clue: 'Lactante mayor / preescolar con sibilancias persistentes sin crépitos, sibilancias episódicas recurrentes o atopia personal o familiar' })
]);

// @claim CG-05
export const WHEEZE_DIFFERENTIALS = Object.freeze([
  ["Infección viral de vías respiratorias superiores","Tos y congestión nasal de corta duración sin sibilancias ni dificultad respiratoria."],
  ["Reflujo gastroesofágico o disfagia faríngea","Tos con las tomas e infecciones respiratorias bajas recurrentes."],
  ["Cuerpo extraño aspirado","Inicio brusco y sibilancia unilateral."],
  ["Tuberculosis","Considerar ante tos húmeda persistente o una presentación focal si el contexto clínico lo sugiere."],
  ["Coqueluche","Accesos prolongados de tos con estridor o vómitos."],
  ["Bronquitis bacteriana persistente","Tos húmeda persistente."],
  ["Traqueomalacia o laringomalacia","Respiración ruidosa con el llanto o la alimentación y tos áspera."],
  ["Cardiopatía congénita","Soplo y ganancia ponderal insuficiente."],
  ["Displasia broncopulmonar","Antecedente de prematurez y síntomas desde el nacimiento."],
  ["Fibrosis quística","Tos con abundantes secreciones, síntomas digestivos y ganancia ponderal insuficiente."],
  ["Discinesia ciliar primaria","Infecciones respiratorias y óticas recurrentes, dificultad respiratoria neonatal o rinorrea persistente desde el nacimiento."],
  ["Anillo vascular","Respiración ruidosa y dificultad para alimentarse."],
  ["Inmunodeficiencia primaria","Fiebre e infecciones recurrentes, también fuera del sistema respiratorio."]
].map(([name, clue]) => it(name, ['GINA-2026'], { clue })));

// ---- Exams and measurements ----------------------------------------------------------------
// @claim CG-02
export const BRONCHIOLITIS_EXAMS = Object.freeze([
  it('Oximetría de pulso (SpO2)', ['NICE-NG9'], { routine: true, when: 'En todo lactante con sospecha de bronquiolitis, también en APS si hay oxímetro' }),
  it('Evaluación clínica de hidratación', ['NICE-NG9'], { routine: true, when: 'Siempre (ingesta, diuresis, signos de deshidratación)' }),
  it('Exámenes de sangre', ['NICE-NG9'], { routine: false, when: 'No de rutina' }),
  it('Radiografía de tórax', ['NICE-NG9'], { routine: false, when: 'No de rutina (los cambios pueden simular neumonía y no deciden antibióticos); considerar si se plantea ingreso a cuidados intensivos' }),
  it('Gas capilar', ['NICE-NG9'], { routine: false, when: 'No de rutina; considerar con deterioro respiratorio grave que requiere FiO2 > 50% o sospecha de insuficiencia respiratoria inminente' })
]);

// @claim CG-06
export const WHEEZE_EXAMS = Object.freeze([
  it('SpO2 antes de oxígeno o broncodilatador', ['GINA-2026'], { routine: true, when: 'SpO2 < 92% al ingreso se asocia a mayor morbilidad y probable hospitalización' }),
  it('Reevaluación de gravedad a la hora o antes', ['GINA-2026'], { routine: true, when: 'SpO2, entrada de aire, FR, musculatura accesoria y escala clínica según edad cuando esté disponible' })
]);

// @claim CG-03
export const REASSESSMENT = Object.freeze([
  it('Repetir FR, esfuerzo respiratorio y SpO2 en cada reevaluación', ['NICE-NG9']),
  it('Escala de Tal por el mismo evaluador (baja confiabilidad entre evaluadores)', ['LUARTE-2019'])
]);

// ---- Supportive treatment ------------------------------------------------------------------
// @claim CG-04
export const BRONCHIOLITIS_SUPPORT = Object.freeze({
  fluidsTube: it('Líquidos por sonda nasogástrica u orogástrica si no ingiere suficiente por boca', ['NICE-NG9']),
  fluidsIv: it('Fluidos isotónicos IV si no tolera la sonda o hay insuficiencia respiratoria inminente', ['NICE-NG9']),
  cpap: it('Considerar CPAP ante insuficiencia respiratoria inminente', ['NICE-NG9']),
  suctionApnea: it('Aspirar vía aérea superior ante apnea aunque no haya secreciones evidentes', ['NICE-NG9'])
});

// @claim CG-07
export const HOME_CARE = Object.freeze([
  it('Entregar información de seguridad y signos de alarma (verbal y escrita)', ['NICE-NG9', 'PREDICT-2025']),
  it('Aseo/aspiración nasal suave solo si las secreciones dificultan respirar o alimentarse', ['NICE-NG9', 'PREDICT-2025']),
  it('Seguimiento local según evolución', ['PREDICT-2025'])
]);

// @claim CG-08
export const STATES = Object.freeze({
  bql_ambulatoria: {
    title: 'Bronquiolitis manejable en domicilio',
    differentials: BRONCHIOLITIS_DIFFERENTIALS,
    exams: BRONCHIOLITIS_EXAMS.filter((e) => e.routine || /Radiografía|sangre/.test(e.text)),
    monitoring: REASSESSMENT,
    treatment: HOME_CARE,
    routes: ['alta', 'cuidadores'],
    cautions: ['< 6 semanas: la bronquiolitis puede presentarse solo con apnea']
  },
  bql_hospitalaria: {
    title: 'Bronquiolitis con criterio de derivación u hospitalización',
    differentials: BRONCHIOLITIS_DIFFERENTIALS,
    exams: BRONCHIOLITIS_EXAMS,
    monitoring: REASSESSMENT,
    treatment: [BRONCHIOLITIS_SUPPORT.fluidsTube, BRONCHIOLITIS_SUPPORT.fluidsIv, BRONCHIOLITIS_SUPPORT.suctionApnea],
    routes: ['oxigeno', 'desobstruccion'],
    cautions: ['< 6 semanas: la bronquiolitis puede presentarse solo con apnea']
  },
  bql_insuficiencia: {
    title: 'Insuficiencia respiratoria inminente',
    differentials: BRONCHIOLITIS_DIFFERENTIALS,
    exams: BRONCHIOLITIS_EXAMS.filter((e) => !e.routine || /Oximetría/.test(e.text)),
    monitoring: REASSESSMENT.slice(0, 1),
    treatment: [BRONCHIOLITIS_SUPPORT.cpap, BRONCHIOLITIS_SUPPORT.fluidsIv, BRONCHIOLITIS_SUPPORT.suctionApnea],
    routes: ['oxigeno'],
    cautions: ['No iniciar kinesiterapia: prioridad es la estabilización y el escalamiento']
  },
  sib_leve: {
    title: 'Sibilancias ≤ 5 años: exacerbación leve',
    differentials: WHEEZE_DIFFERENTIALS,
    exams: WHEEZE_EXAMS,
    monitoring: REASSESSMENT,
    treatment: [it('Tratamiento broncodilatador y observación según la vía SBO (indicación médica)', ['GINA-2025'], { route: 'sbo' }),
      it('Al alta: plan de acción escrito, técnica de inhalador con aerocámara y control en 1-3 días', ['GINA-2025'], { route: 'alta' })],
    routes: ['sbo', 'alta'],
    cautions: ['< 12 meses con primer episodio: usar la vía de bronquiolitis']
  },
  sib_grave: {
    title: 'Sibilancias ≤ 5 años: exacerbación moderada/grave o sin respuesta',
    differentials: WHEEZE_DIFFERENTIALS,
    exams: WHEEZE_EXAMS,
    monitoring: REASSESSMENT.slice(0, 1),
    treatment: [it('Tratamiento de la 1ª hora, oxígeno y criterios de traslado según la vía SBO (indicación médica)', ['GINA-2025'], { route: 'sbo' })],
    routes: ['sbo', 'oxigeno'],
    cautions: ['Signos de gravedad o sin respuesta: traslado/derivación según la vía SBO']
  },
  hipoxemia_o2: {
    title: 'Hipoxemia que requiere oxígeno / CNAF',
    differentials: BRONCHIOLITIS_DIFFERENTIALS,
    exams: BRONCHIOLITIS_EXAMS.filter((e) => /Oximetría|Gas capilar|Radiografía/.test(e.text)),
    monitoring: REASSESSMENT.slice(0, 1),
    treatment: [it('Oxígeno al umbral de la condición; CNAF solo si falla el bajo flujo o enfermedad grave; escalar ante falla', ['PREDICT-2025', 'NICE-NG9'], { route: 'oxigeno' }), BRONCHIOLITIS_SUPPORT.cpap],
    routes: ['oxigeno'],
    cautions: []
  }
});

const CLAIMS_OF_STATE = {
  bql_ambulatoria: ['CG-01', 'CG-02', 'CG-03', 'CG-07', 'CG-08'],
  bql_hospitalaria: ['CG-01', 'CG-02', 'CG-03', 'CG-04', 'CG-08'],
  bql_insuficiencia: ['CG-01', 'CG-02', 'CG-03', 'CG-04', 'CG-08'],
  sib_leve: ['CG-05', 'CG-06', 'CG-03', 'CG-08'],
  sib_grave: ['CG-05', 'CG-06', 'CG-03', 'CG-08'],
  hipoxemia_o2: ['CG-01', 'CG-02', 'CG-03', 'CG-04', 'CG-08']
};

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

// @claim CG-09
// Maps the outcome of another algorithm (kind + its result data) to a guidance state.
// Returns null when the result does not establish a state with specific guidance.
export function stateFor(kind, data) {
  if (!data || typeof data !== 'object') fail('INVALID_INPUT', 'Datos del resultado requeridos');
  if (kind === 'bronchiolitis') {
    return { escalar_alta_complejidad: 'bql_insuficiencia', derivacion_emergencia: 'bql_hospitalaria', hospitalizar: 'bql_hospitalaria', considerar_derivacion: 'bql_hospitalaria', alta_domicilio: 'bql_ambulatoria' }[data.disposition] || null;
  }
  if (kind === 'sbo') {
    if (['usar_via_bronquiolitis', 'registrar_respuesta'].includes(data.decision)) return null;
    if (data.decision === 'tratar_1a_hora_reevaluar' && data.severity === null) return null;
    if (data.decision === 'mejoria_continuar_observacion' && data.severity !== 'leve') return 'sib_grave';
    return ['tratar_y_observar_1h', 'mejoria_continuar_observacion', 'estable_evaluar_alta'].includes(data.decision) ? 'sib_leve' : 'sib_grave';
  }
  if (kind === 'oxygen') {
    // Wheeze ≤ 5 years: oxygen is part of the SBO pathway (GINA), never the bronchiolitis guidance.
    if (data.condition === 'sibilancias') return data.escalation ? 'sib_grave' : null;
    return data.escalation ? 'bql_insuficiencia' : data.startOxygen ? 'hipoxemia_o2' : null;
  }
  if (kind === 'hfnc_response') return data.decision === 'responde_mantener' ? 'hipoxemia_o2' : 'bql_insuficiencia';
  return null;
}

export function listStates() {
  return Object.entries(STATES).map(([id, s]) => ({ id, title: s.title }));
}

export function guidanceFor(state) {
  const s = STATES[state];
  if (!s) fail('UNKNOWN_STATE', `Estado desconocido: ${state}. Válidos: ${Object.keys(STATES).join(', ')}`);
  const sources = [...new Set([...s.differentials, ...s.exams, ...s.monitoring, ...s.treatment].flatMap((x) => x.sources))];
  return {
    state,
    title: s.title,
    differentials: s.differentials.map((d) => ({ name: d.text, clue: d.clue || null, sources: d.sources })),
    exams: s.exams.map((e) => ({ name: e.text, routine: e.routine, when: e.when || null, sources: e.sources })),
    monitoring: s.monitoring.map((m) => ({ text: m.text, sources: m.sources })),
    treatment: s.treatment.map((t) => ({ text: t.text, route: t.route || null, sources: t.sources })),
    routes: s.routes,
    cautions: s.cautions,
    claims: CLAIMS_OF_STATE[state],
    sources
  };
}
