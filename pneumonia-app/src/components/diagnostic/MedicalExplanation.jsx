import React from 'react';
import { FileText, Stethoscope, Eye, Target } from 'lucide-react';

const MedicalExplanation = ({ explanation, lobeAnalysis }) => {
  if (!explanation) return null;
  
  const lobeNames = {
    'RUL': 'Right Upper Lobe',
    'RML': 'Right Middle Lobe',
    'RLL': 'Right Lower Lobe',
    'LUL': 'Left Upper Lobe',
    'LLL': 'Left Lower Lobe'
  };
  
  const severityColors = {
    'high': 'text-rose-400',
    'moderate': 'text-orange-400',
    'low': 'text-yellow-400'
  };
  
  return (
    <div className="w-full max-w-7xl mx-auto rounded-3xl bg-gradient-to-br from-emerald-950/50 via-slate-950 to-slate-900 border-2 border-emerald-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-3xl text-emerald-200 flex items-center gap-3">
          <FileText className="w-8 h-8" />
          AI Medical Explanation
        </h3>
        <div className="text-xs text-emerald-400 font-mono bg-emerald-900/30 px-3 py-1 rounded-full">
          Radiologist-Style Report
        </div>
      </div>
      
      {/* Summary Report */}
      <div className="bg-slate-950/50 rounded-2xl p-6 border border-emerald-800/30 mb-6">
        <h4 className="text-emerald-300 font-semibold mb-3 flex items-center gap-2">
          <Stethoscope className="w-5 h-5" />
          Clinical Summary
        </h4>
        <p className="text-emerald-100 leading-relaxed text-lg whitespace-pre-line">
          {explanation.summary}
        </p>
      </div>
      
      {/* Detailed Analysis */}
      {explanation.detailed && (
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-emerald-800/30 mb-6">
          <h4 className="text-emerald-300 font-semibold mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Detailed Analysis
          </h4>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div className="bg-slate-900/50 rounded-lg p-4">
              <div className="text-xs text-emerald-400 mb-1">Texture Pattern</div>
              <div className="text-lg font-bold text-emerald-200 capitalize">{explanation.texture}</div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4">
              <div className="text-xs text-emerald-400 mb-1">Air Bronchograms</div>
              <div className={`text-lg font-bold ${explanation.airBronchogram ? 'text-rose-400' : 'text-slate-400'}`}>
                {explanation.airBronchogram ? 'Present' : 'Absent'}
              </div>
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4">
              <div className="text-xs text-emerald-400 mb-1">Pleural Effusion</div>
              <div className={`text-lg font-bold ${explanation.pleuralEffusion ? 'text-rose-400' : 'text-slate-400'}`}>
                {explanation.pleuralEffusion ? 'Present' : 'Absent'}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Lobe Analysis */}
      {lobeAnalysis && (
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-emerald-800/30">
          <h4 className="text-emerald-300 font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Anatomical Lobe Distribution
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(lobeAnalysis).map(([lobe, data]) => (
              <div 
                key={lobe} 
                className={`bg-slate-900/50 rounded-xl p-4 border-2 ${
                  data.severity === 'high' ? 'border-rose-600/50' :
                  data.severity === 'moderate' ? 'border-orange-600/50' :
                  'border-slate-700/50'
                }`}
              >
                <div className="text-xs text-emerald-400 mb-1 font-mono">{lobe}</div>
                <div className="text-sm font-semibold text-emerald-200 mb-2">{data.full_name}</div>
                <div className={`text-2xl font-bold mb-1 ${severityColors[data.severity] || 'text-slate-400'}`}>
                  {data.affected_percentage.toFixed(1)}%
                </div>
                <div className="text-xs text-slate-400 capitalize">{data.severity} severity</div>
                <div className="mt-2 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      data.severity === 'high' ? 'bg-gradient-to-r from-rose-500 to-rose-700' :
                      data.severity === 'moderate' ? 'bg-gradient-to-r from-orange-500 to-orange-700' :
                      'bg-gradient-to-r from-yellow-500 to-yellow-700'
                    }`}
                    style={{ width: `${Math.min(data.affected_percentage, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalExplanation;

