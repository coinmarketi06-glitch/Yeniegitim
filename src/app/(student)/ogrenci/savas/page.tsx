"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ExamBattle } from "@/features/exams";

export default function BattlePage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-[#0a0f1c]">
        <Loader2 className="w-12 h-12 animate-spin text-cyan-500" />
      </div>
    }>
      <ExamBattle />
    </Suspense>
  );
}
