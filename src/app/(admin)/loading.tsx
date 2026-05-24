"use client";

import { Server } from "lucide-react";

export default function AdminLoading() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh]">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500 rounded-full blur-xl opacity-20 animate-pulse" />
        <Server className="w-12 h-12 text-indigo-500 animate-pulse relative z-10" />
      </div>
      <p className="mt-6 text-sm font-bold tracking-widest uppercase text-indigo-500/80">Sistem Bağlanıyor...</p>
    </div>
  );
}
