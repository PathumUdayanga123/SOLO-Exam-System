import React from 'react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function BarChartSection({ data }) {
  // Map SOLO levels to color palette
  const COLORS = {
    'Prestructural': '#f43f5e',
    'Unistructural': '#f59e0b',
    'Multistructural': '#0ea5e9',
    'Relational': '#10b981',
    'Extended Abstract': '#8b5cf6'
  };

  // Add matching fill property to each item for Recharts gradient/color matching
  const formattedData = (data || []).map(item => ({
    ...item,
    fill: COLORS[item.name] || '#8884d8',
    // Abbreviate names for X-Axis on mobile screens
    shortName: item.name === 'Extended Abstract' ? 'Ext. Abs.' : item.name.substring(0, 5) + '.'
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-md text-xs font-mono">
          <p className="font-semibold text-slate-800">{dataPoint.name}</p>
          <p className="text-indigo-600 mt-1">Questions: {dataPoint.value}</p>
          <p className="text-blue-600">Ratio: {dataPoint.percentage}%</p>
        </div>
      );
    }
    return null;
  };

  const hasData = formattedData.some(d => d.value > 0);

  if (!hasData) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm font-mono italic">
        No active classifications to display.
      </div>
    );
  }

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={formattedData}
          margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
        >
          {/* Gradients definition for the bars */}
          <defs>
            {formattedData.map((item, idx) => (
              <linearGradient key={`grad-${idx}`} id={`colorGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={item.fill} stopOpacity={0.85}/>
                <stop offset="95%" stopColor={item.fill} stopOpacity={0.3}/>
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis 
            dataKey="shortName" 
            stroke="#64748b" 
            fontSize={10}
            tickLine={false}
            axisLine={false}
            fontFamily="monospace"
          />
          <YAxis 
            stroke="#64748b"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            fontFamily="monospace"
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
          <Bar 
            dataKey="value" 
            radius={[4, 4, 0, 0]}
            animationBegin={100}
            animationDuration={1200}
          >
            {formattedData.map((entry, index) => (
              <Cell 
                key={`bar-cell-${index}`} 
                fill={`url(#colorGrad-${index})`}
                stroke={entry.fill}
                strokeWidth={1}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
