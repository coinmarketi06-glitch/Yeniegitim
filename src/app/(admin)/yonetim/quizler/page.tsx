"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  HelpCircle, Plus, Search, Edit3, Trash2, Clock, 
  BarChart3, Award, CheckCircle, X, ChevronRight, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function QuizzesPage() {
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Create / Edit Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<any | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("20");
  const [questionsCount, setQuestionsCount] = useState("10");

  // Analytics Drawer
  const [selectedQuizAnalytics, setSelectedQuizAnalytics] = useState<any | null>(null);

  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

  const mockQuizzes = [
    { id: "qz-1", title: "Üslü Sayılar Temel Kavramlar", subject: "Matematik", duration: 15, questions_count: 10, solved_count: 840, avg_score: "%78.5", question_analytics: [92, 85, 78, 62, 80, 54, 70, 88, 90, 86] },
    { id: "qz-2", title: "Elektrostatik - Yük Dağılımı & Kuvvet", subject: "Fizik", duration: 25, questions_count: 12, solved_count: 520, avg_score: "%64.2", question_analytics: [80, 72, 60, 48, 55, 68, 70, 82, 58, 62, 74, 80] },
    { id: "qz-3", title: "Kimyasal Türler Arası Etkileşimler", subject: "Kimya", duration: 20, questions_count: 10, solved_count: 430, avg_score: "%71.8", question_analytics: [85, 80, 74, 62, 70, 76, 68, 72, 80, 78] }
  ];

  useEffect(() => {
    async function loadQuizzes() {
      setLoading(true);
      try {
        const { data } = await supabase
          .from('quizzes')
          .select('*');

        const realMapped = (data || []).map((q: any) => ({
          id: q.id,
          title: q.title || "İsimsiz Quiz",
          subject: q.subject || "Genel Branş",
          duration: Number(q.duration_minutes || 20),
          questions_count: Number(q.questions_count || 10),
          solved_count: 0,
          avg_score: "-",
          question_analytics: [80, 80, 80, 80, 80]
        }));

        const uniqueMocks = mockQuizzes.filter(mq => !realMapped.some(rm => rm.title === mq.title));
        setQuizzes([...realMapped, ...uniqueMocks]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadQuizzes();
  }, [supabase]);

  // Open Form for Create
  const handleOpenCreate = () => {
    setEditingQuiz(null);
    setTitle("");
    setSubject("Matematik");
    setDuration("20");
    setQuestionsCount("10");
    setShowFormModal(true);
  };

  // Open Form for Edit
  const handleOpenEdit = (quiz: any) => {
    setEditingQuiz(quiz);
    setTitle(quiz.title);
    setSubject(quiz.subject);
    setDuration(String(quiz.duration));
    setQuestionsCount(String(quiz.questions_count));
    setShowFormModal(true);
  };

  // Save
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    if (editingQuiz) {
      // Edit
      setQuizzes(prev => prev.map(q => q.id === editingQuiz.id ? { 
        ...q, 
        title, 
        subject, 
        duration: Number(duration), 
        questions_count: Number(questionsCount) 
      } : q));
      setSuccessMsg("Quiz başarıyla güncellendi.");
    } else {
      // Create
      const newQz = {
        id: "qz-" + Math.random().toString(36).substr(2, 9),
        title,
        subject,
        duration: Number(duration),
        questions_count: Number(questionsCount),
        solved_count: 0,
        avg_score: "-",
        question_analytics: Array(Number(questionsCount)).fill(80)
      };
      setQuizzes(prev => [newQz, ...prev]);
      setSuccessMsg("Yeni pratik quizi oluşturuldu.");
    }

    setShowFormModal(false);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Delete
  const handleDelete = (id: string) => {
    if (!confirm("Bu quizi silmek istediğinize emin misiniz?")) return;
    setQuizzes(prev => prev.filter(q => q.id !== id));
    setSuccessMsg("Quiz sistemden silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredQuizzes = quizzes.filter(q => 
    q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <HelpCircle className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Quiz & Pratik Yönetimi</h1>
              <p className="text-slate-400 text-sm">Hızlı pratik konu quizleri oluşturma, süre limitleri ve soru-soru başarı analitiği.</p>
            </div>
          </div>

          <button 
            onClick={handleOpenCreate}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-colors"
          >
            <Plus className="w-4 h-4" /> Yeni Quiz Tanımla
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Search */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quiz adı veya branş ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Grid List */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-3 flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Quiz listesi yükleniyor...</span>
            </div>
          ) : filteredQuizzes.length === 0 ? (
            <div className="col-span-3 text-center py-16 bg-slate-900 border border-white/5 rounded-3xl text-slate-500 font-bold text-sm">
              Kayıtlı quiz bulunamadı.
            </div>
          ) : (
            filteredQuizzes.map((quiz) => (
              <div key={quiz.id} className="bg-slate-900 border border-white/5 rounded-3xl p-5 flex flex-col gap-4 hover:border-slate-800 transition-all shadow-md group">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded border border-indigo-500/20">
                    {quiz.subject}
                  </span>
                  <div className="flex gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenEdit(quiz)}
                      className="p-1 text-slate-400 hover:text-white transition-colors"
                      title="Quiz Düzenle"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(quiz.id)}
                      className="p-1 text-red-400 hover:text-red-300 transition-colors"
                      title="Quiz Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-base font-black text-white leading-snug">{quiz.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {quiz.duration} dk</span>
                    <span>•</span>
                    <span>{quiz.questions_count} Soru</span>
                  </div>
                </div>

                {/* mini stats */}
                <div className="border-t border-slate-800 pt-3 flex justify-between items-center">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">Çözüm Hacmi</span>
                    <span className="text-xs font-mono font-black text-white">{quiz.solved_count} çözüldü</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">Ort. Puan</span>
                    <span className="text-xs font-mono font-black text-emerald-400">{quiz.avg_score}</span>
                  </div>
                </div>

                {/* Analytics triggers */}
                <button 
                  onClick={() => setSelectedQuizAnalytics(quiz)}
                  className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 border border-slate-850 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5" /> Detaylı Soru Analitiği →
                </button>
              </div>
            ))
          )}
        </div>

        {/* MODAL: CREATE / EDIT */}
        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleSave} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">{editingQuiz ? "Quizi Güncelle" : "Yeni Quiz Oluştur"}</h3>
                <button type="button" onClick={() => setShowFormModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Quiz Başlığı</label>
                  <input 
                    type="text" 
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Örn: Limit ve Süreklilik Hızlı Pratik"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Ders Kategorisi</label>
                    <select 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Matematik">Matematik</option>
                      <option value="Fizik">Fizik</option>
                      <option value="Kimya">Kimya</option>
                      <option value="Geometri">Geometri</option>
                      <option value="Biyoloji">Biyoloji</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Süre (Dakika)</label>
                    <input 
                      type="number" 
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Soru Sayısı</label>
                  <input 
                    type="number" 
                    required
                    value={questionsCount}
                    onChange={(e) => setQuestionsCount(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2"
              >
                {editingQuiz ? "Değişiklikleri Kaydet" : "Quizi Yayına Al"}
              </button>
            </form>
          </div>
        )}

        {/* ANALYTICS DRAWER */}
        {selectedQuizAnalytics && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full h-full rounded-l-3xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-300 shadow-2xl">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">Soru Başarı Dağılımı</h3>
                  <span className="text-xs text-indigo-400 font-bold block mt-0.5 truncate" title={selectedQuizAnalytics.title}>{selectedQuizAnalytics.title}</span>
                </div>
                <button onClick={() => setSelectedQuizAnalytics(null)} className="p-1 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg"><X className="w-5 h-5" /></button>
              </div>

              {/* Graphical css bar distribution */}
              <div className="flex flex-col gap-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Soru Bazlı Başarı Yüzdeleri</span>
                
                <div className="flex flex-col gap-3 font-mono text-xs">
                  {selectedQuizAnalytics.question_analytics.map((rate: number, idx: number) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-slate-400">Soru #{idx + 1}</span>
                        <span className={rate >= 75 ? 'text-emerald-400' : rate >= 55 ? 'text-amber-400' : 'text-red-400'}>%{rate} Doğruluk</span>
                      </div>
                      
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-850">
                        <div 
                          className={`h-full rounded-full transition-all ${
                            rate >= 75 ? 'bg-emerald-500' : rate >= 55 ? 'bg-amber-500' : 'bg-red-500'
                          }`} 
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* summary warning */}
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-xs text-red-400 leading-relaxed mt-auto flex items-start gap-2">
                <span className="font-bold">Öneri:</span>
                <span>Bu analiz havuzu, öğrencilerin ağırlıklı olarak 4. ve 6. sorularda zorlandığını göstermektedir. Eğitmene, bu soru tipleri için video çözüm açıklaması eklemesi talep edilebilir.</span>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
