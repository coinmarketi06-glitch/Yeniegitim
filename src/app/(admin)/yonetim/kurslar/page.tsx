"use client";
import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  BookOpen, Plus, UserPlus, Eye, EyeOff, Tag, ArrowRight, 
  FolderPlus, FilePlus, Video, ChevronDown, ChevronRight, 
  Trash2, Edit, CheckCircle, Search, HelpCircle, Loader2, X, AlertCircle
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function CoursesPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dbError, setDbError] = useState(false);
  
  // Modals & Forms
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [selectedGrade, setSelectedGrade] = useState("12. Sınıf");

  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState("");

  const gradeOptions = [
    "İlkokul 1. Sınıf",
    "İlkokul 2. Sınıf",
    "İlkokul 3. Sınıf",
    "İlkokul 4. Sınıf",
    "Ortaokul 5. Sınıf",
    "Ortaokul 6. Sınıf",
    "Ortaokul 7. Sınıf",
    "Ortaokul 8. Sınıf",
    "9. Sınıf",
    "10. Sınıf",
    "11. Sınıf",
    "12. Sınıf",
    "Mezun"
  ];

  const supabase = createClient();

  const mockCourses = [
    {
      id: "c-1",
      title: "Sıfırdan AYT Matematik Kampı",
      description: "Tüm AYT matematik konularını en baştan öğrenin.",
      teacher_name: "Ahmet Yılmaz",
      subscription_plan_name: "AYT Uzmanlık Paketi",
      subscription_plan_id: "plan-ayt",
      grade: "12. Sınıf",
      price: 599,
      discount: 15,
      is_published: true,
      sections: [
        {
          id: "s-1",
          title: "Fonksiyonlar ve Uygulamaları",
          lectures: [
            { id: "l-1", title: "Fonksiyon Tanımı ve Tanım Kümesi", video: "fonksiyon_tanim_1080p.mp4" },
            { id: "l-2", title: "Birebir ve Örten Fonksiyonlar", video: "birebir_orten_1080p.mp4" }
          ]
        },
        {
          id: "s-2",
          title: "Parabol Teorisi",
          lectures: [
            { id: "l-3", title: "Parabol Çizimi ve Tepe Noktası", video: "parabol_cizim_1080p.mp4" }
          ]
        }
      ]
    },
    {
      id: "c-2",
      title: "TYT Fizik Kampı (Full Konu Anlatımı)",
      description: "TYT Fizik dersinin tüm can alıcı noktaları.",
      teacher_name: "Mustafa Kaya",
      subscription_plan_name: "TYT Hazırlık Paketi",
      subscription_plan_id: "plan-tyt",
      grade: "12. Sınıf",
      price: 499,
      discount: 10,
      is_published: true,
      sections: [
        {
          id: "s-3",
          title: "Madde ve Özellikleri",
          lectures: [
            { id: "l-4", title: "Özkütle ve Hacim Ölçümleri", video: "ozkutle_hacim_1080p.mp4" }
          ]
        }
      ]
    }
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Fetch teachers
        const { data: teachersData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen');

        if (teachersData) setTeachers(teachersData);

        // Fetch subscription plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('id, name, price')
          .eq('status', 'active');
        if (plansData) setPlans(plansData);

        // Fetch real courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select('*');

        if (coursesError) {
          console.warn("Courses table error, fallback to offline preview mode:", coursesError);
          setDbError(true);
          setCourses(mockCourses);
        } else if (coursesData) {
          setDbError(false);
          const mapped = coursesData.map((c: any) => {
            const t = (teachersData || []).find((pr: any) => pr.id === c.teacher_id);
            const p = (plansData || []).find((pl: any) => pl.id === c.subscription_plan_id);
            return {
              id: c.id,
              title: c.title || "İsimsiz Kurs",
              description: c.description || "",
              teacher_id: c.teacher_id,
              teacher_name: t ? t.full_name : "Öğretmen Atanmadı",
              subscription_plan_id: c.subscription_plan_id,
              subscription_plan_name: p ? p.name : "Paket Atanmadı",
              grade: c.grade || "12. Sınıf",
              price: Number(c.price || 0),
              discount: Number(c.discount || 0),
              is_published: !!c.is_published,
              sections: c.sections || []
            };
          });
          setCourses(mapped);
        }
      } catch (err) {
        console.error("General database fetch error:", err);
        setDbError(true);
        setCourses(mockCourses);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  // Persist sections changes to Supabase
  const saveCourseSections = async (courseId: string, updatedSections: any[]) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId);
    if (!isUuid || dbError) return;

    try {
      const { error } = await supabase
        .from('courses')
        .update({ sections: updatedSections })
        .eq('id', courseId);
      if (error) throw error;
    } catch (err) {
      console.error("Failed to save sections to Supabase:", err);
    }
  };

  // Start Edit Course
  const handleStartEdit = (course: any) => {
    setEditingCourse(course);
    setNewTitle(course.title);
    setDescription(course.description || "");
    setSelectedTeacherId(course.teacher_id || "");
    setSelectedPlanId(course.subscription_plan_id || "");
    setSelectedGrade(course.grade || "12. Sınıf");
    setShowCreateModal(true);
  };

  // Create or Update Course
  const handleSubmitCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const t = teachers.find(tr => tr.id === selectedTeacherId);
    const p = plans.find(pl => pl.id === selectedPlanId);

    const dbPlanId = (selectedPlanId && selectedPlanId !== "free") ? selectedPlanId : null;

    if (editingCourse) {
      // Update Mode
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingCourse.id);
      if (isUuid && !dbError) {
        try {
          const { error } = await supabase
            .from('courses')
            .update({
              title: newTitle,
              description: description,
              teacher_id: selectedTeacherId || null,
              subscription_plan_id: dbPlanId,
              grade: selectedGrade
            })
            .eq('id', editingCourse.id);

          if (error) throw error;
        } catch (err) {
          console.error("Failed to update course in DB:", err);
          alert("Kurs güncellenirken veritabanı hatası oluştu. Paket veya öğretmen seçimini kontrol edin.");
          return;
        }
      }

      setCourses(prev => prev.map(c => c.id === editingCourse.id ? {
        ...c,
        title: newTitle,
        description: description,
        teacher_id: selectedTeacherId || null,
        teacher_name: t ? t.full_name : "Öğretmen Atanmadı",
        subscription_plan_id: dbPlanId,
        subscription_plan_name: dbPlanId ? (plans.find(pl => pl.id === dbPlanId)?.name || "Paket Atanmadı") : "Serbest / Ücretsiz",
        grade: selectedGrade
      } : c));
      setSuccessMsg("Kurs detayları başarıyla güncellendi.");
    } else {
      // Create Mode
      if (!dbError) {
        try {
          const { data, error } = await supabase
            .from('courses')
            .insert({
              title: newTitle,
              description: description,
              teacher_id: selectedTeacherId || null,
              subscription_plan_id: dbPlanId,
              grade: selectedGrade,
              price: 0,
              discount: 0,
              is_published: false,
              sections: []
            })
            .select()
            .single();

          if (error) throw error;

          if (data) {
            const newReal = {
              id: data.id,
              title: data.title,
              description: data.description || "",
              teacher_id: data.teacher_id,
              teacher_name: t ? t.full_name : "Öğretmen Atanmadı",
              subscription_plan_id: dbPlanId,
              subscription_plan_name: dbPlanId ? (plans.find(pl => pl.id === dbPlanId)?.name || "Paket Atanmadı") : "Serbest / Ücretsiz",
              grade: data.grade,
              price: 0,
              discount: 0,
              is_published: !!data.is_published,
              sections: data.sections || []
            };
            setCourses(prev => [newReal, ...prev]);
            setSuccessMsg("Ders başarıyla veritabanına kaydedildi.");
          }
        } catch (err) {
          console.error("Failed to create course in DB:", err);
          alert("Kurs oluşturulurken veritabanı hatası oluştu. Paket veya öğretmen seçimini kontrol edin.");
          return;
        }
      } else {
        // Local state fallback
        const newC = {
          id: "c-" + Math.random().toString(36).substr(2, 9),
          title: newTitle,
          description: description,
          teacher_name: t ? t.full_name : "Öğretmen Atanmadı",
          subscription_plan_name: p ? p.name : "Ücretsiz Paket",
          subscription_plan_id: selectedPlanId || "free",
          grade: selectedGrade,
          price: 0,
          discount: 0,
          is_published: false,
          sections: []
        };
        setCourses(prev => [newC, ...prev]);
        setSuccessMsg("Yeni kurs taslağı (Önizleme modu) oluşturuldu.");
      }
    }

    setShowCreateModal(false);
    setEditingCourse(null);
    setNewTitle("");
    setDescription("");
    setSelectedTeacherId("");
    setSelectedPlanId("");
    setSelectedGrade("12. Sınıf");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Toggle Course Publish Status
  const handleTogglePublish = async (id: string, currentStatus: boolean) => {
    const nextStatus = !currentStatus;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .update({ is_published: nextStatus })
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Failed to toggle publish status:", err);
        alert("Kurs durumu güncellenirken bir veritabanı hatası oluştu.");
        return;
      }
    }

    setCourses(prev => prev.map(c => c.id === id ? { ...c, is_published: nextStatus } : c));
    setSuccessMsg(nextStatus ? "Kurs başarıyla yayına alındı." : "Kurs taslağa çekildi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Delete Course
  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Kursu silmek istediğinize emin misiniz?")) return;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error(err);
      }
    }

    setCourses(prev => prev.filter(c => c.id !== id));
    setSuccessMsg("Kurs başarıyla silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Add Section to Course
  const handleAddSection = async (courseId: string) => {
    const title = prompt("Yeni bölüm başlığı girin:");
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          const newSec = {
            id: "s-" + Math.random().toString(36).substr(2, 9),
            title,
            lectures: []
          };
          updatedSections = [...(c.sections || []), newSec];
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    setTimeout(async () => {
      await saveCourseSections(courseId, updatedSections);
    }, 100);

    setSuccessMsg("Yeni bölüm eklendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Add Lecture to Section
  const handleAddLecture = async (courseId: string, sectionId: string) => {
    const title = prompt("Yeni ders başlığı girin:");
    if (!title) return;
    const video = prompt("Video dosya ismi (örn: ders_videosu.mp4):") || "video_kaydi_1080p.mp4";

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = c.sections.map((s: any) => {
            if (s.id === sectionId) {
              const newLec = {
                id: "l-" + Math.random().toString(36).substr(2, 9),
                title,
                video
              };
              return { ...s, lectures: [...(s.lectures || []), newLec] };
            }
            return s;
          });
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    setTimeout(async () => {
      await saveCourseSections(courseId, updatedSections);
    }, 100);

    setSuccessMsg("Yeni ders ve video eklendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* DB Warning Banner */}
        {dbError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-3xl backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-red-400 shrink-0 animate-pulse" />
              <div>
                <span className="font-black text-sm uppercase tracking-wider block text-white">Çevrimdışı / Önizleme Modu Aktif</span>
                <p className="text-xs mt-0.5 font-semibold text-slate-400">Veritabanında `courses` tablosu bulunamadı. Lütfen `courses_system.sql` dosyasını Supabase SQL Editöründe çalıştırın.</p>
              </div>
            </div>
            <button 
              onClick={() => alert("courses_system.sql dosyasını çalıştırarak veritabanı entegrasyonunu tamamlayabilirsiniz.")}
              className="text-[10px] font-black uppercase bg-red-500/20 border border-red-500/30 px-3 py-1.5 rounded-xl text-white tracking-widest shrink-0 self-start sm:self-auto"
            >
              Nasıl Kurulur?
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <BookOpen className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Müfredat & Kurs Yönetimi</h1>
              <p className="text-slate-400 text-sm">Yeni ders programları oluşturma, fiyatlandırma, paket & sınıf seviyesi eşleştirme ve eğitmen atamaları.</p>
            </div>
          </div>

          <button 
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 border border-indigo-500/20 shadow-lg shadow-indigo-600/10 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" /> Yeni Kurs Oluştur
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
              placeholder="Kurs adı veya eğitmen ara..." 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {/* Course Grid & Tree View */}
        <div className="flex flex-col gap-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Kurslar yükleniyor...</span>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-16 bg-slate-900 border border-white/5 rounded-3xl text-slate-500 font-bold text-sm">
              Kayıtlı kurs bulunamadı.
            </div>
          ) : (
            filteredCourses.map((course) => {
              const isExpanded = expandedCourseId === course.id;
              const discountedPrice = course.price - (course.price * (course.discount / 100));

              return (
                <div key={course.id} className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-xl flex flex-col">
                  {/* Course Main Summary Row */}
                  <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 bg-slate-950/20">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
                        <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${
                          course.is_published 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {course.is_published ? "YAYINDA" : "TASLAK / GİZLİ"}
                        </span>
                        
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                          {course.subscription_plan_name || "Serbest Erişim"}
                        </span>
                        
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                          {course.grade}
                        </span>

                        <span className="text-xs text-indigo-400 font-bold ml-2">Eğitmen: {course.teacher_name}</span>
                      </div>
                      <h3 className="text-lg font-black text-white">{course.title}</h3>
                      {course.description && (
                        <p className="text-xs text-slate-400 font-semibold mt-1 max-w-2xl">{course.description}</p>
                      )}
                    </div>

                    {/* Erişim Modeli & İşlemler */}
                    <div className="flex items-center gap-4 bg-slate-950 p-3 rounded-2xl border border-slate-850">
                      <div className="flex flex-col">
                        <span className="text-[9px] text-slate-500 font-bold uppercase">Erişim Modeli</span>
                        {course.subscription_plan_id && course.subscription_plan_id !== "free" ? (
                          <span className="text-xs font-black text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20 mt-0.5">
                            ₺{plans.find(p => p.id === course.subscription_plan_id)?.price || 499} / Paket
                          </span>
                        ) : (
                          <span className="text-xs font-black text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 mt-0.5">
                            Ücretsiz / Serbest
                          </span>
                        )}
                      </div>
                      
                      <div className="flex gap-1.5">
                        <button 
                          onClick={() => handleStartEdit(course)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
                          title="Detayları Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleTogglePublish(course.id, course.is_published)}
                          className={`p-1.5 border rounded-lg transition-colors ${
                            course.is_published 
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                              : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-white'
                          }`}
                          title={course.is_published ? "Kursu Gizle" : "Kursu Yayına Al"}
                        >
                          {course.is_published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => handleDeleteCourse(course.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors"
                          title="Kursu Sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Expand Tree button */}
                    <button 
                      onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                      className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white font-bold rounded-xl text-xs border border-white/5 flex items-center gap-1.5 transition-colors self-start md:self-auto"
                    >
                      Müfredatı Düzenle {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* VISUAL HIERARCHY TREE MODULE: Kurs -> Bölüm -> Ders -> Video */}
                  {isExpanded && (
                    <div className="p-6 bg-slate-950/40 border-t border-white/5 flex flex-col gap-6 animate-in slide-in-from-top-3 duration-200">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest block">Müfredat Hiyerarşi Haritası (Kurs {`>`} Bölüm {`>`} Ders {`>`} Video)</span>
                        
                        <button 
                          onClick={() => handleAddSection(course.id)}
                          className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border border-indigo-500/20 transition-colors"
                        >
                          <FolderPlus className="w-3.5 h-3.5" /> Yeni Bölüm Ekle
                        </button>
                      </div>

                      {/* Course Node */}
                      <div className="flex flex-col gap-4 pl-4 border-l border-indigo-500/20 relative">
                        <div className="absolute top-0 left-0 w-2.5 h-2.5 rounded-full bg-indigo-500 -translate-x-[5px]" />
                        <span className="text-sm font-black text-indigo-400 flex items-center gap-2">
                          <BookOpen className="w-4 h-4" /> {course.title} <span className="text-[10px] text-slate-600 font-mono">[{course.id}]</span>
                        </span>

                        {/* Sections Node */}
                        {(!course.sections || course.sections.length === 0) ? (
                          <div className="text-xs text-slate-600 italic pl-6">Bu kursta henüz bölüm veya ders tanımlanmamış. Yukarıdan yeni bölüm ekleyebilirsiniz.</div>
                        ) : (
                          course.sections.map((section: any) => (
                            <div key={section.id} className="flex flex-col gap-3 pl-6 border-l border-cyan-500/20 relative mt-2">
                              <div className="absolute top-2 left-0 w-2 h-2 rounded-full bg-cyan-500 -translate-x-[4px]" />
                              
                              <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
                                <span className="text-xs font-bold text-white flex items-center gap-2">
                                  📂 {section.title} <span className="text-[9px] text-slate-600 font-mono">[{section.id}]</span>
                                </span>
                                
                                <button 
                                  onClick={() => handleAddLecture(course.id, section.id)}
                                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-2.5 py-1 rounded text-[10px] flex items-center gap-1 border border-cyan-500/20 transition-colors"
                                >
                                  <FilePlus className="w-3 h-3" /> Ders/Video Ekle
                                </button>
                              </div>

                              {/* Lectures & Video Node */}
                              {(!section.lectures || section.lectures.length === 0) ? (
                                <div className="text-[10px] text-slate-600 italic pl-6">Bölüm altında kayıtlı ders yok.</div>
                              ) : (
                                section.lectures.map((lecture: any) => (
                                  <div key={lecture.id} className="flex flex-col gap-1.5 pl-6 border-l border-amber-500/20 relative">
                                    <div className="absolute top-2 left-0 w-1.5 h-1.5 rounded-full bg-amber-500 -translate-x-[3px]" />
                                    
                                    <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-900 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                      <span className="font-semibold text-slate-300">📄 {lecture.title}</span>
                                      
                                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                                        <Video className="w-3 h-3" /> Video: {lecture.video}
                                      </span>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          ))
                        )}
                      </div>

                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* CREATE/EDIT MODAL */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <form onSubmit={handleSubmitCourse} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase">
                  {editingCourse ? "Kurs Detaylarını Düzenle" : "Yeni Müfredat Tanımla"}
                </h3>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingCourse(null);
                    setNewTitle("");
                    setDescription("");
                    setSelectedTeacherId("");
                    setSelectedPlanId("");
                    setSelectedGrade("12. Sınıf");
                  }} 
                  className="text-slate-500 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Kurs / Ders Grubu Başlığı</label>
                  <input 
                    type="text" 
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Örn: 10 Adımda Geometri Sıfır Kampı"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Kurs Açıklaması</label>
                  <input 
                    type="text" 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Örn: Sıfırdan başlayanlar için en temel seviye AYT kampı."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Eşleşecek Paket</label>
                    <select 
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">Paket Seçin...</option>
                      {plans.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                      <option value="free">Ücretsiz Paket</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Sınıf Seviyesi</label>
                    <select 
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      {gradeOptions.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1">Atanacak Öğretmen</label>
                  <select 
                    required
                    value={selectedTeacherId}
                    onChange={(e) => setSelectedTeacherId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="">Öğretmen Seçin...</option>
                    {teachers.map(tr => (
                      <option key={tr.id} value={tr.id}>{tr.full_name}</option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-slate-400 flex flex-col gap-1 mt-1">
                  <span className="text-[10px] font-black uppercase text-indigo-400">Akıllı Fiyatlandırma</span>
                  <p className="text-[10px] leading-relaxed">
                    Kurs fiyatı, yukarıda seçilen <strong>Abonelik Paketi</strong> tarafından otomatik belirlenir. Kursa münferit fiyat atanmaz.
                  </p>
                  {selectedPlanId ? (
                    <div className="mt-1.5 pt-1.5 border-t border-slate-900 flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-300">
                        {selectedPlanId === "free" ? "Ücretsiz Paket" : (plans.find(p => p.id === selectedPlanId)?.name || "Seçilen Paket")}
                      </span>
                      <span className="font-black text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        {selectedPlanId === "free" ? "Ücretsiz / Serbest" : `₺${plans.find(p => p.id === selectedPlanId)?.price || 0} / Ay`}
                      </span>
                    </div>
                  ) : (
                    <p className="text-[9px] text-amber-500 font-bold mt-1 flex items-center gap-1">
                      ⚠️ Lütfen bir paket seçin. Yetkilendirme bu pakete göre yapılacaktır.
                    </p>
                  )}
                </div>
              </div>

              <button 
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs flex justify-center items-center mt-2 cursor-pointer transition-colors"
              >
                {editingCourse ? "Değişiklikleri Kaydet" : "Kurs Taslağı Kaydet"}
              </button>
            </form>
          </div>
        )}

      </div>
    </main>
  );
}
