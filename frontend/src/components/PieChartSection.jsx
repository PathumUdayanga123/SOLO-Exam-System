import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export default function PieChartSection({ data }) {
  // Map SOLO levels to color palette
  const COLORS = {
    'Prestructural': '#f43f5e',
    'Unistructural': '#f59e0b',
    'Multistructural': '#0ea5e9',
    'Relational': '#10b981',
    'Extended Abstract': '#8b5cf6'
  };

  // Filter out zero entries to avoid chart clutter
  const chartData = data.filter(d => d.value > 0);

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

  const renderLegend = (props) => {
    const { payload } = props;
    return (
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-3">
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="flex items-center gap-1.5 text-xs text-slate-600 font-mono">
            <span 
              className="w-2.5 h-2.5 rounded-full inline-block" 
              style={{ backgroundColor: entry.color }}
            />
            <span>{entry.value} ({data.find(d => d.name === entry.value)?.percentage || 0}%)</span>
          </div>
        ))}
      </div>
    );
  };

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-slate-400 text-sm font-mono italic">
        No active classifications to display.
      </div>
    );
  }

  return (
    <div className="w-full h-72 flex flex-col justify-between">
      <div className="flex-1 min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
              animationBegin={0}
              animationDuration={1000}
            >
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.name] || '#8884d8'} 
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={renderLegend} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
