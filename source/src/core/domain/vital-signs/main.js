// core.vital_signs — Ring 0 (core/domain). Zero imports.
// Age-specific centiles of respiratory rate (RR) and heart rate (HR), Fleming et al. Lancet 2011
// (web appendix tables 4 and 5). Columns: p1, p10, p25, p50, p75, p90, p99.
// All 126 values verified against the author-hosted web appendix (CORE-11, 2026-12-03) and
// corroborated by independent reproductions; see claims.json (VS-01, VS-02).
// Comparators (not used for thresholds): O'Leary 2015 (ED centiles), Bonafide 2013 (hospitalized).

export const CITATIONS = ['FLEMING-2011', 'NICE-NG9', 'OLEARY-2015', 'BONAFIDE-2013'];

const COLS = ['p1', 'p10', 'p25', 'p50', 'p75', 'p90', 'p99'];

const BANDS = [
  { id: '0-3m', fromMonths: 0, toMonths: 3 },
  { id: '3-6m', fromMonths: 3, toMonths: 6 },
  { id: '6-9m', fromMonths: 6, toMonths: 9 },
  { id: '9-12m', fromMonths: 9, toMonths: 12 },
  { id: '12-18m', fromMonths: 12, toMonths: 18 },
  { id: '18-24m', fromMonths: 18, toMonths: 24 },
  { id: '2-3a', fromMonths: 24, toMonths: 36 },
  { id: '3-4a', fromMonths: 36, toMonths: 48 },
  { id: '4-6a', fromMonths: 48, toMonths: 72 }
];

const ALL = COLS;

// @claim VS-01
const RR = {
  '0-3m': [25, 34, 40, 43, 52, 57, 66],
  '3-6m': [24, 33, 38, 41, 49, 55, 64],
  '6-9m': [23, 31, 36, 39, 47, 52, 61],
  '9-12m': [22, 30, 35, 37, 45, 50, 58],
  '12-18m': [21, 28, 32, 35, 42, 46, 53],
  '18-24m': [19, 25, 29, 31, 36, 40, 46],
  '2-3a': [18, 22, 25, 28, 31, 34, 38],
  '3-4a': [17, 21, 23, 25, 27, 29, 33],
  '4-6a': [17, 20, 21, 23, 25, 27, 29]
};

// @claim VS-02
const HR = {
  '0-3m': [107, 123, 133, 143, 154, 164, 181],
  '3-6m': [104, 120, 129, 140, 150, 159, 175],
  '6-9m': [98, 114, 123, 134, 143, 152, 168],
  '9-12m': [93, 109, 118, 128, 137, 145, 161],
  '12-18m': [88, 103, 112, 123, 132, 140, 156],
  '18-24m': [82, 98, 106, 116, 126, 135, 149],
  '2-3a': [76, 92, 100, 110, 119, 128, 142],
  '3-4a': [70, 86, 94, 104, 113, 123, 136],
  '4-6a': [65, 81, 89, 98, 108, 117, 131]
};


function row(values) {
  return Object.fromEntries(COLS.map((c, i) => [c, values[i]]));
}

function fail(code, message) {
  const err = new Error(message);
  err.code = code;
  throw err;
}

export function ageBand(ageMonths) {
  if (typeof ageMonths !== 'number' || !Number.isFinite(ageMonths) || ageMonths < 0) {
    fail('INVALID_INPUT', 'La edad (meses) debe ser un número ≥ 0');
  }
  const band = BANDS.find((b) => ageMonths >= b.fromMonths && ageMonths < b.toMonths);
  if (!band) fail('OUT_OF_RANGE', 'Rango de referencia disponible: 0 a 72 meses');
  return band.id;
}

export function referenceFor(ageMonths) {
  const band = ageBand(ageMonths);
  return {
    band,
    rr: row(RR[band]),
    hr: row(HR[band]),
    verified: { rr: ALL, hr: ALL }
  };
}

// @claim VS-03
function centileBand(value, ref) {
  if (value < ref.p1) return '<p1';
  if (value < ref.p10) return 'p1-p10';
  if (value <= ref.p90) return 'p10-p90';
  if (value <= ref.p99) return 'p90-p99';
  return '>p99';
}

export function classifyVitals(ageMonths, vitals = {}) {
  const ref = referenceFor(ageMonths);
  const out = { band: ref.band, flags: [], level: 'verde' };
  const raise = (lvl) => {
    const order = { verde: 0, amarillo: 1, rojo: 2 };
    if (order[lvl] > order[out.level]) out.level = lvl;
  };
  if (vitals.rr != null) {
    if (typeof vitals.rr !== 'number' || vitals.rr <= 0) fail('INVALID_INPUT', 'FR inválida');
    const b = centileBand(vitals.rr, ref.rr);
    out.rr = { value: vitals.rr, centile: b, p50: ref.rr.p50, p90: ref.rr.p90, p99: ref.rr.p99 };
    if (b === '>p99') { out.flags.push('taquipnea_sobre_p99'); raise('rojo'); }
    else if (b === 'p90-p99') { out.flags.push('taquipnea_sobre_p90'); raise('amarillo'); }
    if (b === '<p1') { out.flags.push('bradipnea_bajo_p1'); raise('rojo'); }
    // @claim VS-04 @claim VS-05
    if (vitals.rr > 70) { out.flags.push('nice_fr_mayor_70'); raise('rojo'); }
    else if (vitals.rr > 60) { out.flags.push('nice_fr_mayor_60'); raise('amarillo'); }
  }
  if (vitals.hr != null) {
    if (typeof vitals.hr !== 'number' || vitals.hr <= 0) fail('INVALID_INPUT', 'FC inválida');
    const b = centileBand(vitals.hr, ref.hr);
    out.hr = { value: vitals.hr, centile: b, p50: ref.hr.p50, p90: ref.hr.p90, p99: ref.hr.p99 };
    if (b === '>p99') { out.flags.push('taquicardia_sobre_p99'); raise('rojo'); }
    else if (b === 'p90-p99') { out.flags.push('taquicardia_sobre_p90'); raise('amarillo'); }
    if (b === '<p1') { out.flags.push('bradicardia_bajo_p1'); raise('rojo'); }
  }
  return out;
}

export function listBands() {
  return BANDS.map((b) => ({ ...b, rr: row(RR[b.id]), hr: row(HR[b.id]) }));
}
