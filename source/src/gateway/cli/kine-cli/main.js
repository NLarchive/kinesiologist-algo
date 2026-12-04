#!/usr/bin/env node
// gateway.kine_cli — Ring 3 (gateway/cli). Translates command-line requests into application
// service calls. No domain logic. Imports application/services only.
// Usage: node src/gateway/cli/kine-cli/main.js <command> '<json-input>'
//   commands: triage, vitals, tal, talCompare, bronchiolitis, sbo, clearance, oxygen, hfnc,
//             hfncResponse, discharge, bibliography, guidance, signs, report
// Exit codes: 0 ok · 1 usage error · 2 input rejected by the contract.

import { createAssessmentService } from '../../../application/services/assessment-service/main.js';

const service = createAssessmentService();

const COMMANDS = {
  triage: (i) => service.triage(i),
  vitals: (i) => service.vitals(i.ageMonths, { rr: i.rr, hr: i.hr }),
  tal: (i) => service.tal(i),
  talCompare: (i) => service.talCompare(i.before, i.after),
  bronchiolitis: (i) => service.bronchiolitis(i),
  sbo: (i) => service.sbo(i),
  clearance: (i) => service.clearance(i),
  oxygen: (i) => service.oxygen(i),
  hfnc: (i) => service.hfnc(i),
  hfncResponse: (i) => service.hfncResponse(i),
  discharge: (i) => service.discharge(i),
  bibliography: () => ({ ok: true, view: service.bibliography() }),
  guidance: (i) => service.guidance(i.state),
  signs: (i) => ({ ok: true, view: i.route ? service.signsForRoute(i.route) : service.signs() }),
  report: (i) => service.report({ values: i.values || {}, generatedAt: i.generatedAt })
};

export function run(argv) {
  const [command, raw] = argv;
  if (!command || !COMMANDS[command]) {
    return { code: 1, stdout: JSON.stringify({ ok: false, error: { code: 'USAGE', message: `Comandos: ${Object.keys(COMMANDS).join(', ')}` } }) };
  }
  let input = {};
  if (raw) {
    try { input = JSON.parse(raw); } catch {
      return { code: 1, stdout: JSON.stringify({ ok: false, error: { code: 'USAGE', message: 'Entrada JSON inválida' } }) };
    }
  }
  const result = COMMANDS[command](input);
  return { code: result.ok ? 0 : 2, stdout: JSON.stringify(result, null, 2) };
}

const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1].replace(/\\/g, '/')}`).href;
if (isMain) {
  const { code, stdout } = run(process.argv.slice(2));
  process.stdout.write(stdout + '\n');
  process.exitCode = code;
}
