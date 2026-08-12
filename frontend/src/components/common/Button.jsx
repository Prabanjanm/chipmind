import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  icon: Icon,
  loading = false,
  disabled = false,
  className = '',
  onClick,
  ...props
}) {
  const baseClasses = 'inline-flex items-center justify-center font-sans tracking-tight transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-lg font-semibold';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 font-mono uppercase tracking-wider',
    md: 'text-xs px-4 py-2.5 gap-2 font-mono uppercase tracking-wider',
    lg: 'text-sm px-6 py-3 gap-2.5 font-mono uppercase tracking-wider shadow-sm'
  }[size];

  const variantClasses = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-700 shadow-sm active:scale-[0.98]',
    secondary: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm active:scale-[0.98]',
    outline: 'bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 shadow-sm active:scale-[0.98]',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-blue-700 border border-transparent',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-700 shadow-sm active:scale-[0.98]'
  }[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : Icon ? (
        <Icon className="w-4 h-4 text-current" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}
