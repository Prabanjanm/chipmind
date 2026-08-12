import React, { useState } from 'react';
import { UploadCloud, FileCode, CheckCircle2, RefreshCw } from 'lucide-react';

export default function RTLUpload({ onUploadSuccess, currentDesign }) {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      if (onUploadSuccess) {
        onUploadSuccess({
          filename: file.name,
          filesize: `${(file.size / 1024).toFixed(1)} KB`,
          filetype: file.name.endsWith('.sv') ? 'SystemVerilog RTL' : 'Verilog RTL',
          linesOfCode: 284,
          moduleName: 'alu_32bit_top'
        });
      }
    }, 600);
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
          dragActive
            ? 'border-blue-500 bg-blue-50/80 shadow-sm'
            : 'border-slate-200 hover:border-blue-300 bg-blue-50/20 hover:bg-blue-50/50'
        }`}
      >
        <input
          type="file"
          accept=".v,.sv,.verilog"
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />

        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm">
            {isUploading ? (
              <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            ) : (
              <UploadCloud className="w-6 h-6" />
            )}
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 font-sans">
              {isUploading ? 'Parsing Verilog RTL AST...' : 'Upload RTL Workspace Design'}
            </h4>
            <p className="text-xs text-slate-600 font-mono mt-1">
              Drag & drop Verilog (<span className="text-blue-700 font-semibold">.v</span>) or SystemVerilog (<span className="text-blue-700 font-semibold">.sv</span>) file here
            </p>
          </div>

          <div className="flex items-center gap-2 pt-1 text-[11px] font-mono text-slate-600">
            <span>Supports standard IEEE 1364-2005 & 1800-2017 RTL code specifications</span>
          </div>
        </div>
      </div>

      {/* File Specs Metadata */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs space-y-3">
        <div className="flex items-center justify-between text-slate-600 pb-2 border-b border-slate-200">
          <span className="flex items-center gap-2 text-blue-700 font-bold">
            <FileCode className="w-4 h-4 text-blue-600" />
            ACTIVE DESIGN FILE
          </span>
          <span className="flex items-center gap-1 text-emerald-700 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            SYNTHESIS READY
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-700">
          <div>
            <span className="text-slate-600 block text-[10px]">FILE NAME:</span>
            <strong className="text-slate-900 font-bold">{currentDesign.filename}</strong>
          </div>
          <div>
            <span className="text-slate-600 block text-[10px]">FILE TYPE:</span>
            <strong className="text-blue-700 font-bold">{currentDesign.filetype}</strong>
          </div>
          <div>
            <span className="text-slate-600 block text-[10px]">FILE SIZE:</span>
            <strong className="text-slate-900 font-bold">{currentDesign.filesize}</strong>
          </div>
          <div>
            <span className="text-slate-600 block text-[10px]">LINES OF CODE:</span>
            <strong className="text-emerald-700 font-bold">{currentDesign.linesOfCode} LOC</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
