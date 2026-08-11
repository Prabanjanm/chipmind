import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toasts, removeToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';

        return (
          <div
            key={toast.id}
            className={`
              flex items-start gap-3 rounded-xl border p-4 shadow-xl backdrop-blur-lg transition-all duration-300 animate-slide-up
              ${isSuccess ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100 shadow-emerald-950/50' : ''}
              ${isError ? 'border-rose-500/40 bg-rose-950/90 text-rose-100 shadow-rose-950/50' : ''}
              ${isInfo ? 'border-cyan-500/40 bg-slate-900/95 text-cyan-100 shadow-cyan-950/50' : ''}
            `}
          >
            {isSuccess && <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />}
            {isError && <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />}
            {isInfo && <Info className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />}

            <div className="flex-1 text-sm font-sans">
              <p className="font-medium font-mono text-xs opacity-80 uppercase tracking-wider mb-0.5">
                {toast.type} Notification
              </p>
              <p className="text-slate-200 leading-snug">{toast.message}</p>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
