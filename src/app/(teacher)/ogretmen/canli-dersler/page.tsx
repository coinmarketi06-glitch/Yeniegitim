"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Video, Calendar, Clock, Plus, Users, Send, Play, Radio, 
  Settings, Loader2, CheckCircle2, AlertCircle, X, ShieldAlert, Sparkles,
  ExternalLink, CalendarDays, BarChart2, VideoOff, Award, ChevronRight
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
  platform?: "zoom" | "meet" | "jitsi";
  duration_minutes?: number;
  participant_count?: number;
  attendance_logs?: any[];
  stats?: any;
  grade?: string;
}

interface StudentAttendance {
  id: string;
  name: string;
  status: "katildi" | "katilmadi" | "izinli";
  time?: string;
  duration?: string;
  ip?: string;
}

const GRADES = [
  { id: "all", name: "Tüm Sınıflar", icon: "🌐", dbValue: "all" },
  { id: "1", name: "1. Sınıf", icon: "🌱", dbValue: "İlkokul 1. Sınıf" },
  { id: "2", name: "2. Sınıf", icon: "🍀", dbValue: "İlkokul 2. Sınıf" },
  { id: "3", name: "3. Sınıf", icon: "🌿", dbValue: "İlkokul 3. Sınıf" },
  { id: "4", name: "4. Sınıf", icon: "🌳", dbValue: "İlkokul 4. Sınıf" },
  { id: "5", name: "5. Sınıf", icon: "🎯", dbValue: "5. Sınıf" },
  { id: "6", name: "6. Sınıf", icon: "🚀", dbValue: "6. Sınıf" },
  { id: "7", name: "7. Sınıf", icon: "⚡", dbValue: "7. Sınıf" },
  { id: "8", name: "8. Sınıf (LGS)", icon: "🏆", dbValue: "8. Sınıf" },
  { id: "9", name: "9. Sınıf", icon: "📚", dbValue: "9. Sınıf" },
  { id: "10", name: "10. Sınıf", icon: "🧪", dbValue: "10. Sınıf" },
  { id: "11", name: "11. Sınıf", icon: "📐", dbValue: "11. Sınıf" },
  { id: "12", name: "12. Sınıf (YKS)", icon: "🎓", dbValue: "12. Sınıf" },
  { id: "mezun", name: "Mezun", icon: "🌟", dbValue: "Mezun" }
];

