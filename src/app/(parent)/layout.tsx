"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#0a0f1c] text-slate-200 font-sans selection:bg-emerald-500/30">
      <Sidebar role="parent" />
      {children}
      <MobileNav role="parent" />
    </div>
  );
}
