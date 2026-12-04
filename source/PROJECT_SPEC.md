# Project Specification: kinesiologist-algo
Generated: 2026-12-04 10:06
<!-- To update this file, run: python D:\tools\context_compiler\map_project\app.py --root D:\web\web-health\kinesiologist-algo -->

## Folder structure

docs
docs/evidence
reports
src
src/application
src/application/services
src/application/services/assessment-service
src/application/services/assessment-service/tests
src/core
src/core/domain
src/core/domain/airway-clearance
src/core/domain/airway-clearance/tests
src/core/domain/bronchiolitis-pathway
src/core/domain/bronchiolitis-pathway/tests
src/core/domain/clinical-guidance
src/core/domain/clinical-guidance/tests
src/core/domain/clinical-signs
src/core/domain/clinical-signs/tests
src/core/domain/discharge
src/core/domain/discharge/tests
src/core/domain/encounter-report
src/core/domain/encounter-report/tests
src/core/domain/evidence
src/core/domain/evidence/tests
src/core/domain/oxygen-therapy
src/core/domain/oxygen-therapy/tests
src/core/domain/sbo-pathway
src/core/domain/sbo-pathway/tests
src/core/domain/tal-score
src/core/domain/tal-score/tests
src/core/domain/triage
src/core/domain/triage/tests
src/core/domain/vital-signs
src/core/domain/vital-signs/tests
src/core/ports
src/core/ports/storage-port
src/gateway
src/gateway/cli
src/gateway/cli/kine-cli
src/gateway/cli/kine-cli/tests
src/infrastructure
src/infrastructure/adapters
src/infrastructure/adapters/web-storage-adapter
src/infrastructure/adapters/web-storage-adapter/tests
src/infrastructure/tools
src/infrastructure/tools/schema-validator
src/infrastructure/tools/schema-validator/tests
src/infrastructure/tools/static-builder
src/infrastructure/tools/static-builder/tests
src/ui
src/ui/pwa
src/ui/pwa/icons
src/ui/pwa/images
src/ui/pwa/tests
src/workflows
src/workflows/urgent-care-encounter
src/workflows/urgent-care-encounter/tests
tests
tests/architecture
tools
.gitignore
AGENT.md
docs/ALGORITHMS.md
docs/BIBLIOGRAPHY.md
docs/evidence/claims-index.json
docs/evidence/REVIEW-SCHEDULE.md
node.tasks.json
package.json
README.md
reports/verify-latest.json
src/application/services/assessment-service/main.js
src/application/services/assessment-service/manifest.json
src/application/services/assessment-service/schema.json
src/application/services/assessment-service/tests/unit.json
src/core/domain/airway-clearance/claims.json
src/core/domain/airway-clearance/main.js
src/core/domain/airway-clearance/manifest.json
src/core/domain/airway-clearance/schema.json
src/core/domain/airway-clearance/tests/unit.json
src/core/domain/bronchiolitis-pathway/claims.json
src/core/domain/bronchiolitis-pathway/main.js
src/core/domain/bronchiolitis-pathway/manifest.json
src/core/domain/bronchiolitis-pathway/schema.json
src/core/domain/bronchiolitis-pathway/tests/unit.json
src/core/domain/clinical-guidance/claims.json
src/core/domain/clinical-guidance/main.js
src/core/domain/clinical-guidance/manifest.json
src/core/domain/clinical-guidance/schema.json
src/core/domain/clinical-guidance/tests/unit.json
src/core/domain/clinical-signs/claims.json
src/core/domain/clinical-signs/main.js
src/core/domain/clinical-signs/manifest.json
src/core/domain/clinical-signs/schema.json
src/core/domain/clinical-signs/tests/unit.json
src/core/domain/discharge/claims.json
src/core/domain/discharge/main.js
src/core/domain/discharge/manifest.json
src/core/domain/discharge/schema.json
src/core/domain/discharge/tests/unit.json
src/core/domain/encounter-report/claims.json
src/core/domain/encounter-report/main.js
src/core/domain/encounter-report/manifest.json
src/core/domain/encounter-report/schema.json
src/core/domain/encounter-report/tests/unit.json
src/core/domain/evidence/claims-index.js
src/core/domain/evidence/claims-policy.json
src/core/domain/evidence/claims.schema.json
src/core/domain/evidence/main.js
src/core/domain/evidence/manifest.json
src/core/domain/evidence/schema.json
src/core/domain/evidence/tests/unit.json
src/core/domain/oxygen-therapy/claims.json
src/core/domain/oxygen-therapy/main.js
src/core/domain/oxygen-therapy/manifest.json
src/core/domain/oxygen-therapy/schema.json
src/core/domain/oxygen-therapy/tests/unit.json
src/core/domain/sbo-pathway/claims.json
src/core/domain/sbo-pathway/main.js
src/core/domain/sbo-pathway/manifest.json
src/core/domain/sbo-pathway/schema.json
src/core/domain/sbo-pathway/tests/unit.json
src/core/domain/tal-score/claims.json
src/core/domain/tal-score/main.js
src/core/domain/tal-score/manifest.json
src/core/domain/tal-score/schema.json
src/core/domain/tal-score/tests/unit.json
src/core/domain/triage/claims.json
src/core/domain/triage/main.js
src/core/domain/triage/manifest.json
src/core/domain/triage/schema.json
src/core/domain/triage/tests/unit.json
src/core/domain/vital-signs/claims.json
src/core/domain/vital-signs/main.js
src/core/domain/vital-signs/manifest.json
src/core/domain/vital-signs/schema.json
src/core/domain/vital-signs/tests/unit.json
src/core/node.tasks.json
src/core/ports/storage-port/manifest.json
src/core/ports/storage-port/schema.json
src/gateway/cli/kine-cli/main.js
src/gateway/cli/kine-cli/manifest.json
src/gateway/cli/kine-cli/schema.json
src/gateway/cli/kine-cli/tests/unit.json
src/infrastructure/adapters/web-storage-adapter/main.js
src/infrastructure/adapters/web-storage-adapter/manifest.json
src/infrastructure/adapters/web-storage-adapter/schema.json
src/infrastructure/adapters/web-storage-adapter/tests/unit.json
src/infrastructure/node.tasks.json
src/infrastructure/tools/schema-validator/main.js
src/infrastructure/tools/schema-validator/manifest.json
src/infrastructure/tools/schema-validator/schema.json
src/infrastructure/tools/schema-validator/tests/unit.json
src/infrastructure/tools/static-builder/main.js
src/infrastructure/tools/static-builder/manifest.json
src/infrastructure/tools/static-builder/schema.json
src/infrastructure/tools/static-builder/tests/unit.json
src/registry.json
src/ui/node.tasks.json
src/ui/pwa/app.js
src/ui/pwa/composition-root.js
src/ui/pwa/icons/icon-192.png
src/ui/pwa/icons/icon-512.png
src/ui/pwa/icons/icon-maskable-512.png
src/ui/pwa/icons/icon.svg
src/ui/pwa/images/images.json
src/ui/pwa/index.html
src/ui/pwa/manifest.json
src/ui/pwa/manifest.webmanifest
src/ui/pwa/pages.js
src/ui/pwa/schema.json
src/ui/pwa/styles.css
src/ui/pwa/sw.js
src/ui/pwa/tests/ui.json
src/workflows/urgent-care-encounter/main.js
src/workflows/urgent-care-encounter/manifest.json
src/workflows/urgent-care-encounter/schema.json
src/workflows/urgent-care-encounter/state.js
src/workflows/urgent-care-encounter/tests/e2e.json
src/workflows/urgent-care-encounter/workflow.json
tests/architecture/boundary-rules.test.mjs
tools/build-bibliography.mjs
tools/build.mjs
tools/check-claims.mjs
tools/check-evidence.mjs
tools/check-task-graph.mjs
tools/run-tests.mjs
tools/serve.mjs
tools/ui-smoke.mjs
tools/validate-registry.mjs
tools/verify.mjs

---

## File Structures

structure from .gitignore:  (no extractable definitions)

