"use client";

import { Settings, Volume2, Music, Bell, Shield, LogOut, Save, User } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { useState } from "react";

export default function StudentSettingsPage() {
  const [settings, setSettings] = useState({
    soundEffects: true,
    music: true,
    notifications: false,
    publicProfile: true,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="flex-1 p-6 md:p-10 min-h-screen overflow-y-auto pt-24 md:pt-10 relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[150px] opacity-20 pointer-events-none bg-gradient-to-br from-indigo-500 to-purple-600" />
      
      <div className="max-w-3xl mx-auto relative z-10">
        <div className="mb-10">
          <h1 className="text-3xl font-black tracking-widest text-white uppercase flex items-center gap-3">
            <Settings className="w-8 h-8 text-indigo-500" /> Ayarlar
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">Oyun, ses ve hesap tercihleri.</p>
        </div>

        <div className="space-y-6">
          {/* Audio Settings */}
          <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-cyan-400" /> Ses ve Müzik
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300 block">Ses Efektleri</span>
                    <span className="text-xs text-slate-500">Oyun içi çarpışma ve ödül sesleri</span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleSetting('soundEffects')}
                  className={`w-12 h-6 rounded-full transition-colors relative ${settings.soundEffects ? 'bg-cyan-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.soundEffects ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300 block">Arka Plan Müziği</span>
                    <span className="text-xs text-slate-500">Destansı savaş müzikleri</span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleSetting('music')}
                  className={`w-12 h-6 rounded-full transition-colors relative ${settings.music ? 'bg-indigo-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.music ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Privacy & Notifications */}
          <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-3">
              <Shield className="w-5 h-5 text-amber-400" /> Gizlilik & Bildirimler
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300 block">Canlı Ders Bildirimleri</span>
                    <span className="text-xs text-slate-500">Öğretmen yayın açtığında haber ver</span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleSetting('notifications')}
                  className={`w-12 h-6 rounded-full transition-colors relative ${settings.notifications ? 'bg-amber-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center text-green-400">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-300 block">Açık Profil</span>
                    <span className="text-xs text-slate-500">Liderlik tablosunda ismim görünsün</span>
                  </div>
                </div>
                <button 
                  onClick={() => toggleSetting('publicProfile')}
                  className={`w-12 h-6 rounded-full transition-colors relative ${settings.publicProfile ? 'bg-green-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${settings.publicProfile ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* KVKK & Veri Yönetimi */}
          <div className="bg-[#0a0f1c]/80 border border-rose-500/20 backdrop-blur-xl rounded-3xl p-6 shadow-[0_0_20px_rgba(244,63,94,0.05)]">
            <h3 className="text-lg font-bold text-rose-400 uppercase tracking-widest mb-6 flex items-center gap-3">
              <Shield className="w-5 h-5" /> KVKK & Veri Yönetimi
            </h3>
            
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900/50 rounded-2xl border border-rose-500/10">
                <div>
                  <span className="font-semibold text-slate-300 block">Kişisel Verilerimi İndir</span>
                  <span className="text-xs text-slate-500 max-w-sm block mt-1">KVKK madde 11 uyarınca platformdaki tüm profil, oyun ve log verilerinizi JSON formatında indirebilirsiniz.</span>
                </div>
                <Button 
                  onClick={() => alert("Verileriniz hazırlanıyor. KVKK_Veri_Dokumu.json adlı dosya birazdan indirilecek.")}
                  variant="outline" 
                  className="border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Verilerimi İndir (.json)
                </Button>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900/50 rounded-2xl border border-rose-500/10">
                <div>
                  <span className="font-semibold text-rose-400 block">Hesabımı Sil (Unutulma Hakkı)</span>
                  <span className="text-xs text-rose-500/70 max-w-sm block mt-1">Hesabınız ve tüm verileriniz kalıcı olarak silinir. Bu işlem geri alınamaz.</span>
                </div>
                <Button 
                  onClick={() => {
                    const confirm = window.confirm("Tüm verileriniz kalıcı olarak silinecek. Emin misiniz?");
                    if (confirm) alert("Silme talebiniz alındı. Admin onayı sonrası 48 saat içinde verileriniz imha edilecektir.");
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white shadow-[0_0_15px_rgba(225,29,72,0.3)]"
                >
                  Hesabımı Sil
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4">
            <Button variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
            </Button>
            
            <Button>
              <Save className="w-4 h-4 mr-2" /> Değişiklikleri Kaydet
            </Button>
          </div>

        </div>
      </div>
    </div>
  );
}
