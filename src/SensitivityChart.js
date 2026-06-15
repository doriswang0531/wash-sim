// SensitivityChart.js
import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer, ReferenceDot
} from 'recharts';
import { calcCost, SCENARIOS, PROGRAMMES } from './engine';

const PROG_COLORS = {
  P1: '#0067A5',
  P2: '#1A5E20',
  P3: '#6A1B9A',
};

export default function SensitivityChart({ scenario, financing }) {
  const points = useMemo(() => {
    const steps = [];
    for (let pct = 0; pct <= 100; pct += 5) {
      const share = pct / 100;
      const row = { urban: pct };
      Object.entries(PROGRAMMES).forEach(([pk, prog]) => {
        const sc = SCENARIOS[scenario];
        const c = calcCost(sc.waterM, sc.sanM, 1 - share, prog);
        row[pk] = parseFloat(c.total.toFixed(3));
      });
      steps.push(row);
    }
    return steps;
  }, [scenario]);

  const maxY = Math.max(...points.flatMap(p =>
    Object.keys(PROGRAMMES).map(pk => p[pk])
  )) * 1.1;

  return (
    <div>
      <div style={{ fontSize: 11, color: '#5A6A7A', marginBottom: 8, fontStyle: 'italic' }}>
        How total cost changes as urban share increases — {SCENARIOS[scenario].label} ({SCENARIOS[scenario].sub})
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={points} margin={{ top: 8, right: 16, left: 8, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8EFF5" />
          <XAxis dataKey="urban"
            label={{ value: 'Urban share of population (%)', position: 'insideBottom',
              offset: -10, fontSize: 10, fill: '#5A6A7A' }}
            tick={{ fontSize: 10, fill: '#5A6A7A' }} tickLine={false}
            axisLine={{ stroke: '#C8D8E8' }} />
          <YAxis tickFormatter={v => '$' + v.toFixed(0) + 'B'}
            tick={{ fontSize: 10, fill: '#5A6A7A' }}
            tickLine={false} axisLine={false} domain={[0, maxY]} />
          <Tooltip
            formatter={(v, name) => ['$' + v.toFixed(2) + 'B', PROGRAMMES[name]?.label || name]}
            labelFormatter={v => `Urban share: ${v}%`}
            contentStyle={{ fontSize: 11, border: '1px solid #C8D8E8', borderRadius: 4 }} />
          <Legend formatter={k => PROGRAMMES[k]?.short || k}
            wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
          <ReferenceLine y={financing.total} stroke="#002244" strokeDasharray="5 3"
            strokeWidth={1.5}
            label={{ value: 'Total Mobilised', position: 'insideTopRight',
              fontSize: 9, fill: '#002244', fontWeight: 600 }} />
          {/* reference lines at 20% and 50% urban */}
          <ReferenceLine x={20} stroke="#90A4AE" strokeDasharray="3 3" strokeWidth={1}
            label={{ value: '80/20', position: 'top', fontSize: 8, fill: '#90A4AE' }} />
          <ReferenceLine x={50} stroke="#90A4AE" strokeDasharray="3 3" strokeWidth={1}
            label={{ value: '50/50', position: 'top', fontSize: 8, fill: '#90A4AE' }} />
          {Object.keys(PROGRAMMES).map(pk => (
            <Line key={pk} type="monotone" dataKey={pk}
              stroke={PROG_COLORS[pk]} strokeWidth={2.5}
              dot={false} activeDot={{ r: 4 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