structure from AGENT.md:
    [file-summary] AGENT.md — Atomic Unit Architecture (adaptado a este repositorio)
    [trust-moderate] [heading-1] # AGENT.md — Atomic Unit Architecture (adaptado a este repositorio)
    [trust-moderate] [heading-2] ## 1. Mapa
    [trust-moderate] [heading-2] ## 2. Unidad atómica
    [trust-moderate] [heading-2] ## 3. Reglas de dependencia
    [trust-moderate] [heading-2] ## 4. Ciclo de ejecución del agente
    [trust-moderate] [heading-2] ## 5. Nueva unidad

structure from README.md:
    [file-summary] Kine Urgencia Lactantes
    [trust-moderate] [heading-1] # Kine Urgencia Lactantes
    [trust-moderate] [heading-2] ## Algoritmos
    [trust-moderate] [heading-2] ## Uso
    [trust-moderate] [heading-2] ## Arquitectura
    [trust-moderate] [heading-2] ## Seguimiento del proyecto
    [trust-moderate] [heading-2] ## Imágenes ilustrativas
    [trust-moderate] [heading-2] ## Privacidad del informe

structure from node.tasks.json:
    [file-summary] Grafo raíz del proyecto (plantilla hexagonal DDD v3.3). Algoritmos clínicos basados en evidencia para kinesiología respiratoria de lactantes en urgencia, entregados como PWA offline. Los anillos core,
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] template_type: "project_task_template"
    [json-key] version: "3.3"
    [json-key] description: "Grafo raíz del proyecto (plantilla hexagonal DDD v3.3). Algo..."
    [json-key] enums: {status, project_status, priority, complexity, dependency_type, +14 more}
    [json-key] project: {name, description, start_date, end_date, status, +15 more}
    [json-key] project_structure: {root, architecture, registry, dependency_rules, note}
    [json-key] unit_registry: [20 items]
    [json-key] categories: [8 items]
    [json-key] workers: [4 items]
    [json-key] tasks: [20 items]
    [json-key] required_fields: [15 items]
    [json-key] optional_fields: [46 items]
    [json-key] navigation: {rootModule, modules}

structure from package.json:
    [file-summary] kinesiologist-algo - Algoritmos clínicos basados en evidencia para kinesiología respiratoria de lactantes en urgencia (PWA offline).
    [json-key] name: "kinesiologist-algo"
    [json-key] version: "1.0.0"
    [json-key] private: true
    [json-key] description: "Algoritmos clínicos basados en evidencia para kinesiología r..."
    [json-key] type: "module"
    [json-key] engines: {node}
    [json-key] scripts: {test, test:boundaries, test:ui, validate:registry, validate:evidence, +7 more}

structure from docs/ALGORITHMS.md:
    [file-summary] Diseño clínico de los algoritmos (v2 · estándar internacional)
    [trust-moderate] [heading-1] # Diseño clínico de los algoritmos (v2 · estándar internacional)
    [trust-moderate] [heading-2] ## 1. Triage y banderas rojas — `core.triage` (TRI-01…04)
    [trust-moderate] [heading-2] ## 2. Signos vitales — `core.vital_signs` (VS-01…05)
    [trust-moderate] [heading-2] ## 3. Escala de Tal modificada — `core.tal_score` (TAL-01…09)
    [trust-moderate] [heading-2] ## 4. Bronquiolitis — `core.bronchiolitis_pathway` (BQL-01…09)
    [trust-moderate] [heading-2] ## 5. Sibilancias ≤ 5 años (SBO) — `core.sbo_pathway` (SBO-01…08)
    [trust-moderate] [heading-2] ## 6. Kinesiterapia y aspiración — `core.airway_clearance` (ACL-01…07)
    [trust-moderate] [heading-2] ## 7. Oxígeno y CNAF — `core.oxygen_therapy` (O2-01…10)
    [trust-moderate] [heading-2] ## 8. Alta — `core.discharge` (DIS-01…05)
    [trust-moderate] [heading-2] ## 9. Guía por estado (próximos pasos) — `core.clinical_guidance` (CG-01…09)
    [trust-moderate] [heading-2] ## 10. Signos y pruebas para identificar el estado — `core.clinical_signs` (SG-01…05)
    [trust-moderate] [heading-2] ## 11. Informe de atención — `core.encounter_report` (REP-01…06)
    [trust-moderate] [heading-2] ## Verificación

structure from docs/BIBLIOGRAPHY.md:
    [file-summary] Bibliografía (estilo Vancouver)
    [trust-moderate] [heading-1] # Bibliografía (estilo Vancouver)

structure from docs/evidence/REVIEW-SCHEDULE.md:
    [file-summary] Calendario de revisión de afirmaciones clínicas
    [trust-moderate] [heading-1] # Calendario de revisión de afirmaciones clínicas

structure from docs/evidence/claims-index.json:
    [json-key] generated: "2026-12-03"
    [json-key] note: "Generado por tools/check-claims.mjs --write. Editar los clai..."
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] summary: {total, by_stability, by_validation, by_standard, clinical_review_pending, +1 more}
    [json-key] claims: [77 items]

structure from reports/verify-latest.json:
    [json-key] date: "2026-12-03T21:41:22.520Z"
    [json-key] node: "v22.23.5"
    [json-key] pass: true
    [json-key] results: [8 items]

structure from src/registry.json:
    [json-key] version: 1
    [json-key] graph_version: "1.0.0"
    [json-key] architecture: "Hexagonal DDD atomic units (template v3.3) — static PWA, zer..."
    [json-key] component_schema: {required_slots, port_slots}
    [json-key] dependency_rules: {core/domain, core/ports, infrastructure/adapters, infrastructure/tools, application/services, +5 more}
    [json-key] node_builtins_allowed: [3 items]
    [json-key] composition_roots: [1 items]
    [json-key] units: [20 items]

structure from src/application/services/assessment-service/main.js:
    [file-summary] No top-level file docstring detected
    const DISCLAIMER  «docstring: none»
    const LABELS  «docstring: none»
    const UNIT_OF_KIND  «docstring: none»
    const SEVERITY_LEVEL  «docstring: none»
    const DISPOSITION  «docstring: none»
    const SBO_HEADLINES  «docstring: none»
    const KIND_TITLE  «docstring: none»
    const REPORT_ORDER  «docstring: none»
    const WRAP  «docstring: none»
    function guidanceView(state)  «docstring: none»
    function stateGuidance(kind, data)  «docstring: none»
    function view(kind, level, headline, { details = [], actions = [], cautions = [], citations = [], data = null } = {})  «docstring: none»
    function viewTriage(input)  «docstring: none»
    function viewVitals(ageMonths, v)  «docstring: none»
    function viewTal(input)  «docstring: none»
    function viewTalCompare(before, after)  «docstring: none»
    function viewBronchiolitis(input)  «docstring: none»
    function viewSbo(input)  «docstring: none»
    function viewClearance(input)  «docstring: none»
    function viewOxygen(input)  «docstring: none»
    function viewHfnc(input)  «docstring: none»
    function viewHfncResponse(input)  «docstring: none»
    function viewDischarge(input)  «docstring: none»
    function catalog()  «docstring: none»
    function bibliography()  «docstring: none»
    function buildEncounterSummary(steps)  «docstring: none»
    function reportPrefill(views = {})  «docstring: none»
    function viewReport({ values = {}, views = {}, generatedAt } = {})  «docstring: none»
    function createAssessmentService({ storage = null } = {})  «docstring: none»
    function preferencesRoundTrip(storage, key, value)  «docstring: none»

structure from src/application/services/assessment-service/manifest.json:
    [file-summary] Assessment service - Casos de uso: orquesta algoritmos de dominio y entrega modelos de vista con bibliografía.
    [json-key] id: "app.assessment_service"
    [json-key] name: "Assessment service"
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "application/services"
    [json-key] description: "Casos de uso: orquesta algoritmos de dominio y entrega model..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [17 items]
    [json-key] relations: [10 items]
    [json-key] lifecycle: "stable"

