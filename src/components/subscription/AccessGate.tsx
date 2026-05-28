"use client";

import React from "react";
import { useProgressionStore } from "@/features/progression";
import Link from "next/link";
import { ShieldAlert, Sparkles } from "lucide-react";

export const PLAN_ENTITLEMENTS: Record<string, string[]> = {
  "free": ["video", "pdf", "quiz"],
  "plan-1-sinif": ["video", "pdf", "quiz"],
  "plan-2-sinif": ["video", "pdf", "quiz"],
  "plan-3-sinif": ["video", "pdf", "quiz"],
  "plan-4-sinif": ["video", "pdf", "quiz"],
  "plan-5-sinif": ["video", "pdf", "quiz"],
  "plan-6-sinif": ["video", "pdf", "quiz"],
  "plan-7-sinif": ["video", "pdf", "quiz"],
  "plan-8-sinif": ["video", "pdf", "quiz", "homework", "live_lesson"],
  "plan-9-sinif": ["video", "pdf", "quiz", "homework"],
  "plan-10-sinif": ["video", "pdf", "quiz", "homework"],
  "plan-11-sinif": ["video", "pdf", "quiz", "homework"],
  "plan-12-sinif": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
  "plan-vip": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"],
  "plan-camp": ["video", "pdf", "live_lesson"],
  "plan-premium": ["video", "pdf", "quiz", "homework", "live_lesson", "coaching", "club"]
};

interface AccessGateProps {
  requiredEntitlement: string;
  children: React.ReactNode;
}

export function AccessGate({ requiredEntitlement, children }: AccessGateProps) {
  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId) || "free";
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName) || "Ücretsiz Paket";
  const subscriptionExpiresAt = useProgressionStore((state) => state.subscriptionExpiresAt);
  const isLoading = useProgressionStore((state) => state.isLoading);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] bg-[#050814]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  const isExpired = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) < new Date() : false;
  const effectivePlanId = isExpired ? "free" : subscriptionPlanId;
  const userEntitlements = PLAN_ENTITLEMENTS[effectivePlanId] || ["video", "pdf", "quiz"];
  const hasAccess = userEntitlements.includes(requiredEntitlement);

  if (!hasAccess) {
    const featureNameMap: Record<string, string> = {
      "live_lesson": "Canlı Dersler",
      "homework": "Ödevler & Teslimler",
      "coaching": "Tekrar Sistemi & AI Destek",
      "club": "Rehberlik & Özel Kulüp",
      "quiz": "Quiz & Deneme Sınavları"
    };

    const featureName = featureNameMap[requiredEntitlement] || requiredEntitlement;

    if (isExpired) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050814] text-slate-200 px-4">
          <div className="flex flex-col items-center justify-center p-8 md:p-16 text-center max-w-2xl w-full bg-[#0a0f1c]/80 border border-red-500/20 backdrop-blur-xl rounded-3xl shadow-2xl relative overflow-hidden animate-in fade-in duration-300">
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-[100px] opacity-10 pointer-events-none bg-red-500" />
            <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-[100px] opacity-10 pointer-events-none bg-red-800" />
            
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(239,68,68,0.25)] animate-pulse">
              <ShieldAlert className="w-8 h-8 text-red-500" />
            </div>

            <h2 className="text-xl md:text-2xl font-black text-red-500 uppercase tracking-wider mb-3 animate-pulse">PAKETİNİZİN SÜRESİ DOLDU</h2>
            <p className="text-sm text-slate-400 mb-6 max-w-md leading-relaxed">
              1 yıllık abonelik paketinizin süresi sona ermiştir. Eğitime kesintisiz devam etmek ve KapasiteMax yolculuğunuza kaldığınız yerden devam etmek için lütfen paketini yenileyin.
            </p>

            <div className="flex flex-col gap-1.5 px-6 py-4 bg-slate-950/60 border border-slate-800/60 rounded-2xl mb-8 w-full max-w-sm text-left">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-bold uppercase tracking-wider">Geçmiş Paketiniz:</span>
                <span className="text-slate-300 font-black">{subscriptionPlanName}</span>
              </div>
              <div className="flex justify-between items-center text-xs mt-2 pt-2 border-t border-slate-800">
                <span className="text-slate-500 font-bold uppercase tracking-wider">Bitiş Tarihi:</span>
                <span className="text-red-400 font-mono font-bold">{new Date(subscriptionExpiresAt!).toLocaleDateString("tr-TR")}</span>
              </div>
            </div>

            <Link href="/ogrenci/abonelik">
              <button className="px-8 py-4 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_25px_rgba(239,68,68,0.3)] hover:shadow-[0_0_35px_rgba(239,68,68,0.5)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer">
                <Sparkles className="w-4 h-4 fill-white" /> Paketi Yenile & Devam Et
              </button>
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050814] text-slate-200 px-4">
        <div className="flex flex-col items-center justify-center p-8 md:p-16 text-center max-w-2xl w-full bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-[100px] opacity-10 pointer-events-none bg-cyan-500" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-[100px] opacity-10 pointer-events-none bg-indigo-500" />
          
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(6,182,212,0.15)]">
            <ShieldAlert className="w-8 h-8 text-cyan-400" />
          </div>

          <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider mb-3">BU BÖLÜME ERİŞİMİNİZ BULUNMAMAKTADIR</h2>
          <p className="text-sm text-slate-400 mb-6 max-w-md leading-relaxed">
            <span className="text-cyan-400 font-bold">{featureName}</span> özelliğine erişmek için aktif paketinizin bu yetkiyi içermesi gerekmektedir.
          </p>

          <div className="flex flex-col gap-1.5 px-6 py-4 bg-slate-950/60 border border-slate-800/60 rounded-2xl mb-8 w-full max-w-sm text-left">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-bold uppercase tracking-wider">Aktif Paketiniz:</span>
              <span className="text-slate-300 font-black">{subscriptionPlanName}</span>
            </div>
          </div>

          <Link href="/ogrenci/abonelik">
            <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_25px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer">
              <Sparkles className="w-4 h-4 fill-white" /> Aboneliğini Yükselt
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
