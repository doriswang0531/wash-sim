// WaterfallChart.js
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Cell, ReferenceLine, ResponsiveContainer, LabelList
} from 'recharts';

const NAV = '#002244';
const BLU = '#0067A5';
const GRN = '#1A5E20';
const RED = '#C62828';
const AMB = '#E65100';
const GLD = '#F9A825';
const GRY = '#90A4AE';

const fmt = n => '$' + Math.abs(n).toFixed(1) + 'B';

export default function WaterfallChart({ financing, selectedCost, programmeName }) {
  const { statusQuo, int1, int2, int3, total } = financing;

  const items = [
    { name: 'Status Quo\n(Public + Private)', value: statusQuo, color: GRY,  base: 0 },
    { name: 'Int 1\nPublic Spending',         value: int1,      color: BLU,  base: statusQuo },
    { name: 'Int 2\nPIM/PFM',                 value: int2,      color: '#2E7D32', base: statusQuo + int1 },
    { name: 'Int 3\nPCM',                     value: int3,      color: AMB,  base: statusQuo + int1 + int2 },
    { name: 'Total\nMobilised',               value: total,     color: NAV,  base: 0, isTotal: true },
    { name: `Required\n(${programmeName})`,   value: selectedCost, color: RED, base: 0, isRequired: true },
  ];

  const data = items.map(d => ({
    name: d.name,
    base: d.isTotal || d.isRequired ? 0 : d.base,
    value: d.value,
    isTotal: d.isTotal || false,
    isRequired: d.isRequired || false,
    color: d.color,
    tooltip: fmt(d.value),
  }));

  const maxVal = Math.max(total, selectedCost) * 1.15;

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div style={{
        background: '#fff', border: '1px solid #C8D8E8',
        borderRadius: 4, padding: '8px 12px',
        fontSize: 12, color: '#1A1A1A',
        boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
      }}>
        <div style={{ fontWeight: 700, marginBottom: 2 }}>
          {d.name.replace('\n', ' ')}
        </div>
        <div style={{ color: BLU }}>{d.tooltip}</div>
      </div>
    );
  };

  const surplus = total - selectedCost;
  const covered = surplus >= 0;

  return (
    <div>
      <div style={{
        display: 'flex', gap: 24, marginBottom: 12, flexWrap: 'wrap'
      }}>
        <div style={{
          background: covered ? '#E8F5E9' : '#FFEBEE',
          border: `1px solid ${covered ? '#A5D6A7' : '#FFCDD2'}`,
          borderRadius: 6, padding: '8px 16px',
          fontSize: 12
        }}>
          <div style={{ color: '#5A6A7A', fontSize: 10, marginBottom: 2 }}>
            {covered ? 'SURPLUS (interventions cover cost)' : 'RESIDUAL GAP (ODA needed)'}
          </div>
          <div style={{ fontWeight: 700, fontSize: 18, color: covered ? GRN : RED }}>
            {fmt(Math.abs(surplus))}
          </div>
        </div>
        <div style={{
          background: '#F0F4F8', border: '1px solid #C8D8E8',
          borderRadius: 6, padding: '8px 16px', fontSize: 12
        }}>
          <div style={{ color: '#5A6A7A', fontSize: 10, marginBottom: 2 }}>TOTAL MOBILISED</div>
          <div style={{ fontWeight: 700, fontSize: 18, color: NAV }}>{fmt(total)}</div>
        </div>
        <div style={{
          background: '#FFF3E0', border: '1px solid #FFCC80',
          borderRadius: 6, padding: '8px 16px', fontSize: 12
        }}>
          <div style={{ color: '#5A6A7A', fontSize: 10, marginBottom: 2 }}>REQUIRED INVESTMENT</div>
          <div style={{ fontWeight: 700, fontSize: 18, color: AMB }}>{fmt(selectedCost)}</div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 16, right: 16, left: 8, bottom: 32 }}
          barSize={52}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#5A6A7A' }}
            tickLine={false} axisLine={{ stroke: '#C8D8E8' }}
            interval={0} />
          <YAxis tickFormatter={v => '$' + v.toFixed(0) + 'B'}
            tick={{ fontSize: 10, fill: '#5A6A7A' }}
            tickLine={false} axisLine={false}
            domain={[0, maxVal]} />
          <Tooltip content={<CustomTooltip />} />
          {/* invisible base bar for waterfall effect */}
          <Bar dataKey="base" stackId="a" fill="transparent" />
          <Bar dataKey="value" stackId="a" radius={[3, 3, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color} />
            ))}
            <LabelList dataKey="tooltip" position="top"
              style={{ fontSize: 10, fontWeight: 700, fill: '#1A1A1A' }} />
          </Bar>
          <ReferenceLine y={total} stroke={NAV} strokeDasharray="4 2"
            strokeWidth={1.5}
            label={{ value: 'Mobilised', position: 'insideTopRight',
              fontSize: 9, fill: NAV, fontWeight: 600 }} />
          {selectedCost > 0 && (
            <ReferenceLine y={selectedCost} stroke={RED} strokeDasharray="4 2"
              strokeWidth={1.5}
              label={{ value: 'Required', position: 'insideBottomRight',
                fontSize: 9, fill: RED, fontWeight: 600 }} />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
