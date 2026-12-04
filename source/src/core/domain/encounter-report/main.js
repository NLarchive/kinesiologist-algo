// core.encounter_report — Ring 0 (core/domain). Zero imports.
// Printable record of a kinesiology encounter that carries every official variable a clinical
// record must contain in Chile, plus the clinical findings and the per-state guidance of the
// session. Idea taken from test-neurologico-vet (PDF report with patient data and a
// "missing data" list), rebuilt on Chilean official sources:
//  - Decreto 41/2012 (reglamento de fichas clínicas), art. 6 a)-d): minimum content.
//  - Norma Técnica 231 (2023) «Estándares de Información en Salud» and the MINSAL FHIR guide
//    «Atención de Urgencia Interoperable» (draft): categorization, vital signs, diagnosis,
//    procedures and discharge type of an urgent-care encounter.
//  - WHO ICD-10 (2019) for the diagnosis code.
// Privacy: this unit is pure. The UI keeps the values in memory only (never persisted).

export const CITATIONS = ['DECRETO-41-2012', 'MINSAL-NT231-2023', 'MINSAL-FHIR-URG-2026', 'WHO-ICD10-2019'];

// @claim REP-05
export const ICD10 = Object.freeze({
  'J21.0': 'Bronquiolitis aguda debida a virus sincicial respiratorio',
  'J21.1': 'Bronquiolitis aguda debida a metapneumovirus humano',
  'J21.8': 'Bronquiolitis aguda debida a otros microorganismos especificados',
  'J21.9': 'Bronquiolitis aguda, no especificada',
  'R06.2': 'Sibilancias',
  'J45.9': 'Asma, no especificada',
  otro: 'Otro diagnóstico (especificar)'
});

const f = (id, label, type, extra = {}) => Object.freeze({ id, label, type, required: true, ...extra });
const opt = (id, label, type, extra = {}) => f(id, label, type, { ...extra, required: false });

// @claim REP-01
const PATIENT = {
  id: 'paciente', title: 'Identificación del paciente', basis: 'DS 41/2012 art. 6 a)',
  fields: [
    f('nombre', 'Nombre completo', 'text'),
    f('docTipo', 'Tipo de documento de identificación', 'select', { choices: { run: 'RUN (cédula de identidad)', pasaporte: 'Pasaporte', otro: 'Otro documento', sin_documento: 'Sin documento (recién nacido / en trámite)' } }),
    f('docNumero', 'Número de documento', 'text', { requiredUnless: { field: 'docTipo', equals: 'sin_documento' } }),
    f('sexo', 'Sexo biológico', 'select', { choices: { '1': 'Hombre', '2': 'Mujer', '3': 'Intersexual', '93': 'No informado', '99': 'Desconocido' } }),
    f('fechaNacimiento', 'Fecha de nacimiento', 'date'),
    f('domicilio', 'Domicilio', 'text'),
    f('contacto', 'Teléfono de contacto y/o correo electrónico', 'text'),
    f('ocupacion', 'Ocupación', 'text', { default: 'No aplica (lactante)' }),
    f('representante', 'Representante legal o apoderado (nombre y relación)', 'text'),
    f('prevision', 'Sistema de salud al que pertenece', 'select', { choices: { '1': 'FONASA', '2': 'ISAPRE', '3': 'CAPREDENA', '4': 'DIPRECA', '5': 'SISA', '96': 'Ninguna', '99': 'Desconocido', otra: 'Otra (valor legado)', ffaa: 'CAPREDENA / DIPRECA (valor legado sin desglosar)' } }),
    opt('sexoRegistral', 'Sexo registral (catálogo FHIR de referencia)', 'select', { choices: { M: 'Masculino', F: 'Femenino', X: 'No binario', I: 'Indeterminado', D: 'Desconocido' } })
  ]
};

