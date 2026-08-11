import React, { createContext, useContext, useState, useEffect } from 'react';
import * as api from '../services/api';
import { MOCK_PROJECTS } from '../data/mockData';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [projects, setProjects] = useState(MOCK_PROJECTS);
  const [selectedProject, setSelectedProject] = useState(MOCK_PROJECTS[0]);
  const [metrics, setMetrics] = useState(null);
  const [ppaHistory, setPpaHistory] = useState([]);
  const [optimizationRuns, setOptimizationRuns] = useState([]);
  const [aiStatus, setAiStatus] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  // Toast Handler
  const addToast = (message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, duration);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Initial Data Loading
  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoading(true);
        const [dashMetrics, history, runs, status, rec] = await Promise.all([
          api.getDashboardMetrics(),
          api.getPPAHistory(),
          api.getOptimizationRuns(),
          api.getOptimizationStatus(),
          api.getRecommendation(),
        ]);

        setMetrics(dashMetrics);
        setPpaHistory(history);
        setOptimizationRuns(runs);
        setAiStatus(status);
        setRecommendation(rec);
      } catch (err) {
        console.error('Failed to load CHIPMIND data:', err);
        addToast('Error initializing chip data dashboard', 'error');
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Handle Apply Optimization Action
  const applyCurrentOptimization = async () => {
    try {
      addToast('Applying Gemini AI optimization transform...', 'info');
      
      const currentIterNum = ppaHistory.length ? ppaHistory.length : 4;
      const res = await api.applyOptimization({
        iteration: currentIterNum,
        strategyName: recommendation ? recommendation.recommendation : 'ALU Pipelining Transformation',
        currentMetrics: metrics
      });

      if (res.success) {
        // Append new iteration to timeline
        setPpaHistory(prev => [...prev, res.newIteration]);
        
        // Update metric state with improved values
        setMetrics(prev => ({
          area: {
            ...prev.area,
            current: res.newMetrics.area.current,
            previous: prev.area.current,
            improvement: -4.0,
            sparkline: [...prev.area.sparkline, res.newMetrics.area.current]
          },
          timing: {
            ...prev.timing,
            current: res.newMetrics.timing.current,
            previous: prev.timing.current,
            improvement: 18.0,
            sparkline: [...prev.timing.sparkline, res.newMetrics.timing.current]
          },
          power: {
            ...prev.power,
            current: res.newMetrics.power.current,
            previous: prev.power.current,
            improvement: 7.0,
            sparkline: [...prev.power.sparkline, res.newMetrics.power.current]
          },
          congestion: {
            ...prev.congestion,
            current: res.newMetrics.congestion.current,
            previous: prev.congestion.current,
            improvement: 11.1,
            sparkline: [...prev.congestion.sparkline, res.newMetrics.congestion.current]
          }
        }));

        // Update recommendation to next iteration
        setRecommendation(res.updatedRecommendation);

        // Add log entry to AI Status
        setAiStatus(prev => ({
          ...prev,
          iteration: currentIterNum + 1,
          agentActivity: [
            {
              timestamp: new Date().toLocaleTimeString(),
              agent: 'Gemini Optimization Agent',
              action: `Applied ${res.newIteration.strategy}. Timing improved to ${res.newIteration.timing}ns`,
              status: 'completed'
            },
            ...prev.agentActivity
          ]
        }));

        // Add to optimization runs list
        const newRun = {
          runId: `RUN-${Math.floor(8922 + Math.random() * 100)}`,
          designName: selectedProject.name,
          timestamp: 'Just now',
          strategy: res.newIteration.strategy,
          status: 'Completed',
          ppaImprovement: '+18.0%',
          iterations: currentIterNum + 1
        };

        setOptimizationRuns(prev => [newRun, ...prev]);

        addToast(res.message, 'success');
      }
    } catch (err) {
      console.error('Optimization error:', err);
      addToast('Failed to execute optimization pass', 'error');
    }
  };

  // Handle Design Ingestion & Analysis Workflow
  const handleUploadAndAnalyze = async (uploadData, onProgress) => {
    try {
      addToast(`Uploading design document for ${uploadData.designName}...`, 'info');
      
      // 1. Upload Design File
      const uploadRes = await api.uploadDesign(uploadData);
      
      // 2. Start Analysis
      await api.startAnalysis({
        designId: uploadRes.designId,
        designName: uploadData.designName,
        targetArea: uploadData.targetArea,
        targetTiming: uploadData.targetTiming,
        targetPower: uploadData.targetPower
      });

      // 3. Run Analysis Progress & Get Result
      const analysisRes = await api.runAnalysis({
        designId: uploadRes.designId,
        designName: uploadData.designName,
        targetArea: uploadData.targetArea,
        targetTiming: uploadData.targetTiming,
        targetPower: uploadData.targetPower
      }, onProgress);

      const result = await api.getAnalysisResult(uploadRes.designId);

      // Create new project entry
      const fileExt = uploadData.selectedFile ? uploadData.selectedFile.name.split('.').pop().toUpperCase() : 'RTL';
      const newProj = {
        id: uploadRes.designId,
        name: uploadData.designName,
        technology: uploadData.techNode || 'SkyWater 130nm',
        clockFreq: uploadData.clockFreq ? `${uploadData.clockFreq} MHz` : '250 MHz',
        status: 'Optimizing',
        type: fileExt
      };

      setProjects(prev => [newProj, ...prev]);
      setSelectedProject(newProj);
      addToast(`Synthesis & Analysis completed for ${newProj.name}! Baseline design loaded.`, 'success');

      return analysisRes;
    } catch (err) {
      console.error('Upload analysis failed:', err);
      addToast('Design ingestion or analysis failed. Please check constraints.', 'error');
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        projects,
        selectedProject,
        setSelectedProject,
        metrics,
        ppaHistory,
        optimizationRuns,
        aiStatus,
        recommendation,
        loading,
        toasts,
        addToast,
        removeToast,
        applyCurrentOptimization,
        handleUploadAndAnalyze,
        uploadDesign: api.uploadDesign,
        startAnalysis: api.startAnalysis,
        getAnalysisResult: api.getAnalysisResult,
        getOptimizationResult: api.getOptimizationResult
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
