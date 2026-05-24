"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Users, Search, Filter, MessageSquare, AlertCircle, Award, CheckCircle2,
  Clock, TrendingUp, Bell, FileText, Send, X, Plus, Activity, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Task {
  id: string;
  title: string;
  dueDate: string;
  status: "Aktif" | "Tamamlandı";
}

interface StudentNote {
  id: string;
  note: string;
  date: string;
}

interface Student {
  id: string;
  name: string;
  class: string;
  successRate: number; // percentage
  solvedCount: number;
  studyTime: number; // minutes per day
  attendanceRate: number; // percentage
  weakTopics: string[];
  netProgress: number[]; // 5 exams scores history
  notes: StudentNote[];
  tasks: Task[];
}

export default function TeacherStudentsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  
  const [students, setStudents] = useState<Student[]>([
    {
      id: "st-1",
      name: "Alperen Demir",
      class: "12-A Sayısal",
      successRate: 86,
      solvedCount: 1240,
      studyTime: 180,
      attendanceRate: 95,
      weakTopics: ["Trigonometrik Denklemler", "Mutlak Değerli Eşitsizlikler"],
      netProgress: [68, 72, 75, 82, 86],
      notes: [
        { id: "n-1", note: "Matematik temeli oldukça sağlam. Soruları pratik çözüyor.", date: "2026-05-18" }
      ],
      tasks: [
        { id: "t-1", title: "Trigonometri Bölüm Sonu Testi 4", dueDate: "2026-05-24", status: "Aktif" }
      ]
    },
    {
      id: "st-2",
      name: "Derin Yılmaz",
      class: "12-A Sayısal",
      successRate: 78,
      solvedCount: 980,
      studyTime: 120,
      attendanceRate: 90,
      weakTopics: ["Logaritma Kuralları", "Polinomlarda Kalan Bulma"],
      netProgress: [62, 68, 70, 74, 78],
      notes: [],
      tasks: []
    },
    {
      id: "st-3",
      name: "Aras Kaya",
      class: "11-A Eşit Ağırlık",
      successRate: 64,
      solvedCount: 650,
      studyTime: 85,
      attendanceRate: 82,
      weakTopics: ["Kümeler ve Kartezyen", "İkinci Dereceden Denklemler"],
      netProgress: [55, 58, 60, 62, 64],
      notes: [
        { id: "n-2", note: "Deneme sınavlarında dikkatsizlik hatası çok yapıyor.", date: "2026-05-14" }
      ],
      tasks: [
        { id: "t-2", title: "İkinci Dereceden Denklemler Fasikül Çözümü", dueDate: "2026-05-25", status: "Aktif" }
      ]
    }
  ]);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClass, setSelectedClass] = useState("Tümü");

  // Interaction Form states
  const [noteInput, setNoteInput] = useState("");
  const [taskInput, setTaskInput] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [alertInput, setAlertInput] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch class students
        const { data: rosterData } = await supabase
          .from('class_students')
          .select('student_id, classes(name, teacher_id), profiles(full_name)')
          .eq('classes.teacher_id', user.id);

        if (rosterData && rosterData.length > 0) {
          const mapped: Student[] = rosterData.map((r: any) => ({
            id: r.student_id,
            name: r.profiles?.full_name || "Öğrenci",
            class: r.classes?.name || "12-A Sayısal",
            successRate: 75,
            solvedCount: 480,
            studyTime: 110,
            attendanceRate: 88,
            weakTopics: ["Trigonometri"],
            netProgress: [60, 65, 70, 72, 75],
            notes: [],
            tasks: []
          }));
          setStudents(prev => [...mapped, ...prev.filter(x => !mapped.some(m => m.id === x.id))]);
        }
      } catch (err) {
        console.error("Load students error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleAddNote = () => {
    if (!selectedStudent || !noteInput.trim()) return;

    const newNote = {
      id: `n-${Date.now()}`,
      note: noteInput,
      date: new Date().toISOString().split('T')[0]
    };

    const updatedStudents = students.map(s => {
      if (s.id === selectedStudent.id) {
        return {
          ...s,
          notes: [newNote, ...s.notes]
        };
      }
      return s;
    });

    setStudents(updatedStudents);
    setSelectedStudent(updatedStudents.find(s => s.id === selectedStudent.id) || null);
    setNoteInput("");
    alert("Öğrenciye ait özel not başarıyla kaydedildi.");
  };

  const handleAssignTask = () => {
    if (!selectedStudent || !taskInput.trim() || !taskDueDate) return;

    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: taskInput,
      dueDate: taskDueDate,
      status: "Aktif"
    };

    const updatedStudents = students.map(s => {
      if (s.id === selectedStudent.id) {
        return {
          ...s,
          tasks: [newTask, ...s.tasks]
        };
      }
      return s;
    });

    setStudents(updatedStudents);
    setSelectedStudent(updatedStudents.find(s => s.id === selectedStudent.id) || null);
    setTaskInput("");
    setTaskDueDate("");
    alert("Öğrenciye yeni çalışma görevi başarıyla atandı.");
  };

  const handleSendAlert = () => {
    if (!selectedStudent || !alertInput.trim()) return;

    alert(`"${selectedStudent.name}" isimli öğrenciye anlık bildirim başarıyla iletildi:\n\n"${alertInput}"`);
    setAlertInput("");
  };

  // Filtered List
  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClass === "Tümü" || s.class === selectedClass;
    return matchesSearch && matchesClass;
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Öğrenci kadrosu yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Öğrencilerim</h1>
            <p className="text-xs text-slate-400 mt-1">Sınıflarınızdaki öğrencilerin gelişimlerini izleyin, notlar bırakın veya yeni görevler atayın.</p>
          </div>
        </header>

        {/* Filter bar card */}
        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center shadow-lg">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-xl w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Öğrenci ismi ara..."
              className="bg-transparent border-0 text-xs sm:text-sm text-slate-200 focus:outline-none w-full"
            />
          </div>

          <div className="flex items-center gap-2 text-xs w-full sm:w-auto justify-end">
            <span className="text-slate-500 font-bold">Sınıf Filtresi:</span>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-slate-350 focus:outline-none"
            >
              <option value="Tümü">Tümü</option>
              <option value="12-A Sayısal">12-A Sayısal</option>
              <option value="11-A Eşit Ağırlık">11-A Eşit Ağırlık</option>
            </select>
          </div>
        </div>

        {/* Student Cards Listing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((stud) => (
            <div 
              key={stud.id} 
              className="bg-slate-900/40 border border-slate-850 hover:border-slate-800 transition-all rounded-2xl p-5 shadow-lg cursor-pointer flex flex-col justify-between"
              onClick={() => setSelectedStudent(stud)}
            >
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div className="flex flex-col">
                    <h3 className="text-sm font-bold text-white leading-tight">{stud.name}</h3>
                    <span className="text-[10px] text-slate-500 mt-0.5">{stud.class}</span>
                  </div>
                  <span className={`text-[10px] font-black px-2.5 py-0.5 rounded border ${
                    stud.successRate >= 80 ? "bg-emerald-950/40 border-emerald-900/40 text-emerald-400" :
                    stud.successRate >= 65 ? "bg-amber-950/40 border-amber-900/40 text-amber-400" :
                    "bg-red-950/40 border-red-900/40 text-red-400"
                  }`}>
                    %{stud.successRate} Başarı
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-5 text-[11px] text-slate-400">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Soru Hacmi</span>
                    <span className="font-semibold text-slate-200">{stud.solvedCount} Çözüm</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Günlük Çalışma</span>
                    <span className="font-semibold text-slate-200">{stud.studyTime} Dakika</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-850/50 mt-4 pt-3 flex justify-between items-center text-[10px] text-cyan-400 font-bold">
                <span>Gelişimi ve Görevleri İncele</span>
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Student Details Slide-out Drawer */}
      {selectedStudent && (
        <div className="fixed inset-y-0 right-0 w-full max-w-lg bg-slate-900 border-l border-slate-800 shadow-2xl z-50 animate-in slide-in-from-right duration-350 flex flex-col">
          
          {/* Drawer Header */}
          <div className="px-6 py-4 border-b border-slate-850 bg-slate-950/40 flex justify-between items-center shrink-0">
            <div className="flex flex-col">
              <h2 className="text-base font-black text-white">{selectedStudent.name}</h2>
              <span className="text-xs text-slate-500">{selectedStudent.class} • Öğrenci Kartı</span>
            </div>
            <button onClick={() => setSelectedStudent(null)} className="text-slate-400 hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 scrollbar-thin">
            
            {/* KPI metrics Grid */}
            <div className="grid grid-cols-2 gap-4 shrink-0">
              <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between min-h-[75px]">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Activity className="w-3 h-3 text-cyan-400" /> Günlük Çalışma
                </span>
                <span className="text-lg font-black text-white">{selectedStudent.studyTime} dk / gün</span>
              </div>

              <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-xl flex flex-col justify-between min-h-[75px]">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-400" /> Derse Katılım
                </span>
                <span className="text-lg font-black text-white">%{selectedStudent.attendanceRate} Katılım</span>
              </div>
            </div>

            {/* Net progress graph visual */}
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex flex-col gap-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Son 5 Deneme Başarı İvmesi</span>
              
              <div className="h-28 w-full relative flex items-end justify-between px-4 pb-2 pt-6">
                <div className="absolute top-[30%] left-0 w-full border-t border-slate-900" />
                <div className="absolute top-[60%] left-0 w-full border-t border-slate-900" />
                
                {selectedStudent.netProgress.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5 z-10">
                    <span className="text-[9px] font-bold text-cyan-400">%{val}</span>
                    <div className="w-6 rounded-t bg-cyan-600" style={{ height: `${val * 0.7}px` }} />
                    <span className="text-[9px] font-bold text-slate-600">D{idx+1}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weak Topics */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-red-400" /> Zayıf Konular (Weak Topics)
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedStudent.weakTopics.map((topic, tIdx) => (
                  <span key={tIdx} className="bg-red-950/20 border border-red-900/30 px-3 py-1 rounded-full text-xs text-red-400 font-semibold">
                    {topic}
                  </span>
                ))}
              </div>
            </div>

            {/* Interaction Tab: Not Bırak */}
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex flex-col gap-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-cyan-400" /> Öğretmen Özel Not Defteri
              </span>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Gelişim ve davranış notu yazın..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none flex-1"
                />
                <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleAddNote}>Kaydet</Button>
              </div>

              {/* Notes list */}
              <div className="flex flex-col gap-2 mt-2">
                {selectedStudent.notes.map((n) => (
                  <div key={n.id} className="p-2.5 bg-slate-950/70 border border-slate-900 rounded-lg text-xs flex justify-between gap-4">
                    <p className="text-slate-350 italic">"{n.note}"</p>
                    <span className="text-[9px] text-slate-550 shrink-0 mt-0.5">{n.date}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interaction Tab: Görev Ver */}
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex flex-col gap-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-indigo-400" /> Bireysel Görev Atama
              </span>

              <div className="flex flex-col gap-2">
                <input 
                  type="text" 
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Örn: 50 Adet Logaritma sorusu çöz."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none"
                />
                <div className="flex gap-2">
                  <input 
                    type="date" 
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none flex-1"
                  />
                  <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold" onClick={handleAssignTask}>Görev Ver</Button>
                </div>
              </div>

              {/* Tasks list */}
              <div className="flex flex-col gap-2 mt-2">
                {selectedStudent.tasks.map((t) => (
                  <div key={t.id} className="p-2.5 bg-slate-950/70 border border-slate-900 rounded-lg text-xs flex justify-between items-center">
                    <span className="text-slate-300 font-medium">{t.title}</span>
                    <span className="text-[9px] text-slate-500">Teslim: {t.dueDate}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interaction Tab: Bildirim Gönder */}
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex flex-col gap-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Bell className="w-3.5 h-3.5 text-amber-400" /> Anlık Bildirim (Push Notification)
              </span>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={alertInput}
                  onChange={(e) => setAlertInput(e.target.value)}
                  placeholder="Öğrencinin ekranına düşecek uyarı mesajı..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none flex-1"
                />
                <Button size="sm" className="bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300" onClick={handleSendAlert}>
                  <Send className="w-3 h-3" />
                </Button>
              </div>
            </div>

          </div>

        </div>
      )}
    </main>
  );
}
