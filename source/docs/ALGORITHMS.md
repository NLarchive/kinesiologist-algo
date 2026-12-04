# Diseño clínico de los algoritmos (v2 · estándar internacional)

Serie de páginas de apoyo a la decisión para kinesiólogos que atienden lactantes y preescolares en urgencia.

**Principio rector (v2, 2026-12-03):** las reglas siguen el estándar internacional de mayor nivel (guías GRADE/AGREE: NICE, Australasian PREDICT 2025, AAP, GINA 2025, HAS; revisiones Cochrane; ECA). Los documentos chilenos (MINSAL 2024, GES 2013) se muestran **solo como comparador local** en cada resultado.

**Dónde está cada cosa:**
- Afirmación por afirmación (sección, valor exacto, fuentes con localizador, nivel de verificación, tests, estabilidad, próxima revisión, revisión clínica): `src/core/domain/<algoritmo>/claims.json`. El código marca cada regla con `@claim <ID>`.
- Índice único y calendario: `docs/evidence/claims-index.json` y `docs/evidence/REVIEW-SCHEDULE.md` (generados por `npm run claims:index`).
- Política de evidencia y niveles de estabilidad: `src/core/domain/evidence/claims-policy.json`.
- Bibliografía Vancouver: `docs/BIBLIOGRAPHY.md`.

| Nivel de estabilidad | Revisión | Ejemplos |
|---|---|---|
| immutable | 60 meses | Tablas de Fleming 2011, ítems del Tal original, fórmulas |
| stable | 36 meses | TEP, ítems del Tal modificado, técnicas contraindicadas (certeza alta) |
| guideline | 12 meses + al actualizarse la guía | Umbrales NICE/PREDICT/GINA |
| emerging | 6 meses | CNAF (indicación, flujo, respuesta, falla, S/F), certeza de técnicas kinésicas |
| local | 12 meses (antes de abril) | Comparadores MINSAL/GES |
| design | 24 meses | Colores de alerta, compuerta de triage |

> Herramienta de apoyo. No reemplaza el juicio clínico ni el protocolo local. Fármacos y dosis requieren indicación médica.

---

## 1. Triage y banderas rojas — `core.triage` (TRI-01…04)
- TEP (apariencia, trabajo respiratorio, circulación) → 8 categorías [DIECKMANN-2010]; precisión en triage [HORECZKO-2013], [FERNANDEZ-2017].
- Rojo: apariencia o circulación alteradas, o bandera roja: apnea, gravemente enfermo, quejido/retracción marcada/FR > 70, cianosis central [NICE-NG9]; SpO2 < 92% [NICE-NG9], [GINA-2025]; conciencia alterada. Rojo bloquea la kinesiterapia (decisión de diseño).
- Factores de riesgo (amarillo): < 3 meses, prematurez (< 32 sem), enfermedad pulmonar crónica, cardiopatía significativa, neuromuscular, inmunodeficiencia [NICE-NG9]; humo de tabaco, condiciones genéticas [PREDICT-2025].

## 2. Signos vitales — `core.vital_signs` (VS-01…05)
- Centiles p1-p99 de FR y FC por edad [FLEMING-2011] (apéndice web, 126 valores verificados contra la copia de la autora y 5 reproducciones independientes). Comparadores: urgencia [OLEARY-2015], hospitalizados [BONAFIDE-2013].
- > p90 amarillo; > p99 o < p1 rojo (diseño). FR > 60 considerar derivación; FR > 70 dificultad grave [NICE-NG9].

## 3. Escala de Tal modificada — `core.tal_score` (TAL-01…09)
- Ítems FR (<6 m / ≥6 m), sibilancias, SpO2 (o cianosis), retracción; 0-12 [GOLAN-TRIPTO-2018], [TAL-1983].
- **Uso:** describe gravedad y sigue la respuesta; **no decide destino** (PREDICT R6: no usar puntajes para predecir ingreso) [PREDICT-2025].
- Confiabilidad interobservador baja en Chile (CCI 0,17) → mismo evaluador [LUARTE-2019]. Los cortes ≤5/6–8/≥9 se documentan en la tabla chilena de gravedad. La comparación posterior presenta el cambio aritmético para interpretación clínica [MINSAL-2024-BQL].

