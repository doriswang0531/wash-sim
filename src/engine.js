// ── AFE Unit Costs (USD per person, CAPEX medians) ────────────────────
export const UNIT_COSTS = {
  water: {
    rural:  { basic: 75.05,  safe: 196.22 },
    urban:  { basic: 93.88,  safe: 256.97 },
  },
  sanitation: {
    rural:  { basic: 109.22, safe: 198.00 },
    urban:  { basic: 176.66, safe: 560.34 },
  },
};

// ── Population scenarios ──────────────────────────────────────────────
export const SCENARIOS = {
  A: { label: "Scenario A",  sub: "Minimum (24M)",        waterM: 12, sanM: 12 },
  B: { label: "Scenario B",  sub: "Intermediate (95M)",   waterM: 45, sanM: 50 },
  C: { label: "Scenario C",  sub: "Ambitious (120M)",     waterM: 60, sanM: 60 },
};

// ── Programmes ────────────────────────────────────────────────────────
// Each programme defines the service level for each quadrant
export const PROGRAMMES = {
  P1: {
    label:    "Basic Sanitation + Basic Water",
    short:    "All Basic",
    color:    "#0067A5",
    water:    { rural: "basic", urban: "basic" },
    sanitation: { rural: "basic", urban: "basic" },
  },
  P2: {
    label:    "Safe Urban Sanitation + Basic Water",
    short:    "Safe Urban San",
    color:    "#1A5E20",
    water:    { rural: "basic", urban: "basic" },
    sanitation: { rural: "basic", urban: "safe" },
  },
  P3: {
    label:    "Safe Sanitation + Basic Water",
    short:    "Safe San Everywhere",
    color:    "#6A1B9A",
    water:    { rural: "basic", urban: "basic" },
    sanitation: { rural: "safe", urban: "safe" },
  },
};

// ── Core cost calculation ─────────────────────────────────────────────
// ruralShare: 0-1 fraction of population that is rural
export function calcCost(waterM, sanM, ruralShare, programme) {
  const urbanShare = 1 - ruralShare;
  const uc = UNIT_COSTS;
  const p  = programme;

  const waterRural  = waterM * 1e6 * ruralShare  * uc.water.rural[p.water.rural]        / 1e9;
  const waterUrban  = waterM * 1e6 * urbanShare  * uc.water.urban[p.water.urban]        / 1e9;
  const sanRural    = sanM   * 1e6 * ruralShare  * uc.sanitation.rural[p.sanitation.rural]   / 1e9;
  const sanUrban    = sanM   * 1e6 * urbanShare  * uc.sanitation.urban[p.sanitation.urban]   / 1e9;

  return {
    waterRural, waterUrban, sanRural, sanUrban,
    total: waterRural + waterUrban + sanRural + sanUrban,
  };
}

// ── Baseline & interventions ──────────────────────────────────────────
export const BASELINE = {
  annualPublicCapex: 1.8709,   // $B
  annualPrivateCapex: 0.1,     // $B  (added in v1)
  horizonYears: 5,
};

// Returns the 5-year total baseline (public + private)
export function baseline5yr() {
  return (BASELINE.annualPublicCapex + BASELINE.annualPrivateCapex) * BASELINE.horizonYears;
}

// Interventions use user-editable parameters
// Default params match the Excel model exactly
export const INT_DEFAULTS = {
  int1: { base: BASELINE.annualPublicCapex, rate: 10, years: 5 },   // public spending growth
  int2: { base: BASELINE.annualPublicCapex, rate: 20, years: 1 },   // PIM/PFM flat saving
  int3: { base: 0.1, rate: 50, years: 5 },                          // PCM
};

export function calcInt1(params) {
  // Compounding annuity: -FV(rate, years, base, 0, 1)
  const r = params.rate / 100;
  const n = params.years;
  const b = params.base;
  // FV of annuity-due = b * ((1+r)^n - 1) / r * (1+r)
  return b * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}

export function calcInt2(params) {
  // Flat saving on baseline total
  return params.base * (params.rate / 100) * params.years;
}

export function calcInt3(params) {
  // Geometric series: base * ((1+r)^n - 1) / r
  const r = params.rate / 100;
  const n = params.years;
  return params.base * ((Math.pow(1 + r, n) - 1) / r);
}

export function calcInterventions(int1p, int2p, int3p) {
  const statusQuo = baseline5yr();
  const int1 = calcInt1(int1p);
  const int2 = calcInt2(int2p);
  const int3 = calcInt3(int3p);
  const total = statusQuo + int1 + int2 + int3;
  return { statusQuo, int1, int2, int3, total };
}

// ── Full matrix calculation ────────────────────────────────────────────
// Returns all costs, gaps, remaining gaps, ODA for all combinations
export function calcMatrix(ruralShare, intParams) {
  const financing = calcInterventions(
    intParams.int1, intParams.int2, intParams.int3
  );
  const base5yr = baseline5yr();

  const matrix = {};
  Object.entries(SCENARIOS).forEach(([sk, scen]) => {
    matrix[sk] = {};
    Object.entries(PROGRAMMES).forEach(([pk, prog]) => {
      const cost = calcCost(scen.waterM, scen.sanM, ruralShare, prog);
      const gap  = cost.total - base5yr;
      const rem  = cost.total - financing.total;
      const oda  = Math.max(0, rem);
      matrix[sk][pk] = { cost: cost.total, breakdown: cost, gap, rem, oda };
    });
  });

  return { matrix, financing, base5yr };
}
