"use client";

import { useState, useEffect } from "react";
import { CreditCard, Check, ShieldCheck, Star, Loader2, AlertCircle, Calendar, Sparkles, Receipt, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";
import { Modal, ModalHeader, ModalContent } from "@/components/ui/Modal";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/Table";

const PLAN_NAMES: Record<string, string> = {
  monthly: "Aylık Gelişim Planı",
  semi_annual: "Yarıyıl Avantaj Paketi (6 Aylık)",
  annual: "Yıllık Premium Kampanya"
};

const plans = [
  {
    id: "monthly",
    name: "Aylık Gelişim",
    price: "499",
    period: "/ay",
    description: "Esnek bir başlangıç yapmak isteyenler için ideal.",
    features: [
      "Sınırsız video ders erişimi",
      "Aylık 1.000 soru çözme hakkı",
      "Haftalık deneme sınavı",
      "Temel AI gelişim analizi"
    ],
    popular: false,
    color: "border-slate-800",
    btnColor: "bg-slate-800 hover:bg-slate-700 text-white"
  },
  {
    id: "semi_annual",
    name: "Yarıyıl (6 Ay)",
    price: "399",
    period: "/ay",
    description: "Düzenli çalışma rutini kuran öğrenciler için.",
    features: [
      "Tüm Aylık Gelişim özellikleri",
      "Sınırsız soru bankası erişimi",
      "Canlı derslere katılım hakkı",
      "Detaylı AI Veli Raporlaması",
      "Veli SMS bildirimleri"
    ],
    popular: true,
    color: "border-cyan-500 shadow-[0_0_30px_rgba(34,211,238,0.15)]",
    btnColor: "bg-cyan-600 hover:bg-cyan-700 text-white shadow-[0_0_20px_rgba(8,145,178,0.4)]"
  },
  {
    id: "annual",
    name: "Yıllık Premium",
    price: "299",
    period: "/ay",
    description: "Sınav yılındaki öğrenciler için eksiksiz paket.",
    features: [
      "Tüm Yarıyıl özellikleri",
      "Birebir rehberlik görüşmesi (Ayda 1)",
      "Premium Lig rozeti ve ekstra XP",
      "Özel soru sorma hakkı (Öğretmene)",
      "Basılı deneme seti hediyesi"
    ],
    popular: false,
    color: "border-slate-800",
    btnColor: "bg-slate-800 hover:bg-slate-700 text-white"
  }
];

export function SubscriptionManager() {
  const [loading, setLoading] = useState(true);
  const [activeSubscription, setActiveSubscription] = useState<any>(null);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentState, setPaymentState] = useState<"idle" | "processing" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const supabase = createClient();

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: subs } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1);

      if (subs && subs.length > 0) {
        setActiveSubscription(subs[0]);
      } else {
        setActiveSubscription(null);
      }

      const { data: payments } = await supabase
        .from('payments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (payments) {
        setPaymentHistory(payments);
      }
    } catch (err) {
      console.error("Error loading subscription data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("status") === "success") {
        setIsModalOpen(true);
        setPaymentState("success");
      } else if (params.get("status") === "error") {
        setIsModalOpen(true);
        setPaymentState("error");
        setErrorMessage("Ödeme işlemi başarısız oldu veya iptal edildi.");
      }
    }
  }, []);

  const handleSelectPlan = (plan: string) => {
    setSelectedPlan(plan);
    setIsModalOpen(true);
    setPaymentState("idle");
    setErrorMessage("");
  };

  const handleCheckout = async () => {
    setPaymentState("processing");
    try {
      const res = await fetch("/api/payment/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: selectedPlan })
      });
      
      const data = await res.json();
      
      if (data.paymentPageUrl) {
        window.location.href = data.paymentPageUrl;
      } else {
        throw new Error(data.error || "Ödeme bağlantısı oluşturulamadı.");
      }
    } catch (error: any) {
      console.error(error);
      setPaymentState("error");
      setErrorMessage(error.message || "Bilinmeyen bir hata oluştu.");
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  };

  const closeModal = () => {
    setIsModalOpen(false);
    if (typeof window !== 'undefined') window.history.replaceState({}, document.title, window.location.pathname);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-slate-400">
        <Loader2 className="w-10 h-10 text-cyan-500 animate-spin mb-4" />
        <span className="font-semibold text-sm">Verileriniz yükleniyor...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-10 relative">
      <div className="max-w-6xl mx-auto flex flex-col gap-10 pb-20">
        
        {activeSubscription ? (
          <div className="flex flex-col gap-8 mt-6">
            
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black text-white uppercase tracking-wider">Abonelik Yönetimi</h1>
                <p className="text-slate-400 text-sm mt-1">Aktif aboneliğinizi ve fatura geçmişinizi buradan yönetin.</p>
              </div>
              <button 
                onClick={loadData}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-white/5 hover:bg-slate-800 text-slate-300 font-bold rounded-xl text-xs transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Bilgileri Güncelle
              </button>
            </div>

            <div className="bg-slate-900 border-2 border-indigo-500/30 rounded-[32px] p-6 md:p-8 relative overflow-hidden shadow-[0_0_50px_rgba(99,102,241,0.15)] bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950/40">
              <div className="absolute top-0 right-0 p-6 opacity-10">
                <Star className="w-32 h-32 text-indigo-500 animate-pulse" />
              </div>
              
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 relative z-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1.5 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Premium Üye
                    </span>
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" /> AKTİF
                    </span>
                  </div>

                  <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-wider">
                      {PLAN_NAMES[activeSubscription.plan_id] || "Eğitim Planı"}
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Öğrenciniz sınırsız eğitim macerasına ve tüm premium özelliklere tam erişime sahip.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 pt-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-indigo-400 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-black block">Başlangıç Tarihi</span>
                        <span className="text-sm font-bold text-white">{formatDate(activeSubscription.start_date)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-cyan-400 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-black block">Bitiş / Yenilenme</span>
                        <span className="text-sm font-bold text-white">{formatDate(activeSubscription.end_date)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-slate-400 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-black block">Referans No</span>
                        <span className="text-sm font-bold font-mono text-slate-300">{activeSubscription.iyzico_subscription_reference?.substring(0,18) || "MOCK_REF"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col gap-3 min-w-[200px]">
                  <Button className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-12 rounded-xl text-sm">
                    Planı Yükselt
                  </Button>
                  <Button className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold h-12 rounded-xl text-sm border border-white/5">
                    Aboneliği İptal Et
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-cyan-400" />
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-wider">Fatura ve Ödeme Geçmişi</h3>
              </div>

              {paymentHistory.length === 0 ? (
                <div className="bg-slate-900/30 border border-white/5 rounded-3xl p-8 text-center text-slate-500 text-sm">
                  Kayıtlı ödeme geçmişi bulunmamaktadır.
                </div>
              ) : (
                <div className="bg-slate-900/30 border border-white/5 rounded-3xl overflow-hidden shadow-xl">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>İşlem ID</TableHead>
                        <TableHead>Tarih</TableHead>
                        <TableHead>Ödeme Yöntemi</TableHead>
                        <TableHead>Tutar</TableHead>
                        <TableHead className="text-right">Durum</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paymentHistory.map((pay) => (
                        <TableRow key={pay.id}>
                          <TableCell>
                            <span className="font-mono text-xs font-bold text-slate-400 bg-slate-950 px-2 py-1 rounded">
                              {pay.id.substring(0, 13).toUpperCase()}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm font-semibold text-slate-300">
                            {formatDate(pay.created_at)}
                          </TableCell>
                          <TableCell>
                            <span className="text-xs font-bold px-2 py-1 rounded bg-slate-900 border border-white/5 text-slate-400">
                              {pay.method === 'iyzico_simulated' ? 'İyzico (Simülasyon)' : 'Kredi Kartı (İyzico)'}
                            </span>
                          </TableCell>
                          <TableCell className="font-black text-slate-200">
                            ₺{pay.amount}
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                              BAŞARILI
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>

          </div>
        ) : (
          <>
            <div className="flex flex-col items-center text-center max-w-2xl mx-auto mt-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-black text-white uppercase tracking-wider mb-4">Abonelik & Fiyatlandırma</h1>
              <p className="text-slate-400 text-lg">Öğrencinizin gelişimini şansa bırakmayın. İhtiyacınıza en uygun planı seçerek hemen maceraya katılın.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10 items-start">
              {plans.map((plan) => (
                <div 
                  key={plan.id} 
                  className={`relative bg-slate-900/50 backdrop-blur-md rounded-3xl border-2 p-8 flex flex-col h-full transition-all hover:-translate-y-2 ${plan.color}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-cyan-500 text-[#0a0f1c] text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-cyan-500/20">
                      En Çok Tercih Edilen
                    </div>
                  )}

                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                    <p className="text-sm text-slate-400 min-h-[40px]">{plan.description}</p>
                  </div>

                  <div className="mb-8 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">₺{plan.price}</span>
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">{plan.period}</span>
                  </div>

                  <div className="flex-1 mb-8">
                    <ul className="space-y-4">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                          <span className="text-sm text-slate-300">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button 
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full h-14 rounded-2xl text-lg font-bold transition-all mt-auto ${plan.btnColor}`}
                  >
                    Planı Seç
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex justify-center items-center gap-8 mt-10 opacity-60">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <span className="text-sm font-bold text-slate-300">256-bit SSL Koruması</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-cyan-400" />
                <span className="text-sm font-bold text-slate-300">İyzico Güvenli Ödeme Altyapısı</span>
              </div>
            </div>
          </>
        )}

      </div>

      <Modal isOpen={isModalOpen} onClose={paymentState === "processing" ? () => {} : closeModal}>
        <ModalHeader onClose={paymentState === "processing" ? undefined : closeModal}>
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-white leading-tight">Güvenli Ödeme</h3>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">İyzico Altyapısı</span>
          </div>
        </ModalHeader>

        <ModalContent>
          {paymentState === "idle" && (
            <div className="flex flex-col text-center">
              <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CreditCard className="w-8 h-8 text-slate-400" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2">Ödeme Ekranına Yönlendirme</h4>
              <p className="text-sm text-slate-400 mb-8 leading-relaxed">
                Güvenliğiniz için ödeme işleminiz İyzico altyapısında gerçekleşecektir. 256-bit şifrelenmiş güvenli sayfaya gitmek için aşağıdaki butona tıklayın.
              </p>
              <Button 
                onClick={handleCheckout}
                className="w-full h-14 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl shadow-[0_0_20px_rgba(8,145,178,0.3)]"
              >
                Ödeme Sayfasına Git
              </Button>
            </div>
          )}

          {paymentState === "processing" && (
            <div className="flex flex-col text-center items-center py-10">
              <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mb-4" />
              <h4 className="text-lg font-bold text-white">İyzico Sayfası Hazırlanıyor...</h4>
              <span className="text-sm text-slate-500">Lütfen bekleyin, güvenli ödeme sayfasına yönlendiriliyorsunuz.</span>
            </div>
          )}

          {paymentState === "error" && (
            <div className="flex flex-col text-center items-center py-4">
              <div className="w-20 h-20 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(239,68,68,0.5)]">
                <AlertCircle className="w-10 h-10 text-red-400" />
              </div>
              <h4 className="text-2xl font-black text-white mb-2">İşlem Başarısız</h4>
              <p className="text-sm text-slate-400 mb-8">
                {errorMessage || "Ödeme sırasında bir sorun oluştu veya işlemi iptal ettiniz."}
              </p>
              <Button 
                onClick={() => setPaymentState("idle")}
                className="w-full h-14 bg-slate-800 hover:bg-slate-700 text-white rounded-xl"
              >
                Tekrar Dene
              </Button>
            </div>
          )}

          {paymentState === "success" && (
            <div className="flex flex-col text-center items-center py-4">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                <Check className="w-10 h-10 text-emerald-400" />
              </div>
              <h4 className="text-2xl font-black text-white mb-2">Abonelik Aktif!</h4>
              <p className="text-sm text-slate-400 mb-8">
                Ödemeniz başarıyla alındı. Çocuğunuzun eğitim macerası başlıyor! Detayları sistem üzerinden görüntüleyebilirsiniz.
              </p>
              <Button 
                onClick={() => {
                  closeModal();
                  loadData();
                }}
                className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
              >
                Panele Dön
              </Button>
            </div>
          )}
        </ModalContent>
      </Modal>

    </div>
  );
}
