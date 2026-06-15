import React, { useState, useMemo } from 'react';
import {
  calcMatrix, calcInterventions, calcCost,
  SCENARIOS, PROGRAMMES, INT_DEFAULTS, baseline5yr
} from './engine';
import WaterfallChart from './WaterfallChart';
import SensitivityChart from './SensitivityChart';
import BreakdownChart from './BreakdownChart';
import CompareChart from './CompareChart';

// ── Palette ───────────────────────────────────────────────────────────
const NAV = '#002244';
const BLU = '#0067A5';
const GRY = '#F0F4F8';
const MGR = '#C8D8E8';
const TXT = '#1A1A1A';
const NTE = '#5A6A7A';
const GLD = '#F8F4E0';
const WHT = '#FFFFFF';
const POS = '#7B0000';
const NEG = '#1A4D2E';

// ── Shared styles ─────────────────────────────────────────────────────
const card = {
  background: WHT, borderRadius: 8, border: `1px solid ${MGR}`,
  padding: '18px 20px', marginBottom: 18,
  boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
};
const sectionTitle = {
  fontSize: 12, fontWeight: 700, color: NAV, letterSpacing: '0.04em',
  textTransform: 'uppercase', marginBottom: 14,
  paddingBottom: 6, borderBottom: `2px solid ${BLU}`,
};
const chip = (active, color = BLU) => ({
  display: 'inline-block', padding: '5px 14px',
  borderRadius: 20, fontSize: 12, fontWeight: active ? 700 : 400,
  cursor: 'pointer', border: `1.5px solid ${active ? color : MGR}`,
  background: active ? color : WHT,
  color: active ? WHT : TXT, marginRight: 6, marginBottom: 6,
  transition: 'all 0.15s',
});
const tabBtn = (active) => ({
  padding: '8px 18px', fontSize: 12, fontWeight: active ? 700 : 400,
  borderBottom: active ? `3px solid ${BLU}` : '3px solid transparent',
  color: active ? BLU : NTE, cursor: 'pointer',
  background: 'none', border: 'none',
  borderBottom: active ? `3px solid ${BLU}` : `3px solid transparent`,
  marginBottom: -1,
});

const fb = n => '$' + n.toFixed(2) + 'B';
const f1 = n => '$' + n.toFixed(1) + 'B';
const fp = n => (n < 0 ? '−' : '+') + Math.abs(n * 100).toFixed(1) + '%';

function SliderInput({ label, min, max, step, value, onChange, fmt, color = BLU }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 11, color: NTE }}>{label}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color }}>{fmt ? fmt(value) : value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: color }} />
    </div>
  );
}

