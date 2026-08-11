import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, Cpu, Layers, ShieldCheck, Terminal, HelpCircle } from 'lucide-react';

const NAV_ITEMS = [
  {
    path: '/',
    label: 'Dashboard',
    icon: LayoutDashboard,
    badge: 'Live',
    description: 'PPA & AI Control Center'
  },
  {
    path: '/upload',
    label: 'Upload Design',
    icon: UploadCloud,
    description: 'RTL File & Synthesis Constraints'
  },
  {
    path: '/optimization',
    label: 'Optimization',
    icon: Cpu,
    badge: 'AI',
    description: 'Gemini Auto-Tuning Studio'
  },
  {
    path: '/chip-visualization',
    label: 'Chip Visualization',
    icon: Layers,
    description: 'Interactive SVG Die & Floorplan'
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 shrink-0 border-r border-slate-800/80 bg-[#0B0F17] flex flex-col justify-between p-4 min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Engineering Modules
          </p>
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) => `
                    group relative flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200
                    ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-950/80 to-slate-900 text-cyan-300 border border-cyan-500/30 shadow-[0_0_15px_rgba(0,240,255,0.1)]'
                        : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 border border-transparent'
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 transition-colors ${
                            isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-300'
                          }`}
                        />
                        <div className="flex flex-col">
                          <span className="font-mono text-xs font-semibold">{item.label}</span>
                        </div>
                      </div>

                      {item.badge && (
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                            isActive
                              ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}

                      {/* Glowing Active Bar */}
                      {isActive && (
                        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-cyan-400 shadow-[0_0_8px_#00F0FF]" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* System Specifications Card */}
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3.5 text-xs font-mono">
          <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800/60 mb-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Target PDK
            </span>
            <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/20">
              SkyWater 130
            </span>
          </div>

          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Node:</span>
              <span className="text-slate-300">130 nm CMOS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Supply Voltage:</span>
              <span className="text-slate-300">1.8 V</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Max Temp:</span>
              <span className="text-slate-300">85 °C</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-800/80 pt-4 space-y-2">
        <div className="flex items-center justify-between text-slate-500 text-[11px] font-mono">
          <span className="flex items-center gap-1">
            <Terminal className="h-3 w-3 text-cyan-400" />
            FastAPI Ready
          </span>
          <span className="text-emerald-400">Mock API Connected</span>
        </div>
        <div className="text-[10px] text-slate-600 font-mono text-center">
          © 2026 CHIPMIND AI • Semiconductor EDA Engine
        </div>
      </div>
    </aside>
  );
}
