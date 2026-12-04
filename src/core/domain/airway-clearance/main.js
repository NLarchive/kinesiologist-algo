// core.airway_clearance — Ring 0 (core/domain). Zero imports.
// Airway clearance decisions from international sources: NICE NG9, PREDICT 2025 (R15, R16),
// AAP 2014, HAS 2019 and the Cochrane 2023 certainty grading per technique family.
// Upper airway: Mussman 2013 (deep suction) and Gomes 2016 (retrograde rhinopharyngeal clearance).
// MINSAL 2024 / GES 2013 indications shown only as local comparators.

export const CITATIONS = ['NICE-NG9', 'PREDICT-2025', 'AAP-2014', 'HAS-2019', 'COCHRANE-CPT-2023', 'GAJDOS-2010', 'CONESA-SEGURA-2019', 'GOMES-2016', 'MUSSMAN-2013', 'GINA-2026', 'CASTRO-RODRIGUEZ-2014', 'MINSAL-2024-BQL', 'MINSAL-2013-GES-IRA'];

// @claim ACL-05
export const TECHNIQUES = Object.freeze({
  ELPr: {
    name: 'Espiración lenta prolongada (ELPr)',
    evidence: 'Certeza baja: mejoría leve a moderada de la gravedad en bronquiolitis moderada (Cochrane 2023); las guías internacionales no la recomiendan de rutina.',
    sources: ['COCHRANE-CPT-2023', 'CONESA-SEGURA-2019']
  },
  TOS_ASISTIDA: {
    name: 'Tos provocada / asistida',
    evidence: 'Sin ensayos aislados de calidad; parte de evaluación kinésica en comorbilidad.',
    sources: ['NICE-NG9']
  },
  DRR: {
    name: 'Desobstrucción rinofaríngea retrógrada (DRR) con suero fisiológico',
    evidence: 'Un ECA: menos esfuerzo respiratorio y efectos adversos que la aspiración nasofaríngea (Gomes 2016). Evidencia limitada.',
    sources: ['GOMES-2016']
  }
});

// @claim ACL-06
export const CONTRAINDICATED = Object.freeze([
  { name: 'Percusión / clapping y vibración (kinesiterapia convencional)', why: 'Sin efecto en la gravedad (certeza alta); contraindicadas por HAS.', sources: ['COCHRANE-CPT-2023', 'HAS-2019'] },
  { name: 'Técnicas de espiración forzada', why: 'Sin beneficio en bronquiolitis grave y con eventos adversos importantes (certeza alta).', sources: ['COCHRANE-CPT-2023', 'GAJDOS-2010'] },
  { name: 'Aspiración nasofaríngea profunda de rutina', why: 'No usar de rutina; asociada a mayor estadía.', sources: ['PREDICT-2025', 'MUSSMAN-2013'] }
]);

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

const DIAG = ['bronquiolitis', 'sbo'];

// @claim ACL-03 @claim ACL-04
function upperAirwayPlan(f) {
  if (f('apnea')) return ['Aspiración de vía aérea superior indicada ante apnea, aunque no haya secreciones evidentes (NICE).'];
  if (f('nasalObstruction') && (f('respiratoryDistressFromSecretions') || f('feedingDifficultyFromSecretions'))) {
    return [
      'Considerar aspiración nasal superficial: secreciones de vía aérea alta causan dificultad respiratoria o problemas para alimentarse (NICE; PREDICT R16a).',
      'Evitar aspiración profunda de rutina (PREDICT R16b; Mussman 2013). La DRR es una alternativa con evidencia limitada.'
    ];
  }
  if (f('nasalObstruction')) return ['Aspiración nasal NO rutinaria: solo si las secreciones causan dificultad respiratoria o para alimentarse (NICE; PREDICT R16a).'];
  return [];
}

export function selectAirwayClearance(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const { diagnosis } = input;
  if (!DIAG.includes(diagnosis)) fail('INVALID_INPUT', `diagnosis: ${DIAG.join('|')}`);
  if (input.severity != null && !['leve', 'moderada', 'grave'].includes(input.severity)) fail('INVALID_INPUT', 'severity: leve|moderada|grave');
  const f = (k) => input[k] === true;
  const rationale = [];
  const upperAirway = upperAirwayPlan(f);
  let decision;
  let techniques = [];
  const localComparator = [];

  if (input.triageLevel === 'rojo') {
    decision = 'no_ahora';
    rationale.push('Triage rojo: estabilización médica antes de cualquier intervención kinésica.');
    return { decision, techniques: [], upperAirway, contraindicated: CONTRAINDICATED.map((c) => c.name), rationale, localComparator };
  }

  if (diagnosis === 'bronquiolitis') {
    // @claim ACL-01 @claim ACL-02
    if (f('relevantComorbidity')) {
      decision = 'evaluacion_kinesica_por_comorbilidad';
      rationale.push('Comorbilidad relevante (p. ej. atrofia muscular espinal, traqueomalacia grave) con dificultad para movilizar secreciones: considerar evaluación kinésica (NICE).');
      techniques = ['ELPr', 'TOS_ASISTIDA'];
    } else {
      decision = 'no_indicada';
      rationale.push('Bronquiolitis sin comorbilidad relevante: no realizar kinesiterapia torácica, en cualquier gravedad y contexto (NICE; PREDICT R15; AAP; HAS).');
      rationale.push('Cochrane 2023: técnicas lentas con certeza baja de beneficio; convencionales y forzadas sin beneficio (certeza alta).');
      if (f('bronchialHypersecretion') || f('ineffectiveCough') || f('atelectasis')) {
        localComparator.push('MINSAL 2024 (comparador local) admite ELPr/tos asistida/DRR caso a caso en moderada-grave con hipersecreción, tos ineficaz o atelectasia; esto NO está respaldado por guías internacionales.');
      }
    }
  } else {
    // @claim ACL-07
    if (f('severeExacerbation')) {
      decision = 'diferir';
      rationale.push('Exacerbación grave: la aplicación difiere la intervención kinésica mientras se priorizan la evaluación médica y el tratamiento agudo según GINA 2026.');
    } else {
      decision = 'sin_recomendacion_internacional';
      rationale.push('GINA 2026 omite la kinesiterapia torácica de su vía aguda para menores de 6 años. Un ensayo en lactantes tratados de forma ambulatoria encontró que añadir espiración lenta y tos asistida no mejoró el desenlace de alta en la primera hora.');
      if (f('bronchialHypersecretion') || f('ineffectiveCough')) {
        localComparator.push('GES 2013 (comparador local) recomienda ELPr y tos asistida ante hipersecreción o tos ineficaz con Tal ≤ 8.');
      }
    }
  }

  return {
    decision,
    techniques: techniques.map((id) => ({ id, ...TECHNIQUES[id] })),
    upperAirway,
    contraindicated: CONTRAINDICATED.map((c) => c.name),
    rationale,
    localComparator
  };
}
