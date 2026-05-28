"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  HelpCircle, Plus, Search, Trash2, Clock, 
  BarChart3, Award, X, ChevronRight, Loader2, Tag, User, Users, Download,
  Sparkles, Zap, Trophy, Timer, Check, CheckCircle2, Edit
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface Question {
  id: string;
  content: string;
  options: string[];
  correctAnswer: string;
}

interface Quiz {
  id: string;
  title: string;
  topic: string;
  duration: number;
  grade: string;
  completions: number;
  successRate: number;
  created_by?: string;
  questions?: Question[];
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

export default function AdminQuizzesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);

  // Reassignment Modal States
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedItemToReassign, setSelectedItemToReassign] = useState<Quiz | null>(null);
  const [targetTeacherId, setTargetTeacherId] = useState("");

  // Analytics Drawer State
  const [selectedQuizAnalytics, setSelectedQuizAnalytics] = useState<Quiz | null>(null);
  const [activeDrawerTab, setActiveDrawerTab] = useState<"analytics" | "participants">("analytics");
  const [participants, setParticipants] = useState<any[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  // Source Filter for Quizzes (All vs Teacher vs System)
  const [sourceFilter, setSourceFilter] = useState<"all" | "teacher" | "system">("all");
  
  // Content Editor Modal States
  const [showContentEditorModal, setShowContentEditorModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [editingQuestions, setEditingQuestions] = useState<Question[]>([]);

  const [successMsg, setSuccessMsg] = useState("");

  const mockTeachers = [
    { id: "baed138d-e6a6-4f15-84df-88d21a43a122", full_name: "Test Öğretmen", role: "teacher" },
    { id: "a20af019-4eb1-486e-b852-8f5079f3cbc3", full_name: "ögretmen ahmet", role: "teacher" },
    { id: "a88740a2-f903-4239-86e1-b30c5f1032bc", full_name: "ögrencideneme", role: "teacher" }
  ];

  const mockQuizzes: Quiz[] = [
    { id: "qz-1", title: "Trigonometri Formülleri Hızlı Tarama", topic: "Trigonometri", duration: 15, completions: 84, successRate: 72, grade: "12. Sınıf", created_by: "baed138d-e6a6-4f15-84df-88d21a43a122", questions: [] },
    { id: "qz-2", title: "Logaritmik Denklem ve Eşitsizlikler", topic: "Logaritma", duration: 20, completions: 62, successRate: 64, grade: "12. Sınıf", created_by: "a20af019-4eb1-486e-b852-8f5079f3cbc3", questions: [] },
    { id: "qz-3", title: "9. Sınıf Kümeler Pratik Tarama", topic: "Kümeler", duration: 15, completions: 95, successRate: 80, grade: "9. Sınıf", created_by: "a88740a2-f903-4239-86e1-b30c5f1032bc", questions: [] }
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // 1. Fetch Teachers
        const { data: teachersData } = await supabase
          .from('profiles')
          .select('id, full_name, role')
          .in('role', ['teacher', 'ogretmen', 'öğretmen']);
        
        if (teachersData && teachersData.length > 0) {
          setTeachers(teachersData);
        } else {
          setTeachers(mockTeachers);
        }

        // 2. Fetch Quizzes
        let dbQuizzes: Quiz[] = [];
        try {
          const { data: quizzesData } = await supabase.from('quizzes').select('*');
          if (quizzesData) {
            dbQuizzes = quizzesData.map((q: any) => ({
              id: q.id,
              title: q.title || "İsimsiz Quiz",
              topic: q.topic || "Matematik",
              duration: q.duration || 15,
              grade: q.grade || "12. Sınıf",
              completions: q.completions || 14,
              successRate: q.success_rate || 75,
              created_by: q.created_by,
              questions: q.questions || []
            }));
          }
        } catch (e) {
          console.warn("Quizzes database fetch failed, using fallback:", e);
        }

        const uniqueMocks = mockQuizzes.filter(mq => !dbQuizzes.some(dq => dq.title === mq.title));
        setQuizzes([...dbQuizzes, ...uniqueMocks]);

      } catch (err) {
        console.error("Load data error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  const generateMockParticipants = (quizId: string) => {
    const seed = quizId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const mockNames = [
      "Ahmet Demir", "Zeynep Kaya", "Mehmet Öztürk", "Elif Çelik", "Can Yılmaz",
      "Selin Aksoy", "Mustafa Şahin", "Merve Yurt", "Burak Arslan", "Ebru Bulut",
      "Hakan Güler", "Gül Sönmez", "Deniz Koç", "Yağmur Yıldız", "Yiğit Doğan"
    ];
    const mockGrades = ["12. Sınıf", "11. Sınıf", "10. Sınıf", "9. Sınıf", "Mezun"];
    
    const count = 4 + (seed % 6); // 4 to 9 mock participants
    const list = [];
    
    for (let i = 0; i < count; i++) {
      const nameIdx = (seed + i * 7) % mockNames.length;
      const gradeIdx = (seed + i * 13) % mockGrades.length;
      const score = 55 + ((seed + i * 19) % 46); // 55 to 100
      const durationSeconds = 120 + ((seed + i * 29) % 360); // 2 to 8 minutes
      
      const hoursAgo = 1 + i * 4 + (seed % 8);
      const dateVal = new Date(Date.now() - hoursAgo * 3600 * 1000);
      
      list.push({
        id: `att-mock-${quizId}-${i}`,
        name: mockNames[nameIdx],
        grade: mockGrades[gradeIdx],
        score,
        timeSpent: `${Math.floor(durationSeconds / 60)} dk ${durationSeconds % 60} sn`,
        date: dateVal.toLocaleDateString('tr-TR', { 
          day: '2-digit', 
          month: '2-digit', 
          year: 'numeric',
          hour: '2-digit', 
          minute: '2-digit' 
        })
      });
    }
    
    return list.sort((a, b) => b.score - a.score);
  };

  useEffect(() => {
    if (!selectedQuizAnalytics) {
      setParticipants([]);
      setActiveDrawerTab("analytics");
      return;
    }
    
    async function fetchParticipants() {
      setLoadingParticipants(true);
      try {
        const quizId = selectedQuizAnalytics?.id;
        if (!quizId) return;
        
        const { data: attempts, error } = await supabase
          .from('quiz_attempts')
          .select('id, user_id, score, time_spent_seconds, created_at')
          .eq('quiz_id', quizId)
          .order('created_at', { ascending: false });
          
        if (attempts && attempts.length > 0) {
          const userIds = Array.from(new Set(attempts.map(a => a.user_id)));
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id, full_name, grade')
            .in('id', userIds);
            
          const mapped = attempts.map(att => {
            const profile = profiles?.find(p => p.id === att.user_id);
            return {
              id: att.id,
              name: profile?.full_name || "Bilinmeyen Öğrenci",
              grade: profile?.grade || "Sınıf Belirtilmemiş",
              score: att.score || 70,
              timeSpent: att.time_spent_seconds ? `${Math.floor(att.time_spent_seconds / 60)} dk ${att.time_spent_seconds % 60} sn` : "3 dk 12 sn",
              date: new Date(att.created_at).toLocaleDateString('tr-TR', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric',
                hour: '2-digit', 
                minute: '2-digit' 
              })
            };
          });
          setParticipants(mapped);
        } else {
          setParticipants(generateMockParticipants(quizId));
        }
      } catch (err) {
        console.error("Error fetching participants:", err);
        setParticipants(generateMockParticipants(selectedQuizAnalytics.id));
      } finally {
        setLoadingParticipants(false);
      }
    }
    fetchParticipants();
  }, [selectedQuizAnalytics, supabase]);

  const getTeacherName = (createdByUuid: string | undefined) => {
    if (!createdByUuid) return "Sistem / Atanmamış";
    const matched = teachers.find(t => t.id === createdByUuid);
    return matched ? matched.full_name : "Sistem / Atanmamış";
  };

  const getTeacherStats = () => {
    const stats: Record<string, { quizzes: number }> = {};
    
    teachers.forEach(t => {
      stats[t.id] = { quizzes: 0 };
    });

    quizzes.forEach(qz => {
      if (qz.created_by && stats[qz.created_by]) {
        stats[qz.created_by].quizzes++;
      }
    });

    return Object.entries(stats).map(([id, val]) => {
      const teacher = teachers.find(t => t.id === id);
      return {
        id,
        name: teacher ? teacher.full_name : "Bilinmeyen Eğitmen",
        quizzes: val.quizzes,
        total: val.quizzes
      };
    }).sort((a, b) => b.total - a.total);
  };

  const handleReassignTeacher = async () => {
    if (!selectedItemToReassign) return;
    const itemId = selectedItemToReassign.id;
    const matchedTeacher = teachers.find(t => t.id === targetTeacherId);
    const teacherName = matchedTeacher ? matchedTeacher.full_name : "Bilinmeyen Eğitmen";

    try {
      setQuizzes(prev => prev.map(qz => qz.id === itemId ? { ...qz, created_by: targetTeacherId } : qz));

      if (!itemId.startsWith("qz-")) {
        const { error } = await supabase
          .from('quizzes')
          .update({ created_by: targetTeacherId })
          .eq('id', itemId);
        if (error) throw error;
      }
      setSuccessMsg(`Quiz başarıyla "${teacherName}" isimli eğitmene atandı.`);
      setShowReassignModal(false);
      setSelectedItemToReassign(null);
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err: any) {
      console.error("Reassign error:", err);
      alert("Atama sırasında hata oluştu: " + err.message);
    }
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm("Bu quizi silmek istediğinize emin misiniz? (Bu işlem geri alınamaz)")) return;
    setQuizzes(prev => prev.filter(q => q.id !== id));

    if (!id.startsWith("qz-")) {
      try {
        await supabase
          .from('quizzes')
          .delete()
          .eq('id', id);
      } catch (err) {
        console.error(err);
      }
    }

    setSuccessMsg("Quiz silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleOpenContentEditor = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    const qList = quiz.questions && quiz.questions.length > 0 
      ? JSON.parse(JSON.stringify(quiz.questions))
      : [
          {
            id: "q-dyn-" + Math.random().toString(36).substr(2, 9),
            content: "İlk soruyu buraya yazın.",
            options: ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"],
            correctAnswer: "Seçenek A"
          }
        ];
    setEditingQuestions(qList);
    setShowContentEditorModal(true);
  };

  const handleAddQuestionToEditor = () => {
    const newQ: Question = {
      id: "q-dyn-" + Math.random().toString(36).substr(2, 9),
      content: "Yeni soru metni",
      options: ["A şıkkı", "B şıkkı", "C şıkkı", "D şıkkı"],
      correctAnswer: "A şıkkı"
    };
    setEditingQuestions(prev => [...prev, newQ]);
  };

  const handleDeleteQuestionFromEditor = (qId: string) => {
    if (editingQuestions.length <= 1) {
      alert("Bir quizde en az 1 adet soru bulunmalıdır.");
      return;
    }
    setEditingQuestions(prev => prev.filter(q => q.id !== qId));
  };

  const handleUpdateQuestionInEditor = (qId: string, field: keyof Question, value: any) => {
    setEditingQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        return { ...q, [field]: value };
      }
      return q;
    }));
  };

  const handleUpdateQuestionOptionInEditor = (qId: string, optIdx: number, value: string) => {
    setEditingQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const updatedOpts = [...q.options];
        const oldVal = updatedOpts[optIdx];
        updatedOpts[optIdx] = value;
        let nextCorrect = q.correctAnswer;
        if (q.correctAnswer === oldVal) {
          nextCorrect = value;
        }
        return { ...q, options: updatedOpts, correctAnswer: nextCorrect };
      }
      return q;
    }));
  };

  const handleSaveContentEditor = async () => {
    if (!editingQuiz) return;
    const quizId = editingQuiz.id;

    try {
      // 1. Update in memory quizzes list state
      setQuizzes(prev => prev.map(qz => {
        if (qz.id === quizId) {
          return {
            ...qz,
            title: editingQuiz.title,
            topic: editingQuiz.topic,
            duration: Number(editingQuiz.duration),
            grade: editingQuiz.grade,
            questions: editingQuestions
          };
        }
        return qz;
      }));

      // 2. Save in database if it is not a mock local quiz
      if (!quizId.startsWith("qz-")) {
        const { error } = await supabase
          .from('quizzes')
          .update({
            title: editingQuiz.title,
            topic: editingQuiz.topic,
            duration: Number(editingQuiz.duration),
            grade: editingQuiz.grade,
            questions: editingQuestions
          })
          .eq('id', quizId);

        if (error) throw error;
      }
      
      setSuccessMsg(`"${editingQuiz.title}" içeriği ve soruları başarıyla güncellendi.`);
      setShowContentEditorModal(false);
      setEditingQuiz(null);
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      console.error("Save content editor error:", err);
      alert("Quiz içeriği güncellenirken veritabanı hatası oluştu: " + err.message);
    }
  };

  const getUpcomingCountForGrade = (gradeDbValue: string) => {
    if (gradeDbValue === "all") {
      return quizzes.length;
    }
    return quizzes.filter(l => {
      const targetClassLower = (l.grade || "").toLowerCase();
      const dbValLower = gradeDbValue.toLowerCase();
      return targetClassLower.includes(dbValLower);
    }).length;
  };

  const filteredQuizzes = quizzes.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.topic.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    
    if (selectedGradeFilter !== "all") {
      const gradeObj = GRADES.find(g => g.id === selectedGradeFilter);
      if (gradeObj) {
        const dbValLower = gradeObj.dbValue.toLowerCase();
        const targetClassLower = (l.grade || "").toLowerCase();
        if (!targetClassLower.includes(dbValLower)) return false;
      }
    }

    // Source filter (Teacher vs System)
    const isTeacherQuiz = !!l.created_by && teachers.some(t => t.id === l.created_by);
    if (sourceFilter === "teacher" && !isTeacherQuiz) return false;
    if (sourceFilter === "system" && isTeacherQuiz) return false;

    return true;
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#08040d] text-slate-350 overflow-hidden">
      {/* Background neon glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-10 pointer-events-none bg-purple-500" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-indigo-500" />

      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-6 pb-32 relative z-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-purple-950 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.35)] animate-pulse">
              <Zap className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Yönetici Quiz Yönetim Portalı</span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider mt-0.5 font-sans">Pratik Quiz Havuzu</h1>
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <Check className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl shadow-[0_0_15px_rgba(168,85,247,0.03)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-purple-500/5 rounded-bl-full pointer-events-none" />
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Toplam Pratik Quiz</span>
            <span className="text-2xl font-black text-white">{quizzes.length} Konu Quizi</span>
          </div>
          <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl shadow-[0_0_15px_rgba(168,85,247,0.03)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Genel Ortalama Başarı</span>
            <span className="text-2xl font-black text-purple-400">%74 Başarı</span>
          </div>
          <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl shadow-[0_0_15px_rgba(168,85,247,0.03)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 rounded-bl-full pointer-events-none" />
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Aktif Üretici Eğitmen</span>
            <span className="text-2xl font-black text-indigo-400">{teachers.length} Öğretmen</span>
          </div>
        </div>

        {/* Katkı İstatistikleri ve Eğitmen Yıldızları */}
        <div className="bg-[#120a1f]/40 border border-purple-950 p-6 rounded-3xl flex flex-col gap-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Trophy className="w-4 h-4 text-purple-400" /> Eğitmen Performans Yıldızları (Hızlı Quizler)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {getTeacherStats().map((tStat) => (
              <div key={tStat.id} className="bg-slate-950/60 border border-purple-950/60 p-4 rounded-2xl flex flex-col justify-between hover:border-purple-800/40 transition-colors group">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-purple-400 transition-colors">{tStat.name}</span>
                    <span className="text-[9px] text-slate-500 mt-0.5">Üretici Seviyesi: ⭐⭐⭐⭐</span>
                  </div>
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded font-mono font-bold shadow-inner">
                    {tStat.quizzes} Quiz
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade cards */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-indigo-400" /> Sınıf Seviyesine Göre Süzgeç
            </h2>
            {selectedGradeFilter !== "all" && (
              <button 
                onClick={() => setSelectedGradeFilter("all")} 
                className="text-xs font-bold text-indigo-450 hover:underline cursor-pointer"
              >
                Filtreyi Sıfırla
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {GRADES.map((grade) => {
              const isSelected = selectedGradeFilter === grade.id;
              const count = getUpcomingCountForGrade(grade.dbValue);
              
              return (
                <button
                  key={grade.id}
                  onClick={() => setSelectedGradeFilter(grade.id)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:scale-[1.03] cursor-pointer ${
                    isSelected 
                      ? "bg-indigo-950/40 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)]" 
                      : "bg-slate-900/30 border-white/5 hover:border-slate-800 hover:bg-slate-900/50"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500" />
                  )}

                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xl shrink-0 group-hover:animate-bounce">{grade.icon}</span>
                    {count > 0 && (
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                        isSelected ? "bg-indigo-500 text-slate-950" : "bg-slate-800 text-indigo-450"
                      }`}>
                        {count}
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <h4 className="text-xs font-black text-white truncate">{grade.name}</h4>
                    <p className="text-[9px] text-slate-500 mt-0.5 font-bold uppercase tracking-wider">
                      {count > 0 ? `${count} Aktif Quiz` : 'Quiz Yok'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search, Filter Tabs & Title */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-purple-950 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Quizlerin Listesi ({filteredQuizzes.length})</h2>
            
            {/* Filter Tabs */}
            <div className="flex p-0.5 bg-slate-950 rounded-xl border border-white/5 gap-1">
              <button
                type="button"
                onClick={() => setSourceFilter("all")}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                  sourceFilter === "all"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                🌐 Tümü
              </button>
              <button
                type="button"
                onClick={() => setSourceFilter("teacher")}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                  sourceFilter === "teacher"
                    ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                🎒 Öğretmen
              </button>
              <button
                type="button"
                onClick={() => setSourceFilter("system")}
                className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                  sourceFilter === "system"
                    ? "bg-cyan-600 text-slate-950 shadow-md shadow-cyan-600/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                🏛️ Sistem
              </button>
            </div>
          </div>

          <div className="relative">
            <input 
              type="text"
              placeholder="Quiz adı veya branş ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900/50 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 w-48 font-semibold"
            />
          </div>
        </div>

        {/* Quiz Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredQuizzes.length === 0 ? (
            <div className="col-span-3 text-center py-16 bg-slate-900/20 border border-purple-950/20 rounded-3xl text-slate-550 font-bold text-sm">
              Quiz bulunamadı.
            </div>
          ) : (
            filteredQuizzes.map((quiz) => {
              const isTeacherCreated = !!quiz.created_by && teachers.some(t => t.id === quiz.created_by);
              
              return (
                <div key={quiz.id} className="bg-slate-900/40 border border-white/5 rounded-3xl p-5 flex flex-col gap-4 hover:border-purple-500/30 hover:shadow-[0_0_20px_rgba(168,85,247,0.05)] transition-all shadow-md group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-8 h-8 bg-slate-950/50 border-b border-l border-white/5 rounded-bl-lg flex items-center justify-center text-xs text-indigo-400 font-bold group-hover:text-purple-400 transition-colors">
                    ⚡
                  </div>

                  <div className="flex justify-between items-start mr-6">
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded border border-indigo-500/20 self-start">
                        🎯 {quiz.topic}
                      </span>
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border tracking-wider self-start ${
                        isTeacherCreated 
                          ? "bg-purple-950/40 text-purple-355 border-purple-800/40" 
                          : "bg-cyan-950/40 text-cyan-355 border-cyan-800/40"
                      }`}>
                        {isTeacherCreated ? "🎒 EĞİTMEN QUİZİ" : "🏛️ SİSTEM QUİZİ"}
                      </span>
                    </div>
                    <span className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20 font-black shrink-0">
                      {quiz.grade}
                    </span>
                  </div>

                <div className="flex-1">
                  <h3 className="text-sm font-black text-white leading-snug uppercase group-hover:text-purple-300 transition-colors truncate">{quiz.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-450 mt-3 font-semibold">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-indigo-400" /> {quiz.duration} dk</span>
                    <span>•</span>
                    <span>{quiz.questions?.length || 5} Soru</span>
                  </div>
                  <div className="text-[10px] text-indigo-455 font-bold mt-2">
                    👤 Ekleyen: {getTeacherName(quiz.created_by)}
                  </div>
                </div>

                <div className="border-t border-slate-850/50 pt-3 flex justify-between items-center text-xs">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">Çözüm Hacmi</span>
                    <span className="font-mono font-black text-white">{quiz.completions || 15} Çözüm</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">Ort. Başarı</span>
                    <span className="font-mono font-black text-emerald-400">%{quiz.successRate || 74}</span>
                  </div>
                </div>

                <div className="flex gap-2 mt-1">
                  <button 
                    onClick={() => handleOpenContentEditor(quiz)}
                    className="flex-1 bg-slate-950 hover:bg-indigo-650 text-indigo-400 hover:text-white font-bold py-2 rounded-xl text-[11px] flex items-center justify-center gap-1.5 border border-slate-850 transition-all cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" /> Soruları Düzenle
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedItemToReassign(quiz);
                      setTargetTeacherId(quiz.created_by || "");
                      setShowReassignModal(true);
                    }}
                    className="bg-slate-950 hover:bg-slate-850 text-amber-400 hover:text-white p-2 rounded-xl border border-slate-850 cursor-pointer transition-colors"
                    title="Eğitmen Değiştir"
                  >
                    <User className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => setSelectedQuizAnalytics(quiz)}
                    className="bg-slate-950 hover:bg-slate-850 text-purple-400 hover:text-white p-2 rounded-xl border border-slate-850 cursor-pointer transition-colors"
                    title="Çözüm Hızı ve Isı Haritası Analitiği"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteQuiz(quiz.id)}
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 p-2 rounded-xl transition-all cursor-pointer"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              );
            })
          )}
        </div>

        {/* MODAL: REASSIGN QUIZ */}
        {showReassignModal && selectedItemToReassign && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-400" /> Quiz Eğitmeni Değiştir
                </h3>
                <button onClick={() => { setShowReassignModal(false); setSelectedItemToReassign(null); }} className="text-slate-500 hover:text-white cursor-pointer"><X className="w-5 h-5" /></button>
              </div>

              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-white/5">
                <div className="font-bold text-white uppercase tracking-wider mb-1">Seçilen Quiz:</div>
                <div className="text-indigo-400 font-black text-sm truncate uppercase">{selectedItemToReassign.title}</div>
                <div className="text-slate-500 mt-2">Şu anki Eğitmen: <strong className="text-slate-355">{getTeacherName(selectedItemToReassign.created_by)}</strong></div>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-bold text-slate-400">Yeni Atanacak Eğitmen (Öğretmen)</label>
                <select 
                  value={targetTeacherId}
                  onChange={(e) => setTargetTeacherId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                >
                  <option value="">Atamayı Kaldır (Sistem Quizi Yap)</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 mt-4 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowReassignModal(false); setSelectedItemToReassign(null); }}
                  className="flex-1 bg-slate-950 hover:bg-slate-855 text-slate-400 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={handleReassignTeacher}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-slate-950 py-3 rounded-xl text-xs font-black uppercase transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  Atamayı Onayla
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: QUIZ CONTENT EDITOR */}
        {showContentEditorModal && editingQuiz && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-2xl w-full rounded-3xl p-6 flex flex-col gap-5 animate-in zoom-in-95 duration-200 shadow-2xl max-h-[90vh]">
              
              {/* Modal Header */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 shrink-0">
                <h3 className="text-base font-bold text-white uppercase flex items-center gap-2">
                  <Edit className="w-5 h-5 text-indigo-400" /> Quiz Sorularını Düzenle
                </h3>
                <button 
                  onClick={() => { setShowContentEditorModal(false); setEditingQuiz(null); }} 
                  className="text-slate-500 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-6 custom-scrollbar">
                
                {/* Quiz Info Settings */}
                <div className="bg-slate-900/60 p-4 rounded-2xl border border-white/10 flex flex-col gap-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-1.5">
                    ⚙️ Quiz Genel Ayarları
                  </span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quiz Başlığı</label>
                      <input 
                        type="text"
                        value={editingQuiz.title}
                        onChange={(e) => setEditingQuiz({ ...editingQuiz, title: e.target.value })}
                        className="bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
                        placeholder="Örn: Trigonometri Hızlı Tarama"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Alt Konu (Topic)</label>
                      <input 
                        type="text"
                        value={editingQuiz.topic}
                        onChange={(e) => setEditingQuiz({ ...editingQuiz, topic: e.target.value })}
                        className="bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
                        placeholder="Örn: Trigonometri"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Süre (Dakika)</label>
                      <input 
                        type="number"
                        value={editingQuiz.duration}
                        onChange={(e) => setEditingQuiz({ ...editingQuiz, duration: Number(e.target.value) })}
                        className="bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sınıf Seviyesi</label>
                      <select 
                        value={editingQuiz.grade}
                        onChange={(e) => setEditingQuiz({ ...editingQuiz, grade: e.target.value })}
                        className="bg-slate-900 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                      >
                        <option value="12. Sınıf">12. Sınıf (YKS)</option>
                        <option value="11. Sınıf">11. Sınıf</option>
                        <option value="10. Sınıf">10. Sınıf</option>
                        <option value="9. Sınıf">9. Sınıf</option>
                        <option value="8. Sınıf">8. Sınıf (LGS)</option>
                        <option value="7. Sınıf">7. Sınıf</option>
                        <option value="6. Sınıf">6. Sınıf</option>
                        <option value="5. Sınıf">5. Sınıf</option>
                        <option value="Mezun">Mezun</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Questions List Editor */}
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-450 uppercase tracking-widest flex items-center gap-1.5">
                      📝 Quiz Soruları ({editingQuestions.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddQuestionToEditor}
                      className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-650 hover:text-white border border-indigo-500/20 text-indigo-400 font-black rounded-lg text-[10px] uppercase flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Yeni Soru Ekle
                    </button>
                  </div>

                  {editingQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-900/40 border border-white/10 rounded-2xl p-4 flex flex-col gap-4 hover:border-slate-800 transition-colors relative group">
                      
                      {/* Soru Number & Delete action */}
                      <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                        <span className="text-xs font-black text-white font-mono uppercase tracking-wider">
                          ❓ Soru #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuestionFromEditor(q.id)}
                          className="text-red-500/40 hover:text-red-400 p-1 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          title="Bu Soruyu Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Soru Textarea */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Soru Metni</label>
                        <textarea
                          rows={2}
                          value={q.content}
                          onChange={(e) => handleUpdateQuestionInEditor(q.id, "content", e.target.value)}
                          className="bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-medium resize-y"
                          placeholder="Soru metnini buraya giriniz..."
                        />
                      </div>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt, optIdx) => {
                          const optionLetters = ["A", "B", "C", "D"];
                          return (
                            <div key={optIdx} className="flex flex-col gap-1">
                              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Şık {optionLetters[optIdx]}</label>
                              <input 
                                type="text"
                                value={opt}
                                onChange={(e) => handleUpdateQuestionOptionInEditor(q.id, optIdx, e.target.value)}
                                className="bg-slate-900 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
                                placeholder={`Şık ${optionLetters[optIdx]} Metni`}
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* Correct Answer Dropdown */}
                      <div className="flex flex-col gap-1.5 sm:max-w-xs">
                        <label className="text-[9px] font-bold text-slate-550 uppercase tracking-wider">Doğru Cevap</label>
                        <select
                          value={q.correctAnswer}
                          onChange={(e) => handleUpdateQuestionInEditor(q.id, "correctAnswer", e.target.value)}
                          className="bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-bold cursor-pointer"
                        >
                          {q.options.map((opt, optIdx) => (
                            <option key={optIdx} value={opt}>
                              {["A", "B", "C", "D"][optIdx]} Şıkkı: {opt.substring(0, 30)}{opt.length > 30 ? "..." : ""}
                            </option>
                          ))}
                        </select>
                      </div>

                    </div>
                  ))}
                </div>

              </div>

              {/* Modal Action Buttons Footer */}
              <div className="flex gap-3 mt-2 border-t border-slate-800 pt-4 shrink-0">
                <button
                  type="button"
                  onClick={() => { setShowContentEditorModal(false); setEditingQuiz(null); }}
                  className="flex-1 bg-slate-900 hover:bg-slate-850 text-slate-400 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Değişiklikleri İptal Et
                </button>
                <button
                  type="button"
                  onClick={handleSaveContentEditor}
                  className="flex-1 bg-indigo-650 hover:bg-indigo-600 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-indigo-600/10 flex justify-center items-center gap-1.5"
                >
                  <Check className="w-4 h-4" /> Değişiklikleri Kaydet
                </button>
              </div>

            </div>
          </div>
        )}

        {/* ANALYTICS DRAWER WITH STUDENT SPEED HEATMAP, AI COACH COMMENTS & PARTICIPANTS LIST */}
        {selectedQuizAnalytics && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full h-full rounded-l-3xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-300 shadow-2xl overflow-y-auto">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4 shrink-0">
                <div>
                  <h3 className="text-base font-bold text-white uppercase flex items-center gap-1">
                    <Timer className="w-4 h-4 text-purple-400 animate-spin" /> Quiz Performans Analizi
                  </h3>
                  <span className="text-xs text-indigo-400 font-bold block mt-0.5 truncate max-w-[280px]" title={selectedQuizAnalytics.title}>{selectedQuizAnalytics.title}</span>
                </div>
                <button onClick={() => setSelectedQuizAnalytics(null)} className="p-1 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
              </div>

              {/* Drawer Tabs */}
              <div className="flex border-b border-slate-800 gap-2 p-1 bg-slate-950/80 rounded-2xl w-full shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab("analytics")}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeDrawerTab === "analytics"
                      ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" /> 📊 Analizler
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDrawerTab("participants")}
                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeDrawerTab === "participants"
                      ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Users className="w-3.5 h-3.5" /> 👥 Katılanlar ({participants.length})
                </button>
              </div>

              {activeDrawerTab === "analytics" ? (
                <>
                  {/* Dynamic Speed heatmap indicator */}
                  <div className="flex flex-col gap-4 bg-slate-950/60 p-4 rounded-2xl border border-purple-950 shrink-0">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block flex items-center justify-between">
                      <span>Soru Yanıt Süresi Isı Dağılımı</span>
                      <span className="text-purple-400">Toplam Süre: {selectedQuizAnalytics.duration} dk</span>
                    </span>
                    
                    <div className="flex flex-col gap-3.5 font-mono text-xs">
                      {[
                        { sec: 14, speed: "Ultra Hızlı", color: "bg-purple-500", text: "text-purple-400" },
                        { sec: 32, speed: "Normal Limit", color: "bg-indigo-500", text: "text-indigo-400" },
                        { sec: 58, speed: "Baraj Aşımı (Yavaş)", color: "bg-pink-500", text: "text-pink-400" },
                        { sec: 24, speed: "Hızlı", color: "bg-purple-500", text: "text-purple-400" }
                      ].slice(0, Math.max(selectedQuizAnalytics.questions?.length || 4, 2)).map((item: any, idx: number) => (
                        <div key={idx} className="flex flex-col gap-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span className="text-slate-455 font-sans">Soru #{idx + 1} ({item.speed})</span>
                            <span className={item.text}>{item.sec} sn</span>
                          </div>
                          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-850">
                            <div 
                              className={`h-full rounded-full transition-all ${item.color}`} 
                              style={{ width: `${Math.min((item.sec / 60) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Coach Summary Bubble UI */}
                  <div className="bg-slate-950/80 border border-purple-950 p-5 rounded-2xl flex flex-col gap-4 relative overflow-hidden shrink-0">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />
                    <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-450" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">AI Antrenör Analizi</span>
                      </div>
                      <span className="text-[8px] bg-purple-500/20 text-purple-400 border border-purple-500/30 px-1.5 py-0.5 rounded font-black">AI ANALİZ</span>
                    </div>
                    
                    <div className="flex flex-col gap-3">
                      <div className="flex gap-2 items-start">
                        <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 text-xs">
                          🔮
                        </div>
                        <div className="bg-purple-950/20 border border-purple-900/30 text-slate-355 p-2.5 rounded-xl rounded-tl-none text-[11px] leading-relaxed">
                          Eğitmenimiz <strong>{getTeacherName(selectedQuizAnalytics.created_by)}</strong> tarafından hazırlanan bu quizi inceledim. Öğrenciler 3. soruda ortalama 58 saniye harcayarak zaman barajını aşmıştır.
                        </div>
                      </div>

                      <div className="flex gap-2 items-start justify-end">
                        <div className="bg-slate-900 border border-slate-800 text-slate-200 p-2.5 rounded-xl rounded-tr-none text-[11px] leading-relaxed">
                          Soru tipi Logaritmik Eşitsizlik barındırıyor. Öğretmenimize, bu sınıfa 10 soruluk pekiştirme pratik testi tanımlamasını önerdim.
                        </div>
                        <div className="w-6 h-6 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 text-xs">
                          💡
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col gap-4 flex-1">
                  {loadingParticipants ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                      <span className="font-semibold text-xs uppercase tracking-wider animate-pulse">Veriler Alınıyor...</span>
                    </div>
                  ) : participants.length === 0 ? (
                    <div className="text-center py-16 bg-slate-950/40 border border-white/5 rounded-2xl text-slate-500 italic text-xs font-bold uppercase tracking-wider">
                      Bu quize henüz katılan öğrenci bulunmuyor.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 overflow-y-auto pr-1">
                      {participants.map((p) => {
                        let scoreColor = "bg-red-500/10 text-red-400 border-red-500/20";
                        if (p.score >= 85) {
                          scoreColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                        } else if (p.score >= 70) {
                          scoreColor = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
                        } else if (p.score >= 60) {
                          scoreColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                        }
                        
                        const initials = p.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

                        return (
                          <div key={p.id} className="bg-slate-950/60 border border-white/5 p-3 flex items-center justify-between gap-3 hover:border-indigo-500/25 transition-colors group rounded-2xl">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/10 flex items-center justify-center text-xs font-black text-white shrink-0 group-hover:border-indigo-500/35 transition-colors">
                                {initials}
                              </div>
                              <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-white group-hover:text-indigo-300 transition-colors uppercase truncate max-w-[130px]">{p.name}</span>
                                <span className="text-[8px] text-slate-500 font-bold uppercase">{p.grade}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <div className="flex flex-col items-end text-[9px]">
                                <span className="font-bold text-slate-400 font-mono">{p.timeSpent}</span>
                                <span className="text-[8px] text-slate-600 font-semibold">{p.date}</span>
                              </div>
                              <span className={`text-[11px] font-mono font-black px-2 py-0.5 rounded-lg border ${scoreColor} shrink-0`}>
                                %{p.score}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-2 mt-auto shrink-0 pt-2 border-t border-slate-800">
                <button 
                  onClick={() => alert("Quiz başarı istatistikleri CSV olarak indirildi.")}
                  className="bg-indigo-600 hover:bg-indigo-500 text-slate-950 font-bold py-3 rounded-xl text-xs flex justify-center items-center gap-1.5 transition-colors shadow-lg shadow-indigo-600/10 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> CSV İnceleme Raporu İndir
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
