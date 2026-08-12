import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Subtle Light Grid Pattern */}
      <div className="fixed inset-0 bg-chip-grid opacity-50 pointer-events-none z-0" />

      {/* Main Enterprise Left Sidebar Navigation */}
      <Sidebar />

      {/* Main Workstation Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <Header />
        
        <main className="flex-1 p-6 overflow-y-auto min-h-[calc(100vh-4rem)]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