// @claim REP-02
const RECORD = {
  id: 'ficha', title: 'Ficha y prestador', basis: 'DS 41/2012 art. 6 b) · NT 231',
  fields: [
    f('numeroFicha', 'Número identificador de la ficha', 'text'),
    f('establecimiento', 'Prestador (nombre completo del establecimiento)', 'text'),
    f('rutPrestador', 'RUT del prestador', 'text'),
    f('profesional', 'Profesional que atiende (nombre completo)', 'text'),
    f('runProfesional', 'RUN del profesional', 'text'),
    f('profesion', 'Título profesional', 'text', { default: 'Kinesiólogo/a' }),
    opt('registroSis', 'N.º Registro Nacional de Prestadores Individuales (Superintendencia de Salud)', 'text')
  ]
};

// @claim REP-03
const CARE = {
  id: 'atencion', title: 'Registro de la atención', basis: 'DS 41/2012 art. 6 c) · campos del formulario según su origen',
  fields: [
    f('fechaHora', 'Fecha y hora de la atención', 'datetime'),
    opt('categorizacion', 'Categorización de urgencia (ESI, referencia FHIR en borrador)', 'select', { choices: { C1: 'C1', C2: 'C2', C3: 'C3', C4: 'C4', C5: 'C5', no_realizada: 'No realizada / no aplica' } }),
    f('motivo', 'Motivo de consulta', 'textarea'),
    f('anamnesis', 'Anamnesis', 'textarea'),
    opt('pesoKg', 'Peso', 'number', { unit: 'kg', min: 0.5, max: 40 }),
    opt('temperatura', 'Temperatura', 'number', { unit: '°C', min: 30, max: 43 }),
    f('fr', 'Frecuencia respiratoria', 'number', { unit: 'rpm', min: 5, max: 150 }),
    f('fc', 'Frecuencia cardiaca', 'number', { unit: 'lpm', min: 30, max: 260 }),
    f('spo2', 'Saturación de oxígeno (SpO2)', 'number', { unit: '%', min: 50, max: 100 }),
    f('fio2', 'FiO2 durante la medición (21 = aire ambiente)', 'number', { unit: '%', min: 21, max: 100, default: 21 }),
    opt('tal', 'Escala de Tal modificada', 'number', { unit: '/12', min: 0, max: 12 }),
    f('diagnostico', 'Hipótesis diagnóstica (CIE-10)', 'select', { choices: ICD10 }),
    f('diagnosticoTexto', 'Diagnóstico (texto)', 'text', { requiredIf: { field: 'diagnostico', equals: 'otro' } }),
    f('procedimientos', 'Procedimientos realizados', 'multi', { choices: {
      evaluacion_kinesica: 'Evaluación kinésica respiratoria', aspiracion_nasal: 'Aseo / aspiración nasal', oxigenoterapia: 'Oxigenoterapia',
      cnaf: 'Cánula nasal de alto flujo', kinesiterapia_respiratoria: 'Kinesiterapia respiratoria', inhaloterapia: 'Inhaloterapia según indicación médica',
      educacion: 'Educación a cuidadores' } }),
    f('indicaciones', 'Indicaciones', 'textarea'),
    f('destino', 'Destino / tipo de egreso (catálogo local, referencia FHIR en borrador)', 'select', { choices: {
      alta_domicilio: 'Alta a domicilio', observacion: 'Observación en el servicio', hospitalizacion: 'Hospitalización',
      derivacion_otro_centro: 'Derivación / traslado a otro centro', upc: 'Unidad de paciente crítico' } }),
    opt('seguimiento', 'Control / seguimiento', 'text')
  ]
};

// @claim REP-04
const DECISIONS = {
  id: 'decisiones', title: 'Decisiones del paciente o su representante', basis: 'DS 41/2012 art. 6 d)',
  fields: [
    f('consentimiento', 'Consentimiento / decisión', 'select', { choices: { verbal: 'Consentimiento verbal informado', escrito: 'Consentimiento informado escrito', rechazo_parcial: 'Rechazo parcial de tratamiento', rechazo: 'Rechazo de tratamiento / alta voluntaria', no_aplica: 'No aplica' } }),
    f('detalleDecision', 'Detalle del rechazo o requerimiento (culturales, religiosos, etc.)', 'text', { requiredIf: { field: 'consentimiento', in: ['rechazo_parcial', 'rechazo'] } })
  ]
};

export const SECTIONS = Object.freeze([PATIENT, RECORD, CARE, DECISIONS]);
const FIELDS = new Map(SECTIONS.flatMap((s) => s.fields.map((x) => [x.id, x])));

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

