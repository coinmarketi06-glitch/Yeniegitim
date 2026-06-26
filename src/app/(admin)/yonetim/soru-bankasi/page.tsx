"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Search, Plus, Check, X, FileSpreadsheet, Sparkles, 
  Trash2, Edit3, Award, Clock, HelpCircle, CheckCircle2, 
  AlertCircle, ChevronRight, BookOpen, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function QuestionBankPage() {
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "pending" | "teacher" | "ai">("all");
  
  // Create / Edit Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  
  const [subject, setSubject] = useState("");
  const [subSubject, setSubSubject] = useState("");
  const [difficulty, setDifficulty] = useState("Orta");
  const [duration, setDuration] = useState("90");
  const [outcome, setOutcome] = useState("");
  const [questionType, setQuestionType] = useState("Çoktan Seçmeli");
  const [isAiGenerated, setIsAiGenerated] = useState(false);
  const [isTeacherApproved, setIsTeacherApproved] = useState(false);
  const [questionText, setQuestionText] = useState("");

  // Bulk Import Modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState("");

  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

  const mockQuestions = [
    {
      id: "q-1",
      subject: "Matematik",
      sub_subject: "Logaritma Fonksiyonu",
      difficulty: "Orta",
      duration: 120,
      outcome: "Logaritma fonksiyonunun özelliklerini kavrar ve denklemleri çözer.",
      question_type: "Çoktan Seçmeli",
      is_ai_generated: true,
      is_teacher_approved: false,
      text: "log3(x - 2) + log3(x + 4) = 3 denklemini sağlayan x değeri kaçtır?",
      status: "pending"
    },
    {
      id: "q-2",
      subject: "Fizik",
      sub_subject: "Basit Harmonik Hareket",
      difficulty: "Zor",
      duration: 150,
      outcome: "Sarkaç hareketlerinde periyot bağıntısını analiz eder.",
      question_type: "Çoktan Seçmeli",
      is_ai_generated: false,
      is_teacher_approved: true,
      text: "Boyu L olan basit sarkacın salınım periyodu T'dir. Çekim ivmesinin 4 katı olduğu başka bir gezegende sarkacın periyodu kaç T olur?",
      status: "approved"
    },
    {
      id: "q-3",
      subject: "Kimya",
      sub_subject: "Periyodik Özellikler",
      difficulty: "Kolay",
      duration: 60,
      outcome: "Elektron ilgisi ve iyonlaşma enerjisi değişimlerini yorumlar.",
      question_type: "Çoktan Seçmeli",
      is_ai_generated: true,
      is_teacher_approved: true,
      text: "Periyodik cetvelde soldan sağa gidildikçe iyonlaşma enerjisi genellikle nasıl değişir?",
      status: "approved"
    }
  ];

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      try {
        // Hydration safe check
        const savedQuestions = localStorage.getItem("dyn_questions");
        if (savedQuestions) {
          setQuestions(JSON.parse(savedQuestions));
          setLoading(false);
          return;
        }

        const { data } = await supabase
          .from('questions')
          .select('*');

        const realMapped = (data || []).map((q: any) => ({
          id: q.id,
          subject: q.subject || "Matematik",
          sub_subject: q.sub_subject || "Genel Konu",
          difficulty: q.difficulty || "Orta",
          duration: Number(q.solve_duration_seconds || 90),
          outcome: q.outcome || "Kazanım açıklaması bulunmuyor.",
          question_type: q.question_type || "Çoktan Seçmeli",
          is_ai_generated: !!q.is_ai_generated,
          is_teacher_approved: !!q.is_teacher_approved,
          text: q.question_text || "Soru metni bulunmuyor.",
          status: q.status || "pending"
        }));

        const uniqueMocks = mockQuestions.filter(mq => !realMapped.some(rm => rm.text === mq.text));
        const finalQuestions = [...realMapped, ...uniqueMocks];
        setQuestions(finalQuestions);
        localStorage.setItem("dyn_questions", JSON.stringify(finalQuestions));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [supabase]);

  // Actions
  const handleApprove = (id: string, newStatus: "approved" | "rejected") => {
    setQuestions(prev => {
      const updated = prev.map(q => q.id === id ? { ...q, status: newStatus, is_teacher_approved: newStatus === "approved" } : q);
      localStorage.setItem("dyn_questions", JSON.stringify(updated));
      return updated;
    });
    setSuccessMsg(newStatus === "approved" ? "Soru onaylandı ve soru bankası havuzuna eklendi." : "Soru reddedildi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleOpenCreate = () => {
    setEditingQuestion(null);
    setSubject("Matematik");
    setSubSubject("");
    setDifficulty("Orta");
    setDuration("90");
    setOutcome("");
    setQuestionType("Çoktan Seçmeli");
    setIsAiGenerated(false);
    setIsTeacherApproved(false);
    setQuestionText("");
    setShowFormModal(true);
  };

  const handleOpenEdit = (q: any) => {
    setEditingQuestion(q);
    setSubject(q.subject);
    setSubSubject(q.sub_subject);
    setDifficulty(q.difficulty);
    setDuration(String(q.duration));
    setOutcome(q.outcome);
    setQuestionType(q.question_type);
    setIsAiGenerated(q.is_ai_generated);
    setIsTeacherApproved(q.is_teacher_approved);
    setQuestionText(q.text);
    setShowFormModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText) return;

    if (editingQuestion) {
      setQuestions(prev => {
        const updated = prev.map(q => q.id === editingQuestion.id ? {
          ...q,
          subject,
          sub_subject: subSubject,
          difficulty,
          duration: Number(duration),
          outcome,
          question_type: questionType,
          is_ai_generated: isAiGenerated,
          is_teacher_approved: isTeacherApproved,
          text: questionText
        } : q);
        localStorage.setItem("dyn_questions", JSON.stringify(updated));
        return updated;
      });
      setSuccessMsg("Soru başarıyla güncellendi.");
    } else {
      const newQ = {
        id: "q-" + Math.random().toString(36).substr(2, 9),
        subject,
        sub_subject: subSubject,
        difficulty,
        duration: Number(duration),
        outcome,
        question_type: questionType,
        is_ai_generated: isAiGenerated,
        is_teacher_approved: isTeacherApproved,
        text: questionText,
        status: "pending"
      };
      setQuestions(prev => {
        const updated = [newQ, ...prev];
        localStorage.setItem("dyn_questions", JSON.stringify(updated));
        return updated;
      });
      setSuccessMsg("Yeni soru taslağı soru bankasına eklendi.");
    }

    setShowFormModal(false);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu soruyu kalıcı olarak silmek istediğinizden emin misiniz?")) return;
    setQuestions(prev => {
      const updated = prev.filter(q => q.id !== id);
      localStorage.setItem("dyn_questions", JSON.stringify(updated));
      return updated;
    });
    setSuccessMsg("Soru başarıyla silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Bulk Import
  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate parsing 3 questions
    const q1 = {
      id: "q-bulk-1",
      subject: "Geometri",
      sub_subject: "Üçgende Alan",
      difficulty: "Orta",
      duration: 100,
      outcome: "Üçgenin alan formüllerini ve taban bağıntılarını uygular.",
      question_type: "Çoktan Seçmeli",
      is_ai_generated: false,
      is_teacher_approved: true,
      text: "Taban uzunluğu 12 cm, yüksekliği 8 cm olan üçgenin alanı kaç cm2 dir?",
      status: "approved"
    };

    const q2 = {
      id: "q-bulk-2",
      subject: "Biyoloji",
      sub_subject: "Nükleik Asitler",
      difficulty: "Kolay",
      duration: 45,
      outcome: "DNA ve RNA arasındaki farkları maddeler halinde sıralar.",
      question_type: "Klasik / Açık Uçlu",
      is_ai_generated: true,
      is_teacher_approved: true,
      text: "RNA molekülünün yapısında yer alan pürin ve pirimidin bazlarını yazarak açıklayınız.",
      status: "approved"
    };

    setQuestions(prev => {
      const updated = [q1, q2, ...prev];
      localStorage.setItem("dyn_questions", JSON.stringify(updated));
      return updated;
    });
    setShowBulkModal(false);
    setBulkText("");
    setSuccessMsg("Toplu soru içe aktarımı (2 Soru) başarıyla tamamlandı.");
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = 
      q.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.sub_subject.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === "pending") return q.status === "pending";
    if (filterMode === "teacher") return q.is_teacher_approved && q.status === "approved";
    if (filterMode === "ai") return q.is_ai_generated;

    return true;
  });

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <BookOpen className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Soru Bankası Havuzu</h1>
              <p className="text-slate-400 text-sm">Yapay zeka üretimi veya eğitmen onaylı soruları gözden geçirme, onaylama ve toplu import.</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowBulkModal(true)}
              className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-white/5 transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" /> Toplu Soru Yükle (CSV)
            </button>
            <button 
              onClick={handleOpenCreate}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-colors"
            >
              <Plus className="w-4 h-4" /> Tekil Soru Ekle
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Filters */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Soru metni veya alt konu ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto">
            <button 
              onClick={() => setFilterMode("all")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "all" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Tüm Havuz ({questions.length})
            </button>
            <button 
              onClick={() => setFilterMode("pending")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "pending" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Onay Bekleyenler ({questions.filter(q => q.status === "pending").length})
            </button>
            <button 
              onClick={() => setFilterMode("teacher")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "teacher" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Eğitmen Onaylılar
            </button>
            <button 
              onClick={() => setFilterMode("ai")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterMode === "ai" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              AI Üretimi (Yapay Zeka)
            </button>
          </div>
        </div>

        {/* Questions Grid */}
        <div className="grid grid-cols-1 gap-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Sorular yükleniyor...</span>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="text-center py-16 bg-slate-900 border border-white/5 rounded-3xl text-slate-500 font-bold text-sm">
              Soru bankasında kayıt bulunamadı.
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <div key={q.id} className="bg-slate-900 border border-white/5 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row gap-6 items-start hover:border-slate-800 transition-colors">
                
                {/* Meta details side */}
                <div className="w-full md:w-60 flex flex-col gap-2 shrink-0 border-b md:border-b-0 md:border-r border-slate-800 pb-4 md:pb-0 md:pr-6">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="text-[10px] font-black bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">{q.subject}</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                      q.difficulty === "Kolay" ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      q.difficulty === "Zor" ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                      'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>{q.difficulty}</span>
                  </div>

                  <span className="text-xs font-bold text-slate-200 mt-1">{q.sub_subject}</span>
                  
                  <div className="text-[11px] text-slate-400 flex flex-col gap-1 mt-1 font-mono">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Önerilen Süre: {q.duration} sn</span>
                    <span>Tipi: {q.question_type}</span>
                  </div>

                  {/* AI or teacher badges */}
                  <div className="flex flex-col gap-1 mt-2">
                    {q.is_ai_generated && (
                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded w-fit border border-purple-500/20">
                        <Sparkles className="w-3 h-3 fill-purple-400 animate-pulse" /> AI GENERATED
                      </span>
                    )}
                    {q.is_teacher_approved ? (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded w-fit border border-emerald-500/20">
                        EĞİTMEN ONAYLI
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded w-fit border border-amber-500/20">
                        ONAY BEKLİYOR
                      </span>
                    )}
                  </div>
                </div>

                {/* Soru Text */}
                <div className="flex-1 flex flex-col gap-4 w-full">
                  <div>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanım Hedefi</span>
                    <span className="text-xs text-indigo-300 font-semibold">{q.outcome}</span>
                  </div>
                  
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850">
                    <p className="text-sm text-slate-100 font-medium whitespace-pre-wrap font-sans leading-relaxed">{q.text}</p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex justify-between items-center border-t border-slate-850 pt-4 mt-2">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleOpenEdit(q)}
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-white/5 transition-colors"
                        title="Soruyu Düzenle"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(q.id)}
                        className="p-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors"
                        title="Soruyu Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {q.status === "pending" && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => handleApprove(q.id, "approved")}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" /> Soru Onayla
                        </button>
                        <button 
                          onClick={() => handleApprove(q.id, "rejected")}
                          className="bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" /> Reddet
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>

        {/* MODAL 1: CREATE / EDIT QUESTION */}
        {showFormModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
            <form onSubmit={handleSave} className="bg-slate-900 border border-white/10 max-w-lg w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200 my-8">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">{editingQuestion ? "Soruyu Güncelle" : "Soru Bankasına Soru Ekle"}</h3>
                <button type="button" onClick={() => setShowFormModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex flex-col gap-3 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Ders Branşı</label>
                    <select 
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Matematik">Matematik</option>
                      <option value="Fizik">Fizik</option>
                      <option value="Kimya">Kimya</option>
                      <option value="Geometri">Geometri</option>
                      <option value="Biyoloji">Biyoloji</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Konu Grubu</label>
                    <input 
                      type="text" 
                      required
                      value={subSubject}
                      onChange={(e) => setSubSubject(e.target.value)}
                      placeholder="Örn: Logaritma Denklemleri"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Zorluk Derecesi</label>
                    <select 
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Kolay">Kolay Seviye</option>
                      <option value="Orta">Orta Seviye</option>
                      <option value="Zor">Zor Seviye</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Çözüm Süresi (Saniye)</label>
                    <input 
                      type="number" 
                      required
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Kazanım Açıklaması</label>
                  <input 
                    type="text" 
                    required
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value)}
                    placeholder="Örn: Logaritmanın çarpım özelliğini denklemlerde uygular."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 p-3 bg-slate-950 rounded-2xl border border-slate-850">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-400">Yapay Zeka (AI)?</span>
                    <button 
                      type="button" 
                      onClick={() => setIsAiGenerated(!isAiGenerated)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${isAiGenerated ? 'bg-purple-500' : 'bg-slate-800'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isAiGenerated ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between border-l border-slate-800 pl-4">
                    <span className="text-[11px] font-bold text-slate-400">Eğitmen Onaylı?</span>
                    <button 
                      type="button" 
                      onClick={() => setIsTeacherApproved(!isTeacherApproved)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${isTeacherApproved ? 'bg-emerald-500' : 'bg-slate-800'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${isTeacherApproved ? 'translate-x-4' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Soru Metni & Seçenekler</label>
                  <textarea 
                    required
                    value={questionText}
                    onChange={(e) => setQuestionText(e.target.value)}
                    placeholder="Soru metnini ve şıkları yazın..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-indigo-500 h-28 resize-none"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2"
              >
                Soruyu Havuza Kaydet
              </button>
            </form>
          </div>
        )}

        {/* MODAL 2: BULK IMPORT */}
        {showBulkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleBulkImport} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">Toplu Soru İçe Aktar</h3>
                <button type="button" onClick={() => setShowBulkModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">CSV / JSON Formatlı Veri Yapıştırın</label>
                <textarea 
                  required
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder='[{"subject":"Geometri","text":"Üçgenin alanı...", "choices": ["A) 48", "B) 36"]}]'
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-indigo-500 h-32 resize-none"
                />
                <span className="text-[10px] text-slate-500 block mt-1.5">Şablona uygun CSV/JSON verilerini yapıştırarak tek tıkla onlarca soruyu sisteme yükleyebilirsiniz.</span>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center"
              >
                Toplu İçe Aktarımı Başlat (Simüle Et)
              </button>
            </form>
          </div>
        )}

      </div>
    </main>
  );
}
