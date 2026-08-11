import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import GlassCard from '../components/common/GlassCard';
import Badge from '../components/common/Badge';
import {
  UploadCloud,
  FileCode,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Play,
  Clock,
  Cpu,
  Zap,
  Activity,
  Layers,
  Sparkles,
  Loader2
} from 'lucide-react';

export default function UploadDesign() {
  const navigate = useNavigate();
  const { handleUploadAndAnalyze, addToast } = useApp();
  const fileInputRef = useRef(null);

  // Form State
  const [designName, setDesignName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  // Constraint Fields
  const [targetArea, setTargetArea] = useState('9000');
  const [targetTiming, setTargetTiming] = useState('6.0');
  const [targetPower, setTargetPower] = useState('3.0');
  const [clockFreq, setClockFreq] = useState('250');
  const [techNode, setTechNode] = useState('SkyWater 130nm');

  // Error state
  const [errors, setErrors] = useState({});

  // Upload & Analysis Progress Modal State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  // File Extension Extractor
  const getFileExtension = (file) => {
    if (!file) return '';
    return file.name.split('.').pop().toLowerCase();
  };

  // Handle File Selection (Supports .v, .sv, .pdf)
  const handleFileChange = (file) => {
    if (!file) return;

    const extension = getFileExtension(file);
    const validExtensions = ['v', 'sv', 'pdf'];

    if (!validExtensions.includes(extension)) {
      setErrors(prev => ({
        ...prev,
        file: 'Invalid file format. Please upload a Verilog (.v), SystemVerilog (.sv), or PDF design document (.pdf).'
      }));
      return;
    }

    setSelectedFile(file);
    if (!designName) {
      setDesignName(file.name.replace(/\.[^/.]+$/, ''));
    }
    setErrors(prev => ({ ...prev, file: null }));
  };

  // Drag & Drop Handlers
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Form Validation
  const validateForm = () => {
    const newErrors = {};
    if (!designName.trim()) {
      newErrors.designName = 'Design / Specification name is required';
    }
    if (!selectedFile) {
      newErrors.file = 'A design file (.pdf, .v, or .sv) is required';
    }
    if (!targetArea || isNaN(targetArea) || Number(targetArea) <= 0) {
      newErrors.targetArea = 'Valid positive area constraint (µm²) required';
    }
    if (!targetTiming || isNaN(targetTiming) || Number(targetTiming) <= 0) {
      newErrors.targetTiming = 'Valid positive timing delay constraint (ns) required';
    }
    if (!targetPower || isNaN(targetPower) || Number(targetPower) <= 0) {
      newErrors.targetPower = 'Valid positive power constraint (W) required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit and Run API Workflow
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      addToast('Please correct validation errors before submitting', 'error');
      return;
    }

    setIsAnalyzing(true);
    setUploadProgress(15);
    setCurrentStep(1);

    try {
      // Simulate file upload progress steps
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + 25;
        });
      }, 300);

      await handleUploadAndAnalyze(
        {
          designName,
          selectedFile,
          targetArea,
          targetTiming,
          targetPower,
          clockFreq,
          techNode
        },
        (stepNumber, stepName) => {
          setCurrentStep(stepNumber);
        }
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Short delay before auto-navigating to Optimization Studio
      setTimeout(() => {
        setIsAnalyzing(false);
        navigate('/optimization');
      }, 600);
    } catch (err) {
      setIsAnalyzing(false);
      addToast('Upload failed. Please check endpoint parameters.', 'error');
    }
  };

  const stepsList = [
    { num: 1, name: 'Design Document & AST Parsing' },
    { num: 2, name: 'Yosys Logic Synthesis & Gate Mapping' },
    { num: 3, name: 'OpenROAD Static Timing Analysis (STA)' },
    { num: 4, name: 'PPA Metric Extraction & Optimization Pre-computation' }
  ];

  const fileExt = selectedFile ? getFileExtension(selectedFile).toUpperCase() : '';

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-slate-800/80 pb-4">
        <h1 className="text-2xl font-extrabold font-mono tracking-tight text-white flex items-center gap-2.5">
          <UploadCloud className="h-7 w-7 text-cyan-400" />
          RTL & Design Document Ingestion Studio
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Upload Verilog (.v), SystemVerilog (.sv), or PDF Specification Documents (.pdf) for EDA PPA evaluation
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: File Upload & Design Name */}
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileCode className="h-4 w-4 text-cyan-400" />
              1. Design Attachment & Module Identity
            </h3>
            <div className="flex items-center gap-1.5">
              <Badge variant="cyan">.V / .SV</Badge>
              <Badge variant="purple">.PDF Document</Badge>
            </div>
          </div>

          {/* Design Name Field */}
          <div className="space-y-1.5 font-mono">
            <label className="block text-xs text-slate-300">
              Design / Specification Name <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={designName}
              onChange={(e) => setDesignName(e.target.value)}
              placeholder="e.g. riscv_alu_core_v2"
              className={`w-full rounded-xl border bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none transition-colors ${
                errors.designName ? 'border-rose-500 focus:border-rose-400' : 'border-slate-800 focus:border-cyan-500'
              }`}
            />
            {errors.designName && (
              <p className="text-xs text-rose-400 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.designName}
              </p>
            )}
          </div>

          {/* Drag & Drop Area */}
          <div className="space-y-1.5 font-mono">
            <label className="block text-xs text-slate-300">
              Select or Drop Design File <span className="text-rose-400">*</span>
            </label>

            {!selectedFile ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200 ${
                  dragOver
                    ? 'border-cyan-400 bg-cyan-950/20 shadow-[0_0_20px_rgba(0,240,255,0.15)]'
                    : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".v,.sv,.pdf"
                  onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
                  className="hidden"
                />
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 mb-3 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="font-mono text-sm font-bold text-slate-200">
                  Drag & Drop <span className="text-cyan-400">PDF Document</span> or <span className="text-emerald-400">RTL File</span> here
                </p>
                <p className="text-xs font-mono text-slate-500 mt-1">
                  Accepts .v, .sv, and .pdf documents up to 50MB
                </p>
              </div>
            ) : (
              /* Selected File Display Card */
              <div className="flex items-center justify-between rounded-xl border border-cyan-500/40 bg-slate-950/90 p-4 font-mono text-xs shadow-[0_0_15px_rgba(0,240,255,0.1)]">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg font-bold border ${
                    fileExt === 'PDF' 
                      ? 'bg-purple-950 text-purple-400 border-purple-500/30' 
                      : 'bg-cyan-950 text-cyan-400 border-cyan-500/30'
                  }`}>
                    {fileExt === 'PDF' ? <FileText className="h-5 w-5" /> : `.${fileExt}`}
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm block">{selectedFile.name}</span>
                    <span className="text-slate-400 text-[11px]">
                      {(selectedFile.size / 1024).toFixed(1)} KB • {fileExt} Specification File
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="flex items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 transition-colors"
                >
                  <X className="h-4 w-4" /> Remove
                </button>
              </div>
            )}

            {errors.file && (
              <p className="text-xs text-rose-400 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" /> {errors.file}
              </p>
            )}
          </div>
        </GlassCard>

        {/* Step 2: Synthesis Target Constraints */}
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="h-4 w-4 text-cyan-400" />
              2. Target PPA Synthesis Constraints
            </h3>
            <span className="text-xs font-mono text-slate-400">SkyWater 130nm Parameters</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
            {/* Area Target */}
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300 flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" />
                Target Area (µm²) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                value={targetArea}
                onChange={(e) => setTargetArea(e.target.value)}
                placeholder="9000"
                className={`w-full rounded-xl border bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:outline-none transition-colors ${
                  errors.targetArea ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-500'
                }`}
              />
              {errors.targetArea && <p className="text-[11px] text-rose-400">{errors.targetArea}</p>}
            </div>

            {/* Timing Target */}
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                Target Delay (ns) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={targetTiming}
                onChange={(e) => setTargetTiming(e.target.value)}
                placeholder="6.0"
                className={`w-full rounded-xl border bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:outline-none transition-colors ${
                  errors.targetTiming ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-500'
                }`}
              />
              {errors.targetTiming && <p className="text-[11px] text-rose-400">{errors.targetTiming}</p>}
            </div>

            {/* Power Target */}
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-300 flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                Target Power (W) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={targetPower}
                onChange={(e) => setTargetPower(e.target.value)}
                placeholder="3.0"
                className={`w-full rounded-xl border bg-slate-950 px-3.5 py-2 text-sm text-slate-100 focus:outline-none transition-colors ${
                  errors.targetPower ? 'border-rose-500' : 'border-slate-800 focus:border-cyan-500'
                }`}
              />
              {errors.targetPower && <p className="text-[11px] text-rose-400">{errors.targetPower}</p>}
            </div>
          </div>

          {/* PDK and Clock Frequency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono pt-2 border-t border-slate-900">
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Clock Frequency (MHz)</label>
              <input
                type="text"
                value={clockFreq}
                onChange={(e) => setClockFreq(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Technology PDK Node</label>
              <select
                value={techNode}
                onChange={(e) => setTechNode(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
              >
                <option value="SkyWater 130nm">SkyWater 130nm (Open-Source PDK)</option>
                <option value="GF 180nm">GlobalFoundries 180nm MCU Node</option>
                <option value="TSMC 28nm">TSMC 28nm HPC Node</option>
              </select>
            </div>
          </div>
        </GlassCard>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isAnalyzing}
            className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 px-8 py-3 font-mono text-sm font-extrabold uppercase tracking-wider text-slate-950 hover:brightness-110 shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-slate-950" />
            <span>Upload & Run Analysis</span>
          </button>
        </div>
      </form>

      {/* Upload Progress & Synthesis Modal */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <GlassCard glowing className="max-w-md w-full space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
              <div>
                <h3 className="font-mono text-sm font-bold text-white">Uploading & Analyzing Design</h3>
                <p className="text-xs font-mono text-slate-400">Processing {designName}...</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5 font-mono">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Upload Status</span>
                <span className="text-cyan-400 font-bold">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>

            {/* Ingestion Steps */}
            <div className="space-y-2.5 font-mono text-xs">
              {stepsList.map((st) => {
                const isDone = st.num < currentStep;
                const isCurrent = st.num === currentStep;

                return (
                  <div
                    key={st.num}
                    className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
                      isDone
                        ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-300'
                        : isCurrent
                        ? 'border-cyan-500/50 bg-cyan-950/40 text-cyan-200 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                        : 'border-slate-800 bg-slate-950/40 text-slate-500'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="h-4 w-4 text-cyan-400 animate-spin shrink-0" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-slate-700 text-[10px] flex items-center justify-center shrink-0">
                        {st.num}
                      </span>
                    )}

                    <span className="font-medium">{st.name}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] font-mono text-slate-400 text-center animate-pulse">
              Connecting to API service... Navigating to AI Optimization Studio on completion.
            </p>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
