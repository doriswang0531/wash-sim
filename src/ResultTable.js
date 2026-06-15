// ResultTable.js
import React from 'react';
import { SCENARIOS, PROGRAMMES } from './engine';

const NAV = '#002244';
const BLU = '#0067A5';
const GRY = '#F0F4F8';
const MGR = '#C8D8E8';
const POS = '#7B0000';
const NEG = '#1A4D2E';
const NTE = '#5A6A7A';
const GLD = '#F8F4E0';

const f = (n, decimals = 1) =>
  (n === 0 ? '$0.0B' : (n < 0 ? '−' : '+') + '$' + Math.abs(n).toFixed(decimals) + 'B');
const fb = (n) => '$' + n.toFixed(1) + 'B';
const fp = (n) => (n < 0 ? '−' : '+') + Math.abs(n * 100).toFixed(1) + '%';

const headStyle = (bg = BLU) => ({
  background: bg, color: '#fff', fontWeight: 700, fontSize: 11,
  textAlign: 'center', padding: '7px 6px', border: `1px solid ${NAV}`,
  lineHeight: 1.3,
});
const cellStyle = (bg = '#fff', col = '#1A1A1A', right = false) => ({
  background: bg, color: col, fontSize: 11, padding: '6px 8px',
  border: `1px solid ${MGR}`, textAlign: right ? 'right' : 'left',
  fontWeight: col === NAV ? 700 : 400,
});
const subHead = (bg) => ({
  background: bg, color: '#fff', fontWeight: 700, fontSize: 10,
  padding: '4px 8px', border: `1px solid ${NAV}`, textAlign: 'left',
  letterSpacing: '0.03em',
});

export default function ResultTable({ matrix, financing, base5yr, mode }) {
  // mode: 'required' | 'gap' | 'remaining' | 'oda'
  const SPLITS = [
    { label: '80% Rural / 20% Urban', share: 0.8 },
    { label: '50% Rural / 50% Urban', share: 0.5 },
  ];

  const titleMap = {
    required:  { title: 'Required Investment', note: 'USD billions, CAPEX only', color: NAV },
    gap:       { title: 'Financing Gap vs. 5-Year Baseline', note: `Baseline = ${fb(base5yr)} · Negative = surplus · Positive = additional financing needed`, color: BLU },
    remaining: { title: 'Remaining Gap After 3 Interventions', note: `Total mobilised = ${fb(financing.total)} · Negative = covered · Positive = ODA needed`, color: '#5E1B00' },
    oda:       { title: 'ODA Requirement', note: 'MAX(0, Required − Total Mobilised) · Zero = interventions fully cover the cost', color: '#6A3500' },
  };
  const meta = titleMap[mode];

  const getValue = (sk, pk) => {
    const row = matrix[sk][pk];
    if (mode === 'required')  return row.cost;
    if (mode === 'gap')       return row.gap;
    if (mode === 'remaining') return row.rem;
    if (mode === 'oda')       return row.oda;
  };

  const valColor = (v) => {
    if (mode === 'required' || mode === 'oda') return '#1A1A1A';
    return v < -0.01 ? NEG : v > 0.01 ? POS : '#1A1A1A';
  };

  const formatVal = (v) => {
    if (mode === 'required') return fb(v);
    if (mode === 'oda')      return v === 0 ? '—' : fb(v);
    return f(v);
  };

  const progKeys = Object.keys(PROGRAMMES);
  const scenKeys = Object.keys(SCENARIOS);

  return (
    <div style={{ marginBottom: 24 }}>
      {/* Title */}
      <div style={{ borderBottom: `3px solid ${meta.color}`, marginBottom: 4 }}>
        <span style={{ fontWeight: 700, fontSize: 13, color: meta.color }}>
          {meta.title}
        </span>
      </div>
      <div style={{ fontSize: 10, color: NTE, marginBottom: 8, fontStyle: 'italic' }}>
        {meta.note}
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 680 }}>
          <thead>
            <tr>
              <th rowSpan={2} style={{ ...headStyle(NAV), textAlign: 'left', width: 200 }}>
                Programme
              </th>
              {SPLITS.map(sp => (
                <th key={sp.label} colSpan={3}
                  style={{ ...headStyle(NAV), fontSize: 10, fontWeight: 400, color: '#A8C8E0' }}>
                  {sp.label}
                </th>
              ))}
            </tr>
            <tr>
              {SPLITS.map(sp =>
                scenKeys.map(sk => (
                  <th key={sp.label + sk} style={headStyle()}>
                    <div style={{ fontSize: 10 }}>{SCENARIOS[sk].label}</div>
                    <div style={{ fontSize: 9, fontWeight: 400, color: '#CCE0F0' }}>
                      {SCENARIOS[sk].sub}
                    </div>
                  </th>
                ))
              )}
            </tr>
          </thead>
          <tbody>
            {progKeys.map((pk, i) => {
              const prog = PROGRAMMES[pk];
              const bg = i % 2 === 1 ? GRY : '#fff';
              return (
                <tr key={pk}>
                  <td style={{ ...cellStyle(bg), fontWeight: 600, color: NAV }}>
                    <span style={{
                      display: 'inline-block', width: 8, height: 8,
                      borderRadius: 2, background: prog.color,
                      marginRight: 6, verticalAlign: 'middle'
                    }} />
                    {prog.label}
                  </td>
                  {SPLITS.map(sp =>
                    scenKeys.map(sk => {
                      // Recalculate with split-specific share
                      const row = matrix[sk][pk];
                      // We need per-split values; compute inline
                      const v = (() => {
                        const { calcCost, baseline5yr: b5, SCENARIOS: S, PROGRAMMES: P } = require('./engine');
                        const cost = calcCost(S[sk].waterM, S[sk].sanM, sp.share, P[pk]);
                        if (mode === 'required')  return cost.total;
                        if (mode === 'gap')       return cost.total - base5yr;
                        if (mode === 'remaining') return cost.total - financing.total;
                        if (mode === 'oda')       return Math.max(0, cost.total - financing.total);
                      })();
                      return (
                        <td key={sp.label + sk}
                          style={{ ...cellStyle(bg, valColor(v), true) }}>
                          {formatVal(v)}
                        </td>
                      );
                    })
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
