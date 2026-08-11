// CHIPMIND AI - Centralized API Service Layer
// API-Ready Service Layer with Graceful Mock Data Fallback
// Configured to use environment variable: VITE_API_URL

import {
  MOCK_DASHBOARD_METRICS,
  MOCK_PPA_HISTORY,
  MOCK_OPTIMIZATION_RUNS,
  MOCK_AI_STATUS,
  MOCK_GEMINI_RECOMMENDATION,
  MOCK_FLOORPLAN_MODULES,
  MOCK_TIMING_CRITICAL_PATH,
  MOCK_CONGESTION_HOTSPOTS,
  MOCK_UPLOAD_ANALYSIS_STEPS
} from '../data/mockData';

// API Base URL from environment variables (defaults to http://localhost:8000)
export const API_BASE_URL = 
  import.meta.env.VITE_API_URL || 
  import.meta.env.VITE_API_BASE_URL || 
  'http://localhost:8000';

// Helper to simulate asynchronous delay when using fallback
const simulateDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generic fetch wrapper with graceful fallback to mock data
 */
async function fetchWithFallback(url, options = {}, fallbackData) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      return data;
    }
    console.warn(`[CHIPMIND API] Server returned ${response.status} for ${url}. Falling back to mock data.`);
  } catch (error) {
    console.warn(`[CHIPMIND API] Backend endpoint unavailable at ${url} (${error.message}). Utilizing mock data engine.`);
  }

  // Graceful fallback
  await simulateDelay(250);
  return typeof fallbackData === 'function' ? fallbackData() : fallbackData;
}

/**
 * 1. Upload Design / PDF File
 * Endpoint: POST /api/v1/designs/upload
 */
export async function uploadDesign(fileData) {
  const url = `${API_BASE_URL}/api/v1/designs/upload`;

  let body;
  let headers = {};

  if (fileData instanceof FormData) {
    body = fileData;
  } else {
    const formData = new FormData();
    if (fileData.selectedFile) {
      formData.append('file', fileData.selectedFile);
    }
    formData.append('designName', fileData.designName || 'custom_design');
    if (fileData.targetArea) formData.append('targetArea', fileData.targetArea);
    if (fileData.targetTiming) formData.append('targetTiming', fileData.targetTiming);
    if (fileData.targetPower) formData.append('targetPower', fileData.targetPower);
    if (fileData.clockFreq) formData.append('clockFreq', fileData.clockFreq);
    if (fileData.techNode) formData.append('techNode', fileData.techNode);
    body = formData;
  }

  const fallback = () => ({
    success: true,
    designId: `des-${Math.floor(1000 + Math.random() * 9000)}`,
    designName: fileData.designName || (fileData.selectedFile ? fileData.selectedFile.name : 'design_module.v'),
    fileType: fileData.selectedFile ? fileData.selectedFile.name.split('.').pop().toUpperCase() : 'VERILOG',
    uploadedAt: new Date().toISOString(),
    message: 'Design file successfully uploaded & processed by CHIPMIND ingestion service'
  });

  return fetchWithFallback(url, { method: 'POST', body, headers }, fallback);
}

/**
 * 2. Start Analysis
 * Endpoint: POST /api/v1/designs/analyze
 */
export async function startAnalysis(params = {}) {
  const url = `${API_BASE_URL}/api/v1/designs/analyze`;

  const fallback = () => ({
    success: true,
    jobId: `job-${Math.floor(5000 + Math.random() * 5000)}`,
    designId: params.designId || 'des-1001',
    status: 'ANALYSIS_STARTED',
    message: 'Synthesis & STA analysis pipeline initialized'
  });

  return fetchWithFallback(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  }, fallback);
}

/**
 * 3. Get Analysis Result
 * Endpoint: GET /api/v1/designs/{designId}/analysis
 */
export async function getAnalysisResult(designId = 'default') {
  const url = `${API_BASE_URL}/api/v1/designs/${designId}/analysis`;

  const fallback = () => ({
    success: true,
    designId,
    metrics: { ...MOCK_DASHBOARD_METRICS },
    steps: [...MOCK_UPLOAD_ANALYSIS_STEPS],
    completed: true,
    timestamp: new Date().toISOString()
  });

  return fetchWithFallback(url, { method: 'GET' }, fallback);
}

/**
 * 4. Get Optimization Result
 * Endpoint: GET /api/v1/optimization/{designId}/results
 */
export async function getOptimizationResult(designId = 'default') {
  const url = `${API_BASE_URL}/api/v1/optimization/${designId}/results`;

  const fallback = () => ({
    success: true,
    designId,
    metrics: { ...MOCK_DASHBOARD_METRICS },
    recommendation: { ...MOCK_GEMINI_RECOMMENDATION },
    history: [...MOCK_PPA_HISTORY],
    status: { ...MOCK_AI_STATUS }
  });

  return fetchWithFallback(url, { method: 'GET' }, fallback);
}

/**
 * Fetch top-level Dashboard metrics
 */
export async function getDashboardMetrics() {
  const url = `${API_BASE_URL}/api/v1/dashboard/metrics`;
  return fetchWithFallback(url, { method: 'GET' }, () => ({ ...MOCK_DASHBOARD_METRICS }));
}

