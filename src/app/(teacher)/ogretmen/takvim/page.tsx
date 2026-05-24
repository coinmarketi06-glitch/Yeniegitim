"use client";

import { useState, useEffect } from "react";
import { CalendarDays, Clock, Check, X, AlertTriangle, Video, User, CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";

export default function TeacherCalendarPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [personalEvents, setPersonalEvents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // Event creation form states
  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState("meeting"); // meeting, exam, deadline, other
  const [eventDateStr, setEventDateStr] = useState("");
  const [eventClass, setEventClass] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventStudentName, setEventStudentName] = useState("");
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents() {
    setLoading(true);
    setErrorMsg("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg("Lütfen önce giriş yapın.");
      setLoading(false);
      return;
    }

    // 1. Fetch Teacher Classes
    const { data: classesData } = await supabase
      .from('classes')
      .select('*')
      .eq('teacher_id', user.id);
    
    let classIds: string[] = [];
    if (classesData) {
      setClasses(classesData);
      classIds = classesData.map(c => c.id);
    }

    // 2. Fetch events scoped to this teacher (created by teacher, taught classes, or unassigned meetings)
    let orFilter = `creator_id.eq.${user.id}`;
    if (classIds.length > 0) {
      orFilter += `,class_id.in.(${classIds.join(',')})`;
    }
    orFilter += `,and(type.eq.meeting,class_id.is.null)`;

    let { data: eventsData, error } = await supabase
      .from('events')
      .select('*, classes(name)')
      .or(orFilter)
      .order('event_date', { ascending: true });

    if (error) {
      console.warn("Error fetching events with classes join, retrying with fallback...", error);
      const fallbackResult = await supabase
        .from('events')
        .select('*')
        .or(orFilter)
        .order('event_date', { ascending: true });

      if (fallbackResult.error) {
        console.error("Fallback error fetching events:", fallbackResult.error);
        setErrorMsg("Etkinlikler yüklenirken bir hata oluştu: " + fallbackResult.error.message);
        setLoading(false);
        return;
      } else {
        // Map classes in memory
        eventsData = (fallbackResult.data || []).map(event => {
          const matchedClass = (classesData || []).find(c => c.id === event.class_id);
          return {
            ...event,
            classes: matchedClass ? { name: matchedClass.name } : null
          };
        });
      }
    }

    if (eventsData) {
      // Filter student requests (meetings not created by this teacher, or generally type='meeting')
      const reqs = eventsData.filter(e => e.type === 'meeting' && e.creator_id !== user.id);
      
      const formattedReqs = reqs.map(item => ({
        id: item.id,
        studentName: item.student_name || "Öğrenci",
        grade: item.grade || "Genel Sınıf",
        subject: item.title || "Görüşme",
        requestedSlot: new Date(item.event_date).toLocaleString('tr-TR', { 
          weekday: 'long', 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        status: item.status || "pending"
      }));
      setRequests(formattedReqs);

      // Filter teacher's personal events (created by the teacher)
      const personal = eventsData.filter(e => e.creator_id === user.id);
      setPersonalEvents(personal);
    }
    setLoading(false);
  }

  const handleRequest = async (id: any, action: "approved" | "rejected") => {
    // Optimistic UI update
    setRequests(reqs => reqs.map(req => req.id === id ? { ...req, status: action } : req));

    // Update in database if it is a UUID (string)
    if (typeof id === 'string') {
      const { error } = await supabase
        .from('events')
        .update({ status: action })
        .eq('id', id);

      if (error) {
        console.error("Error updating event status:", error);
        setSuccessMsg("");
        let msg = "Randevu durumu güncellenirken hata oluştu: " + error.message;
        if (error.code === 'PGRST204' || error.message.includes('column')) {
          msg += ". Not: Supabase SQL Panelinde 'events_rls_fix.sql' scriptini çalıştırarak tablo şemanızı güncelleyebilirsiniz.";
        }
        setErrorMsg(msg);
        fetchEvents(); // rollback
      } else {
        setSuccessMsg(`Talep başarıyla ${action === 'approved' ? 'onaylandı' : 'reddedildi'}.`);
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle || !eventDateStr) return;

    setIsCreatingEvent(true);
    setSuccessMsg("");
    setErrorMsg("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorMsg("Lütfen önce giriş yapın.");
      setIsCreatingEvent(false);
      return;
    }

    const selectedClassObj = classes.find(c => c.id === eventClass);

    let { error } = await supabase
      .from('events')
      .insert({
        creator_id: user.id,
        class_id: eventClass || null,
        title: eventTitle,
        type: eventType,
        event_date: new Date(eventDateStr).toISOString(),
        location: eventLocation || null,
        student_name: eventStudentName || null,
        grade: selectedClassObj ? selectedClassObj.name : null,
        status: 'approved'
      });

    // Fallback if the database events table is missing columns (schema mismatch)
    if (error && (error.code === 'PGRST204' || error.message.includes('column'))) {
      console.warn("Retrying event insertion without extra schema columns...");
      const retryResult = await supabase
        .from('events')
        .insert({
          creator_id: user.id,
          class_id: eventClass || null,
          title: eventTitle,
          type: eventType,
          event_date: new Date(eventDateStr).toISOString(),
          location: eventLocation || null
        });
      error = retryResult.error;
    }

    if (error) {
      console.error("Error creating event:", error);
      setErrorMsg("Etkinlik eklenirken hata oluştu: " + error.message + ". Not: Supabase SQL Panelinde 'events_rls_fix.sql' scriptini çalıştırarak veritabanınızı güncelleyebilirsiniz.");
    } else {
      setSuccessMsg("Yeni etkinlik takvime başarıyla eklendi!");
      setEventTitle("");
      setEventType("meeting");
      setEventDateStr("");
      setEventClass("");
      setEventLocation("");
      setEventStudentName("");
      
      // Refresh events
      await fetchEvents();
      setTimeout(() => setSuccessMsg(""), 4000);
    }
    setIsCreatingEvent(false);
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Bu etkinliği silmek istediğinizden emin misiniz?")) return;

    setErrorMsg("");
    setSuccessMsg("");

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (error) {
      console.error("Error deleting event:", error);
      setErrorMsg("Etkinlik silinirken hata oluştu: " + error.message);
    } else {
      setSuccessMsg("Etkinlik takvimden silindi.");
      await fetchEvents();
      setTimeout(() => setSuccessMsg(""), 4000);
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] p-8 lg:p-10">
      
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <CalendarDays className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">Takvim & Randevular</h1>
            <p className="text-slate-400 text-sm">Görüşme taleplerinizi onaylayın ve haftalık planınızı oluşturun.</p>
          </div>
        </div>

        {/* Global Notifications */}
        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3.5 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3.5 rounded-xl text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Incoming Requests & Calendar */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Gelen Talepler */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-300 uppercase tracking-widest">Gelen Görüşme Talepleri</h3>
              
              {loading ? (
                <div className="text-center p-12 bg-slate-900/30 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
                  <p className="text-slate-400">Talepler veritabanından yükleniyor...</p>
                </div>
              ) : (
                <>
                  {requests.map((req) => (
                    <div key={req.id} className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl p-6 transition-all hover:border-slate-800">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-white/5 shrink-0">
                            <User className="w-6 h-6 text-slate-400" />
                          </div>
                          <div>
                            <h4 className="text-lg font-bold text-white">{req.studentName}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-1 rounded-md">{req.grade}</span>
                              <span className="text-xs font-bold text-cyan-400">{req.subject}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 bg-slate-950 px-4 py-2 rounded-xl border border-white/5">
                          <Clock className="w-5 h-5 text-amber-400" />
                          <span className="font-bold text-slate-200">{req.requestedSlot}</span>
                        </div>

                        {req.status === "pending" ? (
                          <div className="flex items-center gap-2 w-full md:w-auto">
                            <Button 
                              onClick={() => handleRequest(req.id, "approved")}
                              className="flex-1 md:flex-none bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.4)] border-0"
                            >
                              <Check className="w-5 h-5" />
                            </Button>
                            <Button 
                              onClick={() => handleRequest(req.id, "rejected")}
                              className="flex-1 md:flex-none bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 rounded-xl"
                            >
                              <X className="w-5 h-5" />
                            </Button>
                          </div>
                        ) : req.status === "approved" ? (
                          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl font-bold">
                            <CheckCircle2 className="w-5 h-5" /> Onaylandı
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 text-slate-500 rounded-xl font-bold">
                            <X className="w-5 h-5" /> Reddedildi
                          </div>
                        )}

                      </div>
                    </div>
                  ))}

                  {requests.length === 0 && (
                    <div className="text-center p-12 bg-slate-900/30 rounded-3xl border border-white/5 border-dashed">
                      <AlertTriangle className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400">Bekleyen yeni bir görüşme talebiniz bulunmuyor.</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Takvim Programı Listesi */}
            <div className="space-y-4 pt-4 border-t border-slate-900">
              <h3 className="text-lg font-bold text-slate-300 uppercase tracking-widest">Takvim Programım</h3>
              
              {loading ? (
                <div className="text-center p-12 bg-slate-900/30 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center">
                  <Loader2 className="w-10 h-10 text-cyan-500 animate-spin mb-4" />
                  <p className="text-slate-400">Planlar yükleniyor...</p>
                </div>
              ) : (
                <>
                  {personalEvents.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {personalEvents.map((evt) => (
                        <div key={evt.id} className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 relative overflow-hidden group hover:border-slate-700 transition-all">
                          <div className={`absolute top-0 left-0 w-1 h-full ${
                            evt.type === 'exam' ? 'bg-red-500' :
                            evt.type === 'deadline' ? 'bg-emerald-500' :
                            evt.type === 'meeting' ? 'bg-indigo-500' :
                            'bg-amber-500'
                          }`} />
                          
                          <div className="flex justify-between items-start gap-4 pl-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                  evt.type === 'exam' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                  evt.type === 'deadline' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                  evt.type === 'meeting' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                  'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}>
                                  {evt.type === 'exam' ? 'Sınav' :
                                   evt.type === 'deadline' ? 'Ödev Teslim' :
                                   evt.type === 'meeting' ? 'Görüşme' : 'Diğer'}
                                </span>
                                {evt.classes?.name && (
                                  <span className="text-xs font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded">
                                    {evt.classes.name}
                                  </span>
                                )}
                              </div>
                              
                              <h4 className="text-base font-bold text-slate-100 truncate" title={evt.title}>{evt.title}</h4>
                              
                              <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-slate-500" />
                                {new Date(evt.event_date).toLocaleString('tr-TR')}
                              </p>

                              {evt.location && (
                                <p className="text-xs text-slate-500 mt-1.5 bg-slate-950/40 p-2 rounded border border-slate-900/60 max-w-[200px] truncate" title={evt.location}>
                                  Not: {evt.location}
                                </p>
                              )}
                              
                              {evt.student_name && (
                                <p className="text-xs text-cyan-400 mt-1 font-semibold">
                                  Kişi: {evt.student_name}
                                </p>
                              )}
                            </div>

                            <Button 
                              onClick={() => handleDeleteEvent(evt.id)}
                              variant="ghost"
                              className="p-2 hover:bg-rose-500/10 hover:text-rose-400 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center p-8 bg-slate-900/20 rounded-2xl border border-slate-800/50 border-dashed text-slate-500 text-sm">
                      Henüz takviminize manuel bir plan veya etkinlik eklemediniz.
                    </div>
                  )}
                </>
              )}
            </div>

          </div>

          {/* New Event Form Sidepanel */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Etkinlik Ekleme Formu */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                Yeni Etkinlik Ekle
              </h3>
              
              <form onSubmit={handleCreateEvent} className="flex flex-col gap-4">
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Etkinlik Türü</label>
                  <select 
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option value="meeting">Görüşme / Randevu</option>
                    <option value="exam">Sınav / Yazılı</option>
                    <option value="deadline">Son Teslim Tarihi</option>
                    <option value="other">Diğer Etkinlik</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Etkinlik Başlığı</label>
                  <input 
                    type="text"
                    required
                    placeholder="Örn: 9-A Veli Toplantısı"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tarih & Saat</label>
                  <input 
                    type="datetime-local"
                    required
                    value={eventDateStr}
                    onChange={(e) => setEventDateStr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors [color-scheme:dark]"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">İlişkili Sınıf (İsteğe Bağlı)</label>
                  <select 
                    value={eventClass}
                    onChange={(e) => setEventClass(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    <option value="">Sınıf Seçilmedi</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.subject})</option>
                    ))}
                  </select>
                </div>

                {eventType === 'meeting' && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Öğrenci Adı (İsteğe Bağlı)</label>
                    <input 
                      type="text"
                      placeholder="Örn: Ahmet Yılmaz"
                      value={eventStudentName}
                      onChange={(e) => setEventStudentName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Not / Lokasyon</label>
                  <textarea 
                    rows={2}
                    placeholder="Örn: Zoom yayını veya Açıklama"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  />
                </div>

                <Button 
                  type="submit"
                  disabled={isCreatingEvent || !eventTitle || !eventDateStr}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold border-0 mt-2 shadow-[0_0_15px_rgba(16,185,129,0.25)] flex items-center justify-center gap-2 font-semibold"
                >
                  {isCreatingEvent ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Takvime Ekle
                </Button>

              </form>
            </div>

            {/* Quick Link/Info card */}
            <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-2xl p-6 text-center shadow-lg relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl" />
              <Video className="w-10 h-10 text-indigo-400 mx-auto mb-4" />
              <h4 className="font-bold text-white mb-2">Stüdyoya Git</h4>
              <p className="text-sm text-slate-400 mb-6">
                Onaylanmış görüşmeleriniz geldiğinde doğrudan yayın stüdyosuna geçiş yapın.
              </p>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.4)] border-0 font-semibold">
                Canlı Yayını Başlat
              </Button>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