// Chilean RUN check digit (módulo 11). Input validation, not a clinical rule.
export function isValidRun(run) {
  if (typeof run !== 'string') return false;
  const clean = run.replace(/[.\s]/g, '').toUpperCase();
  const m = clean.match(/^(\d{1,8})-?([\dK])$/);
  if (!m) return false;
  let sum = 0; let mul = 2;
  for (const d of m[1].split('').reverse()) { sum += Number(d) * mul; mul = mul === 7 ? 2 : mul + 1; }
  const r = 11 - (sum % 11);
  const dv = r === 11 ? '0' : r === 10 ? 'K' : String(r);
  return dv === m[2];
}

function isRequired(field, v) {
  if (field.requiredUnless) return v[field.requiredUnless.field] !== field.requiredUnless.equals;
  if (field.requiredIf) {
    const x = v[field.requiredIf.field];
    return field.requiredIf.in ? field.requiredIf.in.includes(x) : x === field.requiredIf.equals;
  }
  return field.required;
}

const empty = (x) => x === undefined || x === null || (typeof x === 'string' && x.trim() === '') || (Array.isArray(x) && x.length === 0);

function checkValue(field, x) {
  if (field.type === 'number') {
    if (typeof x !== 'number' || Number.isNaN(x) || x < field.min || x > field.max) fail('INVALID_INPUT', `${field.label}: ${field.min}-${field.max}`);
  } else if (field.type === 'select') {
    if (!Object.hasOwn(field.choices, x)) fail('INVALID_INPUT', `${field.label}: valor desconocido ${x}`);
  } else if (field.type === 'multi') {
    if (!Array.isArray(x)) fail('INVALID_INPUT', `${field.label}: lista requerida`);
    for (const k of x) if (!Object.hasOwn(field.choices, k)) fail('INVALID_INPUT', `${field.label}: valor desconocido ${k}`);
  } else if (field.type === 'date') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) fail('INVALID_INPUT', `${field.label}: formato AAAA-MM-DD`);
  } else if (field.type === 'datetime') {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(x)) fail('INVALID_INPUT', `${field.label}: formato AAAA-MM-DDThh:mm`);
  } else if (typeof x !== 'string') fail('INVALID_INPUT', `${field.label}: texto requerido`);
}

function display(field, x) {
  if (empty(x)) return '—';
  if (field.type === 'select') return field.id === 'diagnostico' && x !== 'otro' ? `${x} · ${field.choices[x]}` : field.choices[x];
  if (field.type === 'multi') return x.map((k) => field.choices[k]).join('; ');
  if (field.type === 'number') return `${x}${field.unit ? ` ${field.unit}` : ''}`;
  if (field.type === 'datetime') return x.replace('T', ' ').slice(0, 16);
  return x;
}

// Form description for the UI (JSON-friendly).
export function reportTemplate() {
  return SECTIONS.map((s) => ({ id: s.id, title: s.title, basis: s.basis, fields: s.fields.map((x) => {
    if (x.id !== 'prevision') return { ...x };
    const { ffaa, otra, ...choices } = x.choices;
    return { ...x, choices };
  }) }));
}

// @claim REP-06
// Pre-fills report values from the plain results of the session's algorithms.
export function prefillFromResults(results = {}) {
  if (!results || typeof results !== 'object') fail('INVALID_INPUT', 'Resultados requeridos');
  const v = {};
  const r = results;
  if (r.vitals?.rr?.value != null) v.fr = r.vitals.rr.value;
  if (r.vitals?.hr?.value != null) v.fc = r.vitals.hr.value;
  if (typeof r.tal?.total === 'number') v.tal = r.tal.total;
  // Decisions and proposed actions remain in the session findings. The clinician records actual care separately.
  return v;
}

const LEGACY_PATIENT_CODES = {
  sexo: { masculino: '1', femenino: '2', intersexual: '3', no_informado: '93', desconocido: '99' },
  prevision: { fonasa: '1', isapre: '2', capredena: '3', dipreca: '4', sisa: '5', sin_prevision: '96', desconocido: '99' }
};

