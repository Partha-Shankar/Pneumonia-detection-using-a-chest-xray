import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HeartPulse, TrendingUp, Activity, Users } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import YouTubeVideos from '../components/recovery/YouTubeVideos';
import Blogs from '../components/recovery/Blogs';

const RecoveryHub = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');

  // Overview stats
  const stats = [
    {
      id: 1,
      label: 'Recovery Progress',
      value: '78%',
      change: '+12%',
      icon: TrendingUp,
      color: 'cyan',
    },
    {
      id: 2,
      label: 'Daily Check-ins',
      value: '24',
      change: '+3',
      icon: Activity,
      color: 'emerald',
    },
    {
      id: 3,
      label: 'Heart Rate Avg',
      value: '72 bpm',
      change: 'Normal',
      icon: HeartPulse,
      color: 'rose',
    },
    {
      id: 4,
      label: 'Community Support',
      value: '1.2K',
      change: '+48',
      icon: Users,
      color: 'purple',
    },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-8">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-950/40 via-slate-900/60 to-slate-950/40 border border-cyan-500/20 p-8 md:p-12"
            >
              <div className="relative z-10">
                <div className="inline-block mb-4 px-4 py-1 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-400 text-sm font-semibold">
                  Welcome Back
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                  Your Recovery Journey
                </h1>
                <p className="text-lg text-slate-300 max-w-2xl mb-6">
                  Track your progress, access expert resources, and connect with a supportive community on your path to wellness.
                </p>
                <div className="flex flex-wrap gap-4">
                  <button className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-xl shadow-lg shadow-cyan-900/40 transition-all">
                    View My Progress
                  </button>
                  <button className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium rounded-xl border border-slate-700 transition-all">
                    Schedule Check-in
                  </button>
                </div>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4 }}
                  className="relative group bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 hover:border-cyan-500/30 transition-all duration-300 shadow-lg hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 bg-${stat.color}-500/10 rounded-xl flex items-center justify-center`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">
                      {stat.change}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                  </div>
                  
                  {/* Glow Effect */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/5 to-transparent rounded-2xl" />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Quick Access Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-xl font-bold text-white mb-4">Featured Resources</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setActiveSection('videos')}
                    className="w-full text-left p-4 bg-slate-700/30 hover:bg-slate-700/50 rounded-xl border border-slate-600/30 hover:border-cyan-500/30 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center">
                        <HeartPulse className="w-5 h-5 text-cyan-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          Breathing Exercises
                        </p>
                        <p className="text-xs text-slate-500">12 videos available</p>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveSection('blogs')}
                    className="w-full text-left p-4 bg-slate-700/30 hover:bg-slate-700/50 rounded-xl border border-slate-600/30 hover:border-cyan-500/30 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                        <Activity className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-white group-hover:text-cyan-400 transition-colors">
                          Recovery Articles
                        </p>
                        <p className="text-xs text-slate-500">Latest health insights</p>
                      </div>
                    </div>
                  </button>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-slate-800/40 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50"
              >
                <h3 className="text-xl font-bold text-white mb-4">Today's Goals</h3>
                <div className="space-y-4">
                  {[
                    { task: 'Morning breathing exercises', completed: true },
                    { task: 'Drink 8 glasses of water', completed: true },
                    { task: 'Take evening medication', completed: false },
                    { task: 'Log symptoms in journal', completed: false },
                  ].map((goal, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          goal.completed
                            ? 'bg-cyan-500 border-cyan-500'
                            : 'border-slate-600 hover:border-cyan-500'
                        }`}
                      >
                        {goal.completed && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className={`text-sm ${goal.completed ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                        {goal.task}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        );
      case 'videos':
        return <YouTubeVideos />;
      case 'blogs':
        return <Blogs />;
      case 'stats':
        return (
          <div className="text-center py-20">
            <Activity className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Progress Statistics</h2>
            <p className="text-slate-400">Detailed analytics coming soon...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />
      
      <main className={`pt-28 pb-10 px-4 transition-all duration-300 ${sidebarOpen ? 'lg:pl-80' : 'lg:pl-8'}`}>
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default RecoveryHub;