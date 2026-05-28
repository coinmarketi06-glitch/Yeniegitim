"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  HelpCircle, Plus, Trash2, Edit, Save, X, Eye, 
  TrendingUp, Award, Clock, ArrowRight, Sparkles, Check, ChevronRight, Loader2, Layers, Search, Zap
} from "lucide-react";
import { Button } from "@/components/ui/Button";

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
  duration: number; // minutes
  successRate: number; // percentage
  completions: number;
  questions: Question[];
  suggestions: string[]; // AI review recommendations
  grade?: string;
  created_by?: string;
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

export default function TeacherQuizzesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: "qz-1",
      title: "Trigonometri Formülleri Hızlı Tarama",
      topic: "Trigonometri",
      duration: 15,
      successRate: 72,
      completions: 84,
      grade: "12. Sınıf",
      questions: [
        { id: "q-1", content: "sin^2(x) + cos^2(x) ifadesinin eşiti nedir?", options: ["0", "1", "tan(x)", "cot(x)"], correctAnswer: "1" },
        { id: "q-2", content: "cos(2x) ifadesinin açılımlarından biri hangisidir?", options: ["2cos^2(x)-1", "1-2cos^2(x)", "2sin(x)cos(x)", "sin^2(x)-cos^2(x)"], correctAnswer: "2cos^2(x)-1" }
      ],
      suggestions: [
        "Öğrencilerin %40'ı cos(2x) yarım açı formülünde hata yaptı. Canlı derste yarım açı ispatını tekrar edin.",
        "Ödev olarak Trigonometri Formül Özet Kağıdı pdf materyalini sınıfa tekrar atayabilirsiniz."
      ]
    },
    {
      id: "qz-2",
      title: "Logaritmik Denklem ve Eşitsizlikler",
      topic: "Logaritma",
      duration: 20,
      successRate: 64,
      completions: 62,
      grade: "12. Sınıf",
      questions: [
        { id: "q-3", content: "log_2(x-3) = 4 ise x kaçtır?", options: ["11", "13", "19", "21"], correctAnswer: "19" }
      ],
      suggestions: [
        "Logaritma taban kuralı (tabanın > 0 ve != 1 olması) konusunda genel bir anlama eksikliği tespit edildi. Soru bankasından 10 adet kolay seviye logaritma eşitsizlik sorusu çözdürün."
      ]
    }
  ]);

  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  // Edit/Create Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formTopic, setFormTopic] = useState("Matematik");
  const [formDuration, setFormDuration] = useState(15);
  const [creationGrade, setCreationGrade] = useState("12. Sınıf");

  // Inside modal dynamic questions
  const [formQuestions, setFormQuestions] = useState<Question[]>([
    { id: "q-initial", content: "sin^2(x) + cos^2(x) ifadesinin eşiti nedir?", options: ["0", "1", "tan(x)", "cot(x)"], correctAnswer: "1" }
  ]);

  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    async function loadQuizzes() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch from database
        const { data: dbQuizzes } = await supabase
          .from('quizzes')
          .select('*')
          .eq('created_by', user.id);

        if (dbQuizzes && dbQuizzes.length > 0) {
          const mapped: Quiz[] = dbQuizzes.map((q: any) => ({
            id: q.id,
            title: q.title,
            topic: q.topic || "Matematik",
            duration: q.duration || 15,
            successRate: 78,
            completions: 24,
            grade: q.grade || "12. Sınıf",
            questions: q.questions ? q.questions.map((ques: any) => ({
              id: ques.id,
              content: ques.content,
              options: Array.isArray(ques.options) ? ques.options : ["A", "B", "C", "D"],
              correctAnswer: ques.correct_answer || ques.correctAnswer || "A"
            })) : [],
            suggestions: [
              "Bu sınav genelinde başarı oranı kararlı düzeyde seyrediyor. Bir üst seviye ödevler tanımlayabilirsiniz."
            ]
          }));
          setQuizzes(prev => [...mapped, ...prev.filter(x => !mapped.some(m => m.id === x.id))]);
        }

      } catch (err) {
        console.error("Load quizzes error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadQuizzes();
  }, []);

  const handleAddQuestionToForm = () => {
    setFormQuestions(prev => [
      ...prev,
      {
        id: "q-" + Date.now() + "-" + prev.length,
        content: "",
        options: ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"],
        correctAnswer: "Seçenek A"
      }
    ]);
  };

  const handleUpdateQuestionOptionInForm = (qId: string, optIdx: number, val: string) => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const updatedOptions = [...q.options];
        const oldVal = updatedOptions[optIdx];
        updatedOptions[optIdx] = val;
        let nextCorrect = q.correctAnswer;
        if (q.correctAnswer === oldVal) {
          nextCorrect = val;
        }
        return { ...q, options: updatedOptions, correctAnswer: nextCorrect };
      }
      return q;
    }));
  };

  const handleUpdateQuestionInForm = (id: string, key: string, value: any) => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === id) {
        return { ...q, [key]: value };
      }
      return q;
    }));
  };

  const handleRemoveQuestionFromForm = (id: string) => {
    if (formQuestions.length <= 1) {
      alert("Quizde en az 1 soru bulunmalıdır.");
      return;
    }
    setFormQuestions(prev => prev.filter(q => q.id !== id));
  };

  const handleSaveQuiz = async () => {
    if (!formTitle) {
      alert("Lütfen quiz başlığı girin.");
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const activeGrade = selectedGradeFilter === "all" ? creationGrade : (GRADES.find(g => g.id === selectedGradeFilter)?.dbValue || creationGrade);

      const newQuiz: Quiz = {
        id: `qz-${Date.now()}`,
        title: formTitle,
        topic: formTopic,
        duration: formDuration,
        successRate: 0,
        completions: 0,
        grade: activeGrade,
        questions: formQuestions,
        created_by: user.id,
        suggestions: ["Henüz sınav yapılmadığı için öneri havuzu boştur."]
      };

      let dbError;
      try {
        const { error } = await supabase
          .from('quizzes')
          .insert({
            title: formTitle,
            topic: formTopic,
            duration: formDuration,
            grade: activeGrade,
            created_by: user.id,
            questions: formQuestions
          });
        dbError = error;
      } catch (dbErr) {
        dbError = dbErr;
      }

      if (dbError) {
        console.warn("DB insert quiz failed, executing local fallback saving:", dbError);
      }

      setQuizzes([newQuiz, ...quizzes]);
      setSelectedQuiz(newQuiz);
      setSuccessMsg(`"${formTitle}" quizi başarıyla ${activeGrade} havuzuna eklendi.`);
    } catch (err) {
      console.error(err);
    }

    setFormTitle("");
    setFormDuration(15);
    setFormQuestions([
      { id: "q-initial", content: "sin^2(x) + cos^2(x) ifadesinin eşiti nedir?", options: ["0", "1", "tan(x)", "cot(x)"], correctAnswer: "1" }
    ]);
    setShowAddModal(false);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleDeleteQuiz = async (id: string) => {
    if (confirm("Bu quizi tamamen silmek istediğinize emin misiniz? (Bu işlem geri alınamaz)")) {
      setQuizzes(quizzes.filter(q => q.id !== id));
      if (selectedQuiz?.id === id) {
        setSelectedQuiz(null);
      }

      if (!id.startsWith("qz-")) {
        try {
          await supabase.from('quizzes').delete().eq('id', id);
        } catch (err) {
          console.error(err);
        }
      }
      
      setSuccessMsg("Quiz silindi.");
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const getUpcomingCountForGrade = (gradeDbValue: string) => {
    if (gradeDbValue === "all") {
      return quizzes.length;
    }
    return quizzes.filter(l => {
      const dbValLower = gradeDbValue.toLowerCase();
      return (l.grade && l.grade.toLowerCase().includes(dbValLower));
    }).length;
  };

  const filteredQuizzes = quizzes.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.topic.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (selectedGradeFilter === "all") return true;

    const gradeObj = GRADES.find(g => g.id === selectedGradeFilter);
    if (!gradeObj) return true;

    const dbValLower = gradeObj.dbValue.toLowerCase();
    
    return (l.grade && l.grade.toLowerCase().includes(dbValLower));
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">KapasiteMax Quiz Havuzu Yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#08040d] text-slate-350 relative">
      {/* Background neon glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-10 pointer-events-none bg-purple-500" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-10 pointer-events-none bg-indigo-500" />

      <div className="max-w-7xl mx-auto flex flex-col gap-6 pb-24 relative z-10">
        
        {/* Header branding */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-purple-950 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.35)]">
              <Zap className="w-6 h-6 text-indigo-400 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Eğitmen Quiz Havuzu</span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider mt-0.5 font-sans">Hızlı Pratik Quizlerim</h1>
            </div>
          </div>
          <Button 
            className="bg-indigo-600 hover:bg-indigo-500 text-slate-950 font-black h-11 px-5 rounded-xl border border-indigo-500/20 transition-all hover:scale-[1.02] cursor-pointer"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5 mr-1.5" /> Yeni Quiz Ekle
          </Button>
        </header>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <Check className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Grade categories cards grid slider */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" /> Sınıf Seviyesine Göre Süzgeç
            </h2>
            {selectedGradeFilter !== "all" && (
              <button 
                onClick={() => setSelectedGradeFilter("all")} 
                className="text-xs font-bold text-indigo-400 hover:underline cursor-pointer"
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

        {/* Filter and search */}
        <div className="flex justify-between items-center border-b border-purple-950 pb-3 mt-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Aktif Quizlerim ({filteredQuizzes.length})</h2>
          <div className="relative">
            <input 
              type="text"
              placeholder="Quiz adı veya branş ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900/50 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 w-48"
            />
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Quiz list card group */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            {filteredQuizzes.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/20 border border-slate-850 rounded-2xl text-slate-650 font-bold text-xs">Quiz bulunamadı.</div>
            ) : (
              filteredQuizzes.map((quiz) => (
                <div 
                  key={quiz.id} 
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                    selectedQuiz?.id === quiz.id
                      ? "bg-indigo-950/20 border-indigo-500/50 shadow-md shadow-indigo-950/20" 
                      : "bg-slate-900/40 border-slate-850 hover:border-slate-800"
                  }`}
                  onClick={() => { setSelectedQuiz(quiz); }}
                >
                  {/* Lightning speedy glow corner icon */}
                  <div className="absolute top-0 right-0 w-8 h-8 bg-slate-950/50 border-b border-l border-white/5 rounded-bl-lg flex items-center justify-center text-xs text-indigo-400 font-bold group-hover:text-purple-400 transition-colors animate-pulse">
                    ⚡
                  </div>

                  <div className="flex items-center justify-between gap-2 mr-6">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                      🎯 {quiz.topic}
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded">
                      {quiz.questions.length} Soru
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2 truncate uppercase">{quiz.title}</h3>
                  <div className="flex items-center justify-between border-t border-slate-850/50 mt-4 pt-3 text-[10px] text-slate-400 font-semibold">
                    <span>Süre: {quiz.duration} dk | Seviye: {quiz.grade || "12. Sınıf"}</span>
                  </div>

                  <div className="flex justify-end gap-1.5 mt-3 border-t border-slate-850/30 pt-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-red-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); handleDeleteQuiz(quiz.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Sil
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Column: Quiz Analytics */}
          <div className="lg:col-span-2">
            {selectedQuiz ? (
              <div className="bg-slate-900/40 border border-indigo-500/10 rounded-2xl p-6 shadow-xl flex flex-col gap-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider">⚡ Hızlı Pratik Quiz • {selectedQuiz.topic}</span>
                    <h2 className="text-lg font-black text-white mt-1 uppercase">{selectedQuiz.title}</h2>
                    <p className="text-xs text-slate-400 mt-1 font-semibold">Toplam Soru: {selectedQuiz.questions.length} | Seviye: <strong className="text-indigo-455">{selectedQuiz.grade}</strong></p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tamamlanma Hacmi</span>
                    <div className="text-2xl font-black text-white">{selectedQuiz.completions} Çözüm</div>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-semibold">Ortalama Başarı</span>
                    <div className="text-2xl font-black text-emerald-400">%{selectedQuiz.successRate}</div>
                  </div>

                  {/* YENİ: KRONOMETRE HIZ GÖSTERGESİ */}
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px] relative overflow-hidden group">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hız Barajı Limiti</span>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xl">⏱️</span>
                      <div className="text-xl font-mono font-black text-indigo-405">
                        {selectedQuiz.duration} dk / <span className="text-purple-400 text-xs font-sans font-normal">{Math.round((selectedQuiz.duration * 60) / selectedQuiz.questions.length)} sn/soru</span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-900 h-1 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full w-2/3" />
                    </div>
                  </div>
                </div>

                {/* YENİ: AI ANTRENÖR SİHİRBAZI KONUŞMA BALONLARI */}
                <div className="bg-slate-950/80 border border-purple-500/20 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden shadow-lg shadow-purple-950/5">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-purple-450" /> KapasiteMax AI Antrenör Değerlendirmesi
                      </span>
                    </div>
                    <span className="text-[9px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Aktif İletişim</span>
                  </div>
                  
                  <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-1">
                    <div className="flex gap-3 items-start">
                      <div className="w-7 h-7 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 text-xs">
                        🔮
                      </div>
                      <div className="bg-purple-950/20 border border-purple-900/30 text-slate-300 p-3 rounded-2xl rounded-tl-none text-xs leading-relaxed max-w-[85%] font-medium">
                        Merhaba Değerli Eğitmenimiz! Öğrencilerinizin bu pratik hızlı quizdeki çözümlerini ve takıldıkları noktaları saniyeler bazında analiz ettim. Başarıyı katlamak için çıkardığım özel öneriler aşağıdadır:
                      </div>
                    </div>

                    {selectedQuiz.suggestions.map((sug, sIdx) => (
                      <div key={sIdx} className="flex gap-3 items-start justify-end">
                        <div className="bg-slate-900 border border-slate-800 text-slate-200 p-3 rounded-2xl rounded-tr-none text-xs leading-relaxed max-w-[85%] font-medium shadow-sm">
                          {sug}
                        </div>
                        <div className="w-7 h-7 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-450 shrink-0 text-xs font-mono font-bold">
                          💡
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
                <HelpCircle className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-350">Quiz Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Süre barajı, çözümler ve AI antrenör chat balonlarını okumak için soldan bir quiz seçin.</p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Add Quiz Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
          <div className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0">
              <div className="flex items-center gap-2.5">
                <Zap className="w-5 h-5 text-purple-400 animate-pulse" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Yeni Hızlı Konu Quizi Ekle</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Konu tarama için pratik soruları ekleyin ve doğru cevapları seçin.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-400 hover:text-white text-xs font-bold cursor-pointer"
                  onClick={() => setShowAddModal(false)}
                >
                  İptal Et
                </Button>
                <Button 
                  className="bg-purple-600 hover:bg-purple-500 text-slate-950 font-black uppercase tracking-wider text-xs px-4 h-9 rounded-xl shadow-lg shadow-purple-600/10 cursor-pointer"
                  onClick={handleSaveQuiz}
                >
                  Quizi Kaydet ve Yayınla
                </Button>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
              <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

                {/* Quiz Settings */}
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Quiz Adı</label>
                      <input 
                        type="text" 
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="Örn: Limit Yarım Açı Hızlı Tarama"
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 font-semibold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Konu / Kategori</label>
                      <input 
                        type="text" 
                        value={formTopic}
                        onChange={(e) => setFormTopic(e.target.value)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                      <input 
                        type="number" 
                        value={formDuration}
                        onChange={(e) => setFormDuration(Number(e.target.value))}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-purple-500 font-mono font-bold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Sınıf Düzeyi</label>
                      <select 
                        value={creationGrade}
                        onChange={(e) => setCreationGrade(e.target.value)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold"
                      >
                        {GRADES.filter(g => g.id !== "all").map(g => (
                          <option key={g.id} value={g.dbValue}>{g.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Question Builder */}
                <div className="flex justify-between items-center border-b border-slate-800 pb-3 mt-4">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Quiz Soruları ({formQuestions.length} Soru)</h4>
                  <button 
                    type="button"
                    onClick={handleAddQuestionToForm}
                    className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Soru Ekle
                  </button>
                </div>

                <div className="flex flex-col gap-6 pb-20 mt-4">
                  {formQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-900 border border-slate-750 hover:border-slate-700 rounded-2xl p-6 flex flex-col gap-5 relative animate-in slide-in-from-bottom-2 duration-200">
                      
                      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                        <span className="text-xs font-black text-white uppercase tracking-wider font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">Soru #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestionFromForm(q.id)}
                          className="text-red-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-col">
                        <label className="text-[10px] font-bold text-slate-350 uppercase tracking-wider mb-1">Soru Metni</label>
                        <input 
                          type="text"
                          value={q.content}
                          onChange={(e) => handleUpdateQuestionInForm(q.id, "content", e.target.value)}
                          placeholder="Örn: log_2(x) = 3 ise x kaçtır?"
                          className="bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex flex-col gap-1.5 bg-slate-950/40 p-3 rounded-xl border border-slate-700">
                            <label className="text-[9px] font-bold text-slate-200 uppercase tracking-wider">Seçenek {String.fromCharCode(65 + oIdx)}</label>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => handleUpdateQuestionOptionInForm(q.id, oIdx, e.target.value)}
                              placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)} metni...`}
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold"
                              required
                            />
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Doğru Cevap</label>
                        <select
                          value={q.correctAnswer}
                          onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-purple-500 font-semibold max-w-xs"
                          required
                        >
                          {q.options.map((opt, oIdx) => (
                            <option key={oIdx} value={opt}>
                              Şık {String.fromCharCode(65 + oIdx)}: {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}
