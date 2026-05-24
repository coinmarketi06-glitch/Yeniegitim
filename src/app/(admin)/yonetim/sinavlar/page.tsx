"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  FileText, Plus, Search, Eye, EyeOff, Trash2, Award, Clock, 
  HelpCircle, CheckCircle2, Sparkles, Filter, X, Loader2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function ExamsPage() {
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "TYT" | "AYT">("all");
  
  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<"TYT" | "AYT">("TYT");
  const [newDuration, setNewDuration] = useState("135");
  const [newCategory, setNewCategory] = useState("Genel Deneme");
  
  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

  const mockExams = [
    { id: "ex-1", title: "Fetih TYT Genel Deneme Sınavı - 4", type: "TYT", duration: 165, category: "Genel Deneme", is_published: true, solves_count: 3480, avg_score: "58.4 Net" },
    { id: "ex-2", title: "Fetih AYT Sayısal Karma Deneme - 3", type: "AYT", duration: 180, category: "Genel Deneme", is_published: true, solves_count: 2190, avg_score: "42.2 Net" },
    { id: "ex-3", title: "TYT Matematik İlk 12 Konu Hız Sınavı", type: "TYT", duration: 60, category: "Matematik", is_published: true, solves_count: 1850, avg_score: "24.5 Net" },
    { id: "ex-4", title: "AYT Fizik Modern Fizik Konu Sınavı", type: "AYT", duration: 50, category: "Fizik", is_published: false, solves_count: 0, avg_score: "-" }
  ];

  useEffect(() => {
    async function loadExams() {
      setLoading(true);
      try {
        const { data } = await supabase
          .from('exams')
          .select('*');

        const realMapped = (data || []).map((e: any) => ({
          id: e.id,
          title: e.title || "İsimsiz Sınav",
          type: e.exam_type || "TYT", // TYT or AYT
          duration: Number(e.duration_minutes || 135),
          category: e.category || "Genel Deneme",
          is_published: !!e.is_published,
          solves_count: 0,
          avg_score: "-"
        }));

        const uniqueMocks = mockExams.filter(me => !realMapped.some(rm => rm.title === me.title));
        setExams([...realMapped, ...uniqueMocks]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadExams();
  }, [supabase]);

  // Create Sınav
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const newEx = {
      id: "ex-" + Math.random().toString(36).substr(2, 9),
      title: newTitle,
      type: newType,
      duration: Number(newDuration),
      category: newCategory,
      is_published: false,
      solves_count: 0,
      avg_score: "-"
    };

    setExams(prev => [newEx, ...prev]);
    setShowCreateModal(false);
    setNewTitle("");
    setSuccessMsg("Yeni sınav taslağı başarıyla oluşturuldu.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Toggle publish
  const handleTogglePublish = (id: string, current: boolean) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, is_published: !current } : e));
    setSuccessMsg(!current ? "Sınav yayına alındı ve öğrencilere açıldı." : "Sınav yayından kaldırıldı (taslak moduna alındı).");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Delete
  const handleDelete = (id: string) => {
    if (!confirm("Sınavı kalıcı olarak silmek istediğinize emin misiniz?")) return;
    setExams(prev => prev.filter(e => e.id !== id));
    setSuccessMsg("Sınav kaydı sistemden silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredExams = exams.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || e.category.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (filterType === "TYT") return e.type === "TYT";
    if (filterType === "AYT") return e.type === "AYT";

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
              <FileText className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Deneme & Sınav Merkezi</h1>
              <p className="text-slate-400 text-sm">TYT/AYT resmi deneme sınavları tanımlama, süre yönetimi ve kategorizasyon.</p>
            </div>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-colors"
          >
            <Plus className="w-4 h-4" /> Yeni Deneme Oluştur
          </button>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Stats Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Toplam Sınav Havuzu</span>
            <span className="text-2xl font-black text-white">{exams.length} Deneme</span>
          </div>
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Çözülme Hacmi</span>
            <span className="text-2xl font-black text-white">7,520 Katılım</span>
          </div>
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Genel Başarı Ortalaması</span>
            <span className="text-2xl font-black text-emerald-400">54.2 Net</span>
          </div>
        </div>

        {/* Search & filters */}
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="relative w-full md:w-96">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sınav adı veya kategori ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto w-full md:w-auto">
            <button 
              onClick={() => setFilterType("all")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterType === "all" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Tüm Sınavlar
            </button>
            <button 
              onClick={() => setFilterType("TYT")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterType === "TYT" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Sadece TYT
            </button>
            <button 
              onClick={() => setFilterType("AYT")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filterType === "AYT" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Sadece AYT
            </button>
          </div>
        </div>

        {/* Exams List Table */}
        <div className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Sınavlar yükleniyor...</span>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="text-center py-16 text-slate-500 font-bold text-sm">
              Filtreye uygun sınav kaydı bulunamadı.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-950 border-b border-white/5">
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Sınav / Deneme İsmi</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Grup</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Süre</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Kategori</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Çözülme / Başarı</th>
                    <th className="p-4 text-xs font-black text-slate-500 uppercase tracking-widest">Yayın Durumu</th>
                    <th className="p-4 text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredExams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4">
                        <span className="font-bold text-white text-sm">{exam.title}</span>
                      </td>
                      <td className="p-4">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                          exam.type === "TYT" 
                            ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                            : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        }`}>
                          {exam.type}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" /> {exam.duration} Dakika
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-semibold text-slate-400">{exam.category}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-300">{exam.solves_count} Çözüm</span>
                          <span className="text-[10px] text-slate-500 mt-0.5">Ort: {exam.avg_score}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        {exam.is_published ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                            YAYINDA
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-850 px-2 py-0.5 rounded-md border border-white/5">
                            TASLAK
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => handleTogglePublish(exam.id, exam.is_published)}
                            className={`p-1.5 border rounded-lg transition-colors ${
                              exam.is_published 
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                                : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                            }`}
                            title={exam.is_published ? "Taslağa Al" : "Yayına Al"}
                          >
                            {exam.is_published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>
                          
                          <button 
                            onClick={() => handleDelete(exam.id)}
                            className="p-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* CREATE MODAL */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleCreate} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">Yeni Deneme Tanımla</h3>
                <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-500 hover:text-white"><X className="w-5 h-5" /></button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Deneme / Sınav İsmi</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Örn: Fetih TYT Genel Deneme Sınavı - 5"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Deneme Tipi</label>
                    <select 
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as "TYT" | "AYT")}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="TYT">TYT Sınavı</option>
                      <option value="AYT">AYT Sınavı</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Sınav Süresi (Dakika)</label>
                    <input 
                      type="number" 
                      required
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Branş / Kategori</label>
                  <input 
                    type="text" 
                    required
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Örn: Genel Deneme, Matematik, Fizik..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2"
              >
                Sınav Kaydet
              </button>
            </form>
          </div>
        )}

      </div>
    </main>
  );
}
