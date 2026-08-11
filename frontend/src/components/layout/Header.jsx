import React from 'react';
import { useApp } from '../../context/AppContext';
import StatusIndicator from '../common/StatusIndicator';
import { Cpu, ChevronDown, Bell, Sparkles, Layers, Activity } from 'lucide-react';

export default function Header() {
  const { projects, selectedProject, setSelectedProject, aiStatus } = useApp();

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-800/80 bg-[#0B0F17]/90 px-6 backdrop-blur-md">
      {/* Brand & Project Selector */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
            <Cpu className="h-6 w-6 text-slate-950 font-bold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-lg font-extrabold tracking-wider text-white">
                CHIPMIND<span className="text-cyan-400">.AI</span>
              </span>
              <span className="rounded bg-cyan-950 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-400 border border-cyan-500/30">
                v2.4 EDA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">Semiconductor PPA Engine</p>
          </div>
        </div>

        <div className="hidden h-6 w-px bg-slate-800 md:block" />

        {/* Project Selector Dropdown */}
        <div className="relative group">
          <label className="text-[10px] font-mono uppercase text-slate-500 block -mb-0.5">Active Design</label>
          <div className="flex items-center gap-2 cursor-pointer rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 hover:border-slate-700 transition-colors">
            <Layers className="h-4 w-4 text-cyan-400" />
            <select
              value={selectedProject ? selectedProject.id : ''}
              onChange={(e) => {
                const found = projects.find(p => p.id === e.target.value);
                if (found) setSelectedProject(found);
              }}
              className="bg-transparent text-sm font-mono font-medium text-slate-200 focus:outline-none cursor-pointer pr-4"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
                  {p.name} ({p.technology})
                </option>
              ))}
            </select>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 pointer-events-none -ml-4" />
          </div>
        </div>
      </div>

      {/* Right Header Status Controls */}
      <div className="flex items-center gap-4">
        {/* System / AI Status Indicator */}
        <StatusIndicator
          status={aiStatus?.status === 'ACTIVE_OPTIMIZING' ? 'OPTIMIZING' : 'ACTIVE'}
          label={aiStatus ? `AI Agent: Iter ${aiStatus.iteration}` : 'AI Agent Standby'}
        />

        {/* Quick System Stats Pill */}
        <div className="hidden lg:flex items-center gap-3 rounded-lg border border-slate-800/80 bg-slate-950/60 px-3 py-1.5 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Gemini 3.6 Engine</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center gap-1.5 text-cyan-400">
            <Activity className="h-3.5 w-3.5" />
            <span>250 MHz Clock</span>
          </div>
        </div>

        {/* Notifications */}
        <button className="relative rounded-lg border border-slate-800 bg-slate-900/80 p-2 text-slate-400 hover:text-cyan-400 hover:border-slate-700 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-cyan-400" />
        </button>
      </div>
    </header>
  );
}
