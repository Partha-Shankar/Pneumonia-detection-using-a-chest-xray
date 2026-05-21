import React from 'react';
import { Activity, TrendingUp } from 'lucide-react';

const InfectionPrediction = ({ prediction }) => {
  if (!prediction) return null;
  
  const maxPercentage = prediction.plotData?.percentages 
    ? Math.max(...prediction.plotData.percentages, prediction.currentInfection || 0) 
    : prediction.peakPercentage || 100;
  
  return (
    <div className="w-full max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-purple-950/50 via-slate-950 to-slate-900 border-2 border-purple-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
      <h3 className="font-bold text-2xl text-purple-200 mb-6 flex items-center gap-3">
        <Activity className="w-7 h-7" />
        Infection Progression Prediction
      </h3>
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-950/50 rounded-xl p-6 border border-purple-800/30">
          <div className="text-sm text-purple-300 mb-2">Current Infection</div>
          <div className="text-3xl font-bold text-white">{prediction.currentInfection?.toFixed(1) || 0}%</div>
        </div>
        <div className="bg-slate-950/50 rounded-xl p-6 border border-purple-800/30">
          <div className="text-sm text-purple-300 mb-2">Peak Day</div>
          <div className="text-3xl font-bold text-purple-400">Day {prediction.peakDay || 0}</div>
        </div>
        <div className="bg-slate-950/50 rounded-xl p-6 border border-purple-800/30">
          <div className="text-sm text-purple-300 mb-2">Peak Infection</div>
          <div className="text-3xl font-bold text-rose-400">{prediction.peakPercentage?.toFixed(1) || 0}%</div>
        </div>
      </div>
      
      {/* 7-Day Progression Chart */}
      {prediction.plotData && prediction.plotData.days && prediction.plotData.percentages && (
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-purple-800/30 mb-4">
          <h4 className="text-purple-300 font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            7-Day Progression Forecast
          </h4>
          <div className="space-y-3">
            {prediction.plotData.days.slice(0, 7).map((d, i) => {
              // Ensure we have valid data
              const percentage = (prediction.plotData.percentages && prediction.plotData.percentages[i] !== undefined) 
                ? prediction.plotData.percentages[i] 
                : (i === 0 ? prediction.currentInfection || 0 : 0);
              // Check if this day matches peak day (peakDay is 1-indexed from backend)
              const isPeak = (prediction.peakDay !== undefined && d === prediction.peakDay) || 
                            (prediction.peakDay === undefined && i === Math.max(...prediction.plotData.percentages.map((p, idx) => [p, idx]).sort((a, b) => b[0] - a[0])[0]?.[1] || 0));
              return (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-16 text-sm font-semibold text-purple-300">
                    Day {d}
                  </div>
                  <div className="flex-1 relative">
                    <div className="h-8 bg-slate-800 rounded-full overflow-hidden relative">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          isPeak 
                            ? 'bg-gradient-to-r from-rose-500 to-rose-700 animate-pulse' 
                            : 'bg-gradient-to-r from-purple-500 to-purple-700'
                        }`}
                        style={{ width: `${Math.min((percentage / maxPercentage) * 100, 100)}%` }}
                      />
                      {isPeak && (
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                          PEAK
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <span className="font-mono font-bold text-purple-200">{percentage.toFixed(1)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Daily Values Grid */}
      {prediction.plotData && prediction.plotData.days && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {prediction.plotData.days.slice(0, 7).map((d, i) => {
            const percentage = (prediction.plotData.percentages && prediction.plotData.percentages[i] !== undefined)
              ? prediction.plotData.percentages[i]
              : (i === 0 ? prediction.currentInfection || 0 : 0);
            const isPeak = (prediction.peakDay !== undefined && d === prediction.peakDay) ||
                          (prediction.peakDay === undefined && i === Math.max(...(prediction.plotData.percentages || []).map((p, idx) => [p, idx]).sort((a, b) => b[0] - a[0])[0]?.[1] || 0));
            return (
              <div 
                key={i} 
                className={`bg-slate-800/50 text-purple-100 rounded-lg px-3 py-2 text-center border ${
                  isPeak ? 'border-rose-500 bg-rose-900/30' : 'border-purple-800/30'
                }`}
              >
                <div className="font-bold text-sm">Day {d}</div>
                <div className={`font-mono ${isPeak ? 'text-rose-300' : 'text-purple-300'}`}>
                  {percentage.toFixed(1)}%
                </div>
                {isPeak && (
                  <div className="text-xs text-rose-400 mt-1">Peak</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default InfectionPrediction;

