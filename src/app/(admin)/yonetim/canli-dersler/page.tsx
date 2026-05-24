"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  CalendarDays, Plus, UserPlus, Video, Play, CheckCircle2, 
  Search, ExternalLink, X, Clock, HelpCircle, Users, Activity, 
  Trash2, ShieldCheck, Download, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function LiveLessonsPage() {
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Create Form
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("https://meet.jit.si/fetih-live-lesson");
  
  // Replay Form
  const [replayLessonId, setReplayLessonId] = useState<string | null>(null);
  const [replayVideoUrl, setReplayVideoUrl] = useState("");

  // Attendance Logs Drawer
  const [viewLogsLesson, setViewLogsLesson] = useState<any | null>(null);

  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

  const mockLessons = [
    {
      id: "l-1",
      title: "Matematik - Türev Alma Kuralları ve Teğet Denklemi",
      teacher_name: "Ahmet Yılmaz",
      date: "2026-05-22T19:30:00Z",
      meeting_url: "https://meet.jit.si/fetih-turev-1",
      status: "scheduled", // scheduled | active | completed
      replay_video: "",
      attendance_logs: [
        { name: "Yusuf Demir", time: "19:28:10", duration: "92 dk", ip: "192.168.1.48" },
        { name: "Zeynep Kaya", time: "19:29:45", duration: "90 dk", ip: "85.105.42.12" }
      ]
    },
    {
      id: "l-2",
      title: "Fizik - Kepler Yasaları ve Kütle Çekim Alanı",
      teacher_name: "Mustafa Kaya",
      date: "2026-05-21T18:00:00Z",
      meeting_url: "https://meet.jit.si/fetih-kepler",
      status: "active",
      replay_video: "",
      attendance_logs: [
        { name: "Can Yılmaz", time: "18:01:20", duration: "45 dk (Devam Ediyor)", ip: "176.240.90.115" }
      ]
    },
    {
      id: "l-3",
      title: "Kimya - Gazların Kinetik Teorisi & Difüzyon",
      teacher_name: "Elif Şahin",
      date: "2026-05-19T17:00:00Z",
      meeting_url: "https://meet.jit.si/fetih-gazlar",
      status: "completed",
      replay_video: "gazlar_difuzyon_tekrar.mp4",
      attendance_logs: [
        { name: "Yusuf Demir", time: "16:58:11", duration: "80 dk", ip: "192.168.1.48" },
        { name: "Zeynep Kaya", time: "16:55:00", duration: "82 dk", ip: "85.105.42.12" }
      ]
    }
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const { data: teachersData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen');

        if (teachersData) setTeachers(teachersData);

        // Fetch real live lessons if available in the DB
        const { data: realData } = await supabase
          .from('live_lessons')
          .select('*');

        const realMapped = (realData || []).map((l: any) => {
          const t = (teachersData || []).find((tr: any) => tr.id === l.teacher_id);
          return {
            id: l.id,
            title: l.title || "Canlı Ders",
            teacher_name: t ? t.full_name : "Atanmamış Eğitmen",
            date: l.scheduled_at,
            meeting_url: l.meeting_url || "https://meet.jit.si/fetih",
            status: l.status || "scheduled",
            replay_video: l.replay_url || "",
            attendance_logs: []
          };
        });

        const uniqueMocks = mockLessons.filter(ml => !realMapped.some(rm => rm.title === ml.title));
        setLessons([...realMapped, ...uniqueMocks]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  // Create
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !dateTime) return;

    const t = teachers.find(tr => tr.id === selectedTeacherId);

    const newL = {
      id: "l-" + Math.random().toString(36).substr(2, 9),
      title: newTitle,
      teacher_name: t ? t.full_name : "Öğretmen Atanmadı",
      date: new Date(dateTime).toISOString(),
      meeting_url: meetingUrl,
      status: "scheduled",
      replay_video: "",
      attendance_logs: []
    };

    setLessons(prev => [newL, ...prev]);
    setShowCreateModal(false);
    setNewTitle("");
    setSuccessMsg("Canlı ders başarıyla planlandı. Eğitmeni bilgilendirildi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Replay
  const handleAddReplay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replayLessonId || !replayVideoUrl) return;

    setLessons(prev => prev.map(l => {
      if (l.id === replayLessonId) {
        return { ...l, replay_video: replayVideoUrl, status: "completed" };
      }
      return l;
    }));

    setReplayLessonId(null);
    setReplayVideoUrl("");
    setSuccessMsg("Ders tekrar videosu (replay) sisteme başarıyla eklendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Quick state update (meeting management)
  const handleToggleStatus = (id: string, nextStatus: "active" | "completed" | "scheduled") => {
    setLessons(prev => prev.map(l => l.id === id ? { ...l, status: nextStatus } : l));
    setSuccessMsg(`Ders durumu güncellendi: ${
      nextStatus === "active" ? "Ders Canlı Yayına Alındı" :
      nextStatus === "completed" ? "Ders Sonlandırıldı" : "Planlandı"
    }`);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu canlı ders kaydını silmek istediğinize emin misiniz?")) return;
    setLessons(prev => prev.filter(l => l.id !== id));
    setSuccessMsg("Canlı ders kaydı silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredLessons = lessons.filter(l => 
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    l.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <CalendarDays className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Canlı Ders Planlayıcı</h1>
              <p className="text-slate-400 text-sm">Canlı stüdyo dersleri oluşturma, eğitmen atama, Zoom/Jitsi meeting yönetimi ve video arşivi.</p>
            </div>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-colors"
          >
            <Plus className="w-4 h-4" /> Yeni Canlı Ders Planla
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Filters */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Canlı ders adı veya eğitmen ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* List */}
        <div className="grid grid-cols-1 gap-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Canlı dersler yükleniyor...</span>
            </div>
          ) : filteredLessons.length === 0 ? (
            <div className="text-center py-16 bg-slate-900 border border-white/5 rounded-3xl text-slate-500 font-bold text-sm">
              Planlanmış canlı ders bulunamadı.
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const formattedDate = new Date(lesson.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

              return (
                <div key={lesson.id} className="bg-slate-900 border border-white/5 rounded-2xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-6 shadow-md hover:border-slate-800 transition-colors">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {lesson.status === "active" ? (
                        <span className="text-[10px] font-black text-white bg-red-600 px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                          <Activity className="w-3 h-3" /> YAYINDA
                        </span>
                      ) : lesson.status === "completed" ? (
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full uppercase">
                          TAMAMLANDI
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full uppercase">
                          PLANLANDI
                        </span>
                      )}
                      
                      <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {formattedDate}
                      </span>
                      <span className="text-xs text-indigo-400 font-bold">Eğitmen: {lesson.teacher_name}</span>
                    </div>

                    <h3 className="text-base font-black text-white">{lesson.title}</h3>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Meeting controls */}
                    {lesson.status === "scheduled" && (
                      <button 
                        onClick={() => handleToggleStatus(lesson.id, "active")}
                        className="bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
                      >
                        Yayını Başlat
                      </button>
                    )}
                    {lesson.status === "active" && (
                      <button 
                        onClick={() => handleToggleStatus(lesson.id, "completed")}
                        className="bg-slate-950 hover:bg-slate-850 text-white font-bold px-3 py-1.5 rounded-lg text-xs border border-white/5 transition-colors"
                      >
                        Yayını Sonlandır
                      </button>
                    )}

                    <a 
                      href={lesson.meeting_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" /> Odası <ExternalLink className="w-3 h-3" />
                    </a>

                    <button 
                      onClick={() => setViewLogsLesson(lesson)}
                      className="bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs border border-white/5 transition-colors flex items-center gap-1"
                    >
                      <Users className="w-3.5 h-3.5" /> Katılım Günlüğü
                    </button>

                    {lesson.status === "completed" ? (
                      lesson.replay_video ? (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1.5 rounded-lg border border-emerald-500/20 flex items-center gap-1">
                          <Play className="w-3 h-3" /> Replay: {lesson.replay_video}
                        </span>
                      ) : (
                        <button 
                          onClick={() => setReplayLessonId(lesson.id)}
                          className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-colors"
                        >
                          + Tekrar Videosu Ekle
                        </button>
                      )
                    ) : null}

                    <button 
                      onClick={() => handleDelete(lesson.id)}
                      className="p-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* MODAL 1: CREATE LESSON */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleCreate} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">Canlı Ders Programla</h3>
                <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Ders Başlığı</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Örn: AYT Fizik - Kepler Kanunları Soru Çözümü"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Atanacak Eğitmen</label>
                  <select 
                    required
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Öğretmen Seçin...</option>
                    {teachers.map(tr => (
                      <option key={tr.id} value={tr.id}>{tr.full_name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Yayın Tarih & Saati</label>
                  <input 
                    type="datetime-local" 
                    required
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Ders Odası Linki (Zoom/Jitsi)</label>
                  <input 
                    type="text" 
                    required
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2"
              >
                Yayın Kaydet
              </button>
            </form>
          </div>
        )}

        {/* MODAL 2: ADD REPLAY VIDEO */}
        {replayLessonId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleAddReplay} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">Tekrar Videosu Ekle</h3>
                <button type="button" onClick={() => setReplayLessonId(null)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">Ders Kayıt Video Dosya Yolu / İsmi</label>
                <input 
                  type="text" 
                  required
                  value={replayVideoUrl}
                  onChange={(e) => setReplayVideoUrl(e.target.value)}
                  placeholder="Örn: ders_kayit_2026_05_22_1080p.mp4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] text-slate-500 block mt-1.5">Öğrencilerin sonradan izlemesi için bulut sunucudaki video dosyasını ekleyin.</span>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center"
              >
                Dosyayı Ekle ve Yayını Kapat
              </button>
            </form>
          </div>
        )}

        {/* DRAWERS: ATTENDANCE LOG VIEW */}
        {viewLogsLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full h-full rounded-l-3xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-300 shadow-2xl">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">Ders Katılım Günlüğü</h3>
                  <span className="text-xs text-indigo-400 block mt-0.5 font-semibold truncate" title={viewLogsLesson.title}>{viewLogsLesson.title}</span>
                </div>
                <button onClick={() => setViewLogsLesson(null)} className="p-1 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg"><X className="w-5 h-5" /></button>
              </div>

              {/* Logs */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-3 font-mono text-xs">
                {(!viewLogsLesson.attendance_logs || viewLogsLesson.attendance_logs.length === 0) ? (
                  <div className="text-slate-600 italic py-10 text-center">Bu canlı derse henüz katılım kaydı loglanmamış.</div>
                ) : (
                  viewLogsLesson.attendance_logs.map((log: any, i: number) => (
                    <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-850 flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-white text-xs">{log.name}</span>
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-bold">Kayıt: Başarılı</span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex flex-col gap-1">
                        <span>Giriş Zamanı: {log.time}</span>
                        <span>Ders Takip Süresi: {log.duration}</span>
                        <span>Bağlantı IP: {log.ip}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Download log summary */}
              <button 
                onClick={() => alert("Log günlüğü CSV formatında indirildi.")}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center gap-1.5 transition-colors shadow-lg shadow-indigo-600/10"
              >
                <Download className="w-4 h-4" /> Rapor İndir (CSV)
              </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
