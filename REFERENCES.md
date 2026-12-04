# Referencias y trazabilidad clínica

Para saber de dónde proviene una regla, busca su identificador en el [índice de afirmaciones](source/docs/evidence/claims-index.json). Cada registro reúne las fuentes vinculadas a esa afirmación, el enlace, la página, tabla o recomendación, y el estado de revisión. La [bibliografía Vancouver](source/docs/BIBLIOGRAPHY.md) contiene las citas completas, y el [diseño clínico](source/docs/ALGORITHMS.md) explica cómo se aplican a cada algoritmo.

## Fuentes por módulo

La tabla ofrece un punto de entrada por módulo. Abre el archivo de afirmaciones para consultar todas sus reglas y las fuentes específicas de cada una.

| Módulo | Registro de afirmaciones | Ejemplo de fuente y localizador |
| --- | --- | --- |
| Triage y TEP | [Triage](source/src/core/domain/triage/claims.json) | `TRI-01` · [Dieckmann et al. (2010)](https://media.emscimprovement.center/documents/Pediatric_Assessment_Triangle_Dieckmann_Article.pdf#page=3), figura 1 y tabla 4. La entrada distingue las categorías publicadas de una etiqueta descriptiva local. |
| Signos vitales por edad | [Signos vitales](source/src/core/domain/vital-signs/claims.json) | `VS-01` y `VS-02` · [Fleming et al. (2011)](https://doi.org/10.1016/S0140-6736(10)62226-X), apéndice web, tablas 4 y 5 para frecuencia respiratoria y cardíaca. |
| Escala de Tal modificada | [Tal](source/src/core/domain/tal-score/claims.json) | `TAL-01` · [Golan-Tripto et al. (2018)](https://doi.org/10.1002/ppul.24007), tabla del Modified Tal Score. |
| Bronquiolitis | [Bronquiolitis](source/src/core/domain/bronchiolitis-pathway/claims.json) | `BQL-04` · [NICE NG9](https://www.nice.org.uk/guidance/ng9/chapter/recommendations#when-to-refer), recomendaciones 1.2.2 a 1.2.4 sobre derivación. |
| Sibilancias (SBO) | [Sibilancias](source/src/core/domain/sbo-pathway/claims.json) | `SBO-03` · [GINA 2026](https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf#page=220), recuadros 12-3, 12-5 y 12-7. |
| Desobstrucción de vía aérea | [Desobstrucción](source/src/core/domain/airway-clearance/claims.json) | `ACL-01` · [NICE NG9](https://www.nice.org.uk/guidance/ng9), sección de fisioterapia torácica, y [PREDICT 2025](https://doi.org/10.1111/jpc.70144), recomendación 15. |
| Oxígeno y CNAF | [Oxigenoterapia](source/src/core/domain/oxygen-therapy/claims.json) | `O2-03` · [PREDICT 2025](https://predict.org.au/bronchiolitis-guideline/respiratory-support/), recomendación 12a (i)–(iii). |
| Alta y educación | [Alta](source/src/core/domain/discharge/claims.json) | `DIS-02` · [PREDICT 2025](https://doi.org/10.1111/jpc.70144), recomendación 7, criterios 1 a 7. |
| Guía por estado | [Guía clínica](source/src/core/domain/clinical-guidance/claims.json) | `CG-03` · [Luarte-Martínez et al. (2019)](https://www.sap.org.ar/docs/publicaciones/archivosarg/2019/v117n4a11.pdf), resultados de confiabilidad interobservador. |
| Guía de signos | [Signos clínicos](source/src/core/domain/clinical-signs/claims.json) | `SG-01` · [Dieckmann et al. (2010)](https://media.emscimprovement.center/documents/Pediatric_Assessment_Triangle_Dieckmann_Article.pdf#page=2), pp. 312–314, figuras y tablas 1 a 3. |
| Informe de atención | [Informe de atención](source/src/core/domain/encounter-report/claims.json) | `REP-01` · [Decreto 41 de 2012, Chile](https://www.bcn.cl/leychile/navegar?idNorma=1046753&idParte=9319529), art. 6, letra a. |

## Cómo rastrear y actualizar una regla

1. Busca el ID y abre su `claims.json`. Sigue `code.marker` o `code.symbol` para llegar a la implementación y `tests` para encontrar los casos en `tests/unit.json` de la unidad.
2. En `sources`, revisa el rol, el localizador, el tipo y la fecha de verificación, y las notas sobre concordancias o discrepancias. Usa `locator_url` cuando exista. El ID `ref` enlaza con el [registro bibliográfico](source/src/core/domain/evidence/main.js). Distingue las fuentes primarias de las comparaciones locales y de las decisiones de implementación documentadas.
3. Ante una nueva edición, comprueba la población, el contexto asistencial y el localizador exacto. Actualiza el registro bibliográfico, el `claims.json`, el código y sus pruebas según corresponda. Deja `clinical_review` en `pending` para la revisión clínica. El cotejo documental y la revisión clínica tienen campos separados.
4. Si cambió el registro bibliográfico, ejecuta `npm run bibliography`. Ejecuta `npm run claims:index` para regenerar el índice y el [calendario de revisión](source/docs/evidence/REVIEW-SCHEDULE.md). Termina con `npm run verify`. El índice, el calendario y la bibliografía se actualizan desde sus archivos fuente.
