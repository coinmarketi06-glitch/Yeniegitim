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
  Loader2,
  Database,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  FileJson
} from "lucide-react";

export default function AyarlarPage() {
  const [activeTab, setActiveTab] = useState<"general" | "payments" | "email" | "video" | "flags" | "backup">("general");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // Backup & Restore System State
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [restoreLog, setRestoreLog] = useState<Record<string, any> | null>(null);
  const [restoreSuccess, setRestoreSuccess] = useState(false);
  const [restoreError, setRestoreError] = useState("");

  const handleDownloadBackup = async () => {
    setBackupLoading(true);
    try {
      const response = await fetch("/api/admin/backup");
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Yedek dosyası oluşturulamadı.");
      }
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.setAttribute("download", `bilinir-egitim-backup-${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      
      showToast("Sistem yedeği başarıyla oluşturuldu ve indirildi!", "success");
    } catch (err: any) {
      showToast(`Hata: ${err.message || err}`, "info");
    } finally {
      setBackupLoading(false);
    }
  };

  const handleRestoreBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setRestoreError("Lütfen geri yüklemek için bir yedek dosyası (.json) seçin.");
      return;
    }

    const confirmRestore = window.confirm(
      "DİKKAT: Sistem yedeğini geri yüklemek üzeresiniz! Bu işlem seçilen yedeğin verilerini mevcut veritabanınızla birleştirecektir (aynı kimliğe sahip kayıtlar güncellenecektir).\n\nDevam etmek istiyor musunuz?"
    );
    if (!confirmRestore) return;

    setRestoreLoading(true);
    setRestoreError("");
    setRestoreSuccess(false);
    setRestoreLog(null);

    try {
      const fileReader = new FileReader();
      fileReader.onload = async (event) => {
        try {
          const jsonContent = JSON.parse(event.target?.result as string);
          
          if (!jsonContent.metadata || !jsonContent.tables) {
            throw new Error("Geçersiz yedek dosyası yapısı. 'metadata' ve 'tables' nesneleri bulunmalıdır.");
          }

          const response = await fetch("/api/admin/backup", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              action: "restore",
              backupData: jsonContent
            })
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.error || "Geri yükleme işlemi başarısız oldu.");
          }

          setRestoreLog(result.restoreLog);
          setRestoreSuccess(true);
          showToast("Sistem yedeği başarıyla geri yüklendi!", "success");
          setSelectedFile(null);
        } catch (err: any) {
          setRestoreError(err.message || "Yedek dosyası ayrıştırılamadı.");
        } finally {
          setRestoreLoading(false);
        }
      };
      
      fileReader.onerror = () => {
        setRestoreError("Dosya okunurken bir hata oluştu.");
        setRestoreLoading(false);
      };

      fileReader.readAsText(selectedFile);
    } catch (err: any) {
      setRestoreError(err.message || "Geri yükleme sırasında beklenmeyen hata.");
      setRestoreLoading(false);
    }
  };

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
            type="button"
            onClick={() => setActiveTab("flags")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "flags" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <ShieldAlert className="w-4 h-4" /> Feature Flags
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab("backup")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === "backup" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Database className="w-4 h-4 text-rose-400" /> Sistem Yedeği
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

            {/* Backup & Restore Settings Tab */}
            {activeTab === "backup" && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <div className="flex flex-col gap-2 border-b border-white/5 pb-4">
                  <h3 className="text-base font-bold text-white uppercase tracking-wider">Sistem Yedekleme & Geri Yükleme Paneli</h3>
                  <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                    Tüm müfredat kurslarını, öğrenci profillerini, abonelik paketlerini, online sınavları ve gelişim kayıtlarını tek bir tuşla yedekleyin veya eski bir yedekten sistemi geri yükleyin.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  
                  {/* Left Column: Exporter */}
                  <div className="lg:col-span-6 bg-slate-950/40 border border-white/5 p-6 rounded-3xl flex flex-col justify-between gap-6 shadow-2xl">
                    <div className="flex flex-col gap-4 text-left">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-405">
                        <Database className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-wide">1. Sistem Veritabanı Yedeği Al</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Sistemdeki tüm tabloları (profiles, courses, subscription_plans, events, notifications, exams, quizzes, student_exams) tam kapsamlı olarak tek bir JSON dosyası halinde paketleyip bilgisayarınıza indirin.
                        </p>
                      </div>

                      <div className="bg-slate-950 p-4 rounded-2xl border border-white/5 space-y-2.5 text-[10px] font-semibold text-slate-400">
                        <div className="flex justify-between items-center">
                          <span>📦 Kapsanan Veri Koleksiyonları:</span>
                          <span className="text-indigo-400 font-bold uppercase tracking-wider">8 Tablo (Eksiksiz)</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                          <span>🔒 Güvenlik Seviyesi:</span>
                          <span className="text-emerald-400 font-bold uppercase tracking-wider">Sunucu Tarafı Yetki Denetimi</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-white/5 pt-2.5">
                          <span>🛡️ Audit Log Kaydı:</span>
                          <span className="text-amber-500 font-bold uppercase tracking-wider">Aktif (İzlenebilir)</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={backupLoading}
                      onClick={handleDownloadBackup}
                      className="w-full bg-indigo-600 hover:bg-indigo-550 text-white font-black py-3 px-6 rounded-2xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-indigo-500 shadow-xl shadow-indigo-600/10 hover:shadow-indigo-550/20 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    >
                      {backupLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Yedek Hazırlanıyor...
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" /> Sistem Yedeği Oluştur ve İndir
                        </>
                      )}
                    </button>
                  </div>

                  {/* Right Column: Importer */}
                  <div className="lg:col-span-6 bg-slate-950/40 border border-white/5 p-6 rounded-3xl flex flex-col justify-between gap-6 shadow-2xl">
                    <div className="flex flex-col gap-4 text-left">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-455">
                        <Upload className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-wide">2. Yedek Dosyasından Geri Yükle (Restore)</h4>
                        <p className="text-[11px] text-slate-400 leading-relaxed mt-1">
                          Daha önce dışa aktardığınız bir `bilinir-egitim-backup-*.json` dosyasını seçerek veritabanını o andaki durumuna geri yükleyin. Bu işlem verileri eşleştirip güncelleyecektir.
                        </p>
                      </div>

                      {/* File Selector UI */}
                      <div className="flex flex-col gap-2">
                        <input
                          type="file"
                          accept=".json"
                          id="backup-file-upload"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files?.[0]) {
                              setSelectedFile(e.target.files[0]);
                              setRestoreError("");
                              setRestoreSuccess(false);
                            }
                          }}
                        />
                        <label
                          htmlFor="backup-file-upload"
                          className="flex flex-col items-center justify-center border border-dashed border-slate-800 hover:border-slate-700 bg-slate-950 p-6 rounded-2xl cursor-pointer transition-all group gap-2"
                        >
                          <FileJson className="w-8 h-8 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                          <span className="text-xs font-bold text-slate-400 group-hover:text-white transition-colors">
                            {selectedFile ? selectedFile.name : "Yedek Dosyasını (.json) Seçin"}
                          </span>
                          <span className="text-[9px] text-slate-500 font-medium">Maksimum Boyut: 50MB</span>
                        </label>
                      </div>

                      {/* Error & Success Messages */}
                      {restoreError && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs font-bold flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                          <span>{restoreError}</span>
                        </div>
                      )}

                      {restoreSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-4 rounded-xl text-xs font-bold flex flex-col gap-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 shrink-0 animate-pulse text-emerald-400" />
                            <span>Geri yükleme işlemi başarıyla tamamlandı!</span>
                          </div>
                          {restoreLog && (
                            <details className="mt-1 group">
                              <summary className="cursor-pointer font-bold text-[10px] text-emerald-400 hover:underline list-none select-none">
                                Detaylı Tablo Günlüklerini Göster ▾
                              </summary>
                              <div className="mt-2 bg-slate-950 p-2.5 rounded-lg border border-white/5 space-y-1.5 font-mono text-[9px] text-slate-400">
                                {Object.entries(restoreLog).map(([table, log]: any) => (
                                  <div key={table} className="flex justify-between items-center border-b border-white/5 pb-1">
                                    <span className="font-bold text-slate-350">{table}:</span>
                                    <span className={log.status === "success" ? "text-emerald-400 font-bold" : log.status === "error" ? "text-rose-400 font-bold" : "text-slate-500"}>
                                      {log.status === "success" ? `+${log.count} güncellendi` : log.message || log.status}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={restoreLoading || !selectedFile}
                      onClick={handleRestoreBackup}
                      className="w-full bg-rose-600 hover:bg-rose-550 text-white font-black py-3 px-6 rounded-2xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 border border-rose-500 shadow-xl shadow-rose-600/10 hover:shadow-rose-550/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {restoreLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Veriler Geri Yükleniyor...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4" /> Seçili Yedeği Geri Yükle
                        </>
                      )}
                    </button>
                  </div>

                </div>

                {/* Secure Operational Warnings */}
                <div className="bg-rose-500/5 border border-rose-500/10 p-5 rounded-3xl flex gap-3 text-xs leading-relaxed text-slate-400 items-start text-left">
                  <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-black text-rose-400 uppercase tracking-wider block text-[10px]">⚠️ Geri Yükleme (Restore) İşlemi Öncesi Önemli Hatırlatma</span>
                    <p>Geri yükleme işlemi, veritabanındaki kayıtları yedek dosyasındaki veriler ile eşleştirir. Aynı `id` değerine sahip kayıtlar ezilerek güncellenirken, veritabanında var olan ancak yedekte bulunmayan yeni kayıtlar **silinmeyecektir (Safe Append/Upsert)**. Bu işlem geri alınamaz! Güvenlik önlemi olarak geri yüklemeden hemen önce güncel durumun bir yedeğini indirmeniz şiddetle önerilir.</p>
                  </div>
                </div>

              </div>
            )}

            {/* Bottom Actions Row */}
            {activeTab !== "backup" && (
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
            )}

          </form>
        </div>

      </div>
    </main>
  );
}
