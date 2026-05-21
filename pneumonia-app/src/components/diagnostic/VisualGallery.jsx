import React from 'react';
import { Layers, Maximize2, Eye } from 'lucide-react';

const VisualGallery = ({ visualizations, onEnlarge }) => {
  // Prioritize important visualizations
  const priorityKeys = ['overlay', 'attention_rollout', 'heatmap', 'lung_3d'];
  const sortedVisualizations = Object.entries(visualizations || {}).sort((a, b) => {
    const aIdx = priorityKeys.indexOf(a[0]);
    const bIdx = priorityKeys.indexOf(b[0]);
    if (aIdx === -1 && bIdx === -1) return 0;
    if (aIdx === -1) return 1;
    if (bIdx === -1) return -1;
    return aIdx - bIdx;
  });
  
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-2xl text-slate-100 flex items-center gap-3">
          <Layers className="w-7 h-7 text-cyan-400" /> 
          AI Visualizations & Interpretability Analysis
        </h3>
        <button
          onClick={() => onEnlarge(visualizations)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-700 to-cyan-900 text-white rounded-lg hover:from-cyan-600 hover:to-cyan-800 transition font-semibold"
        >
          <Maximize2 className="w-5 h-5" />
          Enlarge Heatmap
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {sortedVisualizations.map(([key, url]) => {
          const isPriority = priorityKeys.includes(key);
          const isRollout = key === 'attention_rollout';
          return (
            <div 
              key={key} 
              className={`group relative bg-gradient-to-br from-slate-900 to-slate-950 rounded-2xl overflow-hidden border-2 ${
                isPriority ? 'border-cyan-500/70' : 'border-cyan-800/50'
              } hover:border-cyan-400 transition-all duration-300 hover:scale-105 shadow-lg cursor-pointer ${
                isRollout ? 'ring-2 ring-emerald-500/50' : ''
              }`}
              onClick={() => window.open(url, '_blank')}
            >
              {isRollout && (
                <div className="absolute top-2 right-2 bg-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                  Attention Rollout
                </div>
              )}
              <div className="aspect-square overflow-hidden">
                <img 
                  src={url} 
                  alt={key} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <div className="text-sm font-bold text-cyan-200 capitalize">
                    {key.replace(/_/g, ' ')}
                  </div>
                </div>
              </div>
              <div className="p-3 bg-slate-950/80 backdrop-blur-sm">
                <div className={`text-xs font-semibold capitalize ${
                  isPriority ? 'text-cyan-300' : 'text-cyan-400'
                }`}>
                  {key.replace(/_/g, ' ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VisualGallery;

