import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Home } from 'lucide-react';

const NotFound = ({ onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center flex-grow min-h-[60vh] text-center px-4">
      <motion.div
         initial={{ scale: 0.8, opacity: 0 }}
         animate={{ scale: 1, opacity: 1 }}
         transition={{ type: "spring", bounce: 0.5 }}
         className="relative mb-8"
      >
          <div className="text-[120px] font-bold text-slate-800/50 select-none leading-none">404</div>
          <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                  <div className="absolute inset-0 bg-rose-500 blur-2xl opacity-20 animate-pulse"></div>
                  <AlertCircle className="w-20 h-20 text-rose-500 relative z-10" />
              </div>
          </div>
      </motion.div>
      
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
        Signal <span className="text-rose-500">Lost</span>
      </h2>
      <p className="text-slate-400 max-w-md mb-8 text-lg">
          The requested diagnostic module is offline or does not exist in the current neural pathway.
      </p>
      
      <button
          onClick={onBack}
          className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-full transition-all flex items-center gap-2 group mx-auto"
      >
          <Home className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Return to Dashboard
      </button>
    </div>
  );
};

export default NotFound;