structure from src/application/services/assessment-service/schema.json:
    [file-summary] AssessmentServiceContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "AssessmentServiceContract"
    [json-key] type: "object"
    [json-key] functions: {viewTriage, viewTal, viewBronchiolitis, viewSbo, viewClearance, +12 more}
    [json-key] error: {type, required, properties}

structure from src/application/services/assessment-service/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [20 items]

structure from src/core/node.tasks.json:
    [file-summary] Subgrafo del anillo core (ring 0 dominio, ring 1 puertos). Cada tarea entrega una unidad atómica con contrato, manifiesto, implementación y tests.
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] template_type: "project_task_template"
    [json-key] version: "3.3"
    [json-key] description: "Subgrafo del anillo core (ring 0 dominio, ring 1 puertos). C..."
    [json-key] enums: {status, project_status, priority, complexity, dependency_type, +14 more}
    [json-key] project: {name, parent_project, start_date, end_date, status, +3 more}
    [json-key] tasks: [24 items]
    [json-key] required_fields: [15 items]
    [json-key] optional_fields: [46 items]
    [json-key] navigation: {rootModule, modules}
    [json-key] parent_link: {graph, task_id, note}

structure from src/core/domain/airway-clearance/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.airway_clearance"
    [json-key] file: "src/core/domain/airway-clearance/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [7 items]

structure from src/core/domain/airway-clearance/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const TECHNIQUES  «docstring: none»
    const CONTRAINDICATED  «docstring: none»
    const DIAG  «docstring: none»
    function fail(code, message)  «docstring: none»
    function upperAirwayPlan(f)  «docstring: none»
    function selectAirwayClearance(input)  «docstring: none»

structure from src/core/domain/airway-clearance/manifest.json:
    [file-summary] Airway clearance selector (international) - Kinesiterapia torácica y aspiración de vía aérea superior según NICE, PREDICT 2025, AAP, HAS y Cochrane 2023; comparadores MINSAL/GES.
    [json-key] id: "core.airway_clearance"
    [json-key] name: "Airway clearance selector (international)"
    [json-key] version: "2.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Kinesiterapia torácica y aspiración de vía aérea superior se..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [4 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [12 items]

structure from src/core/domain/airway-clearance/schema.json:
    [file-summary] AirwayClearanceContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "AirwayClearanceContract"
    [json-key] type: "object"
    [json-key] functions: {selectAirwayClearance}
    [json-key] error: {type, required, properties}

structure from src/core/domain/airway-clearance/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [11 items]

structure from src/core/domain/bronchiolitis-pathway/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.bronchiolitis_pathway"
    [json-key] file: "src/core/domain/bronchiolitis-pathway/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [9 items]

structure from src/core/domain/bronchiolitis-pathway/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const NOT_RECOMMENDED  «docstring: none»
    const BOOL_FIELDS  «docstring: none»
    const SETTINGS  «docstring: none»
    function fail(code, message)  «docstring: none»
    function ageInWeeks(input)  «docstring: none»
    function saturationThreshold({ under6Weeks, comorbidity })  «docstring: none»
    function minsalComparator(i, latestTal)  «docstring: none»
    function bronchiolitisDisposition(input)  «docstring: none»

structure from src/core/domain/bronchiolitis-pathway/manifest.json:
    [file-summary] Bronchiolitis disposition pathway (international) - Derivación, hospitalización, escalamiento y alta en bronquiolitis según NICE NG9 (2021), PREDICT 2025 y AAP 2014; MINSAL como comparador.
    [json-key] id: "core.bronchiolitis_pathway"
    [json-key] name: "Bronchiolitis disposition pathway (international)"
    [json-key] version: "2.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Derivación, hospitalización, escalamiento y alta en bronquio..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [5 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [8 items]

structure from src/core/domain/bronchiolitis-pathway/schema.json:
    [file-summary] BronchiolitisPathwayContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "BronchiolitisPathwayContract"
    [json-key] type: "object"
    [json-key] functions: {bronchiolitisDisposition, saturationThreshold, ageInWeeks}
    [json-key] error: {type, required, properties}

structure from src/core/domain/bronchiolitis-pathway/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [24 items]

structure from src/core/domain/clinical-guidance/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.clinical_guidance"
    [json-key] file: "src/core/domain/clinical-guidance/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [9 items]

structure from src/core/domain/clinical-guidance/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const BRONCHIOLITIS_DIFFERENTIALS  «docstring: none»
    const WHEEZE_DIFFERENTIALS  «docstring: none»
    const BRONCHIOLITIS_EXAMS  «docstring: none»
    const WHEEZE_EXAMS  «docstring: none»
    const REASSESSMENT  «docstring: none»
    const BRONCHIOLITIS_SUPPORT  «docstring: none»
    const HOME_CARE  «docstring: none»
    const STATES  «docstring: none»
    const CLAIMS_OF_STATE  «docstring: none»
    it = (text, sources, extra = {}) =>  «docstring: none»
    function fail(code, message)  «docstring: none»
    function stateFor(kind, data)  «docstring: none»
    function listStates()  «docstring: none»
    function guidanceFor(state)  «docstring: none»

