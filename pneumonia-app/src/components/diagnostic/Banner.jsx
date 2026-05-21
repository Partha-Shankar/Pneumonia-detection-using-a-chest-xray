import React from 'react';
import { Sparkles } from 'lucide-react';

const Banner = () => (
  <div className="w-full bg-gradient-to-r from-cyan-900 via-blue-950 to-cyan-900 py-12 px-4 flex flex-col items-center border-b border-cyan-800 shadow-2xl">
    <div className="flex items-center gap-3 mb-4">
      <Sparkles className="w-10 h-10 text-cyan-400 animate-pulse" />
      <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 tracking-tight text-center">
        Pneumonia AI Research Lab
      </h1>
      <Sparkles className="w-10 h-10 text-cyan-400 animate-pulse" />
    </div>
    <p className="text-cyan-100 text-xl font-medium text-center max-w-2xl opacity-90">
      Advanced Deep Learning Assisted Chest X-ray Analysis & Clinical Risk Assessment
    </p>
    <p className="text-cyan-300 text-sm font-mono mt-2 opacity-70">
      Research-Grade Multi-Model Ensemble | Grad-CAM++ Visualization | What-If Scenarios
    </p>
  </div>
);

export default Banner;

