"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Settings, 
  Sparkles, 
  Globe, 
  CreditCard, 
  Mail, 
  Bell, 
  Video, 
  ToggleLeft, 
  ToggleRight, 
  ShieldAlert, 
  Save, 
  Loader2 
} from "lucide-react";

export default function AyarlarPage() {
  const [activeTab, setActiveTab] = useState<"general" | "payments" | "email" | "video" | "flags">("general");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Settings State Variables
  const [siteName, setSiteName] = useState("Fetih Eğitim");
  const [siteDesc, setSiteDesc] = useState("Yapay Zeka Destekli Yeni Nesil TYT / AYT Hazırlık Platformu");
  const [maintenance, setMaintenance] = useState(false);
  
  const [iyzicoKey, setIyzicoKey] = useState("api_key_live_58291038591");
  const [iyzicoSecret, setIyzicoSecret] = useState("secret_key_live_94029410294");
  const [sandbox, setSandbox] = useState(false);

  const [smtpServer, setSmtpServer] = useState("smtp.yandex.com");
  const [smtpPort, setSmtpPort] = useState("465");
  const [smtpSsl, setSmtpSsl] = useState(true);

  const [videoQuality, setVideoQuality] = useState("1080p");
  const [replayRetention, setReplayRetention] = useState("30");

  const [flagAiGuide, setFlagAiGuide] = useState(true);
  const [flagChat, setFlagChat] = useState(false);
  const [flagVeliKarne, setFlagVeliKarne] = useState(true);

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
      showToast("Tüm sistem ayarları başarıyla kaydedildi ve önbellek güncellendi!", "success");
    }, 1200);
  };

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

      <div className="max-w-5xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
            <Settings className="w-6 h-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Sistem Ayarları</h1>
            <p className="text-slate-400 text-sm">Site meta verileri, ödeme entegrasyonu API anahtarları, email servisleri ve feature flags kontrol odası.</p>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex bg-slate-900/60 border border-white/5 p-1 rounded-2xl overflow-x-auto w-full backdrop-blur-sm">
          <button 
            onClick={() => setActiveTab("general")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "general" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="w-4 h-4" /> Site Ayarları
          </button>
          <button 
            onClick={() => setActiveTab("payments")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "payments" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <CreditCard className="w-4 h-4" /> Ödeme Ayarları
          </button>
          <button 
            onClick={() => setActiveTab("email")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "email" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Mail className="w-4 h-4" /> Email Ayarları
          </button>
          <button 
            onClick={() => setActiveTab("video")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "video" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Video className="w-4 h-4" /> Canlı Ders Ayarları
          </button>
          <button 
            onClick={() => setActiveTab("flags")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "flags" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShieldAlert className="w-4 h-4" /> Feature Flags
          </button>
        </div>

        {/* Content Box Form */}
        <div className="bg-slate-900/60 border border-white/5 rounded-3xl p-6 md:p-8 backdrop-blur-md relative overflow-hidden">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* General Site Settings Tab */}
            {activeTab === "general" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">Genel Site Yapılandırması</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Site Başlığı</label>
                    <input 
                      type="text" 
                      value={siteName} 
                      onChange={(e) => setSiteName(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">İletişim E-Postası</label>
                    <input 
                      type="email" 
                      defaultValue="destek@fetihegitim.com" 
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Site Meta Açıklaması</label>
                  <textarea 
                    value={siteDesc} 
                    onChange={(e) => setSiteDesc(e.target.value)} 
                    rows={3} 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none" 
                  />
                </div>

                {/* Maintenance Mode Warning Toggle */}
                <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-2xl flex items-center justify-between gap-4 mt-6">
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-rose-400 mb-1 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" /> Bakım Modu (Maintenance Mode)
                    </h4>
                    <p className="text-xs text-slate-400">Aktif edildiğinde, yöneticiler hariç tüm öğrenci, veli ve öğretmenlerin erişimi kesilerek 'Bakım Var' ekranı gösterilir.</p>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => {
                      setMaintenance(!maintenance);
                      showToast(
                        maintenance ? "Bakım modu devredışı bırakıldı." : "DİKKAT: Bakım modu yayına alındı!",
                        "info"
                      );
                    }}
                    className="flex-shrink-0"
                  >
                    {maintenance ? (
                      <ToggleRight className="w-12 h-12 text-rose-500 transition-all duration-300" />
                    ) : (
                      <ToggleLeft className="w-12 h-12 text-slate-600 transition-all duration-300" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Payment Settings Tab */}
            {activeTab === "payments" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">Ödeme Entegrasyonları (iyzico)</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">iyzico API Anahtarı (API Key)</label>
                  <input 
                    type="text" 
                    value={iyzicoKey} 
                    onChange={(e) => setIyzicoKey(e.target.value)} 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">iyzico Gizli Anahtar (Secret Key)</label>
                  <input 
                    type="password" 
                    value={iyzicoSecret} 
                    onChange={(e) => setIyzicoSecret(e.target.value)} 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                  />
                </div>

                <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-white/5">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Test / Sandbox Modu</h4>
                    <p className="text-[10px] text-slate-500">Aktif edildiğinde gerçek kredi kartı tahsilatı yapılmaz, iyzico test kartları kullanılır.</p>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => {
                      setSandbox(!sandbox);
                      showToast(
                        sandbox ? "iyzico canlı ödeme moduna geçildi." : "iyzico test (sandbox) ödeme moduna geçildi.",
                        "info"
                      );
                    }}
                  >
                    {sandbox ? (
                      <ToggleRight className="w-10 h-10 text-indigo-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-slate-700" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Email Settings Tab */}
            {activeTab === "email" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">SMTP Posta Sunucu Ayarları</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">SMTP Server Adresi</label>
                    <input 
                      type="text" 
                      value={smtpServer} 
                      onChange={(e) => setSmtpServer(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">SMTP Port</label>
                    <input 
                      type="text" 
                      value={smtpPort} 
                      onChange={(e) => setSmtpPort(e.target.value)} 
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500" 
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-white/5">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">SSL / TLS Güvenlik Bağlantısı</h4>
                    <p className="text-[10px] text-slate-500">SMTP postalarının şifreli SSL protokolü (Genellikle Port 465) ile gönderilmesi.</p>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={() => {
                      setSmtpSsl(!smtpSsl);
                      showToast(
                        smtpSsl ? "SMTP SSL devredışı." : "SMTP SSL aktif edildi.",
                        "info"
                      );
                    }}
                  >
                    {smtpSsl ? (
                      <ToggleRight className="w-10 h-10 text-indigo-500" />
                    ) : (
                      <ToggleLeft className="w-10 h-10 text-slate-700" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Video Settings Tab */}
            {activeTab === "video" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">Canlı Ders Video & Akış Ayarları</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Varsayılan Canlı Yayın Kalitesi</label>
                    <select 
                      value={videoQuality}
                      onChange={(e) => setVideoQuality(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="480p">480p (Düşük Band Genişliği)</option>
                      <option value="720p">720p HD (Standart)</option>
                      <option value="1080p">1080p Full HD (Önerilen)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Replay Kayıt Saklama Süresi (Gün)</label>
                    <select 
                      value={replayRetention}
                      onChange={(e) => setReplayRetention(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="15">15 Gün</option>
                      <option value="30">30 Gün (Varsayılan)</option>
                      <option value="90">90 Gün</option>
                      <option value="365">1 Yıl</option>
                      <option value="unlimited">Sınırsız / Kalıcı Arşiv</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Feature Flags Tab */}
            {activeTab === "flags" && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-base font-bold text-white uppercase tracking-wider border-b border-white/5 pb-2">Özellik Anahtarları (Feature Flags)</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Yapay Zeka (AI) Rehberlik & Analiz Modülü</h4>
                      <p className="text-[10px] text-slate-500">Öğrencilerin gelişim grafiklerine göre AI analiz raporunun gösterilmesi.</p>
                    </div>
                    
                    <button 
                      type="button" 
                      onClick={() => setFlagAiGuide(!flagAiGuide)}
                    >
                      {flagAiGuide ? (
                        <ToggleRight className="w-10 h-10 text-indigo-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-700" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Sınıf / Canlı Grup Sohbeti (Chat)</h4>
                      <p className="text-[10px] text-slate-500">Canlı yayınlarda öğrencilerin kendi aralarında yazışabilmesi.</p>
                    </div>
                    
                    <button 
                      type="button" 
                      onClick={() => setFlagChat(!flagChat)}
                    >
                      {flagChat ? (
                        <ToggleRight className="w-10 h-10 text-indigo-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-700" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between bg-slate-950 p-4 rounded-xl border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Veli Gelişim Karnesi Portalı</h4>
                      <p className="text-[10px] text-slate-500">Velilerin öğrenci çalışmasını ve karne raporlarını takip edebilmesi.</p>
                    </div>
                    
                    <button 
                      type="button" 
                      onClick={() => setFlagVeliKarne(!flagVeliKarne)}
                    >
                      {flagVeliKarne ? (
                        <ToggleRight className="w-10 h-10 text-indigo-500" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-slate-700" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions Row */}
            <div className="flex justify-end pt-6 border-t border-white/5">
              <button 
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl border border-indigo-500 transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:scale-105"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Kaydediliyor...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Ayarları Sistem Kaydet
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

      </div>
    </main>
  );
}
