import React from 'react';
import { AlertCircle, CheckCircle, Stethoscope, Target } from 'lucide-react';

const DiagnosisCard = ({ diagnosis, confidence, type, severity }) => (
  <div className="w-full max-w-4xl mx-auto bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-800/50 rounded-3xl py-8 px-12 shadow-2xl mb-10 backdrop-blur-sm">
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        {diagnosis === "PNEUMONIA DETECTED" ?
          <div className="relative">
            <AlertCircle className="w-16 h-16 text-rose-500 animate-pulse"/>
            <div className="absolute inset-0 bg-rose-500/20 rounded-full animate-ping"/>
          </div> :
          <CheckCircle className="w-16 h-16 text-emerald-400"/>
        }
        <div>
          <h2 className={`font-bold text-4xl mb-2 ${diagnosis === "PNEUMONIA DETECTED" ? "text-rose-400" : "text-emerald-400"}`}>
            {diagnosis}
          </h2>
          <p className="text-cyan-200 text-lg font-semibold flex items-center gap-2">
            <Stethoscope className="w-5 h-5" />
            {type}
          </p>
        </div>
      </div>
      <div className="text-right">
        <div className="text-4xl font-bold text-slate-100 mb-1">{confidence}%</div>
        <span className="text-sm text-cyan-400 font-semibold">Confidence Score</span>
      </div>
    </div>
    <div className="flex items-center justify-center">
      <div className={`px-8 py-3 rounded-full text-xl font-bold capitalize shadow-lg
        ${severity === "CRITICAL" ? "bg-gradient-to-r from-rose-600 to-rose-800 text-white animate-pulse" :
        severity === "SEVERE" ? "bg-gradient-to-r from-orange-500 to-orange-700 text-white" :
        severity === "MODERATE" ? "bg-gradient-to-r from-yellow-500 to-yellow-700 text-slate-900" :
        "bg-gradient-to-r from-emerald-500 to-emerald-700 text-white"}`}>
        <Target className="inline w-5 h-5 mr-2" />
        {severity} SEVERITY
      </div>
    </div>
  </div>
);

export default DiagnosisCard;

