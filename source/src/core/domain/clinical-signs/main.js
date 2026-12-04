// core.clinical_signs — Ring 0 (core/domain). Zero imports.
// "How do I identify this state?": a catalog of the bedside tests/signs that the algorithms use
// as inputs, each with technique, normal finding, abnormal finding, the routes that use it and
// the ids of its illustrative images (one "test" image = how to examine, one "result" image =
// what the finding looks like). Idea taken from test-neurologico-vet (method + test/result
// images per question). Image prompts/alt texts live in src/ui/pwa/images/images.json.

export const CITATIONS = ["DIECKMANN-2010","HORECZKO-2013","TAL-1983","GOLAN-TRIPTO-2018","NICE-NG9","GINA-2025","PREDICT-2025","FLEMING-2011","WHO-POCKET-2013","OPEN-RN-SKILLS","MINSAL-2013-GES-IRA","MINSAL-2024-BQL","GINA-2026"];

export const GROUPS = Object.freeze({
  tep: 'Triángulo de Evaluación Pediátrica',
  respiratorio: 'Trabajo respiratorio',
  oxigenacion: 'Oxigenación',
  hemodinamia: 'Frecuencias por edad',
  general: 'Estado general e hidratación',
  gravedad: 'Signos de gravedad (sibilancias ≤ 5 años)'
});

const sign = (id, group, name, technique, normal, abnormal, usedIn, claim, relatedClaims = []) => Object.freeze({
  id, group, name, technique, normal, abnormal, usedIn, claim, relatedClaims, images: [`${id}-test`, `${id}-result`]
});

// @claim SG-01
const TEP = [
  sign('tep_apariencia', 'tep', 'Apariencia (TICLS)',
    'Observar rápidamente a distancia y sin tocar, teniendo en cuenta su desarrollo: tono, interacción, consolabilidad, mirada y llanto.',
    'Tono adecuado, interactúa, se consuela, fija la mirada, llanto vigoroso.',
    'Hipotonía, no interactúa, inconsolable, mirada perdida, llanto débil: lado del triángulo alterado.',
    ['triage'], 'SG-01'),
  sign('tep_trabajo_respiratorio', 'tep', 'Trabajo respiratorio',
    'Observar a distancia el tórax descubierto y escuchar sin fonendoscopio: ruidos anormales, posición, retracciones y aleteo nasal.',
    'Respiración silenciosa, sin retracciones ni aleteo, posición libre.',
    'Quejido, estridor o sibilancias audibles, posición de trípode/olfateo, retracciones, aleteo nasal, cabeceo.',
    ['triage'], 'SG-01'),
  sign('tep_circulacion', 'tep', 'Circulación cutánea',
    'Observar la piel descubierta (cara, tórax, extremidades) con buena luz.',
    'Coloración rosada y homogénea.',
    'Palidez, piel moteada (marmórea) o cianosis.',
    ['triage'], 'SG-01')
];

// @claim SG-02 @claim SG-06 @claim SG-07 @claim SG-08
const TAL_SIGNS = [
  sign('frecuencia_respiratoria', 'respiratorio', 'Frecuencia respiratoria',
    'Contar las respiraciones durante un minuto completo con el niño tranquilo, observando el movimiento toracoabdominal.',
    'Dentro de los centiles esperados para la edad.',
    'En bronquiolitis, NICE indica considerar derivación si FR > 60 rpm. Una FR > 70 rpm es un ejemplo de dificultad respiratoria grave.',
    ['signos', 'tal', 'bronquiolitis', 'sbo'], 'SG-02'),
  sign('sibilancias_crepitos', 'respiratorio', 'Sibilancias y crépitos (auscultación)',
    'Auscultar ambos campos pulmonares, anterior y posterior, en inspiración y espiración; luego escuchar sin fonendoscopio.',
    'Murmullo pulmonar simétrico sin ruidos agregados.',
    'Sibilancias: sonidos agudos, a menudo espiratorios. Los crépitos finos son chasquidos breves; si son focales persistentes, considerar neumonía. MINSAL 2013 gradúa las sibilancias desde fin de espiración con fonendoscopio hasta audibles a distancia.',
    ['tal'], 'SG-06'),
  sign('retraccion', 'respiratorio', 'Retracción / uso de musculatura accesoria',
    'Descubrir el tórax y observar en reposo: región subcostal, intercostal, supraesternal y supraclavicular; buscar cabeceo.',
    'Sin retracciones.',
    'Tal chileno MINSAL 2024: subcostal leve (+), intercostal moderada (++), o tiraje marcado con cabeceo o retracción supraesternal o supraclavicular (+++).',
    ['tal', 'bronquiolitis', 'sbo'], 'SG-07'),
  sign('cianosis', 'oxigenacion', 'Cianosis',
    'Buscar coloración azulada en la lengua o la mucosa oral para identificar cianosis central.',
    'Mucosas rosadas.',
    'Tal chileno MINSAL 2013: cianosis peribucal con llanto, peribucal en reposo o generalizada en reposo. La cianosis central es una señal de alarma.',
    ['tal', 'bronquiolitis', 'sbo', 'triage'], 'SG-08')
];

