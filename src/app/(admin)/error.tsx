"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminError({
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
      <div className="w-20 h-20 bg-red-500/10 rounded-xl flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.15)]">
        <AlertCircle className="w-10 h-10 text-red-500" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Sunucu Hatası</h2>
      <p className="text-slate-400 max-w-sm mb-8">
        İşlem sırasında bir bağlantı hatası oluştu. Log kayıtları oluşturuldu.
      </p>
      <Button onClick={() => reset()} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20 text-white rounded-xl flex items-center gap-2">
        <RefreshCw className="w-5 h-5" /> Yeniden Dene
      </Button>
    </div>
  );
}
