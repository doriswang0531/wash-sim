// BreakdownChart.js
import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { calcCost, SCENARIOS, PROGRAMMES } from './engine';

const COLORS = ['#0067A5', '#1565C0', '#2E7D32', '#558B2F'];
const LABELS = ['Water Rural', 'Water Urban', 'San Rural', 'San Urban'];

export default function BreakdownChart({ scenario, programme, ruralShare }) {
  const sc = SCENARIOS[scenario];
  const pr = PROGRAMMES[programme];
  const bd = calcCost(sc.waterM, sc.sanM, ruralShare, pr);

  const data = [
    { name: 'Water — Rural', value: parseFloat(bd.waterRural.toFixed(3)) },
    { name: 'Water — Urban', value: parseFloat(bd.waterUrban.toFixed(3)) },
    { name: 'Sanitation — Rural', value: parseFloat(bd.sanRural.toFixed(3)) },
    { name: 'Sanitation — Urban', value: parseFloat(bd.sanUrban.toFixed(3)) },
  ].filter(d => d.value > 0);

  const fmt = v => '$' + v.toFixed(2) + 'B';
  const total = bd.total;

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (percent < 0.05) return null;
    const rad = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + rad * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + rad * Math.sin(-midAngle * Math.PI / 180);
    return (
      <text x={x} y={y} fill="white" textAnchor="middle"
        dominantBaseline="central" fontSize={11} fontWeight={600}>
        {(percent * 100).toFixed(0)}%
      </text>
    );
  };

  return (
    <div>
      <div style={{ fontSize: 11, color: '#5A6A7A', marginBottom: 4, fontStyle: 'italic' }}>
        Cost breakdown by component — total {fmt(total)}
      </div>
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%"
            innerRadius={55} outerRadius={95}
            labelLine={false} label={<CustomLabel />}
            dataKey="value">
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={v => [fmt(v), '']}
            contentStyle={{ fontSize: 11, border: '1px solid #C8D8E8', borderRadius: 4 }} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