function StatCard({ label, value, sub, color = NAV, bg = GRY }) {
  return (
    <div style={{
      background: bg, border: `1px solid ${MGR}`, borderRadius: 8,
      padding: '12px 16px', flex: 1, minWidth: 130
    }}>
      <div style={{ fontSize: 10, color: NTE, marginBottom: 4, fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color, lineHeight: 1.1 }}>{value}</div>
      {sub && <div style={{ fontSize: 9, color: NTE, marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

// ── Full results table ────────────────────────────────────────────────
function FullTable({ title, note, color, extractor, fmtVal, colorVal }) {
  const SPLITS = [
    { label: '80% Rural / 20% Urban', share: 0.8 },
    { label: '50% Rural / 50% Urban', share: 0.5 },
  ];
  const progKeys = Object.keys(PROGRAMMES);
  const scenKeys = Object.keys(SCENARIOS);

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontWeight: 700, fontSize: 13, color, borderBottom: `3px solid ${color}`, paddingBottom: 4, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 10, color: NTE, fontStyle: 'italic', marginBottom: 8 }}>{note}</div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 640 }}>
          <thead>
            <tr>
              <th rowSpan={2} style={{
                background: NAV, color: WHT, fontWeight: 700, fontSize: 11,
                textAlign: 'left', padding: '7px 10px', border: `1px solid ${NAV}`
              }}>Programme</th>
              {SPLITS.map(sp => (
                <th key={sp.label} colSpan={3} style={{
                  background: NAV, color: '#A8C8E0', fontWeight: 400, fontSize: 9,
                  textAlign: 'center', padding: '5px 6px', border: `1px solid ${NAV}`
                }}>{sp.label}</th>
              ))}
            </tr>
            <tr>
              {SPLITS.map(sp => scenKeys.map(sk => (
                <th key={sp.label + sk} style={{
                  background: BLU, color: WHT, fontWeight: 700, fontSize: 10,
                  textAlign: 'center', padding: '5px 6px', border: `1px solid ${NAV}`
                }}>
                  <div>{SCENARIOS[sk].label}</div>
                  <div style={{ fontSize: 8, fontWeight: 400, color: '#CCE0F0' }}>{SCENARIOS[sk].sub}</div>
                </th>
              )))}
            </tr>
          </thead>
          <tbody>
            {progKeys.map((pk, i) => {
              const bg = i % 2 === 1 ? GRY : WHT;
              return (
                <tr key={pk}>
                  <td style={{
                    background: bg, color: NAV, fontWeight: 600, fontSize: 11,
                    padding: '6px 10px', border: `1px solid ${MGR}`
                  }}>
                    <span style={{
                      display: 'inline-block', width: 8, height: 8,
                      borderRadius: 2, background: PROGRAMMES[pk].color,
                      marginRight: 6, verticalAlign: 'middle'
                    }} />
                    {PROGRAMMES[pk].label}
                  </td>
                  {SPLITS.map(sp => scenKeys.map(sk => {
                    const sc = SCENARIOS[sk];
                    const pr = PROGRAMMES[pk];
                    const cost = calcCost(sc.waterM, sc.sanM, sp.share, pr);
                    const v = extractor(cost);
                    const col = colorVal ? colorVal(v) : TXT;
                    return (
                      <td key={sp.label + sk} style={{
                        background: bg, color: col, fontWeight: col !== TXT ? 600 : 400,
                        fontSize: 11, padding: '6px 8px',
                        border: `1px solid ${MGR}`, textAlign: 'right'
                      }}>
                        {fmtVal(v)}
                      </td>
                    );
                  }))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────
export default function App() {
  // Controls
  const [scenario, setScenario]   = useState('B');
  const [programme, setProgramme] = useState('P2');
  const [urbanPct, setUrbanPct]   = useState(50);
  const [activeTab, setActiveTab] = useState('overview');
  const [int1Rate, setInt1Rate]   = useState(10);
  const [int2Rate, setInt2Rate]   = useState(20);
  const [int3Base, setInt3Base]   = useState(0.1);
  const [int3Rate, setInt3Rate]   = useState(50);

  const ruralShare = (100 - urbanPct) / 100;

  const intParams = useMemo(() => ({
    int1: { ...INT_DEFAULTS.int1, rate: int1Rate },
    int2: { ...INT_DEFAULTS.int2, rate: int2Rate },
    int3: { ...INT_DEFAULTS.int3, base: int3Base, rate: int3Rate },
  }), [int1Rate, int2Rate, int3Base, int3Rate]);

  const financing = useMemo(() =>
    calcInterventions(intParams.int1, intParams.int2, intParams.int3),
    [intParams]
  );

  const base5yr = baseline5yr();

  const selectedCost = useMemo(() => {
    const sc = SCENARIOS[scenario];
    const pr = PROGRAMMES[programme];
    return calcCost(sc.waterM, sc.sanM, ruralShare, pr).total;
  }, [scenario, programme, ruralShare]);

  const gap    = selectedCost - base5yr;
  const rem    = selectedCost - financing.total;
  const oda    = Math.max(0, rem);
  const covered = rem <= 0;

  const TABS = [
    { id: 'overview',     label: 'Overview' },
    { id: 'tables',       label: 'Full Tables' },
    { id: 'sensitivity',  label: 'Sensitivity' },
    { id: 'interventions',label: 'Interventions' },
  ];

  return (
    <div style={{ fontFamily: "'Calibri', Arial, sans-serif", background: '#F5F7FA', minHeight: '100vh' }}>

      {/* ── Top bar ── */}
      <div style={{ background: NAV, color: WHT, padding: '0 28px', display: 'flex', alignItems: 'center', height: 52, position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 30, height: 30, borderRadius: '50%', border: '2px solid #A8C8E0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: '#A8C8E0'
          }}>W</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.02em' }}>
              WASH Sector Financing Simulation
            </div>
            <div style={{ fontSize: 10, color: '#A8C8E0', lineHeight: 1 }}>
              Africa Eastern &amp; Southern Region · 2025–2030
            </div>
          </div>
        </div>
        <div style={{ marginLeft: 'auto', fontSize: 10, color: '#A8C8E0' }}>
          World Bank Water Practice · Internal Tool
        </div>
      </div>

      {/* ── Two-column layout ── */}
      <div style={{ display: 'flex', gap: 0, maxWidth: 1280, margin: '0 auto' }}>

        {/* ── LEFT PANEL: Controls ── */}
        <div style={{
          width: 280, minWidth: 280, padding: '20px 18px',
          background: WHT, borderRight: `1px solid ${MGR}`,
          minHeight: 'calc(100vh - 52px)', position: 'sticky',
          top: 52, height: 'calc(100vh - 52px)', overflowY: 'auto'
        }}>

          {/* Scenario */}
          <div style={sectionTitle}>Population Target</div>
          {Object.entries(SCENARIOS).map(([sk, sc]) => (
            <div key={sk}
              onClick={() => setScenario(sk)}
              style={{
                ...card,
                padding: '10px 14px', marginBottom: 8,
                cursor: 'pointer',
                border: scenario === sk ? `2px solid ${BLU}` : `1px solid ${MGR}`,
                background: scenario === sk ? '#EBF3FB' : WHT
              }}>
              <div style={{ fontWeight: 700, fontSize: 12, color: scenario === sk ? BLU : TXT }}>
                {sc.label}
              </div>
              <div style={{ fontSize: 10, color: NTE }}>{sc.sub}</div>
              <div style={{ fontSize: 10, color: NTE, marginTop: 2 }}>
                {sc.waterM}M water · {sc.sanM}M sanitation
              </div>
            </div>
          ))}

          <div style={{ height: 1, background: MGR, margin: '16px 0' }} />

          {/* Programme */}
          <div style={sectionTitle}>Investment Programme</div>
          {Object.entries(PROGRAMMES).map(([pk, pr]) => (
            <div key={pk}
              onClick={() => setProgramme(pk)}
              style={{
                ...card,
                padding: '10px 14px', marginBottom: 8,
                cursor: 'pointer',
                border: programme === pk ? `2px solid ${pr.color}` : `1px solid ${MGR}`,
                background: programme === pk ? `${pr.color}18` : WHT
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: pr.color, flexShrink: 0 }} />
                <div style={{ fontWeight: 700, fontSize: 11, color: programme === pk ? pr.color : TXT }}>
                  {pr.label}
                </div>
              </div>
            </div>
          ))}

          <div style={{ height: 1, background: MGR, margin: '16px 0' }} />

          {/* Urban-rural split */}
          <div style={sectionTitle}>Urban-Rural Split</div>
          <SliderInput
            label="Urban share of population"
            min={0} max={100} step={5}
            value={urbanPct}
            onChange={setUrbanPct}
            fmt={v => `${v}% urban · ${100 - v}% rural`}
            color={BLU}
          />
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            {[[20, '80/20'], [50, '50/50'], [30, '70/30']].map(([u, lbl]) => (
              <button key={u} onClick={() => setUrbanPct(u)} style={{
                fontSize: 10, padding: '3px 8px', borderRadius: 12,
                border: `1px solid ${urbanPct === u ? BLU : MGR}`,
                background: urbanPct === u ? BLU : WHT,
                color: urbanPct === u ? WHT : NTE, cursor: 'pointer'
              }}>{lbl}</button>
            ))}
          </div>

          {/* Result summary */}
          <div style={{ height: 1, background: MGR, margin: '16px 0' }} />
          <div style={sectionTitle}>Quick Result</div>
          <div style={{
            background: covered ? '#E8F5E9' : '#FFEBEE',
            border: `1px solid ${covered ? '#A5D6A7' : '#FFCDD2'}`,
            borderRadius: 8, padding: '12px 14px'
          }}>
            <div style={{ fontSize: 10, color: NTE, marginBottom: 4 }}>
              {SCENARIOS[scenario].label} · {PROGRAMMES[programme].short}
            </div>
            <div style={{ fontSize: 11, color: NTE, marginBottom: 2 }}>
              Required: <strong style={{ color: TXT }}>{f1(selectedCost)}</strong>
            </div>
            <div style={{ fontSize: 11, color: NTE, marginBottom: 2 }}>
              Gap vs. baseline: <strong style={{ color: gap < 0 ? NEG : POS }}>{f1(gap)}</strong>
            </div>
            <div style={{ fontSize: 11, color: NTE }}>
              After interventions: <strong style={{ color: covered ? NEG : POS }}>
                {covered ? `Surplus ${f1(Math.abs(rem))}` : `ODA ${f1(oda)}`}
              </strong>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANEL: Content ── */}
        <div style={{ flex: 1, padding: '20px 24px', overflowX: 'hidden' }}>

          {/* Tab bar */}
          <div style={{ borderBottom: `1px solid ${MGR}`, marginBottom: 20, display: 'flex' }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)} style={tabBtn(activeTab === t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && (
            <div>
              {/* Headline stat row */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
                <StatCard label="REQUIRED INVESTMENT" value={f1(selectedCost)}
                  sub={`${SCENARIOS[scenario].label} · ${PROGRAMMES[programme].short} · ${urbanPct}% urban`}
                  color={BLU} bg={GRY} />
                <StatCard label="5-YEAR BASELINE (PUBLIC + PRIVATE)"
                  value={f1(base5yr)} sub="$1.97B/yr × 5 years" color={NAV} bg={GRY} />
                <StatCard label="FINANCING GAP VS. BASELINE"
                  value={f1(gap)}
                  sub={gap < 0 ? 'Surplus — baseline covers this programme' : 'Additional financing needed'}
                  color={gap < 0 ? NEG : POS}
                  bg={gap < 0 ? '#E8F5E9' : '#FFEBEE'} />
                <StatCard label="TOTAL MOBILISED (3 INTERVENTIONS)"
                  value={f1(financing.total)} sub="Baseline + Int 1 + Int 2 + Int 3"
                  color={NAV} bg={GLD} />
                <StatCard label={covered ? 'SURPLUS AFTER INTERVENTIONS' : 'ODA STILL NEEDED'}
                  value={f1(Math.abs(rem))}
                  sub={covered ? 'No ODA required' : 'After all three interventions'}
                  color={covered ? NEG : POS}
                  bg={covered ? '#E8F5E9' : '#FFEBEE'} />
              </div>

              {/* Waterfall + Breakdown side by side */}
              <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                <div style={{ ...card, flex: 2, minWidth: 340 }}>
                  <div style={sectionTitle}>Financing Build-Up</div>
                  <WaterfallChart
                    financing={financing}
                    selectedCost={selectedCost}
                    programmeName={PROGRAMMES[programme].short}
                  />
                </div>
                <div style={{ ...card, flex: 1, minWidth: 240 }}>
                  <div style={sectionTitle}>Cost Breakdown</div>
                  <BreakdownChart scenario={scenario} programme={programme} ruralShare={ruralShare} />
                </div>
              </div>

              {/* Compare chart */}
              <div style={card}>
                <div style={sectionTitle}>Cross-Scenario Comparison</div>
                <CompareChart ruralShare={ruralShare} financing={financing} />
              </div>

              {/* Baseline table */}
              <div style={card}>
                <div style={sectionTitle}>AFE Spending Baseline (Table 1)</div>
                <div style={{ fontSize: 10, color: NTE, fontStyle: 'italic', marginBottom: 10 }}>
                  Current public and private CAPEX — basis for all gap calculations
                </div>
                <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                  <thead>
                    <tr>
                      {['Item', 'Value (USD billions)', 'Notes'].map((h, i) => (
                        <th key={h} style={{
                          background: BLU, color: WHT, fontSize: 11, fontWeight: 700,
                          padding: '7px 10px', border: `1px solid ${NAV}`,
                          textAlign: i === 0 ? 'left' : 'center'
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['GDP, AFE (2024)', '$1,220.5', 'World Bank WDI', false],
                      ['Total government expenditure', '$288.5', 'National accounts', false],
                      ['Total WSS expenditure', '$2.6', 'Lower-bound; PER studies', false],
                      ['  Capital Expenditure — CAPEX (Public)', '$1.87', 'Basis for all gap calculations ★', true],
                      ['  CAPEX as % of GDP', '0.15%', '', false],
                      ['  CAPEX as % of government expenditure', '0.65%', '', false],
                      ['  Private CAPEX (annual estimate)', '$0.10', 'Added to public for baseline', false],
                      ['Annual Public + Private CAPEX', '$1.97', 'Used for 5-year baseline', true],
                      ['5-Year Baseline CAPEX ★', f1(base5yr), '= $1.97B × 5 years', true],
                    ].map(([lbl, val, nt, bold], i) => (
                      <tr key={i}>
                        <td style={{ background: i % 2 ? GRY : WHT, fontSize: 11, fontWeight: bold ? 700 : 400, color: bold ? NAV : TXT, padding: '6px 10px', border: `1px solid ${MGR}` }}>{lbl}</td>
                        <td style={{ background: bold ? GLD : i % 2 ? GRY : WHT, fontSize: 11, fontWeight: bold ? 700 : 400, color: bold ? NAV : TXT, padding: '6px 8px', border: `1px solid ${MGR}`, textAlign: 'right' }}>{val}</td>
                        <td style={{ background: i % 2 ? GRY : WHT, fontSize: 10, color: NTE, padding: '6px 8px', border: `1px solid ${MGR}` }}>{nt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── FULL TABLES TAB ── */}
          {activeTab === 'tables' && (
            <div>
              <FullTable
                title="Table 2.  Required Investment (USD billions)"
                note="CAPEX only. Unit costs: rural basic water $75/person; urban safe water $257/person; rural basic sanitation $109/person; urban safe sanitation $560/person."
                color={NAV}
                extractor={cost => cost.total}
                fmtVal={v => '$' + v.toFixed(2) + 'B'}
                colorVal={null}
              />
              <FullTable
                title={`Table 3.  Financing Gap (USD billions)  vs. 5-Year Baseline (${f1(base5yr)})`}
                note="Negative = surplus (baseline covers cost). Positive = additional financing needed."
                color={BLU}
                extractor={cost => cost.total - base5yr}
                fmtVal={v => (v < 0 ? '−' : '+') + '$' + Math.abs(v).toFixed(2) + 'B'}
                colorVal={v => v < -0.01 ? NEG : v > 0.01 ? POS : TXT}
              />
              <FullTable
                title={`Table 6.  Remaining Gap After 3 Interventions (${f1(financing.total)} total mobilised)`}
                note="Negative = fully covered. Positive = ODA still required."
                color='#5E1B00'
                extractor={cost => cost.total - financing.total}
                fmtVal={v => (v < 0 ? '−' : '+') + '$' + Math.abs(v).toFixed(2) + 'B'}
                colorVal={v => v < -0.01 ? NEG : v > 0.01 ? POS : TXT}
              />
              <FullTable
                title="Table 7.  ODA Requirement (USD billions)"
                note="MAX(0, Required − Total Mobilised). Zero = three interventions fully cover the cost."
                color='#E65100'
                extractor={cost => Math.max(0, cost.total - financing.total)}
                fmtVal={v => v < 0.01 ? '—' : '$' + v.toFixed(2) + 'B'}
                colorVal={v => v > 0.01 ? POS : NEG}
              />
            </div>
          )}

          {/* ── SENSITIVITY TAB ── */}
          {activeTab === 'sensitivity' && (
            <div>
              <div style={card}>
                <div style={sectionTitle}>Cost Sensitivity to Urban Share</div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, color: TXT, marginBottom: 8 }}>
                    Select population scenario:
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {Object.entries(SCENARIOS).map(([sk, sc]) => (
                      <span key={sk} onClick={() => setScenario(sk)}
                        style={chip(scenario === sk)}>
                        {sc.label} — {sc.sub}
                      </span>
                    ))}
                  </div>
                </div>
                <SensitivityChart scenario={scenario} financing={financing} />
                <div style={{ fontSize: 10, color: NTE, marginTop: 12, fontStyle: 'italic' }}>
                  The dashed navy line shows total resources mobilised by the three interventions.
                  Where a programme line crosses above it, ODA is required.
                  The steeper the slope, the more sensitive that programme is to the urban assumption.
                </div>
              </div>

              <div style={card}>
                <div style={sectionTitle}>What Does the Urban Share Mean?</div>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {[
                    ['20% urban (80/20)', 0.2, 'Rural-heavy: lower per-person cost, reflects historical investment pattern'],
                    ['50% urban (50/50)', 0.5, 'Balanced: reference case used in policy brief tables'],
                    ['Current setting', urbanPct / 100, `${urbanPct}% urban — your current slider value`],
                  ].map(([lbl, u, desc]) => {
                    const r = 1 - u;
                    const sc = SCENARIOS[scenario];
                    const pr = PROGRAMMES[programme];
                    const c = calcCost(sc.waterM, sc.sanM, r, pr);
                    return (
                      <div key={lbl} style={{
                        flex: 1, minWidth: 180,
                        background: GRY, border: `1px solid ${MGR}`,
                        borderRadius: 8, padding: '12px 14px'
                      }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: NAV, marginBottom: 4 }}>{lbl}</div>
                        <div style={{ fontSize: 18, fontWeight: 700, color: BLU }}>{f1(c.total)}</div>
                        <div style={{ fontSize: 9, color: NTE, marginTop: 4 }}>{desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── INTERVENTIONS TAB ── */}
          {activeTab === 'interventions' && (
            <div>
              <div style={card}>
                <div style={sectionTitle}>Intervention Parameters (editable)</div>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: BLU, marginBottom: 8 }}>
                      Intervention 1 — Public Spending Growth
                    </div>
                    <SliderInput
                      label="Annual growth rate"
                      min={0} max={30} step={1}
                      value={int1Rate}
                      onChange={setInt1Rate}
                      fmt={v => `${v}% / year`}
                      color={BLU}
                    />
                    <div style={{ fontSize: 10, color: NTE }}>
                      5-Year Total: <strong style={{ color: BLU }}>
                        {f1(calcInterventions(
                          { ...INT_DEFAULTS.int1, rate: int1Rate },
                          { ...INT_DEFAULTS.int2, rate: int2Rate },
                          { ...INT_DEFAULTS.int3, base: int3Base, rate: int3Rate }
                        ).int1)}
                      </strong>
                    </div>
                    <div style={{ fontSize: 9, color: NTE, marginTop: 3 }}>
                      Formula: FV of annuity · base $1.87B/yr · {intParams.int1.years} years
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#2E7D32', marginBottom: 8 }}>
                      Intervention 2 — PIM/PFM Cost Saving
                    </div>
                    <SliderInput
                      label="Flat cost reduction on 5-yr total"
                      min={0} max={40} step={1}
                      value={int2Rate}
                      onChange={setInt2Rate}
                      fmt={v => `${v}%`}
                      color="#2E7D32"
                    />
                    <div style={{ fontSize: 10, color: NTE }}>
                      5-Year Saving: <strong style={{ color: '#2E7D32' }}>
                        {f1(calcInterventions(
                          { ...INT_DEFAULTS.int1, rate: int1Rate },
                          { ...INT_DEFAULTS.int2, rate: int2Rate },
                          { ...INT_DEFAULTS.int3, base: int3Base, rate: int3Rate }
                        ).int2)}
                      </strong>
                    </div>
                    <div style={{ fontSize: 9, color: NTE, marginTop: 3 }}>
                      Reduces total investment needed · not new money
                    </div>
                  </div>

                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#E65100', marginBottom: 8 }}>
                      Intervention 3 — Private Capital Mobilisation
                    </div>
                    <SliderInput
                      label="Starting base amount"
                      min={0.05} max={1.0} step={0.05}
                      value={int3Base}
                      onChange={setInt3Base}
                      fmt={v => `$${v.toFixed(2)}B in Year 1`}
                      color="#E65100"
                    />
                    <SliderInput
                      label="Annual growth rate"
                      min={0} max={100} step={5}
                      value={int3Rate}
                      onChange={setInt3Rate}
                      fmt={v => `${v}%/year`}
                      color="#E65100"
                    />
                    <div style={{ fontSize: 10, color: NTE }}>
                      5-Year Total: <strong style={{ color: '#E65100' }}>
                        {f1(calcInterventions(
                          { ...INT_DEFAULTS.int1, rate: int1Rate },
                          { ...INT_DEFAULTS.int2, rate: int2Rate },
                          { ...INT_DEFAULTS.int3, base: int3Base, rate: int3Rate }
                        ).int3)}
                      </strong>
                    </div>
                    <div style={{ fontSize: 9, color: NTE, marginTop: 3 }}>
                      Geometric series · ODA fills residual gap separately
                    </div>
                  </div>
                </div>
              </div>

              <div style={card}>
                <div style={sectionTitle}>Cumulative Financing Breakdown (Table 5)</div>
                <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: 520 }}>
                  <thead>
                    <tr>
                      {['Source', '5-Year Amount ($B)', 'Running Total ($B)'].map((h, i) => (
                        <th key={h} style={{
                          background: BLU, color: WHT, fontSize: 11, fontWeight: 700,
                          padding: '7px 10px', border: `1px solid ${NAV}`,
                          textAlign: i === 0 ? 'left' : 'right'
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['Public CAPEX — status quo (5 yrs)', base5yr - 0.1 * 5, base5yr - 0.1 * 5, false],
                      ['Private CAPEX — status quo (5 yrs)', 0.5, base5yr - 0.1 * 5 + 0.5, false],
                      ['  Subtotal: Status Quo', base5yr, base5yr, true],
                      ['+ Intervention 1: Public Spending', financing.int1, base5yr + financing.int1, false],
                      ['+ Intervention 2: PIM/PFM Savings', financing.int2, base5yr + financing.int1 + financing.int2, false],
                      ['+ Intervention 3: PCM', financing.int3, financing.total, false],
                    ].map(([lbl, amt, run, bold], i) => (
                      <tr key={i}>
                        <td style={{ background: bold ? GLD : i % 2 ? GRY : WHT, fontSize: 11, fontWeight: bold ? 700 : 400, color: bold ? NAV : TXT, padding: '6px 10px', border: `1px solid ${MGR}` }}>{lbl}</td>
                        <td style={{ background: bold ? GLD : i % 2 ? GRY : WHT, fontSize: 11, fontWeight: bold ? 700 : 400, color: bold ? NAV : TXT, padding: '6px 8px', border: `1px solid ${MGR}`, textAlign: 'right' }}>{f1(amt)}</td>
                        <td style={{ background: bold ? GLD : i % 2 ? GRY : WHT, fontSize: 11, fontWeight: bold ? 700 : 400, color: bold ? NAV : TXT, padding: '6px 8px', border: `1px solid ${MGR}`, textAlign: 'right' }}>{f1(run)}</td>
                      </tr>
                    ))}
                    <tr>
                      <td style={{ background: NAV, color: WHT, fontWeight: 700, fontSize: 12, padding: '8px 10px', border: `1px solid ${NAV}` }}>Total Resources Mobilised (excl. ODA)</td>
                      <td style={{ background: NAV, color: '#FFE090', fontWeight: 700, fontSize: 14, padding: '8px 10px', border: `1px solid ${NAV}`, textAlign: 'right' }}>{f1(financing.total)}</td>
                      <td style={{ background: NAV, color: '#FFE090', fontWeight: 700, fontSize: 14, padding: '8px 10px', border: `1px solid ${NAV}`, textAlign: 'right' }}>{f1(financing.total)}</td>
                    </tr>
                  </tbody>
                </table>
                <div style={{ fontSize: 10, color: NTE, marginTop: 8, fontStyle: 'italic' }}>
                  ODA fills any residual gap above — adjust the sliders to see how interventions change the total.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
