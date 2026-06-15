// CompareChart.js
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ReferenceLine, ResponsiveContainer
} from 'recharts';
import { calcCost, SCENARIOS, PROGRAMMES } from './engine';

const PROG_COLORS = { P1: '#0067A5', P2: '#1A5E20', P3: '#6A1B9A' };

export default function CompareChart({ ruralShare, financing }) {
  const data = Object.entries(SCENARIOS).map(([sk, sc]) => {
    const row = { scenario: sc.label.replace('Scenario ', 'Scen ') + '\n' + sc.sub };
    Object.entries(PROGRAMMES).forEach(([pk, prog]) => {
      const c = calcCost(sc.waterM, sc.sanM, ruralShare, prog);
      row[pk] = parseFloat(c.total.toFixed(2));
    });
    return row;
  });

  return (
    <div>
      <div style={{ fontSize: 11, color: '#5A6A7A', marginBottom: 8, fontStyle: 'italic' }}>
        Required investment by scenario and programme — {Math.round((1 - ruralShare) * 100)}% urban / {Math.round(ruralShare * 100)}% rural split
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 16 }}
          barGap={3} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#E8EFF5" vertical={false} />
          <XAxis dataKey="scenario" tick={{ fontSize: 9, fill: '#5A6A7A' }}
            tickLine={false} axisLine={{ stroke: '#C8D8E8' }} />
          <YAxis tickFormatter={v => '$' + v.toFixed(0) + 'B'}
            tick={{ fontSize: 10, fill: '#5A6A7A' }}
            tickLine={false} axisLine={false} />
          <Tooltip formatter={(v, k) => ['$' + v.toFixed(2) + 'B', PROGRAMMES[k]?.label || k]}
            contentStyle={{ fontSize: 11, border: '1px solid #C8D8E8', borderRadius: 4 }} />
          <Legend formatter={k => PROGRAMMES[k]?.short || k}
            wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
          <ReferenceLine y={financing.total} stroke="#002244" strokeDasharray="5 3"
            strokeWidth={1.5}
            label={{ value: 'Total Mobilised', position: 'insideTopRight',
              fontSize: 9, fill: '#002244', fontWeight: 600 }} />
          {Object.keys(PROGRAMMES).map(pk => (
            <Bar key={pk} dataKey={pk} fill={PROG_COLORS[pk]} radius={[3, 3, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
