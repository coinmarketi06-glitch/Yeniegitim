import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'gold' | 'outline' | 'ghost' | 'default';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  children?: React.ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '', 
  ...props 
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center rounded-xl font-bold transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:pointer-events-none uppercase tracking-wider outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0a0f1c]';
  
  const variants = {
    primary: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-blue-500/25 border border-white/10 hover:shadow-cyan-500/40 focus:ring-cyan-500',
    default: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-blue-500/25 border border-white/10 hover:shadow-cyan-500/40 focus:ring-cyan-500',
    secondary: 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 hover:border-white/20 focus:ring-slate-500',
    danger: 'bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-400 hover:to-orange-500 text-white shadow-lg shadow-red-500/25 border border-white/10 hover:shadow-red-500/40 focus:ring-red-500',
    gold: 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-[#0a0f1c] shadow-lg shadow-amber-500/25 border border-white/20 hover:shadow-amber-500/40 focus:ring-amber-500',
    outline: 'bg-transparent hover:bg-white/5 text-slate-200 border border-white/10 hover:border-white/20 focus:ring-slate-500',
    ghost: 'bg-transparent hover:bg-white/5 text-slate-200 focus:ring-slate-500',
  };
  
  const sizes = {
    sm: 'text-sm px-4 py-2',
    md: 'text-base px-6 py-3',
    lg: 'text-lg px-8 py-4',
    icon: 'text-sm p-2',
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
