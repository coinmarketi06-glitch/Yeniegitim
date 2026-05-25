"use client";

import { Suspense, useState, useEffect } from "react";
import { signup } from "@/app/auth/actions";
import { Shield, Swords, Crown, Flame, Sparkles } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useSearchParams } from "next/navigation";

const PACKAGES = [
  {
    id: "plan-1-sinif",
    name: "1. Sınıf Paket Aboneliği",
    price: "299 ₺",
    period: "Aylık",
    desc: "1. sınıf seviyesine özel konu anlatımları ve eğlenceli dersler",
    icon: "sword",
    glow: "shadow-[0_0_15px_rgba(16,185,129,0.15)] border-emerald-500/30 text-emerald-400"
  },
  {
    id: "plan-2-sinif",
    name: "2. Sınıf Paket Aboneliği",
    price: "299 ₺",
    period: "Aylık",
    desc: "2. sınıf düzeyine özel Türkçe, Matematik ve İngilizce dersleri",
    icon: "shield",
    glow: "shadow-[0_0_15px_rgba(6,182,212,0.15)] border-cyan-500/30 text-cyan-400"
  },
  {
    id: "plan-3-sinif",
    name: "3. Sınıf Paket Aboneliği",
    price: "299 ₺",
    period: "Aylık",
    desc: "3. sınıf müfredatına uygun konu anlatımları ve akıllı testler",
    icon: "flame",
    glow: "shadow-[0_0_15px_rgba(249,115,22,0.15)] border-orange-500/30 text-orange-400"
  },
  {
    id: "plan-8-sinif",
    name: "8. Sınıf LGS Hazırlık Paketi",
    price: "499 ₺",
    period: "Aylık",
    desc: "Lise Geçiş Sınavı (LGS) dersleri, denemeler ve canlı soru çözümleri",
    icon: "crown",
    glow: "shadow-[0_0_20px_rgba(139,92,246,0.2)] border-violet-500/40 text-violet-400"
  },
  {
    id: "plan-12-sinif",
    name: "12. Sınıf YKS Hazırlık Paketi",
    price: "599 ₺",
    period: "Aylık",
    desc: "YKS hazırlık konuları, deneme sınavı kulübü ve AI eksik analizi",
    icon: "sparkles",
    glow: "shadow-[0_0_25px_rgba(236,72,153,0.2)] border-pink-500/40 text-pink-400"
  }
];

function SignupForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("student");
  
  const searchParams = useSearchParams();
  const urlPlan = searchParams.get("plan");
  const [selectedPlanId, setSelectedPlanId] = useState("plan-1-sinif");

  // Sync plan from URL search parameters on load
  useEffect(() => {
    if (urlPlan && PACKAGES.some(pkg => pkg.id === urlPlan)) {
      setSelectedPlanId(urlPlan);
    }
  }, [urlPlan]);

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError(null);
    formData.append("role", selectedRole);
    
    // Append subscription plan info if role is student
    if (selectedRole === "student") {
      formData.append("subscription_plan_id", selectedPlanId);
      const matchedPlan = PACKAGES.find(pkg => pkg.id === selectedPlanId);
      formData.append("subscription_plan_name", matchedPlan ? matchedPlan.name : "1. Sınıf Paket Aboneliği");
    }
    
    const result = await signup(formData);
    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else if (result?.success) {
      window.location.href = result.redirect;
    }
  }

  const roles = [
    { id: "student", label: "ÖĞRENCİ", desc: "Savaşlara Katıl" },
    { id: "teacher", label: "ÖĞRETMEN", desc: "Görev Ver" },
    { id: "parent", label: "VELİ", desc: "Gelişimi İzle" }
  ];

  return (
    <div className="z-10 w-full max-w-2xl p-8 bg-slate-800/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl shadow-black/50">
      <div className="flex flex-col items-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6">
          <Shield className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-widest text-white uppercase">YENİ BİRLİK</h1>
        <p className="text-slate-400 mt-2">Fetih ordusuna katıl ve efsaneni yaz</p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm text-center">
            {error}
          </div>
        )}

        {/* Role Selection */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Birlik Türü (Rol)</label>
          <div className="grid grid-cols-3 gap-4">
            {roles.map(role => (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  selectedRole === role.id 
                    ? "bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)]" 
                    : "bg-slate-900/50 border-white/10 hover:border-white/30 text-slate-400"
                }`}
              >
                <span className={`font-bold text-sm ${selectedRole === role.id ? "text-cyan-400" : ""}`}>{role.label}</span>
                <span className="text-[10px] mt-1 opacity-70 uppercase tracking-widest">{role.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Personal Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Ad Soyad</label>
            <input 
              name="ad_soyad"
              type="text" 
              required
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm font-semibold"
              placeholder="Örn: Alparslan"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">E-posta</label>
            <input 
              name="email"
              type="email" 
              required
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm font-semibold"
              placeholder="komutan@fetih.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Şifre</label>
          <input 
            name="password"
            type="password" 
            required
            minLength={6}
            className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all text-sm font-semibold"
            placeholder="En az 6 karakter"
          />
        </div>

        {/* Dynamic Plan Selector for Student Role */}
        {selectedRole === "student" && (
          <div className="space-y-4 border-t border-white/5 pt-6 animate-fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
              <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">
                Savaş Planını Seç (Abonelik Paketi)
              </label>
            </div>
            <p className="text-xs text-slate-400">
              Kayıt işleminden sonra seçtiğin paketteki eğitim içeriklerine ve lig savaşlarına anında erişebileceksin.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[320px] overflow-y-auto pr-1">
              {PACKAGES.map((pkg) => {
                const isSelected = selectedPlanId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPlanId(pkg.id)}
                    className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all relative overflow-hidden group cursor-pointer ${
                      isSelected 
                        ? `bg-slate-900/80 ${pkg.glow}` 
                        : "bg-[#0d122e]/40 border-white/5 hover:border-white/20 text-slate-400"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
                    )}
                    
                    <div className="flex justify-between items-start gap-2 w-full">
                      <div className="flex-1">
                        <span className={`font-black text-sm uppercase tracking-wide block ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                          {pkg.name}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-1 leading-normal font-semibold">
                          {pkg.desc}
                        </span>
                      </div>
                      <div className={`p-2 rounded-xl border shrink-0 ${
                        isSelected ? 'bg-white/10 border-white/10' : 'bg-slate-950/40 border-white/5'
                      }`}>
                        {pkg.icon === "sword" && <Swords className="w-4.5 h-4.5" />}
                        {pkg.icon === "shield" && <Shield className="w-4.5 h-4.5" />}
                        {pkg.icon === "crown" && <Crown className="w-4.5 h-4.5" />}
                        {pkg.icon === "flame" && <Flame className="w-4.5 h-4.5" />}
                        {pkg.icon === "sparkles" && <Sparkles className="w-4.5 h-4.5" />}
                      </div>
                    </div>

                    <div className="flex justify-between items-end w-full mt-4 pt-3 border-t border-white/5 font-semibold">
                      <span className={`text-[10px] uppercase tracking-wider ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {pkg.period === "Tek Seferlik" ? "Tek Seferlik" : `Abonelik / ${pkg.period}`}
                      </span>
                      <span className={`text-base font-black font-mono ${isSelected ? 'text-cyan-400' : 'text-slate-300'}`}>
                        {pkg.price}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <Button type="submit" disabled={isLoading} className="w-full py-4 text-lg mt-6 shadow-cyan-500/25">
          {isLoading ? "ORDUYA KATILINIYOR..." : "ORDUYA KATIL"}
        </Button>
      </form>

      <div className="mt-8 text-center text-sm text-slate-400">
        Zaten bir komutansan, {" "}
        <Link href="/login" className="text-cyan-400 hover:text-cyan-300 font-bold">
          GİRİŞ YAP
        </Link>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0f1c] relative overflow-hidden py-12 px-4">
      {/* Background Effects */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
      
      <Suspense fallback={
        <div className="z-10 w-full max-w-xl p-8 bg-slate-800/40 backdrop-blur-2xl border border-white/10 rounded-3xl flex items-center justify-center text-white">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-cyan-500 mr-3" />
          Komuta Merkezi Yükleniyor...
        </div>
      }>
        <SignupForm />
      </Suspense>
    </div>
  );
}
