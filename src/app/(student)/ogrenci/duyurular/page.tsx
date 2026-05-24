"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Bell, Check, Trash2, Zap, Info, ShieldAlert, GraduationCap, 
  CreditCard, MessageSquare, Sparkles, Send, Filter, CheckCircle2, 
  BookOpen, Trophy, ArrowRight, Eye, Calendar, User, RefreshCw
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";

interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'achievement' | 'alert' | 'course' | 'payment' | 'message' | 'info';
  read: boolean;
  link: string | null;
  created_at: string;
  sender_name?: string;
  sender_role?: string;
  category?: string;
}

const DEFAULT_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-1",
    title: "Yeni TYT Denemesi Yayında!",
    message: "Türkiye geneli TYT Pro deneme sınavı yayına alınmıştır. Kahraman, kalkanlarını kuşan ve bu zorlu meydan okumada en yüksek fethi gerçekleştirmek için hemen savaşa başla!",
    type: "alert",
    read: false,
    link: "/ogrenci/savas",
    created_at: new Date(Date.now() - 1000 * 60 * 35).toISOString(), // 35 min ago
    sender_name: "Sistem Yöneticisi",
    sender_role: "Admin",
    category: "Sınav"
  },
  {
    id: "ann-2",
    title: "11-A Matematik: İkinci Dereceden Denklemler Notları",
    message: "Matematik dersi için hazırladığım kapsamlı İkinci Dereceden Denklemler - 1. Bölüm ders notları ve video anlatımı sisteme eklenmiştir. Haftalık fethinizi tamamlamadan önce mutlaka inceleyin.",
    type: "course",
    read: false,
    link: "/ogrenci/ders/1",
    created_at: new Date(Date.now() - 1000 * 60 * 180).toISOString(), // 3 hours ago
    sender_name: "Ahmet Yılmaz",
    sender_role: "Matematik Öğretmeni",
    category: "Akademik"
  },
  {
    id: "ann-3",
    title: "Tebrikler! Haftalık Streak Hedefi Tamamlandı",
    message: "Arka arkaya 5 gün boyunca günlük görevleri eksiksiz tamamlayarak 'Haftalık İstikrar Ruhu' nişanını kazandın! Hanene +50 XP bonus eklenmiştir. Aynen devam et!",
    type: "achievement",
    read: true,
    link: "/ogrenci/profil",
    created_at: new Date(Date.now() - 1000 * 60 * 600).toISOString(), // 10 hours ago
    sender_name: "Fetih Sistemi",
    sender_role: "Sistem",
    category: "Başarım"
  },
  {
    id: "ann-4",
    title: "Önemli: Platform Bakım Çalışması Duyurusu",
    message: "Sizlere daha akıcı ve kusursuz bir oyunlaştırılmış deneyim sunabilmek adına platformumuz 24 Mayıs 02:00 - 04:00 saatleri arasında sunucu optimizasyon çalışmalarına alınacaktır. Çalışma süresince erişimde kısa süreli kesintiler yaşanabilir.",
    type: "info",
    read: true,
    link: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(), // 30 hours ago
    sender_name: "Destek Ekibi",
    sender_role: "Admin",
    category: "Duyuru"
  },
  {
    id: "ann-5",
    title: "VIP Rehberlik Randevunuz Onaylandı",
    message: "Eğitim Koçu Mustafa K. ile 'Sınav Stresi ve Zaman Yönetimi' konulu birebir rehberlik randevunuz onaylanmıştır. Görüşme saati geldiğinde rehberlik panelinden katılım sağlayabilirsiniz.",
    type: "message",
    read: true,
    link: "/ogrenci/rehberlik",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    sender_name: "Mustafa K.",
    sender_role: "Eğitim Koçu",
    category: "Rehberlik"
  }
];

