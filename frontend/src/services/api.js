// API Service layer for CHIPMIND AI Frontend
// Modular and ready for future backend endpoints via VITE_API_BASE_URL
// Strict separation: React components consume getChipData() API response

import {
  initialRTL,
  optimizedRTL,
  aiAnalysisData,
  initialPipelineStages,
  mockParsedChipData,
  mockBeforeChipData,
  mockPPA,
  mockIterationsHistory
} from '../data/mockData.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Helper for simulated API latency
const simulateLatency = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Fetch structured 3D Chip JSON payload from EDA backend
 * Frontend pipeline: EDA Backend -> Structured JSON -> API -> React -> Three.js -> 3D CHIP
 */
export async function getChipData(runId = 'run_001', isBefore = false) {
  // When real API endpoint is active:
  // const response = await fetch(`${API_BASE_URL}/chip/${runId}${isBefore ? '?type=before' : ''}`);
  // return await response.json();
  
  await simulateLatency(200);
  return {
    success: true,
    run_id: runId,
    ...(isBefore ? mockBeforeChipData : mockParsedChipData)
  };
}

/**
 * Fetch initial RTL design details
 */
export async function getDesign() {
  await simulateLatency(200);
  return {
    success: true,
    data: initialRTL,
    optimized: optimizedRTL
  };
}

/**
 * Upload a new Verilog/SystemVerilog RTL file
 */
export async function uploadDesign(fileData) {
  await simulateLatency(500);
  return {
    success: true,
    message: `Design ${fileData?.name || 'ALU.v'} uploaded successfully.`,
    data: {
      filename: fileData?.name || 'ALU.v',
      filesize: fileData?.size ? `${(fileData.size / 1024).toFixed(1)} KB` : '14.8 KB',
      filetype: 'Verilog RTL',
      linesOfCode: 284,
      moduleName: 'alu_32bit_top'
    }
  };
}

/**
 * Trigger AI optimization logic simulation
 */
export async function startOptimization(params = {}) {
  await simulateLatency(800);
  return {
    success: true,
    status: 'OPTIMIZATION_STARTED',
    runId: 'RUN-001',
    analysis: aiAnalysisData,
    optimizedRTL: optimizedRTL
  };
}

/**
 * Fetch current status of all 8 pipeline stages
 */
export async function getPipelineStatus() {
  await simulateLatency(150);
  return {
    success: true,
    runId: 'RUN-001',
    overallStatus: 'COMPLETED',
    stages: initialPipelineStages
  };
}

/**
 * Fetch specific Yosys synthesis status & log reports
 */
export async function getYosysStatus() {
  await simulateLatency(200);
  const stage = initialPipelineStages.find(s => s.id === 'stage_yosys');
  return {
    success: true,
    stage: stage,
    metrics: {
      cellCount: 916,
      gateTypes: { nand2: 412, nor2: 280, dfxtp: 128, fa: 96 }
    }
  };
}

/**
 * Fetch specific OpenROAD physical placement status
 */
export async function getOpenROADStatus() {
  await simulateLatency(200);
  const stage = initialPipelineStages.find(s => s.id === 'stage_openroad');
  return {
    success: true,
    stage: stage,
    metrics: {
      dieArea: '100x100 um',
      utilization: '72%',
      maxSkew: '42ps',
      drcViolations: 0
    }
  };
}

/**
 * Fetch generated DEF file content or metadata
 */
export async function getDEF() {
  await simulateLatency(250);
  return {
    success: true,
    filename: 'ALU_OPTIMIZED.def',
    version: '5.8',
    unitsPerMicron: 1000,
    componentsCount: 916,
    netsCount: 1042,
    rawPreview: `VERSION 5.8 ;\nNAMESCASESENSITIVE ON ;\nDIVIDERCHAR "/" ;\nBUSBITCHARS "[]" ;\nDESIGN alu_32bit_top_opt ;\nUNITS DISTANCE MICRONS 1000 ;\nDIEAREA ( 0 0 ) ( 100000 100000 ) ;\n...`
  };
}

/**
 * Fetch parsed 3D chip JSON geometry (used by Three.js renderer)
 */
export async function getParsedChipData(isBefore = false) {
  return getChipData('run_001', isBefore);
}

/**
 * Fetch current PPA metrics (Power, Performance, Area, Congestion)
 */
export async function getChipMetrics() {
  await simulateLatency(150);
  return {
    success: true,
    metrics: mockPPA
  };
}

/**
 * Fetch historical optimization runs and iterations
 */
export async function getOptimizationHistory() {
  await simulateLatency(250);
  return {
    success: true,
    iterations: mockIterationsHistory
  };
}

export default {
  getChipData,
  getDesign,
  uploadDesign,
  startOptimization,
  getPipelineStatus,
  getYosysStatus,
  getOpenROADStatus,
  getDEF,
  getParsedChipData,
  getChipMetrics,
  getOptimizationHistory
};
