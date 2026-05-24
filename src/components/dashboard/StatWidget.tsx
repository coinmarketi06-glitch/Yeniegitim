import React from "react";
import { cn } from "@/utils/cn";
import { Card } from "@/components/ui/Card";

export interface StatWidgetProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  colorTheme?: "emerald" | "amber" | "cyan" | "indigo" | "rose" | "slate";
  className?: string;
}

export function StatWidget({
  title,
  value,
  icon,
  colorTheme = "cyan",
  className
}: StatWidgetProps) {
  
  const themeStyles = {
    emerald: "hover:border-emerald-500/30",
    amber: "hover:border-amber-500/30",
    cyan: "hover:border-cyan-500/30",
    indigo: "hover:border-indigo-500/30",
    rose: "hover:border-rose-500/30",
    slate: "hover:border-slate-500/30",
  };

  const iconWrapperStyles = {
    emerald: "bg-emerald-500/20 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)] text-emerald-400",
    amber: "bg-amber-500/20 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.2)] text-amber-400",
    cyan: "bg-cyan-500/20 border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.2)] text-cyan-400",
    indigo: "bg-indigo-500/20 border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.2)] text-indigo-400",
    rose: "bg-rose-500/20 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.2)] text-rose-400",
    slate: "bg-slate-500/20 border-slate-500/50 shadow-[0_0_10px_rgba(100,116,139,0.2)] text-slate-400",
  };

  return (
    <Card 
      padding="none" 
      className={cn(
        "flex items-center gap-4 p-6 transition-all duration-300", 
        themeStyles[colorTheme],
        className
      )}
    >
      <div 
        className={cn(
          "w-12 h-12 rounded-full flex items-center justify-center border",
          iconWrapperStyles[colorTheme]
        )}
      >
        {/* We assume the icon passed is a Lucide React icon sized correctly, but color is applied by wrapper text color cascade */}
        {React.cloneElement(icon as React.ReactElement<any>, { 
          className: cn((icon as React.ReactElement<any>).props.className, "w-6 h-6") 
        })}
      </div>
      <div>
        <span className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">
          {title}
        </span>
        <span className="text-2xl font-black text-white">
          {value}
        </span>
      </div>
    </Card>
  );
}
