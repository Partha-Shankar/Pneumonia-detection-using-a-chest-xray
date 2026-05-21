import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GitCompare, FolderOpen } from 'lucide-react';
import TrendChart from '../components/history/TrendChart';
import HistoryRow from '../components/history/HistoryRow';
import CompareModal from '../components/history/CompareModal';

const PatientHistory = () => {
  const navigate = useNavigate();
  const [patientHistoryData, setPatientHistoryData] = useState([]);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedScans, setSelectedScans] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const API_URL = 'http://localhost:5000/api';

  // Load history from backend and sync with localStorage
  const loadHistory = async () => {
    try {
      console.log('🔄 Loading patient history...');
      // First try to load from backend
      const response = await fetch(`${API_URL}/history`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.scans && Array.isArray(data.scans)) {
          // Convert date strings back to Date objects, handle both string and Date
          const historyWithDates = data.scans.map(item => {
            let dateObj;
            try {
              if (item.date) {
                dateObj = typeof item.date === 'string' ? new Date(item.date) : item.date;
              } else if (item.timestamp) {
                dateObj = typeof item.timestamp === 'string' ? new Date(item.timestamp) : item.timestamp;
              } else {
                dateObj = new Date();
              }
            } catch (e) {
              dateObj = new Date();
            }
            return {
              ...item,
              date: dateObj,
              timestamp: item.timestamp || item.date || new Date().toISOString()
            };
          });
          
          console.log(`✅ Loaded ${historyWithDates.length} scans from backend`);
          
          // Sync with localStorage
          try {
            localStorage.setItem('patientHistory', JSON.stringify(data.scans));
          } catch (e) {
            console.warn('Could not save to localStorage:', e);
          }
          
          setPatientHistoryData(historyWithDates);
          return;
        } else {
          console.log('⚠️ Backend returned no scans or invalid data');
        }
      } else {
        console.warn('⚠️ Backend response not OK:', response.status);
      }
      
      // Fallback to localStorage if backend fails
      console.log('📦 Falling back to localStorage...');
      const stored = localStorage.getItem('patientHistory');
      if (stored) {
        try {
          const history = JSON.parse(stored);
          if (Array.isArray(history) && history.length > 0) {
            const historyWithDates = history.map(item => {
              let dateObj;
              try {
                if (item.date) {
                  dateObj = typeof item.date === 'string' ? new Date(item.date) : item.date;
                } else if (item.timestamp) {
                  dateObj = typeof item.timestamp === 'string' ? new Date(item.timestamp) : item.timestamp;
                } else {
                  dateObj = new Date();
                }
              } catch (e) {
                dateObj = new Date();
              }
              return {
                ...item,
                date: dateObj,
                timestamp: item.timestamp || item.date || new Date().toISOString()
              };
            });
            console.log(`✅ Loaded ${historyWithDates.length} scans from localStorage`);
            setPatientHistoryData(historyWithDates);
          } else {
            console.log('📭 No history in localStorage');
            setPatientHistoryData([]);
          }
        } catch (parseError) {
          console.error('❌ Error parsing localStorage data:', parseError);
          setPatientHistoryData([]);
        }
      } else {
        console.log('📭 No history found in localStorage');
        setPatientHistoryData([]);
      }
    } catch (error) {
      console.error('❌ Error loading history:', error);
      // Final fallback to localStorage
      try {
        const stored = localStorage.getItem('patientHistory');
        if (stored) {
          const history = JSON.parse(stored);
          if (Array.isArray(history)) {
            const historyWithDates = history.map(item => ({
              ...item,
              date: typeof item.date === 'string' ? new Date(item.date) : (item.date || new Date()),
              timestamp: item.timestamp || item.date || new Date().toISOString()
            }));
            setPatientHistoryData(historyWithDates);
          } else {
            setPatientHistoryData([]);
          }
        } else {
          setPatientHistoryData([]);
        }
      } catch (localError) {
        console.error('❌ Error loading from localStorage:', localError);
        setPatientHistoryData([]);
      }
    }
  };

  // Load on mount and listen for updates
  useEffect(() => {
    loadHistory();
    
    // Listen for history updates
    const handleHistoryUpdate = () => {
      console.log('History update event received, reloading history...');
      loadHistory();
    };
    
    window.addEventListener('historyUpdated', handleHistoryUpdate);
    
    // Poll for updates every 5 seconds
    const pollInterval = setInterval(loadHistory, 5000);
    
    return () => {
      window.removeEventListener('historyUpdated', handleHistoryUpdate);
      clearInterval(pollInterval);
    };
  }, []);

  const handleSelectScan = (scanId) => {
    setSelectedScans((prev) => {
      if (prev.includes(scanId)) {
        return prev.filter((id) => id !== scanId);
      } else if (prev.length < 2) {
        return [...prev, scanId];
      } else {
        // Replace the first selected with the new one
        return [prev[1], scanId];
      }
    });
  };

  const handleCompare = () => {
    if (selectedScans.length === 2) {
      setShowCompareModal(true);
    }
  };

  const selectedScanData = selectedScans.map((id) =>
    patientHistoryData.find((scan) => scan.id === id)
  );

  // Empty state
  if (!patientHistoryData || patientHistoryData.length === 0) {
    return (
      <div className="min-h-screen pt-28 pb-10 px-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="relative w-48 h-48 mx-auto mb-6">
            {/* Holographic Folder Wireframe */}
            <div className="absolute inset-0 border-2 border-dashed border-cyan-500/30 rounded-2xl animate-pulse" />
            <div className="absolute inset-4 border-2 border-dashed border-cyan-500/20 rounded-2xl animate-pulse" style={{ animationDelay: '0.2s' }} />
            <FolderOpen className="absolute inset-0 m-auto w-24 h-24 text-cyan-500/40" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">No Scan History</h2>
          <p className="text-slate-400 mb-6">Initialize your first scan in the Diagnostic Lab</p>
          <button 
            onClick={() => navigate('/lab')}
            className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-xl shadow-lg shadow-cyan-900/40 transition-all"
          >
            Go to Diagnostic Lab
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Patient History</h1>
            <p className="text-slate-400">Longitudinal scan analysis and recovery tracking</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500 uppercase tracking-wider mb-1">Total Scans</p>
            <p className="text-3xl font-bold text-cyan-400 font-mono">{patientHistoryData.length}</p>
          </div>
        </motion.div>

        {/* Trend Chart - Top 40% */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <TrendChart
            data={patientHistoryData}
            hoveredIndex={hoveredIndex}
            setHoveredIndex={setHoveredIndex}
          />
        </motion.div>

        {/* Data Registry Header */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between"
        >
          <h2 className="text-2xl font-bold text-white">Scan Registry</h2>
          {selectedScans.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-400">
                {selectedScans.length} scan{selectedScans.length > 1 ? 's' : ''} selected
              </span>
              {selectedScans.length === 2 && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  onClick={handleCompare}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-xl shadow-lg shadow-cyan-900/40 transition-all"
                >
                  <GitCompare className="w-4 h-4" />
                  Compare Scans
                </motion.button>
              )}
            </div>
          )}
        </motion.div>

        {/* Glass Data Registry - Bottom 60% */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          {patientHistoryData.map((scan, index) => (
            <HistoryRow
              key={scan.id}
              scan={scan}
              isHovered={hoveredIndex === index}
              onHover={() => setHoveredIndex(index)}
              isSelected={selectedScans.includes(scan.id)}
              onSelect={() => handleSelectScan(scan.id)}
              onViewDetail={() => navigate(`/history/${scan.id}`)}
            />
          ))}
        </motion.div>

        {/* Floating Action Button for Compare (Alternative Position) */}
        <AnimatePresence>
          {selectedScans.length === 2 && (
            <motion.button
              initial={{ scale: 0, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0, y: 100 }}
              onClick={handleCompare}
              className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-full flex items-center justify-center shadow-2xl shadow-cyan-900/60 hover:scale-110 transition-transform z-40"
            >
              <GitCompare className="w-7 h-7 text-white" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Compare Modal */}
      {showCompareModal && (
        <CompareModal
          scans={selectedScanData}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </div>
  );
};

export default PatientHistory;