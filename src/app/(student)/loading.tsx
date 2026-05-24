"use client";

import { Flame } from "lucide-react";

export default function StudentLoading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
      <div className="relative">
        <div className="absolute inset-0 bg-amber-500 rounded-full blur-xl opacity-20 animate-pulse" />
        <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-amber-500 animate-spin flex items-center justify-center relative z-10">
          <Flame className="w-6 h-6 text-amber-500 animate-pulse" />
        </div>
      </div>
      <p className="mt-6 text-sm font-bold tracking-widest uppercase text-amber-500/80">Oyun Yükleniyor...</p>
    </div>
  );
}