## 4. Bronquiolitis — `core.bronchiolitis_pathway` (BQL-01…09)
- **Umbral de SpO2:** 90% (≥ 6 semanas) / 92% (< 6 semanas o condición de base) [NICE-NG9], [PREDICT-2025], [AAP-2014]; ECA BIDS: 90% equivalente a 94% [CUNNINGHAM-2015].
- **APS/SAPU** — derivación inmediata: apnea, gravemente enfermo, quejido/retracción marcada/FR > 70, cianosis central. Considerar derivación: FR > 60, ingesta 50-75% o dificultad para alimentarse, deshidratación, SpO2 < 92% [NICE-NG9].
- **Urgencia hospitalaria** — hospitalizar: apnea, SpO2 bajo el umbral, ingesta ≤ 75%, dificultad grave persistente [NICE-NG9].
- **Escalar (CPAP/UPC):** agotamiento, apneas recurrentes o SpO2 bajo umbral con oxígeno. Considerar gas capilar ante sospecha de insuficiencia inminente o deterioro respiratorio grave que requiere FiO2 > 50% [NICE-NG9], [PREDICT-2025].
- **No usar:** β2, ipratropio, adrenalina, corticoides, suero hipertónico, antibióticos de rutina, montelukast, kinesiterapia torácica [NICE-NG9], [PREDICT-2025], [AAP-2014], [COCHRANE-BD-2014].
- Comparador local: MINSAL 2024 (SpO2 ≤ 93%, Tal ≥ 6, < 3 meses) [MINSAL-2024-BQL].

## 5. Sibilancias ≤ 5 años (SBO) — `core.sbo_pathway` (SBO-01…08)
- < 12 meses con primer episodio → vía bronquiolitis, sin broncodilatadores (PREDICT R8a, fuerte) [PREDICT-2025].
- Traslado inicial o en reevaluación en APS, oxígeno y pauta inicial por gravedad registrada y contexto [GINA-2026, cuadros 12-3 a 12-5 y 12-7]. El temporizador emite avisos cada 20 minutos.
- Gravedad clínica o PRAM desde los dos años, con rama de riesgo vital. Reevaluación a la hora o antes, diferenciada por respuesta y ámbito [GINA-2026, cuadros 12-1, 12-2, 12-5 y 12-7].
- En lactantes, FR > 40 puede ser normal [FLEMING-2011]: se advierte.
- Comparador histórico en menores de 3 años con crisis moderada: GES 2013 (2 inhalaciones cada 10 min por 5 administraciones) [MINSAL-2013-GES-IRA].

## 6. Kinesiterapia y aspiración — `core.airway_clearance` (ACL-01…07)
- **Bronquiolitis sin comorbilidad relevante: no kinesiterapia torácica, en cualquier gravedad** [NICE-NG9], [PREDICT-2025], [AAP-2014], [HAS-2019].
- Comorbilidad relevante (AME, traqueomalacia grave) → evaluación kinésica [NICE-NG9].
- Aspiración nasal no rutinaria; superficial si secreciones causan dificultad respiratoria o para alimentarse; siempre ante apnea; no profunda de rutina [NICE-NG9], [PREDICT-2025], [MUSSMAN-2013]. DRR: un ECA [GOMES-2016].
- Certeza por técnica [COCHRANE-CPT-2023]: convencional y forzada sin beneficio (alta) [GAJDOS-2010]; lentas beneficio leve, certeza baja [CONESA-SEGURA-2019].
- Sibilancias: GINA no incluye kinesiterapia en la exacerbación → sin recomendación internacional [GINA-2025]; comparador GES 2013.

## 7. Oxígeno y CNAF — `core.oxygen_therapy` (O2-01…10)
- Bronquiolitis: O2 si SpO2 persistente < 90%/92%; no por trabajo respiratorio solo (R12a) [NICE-NG9], [PREDICT-2025]. Sibilancias hasta los 5 años: iniciar con SpO2 < 92% despierto, mantener SpO2 ≥ 92% con suplemento [GINA-2026].
- CNAF (PREDICT R14): considerar si hipoxémico que falla con bajo flujo, o grave antes de CPAP; no primera línea en moderada hipoxémica; no usar sin hipoxemia. Flujo 2 L/kg/min [FRANKLIN-2018], [KEPREOTES-2017].
- **Respuesta:** descenso de FR, FC o PEWS dentro de 4-5 h (PREDICT Fig. 3). **Falla:** ≥ 3 de 4 criterios (taquicardia, taquipnea, hipoxemia FiO2 ≥ 40%, alerta temprana) [FRANKLIN-2018].
- **CORE-12 resuelto:** la razón SpO2/FiO2 no se usa como regla; en bronquiolitis discrimina pobremente (AUC 0,64) [SANTOS-2024]; el umbral 195 de [MINSAL-2024-BQL] no se adopta.

