import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Toast from '../common/Toast';

export default function MainLayout() {
  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Header Navigation */}
      <Header />

      <div className="flex flex-1 overflow-hidden">
        {/* Persistent Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-chip-grid p-6 lg:p-8 space-y-8">
          <Outlet />
        </main>
      </div>

      {/* Floating Toast Notification Container */}
      <Toast />
    </div>
  );
}
