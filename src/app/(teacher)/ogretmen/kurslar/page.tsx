"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  BookOpen, Plus, Settings, Play, FileText, ChevronRight, ChevronDown, 
  Trash2, Upload, MoveUp, MoveDown, CheckCircle, Loader2, Edit, Save, X, Eye, AlertCircle, Tag, ChevronLeft, Sparkles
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
  grade: string;
  sections: SectionNode[];
  subscription_plan_id?: string;
  approval_status?: "draft" | "pending" | "approved";
}

export default function TeacherCoursesPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [authorizedPlanIds, setAuthorizedPlanIds] = useState<string[]>([]);
  const [teacherProfile, setTeacherProfile] = useState<any>(null);

  // Edit/Create Modal states
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("Matematik");
  const [editLevel, setEditLevel] = useState<"Başlangıç" | "Orta" | "İleri">("Orta");
  const [editDuration, setEditDuration] = useState("");
  const [editVisibility, setEditVisibility] = useState<"Yayında" | "Taslak">("Taslak");
  const [editGrade, setEditGrade] = useState("İlkokul 1. Sınıf");

  // File uploads
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [uploadingType, setUploadingType] = useState<string | null>(null);

  const mockCourses: Course[] = [
    {
      id: "c-1",
      title: "12. Sınıf YKS Matematik Kampı",
      description: "Tüm 12. sınıf YKS matematik müfredatını kapsayan, soru çözümleri ve konu anlatımları içeren kapsamlı seri.",
      category: "Matematik",
      level: "Orta",
      duration: "32 Saat",
      visibility: "Yayında",
      grade: "12. Sınıf",
      subscription_plan_id: "plan-12-sinif",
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
      grade: "12. Sınıf",
      subscription_plan_id: "plan-12-sinif",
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

        // Fetch active subscription plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('id, name, price, allowed_grades')
          .eq('status', 'active');

        const activePlans = plansData && plansData.length > 0 ? plansData : [
          { id: "plan-1-sinif", name: "1. Sınıf Paket Aboneliği", price: 299, allowed_grades: ["İlkokul 1. Sınıf"] },
          { id: "plan-2-sinif", name: "2. Sınıf Paket Aboneliği", price: 299, allowed_grades: ["İlkokul 2. Sınıf"] },
          { id: "plan-3-sinif", name: "3. Sınıf Paket Aboneliği", price: 299, allowed_grades: ["İlkokul 3. Sınıf"] },
          { id: "plan-8-sinif", name: "8. Sınıf LGS Hazırlık Paketi", price: 499, allowed_grades: ["Ortaokul 8. Sınıf"] },
          { id: "plan-12-sinif", name: "12. Sınıf YKS Hazırlık Paketi", price: 599, allowed_grades: ["12. Sınıf"] }
        ];
        setPlans(activePlans);

        // Fetch teacher's profile for authorization tracking
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profile) {
          setTeacherProfile(profile);
          if (profile.subscription_plan_id) {
            const ids = profile.subscription_plan_id
              .split(',')
              .map((id: string) => id.trim())
              .filter(Boolean);
            setAuthorizedPlanIds(ids);
          } else {
            // Default: empty list means full authorized access for backwards compatibility
            setAuthorizedPlanIds([]);
          }
        } else {
          setTeacherProfile({
            full_name: "Misafir Eğitmen",
            role: "teacher"
          });
          setAuthorizedPlanIds([]);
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
            grade: c.grade || "İlkokul 1. Sınıf",
            sections: c.sections || [],
            subscription_plan_id: c.subscription_plan_id,
            approval_status: c.approval_status || (c.is_published ? "approved" : "draft")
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
        setTeacherProfile({
          full_name: "Geliştirici Öğretmen",
          role: "teacher",
          subscription_plan_id: "plan-1-sinif,plan-8-sinif"
        });
        setAuthorizedPlanIds(["plan-1-sinif", "plan-8-sinif"]);
        const mappedMock = mockCourses.map(c => ({
          ...c,
          approval_status: "approved" as const
        }));
        setCourses(mappedMock);
        if (mappedMock.length > 0) setSelectedCourse(mappedMock[0]);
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
          grade: course.grade,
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
    setEditGrade(course.grade || "İlkokul 1. Sınıf");
    setIsEditing(true);
  };

  const handleCreateCourse = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Find grade value based on active plan's allowed_grades metadata
    const activePlan = plans.find(p => p.id === selectedPlanId);
    const gradeVal = activePlan?.allowed_grades?.[0] || 
                     (selectedPlanId === 'plan-8-sinif' ? 'Ortaokul 8. Sınıf' : 
                      selectedPlanId === 'plan-12-sinif' ? '12. Sınıf' : 'İlkokul 1. Sınıf');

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
            grade: gradeVal,
            is_published: false,
            teacher_id: user.id,
            subscription_plan_id: selectedPlanId || null,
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
            grade: data.grade || gradeVal,
            subscription_plan_id: data.subscription_plan_id,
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
        grade: gradeVal,
        subscription_plan_id: selectedPlanId || 'free',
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
      visibility: editVisibility,
      grade: editGrade
    };

    setCourses(prev => prev.map(c => c.id === selectedCourse.id ? updated : c));
    setSelectedCourse(updated);
    setIsEditing(false);

    await saveCourseDetails(updated);
  };

  const handleSendToApproval = async (courseId: string) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId);
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .update({ approval_status: 'pending' })
          .eq('id', courseId);
        if (error) throw error;
      } catch (err) {
        console.error("Failed to send course to approval:", err);
      }
    }
    
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, approval_status: 'pending' } : c));
    setSelectedCourse(prev => prev ? { ...prev, approval_status: 'pending' } : null);
    alert("Ders müfredatı yönetici onayına gönderildi!");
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

  const moveLesson = async (courseId: string, sectionId: string, lessonIndex: number, direction: 'up' | 'down') => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    let updatedSections = [...(course.sections || [])];
    updatedSections = updatedSections.map((sec: any) => {
      if (sec.id === sectionId) {
        const lessonsList = [...(sec.lessons || sec.lectures || [])];
        const targetIndex = direction === 'up' ? lessonIndex - 1 : lessonIndex + 1;
        if (targetIndex < 0 || targetIndex >= lessonsList.length) return sec;

        // Swap lessons
        const temp = lessonsList[lessonIndex];
        lessonsList[lessonIndex] = lessonsList[targetIndex];
        lessonsList[targetIndex] = temp;

        return {
          ...sec,
          lessons: lessonsList,
          lectures: lessonsList
        };
      }
      return sec;
    });

    setCourses(courses.map(c => c.id === courseId ? { ...c, sections: updatedSections } : c));
    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => prev ? { ...prev, sections: updatedSections } : null);
    }

    await saveCourseSections(courseId, updatedSections);
  };

  const handleRenameSection = async (courseId: string, sectionId: string) => {
    const section = selectedCourse?.sections.find(s => s.id === sectionId);
    if (!section) return;
    const currentTitle = section.title.replace(/^Bölüm:\s*/, "");
    const title = prompt("Yeni Bölüm Başlığı:", currentTitle);
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = (c.sections || []).map((s: any) => {
            if (s.id === sectionId) {
              return { ...s, title: `Bölüm: ${title}` };
            }
            return s;
          });
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => prev ? {
        ...prev,
        sections: (prev.sections || []).map((s: any) => {
          if (s.id === sectionId) {
            return { ...s, title: `Bölüm: ${title}` };
          }
          return s;
        })
      } : null);
    }

    await saveCourseSections(courseId, updatedSections);
  };

  const handleDeleteSection = async (courseId: string, sectionId: string) => {
    if (!confirm("Bu bölümü ve altındaki tüm dersleri silmek istediğinize emin misiniz?")) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = (c.sections || []).filter((s: any) => s.id !== sectionId);
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => prev ? {
        ...prev,
        sections: (prev.sections || []).filter((s: any) => s.id !== sectionId)
      } : null);
    }

    await saveCourseSections(courseId, updatedSections);
  };

  const handleRenameLesson = async (courseId: string, sectionId: string, lessonId: string) => {
    let currentTitle = "";
    selectedCourse?.sections.forEach(s => {
      if (s.id === sectionId) {
        const lessonsList = s.lessons || s.lectures || [];
        const found = lessonsList.find((l: any) => l.id === lessonId);
        if (found) {
          currentTitle = found.title.replace(/^Ders:\s*/, "");
        }
      }
    });

    const title = prompt("Yeni Ders Başlığı:", currentTitle);
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = (c.sections || []).map((s: any) => {
            if (s.id === sectionId) {
              const lessonsList = s.lessons || s.lectures || [];
              const updatedLessons = lessonsList.map((l: any) => {
                if (l.id === lessonId) {
                  return { ...l, title: `Ders: ${title}` };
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

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => {
        if (!prev) return null;
        const newSecs = (prev.sections || []).map((s: any) => {
          if (s.id === sectionId) {
            const lessonsList = s.lessons || s.lectures || [];
            const updatedLessons = lessonsList.map((l: any) => {
              if (l.id === lessonId) {
                return { ...l, title: `Ders: ${title}` };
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
    }

    await saveCourseSections(courseId, updatedSections);
  };

  const handleDeleteLesson = async (courseId: string, sectionId: string, lessonId: string) => {
    if (!confirm("Bu dersi silmek istediğinize emin misiniz?")) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = (c.sections || []).map((s: any) => {
            if (s.id === sectionId) {
              const lessonsList = s.lessons || s.lectures || [];
              const updatedLessons = lessonsList.filter((l: any) => l.id !== lessonId);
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

    if (selectedCourse?.id === courseId) {
      setSelectedCourse(prev => {
        if (!prev) return null;
        const newSecs = (prev.sections || []).map((s: any) => {
          if (s.id === sectionId) {
            const lessonsList = s.lessons || s.lectures || [];
            const updatedLessons = lessonsList.filter((l: any) => l.id !== lessonId);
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
    }

    await saveCourseSections(courseId, updatedSections);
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
            <p className="text-xs text-slate-400 mt-1">Sınıf paketlerine atanan ders müfredatlarınızı tasarlayın, videolar yükleyin ve materyal havuzunuzu yönetin.</p>
          </div>
        </header>

        {selectedPlanId === null ? (
          /* İki Aşamalı Arayüz - 1. Aşama: Paket/Sınıf Seçimi */
          <div className="flex flex-col gap-6">
            <div className="bg-slate-900/30 border border-white/5 rounded-3xl p-6 md:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] opacity-10 bg-cyan-500 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full blur-[100px] opacity-10 bg-indigo-500 pointer-events-none" />
              
              <div className="flex flex-col gap-3 relative z-10">
                <h2 className="text-lg font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" /> Sınıf ve Paket Seçimi
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                  Yönetmek istediğiniz sınıf düzeyine veya abonelik paketine ait ana başlığı seçerek müfredatı, ders videolarını ve PDF materyallerini düzenlemeye başlayabilirsiniz.
                </p>
              </div>

              {/* Teacher Active Profile Badge */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 shrink-0 w-full md:w-80 relative z-10 flex flex-col gap-2">
                <span className="text-[9px] font-black text-cyan-400 uppercase tracking-widest block">Aktif Eğitmen Profili</span>
                <span className="text-sm font-black text-white">{teacherProfile?.full_name || "Yükleniyor..."}</span>
                
                <div className="border-t border-slate-900 my-1" />
                
                <div className="flex flex-col gap-1">
                  <span className="text-[8px] font-black text-slate-500 uppercase">Yetkili Abonelik Paketleri:</span>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {authorizedPlanIds.length === 0 ? (
                      <span className="text-[9px] font-black bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/20 uppercase">
                        Tüm Sınıflar (Full Yetki)
                      </span>
                    ) : (
                      authorizedPlanIds.map((pid) => {
                        const matchedPlan = plans.find(p => p.id === pid);
                        return (
                          <span key={pid} className="text-[9px] font-black bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 uppercase">
                            {matchedPlan?.name ? matchedPlan.name.replace(" Paket Aboneliği", "").replace(" Hazırlık Paketi", "") : pid}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            {plans.filter(plan => authorizedPlanIds.length === 0 || authorizedPlanIds.includes(plan.id)).length === 0 ? (
              <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-8 rounded-3xl backdrop-blur-xl text-center max-w-2xl mx-auto flex flex-col items-center gap-4">
                <AlertCircle className="w-12 h-12 text-amber-400 animate-pulse shrink-0" />
                <h3 className="text-lg font-black text-white uppercase tracking-wider">Yetkilendirilmiş Abonelik Paketi Bulunamadı</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Hesabınıza atanmış herhangi bir ders veya abonelik paketi yetkisi bulunmuyor. Ders oluşturmak veya müfredat düzenlemek için lütfen sistem yöneticisi (Admin) ile iletişime geçerek branşınıza uygun paket yetkilerinin tanımlanmasını talep edin.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans
                  .filter(plan => authorizedPlanIds.length === 0 || authorizedPlanIds.includes(plan.id))
                  .map((plan) => {
                    const planCourses = courses.filter(c => c.subscription_plan_id === plan.id);
                    
                    return (
                      <div 
                        key={plan.id}
                        onClick={() => {
                          setSelectedPlanId(plan.id);
                          if (planCourses.length > 0) {
                            setSelectedCourse(planCourses[0]);
                          } else {
                            setSelectedCourse(null);
                          }
                        }}
                        className="group bg-slate-900/40 hover:bg-slate-900/80 border border-white/5 hover:border-cyan-500/30 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all duration-300 cursor-pointer hover:-translate-y-1.5 shadow-lg relative overflow-hidden"
                      >
                        {/* Glowing effect on hover */}
                        <div className="absolute -inset-px bg-gradient-to-br from-cyan-500/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        
                        <div className="flex flex-col gap-4 relative z-10">
                          <div className="flex items-center justify-between">
                            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-inner group-hover:scale-110 transition-transform">
                              <BookOpen className="w-6 h-6 text-cyan-400" />
                            </div>
                            <span className="text-[10px] font-black uppercase bg-slate-950 px-3 py-1 rounded-full text-slate-400 border border-slate-900">
                              {planCourses.length} Ders
                            </span>
                          </div>

                          <div className="min-w-0 mt-2">
                            <h3 className="text-base font-black text-white uppercase tracking-wide group-hover:text-cyan-400 transition-colors truncate">
                              {plan.name}
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                              Bu sınıfa atanmış ders serilerini, konu anlatımlarını ve soru bankası videolarını yönetin.
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-white/5 pt-4 flex justify-between items-center relative z-10 text-xs font-bold text-slate-400 group-hover:text-white transition-colors">
                          <span>Müfredatı Düzenle</span>
                          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    );
                  })}

                {/* Serbest Dersler Kartı */}
                {courses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free").length > 0 && (
                  <div 
                    onClick={() => {
                      setSelectedPlanId("free");
                      const freeCourses = courses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free");
                      if (freeCourses.length > 0) {
                        setSelectedCourse(freeCourses[0]);
                      } else {
                        setSelectedCourse(null);
                      }
                    }}
                    className="group bg-slate-900/40 hover:bg-slate-900/80 border border-white/5 hover:border-emerald-500/30 rounded-3xl p-6 flex flex-col justify-between gap-5 transition-all duration-300 cursor-pointer hover:-translate-y-1.5 shadow-lg relative overflow-hidden"
                  >
                    <div className="absolute -inset-px bg-gradient-to-br from-emerald-500/10 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                    
                    <div className="flex flex-col gap-4 relative z-10">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-inner group-hover:scale-110 transition-transform">
                          <Tag className="w-6 h-6 text-emerald-400" />
                        </div>
                        <span className="text-[10px] font-black uppercase bg-slate-950 px-3 py-1 rounded-full text-slate-400 border border-slate-900">
                          {courses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free").length} Ders
                        </span>
                      </div>

                      <div className="min-w-0 mt-2">
                        <h3 className="text-base font-black text-white uppercase tracking-wide group-hover:text-emerald-400 transition-colors truncate">
                          Serbest Dersler
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          Herhangi bir pakete bağlı olmayan genel veya tanıtım içerikli dersleri yönetin.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-4 flex justify-between items-center relative z-10 text-xs font-bold text-slate-400 group-hover:text-white transition-colors">
                      <span>Müfredatı Düzenle</span>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* İki Aşamalı Arayüz - 2. Aşama: Müfredat ve Ders Yönetimi */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Courses list filtered by selectedPlanId */}
            <div className="lg:col-span-1 flex flex-col gap-5">
              <Button 
                variant="ghost" 
                onClick={() => {
                  setSelectedPlanId(null);
                  setSelectedCourse(null);
                }}
                className="w-full justify-start h-10 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-xs font-black uppercase tracking-wider text-cyan-400 hover:text-cyan-300 shrink-0"
              >
                <ChevronLeft className="w-4 h-4 mr-2" /> Tüm Paketlere Dön
              </Button>

              <h2 className="text-sm font-bold text-slate-450 uppercase tracking-wider block mt-1">
                {selectedPlanId === 'free' ? 'Serbest Dersler' : plans.find(p => p.id === selectedPlanId)?.name || 'Ders Listesi'}
              </h2>
              
              <div className="flex flex-col gap-3">
                {courses.filter(c => selectedPlanId === 'free' 
                  ? (!c.subscription_plan_id || c.subscription_plan_id === 'free')
                  : (c.subscription_plan_id === selectedPlanId)
                ).map((course) => (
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
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                          {course.category}
                        </span>
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {course.grade || "1. Sınıf"}
                        </span>
                      </div>
                      {course.approval_status === "approved" ? (
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-900/40 text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-450" /> Onaylandı
                        </span>
                      ) : course.approval_status === "pending" ? (
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-950/50 border border-amber-900/40 text-amber-400 flex items-center gap-1 animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Onay Bekliyor
                        </span>
                      ) : (
                        <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-slate-950 border border-slate-900 text-slate-500 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> Taslak
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-white mt-2 truncate">{course.title}</h3>
                    <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">{course.description}</p>

                    <div className="flex items-center justify-between border-t border-slate-850/50 mt-4 pt-3 text-[10px] text-slate-400">
                      <span className="font-semibold">{course.level} Seviye</span>
                      <span>Süre: {course.duration}</span>
                    </div>
                  </div>
                ))}

                {courses.filter(c => selectedPlanId === 'free' 
                  ? (!c.subscription_plan_id || c.subscription_plan_id === 'free')
                  : (c.subscription_plan_id === selectedPlanId)
                ).length === 0 && (
                  <div className="text-center py-12 text-slate-500 font-bold text-xs bg-slate-900/20 border border-dashed border-slate-850 rounded-2xl p-4">
                    Bu pakette henüz dersiniz bulunmamaktadır. Sağ üstten "Yeni Kurs Oluştur" butonu ile ders ekleyebilirsiniz.
                  </div>
                )}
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
                  <div className="flex gap-2 shrink-0">
                    {selectedCourse.approval_status === "draft" && (
                      <Button 
                        className="bg-amber-600 hover:bg-amber-500 border border-amber-500/20 text-white text-xs shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse"
                        onClick={() => handleSendToApproval(selectedCourse.id)}
                      >
                        <Upload className="w-4 h-4 mr-1.5" /> Onaya Gönder
                      </Button>
                    )}
                    <Button 
                      className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-350 text-xs shrink-0"
                      onClick={() => handleAddChapter(selectedCourse.id)}
                    >
                      <Plus className="w-4 h-4 mr-1.5" /> Yeni Bölüm Ekle
                    </Button>
                  </div>
                </div>

                {/* Informative Approval Banner */}
                {selectedCourse.approval_status === "pending" && (
                  <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-400 animate-pulse shrink-0" />
                    <span>Bu dersin müfredatı yöneticinin onayını beklemektedir. Onaylanana kadar öğrenciler bu derse erişemez.</span>
                  </div>
                )}
                {selectedCourse.approval_status === "approved" && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Bu ders yönetici tarafından onaylanmış ve öğrenciler için yayına alınmıştır.</span>
                  </div>
                )}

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
                              title="Bölümü Yukarı Taşı"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button 
                              size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-500 hover:text-white"
                              onClick={() => moveSection(selectedCourse.id, chIdx, 'down')}
                              disabled={chIdx === selectedCourse.sections.length - 1}
                              title="Bölümü Aşağı Taşı"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </Button>
                            <Button 
                              size="sm" variant="ghost" className="h-6 w-6 p-0 text-cyan-500/70 hover:text-cyan-400"
                              onClick={() => handleRenameSection(selectedCourse.id, chapter.id)}
                              title="Bölümü Yeniden Adlandır"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>
                            <Button 
                              size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-500/70 hover:text-red-400"
                              onClick={() => handleDeleteSection(selectedCourse.id, chapter.id)}
                              title="Bölümü Sil"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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
                              lessonsList.map((lesson, lIdx) => (
                                <div key={lesson.id} className="p-3 bg-slate-900/20 border border-slate-850/40 rounded-xl flex flex-col gap-2">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-300">{lesson.title}</span>
                                    <div className="flex gap-1.5">
                                      <Button 
                                        size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-500 hover:text-white"
                                        onClick={() => moveLesson(selectedCourse.id, chapter.id, lIdx, 'up')}
                                        disabled={lIdx === 0}
                                        title="Dersi Yukarı Taşı"
                                      >
                                        <MoveUp className="w-3.5 h-3.5" />
                                      </Button>
                                      <Button 
                                        size="sm" variant="ghost" className="h-6 w-6 p-0 text-slate-500 hover:text-white"
                                        onClick={() => moveLesson(selectedCourse.id, chapter.id, lIdx, 'down')}
                                        disabled={lIdx === lessonsList.length - 1}
                                        title="Dersi Aşağı Taşı"
                                      >
                                        <MoveDown className="w-3.5 h-3.5" />
                                      </Button>
                                      <Button 
                                        size="sm" variant="ghost" className="h-6 w-6 p-0 text-cyan-500/70 hover:text-cyan-400"
                                        onClick={() => handleRenameLesson(selectedCourse.id, chapter.id, lesson.id)}
                                        title="Dersi Yeniden Adlandır"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </Button>
                                      <Button 
                                        size="sm" variant="ghost" className="h-6 w-6 p-0 text-red-500/70 hover:text-red-400"
                                        onClick={() => handleDeleteLesson(selectedCourse.id, chapter.id, lesson.id)}
                                        title="Dersi Sil"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </Button>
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
      )}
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

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Sınıf Seviyesi</label>
                  <select 
                    value={editGrade}
                    onChange={(e) => setEditGrade(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="İlkokul 1. Sınıf">İlkokul 1. Sınıf</option>
                    <option value="İlkokul 2. Sınıf">İlkokul 2. Sınıf</option>
                    <option value="İlkokul 3. Sınıf">İlkokul 3. Sınıf</option>
                    <option value="İlkokul 4. Sınıf">İlkokul 4. Sınıf</option>
                    <option value="Ortaokul 5. Sınıf">Ortaokul 5. Sınıf</option>
                    <option value="Ortaokul 6. Sınıf">Ortaokul 6. Sınıf</option>
                    <option value="Ortaokul 7. Sınıf">Ortaokul 7. Sınıf</option>
                    <option value="Ortaokul 8. Sınıf">Ortaokul 8. Sınıf</option>
                    <option value="9. Sınıf">9. Sınıf</option>
                    <option value="10. Sınıf">10. Sınıf</option>
                    <option value="11. Sınıf">11. Sınıf</option>
                    <option value="12. Sınıf">12. Sınıf</option>
                    <option value="Mezun">Mezun</option>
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
