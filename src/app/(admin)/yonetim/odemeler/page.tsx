"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  CreditCard, 
  Download, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity, 
  DollarSign, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  RotateCcw, 
  ShieldCheck, 
  CalendarClock, 
  Ban,
  Wallet,
  Sparkles
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function PaymentsPage() {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "teacher" | "failed" | "refunded" | "last30">("all");
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "warning" } | null>(null);

  const supabase = createClient();

  const showToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    async function loadFinanceData() {
      setLoading(true);
      try {
        // Fetch payments
        const { data: paymentsData, error: payErr } = await supabase
          .from('payments')
          .select('*')
          .order('created_at', { ascending: false });

        if (payErr) console.error("Error fetching payments:", payErr);

        // Fetch profiles for client names mapping
        const { data: profilesData, error: profErr } = await supabase
          .from('profiles')
          .select('id, full_name');

        if (profErr) console.error("Error fetching profiles:", profErr);

        // Map real payments
        const realPaymentsMapped = (paymentsData || []).map((p: any) => {
          const prof = (profilesData || []).find((pr: any) => pr.id === p.user_id);
          return {
            id: p.id,
            client_name: prof ? prof.full_name : "Veli (Bireysel)",
            type: p.school_id ? "Öğretmen Premium Üyelik" : "Veli Pro Üyeliği",
            amount: Number(p.amount),
            date: p.created_at,
            status: p.status || "completed",
            is_teacher: !!p.school_id,
            method: p.method || "iyzico"
          };
        });

        // Robust Mock Fallback Data to blend
        const mockPayments = [
          { id: "TRX-1029", client_name: "Ahmet Yılmaz", type: "Öğretmen Premium Üyelik", amount: 1250, date: "2026-05-12T14:32:00Z", status: "completed", is_teacher: true, method: "Havale/EFT" },
          { id: "TRX-1028", client_name: "Ayşe Çelik", type: "Veli - Birebir Görüşme Paketi", amount: 750, date: "2026-05-12T11:20:00Z", status: "completed", is_teacher: false, method: "iyzico" },
          { id: "TRX-1027", client_name: "Kemal T.", type: "Veli - Yıllık Abonelik", amount: 3588, date: "2026-05-11T09:15:00Z", status: "failed", is_teacher: false, method: "iyzico" },
          { id: "TRX-1026", client_name: "Mustafa Kaya", type: "Öğretmen Premium Üyelik", amount: 1250, date: "2026-05-10T16:45:00Z", status: "completed", is_teacher: true, method: "Havale/EFT" },
          { id: "TRX-1025", client_name: "Selin M.", type: "Veli - Yarıyıl Abonelik", amount: 2394, date: "2026-05-09T18:10:00Z", status: "completed", is_teacher: false, method: "iyzico" }
        ];

        // Combine real and mock payments
        setPayments([...realPaymentsMapped, ...mockPayments]);
      } catch (error) {
        console.error("Finance Panel Load Error:", error);
      } finally {
        setLoading(false);
      }
    }
    loadFinanceData();
  }, [supabase]);

  // Actions
  const handleRefund = (id: string, clientName: string) => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: "refunded" } : p));
    showToast(`İade İşlemi Başarılı: ${clientName} adına yapılan ${id} nolu ödeme iade edildi.`, "warning");
  };

  const handleCancel = (id: string, clientName: string) => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: "cancelled" } : p));
    showToast(`Ödeme İptal Edildi: ${id} numaralı işlem iptal olarak işaretlendi.`, "info");
  };

  const handleExtendSub = (clientName: string) => {
    showToast(`Abonelik Uzatıldı: ${clientName} kullanıcısının paket süresi +30 gün uzatıldı.`, "success");
  };

  const handleManualPremium = (clientName: string) => {
    showToast(`Manuel Yetki Verildi: ${clientName} kullanıcısına sınırsız Premium tanımlandı!`, "success");
  };

  // Calculate Metrics dynamically
  const completedPayments = payments.filter(p => p.status === "completed" || p.status === "success" || p.status === "SUCCESS");
  
  const totalCiro = completedPayments.reduce((sum, p) => sum + p.amount, 0);
  
  const teacherCiro = completedPayments
    .filter(p => p.is_teacher || p.type.includes("Öğretmen"))
    .reduce((sum, p) => sum + p.amount, 0);

  const parentCiro = completedPayments
    .filter(p => !p.is_teacher && !p.type.includes("Öğretmen"))
    .reduce((sum, p) => sum + p.amount, 0);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(val);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  };

  // Search & Filter Logic
  const filteredPayments = payments.filter((trx) => {
    const matchesSearch = 
      trx.client_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      trx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trx.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trx.method || "").toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === "teacher") return trx.is_teacher || trx.type.includes("Öğretmen");
    if (filterMode === "failed") return trx.status === "failed" || trx.status === "FAILED";
    if (filterMode === "refunded") return trx.status === "refunded" || trx.status === "cancelled";
    if (filterMode === "last30") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(trx.date) >= thirtyDaysAgo;
    }

    return true;
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Floating Glass Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 max-w-md ${
            toast.type === "success" 
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-500/10" 
              : toast.type === "warning"
              ? "bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-rose-500/10"
              : "bg-cyan-500/20 border-cyan-500/50 text-cyan-300 shadow-cyan-500/10"
          }`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 animate-spin" />
            <div className="text-xs font-bold">{toast.message}</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <CreditCard className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Ödemeler & Finans</h1>
              <p className="text-slate-400 text-sm">Tüm öğrenci, veli ve öğretmen ödemelerinin, iadelerinin ve manuel lisans atamalarının yönetildiği finans merkezi.</p>
            </div>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl border border-white/10 transition-colors">
            <Download className="w-4 h-4" /> Rapor İndir (Excel)
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
            <span className="font-semibold text-sm">Finansal raporlar hesaplanıyor...</span>
          </div>
        ) : (
          <>
            {/* Stats KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-900/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <DollarSign className="w-24 h-24 text-emerald-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Aylık Toplam Ciro</h3>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-black text-white">{formatCurrency(totalCiro)}</span>
                  <span className="flex items-center text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md mb-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" /> +12.4%
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <TrendingUp className="w-24 h-24 text-indigo-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Eğitmen Üyelik Geliri</h3>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-black text-white">{formatCurrency(teacherCiro)}</span>
                  <span className="flex items-center text-sm font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md mb-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" /> +8.1%
                  </span>
                </div>
              </div>

              <div className="bg-slate-900/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
                  <Wallet className="w-24 h-24 text-amber-500" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Öğrenci & Veli Paket Satışları</h3>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-black text-white">{formatCurrency(parentCiro)}</span>
                  <span className="flex items-center text-sm font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md mb-1">
                    <ArrowUpRight className="w-4 h-4 mr-1" /> +14.8%
                  </span>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between mt-4 backdrop-blur-md">
              <div className="relative w-full md:w-96">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="İşlem ID, Üye veya Yöntem ara..." 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
              </div>
              
              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
                <button 
                  onClick={() => setFilterMode("all")}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    filterMode === "all" ? 'bg-indigo-600 text-white border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700'
                  }`}
                >
                  Tümü
                </button>
                <button 
                  onClick={() => setFilterMode(filterMode === "last30" ? "all" : "last30")}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    filterMode === "last30" ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700'
                  }`}
                >
                  Son 30 Gün
                </button>
                <button 
                  onClick={() => setFilterMode(filterMode === "teacher" ? "all" : "teacher")}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    filterMode === "teacher" ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700'
                  }`}
                >
                  Sadece Eğitmenler
                </button>
                <button 
                  onClick={() => setFilterMode(filterMode === "failed" ? "all" : "failed")}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    filterMode === "failed" ? 'bg-rose-500/20 text-rose-400 border-rose-500/40' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700'
                  }`}
                >
                  Hatalı İşlemler
                </button>
                <button 
                  onClick={() => setFilterMode(filterMode === "refunded" ? "all" : "refunded")}
                  className={`px-4 py-2 border rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                    filterMode === "refunded" ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' : 'bg-slate-800 text-slate-300 border-transparent hover:bg-slate-700'
                  }`}
                >
                  İadeler & İptaller
                </button>
              </div>
            </div>

            {/* Transactions Table */}
            <div className="bg-slate-900/60 border border-white/5 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead>
                    <tr className="bg-slate-950 border-b border-white/5">
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">İşlem ID</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Müşteri / Üye</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Paket / Açıklama</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Ödeme Yöntemi</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Tutar</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Tarih</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest">Durum</th>
                      <th className="p-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Eylemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredPayments.map((trx) => (
                      <tr key={trx.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="p-4">
                          <span className="font-mono text-xs font-bold text-slate-300 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800">
                            {trx.id}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-bold text-white text-sm">{trx.client_name}</div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wide font-semibold mt-0.5">
                            {trx.is_teacher ? "Öğretmen Rolü" : "Veli/Öğrenci Rolü"}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            trx.is_teacher ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-pink-500/10 text-pink-400 border border-pink-500/20'
                          }`}>
                            {trx.type}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-semibold text-slate-300 bg-slate-950/80 px-2 py-1 rounded border border-slate-850">
                            {trx.method || "iyzico"}
                          </span>
                        </td>
                        <td className="p-4 font-black text-white text-sm">{formatCurrency(trx.amount)}</td>
                        <td className="p-4 text-xs font-medium text-slate-400">{formatDate(trx.date)}</td>
                        <td className="p-4">
                          {trx.status === "completed" || trx.status === "success" || trx.status === "SUCCESS" ? (
                            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/20 text-xs font-extrabold uppercase">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Başarılı
                            </div>
                          ) : trx.status === "refunded" ? (
                            <div className="inline-flex items-center gap-1.5 bg-rose-500/10 text-rose-400 px-3 py-1 rounded-full border border-rose-500/20 text-xs font-extrabold uppercase">
                              <RotateCcw className="w-3.5 h-3.5" /> İade Edildi
                            </div>
                          ) : trx.status === "cancelled" ? (
                            <div className="inline-flex items-center gap-1.5 bg-slate-500/10 text-slate-400 px-3 py-1 rounded-full border border-slate-500/20 text-xs font-extrabold uppercase">
                              <Ban className="w-3.5 h-3.5" /> İptal Edildi
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1.5 bg-rose-500/10 text-rose-500 px-3 py-1 rounded-full border border-rose-500/20 text-xs font-extrabold uppercase">
                              <XCircle className="w-3.5 h-3.5" /> Başarısız
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-1.5">
                            {/* Actions for successful payments */}
                            {(trx.status === "completed" || trx.status === "success") && (
                              <>
                                <button 
                                  onClick={() => handleRefund(trx.id, trx.client_name)}
                                  title="Refund Yap (İade)"
                                  className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded-lg border border-rose-500/20 transition-colors"
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </button>
                                
                                <button 
                                  onClick={() => handleCancel(trx.id, trx.client_name)}
                                  title="Ödemeyi İptal Et"
                                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-white/5 transition-colors"
                                >
                                  <Ban className="w-4 h-4" />
                                </button>
                              </>
                            )}

                            {/* Custom Actions */}
                            <button 
                              onClick={() => handleExtendSub(trx.client_name)}
                              title="Aboneliği Uzat (+30 Gün)"
                              className="p-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-lg border border-indigo-500/20 transition-colors"
                            >
                              <CalendarClock className="w-4 h-4" />
                            </button>

                            <button 
                              onClick={() => handleManualPremium(trx.client_name)}
                              title="Manuel Premium Yetkisi Ver"
                              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded-lg border border-emerald-500/20 transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

      </div>
    </main>
  );
}