export default function StudentAnnouncementsPage() {
  const supabase = createClient();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "academic" | "system" | "achievements">("all");
  const [selectedAnn, setSelectedAnn] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  // Load announcements from database or localstorage
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setCurrentUserId(user.id);
        }

        // Fetch from notifications table
        const userId = user?.id;
        const { data, error } = userId 
          ? await supabase
              .from('notifications')
              .select('*')
              .eq('user_id', userId)
              .order('created_at', { ascending: false })
          : { data: null, error: true };

        let dbMapped: Announcement[] = [];
        if (!error && data && data.length > 0) {
          dbMapped = data.map((d: any) => ({
            id: d.id,
            title: d.title,
            message: d.message,
            type: d.type || 'info',
            read: d.read || false,
            link: d.link,
            created_at: d.created_at,
            sender_name: d.sender_name || (d.type === 'course' ? 'Branş Öğretmeni' : 'Sistem'),
            sender_role: d.sender_role || (d.type === 'course' ? 'teacher' : 'admin'),
            category: d.type === 'course' ? 'Akademik' : d.type === 'achievement' ? 'Başarım' : 'Duyuru'
          }));
        }

        // Hydrate local storage or fallback
        const localAnnString = localStorage.getItem("student_announcements");
        let localAnnouncements: Announcement[] = [];
        if (localAnnString) {
          try {
            localAnnouncements = JSON.parse(localAnnString);
          } catch (e) {
            console.error("Yerel duyurular çözümlenemedi:", e);
            localAnnouncements = [...DEFAULT_ANNOUNCEMENTS];
          }
        } else {
          localAnnouncements = [...DEFAULT_ANNOUNCEMENTS];
        }

        // Merge: Add all dbMapped
        const merged: Announcement[] = [...dbMapped];
        const dbIds = new Set(dbMapped.map(d => d.id));

        // Add local announcements if not already in dbMapped (e.g. simulated sim-* or default ann-*)
        for (const local of localAnnouncements) {
          if (!dbIds.has(local.id)) {
            merged.push(local);
          } else {
            // If in both, align the read state
            const matched = merged.find(m => m.id === local.id);
            if (matched && local.read && !matched.read) {
              matched.read = true;
            }
          }
        }

        // Sort by created_at descending
        merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        setAnnouncements(merged);
        localStorage.setItem("student_announcements", JSON.stringify(merged));
      } catch (err) {
        console.error("Duyurular yüklenirken hata oluştu:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  // Sync to local storage
  const syncToLocal = (newAnnouncements: Announcement[]) => {
    setAnnouncements(newAnnouncements);
    localStorage.setItem("student_announcements", JSON.stringify(newAnnouncements));
  };

  // Mark single as read
  const handleMarkAsRead = async (id: string) => {
    const updated = announcements.map(ann => {
      if (ann.id === id) {
        return { ...ann, read: true };
      }
      return ann;
    });
    syncToLocal(updated);

    // Call Supabase optionally (fail-safe)
    if (currentUserId && !id.startsWith("ann-")) {
      await supabase.from('notifications').update({ read: true }).eq('id', id);
    }
  };

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    const updated = announcements.map(ann => ({ ...ann, read: true }));
    syncToLocal(updated);

    if (currentUserId) {
      await supabase.from('notifications').update({ read: true }).eq('user_id', currentUserId).eq('read', false);
    }
  };

  // Delete announcement
  const handleDelete = async (id: string) => {
    const updated = announcements.filter(ann => ann.id !== id);
    syncToLocal(updated);
    if (selectedAnn === id) setSelectedAnn(null);

    // If it's a database notification, delete from Supabase too
    if (currentUserId && !id.startsWith("ann-") && !id.startsWith("sim-")) {
      try {
        await supabase.from('notifications').delete().eq('id', id);
      } catch (err) {
        console.error("Supabase notification deletion failed:", err);
      }
    }
  };

  // Category Icon Resolver
  const getIcon = (type: string) => {
    switch (type) {
      case 'achievement': return <Trophy className="w-5 h-5 text-amber-400" />;
      case 'alert': return <ShieldAlert className="w-5 h-5 text-rose-400" />;
      case 'course': return <GraduationCap className="w-5 h-5 text-cyan-400" />;
      case 'payment': return <CreditCard className="w-5 h-5 text-emerald-400" />;
      case 'message': return <MessageSquare className="w-5 h-5 text-purple-400" />;
      default: return <Info className="w-5 h-5 text-sky-400" />;
    }
  };

  // Category Color Class Resolver
  const getColorClass = (type: string) => {
    switch (type) {
      case 'achievement': return 'from-amber-500/20 to-yellow-500/5 border-amber-500/30 text-amber-400';
      case 'alert': return 'from-rose-500/20 to-red-500/5 border-rose-500/30 text-rose-400';
      case 'course': return 'from-cyan-500/20 to-blue-500/5 border-cyan-500/30 text-cyan-400';
      case 'payment': return 'from-emerald-500/20 to-teal-500/5 border-emerald-500/30 text-emerald-400';
      case 'message': return 'from-purple-500/20 to-indigo-500/5 border-purple-500/30 text-purple-400';
      default: return 'from-sky-500/20 to-blue-500/5 border-sky-500/30 text-sky-400';
    }
  };

  // Filter logic
  const filteredAnnouncements = announcements.filter(ann => {
    if (filter === "unread") return !ann.read;
    if (filter === "academic") return ann.type === "course";
    if (filter === "system") return ann.type === "alert" || ann.type === "info";
    if (filter === "achievements") return ann.type === "achievement";
    return true;
  });

  const unreadCount = announcements.filter(ann => !ann.read).length;

  // Simulator helper: Inject new notification
  const handleSimulateNotification = (preset: "homework" | "alert" | "system") => {
    let newAnn: Announcement;
    
    if (preset === "homework") {
      newAnn = {
        id: `sim-${Date.now()}`,
        title: "Tarih: Balkan Fethi Ödevi Atandı!",
        message: "Hocanız Mustafa K. tarafından yeni bir telafi ödevi olan 'Balkanlarda Türk Akınları' atandı. Bu fetihten 100 XP ve +15 Altın kazanma şansın var. Son teslim yarın akşam!",
        type: "course",
        read: false,
        link: "/ogrenci/savas",
        created_at: new Date().toISOString(),
        sender_name: "Mustafa K.",
        sender_role: "Tarih Öğretmeni",
        category: "Akademik"
      };
    } else if (preset === "alert") {
      newAnn = {
        id: `sim-${Date.now()}`,
        title: "Kritik: Alparslan Seni Meydana Çağırıyor!",
        message: "Altın Lig sıralamasındaki en büyük rakibin Alparslan seni fethe davet ediyor. Liderlik koltuğunu korumak veya geri kazanmak için hemen quizi tamamlamalısın!",
        type: "achievement",
        read: false,
        link: "/ogrenci/ligler",
        created_at: new Date().toISOString(),
        sender_name: "Lig Sistemi",
        sender_role: "Meydan Okuma",
        category: "Meydan Okuma"
      };
    } else {
      newAnn = {
        id: `sim-${Date.now()}`,
        title: "Yönetici Duyurusu: Canlı Ders Platformu Güncellendi",
        message: "Canlı ders stüdyolarımız yeni WebRTC yüksek çözünürlük altyapısına kavuştu. Artık ders esnasında takılmadan öğretmenlerinizi dinleyebilir ve daha hızlı söz hakkı talep edebilirsiniz.",
        type: "info",
        read: false,
        link: "/ogrenci/canli-ders/1",
        created_at: new Date().toISOString(),
        sender_name: "Sistem Yöneticisi",
        sender_role: "Admin",
        category: "Duyuru"
      };
    }

    const updated = [newAnn, ...announcements];
    syncToLocal(updated);
    setSimulatorOpen(false);
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505]">
      <TopHeader role="student" />

      {/* Hero Glowing Blob */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full blur-[150px] opacity-15 pointer-events-none bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.35)] animate-pulse">
              <Bell className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Duyurularım</h1>
              <p className="text-slate-400 text-sm">Yönetici, öğretmen ve sistem tarafından gönderilen tüm bilgilendirmeler.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setSimulatorOpen(!simulatorOpen)}
              variant="outline"
              size="sm"
              className="border-indigo-500/30 text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 text-xs font-bold uppercase tracking-wider"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Duyuru Simülatörü
            </Button>
            
            {unreadCount > 0 && (
              <Button 
                onClick={handleMarkAllAsRead}
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold uppercase tracking-wider text-xs shadow-md shadow-indigo-600/20"
              >
                <Check className="w-4 h-4 mr-1.5" /> Hepsini Oku
              </Button>
            )}
          </div>
        </div>

        {/* Real-time Simulator Panel */}
        {simulatorOpen && (
          <div className="bg-slate-900/80 border-2 border-indigo-500/30 rounded-3xl p-6 shadow-2xl backdrop-blur-xl animate-in slide-in-from-top-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Geliştirici & Duyuru Simülasyon Paneli
              </h4>
              <button onClick={() => setSimulatorOpen(false)} className="text-xs text-slate-500 hover:text-white uppercase font-bold">Kapat</button>
            </div>
            <p className="text-xs text-slate-400 mb-5 leading-relaxed">
              Bu simülasyon modülü, sisteme yönetici veya öğretmen tarafından anlık bir duyuru, ders, soru veya lig meydan okuması eklendiğinde öğrencinin bu sayfada ve bildirim çanında nasıl anlık olarak veri aldığını göstermek için tasarlanmıştır. Aşağıdaki şablonlardan birine tıklayarak anında yeni bir duyuru tetikleyin!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button 
                onClick={() => handleSimulateNotification("homework")}
                className="p-4 bg-slate-950 hover:bg-slate-900 border border-cyan-500/20 rounded-2xl text-left flex flex-col justify-between transition-all group"
              >
                <GraduationCap className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
                <div className="mt-4">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Hocadan Yeni Ders/Ödev</div>
                  <p className="text-[10px] text-slate-500 mt-1">Öğretmen paneline ders veya ödev yüklendiğinde tetiklenir.</p>
                </div>
              </button>

              <button 
                onClick={() => handleSimulateNotification("alert")}
                className="p-4 bg-slate-950 hover:bg-slate-900 border border-amber-500/20 rounded-2xl text-left flex flex-col justify-between transition-all group"
              >
                <Trophy className="w-6 h-6 text-amber-400 group-hover:scale-110 transition-transform" />
                <div className="mt-4">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Sistem Lig Savaşı Daveti</div>
                  <p className="text-[10px] text-slate-500 mt-1">Ligde sıralama değiştiğinde veya meydan okumalarda tetiklenir.</p>
                </div>
              </button>

              <button 
                onClick={() => handleSimulateNotification("system")}
                className="p-4 bg-slate-950 hover:bg-slate-900 border border-sky-500/20 rounded-2xl text-left flex flex-col justify-between transition-all group"
              >
                <Info className="w-6 h-6 text-sky-400 group-hover:scale-110 transition-transform" />
                <div className="mt-4">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Yöneticiden Genel Duyuru</div>
                  <p className="text-[10px] text-slate-500 mt-1">Admin panelinden tüm sisteme bildirim yapıldığında tetiklenir.</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Tab Filters */}
        <div className="flex border-b border-white/5 gap-2 p-1 bg-slate-950/80 backdrop-blur-xl rounded-2xl max-w-2xl self-start w-full overflow-x-auto scrollbar-hide">
          {[
            { id: "all", label: "Tümü", count: announcements.length },
            { id: "unread", label: "Okunmayanlar", count: unreadCount, badge: true },
            { id: "academic", label: "Ders & Ödevler", count: announcements.filter(a => a.type === "course").length },
            { id: "system", label: "Sistem & Duyuru", count: announcements.filter(a => a.type === "alert" || a.type === "info").length },
            { id: "achievements", label: "Başarımlar", count: announcements.filter(a => a.type === "achievement").length }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`py-3 px-5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all flex items-center gap-2 shrink-0 ${
                filter === tab.id
                  ? "bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20 border border-indigo-400/10"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {tab.label}
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                filter === tab.id
                  ? "bg-white text-indigo-700"
                  : tab.badge && tab.count > 0 
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-slate-900 text-slate-500 border border-white/5"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Main Inbox Display Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Column: Announcements list (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="text-center py-20 bg-slate-950/40 rounded-3xl border border-white/5 flex flex-col items-center justify-center">
                <RefreshCw className="w-10 h-10 text-indigo-400 animate-spin mb-4" />
                <p className="text-slate-400 text-sm font-semibold">Posta Kutusu Hazırlanıyor...</p>
              </div>
            ) : filteredAnnouncements.length === 0 ? (
              <div className="text-center py-20 bg-slate-950/40 rounded-3xl border border-white/5 flex flex-col items-center justify-center p-6">
                <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border border-white/5 mb-6 text-slate-500 shadow-inner">
                  <Bell className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2">Gösterilecek Bir Şey Bulunamadı</h4>
                <p className="text-slate-400 text-sm max-w-sm">
                  {filter === "unread" 
                    ? "Harika! Okunmamış herhangi bir duyurun kalmadı, kalkanların tam gücünde."
                    : "Bu kategoriye ait herhangi bir duyuru veya bildirim henüz yayınlanmadı."}
                </p>
              </div>
            ) : (
              filteredAnnouncements.map((ann) => (
                <div 
                  key={ann.id}
                  onClick={() => handleMarkAsRead(ann.id)}
                  className={`glass-card p-5 md:p-6 border transition-all cursor-pointer relative overflow-hidden group ${
                    selectedAnn === ann.id 
                      ? 'border-indigo-500/60 bg-slate-900/60 shadow-[0_0_25px_rgba(99,102,241,0.15)] scale-[1.01]' 
                      : !ann.read 
                        ? 'border-white/10 bg-slate-900/30 hover:border-slate-700 shadow-sm'
                        : 'border-white/5 bg-[#07070b]/60 opacity-70 hover:opacity-100 hover:border-slate-800'
                  }`}
                >
                  {/* Read/Unread Status Light Dot */}
                  {!ann.read && (
                    <div className="absolute top-5 right-5 w-2.5 h-2.5 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                  )}

                  <div className="flex gap-4 md:gap-6 items-start">
                    
                    {/* Left Icon Panel */}
                    <div className={`p-3 rounded-2xl bg-gradient-to-br border shrink-0 ${getColorClass(ann.type)}`}>
                      {getIcon(ann.type)}
                    </div>

                    {/* Middle Info Panel */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 mb-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                          {ann.category || "Genel"}
                        </span>
                        
                        {ann.sender_name && (
                          <span className="text-[10px] px-2.5 py-1 rounded-xl bg-slate-900/80 text-slate-400 border border-white/5 flex items-center gap-1.5">
                            <span className="text-slate-500 font-medium">Gönderen:</span>
                            <span className="text-indigo-400 font-bold">{ann.sender_name}</span>
                            <span className="text-slate-700">|</span>
                            <span className="text-cyan-400 font-black tracking-wide uppercase">{
                              ann.sender_role === 'teacher' || ann.sender_role === 'Öğretmen' ? 'Öğretmen' :
                              ann.sender_role === 'admin' || ann.sender_role === 'Admin' ? 'Yönetici' :
                              ann.sender_role === 'parent' || ann.sender_role === 'Veli' ? 'Veli' :
                              ann.sender_role === 'student' || ann.sender_role === 'Öğrenci' ? 'Öğrenci' : ann.sender_role
                            }</span>
                          </span>
                        )}
                      </div>

                      <h3 className={`text-md md:text-lg font-black leading-tight mb-2 tracking-tight ${
                        !ann.read ? 'text-white' : 'text-slate-300'
                      }`}>
                        {ann.title}
                      </h3>

                      <p className={`text-xs md:text-sm leading-relaxed mb-4 ${
                        selectedAnn === ann.id ? '' : 'line-clamp-2'
                      } ${!ann.read ? 'text-slate-300' : 'text-slate-500'}`}>
                        {ann.message}
                      </p>

                      {/* Expanded View Actions & Metadata */}
                      {selectedAnn === ann.id ? (
                        <div className="flex flex-wrap gap-4 items-center justify-between pt-4 border-t border-white/5 animate-in fade-in slide-in-from-top-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Yayınlanma: {new Date(ann.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(ann.id);
                              }}
                              className="text-xs font-bold text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-1 bg-slate-950/60 px-3 py-2 rounded-xl border border-white/5"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Sil
                            </button>

                            {ann.link && (
                              <a 
                                href={ann.link}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(ann.id);
                                }}
                                className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:scale-[1.02]"
                              >
                                {ann.type === 'course' ? 'Derse Git' : ann.type === 'alert' ? 'Savaşa Başla' : 'Görüntüle'}
                                <ArrowRight className="w-3.5 h-3.5 ml-1" />
                              </a>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-500 font-bold">
                            {new Date(ann.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                          </span>
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAnn(ann.id);
                            }}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                          >
                            Detayları Gör <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Column: Mini Info Cards (1 col) */}
          <div className="w-full space-y-6">
            
            {/* Quick Status Box */}
            <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
              
              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                  <Eye className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-black text-white uppercase tracking-widest text-sm">Gelen Kutusu Durumu</h3>
                  <span className="text-slate-500 text-xs font-semibold">Genel okuma oranınız</span>
                </div>
              </div>

              <div className="space-y-4 relative z-10">
                <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Yeni Gelenler</span>
                    <span className="text-2xl font-black text-white mt-1 block">{unreadCount} Okunmamış</span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center">
                    <span className="text-xs font-black text-indigo-400">{unreadCount}</span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Kutunun Doluluk Seviyesi</span>
                  <div className="flex justify-between items-end text-xs font-bold mb-1.5">
                    <span className="text-slate-400">Okuma Başarısı</span>
                    <span className="text-emerald-400">
                      {announcements.length > 0 
                        ? `%${Math.round(((announcements.length - unreadCount) / announcements.length) * 100)}` 
                        : '%100'}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-1000"
                      style={{ 
                        width: `${announcements.length > 0 
                          ? ((announcements.length - unreadCount) / announcements.length) * 100 
                          : 100}%` 
                      }}
                    />
                  </div>
                </div>

                <div className="bg-indigo-950/20 p-4 rounded-xl border border-indigo-500/20 flex gap-2.5 items-start">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                    Duyurulardaki ödev veya ders duyurularının sağ tarafındaki **"Derse Git"** veya **"Sınava Başla"** bağlantılarını kullanarak doğrudan aktivitelere katılabilirsiniz! Aktivite tamamlandığında XP hanenize anında yazılacaktır.
                  </p>
                </div>
              </div>
            </div>

            {/* Teacher Tips Card */}
            <div className="bg-[#0a0f1c]/80 border border-white/5 backdrop-blur-xl rounded-3xl p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500" />
              
              <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <h3 className="font-bold text-amber-400 uppercase tracking-widest text-xs">Akıncı Kuralı #12</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed relative z-10 font-medium">
                "Kuşatmaya girmeden önce kışlaya (duyurulara) gelen istihbaratları oku. Düşmanın zayıf cephelerini (öğretmenlerin telafi tavsiyelerini) bilerek savaşan bir Akıncı, her zaman fethe ulaşır!"
              </p>
              <div className="mt-4 text-right relative z-10">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">— Sultan Alparslan Külliyatı</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