## 8. Alta — `core.discharge` (DIS-01…05)
- Urgencia: SpO2 ≥ 95% sin O2 → sin observación; si recibió O2 o SpO2 ≤ 94% → observar 3-4 h en aire con sueño; 7 criterios de alta segura [PREDICT-2025].
- Tras hospitalización: estable, ingesta adecuada, SpO2 > 90%/92% durante 4 h con sueño [NICE-NG9].
- Sibilancias: presentación leve sostenida durante 1–2 h tras salbutamol, SpO2 ≥ 92% en aire ambiente, recursos domiciliarios, plan de acción, técnica inhalatoria y control a 1–3 días y a 2–3 meses [GINA-2026].
- Signos de alarma para cuidadores [NICE-NG9].

## 9. Guía por estado (próximos pasos) — `core.clinical_guidance` (CG-01…09)
Idea tomada del proyecto de referencia *test-neurologico-vet* (diferenciales y exámenes por localización), reconstruida sobre las fuentes de este proyecto. Cuando una vía establece un estado, la tarjeta de resultado muestra **diagnósticos diferenciales**, **exámenes y mediciones** (marcando lo que *no* es de rutina), **reevaluación**, **tratamiento/soporte** y, en bronquiolitis, la lista de **no recomendados** (BQL-08).
- Estados: bronquiolitis domicilio / derivación-hospitalización / insuficiencia inminente; sibilancias ≤ 5 años leve / moderada-grave; hipoxemia en O2 (CG-08, CG-09).
- Bronquiolitis: neumonía si > 39 °C o crépitos focales; sibilancias virales/asma precoz si sibilancias persistentes sin crépitos, recurrencia o atopia (CG-01). SpO2 siempre; no sangre ni radiografía de rutina (radiografía si se plantea UCI); considerar gas capilar ante deterioro respiratorio grave que requiere FiO2 > 50% o sospecha de insuficiencia respiratoria inminente; hidratación (CG-02). Sonda NG/OG, fluidos IV isotónicos, CPAP, aspiración ante apnea (CG-04) [NICE-NG9].
- Sibilancias ≤ 5 años: diferenciales de GINA y SpO2 previa al tratamiento (< 92% = riesgo) (CG-05, CG-06) [GINA-2025]; los fármacos se remiten a la vía SBO. *Con advertencia: confirmar contra el PDF oficial (CORE-17).*
- El oxígeno en sibilancias pertenece a la vía SBO y nunca recibe la guía de bronquiolitis (CORE-24).

## 10. Signos y pruebas para identificar el estado — `core.clinical_signs` (SG-01…05)
14 signos (TEP, FR, FC, sibilancias/crépitos, retracción, cianosis, aleteo/quejido, oximetría, apnea, hidratación, secreciones, gravedad GINA) con técnica, hallazgo normal/alterado, rutas que lo usan y dos ilustraciones (prueba y resultado) [DIECKMANN-2010], [TAL-1983], [NICE-NG9], [GINA-2025], [FLEMING-2011]. Registro de imágenes: `src/ui/pwa/images/images.json` (título, alt, prompt de generación, ruta, estado `pending`/`ready`, revisión clínica). Mientras una imagen está pendiente se muestra su texto alternativo.

## 11. Informe de atención — `core.encounter_report` (REP-01…06)
Variables mínimas de la ficha clínica según el art. 6 del [DECRETO-41-2012]: a) identificación del paciente (10 variables), b) ficha y prestador, c) registro de la atención y d) decisiones del paciente. La sección c) sigue la estructura de urgencia de la guía FHIR del MINSAL (categorización ESI, signos vitales, diagnóstico, procedimientos, tipo de egreso) [MINSAL-FHIR-URG-2026], que desarrolla la [MINSAL-NT231-2023]; diagnóstico CIE-10 [WHO-ICD10-2019]. El informe se prellena con las evaluaciones de la sesión y su guía por estado, lista los **datos obligatorios faltantes** y valida el dígito verificador del RUN. Los datos del paciente viven solo en memoria. *Las listas de procedimientos y destinos y los dominios de sexo/previsión deben confirmarse con la institución (CORE-23).*

## Verificación
Cada afirmación está ligada a tests (`claims.json → tests`). `npm run verify` incluye la puerta de afirmaciones: falla si una afirmación pierde su marcador, su fuente, su test o **pasa su fecha de revisión**.
