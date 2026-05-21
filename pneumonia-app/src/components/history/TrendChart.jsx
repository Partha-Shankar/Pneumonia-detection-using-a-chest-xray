import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { TrendingDown } from 'lucide-react';

const TrendChart = ({ data, hoveredIndex, setHoveredIndex }) => {
  // Transform data for recharts
  const chartData = data.map((item) => ({
    date: format(item.date, 'MMM dd'),
    confidence: item.confidence,
    fullDate: format(item.date, 'MMM dd, yyyy'),
  }));

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
          <p className="text-white font-bold mb-1">{payload[0].payload.fullDate}</p>
          <p className="text-cyan-400 text-sm">
            Confidence: <span className="font-mono font-bold">{payload[0].value.toFixed(1)}%</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom dot
  const CustomDot = (props) => {
    const { cx, cy, index } = props;
    const isHovered = hoveredIndex === index;
    
    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={isHovered ? 8 : 5}
          fill="#06b6d4"
          stroke="#0e7490"
          strokeWidth={2}
          className="transition-all duration-200"
          style={{
            filter: isHovered ? 'drop-shadow(0 0 8px rgba(6, 182, 212, 0.8))' : 'drop-shadow(0 0 4px rgba(6, 182, 212, 0.4))',
          }}
        />
        {isHovered && (
          <circle
            cx={cx}
            cy={cy}
            r={12}
            fill="none"
            stroke="#06b6d4"
            strokeWidth={2}
            opacity={0.3}
            className="animate-ping"
          />
        )}
      </g>
    );
  };

  return (
    <div className="relative bg-slate-800/40 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent pointer-events-none" />
      
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-900/40">
            <TrendingDown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Recovery Arc</h2>
            <p className="text-sm text-slate-400">AI Confidence Score Over Time</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Current Status</p>
          <p className="text-2xl font-bold text-emerald-400">
            {data[data.length - 1].confidence.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="relative z-10 h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            onMouseMove={(state) => {
              if (state.isTooltipActive) {
                setHoveredIndex(state.activeTooltipIndex);
              }
            }}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <defs>
              <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'monospace' }}
              tickLine={{ stroke: '#475569' }}
            />
            <YAxis
              stroke="#64748b"
              tick={{ fill: '#94a3b8', fontSize: 12, fontFamily: 'monospace' }}
              tickLine={{ stroke: '#475569' }}
              label={{ value: 'Confidence %', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#06b6d4', strokeWidth: 1, strokeDasharray: '5 5' }} />
            <Line
              type="monotone"
              dataKey="confidence"
              stroke="#06b6d4"
              strokeWidth={3}
              dot={<CustomDot />}
              activeDot={{ r: 8 }}
              fill="url(#colorConfidence)"
              style={{
                filter: 'drop-shadow(0 0 8px rgba(6, 182, 212, 0.6))',
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="relative z-10 mt-6 flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
          <span className="text-slate-400">Pneumonia Confidence</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-slate-400">Recovery Target: &lt;30%</span>
        </div>
      </div>
    </div>
  );
};

export default TrendChart;