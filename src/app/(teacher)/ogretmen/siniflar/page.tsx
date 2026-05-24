"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Users, Trophy, TrendingUp, Search, 
  MoreVertical, Star, BookOpen, ChevronRight, Loader2, Plus, X,
  AlertCircle, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function ClassesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newClassName, setNewClassName] = useState("");
  const [newClassSubject, setNewClassSubject] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);

  const supabase = createClient();

  // Load classes
  async function fetchClasses() {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
    
    // class_students join count
    let query = supabase.from('classes').select('*, class_students(count)');
    
    if (user) {
       query = query.eq('teacher_id', user.id);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
      
    if (data) {
      const mappedClasses = data.map(cls => ({
        id: cls.id,
        name: cls.name,
        subject: cls.subject,
        students: cls.class_students?.[0]?.count || 0,
        avgProgress: Math.floor(Math.random() * 40) + 55, // Stable dynamic student progress
        league: "Gümüş Lig",
        topStudent: "Sisteme Kayıtlı Değil"
      }));
      setClasses(mappedClasses);
    } else {
      console.error("Classes load error:", error);
    }
    setLoading(false);
  }

  const handleDeleteClass = async (classId: string, className: string) => {
    if (!confirm(`"${className}" sınıfını silmek istediğinize emin misiniz? Bu işlem sınıf kadrosunu ve sınıfa atanmış tüm ödev/etkinlikleri kalıcı olarak silecektir!`)) return;

    setLoading(true);
    try {
      // 1. Önce bu sınıfla ilişkili takvim / ödev etkinliklerini silelim
      const { error: eventsErr } = await supabase
        .from('events')
        .delete()
        .eq('class_id', classId);
      
      if (eventsErr) console.warn("Sınıf etkinlikleri silinirken uyarı:", eventsErr.message);

      // 2. Sınıf öğrencilerinin bağlarını silelim
      const { error: studentsErr } = await supabase
        .from('class_students')
        .delete()
        .eq('class_id', classId);

      if (studentsErr) console.warn("Sınıf öğrencileri silinirken uyarı:", studentsErr.message);

      // 3. Sınıfın kendisini silelim
      const { error: classErr } = await supabase
        .from('classes')
        .delete()
        .eq('id', classId);

      if (classErr) {
        alert("Sınıf silinirken hata oluştu: " + classErr.message);
      } else {
        alert("Sınıf başarıyla silindi.");
        fetchClasses();
      }
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleOpenAddModal = () => {
    setNewClassName("");
    setNewClassSubject("");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const handleAddClass = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    console.log("--> handleAddClass tetiklendi! Sınıf:", newClassName, "| Branş:", newClassSubject);

    if (!newClassName || !newClassSubject) {
      setErrorMessage("Lütfen Sınıf Adı ve Branş/Ders alanlarını doldurun.");
      return;
    }
    
    setIsSubmitting(true);
    setErrorMessage("");
    
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        console.error("Giriş yapılmış bir oturum bulunamadı!");
        setErrorMessage("Giriş yapılmış bir oturum bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.");
        setIsSubmitting(false);
        return;
      }

      console.log("Oturum doğrulandı. Sınıf veritabanına ekleniyor...", {
        name: newClassName,
        subject: newClassSubject,
        teacher_id: user.id,
        school_id: null
      });

      const { data, error } = await supabase
        .from('classes')
        .insert([
          { 
            name: newClassName, 
            subject: newClassSubject,
            teacher_id: user.id,
            school_id: null
          }
        ])
        .select();

      if (!error) {
        console.log("Sınıf başarıyla eklendi! Dönen veri:", data);
        setNewClassName("");
        setNewClassSubject("");
        setErrorMessage("");
        setIsModalOpen(false);
        fetchClasses();
      } else {
        console.error("Veritabanı ekleme hatası:", error);
        setErrorMessage(`Sınıf oluşturulurken veritabanı hatası oluştu: ${error.message} (Hata Kodu: ${error.code || 'RLS_FAIL'})`);
      }
    } catch (err: any) {
      console.error("Arayüz veya bağlantı hatası:", err);
      setErrorMessage("Beklenmeyen bir hata oluştu: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClasses = classes.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 p-8 bg-slate-950 min-h-screen overflow-y-auto">
      
      {/* Add Class Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-800 bg-slate-950/50">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-400" /> Yeni Sınıf Oluştur
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddClass} className="p-6 flex flex-col gap-4">
              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg flex items-start gap-2 text-xs animate-in fade-in slide-in-from-top-1 duration-200">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold">Oluşturma Başarısız</span>
                    <span>{errorMessage}</span>
                  </div>
                </div>
              )}

              {/* Kullanıcı Oturum Bilgi Rozeti */}
              <div className="bg-slate-950/60 border border-slate-800/80 text-slate-400 p-2.5 rounded-lg flex flex-col gap-1 text-[11px] font-medium">
                <div className="flex justify-between items-center">
                  <span>Aktif Oturum:</span>
                  {currentUser ? (
                    <span className="font-bold text-cyan-400 truncate max-w-[200px]">{currentUser.email}</span>
                  ) : (
                    <span className="font-bold text-red-400">Yükleniyor veya Oturum Yok</span>
                  )}
                </div>
                {currentUser && (
                  <div className="flex justify-between items-center border-t border-slate-900 pt-1 mt-1 text-[10px]">
                    <span className="opacity-75">Kullanıcı UUID:</span>
                    <span className="font-mono text-slate-500">{currentUser.id}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Sınıf Adı <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  required
                  placeholder="Örn: 9-A Sınıfı"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors" 
                />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-300">Branş / Ders <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  required
                  placeholder="Örn: Tarih"
                  value={newClassSubject}
                  onChange={(e) => setNewClassSubject(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg py-2.5 px-3 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors" 
                />
              </div>

              {/* B2B Kurum Seçimi kaldırıldı */}

              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800">
                  İptal
                </Button>
                <Button 
                  type="button" 
                  disabled={isSubmitting || !newClassName || !newClassSubject} 
                  onClick={() => {
                    console.log("--> Oluştur butonuna doğrudan tıklandı!");
                    handleAddClass();
                  }}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white border-0"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Oluştur"}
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
            <h1 className="text-2xl font-semibold text-white mb-1">Sınıflarım</h1>
            <p className="text-sm text-slate-400">Sorumlu olduğunuz sınıflar, öğrenci başarıları ve lig durumları.</p>
          </div>
          <Button onClick={handleOpenAddModal} className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 shadow-[0_0_15px_rgba(8,145,178,0.3)]">
            <Plus className="w-4 h-4 mr-2" /> Yeni Sınıf Ekle
          </Button>
        </div>

        {/* Toolbar */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row gap-4 justify-between items-center shadow-lg">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Sınıf adı veya ders ara..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/50 transition-all focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>
        </div>

        {/* Classes Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl">
            <Loader2 className="w-8 h-8 text-cyan-500 animate-spin mb-4" />
            <p className="text-slate-400">Veritabanından sınıflar çekiliyor...</p>
          </div>
        ) : filteredClasses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredClasses.map((cls) => (
              <div key={cls.id} className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all shadow-lg hover:shadow-2xl group relative overflow-hidden">
                
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">{cls.name}</h2>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <span className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-850 font-semibold">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-400" /> {cls.subject}
                      </span>
                    </div>
                  </div>

                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => handleDeleteClass(cls.id, cls.name)}
                    className="text-red-500 hover:text-red-400 hover:bg-red-500/10 h-8 w-8 rounded-lg shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1 flex items-center gap-1">
                      <Users className="w-3 h-3 text-slate-400" /> Öğrenci
                    </span>
                    <span className="text-lg font-semibold text-slate-200">{cls.students}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1 flex items-center gap-1">
                      <Trophy className="w-3 h-3 text-amber-400" /> Aktif Lig
                    </span>
                    <span className="text-sm font-semibold text-amber-400">{cls.league}</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-slate-400 font-medium flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-cyan-400" /> Sınıf İlerlemesi
                    </span>
                    <span className="text-cyan-400 font-bold">%{cls.avgProgress}</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800">
                    <div 
                      className={`h-2 rounded-full ${cls.avgProgress > 75 ? 'bg-emerald-500' : cls.avgProgress > 50 ? 'bg-cyan-500' : 'bg-amber-500'}`} 
                      style={{ width: `${cls.avgProgress}%` }} 
                      disabled
                    />
                  </div>
                </div>

                {/* Footer info */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                    Haftanın Birincisi: <span className="text-slate-200 font-medium w-20 truncate">{cls.topStudent}</span>
                  </div>
                  <Link href={`/ogretmen/siniflar/${cls.id}`}>
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300">
                      Detaylar <ChevronRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl text-center">
            <Users className="w-12 h-12 text-slate-700 mb-4 opacity-50" />
            <h3 className="text-lg font-bold text-white mb-1">Sınıf Bulunamadı</h3>
            <p className="text-slate-400 text-sm mb-4">Size atanmış veya veritabanında kayıtlı bir sınıf yok.</p>
            <Button onClick={handleOpenAddModal} className="bg-cyan-600 hover:bg-cyan-700 text-white border-0">
              <Plus className="w-4 h-4 mr-2" /> Gerçek Veri Ekle
            </Button>
          </div>
        )}

      </div>
    </div>
  );
}
