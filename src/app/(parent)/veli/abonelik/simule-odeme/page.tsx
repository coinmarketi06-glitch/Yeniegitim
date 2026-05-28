"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CreditCard, ShieldCheck, Lock, ArrowLeft, Loader2, Landmark, Smartphone } from "lucide-react";
import Link from "next/link";

const PLAN_INFO: Record<string, { name: string; price: string; period: string }> = {
  monthly: { name: "Aylık Standart Plan", price: "₺499", period: "aylık" },
  semi_annual: { name: "Yarıyıl Avantaj Paketi", price: "₺2.394", period: "6 aylık" },
  annual: { name: "Yıllık Premium Kampanya", price: "₺3.588", period: "yıllık" }
};

export default function SimuleOdemePage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const planId = searchParams.get("planId") || "monthly";
  const token = searchParams.get("token") || "";
  const conversationId = searchParams.get("conversationId") || "";

  const plan = PLAN_INFO[planId] || PLAN_INFO.monthly;

  // Form State
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardBrand, setCardBrand] = useState("visa");

  // Flow State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showThreeDSecure, setShowThreeDSecure] = useState(false);
  const [smsCode, setSmsCode] = useState("");
  const [smsError, setSmsError] = useState("");
  const [timer, setTimer] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifySuccess, setVerifySuccess] = useState(false);

  // Detect card brand based on first digit
  useEffect(() => {
    const firstDigit = cardNumber.charAt(0);
    if (firstDigit === "4") setCardBrand("visa");
    else if (firstDigit === "5") setCardBrand("mastercard");
    else if (firstDigit === "9") setCardBrand("troy");
    else setCardBrand("generic");
  }, [cardNumber]);

  // SMS Timer
  useEffect(() => {
    if (!showThreeDSecure || timer <= 0 || verifySuccess) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [showThreeDSecure, timer, verifySuccess]);

  // Formatting Card Number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 16) value = value.substring(0, 16);
    // Add spaces every 4 digits
    const formatted = value.match(/.{1,4}/g)?.join(" ") || "";
    setCardNumber(formatted);
  };

  // Formatting Expiry
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, "");
    if (value.length > 4) value = value.substring(0, 4);
    if (value.length >= 2) {
      setCardExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setCardExpiry(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, "").length < 16) return;
    if (cardExpiry.length < 5) return;
    if (cardCvv.length < 3) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setShowThreeDSecure(true);
      setTimer(60);
    }, 1200);
  };

  const handleVerifySMS = (e: React.FormEvent) => {
    e.preventDefault();
    if (smsCode.length < 4) {
      setSmsError("Lütfen 4 haneli doğrulama kodunu girin.");
      return;
    }

    setIsVerifying(true);
    setSmsError("");

    setTimeout(() => {
      setIsVerifying(false);
      setVerifySuccess(true);

      // Submit the real callback form after short delay to show success
      setTimeout(() => {
        const form = document.getElementById("callback-form") as HTMLFormElement;
        if (form) form.submit();
      }, 1000);
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 md:p-8 relative overflow-hidden font-sans">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900/60 backdrop-blur-2xl border border-white/5 p-6 md:p-8 rounded-[32px] shadow-2xl relative z-10">
        
        {/* Left Side: Summary & Card View */}
        <div className="flex flex-col justify-between gap-8">
          <div>
            <Link href="/veli/abonelik" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-semibold mb-6">
              <ArrowLeft className="w-4 h-4" /> Seçim Ekranına Dön
            </Link>
            
            <span className="bg-emerald-500/10 text-emerald-400 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border border-emerald-500/20">
              GÜVENLİ MOCK SİMÜLASYONU
            </span>
            
            <h1 className="text-2xl font-black mt-4 uppercase tracking-wide text-white">
              Fetih Güvenli Ödeme Geçidi
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Gerçek kredi kartı bilgisi girmeyiniz. Herhangi bir rastgele kart bilgisiyle simülasyonu tamamlayabilirsiniz.
            </p>

            {/* Plan Info Card */}
            <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-4 mt-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-white text-base">{plan.name}</h3>
                  <p className="text-slate-500 text-xs mt-0.5">Abonelik Türü: {plan.period}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-cyan-400">{plan.price}</span>
                  <span className="text-slate-500 text-xs block">KDV Dahil</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Credit Card */}
          <div className="w-full max-w-[340px] aspect-[1.58] mx-auto perspective-1000 mb-4 md:mb-0">
            <div className={`w-full h-full relative transition-transform duration-700 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              
              {/* Front Side */}
              <div className="absolute inset-0 w-full h-full rounded-2xl p-6 flex flex-col justify-between backface-hidden bg-gradient-to-tr from-slate-900/90 via-slate-800/90 to-indigo-950/90 border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.4)] overflow-hidden">
                {/* Chip and Brand */}
                <div className="flex justify-between items-start">
                  {/* Card Chip */}
                  <div className="w-10 h-8 rounded bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-500 opacity-80 flex flex-col justify-between p-1.5 border border-amber-600/30">
                    <div className="h-full w-full border border-amber-800/10 rounded flex flex-wrap gap-[2px]" />
                  </div>
                  {/* Brand Logo */}
                  <div className="text-right text-xs font-black uppercase italic tracking-widest text-slate-300">
                    {cardBrand === "visa" && <span className="text-blue-400 text-lg font-bold">VISA</span>}
                    {cardBrand === "mastercard" && <span className="text-amber-500 text-lg font-bold">mastercard</span>}
                    {cardBrand === "troy" && <span className="text-cyan-400 text-lg font-bold">troy</span>}
                    {cardBrand === "generic" && <span className="text-slate-400">Card</span>}
                  </div>
                </div>

                {/* Card Number */}
                <div className="text-lg md:text-xl font-mono tracking-[4px] text-white/90 drop-shadow py-2 text-center min-h-[36px]">
                  {cardNumber || "•••• •••• •••• ••••"}
                </div>

                {/* Card Holder & Expiry */}
                <div className="flex justify-between items-end">
                  <div className="max-w-[70%]">
                    <span className="text-[9px] uppercase tracking-wider text-slate-500 block">KART SAHİBİ</span>
                    <span className="text-xs font-bold uppercase tracking-wider truncate block min-h-[16px] text-white">
                      {cardName || "İSİM SOYİSİM"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-slate-500 block">S.K.T</span>
                    <span className="text-xs font-bold font-mono tracking-wider block min-h-[16px] text-white">
                      {cardExpiry || "AA/YY"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Back Side */}
              <div className="absolute inset-0 w-full h-full rounded-2xl flex flex-col justify-between backface-hidden bg-gradient-to-br from-indigo-950/90 via-slate-800/90 to-slate-900/90 border border-white/10 shadow-[0_15px_35px_rgba(0,0,0,0.4)] rotate-y-180 py-6">
                {/* Magnetic Stripe */}
                <div className="w-full h-10 bg-slate-950 mt-2" />
                
                {/* Signature Strip & CVV */}
                <div className="px-6 flex flex-col gap-2">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 self-end">GÜVENLİK KODU</span>
                  <div className="flex items-center">
                    <div className="flex-1 h-8 bg-slate-100 rounded-l flex items-center justify-end px-3 text-slate-800 italic font-mono text-sm tracking-wider line-through bg-stripes">
                      XXXX XXXX XXXX
                    </div>
                    <div className="w-12 h-8 bg-white text-slate-950 font-mono text-center flex items-center justify-center font-bold text-sm rounded-r border-l border-slate-300">
                      {cardCvv || "•••"}
                    </div>
                  </div>
                </div>

                {/* Secure Note */}
                <div className="px-6 flex justify-between items-center text-[8px] text-slate-500 uppercase tracking-widest">
                  <span>3D SECURE ACTIVE</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Right Side: Form details */}
        <div className="bg-slate-950/30 border border-white/5 p-6 rounded-2xl flex flex-col justify-center">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                KART SAHİBİNİN ADI
              </label>
              <input 
                type="text" 
                required
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Örn. Selin Yılmaz"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 placeholder-slate-600 transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                KART NUMARASI
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="0000 0000 0000 0000"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 placeholder-slate-600 font-mono tracking-widest transition-colors"
                />
                <CreditCard className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  SON KULLANMA
                </label>
                <input 
                  type="text" 
                  required
                  value={cardExpiry}
                  onChange={handleExpiryChange}
                  placeholder="AA/YY"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 placeholder-slate-600 font-mono text-center transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  CVV (CVC)
                </label>
                <input 
                  type="text" 
                  required
                  maxLength={3}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ""))}
                  onFocus={() => setIsFlipped(true)}
                  onBlur={() => setIsFlipped(false)}
                  placeholder="•••"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500 placeholder-slate-600 font-mono text-center transition-colors"
                />
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Yönlendiriliyor...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" /> Güvenli Ödeme Yap (3D Secure)
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 flex items-center justify-center gap-2 text-slate-500 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> 
            <span>256-bit SSL Güvenli Altyapı Entegrasyonu</span>
          </div>
        </div>

      </div>

      {/* Hidden real form to submit callback POST */}
      <form id="callback-form" action="/api/payment/callback" method="POST" className="hidden">
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="conversationId" value={conversationId} />
      </form>

      {/* 3D Secure SMS Verification Overlay/Modal */}
      {showThreeDSecure && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-white/10 p-6 md:p-8 rounded-3xl shadow-2xl relative">
            
            <div className="text-center flex flex-col items-center">
              <div className="w-12 h-12 bg-indigo-500/10 rounded-full border border-indigo-500/20 flex items-center justify-center mb-4">
                <Landmark className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-xl font-black uppercase tracking-wider text-white">Akbank 3D Secure Doğrulama</h3>
              <p className="text-xs text-slate-400 mt-1">
                Kayıtlı telefonunuza gönderilen simüle doğrulama kodunu giriniz.
              </p>
            </div>

            {/* Merchant info */}
            <div className="bg-slate-950/60 border border-white/5 p-4 rounded-2xl my-6 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Üye İşyeri:</span>
                <span className="font-bold text-slate-300">KapasiteMax Eğitim A.Ş.</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">İşlem Tutarı:</span>
                <span className="font-bold text-cyan-400">{plan.price} KDV Dahil</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Referans ID:</span>
                <span className="font-mono text-slate-400">{conversationId}</span>
              </div>
            </div>

            {verifySuccess ? (
              <div className="py-8 flex flex-col items-center justify-center text-center gap-2 animate-pulse">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                </div>
                <h4 className="text-lg font-bold text-emerald-400 mt-2">Ödeme Başarılı!</h4>
                <p className="text-xs text-slate-400">Veritabanına abonelik işleniyor ve panele yönlendiriliyorsunuz...</p>
              </div>
            ) : (
              <form onSubmit={handleVerifySMS} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1 text-center">
                    SMS ONAY KODU (Herhangi bir 4 hane girin)
                  </label>
                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      maxLength={4}
                      value={smsCode}
                      onChange={(e) => setSmsCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="0000"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 text-center text-lg font-mono font-bold tracking-[8px] text-white focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                    <Smartphone className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                  </div>
                  {smsError && <p className="text-red-400 text-xs mt-1 text-center">{smsError}</p>}
                </div>

                <div className="flex justify-between items-center text-xs text-slate-400 pt-2">
                  <span>Kalan Süre: <span className="font-bold text-white font-mono">{timer}s</span></span>
                  <button 
                    type="button" 
                    onClick={() => setTimer(60)}
                    disabled={timer > 0}
                    className="text-indigo-400 hover:text-indigo-300 disabled:opacity-50"
                  >
                    Tekrar Kod Gönder
                  </button>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowThreeDSecure(false)}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl text-sm transition-colors"
                  >
                    İptal Et
                  </button>
                  <button 
                    type="submit"
                    disabled={isVerifying || smsCode.length < 4}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Onayla ve Öde"
                    )}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* Styled 3D Credit Card perspective CSS */}
      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .bg-stripes {
          background-image: linear-gradient(45deg, #cbd5e1 25%, transparent 25%, transparent 50%, #cbd5e1 50%, #cbd5e1 75%, transparent 75%, transparent);
          background-size: 10px 10px;
        }
      `}</style>
    </main>
  );
}
