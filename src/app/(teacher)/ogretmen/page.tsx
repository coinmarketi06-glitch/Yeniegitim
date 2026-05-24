"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function TeacherPage() {
  const router = useRouter();
  
  useEffect(() => {
    router.replace("/ogretmen/dashboard");
  }, [router]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
      <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
      <p className="text-sm">Öğretmen paneline yönlendiriliyorsunuz...</p>
    </div>
  );
}
