import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import DiagnosticLab from './pages/DiagnosticLab';
import RecoveryHub from './pages/RecoveryHub';
import PatientHistory from './pages/PatientHistory';
import HistoryDetail from './pages/HistoryDetail';
import VideoPlayerPage from './pages/VideoPlayerPage';

// Lazy load the 3D viewer page
const Lung3DViewerPage = lazy(() => import('./pages/Lung3DViewerPage'));

// Home Page Component
const HomePage = () => (
  <div className="h-screen flex flex-col items-center justify-center text-center px-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-slate-950">
    <h1 className="text-6xl md:text-8xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 mb-6">
      DeepBreath AI
    </h1>
    <p className="text-xl text-slate-400 max-w-2xl mb-10">
      Dual-Core Analysis using MSR & UNet architectures. 
      The future of radiological diagnostics is here.
    </p>
    <a 
      href="/lab"
      className="px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-full text-lg shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all transform hover:scale-105"
    >
      Launch Diagnostic Lab
    </a>
  </div>
);

const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-slate-900 text-slate-200 selection:bg-cyan-500/30">
        {/* Global Background Noise */}
        <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none z-0"></div>
        
        {/* Sticky Navbar */}
        <div className="relative z-50">
          <Navbar />
        </div>

        {/* Main Content Area - Scrollable */}
        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/lab" element={<DiagnosticLab />} />
            <Route 
              path="/3d-viewer" 
              element={
                <Suspense fallback={
                  <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
                  </div>
                }>
                  <Lung3DViewerPage />
                </Suspense>
              } 
            />
            <Route path="/recovery" element={<RecoveryHub />} />
            <Route path="/history" element={<PatientHistory />} />
            <Route path="/history/:id" element={<HistoryDetail />} />
            <Route path="/video-player" element={<VideoPlayerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;