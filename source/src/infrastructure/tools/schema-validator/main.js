// infra.schema_validator — Ring 2 (infrastructure/tools). Standalone, zero imports.
// Minimal JSON Schema (draft 2020-12 subset) validator used by the contract test runner,
// the workflow e2e tests and the registry validator. No business logic.
// Supported keywords: type, enum, const, required, properties, additionalProperties (bool),
// items, minItems, maxItems, minimum, maximum, minLength, pattern, anyOf.

function typeOf(v) {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  if (Number.isInteger(v)) return 'integer';
  return typeof v;
}

function typeMatches(v, t) {
  const actual = typeOf(v);
  if (t === 'number') return actual === 'number' || actual === 'integer';
  return actual === t;
}

function walk(schema, value, path, errors) {
  if (schema === true || schema == null) return;
  if (schema === false) { errors.push(`${path}: no permitido`); return; }
  if (schema.anyOf) {
    const ok = schema.anyOf.some((s) => { const e = []; walk(s, value, path, e); return e.length === 0; });
    if (!ok) errors.push(`${path}: no coincide con ninguna alternativa (anyOf)`);
  }
  if (schema.type) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeMatches(value, t))) {
      errors.push(`${path}: se esperaba ${types.join('|')}, se obtuvo ${typeOf(value)}`);
      return;
    }
  }
  if (schema.const !== undefined && JSON.stringify(schema.const) !== JSON.stringify(value)) errors.push(`${path}: debe ser ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.some((e) => JSON.stringify(e) === JSON.stringify(value))) errors.push(`${path}: valor ${JSON.stringify(value)} fuera de enum`);
  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) errors.push(`${path}: < ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) errors.push(`${path}: > ${schema.maximum}`);
  }
  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) errors.push(`${path}: largo < ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) errors.push(`${path}: no cumple patrón ${schema.pattern}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) errors.push(`${path}: menos de ${schema.minItems} elementos`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) errors.push(`${path}: más de ${schema.maxItems} elementos`);
    if (schema.items) value.forEach((v, i) => walk(schema.items, v, `${path}[${i}]`, errors));
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const r of schema.required || []) if (!(r in value)) errors.push(`${path}.${r}: requerido`);
    const props = schema.properties || {};
    for (const [k, v] of Object.entries(value)) {
      if (props[k]) walk(props[k], v, `${path}.${k}`, errors);
      else if (schema.additionalProperties === false) errors.push(`${path}.${k}: propiedad no permitida`);
      else if (typeof schema.additionalProperties === 'object') walk(schema.additionalProperties, v, `${path}.${k}`, errors);
    }
  }
}

export function validate(schema, value) {
  const errors = [];
  walk(schema, value, '$', errors);
  return { valid: errors.length === 0, errors };
}

export function assertValid(schema, value, label = 'valor') {
  const r = validate(schema, value);
  if (!r.valid) {
    const err = new Error(`${label} no cumple el contrato: ${r.errors.join('; ')}`);
    err.code = 'CONTRACT_VIOLATION';
    err.details = r.errors;
    throw err;
  }
  return true;
}
