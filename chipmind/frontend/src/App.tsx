import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { WorkflowProvider } from "@/context/WorkflowContext";
import Overview from "@/pages/Overview";
import Designs from "@/pages/Designs";
import RTLUpload from "@/pages/RTLUpload";
import ChipView from "@/pages/ChipView";
import Chip3DView from "@/pages/Chip3DView";
import NetlistView from "@/pages/NetlistView";
import CriticalPath from "@/pages/CriticalPath";
import PPAAnalysis from "@/pages/PPAAnalysis";
import AIOptimization from "@/pages/AIOptimization";
import Reports from "@/pages/Reports";
import History from "@/pages/History";

export default function App() {
  return (
    <WorkflowProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="designs" element={<Designs />} />
            <Route path="upload" element={<RTLUpload />} />
            <Route path="chip" element={<ChipView />} />
            <Route path="chip3d" element={<Chip3DView />} />
            <Route path="netlist" element={<NetlistView />} />
            <Route path="critical-path" element={<CriticalPath />} />
            <Route path="ppa" element={<PPAAnalysis />} />
            <Route path="optimize" element={<AIOptimization />} />
            <Route path="reports" element={<Reports />} />
            <Route path="history" element={<History />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WorkflowProvider>
  );
}
