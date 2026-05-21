import React from 'react';
import { BookOpen, Pill, CheckCircle, ClipboardList, Clock, ExternalLink } from 'lucide-react';

const MedicalGuidelines = ({ guidelines }) => {
  if (!guidelines || !guidelines.guidelines) return null;
  
  const treatmentProtocol = guidelines.treatmentProtocol || {};
  const evidenceGuidelines = guidelines.guidelines || [];
  
  return (
    <div className="w-full max-w-7xl mx-auto rounded-3xl bg-gradient-to-br from-amber-950/50 via-slate-950 to-slate-900 border-2 border-amber-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-3xl text-amber-200 flex items-center gap-3">
          <BookOpen className="w-8 h-8" />
          Evidence-Based Medical Guidelines
        </h3>
        <div className="text-xs text-amber-400 font-mono bg-amber-900/30 px-3 py-1 rounded-full">
          PubMed • CDC • WHO
        </div>
      </div>
      
      {/* Treatment Protocol */}
      {treatmentProtocol && Object.keys(treatmentProtocol).length > 0 && (
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-amber-800/30 mb-6">
          <h4 className="text-amber-300 font-semibold text-xl mb-4 flex items-center gap-2">
            <Pill className="w-6 h-6" />
            Evidence-Based Treatment Protocol
          </h4>
          
          {/* Recommendations */}
          {treatmentProtocol.recommendations && treatmentProtocol.recommendations.length > 0 && (
            <div className="mb-4">
              <div className="text-sm text-amber-400 mb-2 font-semibold">Key Recommendations:</div>
              <ul className="space-y-2">
                {treatmentProtocol.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-amber-100">
                    <CheckCircle className="w-4 h-4 text-amber-400 mt-1 flex-shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Antibiotics */}
          {treatmentProtocol.antibiotics && treatmentProtocol.antibiotics.length > 0 && (
            <div className="mb-4">
              <div className="text-sm text-amber-400 mb-3 font-semibold flex items-center gap-2">
                <Pill className="w-4 h-4" />
                Antibiotic Regimens:
              </div>
              <div className="space-y-3">
                {treatmentProtocol.antibiotics.map((abx, i) => (
                  <div key={i} className="bg-slate-900/50 rounded-lg p-4 border border-amber-700/30">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-amber-200 text-lg">{abx.drug}</div>
                      <div className="text-amber-300 font-mono text-sm">
                        {abx.dose} {abx.frequency}
                      </div>
                    </div>
                    <div className="text-xs text-amber-300/80 italic">{abx.rationale}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Monitoring */}
          {treatmentProtocol.monitoring && treatmentProtocol.monitoring.length > 0 && (
            <div className="mb-4">
              <div className="text-sm text-amber-400 mb-2 font-semibold flex items-center gap-2">
                <ClipboardList className="w-4 h-4" />
                Monitoring Requirements:
              </div>
              <ul className="space-y-1">
                {treatmentProtocol.monitoring.map((item, i) => (
                  <li key={i} className="text-amber-100 text-sm flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {/* Follow-up */}
          {treatmentProtocol.follow_up && treatmentProtocol.follow_up.length > 0 && (
            <div>
              <div className="text-sm text-amber-400 mb-2 font-semibold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Follow-up Plan:
              </div>
              <ul className="space-y-1">
                {treatmentProtocol.follow_up.map((item, i) => (
                  <li key={i} className="text-amber-100 text-sm flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          {treatmentProtocol.duration && (
            <div className="mt-4 p-3 bg-amber-900/20 rounded-lg border border-amber-700/50">
              <div className="text-sm text-amber-300">
                <span className="font-semibold">Treatment Duration:</span> {treatmentProtocol.duration}
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* Supporting Evidence */}
      {evidenceGuidelines.length > 0 && (
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-amber-800/30">
          <h4 className="text-amber-300 font-semibold text-xl mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            Supporting Evidence & Guidelines
          </h4>
          <div className="space-y-4">
            {evidenceGuidelines.map((guideline, idx) => (
              <div 
                key={idx} 
                className="bg-slate-900/50 rounded-xl p-5 border border-amber-700/30 hover:border-amber-600/50 transition"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-amber-400 font-bold text-sm">[{idx + 1}]</span>
                      <h5 className="font-semibold text-amber-200 text-sm">{guideline.source}</h5>
                    </div>
                    {guideline.organization && (
                      <div className="text-xs text-amber-400/70 mb-2">
                        {guideline.organization} • {guideline.type || 'Research Paper'}
                        {guideline.year && ` • ${guideline.year}`}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        guideline.evidence_level === 'High' 
                          ? 'bg-emerald-700/30 text-emerald-300 border border-emerald-600/50'
                          : 'bg-blue-700/30 text-blue-300 border border-blue-600/50'
                      }`}>
                        {guideline.evidence_level} Evidence
                      </span>
                    </div>
                  </div>
                  {guideline.url && (
                    <a
                      href={guideline.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:text-amber-300 transition ml-2"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </a>
                  )}
                </div>
                
                {guideline.evidence && guideline.evidence.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {guideline.evidence.map((evidence, i) => (
                      <div key={i} className="text-amber-100 text-sm leading-relaxed pl-4 border-l-2 border-amber-700/50">
                        {evidence}
                      </div>
                    ))}
                  </div>
                )}
                
                {guideline.authors && guideline.authors.length > 0 && (
                  <div className="text-xs text-amber-400/70 mt-2">
                    Authors: {guideline.authors.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalGuidelines;

