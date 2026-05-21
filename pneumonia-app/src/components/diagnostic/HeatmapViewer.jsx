import React from 'react';
import { Layers, Eye, X } from 'lucide-react';

const HeatmapViewer = ({ visualizations, onClose }) => {
  if (!visualizations || !visualizations.overlay) return null;
  
  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border-2 border-cyan-800 rounded-3xl p-6 relative max-w-7xl w-full max-h-[95vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-3xl font-bold text-cyan-300 flex items-center gap-3">
            <Layers className="w-8 h-8" />
            Advanced Grad-CAM++ Heatmap
          </h3>
          <button 
            onClick={onClose} 
            className="p-2 bg-cyan-900/50 hover:bg-cyan-800 rounded-lg text-cyan-100 transition hover:scale-110"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-slate-950 rounded-2xl p-4 border border-cyan-800/50">
            <h4 className="text-cyan-300 font-semibold mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5" /> Primary Heatmap Overlay
            </h4>
            <img 
              src={visualizations.overlay} 
              alt="Grad-CAM Heatmap" 
              className="w-full rounded-xl shadow-2xl cursor-zoom-in"
              onClick={() => window.open(visualizations.overlay, '_blank')}
            />
          </div>
          <div className="bg-slate-950 rounded-2xl p-4 border border-cyan-800/50">
            <h4 className="text-cyan-300 font-semibold mb-3 flex items-center gap-2">
              <Layers className="w-5 h-5" /> Pure Heatmap
            </h4>
            <img 
              src={visualizations.heatmap} 
              alt="Pure Heatmap" 
              className="w-full rounded-xl shadow-2xl cursor-zoom-in"
              onClick={() => window.open(visualizations.heatmap, '_blank')}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(visualizations).filter(([key]) => 
            !['overlay', 'heatmap'].includes(key)
          ).map(([key, url]) => (
            <div key={key} className="bg-slate-950 rounded-xl p-3 border border-cyan-800/30">
              <h5 className="text-xs text-cyan-400 mb-2 capitalize font-semibold">
                {key.replace(/_/g, ' ')}
              </h5>
              <img 
                src={url} 
                alt={key} 
                className="w-full rounded-lg cursor-pointer hover:scale-105 transition"
                onClick={() => window.open(url, '_blank')}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeatmapViewer;

