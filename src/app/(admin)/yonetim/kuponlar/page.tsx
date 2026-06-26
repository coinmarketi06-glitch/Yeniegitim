"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Star, 
  Plus, 
  Trash2, 
  Calendar, 
  Users, 
  Sparkles, 
  X, 
  Percent, 
  Coins, 
  Tag, 
  Clock, 
  Lock, 
  Unlock 
} from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  type: "percentage" | "flat";
  value: number;
  limit: number;
  used: number;
  expiryDate: string;
  status: "active" | "expired" | "exhausted" | "disabled";
}

export default function KuponlarPage() {
  const initialCoupons: Coupon[] = [
    { id: "cop-1", code: "FETIH2026", type: "percentage", value: 20, limit: 200, used: 145, expiryDate: "2026-09-01", status: "active" },
    { id: "cop-2", code: "VIPYUZDE50", type: "percentage", value: 50, limit: 50, used: 50, expiryDate: "2026-06-15", status: "exhausted" },
    { id: "cop-3", code: "BEYUZTL", type: "flat", value: 500, limit: 100, used: 12, expiryDate: "2026-12-31", status: "active" },
    { id: "cop-4", code: "BAHAR30", type: "percentage", value: 30, limit: 150, used: 45, expiryDate: "2026-04-30", status: "expired" },
    { id: "cop-5", code: "HOSGELDIN150", type: "flat", value: 150, limit: 500, used: 310, expiryDate: "2026-10-10", status: "active" }
  ];

  const [coupons, setCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    const savedCoupons = localStorage.getItem("dyn_coupons");
    if (savedCoupons) {
      try {
        setCoupons(JSON.parse(savedCoupons));
      } catch (e) {
        setCoupons(initialCoupons);
      }
    } else {
      setCoupons(initialCoupons);
      localStorage.setItem("dyn_coupons", JSON.stringify(initialCoupons));
    }
  }, []);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Form states
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percentage" | "flat">("percentage");
  const [value, setValue] = useState("");
  const [limit, setLimit] = useState("");
  const [expiry, setExpiry] = useState("");

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleToggleStatus = (id: string, codeStr: string) => {
    setCoupons(prev => {
      const updated = prev.map(c => {
        if (c.id === id) {
          let nextStatus: "active" | "disabled" = c.status === "disabled" ? "active" : "disabled";
          showToast(`Kupon durumu güncellendi: ${codeStr} artık ${nextStatus === "active" ? "Aktif" : "Pasif"}.`, "info");
          return { ...c, status: nextStatus };
        }
        return c;
      });
      localStorage.setItem("dyn_coupons", JSON.stringify(updated));
      return updated;
    });
  };

  const handleDelete = (id: string, codeStr: string) => {
    setCoupons(prev => {
      const updated = prev.filter(c => c.id !== id);
      localStorage.setItem("dyn_coupons", JSON.stringify(updated));
      return updated;
    });
    showToast(`"${codeStr}" kuponu sistemden tamamen kaldırıldı.`, "success");
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !value || !limit || !expiry) {
      showToast("Lütfen tüm alanları doldurunuz.", "info");
      return;
    }

    const cleanCode = code.toUpperCase().replace(/\s+/g, "");

    const newCoupon: Coupon = {
      id: `cop-${Date.now()}`,
      code: cleanCode,
      type,
      value: Number(value),
      limit: Number(limit),
      used: 0,
      expiryDate: expiry,
      status: "active"
    };

    setCoupons(prev => {
      const updated = [newCoupon, ...prev];
      localStorage.setItem("dyn_coupons", JSON.stringify(updated));
      return updated;
    });
    showToast(`Yeni kupon kodu "${cleanCode}" başarıyla oluşturuldu!`, "success");
    setIsModalOpen(false);

    // Reset Form
    setCode("");
    setValue("");
    setLimit("");
    setExpiry("");
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Dynamic Glassmorphic Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 max-w-md ${
            toast.type === "success" 
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-500/10" 
              : "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-indigo-500/10"
          }`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            <div className="text-xs font-bold">{toast.message}</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center border border-amber-500/50 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
              <Star className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">İndirim Kuponları</h1>
              <p className="text-slate-400 text-sm">Satışları ve paket aboneliklerini artırmaya yönelik özel indirim kodlarının planlanması.</p>
            </div>
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold rounded-xl border border-amber-500/20 transition-all text-sm hover:scale-105 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
          >
            <Plus className="w-4 h-4" /> Yeni Kupon Tanımla
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
              <Tag className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Aktif Kupon Havuzu</div>
              <div className="text-2xl font-black text-white mt-0.5">3 Aktif Kod</div>
            </div>
          </div>
          
          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kuponlu Toplam Satış</div>
              <div className="text-2xl font-black text-white mt-0.5">524 İşlem</div>
            </div>
          </div>

          <div className="bg-slate-900/40 border border-white/5 p-5 rounded-2xl flex items-center gap-4 backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <Clock className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Ortalama İndirim Oranı</div>
              <div className="text-2xl font-black text-white mt-0.5">%28 İndirim</div>
            </div>
          </div>
        </div>

        {/* Coupons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coupons.map((coupon) => (
            <div 
              key={coupon.id}
              className={`bg-slate-900/50 border rounded-3xl p-6 flex flex-col justify-between backdrop-blur-md relative overflow-hidden transition-all duration-300 hover:shadow-2xl ${
                coupon.status === "active" ? "border-white/5" : "border-slate-800/80 opacity-60"
              }`}
            >
              {/* Badge Area */}
              <div className="flex justify-between items-start mb-4">
                <span className="font-mono text-lg font-black text-amber-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-white/10 tracking-widest">
                  {coupon.code}
                </span>

                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                  coupon.status === "active" 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : coupon.status === "expired"
                    ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    : coupon.status === "exhausted"
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    : "bg-slate-800 text-slate-400 border-white/5"
                }`}>
                  {coupon.status === "active" ? "Aktif" 
                   : coupon.status === "expired" ? "Süresi Doldu"
                   : coupon.status === "exhausted" ? "Limit Tükendi"
                   : "Devre Dışı"}
                </span>
              </div>

              {/* Middle details */}
              <div className="space-y-4 my-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">İndirim Değeri</span>
                  <span className="text-xl font-black text-white flex items-center gap-1">
                    {coupon.type === "percentage" ? (
                      <>
                        <Percent className="w-5 h-5 text-indigo-400" /> {coupon.value} indirim
                      </>
                    ) : (
                      <>
                        <Coins className="w-5 h-5 text-emerald-400" /> {coupon.value} ₺ Sabit Düşüş
                      </>
                    )}
                  </span>
                </div>

                {/* Progress bar of usage */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-400">Kullanım Limiti: {coupon.used} / {coupon.limit}</span>
                    <span className="font-bold text-slate-500">%{( (coupon.used / coupon.limit) * 100 ).toFixed(0)} kullanıldı</span>
                  </div>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        coupon.status === "active" ? "bg-gradient-to-r from-amber-500 to-indigo-600" : "bg-slate-800"
                      }`}
                      style={{ width: `${Math.min((coupon.used / coupon.limit) * 100, 100)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950/50 p-2.5 rounded-xl border border-white/5">
                  <Calendar className="w-4 h-4 text-indigo-400" />
                  <span>Son Geçerlilik: <strong className="text-slate-200">{coupon.expiryDate}</strong></span>
                </div>
              </div>

              {/* Footer controls */}
              <div className="flex gap-2 border-t border-white/5 pt-4 mt-4">
                <button 
                  onClick={() => handleToggleStatus(coupon.id, coupon.code)}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    coupon.status === "active"
                      ? "bg-slate-850 hover:bg-slate-800 text-slate-400 border-white/5"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                  }`}
                >
                  {coupon.status === "disabled" ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" /> Etkinleştir
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" /> Pasife Al
                    </>
                  )}
                </button>
                <button 
                  onClick={() => handleDelete(coupon.id, coupon.code)}
                  className="px-3.5 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/25 transition-all"
                  title="Kuponu Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Create Coupon */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#000]/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-3xl p-6 relative shadow-2xl animate-in fade-in zoom-in duration-200">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center border border-amber-500/30">
                  <Star className="w-5 h-5 text-amber-400 animate-spin" />
                </div>
                <h3 className="text-xl font-bold text-white">Yeni İndirim Kuponu</h3>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Kupon Kodu</label>
                  <input 
                    type="text" 
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Örn: YAZINDİRİMİ"
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500 uppercase"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">İndirim Tipi</label>
                    <select 
                      value={type}
                      onChange={(e: any) => setType(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="percentage">Yüzdesel (%)</option>
                      <option value="flat">Sabit (₺)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Değer</label>
                    <input 
                      type="number" 
                      value={value}
                      onChange={(e) => setValue(e.target.value)}
                      placeholder={type === "percentage" ? "% Örn: 20" : "TL Örn: 150"}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Kullanım Limiti</label>
                    <input 
                      type="number" 
                      value={limit}
                      onChange={(e) => setLimit(e.target.value)}
                      placeholder="Kişi Sayısı Örn: 100"
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Son Kullanma Tarihi</label>
                    <input 
                      type="date" 
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      required
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 bg-slate-850 hover:bg-slate-800 text-slate-300 text-sm font-bold rounded-xl transition-colors"
                  >
                    Vazgeç
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                  >
                    Kuponu Tanımla
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
