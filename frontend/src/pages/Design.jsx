import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePipeline } from '../context/PipelineContext';
import RTLUpload from '../components/rtl/RTLUpload';
import RTLViewer from '../components/rtl/RTLViewer';
import RTLCopilot from '../components/ai/RTLCopilot';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { Sparkles, Code2, Terminal, Cpu } from 'lucide-react';

export default function Design() {
  const navigate = useNavigate();
  const { design, setDesign } = usePipeline();

  const handleStartOptimization = async () => {
    navigate('/ai-optimization');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-blue-700 font-bold">01 WORKSTATION</span>
            <span className="text-slate-300">•</span>
            <h2 className="text-base font-bold text-slate-900 font-sans tracking-tight">RTL DESIGN WORKSPACE</h2>
          </div>
          <p className="text-xs font-mono text-slate-600 mt-0.5">
            Ingest hardware description language (Verilog/SystemVerilog) & verify synthesis readiness.
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          icon={Sparkles}
          onClick={handleStartOptimization}
        >
          START AI OPTIMIZATION
        </Button>
      </div>

      {/* Main IDE Workspace 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <Card
            title="RTL FILE INGESTION"
            subtitle="Drag & Drop or Select Verilog Module"
            icon={Code2}
          >
            <RTLUpload
              currentDesign={design}
              onUploadSuccess={(newDesignData) => {
                setDesign((prev) => ({ ...prev, ...newDesignData }));
              }}
            />
          </Card>

          <Card title="MODULE ARCHITECTURE SUMMARY" icon={Cpu}>
            <div className="space-y-3 font-mono text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Top Module Name:</span>
                <strong className="text-blue-700">{design.moduleName}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Input Ports:</span>
                <span className="text-slate-900 font-semibold">5 (clk, rst_n, op_a, op_b, alu_op)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Output Ports:</span>
                <span className="text-slate-900 font-semibold">4 (alu_res, zero, ovf, carry)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Target Tech PDK:</span>
                <span className="text-emerald-700 font-bold">SkyWater 130nm</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Combinational Path:</span>
                <span className="text-amber-700 font-bold">Unpipelined Multiplier Array</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Code Viewer */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 font-mono uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              VERILOG RTL CODE VIEWER
            </h3>
            <span className="text-xs font-mono text-slate-500">
              Syntax: <strong className="text-blue-700">IEEE 1364-2005</strong>
            </span>
          </div>

          <RTLViewer
            code={design.code}
            filename={design.filename}
            moduleName={design.moduleName}
            className="h-[540px]"
          />
        </div>
      </div>

      <RTLCopilot
        onUseAsDesign={(generatedDesign) => {
          setDesign((prev) => ({
            ...prev,
            code: generatedDesign.code,
            filename: generatedDesign.filename,
            moduleName: generatedDesign.moduleName,
            filetype: generatedDesign.filetype,
            filesize: generatedDesign.filesize,
            linesOfCode: generatedDesign.linesOfCode,
          }));
        }}
      />
    </div>
  );
}
