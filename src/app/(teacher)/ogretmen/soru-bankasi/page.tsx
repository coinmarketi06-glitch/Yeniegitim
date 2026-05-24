"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  SearchCode, Plus, Trash2, Edit, Save, X, Search, Filter,
  Play, BookOpen, AlertCircle, Award, Clock, Database, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface BankQuestion {
  id: string;
  topic: string;
  subTopic: string;
  difficulty: "Kolay" | "Orta" | "Zor";
  duration: number; // recommended time in seconds
  outcome: string; // kazanım
  type: string; // soru tipi: Çoktan Seçmeli, Doğru/Yanlış, Klasik
  content: string;
  explanation: string;
  videoUrl: string;
  options?: string[];
  correctAnswer?: string;
}

export default function TeacherQuestionBankPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<BankQuestion[]>([
    {
      id: "q-bank-1",
      topic: "Trigonometri",
      subTopic: "Yarım Açı Formülleri",
      difficulty: "Orta",
      duration: 90,
      outcome: "Trigonometrik özdeşlikleri kullanarak yarım açı değerlerini hesaplar.",
      type: "Çoktan Seçmeli",
      content: "sin(15) * cos(15) işleminin sonucu kaçtır?",
      options: ["1/4", "1/2", "sqrt(3)/4", "1"],
      correctAnswer: "1/4",
      explanation: "sin(2a) = 2*sin(a)*cos(a) yarım açı formülünü kullanırız. sin(15)*cos(15) = sin(30)/2 = (1/2)/2 = 1/4 olur.",
      videoUrl: "https://videos.fetih.edu/solutions/trig-yarim-aci-1.mp4"
    },
    {
      id: "q-bank-2",
      topic: "Logaritma",
      subTopic: "Logaritma Tanım Kümesi",
      difficulty: "Zor",
      duration: 120,
      outcome: "Logaritma fonksiyonunun tanım kümesindeki tamsayı değerlerini bulur.",
      type: "Çoktan Seçmeli",
      content: "f(x) = log_(x-3)(8-x) fonksiyonunun en geniş tanım kümesindeki tam sayıların toplamı kaçtır?",
      options: ["9", "11", "15", "18"],
      correctAnswer: "15",
      explanation: "Taban kuralı: x-3 > 0 ve x-3 != 1 => x > 3 ve x != 4. Üst kuralı: 8-x > 0 => x < 8. En geniş aralık: (3, 8) \\ {4}. Tam sayılar: 5, 6, 7. Toplam: 5+6+7 = 15.",
      videoUrl: "https://videos.fetih.edu/solutions/log-tanim-kumesi-zor.mp4"
    }
  ]);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("Tümü");
  const [selectedTopic, setSelectedTopic] = useState<string>("Tümü");

  // Form Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formTopic, setFormTopic] = useState("Trigonometri");
  const [formSubTopic, setFormSubTopic] = useState("");
  const [formDifficulty, setFormDifficulty] = useState<"Kolay" | "Orta" | "Zor">("Orta");
  const [formDuration, setFormDuration] = useState(90);
  const [formOutcome, setFormOutcome] = useState("");
  const [formType, setFormType] = useState("Çoktan Seçmeli");
  const [formContent, setFormContent] = useState("");
  const [formExplanation, setFormExplanation] = useState("");
  const [formVideoUrl, setFormVideoUrl] = useState("");
  const [formOptions, setFormOptions] = useState<string[]>(["", "", "", ""]);
  const [formCorrect, setFormCorrect] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch actual questions linked to teacher quizzes
        const { data: qData } = await supabase
          .from('questions')
          .select('*, quizzes!inner(created_by)');

        if (qData && qData.length > 0) {
          const mapped: BankQuestion[] = qData.map((q: any) => ({
            id: q.id,
            topic: q.topic || "Matematik",
            subTopic: q.subtopic || "Genel Müfredat",
            difficulty: (q.difficulty as any) || "Orta",
            duration: q.duration || 90,
            outcome: q.outcome || "Kazanım kazanılmış olur.",
            type: "Çoktan Seçmeli",
            content: q.content,
            options: Array.isArray(q.options) ? q.options : ["A", "B", "C", "D"],
            correctAnswer: q.correct_answer,
            explanation: q.explanation || "Çözüm açıklaması eklenmemiş.",
            videoUrl: q.video_url || ""
          }));
          setQuestions(prev => [...mapped, ...prev.filter(x => !mapped.some(m => m.id === x.id))]);
        }
      } catch (err) {
        console.error("Load questions error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleCreateQuestion = () => {
    if (!formContent || !formSubTopic || !formOutcome) {
      alert("Lütfen en azından Soru Metni, Alt Konu ve Kazanım alanlarını doldurun.");
      return;
    }

    const newQ: BankQuestion = {
      id: `q-bank-${Date.now()}`,
      topic: formTopic,
      subTopic: formSubTopic,
      difficulty: formDifficulty,
      duration: formDuration,
      outcome: formOutcome,
      type: formType,
      content: formContent,
      explanation: formExplanation,
      videoUrl: formVideoUrl || "https://videos.fetih.edu/solutions/mock-solution.mp4",
      options: formType === "Çoktan Seçmeli" ? [...formOptions] : undefined,
      correctAnswer: formCorrect || undefined
    };

    setQuestions([newQ, ...questions]);
    // Reset form
    setFormSubTopic("");
    setFormOutcome("");
    setFormContent("");
    setFormExplanation("");
    setFormVideoUrl("");
    setFormOptions(["", "", "", ""]);
    setFormCorrect("");
    setShowAddModal(false);
  };

  const handleDeleteQuestion = (id: string) => {
    if (confirm("Bu soruyu soru bankasından tamamen silmek istediğinize emin misiniz?")) {
      setQuestions(questions.filter(q => q.id !== id));
    }
  };

  // Filtered List
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.subTopic.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          q.outcome.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDifficulty = selectedDifficulty === "Tümü" || q.difficulty === selectedDifficulty;
    const matchesTopic = selectedTopic === "Tümü" || q.topic === selectedTopic;

    return matchesSearch && matchesDifficulty && matchesTopic;
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Soru bankası yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Soru Bankası</h1>
            <p className="text-xs text-slate-400 mt-1">Kendi soru havuzunuzu filtreleyin, çözümlü videolar ekleyin veya silin.</p>
          </div>
          <Button 
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Soru Ekle
          </Button>
        </header>

        {/* Filter bar card */}
        <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-lg">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-xl w-full md:max-w-md">
            <Search className="w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Konu, kazanım veya soru metni ara..."
              className="bg-transparent border-0 text-xs sm:text-sm text-slate-200 focus:outline-none w-full"
            />
          </div>

          <div className="flex flex-wrap gap-3.5 w-full md:w-auto">
            {/* Topic Filter */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-bold">Konu:</span>
              <select 
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-slate-350 focus:outline-none"
              >
                <option value="Tümü">Tümü</option>
                <option value="Trigonometri">Trigonometri</option>
                <option value="Logaritma">Logaritma</option>
                <option value="Limit">Limit</option>
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-bold">Zorluk:</span>
              <select 
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-lg py-1.5 px-3 text-slate-350 focus:outline-none"
              >
                <option value="Tümü">Tümü</option>
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </div>
          </div>
        </div>

        {/* Questions Grid list */}
        <div className="flex flex-col gap-4">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((q) => (
              <div key={q.id} className="bg-slate-900/30 border border-slate-850 rounded-2xl p-5 shadow-xl flex flex-col gap-4">
                
                {/* Meta details header */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold uppercase tracking-wider">
                    <span className="text-cyan-400 bg-cyan-950/20 border border-cyan-900/30 px-2.5 py-0.5 rounded-md">
                      {q.topic} • {q.subTopic}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-md border ${
                      q.difficulty === "Kolay" ? "bg-emerald-950/20 border-emerald-900/30 text-emerald-400" :
                      q.difficulty === "Orta" ? "bg-amber-950/20 border-amber-900/30 text-amber-400" :
                      "bg-red-950/20 border-red-900/30 text-red-400"
                    }`}>
                      {q.difficulty}
                    </span>
                    <span className="bg-slate-950 border border-slate-850 text-slate-400 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-600" /> {q.duration} Saniye
                    </span>
                  </div>

                  <button 
                    type="button" 
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Content body */}
                <div className="flex flex-col gap-2.5">
                  <p className="text-sm font-bold text-white leading-relaxed">{q.content}</p>
                  
                  {/* Question Options */}
                  {q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                          q.correctAnswer === opt 
                            ? "bg-emerald-950/25 border-emerald-500/30 text-emerald-350 font-semibold" 
                            : "bg-slate-950/40 border-slate-850 text-slate-400"
                        }`}>
                          <span className="font-bold uppercase tracking-wider text-[10px] text-slate-500">{String.fromCharCode(65 + oIdx)})</span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Outcome Tag info */}
                  <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-950/40 border border-slate-900 rounded-xl p-3 mt-2">
                    <Award className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span><span className="font-bold text-slate-300">Kazanım:</span> {q.outcome}</span>
                  </div>

                  {/* Solution block toggleable */}
                  <div className="border-t border-slate-850/50 mt-4 pt-3 flex flex-col gap-2.5">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Açıklamalı Çözüm & Çözüm Videosu</span>
                    <p className="text-xs text-slate-400 leading-relaxed italic">{q.explanation}</p>
                    
                    {q.videoUrl && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer w-max transition-colors">
                        <Play className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>Çözüm Videosunu İzle (Simülatör)</span>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ))
          ) : (
            <div className="text-center text-xs text-slate-500 py-16 bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
              <Database className="w-12 h-12 text-slate-700 mb-3" />
              <h3 className="text-sm font-bold text-slate-350">Eşleşen Soru Bulunamadı</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1.5">Arama sorgusunu veya filtreleri değiştirerek tekrar deneyebilirsiniz.</p>
            </div>
          )}
        </div>

      </div>

      {/* Add Soru Bankası Soru Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-350 flex flex-col">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-850 bg-slate-950/40">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" /> Soru Bankasına Ekle
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto max-h-[70vh]">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Konu</label>
                  <select 
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="Trigonometri">Trigonometri</option>
                    <option value="Logaritma">Logaritma</option>
                    <option value="Limit">Limit</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Alt Konu</label>
                  <input 
                    type="text" 
                    value={formSubTopic}
                    onChange={(e) => setFormSubTopic(e.target.value)}
                    placeholder="Örn: Toplam-Fark Formülleri"
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Zorluk</label>
                  <select 
                    value={formDifficulty}
                    onChange={(e) => setFormDifficulty(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="Kolay">Kolay</option>
                    <option value="Orta">Orta</option>
                    <option value="Zor">Zor</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Önerilen Süre (Sn)</label>
                  <input 
                    type="number" 
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Soru Tipi</label>
                  <select 
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="Çoktan Seçmeli">Çoktan Seçmeli</option>
                    <option value="Doğru/Yanlış">Doğru/Yanlış</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Kazanım Tanımı</label>
                <input 
                  type="text" 
                  value={formOutcome}
                  onChange={(e) => setFormOutcome(e.target.value)}
                  placeholder="Örn: Limit kurallarını kullanarak belirsizlik giderir."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Soru Kökü</label>
                <textarea 
                  rows={3} 
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Soru metnini giriniz..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none resize-none"
                />
              </div>

              {formType === "Çoktan Seçmeli" && (
                <div className="flex flex-col gap-2 bg-slate-950/30 border border-slate-850 p-3 rounded-xl">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Şıklar ve Doğru Cevap</span>
                  <div className="grid grid-cols-2 gap-3">
                    {formOptions.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-slate-600">{String.fromCharCode(65 + idx)})</span>
                        <input 
                          type="text" 
                          value={opt}
                          onChange={(e) => {
                            const updated = [...formOptions];
                            updated[idx] = e.target.value;
                            setFormOptions(updated);
                          }}
                          placeholder={`Seçenek ${String.fromCharCode(65 + idx)}`}
                          className="bg-slate-950 border border-slate-850 rounded-lg py-1 px-2 text-xs text-slate-200 focus:outline-none flex-1"
                        />
                        <input 
                          type="radio" 
                          name="correct" 
                          checked={formCorrect === opt && opt !== ""}
                          onChange={() => setFormCorrect(opt)}
                          className="accent-cyan-500 cursor-pointer w-4 h-4" 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Çözüm Açıklaması</label>
                <textarea 
                  rows={2} 
                  value={formExplanation}
                  onChange={(e) => setFormExplanation(e.target.value)}
                  placeholder="Yazılı çözüm aşamaları..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Çözüm Videosu URL (Opsiyonel)</label>
                <input 
                  type="url" 
                  value={formVideoUrl}
                  onChange={(e) => setFormVideoUrl(e.target.value)}
                  placeholder="https://videos.fetih.edu/solutions/..."
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                />
              </div>

            </div>

            <div className="px-6 py-4 border-t border-slate-850 bg-slate-950/40 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" className="text-slate-400" onClick={() => setShowAddModal(false)}>İptal</Button>
              <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleCreateQuestion}>
                Havuza Ekle
              </Button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
