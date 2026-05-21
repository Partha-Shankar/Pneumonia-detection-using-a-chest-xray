import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ChevronDown, Activity, Calendar, FileSearch } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

const HistoryRow = ({ scan, isHovered, onHover, isSelected, onSelect, onViewDetail }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleCardClick = (e) => {
    // Don't navigate if clicking on checkbox or action buttons
    if (e.target.closest('button') || e.target.closest('[role="button"]')) {
      return;
    }
    if (onViewDetail) {
      onViewDetail();
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'NORMAL':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'IMPROVING':
        return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
      case 'PNEUMONIA':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const getStatusGlow = (status) => {
    switch (status) {
      case 'NORMAL':
        return 'shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      case 'IMPROVING':
        return 'shadow-[0_0_15px_rgba(234,179,8,0.2)]';
      case 'PNEUMONIA':
        return 'shadow-[0_0_15px_rgba(244,63,94,0.2)]';
      default:
        return '';
    }
  };

  // Circular gauge for confidence
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scan.confidence / 100) * circumference;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative group bg-slate-800/40 backdrop-blur-md rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer
        ${isHovered ? 'border-cyan-500/50 shadow-[0_0_30px_rgba(6,182,212,0.2)]' : 'border-slate-700/50'}
        ${isSelected ? 'ring-2 ring-cyan-500/50' : ''}
      `}
      onMouseEnter={onHover}
      onMouseLeave={() => onHover(null)}
      onClick={handleCardClick}
    >
      {/* Main Row */}
      <div className="p-6">
        <div className="grid grid-cols-12 gap-4 items-center">
          {/* Checkbox */}
          <div className="col-span-1">
            <button
              onClick={onSelect}
              className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all
                ${isSelected 
                  ? 'bg-cyan-500 border-cyan-500' 
                  : 'border-slate-600 hover:border-cyan-500'
                }`}
            >
              {isSelected && (
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          </div>

          {/* Date */}
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <div>
                {scan.date ? (
                  <>
                    <p className="text-white font-mono font-semibold text-sm">
                      {format(new Date(scan.date), 'MMM dd, yyyy').toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                      {formatDistanceToNow(new Date(scan.date), { addSuffix: true })}
                    </p>
                  </>
                ) : (
                  <p className="text-white font-mono font-semibold text-sm">
                    {scan.timestamp ? format(new Date(scan.timestamp), 'MMM dd, yyyy').toUpperCase() : 'Unknown'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Scan ID */}
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-slate-500" />
              <p className="text-cyan-400 font-mono font-semibold text-sm">
                #{scan.id}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <div className="col-span-2">
            <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border backdrop-blur-md ${getStatusColor(scan.status)} ${getStatusGlow(scan.status)}`}>
              <span className={`w-2 h-2 rounded-full ${scan.status === 'PNEUMONIA' ? 'bg-rose-500 animate-pulse' : scan.status === 'NORMAL' ? 'bg-emerald-500' : 'bg-yellow-500'}`} />
              {scan.status}
            </span>
          </div>

          {/* Confidence Gauge */}
          <div className="col-span-2 flex items-center gap-3">
            <div className="relative w-12 h-12">
              <svg className="transform -rotate-90" width="48" height="48">
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  stroke="#334155"
                  strokeWidth="4"
                  fill="none"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  stroke="#06b6d4"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  style={{
                    transition: 'stroke-dashoffset 0.5s ease',
                    filter: 'drop-shadow(0 0 4px rgba(6, 182, 212, 0.6))',
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-mono font-bold text-white">
                  {scan.confidence.toFixed(0)}
                </span>
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500">Confidence</p>
              <p className="text-sm font-mono text-white">{scan.confidence.toFixed(1)}%</p>
            </div>
          </div>

          {/* Severity */}
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-slate-500" />
              <div>
                <p className="text-xs text-slate-500">Severity</p>
                <p className="text-sm font-medium text-white">{scan.severity}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="col-span-1 flex items-center justify-end gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetail) {
                  onViewDetail();
                } else {
                  setIsExpanded(!isExpanded);
                }
              }}
              className="w-8 h-8 bg-slate-700/50 hover:bg-cyan-600 rounded-lg flex items-center justify-center transition-all group/btn"
              title="View Details"
            >
              <Eye className="w-4 h-4 text-slate-400 group-hover/btn:text-white" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
              className={`w-8 h-8 bg-slate-700/50 hover:bg-slate-600 rounded-lg flex items-center justify-center transition-all ${isExpanded ? 'rotate-180' : ''}`}
              title="Expand/Collapse"
            >
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-slate-700/50 overflow-hidden"
          >
            <div className="p-6 space-y-6">
              {/* Images Side by Side */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Original X-Ray</p>
                  <div className="relative aspect-square rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
                    <img src={scan.originalImage} alt="Original" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur px-3 py-1 rounded text-xs text-white font-mono border border-white/10">
                      RAW INPUT
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">AI Heatmap</p>
                  <div className="relative aspect-square rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
                    <img src={scan.heatmapImage} alt="Heatmap" className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 bg-cyan-900/60 backdrop-blur px-3 py-1 rounded text-xs text-cyan-200 font-mono border border-cyan-500/30">
                      UNET OUTPUT
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                  <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">AI Analysis</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{scan.aiNotes}</p>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-700/30">
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">Doctor's Notes</p>
                  <p className="text-sm text-slate-300 leading-relaxed">{scan.doctorNotes}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover Glow Effect */}
      {isHovered && (
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent pointer-events-none" />
      )}
    </motion.div>
  );
};

export default HistoryRow;