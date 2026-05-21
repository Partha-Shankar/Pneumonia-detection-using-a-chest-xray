import React from 'react';
import { Layers, Eye, Target, AlertTriangle, FileText } from 'lucide-react';
import Lung3DViewer from './Lung3DViewer';

const Lung3DReconstruction = ({ lung3D }) => {
  if (!lung3D || (!lung3D.visualization && !lung3D.point_cloud)) return null;
  
  return (
    <div className="w-full max-w-7xl mx-auto rounded-3xl bg-gradient-to-br from-indigo-950/50 via-slate-950 to-slate-900 border-2 border-indigo-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-3xl text-indigo-200 flex items-center gap-3">
          <Layers className="w-8 h-8" />
          3D Lung Volume Reconstruction
        </h3>
        <div className="text-xs text-indigo-400 font-mono bg-indigo-900/30 px-3 py-1 rounded-full">
          {lung3D.method || 'Shape-from-Shading | Beer-Lambert Law'}
        </div>
      </div>
      
      <div className="grid lg:grid-cols-2 gap-8 mb-6">
        {/* 3D Interactive Visualization */}
        <div className="bg-slate-950/50 rounded-2xl p-6 border border-indigo-800/30">
          <h4 className="text-indigo-300 font-semibold mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Interactive 3D Lung Model
          </h4>
          {lung3D.point_cloud ? (
            <Lung3DViewer pointCloud={lung3D.point_cloud} mesh={lung3D.mesh} />
          ) : (
            <div className="bg-black rounded-xl overflow-hidden border border-indigo-700/30">
              <img 
                src={lung3D.visualization} 
                alt="3D Lung Volume Reconstruction" 
                className="w-full h-auto cursor-pointer hover:opacity-90 transition"
                onClick={() => window.open(lung3D.visualization, '_blank')}
              />
            </div>
          )}
          <p className="text-xs text-indigo-400 mt-3 text-center">
            {lung3D.point_cloud ? 'Interactive 3D model • Rotate, zoom, and pan to explore' : 'Click to enlarge • Red regions indicate pneumonia consolidation'}
          </p>
        </div>
        
        {/* Volume Statistics */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-rose-900/30 to-rose-800/20 rounded-2xl p-6 border-2 border-rose-700/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-rose-200 font-semibold flex items-center gap-2">
                <Target className="w-5 h-5" />
                Infected Volume
              </span>
              <span className="text-4xl font-bold text-rose-400">
                {lung3D.infected_volume_ml?.toFixed(1) || 0} mL
              </span>
            </div>
            <p className="text-xs text-rose-300/70 mt-2">
              Calculated using Marching Cubes algorithm from 3D point cloud
            </p>
          </div>
          
          <div className="bg-slate-950/50 rounded-xl p-4 border border-indigo-800/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-indigo-200 font-semibold">Total Lung Volume</span>
              <span className="text-2xl font-bold text-indigo-300">
                {lung3D.total_lung_volume_ml?.toFixed(1) || 0} mL
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-full transition-all duration-1000"
                style={{ width: '100%' }}
              />
            </div>
          </div>
          
          <div className="bg-slate-950/50 rounded-xl p-4 border border-indigo-800/30">
            <div className="flex items-center justify-between mb-3">
              <span className="text-rose-200 font-semibold">Infection by Volume</span>
              <span className="text-2xl font-bold text-rose-400">
                {lung3D.infection_percentage_volume?.toFixed(1) || 0}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-rose-700 rounded-full transition-all duration-1000"
                style={{ width: `${Math.min(lung3D.infection_percentage_volume || 0, 100)}%` }}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-slate-950/50 rounded-lg p-3 border border-indigo-800/30">
              <div className="text-xs text-indigo-400 mb-1">Point Cloud Size</div>
              <div className="text-lg font-bold text-indigo-300">
                {lung3D.point_count?.toLocaleString() || 0}
              </div>
            </div>
            <div className="bg-slate-950/50 rounded-lg p-3 border border-indigo-800/30">
              <div className="text-xs text-indigo-400 mb-1">Consolidation Zones</div>
              <div className="text-lg font-bold text-rose-400">
                {lung3D.consolidation_zones || 0}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Clinical Interpretation */}
      <div className="bg-gradient-to-r from-indigo-900/30 to-blue-900/30 rounded-xl p-6 border border-indigo-700/50">
        <h4 className="text-indigo-200 font-semibold mb-3 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Clinical Interpretation
        </h4>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-indigo-100">
          <div>
            <p className="mb-2">
              <span className="font-semibold text-indigo-300">Volume Advantage:</span> Unlike 2D area percentages, 
              volume measurement provides actual tissue burden in milliliters, enabling more accurate treatment decisions.
            </p>
          </div>
          <div>
            <p className="mb-2">
              <span className="font-semibold text-indigo-300">Depth Estimation:</span> Using Beer-Lambert Law physics, 
              we estimate tissue depth from X-ray intensity, reconstructing a 3D model from the 2D image.
            </p>
          </div>
        </div>
        {lung3D.infected_volume_ml > 100 && (
          <div className="mt-4 p-3 bg-rose-900/30 rounded-lg border border-rose-700/50">
            <p className="text-rose-200 text-sm">
              <AlertTriangle className="inline w-4 h-4 mr-2" />
              <span className="font-semibold">High Volume Alert:</span> {lung3D.infected_volume_ml.toFixed(1)} mL of 
              consolidated tissue suggests significant pneumonia burden. Consider IV antibiotics and close monitoring.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Lung3DReconstruction;

