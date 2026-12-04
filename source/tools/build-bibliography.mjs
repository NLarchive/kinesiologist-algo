#!/usr/bin/env node
// Generates docs/BIBLIOGRAPHY.md from the evidence registry (single source of truth).
import { writeFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bibliography } from '../src/application/services/assessment-service/main.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const refs = bibliography();
const lines = [
  '# Bibliografía (estilo Vancouver)',
  '',
  '> Generado automáticamente desde `src/core/domain/evidence/main.js` con `npm run bibliography`. No editar a mano.',
  '',
  ...refs.flatMap((r) => [
    `${r.n}. ${r.citation}  `,
    `   *Tipo:* ${r.typeLabel} · *ID:* \`${r.id}\`${r.usedBy.length ? ` · *Usado en:* ${r.usedBy.join(', ')}` : ''}${r.note ? `  \n   *Nota:* ${r.note}` : ''}`,
    ''
  ])
];
writeFileSync(join(ROOT, 'docs/BIBLIOGRAPHY.md'), lines.join('\n'));
console.log(`✓ docs/BIBLIOGRAPHY.md: ${refs.length} referencias`);
