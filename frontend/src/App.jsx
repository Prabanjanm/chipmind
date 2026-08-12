import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PipelineProvider } from './context/PipelineContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Design from './pages/Design';
import AIOptimization from './pages/AIOptimization';
import Pipeline from './pages/Pipeline';
import Chip3D from './pages/Chip3D';
import History from './pages/History';

export default function App() {
  return (
    <PipelineProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="design" element={<Design />} />
            <Route path="ai-optimization" element={<AIOptimization />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="chip3d" element={<Chip3D />} />
            <Route path="history" element={<History />} />
            {/* Catch-all redirect to Home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PipelineProvider>
  );
}
