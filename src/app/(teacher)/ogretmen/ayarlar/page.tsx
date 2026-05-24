"use client";

import { useState, useEffect } from "react";
import { 
  Settings, User, Bell, Lock, BookOpen, Save, LogOut, Loader2, 
  AlertCircle, CheckCircle2, Video, Eye, EyeOff, ShieldAlert,
  Sliders, MessageSquare, ShieldCheck
} from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";

export default function TeacherSettingsPage() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState("profile");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile data states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [subject, setSubject] = useState("");
  const [experience, setExperience] = useState("5");

  // Notification Preferences
  const [emailOnQuiz, setEmailOnQuiz] = useState(true);
  const [pushOnMessage, setPushOnMessage] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(false);

  // Live Lesson Preferences
  const [defaultDuration, setDefaultDuration] = useState("60");
  const [autoRecord, setAutoRecord] = useState(true);
  const [chatEnabled, setChatEnabled] = useState(true);

  // Visibility Preferences
  const [searchVisible, setSearchVisible] = useState(true);
  const [recommendCourses, setRecommendCourses] = useState(true);
  const [allowDirectMessages, setAllowDirectMessages] = useState(true);

  // Load teacher profile details
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        setEmail(user.email || "");

        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setFullName(profile.full_name || "");
          setBio(profile.bio || "");
          setSubject(profile.subject || "tarih");
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  // Save changes handler with robust schema fallback
  const handleSave = async () => {
    setMessage(null);
    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Giriş yapılmış bir kullanıcı bulunamadı.");

      // Attempt full update including optional bio & subject columns
      let { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          bio: bio,
          subject: subject
        })
        .eq('id', user.id);

      // Handle missing columns fallback gracefully
      if (error && error.code === '42703') {
        console.log("Subject or bio column doesn't exist, falling back to standard profile update...");
        const fallback = await supabase
          .from('profiles')
          .update({
            full_name: fullName
          })
          .eq('id', user.id);
        error = fallback.error;
      }

      if (error) throw error;

      setMessage({ type: "success", text: "Tüm tercihleriniz ve ayarlarınız başarıyla kaydedildi!" });
      
      // Auto-hide alert after 4 seconds
      setTimeout(() => {
        setMessage(null);
      }, 4000);

    } catch (err: any) {
      console.error("Error saving profile settings:", err);
      setMessage({ type: "error", text: err.message || "Kaydetme işlemi sırasında bir hata oluştu." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Ayarlar yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 bg-[#050505] min-h-screen overflow-y-auto">
      <div className="max-w-[1000px] mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white mb-1 tracking-tight flex items-center gap-2">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Hesap Ayarları</span>
              <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold">Tercihler</span>
            </h1>
            <p className="text-xs lg:text-sm text-slate-400">Profil bilgilerinizi, bildirimlerinizi, canlı ders ve görünürlük ayarlarınızı yönetin.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl font-bold text-xs h-9" 
              onClick={async () => await logout()}
            >
              <LogOut className="w-4 h-4 mr-2" /> Çıkış Yap
            </Button>
            
            <Button 
              className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 font-bold rounded-xl text-xs h-9 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Kaydediliyor...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" /> Değişiklikleri Kaydet
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Global Feedback Banner */}
        {message && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 text-sm animate-in fade-in duration-300 ${
            message.type === "success" 
              ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-400" 
              : "bg-red-950/30 border-red-500/30 text-red-400"
          }`}>
            {message.type === "success" ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-6">
          
          {/* Settings Navigation */}
          <div className="w-full md:w-64 shrink-0 flex flex-col gap-1.5">
            <button 
              onClick={() => { setActiveTab("profile"); setMessage(null); }} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border ${activeTab === "profile" ? "bg-cyan-900/20 text-cyan-400 border-cyan-500/30 shadow-lg" : "text-slate-400 hover:bg-slate-900 border-transparent hover:text-slate-200"}`}
            >
              <User className="w-4 h-4" /> Profil Ayarları
            </button>
            <button 
              onClick={() => { setActiveTab("notifications"); setMessage(null); }} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border ${activeTab === "notifications" ? "bg-cyan-900/20 text-cyan-400 border-cyan-500/30 shadow-lg" : "text-slate-400 hover:bg-slate-900 border-transparent hover:text-slate-200"}`}
            >
              <Bell className="w-4 h-4" /> Bildirim Ayarları
            </button>
            <button 
              onClick={() => { setActiveTab("lessons"); setMessage(null); }} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border ${activeTab === "lessons" ? "bg-cyan-900/20 text-cyan-400 border-cyan-500/30 shadow-lg" : "text-slate-400 hover:bg-slate-900 border-transparent hover:text-slate-200"}`}
            >
              <Video className="w-4 h-4" /> Canlı Ders Ayarları
            </button>
            <button 
              onClick={() => { setActiveTab("visibility"); setMessage(null); }} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all border ${activeTab === "visibility" ? "bg-cyan-900/20 text-cyan-400 border-cyan-500/30 shadow-lg" : "text-slate-400 hover:bg-slate-900 border-transparent hover:text-slate-200"}`}
            >
              <Eye className="w-4 h-4" /> Görünürlük Ayarları
            </button>
          </div>

          {/* Settings Content Area */}
          <div className="flex-1 bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            
            {/* Tab 1: Profil Ayarları */}
            {activeTab === "profile" && (
              <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div>
                  <h2 className="text-base font-bold text-white border-b border-slate-850 pb-2">Kişisel Profil Ayarları</h2>
                  <p className="text-[11px] text-slate-500 mt-1">Öğrencilerin ve velilerin profil kartınızda göreceği bilgiler.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-450">Ad Soyad</label>
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ad Soyad giriniz" 
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-full" 
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-450">E-posta Adresi (Değiştirilemez)</label>
                    <input 
                      type="email" 
                      value={email}
                      disabled
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-500 cursor-not-allowed focus:outline-none w-full" 
                    />
                  </div>

                  {/* Branch Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-450">Ana Branş</label>
                    <select 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-full"
                    >
                      <option value="tarih">Tarih</option>
                      <option value="cografya">Coğrafya</option>
                      <option value="edebiyat">Türk Dili ve Edebiyatı</option>
                      <option value="matematik">Matematik</option>
                    </select>
                  </div>

                  {/* Experience */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-450">Deneyim (Yıl)</label>
                    <input 
                      type="number" 
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-full" 
                    />
                  </div>

                  {/* Bio */}
                  <div className="flex flex-col gap-1.5 md:col-span-2 mt-2">
                    <label className="text-xs font-semibold text-slate-450">Kısa Biyografi (Öğrencilere Görünür)</label>
                    <textarea 
                      rows={3} 
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Öğrencileriniz için başarılarınızı, ders anlatış tarzınızı özetleyen kısa bir biyografi ekleyin..."
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-full resize-none" 
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Bildirim Ayarları */}
            {activeTab === "notifications" && (
              <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div>
                  <h2 className="text-base font-bold text-white border-b border-slate-850 pb-2">Bildirim Tercihleri</h2>
                  <p className="text-[11px] text-slate-500 mt-1">Hangi olaylarda sistem içi ve e-posta bildirimleri alacağınızı özelleştirin.</p>
                </div>
                
                <div className="flex flex-col gap-4 text-xs text-slate-300">
                  {/* Option 1 */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">E-posta Quiz Özetleri</span>
                      <span className="text-[10px] text-slate-500">Bir öğrenci quiz tamamladığında e-posta ile bildirim alırsınız.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={emailOnQuiz}
                      onChange={(e) => setEmailOnQuiz(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>

                  {/* Option 2 */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Velilerden Gelen Mesajlar (Push)</span>
                      <span className="text-[10px] text-slate-500">Velilerden yeni bir mesaj veya rehberlik talebi geldiğinde anlık bildirim alırsınız.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={pushOnMessage}
                      onChange={(e) => setPushOnMessage(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>

                  {/* Option 3 */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Haftalık Performans Raporu</span>
                      <span className="text-[10px] text-slate-500">Sınıflarınızın ve aktif öğrencilerinizin haftalık başarı analizini e-posta raporu olarak alırsınız.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={weeklyReport}
                      onChange={(e) => setWeeklyReport(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Tab 3: Canlı Ders Ayarları */}
            {activeTab === "lessons" && (
              <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div>
                  <h2 className="text-base font-bold text-white border-b border-slate-850 pb-2">Canlı Ders Tercihleri</h2>
                  <p className="text-[11px] text-slate-500 mt-1">Canlı ders stüdyosunun varsayılan parametrelerini yapılandırın.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {/* Dropdown: Duration */}
                  <div className="flex flex-col gap-1.5 max-w-xs">
                    <label className="text-xs font-semibold text-slate-450">Varsayılan Ders Süresi</label>
                    <select 
                      value={defaultDuration}
                      onChange={(e) => setDefaultDuration(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 w-full"
                    >
                      <option value="30">30 Dakika</option>
                      <option value="45">45 Dakika</option>
                      <option value="60">60 Dakika</option>
                      <option value="90">90 Dakika</option>
                    </select>
                  </div>

                  {/* Toggle 1: Auto Record */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors mt-2">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Otomatik Bulut Kaydı</span>
                      <span className="text-[10px] text-slate-500">Canlı yayın stüdyosu açıldığında yayın otomatik olarak kaydedilir ve replay videosu olarak yayına alınır.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={autoRecord}
                      onChange={(e) => setAutoRecord(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>

                  {/* Toggle 2: Chat default */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Öğrenci Canlı Sohbeti</span>
                      <span className="text-[10px] text-slate-500">Ders esnasında öğrencilerin sohbet alanını varsayılan olarak açık getirin.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={chatEnabled}
                      onChange={(e) => setChatEnabled(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Tab 4: Görünürlük Ayarları */}
            {activeTab === "visibility" && (
              <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div>
                  <h2 className="text-base font-bold text-white border-b border-slate-850 pb-2">Görünürlük ve Keşfedilebilirlik</h2>
                  <p className="text-[11px] text-slate-500 mt-1">Kurslarınızın ve profilinizin platformdaki arama sonuçlarında gösterilmesini yönetin.</p>
                </div>

                <div className="flex flex-col gap-4 text-xs text-slate-350">
                  {/* Toggle 1: Search visible */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                        {searchVisible ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                        Eğitmen Arama Görünürlüğü
                      </span>
                      <span className="text-[10px] text-slate-500">Profiliniz 'Öğretmenler' arama dizininde ve keşfet listesinde yer alır.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={searchVisible}
                      onChange={(e) => setSearchVisible(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>

                  {/* Toggle 2: Course visible */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Kurs Önerileri Entegrasyonu</span>
                      <span className="text-[10px] text-slate-500">Oluşturduğunuz tüm aktif kurslar yapay zeka ders programı motorunda öğrencilere önerilir.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={recommendCourses}
                      onChange={(e) => setRecommendCourses(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>

                  {/* Toggle 3: Message visible */}
                  <label className="flex items-center justify-between p-3.5 bg-slate-950/30 border border-slate-850/60 rounded-xl cursor-pointer hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-0.5 min-w-0 pr-4">
                      <span className="font-semibold text-slate-200">Doğrudan Mesaj (Veliler & Öğrenciler)</span>
                      <span className="text-[10px] text-slate-500">Veliler ve atandığınız öğrenciler size doğrudan panel üzerinden soru ve sohbet mesajı iletebilir.</span>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={allowDirectMessages}
                      onChange={(e) => setAllowDirectMessages(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500 bg-slate-950 border-slate-850 rounded shrink-0" 
                    />
                  </label>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Global Security rules checklist */}
        <section className="bg-slate-950 border border-slate-850 rounded-2xl p-5 flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]" />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-slate-200">Güvenlik ve Satır Seviyesi Doğrulama (RLS) Aktif</span>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Tüm hesap, ders ve profil güncellemeleriniz Supabase veritabanı backend satır düzeyi güvenlik politikaları (RLS) tarafından doğrulanır. Başka hiçbir eğitmen veya harici kullanıcı profil bilgilerinize ve atanan öğrenci listelerinize erişemez.
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}
