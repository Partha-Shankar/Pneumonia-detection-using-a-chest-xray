import React, { useState, lazy, Suspense, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AlertCircle, Heart, Layers, FileText, BookOpen, CheckCircle, Sparkles, ExternalLink } from "lucide-react";
import Banner from "../components/diagnostic/Banner";
import UploadCard from "../components/diagnostic/UploadCard";
import DiagnosisCard from "../components/diagnostic/DiagnosisCard";
import VisualGallery from "../components/diagnostic/VisualGallery";
import HeatmapViewer from "../components/diagnostic/HeatmapViewer";
import ModelCarousel from "../components/diagnostic/ModelCarousel";
import RiskAreaCards from "../components/diagnostic/RiskAreaCards";
import InfectionPrediction from "../components/diagnostic/InfectionPrediction";
import WhatIfScenarios from "../components/diagnostic/WhatIfScenarios";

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

const API_URL = 'http://localhost:5000/api';

const DiagnosticLab = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [lastResultId, setLastResultId] = useState(null);
  const [fileObject, setFileObject] = useState(null);
  const [fileURL, setFileURL] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [enlargedHeatmap, setEnlargedHeatmap] = useState(null);
  
  // State for conditional rendering of features
  const [showMedicalExplanation, setShowMedicalExplanation] = useState(false);
  const [showMedicalGuidelines, setShowMedicalGuidelines] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Restore last result from localStorage when component mounts (if returning from 3D viewer)
  useEffect(() => {
    // Check if we have a result ID in location state (from 3D viewer)
    const resultId = location.state?.resultId;
    if (resultId) {
      try {
        const stored = localStorage.getItem('patientHistory');
        if (stored) {
          const history = JSON.parse(stored);
          const lastScan = history.find(item => item.id === resultId);
          if (lastScan && lastScan.fullResult) {
            setResult(lastScan.fullResult);
            setLastResultId(resultId);
            if (lastScan.base64Image) {
              setFileURL(lastScan.base64Image);
            }
          }
        }
      } catch (error) {
        console.error('Error restoring result:', error);
      }
    }
  }, [location.state]);

  const saveToLocalStorage = (result, fileURL, base64Image, scanIdFromBackend = null) => {
    try {
      // Use scanId from backend if provided, otherwise generate one
      const id = scanIdFromBackend || `SCN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const timestamp = new Date().toISOString();
      
      // Extract visualization images - prioritize overlay as it's the main heatmap
      const heatmapImage = result.visualizations?.overlay || 
                          result.visualizations?.heatmap || 
                          result.visualizations?.gradcam || 
                          '';
      const originalImage = base64Image || fileURL;
      
      // Create history entry
      const historyEntry = {
        id,
        date: new Date().toISOString(),
        timestamp,
        status: result.diagnosis === 'PNEUMONIA DETECTED' ? 'PNEUMONIA' : 
                result.diagnosis === 'NORMAL' ? 'NORMAL' : 'IMPROVING',
        confidence: parseFloat(result.ensembleConfidence || result.confidence || 0),
        severity: result.severity || 'None',
        type: result.pneumoniaType || result.type || 'Unknown',
        originalImage: originalImage,
        heatmapImage: heatmapImage,
        aiNotes: result.medicalExplanation?.summary || result.medicalExplanation || 'AI analysis completed.',
        doctorNotes: 'No doctor notes yet.',
        // Save full result data for detail view
        fullResult: result,
        base64Image: base64Image
      };
      
      // Get existing history
      const existingHistory = JSON.parse(localStorage.getItem('patientHistory') || '[]');
      
      // Remove any duplicate with same ID
      const filteredHistory = existingHistory.filter(item => item.id !== id);
      
      // Add new entry at the beginning
      const updatedHistory = [historyEntry, ...filteredHistory];
      
      // Save to localStorage
      localStorage.setItem('patientHistory', JSON.stringify(updatedHistory));
      
      // Dispatch custom event to notify PatientHistory page
      window.dispatchEvent(new CustomEvent('historyUpdated', { detail: historyEntry }));
      
      console.log('✅ Saved to localStorage with ID:', id);
      return id;
    } catch (error) {
      console.error('❌ Error saving to localStorage:', error);
      return null;
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileObject(file);
    const fileURL = URL.createObjectURL(file);
    setFileURL(fileURL);
    setResult(null); 
    setError(null);
    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result;
        const resp = await fetch(`${API_URL}/analyze`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64, saveToHistory: true })
        });
        if (!resp.ok) throw new Error("API error. Is backend running?");
        const data = await resp.json();
        if (!data.success) throw new Error(data.error || "Unknown API error");
        setResult(data);
        
        // Get scanId from backend response (backend generates it)
        const scanId = data.scanId || `SCN-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        
        // Save to localStorage with backend scanId
        const savedId = saveToLocalStorage(data, fileURL, base64, scanId);
        setLastResultId(savedId || scanId);
        
        // Sync with backend - fetch updated history
        try {
          const historyResp = await fetch(`${API_URL}/history`);
          if (historyResp.ok) {
            const historyData = await historyResp.json();
            if (historyData.success && historyData.scans) {
              // Update localStorage with backend data (backend is source of truth)
              localStorage.setItem('patientHistory', JSON.stringify(historyData.scans));
              window.dispatchEvent(new CustomEvent('historyUpdated'));
              console.log('✅ Synced with backend history:', historyData.scans.length, 'scans');
            }
          }
        } catch (syncErr) {
          console.warn('⚠️ Could not sync with backend history:', syncErr);
        }
        
        // Show a notification that scan is saved and can be viewed
        console.log(`✅ Scan saved with ID: ${scanId}. Navigate to /history/${scanId} to view full results.`);
      };
      reader.onerror = err => setError('Could not read file');
      reader.readAsDataURL(file);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFileObject(null); 
    setFileURL(null); 
    setResult(null); 
    setError(null);
    setEnlargedHeatmap(null);
    setShowMedicalExplanation(false);
    setShowMedicalGuidelines(false);
    setShowRecommendations(false);
  };

  const handleView3D = () => {
    if (result?.lung3D) {
      navigate('/3d-viewer', { 
        state: { 
          lung3D: result.lung3D, 
          previousPath: '/lab',
          resultId: lastResultId // Pass result ID so we can restore it when coming back
        } 
      });
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-tr from-slate-950 via-cyan-950 to-slate-950 pb-24">
      <Banner />

      <div className="md:px-16 px-4 py-10 max-w-7xl mx-auto flex flex-col items-center">
        <UploadCard isLoading={isLoading} fileURL={fileURL} onChange={handleUpload} />

        {error && (
          <div className="bg-gradient-to-r from-rose-900/50 to-rose-800/50 text-rose-200 px-6 py-5 rounded-2xl border-2 border-rose-500 font-semibold mb-8 max-w-xl mx-auto shadow-xl backdrop-blur-sm">
            <AlertCircle className="inline mr-2 w-5 h-5"/> {error}
          </div>
        )}

        {result && (
          <>
            <DiagnosisCard
              diagnosis={result.diagnosis}
              confidence={result.ensembleConfidence}
              type={result.pneumoniaType}
              severity={result.severity}
            />
            <VisualGallery 
              visualizations={result.visualizations} 
              onEnlarge={setEnlargedHeatmap}
            />
            <ModelCarousel models={result.models}/>
            <RiskAreaCards 
              affectedAreas={result.affectedAreas} 
              complications={result.complications}
            />
            {result.infectionPrediction && (
              <InfectionPrediction prediction={result.infectionPrediction} />
            )}
            {result.whatIfScenarios?.length > 0 && (
              <WhatIfScenarios scenarios={result.whatIfScenarios} />
            )}

            {/* Action Buttons Section - Load features on demand */}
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
                <p className="text-xs text-slate-400 mt-4 text-center">
                  Click buttons above to load additional research features. This improves performance by loading only what you need.
                </p>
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
        )}

        {enlargedHeatmap && (
          <HeatmapViewer 
            visualizations={enlargedHeatmap} 
            onClose={() => setEnlargedHeatmap(null)}
          />
        )}

        {result && (
          <div className="flex items-center gap-4 mt-12">
            {lastResultId && (
              <button
                onClick={() => navigate(`/history/${lastResultId}`)}
                className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white font-bold px-8 py-4 rounded-full shadow-2xl text-lg hover:scale-105 transition-all duration-300 hover:shadow-indigo-900/50 flex items-center gap-2"
              >
                <FileText className="w-5 h-5" />
                View Full Results
              </button>
            )}
            <button
              onClick={handleReset}
              className="bg-gradient-to-r from-cyan-700 via-cyan-800 to-cyan-900 text-white font-bold px-12 py-4 rounded-full shadow-2xl text-lg hover:scale-105 transition-all duration-300 hover:shadow-cyan-900/50"
            >
              Start New Analysis
            </button>
          </div>
        )}
      </div>
      
      <footer className="text-center pt-12 pb-8 text-slate-500">
        <p className="mb-3 flex gap-2 items-center justify-center text-emerald-400 font-semibold text-lg">
  
          React Js 
        </p>
        <p className="text-sm opacity-70 mb-2">
          Advanced Multi-Model Ensemble | Research-Grade Grad-CAM++ | Clinical Risk Assessment
        </p>
        <p className="text-xs opacity-50">
          Done by Partha Shankar,Manmeeth,Pavitra,Manikanta
        </p>
      </footer>
    </div>
  );
};

export default DiagnosticLab;
