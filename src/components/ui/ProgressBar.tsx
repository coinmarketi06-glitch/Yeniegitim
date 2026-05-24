import React from 'react';

interface ProgressBarProps {
  progress: number; // 0 to 100
  color?: 'blue' | 'green' | 'gold' | 'red';
  label?: string;
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({ 
  progress, 
  color = 'blue', 
  label, 
  showValue = false,
  className = '' 
}: ProgressBarProps) {
  const safeProgress = Math.min(Math.max(progress, 0), 100);
  
  const colorMap = {
    blue: 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-[0_0_15px_rgba(6,182,212,0.3)]',
    green: 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-[0_0_15px_rgba(52,211,153,0.3)]',
    gold: 'bg-gradient-to-r from-amber-400 to-orange-500 shadow-[0_0_15px_rgba(251,191,36,0.3)]',
    red: 'bg-gradient-to-r from-red-500 to-rose-600 shadow-[0_0_15px_rgba(239,68,68,0.3)]',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showValue) && (
        <div className="flex justify-between items-end mb-2 text-sm font-semibold tracking-wide">
          {label && <span className="text-slate-400 uppercase text-xs">{label}</span>}
          {showValue && <span className="text-slate-200">{safeProgress}%</span>}
        </div>
      )}
      <div className="h-3 w-full bg-slate-800/80 rounded-full overflow-hidden border border-white/10 relative shadow-inner">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${colorMap[color]}`}
          style={{ width: `${safeProgress}%` }}
        >
          {/* Subtle Shine effect */}
          <div className="absolute top-0 left-0 right-0 h-1/3 bg-white/20 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
