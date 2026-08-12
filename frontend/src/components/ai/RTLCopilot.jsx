import React, { useMemo, useState } from 'react';
import { Code2, Cpu, Download, Sparkles, Zap } from 'lucide-react';
import { generateRTL } from '../../services/geminiService';
import Card from '../common/Card';
import RTLViewer from '../rtl/RTLViewer';

const examples = [
  '4-bit ALU with add/sub/mul and status flags',
  'Simple UART transmitter module with start/stop bits',
  '32-bit register file with read/write ports',
];

function extractModuleName(code) {
  const match = code.match(/module\s+([a-zA-Z_][\w$]*)/);
  return match ? match[1] : 'generated_module';
}

function makeFileSize(code) {
  const bytes = new TextEncoder().encode(code).length;
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function RTLCopilot({ onUseAsDesign }) {
  const [prompt, setPrompt] = useState('Create a 4-bit ALU with add, subtract, and logic operations.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [error, setError] = useState('');
  const [wasUsed, setWasUsed] = useState(false);

  const generatedMetadata = useMemo(() => {
    if (!generatedCode) return null;
    return {
      filename: 'generated_design.v',
      moduleName: extractModuleName(generatedCode),
      filetype: 'Generated Verilog RTL',
      filesize: makeFileSize(generatedCode),
      linesOfCode: generatedCode.split('\n').length,
      code: generatedCode,
    };
  }, [generatedCode]);

  const handleExample = (example) => {
    setPrompt(example);
    setError('');
  };

  const handleGenerate = async () => {
    setError('');
    setGeneratedCode('');
    setWasUsed(false);

    try {
      setIsGenerating(true);
      const code = await generateRTL(prompt);
      setGeneratedCode(code);
    } catch (err) {
      setError(err?.message || 'Failed to generate RTL.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedCode) return;
    await navigator.clipboard.writeText(generatedCode);
  };

  const handleDownload = () => {
    if (!generatedCode) return;
    const blob = new Blob([generatedCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = generatedMetadata?.filename || 'generated_design.v';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleUseAsDesign = () => {
    if (!generatedMetadata) return;
    onUseAsDesign(generatedMetadata);
    setWasUsed(true);
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200" title="CHIPMIND RTL COPILOT" icon={Sparkles} accent="emerald">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Describe the RTL you want to generate and the Copilot will produce synthesizable Verilog ready to preview or apply to your design.
          </p>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. 8-bit pipelined multiplier with input handshake signals"
            rows={4}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />

          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => handleExample(example)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                {example}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-500">
              Gemini API key must be configured in <span className="font-mono">VITE_GEMINI_API_KEY</span> to generate RTL.
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {isGenerating ? 'Generating…' : 'Generate RTL'}
            </button>
          </div>
        </div>
      </Card>

      {generatedMetadata && (
        <Card className="border-slate-200" title="GENERATED RTL" icon={Code2} accent="violet">
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-950/95 p-3 text-xs text-slate-200">
                <div className="text-slate-400">File</div>
                <div className="mt-1 font-semibold text-white">{generatedMetadata.filename}</div>
              </div>
              <div className="rounded-2xl bg-slate-950/95 p-3 text-xs text-slate-200">
                <div className="text-slate-400">Module</div>
                <div className="mt-1 font-semibold text-white">{generatedMetadata.moduleName}</div>
              </div>
              <div className="rounded-2xl bg-slate-950/95 p-3 text-xs text-slate-200">
                <div className="text-slate-400">Size</div>
                <div className="mt-1 font-semibold text-white">{generatedMetadata.filesize}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:text-emerald-700"
              >
                <Sparkles className="h-4 w-4" /> Copy RTL
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-violet-300 hover:text-violet-700"
              >
                <Download className="h-4 w-4" /> Download .v
              </button>
              <button
                type="button"
                onClick={handleUseAsDesign}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
              >
                <Zap className="h-4 w-4" /> Use as Design
              </button>
            </div>

            {wasUsed && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                Generated RTL has been loaded into the active design file viewer.
              </div>
            )}

            <RTLViewer
              code={generatedMetadata.code}
              filename={generatedMetadata.filename}
              moduleName={generatedMetadata.moduleName}
              className="min-h-[260px]"
            />
          </div>
        </Card>
      )}
    </div>
  );
}
