"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  ShieldAlert, 
  Terminal, 
  Search, 
  Clock, 
  Globe, 
  Laptop, 
  Key, 
  Coins, 
  BookOpen, 
  AlertTriangle,
  Play,
  Pause,
  Sparkles
} from "lucide-react";

interface AuditLog {
  id: string;
  actionType: "auth" | "finance" | "course" | "exam" | "user_management";
  description: string;
  user: string;
  date: string;
  ip: string;
  device: string;
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([
    { id: "log-1", actionType: "finance", description: "TRX-1029 nolu ödeme için 1250 TL Refund (İade) işlemi onaylandı.", user: "Admin (admin@kapasitemax.com)", date: "Bugün, 14:10:45", ip: "192.168.1.45", device: "Chrome 124 / Windows 11" },
    { id: "log-2", actionType: "user_management", description: "Öğretmen Başvurusu Kabul Edildi: Ahmet Yılmaz (Fizik)", user: "Admin (admin@kapasitemax.com)", date: "Bugün, 13:05:20", ip: "192.168.1.45", device: "Chrome 124 / Windows 11" },
    { id: "log-3", actionType: "auth", description: "Manuel Premium Yetkisi Tanımlandı: Mert Karaca (Öğrenci)", user: "Admin (admin@kapasitemax.com)", date: "Bugün, 11:22:15", ip: "192.168.1.45", device: "Chrome 124 / Windows 11" },
    { id: "log-4", actionType: "course", description: "Matematik Türev Kampı Yayına Alındı (Kurs Aktifleştirildi)", user: "Admin (admin@kapasitemax.com)", date: "Dün, 18:40:02", ip: "192.168.1.45", device: "Safari / macOS" },
    { id: "log-5", actionType: "exam", description: "Deneme Sınavı Silindi: TYT Kimya Sıfır Denemesi #4", user: "Admin (admin@kapasitemax.com)", date: "Dün, 15:20:10", ip: "85.105.42.12", device: "Firefox / Ubuntu Linux" },
    { id: "log-6", actionType: "auth", description: "Kullanıcı Banlandı: kopya_adayi_12 (Öğrenci)", user: "Admin (admin@kapasitemax.com)", date: "19 Mayıs, 14:35:18", ip: "192.168.1.45", device: "Chrome 124 / Windows 11" },
    { id: "log-7", actionType: "finance", description: "Manuel 90 Günlük Abonelik Hediye Edildi: Selin M. (Veli)", user: "Admin (admin@kapasitemax.com)", date: "18 Mayıs, 10:15:30", ip: "85.105.42.12", device: "Firefox / Ubuntu Linux" }
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "auth" | "finance" | "course">("all");
  const [liveStream, setLiveStream] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Simulated Console Log Stream Trigger
  useEffect(() => {
    if (!liveStream) return;

    const phrases = [
      { actionType: "auth" as const, desc: "Kritik Sistem Ayarı Değiştirildi: SMTP Portu Güncellemesi.", ip: "192.168.1.45", dev: "Chrome 124 / Windows 11" },
      { actionType: "course" as const, desc: "Bölüm Oluşturuldu: Trigonometri Fonksiyon Grafikleri (Kurs ID: 104)", ip: "85.105.42.12", dev: "Firefox / Ubuntu Linux" },
      { actionType: "finance" as const, desc: "iyzico webhook tetiklendi: TRX-9922 ödemesi başarıyla çekildi.", ip: "176.42.18.99", dev: "Webhook Worker / Node.js" },
      { actionType: "user_management" as const, desc: "Öğretmen Hesabı Askıya Alındı: Selin T. (Yetersiz Değerlendirme)", ip: "192.168.1.45", dev: "Chrome 124 / Windows 11" }
    ];

    const interval = setInterval(() => {
      const randomItem = phrases[Math.floor(Math.random() * phrases.length)];
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
      
      const newLog: AuditLog = {
        id: `log-${Date.now()}`,
        actionType: randomItem.actionType,
        description: randomItem.desc,
        user: "System Worker (Auto)",
        date: `Bugün, ${timeStr}`,
        ip: randomItem.ip,
        device: randomItem.dev
      };

      setLogs(prev => [newLog, ...prev]);
    }, 4000);

    return () => clearInterval(interval);
  }, [liveStream]);

  const handleToggleLive = () => {
    setLiveStream(!liveStream);
    showToast(
      liveStream ? "Canlı terminal akışı durduruldu." : "Canlı terminal log akışı etkinleştirildi!",
      "info"
    );
  };

  const handleClearLogs = () => {
    setLogs([]);
    showToast("Ekrandaki log geçmişi temizlendi.", "success");
  };

  // Filter logs
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.ip.includes(searchQuery) ||
      log.device.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterType === "auth") return log.actionType === "auth" || log.actionType === "user_management";
    if (filterType === "finance") return log.actionType === "finance";
    if (filterType === "course") return log.actionType === "course" || log.actionType === "exam";

    return true;
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Glass Notification Toast */}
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
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 flex items-center justify-center border border-rose-500/50 shadow-[0_0_20px_rgba(239,68,68,0.3)] animate-pulse">
              <ShieldAlert className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Güvenlik & Audit Günlüğü</h1>
              <p className="text-slate-400 text-sm">Platform üzerindeki tüm kritik atamalar, admin onayları, iadeler ve yetki güncellemelerinin IP tabanlı kayıtları.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={handleToggleLive}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                liveStream 
                  ? "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                  : "bg-slate-800 hover:bg-slate-700 text-slate-300 border-white/5"
              }`}
            >
              {liveStream ? (
                <>
                  <Pause className="w-4 h-4 text-emerald-400 animate-spin" /> Canlı İzlemeyi Durdur
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Canlı Terminal Akışı
                </>
              )}
            </button>
            
            <button 
              onClick={handleClearLogs}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl text-xs transition-colors"
            >
              Logları Temizle
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl flex flex-col md:flex-row gap-4 justify-between items-center backdrop-blur-sm">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İşlem detayı, IP, veya cihaz bilgisi ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
            <button 
              onClick={() => setFilterType("all")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === "all" ? "bg-rose-600 text-white shadow-md" : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              Tümü
            </button>
            <button 
              onClick={() => setFilterType("auth")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === "auth" ? "bg-rose-500/20 text-rose-400 border border-rose-500/40" : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              Güvenlik & Rol
            </button>
            <button 
              onClick={() => setFilterType("finance")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === "finance" ? "bg-rose-500/20 text-rose-400 border border-rose-500/40" : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              Finansal İşlemler
            </button>
            <button 
              onClick={() => setFilterType("course")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filterType === "course" ? "bg-rose-500/20 text-rose-400 border border-rose-500/40" : "bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              Eğitim & Sınavlar
            </button>
          </div>
        </div>

        {/* Hacker-Console High Density Logs Console Table */}
        <div className="bg-slate-900/60 border border-white/5 rounded-3xl overflow-hidden shadow-2xl backdrop-blur-sm">
          <div className="p-4 bg-slate-950/80 border-b border-white/5 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="font-mono text-xs text-emerald-400 font-bold">root@kapasitemax_main_server:~/audit_logs# tail -f raw_events.log</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px] font-mono text-xs">
              <thead>
                <tr className="bg-slate-950 border-b border-white/5 text-slate-500">
                  <th className="p-4 uppercase tracking-wider font-bold">Kategori</th>
                  <th className="p-4 uppercase tracking-wider font-bold">İşlem Log Detayı</th>
                  <th className="p-4 uppercase tracking-wider font-bold">Yetkili Kullanıcı</th>
                  <th className="p-4 uppercase tracking-wider font-bold">Tarih / Saat</th>
                  <th className="p-4 uppercase tracking-wider font-bold">Kaynak IP</th>
                  <th className="p-4 uppercase tracking-wider font-bold">Cihaz Bilgisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 bg-slate-900/20">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/35 transition-colors">
                    {/* Category Icon */}
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[10px] font-black uppercase ${
                        log.actionType === "finance" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        log.actionType === "auth" ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                        log.actionType === "course" ? "bg-purple-500/10 text-purple-400 border-purple-500/20" :
                        log.actionType === "exam" ? "bg-pink-500/10 text-pink-400 border-pink-500/20" :
                        "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {log.actionType === "finance" && <Coins className="w-3.5 h-3.5" />}
                        {log.actionType === "auth" && <Key className="w-3.5 h-3.5" />}
                        {log.actionType === "course" && <BookOpen className="w-3.5 h-3.5" />}
                        {log.actionType === "exam" && <BookOpen className="w-3.5 h-3.5" />}
                        {log.actionType === "user_management" && <AlertTriangle className="w-3.5 h-3.5" />}
                        {log.actionType}
                      </span>
                    </td>

                    {/* Log detail */}
                    <td className="p-4 text-white font-semibold">{log.description}</td>
                    
                    {/* Authorized Actor */}
                    <td className="p-4 text-slate-300 font-bold">{log.user}</td>
                    
                    {/* Date */}
                    <td className="p-4 text-slate-400 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" /> {log.date}
                      </div>
                    </td>

                    {/* IP */}
                    <td className="p-4 text-slate-300 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-slate-500" /> {log.ip}
                      </div>
                    </td>

                    {/* User Agent */}
                    <td className="p-4 text-slate-400 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Laptop className="w-3.5 h-3.5 text-slate-500" /> {log.device}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </main>
  );
}
