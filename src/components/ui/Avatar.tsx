import React from 'react';
import Image from 'next/image';

interface AvatarProps {
  src?: string;
  fallbackInitials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  title?: string; // e.g. "Akıncı", "Sipahi"
  level?: number;
  className?: string;
}

export function Avatar({ 
  src, 
  fallbackInitials, 
  size = 'md', 
  title,
  level,
  className = '' 
}: AvatarProps) {
  const sizes = {
    sm: 'w-10 h-10 text-sm',
    md: 'w-16 h-16 text-xl',
    lg: 'w-24 h-24 text-3xl',
    xl: 'w-32 h-32 text-4xl',
  };

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <div className={`relative rounded-full border border-white/20 p-1 bg-slate-900 shadow-xl ${sizes[size]}`}>
        <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 flex items-center justify-center border border-slate-700">
          {src ? (
            <Image 
              src={src} 
              alt="Avatar" 
              fill 
              className="object-cover" 
            />
          ) : (
            <span className="font-bold text-slate-300 tracking-wider">
              {fallbackInitials}
            </span>
          )}
        </div>
        
        {/* Level Badge */}
        {level !== undefined && (
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-[#0a0f1c] flex items-center justify-center shadow-lg shadow-amber-500/20">
            <span className="text-[#0a0f1c] font-black text-xs">{level}</span>
          </div>
        )}
      </div>
      
      {/* Title */}
      {title && (
        <div className="mt-4 px-4 py-1 bg-cyan-500/10 rounded-full border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest backdrop-blur-sm shadow-lg shadow-cyan-500/5">
          {title}
        </div>
      )}
    </div>
  );
}
