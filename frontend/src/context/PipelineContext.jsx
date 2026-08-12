import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  initialRTL,
  optimizedRTL,
  initialPipelineStages,
  mockParsedChipData,
  mockBeforeChipData,
  mockPPA,
  mockIterationsHistory
} from '../data/mockData.js';

const PipelineContext = createContext(null);

export function PipelineProvider({ children }) {
  const [runId, setRunId] = useState('RUN-001');
  const [pipelineStatus, setPipelineStatus] = useState('OPTIMIZATION COMPLETE');
  const [aiStatus, setAiStatus] = useState('ACTIVE');
  const [design, setDesign] = useState(initialRTL);
  const [optimizedDesign, setOptimizedDesign] = useState(optimizedRTL);
  
  const [stages, setStages] = useState(initialPipelineStages);
  const [activeStageId, setActiveStageId] = useState('stage_threejs');
  
  const [chipData, setChipData] = useState(mockParsedChipData);
  const [beforeChipData] = useState(mockBeforeChipData);
  const [selectedModule, setSelectedModule] = useState(mockParsedChipData.modules[0]); // default to ALU
  
  // 3D View Settings
  const [viewMode, setViewMode] = useState('normal'); // 'normal' | 'timing' | 'congestion' | 'area'
  const [showCriticalPath, setShowCriticalPath] = useState(true);
  const [showCongestion, setShowCongestion] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [wireVisibility, setWireVisibility] = useState(true);

  // Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStepMessage, setSimulationStepMessage] = useState('');

  // PPA metrics
  const [ppaMetrics, setPpaMetrics] = useState(mockPPA);
  const [iterations] = useState(mockIterationsHistory);

  /**
   * Run live simulation of the full RTL -> AI -> Yosys -> OpenROAD -> DEF -> JSON -> 3D Chip pipeline
   */
  const triggerPipelineSimulation = useCallback(async () => {
    if (isSimulating) return;

    setIsSimulating(true);
    setPipelineStatus('RUNNING');
    setAiStatus('ANALYZING');

    // Reset stages to waiting except RTL
    const newStages = stages.map((s, index) => ({
      ...s,
      status: index === 0 ? 'COMPLETED' : 'WAITING',
      progress: index === 0 ? 100 : 0
    }));
    setStages(newStages);

    const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    // Stage 1: RTL INPUT
    setSimulationStepMessage('1. ALU.v — COMPLETED');
    await delay(600);

    // Stage 2: AI OPTIMIZER
    setStages(prev => prev.map(s => s.id === 'stage_ai' ? { ...s, status: 'RUNNING', progress: 40 } : s));
    setSimulationStepMessage('2. AI — RUNNING (Modifying RTL arithmetic paths)...');
    await delay(1200);
    setStages(prev => prev.map(s => s.id === 'stage_ai' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    setSimulationStepMessage('✓ RTL optimization generated');
    setAiStatus('ACTIVE');
    await delay(600);

    // Stage 3: YOSYS SYNTHESIS
    setStages(prev => prev.map(s => s.id === 'stage_yosys' ? { ...s, status: 'RUNNING', progress: 50 } : s));
    setSimulationStepMessage('3. Yosys — SYNTHESIZING GATE-LEVEL NETLIST...');
    await delay(1400);
    setStages(prev => prev.map(s => s.id === 'stage_yosys' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    await delay(500);

    // Stage 4: OPENROAD PHYSICAL DESIGN
    setStages(prev => prev.map(s => s.id === 'stage_openroad' ? { ...s, status: 'RUNNING', progress: 60 } : s));
    setSimulationStepMessage('4. OpenROAD — FLOORPLANNING, PLACEMENT & ROUTING...');
    await delay(1600);
    setStages(prev => prev.map(s => s.id === 'stage_openroad' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    await delay(500);

    // Stage 5: DEF GENERATION
    setStages(prev => prev.map(s => s.id === 'stage_def' ? { ...s, status: 'RUNNING', progress: 75 } : s));
    setSimulationStepMessage('5. DEF — GENERATING ALU_OPTIMIZED.def...');
    await delay(800);
    setStages(prev => prev.map(s => s.id === 'stage_def' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    await delay(400);

    // Stage 6: DEF PARSER
    setStages(prev => prev.map(s => s.id === 'stage_parser' ? { ...s, status: 'RUNNING', progress: 90 } : s));
    setSimulationStepMessage('6. DEF Parser — EXTRACTING MESH GEOMETRY TO JSON...');
    await delay(600);
    setStages(prev => prev.map(s => s.id === 'stage_parser' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    await delay(400);

    // Stage 7: NEW JSON
    setStages(prev => prev.map(s => s.id === 'stage_json' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    setSimulationStepMessage('7. JSON — 3D MESH SCHEMA READY');
    await delay(400);

    // Stage 8: THREE.JS RENDERER
    setStages(prev => prev.map(s => s.id === 'stage_threejs' ? { ...s, status: 'RUNNING', progress: 95 } : s));
    setSimulationStepMessage('8. Three.js — RENDERING 3D CHIP SCENE...');
    await delay(800);
    setStages(prev => prev.map(s => s.id === 'stage_threejs' ? { ...s, status: 'COMPLETED', progress: 100 } : s));
    
    setPipelineStatus('OPTIMIZATION COMPLETE');
    setSimulationStepMessage('✓ NEW 3D CHIP READY');
    setIsSimulating(false);
  }, [isSimulating, stages]);

  const value = {
    runId,
    setRunId,
    pipelineStatus,
    aiStatus,
    design,
    setDesign,
    optimizedDesign,
    stages,
    activeStageId,
    setActiveStageId,
    chipData,
    beforeChipData,
    selectedModule,
    setSelectedModule,
    viewMode,
    setViewMode,
    showCriticalPath,
    setShowCriticalPath,
    showCongestion,
    setShowCongestion,
    comparisonMode,
    setComparisonMode,
    wireVisibility,
    setWireVisibility,
    isSimulating,
    simulationStepMessage,
    ppaMetrics,
    iterations,
    triggerPipelineSimulation
  };

  return (
    <PipelineContext.Provider value={value}>
      {children}
    </PipelineContext.Provider>
  );
}

export function usePipeline() {
  const context = useContext(PipelineContext);
  if (!context) {
    throw new Error('usePipeline must be used within a PipelineProvider');
  }
  return context;
}
