import React from 'react';
import { NavLink } from 'react-router-dom';
import { Cpu, Code2, Sparkles, Network, Box, History, LayoutDashboard, ChevronRight, Activity } from 'lucide-react';
import { usePipeline } from '../../context/PipelineContext';

export default function Sidebar() {
  const { pipelineStatus, runId } = usePipeline();

  const navItems = [
    {
      num: '00',
      label: 'Dashboard',
      path: '/',
      icon: LayoutDashboard,
      desc: 'Overview & 3D preview'
    },
    {
      num: '01',
      label: 'Design',
      path: '/design',
      icon: Code2,
      desc: 'RTL Verilog IDE workspace'
    },
    {
      num: '02',
      label: 'AI Optimization',
      path: '/ai-optimization',
      icon: Sparkles,
      desc: 'AI analysis & recommendation'
    },
    {
      num: '03',
      label: 'EDA Pipeline',
      path: '/pipeline',
      icon: Network,
      desc: '8-stage synthesis & P&R flow'
    },
    {
      num: '04',
      label: '3D Chip',
      path: '/chip3d',
      icon: Box,
      desc: 'Interactive 3D WebGL renderer'
    },
    {
      num: '05',
      label: 'History',
      path: '/history',
      icon: History,
      desc: 'PPA iterations & versions'
    }
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between h-screen sticky top-0 z-50 select-none shadow-sm">
      <div>
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm font-bold">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="font-sans font-bold text-sm text-slate-900 tracking-tight flex items-center gap-1">
              CHIPMIND <span className="text-blue-600 font-extrabold">AI</span>
            </div>
            <p className="text-[10px] font-mono text-slate-600 tracking-tight uppercase">ENTERPRISE EDA WORKSTATION</p>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="p-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-600 font-bold">
            WORKFLOW NAVIGATION
          </div>

          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group relative flex items-center justify-between px-3.5 py-2.5 rounded-lg font-sans transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/80 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Left Active Royal Blue Pill Bar */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-blue-600 rounded-r-md" />
                  )}

                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-mono font-bold ${isActive ? 'text-blue-600' : 'text-slate-600 group-hover:text-slate-600'}`}>
                      {item.num}
                    </span>
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-600 group-hover:text-slate-700'}`} />
                    <span className="text-xs font-medium tracking-tight">{item.label}</span>
                  </div>

                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isActive ? 'text-blue-600 translate-x-0.5' : 'text-transparent group-hover:text-slate-600'}`} />
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* System Status Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
            <span className="flex items-center gap-1.5 font-semibold text-slate-700">
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              SYSTEM STATUS
            </span>
            <span className="text-emerald-700 font-bold px-1.5 py-0.2 rounded bg-emerald-50 border border-emerald-200 text-[10px]">
              ONLINE
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-600 space-y-1 pt-1.5 border-t border-slate-100">
            <div className="flex justify-between">
              <span>Active Run:</span>
              <strong className="text-blue-600 font-semibold">{runId}</strong>
            </div>
            <div className="flex justify-between">
              <span>PDK Version:</span>
              <span className="text-slate-700">Sky130 v2.1</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
