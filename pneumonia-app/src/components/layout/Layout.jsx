import React from 'react';
import { Activity, History, Home, Stethoscope } from 'lucide-react';
import { motion } from 'framer-motion';

import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx';


const Layout = ({ children, activePage, setActivePage }) => {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 selection:bg-cyan-500/30 font-sans flex flex-col">
      {/* Global Background Noise */}
      <div className="fixed inset-0 bg-slate-900 opacity-20 pointer-events-none z-0">
          <svg className="w-full h-full"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.6" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#noise)"/></svg>
      </div>
      
      {/* Navigation */}
      <div className="relative z-50">
        <Navbar activePage={activePage} setActivePage={setActivePage} />
      </div>

      {/* Main Content Area */}
      <main className="relative z-10 flex-grow flex flex-col">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;