// @claim SG-03 @claim SG-09 @claim SG-10 @claim SG-11 @claim SG-12 @claim SG-13 @claim SG-14
const NICE_SIGNS = [
  sign('aleteo_quejido', 'respiratorio', 'Aleteo nasal y quejido',
    'Observar las narinas durante la inspiración y escuchar al final de la espiración, a distancia y sin estimular.',
    'Narinas sin movimiento, espiración silenciosa.',
    'Aleteo nasal y quejido espiratorio son signos de aumento del trabajo respiratorio. En bronquiolitis el quejido puede indicar dificultad grave.',
    ['triage', 'bronquiolitis'], 'SG-03'),
  sign('oximetria', 'oxigenacion', 'Oximetría de pulso',
    'Sensor adecuado al tamaño (mano o pie en lactantes), lactante quieto y tibio; aceptar la lectura solo con curva de pulso estable y FC concordante; registrar si es en aire ambiente u oxígeno.',
    'SpO2 sobre el umbral de la condición (bronquiolitis 90%, 92% si < 6 semanas o condición de base; sibilancias: objetivo con oxígeno ≥ 92%).',
    'En bronquiolitis, iniciar oxígeno si la SpO2 persiste por debajo del umbral de la vía. En sibilancias agudas hasta los 5 años, GINA indica iniciar por debajo de 92% estando despierto. La oximetría puede sobreestimar la SpO2 en personas de piel oscura.',
    ['tal', 'bronquiolitis', 'oxigeno', 'alta', 'sbo'], 'SG-09', ['SG-14']),
  sign('apnea', 'respiratorio', 'Apnea',
    'Preguntar al cuidador por pausas respiratorias y observar al lactante, especialmente < 6 semanas, también durante el sueño y la alimentación.',
    'Sin pausas referidas ni observadas.',
    'Pausas observadas o referidas: derivación inmediata; aspirar vía aérea superior aunque no haya secreciones evidentes.',
    ['bronquiolitis', 'desobstruccion', 'triage'], 'SG-10'),
  sign('hidratacion_ingesta', 'general', 'Hidratación e ingesta',
    'Preguntar cuánto come respecto de lo habitual y por los pañales mojados; examinar mucosas, fontanela, llene capilar y estado general.',
    'Ingesta y pañales mojados similares a lo habitual.',
    'Ingesta reducida, menos pañales mojados o signos clínicos de deshidratación. Para derivación e ingreso, revisar la vía de bronquiolitis; para el alta, usar los criterios de alta. Sin pañal mojado en 12 h es signo de alarma (NICE).',
    ['bronquiolitis', 'alta'], 'SG-12', ['SG-13']),
  sign('secreciones_nasales', 'respiratorio', 'Secreciones nasales y obstrucción alta',
    'Observar respiración nasal, ruido de secreciones y la toma de alimento; preguntar si las secreciones le impiden alimentarse.',
    'Respira por la nariz sin ruido y se alimenta sin pausas.',
    'En bronquiolitis, evitar aspiración de rutina. Si las secreciones dificultan respirar o alimentarse, considerar aspiración superficial.',
    ['desobstruccion'], 'SG-11')
];

// @claim SG-04
const GINA_SIGNS = [
  sign('gravedad_gina', 'gravedad', 'Conciencia, habla y tórax silente',
    'Observar el nivel de alerta, si vocaliza/habla o puede beber, y auscultar la entrada de aire en ambos campos.',
    'Alerta, vocaliza y bebe; buena entrada de aire con sibilancias.',
    'Somnolencia, confusión o cianosis: riesgo vital. Incapacidad para hablar o beber, o tórax silente durante la disnea: alarma grave que requiere escalamiento inmediato según el ámbito.',
    ['sbo'], 'SG-04')
];

// @claim SG-05
const RATE_SIGNS = [
  sign('frecuencia_cardiaca', 'hemodinamia', 'Frecuencia cardiaca',
    'Con el lactante tranquilo, contar por auscultación o tomar la FC del oxímetro con curva estable; comparar con los centiles por edad.',
    'Dentro de los centiles esperados para la edad.',
    'Sobre p90 (alerta) o p99 (alarma); bajo p1 = bradicardia (gravedad).',
    ['signos', 'sbo', 'oxigeno'], 'SG-05')
];

export const SIGNS = Object.freeze([...TEP, ...TAL_SIGNS, ...NICE_SIGNS, ...GINA_SIGNS, ...RATE_SIGNS]);
const BY_ID = new Map(SIGNS.map((s) => [s.id, s]));

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

export function getSign(id) {
  const s = BY_ID.get(id);
  if (!s) fail('UNKNOWN_SIGN', `Signo desconocido: ${id}`);
  return { ...s, groupLabel: GROUPS[s.group] };
}

export function signsForRoute(route) {
  if (typeof route !== 'string' || !route) fail('INVALID_INPUT', 'Ruta requerida');
  return SIGNS.filter((s) => s.usedIn.includes(route)).map((s) => s.id);
}

export function listSigns() {
  return SIGNS.map((s) => ({ ...s, groupLabel: GROUPS[s.group] }));
}

export function imageIds() {
  return SIGNS.flatMap((s) => s.images);
}
