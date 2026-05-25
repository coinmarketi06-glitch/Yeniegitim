"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Video, Calendar, Clock, Plus, Users, Send, Play, Radio, 
  Settings, Loader2, CheckCircle2, AlertCircle, X, ShieldAlert, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface LiveLesson {
  id: string;
  title: string;
  date: string;
  time: string;
  link: string;
  targetClass: string;
  status: "Yaklaşan" | "Canlı" | "Tamamlandı";
  replayUrl?: string;
}

interface StudentAttendance {
  id: string;
  name: string;
  status: "katildi" | "katilmadi" | "izinli";
}

export default function TeacherLiveLessonsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"list" | "studio">("list");
  
  // Live lesson states
  const [lessons, setLessons] = useState<LiveLesson[]>([
    { id: "l-1", title: "Trigonometri Soru Çözüm Kampı", date: "2026-05-21", time: "19:30", link: "https://meet.fetih.edu/trigonometri-cozum", targetClass: "12-A Sayısal", status: "Yaklaşan" },
    { id: "l-2", title: "Limit ve Süreklilik Temelleri", date: "2026-05-22", time: "18:00", link: "https://meet.fetih.edu/limit-süreklilik", targetClass: "12-A Sayısal", status: "Yaklaşan" },
    { id: "l-3", title: "Türev Kuralları Hızlı Tekrar", date: "2026-05-18", time: "15:00", link: "#", targetClass: "12-B Sayısal", status: "Tamamlandı", replayUrl: "https://videos.fetih.edu/replay-turev-hizli-tekrar.mp4" }
  ]);

  // Attendance states
  const [attendance, setAttendance] = useState<StudentAttendance[]>([
    { id: "st-1", name: "Alperen Demir", status: "katildi" },
    { id: "st-2", name: "Derin Yılmaz", status: "katildi" },
    { id: "st-3", name: "Aras Kaya", status: "katildi" },
    { id: "st-4", name: "Melis Şahin", status: "katilmadi" },
    { id: "st-5", name: "Can Yücel", status: "katildi" },
    { id: "st-6", name: "Eylül Eser", status: "izinli" }
  ]);

  // Create form states
  const [formTitle, setFormTitle] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formClass, setFormClass] = useState("12-A Sayısal");
  const [showAddModal, setShowAddModal] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  // Studio simulator states
  const [selectedStudioLesson, setSelectedStudioLesson] = useState<LiveLesson | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [simulatedChat, setSimulatedChat] = useState<{ sender: string; message: string; time: string }[]>([
    { sender: "Sistem", message: "Canlı ders stüdyosuna hoş geldiniz. Sohbet akışı aktiftir.", time: "19:30" }
  ]);
  const [chatInput, setChatInput] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // 1. Öğretmenin atandığı aktif dersleri/müfredatları çekelim
        const { data: coursesData } = await supabase
          .from('courses')
          .select('id, title, grade')
          .eq('teacher_id', user.id);

        if (coursesData && coursesData.length > 0) {
          setCourses(coursesData);
          setSelectedCourseId(coursesData[0].id);
          setFormClass(coursesData[0].title);
        } else {
          // Fallback to classes
          const { data: classesData } = await supabase
            .from('classes')
            .select('name')
            .eq('teacher_id', user.id);

          if (classesData && classesData.length > 0) {
            setFormClass(classesData[0].name);
          }
        }

        // 2. events tablosundan bu öğretmene ait canlı dersleri ('meeting') çekelim
        const { data: eventsData } = await supabase
          .from('events')
          .select('*, courses(title)')
          .eq('type', 'meeting')
          .eq('creator_id', user.id);

        if (eventsData && eventsData.length > 0) {
          const mapped: LiveLesson[] = eventsData.map(ev => {
            const evDate = new Date(ev.event_date);
            const dateStr = evDate.toISOString().split('T')[0];
            const timeStr = `${evDate.getHours().toString().padStart(2, '0')}:${evDate.getMinutes().toString().padStart(2, '0')}`;
            return {
              id: ev.id,
              title: ev.title,
              date: dateStr,
              time: timeStr,
              link: ev.location || '#',
              targetClass: ev.courses?.title || ev.grade || 'Genel Müfredat',
              status: ev.status === 'approved' ? 'Yaklaşan' : 'Tamamlandı'
            };
          });
          setLessons(mapped);
        }
      } catch (err) {
        console.error("Error loading live lessons and courses details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Simulator timer
  useEffect(() => {
    let interval: any;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordDuration(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Simulated live chat feed
  useEffect(() => {
    let interval: any;
    if (activeTab === "studio" && selectedStudioLesson) {
      const studentMessages = [
        "Hocam selamlar, yayın gayet akıcı geliyor.",
        "Trigonometri soru bankasındaki 14. soruyu da çözebilir miyiz?",
        "İyi akşamlar arkadaşlar, ses mükemmel.",
        "Türevde limitli sorular çıkıyor mu bu sene?",
        "Hocam yoklamaya ben de katıldım, ismim görünüyor mu?",
        "Bu dersin tekrar videosu ne zaman yüklenir?"
      ];
      const studentNames = ["Alperen", "Derin", "Aras", "Can Yücel", "Burak", "Eylül"];

      interval = setInterval(() => {
        const randName = studentNames[Math.floor(Math.random() * studentNames.length)];
        const randMsg = studentMessages[Math.floor(Math.random() * studentMessages.length)];
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        setSimulatedChat(prev => [...prev, { sender: randName, message: randMsg, time: timeStr }]);
      }, 8000);
    }
    return () => clearInterval(interval);
  }, [activeTab, selectedStudioLesson]);

  const handleCreateLesson = async () => {
    if (!formTitle || !formDate || !formTime) {
      alert("Lütfen tüm alanları doldurun.");
      return;
    }

    const meetingUrl = `https://meet.fetih.edu/${formTitle.toLowerCase().replace(/ /g, '-')}`;
    const matchedCourse = courses.find(c => c.id === selectedCourseId);
    const targetClassName = matchedCourse ? matchedCourse.title : formClass;

    const newLesson: LiveLesson = {
      id: `l-${Date.now()}`,
      title: formTitle,
      date: formDate,
      time: formTime,
      link: meetingUrl,
      targetClass: targetClassName,
      status: "Yaklaşan"
    };

    // Veritabanına kaydet
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('events')
          .insert({
            creator_id: user.id,
            title: formTitle,
            type: 'meeting',
            event_date: `${formDate}T${formTime}:00`,
            location: meetingUrl,
            course_id: selectedCourseId || null,
            status: 'approved'
          })
          .select()
          .single();

        if (error) {
          console.warn("DB insert event error, falling back to local state:", error);
        } else if (data) {
          newLesson.id = data.id;
        }
      }
    } catch (err) {
      console.warn("Supabase integration error, using client preview fallback:", err);
    }

    setLessons([newLesson, ...lessons]);
    setFormTitle("");
    setFormDate("");
    setFormTime("");
    setShowAddModal(false);
  };

  const handleStartStudio = (lesson: LiveLesson) => {
    setSelectedStudioLesson(lesson);
    setSimulatedChat([
      { sender: "Sistem", message: `"${lesson.title}" canlı ders yayını başladı. Başarılar dileriz!`, time: lesson.time }
    ]);
    setActiveTab("studio");
  };

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    setSimulatedChat(prev => [...prev, { sender: "Ben (Eğitmen)", message: chatInput, time: timeStr }]);
    setChatInput("");
  };

  const handleToggleAttendance = (id: string, nextStatus: "katildi" | "katilmadi" | "izinli") => {
    setAttendance(attendance.map(a => a.id === id ? { ...a, status: nextStatus } : a));
  };

  const formatDuration = (sec: number) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${min.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Canlı ders stüdyosu yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Navigation Tabs between schedule list and active studio */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-2">
          <div className="flex gap-4 text-sm font-bold">
            <button 
              onClick={() => setActiveTab("list")} 
              className={`pb-3 relative transition-colors ${activeTab === "list" ? "text-cyan-400" : "text-slate-400 hover:text-white"}`}
            >
              Canlı Ders Takvimi & Kayıtlar
              {activeTab === "list" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400" />}
            </button>
            {selectedStudioLesson && (
              <button 
                onClick={() => setActiveTab("studio")} 
                className={`pb-3 relative transition-colors ${activeTab === "studio" ? "text-cyan-400" : "text-slate-400 hover:text-white"} flex items-center gap-1.5`}
              >
                <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" /> Canlı Yayın Stüdyosu
                {activeTab === "studio" && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-cyan-400" />}
              </button>
            )}
          </div>

          {activeTab === "list" && (
            <Button 
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)]"
              onClick={() => setShowAddModal(true)}
            >
              <Plus className="w-4 h-4 mr-1.5" /> Canlı Ders Planla
            </Button>
          )}
        </div>

        {/* Tab 1: Live Lesson Schedule Table & Records list */}
        {activeTab === "list" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Upcoming/Active Live Lessons */}
            <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-cyan-400" /> Planlanan Canlı Yayınlar
              </h2>

              <div className="flex flex-col gap-3">
                {lessons.filter(l => l.status !== "Tamamlandı").map((lesson) => (
                  <div key={lesson.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-800 transition-colors">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">{lesson.targetClass}</span>
                      <h3 className="text-sm font-bold text-white truncate">{lesson.title}</h3>
                      <div className="flex items-center gap-4 text-xs text-slate-500 font-semibold mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {lesson.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {lesson.time}</span>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto shrink-0 mt-2 sm:mt-0">
                      <a href={lesson.link} target="_blank" rel="noopener noreferrer" className="flex-1 sm:flex-none">
                        <Button variant="outline" size="sm" className="h-8 text-xs border-slate-800 text-slate-300 w-full">
                          Bağlantıyı Al
                        </Button>
                      </a>
                      <Button 
                        size="sm" 
                        className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-8 text-xs flex-1 sm:flex-none shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                        onClick={() => handleStartStudio(lesson)}
                      >
                        Yayın Stüdyosuna Gir
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Past Lectures and Replays */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Play className="w-4 h-4 text-indigo-400" /> Yayın Kayıtları & Replay
              </h2>

              <div className="flex flex-col gap-3">
                {lessons.filter(l => l.status === "Tamamlandı").map((lesson) => (
                  <div key={lesson.id} className="p-3 bg-slate-950/20 border border-slate-850/50 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-slate-300 truncate">{lesson.title}</span>
                      <span className="text-[10px] text-slate-500">{lesson.date} tarihinde yapıldı</span>
                    </div>
                    
                    {lesson.replayUrl ? (
                      <span className="px-2.5 py-1 rounded bg-indigo-950/30 border border-indigo-900/40 text-indigo-400 font-bold text-[9px] uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-indigo-400" /> Replay Aktif
                      </span>
                    ) : (
                      <Button size="sm" variant="ghost" className="h-7 text-[10px] text-cyan-400">
                        Replay Ekle
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Live Video Broadcast Studio Simulation */}
        {activeTab === "studio" && selectedStudioLesson && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Left and Center: Video output + Control Panel */}
            <div className="lg:col-span-3 flex flex-col gap-6">
              
              {/* Simulated Broadcast Stream Panel */}
              <div className="bg-slate-950 border border-slate-850 rounded-2xl p-4 shadow-2xl relative overflow-hidden aspect-video flex flex-col items-center justify-center text-center">
                {/* Overlay live indicator */}
                <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                  <span className="flex items-center gap-1 bg-red-600 text-white font-bold text-[9px] px-2 py-0.5 rounded-md uppercase tracking-widest animate-pulse">
                    <Radio className="w-3 h-3" /> CANLI
                  </span>
                  {isRecording && (
                    <span className="flex items-center gap-1 bg-slate-900 text-red-500 font-bold text-[9px] px-2 py-0.5 rounded-md uppercase border border-red-500/20">
                      REC {formatDuration(recordDuration)}
                    </span>
                  )}
                </div>

                <div className="absolute top-4 right-4 flex gap-1.5 z-10">
                  <span className="bg-slate-900/70 backdrop-blur text-slate-350 text-[10px] font-bold px-2.5 py-1 rounded-md border border-slate-800">
                    Sınıf: {selectedStudioLesson.targetClass}
                  </span>
                </div>

                {/* Animated neon soundwave representation of stream */}
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center animate-pulse">
                    <Video className="w-8 h-8 text-cyan-400" />
                  </div>
                  
                  <div className="flex items-end gap-1.5 h-10 mt-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((val, i) => (
                      <div 
                        key={i} 
                        className="w-1 bg-cyan-400/80 rounded-full animate-bounce" 
                        style={{ 
                          height: `${val * 4}px`, 
                          animationDelay: `${i * 100}ms`,
                          animationDuration: '800ms'
                        }} 
                      />
                    ))}
                  </div>
                  <p className="text-sm font-bold text-slate-300">Yayın Sinyali Aktif - FetihMeet Canlı Ders</p>
                  <p className="text-xs text-slate-500 max-w-xs">{selectedStudioLesson.title}</p>
                </div>

                {/* Bottom Control Controls */}
                <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center gap-4 z-10">
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => setIsRecording(!isRecording)} 
                      className={`h-8 text-xs font-bold ${
                        isRecording 
                          ? "bg-red-600 hover:bg-red-700 text-white" 
                          : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                      }`}
                    >
                      {isRecording ? "Kaydı Durdur" : "Kaydı Başlat"}
                    </Button>
                  </div>
                  <Button 
                    className="h-8 text-xs bg-slate-900 hover:bg-red-950/20 hover:text-red-400 text-slate-400 border border-slate-800 font-bold"
                    onClick={() => {
                      if (confirm("Canlı ders yayınını sonlandırmak istiyor musunuz?")) {
                        // Mark as completed
                        setLessons(lessons.map(l => l.id === selectedStudioLesson.id ? { ...l, status: "Tamamlandı" } : l));
                        setSelectedStudioLesson(null);
                        setActiveTab("list");
                      }
                    }}
                  >
                    Yayını Sonlandır
                  </Button>
                </div>
              </div>

              {/* Attendance Checkbox List (Yoklama Sistemi) */}
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Users className="w-4 h-4 text-cyan-400" /> Canlı Ders Yoklama Sistemi
                  </h3>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Kadro: {attendance.length} Öğrenci</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {attendance.map((student) => (
                    <div key={student.id} className="p-3 bg-slate-950/30 border border-slate-850/50 rounded-xl flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold text-slate-300 truncate">{student.name}</span>
                      
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "katildi")}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold transition-all ${
                            student.status === "katildi" ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/60" : "bg-slate-900 text-slate-500 border border-slate-800"
                          }`}
                          title="Derse Katıldı"
                        >
                          K
                        </button>
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "katilmadi")}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold transition-all ${
                            student.status === "katilmadi" ? "bg-red-950/40 text-red-400 border border-red-900/60" : "bg-slate-900 text-slate-500 border border-slate-800"
                          }`}
                          title="Katılmadı / Yok"
                        >
                          Y
                        </button>
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "izinli")}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold transition-all ${
                            student.status === "izinli" ? "bg-amber-950/40 text-amber-400 border border-amber-900/60" : "bg-slate-900 text-slate-500 border border-slate-800"
                          }`}
                          title="İzinli / Raporlu"
                        >
                          İ
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right: Simulated Classroom Live Chat */}
            <div className="lg:col-span-1 bg-slate-900/40 border border-slate-850 rounded-2xl shadow-xl flex flex-col h-[550px] lg:h-auto overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-850 bg-slate-950/30 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Sınıf Sohbeti (Canlı)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Chat Messages Feed container */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 scrollbar-thin">
                {simulatedChat.map((chat, i) => (
                  <div key={i} className="flex flex-col gap-1 text-[11px]">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className={`font-bold ${
                        chat.sender === "Ben (Eğitmen)" ? "text-cyan-400" :
                        chat.sender === "Sistem" ? "text-indigo-400" : "text-slate-400"
                      }`}>{chat.sender}</span>
                      <span className="text-slate-600">{chat.time}</span>
                    </div>
                    <p className={`p-2 rounded-lg leading-relaxed ${
                      chat.sender === "Ben (Eğitmen)" ? "bg-cyan-950/20 text-cyan-300 border border-cyan-900/30" :
                      chat.sender === "Sistem" ? "bg-indigo-950/20 text-indigo-300 border border-indigo-900/30" :
                      "bg-slate-950/40 text-slate-300 border border-slate-850/40"
                    }`}>{chat.message}</p>
                  </div>
                ))}
              </div>

              {/* Message Input form footer */}
              <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-850 bg-slate-950/30 flex gap-2">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Mesajınızı yazın..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 flex-1"
                />
                <button type="submit" className="w-8 h-8 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white flex items-center justify-center shrink-0 transition-colors">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

          </div>
        )}

      </div>

      {/* Add/Schedule Live Lesson Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-350">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-850 bg-slate-950/40">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Video className="w-4 h-4 text-cyan-400" /> Canlı Ders Planla
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Ders Başlığı</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Örn: Logaritma Soru Çözümü"
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Tarih</label>
                  <input 
                    type="date" 
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Başlangıç Saati</label>
                  <input 
                    type="time" 
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Hedef Müfredat / Ders</label>
                {courses.length > 0 ? (
                  <select 
                    value={selectedCourseId}
                    onChange={(e) => {
                      setSelectedCourseId(e.target.value);
                      const matched = courses.find(c => c.id === e.target.value);
                      if (matched) setFormClass(matched.title);
                    }}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.title} ({c.grade})</option>
                    ))}
                  </select>
                ) : (
                  <select 
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="12-A Sayısal">12-A Sayısal</option>
                    <option value="12-B Sayısal">12-B Sayısal</option>
                    <option value="11-A TM">11-A TM</option>
                  </select>
                )}
              </div>

              <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl flex items-start gap-3 mt-1 text-slate-500">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <p className="text-[10px] leading-relaxed">
                  FetihMeet altyapısı kullanılarak otomatik şifreli, yüksek çözünürlüklü ve yoklama sistemli canlı ders yayın bağlantısı oluşturulacaktır.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-850 bg-slate-950/40 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" className="text-slate-400" onClick={() => setShowAddModal(false)}>İptal</Button>
              <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleCreateLesson}>
                Oluştur ve Planla
              </Button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
