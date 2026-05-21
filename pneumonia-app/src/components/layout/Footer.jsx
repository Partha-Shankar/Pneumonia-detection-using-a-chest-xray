import React from 'react';

const Footer = () => (
  <footer className="relative z-10 py-8 text-center border-t border-slate-800/50 bg-slate-950/30 backdrop-blur-md mt-auto">
    <div className="flex flex-col items-center justify-center gap-2">
      <p className="text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} DeepBreath AI. Medical Futurism Interface.
      </p>
      <div className="flex items-center gap-4 text-xs text-slate-600 uppercase tracking-widest font-semibold">
        <span>React</span>
        <span className="text-cyan-900">•</span>
        <span>Tailwind</span>
        <span className="text-cyan-900">•</span>
        <span>MSR/UNet</span>
      </div>
    </div>
  </footer>
);

export default Footer;