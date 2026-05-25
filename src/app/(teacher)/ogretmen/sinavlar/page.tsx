"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Plus, Target, CheckCircle2, AlertCircle, BarChart3, 
  Trash2, Edit, Play, Save, X, Eye, TrendingUp, HelpCircle, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Exam {
  id: string;
  title: string;
  category: string;
  type: "LGS" | "YKS";
  duration: number; // minutes
  status: "Yayında" | "Taslak";
  avgScore: number;
  completedCount: number;
  questionAnalysis: { qNo: number; successRate: number; topic: string }[];
}

export default function TeacherExamsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<Exam[]>([
    {
      id: "ex-1",
      title: "Fetih Matematik LGS Deneme 1",
      category: "Matematik",
      type: "LGS",
      duration: 135,
      status: "Yayında",
      avgScore: 78.4,
      completedCount: 142,
      questionAnalysis: [
        { qNo: 1, successRate: 92, topic: "Sayı Kümeleri" },
        { qNo: 2, successRate: 85, topic: "Rasyonel Sayılar" },
        { qNo: 3, successRate: 48, topic: "Köklü İfadeler (Kritik)" },
        { qNo: 4, successRate: 72, topic: "Mutlak Değer" },
        { qNo: 5, successRate: 35, topic: "Problemler - Kar/Zarar" }
      ]
    },
    {
      id: "ex-2",
      title: "Fetih Matematik YKS Deneme 2",
      category: "Matematik",
      type: "YKS",
      duration: 180,
      status: "Taslak",
      avgScore: 0,
      completedCount: 0,
      questionAnalysis: []
    }
  ]);

  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  
  // Modal/Add states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Matematik");
  const [formType, setFormType] = useState<"LGS" | "YKS">("LGS");
  const [formDuration, setFormDuration] = useState(135);
  const [formStatus, setFormStatus] = useState<"Yayında" | "Taslak">("Taslak");

  useEffect(() => {
    async function loadExams() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch exam records from DB if available, merge with mock
        const { data: quizData } = await supabase
          .from('quizzes')
          .select('*')
          .eq('created_by', user.id);

        if (quizData && quizData.length > 0) {
          const mapped: Exam[] = quizData.map((q: any) => ({
            id: q.id,
            title: q.title,
            category: q.topic || "Matematik",
            type: (q.title || "").toLowerCase().includes("yks") || (q.title || "").toLowerCase().includes("ayt") ? "YKS" : "LGS",
            duration: q.duration || 135,
            status: "Yayında",
            avgScore: 72.5,
            completedCount: 42,
            questionAnalysis: [
              { qNo: 1, successRate: 88, topic: "Temel Kavramlar" },
              { qNo: 2, successRate: 74, topic: "Modüler Aritmetik" }
            ]
          }));
          setExams(prev => [...mapped, ...prev.filter(x => !mapped.some(m => m.id === x.id))]);
        }
      } catch (err) {
        console.error("Error loading exams details:", err);
      } finally {
        setLoading(false);
      }
    }
    loadExams();
  }, []);

  const handleCreateExam = () => {
    if (!formTitle) {
      alert("Lütfen sınav başlığı girin.");
      return;
    }

    const newExam: Exam = {
      id: `ex-${Date.now()}`,
      title: formTitle,
      category: formCategory,
      type: formType,
      duration: formDuration,
      status: formStatus,
      avgScore: 0,
      completedCount: 0,
      questionAnalysis: []
    };

    setExams([newExam, ...exams]);
    setFormTitle("");
    setFormDuration(135);
    setFormStatus("Taslak");
    setShowAddModal(false);
    setSelectedExam(newExam);
  };

  const handleToggleStatus = (id: string) => {
    setExams(exams.map(ex => {
      if (ex.id === id) {
        const next = ex.status === "Yayında" ? "Taslak" : "Yayında";
        return { ...ex, status: next as any };
      }
      return ex;
    }));
    if (selectedExam?.id === id) {
      setSelectedExam(prev => prev ? { ...prev, status: prev.status === "Yayında" ? "Taslak" : "Yayında" } : null);
    }
  };

  const handleDeleteExam = (id: string) => {
    if (confirm("Bu sınavı tamamen silmek istediğinize emin misiniz?")) {
      setExams(exams.filter(ex => ex.id !== id));
      if (selectedExam?.id === id) setSelectedExam(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Sınav motoru yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Sınav Havuzu</h1>
            <p className="text-xs text-slate-400 mt-1">Süreli LGS/YKS deneme sınavları oluşturun, başarı ve kazanım analitiklerini görüntüleyin.</p>
          </div>
          <Button 
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-4 h-4 mr-1.5" /> Sınav Oluştur
          </Button>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Exams Listing */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Aktif Sınavlar ({exams.length})</h2>
            
            <div className="flex flex-col gap-3">
              {exams.map((exam) => (
                <div 
                  key={exam.id} 
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedExam?.id === exam.id 
                      ? "bg-cyan-950/20 border-cyan-500/50 shadow-md shadow-cyan-950/20" 
                      : "bg-slate-900/40 border-slate-850 hover:border-slate-800"
                  }`}
                  onClick={() => setSelectedExam(exam)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                      {exam.category} • {exam.type}
                    </span>
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleToggleStatus(exam.id); }}
                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded transition-all ${
                        exam.status === "Yayında" 
                          ? "bg-emerald-950/50 border border-emerald-900/40 text-emerald-400" 
                          : "bg-slate-950 border border-slate-800 text-slate-500 hover:border-slate-700"
                      }`}
                    >
                      {exam.status}
                    </button>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2 truncate">{exam.title}</h3>
                  <div className="flex items-center justify-between border-t border-slate-850/50 mt-4 pt-3 text-[10px] text-slate-400">
                    <span className="font-semibold">{exam.duration} Dakika</span>
                    <span className="text-cyan-400 font-bold">{exam.completedCount} Çözüm</span>
                  </div>

                  <div className="flex justify-end gap-1.5 mt-3 border-t border-slate-850/30 pt-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-red-400 hover:bg-red-500/10 hover:text-red-300"
                      onClick={(e) => { e.stopPropagation(); handleDeleteExam(exam.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Sil
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Statistics & Question-by-question correctness analysis */}
          <div className="lg:col-span-2">
            {selectedExam ? (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
                
                {/* Exam Title Block */}
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{selectedExam.category} • {selectedExam.type} Denemesi</span>
                    <h2 className="text-lg font-black text-white mt-1">{selectedExam.title}</h2>
                    <p className="text-xs text-slate-400 mt-1.5">Süre: {selectedExam.duration} dakika | Durum: <span className="font-semibold text-cyan-400">{selectedExam.status}</span></p>
                  </div>
                  <Button 
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-350 text-xs shrink-0"
                    onClick={() => handleToggleStatus(selectedExam.id)}
                  >
                    Yayın Durumunu Değiştir
                  </Button>
                </div>

                {/* Score & analytics cards */}
                {selectedExam.completedCount > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      
                      <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Katılan Öğrenci</span>
                        <div className="text-2xl font-black text-white">{selectedExam.completedCount}</div>
                      </div>

                      <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ortalama Puan / Net</span>
                        <div className="text-2xl font-black text-emerald-400">%{selectedExam.avgScore}</div>
                      </div>

                      <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Otomatik Puanlama</span>
                        <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/30 border border-cyan-900/40 px-2 py-0.5 rounded mt-1.5 w-max">
                          Aktif (Anlık)
                        </span>
                      </div>

                    </div>

                    {/* Soru Bazlı Analiz (Question-by-Question Correctness) */}
                    <div className="flex flex-col gap-4">
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-cyan-400" /> Soru Bazlı Doğruluk Analizi
                      </h3>

                      <div className="flex flex-col gap-3">
                        {selectedExam.questionAnalysis.map((item) => (
                          <div key={item.qNo} className="p-3 bg-slate-950/30 border border-slate-850/50 rounded-xl flex flex-col gap-2">
                            <div className="flex justify-between items-center text-xs font-semibold">
                              <span className="text-slate-200">Soru {item.qNo} - <span className="text-slate-400 font-normal">{item.topic}</span></span>
                              <span className={`text-[10px] font-bold ${
                                item.successRate >= 75 ? "text-emerald-400" :
                                item.successRate >= 50 ? "text-amber-400" : "text-red-400"
                              }`}>
                                Doğru: %{item.successRate}
                              </span>
                            </div>

                            {/* Correctness progress bar */}
                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  item.successRate >= 75 ? "bg-emerald-500" :
                                  item.successRate >= 50 ? "bg-amber-500" : "bg-red-500"
                                }`} 
                                style={{ width: `${item.successRate}%` }} 
                              />
                            </div>
                            
                            {item.successRate < 50 && (
                              <div className="flex items-center gap-1 text-[9px] text-red-400/80 font-medium">
                                <AlertCircle className="w-3 h-3 shrink-0" /> Kritik başarı oranı: Konunun tekrar gözden geçirilmesi önerilir.
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-xs text-slate-500 py-12 bg-slate-950/20 border border-dashed border-slate-850 rounded-xl">
                    Bu sınav henüz hiçbir öğrenci tarafından tamamlanmadı. Sınav yayına girdikten sonra istatistikler burada listelenecektir.
                  </div>
                )}

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
                <FileText className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-300">Sınav Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Süre barajı, ortalama netler ve soru analizlerini incelemek için soldan bir deneme sınavı seçin veya yeni sınav oluşturun.</p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-350">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-850 bg-slate-950/40">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" /> Yeni Sınav Oluştur
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Sınav Başlığı</label>
                <input 
                  type="text" 
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Örn: YKS Matematik Denemesi 3"
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Kategori</label>
                  <select 
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Matematik">Matematik</option>
                    <option value="Fizik">Fizik</option>
                    <option value="Kimya">Kimya</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Sınav Tipi</label>
                  <select 
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="LGS">LGS</option>
                    <option value="YKS">YKS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Süre (Dakika)</label>
                  <input 
                    type="number" 
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Durum</label>
                  <select 
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Taslak">Taslak (Gizli)</option>
                    <option value="Yayında">Yayında (Aktif)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-850 bg-slate-950/40 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" className="text-slate-400" onClick={() => setShowAddModal(false)}>İptal</Button>
              <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleCreateExam}>
                Oluştur
              </Button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
