import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, GitCompare, RefreshCw, Calendar } from 'lucide-react';
import { format } from 'date-fns';

const CompareModal = ({ scans, onClose }) => {
  const [sliderPos, setSliderPos] = useState(50);

  if (!scans || scans.length !== 2) return null;

  const [scan1, scan2] = scans;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="relative bg-slate-900 rounded-3xl border border-slate-700 shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur-xl border-b border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-900/40">
                  <GitCompare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Scan Comparison</h2>
                  <p className="text-sm text-slate-400">Side-by-side analysis</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center justify-center transition-all"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Scan Info Cards */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <p className="text-sm font-bold text-white">
                    {format(scan1.date, 'MMM dd, yyyy')}
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Scan ID:</span>
                    <span className="text-cyan-400 font-mono">#{scan1.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className={`font-semibold ${scan1.status === 'NORMAL' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {scan1.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confidence:</span>
                    <span className="text-white font-mono">{scan1.confidence.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-4 border border-slate-700/50">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <p className="text-sm font-bold text-white">
                    {format(scan2.date, 'MMM dd, yyyy')}
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Scan ID:</span>
                    <span className="text-cyan-400 font-mono">#{scan2.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Status:</span>
                    <span className={`font-semibold ${scan2.status === 'NORMAL' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {scan2.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Confidence:</span>
                    <span className="text-white font-mono">{scan2.confidence.toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Slider Comparison */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-slate-700 cursor-col-resize group bg-slate-900">
              {/* Right Image (Scan 2) */}
              <img src={scan2.heatmapImage} alt="Scan 2" className="absolute inset-0 w-full h-full object-cover" />
              
              {/* Left Image (Scan 1) - Clipped */}
              <div 
                className="absolute inset-0 w-full h-full bg-slate-900"
                style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
              >
                <img src={scan1.heatmapImage} alt="Scan 1" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded text-xs text-white font-mono border border-white/10">
                  {format(scan1.date, 'MMM dd')}
                </div>
              </div>

              <div className="absolute top-4 right-4 bg-cyan-900/60 backdrop-blur px-3 py-1 rounded text-xs text-cyan-200 font-mono border border-cyan-500/30">
                {format(scan2.date, 'MMM dd')}
              </div>

              {/* Slider Handle */}
              <div 
                className="absolute top-0 bottom-0 w-1 bg-cyan-400 z-10 shadow-[0_0_15px_rgba(6,182,212,0.8)]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center shadow-lg text-slate-900">
                  <RefreshCw className="w-5 h-5" />
                </div>
              </div>

              <input 
                type="range" 
                min="0" 
                max="100" 
                value={sliderPos} 
                onChange={(e) => setSliderPos(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />
            </div>

            {/* Comparison Stats */}
            <div className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50">
              <h3 className="text-lg font-bold text-white mb-4">Analysis Comparison</h3>
              <div className="grid grid-cols-3 gap-6">
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Confidence Change</p>
                  <p className={`text-3xl font-bold font-mono ${scan2.confidence < scan1.confidence ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {scan2.confidence < scan1.confidence ? '↓' : '↑'} {Math.abs(scan2.confidence - scan1.confidence).toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Status Change</p>
                  <p className="text-lg font-semibold text-white">
                    {scan1.status} → {scan2.status}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Time Elapsed</p>
                  <p className="text-lg font-semibold text-white font-mono">
                    {Math.abs(Math.floor((scan2.date - scan1.date) / (1000 * 60 * 60 * 24)))} days
                  </p>
                </div>
              </div>
            </div>

            {/* Notes Comparison */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                  AI Analysis - {format(scan1.date, 'MMM dd')}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">{scan1.aiNotes}</p>
              </div>
              <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">
                  AI Analysis - {format(scan2.date, 'MMM dd')}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed">{scan2.aiNotes}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CompareModal;