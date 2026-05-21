import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import Lung3DReconstruction from '../components/diagnostic/Lung3DReconstruction';

const Lung3DViewerPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const lung3D = location.state?.lung3D;
  const previousPath = location.state?.previousPath;
  const resultId = location.state?.resultId;
  
  // Navigate back to results page with resultId to restore state
  const handleBack = () => {
    if (previousPath) {
      // Pass resultId back so DiagnosticLab can restore the results
      navigate(previousPath, { state: { resultId } });
    } else {
      // Go back in browser history to return to results page
      navigate(-1);
    }
  };

  if (!lung3D) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No 3D data available</p>
          <button
            onClick={handleBack}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition"
          >
            Back to Results
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 pb-24">
      <div className="md:px-16 px-4 py-10 max-w-7xl mx-auto">
        <button
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition px-4 py-2 rounded-lg hover:bg-cyan-900/20"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Results
        </button>
        
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-indigo-200 flex items-center gap-3">
            <Layers className="w-10 h-10" />
            3D Lung Volume Reconstruction
          </h1>
          <p className="text-slate-400 mt-2">Interactive 3D visualization of lung anatomy and infection</p>
        </div>

        <Lung3DReconstruction lung3D={lung3D} />
      </div>
    </div>
  );
};

export default Lung3DViewerPage;

