"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  BookOpen, Plus, Settings, Play, FileText, ChevronRight, ChevronDown, 
  Trash2, Upload, MoveUp, MoveDown, CheckCircle, Loader2, Edit, Save, X, Eye, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface VideoNode {
  id: string;
  title: string;
  url: string;
  duration: string;
}

interface LessonNode {
  id: string;
  title: string;
  video?: string;
  duration?: string;
  pdf_url?: string;
  pdf_name?: string;
  videos: VideoNode[];
  materials: { title: string; type: string; size: string }[];
}

interface SectionNode {
  id: string;
  title: string;
  lessons: LessonNode[];
  lectures?: LessonNode[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: "Başlangıç" | "Orta" | "İleri";
  duration: string;
  visibility: "Yayında" | "Taslak";
  sections: SectionNode[];
}

export default function TeacherCoursesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Edit/Create Modal states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("Matematik");
  const [editLevel, setEditLevel] = useState<"Başlangıç" | "Orta" | "İleri">("Orta");
  const [editDuration, setEditDuration] = useState("");
  const [editVisibility, setEditVisibility] = useState<"Yayında" | "Taslak">("Taslak");

  // File uploads
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadingType, setUploadingType] = useState<string | null>(null);

  const mockCourses: Course[] = [
    {
      id: "c-1",
      title: "Sıfırdan AYT Matematik Kampı",
      description: "Tüm AYT matematik müfredatını kapsayan, soru çözümleri ve konu anlatımları içeren kapsamlı seri.",
      category: "Matematik",
      level: "Orta",
      duration: "32 Saat",
      visibility: "Yayında",
      sections: [
        {
          id: "ch-1",
          title: "Bölüm 1: Trigonometri Temelleri",
          lessons: [
            {
              id: "l-1",
              title: "Ders 1: Birim Çember ve Trigonometrik Fonksiyonlar",
              video: "Birim Çember Anlatımı.mp4",
              duration: "18:45",
              pdf_url: "Trigonometri Formül Kağıdı.pdf",
              pdf_name: "Trigonometri Formül Kağıdı.pdf",
              videos: [
                { id: "v-1", title: "Birim Çember Anlatımı.mp4", url: "#", duration: "18:45" }
              ],
              materials: [
                { title: "Trigonometri Formül Kağıdı.pdf", type: "PDF", size: "2.4 MB" }
              ]
            },
            {
              id: "l-2",
              title: "Ders 2: Toplam-Fark ve Yarım Açı Formülleri",
              video: "Yarım Açı İspatları ve Soru Çözümü.mp4",
              duration: "25:30",
              videos: [
                { id: "v-2", title: "Yarım Açı İspatları ve Soru Çözümü.mp4", url: "#", duration: "25:30" }
              ],
              materials: []
            }
          ]
        },
        {
          id: "ch-2",
          title: "Bölüm 2: Logaritma ve Diziler",
          lessons: [
            {
              id: "l-3",
              title: "Ders 1: Logaritma Fonksiyonu Özellikleri",
              video: "Logaritma Giriş.mp4",
              duration: "21:10",
              pdf_url: "Logaritma Soru Bankası.pdf",
              pdf_name: "Logaritma Soru Bankası.pdf",
              videos: [
                { id: "v-3", title: "Logaritma Giriş.mp4", url: "#", duration: "21:10" }
              ],
              materials: [
                { title: "Logaritma Soru Bankası.pdf", type: "PDF", size: "5.1 MB" }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "c-2",
      title: "Limit-Türev-İntegral Masterclass",
      description: "Limit, Türev ve İntegral konularına odaklanan, yeni nesil ve ÖSYM tarzı soru çözümlerini barındıran ileri seviye program.",
      category: "Matematik",
      level: "İleri",
      duration: "18 Saat",
      visibility: "Taslak",
      sections: []
    }
  ];

  // Load actual courses for the assigned teacher
  useEffect(() => {
    async function loadCourses() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch courses where teacher_id matches user.id
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select('*')
          .eq('teacher_id', user.id);

        if (coursesError) {
          console.warn("Courses table error, fallback to offline preview mode:", coursesError);
          setDbError(true);
          setCourses(mockCourses);
          if (mockCourses.length > 0) setSelectedCourse(mockCourses[0]);
        } else if (coursesData) {
          setDbError(false);
          const mapped: Course[] = coursesData.map((c: any) => ({
            id: c.id,
            title: c.title || "İsimsiz Kurs",
            description: c.description || "",
            category: c.category || "Matematik",
            level: (c.level as any) || "Orta",
            duration: c.duration || "0 Saat",
            visibility: c.is_published ? "Yayında" : "Taslak",
            sections: c.sections || []
          }));
          setCourses(mapped);
          if (mapped.length > 0) {
            setSelectedCourse(mapped[0]);
          }
        }
      } catch (err) {
        console.error("Load courses error:", err);
        setDbError(true);
        setCourses(mockCourses);
        if (mockCourses.length > 0) setSelectedCourse(mockCourses[0]);
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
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

  // Persist course settings changes to Supabase
  const saveCourseDetails = async (course: Course) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(course.id);
    if (!isUuid || dbError) return;

    try {
      const { error } = await supabase
        .from('courses')
        .update({
          title: course.title,
          description: course.description,
          category: course.category,
          level: course.level,
          duration: course.duration,
          is_published: course.visibility === "Yayında"
        })
        .eq('id', course.id);
      if (error) throw error;
    } catch (err) {
      console.error("Failed to save course details to Supabase:", err);
    }
  };

  const handleOpenEdit = (course: Course) => {
    setSelectedCourse(course);
    setEditTitle(course.title);
    setEditDesc(course.description);
    setEditCategory(course.category);
    setEditLevel(course.level);
    setEditDuration(course.duration);
    setEditVisibility(course.visibility);
    setIsEditing(true);
  };

  const handleCreateCourse = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    if (!dbError) {
      try {
        const { data, error } = await supabase
          .from('courses')
          .insert({
            title: "Yeni Eğitim Kursu",
            description: "Kurs detaylarını buraya giriniz.",
            category: "Matematik",
            level: "Orta",
            duration: "0 Saat",
            is_published: false,
            teacher_id: user.id,
            sections: []
          })
          .select()
          .single();

        if (error) throw error;

        if (data) {
          const newCourse: Course = {
            id: data.id,
            title: data.title,
            description: data.description || "",
            category: data.category || "Matematik",
            level: (data.level as any) || "Orta",
            duration: data.duration || "0 Saat",
            visibility: "Taslak",
            sections: []
          };
          setCourses([newCourse, ...courses]);
          setSelectedCourse(newCourse);
          handleOpenEdit(newCourse);
        }
      } catch (err) {
        console.error("Failed to create course in DB:", err);
      }
    } else {
      const newCourse: Course = {
        id: `c-${Date.now()}`,
        title: "Yeni Eğitim Kursu (Önizleme)",
        description: "Kurs detaylarını buraya giriniz.",
        category: "Matematik",
        level: "Orta",
        duration: "0 Saat",
        visibility: "Taslak",
        sections: []
      };
      setCourses([newCourse, ...courses]);
      setSelectedCourse(newCourse);
      handleOpenEdit(newCourse);
    }
  };

  const handleSaveCourse = async () => {
    if (!selectedCourse) return;
    const updated: Course = {
      ...selectedCourse,
      title: editTitle,
      description: editDesc,
      category: editCategory,
      level: editLevel,
      duration: editDuration,
      visibility: editVisibility
    };

    setCourses(prev => prev.map(c => c.id === selectedCourse.id ? updated : c));
    setSelectedCourse(updated);
    setIsEditing(false);

    await saveCourseDetails(updated);
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm("Bu kursu tamamen silmek istediğinize emin misiniz?")) return;
    
    setCourses(courses.filter(c => c.id !== id));
    if (selectedCourse?.id === id) {
      setSelectedCourse(null);
      setIsEditing(false);
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isUuid && !dbError) {
      try {
        await supabase.from('courses').delete().eq('id', id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Chapter (Section) & Lesson hierarchy interactions
  const handleAddChapter = async (courseId: string) => {
    const title = prompt("Yeni Bölüm Başlığı:");
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          const newSec = {
            id: "s-" + Math.random().toString(36).substr(2, 9),
            title: `Bölüm: ${title}`,
            lessons: [],
            lectures: []
          };
          updatedSections = [...(c.sections || []), newSec];
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => prev ? { ...prev, sections: [...(prev.sections || []), {
        id: "s-" + Math.random().toString(36).substr(2, 9),
        title: `Bölüm: ${title}`,
        lessons: [],
        lectures: []
      }] } : null);
    }

    await saveCourseSections(courseId, updatedSections);
  };

  const handleAddLesson = async (courseId: string, sectionId: string) => {
    const title = prompt("Yeni Ders Başlığı:");
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = (c.sections || []).map((s: any) => {
            if (s.id === sectionId) {
              const newLec = {
                id: "l-" + Math.random().toString(36).substr(2, 9),
                title: `Ders: ${title}`,
                video: "",
                duration: "0 Saat",
                pdf_url: "",
                pdf_name: "",
                videos: [],
                materials: []
              };
              const lessonsList = s.lessons || s.lectures || [];
              return { 
                ...s, 
                lessons: [...lessonsList, newLec],
                lectures: [...lessonsList, newLec]
              };
            }
            return s;
          });
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => {
        if (!prev) return null;
        const newSecs = (prev.sections || []).map((s: any) => {
          if (s.id === sectionId) {
            const newLec = {
              id: "l-" + Math.random().toString(36).substr(2, 9),
              title: `Ders: ${title}`,
              video: "",
              duration: "0 Saat",
              pdf_url: "",
              pdf_name: "",
              videos: [],
              materials: []
            };
            const lessonsList = s.lessons || s.lectures || [];
            return { 
              ...s, 
              lessons: [...lessonsList, newLec],
              lectures: [...lessonsList, newLec]
            };
          }
          return s;
        });
        return { ...prev, sections: newSecs };
      });
    }

    await saveCourseSections(courseId, updatedSections);
  };

  // Move chapters/sections
  const moveSection = async (courseId: string, index: number, direction: 'up' | 'down') => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    const newSections = [...(course.sections || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;

    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    setCourses(courses.map(c => c.id === courseId ? { ...c, sections: newSections } : c));
    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => prev ? { ...prev, sections: newSections } : null);
    }

    await saveCourseSections(courseId, newSections);
  };

  // Upload actions mapping
  const handleUploadComplete = async (lessonId: string, type: 'video' | 'material', fileName: string) => {
    if (!selectedCourse) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === selectedCourse.id) {
          updatedSections = (c.sections || []).map((s: any) => {
            const lessonsList = s.lessons || s.lectures || [];
            const hasLesson = lessonsList.some((l: any) => l.id === lessonId);
            if (hasLesson) {
              const updatedLessons = lessonsList.map((l: any) => {
                if (l.id === lessonId) {
                  if (type === 'video') {
                    return { 
                      ...l, 
                      video: fileName, 
                      duration: "18:45",
                      videos: [{ id: `v-${Date.now()}`, title: fileName, url: "#", duration: "18:45" }]
                    };
                  } else {
                    return { 
                      ...l, 
                      pdf_url: fileName, 
                      pdf_name: fileName,
                      materials: [{ title: fileName, type: "PDF", size: "2.4 MB" }]
                    };
                  }
                }
                return l;
              });
              return { 
                ...s, 
                lessons: updatedLessons,
                lectures: updatedLessons
              };
            }
            return s;
          });
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    setSelectedCourse(prev => {
      if (!prev) return null;
      const newSecs = (prev.sections || []).map((s: any) => {
        const lessonsList = s.lessons || s.lectures || [];
        const hasLesson = lessonsList.some((l: any) => l.id === lessonId);
        if (hasLesson) {
          const updatedLessons = lessonsList.map((l: any) => {
            if (l.id === lessonId) {
              if (type === 'video') {
                return { 
                  ...l, 
                  video: fileName, 
                  duration: "18:45",
                  videos: [{ id: `v-${Date.now()}`, title: fileName, url: "#", duration: "18:45" }]
                };
              } else {
                return { 
                  ...l, 
                  pdf_url: fileName, 
                  pdf_name: fileName,
                  materials: [{ title: fileName, type: "PDF", size: "2.4 MB" }]
                };
              }
            }
            return l;
          });
          return { 
            ...s, 
            lessons: updatedLessons,
            lectures: updatedLessons
          };
        }
        return s;
      });
      return { ...prev, sections: newSecs };
    });

    setTimeout(async () => {
      await saveCourseSections(selectedCourse.id, updatedSections);
    }, 100);
  };

  const handleUploadSimulate = (lessonId: string, type: 'video' | 'material') => {
    const key = `${lessonId}-${type}`;
    setUploadingType(key);
    setUploadProgress(prev => ({ ...prev, [key]: 10 }));

    const mockFileNames = {
      video: ["birim_cember_anlatimi.mp4", "yarim_aci_formulleri.mp4", "logaritma_giris.mp4", "limit_tanimi.mp4"],
      material: ["Trigonometri_Formul_Kagidi.pdf", "Logaritma_Soru_Bankasi.pdf", "Limit_Turev_Notlari.pdf"]
    };

    const fileName = type === 'video' 
      ? mockFileNames.video[Math.floor(Math.random() * mockFileNames.video.length)]
      : mockFileNames.material[Math.floor(Math.random() * mockFileNames.material.length)];

    const interval = setInterval(() => {
      setUploadProgress(prev => {
        const current = prev[key] || 0;
        if (current >= 100) {
          clearInterval(interval);
          setUploadingType(null);
          setTimeout(() => {
            handleUploadComplete(lessonId, type, fileName);
            alert(type === 'video' ? `Video (${fileName}) başarıyla yüklendi ve işlendi!` : `Ders notu (${fileName}) PDF olarak yüklendi.`);
          }, 100);
          return prev;
        }
        return { ...prev, [key]: current + 30 };
      });
    }, 400);
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Eğitim kursları yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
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
          </div>
        )}

        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Kurs Yönetimi</h1>
            <p className="text-xs text-slate-400 mt-1">Yeni ders serileri tasarlayın, videolar yükleyin ve materyal havuzunuzu yönetin.</p>
          </div>
          <Button 
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all"
            onClick={handleCreateCourse}
          >
            <Plus className="w-4 h-4 mr-2" /> Yeni Kurs Oluştur
          </Button>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Courses list */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Eğitim Paketlerim ({courses.length})</h2>
            
            <div className="flex flex-col gap-3">
              {courses.map((course) => (
                <div 
                  key={course.id} 
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    selectedCourse?.id === course.id 
                      ? "bg-cyan-950/20 border-cyan-500/50 shadow-md shadow-cyan-950/20" 
                      : "bg-slate-900/40 border-slate-850 hover:border-slate-800"
                  }`}
                  onClick={() => setSelectedCourse(course)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                      {course.category}
                    </span>
                    <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                      course.visibility === "Yayında" ? "bg-emerald-950/50 border border-emerald-900/40 text-emerald-400" : "bg-slate-950 border border-slate-800 text-slate-500"
                    }`}>
                      {course.visibility}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white mt-2 truncate">{course.title}</h3>
                  <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">{course.description}</p>

                  <div className="flex items-center justify-between border-t border-slate-850/50 mt-4 pt-3 text-[10px] text-slate-400">
                    <span className="font-semibold">{course.level} Seviye</span>
                    <span>Süre: {course.duration}</span>
                  </div>

                  <div className="flex justify-end gap-1.5 mt-3 border-t border-slate-850/30 pt-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-slate-400 hover:text-white"
                      onClick={(e) => { e.stopPropagation(); handleOpenEdit(course); }}
                    >
                      <Edit className="w-3.5 h-3.5 mr-1" /> Düzenle
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-7 text-[10px] text-red-400 hover:bg-red-500/10 hover:text-red-300"
                      onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course.id); }}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Sil
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Course Tree view */}
          <div className="lg:col-span-2">
            {selectedCourse ? (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
                
                {/* Selected Course Header */}
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{selectedCourse.category} • {selectedCourse.level}</span>
                    <h2 className="text-lg font-black text-white mt-1">{selectedCourse.title}</h2>
                    <p className="text-xs text-slate-400 mt-1.5">{selectedCourse.description}</p>
                  </div>
                  <Button 
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-350 text-xs shrink-0"
                    onClick={() => handleAddChapter(selectedCourse.id)}
                  >
                    <Plus className="w-4 h-4 mr-1.5" /> Yeni Bölüm Ekle
                  </Button>
                </div>

                {/* Chapters/Sections Node */}
                <div className="flex flex-col gap-4">
                  {selectedCourse.sections && selectedCourse.sections.length > 0 ? (
                    selectedCourse.sections.map((chapter, chIdx) => (
                      <div key={chapter.id} className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex flex-col gap-3 relative">
                        
                        {/* Section Control Panel */}
                        <div className="flex justify-between items-center bg-slate-950/70 p-2.5 rounded-lg border border-slate-850/50">
                          <span className="text-xs font-bold text-slate-200">{chapter.title}</span>
                          <div className="flex items-center gap-1">
                            <Button 
                              size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-500 hover:text-white"
                              onClick={() => moveSection(selectedCourse.id, chIdx, 'up')}
                              disabled={chIdx === 0}
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button 
                              size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-500 hover:text-white"
                              onClick={() => moveSection(selectedCourse.id, chIdx, 'down')}
                              disabled={chIdx === selectedCourse.sections.length - 1}
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </Button>
                            <Button 
                              size="sm" className="h-6 text-[10px] bg-slate-900 hover:bg-slate-850 text-slate-300 ml-2"
                              onClick={() => handleAddLesson(selectedCourse.id, chapter.id)}
                            >
                              <Plus className="w-3 h-3 mr-1" /> Ders Ekle
                            </Button>
                          </div>
                        </div>

                        {/* Lessons list inside chapter */}
                        <div className="flex flex-col gap-3.5 pl-4 border-l border-slate-850">
                          {(() => {
                            const lessonsList = chapter.lessons || chapter.lectures || [];
                            return lessonsList.length > 0 ? (
                              lessonsList.map((lesson) => (
                                <div key={lesson.id} className="p-3 bg-slate-900/20 border border-slate-850/40 rounded-xl flex flex-col gap-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-300">{lesson.title}</span>
                                    <div className="flex gap-1.5">
                                      <Button 
                                        size="sm" variant="ghost" 
                                        className="h-6 text-[9px] text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40"
                                        onClick={() => handleUploadSimulate(lesson.id, 'video')}
                                      >
                                        <Upload className="w-3 h-3 mr-1" /> Video Yükle
                                      </Button>

                                      <Button 
                                        size="sm" variant="ghost" 
                                        className="h-6 text-[9px] text-indigo-400 bg-indigo-950/20 hover:bg-indigo-950/40"
                                        onClick={() => handleUploadSimulate(lesson.id, 'material')}
                                      >
                                        <Upload className="w-3 h-3 mr-1" /> PDF Ekle
                                      </Button>
                                    </div>
                                  </div>

                                  {/* Progress Simulation */}
                                  {uploadProgress[`${lesson.id}-video`] !== undefined && (
                                    <div className="mt-1 flex flex-col gap-1">
                                      <div className="flex justify-between text-[8px] text-slate-400 font-bold">
                                        <span>Video Yükleniyor...</span>
                                        <span>%{Math.min(uploadProgress[`${lesson.id}-video`], 100)}</span>
                                      </div>
                                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                                        <div className="bg-cyan-400 h-full transition-all duration-300" style={{ width: `${Math.min(uploadProgress[`${lesson.id}-video`], 100)}%` }} />
                                      </div>
                                    </div>
                                  )}

                                  {uploadProgress[`${lesson.id}-material`] !== undefined && (
                                    <div className="mt-1 flex flex-col gap-1">
                                      <div className="flex justify-between text-[8px] text-slate-400 font-bold">
                                        <span>Ders Notu PDF Yükleniyor...</span>
                                        <span>%{Math.min(uploadProgress[`${lesson.id}-material`], 100)}</span>
                                      </div>
                                      <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                                        <div className="bg-indigo-400 h-full transition-all duration-300" style={{ width: `${Math.min(uploadProgress[`${lesson.id}-material`], 100)}%` }} />
                                      </div>
                                    </div>
                                  )}

                                  {/* Lesson Videos Node */}
                                  {(() => {
                                    const videos = lesson.videos || (lesson.video ? [{ id: 'v1', title: lesson.video, url: '#', duration: lesson.duration || '18:45' }] : []);
                                    return videos.map((vid: any) => (
                                      <div key={vid.id} className="flex items-center justify-between bg-slate-950/50 p-2 rounded-lg text-xs text-slate-400 pl-3">
                                        <div className="flex items-center gap-2">
                                          <Play className="w-3.5 h-3.5 text-cyan-400" />
                                          <span className="truncate max-w-[200px] text-slate-300">{vid.title}</span>
                                        </div>
                                        <span className="text-[10px] text-slate-500 font-medium shrink-0">{vid.duration}</span>
                                      </div>
                                    ));
                                  })()}

                                  {/* Lesson Materials Node */}
                                  {(() => {
                                    const materials = lesson.materials || (lesson.pdf_url ? [{ title: lesson.pdf_name || lesson.pdf_url, type: 'PDF', size: '2.4 MB' }] : []);
                                    return materials.map((mat: any, mIdx: number) => (
                                      <div key={mIdx} className="flex items-center justify-between bg-slate-950/50 p-2 rounded-lg text-xs text-slate-400 pl-3">
                                        <div className="flex items-center gap-2">
                                          <FileText className="w-3.5 h-3.5 text-indigo-400" />
                                          <span className="truncate max-w-[200px] text-slate-300">{mat.title}</span>
                                        </div>
                                        <span className="text-[9px] text-indigo-400 bg-indigo-950/30 px-2 py-0.5 rounded font-black shrink-0">{mat.size || '2.4 MB'}</span>
                                      </div>
                                    ));
                                  })()}

                                </div>
                              ))
                            ) : (
                              <span className="text-[10px] text-slate-500 italic py-1 pl-2">Henüz ders veya konu eklenmemiş.</span>
                            );
                          })()}
                        </div>

                      </div>
                    ))
                  ) : (
                    <div className="text-center text-xs text-slate-500 py-10 bg-slate-950/20 border border-dashed border-slate-850 rounded-xl">
                      Bu kursa ait herhangi bir bölüm bulunmuyor. Yeni bir bölüm ekleyerek başlayın.
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
                <BookOpen className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-300">Eğitim Kursu Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Bölümleri, dersleri ve dokümanları yönetmek için soldaki menüden bir kurs seçin veya yeni bir tane oluşturun.</p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Course Edit/Create Modal */}
      {isEditing && selectedCourse && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-350 flex flex-col">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-850 bg-slate-950/40">
              <h3 className="text-sm font-bold text-white font-black uppercase">Kurs Ayarlarını Düzenle</h3>
              <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-4 overflow-y-auto max-h-[75vh]">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Kurs Başlığı</label>
                <input 
                  type="text" 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400">Açıklama</label>
                <textarea 
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Kategori</label>
                  <select 
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Matematik">Matematik</option>
                    <option value="Fizik">Fizik</option>
                    <option value="Geometri">Geometri</option>
                    <option value="Kimya">Kimya</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Zorluk Seviyesi</label>
                  <select 
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Başlangıç">Başlangıç</option>
                    <option value="Orta">Orta</option>
                    <option value="İleri">İleri</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Süre</label>
                  <input 
                    type="text" 
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Görünürlük Durumu</label>
                  <select 
                    value={editVisibility}
                    onChange={(e) => setEditVisibility(e.target.value as any)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Yayında">Yayında (Aktif)</option>
                    <option value="Taslak">Taslak (Gizli)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-850 bg-slate-950/40 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" className="text-slate-400" onClick={() => setIsEditing(false)}>İptal</Button>
              <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold" onClick={handleSaveCourse}>
                Kaydet ve Kapat
              </Button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
