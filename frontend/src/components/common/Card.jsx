import React from 'react';

export default function Card({
  children,
  title,
  subtitle,
  badge,
  icon: Icon,
  action,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  variant = 'glass' // 'glass' | 'solid' | 'interactive'
}) {
  const variantStyle = {
    glass: 'bg-white border border-slate-200/90 shadow-sm',
    solid: 'bg-white border border-slate-200 shadow-sm',
    interactive: 'bg-white border border-slate-200 shadow-sm hover:border-blue-300 hover:shadow-md transition-all duration-200'
  }[variant];

  return (
    <div className={`rounded-xl overflow-hidden relative ${variantStyle} ${className}`}>
      {(title || Icon || badge || action) && (
        <div className={`px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white ${headerClassName}`}>
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="p-1.5 rounded-lg bg-blue-50 border border-blue-100 text-blue-600">
                <Icon className="w-4 h-4" />
              </div>
            )}
            <div>
              {title && <h3 className="text-xs font-bold text-slate-900 tracking-wider uppercase font-mono">{title}</h3>}
              {subtitle && <p className="text-[11px] text-slate-600 font-sans tracking-tight">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {badge}
            {action}
          </div>
        </div>
      )}

      <div className={`p-5 ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
}
