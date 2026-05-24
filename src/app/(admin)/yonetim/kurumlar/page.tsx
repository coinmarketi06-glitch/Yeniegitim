"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function KurumlarRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/yonetim/dashboard");
  }, [router]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
      Yönlendiriliyorsunuz...
    </div>
  );
}
