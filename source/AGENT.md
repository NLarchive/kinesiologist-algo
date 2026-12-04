# AGENT.md — Atomic Unit Architecture (adaptado a este repositorio)

> **Ley central:** un agente nunca adivina rutas, no inventa interfaces y no declara éxito sin una verificación determinista con código de salida 0.
> **Ley clínica:** ningún umbral clínico se cambia sin (1) una referencia en `core.evidence`, (2) su afirmación en `claims.json` con marcador `@claim` en el código, (3) tests de borde y (4) `clinical_review` en `pending`.
> **Jerarquía:** guías internacionales GRADE/AGREE y Cochrane deciden; MINSAL/GES solo como comparador.

## 1. Mapa

- `src/registry.json` — índice único: unidades, capas, `dependency_rules`, `composition_roots`, `node_builtins_allowed`.
- `node.tasks.json` — grafo raíz (plantilla v3.3). Subgrafos: `src/core/`, `src/infrastructure/`, `src/ui/node.tasks.json` (enlazados por `child_graph` / `parent_link`; dependencias entre grafos con `"graph"`).
- `docs/ALGORITHMS.md` — diseño clínico; `docs/BIBLIOGRAPHY.md` — generado.

## 2. Unidad atómica

```
<unidad>/ schema.json · manifest.json · main.js · tests/unit.json
```
`schema.json.functions.<export>` = `{ input: [schemas por argumento], output: schema }` — el runner valida ambos.
Casos de test: `{ name, fn, args, expect | expect_error, expect_length?, expect_contains? }`. Marcadores: `$mockPort`, `$memoryStorage`.
Puertos: solo `schema.json` + `manifest.json`; los adaptadores declaran `port_contract` en sus tests.

## 3. Reglas de dependencia

| Capa | Puede importar |
|---|---|
| core/domain | nada |
| core/ports | core/domain |
| infrastructure/adapters | core/ports |
| infrastructure/tools | nada (builtins `node:` permitidos) |
| application/services | core/domain, core/ports |
| gateway/cli | application/services |
| ui | application/services (excepción: `src/ui/pwa/composition-root.js` → adapters) |
| workflows | application/services, gateway/api, infrastructure/tools |

Cero paquetes de terceros en `src/`. Lo hace cumplir `tests/architecture/boundary-rules.test.mjs` (incluye autoprueba con violaciones plantadas).

## 4. Ciclo de ejecución del agente

1. **Descubrir:** leer `src/registry.json`, el `manifest.json` y `schema.json` de la unidad, y la tarea en `node.tasks.json`.
2. **Rojo:** agregar el caso a `tests/unit.json`; `node tools/run-tests.mjs --unit <id>` debe fallar.
3. **Implementar** respetando la capa; si cambia el contrato, actualizar `schema.json`.
4. **Verde:** repetir hasta código 0.
5. **Puertas:** `npm run claims:index` y luego `npm run verify` (8 puertas; falla si una afirmación vence su fecha de revisión). Solo entonces marcar la tarea `Done` con `progress_percentage: 100` y `verification.evidence: { result: "pass", date, report }`; actualizar el progreso de la tarea padre (promedio de hijos). Todo hallazgo nuevo → nueva tarea (con `needs_human` + `help_needed` si requiere a una persona).

## 5. Nueva unidad

Elegir capa → crear carpeta → `schema.json` → `manifest.json` → `tests/unit.json` → registrar en `src/registry.json` → tarea en el `node.tasks.json` del anillo → si es módulo del navegador, agregarlo a `PRECACHE` en `src/ui/pwa/sw.js` (la prueba UI falla si falta) → ciclo §4.
