import React from 'react';
import { Upload, Brain, Activity, ScanLine } from 'lucide-react';

const UploadCard = ({ isLoading, fileURL, onChange }) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl shadow-2xl p-8 border-2 border-cyan-800/50 flex flex-col items-center justify-center mx-auto mb-10 w-full max-w-2xl backdrop-blur-sm">
      <label
        className={`flex flex-col items-center justify-center cursor-pointer w-full h-80 border-3 border-dashed rounded-2xl text-cyan-300 bg-gradient-to-br from-slate-950 to-slate-900 focus:ring-4 focus:ring-cyan-500/50 hover:border-cyan-400 transition-all duration-300 hover:scale-[1.02]
          ${fileURL ? "border-cyan-500 border-solid" : ""}`}
        htmlFor="img-upload"
      >
        {isLoading ? (
          <div className="flex flex-col items-center gap-6 w-full">
            {/* X-Ray Scanner Animation */}
            <div className="relative w-full h-48 bg-slate-900/50 rounded-xl overflow-hidden border-2 border-cyan-500/30">
              {/* Scanning line animation */}
              <div className="absolute inset-0">
                <div 
                  className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80"
                  style={{
                    animation: 'scan 2s linear infinite',
                    boxShadow: '0 0 20px rgba(6, 182, 212, 0.8)'
                  }}
                />
              </div>
              
              {/* Grid pattern */}
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: `
                  linear-gradient(cyan 1px, transparent 1px),
                  linear-gradient(90deg, cyan 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px'
              }} />
              
              {/* Center icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <ScanLine className="w-16 h-16 text-cyan-400 animate-pulse" />
                  <div className="absolute inset-0 bg-cyan-400/20 rounded-full blur-xl animate-ping" />
                </div>
              </div>
            </div>
            
            {/* Status text */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                <Brain className="animate-spin w-6 h-6 text-cyan-400" />
                <span className="animate-pulse text-xl font-bold text-cyan-300">Scanning X-Ray Image...</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-cyan-400/70">
                <Activity className="w-4 h-4" />
                <span>Processing with 5-model ensemble • Generating heatmaps • 3D reconstruction</span>
              </div>
            </div>
            
            {/* Progress indicator */}
            <div className="w-full max-w-xs h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                style={{
                  animation: 'progress 3s ease-in-out infinite',
                  width: '100%'
                }}
              />
            </div>
          </div>
        ) : fileURL ? (
          <img src={fileURL} alt="X-ray" className="h-full w-auto object-contain rounded-xl shadow-2xl shadow-cyan-900/50"/>
        ) : (
          <>
            <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-full p-6 mb-4">
              <Upload className="w-16 h-16 text-cyan-400"/>
            </div>
            <span className="font-mono text-lg mb-2 font-semibold">Click or drag to upload X-Ray</span>
            <span className="opacity-70 text-sm">JPG, PNG, DCM supported</span>
          </>
        )}
      </label>
      <input
        type="file"
        id="img-upload"
        accept="image/*,.dcm"
        className="hidden"
        disabled={isLoading}
        onChange={onChange}
      />
      
      {/* CSS Animations */}
      <style>{`
        @keyframes scan {
          0% {
            top: 0;
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
          100% {
            top: 100%;
            opacity: 1;
          }
        }
        @keyframes progress {
          0%, 100% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0%);
          }
        }
      `}</style>
    </div>
  );
};

export default UploadCard;