structure from src/core/domain/clinical-guidance/manifest.json:
    [file-summary] Guidance per established state (differentials, exams, treatment) - Para cada estado establecido por los algoritmos: diagnósticos diferenciales, exámenes/mediciones (de rutina y no rutinarios), monitor
    [json-key] id: "core.clinical_guidance"
    [json-key] name: "Guidance per established state (differentials, exams, treatm..."
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Para cada estado establecido por los algoritmos: diagnóstico..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [12 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [4 items]

structure from src/core/domain/clinical-guidance/schema.json:
    [file-summary] ClinicalGuidanceContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "ClinicalGuidanceContract"
    [json-key] type: "object"
    [json-key] functions: {guidanceFor, stateFor, listStates}
    [json-key] error: {type, required, properties}

structure from src/core/domain/clinical-guidance/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [21 items]

structure from src/core/domain/clinical-signs/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.clinical_signs"
    [json-key] file: "src/core/domain/clinical-signs/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [5 items]

structure from src/core/domain/clinical-signs/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const GROUPS  «docstring: none»
    const TEP  «docstring: none»
    const TAL_SIGNS  «docstring: none»
    const NICE_SIGNS  «docstring: none»
    const GINA_SIGNS  «docstring: none»
    const RATE_SIGNS  «docstring: none»
    const SIGNS  «docstring: none»
    const BY_ID  «docstring: none»
    sign = (id, group, name, technique, normal, abnormal, usedIn, claim) =>  «docstring: none»
    function fail(code, message)  «docstring: none»
    function getSign(id)  «docstring: none»
    function signsForRoute(route)  «docstring: none»
    function listSigns()  «docstring: none»
    function imageIds()  «docstring: none»

structure from src/core/domain/clinical-signs/manifest.json:
    [file-summary] Bedside signs/tests that identify each state (with image ids) - Catálogo de signos y pruebas de cabecera usados por los algoritmos: técnica, hallazgo normal, hallazgo alterado, rutas que lo usan e ids
    [json-key] id: "core.clinical_signs"
    [json-key] name: "Bedside signs/tests that identify each state (with image ids..."
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Catálogo de signos y pruebas de cabecera usados por los algo..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [7 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [8 items]

structure from src/core/domain/clinical-signs/schema.json:
    [file-summary] ClinicalSignsContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "ClinicalSignsContract"
    [json-key] type: "object"
    [json-key] $defs: {}
    [json-key] functions: {getSign, signsForRoute, listSigns, imageIds}
    [json-key] error: {type, required, properties}

structure from src/core/domain/clinical-signs/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [14 items]

structure from src/core/domain/discharge/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.discharge"
    [json-key] file: "src/core/domain/discharge/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [5 items]

structure from src/core/domain/discharge/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const CAREGIVER_RED_FLAGS  «docstring: none»
    const EDUCATION_ITEMS  «docstring: none»
    const REQUIRED_EDU  «docstring: none»
    function fail(code, message)  «docstring: none»
    function dischargeReadiness(input)  «docstring: none»

structure from src/core/domain/discharge/manifest.json:
    [file-summary] Discharge readiness (international) - Alta desde urgencia (PREDICT 2025 R7), post hospitalización (NICE 2021) y en sibilancias (GINA 2025); signos de alarma NICE.
    [json-key] id: "core.discharge"
    [json-key] name: "Discharge readiness (international)"
    [json-key] version: "2.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Alta desde urgencia (PREDICT 2025 R7), post hospitalización ..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [4 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [4 items]

structure from src/core/domain/discharge/schema.json:
    [file-summary] DischargeContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "DischargeContract"
    [json-key] type: "object"
    [json-key] functions: {dischargeReadiness}
    [json-key] error: {type, required, properties}

structure from src/core/domain/discharge/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [10 items]

structure from src/core/domain/encounter-report/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.encounter_report"
    [json-key] file: "src/core/domain/encounter-report/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [6 items]

structure from src/core/domain/encounter-report/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const ICD10  «docstring: none»
    const PATIENT  «docstring: none»
    const RECORD  «docstring: none»
    const CARE  «docstring: none»
    const DECISIONS  «docstring: none»
    const SECTIONS  «docstring: none»
    const FIELDS  «docstring: none»
    f = (id, label, type, extra = {}) =>  «docstring: none»
    opt = (id, label, type, extra = {}) =>  «docstring: none»
    function fail(code, message)  «docstring: none»
    function isValidRun(run)  «docstring: none»
    function isRequired(field, v)  «docstring: none»
    empty = (x) =>  «docstring: none»
    function checkValue(field, x)  «docstring: none»
    function display(field, x)  «docstring: none»
    function reportTemplate()  «docstring: none»
    function prefillFromResults(results = {})  «docstring: none»
    function buildReport(input)  «docstring: none»
    function reportToText(report)  «docstring: none»

structure from src/core/domain/encounter-report/manifest.json:
    [file-summary] Encounter report with official Chilean record variables - Informe de atención con las variables mínimas de la ficha clínica (DS 41/2012 art. 6), estructura de la atención de urgencia (NT 231, IG MINSA
    [json-key] id: "core.encounter_report"
    [json-key] name: "Encounter report with official Chilean record variables"
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Informe de atención con las variables mínimas de la ficha cl..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [8 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [4 items]

structure from src/core/domain/encounter-report/schema.json:
    [file-summary] EncounterReportContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "EncounterReportContract"
    [json-key] type: "object"
    [json-key] functions: {buildReport, reportTemplate, prefillFromResults, reportToText, isValidRun}
    [json-key] error: {type, required, properties}

structure from src/core/domain/encounter-report/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [17 items]

structure from src/core/domain/evidence/claims-index.js:
    [file-summary] No top-level file docstring detected
    const CLAIMS_BY_UNIT  «docstring: none»

structure from src/core/domain/evidence/claims-policy.json:
    [json-key] version: "1.0.0"
    [json-key] updated: "2026-12-03"
    [json-key] evidence_hierarchy: [5 items]
    [json-key] stability_tiers: {immutable, stable, guideline, emerging, local, +1 more}
    [json-key] verification_levels: {guideline-text, author-appendix, full-text-summary, primary-text, abstract, +1 more}
    [json-key] source_roles: {primary, supporting, comparator, alternative, corroboration}
    [json-key] rules: [4 items]

structure from src/core/domain/evidence/claims.schema.json:
    [file-summary] ClaimsFile
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "ClaimsFile"
    [json-key] type: "object"
    [json-key] required: [3 items]
    [json-key] properties: {$schema, unit, file, policy, claims}

structure from src/core/domain/evidence/main.js:
    [file-summary] No top-level file docstring detected
    const EVIDENCE_TYPES  «docstring: none»
    const REFERENCES  «docstring: none»
    const BY_ID  «docstring: none»
    function getReference(id)  «docstring: none»
    function hasReference(id)  «docstring: none»
    function authorList(ref)  «docstring: none»
    function formatVancouver(refOrId)  «docstring: none»
    function referencesFor(ids)  «docstring: none»
    function auditReferences()  «docstring: none»

structure from src/core/domain/evidence/manifest.json:
    [file-summary] Bibliography registry - Registro bibliográfico en formato Vancouver con tipo de evidencia; fuente única de citas para todos los algoritmos.
    [json-key] id: "core.evidence"
    [json-key] name: "Bibliography registry"
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Registro bibliográfico en formato Vancouver con tipo de evid..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [7 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"

structure from src/core/domain/evidence/schema.json:
    [file-summary] EvidenceRegistryContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "EvidenceRegistryContract"
    [json-key] type: "object"
    [json-key] functions: {getReference, hasReference, formatVancouver, referencesFor, auditReferences}
    [json-key] error: {type, required, properties}

structure from src/core/domain/evidence/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [6 items]

structure from src/core/domain/oxygen-therapy/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.oxygen_therapy"
    [json-key] file: "src/core/domain/oxygen-therapy/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [10 items]

structure from src/core/domain/oxygen-therapy/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const CONDITIONS  «docstring: none»
    const HFNC_CONTRAINDICATIONS  «docstring: none»
    function fail(code, message)  «docstring: none»
    function num(v, lo, hi, name)  «docstring: none»
    function oxygenThreshold({ condition = 'bronquiolitis', ageMonths, ageWeeks, comorbidity = false })  «docstring: none»
    function oxygenPlan(input)  «docstring: none»
    function hfncEligibility(input)  «docstring: none»
    function hfncSettings(weightKg)  «docstring: none»
    function hfncResponse(input)  «docstring: none»

structure from src/core/domain/oxygen-therapy/manifest.json:
    [file-summary] Oxygen and HFNC (international) - Umbrales de O2 por edad/comorbilidad (NICE 2021, PREDICT 2025), CNAF (PREDICT R14), falla (Franklin 2018), sibilancias (GINA 2025).
    [json-key] id: "core.oxygen_therapy"
    [json-key] name: "Oxygen and HFNC (international)"
    [json-key] version: "2.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Umbrales de O2 por edad/comorbilidad (NICE 2021, PREDICT 202..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [7 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [10 items]

structure from src/core/domain/oxygen-therapy/schema.json:
    [file-summary] OxygenTherapyContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "OxygenTherapyContract"
    [json-key] type: "object"
    [json-key] functions: {oxygenThreshold, oxygenPlan, hfncEligibility, hfncSettings, hfncResponse}
    [json-key] error: {type, required, properties}

structure from src/core/domain/oxygen-therapy/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [25 items]

structure from src/core/domain/sbo-pathway/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.sbo_pathway"
    [json-key] file: "src/core/domain/sbo-pathway/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [8 items]

structure from src/core/domain/sbo-pathway/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const STAGES  «docstring: none»
    const SABA  «docstring: none»
    function fail(code, message)  «docstring: none»
    function severeFeatures(i)  «docstring: none»
    function immediateTransfer(i)  «docstring: none»
    function sboStep(input)  «docstring: none»
    function haSchedule(startMinute = 0, doses = 3, intervalMin = 20)  «docstring: none»

structure from src/core/domain/sbo-pathway/manifest.json:
    [file-summary] Acute wheeze ≤ 5 years (GINA 2025) - Sibilancias/SBO en ≤ 5 años según GINA 2025 cap. 12; protocolo GES 2013 solo como comparador.
    [json-key] id: "core.sbo_pathway"
    [json-key] name: "Acute wheeze ≤ 5 years (GINA 2025)"
    [json-key] version: "2.0.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Sibilancias/SBO en ≤ 5 años según GINA 2025 cap. 12; protoco..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [5 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [4 items]

structure from src/core/domain/sbo-pathway/schema.json:
    [file-summary] WheezeUnder5Contract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "WheezeUnder5Contract"
    [json-key] type: "object"
    [json-key] functions: {sboStep, severeFeatures, immediateTransfer, haSchedule}
    [json-key] error: {type, required, properties}

structure from src/core/domain/sbo-pathway/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [15 items]

structure from src/core/domain/tal-score/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.tal_score"
    [json-key] file: "src/core/domain/tal-score/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [9 items]

structure from src/core/domain/tal-score/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const ITEM_DESCRIPTORS  «docstring: none»
    function fail(code, message)  «docstring: none»
    function intInRange(v, lo, hi, name)  «docstring: none»
    function respiratoryRateItem(ageMonths, rr)  «docstring: none»
    function spo2Item(spo2)  «docstring: none»
    function severityFor(total)  «docstring: none»
    function computeModifiedTal(input)  «docstring: none»
    function compareTal(before, after)  «docstring: none»

structure from src/core/domain/tal-score/manifest.json:
    [file-summary] Modified Tal score - Escala de Tal modificada: describe gravedad y respuesta (no decide destino: PREDICT 2025 R6).
    [json-key] id: "core.tal_score"
    [json-key] name: "Modified Tal score"
    [json-key] version: "1.1.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Escala de Tal modificada: describe gravedad y respuesta (no ..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [7 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [6 items]

structure from src/core/domain/tal-score/schema.json:
    [file-summary] ModifiedTalContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "ModifiedTalContract"
    [json-key] type: "object"
    [json-key] functions: {computeModifiedTal, respiratoryRateItem, spo2Item, severityFor, compareTal}
    [json-key] error: {type, required, properties}

structure from src/core/domain/tal-score/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [20 items]

structure from src/core/domain/triage/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.triage"
    [json-key] file: "src/core/domain/triage/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [4 items]

structure from src/core/domain/triage/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const RED_FLAGS  «docstring: none»
    const RISK_FACTORS  «docstring: none»
    const PAT_CATEGORIES  «docstring: none»
    const PAT_LABELS  «docstring: none»
    function fail(code, message)  «docstring: none»
    function bool(v, name)  «docstring: none»
    function classifyPAT(pat)  «docstring: none»
    function assessTriage(input)  «docstring: none»

structure from src/core/domain/triage/manifest.json:
    [file-summary] Initial triage and red flags - Triángulo de Evaluación Pediátrica + banderas rojas (NICE NG9, MINSAL 2024); define si la kinesiterapia puede iniciarse.
    [json-key] id: "core.triage"
    [json-key] name: "Initial triage and red flags"
    [json-key] version: "1.1.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Triángulo de Evaluación Pediátrica + banderas rojas (NICE NG..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [6 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [7 items]

structure from src/core/domain/triage/schema.json:
    [file-summary] TriageContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "TriageContract"
    [json-key] type: "object"
    [json-key] functions: {assessTriage, classifyPAT}
    [json-key] error: {type, required, properties}

structure from src/core/domain/triage/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [9 items]

structure from src/core/domain/vital-signs/claims.json:
    [json-key] $schema: "../evidence/claims.schema.json"
    [json-key] unit: "core.vital_signs"
    [json-key] file: "src/core/domain/vital-signs/main.js"
    [json-key] policy: "src/core/domain/evidence/claims-policy.json"
    [json-key] claims: [5 items]

structure from src/core/domain/vital-signs/main.js:
    [file-summary] No top-level file docstring detected
    const CITATIONS  «docstring: none»
    const COLS  «docstring: none»
    const BANDS  «docstring: none»
    const ALL  «docstring: none»
    const RR  «docstring: none»
    const HR  «docstring: none»
    function row(values)  «docstring: none»
    function fail(code, message)  «docstring: none»
    function ageBand(ageMonths)  «docstring: none»
    function referenceFor(ageMonths)  «docstring: none»
    function centileBand(value, ref)  «docstring: none»
    function classifyVitals(ageMonths, vitals = {})  «docstring: none»
    function listBands()  «docstring: none»

structure from src/core/domain/vital-signs/manifest.json:
    [file-summary] Age-specific vital sign centiles - Centiles de FR y FC por edad (Fleming 2011) con banderas NICE NG9 (FR > 60 / > 70).
    [json-key] id: "core.vital_signs"
    [json-key] name: "Age-specific vital sign centiles"
    [json-key] version: "1.1.0"
    [json-key] type: "unit"
    [json-key] layer: "core/domain"
    [json-key] description: "Centiles de FR y FC por edad (Fleming 2011) con banderas NIC..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [5 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"
    [json-key] citations: [4 items]

structure from src/core/domain/vital-signs/schema.json:
    [file-summary] VitalSignsContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "VitalSignsContract"
    [json-key] type: "object"
    [json-key] functions: {ageBand, classifyVitals, referenceFor}
    [json-key] error: {type, required, properties}

structure from src/core/domain/vital-signs/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [14 items]

structure from src/core/ports/storage-port/manifest.json:
    [file-summary] Storage port - Contrato de almacenamiento de preferencias (sin implementación).
    [json-key] id: "ports.storage_port"
    [json-key] name: "Storage port"
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] role: "port-interface"
    [json-key] layer: "core/ports"
    [json-key] description: "Contrato de almacenamiento de preferencias (sin implementaci..."
    [json-key] contracts: "schema.json"
    [json-key] relations: [1 items]
    [json-key] lifecycle: "stable"

structure from src/core/ports/storage-port/schema.json:
    [file-summary] StoragePort - Puerto de persistencia de PREFERENCIAS de interfaz. Prohibido almacenar datos de pacientes.
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "StoragePort"
    [json-key] description: "Puerto de persistencia de PREFERENCIAS de interfaz. Prohibid..."
    [json-key] key_pattern: "^pref\.[a-z_]{1,40}$"
    [json-key] methods: {get, set, remove, keys}
    [json-key] errors: [2 items]

structure from src/gateway/cli/kine-cli/main.js:
    [file-summary] No top-level file docstring detected
    const COMMANDS  «docstring: none»
    function run(argv)  «docstring: none»

structure from src/gateway/cli/kine-cli/manifest.json:
    [file-summary] Kinesiology CLI - Interfaz de línea de comandos para auditoría y verificación de algoritmos.
    [json-key] id: "gateway.kine_cli"
    [json-key] name: "Kinesiology CLI"
    [json-key] version: "1.0.0"
    [json-key] type: "gateway"
    [json-key] layer: "gateway/cli"
    [json-key] description: "Interfaz de línea de comandos para auditoría y verificación ..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [1 items]
    [json-key] relations: [1 items]
    [json-key] lifecycle: "stable"

structure from src/gateway/cli/kine-cli/schema.json:
    [file-summary] KineCliContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "KineCliContract"
    [json-key] type: "object"
    [json-key] functions: {run}
    [json-key] error: {type, required, properties}
    [json-key] commands: [12 items]
    [json-key] exit_codes: {0, 1, 2}

structure from src/gateway/cli/kine-cli/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [8 items]

structure from src/infrastructure/node.tasks.json:
    [file-summary] Subgrafo ring 2 (infraestructura): adaptadores y herramientas atómicas.
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] template_type: "project_task_template"
    [json-key] version: "3.3"
    [json-key] description: "Subgrafo ring 2 (infraestructura): adaptadores y herramienta..."
    [json-key] enums: {status, project_status, priority, complexity, dependency_type, +14 more}
    [json-key] project: {name, parent_project, start_date, end_date, status, +3 more}
    [json-key] tasks: [3 items]
    [json-key] required_fields: [15 items]
    [json-key] optional_fields: [46 items]
    [json-key] navigation: {rootModule, modules}
    [json-key] parent_link: {graph, task_id, note}

structure from src/infrastructure/adapters/web-storage-adapter/main.js:
    [file-summary] No top-level file docstring detected
    const KEY_PATTERN  «docstring: none»
    const PREFIX  «docstring: none»
    function fail(code, message)  «docstring: none»
    function checkKey(key)  «docstring: none»
    function memoryStorage()  «docstring: none»
    function resolveStorage(explicit)  «docstring: none»
    function createWebStorageAdapter(options = {})  «docstring: none»
    function contractRoundTrip(key, value)  «docstring: none»

structure from src/infrastructure/adapters/web-storage-adapter/manifest.json:
    [file-summary] Web storage adapter - localStorage con respaldo en memoria; solo claves pref.*
    [json-key] id: "infra.web_storage_adapter"
    [json-key] name: "Web storage adapter"
    [json-key] version: "1.0.0"
    [json-key] type: "tool"
    [json-key] layer: "infrastructure/adapters"
    [json-key] description: "localStorage con respaldo en memoria; solo claves pref.*"
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [2 items]
    [json-key] relations: [1 items]
    [json-key] lifecycle: "stable"

structure from src/infrastructure/adapters/web-storage-adapter/schema.json:
    [file-summary] WebStorageAdapterContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "WebStorageAdapterContract"
    [json-key] type: "object"
    [json-key] functions: {createWebStorageAdapter, contractRoundTrip}
    [json-key] error: {type, required, properties}
    [json-key] implements: "ports.storage_port"

structure from src/infrastructure/adapters/web-storage-adapter/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [3 items]
    [json-key] port_contract: {port, factory, factory_args}

structure from src/infrastructure/tools/schema-validator/main.js:
    [file-summary] No top-level file docstring detected
    function typeOf(v)  «docstring: none»
    function typeMatches(v, t)  «docstring: none»
    function walk(schema, value, path, errors)  «docstring: none»
    function validate(schema, value)  «docstring: none»
    function assertValid(schema, value, label = 'valor')  «docstring: none»

structure from src/infrastructure/tools/schema-validator/manifest.json:
    [file-summary] JSON Schema subset validator - Validador JSON Schema (subconjunto draft 2020-12) sin dependencias.
    [json-key] id: "infra.schema_validator"
    [json-key] name: "JSON Schema subset validator"
    [json-key] version: "1.0.0"
    [json-key] type: "tool"
    [json-key] layer: "infrastructure/tools"
    [json-key] description: "Validador JSON Schema (subconjunto draft 2020-12) sin depend..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [2 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"

structure from src/infrastructure/tools/schema-validator/schema.json:
    [file-summary] SchemaValidatorContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "SchemaValidatorContract"
    [json-key] type: "object"
    [json-key] functions: {validate, assertValid}
    [json-key] error: {type, required, properties}

structure from src/infrastructure/tools/schema-validator/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [6 items]

structure from src/infrastructure/tools/static-builder/main.js:
    [file-summary] No top-level file docstring detected
    const BROWSER_PATHS  «docstring: none»
    SKIP = (p) =>  «docstring: none»
    function listFiles(dir)  «docstring: none»
    function planBuild(root)  «docstring: none»
    function build({ root, outDir = 'dist' })  «docstring: none»

structure from src/infrastructure/tools/static-builder/manifest.json:
    [file-summary] Static site builder - Copia los anillos servidos al navegador a dist/ preservando rutas relativas.
    [json-key] id: "infra.static_builder"
    [json-key] name: "Static site builder"
    [json-key] version: "1.0.0"
    [json-key] type: "tool"
    [json-key] layer: "infrastructure/tools"
    [json-key] description: "Copia los anillos servidos al navegador a dist/ preservando ..."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/unit.json"
    [json-key] exports: [3 items]
    [json-key] relations: [0 items]
    [json-key] lifecycle: "stable"

structure from src/infrastructure/tools/static-builder/schema.json:
    [file-summary] StaticBuilderContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "StaticBuilderContract"
    [json-key] type: "object"
    [json-key] functions: {planBuild, build}
    [json-key] error: {type, required, properties}

structure from src/infrastructure/tools/static-builder/tests/unit.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] cases: [3 items]

structure from src/ui/node.tasks.json:
    [file-summary] Subgrafo ring 3 (UI): PWA offline con páginas de algoritmos.
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] template_type: "project_task_template"
    [json-key] version: "3.3"
    [json-key] description: "Subgrafo ring 3 (UI): PWA offline con páginas de algoritmos."
    [json-key] enums: {status, project_status, priority, complexity, dependency_type, +14 more}
    [json-key] project: {name, parent_project, start_date, end_date, status, +3 more}
    [json-key] tasks: [18 items]
    [json-key] required_fields: [15 items]
    [json-key] optional_fields: [46 items]
    [json-key] navigation: {rootModule, modules}
    [json-key] parent_link: {graph, task_id, note}

structure from src/ui/pwa/app.js:
    [file-summary] No top-level file docstring detected
    const APP_VERSION  «docstring: none»
    const PAGES  «docstring: none»
    const BY_ROUTE  «docstring: none»
    const IMAGES  «docstring: none»
    const IMAGE_BY_ID  «docstring: none»
    const SIGNS  «docstring: none»
    const SIGN_BY_ID  «docstring: none»
    function h(tag, attrs = {}, ...children)  «docstring: none»
    function applyTheme(theme)  «docstring: none»
    function list(title, items, cls)  «docstring: none»
    function guidanceText(g)  «docstring: none»
    function viewText(v)  «docstring: none»
    function guidanceBlock(g)  «docstring: none»
    function figure(imageId)  «docstring: none»
    function signCard(sg, open = false)  «docstring: none»
    function signsBlock(route)  «docstring: none»
    async function copy(text, btn)  «docstring: none»
    function resultCard(v)  «docstring: none»
    function readValues(form, section)  «docstring: none»
    function fieldEl(f, onChange)  «docstring: none»
    function sectionEl(page, section, idx)  «docstring: none»
    function vitalsTable()  «docstring: none»
    function sboTimer()  «docstring: none»
    function header(title, back = true)  «docstring: none»
    function disclaimer()  «docstring: none»
    function home()  «docstring: none»
    function algorithmPage(p)  «docstring: none»
    function caregivers()  «docstring: none»
    function bibliographyPage()  «docstring: none»
    function summaryPage()  «docstring: none»
    function aboutPage()  «docstring: none»
    function signsGuidePage()  «docstring: none»
    function nowLocal()  «docstring: none»
    function reportField(f, value, onChange)  «docstring: none»
    function readReportForm(form, template)  «docstring: none»
    function reportPreview(r)  «docstring: none»
    function reportPage()  «docstring: none»
    function render()  «docstring: none»

structure from src/ui/pwa/composition-root.js:  (no extractable definitions)

structure from src/ui/pwa/index.html:
    [file-summary] Algoritmos clínicos basados en evidencia para kinesiología respiratoria de lactantes en urgencia.
    [meta] meta[description]  «Algoritmos clínicos basados en evidencia para kinesiología respiratoria de lactantes en urgencia.»
    [title] <title>Kine Urgencia Lactantes</title>

structure from src/ui/pwa/manifest.json:
    [file-summary] Offline PWA - PWA offline (serie de páginas de algoritmos) para kinesiólogos de urgencia pediátrica; tema oscuro, insignias por color.
    [json-key] id: "ui.pwa"
    [json-key] name: "Offline PWA"
    [json-key] version: "1.0.0"
    [json-key] type: "unit"
    [json-key] layer: "ui"
    [json-key] description: "PWA offline (serie de páginas de algoritmos) para kinesiólog..."
    [json-key] entry: "app.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/ui.json"
    [json-key] exports: [2 items]
    [json-key] relations: [2 items]
    [json-key] lifecycle: "active_development"
    [json-key] assets: [7 items]

structure from src/ui/pwa/manifest.webmanifest:  (no extractable definitions)

structure from src/ui/pwa/pages.js:
    [file-summary] No top-level file docstring detected
    const STATIC_ROUTES  «docstring: none»
    opt = (arr) =>  «docstring: none»
    yes = (id, label, hint) =>  «docstring: none»
    function buildPages(catalog)  «docstring: none»

structure from src/ui/pwa/schema.json:
    [file-summary] PwaUiContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "PwaUiContract"
    [json-key] type: "object"
    [json-key] routes: {algorithms, static}
    [json-key] page_spec: {type, required, properties}
    [json-key] view_contract: "app.assessment_service view model (badge, headline, details,..."
    [json-key] privacy: "Ningún dato clínico ni del paciente se persiste; solo pref.t..."
    [json-key] images: {registry, required, status}

structure from src/ui/pwa/styles.css:
    [file-summary] Kine Urgencia — high contrast, dark first, thumb friendly.
    [trust-moderate] [note] [warning] Tree-sitter CSS backend is unavailable; CSS extraction is running in regex fallback mode.
    [trust-moderate] [css-variable] --bg
    [trust-moderate] [css-variable] --surface
    [trust-moderate] [css-variable] --surface-2
    [trust-moderate] [css-variable] --text
    [trust-moderate] [css-variable] --muted
    [trust-moderate] [css-variable] --line
    [trust-moderate] [css-variable] --accent
    [trust-moderate] [css-variable] --accent-ink
    [trust-moderate] [css-variable] --rojo
    [trust-moderate] [css-variable] --rojo-bg
    [trust-moderate] [css-variable] --amarillo
    [trust-moderate] [css-variable] --amarillo-bg
    [trust-moderate] [css-variable] --verde
    [trust-moderate] [css-variable] --verde-bg
    [trust-moderate] [css-variable] --info
    [trust-moderate] [css-variable] --info-bg
    [trust-moderate] [css-variable] --radius
    [trust-moderate] [css-variable] --tap
    [trust-moderate] [selector] a
    [trust-moderate] [selector] .app
    [trust-moderate] [selector] .boot
    [trust-moderate] [selector] main
    [trust-moderate] [selector] .top
    [trust-moderate] [selector] .top h1
    [trust-moderate] [selector] .back, .logo
    [trust-moderate] [selector] .logo
    [trust-moderate] [selector] .net
    [trust-moderate] [selector] .intro
    [trust-moderate] [selector] .disclaimer
    [trust-moderate] [selector] .muted
    [trust-moderate] [selector] .grid
    [trust-moderate] [selector] .tile
    [trust-moderate] [selector] .tile:active
    [trust-moderate] [selector] .tile .ico
    [trust-moderate] [selector] .tile .step
    [trust-moderate] [selector] .tile.alt
    [trust-moderate] [selector] .card
    [trust-moderate] [selector] .card h2
    [trust-moderate] [selector] .field
    [trust-moderate] [selector] .field label
    [trust-moderate] [selector] input[type=number], select
    [trust-moderate] [selector] .hint
    [trust-moderate] [selector] .toggle
    [trust-moderate] [selector] .toggle input
    [trust-moderate] [selector] .switch
    [trust-moderate] [selector] .switch::after
    [trust-moderate] [selector] .toggle input:checked + .switch
    [trust-moderate] [selector] .toggle input:checked + .switch::after
    [trust-moderate] [selector] fieldset.multi
    [trust-moderate] [selector] fieldset.multi legend
    [trust-moderate] [selector] .chip
    [trust-moderate] [selector] .chip input
    [trust-moderate] [selector] .chip span
    [trust-moderate] [selector] .chip input:checked + span
    [trust-moderate] [selector] .row
    [trust-moderate] [selector] button, .button-link
    [trust-moderate] [selector] button.ghost
    [trust-moderate] [selector] button.small
    [trust-moderate] [selector] .result
    [trust-moderate] [selector] .result.level-rojo
    [trust-moderate] [selector] .result.level-amarillo
    [trust-moderate] [selector] .result.level-verde
    [trust-moderate] [selector] .result.level-info
    [trust-moderate] [selector] .result h3
    [trust-moderate] [selector] .result-head
    [trust-moderate] [selector] .badge
    [trust-moderate] [selector] .badge.rojo
    [trust-moderate] [selector] .badge.verde
    [trust-moderate] [selector] .block h4
    [trust-moderate] [selector] .block ul
    [trust-moderate] [selector] .block.actions li
    [trust-moderate] [selector] .evidence
    [trust-moderate] [selector] .evidence summary
    [trust-moderate] [selector] .evidence li
    [trust-moderate] [selector] .etype
    [trust-moderate] [selector] .table-wrap
    [trust-moderate] [selector] table
    [trust-moderate] [selector] th, td
    [trust-moderate] [selector] .timer .doses
    [trust-moderate] [selector] .doses li.now
    [trust-moderate] [selector] .chips
    [trust-moderate] [selector] .chip-btn
    [trust-moderate] [selector] .biblio li
    [trust-moderate] [selector] .summary
    [trust-moderate] [selector] .handout .alarm li
    [trust-moderate] [selector] .guidance
    [trust-moderate] [selector] .guidance > summary
    [trust-moderate] [selector] .tag
    [trust-moderate] [selector] .tag.yes
    [trust-moderate] [selector] .tag.no
    [trust-moderate] [selector] .src
    [trust-moderate] [selector] .signs > summary, .sign > summary
    [trust-moderate] [selector] .sign
    [trust-moderate] [selector] .sign dl
    [trust-moderate] [selector] .figs
    [trust-moderate] [selector] .fig
    [trust-moderate] [selector] .fig figcaption
    [trust-moderate] [selector] .fig.pending .ph
    [trust-moderate] [selector] .fig.pending .ph small
    [trust-moderate] [selector] input[type=text], input[type=date], input[type=datetime-local], textarea
    [trust-moderate] [selector] textarea
    [trust-moderate] [selector] .report-sec
    [trust-moderate] [selector] .report-sec legend
    [trust-moderate] [selector] .report h3
    [trust-moderate] [selector] table.kv th
    [trust-moderate] [selector] table.kv td
    [trust-moderate] [selector] table.kv tr.missing td
    [trust-moderate] [selector] .ok
    [trust-moderate] [selector] .signature

structure from src/ui/pwa/sw.js:
    [file-summary] No top-level file docstring detected
    const CACHE  «docstring: none»
    const DOMAIN  «docstring: none»
    const PRECACHE  «docstring: none»
    images = (c) =>  «docstring: none»

structure from src/ui/pwa/icons/icon-192.png:  (no extractable definitions)

structure from src/ui/pwa/icons/icon-512.png:  (no extractable definitions)

structure from src/ui/pwa/icons/icon-maskable-512.png:  (no extractable definitions)

structure from src/ui/pwa/icons/icon.svg:  (no extractable definitions)

structure from src/ui/pwa/images/images.json:
    [json-key] version: "1.0.0"
    [json-key] updated: "2026-12-03"
    [json-key] generator: "pendiente (el dueño del proyecto generará las imágenes)"
    [json-key] instructions: "Generar cada imagen con su prompt, exportar a WebP 1536x1024..."
    [json-key] source: "src/core/domain/clinical-signs/main.js (técnica, normal y al..."
    [json-key] count: 28
    [json-key] images: [28 items]

structure from src/ui/pwa/tests/ui.json:
    [json-key] runner: "node tools/ui-smoke.mjs"
    [json-key] checks: [8 items]

structure from src/workflows/urgent-care-encounter/main.js:
    [file-summary] No top-level file docstring detected
    function unwrap(result, step)  «docstring: none»
    function runEncounter(encounter)  «docstring: none»
    function reportDigest(r)  «docstring: none»

structure from src/workflows/urgent-care-encounter/manifest.json:
    [file-summary] Urgent care infant encounter - Composición end-to-end del encuentro kinésico en urgencia.
    [json-key] id: "workflows.urgent_care_encounter"
    [json-key] name: "Urgent care infant encounter"
    [json-key] version: "1.0.0"
    [json-key] type: "organ"
    [json-key] layer: "workflows"
    [json-key] description: "Composición end-to-end del encuentro kinésico en urgencia."
    [json-key] entry: "main.js"
    [json-key] contracts: "schema.json"
    [json-key] tests: "tests/e2e.json"
    [json-key] exports: [2 items]
    [json-key] relations: [2 items]
    [json-key] lifecycle: "stable"

structure from src/workflows/urgent-care-encounter/schema.json:
    [file-summary] UrgentCareEncounterContract
    [json-key] $schema: "https://json-schema.org/draft/2020-12/schema"
    [json-key] title: "UrgentCareEncounterContract"
    [json-key] type: "object"
    [json-key] properties: {input, output}

structure from src/workflows/urgent-care-encounter/state.js:
    [file-summary] No top-level file docstring detected
    const TRANSITIONS  «docstring: none»
    function createEncounterState()  «docstring: none»

structure from src/workflows/urgent-care-encounter/workflow.json:
    [file-summary] Encuentro kinésico de urgencia en lactantes: triage → signos vitales → Tal → vía clínica → desobstrucción → oxígeno → alta.
    [json-key] id: "workflows.urgent_care_encounter"
    [json-key] version: "1.0.0"
    [json-key] description: "Encuentro kinésico de urgencia en lactantes: triage → signos..."
    [json-key] nodes: [9 items]
    [json-key] edges: [9 items]

structure from src/workflows/urgent-care-encounter/tests/e2e.json:
    [json-key] runner: "node tools/run-tests.mjs"
    [json-key] fn: "runEncounter"
    [json-key] cases: [6 items]

structure from tests/architecture/boundary-rules.test.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const IO_GLOBALS  «docstring: none»
    unitOf = (rel) =>  «docstring: none»
    function importsOf(code)  «docstring: none»
    function checkFile(relFile, code)  «docstring: none»
    function walk(d)  «docstring: none»

structure from tools/build-bibliography.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»

structure from tools/build.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»

structure from tools/check-claims.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    arg = (k) =>  «docstring: none»
    function addMonths(d, m)  «docstring: none»
    count = (k) =>  «docstring: none»

structure from tools/check-evidence.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»

structure from tools/check-task-graph.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const E  «docstring: none»
    const CLOSED  «docstring: none»
    load = (p) =>  «docstring: none»
    function checkGraph(path, g)  «docstring: none»
    function checkDependencies(path, g)  «docstring: none»
    function checkCycles(path, g, ids)  «docstring: none»
    function checkNavigation(path, mod, ids)  «docstring: none»

structure from tools/run-tests.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    function memoryStorage()  «docstring: none»
    function mockPort()  «docstring: none»
    function resolvePlaceholders(v)  «docstring: none»
    function subset(expected, actual, path = '$')  «docstring: none»
    function at(obj, path)  «docstring: none»

structure from tools/serve.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const TYPES  «docstring: none»
    function startServer({ port = 5173, dir = ROOT, quiet = false } = {})  «docstring: none»

structure from tools/ui-smoke.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const PWA  «docstring: none»
    const IMAGES  «docstring: none»
    check = (name, fn) =>  «docstring: none»
    assert = (c, m) =>  «docstring: none»
    walk = (d) =>  «docstring: none»

structure from tools/validate-registry.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const LEGAL_RELATIONS  «docstring: none»
    function walk(d)  «docstring: none»

structure from tools/verify.mjs:
    [file-summary] No top-level file docstring detected
    const ROOT  «docstring: none»
    const GATES  «docstring: none»

---

## Relations structure

relations from src/application/services/assessment-service/main.js:
    [import] ../../../core/domain/evidence/main.js
    [import] ../../../core/domain/vital-signs/main.js
    [import] ../../../core/domain/tal-score/main.js
    [import] ../../../core/domain/triage/main.js
    [import] ../../../core/domain/bronchiolitis-pathway/main.js
    [import] ../../../core/domain/sbo-pathway/main.js
    [import] ../../../core/domain/airway-clearance/main.js
    [import] ../../../core/domain/oxygen-therapy/main.js
    [import] ../../../core/domain/discharge/main.js
    [import] ../../../core/domain/clinical-guidance/main.js
    [import] ../../../core/domain/clinical-signs/main.js
    [import] ../../../core/domain/encounter-report/main.js
    [import] ../../../core/domain/evidence/claims-index.js

relations from src/gateway/cli/kine-cli/main.js:
    [import] ../../../application/services/assessment-service/main.js

relations from src/infrastructure/tools/static-builder/main.js:
    [import] node:fs
    [import] node:path

relations from src/ui/pwa/app.js:
    [import] ./composition-root.js
    [import] ./pages.js

relations from src/ui/pwa/composition-root.js:
    [import] ../../application/services/assessment-service/main.js
    [import] ../../infrastructure/adapters/web-storage-adapter/main.js

relations from src/ui/pwa/index.html:
    [asset] ./manifest.webmanifest
    [asset] ./icons/icon.svg
    [asset] ./icons/icon-192.png
    [asset] ./styles.css
    [asset] ./app.js

relations from src/workflows/urgent-care-encounter/main.js:
    [import] node:fs
    [import] node:url
    [import] node:path
    [import] ../../application/services/assessment-service/main.js
    [import] ../../infrastructure/tools/schema-validator/main.js
    [import] ./state.js

relations from tests/architecture/boundary-rules.test.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url

relations from tools/build-bibliography.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url
    [import] ../src/application/services/assessment-service/main.js

relations from tools/build.mjs:
    [import] node:path
    [import] node:url
    [import] ../src/infrastructure/tools/static-builder/main.js

relations from tools/check-claims.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url
    [import] ../src/infrastructure/tools/schema-validator/main.js

relations from tools/check-evidence.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url

relations from tools/check-task-graph.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url

relations from tools/run-tests.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url
    [import] ../src/infrastructure/tools/schema-validator/main.js

relations from tools/serve.mjs:
    [import] node:http
    [import] node:fs/promises
    [import] node:path
    [import] node:url

relations from tools/ui-smoke.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url
    [import] node:vm

relations from tools/validate-registry.mjs:
    [import] node:fs
    [import] node:path
    [import] node:url

relations from tools/verify.mjs:
    [import] node:child_process
    [import] node:fs
    [import] node:path
    [import] node:url

---

## Flow structure

flow from src/application/services/assessment-service/main.js:
    transform
    [transform] buildEncounterSummary

flow from src/core/domain/encounter-report/main.js:
    transform -> output
    [transform] buildReport
    [output] display

flow from src/core/domain/evidence/main.js:
    transform
    [transform] formatVancouver

flow from src/core/domain/tal-score/main.js:
    transform
    [transform] computeModifiedTal

flow from src/infrastructure/tools/schema-validator/main.js:
    transform
    [transform] validate

flow from src/infrastructure/tools/static-builder/main.js:
    transform
    [transform] build

flow from src/ui/pwa/app.js:
    input -> output
    [input] readValues, readReportForm
    [output] render

flow from src/ui/pwa/pages.js:
    transform
    [transform] buildPages

flow from tools/check-task-graph.mjs:
    input
    [input] load

---

## API endpoints

cli entry points:
    [cli] src/gateway/cli/kine-cli/main.js — process.argv CLI
    [cli] tools/check-claims.mjs — process.argv CLI
    [cli] tools/check-task-graph.mjs — process.argv CLI
    [cli] tools/run-tests.mjs — process.argv CLI
    [cli] tools/serve.mjs — process.argv CLI

api surface:
    [no-http-routes] no HTTP route handlers detected

core surface candidates for API exposure:
    [candidate] src/application/services/assessment-service/main.js: guidanceView, stateGuidance, view, viewTriage, viewVitals (+3 more)
    [candidate] src/core/domain/encounter-report/main.js: f, opt, fail, isValidRun, isRequired (+3 more)
    [candidate] src/ui/pwa/app.js: h, applyTheme, list, guidanceText, viewText (+3 more)
    [candidate] src/core/domain/tal-score/main.js: fail, intInRange, respiratoryRateItem, spo2Item, severityFor (+2 more)
    [candidate] src/core/domain/evidence/main.js: getReference, hasReference, authorList, formatVancouver, referencesFor (+1 more)
    [candidate] src/infrastructure/tools/schema-validator/main.js: typeOf, typeMatches, walk, validate, assertValid

automation suggestions:
    [suggest-http] expose core functions via HTTP server; start with src/application/services/assessment-service/main.js
    [suggest-contract] add an OpenAPI/JSON schema to document the API surface

---
*130 files indexed · generated by map_project*