"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, Shield, Crown, Zap, ArrowRight, X, CreditCard, Gift } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

const plans = [
  {
    id: "student",
    name: "Öğrenci",
    description: "Tarihi fethetmeye başlamak isteyen bireysel savaşçılar için.",
    monthlyPrice: 199,
    yearlyPrice: 159, // billed annually at 159 * 12
    features: [
      "Tüm müfredat quizlerine erişim",
      "Standart karakter yetenek ağacı",
      "Global liderlik tablosu",
      "Günlük görevler"
    ],
    notIncluded: [
      "Detaylı yapay zeka analizleri",
      "Veliler için anlık bildirimler",
      "Özel zorluk (Boss) modları"
    ],
    icon: <Shield className="w-8 h-8 text-cyan-400" />,
    color: "cyan"
  },
  {
    id: "pro",
    name: "Pro (Veli & Öğretmen)",
    description: "Gelişimini en ince detayına kadar takip etmek isteyenler için.",
    monthlyPrice: 349,
    yearlyPrice: 279,
    popular: true,
    features: [
      "Öğrenci paketindeki her şey",
      "Sınırsız Veli/Öğretmen analitikleri",
      "Yapay zeka destekli konu analizi",
      "Anlık WhatsApp/SMS bildirimleri",
      "Tüm efsanevi karakter kilitlerini açar",
      "Özel zorluk (Boss) modlarına giriş"
    ],
    notIncluded: [],
    icon: <Crown className="w-8 h-8 text-amber-400" />,
    color: "amber"
  }
];

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  const handleCheckout = (plan: any) => {
    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-200 font-sans selection:bg-cyan-500/30 relative">
      
      {/* Background Ambience */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-[500px] bg-gradient-to-b from-cyan-500/10 via-amber-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-cyan-500/40 transition-shadow">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-widest text-white uppercase">KapasiteMax</span>
        </Link>
        <Link href="/">
          <Button variant="ghost" className="text-slate-400 hover:text-white">Giriş Yap</Button>
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center">
        
        <h1 className="text-4xl md:text-6xl font-black text-center text-white mb-6 tracking-tight drop-shadow-xl">
          Eğitimi Destansı Bir <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400">Maceraya Dönüştürün.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-400 text-center max-w-2xl mb-12">
          Sıkıcı sınavları bırakın. Oyunlaştırılmış yapay zeka destekli eğitim modelimizle tarih yazmaya hemen başlayın. 14 gün ücretsiz deneyin.
        </p>

        {/* Pricing Toggle */}
        <div className="flex items-center gap-4 mb-16 bg-slate-900/80 p-2 rounded-full border border-white/10 backdrop-blur-md shadow-2xl">
          <button 
            onClick={() => setIsYearly(false)}
            className={`px-6 py-3 rounded-full text-sm font-bold transition-all ${!isYearly ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Aylık Ödeme
          </button>
          <button 
            onClick={() => setIsYearly(true)}
            className={`relative px-6 py-3 rounded-full text-sm font-bold transition-all ${isYearly ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'text-slate-500 hover:text-slate-300'}`}
          >
            Yıllık Ödeme
            <span className="absolute -top-3 -right-2 bg-amber-500 text-[#0a0f1c] text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg">
              %20 İNDİRİM
            </span>
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl items-center">
          {plans.map((plan) => (
            <div 
              key={plan.id} 
              className={`relative flex flex-col rounded-3xl transition-all duration-300 ${
                plan.popular 
                  ? 'bg-slate-800/90 border-2 border-amber-500/50 shadow-[0_0_40px_rgba(245,158,11,0.2)] md:scale-105 z-10' 
                  : 'bg-slate-900/60 border border-white/10 hover:border-white/20 hover:bg-slate-900/80'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                  En Çok Tercih Edilen
                </div>
              )}

              <div className="p-8 border-b border-white/5">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${plan.color}-500/10 border border-${plan.color}-500/20`}>
                    {plan.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                </div>
                <p className="text-sm text-slate-400 h-10">{plan.description}</p>
                
                <div className="mt-8 flex items-end gap-1">
                  {typeof plan.monthlyPrice === "number" ? (
                    <>
                      <span className="text-4xl md:text-5xl font-black text-white">
                        ₺{isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-slate-500 font-medium mb-1.5">/ ay</span>
                    </>
                  ) : (
                    <span className="text-4xl font-black text-white">Özel Fiyat</span>
                  )}
                </div>
                
                {isYearly && typeof plan.yearlyPrice === "number" && (
                  <div className="text-sm font-medium text-emerald-400 mt-2">
                    Yıllık ödemede ₺{plan.yearlyPrice * 12} faturalandırılır
                  </div>
                )}
                {(!isYearly || typeof plan.yearlyPrice !== "number") && <div className="h-5 mt-2"></div>}
                
                <Button 
                  onClick={() => handleCheckout(plan)}
                  className={`w-full mt-8 py-6 text-lg rounded-xl font-bold ${
                    plan.popular 
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-[0_0_20px_rgba(245,158,11,0.4)]' 
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  {plan.id === "enterprise" ? "İletişime Geç" : "14 Gün Ücretsiz Dene"}
                </Button>
              </div>

              <div className="p-8 flex flex-col gap-4">
                <span className="text-sm font-bold text-slate-200 mb-2">Planda Neler Var?</span>
                
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 className={`w-5 h-5 shrink-0 text-${plan.color}-400`} />
                    <span className="text-sm text-slate-300">{feature}</span>
                  </div>
                ))}

                {plan.notIncluded.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-4">
                    {plan.notIncluded.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 opacity-50 grayscale">
                        <XCircle className="w-5 h-5 shrink-0 text-slate-500" />
                        <span className="text-sm text-slate-400 line-through">{feature}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      </main>

      {/* Checkout Modal (Mock) */}
      {showCheckout && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          {/* Overlay */}
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowCheckout(false)} />
          
          {/* Modal Content */}
          <div className="relative z-10 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Left side: Order Summary */}
            <div className="w-full md:w-5/12 bg-slate-950 p-8 border-b md:border-b-0 md:border-r border-slate-800/60 flex flex-col">
              <h2 className="text-xl font-bold text-white mb-6">Sipariş Özeti</h2>
              
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${selectedPlan.color}-500/10 border border-${selectedPlan.color}-500/20`}>
                  {selectedPlan.icon}
                </div>
                <div>
                  <h3 className="font-bold text-slate-200">{selectedPlan.name} Planı</h3>
                  <p className="text-xs text-slate-500">{isYearly ? 'Yıllık Faturalandırma' : 'Aylık Faturalandırma'}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 text-sm mb-8">
                <div className="flex justify-between text-slate-400">
                  <span>Abonelik Bedeli</span>
                  <span>₺{typeof selectedPlan.monthlyPrice === "number" ? (isYearly ? selectedPlan.yearlyPrice * 12 : selectedPlan.monthlyPrice) : 0}</span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>14 Günlük Deneme</span>
                  <span>-₺{typeof selectedPlan.monthlyPrice === "number" ? (isYearly ? selectedPlan.yearlyPrice * 12 : selectedPlan.monthlyPrice) : 0}</span>
                </div>
                <div className="h-px bg-slate-800 my-2" />
                <div className="flex justify-between items-end">
                  <span className="font-bold text-white">Bugün Ödenecek</span>
                  <span className="text-2xl font-black text-white">₺0</span>
                </div>
              </div>

              <div className="mt-auto bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-400 font-medium leading-relaxed">
                  14 gün boyunca hiçbir ücret ödemeyeceksiniz. Deneme süresi bitmeden önce iptal edebilirsiniz.
                </p>
              </div>
            </div>

            {/* Right side: Payment Details */}
            <div className="w-full md:w-7/12 p-8 flex flex-col relative">
              <button 
                onClick={() => setShowCheckout(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold text-white mb-6">Ödeme Bilgileri</h2>

              {/* Coupon Field */}
              <div className="mb-6">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Gift className="w-4 h-4" /> Kupon Kodu
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Eğitim2026" 
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500/50"
                  />
                  <Button variant="outline" className="border-slate-800 text-slate-300 hover:bg-slate-800">
                    Uygula
                  </Button>
                </div>
              </div>

              {/* Card Form */}
              <div className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <CreditCard className="w-4 h-4" /> Kart Numarası
                  </label>
                  <input 
                    type="text" 
                    placeholder="0000 0000 0000 0000" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 font-mono tracking-widest"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Son Kullanma</label>
                    <input 
                      type="text" 
                      placeholder="AA/YY" 
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">CVC</label>
                    <input 
                      type="text" 
                      placeholder="123" 
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 font-mono"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Kart Üzerindeki İsim</label>
                  <input 
                    type="text" 
                    placeholder="İsim Soyisim" 
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50"
                  />
                </div>
              </div>

              <Button className="w-full mt-8 py-6 text-lg rounded-xl font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-900 shadow-[0_0_20px_rgba(6,182,212,0.3)] flex items-center justify-center gap-2">
                14 Gün Ücretsiz Başla <ArrowRight className="w-5 h-5" />
              </Button>
              <p className="text-center text-xs text-slate-500 mt-4 font-medium flex items-center justify-center gap-2">
                <Shield className="w-4 h-4" /> 256-bit SSL Güvenli Ödeme
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
