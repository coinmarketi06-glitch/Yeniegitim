"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function TeacherError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] p-6 text-center">
      <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.15)]">
        <AlertTriangle className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Sistem Hatası</h2>
      <p className="text-slate-400 max-w-sm mb-8">
        Verileri çekerken bir sorun oluştu. Lütfen tekrar deneyin.
      </p>
      <Button onClick={() => reset()} className="px-8 py-3 bg-red-500 hover:bg-red-600 shadow-red-500/20 text-white rounded-xl flex items-center gap-2">
        <RotateCcw className="w-5 h-5" /> Yeniden Yükle
      </Button>
    </div>
  );
}
