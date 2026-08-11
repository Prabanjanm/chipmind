// CHIPMIND AI - Centralized API Service Layer
// Clean abstraction layer designed to interface with FastAPI backend or local mock engine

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

// API Base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Helper to simulate asynchronous API delay
const simulateDelay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Fetch top-level PPA Dashboard metrics
 */
export async function getDashboardMetrics() {
  await simulateDelay(250);
  return { ...MOCK_DASHBOARD_METRICS };
}

/**
 * Fetch optimization history / PPA trend timeline
 */
export async function getPPAHistory() {
  await simulateDelay(200);
  return [...MOCK_PPA_HISTORY];
}

/**
 * Fetch recent optimization runs list
 */
export async function getOptimizationRuns() {
  await simulateDelay(300);
  return [...MOCK_OPTIMIZATION_RUNS];
}

/**
 * Fetch current AI Agent optimization status and activity log
 */
export async function getOptimizationStatus() {
  await simulateDelay(200);
  return { ...MOCK_AI_STATUS };
}

/**
 * Fetch latest Gemini AI optimization recommendation
 */
export async function getRecommendation() {
  await simulateDelay(250);
  return { ...MOCK_GEMINI_RECOMMENDATION };
}

/**
 * Upload RTL design file and setup target constraints
 * @param {FormData | Object} uploadData 
 */
export async function uploadDesign(uploadData) {
  await simulateDelay(400);
  return {
    success: true,
    designId: `des-${Math.floor(1000 + Math.random() * 9000)}`,
    designName: uploadData.designName || 'custom_rtl_module.v',
    uploadedAt: new Date().toISOString(),
    message: 'RTL design successfully validated and cached for synthesis'
  };
}

/**
 * Run EDA synthesis and PPA analysis simulation
 * @param {Object} params - { designId, designName, targetArea, targetTiming, targetPower }
 * @param {Function} onProgressStep - Optional callback to update progress step in UI
 */
export async function runAnalysis(params, onProgressStep) {
  const steps = [...MOCK_UPLOAD_ANALYSIS_STEPS];
  
  for (let i = 0; i < steps.length; i++) {
    if (onProgressStep) {
      onProgressStep(i + 1, steps[i].name);
    }
    // Simulate EDA synthesis delay per step
    await simulateDelay(600);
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
 * Apply AI Gemini Optimization strategy to current RTL iteration
 * @param {Object} params - { iteration, strategyName, currentMetrics }
 */
export async function applyOptimization(params = {}) {
  await simulateDelay(700);

  // Compute improved PPA metrics
  const currentIter = params.iteration || 4;
  const newIterationNum = currentIter + 1;
  
  const updatedArea = Math.round(9200 * 1.04); // +4% area due to pipeline flops
  const updatedTiming = Number((6.1 * 0.82).toFixed(2)); // -18% timing delay improvement!
  const updatedPower = Number((3.2 * 0.93).toFixed(2)); // -7% power saving
  const updatedCongestion = 16; // reduced congestion

  const newIterationData = {
    iteration: `Iter ${newIterationNum}`,
    area: updatedArea,
    timing: updatedTiming,
    power: updatedPower,
    congestion: updatedCongestion,
    strategy: params.strategyName || 'ALU 2-Stage Pipelining & Clock Gating'
  };

  return {
    success: true,
    newIteration: newIterationData,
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
  };
}

/**
 * Fetch Floorplan layout modules & critical paths for SVG renderer
 */
export async function getFloorplan() {
  await simulateDelay(200);
  return {
    modules: [...MOCK_FLOORPLAN_MODULES],
    timingPath: { ...MOCK_TIMING_CRITICAL_PATH },
    congestionMap: [...MOCK_CONGESTION_HOTSPOTS]
  };
}

export default {
  getDashboardMetrics,
  getPPAHistory,
  getOptimizationRuns,
  getOptimizationStatus,
  getRecommendation,
  uploadDesign,
  runAnalysis,
  applyOptimization,
  getFloorplan,
  API_BASE_URL
};
