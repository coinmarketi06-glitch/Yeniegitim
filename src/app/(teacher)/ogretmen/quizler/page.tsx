"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  HelpCircle, Plus, Trash2, Edit, Save, X, Eye, 
  TrendingUp, Award, Clock, ArrowRight, Sparkles, Check, ChevronRight, Loader2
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
}

export default function TeacherQuizzesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: "qz-1",
      title: "Trigonometri Formülleri Hızlı Tarama",
      topic: "Trigonometri",
      duration: 15,
      successRate: 72,
      completions: 84,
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
      questions: [
        { id: "q-3", content: "log_2(x-3) = 4 ise x kaçtır?", options: ["11", "13", "19", "21"], correctAnswer: "19" }
      ],
      suggestions: [
        "Logaritma taban kuralı (tabanın > 0 ve != 1 olması) konusunda genel bir anlama eksikliği tespit edildi. Soru bankasından 10 adet kolay seviye logaritma eşitsizlik sorusu çözdürün."
      ]
    }
  ]);

  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);

  // Edit/Create state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editTopic, setEditTopic] = useState("");
  const [editDuration, setEditDuration] = useState(15);
  const [editQuestions, setEditQuestions] = useState<Question[]>([]);

  // Add question inside edit state
  const [newQContent, setNewQContent] = useState("");
  const [newQOpts, setNewQOpts] = useState<string[]>(["", "", "", ""]);
  const [newQCorrect, setNewQCorrect] = useState("");

  useEffect(() => {
    async function loadQuizzes() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch from actual database quizzes
        const { data: dbQuizzes } = await supabase
          .from('quizzes')
          .select('*, questions(*)')
          .eq('created_by', user.id);

        if (dbQuizzes && dbQuizzes.length > 0) {
          const mapped: Quiz[] = dbQuizzes.map((q: any) => ({
            id: q.id,
            title: q.title,
            topic: q.topic || "Matematik",
            duration: q.duration || 15,
            successRate: 78,
            completions: 24,
            questions: q.questions ? q.questions.map((ques: any) => ({
              id: ques.id,
              content: ques.content,
              options: Array.isArray(ques.options) ? ques.options : ["A", "B", "C", "D"],
              correctAnswer: ques.correct_answer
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

  const handleOpenEdit = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setEditTitle(quiz.title);
    setEditTopic(quiz.topic);
    setEditDuration(quiz.duration);
    setEditQuestions(quiz.questions || []);
    setIsEditing(true);
  };

  const handleCreateQuiz = () => {
    const newQuiz: Quiz = {
      id: `qz-${Date.now()}`,
      title: "Hızlı Konu Tarama Quizi",
      topic: "Matematik",
      duration: 15,
      successRate: 0,
      completions: 0,
      questions: [],
      suggestions: ["Henüz sınav yapılmadığı için öneri havuzu boştur."]
    };
    setQuizzes([newQuiz, ...quizzes]);
    handleOpenEdit(newQuiz);
  };

  const handleAddQuestion = () => {
    if (!newQContent.trim() || !newQCorrect) {
      alert("Lütfen soru kökü girin ve doğru şıkkı işaretleyin.");
      return;
    }
    if (newQOpts.some(o => !o.trim())) {
      alert("Lütfen tüm seçenekleri doldurun.");
      return;
    }

    const newQ: Question = {
      id: `q-${Date.now()}`,
      content: newQContent,
      options: [...newQOpts],
      correctAnswer: newQCorrect
    };

    setEditQuestions([...editQuestions, newQ]);
    setNewQContent("");
    setNewQOpts(["", "", "", ""]);
    setNewQCorrect("");
  };

  const handleRemoveQuestion = (qId: string) => {
    setEditQuestions(editQuestions.filter(q => q.id !== qId));
  };

  const handleSaveQuiz = () => {
    if (!selectedQuiz) return;
    const updated = quizzes.map(q => {
      if (q.id === selectedQuiz.id) {
        return {
          ...q,
          title: editTitle,
          topic: editTopic,
          duration: editDuration,
          questions: editQuestions
        };
      }
      return q;
    });
    setQuizzes(updated);
    setIsEditing(false);
    setSelectedQuiz(null);
  };

  const handleDeleteQuiz = (id: string) => {
    if (confirm("Bu quizi tamamen silmek istediğinize emin misiniz?")) {
      setQuizzes(quizzes.filter(q => q.id !== id));
      if (selectedQuiz?.id === id) {
        setSelectedQuiz(null);
        setIsEditing(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Quiz modülü yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Hızlı Quizler</h1>
            <p className="text-xs text-slate-400 mt-1">Konu tarama testleri hazırlayın, silme ve düzenleme işlemlerini yönetin.</p>
          </div>
          <Button 
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
            onClick={handleCreateQuiz}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Quiz Oluştur
          </Button>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Quiz list card group */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Aktif Quizlerim ({quizzes.length})</h2>
            
            <div className="flex flex-col gap-3">
              {quizzes.map((quiz) => (
                <div 
                  key={quiz.id} 
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedQuiz?.id === quiz.id && !isEditing
                      ? "bg-cyan-950/20 border-cyan-500/50 shadow-md shadow-cyan-950/20" 
                      : "bg-slate-900/40 border-slate-850 hover:border-slate-800"
                  }`}
                  onClick={() => { setSelectedQuiz(quiz); setIsEditing(false); }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                      {quiz.topic}
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-500 bg-slate-950 border border-slate-850 px-2 py-0.5 rounded">
                      {quiz.questions.length} Soru
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2 truncate">{quiz.title}</h3>
                  <div className="flex items-center justify-between border-t border-slate-850/50 mt-4 pt-3 text-[10px] text-slate-400">
                    <span className="font-semibold">{quiz.duration} Dakika</span>
                    <span className="text-cyan-400 font-bold">{quiz.completions} Çözüm</span>
                  </div>

                  <div className="flex justify-end gap-1.5 mt-3 border-t border-slate-850/30 pt-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-slate-400 hover:text-white"
                      onClick={(e) => { e.stopPropagation(); handleOpenEdit(quiz); }}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" /> Düzenle
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-red-400 hover:bg-red-500/10 hover:text-red-300"
                      onClick={(e) => { e.stopPropagation(); handleDeleteQuiz(quiz.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Sil
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Quiz Analytics OR Quiz Builder editor */}
          <div className="lg:col-span-2">
            
            {/* View 1: Quiz Editor mode */}
            {isEditing && selectedQuiz ? (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-5">
                <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                  <h3 className="text-sm font-bold text-white">Quiz Yapılandırıcı</h3>
                  <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleSaveQuiz}>
                    <Save className="w-3.5 h-3.5 mr-1" /> Kaydet ve Kapat
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400">Quiz Adı</label>
                    <input 
                      type="text" 
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-400">Konu</label>
                    <input 
                      type="text" 
                      value={editTopic}
                      onChange={(e) => setEditTopic(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Soru ekleme alt paneli */}
                <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex flex-col gap-3">
                  <h4 className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Quize Çoktan Seçmeli Soru Ekle
                  </h4>

                  <input 
                    type="text" 
                    value={newQContent}
                    onChange={(e) => setNewQContent(e.target.value)}
                    placeholder="Soru metnini buraya giriniz..."
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />

                  <div className="grid grid-cols-2 gap-3.5">
                    {newQOpts.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{String.fromCharCode(65 + oIdx)})</span>
                        <input 
                          type="text" 
                          value={opt}
                          onChange={(e) => {
                            const updated = [...newQOpts];
                            updated[oIdx] = e.target.value;
                            setNewQOpts(updated);
                          }}
                          placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)}`}
                          className="bg-slate-950 border border-slate-850 rounded-xl py-1.5 px-3 text-xs text-slate-200 focus:outline-none flex-1"
                        />
                        <button 
                          type="button"
                          onClick={() => setNewQCorrect(opt)}
                          className={`w-6 h-6 rounded flex items-center justify-center border transition-all ${
                            newQCorrect === opt && opt !== "" 
                              ? "bg-cyan-950 text-cyan-400 border-cyan-500" 
                              : "bg-slate-900 text-slate-600 border-slate-800"
                          }`}
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <Button size="sm" className="bg-slate-900 border border-slate-800 text-slate-200 mt-2 font-bold w-max" onClick={handleAddQuestion}>
                    Soru Havuzuna Ekle
                  </Button>
                </div>

                {/* Eklenen Soruların Listesi */}
                <div className="flex flex-col gap-2.5">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mevcut Sorular ({editQuestions.length})</h4>
                  {editQuestions.map((q, idx) => (
                    <div key={q.id} className="p-3 bg-slate-950/20 border border-slate-850/50 rounded-xl flex justify-between items-start text-xs gap-4">
                      <div className="flex flex-col gap-1 min-w-0">
                        <span className="font-semibold text-slate-200 truncate">{idx + 1}. {q.content}</span>
                        <span className="text-[10px] text-emerald-400 font-bold">Doğru Şık: {q.correctAnswer}</span>
                      </div>
                      <button type="button" className="text-red-400 hover:text-red-300" onClick={() => handleRemoveQuestion(q.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

              </div>
            ) : selectedQuiz ? (
              
              /* View 2: Quiz Analytics mode */
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-6 animate-in fade-in duration-200">
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{selectedQuiz.topic} Konusu</span>
                    <h2 className="text-lg font-black text-white mt-1">{selectedQuiz.title}</h2>
                    <p className="text-xs text-slate-400 mt-1">Süre: {selectedQuiz.duration} dakika | Toplam Soru: {selectedQuiz.questions.length}</p>
                  </div>
                  <Button 
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-350 text-xs shrink-0 font-semibold"
                    onClick={() => handleOpenEdit(selectedQuiz)}
                  >
                    Quizi Düzenle
                  </Button>
                </div>

                {selectedQuiz.completions > 0 ? (
                  <>
                    {/* Performance metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tamamlanma Hacmi</span>
                        <div className="text-2xl font-black text-white">{selectedQuiz.completions} Çözüm</div>
                      </div>

                      <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-semibold">Ortalama Başarı</span>
                        <div className="text-2xl font-black text-emerald-400">%{selectedQuiz.successRate}</div>
                      </div>
                    </div>

                    {/* AI Review Suggestions (Tekrar Önerileri) */}
                    <div className="bg-slate-950/50 border border-slate-850 rounded-2xl p-5 flex flex-col gap-3">
                      <h3 className="text-xs font-bold text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" /> Akıllı Tekrar Önerileri (Eğitmen Yapay Zekası)
                      </h3>

                      <div className="flex flex-col gap-2.5">
                        {selectedQuiz.suggestions.map((sug, sIdx) => (
                          <div key={sIdx} className="flex gap-3 text-xs leading-relaxed text-slate-350 bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                            <span className="w-5 h-5 rounded-full bg-cyan-950/40 border border-cyan-900/50 flex items-center justify-center font-bold text-[10px] text-cyan-400 shrink-0">
                              {sIdx + 1}
                            </span>
                            <p>{sug}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-xs text-slate-500 py-12 bg-slate-950/20 border border-dashed border-slate-850 rounded-xl">
                    Bu quiz henüz çözülmedi. İnceleme önerileri ve başarı oranları ilk çözümlerden sonra hesaplanacaktır.
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
                <HelpCircle className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-300">Quiz Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Çoktan seçmeli sorular eklemek, silmek ve zayıf konulara göre sistemin ürettiği tekrar önerilerini okumak için soldan bir quiz seçin.</p>
              </div>
            )}

          </div>

        </div>

      </div>
    </main>
  );
}
