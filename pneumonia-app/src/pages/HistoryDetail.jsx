import React, { useState, lazy, Suspense } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, Layers, FileText, BookOpen, CheckCircle, Sparkles, AlertCircle } from "lucide-react";
import DiagnosisCard from "../components/diagnostic/DiagnosisCard";
import VisualGallery from "../components/diagnostic/VisualGallery";
import HeatmapViewer from "../components/diagnostic/HeatmapViewer";
import ModelCarousel from "../components/diagnostic/ModelCarousel";
import RiskAreaCards from "../components/diagnostic/RiskAreaCards";
import InfectionPrediction from "../components/diagnostic/InfectionPrediction";
import WhatIfScenarios from "../components/diagnostic/WhatIfScenarios";
import { format } from "date-fns";

// Lazy load heavy components
const MedicalExplanation = lazy(() => import("../components/diagnostic/MedicalExplanation"));
const MedicalGuidelines = lazy(() => import("../components/diagnostic/MedicalGuidelines"));
const Recommendations = lazy(() => import("../components/diagnostic/Recommendations"));

// Loading fallback component
const LoadingFallback = () => (
  <div className="w-full max-w-7xl mx-auto rounded-3xl bg-slate-950/50 border-2 border-slate-800/50 shadow-2xl p-8 mb-12 backdrop-blur-sm">
    <div className="flex items-center justify-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      <span className="ml-4 text-cyan-400">Loading...</span>
    </div>
  </div>
);

const HistoryDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scanData, setScanData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [enlargedHeatmap, setEnlargedHeatmap] = useState(null);
  const [showMedicalExplanation, setShowMedicalExplanation] = useState(false);
  const [showMedicalGuidelines, setShowMedicalGuidelines] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  React.useEffect(() => {
    const loadScanData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        console.log(`🔄 Loading scan data for ID: ${id}`);
        // First try to load from backend
        const response = await fetch(`${API_URL}/history/${id}`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.scan) {
            // Ensure fullResult exists
            const scan = {
              ...data.scan,
              date: data.scan.date || data.scan.timestamp,
              fullResult: data.scan.fullResult || {},
              // Ensure images are available
              originalImage: data.scan.originalImage || '',
              heatmapImage: data.scan.heatmapImage || '',
            };
            console.log(`✅ Loaded scan from backend:`, scan.id);
            setScanData(scan);
            
            // Also update localStorage
            try {
              const stored = localStorage.getItem('patientHistory');
              if (stored) {
                const history = JSON.parse(stored);
                const index = history.findIndex(item => item.id === id);
                if (index >= 0) {
                  history[index] = scan;
                } else {
                  history.unshift(scan);
                }
                localStorage.setItem('patientHistory', JSON.stringify(history));
              } else {
                localStorage.setItem('patientHistory', JSON.stringify([scan]));
              }
            } catch (localError) {
              console.warn('Could not update localStorage:', localError);
            }
            setIsLoading(false);
            return;
          } else {
            console.warn('Backend returned no scan data');
          }
        } else {
          console.warn(`Backend response not OK: ${response.status}`);
        }
        
        // Fallback to localStorage
        console.log('📦 Falling back to localStorage...');
        const stored = localStorage.getItem('patientHistory');
        if (stored) {
          const history = JSON.parse(stored);
          const scan = history.find(item => item.id === id);
          if (scan) {
            console.log(`✅ Found scan in localStorage:`, scan.id);
            setScanData({
              ...scan,
              date: scan.date || scan.timestamp,
              fullResult: scan.fullResult || {},
            });
            setIsLoading(false);
            return;
          } else {
            console.warn(`Scan ${id} not found in localStorage`);
          }
        }
        
        // No scan found
        setError(`Scan with ID ${id} not found`);
        setIsLoading(false);
      } catch (error) {
        console.error('❌ Error loading scan data:', error);
        setError(error.message || 'Failed to load scan data');
        // Final fallback to localStorage
        try {
          const stored = localStorage.getItem('patientHistory');
          if (stored) {
            const history = JSON.parse(stored);
            const scan = history.find(item => item.id === id);
            if (scan) {
              setScanData({
                ...scan,
                date: scan.date || scan.timestamp,
                fullResult: scan.fullResult || {},
              });
              setError(null);
            }
          }
        } catch (localError) {
          console.error('Error loading from localStorage:', localError);
        }
        setIsLoading(false);
      }
    };
    
    if (id) {
      loadScanData();
    } else {
      setError('No scan ID provided');
      setIsLoading(false);
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-cyan-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-xl">Loading scan data...</p>
        </div>
      </div>
    );
  }

  if (error || !scanData) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-4" />
          <p className="text-slate-400 mb-2 text-xl">Scan not found</p>
          {error && <p className="text-slate-500 mb-4 text-sm">{error}</p>}
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/history')}
              className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition"
            >
              Back to History
            </button>
            <button
              onClick={() => navigate('/lab')}
              className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
            >
              New Analysis
            </button>
          </div>
        </div>
      </div>
    );
  }

  const result = scanData.fullResult || {};
  const hasResult = Object.keys(result).length > 0;

  const handleRecalculate = () => {
    navigate('/lab');
  };

  const handleView3D = () => {
    if (result?.lung3D) {
      navigate('/3d-viewer', { 
        state: { 
          lung3D: result.lung3D, 
          previousPath: `/history/${id}` 
        } 
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 pb-24">
      {/* Header */}
      <div className="md:px-16 px-4 py-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/history')}
              className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition px-4 py-2 rounded-lg hover:bg-cyan-900/20"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to History
            </button>
            <div className="h-6 w-px bg-slate-700" />
            <div>
              <h1 className="text-3xl font-bold text-white">Scan Details</h1>
              <p className="text-slate-400 text-sm mt-1">
                {scanData.id} • {scanData.date ? format(new Date(scanData.date), 'MMMM dd, yyyy HH:mm') : 
                  scanData.timestamp ? format(new Date(scanData.timestamp), 'MMMM dd, yyyy HH:mm') : 'Unknown date'}
              </p>
            </div>
          </div>
          <button
            onClick={handleRecalculate}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white font-semibold rounded-xl shadow-lg shadow-cyan-900/40 transition-all hover:scale-105"
          >
            <RefreshCw className="w-5 h-5" />
            Recalculate
          </button>
        </div>

        {hasResult ? (
          <>
            <DiagnosisCard
              diagnosis={result.diagnosis}
              confidence={result.ensembleConfidence || result.confidence}
              type={result.pneumoniaType || result.type}
              severity={result.severity}
            />
            {result.visualizations && (
              <VisualGallery 
                visualizations={result.visualizations} 
                onEnlarge={setEnlargedHeatmap}
              />
            )}
            {result.models && <ModelCarousel models={result.models}/>}
            {result.affectedAreas && (
              <RiskAreaCards 
                affectedAreas={result.affectedAreas} 
                complications={result.complications}
              />
            )}
            {result.infectionPrediction && (
              <InfectionPrediction prediction={result.infectionPrediction} />
            )}
            {result.whatIfScenarios?.length > 0 && (
              <WhatIfScenarios scenarios={result.whatIfScenarios} />
            )}

            {/* Action Buttons Section */}
            <div className="w-full max-w-7xl mx-auto mt-8 mb-8">
              <div className="bg-gradient-to-br from-slate-950/80 via-cyan-950/50 to-slate-950/80 rounded-3xl border-2 border-cyan-800/50 shadow-2xl p-8 backdrop-blur-sm">
                <h3 className="text-2xl font-bold text-cyan-200 mb-6 flex items-center gap-2">
                  <Sparkles className="w-7 h-7" />
                  Additional Research Features
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 3D Model Button */}
                  {result.lung3D && (
                    <button
                      onClick={handleView3D}
                      className="bg-gradient-to-br from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white font-semibold px-6 py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 border border-indigo-500/50"
                    >
                      <Layers className="w-5 h-5" />
                      View 3D Model
                    </button>
                  )}

                  {/* Medical Explanation Button */}
                  {result.medicalExplanation && (
                    <button
                      onClick={() => setShowMedicalExplanation(!showMedicalExplanation)}
                      className={`font-semibold px-6 py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 border ${
                        showMedicalExplanation
                          ? 'bg-gradient-to-br from-emerald-600 to-emerald-800 hover:from-emerald-500 hover:to-emerald-700 text-white border-emerald-500/50'
                          : 'bg-gradient-to-br from-emerald-700/30 to-emerald-800/30 hover:from-emerald-600/40 hover:to-emerald-700/40 text-emerald-300 border-emerald-600/30'
                      }`}
                    >
                      <FileText className="w-5 h-5" />
                      {showMedicalExplanation ? 'Hide' : 'Show'} Medical Report
                    </button>
                  )}

                  {/* Research Papers & Guidelines Button */}
                  {result.medicalGuidelines && (
                    <button
                      onClick={() => setShowMedicalGuidelines(!showMedicalGuidelines)}
                      className={`font-semibold px-6 py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 border ${
                        showMedicalGuidelines
                          ? 'bg-gradient-to-br from-amber-600 to-amber-800 hover:from-amber-500 hover:to-amber-700 text-white border-amber-500/50'
                          : 'bg-gradient-to-br from-amber-700/30 to-amber-800/30 hover:from-amber-600/40 hover:to-amber-700/40 text-amber-300 border-amber-600/30'
                      }`}
                    >
                      <BookOpen className="w-5 h-5" />
                      {showMedicalGuidelines ? 'Hide' : 'Show'} Research Papers
                    </button>
                  )}

                  {/* Recommendations Button */}
                  {result.recommendations && (
                    <button
                      onClick={() => setShowRecommendations(!showRecommendations)}
                      className={`font-semibold px-6 py-4 rounded-xl shadow-lg transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 border ${
                        showRecommendations
                          ? 'bg-gradient-to-br from-cyan-600 to-cyan-800 hover:from-cyan-500 hover:to-cyan-700 text-white border-cyan-500/50'
                          : 'bg-gradient-to-br from-cyan-700/30 to-cyan-800/30 hover:from-cyan-600/40 hover:to-cyan-700/40 text-cyan-300 border-cyan-600/30'
                      }`}
                    >
                      <CheckCircle className="w-5 h-5" />
                      {showRecommendations ? 'Hide' : 'Show'} Recommendations
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Conditionally rendered components with lazy loading */}
            {showMedicalExplanation && result.medicalExplanation && (
              <Suspense fallback={<LoadingFallback />}>
                <MedicalExplanation explanation={result.medicalExplanation} lobeAnalysis={result.lobeAnalysis} />
              </Suspense>
            )}

            {showMedicalGuidelines && result.medicalGuidelines && (
              <Suspense fallback={<LoadingFallback />}>
                <MedicalGuidelines guidelines={result.medicalGuidelines} />
              </Suspense>
            )}

            {showRecommendations && result.recommendations && (
              <Suspense fallback={<LoadingFallback />}>
                <Recommendations recommendations={result.recommendations} />
              </Suspense>
            )}
          </>
        ) : (
          <div className="w-full max-w-4xl mx-auto bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-2 border-cyan-800/50 rounded-3xl py-12 px-12 shadow-2xl backdrop-blur-sm text-center">
            <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Limited Data Available</h2>
            <p className="text-slate-400 mb-6">
              Full analysis results are not available for this scan. Click "Recalculate" to run a new analysis.
            </p>
            <div className="grid grid-cols-2 gap-6 mt-8">
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Status</p>
                <p className="text-lg font-semibold text-white">{scanData.status}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/30">
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-2">Confidence</p>
                <p className="text-lg font-semibold text-white">{scanData.confidence.toFixed(1)}%</p>
              </div>
            </div>
            {scanData.originalImage && (
              <div className="mt-8">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Original X-Ray</p>
                <div className="relative aspect-square max-w-md mx-auto rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
                  <img src={scanData.originalImage} alt="Original" className="w-full h-full object-cover" />
                </div>
              </div>
            )}
          </div>
        )}

        {enlargedHeatmap && (
          <HeatmapViewer 
            visualizations={enlargedHeatmap} 
            onClose={() => setEnlargedHeatmap(null)}
          />
        )}
      </div>
    </div>
  );
};

export default HistoryDetail;

