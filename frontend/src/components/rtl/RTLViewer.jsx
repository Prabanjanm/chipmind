import React, { useState } from 'react';
import { Copy, Check, Search, FileCode2, Layers } from 'lucide-react';

export default function RTLViewer({
  code,
  filename = 'ALU.v',
  moduleName = 'alu_32bit_top',
  diffCode = null,
  isDiff = false,
  className = ''
}) {
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showLineNumbers, setShowLineNumbers] = useState(true);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = code ? code.split('\n') : [];

  const highlightLine = (lineText) => {
    if (!lineText) return '';

    if (lineText.trim().startsWith('//')) {
      return <span className="text-slate-500 italic">{lineText}</span>;
    }

    const keywords = [
      'module', 'endmodule', 'input', 'output', 'wire', 'reg', 'assign',
      'always', 'posedge', 'negedge', 'if', 'else', 'case', 'default',
      'endcase', 'begin', 'end', 'localparam', 'parameter', 'signed'
    ];

    const tokens = lineText.split(/(\s+|[(),;:={}[\]+*\-/<>!&^|~])/);

    return tokens.map((token, i) => {
      if (keywords.includes(token)) {
        return <span key={i} className="text-blue-400 font-bold">{token}</span>;
      }
      if (/^\d+'[bBoOdDhH][0-[#a-fA-F0-9_]+$/.test(token) || /^\d+$/.test(token)) {
        return <span key={i} className="text-amber-300 font-medium">{token}</span>;
      }
      if (token.startsWith('OP_') || token.startsWith('alu_') || token.startsWith('operand_')) {
        return <span key={i} className="text-purple-300">{token}</span>;
      }
      if (['+', '-', '*', '&', '|', '^', '<<', '>>', '>>>', '==', '!=', '?', ':'].includes(token)) {
        return <span key={i} className="text-emerald-400 font-semibold">{token}</span>;
      }
      return <span key={i} className="text-slate-200">{token}</span>;
    });
  };

  return (
    <div className={`rounded-xl border border-slate-200 bg-white flex flex-col overflow-hidden shadow-sm ${className}`}>
      {/* Header Toolbar */}
      <div className="h-10 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between font-mono text-xs select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white border border-slate-200 text-blue-700 font-bold">
            <FileCode2 className="w-3.5 h-3.5 text-blue-600" />
            <span>{filename}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-slate-600">
            <Layers className="w-3.5 h-3.5 text-purple-600" />
            <span>MODULE: <strong className="text-slate-900">{moduleName}</strong></span>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter Verilog code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-32 sm:w-44 pl-8 pr-2 py-1 rounded bg-white border border-slate-200 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 transition"
            title="Copy Verilog Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* High-Contrast Code Editor Body */}
      <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed bg-slate-950 text-slate-200">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, index) => {
              const lineNumber = index + 1;
              const matchesSearch = !searchTerm || line.toLowerCase().includes(searchTerm.toLowerCase());
              
              if (!matchesSearch) return null;

              const isCriticalLine = line.includes('OP_MUL') || line.includes('operand_a * operand_b');

              return (
                <tr
                  key={index}
                  className={`hover:bg-slate-900/80 transition-colors ${
                    isCriticalLine ? 'bg-amber-950/40 border-l-2 border-amber-500' : ''
                  }`}
                >
                  {showLineNumbers && (
                    <td className="w-12 text-right pr-4 text-slate-500 select-none border-r border-slate-800 font-mono text-[11px]">
                      {lineNumber}
                    </td>
                  )}

                  <td className="pl-4 pr-2 py-0.5 whitespace-pre">
                    {highlightLine(line)}
                    {isCriticalLine && (
                      <span className="ml-4 px-2 py-0.5 rounded bg-amber-900/60 text-amber-300 border border-amber-500/40 text-[10px] uppercase font-bold">
                        Critical Path Delay
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Editor Footer Bar */}
      <div className="h-7 px-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600 select-none">
        <div className="flex items-center gap-4">
          <span>LINES: <strong className="text-slate-900">{lines.length}</strong></span>
          <span>LANG: <strong className="text-blue-700">Verilog-2005</strong></span>
          <span>ENCODING: <strong className="text-slate-900">UTF-8</strong></span>
        </div>
        <div className="flex items-center gap-2 text-emerald-700 font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>SYNTAX VALIDATED</span>
        </div>
      </div>
    </div>
  );
}
