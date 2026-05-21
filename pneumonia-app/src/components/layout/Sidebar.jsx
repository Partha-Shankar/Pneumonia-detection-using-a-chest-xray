import React from 'react';
import { Home, Youtube, Newspaper, BarChart4, Lock, X, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen, activeSection, setActiveSection }) => {
  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: Home, locked: false },
    { id: 'videos', label: 'Video Library', icon: Youtube, locked: false },
    { id: 'blogs', label: 'Health Articles', icon: Newspaper, locked: false },
    { id: 'stats', label: 'Progress Stats', icon: BarChart4, locked: false },
    { id: 'consultation', label: 'Tele-Consult', icon: Lock, locked: true },
  ];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-24 left-4 z-50 lg:hidden w-10 h-10 bg-slate-800/90 backdrop-blur-md border border-slate-700 rounded-lg flex items-center justify-center text-cyan-400 hover:bg-slate-700 transition-all shadow-lg"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: isOpen ? 0 : -300 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed left-0 top-24 bottom-0 w-72 bg-slate-900/80 backdrop-blur-xl border-r border-slate-700/50 z-40 lg:translate-x-0 overflow-y-auto"
        style={{ 
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease-in-out'
        }}
      >
        <div className="p-6 space-y-2">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-1">Recovery Hub</h2>
            <p className="text-sm text-slate-500">Your wellness journey</p>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => !item.locked && setActiveSection(item.id)}
                disabled={item.locked}
                whileHover={!item.locked ? { x: 4 } : {}}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                  ${activeSection === item.id && !item.locked
                    ? 'bg-cyan-950/30 text-cyan-400 border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.15)]'
                    : item.locked
                    ? 'text-slate-600 cursor-not-allowed'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
              >
                {/* Glow effect on active */}
                {activeSection === item.id && !item.locked && (
                  <motion.div
                    layoutId="sidebar-glow"
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-transparent rounded-xl"
                    transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  />
                )}

                <item.icon className={`w-5 h-5 relative z-10 ${item.locked ? 'opacity-40' : ''}`} />
                <span className={`font-medium relative z-10 ${item.locked ? 'opacity-40' : ''}`}>
                  {item.label}
                </span>

                {/* Locked badge */}
                {item.locked && (
                  <span className="ml-auto text-xs bg-slate-800 px-2 py-1 rounded-full border border-slate-700 relative z-10">
                    PRO
                  </span>
                )}
              </motion.button>
            ))}
          </nav>

          {/* Upgrade Card */}
          <div className="mt-8 p-4 rounded-xl bg-gradient-to-br from-cyan-950/20 to-slate-900/50 border border-cyan-500/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-white mb-1">Unlock Premium</h3>
                <p className="text-xs text-slate-400 mb-3">
                  Get access to tele-consultation and advanced analytics
                </p>
                <button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium py-2 rounded-lg transition-all shadow-lg shadow-cyan-900/30">
                  Upgrade Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;