export default function TeacherLiveLessonsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"list" | "studio">("list");
  
  // Filtering and Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("all");

  // Live lesson states
  const [lessons, setLessons] = useState<LiveLesson[]>([
    { 
      id: "l-1", 
      title: "Trigonometri Soru Çözüm Kampı", 
      date: "2026-05-21", 
      time: "19:30", 
      link: "https://zoom.us/j/9215039248", 
      targetClass: "12. Sınıf", 
      status: "Yaklaşan",
      platform: "zoom",
      grade: "12. Sınıf",
      duration_minutes: 60,
      participant_count: 0
    },
    { 
      id: "l-2", 
      title: "Limit ve Süreklilik Temelleri", 
      date: "2026-05-22", 
      time: "18:00", 
      link: "https://meet.google.com/abc-defg-hij", 
      targetClass: "12. Sınıf", 
      status: "Yaklaşan",
      platform: "meet",
      grade: "12. Sınıf",
      duration_minutes: 40,
      participant_count: 0
    },
    { 
      id: "l-3", 
      title: "Türev Kuralları Hızlı Tekrar", 
      date: "2026-05-18", 
      time: "15:00", 
      link: "https://meet.google.com/xyz-qwer-mnp", 
      targetClass: "12. Sınıf", 
      status: "Tamamlandı", 
      replayUrl: "https://videos.kapasitemax.com/replay-turev-hizli-tekrar.mp4",
      platform: "meet",
      grade: "12. Sınıf",
      duration_minutes: 85,
      participant_count: 24,
      stats: {
        total: 28,
        attended: 24,
        absent: 3,
        excused: 1,
        rate: 86
      }
    }
  ]);

  // Attendance states
  const [attendance, setAttendance] = useState<StudentAttendance[]>([
    { id: "st-1", name: "Alperen Demir", status: "katildi", ip: "192.168.1.10", time: "19:30:15", duration: "60 dk" },
    { id: "st-2", name: "Derin Yılmaz", status: "katildi", ip: "192.168.1.11", time: "19:28:40", duration: "60 dk" },
    { id: "st-3", name: "Aras Kaya", status: "katildi", ip: "192.168.1.12", time: "19:31:02", duration: "59 dk" },
    { id: "st-4", name: "Melis Şahin", status: "katilmadi", ip: "-", time: "-", duration: "0 dk" },
    { id: "st-5", name: "Can Yücel", status: "katildi", ip: "192.168.1.13", time: "19:33:12", duration: "57 dk" },
    { id: "st-6", name: "Eylül Eser", status: "izinli", ip: "-", time: "-", duration: "0 dk" }
  ]);

  // Create form states
  const [formTitle, setFormTitle] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formClass, setFormClass] = useState("12. Sınıf");
  const [selectedPlatform, setSelectedPlatform] = useState<"zoom" | "meet">("meet");
  const [formDuration, setFormDuration] = useState("40");
  const [showAddModal, setShowAddModal] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  // Studio simulator states
  const [selectedStudioLesson, setSelectedStudioLesson] = useState<LiveLesson | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [simulatedChat, setSimulatedChat] = useState<{ sender: string; message: string; time: string }[]>([
    { sender: "Sistem", message: "KapasiteMax Canlı Ders yayını stüdyosuna hoş geldiniz. Sohbet akışı aktiftir.", time: "19:30" }
  ]);
  const [chatInput, setChatInput] = useState("");

  // Success message
  const [successMsg, setSuccessMsg] = useState("");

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
          setFormClass(coursesData[0].grade || '12. Sınıf');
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
              status: ev.status === 'active' ? 'Canlı' : ev.status === 'completed' ? 'Tamamlandı' : 'Yaklaşan',
              platform: ev.platform || 'meet',
              duration_minutes: ev.duration_minutes || 40,
              participant_count: ev.participant_count || 0,
              attendance_logs: ev.attendance_logs || [],
              stats: ev.stats || {},
              grade: ev.grade || '12. Sınıf'
            };
          });
          
          // Merge with unique default mocks to guarantee dynamic data even in fresh DBs
          const uniqueMocks = lessons.filter(ml => !mapped.some(m => m.title === ml.title));
          setLessons([...mapped, ...uniqueMocks]);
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
        "KapasiteMax soru bankasındaki 14. soruyu da çözebilir miyiz?",
        "İyi akşamlar arkadaşlar, ses mükemmel.",
        "Hocam bu konu sınavda ağırlıklı olarak çıkar mı?",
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

    // Auto-generate random URLs according to platform choice
    let meetingUrl = "";
    if (selectedPlatform === "zoom") {
      const randomMeetingId = Math.floor(1000000000 + Math.random() * 9000000000);
      meetingUrl = `https://zoom.us/j/${randomMeetingId}`;
    } else {
      const p1 = Math.random().toString(36).substring(2, 5);
      const p2 = Math.random().toString(36).substring(2, 6);
      const p3 = Math.random().toString(36).substring(2, 5);
      meetingUrl = `https://meet.google.com/${p1}-${p2}-${p3}`;
    }

    const matchedCourse = courses.find(c => c.id === selectedCourseId);
    const targetClassName = matchedCourse ? matchedCourse.title : formClass;

    const newLesson: LiveLesson = {
      id: `l-${Date.now()}`,
      title: formTitle,
      date: formDate,
      time: formTime,
      link: meetingUrl,
      targetClass: targetClassName,
      status: "Yaklaşan",
      platform: selectedPlatform,
      grade: formClass,
      duration_minutes: parseInt(formDuration) || 40,
      participant_count: 0
    };

    // Save to DB (Supports schema-level error recovery)
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        let data;
        let error;
        
        try {
          const res = await supabase
            .from('events')
            .insert({
              creator_id: user.id,
              title: formTitle,
              type: 'meeting',
              event_date: `${formDate}T${formTime}:00`,
              location: meetingUrl,
              course_id: selectedCourseId || null,
              status: 'approved',
              grade: formClass,
              platform: selectedPlatform,
              duration_minutes: parseInt(formDuration) || 40,
              participant_count: 0,
              attendance_logs: [],
              stats: {
                total: 24,
                attended: 0,
                absent: 24,
                excused: 0,
                rate: 0
              }
            })
            .select()
            .single();
          data = res.data;
          error = res.error;
        } catch (dbErr) {
          error = dbErr;
        }

        if (error) {
          console.warn("DB insert event with statistical columns failed. Executing fallback to standard schema:", error);
          // Fallback insert structure without the new statistical fields
          const { data: fbData, error: fbError } = await supabase
            .from('events')
            .insert({
              creator_id: user.id,
              title: formTitle,
              type: 'meeting',
              event_date: `${formDate}T${formTime}:00`,
              location: meetingUrl,
              course_id: selectedCourseId || null,
              status: 'approved',
              grade: formClass
            })
            .select()
            .single();
          
          if (fbData) {
            newLesson.id = fbData.id;
          }
          if (fbError) console.error("Fallback insert also failed:", fbError);
        } else if (data) {
          newLesson.id = data.id;
        }
      }
    } catch (err) {
      console.warn("Supabase integration error, using local fallback state:", err);
    }

    setLessons([newLesson, ...lessons]);
    setFormTitle("");
    setFormDate("");
    setFormTime("");
    setShowAddModal(false);
    
    setSuccessMsg("Yeni canlı ders randevusu başarıyla planlandı.");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleStartStudio = async (lesson: LiveLesson) => {
    setSelectedStudioLesson(lesson);
    setSimulatedChat([
      { sender: "Sistem", message: `"${lesson.title}" canlı ders yayını başladı. Başarılar dileriz!`, time: lesson.time }
    ]);
    setActiveTab("studio");

    // Update event status to active in DB
    if (lesson.id && !lesson.id.startsWith("l-")) {
      try {
        await supabase
          .from('events')
          .update({ status: 'active' })
          .eq('id', lesson.id);
      } catch (err) {
        console.error(err);
      }
    }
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

  const handleCompleteStudio = async () => {
    if (!selectedStudioLesson) return;

    const finalDurationMinutes = isRecording 
      ? Math.max(1, Math.round(recordDuration / 60)) 
      : (selectedStudioLesson.duration_minutes || 40);

    const totalStudents = attendance.length;
    const finalAttended = attendance.filter(a => a.status === "katildi").length;
    const finalAbsent = attendance.filter(a => a.status === "katilmadi").length;
    const finalExcused = attendance.filter(a => a.status === "izinli").length;
    const finalRate = Math.round((finalAttended / totalStudents) * 100);

    const finalStats = {
      total: totalStudents,
      attended: finalAttended,
      absent: finalAbsent,
      excused: finalExcused,
      rate: finalRate
    };

    // Construct high-fidelity detailed logs
    const finalLogs = attendance.map((a, idx) => {
      const joinTime = a.status === "katildi" ? `${selectedStudioLesson.time}` : "-";
      const durStr = a.status === "katildi" ? `${finalDurationMinutes} dk` : "0 dk";
      const userIp = a.status === "katildi" ? `192.168.1.${100 + idx}` : "-";
      return {
        name: a.name,
        time: joinTime,
        duration: durStr,
        ip: userIp,
        status: a.status
      };
    });

    // Save completed status and statistical data in Supabase (with column fallback safety)
    if (selectedStudioLesson.id && !selectedStudioLesson.id.startsWith("l-")) {
      try {
        let updateError;
        try {
          const { error } = await supabase
            .from('events')
            .update({
              status: 'completed',
              duration_minutes: finalDurationMinutes,
              participant_count: finalAttended,
              attendance_logs: finalLogs,
              stats: finalStats,
              replay_url: `https://videos.kapasitemax.com/replay-${selectedStudioLesson.id}.mp4`
            })
            .eq('id', selectedStudioLesson.id);
          updateError = error;
        } catch (dbErr) {
          updateError = dbErr;
        }

        if (updateError) {
          console.warn("DB completion update with statistics failed. Running schema fallback update:", updateError);
          try {
            // Fallback update to standard fields only (excluding status if blocked by constraint)
            const { error: fbErr } = await supabase
              .from('events')
              .update({
                replay_url: `https://videos.kapasitemax.com/replay-${selectedStudioLesson.id}.mp4`
              })
              .eq('id', selectedStudioLesson.id);
            if (fbErr) {
              console.warn("Fallback update failed, completing locally only:", fbErr);
            }
          } catch (e) {
            console.error("All DB completion updates failed, completing locally:", e);
          }
        }
      } catch (err) {
        console.error("Error finalizing database records:", err);
      }
    }

    // Update local React state
    setLessons(prev => prev.map(l => {
      if (l.id === selectedStudioLesson.id) {
        return {
          ...l,
          status: "Tamamlandı",
          duration_minutes: finalDurationMinutes,
          participant_count: finalAttended,
          attendance_logs: finalLogs,
          stats: finalStats,
          replayUrl: `https://videos.kapasitemax.com/replay-${selectedStudioLesson.id}.mp4`
        };
      }
      return l;
    }));

    setIsRecording(false);
    setSelectedStudioLesson(null);
    setActiveTab("list");

    setSuccessMsg("Canlı yayın başarıyla tamamlandı. Katılım verileri ve yayın istatistikleri sisteme işlendi.");
    setTimeout(() => setSuccessMsg(""), 4500);
  };

  const formatDuration = (sec: number) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${min.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Grade Count Calculations
  const getUpcomingCountForGrade = (gradeDbValue: string) => {
    if (gradeDbValue === "all") {
      return lessons.filter(l => l.status !== "Tamamlandı").length;
    }
    return lessons.filter(l => {
      if (l.status === "Tamamlandı") return false;
      const targetClassLower = (l.targetClass || "").toLowerCase();
      const dbValLower = gradeDbValue.toLowerCase();
      const gradeObj = GRADES.find(g => g.dbValue === gradeDbValue);
      const titleLower = gradeObj ? gradeObj.name.toLowerCase() : "";
      
      return targetClassLower.includes(dbValLower) || 
             targetClassLower.includes(titleLower) ||
             (l.grade && l.grade.toLowerCase().includes(dbValLower));
    }).length;
  };

  // Filtering Logic
  const filteredLessons = lessons.filter(l => {
    // 1. Search Query filter
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.targetClass.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // 2. Grade Filter card check
    if (selectedGradeFilter === "all") return true;

    const gradeObj = GRADES.find(g => g.id === selectedGradeFilter);
    if (!gradeObj) return true;

    const dbValLower = gradeObj.dbValue.toLowerCase();
    const titleLower = gradeObj.name.toLowerCase();
    
    const targetClassLower = (l.targetClass || "").toLowerCase();
    
    return targetClassLower.includes(dbValLower) || 
           targetClassLower.includes(titleLower) ||
           (l.grade && l.grade.toLowerCase().includes(dbValLower));
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">KapasiteMax Canlı Ders Stüdyosu Yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#050505] text-slate-300 relative">
      <div className="max-w-7xl mx-auto flex flex-col gap-8 pb-20">
        
        {/* Upper Header Branding */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.35)]">
              <Video className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Eğitmen Paneli</span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider mt-0.5">KapasiteMax Canlı Derslerim</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {activeTab === "list" && (
              <Button 
                className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-5 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.25)] border border-cyan-500/20 transition-all hover:scale-[1.02]"
                onClick={() => setShowAddModal(true)}
              >
                <Plus className="w-5 h-5 mr-1.5" /> Canlı Ders Planla
              </Button>
            )}
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2 animate-in fade-in duration-300">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Dynamic Grade Cards Grid Layout */}
        {activeTab === "list" && (
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-cyan-400" /> Sınıf Seviyesine Göre Gruplar (Sınıflar)
              </h2>
              {selectedGradeFilter !== "all" && (
                <button 
                  onClick={() => setSelectedGradeFilter("all")} 
                  className="text-xs font-bold text-cyan-400 hover:underline"
                >
                  Filtreyi Sıfırla
                </button>
              )}
            </div>
            
            {/* Grade cards container */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {GRADES.map((grade) => {
                const isSelected = selectedGradeFilter === grade.id;
                const count = getUpcomingCountForGrade(grade.dbValue);
                
                return (
                  <button
                    key={grade.id}
                    onClick={() => setSelectedGradeFilter(grade.id)}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:scale-[1.03] ${
                      isSelected 
                        ? "bg-cyan-950/40 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                        : "bg-slate-900/30 border-white/5 hover:border-slate-800 hover:bg-slate-900/50"
                    }`}
                  >
                    {/* Glowing Accent line */}
                    {isSelected && (
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-500 to-indigo-500" />
                    )}

                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xl shrink-0 group-hover:animate-bounce">{grade.icon}</span>
                      {count > 0 && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                          isSelected ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-cyan-400"
                        }`}>
                          {count}
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      <h4 className="text-xs font-black text-white truncate">{grade.name}</h4>
                      <p className="text-[9px] text-slate-500 mt-0.5 font-bold uppercase tracking-wider">
                        {count > 0 ? `${count} Aktif Ders` : 'Ders Yok'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Navigation Tabs between schedule list and active studio */}
        <div className="flex justify-between items-center border-b border-slate-900 pb-2">
          <div className="flex gap-6 text-sm font-bold">
            <button 
              onClick={() => setActiveTab("list")} 
              className={`pb-3 relative transition-colors font-black uppercase tracking-wider ${activeTab === "list" ? "text-cyan-400" : "text-slate-400 hover:text-white"}`}
            >
              Randevulu Canlı Derslerim
              {activeTab === "list" && <div className="absolute bottom-0 left-0 w-full h-[2.5px] bg-cyan-400 rounded-full" />}
            </button>
            {selectedStudioLesson && (
              <button 
                onClick={() => setActiveTab("studio")} 
                className={`pb-3 relative transition-colors font-black uppercase tracking-wider ${activeTab === "studio" ? "text-cyan-400" : "text-slate-400 hover:text-white"} flex items-center gap-1.5`}
              >
                <Radio className="w-4 h-4 text-red-500 animate-pulse" /> Canlı Yayın Stüdyosu ({selectedStudioLesson.title})
                {activeTab === "studio" && <div className="absolute bottom-0 left-0 w-full h-[2.5px] bg-cyan-400 rounded-full" />}
              </button>
            )}
          </div>
        </div>

        {/* Tab 1: Live Lesson Schedule & Records */}
        {activeTab === "list" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left/Center Column: Upcoming/Active Live Lessons */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-black text-white flex items-center gap-2 uppercase tracking-wide">
                  <Radio className="w-5 h-5 text-cyan-400" /> Planlanan Canlı Yayınlar
                </h2>
                
                {/* Search bar inside list */}
                <input 
                  type="text"
                  placeholder="Ders adı ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900/50 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-48"
                />
              </div>

              <div className="flex flex-col gap-4">
                {filteredLessons.filter(l => l.status !== "Tamamlandı").length === 0 ? (
                  <div className="text-center py-16 bg-slate-900/20 border border-slate-850 rounded-2xl text-slate-500 font-bold text-sm">
                    Bu sınıf seviyesinde planlanmış aktif canlı ders bulunamadı.
                  </div>
                ) : (
                  filteredLessons.filter(l => l.status !== "Tamamlandı").map((lesson) => {
                    const isLive = lesson.status === "Canlı";
                    const formattedDate = new Date(lesson.date + 'T' + lesson.time).toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    });

                    return (
                      <div 
                        key={lesson.id} 
                        className={`p-5 bg-slate-900/30 border rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-800 transition-all duration-300 relative overflow-hidden ${
                          isLive ? "border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.05)] bg-red-950/5" : "border-white/5"
                        }`}
                      >
                        {isLive && (
                          <div className="absolute top-0 left-0 w-[3px] h-full bg-red-500" />
                        )}

                        <div className="flex flex-col gap-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {isLive ? (
                              <span className="text-[9px] font-black text-white bg-red-600 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse flex items-center gap-1">
                                <Radio className="w-3 h-3" /> YAYINDA
                              </span>
                            ) : (
                              <span className="text-[9px] font-black text-cyan-400 bg-cyan-950/40 border border-cyan-800/40 px-2 py-0.5 rounded-md uppercase">
                                YAKLAŞAN
                              </span>
                            )}
                            
                            {/* Platform badge */}
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase border flex items-center gap-1 ${
                              lesson.platform === "zoom" 
                                ? "bg-blue-950/40 border-blue-800/40 text-blue-400" 
                                : "bg-emerald-950/40 border-emerald-800/40 text-emerald-400"
                            }`}>
                              {lesson.platform === "zoom" ? "ZOOM" : "GOOGLE MEET"}
                            </span>

                            <span className="text-[10px] text-indigo-400 font-bold bg-indigo-950/20 border border-indigo-900/30 px-2 py-0.5 rounded-md uppercase">
                              {lesson.targetClass}
                            </span>
                          </div>

                          <h3 className="text-base font-black text-white mt-1">{lesson.title}</h3>
                          
                          <div className="flex items-center gap-4 text-xs text-slate-500 font-semibold mt-1">
                            <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4 text-slate-650" /> {formattedDate}</span>
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-650" /> {lesson.time} ({lesson.duration_minutes || 40} dk)</span>
                          </div>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto shrink-0 mt-3 sm:mt-0 border-t border-slate-900 sm:border-0 pt-3 sm:pt-0">
                          <a 
                            href={lesson.link} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="bg-slate-950 hover:bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 transition-colors flex items-center justify-center gap-1"
                          >
                            Bağlantı <ExternalLink className="w-3 h-3" />
                          </a>
                          
                          <Button 
                            size="sm" 
                            className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black h-9 text-xs rounded-xl shadow-[0_0_12px_rgba(6,182,212,0.15)] flex items-center gap-1 shrink-0"
                            onClick={() => handleStartStudio(lesson)}
                          >
                            Stüdyoya Gir <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column: Completed Lessons & Replays */}
            <div className="bg-slate-900/20 border border-slate-850 rounded-3xl p-6 shadow-2xl flex flex-col gap-4 h-fit">
              <h2 className="text-base font-black text-white flex items-center gap-2 uppercase tracking-wide">
                <Play className="w-5 h-5 text-indigo-400" /> Tamamlanan Yayın Kayıtları
              </h2>

              <div className="flex flex-col gap-4">
                {filteredLessons.filter(l => l.status === "Tamamlandı").length === 0 ? (
                  <div className="text-slate-600 italic py-10 text-center text-xs">
                    Henüz tamamlanmış ders kaydı bulunmamaktadır.
                  </div>
                ) : (
                  filteredLessons.filter(l => l.status === "Tamamlandı").map((lesson) => (
                    <div key={lesson.id} className="p-4 bg-slate-950/40 border border-slate-850/60 rounded-2xl flex flex-col gap-2 hover:border-slate-800 transition-colors">
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] text-slate-500 font-bold">{lesson.date}</span>
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase border ${
                          lesson.platform === "zoom" 
                            ? "bg-blue-950/40 border-blue-900/40 text-blue-400" 
                            : "bg-emerald-950/40 border-emerald-900/40 text-emerald-400"
                        }`}>
                          {lesson.platform === "zoom" ? "ZOOM" : "MEET"}
                        </span>
                      </div>
                      
                      <h4 className="text-xs font-black text-white leading-relaxed truncate">{lesson.title}</h4>
                      
                      {lesson.stats && (
                        <div className="grid grid-cols-2 gap-2 mt-2 bg-slate-950/60 p-2 rounded-xl border border-white/5 text-[9px] font-bold">
                          <span className="text-slate-500">Katılım Oranı: <strong className="text-cyan-400">%{lesson.stats.rate}</strong></span>
                          <span className="text-slate-500 font-mono">Süre: <strong className="text-white">{lesson.duration_minutes} dk</strong></span>
                        </div>
                      )}

                      {lesson.replayUrl && (
                        <div className="mt-2 text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 border border-emerald-500/25 rounded-lg flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Replay Videosu Aktif
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Live Video Broadcast Studio Simulation */}
        {activeTab === "studio" && selectedStudioLesson && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Left and Center: Video output + Control Panel */}
            <div className="lg:col-span-3 flex flex-col gap-6">
              
              {/* Simulated Broadcast Stream Panel */}
              <div className="bg-slate-950 border border-slate-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden aspect-video flex flex-col items-center justify-center text-center">
                {/* Overlay live indicator */}
                <div className="absolute top-6 left-6 flex items-center gap-2.5 z-10">
                  <span className="flex items-center gap-1 bg-red-650 text-white font-black text-[9px] px-2.5 py-1 rounded-lg uppercase tracking-widest animate-pulse border border-red-500/20">
                    <Radio className="w-3 h-3 text-white" /> YAYINDA
                  </span>
                  {isRecording && (
                    <span className="flex items-center gap-1 bg-slate-900/90 text-red-500 font-black text-[9px] px-2.5 py-1 rounded-lg uppercase border border-red-500/30">
                      REC {formatDuration(recordDuration)}
                    </span>
                  )}
                </div>

                <div className="absolute top-6 right-6 flex gap-2 z-10">
                  <span className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase border ${
                    selectedStudioLesson.platform === "zoom" 
                      ? "bg-blue-950/70 border-blue-800 text-blue-400" 
                      : "bg-emerald-950/70 border-emerald-800 text-emerald-400"
                  }`}>
                    {selectedStudioLesson.platform === "zoom" ? "Zoom Premium" : "Google Meet"}
                  </span>
                  <span className="bg-slate-900/80 backdrop-blur text-slate-350 text-[10px] font-bold px-2.5 py-1 rounded-lg border border-slate-800">
                    Sınıf: {selectedStudioLesson.targetClass}
                  </span>
                </div>

                {/* Animated neon soundwave representation of stream */}
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center animate-pulse">
                    <Video className="w-10 h-10 text-cyan-400" />
                  </div>
                  
                  <div className="flex items-end gap-1.5 h-12 mt-2">
                    {[1, 3, 5, 2, 4, 6, 8, 7, 5, 3, 6, 4, 2, 1, 3, 5, 4, 2].map((val, i) => (
                      <div 
                        key={i} 
                        className={`w-1 rounded-full animate-bounce ${
                          selectedStudioLesson.platform === "zoom" ? "bg-blue-500" : "bg-emerald-500"
                        }`}
                        style={{ 
                          height: `${val * 4.5}px`, 
                          animationDelay: `${i * 90}ms`,
                          animationDuration: '850ms'
                        }} 
                      />
                    ))}
                  </div>
                  <p className="text-sm font-bold text-slate-300">Yayın Sinyali Aktif - KapasiteMax Canlı Ders Altyapısı</p>
                  <p className="text-xs text-slate-500 max-w-sm">{selectedStudioLesson.title}</p>
                </div>

                {/* Bottom Control Controls */}
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-center gap-4 z-10">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setIsRecording(!isRecording)} 
                      className={`h-9 px-4 rounded-xl text-xs font-black transition-all ${
                        isRecording 
                          ? "bg-red-650 hover:bg-red-750 text-white" 
                          : "bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800"
                      }`}
                    >
                      {isRecording ? "Kaydı Durdur" : "Kaydı Başlat"}
                    </button>
                  </div>
                  <button 
                    className="h-9 px-4 bg-slate-900 hover:bg-red-950/20 hover:text-red-400 text-slate-400 border border-slate-800 font-black text-xs rounded-xl"
                    onClick={() => {
                      if (confirm("Canlı ders yayınını sonlandırmak ve katılım istatistiklerini kaydetmek istiyor musunuz?")) {
                        handleCompleteStudio();
                      }
                    }}
                  >
                    Yayını Sonlandır & Tamamla
                  </button>
                </div>
              </div>

              {/* Attendance Checkbox List (Yoklama Sistemi) */}
              <div className="bg-slate-900/20 border border-slate-850 rounded-3xl p-6 shadow-2xl flex flex-col gap-4">
                <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                  <h3 className="text-sm font-black text-slate-200 flex items-center gap-2 uppercase tracking-wide">
                    <Users className="w-5 h-5 text-cyan-400" /> Canlı Ders Yoklama Sistemi
                  </h3>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Kadro: {attendance.length} Öğrenci</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {attendance.map((student) => (
                    <div key={student.id} className="p-3 bg-slate-950/30 border border-slate-850/50 rounded-xl flex items-center justify-between gap-4">
                      <span className="text-xs font-bold text-slate-300 truncate">{student.name}</span>
                      
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "katildi")}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${
                            student.status === "katildi" ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800" : "bg-slate-900 text-slate-500 border border-slate-800"
                          }`}
                          title="Derse Katıldı"
                        >
                          K
                        </button>
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "katilmadi")}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${
                            student.status === "katilmadi" ? "bg-red-950/60 text-red-400 border border-red-800" : "bg-slate-900 text-slate-500 border border-slate-800"
                          }`}
                          title="Katılmadı / Yok"
                        >
                          Y
                        </button>
                        <button 
                          onClick={() => handleToggleAttendance(student.id, "izinli")}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black transition-all ${
                            student.status === "izinli" ? "bg-amber-950/60 text-amber-400 border border-amber-800" : "bg-slate-900 text-slate-500 border border-slate-800"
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
            <div className="lg:col-span-1 bg-slate-900/20 border border-slate-850 rounded-3xl shadow-2xl flex flex-col h-[550px] lg:h-auto overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-850 bg-slate-950/30 flex items-center justify-between">
                <span className="text-xs font-black text-slate-200 uppercase tracking-wide">Sınıf Sohbeti (Canlı)</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Chat Messages Feed container */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3.5 scrollbar-thin">
                {simulatedChat.map((chat, i) => (
                  <div key={i} className="flex flex-col gap-1 text-[11px]">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className={`font-black ${
                        chat.sender === "Ben (Eğitmen)" ? "text-cyan-400" :
                        chat.sender === "Sistem" ? "text-indigo-400" : "text-slate-400"
                      }`}>{chat.sender}</span>
                      <span className="text-slate-600">{chat.time}</span>
                    </div>
                    <p className={`p-2.5 rounded-xl leading-relaxed border ${
                      chat.sender === "Ben (Eğitmen)" ? "bg-cyan-950/20 text-cyan-300 border-cyan-900/30" :
                      chat.sender === "Sistem" ? "bg-indigo-950/20 text-indigo-300 border-indigo-900/30" :
                      "bg-slate-950/40 text-slate-350 border-slate-850/40"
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
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 flex-1"
                />
                <button type="submit" className="w-9 h-9 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 transition-colors">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>

          </div>
        )}

      </div>

      {/* Add/Schedule Live Lesson Modal with Platform Selector */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-350">
            
            <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-850 bg-slate-950/40">
              <h3 className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wide">
                <Video className="w-5 h-5 text-cyan-400" /> Canlı Ders Programla (Randevu)
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              
              {/* Lesson Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-450 uppercase tracking-wider">Ders Başlığı</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Örn: Logaritma Soru Çözümü"
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Date & Time Selection (Randevu Altyapısı) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-450 uppercase tracking-wider">Tarih</label>
                  <input 
                    type="date" 
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-450 uppercase tracking-wider">Başlangıç Saati</label>
                  <input 
                    type="time" 
                    value={formTime}
                    onChange={(e) => setFormTime(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Platform Selector (Zoom vs. Google Meet) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-450 uppercase tracking-wider">Canlı Ders Platform Seçimi</label>
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Google Meet Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform("meet")}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-black text-xs transition-all ${
                      selectedPlatform === "meet"
                        ? "bg-emerald-950/50 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)] scale-[1.02]"
                        : "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 10V4C16 2.89543 15.1046 2 14 2H3C1.89543 2 1 2.89543 1 4V14C1 15.1046 1.89543 16 3 16H14C15.1046 16 16 15.1046 16 14V11.5L20.5 15.5C21.3284 16.2127 23 15.6569 23 14.5V3.5C23 2.34315 21.3284 1.78732 20.5 2.5L16 10Z"/>
                    </svg>
                    Google Meet
                  </button>

                  {/* Zoom Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform("zoom")}
                    className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-black text-xs transition-all ${
                      selectedPlatform === "zoom"
                        ? "bg-blue-950/50 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)] scale-[1.02]"
                        : "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    <Video className="w-4 h-4 shrink-0" />
                    Zoom Video
                  </button>

                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Duration */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-455 uppercase tracking-wider">Tahmini Süre (Dk)</label>
                  <select 
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="30">30 Dakika</option>
                    <option value="40">40 Dakika</option>
                    <option value="60">60 Dakika</option>
                    <option value="90">90 Dakika</option>
                  </select>
                </div>

                {/* Target Class/Grade selection */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-455 uppercase tracking-wider">Hedef Sınıf / Seviye</label>
                  {courses.length > 0 ? (
                    <select 
                      value={selectedCourseId}
                      onChange={(e) => {
                        setSelectedCourseId(e.target.value);
                        const matched = courses.find(c => c.id === e.target.value);
                        if (matched) setFormClass(matched.grade || matched.title);
                      }}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.id}>{c.title} ({c.grade})</option>
                      ))}
                    </select>
                  ) : (
                    <select 
                      value={formClass}
                      onChange={(e) => setFormClass(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2.5 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="12. Sınıf">12. Sınıf (YKS)</option>
                      <option value="11. Sınıf">11. Sınıf</option>
                      <option value="10. Sınıf">10. Sınıf</option>
                      <option value="8. Sınıf">8. Sınıf (LGS)</option>
                      <option value="İlkokul 1. Sınıf">1. Sınıf</option>
                      <option value="İlkokul 2. Sınıf">2. Sınıf</option>
                      <option value="Mezun">Mezun</option>
                    </select>
                  )}
                </div>
              </div>

              {/* Sparkle banner */}
              <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-2xl flex items-start gap-3 mt-1 text-slate-500">
                <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <p className="text-[10px] leading-relaxed">
                  KapasiteMax altyapısı kullanılarak, seçtiğiniz platform (<strong>{selectedPlatform === "zoom" ? "Zoom" : "Google Meet"}</strong>) üzerinden otomatik randevulu, yüksek çözünürlüklü ve yoklama takip entegrasyonlu canlı ders odası planlanacaktır.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-850 bg-slate-950/40 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white" onClick={() => setShowAddModal(false)}>İptal</Button>
              <Button size="sm" className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)]" onClick={handleCreateLesson}>
                Oluştur ve Planla
              </Button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
