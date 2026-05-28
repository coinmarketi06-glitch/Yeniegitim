"use client";

import { useState } from "react";
import { login } from "@/app/auth/actions";
import { Shield } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else if (result?.success) {
      window.location.href = result.redirect;
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="z-10 w-full max-w-md p-8 bg-slate-800/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl shadow-black/50">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/30 mb-6">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-widest text-white uppercase">KAPASİTEMAX'A GİRİŞ</h1>
          <p className="text-slate-400 mt-2">Eğitimine kaldığın yerden devam et</p>
        </div>

        <form action={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">E-posta</label>
            <input 
              name="email"
              type="email" 
              required
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
              placeholder="ogrenci@kapasitemax.com"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Şifre</label>
              <Link href="#" className="text-xs text-cyan-400 hover:text-cyan-300">Şifremi Unuttum</Link>
            </div>
            <input 
              name="password"
              type="password" 
              required
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full py-4 text-lg mt-4 shadow-cyan-500/25">
            {isLoading ? "GİRİŞ YAPILIYOR..." : "GİRİŞ YAP"}
          </Button>
        </form>

        <div className="mt-8 text-center text-sm text-slate-400">
          Sistemimize henüz katılmadın mı?{" "}
          <Link href="/signup" className="text-cyan-400 hover:text-cyan-300 font-bold">
            KAYIT OL
          </Link>
        </div>
      </div>
    </div>
  );
}
