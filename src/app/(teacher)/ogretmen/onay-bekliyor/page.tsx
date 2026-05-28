"use client";

import { useState, useTransition } from "react";
import { ShieldAlert, RefreshCw, LogOut, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";

export default function TeacherPendingApprovalPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Refresh page to trigger middleware verification against updated JWT
    setTimeout(() => {
      window.location.href = "/ogretmen";
    }, 1000);
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logout();
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#030712] relative overflow-hidden px-4">
      {/* Decorative Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative max-w-lg w-full bg-slate-900/40 border border-white/5 rounded-3xl p-8 md:p-10 backdrop-blur-xl shadow-2xl flex flex-col items-center text-center">
        {/* Neon Light Border Glow Accent */}
        <div className="absolute inset-0 rounded-3xl border border-cyan-500/20 pointer-events-none animate-pulse" />
        
        {/* Top Header Badge */}
        <span className="text-xs font-semibold text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20 flex items-center gap-1.5 mb-8 animate-bounce">
          <Sparkles className="w-3.5 h-3.5" /> Kayıt Tamamlandı
        </span>

        {/* Animated Icon Container */}
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/30 relative">
            <ShieldAlert className="w-10 h-10 text-cyan-400 animate-pulse" />
            
            {/* Soft decorative spinning ring */}
            <div className="absolute inset-0 w-full h-full border border-cyan-400/20 rounded-2xl animate-spin [animation-duration:10s]" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-4 leading-tight">
          Hesabınız <span className="text-cyan-400 font-extrabold">Onay Bekliyor</span>
        </h1>

        {/* Description */}
        <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-sm">
          KapasiteMax Eğitim Platformu'na öğretmen kaydınız başarıyla alındı. Platform kalitesini korumak amacıyla hesabınız yönetici (admin) onayından sonra aktif olacaktır.
        </p>

        {/* Informative Step Box */}
        <div className="w-full bg-slate-950/60 border border-white/5 rounded-2xl p-5 mb-8 text-left flex flex-col gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Adım 1: Kayıt Formu</h3>
              <p className="text-xs text-slate-500 mt-0.5">Bilgileriniz veri tabanına güvenle kaydedildi.</p>
            </div>
          </div>
          <div className="h-4 w-px bg-slate-800 ml-2.5 -my-2" />
          <div className="flex items-start gap-3">
            <div className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Adım 2: Admin Değerlendirmesi</h3>
              <p className="text-xs text-slate-400 mt-0.5">Yönetici bilgilerinizi kontrol ediyor.</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all duration-300 font-bold border border-cyan-500/20"
          >
            {isRefreshing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Durumu Yenile
          </Button>

          <Button
            onClick={handleLogout}
            disabled={isPending}
            variant="ghost"
            className="flex-1 bg-slate-850 hover:bg-slate-800 text-slate-300 border border-white/5 rounded-xl font-bold transition-all"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4 mr-2 text-rose-400" />
            )}
            Çıkış Yap
          </Button>
        </div>
      </div>
    </div>
  );
}
