"use client";

import { useState, useEffect } from "react";
import { 
  CreditCard, Check, ArrowRight, ShieldCheck, Download, AlertCircle, 
  Sparkles, CheckCircle2, Lock, Landmark
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { createClient } from "@/utils/supabase/client";


// Mock Pricing Packages
const PACKAGES = [
  {
    id: "pkg_1s",
    name: "1. Sınıf Paket Aboneliği",
    price: "299 ₺",
    period: "Aylık",
    popular: false,
    color: "border-slate-800",
    features: [
      "Tüm 1. Sınıf Konu Anlatımları",
      "Detaylı Görsel Alıştırmalar",
      "Haftalık Canlı Okul Desteği",
      "Eğlenceli Günlük Görevler & Ödüller",
      "AI Destekli Akıllı Takip"
    ]
  },
  {
    id: "pkg_12s",
    name: "12. Sınıf YKS Hazırlık Paketi",
    price: "599 ₺",
    period: "Aylık",
    popular: true,
    color: "border-violet-500 shadow-[0_0_25px_rgba(139,92,246,0.15)]",
    features: [
      "Tüm 12. Sınıf & YKS Video Dersleri",
      "Sınırsız Canlı Ders Katılımı",
      "Yapay Zeka Destekli Eksik Analizi",
      "Aylık Kişiselleştirilmiş YKS Karnesi",
      "Özel Soru Çözüm Kulübü Erişimi",
      "Öncelikli Rehber Öğretmen Görüşmesi"
    ]
  },
  {
    id: "pkg_8s",
    name: "8. Sınıf LGS Hazırlık Paketi",
    price: "499 ₺",
    period: "Aylık",
    popular: false,
    color: "border-slate-800",
    features: [
      "Tüm 8. Sınıf & LGS Konuları",
      "LGS Yeni Nesil Çözümlü Testler",
      "Haftalık Canlı Soru Çözüm Kampları",
      "Türkiye Geneli LGS Denemeleri",
      "AI Destekli Tekrar Sistemi"
    ]
  }
];

// Mock Invoices
const INVOICES = [
  { id: "inv003", date: "2026-05-10", desc: "12. Sınıf YKS Hazırlık Paketi - Aylık Abonelik", total: "599 ₺", status: "Ödendi" },
  { id: "inv002", date: "2026-04-10", desc: "12. Sınıf YKS Hazırlık Paketi - Aylık Abonelik", total: "599 ₺", status: "Ödendi" },
  { id: "inv001", date: "2026-03-10", desc: "1. Sınıf Paket Aboneliği - Başlangıç", total: "299 ₺", status: "Ödendi" }
];

export default function StudentAbonelikPage() {
  const subscriptionPlanName = useProgressionStore((state) => state.subscriptionPlanName);
  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId);
  const setInitialData = useProgressionStore((state) => state.setInitialData);

  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [activeSubscription, setActiveSubscription] = useState<any>({
    name: subscriptionPlanName || "1. Sınıf Paket Aboneliği",
    expiryDate: "2026-06-10",
    daysLeft: 20
  });

  // Keep local state in sync when Zustand store is loaded
  useEffect(() => {
    if (subscriptionPlanName) {
      setActiveSubscription({
        name: subscriptionPlanName,
        expiryDate: "2026-06-21",
        daysLeft: 30
      });
    }
  }, [subscriptionPlanName]);

  // Credit Card Form States
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isFlipped, setIsFlipped] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  const handleInstantSwitch = async (pkg: any) => {
    let targetPlanId = "plan-1-sinif";
    let targetPlanName = "1. Sınıf Paket Aboneliği";

    if (pkg.id === "pkg_8s") {
      targetPlanId = "plan-8-sinif";
      targetPlanName = "8. Sınıf LGS Hazırlık Paketi";
    } else if (pkg.id === "pkg_12s") {
      targetPlanId = "plan-12-sinif";
      targetPlanName = "12. Sınıf YKS Hazırlık Paketi";
    } else if (pkg.id === "pkg_1s") {
      targetPlanId = "plan-1-sinif";
      targetPlanName = "1. Sınıf Paket Aboneliği";
    }

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Fetch the target plan's allowed_grades
        const { data: planData } = await supabase
          .from("subscription_plans")
          .select("allowed_grades")
          .eq("id", targetPlanId)
          .single();

        const allowedGrades = planData?.allowed_grades || [];

        // Fetch student's current grade
        const { data: profile } = await supabase
          .from("profiles")
          .select("grade")
          .eq("id", user.id)
          .single();

        const currentGrade = profile?.grade || "Belirtilmedi";
        let newGrade = currentGrade;

        if (allowedGrades.length > 0 && !allowedGrades.includes(currentGrade)) {
          newGrade = allowedGrades[0];
        }

        // 1. Update DB profile in Supabase so it persists
        const { error } = await supabase
          .from('profiles')
          .update({
            subscription_plan_id: targetPlanId,
            subscription_plan_name: targetPlanName,
            grade: newGrade
          })
          .eq('id', user.id);

        if (error) throw error;

        // 2. Update Zustand store so other pages update in real-time
        setInitialData({
          subscriptionPlanId: targetPlanId,
          subscriptionPlanName: targetPlanName,
          grade: newGrade
        });
      }

      // Update active subscription state locally
      setActiveSubscription({
        name: targetPlanName,
        expiryDate: "2026-06-21",
        daysLeft: 30
      });

      alert(`Abonelik paketiniz doğrudan "${targetPlanName}" olarak güncellendi!`);

    } catch (err) {
      console.error("Error switching subscription:", err);
      alert("Abonelik güncellenirken bir hata oluştu.");
    }
  };

  const handleSelectPlan = (pkg: any) => {
    setSelectedPlan(pkg);
    setCheckoutSuccess(false);
    setCheckoutLoading(false);
    setCardNumber("");
    setCardName("");
    setCardExpiry("");
    setCardCvv("");
  };

  const handleCardNumberChange = (val: string) => {
    // Format card number: xxxx xxxx xxxx xxxx
    const sanitized = val.replace(/[^0-9]/g, "");
    let formatted = "";
    for (let i = 0; i < sanitized.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) formatted += " ";
      formatted += sanitized[i];
    }
    setCardNumber(formatted);
  };

  const handleExpiryChange = (val: string) => {
    // Format expiry date: MM/YY
    const sanitized = val.replace(/[^0-9]/g, "");
    let formatted = "";
    if (sanitized.length >= 1) {
      formatted += sanitized.substring(0, 2);
    }
    if (sanitized.length >= 3) {
      formatted += "/" + sanitized.substring(2, 4);
    }
    setCardExpiry(formatted);
  };

  const handleCvvChange = (val: string) => {
    const sanitized = val.replace(/[^0-9]/g, "");
    setCardCvv(sanitized.substring(0, 3));
  };

  const handleProcessCheckout = async () => {
    setCheckoutLoading(true);

    // Map selected plan pkg ID to standard plan ID and name
    let targetPlanId = "plan-1-sinif";
    let targetPlanName = "1. Sınıf Paket Aboneliği";

    if (selectedPlan.id === "pkg_8s") {
      targetPlanId = "plan-8-sinif";
      targetPlanName = "8. Sınıf LGS Hazırlık Paketi";
    } else if (selectedPlan.id === "pkg_12s") {
      targetPlanId = "plan-12-sinif";
      targetPlanName = "12. Sınıf YKS Hazırlık Paketi";
    } else if (selectedPlan.id === "pkg_1s") {
      targetPlanId = "plan-1-sinif";
      targetPlanName = "1. Sınıf Paket Aboneliği";
    }

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Fetch the target plan's allowed_grades
        const { data: planData } = await supabase
          .from("subscription_plans")
          .select("allowed_grades")
          .eq("id", targetPlanId)
          .single();

        const allowedGrades = planData?.allowed_grades || [];

        // Fetch student's current grade
        const { data: profile } = await supabase
          .from("profiles")
          .select("grade")
          .eq("id", user.id)
          .single();

        const currentGrade = profile?.grade || "Belirtilmedi";
        let newGrade = currentGrade;

        if (allowedGrades.length > 0 && !allowedGrades.includes(currentGrade)) {
          newGrade = allowedGrades[0];
        }

        // 1. Update DB profile in Supabase so it persists
        const { error } = await supabase
          .from('profiles')
          .update({
            subscription_plan_id: targetPlanId,
            subscription_plan_name: targetPlanName,
            grade: newGrade
          })
          .eq('id', user.id);

        if (error) throw error;

        // 2. Update Zustand store so other pages update in real-time
        setInitialData({
          subscriptionPlanId: targetPlanId,
          subscriptionPlanName: targetPlanName,
          grade: newGrade
        });
      }

      // Simulate safe mock purchasing processing
      setTimeout(() => {
        setCheckoutLoading(false);
        setCheckoutSuccess(true);
        setActiveSubscription({
          name: targetPlanName,
          expiryDate: "2026-06-21",
          daysLeft: 30
        });
        // Clear selections
        setTimeout(() => {
          setSelectedPlan(null);
          setCheckoutSuccess(false);
        }, 2000);
      }, 1500);

    } catch (err) {
      console.error("Error updating subscription:", err);
      alert("Abonelik güncellenirken bir hata oluştu.");
      setCheckoutLoading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-violet-500" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-indigo-500" />

      <TopHeader role="student" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* Page Header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/20 flex items-center justify-center border border-violet-500/50 shadow-[0_0_15px_rgba(139,92,246,0.3)]">
            <CreditCard className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Abonelik & Premium</h1>
            <p className="text-slate-400 text-sm">KapasiteMax Premium paketlerini inceleyin, güvenli ödeme simülasyonu ile üyeliğinizi yükseltin.</p>
          </div>
        </div>

        {/* Active Subscription Summary */}
        <div className="bg-[#0b0f24] border border-white/5 p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block mb-0.5">Aktif Abonelik</span>
              <h3 className="text-lg font-extrabold text-white uppercase leading-none">{activeSubscription.name}</h3>
              <p className="text-xs text-slate-500 mt-2 font-bold">Bir sonraki fatura tarihi: {activeSubscription.expiryDate}</p>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/25 px-5 py-3 rounded-2xl text-center">
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">Kalan Süre</span>
            <span className="text-lg font-black text-white">{activeSubscription.daysLeft} GÜN</span>
          </div>
        </div>

        {/* VIEW 1: Pricing Packages Grid */}
        <div className="flex flex-col gap-6">
          <h3 className="text-xl font-black uppercase tracking-wider text-white">KapasiteMax Paketleri</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PACKAGES.map((pkg) => (
              <div 
                key={pkg.id}
                className={`bg-[#0b0f24] border-2 ${pkg.color} rounded-3xl p-8 flex flex-col justify-between hover:scale-[1.01] transition-all relative overflow-hidden`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-violet-500 text-slate-950 font-black text-[9px] uppercase tracking-widest px-4 py-1.5 rounded-bl-2xl flex items-center gap-1 shadow-lg shadow-violet-500/20">
                    <Sparkles className="w-3 h-3 text-slate-950" /> EN POPÜLER
                  </div>
                )}

                <div>
                  <h4 className="text-lg font-black text-white uppercase tracking-wide mb-1">{pkg.name}</h4>
                  
                  {/* Pricing */}
                  <div className="flex items-baseline gap-1.5 my-6">
                    <span className="text-3xl font-black text-white">{pkg.price}</span>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">/ {pkg.period}</span>
                  </div>

                  <div className="border-t border-white/5 my-6" />

                  {/* Features list */}
                  <ul className="space-y-3.5 mb-8 text-xs font-bold text-slate-300">
                    {pkg.features.map((feat, i) => (
                      <li key={i} className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-violet-400 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2.5">
                  <Button
                    onClick={() => handleInstantSwitch(pkg)}
                    className="w-full py-3.5 text-[10px] font-black uppercase tracking-widest bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl cursor-pointer shadow-md shadow-emerald-600/10 border-0 flex justify-center items-center"
                  >
                    Doğrudan Paket Değiştir
                  </Button>
                  
                  <Button
                    onClick={() => handleSelectPlan(pkg)}
                    className={`w-full py-3 text-[10px] font-black uppercase tracking-widest rounded-2xl cursor-pointer ${
                      pkg.popular 
                        ? "bg-violet-950/20 hover:bg-violet-950/40 border border-violet-500/50 text-violet-300" 
                        : "bg-[#0c122e] hover:bg-slate-900 border border-white/5 hover:border-white/10 text-slate-400"
                    }`}
                  >
                    Kartla Ödeme Simülasyonu
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* VIEW 2: Safe Interactive Credit Card Checkout Modal / Modal Box */}
        {selectedPlan && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-[#0b0f24] border border-white/10 w-full max-w-4xl rounded-[40px] p-6 md:p-12 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              
              <button 
                onClick={() => setSelectedPlan(null)}
                className="absolute top-6 right-6 text-slate-500 hover:text-white text-xs font-extrabold uppercase tracking-widest"
              >
                Kapat
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-4">
                
                {/* Visual Credit Card Flipping Card */}
                <div className="flex flex-col gap-6 items-center justify-center">
                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest block text-center">ÖDEME KARTI GÖRÜNÜMÜ</span>

                  {/* Card Container */}
                  <div className="w-80 h-48 relative perspective-1000">
                    <div className={`w-full h-full relative transition-transform duration-700 transform-style-preserve-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                      
                      {/* CARD FRONT */}
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-800 rounded-3xl p-6 flex flex-col justify-between shadow-2xl border border-white/10 backface-hidden text-white font-mono">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1">
                            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                            <span className="text-xs font-black tracking-widest uppercase">KAPASİTEMAX CARD</span>
                          </div>
                          <Landmark className="w-6 h-6 text-white/80" />
                        </div>

                        {/* Card Chip icon mockup */}
                        <div className="w-10 h-7 bg-amber-400/80 rounded-md my-2" />

                        {/* Card Number */}
                        <div className="text-lg font-black tracking-widest text-center my-1.5">
                          {cardNumber || "•••• •••• •••• ••••"}
                        </div>

                        {/* Name and Expiry */}
                        <div className="flex justify-between items-end text-[10px] uppercase font-bold tracking-wider text-white/90">
                          <div>
                            <span className="text-white/50 block text-[8px] tracking-normal mb-0.5">KART SAHİBİ</span>
                            <span>{cardName || "İSİM SOYİSİM"}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-white/50 block text-[8px] tracking-normal mb-0.5">SON KUL. TAR.</span>
                            <span>{cardExpiry || "AA/YY"}</span>
                          </div>
                        </div>
                      </div>

                      {/* CARD BACK */}
                      <div className="absolute inset-0 bg-gradient-to-br from-violet-800 to-indigo-900 rounded-3xl flex flex-col justify-between shadow-2xl border border-white/10 backface-hidden rotate-y-180 text-white font-mono">
                        {/* Black magnetic line */}
                        <div className="w-full h-10 bg-slate-950 mt-6" />

                        {/* CVV slot */}
                        <div className="px-6 py-2">
                          <div className="text-[8px] text-white/50 mb-1 text-right">GÜVENLİK KODU</div>
                          <div className="bg-white/15 h-8 rounded px-3 flex items-center justify-end text-sm font-bold tracking-wider">
                            {cardCvv || "•••"}
                          </div>
                        </div>

                        <div className="p-6 text-[8px] text-white/40 leading-tight">
                          Bu bir mock güvenli ödeme simülasyonudur. Gerçek hiçbir işlem yapılmayacak, kart bilgileri depolanmayacaktır.
                        </div>
                      </div>

                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 font-bold leading-relaxed text-center max-w-xs">
                    Karta tıklayarak veya CVV hanesine odaklanarak kartın arka yüzünü görebilirsiniz.
                  </p>
                </div>

                {/* Form fields & loading action */}
                <div className="flex flex-col justify-between">
                  {checkoutSuccess ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 animate-scale-in">
                      <CheckCircle2 className="w-16 h-16 text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] animate-bounce" />
                      <h4 className="text-lg font-black text-white uppercase tracking-wider">Ödeme Başarılı!</h4>
                      <p className="text-xs text-slate-400 font-semibold max-w-xs leading-relaxed">
                        Aboneliğiniz başarıyla yükseltildi. Hoş geldin Premium Kahraman! Sayfa yenileniyor...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">ÖDENECEK TUTAR</span>
                        <span className="text-lg font-black text-white bg-violet-500/20 px-3 py-1 rounded-md border border-violet-500/30 font-mono">{selectedPlan.price}</span>
                      </div>

                      <div className="border-t border-white/5 my-4" />

                      {/* Cardholder Name */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Kart Sahibi</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.toUpperCase())}
                          onFocus={() => setIsFlipped(false)}
                          placeholder="KART ÜZERİNDEKİ İSİM"
                          className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-violet-500 transition-all font-semibold font-mono"
                        />
                      </div>

                      {/* Card Number */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Kart Numarası</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => handleCardNumberChange(e.target.value)}
                          onFocus={() => setIsFlipped(false)}
                          placeholder="0000 0000 0000 0000"
                          className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-violet-500 transition-all font-semibold font-mono"
                        />
                      </div>

                      {/* Expiry and CVV Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Son Kullanma</label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => handleExpiryChange(e.target.value)}
                            onFocus={() => setIsFlipped(false)}
                            placeholder="AA/YY"
                            className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-violet-500 transition-all font-semibold font-mono"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">CVV / CVC</label>
                          <input
                            type="text"
                            value={cardCvv}
                            onChange={(e) => handleCvvChange(e.target.value)}
                            onFocus={() => setIsFlipped(true)}
                            onBlur={() => setIsFlipped(false)}
                            placeholder="000"
                            className="w-full bg-slate-950 border border-white/5 rounded-xl p-3.5 text-xs text-slate-200 outline-none focus:border-violet-500 transition-all font-semibold font-mono"
                          />
                        </div>
                      </div>

                      {/* Secure Info Alert */}
                      <div className="bg-slate-950 border border-white/5 p-4 rounded-2xl flex gap-3 items-start text-[10px] font-bold text-slate-500 mt-2">
                        <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-slate-300 block mb-0.5">256-Bit SSL Mock Güvenli Entegrasyon</span>
                          Bu form yalnızca simülasyon amaçlıdır. Hiçbir gerçek ücret tahsil edilmez.
                        </div>
                      </div>

                      {/* Action Checkout button */}
                      <Button
                        onClick={handleProcessCheckout}
                        disabled={checkoutLoading || cardNumber.length < 19 || cardExpiry.length < 5 || cardCvv.length < 3 || !cardName.trim()}
                        className="w-full py-4 text-xs font-black uppercase tracking-widest bg-violet-600 hover:bg-violet-700 text-white rounded-2xl shadow-lg shadow-violet-600/10 cursor-pointer disabled:opacity-50 mt-4"
                      >
                        {checkoutLoading ? "İşlem Yapılıyor..." : `Güvenli Ödeme Yap: ${selectedPlan.price}`}
                      </Button>
                    </div>
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Invoice / Billing History Table */}
        <div className="flex flex-col gap-6">
          <h3 className="text-xl font-black uppercase tracking-wider text-white">Fatura ve Ödeme Geçmişi</h3>
          
          <div className="bg-[#0b0f24] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs font-bold text-slate-300">
                <thead>
                  <tr className="border-b border-white/5 bg-slate-950/60 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    <th className="p-5">Fatura ID</th>
                    <th className="p-5">Tarih</th>
                    <th className="p-5">Açıklama</th>
                    <th className="p-5">Toplam Tutar</th>
                    <th className="p-5">Durum</th>
                    <th className="p-5 text-right">Eylem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {INVOICES.map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/5 transition-all">
                      <td className="p-5 font-mono text-slate-500">{inv.id}</td>
                      <td className="p-5">{inv.date}</td>
                      <td className="p-5 text-slate-200">{inv.desc}</td>
                      <td className="p-5 font-mono">{inv.total}</td>
                      <td className="p-5">
                        <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md">
                          {inv.status}
                        </span>
                      </td>
                      <td className="p-5 text-right">
                        <button className="text-[10px] font-black uppercase tracking-widest text-violet-400 hover:text-violet-300 flex items-center gap-1 ml-auto">
                          <Download className="w-3.5 h-3.5" /> Fatura İndir
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
