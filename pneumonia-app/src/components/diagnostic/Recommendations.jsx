import React from 'react';
import { FileText, CheckCircle } from 'lucide-react';

const Recommendations = ({ recommendations }) => (
  <div className="w-full max-w-6xl mx-auto rounded-3xl bg-gradient-to-br from-cyan-950/50 via-slate-950 to-slate-900 border-2 border-cyan-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
    <h3 className="font-bold text-2xl text-cyan-200 mb-6 flex items-center gap-3">
      <FileText className="w-7 h-7" />
      Clinical Recommendations
    </h3>
    <ul className="space-y-3">
      {recommendations?.map((rec, i) => (
        <li key={i} className="flex items-start gap-3 text-cyan-100 bg-slate-950/30 rounded-xl p-4 border-l-4 border-cyan-600">
          <CheckCircle className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
          <span className="leading-relaxed">{rec}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default Recommendations;

