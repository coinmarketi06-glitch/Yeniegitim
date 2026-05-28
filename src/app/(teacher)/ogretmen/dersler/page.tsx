"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Search, Plus, Filter, FileVideo, 
  HelpCircle, MoreVertical, Clock, CheckCircle2, Download, Loader2, X, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function CoursesPage() {
  const [activeTab, setActiveTab] = useState("materials");
  const [searchTerm, setSearchTerm] = useState("");
  const [materials, setMaterials] = useState<any[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newMatTitle, setNewMatTitle] = useState("");
  const [newMatType, setNewMatType] = useState("pdf");
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizTopic, setNewQuizTopic] = useState("");

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    
    const [matRes, quizRes] = await Promise.all([
      supabase.from('materials').select('*, classes(name)').order('created_at', { ascending: false }),
      supabase.from('quizzes').select('*').order('created_at', { ascending: false })
    ]);
    
    if (matRes.data) {
      const formattedMaterials = matRes.data.map((m: any) => ({
        id: m.id,
        title: m.title,
        type: m.type,
        targetClass: m.classes?.name || "Ortak Sınıf",
        downloads: 0,
        date: new Date(m.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
      }));
      setMaterials(formattedMaterials);
    }
    
    if (quizRes.data) {
      const formattedQuizzes = quizRes.data.map((q: any) => ({
        id: q.id,
        title: q.title,
        questions: Array.isArray(q.questions) ? q.questions.length : 0,
        timeLimit: "Süresiz",
        assignedTo: q.topic,
        completion: 0,
        dueDate: new Date(q.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
      }));
      setQuizzes(formattedQuizzes);
    }
    
    setLoading(false);
  }

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuizTitle || !newQuizTopic) return;
    setIsSubmitting(true);
    
    const { data: userData } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('quizzes').insert({
      title: newQuizTitle,
      topic: newQuizTopic,
      created_by: userData.user?.id || null
    });

    if (!error) {
      // Async/Background: Notify all students of the new quiz!
      try {
        const { data: students } = await supabase
          .from('profiles')
          .select('id')
          .or('role.eq.student,role.eq.ogrenci,role.eq.Öğrenci');

        if (students && students.length > 0) {
          const { data: teacherProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', userData.user?.id)
            .single();

          const teacherName = teacherProfile?.full_name || "Branş Öğretmeni";

          const notificationsToInsert = students.map(s => ({
            user_id: s.id,
            title: `Yeni Quiz / Sınav Yayında!`,
            message: `${teacherName} hocanız yeni bir quiz ekledi: "${newQuizTitle}" (${newQuizTopic}). Hemen çözerek hanene XP bonusu ekle!`,
            type: 'course',
            link: '/ogrenci/savas',
            read: false
          }));

          await supabase.from('notifications').insert(notificationsToInsert);
        }
      } catch (notifyErr) {
        console.error("Quiz bildirim hatası:", notifyErr);
      }

      setNewQuizTitle("");
      setNewQuizTopic("");
      setIsQuizModalOpen(false);
      await fetchData();
    } else {
      alert("Hata: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatTitle) return;
    setIsSubmitting(true);
    
    const { data: userData } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('materials').insert({
      title: newMatTitle,
      type: newMatType,
      uploader_id: userData.user?.id || null
    });

    if (!error) {
      // Async/Background: Notify all students of the new material!
      try {
        const { data: students } = await supabase
          .from('profiles')
          .select('id')
          .or('role.eq.student,role.eq.ogrenci,role.eq.Öğrenci');

        if (students && students.length > 0) {
          const { data: teacherProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('id', userData.user?.id)
            .single();

          const teacherName = teacherProfile?.full_name || "Branş Öğretmeni";

          const notificationsToInsert = students.map(s => ({
            user_id: s.id,
            title: `Yeni Ders Materyali Yüklendi!`,
            message: `${teacherName} hocanız yeni bir materyal yükledi: "${newMatTitle}". Hemen inceleyip fethini tamamla!`,
            type: 'course',
            link: '/ogrenci',
            read: false
          }));

          await supabase.from('notifications').insert(notificationsToInsert);
        }
      } catch (notifyErr) {
        console.error("Ders materyali bildirim hatası:", notifyErr);
      }

      setNewMatTitle("");
      setIsModalOpen(false);
      await fetchData();
    } else {
      alert("Hata: " + error.message);
    }
    setIsSubmitting(false);
  };

  const handleDeleteMaterial = async (id: string, title: string) => {
    if (!confirm(`"${title}" materyalini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`)) return;
    
    const { error } = await supabase
      .from('materials')
      .delete()
      .eq('id', id);
      
    if (error) {
      alert("Materyal silinirken hata oluştu: " + error.message);
    } else {
      alert("Materyal başarıyla silindi.");
      await fetchData();
    }
  };

  const handleDeleteQuiz = async (id: string, title: string) => {
    if (!confirm(`"${title}" sınavını silmek istediğinize emin misiniz? Sınava ait tüm sorular ve atamalar kalıcı olarak silinecektir!`)) return;

    setLoading(true);
    try {
      // 1. Önce bu quize ait soruları silelim
      const { error: qErr } = await supabase
        .from('questions')
        .delete()
        .eq('quiz_id', id);
        
      if (qErr) console.warn("Sorular silinirken uyarı:", qErr.message);

      // 2. Bu quizi silelim
      const { error: quizErr } = await supabase
        .from('quizzes')
        .delete()
        .eq('id', id);

      if (quizErr) {
        alert("Quiz silinirken hata oluştu: " + quizErr.message);
      } else {
        alert("Quiz başarıyla silindi.");
        await fetchData();
      }
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pdf": return <FileText className="w-8 h-8 text-rose-500" />;
      case "video": return <FileVideo className="w-8 h-8 text-indigo-500" />;
      case "quiz": return <HelpCircle className="w-8 h-8 text-cyan-500" />;
      default: return <FileText className="w-8 h-8 text-slate-500" />;
    }
  };

  return (
    <div className="flex-1 p-8 bg-slate-950 min-h-screen overflow-y-auto">
      
      {/* Add Quiz Modal */}
      {isQuizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-950/50">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-cyan-400" /> Yeni Quiz / Test Oluştur
              </h2>
              <button onClick={() => setIsQuizModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddQuiz} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Sınav Başlığı <span className="text-red-500">*</span></label>
                <input type="text" required placeholder="Örn: Tarih 1. Dönem Sınavı" value={newQuizTitle} onChange={(e) => setNewQuizTitle(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500" />
              </div>
              <div className="flex flex-col gap-1.5 mb-2">
                <label className="text-sm font-medium text-slate-300">Ders / Konu Seçimi <span className="text-red-500">*</span></label>
                <select value={newQuizTopic} onChange={(e) => setNewQuizTopic(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500" required>
                  <option value="" disabled>Lütfen bir konu seçin</option>
                  <option value="Tarih">Tarih</option>
                  <option value="Matematik">Matematik</option>
                  <option value="Biyoloji">Biyoloji</option>
                  <option value="Fizik">Fizik</option>
                  <option value="Kimya">Kimya</option>
                  <option value="Edebiyat">Edebiyat</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <Button type="button" variant="outline" onClick={() => setIsQuizModalOpen(false)} className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800">İptal</Button>
                <Button type="submit" disabled={isSubmitting || !newQuizTitle || !newQuizTopic} className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white border-0">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Oluştur"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Material Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-950/50">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" /> Yeni Materyal
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddMaterial} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Başlık <span className="text-red-500">*</span></label>
                <input type="text" required placeholder="Örn: Tarih Özeti" value={newMatTitle} onChange={(e) => setNewMatTitle(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500" />
              </div>
              <div className="flex flex-col gap-1.5 mb-2">
                <label className="text-sm font-medium text-slate-300">Materyal Türü</label>
                <select value={newMatType} onChange={(e) => setNewMatType(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500">
                  <option value="pdf">PDF Dokümanı</option>
                  <option value="video">Video Eğitimi</option>
                  <option value="other">Diğer</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800">İptal</Button>
                <Button type="submit" disabled={isSubmitting || !newMatTitle} className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white border-0">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Ekle"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto flex flex-col gap-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-white mb-1">Ders & Quizler</h1>
            <p className="text-sm text-slate-400">Veritabanındaki eğitim materyalleri ve quiz motoru entegrasyonu.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/ogretmen/soru-olusturucu">
              <Button variant="outline" className="border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white">
                <FileText className="w-4 h-4 mr-2" /> Soru Oluştur
              </Button>
            </Link>
            <Button onClick={() => setIsQuizModalOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white border-0">
              <HelpCircle className="w-4 h-4 mr-2" /> Yeni Quiz Oluştur
            </Button>
            <Button onClick={() => setIsModalOpen(true)} className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 hidden sm:flex">
              <Plus className="w-4 h-4 mr-2" /> Materyal Yükle
            </Button>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-lg">
          <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-1 w-full md:w-auto">
            <button onClick={() => setActiveTab("materials")} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === "materials" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-slate-200"}`}>Ders Materyalleri</button>
            <button onClick={() => setActiveTab("quizzes")} className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${activeTab === "quizzes" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-slate-200"}`}>Quizler ve Testler</button>
          </div>
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Başlık ile ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/50"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-4" />
            <p className="text-slate-400">Veritabanından veriler çekiliyor...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            
            {activeTab === "materials" && materials.filter(m => m.title.toLowerCase().includes(searchTerm.toLowerCase())).map((mat) => (
              <div key={mat.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all group flex gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0">
                  {getTypeIcon(mat.type)}
                </div>
                <div className="flex flex-col flex-1">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 group-hover:text-cyan-400 transition-colors">{mat.title}</h3>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDeleteMaterial(mat.id, mat.title)}
                      className="h-6 w-6 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-md -mt-1 -mr-2 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <span className="text-xs text-slate-500 mt-1">{mat.targetClass}</span>
                  <div className="flex items-center justify-between mt-auto pt-3">
                    <span className="text-[10px] text-slate-500">{mat.date}</span>
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                      <Download className="w-3 h-3" /> {mat.downloads}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {activeTab === "quizzes" && quizzes.filter(q => q.title.toLowerCase().includes(searchTerm.toLowerCase())).map((quiz) => (
              <div key={quiz.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all shadow-lg group relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${quiz.completion === 100 ? 'bg-emerald-500' : 'bg-cyan-500'}`} />
                <div className="flex justify-between items-start mb-4 pl-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <HelpCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-white">{quiz.title}</h3>
                      <span className="text-xs text-slate-400">Konu: {quiz.assignedTo}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-4 pl-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Soru / Süre</span>
                    <span className="text-sm font-medium text-slate-300">{quiz.questions} Soru • {quiz.timeLimit}</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">Teslim</span>
                    <span className={`text-sm font-medium flex items-center justify-end gap-1 ${quiz.completion === 100 ? 'text-slate-500' : 'text-amber-400'}`}>
                      <Clock className="w-3 h-3" /> {quiz.dueDate}
                    </span>
                  </div>
                </div>
                <div className="pl-2 pt-4 border-t border-slate-800/60">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400 font-medium">Katılım Oranı</span>
                    <span className={quiz.completion === 100 ? "text-emerald-400 font-bold flex items-center gap-1" : "text-cyan-400 font-bold"}>
                      {quiz.completion === 100 && <CheckCircle2 className="w-3 h-3" />} %{quiz.completion}
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1.5 border border-slate-800 mb-4">
                    <div className={`h-1.5 rounded-full ${quiz.completion === 100 ? 'bg-emerald-500' : 'bg-cyan-500'}`} style={{ width: `${quiz.completion}%` }} />
                  </div>
                  
                  <div className="flex justify-between items-center pt-2 border-t border-slate-850/50">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteQuiz(quiz.id, quiz.title)}
                      className="h-7 w-7 text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-md shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Link href={`/ogretmen/dersler/${quiz.id}`}>
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 px-3">
                        Detaylar & Sorular
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            
            {((activeTab === "materials" && materials.length === 0) || (activeTab === "quizzes" && quizzes.length === 0)) && (
              <div className="col-span-full py-12 text-center text-slate-500 text-sm">
                Bu kategoride veritabanı kaydı bulunamadı. Lütfen yeni veri ekleyin.
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
