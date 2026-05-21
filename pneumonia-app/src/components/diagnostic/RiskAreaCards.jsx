import React from 'react';
import { BarChart3, AlertCircle, AlertTriangle, Info, TrendingUp, Shield, Zap, UserCheck, TrendingDown, Heart, Clock } from 'lucide-react';

const RiskAreaCards = ({ affectedAreas, complications }) => (
  <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
    <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-800/50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
      <h3 className="font-bold text-2xl text-cyan-200 mb-6 flex items-center gap-3">
        <BarChart3 className="w-7 h-7" /> 
        Infected Regions Analysis
      </h3>
      <div className="space-y-4">
        {[
          { type: "critical", label: "Critical Zones", icon: AlertCircle, colorClass: "text-rose-400", barClass: "bg-gradient-to-r from-rose-500 to-rose-700", data: affectedAreas?.critical },
          { type: "highRisk", label: "High Risk Areas", icon: AlertTriangle, colorClass: "text-orange-400", barClass: "bg-gradient-to-r from-orange-500 to-orange-700", data: affectedAreas?.highRisk },
          { type: "moderate", label: "Moderate Risk", icon: Info, colorClass: "text-yellow-400", barClass: "bg-gradient-to-r from-yellow-500 to-yellow-700", data: affectedAreas?.moderate },
          { type: "total", label: "Total Affected", icon: TrendingUp, colorClass: "text-cyan-400", barClass: "bg-gradient-to-r from-cyan-500 to-cyan-700", data: affectedAreas?.total }
        ].map(({ type, label, icon: Icon, colorClass, barClass, data }) => {
          const percentage = typeof data === 'object' ? data?.percentage : data;
          const zones = data?.zones;
          return (
            <div key={type} className="bg-slate-950/50 rounded-xl p-4 border border-cyan-800/30">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Icon className={`w-6 h-6 ${colorClass}`} />
                  <span className="text-slate-200 font-semibold">{label}</span>
                </div>
                <span className={`font-bold text-xl ${colorClass}`}>
                  {percentage?.toFixed(1) || percentage || 0}%
                </span>
              </div>
              {zones !== undefined && (
                <div className="text-xs text-cyan-400/70 ml-9">
                  {zones} detected zone{zones !== 1 ? 's' : ''}
                </div>
              )}
              <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${barClass} rounded-full transition-all duration-1000`}
                  style={{ width: `${Math.min(percentage || 0, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
    
    <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-800/50 rounded-3xl p-8 shadow-2xl backdrop-blur-sm">
      <h3 className="font-bold text-2xl text-emerald-200 mb-6 flex items-center gap-3">
        <Shield className="w-7 h-7" /> 
        Complication Risk Assessment
      </h3>
      <div className="space-y-4">
        {[
          { key: "ardsRisk", label: "ARDS Risk", icon: TrendingUp, colorClass: "text-rose-400", barClass: "bg-gradient-to-r from-rose-500 to-rose-700" },
          { key: "sepsisRisk", label: "Sepsis Risk", icon: Zap, colorClass: "text-orange-400", barClass: "bg-gradient-to-r from-orange-500 to-orange-700" },
          { key: "icuAdmission", label: "ICU Admission", icon: UserCheck, colorClass: "text-cyan-400", barClass: "bg-gradient-to-r from-cyan-500 to-cyan-700" },
          { key: "ventilationNeed", label: "Ventilation Need", icon: TrendingDown, colorClass: "text-yellow-400", barClass: "bg-gradient-to-r from-yellow-500 to-yellow-700" },
          { key: "mortalityRisk", label: "Mortality Risk", icon: Heart, colorClass: "text-slate-400", barClass: "bg-gradient-to-r from-slate-500 to-slate-700" }
        ].map(({ key, label, icon: Icon, colorClass, barClass }) => {
          const value = complications?.[key];
          const isPercentage = key !== "mortalityRisk";
          return (
            <div key={key} className="bg-slate-950/50 rounded-xl p-4 border border-cyan-800/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className={`w-6 h-6 ${colorClass}`} />
                  <span className="text-slate-200 font-semibold">{label}</span>
                </div>
                <span className={`font-bold text-xl ${colorClass}`}>
                  {value !== undefined && value !== null ? (
                    isPercentage ? `${value}%` : value
                  ) : "-"}
                </span>
              </div>
              {isPercentage && value !== undefined && (
                <div className="mt-2 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${barClass} rounded-full transition-all duration-1000`}
                    style={{ width: `${Math.min(value || 0, 100)}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
        {complications?.estimatedLOS && (
          <div className="mt-4 p-4 bg-cyan-900/20 rounded-xl border border-cyan-700/50">
            <div className="flex items-center justify-between">
              <span className="text-cyan-200 font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Estimated Length of Stay
              </span>
              <span className="font-mono font-bold text-2xl text-white">
                {complications.estimatedLOS} days
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

export default RiskAreaCards;

