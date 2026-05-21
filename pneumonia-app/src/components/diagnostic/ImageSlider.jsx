import React from 'react';
import { Activity, History, Home, Stethoscope } from 'lucide-react';
import { motion } from 'framer-motion';

const ImageSlider = ({ original, overlay }) => {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <div className="relative w-full h-[400px] rounded-2xl overflow-hidden border border-slate-700 cursor-col-resize group bg-slate-900">
      {/* Background: Heatmap/Overlay */}
      <img src={overlay} alt="Heatmap" className="absolute inset-0 w-full h-full object-cover" />
      
      {/* Foreground: Original X-Ray (Clipped) */}
      <div 
        className="absolute inset-0 w-full h-full bg-slate-900"
        style={{ clipPath: `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` }}
      >
        <img src={original} alt="Original" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded text-xs text-white font-mono border border-white/10">
          RAW INPUT
        </div>
      </div>

      <div className="absolute top-4 right-4 bg-cyan-900/60 backdrop-blur px-3 py-1 rounded text-xs text-cyan-200 font-mono border border-cyan-500/30">
        UNET HEATMAP
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-cyan-400 z-10 shadow-[0_0_15px_rgba(6,182,212,0.8)]"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-cyan-500 rounded-full flex items-center justify-center shadow-lg text-slate-900">
          <RefreshCw className="w-4 h-4" />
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
  );
};

export default ImageSlider;