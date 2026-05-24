"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#0a0f1c] text-slate-200 font-sans selection:bg-purple-500/30">
      <Sidebar role="admin" />
      {children}
      <MobileNav role="admin" />
    </div>
  );
}
