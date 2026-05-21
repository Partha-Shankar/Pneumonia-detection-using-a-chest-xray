import React from 'react';
import { Brain } from 'lucide-react';

const ModelCarousel = ({ models }) => (
  <div className="w-full max-w-6xl mx-auto mb-12">
    <h3 className="font-bold text-2xl text-slate-100 mb-6 flex items-center gap-3">
      <Brain className="w-7 h-7 text-cyan-400" />
      Multi-Model Ensemble Results
    </h3>
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
      {Object.entries(models || {}).map(([key, obj], idx) => (
        <div key={key} className="group relative bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-900/50 rounded-2xl shadow-xl p-6 flex flex-col items-center hover:border-cyan-500 transition-all duration-300 hover:scale-105">
          <div className="absolute -top-3 -right-3 bg-cyan-900 text-cyan-100 text-xs font-bold px-2 py-1 rounded-full">
            #{idx + 1}
          </div>
          <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-full p-4 mb-4">
            <Brain className="w-8 h-8 text-cyan-300"/>
          </div>
          <div className="font-bold text-cyan-200 uppercase mb-2 text-sm">{key}</div>
          <div className={`font-mono text-2xl font-bold mb-2 ${
            obj.label === "PNEUMONIA" ? "text-rose-400" : "text-emerald-400"
          }`}>
            {obj.confidence}%
          </div>
          <div className={`text-xs px-3 py-1.5 mt-1 rounded-full font-semibold ${
            obj.label === "PNEUMONIA" ? "bg-rose-700/30 text-rose-300 border border-rose-600/50" : 
            "bg-emerald-700/30 text-emerald-300 border border-emerald-600/50"
          }`}>
            {obj.label}
          </div>
          <div className="w-full h-2 rounded-full bg-cyan-900/50 mt-4 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                obj.label === "PNEUMONIA" ? "bg-gradient-to-r from-rose-500 to-rose-700" : 
                "bg-gradient-to-r from-emerald-500 to-emerald-700"
              }`}
              style={{ width: `${obj.confidence}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ModelCarousel;

