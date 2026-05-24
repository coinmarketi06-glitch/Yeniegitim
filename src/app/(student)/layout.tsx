"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#0a0f1c] text-slate-200 font-sans selection:bg-cyan-500/30">
      {/* Centralized Student Sidebar */}
      <Sidebar role="student" />

      {/* Main Content Area */}
      {children}

      {/* Centralized Student Mobile Navigation */}
      <MobileNav role="student" />
    </div>
  );
}
