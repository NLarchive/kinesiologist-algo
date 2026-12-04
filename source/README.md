# Kine Urgencia Lactantes

[Usar la aplicación](https://nlarchive.github.io/kinesiologist-algo/) · [Contribuir](CONTRIBUTING.md) · [Referencias clínicas](REFERENCES.md) · [Apache-2.0](LICENSE)

Serie de páginas con **algoritmos clínicos basados en evidencia** para kinesiólogos que atienden lactantes en urgencia (SAPU, SAR, urgencia hospitalaria, salas IRA). PWA offline, tema oscuro, sin dependencias de runtime y sin almacenar datos de pacientes.

> Herramienta de apoyo a la decisión clínica. No reemplaza el juicio clínico, la evaluación médica ni los protocolos locales.

## Algoritmos

Estándar: guías internacionales de mayor nivel; MINSAL/GES solo como comparador local visible en cada resultado.

| # | Página | Fuente principal |
|---|---|---|
| 1 | Triage: Triángulo de Evaluación Pediátrica + banderas rojas | Dieckmann 2010 · NICE NG9 |
| 2 | Signos vitales por edad (centiles) | Fleming, Lancet 2011 (+ O'Leary 2015, Bonafide 2013) |
| 3 | Escala de Tal modificada (descriptor, no decide destino) | Golan-Tripto 2018 · PREDICT 2025 R6 |
| 4 | Bronquiolitis: derivar / hospitalizar / escalar / domicilio | NICE NG9 2021 · PREDICT 2025 · AAP 2014 |
| 4 | Sibilancias ≤ 5 años (SBO) con temporizador | GINA 2025 cap. 12 |
| 5 | Kinesiterapia y aspiración de vía aérea | NICE · PREDICT 2025 · HAS · Cochrane 2023 |
| 6 | Oxígeno y cánula nasal de alto flujo | NICE · PREDICT 2025 · PARIS (Franklin 2015/2018) |
| 7 | Alta y educación a cuidadores (hoja imprimible) | PREDICT 2025 · NICE NG9 · GINA 2025 |
| — | Guía por estado: diferenciales, exámenes/mediciones y tratamiento junto a cada resultado | NICE NG9 · GINA 2025 · PREDICT 2025 |
| — | Guía de signos y pruebas con ilustraciones (registro `src/ui/pwa/images/images.json`) | Dieckmann 2010 · Tal 1983 · NICE NG9 · GINA 2025 |
| — | Informe de atención imprimible con variables oficiales y datos faltantes | DS 41/2012 art. 6 · NT 231 · IG Urgencia MINSAL · CIE-10 |

**Trazabilidad:** cada regla del código lleva `@claim <ID>` y una entrada en `src/core/domain/<algoritmo>/claims.json` (valor, fuentes con localizador, tests, nivel de estabilidad, próxima revisión, revisión clínica). Índice y calendario: `docs/evidence/claims-index.json`, `docs/evidence/REVIEW-SCHEDULE.md`.

Diseño clínico completo (tema → algoritmo → fuente → limitaciones): [`docs/ALGORITHMS.md`](docs/ALGORITHMS.md). Bibliografía Vancouver: [`docs/BIBLIOGRAPHY.md`](docs/BIBLIOGRAPHY.md).

## Uso

Requiere Node ≥ 20 (sin `npm install`: cero dependencias).

```bash
npm run serve        # http://localhost:5173/src/ui/pwa/
npm run verify       # todas las puertas de verificación (definición de terminado)
npm run build        # dist/ listo para subir a un host HTTPS
node src/gateway/cli/kine-cli/main.js tal '{"ageMonths":4,"rr":58,"wheeze":2,"spo2":93,"retractions":1}'
node src/gateway/cli/kine-cli/main.js guidance '{"state":"bql_hospitalaria"}'
node src/gateway/cli/kine-cli/main.js report '{}'      # lista las variables oficiales faltantes
```

## Arquitectura

Hexagonal DDD con unidades atómicas (plantilla v3.3; ver `AGENT.md`). Cada unidad: `schema.json` (contrato), `manifest.json` (identidad y relaciones), `main.js`, `tests/unit.json`. Índice: `src/registry.json`.

```
src/core/domain/*            algoritmos puros (cero imports)
src/core/ports/storage-port  contrato de preferencias (sin datos clínicos)
src/infrastructure/          adaptador web-storage · validador JSON Schema · constructor estático
src/application/services/    servicio de evaluación → modelos de vista con citas
src/gateway/cli/             CLI de auditoría
src/ui/pwa/                  PWA (composition-root.js es el único que inyecta el adaptador)
src/workflows/               encuentro de urgencia end-to-end (6 viñetas clínicas)
```

## Seguimiento del proyecto

`node.tasks.json` (raíz) + subgrafos `src/core/`, `src/infrastructure/`, `src/ui/node.tasks.json`. `node tools/check-task-graph.mjs` valida el grafo y lista lo pendiente. Antes de cerrar ROOT-16, use `--ready-for-release`. Tras registrar el cierre, `--require-complete` verifica el grafo cerrado y firmado. El [protocolo de validación](docs/VALIDACION-PRELIBERACION.md) cubre las revisiones clínicas, las pruebas de aceptación con personas y las evidencias de despliegue.

`npm run verify` exige Chromium. Si Playwright no está disponible en el entorno, instálelo para desarrollo con `npm install --no-save --package-lock=false playwright@1.58.2` y `npx playwright install chromium`. La PWA sigue sin dependencias de runtime.

| Puerta | Comando |
|---|---|
| Contratos unitarios + e2e | `npm test` |
| UI + navegador headless (si hay Playwright) | `npm run test:ui` |
| Fronteras hexagonales | `npm run test:boundaries` |
| Registro | `npm run validate:registry` |
| Evidencia | `npm run validate:evidence` |
| Afirmaciones clínicas (trazabilidad + vencimiento) | `npm run validate:claims` · regenerar índices: `npm run claims:index` |
| Grafo de tareas | `npm run validate:tasks` |

## Imágenes ilustrativas

`src/ui/pwa/images/images.json` registra 28 ilustraciones (prueba + resultado por signo) con `title`, `alt`, `prompt`, `path` y `status`. **Guía de signos** muestra las escenas generadas con ImageGen y los diagramas de comparación. `status: ready` indica que la PWA puede mostrar el archivo. `clinicalReview: pending` conserva el aviso de revisión junto a la figura.

Para reemplazar una ilustración, exporte la nueva versión como WebP de 1536 × 1024 en el mismo `path`. Actualice `alt` y el prompt si cambió el contenido. En la comparación de retracciones, conserve los cuatro cuadros en orden 0–3, de izquierda a derecha y de arriba abajo. Actualice `panelLabels` si cambia el ejemplo de un cuadro. Cambie `clinicalReview` a `approved` tras la revisión clínica. `npm run test:ui` verifica el registro y las rutas de las ilustraciones. `npm run build` versiona la caché a partir de los archivos publicados en `dist`.

## Privacidad del informe

El formulario del informe (`#/informe`) mantiene los datos del paciente solo en memoria. La sesión prellena FR, FC y Tal. El profesional registra diagnóstico, procedimientos realizados y destino efectivo antes de imprimir o copiar a la ficha.

Las pestañas de algoritmos mantienen en memoria los datos y resultados mientras dure la sesión. **Borrar sesión**, en el resumen, elimina los borradores, resultados y datos del informe.

## Autoría y licencia

Kine Urgencia Lactantes fue creado por Nicolás Iván Larenas Bustamante. Copyright 2026 [NLarchive SpA](https://nlarchive.cl/). El código se distribuye bajo [Apache License 2.0](LICENSE). Consulta los créditos en [NOTICE](NOTICE).
