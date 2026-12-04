// Runtime state machine for workflows.urgent_care_encounter.
// Tracks execution progress through the workflow nodes and enforces legal transitions.

export const TRANSITIONS = Object.freeze({
  start: ['triage'],
  triage: ['vitals', 'halted'],
  vitals: ['tal'],
  tal: ['bronchiolitis', 'sbo'],
  bronchiolitis: ['clearance'],
  sbo: ['clearance'],
  clearance: ['oxygen'],
  oxygen: ['discharge', 'done'],
  discharge: ['done'],
  halted: [],
  done: []
});

export function createEncounterState() {
  let current = 'start';
  const history = ['start'];
  return {
    get current() { return current; },
    get history() { return [...history]; },
    go(next) {
      if (!TRANSITIONS[current].includes(next)) {
        const err = new Error(`Transición ilegal ${current} → ${next}`);
        err.code = 'ILLEGAL_TRANSITION';
        throw err;
      }
      current = next;
      history.push(next);
      return current;
    }
  };
}
