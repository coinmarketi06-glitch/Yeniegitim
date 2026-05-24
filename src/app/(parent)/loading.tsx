"use client";

import { Loader2 } from "lucide-react";

export default function ParentLoading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
      <div className="relative">
        <div className="absolute inset-0 bg-emerald-500 rounded-full blur-xl opacity-20 animate-pulse" />
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin relative z-10" />
      </div>
      <p className="mt-6 text-sm font-bold tracking-widest uppercase text-emerald-500/80">Rapor Yükleniyor...</p>
    </div>
  );
}
