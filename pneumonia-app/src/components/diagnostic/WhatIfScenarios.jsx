import React from 'react';
import { ZapOff } from 'lucide-react';

const WhatIfScenarios = ({ scenarios }) => {
  if (!scenarios || scenarios.length === 0) return null;
  
  return (
    <div className="w-full max-w-6xl mx-auto mb-12">
      <h3 className="font-bold text-2xl text-slate-100 mb-6 flex items-center gap-3">
        <ZapOff className="w-7 h-7 text-cyan-400" />
        What-If Scenario Analysis
      </h3>
      <div className="grid md:grid-cols-2 gap-8">
        {scenarios.map((s, idx) => (
          <div key={idx} className="bg-gradient-to-br from-blue-950/50 via-slate-950 to-slate-900 border-2 border-cyan-800/50 rounded-3xl shadow-2xl p-8 hover:border-cyan-600 transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-cyan-900/30 rounded-full p-2">
                <ZapOff className="text-cyan-400 w-6 h-6"/>
              </div>
              <h4 className="font-bold text-xl text-cyan-200">{s.name}</h4>
            </div>
            <p className="text-slate-300 mb-4 text-sm leading-relaxed">{s.description}</p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-950/50 rounded-lg p-3 border border-cyan-800/30">
                <div className="text-xs text-cyan-400 mb-1">Peak Day</div>
                <div className="text-lg font-bold text-white">Day {s.peakDay}</div>
              </div>
              <div className="bg-slate-950/50 rounded-lg p-3 border border-cyan-800/30">
                <div className="text-xs text-cyan-400 mb-1">Peak Infection</div>
                <div className="text-lg font-bold text-rose-400">{s.peakPercentage}%</div>
              </div>
            </div>
            {s.visualization && (
              <div className="mb-4 rounded-xl overflow-hidden border border-cyan-800/30">
                <img 
                  src={s.visualization} 
                  alt={`Sim ${s.name}`} 
                  className="w-full h-48 object-cover cursor-pointer hover:scale-105 transition-transform"
                  onClick={() => window.open(s.visualization, '_blank')}
                />
              </div>
            )}
            {s.plotData && (
              <div className="grid grid-cols-4 gap-2 text-xs">
                {s.plotData.days?.slice(0, 7).map((d, i) => (
                  <div key={i} className="bg-slate-800/50 text-cyan-100 rounded px-2 py-1.5 text-center border border-cyan-800/30">
                    <div className="font-bold">Day {d}</div>
                    <div className="text-cyan-300">{s.plotData.percentages?.[i]?.toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhatIfScenarios;

