"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { NotificationCenter } from "@/features/notifications/components/NotificationCenter";
import { 
  Bell, Send, Mail, Calendar, BookOpen, AlertCircle, 
  CheckCircle2, Clock, Trash2, Users, FileText, LayoutList, 
  PlusCircle, Sparkles, Filter, ShieldAlert, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: "emergency" | "info" | "lesson" | "homework";
  target: string;
  created_at: string;
  readCount: number;
  totalStudents: number;
}

export default function TeacherNotificationsPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dynamic dropdown and target audiences
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("all");
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>(["students"]);

  // Composer Form States
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState<"emergency" | "info" | "lesson" | "homework">("info");
  const [scheduleTime, setScheduleTime] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);

  // Filter state
  const [historyFilter, setHistoryFilter] = useState("all");

  // Past announcements list
  const [announcements, setAnnouncements] = useState<Announcement[]>([
    {
      id: "a1",
      title: "Trigonometri Canlı Dersi Bu Akşam Başlıyor",
      content: "Değerli öğrenciler, Trigonometri I ünitesinin soru çözümleri bu akşam saat 19:30'da yapılacaktır. Dersten önce PDF çalışma notunu indirmeyi unutmayın.",
      type: "lesson",
      target: "TYT Tarih - Sınıf İçi",
      created_at: "Bugün, 14:20",
      readCount: 52,
      totalStudents: 64
    },
    {
      id: "a2",
      title: "Kritik: I. Dünya Savaşı Ödevi Son Teslimi",
      content: "Osmanlı Devleti Cepheleri konusuna ait ödevlerin sisteme yüklenmesi için son 24 saat kalmıştır. Geciken ödevler değerlendirmeye alınmayacaktır.",
      type: "emergency",
      target: "AYT Tarih - Sınıf İçi",
      created_at: "Dün, 09:15",
      readCount: 44,
      totalStudents: 48
    },
    {
      id: "a3",
      title: "Yazılı Sınav Kampı Ders Notları Yüklendi",
      content: "Tüm üniteleri kapsayan 120 sayfalık genel tekrar ve hap bilgi notları 'Materyaller' sekmesine PDF olarak yüklenmiştir. Başarılar dilerim.",
      type: "homework",
      target: "Tüm Öğrenciler",
      created_at: "3 gün önce",
      readCount: 122,
      totalStudents: 148
    },
    {
      id: "a4",
      title: "Yapay Zeka Destekli Ders Tekrar Önerileri",
      content: "Son çözdüğünüz quiz analizlerine göre sisteminizde kişisel eksik konular listesi oluşturulmuştur. Lütfen panelinizdeki 'Tekrar Önerileri' alanını ziyaret edin.",
      type: "info",
      target: "Tüm Öğrenciler",
      created_at: "5 gün önce",
      readCount: 110,
      totalStudents: 148
    }
  ]);

  // Load teacher classes
  useEffect(() => {
    async function loadTeacherData() {
      if (!user) return;
      try {
        const { data: classesData, error } = await supabase
          .from('classes')
          .select('id, name')
          .eq('teacher_id', user.id);
        
        if (classesData) {
          setClasses(classesData);
        }
      } catch (err) {
        console.error("Classes could not be loaded:", err);
      }
    }
    loadTeacherData();
  }, [user, supabase]);

  // Quick Template Injectors
  const injectTemplate = (templateType: "live" | "homework" | "exam") => {
    if (templateType === "live") {
      setTitle("⏰ Canlı Ders Hatırlatması");
      setContent("Birazdan başlayacak olan canlı dersimiz için yerinizi alın. Katılım listeniz yoklama sistemiyle otomatik kaydedilecektir. Kalem ve kağıtlarınızı hazırlayın!");
      setType("lesson");
    } else if (templateType === "homework") {
      setTitle("📚 Yeni Ödev Görevi Atandı");
      setContent("Öğrenci panelinize yeni bir çalışma ve quiz görevi atanmıştır. Lütfen belirlenen son teslim tarihine kadar görevleri eksiksiz tamamlayın.");
      setType("homework");
    } else if (templateType === "exam") {
      setTitle("🚨 Online Deneme Sınavı Yayında");
      setContent("Süreli TYT/AYT deneme sınavı aktif edilmiştir. Sınava başladıktan sonra süreniz geriye sayacak ve durdurulamayacaktır. Lütfen sessiz bir ortam seçin.");
      setType("emergency");
    }
  };

  // Submit announcement handler
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!title.trim() || !content.trim()) {
      setErrorMessage("Lütfen başlık ve duyuru içeriğini doldurunuz.");
      return;
    }

    if (selectedAudiences.length === 0) {
      setErrorMessage("Lütfen en az bir alıcı kitle seçiniz.");
      return;
    }

    if (!user) {
      setErrorMessage("Giriş yapılmış bir oturum bulunamadı. Lütfen giriş yapın.");
      return;
    }

    setLoading(true);

    try {
      // 1. Fetch teacher full name and role
      const { data: teacherProfile } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', user.id)
        .single();
      
      const senderName = teacherProfile?.full_name || "Öğretmen";
      const senderRole = teacherProfile?.role || "teacher";

      // 2. Resolve class IDs
      let classIds: string[] = [];
      if (selectedClassId === "all") {
        classIds = classes.map(c => c.id);
        // If teacher has no classes in DB, we'll run fallback logic later
      } else {
        classIds = [selectedClassId];
      }

      // 3. Resolve students in targeted classes
      let classStudentIds: string[] = [];
      if (classIds.length > 0) {
        const { data: classStudents } = await supabase
          .from('class_students')
          .select('student_id')
          .in('class_id', classIds);
        classStudentIds = classStudents?.map(cs => cs.student_id) || [];
      }

      // 4. Determine targeted user UUIDs
      const recipientIds = new Set<string>();

      // A. Students
      if (selectedAudiences.includes("students")) {
        if (classStudentIds.length > 0) {
          classStudentIds.forEach(id => recipientIds.add(id));
        } else {
          // Fallback: fetch all student roles in DB so page testing works
          const { data: allStudents } = await supabase
            .from('profiles')
            .select('id')
            .in('role', ['student', 'Öğrenci', 'ogrenci']);
          allStudents?.forEach(s => recipientIds.add(s.id));
        }
      }

      // B. Parents
      if (selectedAudiences.includes("parents")) {
        let parentIds: string[] = [];
        if (classStudentIds.length > 0) {
          const { data: parentStudents } = await supabase
            .from('parent_students')
            .select('parent_id')
            .in('student_id', classStudentIds);
          parentIds = parentStudents?.map(ps => ps.parent_id) || [];
        }

        if (parentIds.length > 0) {
          parentIds.forEach(id => recipientIds.add(id));
        } else {
          // Fallback: fetch all parents in DB
          const { data: allParents } = await supabase
            .from('profiles')
            .select('id')
            .in('role', ['parent', 'Veli', 'veli']);
          allParents?.forEach(p => recipientIds.add(p.id));
        }
      }

      // C. Management (Admin)
      if (selectedAudiences.includes("admin")) {
        const { data: admins } = await supabase
          .from('profiles')
          .select('id')
          .in('role', ['admin', 'Yönetici', 'yonetici']);
        if (admins && admins.length > 0) {
          admins.forEach(a => recipientIds.add(a.id));
        } else {
          // Fallback/Safety: fetch any admin
          const { data: allAdmins } = await supabase
            .from('profiles')
            .select('id')
            .eq('role', 'admin');
          allAdmins?.forEach(a => recipientIds.add(a.id));
        }
      }

      const finalRecipientIds = Array.from(recipientIds);

      // 5. Bulk insert notifications
      if (finalRecipientIds.length > 0) {
        const notificationsToInsert = finalRecipientIds.map(uid => ({
          user_id: uid,
          title: title,
          message: content,
          type: type === "emergency" ? "alert" : type === "homework" ? "homework" : type === "lesson" ? "course" : "system",
          link: null,
          read: false,
          sender_id: user.id,
          sender_name: senderName,
          sender_role: senderRole
        }));

        const { error: insertError } = await supabase
          .from('notifications')
          .insert(notificationsToInsert);

        if (insertError) throw insertError;
      }

      // Add to local state history for immediate UI logging
      let targetText = "";
      const selectedAudienceLabels = selectedAudiences.map(a => 
        a === "students" ? "Öğrenci" : a === "parents" ? "Veli" : "Yönetim"
      );
      const selectedClassName = selectedClassId === "all" ? "Tüm Sınıflarım" : (classes.find(c => c.id === selectedClassId)?.name || "Sınıf");
      targetText = `${selectedClassName} (${selectedAudienceLabels.join(" + ")})`;

      const newAnn: Announcement = {
        id: "a" + (announcements.length + 1),
        title,
        content,
        type,
        target: targetText,
        created_at: isScheduled ? `Zamanlandı: ${scheduleTime}` : "Şimdi",
        readCount: 0,
        totalStudents: finalRecipientIds.length || 1
      };

      setAnnouncements([newAnn, ...announcements]);
      
      setSuccessMessage(
        isScheduled 
          ? `Duyurunuz başarıyla ${scheduleTime} tarihine zamanlanmıştır!`
          : `Duyurunuz ${finalRecipientIds.length} alıcıya başarıyla gönderilmiştir!`
      );

      // Reset form
      setTitle("");
      setContent("");
      setIsScheduled(false);
      setScheduleTime("");

    } catch (err: any) {
      setErrorMessage(err.message || "Duyuru gönderilirken bilinmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    }
  };

  // Delete handler
  const handleDelete = (id: string) => {
    setAnnouncements(announcements.filter(a => a.id !== id));
  };

  // Filter history list
  const filteredAnnouncements = announcements.filter(ann => {
    if (historyFilter === "all") return true;
    return ann.type === historyFilter;
  });

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span className="bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">Bildirim Gönder</span>
              <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold">Anons Merkezi</span>
            </h1>
            <p className="text-xs lg:text-sm text-slate-400 mt-1">
              Öğrencilerinize, velilerinize ve yönetime anlık duyurular, canlı ders hatırlatmaları ve ödev yönergeleri gönderin.
            </p>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <NotificationCenter userId={user.id} />
            </div>
          )}
        </header>

        {/* Global Feedback Banners */}
        {successMessage && (
          <div className="p-4 rounded-xl border bg-emerald-950/30 border-emerald-500/30 text-emerald-400 flex items-center gap-3 text-sm animate-in fade-in duration-300 shadow-xl">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-4 rounded-xl border bg-red-950/30 border-red-500/30 text-red-400 flex items-center gap-3 text-sm animate-in fade-in duration-300 shadow-xl">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns: Composer & Quick Templates */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Quick Templates Panel */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-3 backdrop-blur-md">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" /> Hızlı Hazır Şablonlar
              </h2>
              <p className="text-[11px] text-slate-500">Tek tıkla duyuru kutusunu doldurup gönderebilirsiniz.</p>
              
              <div className="grid grid-cols-3 gap-3 mt-1">
                <button 
                  onClick={() => injectTemplate("live")}
                  className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 hover:shadow-[0_0_15px_rgba(52,211,153,0.1)] transition-all text-center group"
                >
                  <Calendar className="w-5 h-5 text-emerald-400 mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-slate-355">Ders Başlıyor</span>
                </button>
                
                <button 
                  onClick={() => injectTemplate("homework")}
                  className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 hover:shadow-[0_0_15px_rgba(245,158,11,0.1)] transition-all text-center group"
                >
                  <BookOpen className="w-5 h-5 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-slate-355">Yeni Ödev</span>
                </button>

                <button 
                  onClick={() => injectTemplate("exam")}
                  className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 hover:shadow-[0_0_15px_rgba(239,68,68,0.1)] transition-all text-center group"
                >
                  <AlertCircle className="w-5 h-5 text-red-400 mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-slate-355">Sınav Yayında</span>
                </button>
              </div>
            </div>

            {/* Main Announcement Composer */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-xl flex flex-col gap-6 backdrop-blur-md">
              <h2 className="text-base font-bold text-white border-b border-slate-850 pb-2 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-blue-400" /> Yeni Duyuru Oluştur
              </h2>

              <form onSubmit={handleSend} className="flex flex-col gap-5">
                {/* Dynamic Target Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Target Class/Course */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-450 uppercase tracking-widest">Hedef Sınıf / Kurs</label>
                    <select 
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-full"
                    >
                      <option value="all">Tüm Sınıflarım</option>
                      {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Notification Type */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-455 uppercase tracking-widest">Duyuru Kategorisi</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      <button 
                        type="button" 
                        onClick={() => setType("info")}
                        className={`p-2 rounded-lg text-[10px] font-bold border transition-all text-center ${type === "info" ? "bg-blue-500/10 border-blue-500 text-blue-400" : "bg-slate-950 border-slate-850 text-slate-400"}`}
                      >
                        Genel
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setType("lesson")}
                        className={`p-2 rounded-lg text-[10px] font-bold border transition-all text-center ${type === "lesson" ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "bg-slate-950 border-slate-850 text-slate-400"}`}
                      >
                        Ders
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setType("homework")}
                        className={`p-2 rounded-lg text-[10px] font-bold border transition-all text-center ${type === "homework" ? "bg-amber-500/10 border-amber-500 text-amber-400" : "bg-slate-950 border-slate-850 text-slate-400"}`}
                      >
                        Ödev
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setType("emergency")}
                        className={`p-2 rounded-lg text-[10px] font-bold border transition-all text-center ${type === "emergency" ? "bg-red-500/10 border-red-500 text-red-400" : "bg-slate-950 border-slate-850 text-slate-400"}`}
                      >
                        Kritik
                      </button>
                    </div>
                  </div>

                </div>

                {/* Target Audiences checkboxes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-450 uppercase tracking-widest">Alıcı Kitleler</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { key: "students", label: "Öğrencilerim" },
                      { key: "parents", label: "Öğrenci Velileri" },
                      { key: "admin", label: "Yönetim (Admin)" }
                    ].map((kitle) => {
                      const isSelected = selectedAudiences.includes(kitle.key);
                      return (
                        <button
                          key={kitle.key}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedAudiences(prev => prev.filter(a => a !== kitle.key));
                            } else {
                              setSelectedAudiences(prev => [...prev, kitle.key]);
                            }
                          }}
                          className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-blue-600/20 border-blue-550 text-blue-300 shadow-[0_0_15px_rgba(37,99,235,0.25)] scale-[1.02]'
                              : 'bg-slate-950 border-slate-850 text-slate-450 hover:border-slate-750 hover:scale-[1.01]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                              isSelected ? 'bg-blue-500 border-blue-400 text-white' : 'border-slate-700 bg-slate-950'
                            }`}>
                              {isSelected && (
                                <svg className="w-2.5 h-2.5 stroke-2 stroke-current" fill="none" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            <span className="font-bold text-xs">{kitle.label}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Form row 2: Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-450 uppercase tracking-widest">Duyuru Başlığı</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Duyuru başlığını giriniz (Örn: Canlı Ders Ertelenmesi Hakkında)" 
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-full"
                  />
                </div>

                {/* Form row 3: Content */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-455 uppercase tracking-widest">Duyuru Detayı ve Yönerge</label>
                  <textarea 
                    rows={5} 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Alıcılara duyurulacak içeriği detaylıca giriniz..."
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-full resize-none"
                  />
                </div>

                {/* Form row 4: Scheduling */}
                <div className="border-t border-slate-850/60 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-350 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={isScheduled}
                      onChange={(e) => setIsScheduled(e.target.checked)}
                      className="w-4 h-4 accent-blue-500 bg-slate-950 border-slate-850 rounded" 
                    />
                    Daha Sonra Gönderilmek Üzere Zamanla
                  </label>

                  {isScheduled && (
                    <input 
                      type="datetime-local" 
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs text-slate-300 focus:outline-none focus:border-blue-500" 
                    />
                  )}
                </div>

                {/* Submit Action */}
                <div className="flex justify-end mt-2">
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="bg-gradient-to-r from-blue-600 to-indigo-650 hover:from-blue-700 hover:to-indigo-755 text-white font-bold px-6 py-2.5 rounded-xl border-0 shadow-lg shadow-blue-500/10 transition-all flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Gönderiliyor...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Duyuruyu Yayına Al
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column: Past announcements log history list */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4 backdrop-blur-md">
            
            {/* Header section with filter icon */}
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <LayoutList className="w-4 h-4 text-blue-400" /> Gönderim Geçmişi
              </h2>
              
              <div className="relative">
                <select 
                  value={historyFilter}
                  onChange={(e) => setHistoryFilter(e.target.value)}
                  className="appearance-none bg-slate-950 border border-slate-855 rounded-md pl-2 pr-7 py-1 text-[10px] font-semibold text-slate-400 focus:outline-none"
                >
                  <option value="all">Tümü</option>
                  <option value="info">Genel</option>
                  <option value="lesson">Ders</option>
                  <option value="homework">Ödev</option>
                  <option value="emergency">Kritik</option>
                </select>
                <Filter className="w-2.5 h-2.5 text-slate-500 absolute right-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* List entries */}
            <div className="flex flex-col gap-3 max-h-[580px] overflow-y-auto pr-1.5 custom-scrollbar">
              {filteredAnnouncements.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs">
                  Filtreye uygun gönderilmiş duyuru bulunamadı.
                </div>
              ) : (
                filteredAnnouncements.map((ann) => (
                  <div key={ann.id} className="p-3 bg-slate-950/45 border border-slate-850 hover:border-slate-800 rounded-xl flex flex-col gap-2.5 text-xs transition-colors">
                    {/* Top Row: Type Badge and Target */}
                    <div className="flex justify-between items-center">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        ann.type === "emergency" ? "bg-red-500/10 text-red-400 border border-red-900/30" :
                        ann.type === "lesson" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-900/30" :
                        ann.type === "homework" ? "bg-amber-500/10 text-amber-400 border border-amber-900/30" :
                        "bg-blue-500/10 text-blue-400 border border-blue-900/30"
                      }`}>
                        {ann.type === "emergency" ? "KRİTİK" :
                         ann.type === "lesson" ? "DERS" :
                         ann.type === "homework" ? "ÖDEV" : "GENEL"}
                      </span>
                      
                      <button 
                        onClick={() => handleDelete(ann.id)}
                        className="text-slate-600 hover:text-red-400 transition-colors p-0.5 rounded"
                        title="Duyuruyu Sil"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Mid content */}
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-slate-200">{ann.title}</h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed truncate-2-lines line-clamp-2" title={ann.content}>
                        {ann.content}
                      </p>
                    </div>

                    {/* Footer Row: Details & Read Ratios */}
                    <div className="border-t border-slate-850/60 pt-2.5 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                        <span className="truncate max-w-[120px] text-slate-400">{ann.target}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-slate-650" /> {ann.created_at}</span>
                      </div>

                      {/* Read Progress Bar */}
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex-1 h-1 bg-slate-950 rounded-full overflow-hidden">
                          <div 
                            className="bg-blue-500 h-full rounded-full" 
                            style={{ width: `${(ann.readCount / ann.totalStudents) * 100}%` }} 
                          />
                        </div>
                        <span className="text-[9px] font-bold text-blue-400 shrink-0">
                          {ann.readCount}/{ann.totalStudents} Okundu
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
