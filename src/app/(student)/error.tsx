"use client";

import { useEffect } from "react";
import { ShieldAlert, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function StudentError({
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
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center h-full">
      <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
        <ShieldAlert className="w-12 h-12 text-red-500" />
      </div>
      <h2 className="text-3xl font-black text-white tracking-widest uppercase mb-2">Hata Oluştu!</h2>
      <p className="text-slate-400 max-w-md mb-8">
        Karargâhta beklenmedik bir sorunla karşılaştık. Komutanlar durumu inceliyor. Lütfen tekrar deneyin.
      </p>
      <Button onClick={() => reset()} className="px-8 py-3 bg-red-500 hover:bg-red-600 shadow-red-500/20 text-white rounded-xl flex items-center gap-2">
        <RefreshCw className="w-5 h-5" /> YENİDEN YÜKLE
      </Button>
    </div>
  );
}
