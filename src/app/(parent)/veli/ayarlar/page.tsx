"use client";

import { useState } from "react";
import { 
  User, Settings, Bell, Lock, UserPlus, Save, LogOut
} from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";

export default function ParentSettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  const ToggleSwitch = ({ checked, label, desc }: any) => (
    <div className="flex items-center justify-between p-4 bg-slate-900/30 border border-slate-800 rounded-xl">
      <div className="flex flex-col pr-4">
        <span className="text-sm font-bold text-white">{label}</span>
        <span className="text-xs text-slate-400 mt-1">{desc}</span>
      </div>
      <button 
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus:outline-none ${checked ? 'bg-cyan-500' : 'bg-slate-700'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-[#0a0f1c] transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );

  return (
    <div className="flex-1 p-6 md:p-8 min-h-screen overflow-y-auto pt-24 md:pt-8 bg-[#0a0f1c]">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white mb-1">Ayarlar</h1>
            <p className="text-sm text-slate-400">Hesap, öğrenci bağlantıları ve iletişim izinleri.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={async () => await logout()}>
              <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
            </Button>
            <Button className="bg-cyan-600 hover:bg-cyan-500 text-[#0a0f1c] font-bold border-0 shadow-[0_0_20px_rgba(34,211,238,0.3)]">
              <Save className="w-4 h-4 mr-2" /> Kaydet
            </Button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mt-2">
          
          {/* Tabs */}
          <div className="w-full md:w-64 shrink-0 flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
            <button onClick={() => setActiveTab("profile")} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${activeTab === "profile" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white"}`}>
              <User className="w-4 h-4" /> Veli Profili
            </button>
            <button onClick={() => setActiveTab("students")} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${activeTab === "students" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white"}`}>
              <UserPlus className="w-4 h-4" /> Kayıtlı Öğrenciler
            </button>
            <button onClick={() => setActiveTab("notifications")} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${activeTab === "notifications" ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20" : "bg-slate-900/50 border border-slate-800 text-slate-400 hover:text-white"}`}>
              <Bell className="w-4 h-4" /> İletişim Tercihleri
            </button>
          </div>

          {/* Content */}
          <div className="flex-1">
            
            {activeTab === "profile" && (
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-6 animate-in fade-in">
                <h2 className="text-lg font-bold text-white mb-2">İletişim Bilgileriniz</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Ad Soyad</label>
                    <input type="text" defaultValue="Ahmet Yılmaz" className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Telefon Numarası</label>
                    <input type="tel" defaultValue="+90 (555) 123 45 67" className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">E-posta Adresi</label>
                    <input type="email" defaultValue="ahmet.yilmaz@email.com" className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-cyan-500" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "students" && (
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-6 animate-in fade-in">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-lg font-bold text-white">Bağlı Öğrenci Hesapları</h2>
                  <Button variant="outline" size="sm" className="text-xs border-slate-700 text-slate-300">
                    + Öğrenci Ekle
                  </Button>
                </div>
                
                <div className="border border-slate-800 rounded-xl p-4 flex items-center justify-between bg-slate-950">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-lg">
                      AL
                    </div>
                    <div className="flex flex-col">
                      <span className="text-base font-bold text-white">Ali Yılmaz</span>
                      <span className="text-xs text-slate-400">9-A Sınıfı • Öğrenci No: 1453</span>
                    </div>
                  </div>
                  <Button variant="outline" className="text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs border-0">Bağlantıyı Kaldır</Button>
                </div>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col gap-4 animate-in fade-in">
                <h2 className="text-lg font-bold text-white mb-2">Bildirimler ve Raporlar</h2>
                
                <ToggleSwitch 
                  checked={true} 
                  label="Haftalık Gelişim Raporu" 
                  desc="Her Cuma akşamı öğrencinin haftalık durumunu e-posta olarak gönder." 
                />
                <ToggleSwitch 
                  checked={true} 
                  label="Önemli Duyurular (SMS)" 
                  desc="Veli toplantısı ve okul duyurularını SMS ile bildir." 
                />
                <ToggleSwitch 
                  checked={false} 
                  label="Devamsızlık Uyarıları" 
                  desc="Öğrenci okula gelmediğinde anında SMS gönder." 
                />
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