/**
 * Fetch optimization PPA history
 */
export async function getPPAHistory() {
  const url = `${API_BASE_URL}/api/v1/optimization/history`;
  return fetchWithFallback(url, { method: 'GET' }, () => [...MOCK_PPA_HISTORY]);
}

/**
 * Fetch recent optimization runs
 */
export async function getOptimizationRuns() {
  const url = `${API_BASE_URL}/api/v1/optimization/runs`;
  return fetchWithFallback(url, { method: 'GET' }, () => [...MOCK_OPTIMIZATION_RUNS]);
}

/**
 * Fetch AI Agent optimization status
 */
export async function getOptimizationStatus() {
  const url = `${API_BASE_URL}/api/v1/agents/status`;
  return fetchWithFallback(url, { method: 'GET' }, () => ({ ...MOCK_AI_STATUS }));
}

/**
 * Fetch latest Gemini AI recommendation
 */
export async function getRecommendation() {
  const url = `${API_BASE_URL}/api/v1/recommendation`;
  return fetchWithFallback(url, { method: 'GET' }, () => ({ ...MOCK_GEMINI_RECOMMENDATION }));
}

/**
 * Apply AI Gemini Optimization strategy
 */
export async function applyOptimization(params = {}) {
  const url = `${API_BASE_URL}/api/v1/optimization/apply`;

  const currentIter = params.iteration || 4;
  const newIterationNum = currentIter + 1;
  const updatedArea = Math.round(9200 * 1.04);
  const updatedTiming = Number((6.1 * 0.82).toFixed(2));
  const updatedPower = Number((3.2 * 0.93).toFixed(2));
  const updatedCongestion = 16;

  const fallback = () => ({
    success: true,
    newIteration: {
      iteration: `Iter ${newIterationNum}`,
      area: updatedArea,
      timing: updatedTiming,
      power: updatedPower,
      congestion: updatedCongestion,
      strategy: params.strategyName || 'ALU 2-Stage Pipelining & Clock Gating'
    },
    newMetrics: {
      area: { current: updatedArea, previous: 9200, unit: 'µm²', improvement: -4.0 },
      timing: { current: updatedTiming, previous: 6.1, unit: 'ns', improvement: 18.0 },
      power: { current: updatedPower, previous: 3.2, unit: 'W', improvement: 7.0 },
      congestion: { current: updatedCongestion, previous: 18, unit: '%', improvement: 11.1 }
    },
    updatedRecommendation: {
      id: `rec-iter-${newIterationNum}`,
      problem: 'Minor routing bottleneck detected on AXI4 Interconnect crossbar arbiter wires.',
      priority: 'MEDIUM',
      recommendation: 'Apply pin swapping on AXI crossbar multiplexer input nets.',
      reasoning: 'Reordering multiplexer input pins places highest-frequency request lines on lower capacitance nets, lowering wire delay.',
      expectedImpact: [
        { metric: 'Timing', change: '-5%', positive: true, note: '5.0ns → 4.75ns' },
        { metric: 'Congestion', change: '-12%', positive: true, note: '16% → 14%' }
      ],
      suggestedAction: 'Execute wire routing optimization pass on AXI4 bus matrix'
    },
    message: `Iteration ${newIterationNum} applied successfully! Timing improved by 18%.`
  });

  return fetchWithFallback(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  }, fallback);
}

/**
 * Legacy wrapper function for runAnalysis simulation
 */
export async function runAnalysis(params, onProgressStep) {
  const steps = [...MOCK_UPLOAD_ANALYSIS_STEPS];
  for (let i = 0; i < steps.length; i++) {
    if (onProgressStep) {
      onProgressStep(i + 1, steps[i].name);
    }
    await simulateDelay(500);
  }

  return {
    success: true,
    designName: params.designName || 'riscv_core_top.v',
    metrics: {
      area: { current: Number(params.targetArea) || 9200, unit: 'µm²' },
      timing: { current: Number(params.targetTiming) || 6.1, unit: 'ns' },
      power: { current: Number(params.targetPower) || 3.2, unit: 'W' },
      congestion: { current: 18, unit: '%' }
    },
    message: 'Analysis completed successfully. Generated PPA baseline metrics.'
  };
}

/**
 * Fetch Floorplan layout modules & critical paths for SVG renderer
 */
export async function getFloorplan() {
  const url = `${API_BASE_URL}/api/v1/visualization/floorplan`;
  return fetchWithFallback(url, { method: 'GET' }, () => ({
    modules: [...MOCK_FLOORPLAN_MODULES],
    timingPath: { ...MOCK_TIMING_CRITICAL_PATH },
    congestionMap: [...MOCK_CONGESTION_HOTSPOTS]
  }));
}

export default {
  uploadDesign,
  startAnalysis,
  getAnalysisResult,
  getOptimizationResult,
  getDashboardMetrics,
  getPPAHistory,
  getOptimizationRuns,
  getOptimizationStatus,
  getRecommendation,
  applyOptimization,
  runAnalysis,
  getFloorplan,
  API_BASE_URL
};