export function buildReport(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const values = { ...input.values };
  for (const [field, codes] of Object.entries(LEGACY_PATIENT_CODES)) {
    const previous = values[field];
    if (Object.hasOwn(codes, previous)) values[field] = codes[previous];
  }
  for (const k of Object.keys(values)) {
    if (!FIELDS.has(k)) fail('INVALID_INPUT', `Campo desconocido: ${k}`);
    if (empty(values[k])) delete values[k];
    else checkValue(FIELDS.get(k), values[k]);
  }
  for (const x of FIELDS.values()) if (x.default !== undefined && values[x.id] === undefined) values[x.id] = x.default;
  const findings = Array.isArray(input.findings) ? input.findings : [];
  const guidance = Array.isArray(input.guidance) ? input.guidance : [];

  const missing = [];
  let required = 0; let filled = 0;
  const sections = SECTIONS.map((s) => ({
    id: s.id, title: s.title, basis: s.basis,
    rows: s.fields.map((x) => {
      const req = isRequired(x, values);
      const isMissing = req && empty(values[x.id]);
      if (req) { required += 1; if (!isMissing) filled += 1; }
      if (isMissing) missing.push({ section: s.title, field: x.id, label: x.label });
      return { id: x.id, label: x.label, value: values[x.id] ?? null, display: display(x, values[x.id]), required: req, missing: isMissing };
    })
  }));

  const warnings = [];
  if (values.docTipo === 'run' && values.docNumero && !isValidRun(values.docNumero)) warnings.push('RUN del paciente con dígito verificador inválido');
  if (values.runProfesional && !isValidRun(values.runProfesional)) warnings.push('RUN del profesional con dígito verificador inválido');
  if (!findings.length) warnings.push('Sin evaluaciones registradas en la sesión: el informe no incluye hallazgos de los algoritmos');

  return {
    title: 'Informe de atención kinesiológica respiratoria',
    generatedAt: typeof input.generatedAt === 'string' ? input.generatedAt : null,
    sections,
    findings,
    guidance,
    missing,
    warnings,
    completeness: { required, filled, percent: required ? Math.round((filled / required) * 100) : 100 },
    complete: missing.length === 0,
    legal: [
      'Contenido mínimo según art. 6 del DS 41/2012 (reglamento de fichas clínicas). Debe incorporarse a la ficha clínica del establecimiento.',
      'Documento generado en el dispositivo; la aplicación no guarda datos del paciente.'
    ]
  };
}

export function reportToText(report) {
  if (!report || !Array.isArray(report.sections)) fail('INVALID_INPUT', 'Informe requerido');
  const L = [report.title.toUpperCase()];
  if (report.generatedAt) L.push(`Generado: ${report.generatedAt}`);
  for (const s of report.sections) {
    L.push('', `## ${s.title} (${s.basis})`);
    for (const r of s.rows) if (r.required || r.value != null) L.push(`${r.label}: ${r.display}${r.missing ? '  [FALTA]' : ''}`);
  }
  if (report.findings.length) {
    L.push('', '## Evaluaciones de la sesión');
    for (const x of report.findings) { L.push(`- [${x.badge}] ${x.title}: ${x.headline}`); for (const d of x.details || []) L.push(`    · ${d}`); }
  }
  if (report.guidance.length) {
    L.push('', '## Próximos pasos por estado');
    for (const g of report.guidance) {
      L.push(`- ${g.title}`);
      if (g.differentials?.length) L.push(`    Diferenciales: ${g.differentials.map((d) => d.name).join('; ')}`);
      if (g.exams?.length) L.push(`    Exámenes/mediciones: ${g.exams.map((e) => `${e.name}${e.routine ? '' : ' (no de rutina)'}`).join('; ')}`);
      if (g.treatment?.length) L.push(`    Tratamiento/soporte: ${g.treatment.map((t) => t.text).join('; ')}`);
    }
  }
  if (report.missing.length) L.push('', `DATOS OBLIGATORIOS FALTANTES (${report.missing.length}): ${report.missing.map((m) => m.label).join('; ')}`);
  for (const w of report.warnings) L.push(`Advertencia: ${w}`);
  L.push('', ...report.legal, '', 'Firma del profesional: ______________________');
  return L.join('\n');
}
