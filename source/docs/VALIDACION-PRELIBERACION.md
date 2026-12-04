# Validación antes de liberar Kine Urgencia

Registre para cada actividad la versión evaluada, fecha, responsable, resultado y ubicación de la evidencia. Use datos ficticios en las pruebas técnicas. Deje fuera de este repositorio los nombres y datos de pacientes y participantes.

| Tarea | Preparación y evidencia de cierre |
| --- | --- |
| ROOT-12 · Evidencia por afirmación | Consulte el campo `release_review` en el [índice de afirmaciones](evidence/claims-index.json). Un texto directo aplicable de una guía oficial, publicación de investigación, libro médico académico o curso universitario oficial puede resolver la afirmación. Corrija las discrepancias y solicite revisión profesional identificada para aquellas entradas que conserven respaldo insuficiente. |
| CORE-17 · Afirmaciones que requieren respaldo | Partir de las entradas `needs-review`, `discrepancy` y `changes-requested`. Registrar localizador, edición, población, ámbito y concordancia para cada fuente. Se pueden registrar varias fuentes en la misma afirmación. |
| ROOT-23 y ROOT-25 · GINA 2026 y protocolo CNAF | Usar la [revisión de fuentes](../reports/evidence-refresh-2026-12-04.md) para comparar las recomendaciones con la vía actual. El equipo del centro confirma el protocolo local de CNAF. Documente las decisiones por ámbito y vuelva a verificar las reglas que cambien. |
| CORE-23 y ROOT-15 · Registro y aviso institucional | Entregar al equipo de registros un informe ficticio. Confirmar los campos de NT 231 y del registro local, sus catálogos y el manejo de impresión/copia. Dirección técnica o calidad aprueba la redacción del aviso y deja constancia. |
| UI-17 · Ilustraciones | Comparar cada imagen de la guía de signos con su técnica y hallazgo. Registrar correcciones o aprobación de cada entrada en el [registro de imágenes](../src/ui/pwa/images/images.json). |
| ROOT-14 y UI-08 · Despliegue y QR | Confirmar dominio, acceso y URL HTTPS final. Publicar `dist/` y abrirla en un iPhone y un Android con perfiles limpios. Instalar, abrir la guía de signos, activar modo avión y volver a abrir la app. Registrar dispositivo, sistema y versión. Generar e imprimir el QR de `#/cuidadores` cuando se confirme la URL pública o el acceso autorizado para las familias. Escanearlo en ambos dispositivos. |
| UI-09 · Accesibilidad en dispositivos reales | En ambos temas, usar TalkBack y VoiceOver para recorrer algoritmos, abrir una guía y leer un resultado y el informe. Repetir los controles principales con guantes y en penumbra. Registrar el paso, dispositivo y descripción de cada dificultad. Adjuntar la [auditoría automatizada](../reports/modern-web-final/index.md). |
| ROOT-13 · Piloto de usabilidad | Tras la autorización institucional, usar las viñetas de prueba con al menos cinco kinesiólogos. Cronometrar desde abrir la vía hasta registrar el resultado. Registrar errores de ruta o datos, solicitudes de ayuda, incidentes atribuibles y utilidad percibida. Revisar los resultados con el equipo y crear tareas por los hallazgos. |
| UI-10 · Comprensión de la hoja | Con autorización del centro, pedir a 10–15 cuidadores que expliquen con sus palabras qué signos reconocerían y en qué casos volverían a urgencia, usando la hoja como referencia. Registrar respuestas sin nombres. Verificar el objetivo del grafo de al menos 80%, ajustar el lenguaje según los hallazgos y repetir la evaluación si hace falta. |

## Evidencia de aceptación de la versión

Registre el identificador de la versión en `project.closure.release_version`. Para las tareas listadas en `project.definition_of_done.release_evidence_tasks`, guarde un resumen verificable en `reports/` con los resultados de los criterios de esa tarea. Registre en `verification.evidence` los campos `result: "pass"`, `date` (AAAA-MM-DD), `reviewer`, `version` y `report` (ruta relativa al proyecto). La versión debe coincidir con la candidata. Si una prueba exige datos de participantes, guarde solo el resultado agregado en el repositorio.

La prueba automatizada ejecuta Chromium sobre `dist/` recién compilado. La instalación, el modo avión y la accesibilidad en el entorno real se documentan en los informes de sus tareas.

## Liberación de la versión

Ejecute `npm run claims:index`, `npm run verify` y `node tools/check-task-graph.mjs --ready-for-release` en la revisión candidata. Tras registrar la etiqueta, el cierre firmado y el estado `stable` de la PWA en registro y manifiesto, ejecute `node tools/check-task-graph.mjs --require-complete`. Archive el informe de verificación y la conformidad institucional con la versión publicada. Registre la firma de liberación en `project.closure`. El registro profesional individual se conserva en `clinical_review` cuando se use para resolver una afirmación. Indique el nombre y la fecha en esa entrada.
