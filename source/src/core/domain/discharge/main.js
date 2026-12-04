// core.discharge — Ring 0 (core/domain). Zero imports.
// Discharge readiness from international sources:
//  - urgencia (ED / urgent care): PREDICT 2025 R7 (observation rule by SpO2 + 7 safe-discharge criteria)
//  - hospital (after admission): NICE NG9 2021 (stable, adequate fluids, SpO2 maintained 4 h incl. sleep)
//  - sibilancias (wheeze ≤ 5 y): GINA 2026 (clinical response, room-air saturation and home resources)
// Caregiver red flags: NICE NG9. MINSAL 2024 kept as local comparator.

export const CITATIONS = ['PREDICT-2025', 'NICE-NG9', 'GINA-2026', 'MINSAL-2024-BQL'];

// @claim DIS-04
export const CAREGIVER_RED_FLAGS = Object.freeze([
  'Respira con más esfuerzo: quejido, aleteo nasal o se le hunden mucho las costillas.',
  'Come entre la mitad y tres cuartos de lo habitual, o no moja pañales en 12 horas.',
  'Tiene pausas en la respiración (apneas) o se pone azulado.',
  'Está agotado: no responde como siempre o solo despierta con mucho estímulo.'
]);

export const EDUCATION_ITEMS = Object.freeze({
  red_flags: 'Cuidadores reconocen los signos de alarma y tienen información escrita',
  nasal_care: 'Aseo nasal suave si las secreciones dificultan respirar o alimentarse',
  feeding: 'Alimentación fraccionada',
  follow_up: 'Control/seguimiento acordado',
  smoke_free: 'No fumar en el hogar',
  action_plan: 'Plan de acción escrito (sibilancias)',
  inhaler_technique: 'Técnica de inhalador con aerocámara revisada (sibilancias)'
});

const REQUIRED_EDU = {
  urgencia: ['red_flags', 'follow_up'],
  hospital: ['red_flags', 'follow_up'],
  sibilancias: ['action_plan', 'inhaler_technique', 'follow_up']
};

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

export function dischargeReadiness(input) {
  if (!input || typeof input !== 'object') fail('INVALID_INPUT', 'Entrada requerida');
  const { context } = input;
  if (!['urgencia', 'hospital', 'sibilancias'].includes(context)) fail('INVALID_INPUT', "context: 'urgencia' | 'hospital' | 'sibilancias'");
  const f = (k) => input[k] === true;
  const unmet = [];
  let followUp;
  let observation = null;

  if (context !== 'sibilancias') {
    if (typeof input.ageMonths !== 'number' || input.ageMonths < 0) fail('INVALID_INPUT', 'Edad requerida');
    if (typeof input.spo2 !== 'number' || input.spo2 < 50 || input.spo2 > 100) fail('INVALID_INPUT', 'SpO2 (aire ambiente) requerida');
    if (input.ageWeeks != null && (!Number.isFinite(input.ageWeeks) || input.ageWeeks < 0)) fail('INVALID_INPUT', 'Edad en semanas inválida');
    const ageUncertain = input.ageWeeks == null && input.ageMonths <= 2;
    const under6Weeks = input.ageWeeks != null && input.ageWeeks < 6;
    const threshold = under6Weeks || ageUncertain || f('comorbidity') ? 92 : 90;
    if (!f('clinicallyStable')) unmet.push('Clínicamente estable (esfuerzo respiratorio leve a moderado)');
    if (!f('adequateIntake')) unmet.push('Ingesta ≥ la mitad de lo habitual y pañales mojados > la mitad de lo habitual');

    if (context === 'urgencia') {
      // @claim DIS-01
      const needsObservation = f('receivedOxygenOrSupport') || input.spo2 <= 94;
      if (needsObservation) {
        const hrs = input.hoursObservedRoomAir ?? 0;
        observation = `Observar 3-4 h en aire ambiente incluyendo un período de sueño, con SpO2 ≥ ${threshold}%`;
        if (hrs < 3 || !f('sleepObserved')) unmet.push(observation);
        if (input.spo2 < threshold) unmet.push(`SpO2 < ${threshold}% en aire ambiente`);
      } else {
        observation = 'SpO2 ≥ 95% sin oxígeno: no requiere observación para mantener saturación';
      }
      // @claim DIS-02
      if (!f('caregiverConfident')) unmet.push('Cuidador confiado en manejar en casa');
      if (!f('socialOk')) unmet.push('Situación social, transporte y hora del día adecuados');
      followUp = 'Seguimiento local donde corresponda';
    } else {
      // @claim DIS-03
      const hrs = input.hoursObservedRoomAir ?? 0;
      if (hrs < 4 || !f('sleepObserved') || input.spo2 <= threshold) unmet.push(`SpO2 > ${threshold}% en aire mantenida 4 h incluyendo un período de sueño`);
      followUp = 'Seguimiento según protocolo local';
    }
  } else {
    // @claim DIS-05
    if (!f('clinicallyStable')) unmet.push('Estable: puede levantarse, comer y beber');
    if (!f('mildAfterTreatment')) unmet.push('Cumple criterios clínicos de presentación leve de forma sostenida');
    if (f('furtherSalbutamolNeeded')) unmet.push('Persiste necesidad de salbutamol adicional durante la observación');
    if (input.spo2 != null && (!Number.isFinite(input.spo2) || input.spo2 < 50 || input.spo2 > 100)) fail('INVALID_INPUT', 'SpO2 (aire ambiente) inválida');
    if (!(input.spo2 >= 92)) unmet.push('SpO2 en aire ambiente ≥ 92%');
    const hours = input.hoursSinceLastSalbutamol ?? 0;
    if (!Number.isFinite(hours) || hours < 0) fail('INVALID_INPUT', 'Tiempo desde el último salbutamol inválido');
    observation = 'Mantener criterios de presentación leve al menos 1-2 h después de la última dosis de salbutamol.';
    if (hours < 1) unmet.push(observation);
    if (!f('homeResources')) unmet.push('Recursos y seguimiento disponibles en domicilio');
    followUp = 'Control en 1-3 días y nuevamente en 2-3 meses, según contexto.';
  }

  const education = input.education || [];
  for (const e of education) if (!EDUCATION_ITEMS[e]) fail('INVALID_INPUT', `Ítem educativo desconocido: ${e}`);
  for (const e of REQUIRED_EDU[context]) if (!education.includes(e)) unmet.push(`Educación pendiente: ${EDUCATION_ITEMS[e]}`);

  return { context, ready: unmet.length === 0, unmet, observation, followUp, caregiverRedFlags: CAREGIVER_RED_FLAGS };
}
