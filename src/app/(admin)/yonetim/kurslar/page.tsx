"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  BookOpen, Plus, UserPlus, Eye, EyeOff, Tag, ArrowRight, 
  FolderPlus, FilePlus, Video, ChevronDown, ChevronRight, 
  Trash2, Edit, CheckCircle, Search, HelpCircle, Loader2, X, AlertCircle, ThumbsUp, ThumbsDown, GripVertical,
  FileText, ShieldCheck, Gamepad2
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { sanitizeHtml, verifyFileSignature } from "@/utils/sanitize";

export default function CoursesPage() {
  // Helper for color coding item elements based on their type to prevent confusion
  const getItemStyles = (type: "video" | "game" | "exam" | string) => {
    switch (type) {
      case "game":
        return {
          borderClass: "border-amber-500/20",
          bulletElement: (
            <div className="absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-slate-950 border border-amber-500/40 text-amber-450 flex items-center justify-center shadow-[0_0_8px_rgba(245,158,11,0.2)] animate-in zoom-in-50 duration-200">
              <Gamepad2 className="w-2.5 h-2.5" />
            </div>
          ),
          dragOverClass: "border-amber-450 bg-amber-500/10 shadow-lg shadow-amber-500/10",
          dragDashed: "border-dashed border-amber-500/30",
          tagClass: "text-amber-400 bg-amber-500/5 border-amber-500/10",
        };
      case "exam":
        return {
          borderClass: "border-indigo-500/20",
          bulletElement: (
            <div className="absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-slate-950 border border-indigo-500/40 text-indigo-450 flex items-center justify-center shadow-[0_0_8px_rgba(99,102,241,0.2)] animate-in zoom-in-50 duration-200">
              <FileText className="w-2.5 h-2.5" />
            </div>
          ),
          dragOverClass: "border-indigo-450 bg-indigo-500/10 shadow-lg shadow-indigo-500/10",
          dragDashed: "border-dashed border-indigo-500/30",
          tagClass: "text-indigo-400 bg-indigo-500/5 border-indigo-500/10",
        };
      case "video":
      default:
        return {
          borderClass: "border-emerald-500/20",
          bulletElement: (
            <div className="absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 z-10 w-5 h-5 rounded-full bg-slate-950 border border-emerald-500/40 text-emerald-450 flex items-center justify-center shadow-[0_0_8px_rgba(16,185,129,0.2)] animate-in zoom-in-50 duration-200">
              <Video className="w-2.5 h-2.5" />
            </div>
          ),
          dragOverClass: "border-emerald-450 bg-emerald-500/10 shadow-lg shadow-emerald-500/10",
          dragDashed: "border-dashed border-emerald-500/30",
          tagClass: "text-emerald-400 bg-emerald-500/5 border-emerald-500/10",
        };
    }
  };

  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dbError, setDbError] = useState(false);
  const [exams, setExams] = useState<any[]>([]);
  
  // Add Exam Modal States
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [examCourseId, setExamCourseId] = useState("");
  const [examSectionId, setExamSectionId] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [examType, setExamType] = useState("TYT");
  const [examDuration, setExamDuration] = useState("135");
  const [examCategory, setExamCategory] = useState("Genel Deneme");

  // Dynamic Question Builder states
  interface FormQuestion {
    id: string;
    type?: "multiple-choice" | "multiple-choice-image" | "true-false" | "open-ended";
    subject: string;
    content: string;
    qImageUrl?: string;
    optImageUrls?: string[];
    options: string[];
    correctAnswer: string;
    solution: string;
    showQImage?: boolean;
    showOptImages?: boolean;
  }

  const [formQuestions, setFormQuestions] = useState<FormQuestion[]>([
    {
      id: "q-initial",
      type: "multiple-choice",
      subject: "Matematik",
      content: "f(x) = 3x - 5 fonksiyonunun tersi nedir?",
      qImageUrl: "",
      optImageUrls: ["", "", "", ""],
      options: ["(x + 5)/3", "(x - 3)/5", "3x + 5", "x/3 + 5"],
      correctAnswer: "(x + 5)/3",
      solution: "y = 3x - 5 ise y + 5 = 3x ve x = (y + 5)/3 olur. Değişkenleri değiştirirsek tersi (x + 5)/3'tür."
    }
  ]);
  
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

  const [subjectOptions, setSubjectOptions] = useState<string[]>([]);
  const [showAddSubjectInput, setShowAddSubjectInput] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [addingSubject, setAddingSubject] = useState(false);

  // Preview Modal States
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [previewType, setPreviewType] = useState<"lecture" | "exam" | null>(null);

  const handlePreviewContent = (item: any, type: "lecture" | "exam") => {
    setPreviewItem(item);
    setPreviewType(type);
    setShowPreviewModal(true);
  };

  const [editingExam, setEditingExam] = useState<any | null>(null);

  // Edit Lecture (Video) Modal States
  const [showEditLectureModal, setShowEditLectureModal] = useState(false);

  // Add Lecture (Video) Modal States
  const [showAddLectureModal, setShowAddLectureModal] = useState(false);
  const [addLectureCourseId, setAddLectureCourseId] = useState("");
  const [addLectureSectionId, setAddLectureSectionId] = useState("");
  const [addLectureTitle, setAddLectureTitle] = useState("");
  const [addLectureVideo, setAddLectureVideo] = useState("video_kaydi_1080p.mp4");
  const [editLectureCourseId, setEditLectureCourseId] = useState("");
  const [editLectureSectionId, setEditLectureSectionId] = useState("");
  const [editLectureId, setEditLectureId] = useState("");
  const [editLectureTitle, setEditLectureTitle] = useState("");
  const [editLectureVideo, setEditLectureVideo] = useState("");

  // Drag & Drop State Hooks
  const [draggedOverPlanId, setDraggedOverPlanId] = useState<string | null>(null);
  const [draggingCourseId, setDraggingCourseId] = useState<string | null>(null);
  const [draggedOverSectionId, setDraggedOverSectionId] = useState<string | null>(null);
  const [draggingLectureInfo, setDraggingLectureInfo] = useState<{ courseId: string, sectionId: string, lectureId: string } | null>(null);
  const [draggingSectionInfo, setDraggingSectionInfo] = useState<{ courseId: string, sectionId: string } | null>(null);
  const [draggedOverLectureId, setDraggedOverLectureId] = useState<string | null>(null);
  const [draggedOverCourseId, setDraggedOverCourseId] = useState<string | null>(null);
  const [draggingPlanId, setDraggingPlanId] = useState<string | null>(null);
  const [draggedOverPlanIdForPlanSort, setDraggedOverPlanIdForPlanSort] = useState<string | null>(null);
  const [planTeachers, setPlanTeachers] = useState<Record<string, string>>({});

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
      approval_status: "approved",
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
      ],
      sort_order: 1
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
      approval_status: "approved",
      sections: [
        {
          id: "s-3",
          title: "Madde ve Özellikleri",
          lectures: [
            { id: "l-4", title: "Özkütle ve Hacim Ölçümleri", video: "ozkutle_hacim_1080p.mp4" }
          ]
        }
      ],
      sort_order: 2
    }
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Fetch teachers
        const { data: teachersData } = await supabase
          .from('profiles')
          .select('id, full_name, subscription_plan_id')
          .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen');

        if (teachersData) setTeachers(teachersData);

        // Fetch subscription plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('id, name, price, sort_order')
          .eq('status', 'active');
        if (plansData && plansData.length > 0) {
          const sortedPlans = plansData.map((p: any) => ({
            ...p,
            sort_order: Number(p.sort_order || 0)
          })).sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
          setPlans(sortedPlans);
        } else {
          setPlans([
            { id: "plan-tyt", name: "TYT Hazırlık Paketi", price: 499, sort_order: 1 },
            { id: "plan-ayt", name: "AYT Uzmanlık Paketi", price: 599, sort_order: 2 },
            { id: "plan-vip", name: "VIP Birebir Koçluk", price: 2499, sort_order: 3 },
            { id: "plan-camp", name: "Canlı Soru Çözüm Kampı", price: 799, sort_order: 4 },
            { id: "plan-premium", name: "Premium Sınırsız Sistem", price: 4999, sort_order: 5 }
          ]);
        }

        // Fetch dynamic categories as subjects
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('name')
          .order('name', { ascending: true });

        const defaultSubjects = [
          "TÜRKÇE", "MATEMATİK", "FİZİK", "KİMYA", "BİYOLOJİ", 
          "GEOMETRİ", "TARİH", "COĞRAFYA", "FELSEFE", "İNGİLİZCE", "DİN KÜLTÜRÜ"
        ];
        if (categoriesData && categoriesData.length > 0) {
          setSubjectOptions(categoriesData.map((c: any) => c.name.toUpperCase()));
        } else {
          setSubjectOptions(defaultSubjects);
        }

        // Fetch real courses
        const { data: coursesData, error: coursesError } = await supabase
          .from('courses')
          .select('*');

        if (coursesError) {
          console.warn("Courses table error, fallback to offline preview mode:", coursesError);
          setDbError(true);
          const localCourses = localStorage.getItem("dyn_courses");
          if (localCourses) {
            try {
              setCourses(JSON.parse(localCourses));
            } catch (e) {
              setCourses(mockCourses);
            }
          } else {
            setCourses(mockCourses);
          }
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
              approval_status: c.approval_status || (c.is_published ? "approved" : "draft"),
              sections: c.sections || [],
              sort_order: Number(c.sort_order || 0)
            };
          });
          setCourses(mapped.sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0)));

          // Initialize planTeachers state
          const planTMap: Record<string, string> = {};
          coursesData.forEach((c: any) => {
            const planKey = c.subscription_plan_id || "free";
            if (c.teacher_id) {
              planTMap[planKey] = c.teacher_id;
            }
          });
          setPlanTeachers(planTMap);
        }

        // Fetch real exams
        const { data: examsData } = await supabase
          .from('exams')
          .select('*');
        
        const localEx = localStorage.getItem("dyn_exams");
        let parsedLocal = [];
        if (localEx) {
          try {
            parsedLocal = JSON.parse(localEx);
          } catch (e) {}
        }

        if (examsData && examsData.length > 0) {
          // Merge real and local dynamic exams
          const dbMappedIds = new Set(examsData.map((e: any) => e.id));
          const uniqueLocal = parsedLocal.filter((le: any) => !dbMappedIds.has(le.id));
          setExams([...examsData, ...uniqueLocal]);
        } else {
          setExams(parsedLocal);
        }
      } catch (err) {
        console.error("General database fetch error:", err);
        setDbError(true);
        
        // Load courses from localStorage if exists
        const localCourses = localStorage.getItem("dyn_courses");
        if (localCourses) {
          try {
            setCourses(JSON.parse(localCourses));
          } catch (e) {
            setCourses(mockCourses);
          }
        } else {
          setCourses(mockCourses);
        }

        // Load exams from localStorage if exists
        const localEx = localStorage.getItem("dyn_exams");
        if (localEx) {
          try {
            setExams(JSON.parse(localEx));
          } catch (e) {
            setExams([]);
          }
        } else {
          setExams([
            { id: "ex-mock-1", title: "Örnek AYT Konu Tarama Testi", duration_minutes: 60, exam_type: "AYT", category: "Matematik", course_id: "c-1", section_id: "s-1", questions: [
              {
                id: "q-initial",
                type: "multiple-choice",
                subject: "Matematik",
                content: "f(x) = 3x - 5 fonksiyonunun tersi nedir?",
                options: ["(x + 5)/3", "(x - 3)/5", "3x + 5", "x/3 + 5"],
                correctAnswer: "(x + 5)/3",
                solution: "y = 3x - 5 ise y + 5 = 3x ve x = (y + 5)/3 olur. Değişkenleri değiştirirsek tersi (x + 5)/3'tür."
              }
            ]}
          ]);
        }

        setSubjectOptions([
          "TÜRKÇE", "MATEMATİK", "FİZİK", "KİMYA", "BİYOLOJİ", 
          "GEOMETRİ", "TARİH", "COĞRAFYA", "FELSEFE", "İNGİLİZCE", "DİN KÜLTÜRÜ"
        ]);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  // Synchronize courses changes to LocalStorage under offline/preview mode
  useEffect(() => {
    if (courses && courses.length > 0 && dbError) {
      localStorage.setItem("dyn_courses", JSON.stringify(courses));
    }
  }, [courses, dbError]);

  // Synchronize exams changes to LocalStorage under offline/preview mode
  useEffect(() => {
    if (exams && exams.length > 0 && dbError) {
      localStorage.setItem("dyn_exams", JSON.stringify(exams));
    }
  }, [exams, dbError]);

  const handleAddSubject = async () => {
    if (!newSubjectName.trim()) return;
    const upperSubjectName = newSubjectName.trim().toUpperCase();
    
    if (subjectOptions.includes(upperSubjectName)) {
      alert("Bu ders branşı zaten mevcut.");
      return;
    }

    setAddingSubject(true);
    try {
      if (!dbError) {
        const { error } = await supabase
          .from('categories')
          .insert({ name: newSubjectName.trim() });
        if (error) throw error;
      }
      
      setSubjectOptions(prev => [...prev, upperSubjectName].sort());
      setNewTitle(upperSubjectName);
      setNewSubjectName("");
      setShowAddSubjectInput(false);
      setSuccessMsg(`"${upperSubjectName}" ders branşı başarıyla eklendi.`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Failed to add subject:", err);
      alert("Ders eklenirken bir hata oluştu.");
    } finally {
      setAddingSubject(false);
    }
  };

  const [collapsedPlanIds, setCollapsedPlanIds] = useState<string[]>([]);

  // Automatically guess grade for a given plan name/id
  const getGradeForPlan = (planId: string, planName: string) => {
    const combined = `${planId} ${planName}`.toLowerCase();
    if (combined.includes("1. sınıf") || combined.includes("1-sinif")) return "İlkokul 1. Sınıf";
    if (combined.includes("2. sınıf") || combined.includes("2-sinif")) return "İlkokul 2. Sınıf";
    if (combined.includes("3. sınıf") || combined.includes("3-sinif")) return "İlkokul 3. Sınıf";
    if (combined.includes("4. sınıf") || combined.includes("4-sinif")) return "İlkokul 4. Sınıf";
    if (combined.includes("5. sınıf") || combined.includes("5-sinif")) return "Ortaokul 5. Sınıf";
    if (combined.includes("6. sınıf") || combined.includes("6-sinif")) return "Ortaokul 6. Sınıf";
    if (combined.includes("7. sınıf") || combined.includes("7-sinif")) return "Ortaokul 7. Sınıf";
    if (combined.includes("8. sınıf") || combined.includes("8-sinif")) return "Ortaokul 8. Sınıf";
    if (combined.includes("9. sınıf") || combined.includes("9-sinif")) return "9. Sınıf";
    if (combined.includes("10. sınıf") || combined.includes("10-sinif")) return "10. Sınıf";
    if (combined.includes("11. sınıf") || combined.includes("11-sinif")) return "11. Sınıf";
    return "12. Sınıf";
  };

  const handleCreateNewForPlan = (planId?: string, planName?: string) => {
    setEditingCourse(null);
    setNewTitle("");
    setDescription("");
    setSelectedTeacherId("");
    if (planId && planId !== "free") {
      setSelectedPlanId(planId);
      setSelectedGrade(getGradeForPlan(planId, planName || ""));
    } else if (planId === "free") {
      setSelectedPlanId("free");
      setSelectedGrade("12. Sınıf");
    } else {
      setSelectedPlanId("");
      setSelectedGrade("12. Sınıf");
    }
    setShowCreateModal(true);
  };

  const togglePlanCollapse = (planId: string) => {
    setCollapsedPlanIds(prev => 
      prev.includes(planId) ? prev.filter(id => id !== planId) : [...prev, planId]
    );
  };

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

  // HTML5 Drag & Drop Event Handlers
  const handleDragStart = (e: React.DragEvent, courseId: string) => {
    setDraggingCourseId(courseId);
    e.dataTransfer.setData("text/plain", courseId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragEnd = () => {
    setDraggingCourseId(null);
    setDraggedOverPlanId(null);
    setDraggedOverCourseId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent, planId: string) => {
    e.preventDefault();
    setDraggedOverPlanId(planId);
  };

  const handleDragLeave = () => {
    // Left empty on purpose
  };

  const handleDrop = async (e: React.DragEvent, targetPlanId: string, targetCourseId?: string) => {
    e.preventDefault();
    setDraggedOverPlanId(null);
    setDraggedOverCourseId(null);
    const courseId = e.dataTransfer.getData("text/plain");
    if (!courseId) return;
    if (courseId === targetCourseId) return;

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    const currentPlanId = course.subscription_plan_id || "free";

    // 1. REORDER WITHIN SAME PLAN
    if (currentPlanId === targetPlanId) {
      if (!targetCourseId) return;
      const planCourses = courses.filter(c => (c.subscription_plan_id || "free") === targetPlanId);
      const sourceIndex = planCourses.findIndex(c => c.id === courseId);
      const targetIndex = planCourses.findIndex(c => c.id === targetCourseId);
      if (sourceIndex === -1 || targetIndex === -1) return;

      const [movedCourse] = planCourses.splice(sourceIndex, 1);
      planCourses.splice(targetIndex, 0, movedCourse);

      // Assign new sequential sort_order
      const updatedCourses = courses.map(c => {
        const planIdx = planCourses.findIndex(pc => pc.id === c.id);
        if (planIdx !== -1) {
          return { ...c, sort_order: planIdx + 1 };
        }
        return c;
      });

      setCourses(updatedCourses.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));

      // Save to database
      try {
        await Promise.all(
          planCourses.map(async (c, i) => {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c.id);
            if (isUuid && !dbError) {
              return supabase
                .from('courses')
                .update({ sort_order: i + 1 })
                .eq('id', c.id);
            }
          })
        );
      } catch (dbErr) {
        console.error("Failed to update sort_order in database:", dbErr);
      }

      setSuccessMsg(`"${movedCourse.title}" dersinin sırası başarıyla değiştirildi.`);
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    // 2. MOVE TO DIFFERENT PLAN
    const dbPlanId = targetPlanId === "free" ? null : targetPlanId;
    const p = plans.find(pl => pl.id === dbPlanId);
    const newGrade = targetPlanId === "free" ? course.grade : getGradeForPlan(targetPlanId, p?.name || "");

    const targetPlanCourses = courses.filter(c => (c.subscription_plan_id || "free") === targetPlanId);
    
    // Create new course object with updated plan & grade
    const updatedDraggedCourse = {
      ...course,
      subscription_plan_id: dbPlanId,
      subscription_plan_name: dbPlanId ? (p?.name || "Paket Atanmadı") : "Serbest / Ücretsiz",
      grade: newGrade
    };

    // Calculate insertion index
    let targetIndex = targetPlanCourses.length;
    if (targetCourseId) {
      const idx = targetPlanCourses.findIndex(c => c.id === targetCourseId);
      if (idx !== -1) targetIndex = idx;
    }
    
    // Insert
    targetPlanCourses.splice(targetIndex, 0, updatedDraggedCourse);

    // Update state and database for both source and target plan groups
    const sourcePlanCourses = courses
      .filter(c => (c.subscription_plan_id || "free") === currentPlanId && c.id !== courseId);

    const updatedCourses = courses.map(c => {
      if (c.id === courseId) {
        return {
          ...updatedDraggedCourse,
          sort_order: targetIndex + 1
        };
      }
      
      const inTargetIdx = targetPlanCourses.findIndex(pc => pc.id === c.id);
      if (inTargetIdx !== -1) {
        return { ...c, sort_order: inTargetIdx + 1 };
      }

      const inSourceIdx = sourcePlanCourses.findIndex(pc => pc.id === c.id);
      if (inSourceIdx !== -1) {
        return { ...c, sort_order: inSourceIdx + 1 };
      }

      return c;
    });

    setCourses(updatedCourses.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));

    // Save to database
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId);
      if (isUuid && !dbError) {
        await supabase
          .from('courses')
          .update({
            subscription_plan_id: dbPlanId,
            grade: newGrade,
            sort_order: targetIndex + 1
          })
          .eq('id', courseId);
      }

      await Promise.all([
        ...targetPlanCourses.map(async (c, i) => {
          if (c.id === courseId) return;
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c.id);
          if (isUuid && !dbError) {
            return supabase.from('courses').update({ sort_order: i + 1 }).eq('id', c.id);
          }
        }),
        ...sourcePlanCourses.map(async (c, i) => {
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(c.id);
          if (isUuid && !dbError) {
            return supabase.from('courses').update({ sort_order: i + 1 }).eq('id', c.id);
          }
        })
      ]);
    } catch (err) {
      console.error("Failed to persist course move and sort in DB:", err);
    }

    setSuccessMsg(`"${course.title}" dersi başarıyla "${dbPlanId ? (p?.name || "Paket") : "Serbest Dersler"}" grubuna taşındı.`);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // HTML5 Drag & Drop for Package (Plan) Reordering
  const handlePlanDragStart = (e: React.DragEvent, planId: string) => {
    setDraggingPlanId(planId);
    e.dataTransfer.setData("application/json", JSON.stringify({ type: "plan", planId }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handlePlanDragEnd = () => {
    setDraggingPlanId(null);
    setDraggedOverPlanIdForPlanSort(null);
  };

  const handlePlanDrop = async (e: React.DragEvent, targetPlanId: string) => {
    e.preventDefault();
    setDraggedOverPlanIdForPlanSort(null);
    
    const dragDataStr = e.dataTransfer.getData("application/json");
    if (!dragDataStr) return;

    try {
      const data = JSON.parse(dragDataStr);
      if (data.type !== "plan") return;

      const { planId } = data;
      if (planId === targetPlanId) return;

      const updatedPlans = [...plans];
      const sourceIndex = updatedPlans.findIndex(p => p.id === planId);
      const targetIndex = updatedPlans.findIndex(p => p.id === targetPlanId);
      if (sourceIndex === -1 || targetIndex === -1) return;

      const [movedPlan] = updatedPlans.splice(sourceIndex, 1);
      updatedPlans.splice(targetIndex, 0, movedPlan);

      const mappedPlans = updatedPlans.map((p, i) => ({
        ...p,
        sort_order: i + 1
      }));

      setPlans(mappedPlans);

      // Save to database
      try {
        await Promise.all(
          mappedPlans.map(async (p, i) => {
            if (!dbError) {
              return supabase
                .from('subscription_plans')
                .update({ sort_order: i + 1 })
                .eq('id', p.id);
            }
          })
        );
      } catch (dbErr) {
        console.error("Failed to save plan sort_order to DB:", dbErr);
      }

      setSuccessMsg(`"${movedPlan.name}" paketi başarıyla yeniden sıralandı.`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Failed to reorder plans:", err);
    }
  };

  // HTML5 Drag & Drop for Lectures inside Sections
  const handleLectureDragStart = (e: React.DragEvent, courseId: string, sectionId: string, lectureId: string) => {
    e.stopPropagation(); // Prevents course drag from triggering
    setDraggingLectureInfo({ courseId, sectionId, lectureId });
    e.dataTransfer.setData("application/json", JSON.stringify({ type: "lecture", courseId, sectionId, lectureId }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleLectureDragEnd = () => {
    setDraggingLectureInfo(null);
    setDraggedOverSectionId(null);
    setDraggedOverLectureId(null);
  };

  // Drag & Drop for Curriculum Sections
  const handleSectionDragStart = (e: React.DragEvent, courseId: string, sectionId: string) => {
    e.stopPropagation(); // Prevents course drag from triggering
    setDraggingSectionInfo({ courseId, sectionId });
    e.dataTransfer.setData("application/json", JSON.stringify({ type: "section", courseId, sectionId }));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleSectionDragEnd = () => {
    setDraggingSectionInfo(null);
    setDraggedOverSectionId(null);
  };

  const handleSectionDragEnter = (e: React.DragEvent, courseId: string, sectionId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggingLectureInfo && draggingLectureInfo.courseId === courseId) {
      setDraggedOverSectionId(sectionId);
    } else if (draggingSectionInfo && draggingSectionInfo.courseId === courseId) {
      setDraggedOverSectionId(sectionId);
    }
  };

  const handleSectionDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleLectureDrop = async (e: React.DragEvent, targetCourseId: string, targetSectionId: string, targetLectureId?: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggedOverSectionId(null);
    setDraggedOverLectureId(null);
    
    const dragDataStr = e.dataTransfer.getData("application/json");
    if (!dragDataStr) return;

    try {
      const data = JSON.parse(dragDataStr);
      
      // SECTION VERTICAL REORDERING
      if (data.type === "section") {
        const { courseId, sectionId } = data;
        if (!courseId || !sectionId) return;
        if (courseId !== targetCourseId) return;
        if (sectionId === targetSectionId) return;

        const course = courses.find(c => c.id === courseId);
        if (!course) return;

        const updatedSections = [...course.sections];
        const sourceIndex = updatedSections.findIndex((s: any) => s.id === sectionId);
        const targetIndex = updatedSections.findIndex((s: any) => s.id === targetSectionId);
        if (sourceIndex === -1 || targetIndex === -1) return;

        const [movedSection] = updatedSections.splice(sourceIndex, 1);
        updatedSections.splice(targetIndex, 0, movedSection);

        setCourses(prev => prev.map(c => c.id === courseId ? {
          ...c,
          sections: updatedSections
        } : c));

        await saveCourseSections(courseId, updatedSections);

        setSuccessMsg(`"${movedSection.title}" bölümü başarıyla yeniden sıralandı.`);
        setTimeout(() => setSuccessMsg(""), 3000);
        return;
      }

      // LECTURE SORTING & MOVE
      const { courseId, sectionId, lectureId } = data;
      if (!courseId || !sectionId || !lectureId) return;
      if (courseId !== targetCourseId) return;

      const course = courses.find(c => c.id === courseId);
      if (!course) return;

      const sourceSection = course.sections.find((s: any) => s.id === sectionId);
      const targetSection = course.sections.find((s: any) => s.id === targetSectionId);
      if (!sourceSection || !targetSection) return;

      const lecture = sourceSection.lectures.find((l: any) => l.id === lectureId);
      if (!lecture) return;

      let updatedSections = [];

      if (sectionId === targetSectionId) {
        // SAME SECTION REORDERING
        const sectionLectures = [...sourceSection.lectures];
        const sourceIndex = sectionLectures.findIndex((l: any) => l.id === lectureId);
        if (sourceIndex === -1) return;

        // Remove from current position
        const [movedLecture] = sectionLectures.splice(sourceIndex, 1);

        // Find drop index
        let targetIndex = sectionLectures.length; // default to append
        if (targetLectureId) {
          const rawTargetIndex = sectionLectures.findIndex((l: any) => l.id === targetLectureId);
          if (rawTargetIndex !== -1) {
            targetIndex = rawTargetIndex;
          }
        }
        
        // Insert at new position
        sectionLectures.splice(targetIndex, 0, movedLecture);

        updatedSections = course.sections.map((s: any) => {
          if (s.id === sectionId) {
            return {
              ...s,
              lectures: sectionLectures
            };
          }
          return s;
        });
      } else {
        // CROSS SECTION MOVE
        const sourceLectures = sourceSection.lectures.filter((l: any) => l.id !== lectureId);
        const targetLectures = [...(targetSection.lectures || [])];

        // Find drop index
        let targetIndex = targetLectures.length; // default to append
        if (targetLectureId) {
          const rawTargetIndex = targetLectures.findIndex((l: any) => l.id === targetLectureId);
          if (rawTargetIndex !== -1) {
            targetIndex = rawTargetIndex;
          }
        }

        // Insert at new position
        targetLectures.splice(targetIndex, 0, lecture);

        updatedSections = course.sections.map((s: any) => {
          if (s.id === sectionId) {
            return {
              ...s,
              lectures: sourceLectures
            };
          }
          if (s.id === targetSectionId) {
            return {
              ...s,
              lectures: targetLectures
            };
          }
          return s;
        });
      }

      setCourses(prev => prev.map(c => c.id === courseId ? {
        ...c,
        sections: updatedSections
      } : c));

      await saveCourseSections(courseId, updatedSections);

      if (sectionId === targetSectionId) {
        setSuccessMsg(`"${lecture.title}" dersinin sırası başarıyla değiştirildi.`);
      } else {
        setSuccessMsg(`"${lecture.title}" dersi "${targetSection.title}" bölümüne taşındı.`);
      }
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error("Failed to drop lecture:", err);
    }
  };

  // Update all Courses' Teacher inside a Package inline
  const handleUpdatePlanTeacher = async (planId: string, teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    const teacherName = teacher ? teacher.full_name : "Öğretmen Atanmadı";

    // 1. Update plan teachers state
    setPlanTeachers(prev => ({
      ...prev,
      [planId]: teacherId
    }));

    // 2. Update all courses belonging to this plan in the local state
    setCourses(prev => prev.map(c => {
      const isMatch = planId === "free" 
        ? (!c.subscription_plan_id || c.subscription_plan_id === "free")
        : c.subscription_plan_id === planId;
      if (isMatch) {
        return {
          ...c,
          teacher_id: teacherId || null,
          teacher_name: teacherName
        };
      }
      return c;
    }));

    // 3. Persist to database for all courses belonging to this plan
    const dbPlanId = planId === "free" ? null : planId;
    if (!dbError) {
      try {
        const query = supabase
          .from('courses')
          .update({ teacher_id: teacherId || null });
          
        if (dbPlanId === null) {
          const { error } = await query.is('subscription_plan_id', null);
          if (error) throw error;
        } else {
          const { error } = await query.eq('subscription_plan_id', dbPlanId);
          if (error) throw error;
        }
      } catch (err) {
        console.error("Failed to update teacher for plan courses in Supabase:", err);
        alert("Öğretmen atanırken veritabanı hatası oluştu.");
        return;
      }
    }

    setSuccessMsg(`"${teacherName}" öğretmeni bu paketteki tüm derslere başarıyla atandı.`);
    setTimeout(() => setSuccessMsg(""), 3000);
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
              approval_status: 'draft',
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
              approval_status: data.approval_status || 'draft',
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
          approval_status: "draft",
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

    setCourses(prev => prev.map(c => c.id === id ? { ...c, is_published: nextStatus, approval_status: nextStatus ? 'approved' : 'draft' } : c));
    setSuccessMsg(nextStatus ? "Kurs başarıyla yayına alındı." : "Kurs taslağa çekildi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleApproveCourse = async (id: string) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .update({ 
            approval_status: 'approved',
            is_published: true 
          })
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Failed to approve course:", err);
        alert("Kurs onaylanırken veritabanı hatası oluştu.");
        return;
      }
    }
    setCourses(prev => prev.map(c => c.id === id ? { ...c, approval_status: 'approved', is_published: true } : c));
    setSuccessMsg("Müfredat içeriği başarıyla onaylandı ve öğrenciler için yayına alındı.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleRejectCourse = async (id: string) => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .update({ 
            approval_status: 'draft',
            is_published: false 
          })
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Failed to reject course:", err);
        alert("Kurs reddedilirken veritabanı hatası oluştu.");
        return;
      }
    }
    setCourses(prev => prev.map(c => c.id === id ? { ...c, approval_status: 'draft', is_published: false } : c));
    setSuccessMsg("Müfredat taslağa geri çekildi ve öğretmene bildirildi.");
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

  // Exam Modal & Management Handlers
  const handleOpenAddExamModal = (courseId: string, sectionId: string) => {
    setEditingExam(null);
    setExamCourseId(courseId);
    setExamSectionId(sectionId);
    
    const course = courses.find(c => c.id === courseId);
    const section = course?.sections?.find((s: any) => s.id === sectionId);
    setExamTitle(section ? section.title : "");
    setExamType("TYT");
    setExamDuration("135");
    setExamCategory("Genel Deneme");
    
    // Set initial default question for the exam builder
    setFormQuestions([
      {
        id: "q-initial",
        type: "multiple-choice",
        subject: "Matematik",
        content: "f(x) = 3x - 5 fonksiyonunun tersi nedir?",
        qImageUrl: "",
        optImageUrls: ["", "", "", ""],
        options: ["(x + 5)/3", "(x - 3)/5", "3x + 5", "x/3 + 5"],
        correctAnswer: "(x + 5)/3",
        solution: "y = 3x - 5 ise y + 5 = 3x ve x = (y + 5)/3 olur. Değişkenleri değiştirirsek tersi (x + 5)/3'tür."
      }
    ]);

    setShowAddExamModal(true);
  };

  const handleOpenEditExamModal = (exam: any) => {
    setEditingExam(exam);
    setExamCourseId(exam.course_id);
    setExamSectionId(exam.section_id);
    setExamTitle(exam.title || "");
    setExamType(exam.exam_type || exam.type || "TYT");
    setExamDuration(String(exam.duration_minutes || exam.duration || "135"));
    setExamCategory(exam.category || "Genel Deneme");
    setFormQuestions(exam.questions || []);
    setShowAddExamModal(true);
  };

  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle || !examCourseId || !examSectionId) return;

    const matchedCourse = courses.find(c => c.id === examCourseId);

    const newEx = {
      title: examTitle,
      exam_type: examType,
      type: examType, // Double key compatibility
      duration_minutes: Number(examDuration),
      duration: Number(examDuration), // Double key compatibility
      category: examCategory,
      is_published: false, // Default to draft
      course_id: examCourseId,
      section_id: examSectionId,
      grade: matchedCourse ? matchedCourse.grade : "12. Sınıf",
      required_plan_id: matchedCourse ? matchedCourse.subscription_plan_id : "plan-tyt",
      questions: formQuestions
    };

    if (editingExam) {
      // Edit Mode
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingExam.id);
      const updatedExam = {
        ...editingExam,
        title: examTitle,
        exam_type: examType,
        type: examType, // Double key compatibility
        duration_minutes: Number(examDuration),
        duration: Number(examDuration), // Double key compatibility
        category: examCategory,
        questions: formQuestions
      };

      if (isUuid && !dbError) {
        try {
          const { error } = await supabase
            .from('exams')
            .update({
              title: examTitle,
              exam_type: examType,
              duration_minutes: Number(examDuration),
              category: examCategory,
              questions: formQuestions
            })
            .eq('id', editingExam.id);
          if (error) throw error;
        } catch (err) {
          console.error("Failed to update exam in DB:", err);
        }
      }

      setExams(prev => prev.map(e => e.id === editingExam.id ? updatedExam : e));
      setEditingExam(null);
      setSuccessMsg(`"${examTitle}" sınavı başarıyla güncellendi.`);
    } else {
      // Create Mode
      try {
        const { data, error } = await supabase
          .from('exams')
          .insert(newEx)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setExams(prev => [...prev, data]);
        }
      } catch (err) {
        console.warn("DB insert error, saving to local state and LocalStorage:", err);
        const tempId = "ex-" + Math.random().toString(36).substr(2, 9);
        const tempEx = { id: tempId, ...newEx };
        
        // Save to dynamic exams list immediately
        const localEx = localStorage.getItem("dyn_exams");
        let list = [];
        if (localEx) {
          try {
            list = JSON.parse(localEx);
          } catch (e) {}
        }
        list.unshift(tempEx);
        localStorage.setItem("dyn_exams", JSON.stringify(list));

        setExams(prev => [...prev, tempEx]);
      }
      setSuccessMsg(`"${examTitle}" sınavı başarıyla oluşturuldu ve bölüme eklendi.`);
    }

    setShowAddExamModal(false);
    setExamTitle("");
    setFormQuestions([
      {
        id: "q-initial",
        type: "multiple-choice",
        subject: "Matematik",
        content: "f(x) = 3x - 5 fonksiyonunun tersi nedir?",
        qImageUrl: "",
        optImageUrls: ["", "", "", ""],
        options: ["(x + 5)/3", "(x - 3)/5", "3x + 5", "x/3 + 5"],
        correctAnswer: "(x + 5)/3",
        solution: "y = 3x - 5 ise y + 5 = 3x ve x = (y + 5)/3 olur. Değişkenleri değiştirirsek tersi (x + 5)/3'tür."
      }
    ]);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm("Sınavı silmek istediğinize emin misiniz?")) return;

    const isLocal = id.startsWith("ex-");

    if (!isLocal && !dbError) {
      try {
        const { error } = await supabase
          .from('exams')
          .delete()
          .eq('id', id);
        if (error) throw error;
      } catch (err) {
        console.error("Delete exam error from DB, deleting locally:", err);
      }
    }

    // Always ensure local storage is updated in case it was a local exam or cached
    const localEx = localStorage.getItem("dyn_exams");
    if (localEx) {
      try {
        const list = JSON.parse(localEx);
        const filtered = list.filter((e: any) => e.id !== id);
        localStorage.setItem("dyn_exams", JSON.stringify(filtered));
      } catch (e) {}
    }

    setExams(prev => prev.filter(e => e.id !== id));
    setSuccessMsg("Sınav başarıyla silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Ported dynamic question builder event handlers
  const handleAddQuestionToForm = () => {
    setFormQuestions(prev => [
      {
        id: "q-" + Date.now() + "-" + prev.length,
        type: "multiple-choice",
        subject: examCategory || "Genel Konu",
        content: "",
        qImageUrl: "",
        optImageUrls: ["", "", "", ""],
        options: ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"],
        correctAnswer: "Seçenek A",
        solution: ""
      },
      ...prev
    ]);
  };

  const handleQuestionTypeChange = (id: string, newType: "multiple-choice" | "multiple-choice-image" | "true-false" | "open-ended") => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === id) {
        let options = ["Seçenek A", "Seçenek B", "Seçenek C", "Seçenek D"];
        let correctAnswer = "Seçenek A";
        if (newType === "true-false") {
          options = ["Doğru", "Yanlış"];
          correctAnswer = "Doğru";
        } else if (newType === "open-ended") {
          options = [];
          correctAnswer = "Cevap Girin";
        }
        return { ...q, type: newType, options, correctAnswer };
      }
      return q;
    }));
  };

  const insertFormatting = (qId: string, before: string, after: string = "") => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        return { ...q, content: q.content + before + after };
      }
      return q;
    }));
  };

  const handleUpdateQuestionInForm = (id: string, key: string, value: any) => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === id) {
        return { ...q, [key]: value };
      }
      return q;
    }));
  };

  const handleUpdateQuestionOptionInForm = (qId: string, optIdx: number, val: string) => {
    setFormQuestions(prev => prev.map(q => {
      if (q.id === qId) {
        const updatedOptions = [...q.options];
        const oldVal = updatedOptions[optIdx];
        updatedOptions[optIdx] = val;
        let nextCorrect = q.correctAnswer;
        if (q.correctAnswer === oldVal) {
          nextCorrect = val;
        }
        return { ...q, options: updatedOptions, correctAnswer: nextCorrect };
      }
      return q;
    }));
  };

  const handleRemoveQuestionFromForm = (id: string) => {
    if (formQuestions.length <= 1) {
      alert("Sınavda en az 1 adet soru bulunmalıdır.");
      return;
    }
    setFormQuestions(prev => prev.filter(q => q.id !== id));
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
  const handleAddLecture = (courseId: string, sectionId: string) => {
    setAddLectureCourseId(courseId);
    setAddLectureSectionId(sectionId);
    setAddLectureTitle("");
    setAddLectureVideo("video_kaydi_1080p.mp4");
    setShowAddLectureModal(true);
  };

  const handleSaveNewLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addLectureTitle || !addLectureCourseId || !addLectureSectionId) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === addLectureCourseId) {
          const newLec = {
            id: "l-" + Math.random().toString(36).substr(2, 9),
            title: addLectureTitle,
            video: addLectureVideo
          };
          updatedSections = c.sections.map((s: any) => {
            if (s.id === addLectureSectionId) {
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
      await saveCourseSections(addLectureCourseId, updatedSections);
    }, 100);

    setShowAddLectureModal(false);
    setSuccessMsg("Yeni ders ve video başarıyla eklendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Edit Section Title
  const handleEditSection = async (courseId: string, sectionId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const section = course.sections.find((s: any) => s.id === sectionId);
    if (!section) return;

    const title = prompt("Bölüm başlığını düzenleyin:", section.title);
    if (!title) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = c.sections.map((s: any) => {
            if (s.id === sectionId) {
              return { ...s, title };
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

    setSuccessMsg("Bölüm başlığı güncellendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Delete Section
  const handleDeleteSection = async (courseId: string, sectionId: string) => {
    if (!confirm("Bu bölümü ve içindeki tüm dersleri silmek istediğinize emin misiniz?")) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = c.sections.filter((s: any) => s.id !== sectionId);
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    setTimeout(async () => {
      await saveCourseSections(courseId, updatedSections);
    }, 100);

    setSuccessMsg("Bölüm başarıyla silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Edit Lecture Details
  const handleEditLecture = (courseId: string, sectionId: string, lectureId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const section = course.sections.find((s: any) => s.id === sectionId);
    if (!section) return;
    const lecture = section.lectures.find((l: any) => l.id === lectureId);
    if (!lecture) return;

    setEditLectureCourseId(courseId);
    setEditLectureSectionId(sectionId);
    setEditLectureId(lectureId);
    setEditLectureTitle(lecture.title);
    setEditLectureVideo(lecture.video || "");
    setShowEditLectureModal(true);
  };

  const handleSaveLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editLectureTitle || !editLectureCourseId || !editLectureSectionId || !editLectureId) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === editLectureCourseId) {
          updatedSections = c.sections.map((s: any) => {
            if (s.id === editLectureSectionId) {
              const newLectures = s.lectures.map((l: any) => {
                if (l.id === editLectureId) {
                  return { ...l, title: editLectureTitle, video: editLectureVideo };
                }
                return l;
              });
              return { ...s, lectures: newLectures };
            }
            return s;
          });
          return { ...c, sections: updatedSections };
        }
        return c;
      });
    });

    setTimeout(async () => {
      await saveCourseSections(editLectureCourseId, updatedSections);
    }, 100);

    setShowEditLectureModal(false);
    setSuccessMsg("Ders detayları başarıyla güncellendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Delete Lecture
  const handleDeleteLecture = async (courseId: string, sectionId: string, lectureId: string) => {
    if (!confirm("Bu dersi silmek istediğinize emin misiniz?")) return;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = c.sections.map((s: any) => {
            if (s.id === sectionId) {
              return { ...s, lectures: s.lectures.filter((l: any) => l.id !== lectureId) };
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

    setSuccessMsg("Ders başarıyla silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const filteredCourses = courses.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.teacher_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const selectedCourse = courses.find(c => c.id === examCourseId);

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
            onClick={() => handleCreateNewForPlan()}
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
        <div className="bg-slate-900 border border-white/5 rounded-2xl p-4 flex gap-4 items-center">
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

        {/* Course Grid & Tree View: Hiyerarşik Paket Görünümü */}
        <div className="flex flex-col gap-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
              <span className="font-semibold text-sm">Kurslar yükleniyor...</span>
            </div>
          ) : (
            <>
              {/* 1. Paketler Hiyerarşisi */}
              {plans.map((plan) => {
                const planCourses = filteredCourses.filter(c => c.subscription_plan_id === plan.id);
                const isPlanCollapsed = collapsedPlanIds.includes(plan.id);

                return (
                  <div 
                    key={plan.id} 
                    draggable={true}
                    onDragStart={(e) => handlePlanDragStart(e, plan.id)}
                    onDragEnd={handlePlanDragEnd}
                    onDragOver={(e) => {
                      if (draggingPlanId) {
                        e.preventDefault();
                      } else {
                        handleDragOver(e);
                      }
                    }}
                    onDragEnter={(e) => {
                      if (draggingPlanId) {
                        e.preventDefault();
                        if (draggingPlanId !== plan.id) {
                          setDraggedOverPlanIdForPlanSort(plan.id);
                        }
                      } else {
                        handleDragEnter(e, plan.id);
                      }
                    }}
                    onDragLeave={() => {
                      if (draggingPlanId) {
                        setDraggedOverPlanIdForPlanSort(null);
                      } else {
                        handleDragLeave();
                      }
                    }}
                    onDrop={(e) => {
                      if (draggingPlanId) {
                        handlePlanDrop(e, plan.id);
                      } else {
                        handleDrop(e, plan.id);
                      }
                    }}
                    className={`border rounded-3xl p-6 backdrop-blur-sm flex flex-col gap-4 transition-all duration-300 ${
                      draggingPlanId === plan.id
                        ? "opacity-30 border-dashed border-indigo-500/40 scale-[0.98] animate-pulse"
                        : draggedOverPlanIdForPlanSort === plan.id
                          ? "bg-indigo-500/10 border-indigo-400 border-2 scale-[1.01] shadow-[0_0_25px_rgba(99,102,241,0.25)]"
                          : draggedOverPlanId === plan.id 
                            ? "bg-indigo-500/10 border-indigo-500/50 scale-[1.01] shadow-[0_0_25px_rgba(99,102,241,0.2)] border-dashed border-2" 
                            : "bg-slate-900/40 border-white/5 hover:border-white/10"
                    }`}
                  >
                    {/* Paket Başlığı Fiyat ve Durumu */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                      <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => togglePlanCollapse(plan.id)}>
                        <div className="cursor-grab active:cursor-grabbing text-indigo-500/50 hover:text-indigo-400 p-1 mr-1 transition-colors" title="Paketi sürükleyerek sırala">
                          <GripVertical className="w-4 h-4 shrink-0" />
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                          <BookOpen className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-lg font-black text-white tracking-wide uppercase">{plan.name}</h2>
                            <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30">
                              {planCourses.length} Ders
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">Bu pakete kayıtlı tüm alt müfredat dersleri.</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        <Link
                          href="/yonetim/abonelikler"
                          className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-900 px-3.5 py-1.5 rounded-xl border border-slate-800 text-[10px] font-bold text-slate-400 hover:text-white transition-colors"
                          title="Paket / Plan Detaylarını ve Fiyatını Düzenle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Edit className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Paketi Düzenle</span>
                        </Link>

                        <span className="text-sm font-black text-indigo-400 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800">
                          ₺{plan.price} / Paket
                        </span>
                        
                        <button
                          onClick={() => handleCreateNewForPlan(plan.id, plan.name)}
                          className="bg-indigo-600 hover:bg-indigo-550 text-white font-bold px-3 py-2 rounded-xl text-[10px] flex items-center gap-1 shadow-lg shadow-indigo-600/10 transition-all border border-indigo-500"
                        >
                          <Plus className="w-3.5 h-3.5" /> Ders Ekle
                        </button>

                        <button 
                          type="button"
                          onClick={() => togglePlanCollapse(plan.id)}
                          className="text-xs text-slate-400 hover:text-white px-2 py-1"
                        >
                          {isPlanCollapsed ? "Göster" : "Gizle"}
                        </button>
                      </div>
                    </div>

                    {/* Paket Altındaki Dersler Listesi */}
                    {!isPlanCollapsed && (
                      <div className="flex flex-col gap-4 mt-2">
                        {planCourses.length === 0 ? (
                          <div className="text-center py-8 bg-slate-950/20 border border-dashed border-white/5 rounded-2xl text-xs text-slate-500 font-semibold">
                            Bu pakete henüz bir ders eklenmemiş. Yukarıdaki <strong>"Ders Ekle"</strong> butonuna tıklayarak ilk dersi ekleyin.
                          </div>
                        ) : (
                          planCourses.map((course) => {
                            const isExpanded = expandedCourseId === course.id;
                            const isDragging = draggingCourseId === course.id;
                            const isCourseDraggedOver = draggedOverCourseId === course.id;
                            return (
                              <div 
                                key={course.id} 
                                draggable={true}
                                onDragStart={(e) => handleDragStart(e, course.id)}
                                onDragEnd={handleDragEnd}
                                onDragOver={handleDragOver}
                                onDragEnter={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  if (draggingCourseId && draggingCourseId !== course.id) {
                                    setDraggedOverCourseId(course.id);
                                  }
                                }}
                                onDragLeave={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setDraggedOverCourseId(null);
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleDrop(e, plan.id, course.id);
                                }}
                                className={`bg-slate-950/40 border rounded-2xl overflow-hidden flex flex-col transition-all duration-200 ${
                                  isDragging 
                                    ? "opacity-30 border-dashed border-indigo-500/30 scale-95" 
                                    : isCourseDraggedOver
                                      ? "border-indigo-400 bg-indigo-500/10 shadow-xl shadow-indigo-500/10 scale-[1.01]"
                                      : "border-white/5 hover:border-white/10 hover:shadow-lg hover:shadow-indigo-500/5"
                                }`}
                              >
                                {/* Course Row */}
                                <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                  <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-1.5 transition-colors animate-pulse" title="Sürükle bırak ile sıralamayı veya paketini değiştir">
                                    <GripVertical className="w-4 h-4 shrink-0" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                      {course.is_published ? (
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> YAYINDA
                                        </span>
                                      ) : (
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> TASLAK
                                        </span>
                                      )}
                                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                        {course.grade}
                                      </span>
                                    </div>
                                    <h3 className="text-sm font-bold text-white">{course.title}</h3>
                                    {course.description && (
                                      <p className="text-[11px] text-slate-400 mt-0.5 max-w-xl">{course.description}</p>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-850">
                                      <button 
                                        type="button"
                                        onClick={() => handleStartEdit(course)}
                                        className="p-1.5 text-slate-400 hover:text-white rounded"
                                        title="Düzenle"
                                      >
                                        <Edit className="w-3.5 h-3.5" />
                                      </button>
                                      <button 
                                        type="button"
                                        onClick={() => handleTogglePublish(course.id, course.is_published)}
                                        className={`p-1.5 rounded ${course.is_published ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
                                        title={course.is_published ? "Gizle" : "Yayınla"}
                                      >
                                        {course.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                      </button>
                                      <button 
                                        type="button"
                                        onClick={() => handleDeleteCourse(course.id)}
                                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                                        title="Sil"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <button 
                                      type="button"
                                      onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-lg text-[10px] border border-white/5 flex items-center gap-1"
                                    >
                                      Müfredat {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                    </button>
                                  </div>
                                </div>

                                {isExpanded && (
                                  <div className="p-4 bg-slate-950 border-t border-white/5 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-150">
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Müfredat Hiyerarşisi</span>
                                      <button 
                                        type="button"
                                        onClick={() => handleAddSection(course.id)}
                                        className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-2 py-1 rounded text-[10px] flex items-center gap-1 border border-indigo-500/20"
                                      >
                                        <FolderPlus className="w-3 h-3" /> Yeni Bölüm Ekle
                                      </button>
                                    </div>

                                    <div className="flex flex-col gap-3 pl-4 border-l border-indigo-500/20 relative">
                                      <div className="absolute top-0 left-0 w-2 h-2 rounded-full bg-indigo-500 -translate-x-[4px]" />
                                      <span className="text-xs font-black text-indigo-400 flex items-center gap-1">
                                        <BookOpen className="w-3.5 h-3.5" /> {course.title}
                                      </span>

                                      {(!course.sections || course.sections.length === 0) ? (
                                        <div className="text-[10px] text-slate-600 italic pl-4">Bu derste henüz bölüm veya video eklenmemiş.</div>
                                      ) : (
                                        course.sections.map((section: any) => {
                                          const isSecDragging = draggingSectionInfo?.sectionId === section.id;
                                          const isSecDraggedOver = draggedOverSectionId === section.id;
                                          const isDraggingSection = !!draggingSectionInfo;
                                          return (
                                            <div 
                                              key={section.id} 
                                              draggable={true}
                                              onDragStart={(e) => handleSectionDragStart(e, course.id, section.id)}
                                              onDragEnd={handleSectionDragEnd}
                                              onDragOver={handleDragOver}
                                              onDragEnter={(e) => handleSectionDragEnter(e, course.id, section.id)}
                                              onDragLeave={handleSectionDragLeave}
                                              onDrop={(e) => handleLectureDrop(e, course.id, section.id)}
                                              className={`flex flex-col gap-2 pl-4 border-l relative mt-1 transition-all duration-200 ${
                                                isSecDragging 
                                                  ? "opacity-30 border-dashed border-indigo-500/45 scale-[0.99] p-2 animate-pulse" 
                                                  : isSecDraggedOver
                                                    ? isDraggingSection
                                                      ? "bg-indigo-500/10 border-indigo-500 border-l-2 shadow-[0_0_15px_rgba(99,102,241,0.15)] rounded-r-xl p-2"
                                                      : "bg-cyan-500/10 border-cyan-550 border-l-2 shadow-[0_0_15px_rgba(6,182,212,0.15)] rounded-r-xl p-2"
                                                    : "border-cyan-500/20"
                                              }`}
                                            >
                                              <div className="absolute top-2 left-0 w-1.5 h-1.5 rounded-full bg-cyan-500 -translate-x-[3px]" />
                                              <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/40">
                                                <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                                                  <div className="cursor-grab active:cursor-grabbing text-indigo-400/60 hover:text-indigo-400 p-0.5" title="Bölümü yeniden sırala">
                                                    <GripVertical className="w-3 h-3" />
                                                  </div>
                                                  📂 {section.title}
                                                </span>
                                                <div className="flex items-center gap-1.5">
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleEditSection(course.id, section.id)}
                                                    className="p-1.5 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                    title="Bölüm Başlığını Düzenle"
                                                  >
                                                    <Edit className="w-3 h-3" />
                                                  </button>
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleDeleteSection(course.id, section.id)}
                                                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded animate-in zoom-in-95 duration-200"
                                                    title="Bölümü Sil"
                                                  >
                                                    <Trash2 className="w-3 h-3" />
                                                  </button>
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleAddLecture(course.id, section.id)}
                                                    className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-cyan-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                  >
                                                    <FilePlus className="w-2.5 h-2.5" /> Ders/Video Ekle
                                                  </button>
                                                  <button 
                                                    type="button"
                                                    onClick={() => handleOpenAddExamModal(course.id, section.id)}
                                                    className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-indigo-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                  >
                                                    <Plus className="w-2.5 h-2.5" /> Sınav Ekle
                                                  </button>
                                                  <Link 
                                                    href={`/yonetim/kurslar/oyun-ekle?courseId=${course.id}&sectionId=${section.id}`}
                                                    className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-amber-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                  >
                                                    <Gamepad2 className="w-2.5 h-2.5" /> Oyun Ekle
                                                  </Link>
                                                </div>
                                              </div>
 
                                              {(() => {
                                                const sectionExams = exams.filter(e => e.course_id === course.id && e.section_id === section.id);
                                                const hasLectures = section.lectures && section.lectures.length > 0;
                                                const hasExams = sectionExams.length > 0;

                                                if (!hasLectures && !hasExams) {
                                                  return <div className="text-[9px] text-slate-600 italic pl-4">Bölüm altında ders veya sınav yok.</div>;
                                                }

                                                return (
                                                  <div className="flex flex-col gap-2 pl-4">
                                                    {/* Lectures */}
                                                    {hasLectures && section.lectures.map((lecture: any) => {
                                                      const isLecDragging = draggingLectureInfo?.lectureId === lecture.id;
                                                      const isLecDraggedOver = draggedOverLectureId === lecture.id;
                                                      const styles = getItemStyles(lecture.type === "game" ? "game" : "video");
                                                      return (
                                                        <div 
                                                          key={lecture.id} 
                                                          draggable={true}
                                                          onDragStart={(e) => handleLectureDragStart(e, course.id, section.id, lecture.id)}
                                                          onDragEnd={handleLectureDragEnd}
                                                          onDragOver={handleDragOver}
                                                          onDragEnter={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            if (draggingLectureInfo && draggingLectureInfo.courseId === course.id) {
                                                              setDraggedOverLectureId(lecture.id);
                                                            }
                                                          }}
                                                          onDragLeave={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            setDraggedOverLectureId(null);
                                                          }}
                                                          onDrop={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleLectureDrop(e, course.id, section.id, lecture.id);
                                                          }}
                                                          className={`flex flex-col gap-1 border-l relative transition-all duration-200 ${
                                                            isLecDragging 
                                                              ? `opacity-35 scale-95 ${styles.dragDashed}` 
                                                              : isLecDraggedOver
                                                                ? `${styles.dragOverClass} scale-[1.01] rounded-lg p-1`
                                                                : styles.borderClass
                                                          }`}
                                                        >
                                                          {styles.bulletElement}
                                                          <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                                                              <div className="cursor-grab active:cursor-grabbing text-slate-650 hover:text-slate-400 p-0.5" title="Dersi başka bölüme taşı">
                                                                <GripVertical className="w-3 h-3" />
                                                              </div>
                                                              {lecture.type === "game" ? "🎮" : "🎥"} {lecture.title}
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                              <button 
                                                                type="button"
                                                                onClick={() => handlePreviewContent(lecture, "lecture")}
                                                                className="p-1 text-cyan-400 hover:bg-cyan-500/10 rounded animate-in zoom-in-95 duration-200"
                                                                title="Önizle"
                                                              >
                                                                <Eye className="w-3 h-3" />
                                                              </button>
                                                              {lecture.type === "game" ? (
                                                                <Link 
                                                                  href={`/yonetim/kurslar/oyun-ekle?courseId=${course.id}&sectionId=${section.id}&lectureId=${lecture.id}`}
                                                                  className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200 flex items-center justify-center"
                                                                  title="Oyunu Düzenle"
                                                                >
                                                                  <Edit className="w-3 h-3" />
                                                                </Link>
                                                              ) : (
                                                                <button 
                                                                  type="button"
                                                                  onClick={() => handleEditLecture(course.id, section.id, lecture.id)}
                                                                  className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                                  title="Dersi Düzenle"
                                                                >
                                                                  <Edit className="w-3 h-3" />
                                                                </button>
                                                              )}
                                                              <button 
                                                                type="button"
                                                                onClick={() => handleDeleteLecture(course.id, section.id, lecture.id)}
                                                                className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                                title="Dersi Sil"
                                                              >
                                                                <Trash2 className="w-3 h-3" />
                                                              </button>
                                                              {lecture.type === "game" ? (
                                                                <span className="text-[10.5px] font-mono font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20 flex items-center gap-0.5 ml-1">
                                                                  <Gamepad2 className="w-3 h-3" /> Oyun
                                                                </span>
                                                              ) : (
                                                                <span className="text-[10.5px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-0.5 ml-1">
                                                                  <Video className="w-3 h-3" /> Video: {lecture.video}
                                                                </span>
                                                              )}
                                                            </div>
                                                          </div>
                                                        </div>
                                                      );
                                                    })}

                                                    {/* Exams */}
                                                    {hasExams && sectionExams.map((exam: any) => {
                                                      const styles = getItemStyles("exam");
                                                      return (
                                                        <div 
                                                          key={exam.id} 
                                                          className={`flex flex-col gap-1 border-l relative animate-in slide-in-from-top-1 duration-200 ${styles.borderClass}`}
                                                        >
                                                          {styles.bulletElement}
                                                          <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                            <span className="font-semibold text-slate-350 flex items-center gap-1.5">
                                                              <div className="cursor-grab active:cursor-grabbing text-slate-650 hover:text-slate-400 p-0.5" title="Sınavı başka bölüme taşı">
                                                                <GripVertical className="w-3 h-3" />
                                                              </div>
                                                              📝 {exam.title}
                                                            </span>
                                                            <div className="flex items-center gap-2">
                                                              <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20 flex items-center gap-0.5">
                                                                ⏱️ {exam.duration_minutes || exam.duration || 135} dk
                                                              </span>
                                                              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-850 px-2 py-0.5 rounded-lg border border-slate-800">
                                                                🏷️ {exam.category || "Genel Deneme"}
                                                              </span>
                                                              <button 
                                                                type="button"
                                                                onClick={() => handlePreviewContent(exam, "exam")}
                                                                className="p-1 text-cyan-400 hover:bg-cyan-500/10 rounded animate-in zoom-in-95 duration-200"
                                                                title="Önizle"
                                                              >
                                                                <Eye className="w-3 h-3" />
                                                              </button>
                                                              <button 
                                                                type="button"
                                                                onClick={() => handleOpenEditExamModal(exam)}
                                                                className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                                title="Sınavı Düzenle"
                                                              >
                                                                <Edit className="w-3 h-3" />
                                                              </button>
                                                              <button 
                                                                type="button"
                                                                onClick={() => handleDeleteExam(exam.id)}
                                                                className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                                title="Sınavı Sil"
                                                              >
                                                                <Trash2 className="w-3 h-3" />
                                                              </button>
                                                              <span className="text-[10.5px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 flex items-center gap-0.5 ml-1">
                                                                📝 Sınav
                                                              </span>
                                                            </div>
                                                          </div>
                                                        </div>
                                                      );
                                                    })}
                                                  </div>
                                                );
                                              })()}
                                            </div>
                                          );
                                        })
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* 2. Serbest / Paket Dışı Dersler */}
              {filteredCourses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free").length > 0 && (
                <div 
                  onDragOver={handleDragOver}
                  onDragEnter={(e) => handleDragEnter(e, "free")}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, "free")}
                  className={`border rounded-3xl p-6 backdrop-blur-sm flex flex-col gap-4 transition-all duration-300 ${
                    draggedOverPlanId === "free" 
                      ? "bg-emerald-500/10 border-emerald-500/50 scale-[1.01] shadow-[0_0_25px_rgba(16,185,129,0.2)] border-dashed border-2" 
                      : "bg-slate-900/40 border-white/5"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => togglePlanCollapse("free-section")}>
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                        <Tag className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-black text-white tracking-wide uppercase">Serbest / Paket Dışı Dersler</h2>
                          <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                            {filteredCourses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free").length} Ders
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">Herhangi bir abonelik paketine bağlı olmayan, ücretsiz serbest erişim müfredatları.</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <span className="text-sm font-black text-emerald-400 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800">
                        Ücretsiz / Herkese Açık
                      </span>
                      
                      <button
                        onClick={() => handleCreateNewForPlan("free")}
                        className="bg-emerald-600 hover:bg-emerald-550 text-white font-bold px-3 py-2 rounded-xl text-[10px] flex items-center gap-1 shadow-lg shadow-emerald-600/10 transition-all border border-emerald-500"
                      >
                        <Plus className="w-3.5 h-3.5" /> Ders Ekle
                      </button>
                    </div>
                  </div>

                  {!collapsedPlanIds.includes("free-section") && (
                    <div className="flex flex-col gap-4 mt-2">
                      {filteredCourses.filter(c => !c.subscription_plan_id || c.subscription_plan_id === "free").map((course) => {
                        const isExpanded = expandedCourseId === course.id;
                        const isDragging = draggingCourseId === course.id;
                        const isCourseDraggedOver = draggedOverCourseId === course.id;
                        return (
                          <div 
                            key={course.id} 
                            draggable={true}
                            onDragStart={(e) => handleDragStart(e, course.id)}
                            onDragEnd={handleDragEnd}
                            onDragOver={handleDragOver}
                            onDragEnter={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (draggingCourseId && draggingCourseId !== course.id) {
                                setDraggedOverCourseId(course.id);
                              }
                            }}
                            onDragLeave={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDraggedOverCourseId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleDrop(e, "free", course.id);
                            }}
                            className={`bg-slate-950/40 border rounded-2xl overflow-hidden flex flex-col transition-all duration-200 ${
                              isDragging 
                                ? "opacity-30 border-dashed border-emerald-500/30 scale-95" 
                                : isCourseDraggedOver
                                  ? "border-emerald-400 bg-emerald-500/10 shadow-xl shadow-emerald-500/10 scale-[1.01]"
                                  : "border-white/5 hover:border-white/10 hover:shadow-lg hover:shadow-emerald-500/5"
                            }`}
                          >
                              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-1.5 transition-colors animate-pulse" title="Sürükle bırak ile paketini değiştir">
                                  <GripVertical className="w-4 h-4 shrink-0" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                    {course.is_published ? (
                                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> YAYINDA
                                      </span>
                                    ) : (
                                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" /> TASLAK
                                      </span>
                                    )}
                                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                      {course.grade}
                                    </span>

                                  </div>
                                  <h3 className="text-sm font-bold text-white">{course.title}</h3>
                                  {course.description && (
                                    <p className="text-[11px] text-slate-400 mt-0.5 max-w-xl">{course.description}</p>
                                  )}
                                </div>

                                <div className="flex items-center gap-3">

                                  <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-850">
                                    <button 
                                      type="button"
                                      onClick={() => handleStartEdit(course)}
                                      className="p-1.5 text-slate-400 hover:text-white rounded"
                                      title="Düzenle"
                                    >
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => handleTogglePublish(course.id, course.is_published)}
                                      className={`p-1.5 rounded ${course.is_published ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
                                      title={course.is_published ? "Gizle" : "Yayınla"}
                                    >
                                      {course.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                    </button>
                                    <button 
                                      type="button"
                                      onClick={() => handleDeleteCourse(course.id)}
                                      className="p-1.5 text-red-400 hover:bg-red-500/10 rounded"
                                      title="Sil"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  <button 
                                    type="button"
                                    onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-lg text-[10px] border border-white/5 flex items-center gap-1"
                                  >
                                    Müfredat {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                  </button>
                                </div>
                              </div>

                              {isExpanded && (
                                <div className="p-4 bg-slate-950 border-t border-white/5 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-150">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Müfredat Hiyerarşisi</span>
                                    <button 
                                      type="button"
                                      onClick={() => handleAddSection(course.id)}
                                      className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-2 py-1 rounded text-[10px] flex items-center gap-1 border border-indigo-500/20"
                                    >
                                      <FolderPlus className="w-3 h-3" /> Yeni Bölüm Ekle
                                    </button>
                                  </div>

                                  <div className="flex flex-col gap-3 pl-4 border-l border-indigo-500/20 relative">
                                    <div className="absolute top-0 left-0 w-2 h-2 rounded-full bg-indigo-500 -translate-x-[4px]" />
                                    <span className="text-xs font-black text-indigo-400 flex items-center gap-1">
                                      <BookOpen className="w-3.5 h-3.5" /> {course.title}
                                    </span>

                                    {(!course.sections || course.sections.length === 0) ? (
                                      <div className="text-[10px] text-slate-600 italic pl-4">Bu derste henüz bölüm veya video eklenmemiş.</div>
                                    ) : (
                                      course.sections.map((section: any) => {
                                        const isSecDragging = draggingSectionInfo?.sectionId === section.id;
                                        const isSecDraggedOver = draggedOverSectionId === section.id;
                                        const isDraggingSection = !!draggingSectionInfo;
                                        return (
                                          <div 
                                            key={section.id} 
                                            draggable={true}
                                            onDragStart={(e) => handleSectionDragStart(e, course.id, section.id)}
                                            onDragEnd={handleSectionDragEnd}
                                            onDragOver={handleDragOver}
                                            onDragEnter={(e) => handleSectionDragEnter(e, course.id, section.id)}
                                            onDragLeave={handleSectionDragLeave}
                                            onDrop={(e) => handleLectureDrop(e, course.id, section.id)}
                                            className={`flex flex-col gap-2 pl-4 border-l relative mt-1 transition-all duration-200 ${
                                              isSecDragging 
                                                ? "opacity-30 border-dashed border-indigo-500/45 scale-[0.99] p-2 animate-pulse" 
                                                : isSecDraggedOver
                                                  ? isDraggingSection
                                                    ? "bg-indigo-500/10 border-indigo-500 border-l-2 shadow-[0_0_15px_rgba(99,102,241,0.15)] rounded-r-xl p-2"
                                                    : "bg-cyan-500/10 border-cyan-550 border-l-2 shadow-[0_0_15px_rgba(6,182,212,0.15)] rounded-r-xl p-2"
                                                  : "border-cyan-500/20"
                                            }`}
                                          >
                                            <div className="absolute top-2 left-0 w-1.5 h-1.5 rounded-full bg-cyan-500 -translate-x-[3px]" />
                                            <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/40">
                                              <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                                                <div className="cursor-grab active:cursor-grabbing text-indigo-400/60 hover:text-indigo-400 p-0.5" title="Bölümü yeniden sırala">
                                                  <GripVertical className="w-3 h-3" />
                                                </div>
                                                📂 {section.title}
                                              </span>
                                              <div className="flex items-center gap-1.5">
                                                <button 
                                                  type="button"
                                                  onClick={() => handleEditSection(course.id, section.id)}
                                                  className="p-1.5 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                  title="Bölüm Başlığını Düzenle"
                                                >
                                                  <Edit className="w-3 h-3" />
                                                </button>
                                                <button 
                                                  type="button"
                                                  onClick={() => handleDeleteSection(course.id, section.id)}
                                                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded animate-in zoom-in-95 duration-200"
                                                  title="Bölümü Sil"
                                                >
                                                  <Trash2 className="w-3 h-3" />
                                                </button>
                                                <button 
                                                  type="button"
                                                  onClick={() => handleAddLecture(course.id, section.id)}
                                                  className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-cyan-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                >
                                                  <FilePlus className="w-2.5 h-2.5" /> Ders/Video Ekle
                                                </button>
                                                <button 
                                                  type="button"
                                                  onClick={() => handleOpenAddExamModal(course.id, section.id)}
                                                  className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-indigo-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                >
                                                  <Plus className="w-2.5 h-2.5" /> Sınav Ekle
                                                </button>
                                                <Link 
                                                  href={`/yonetim/kurslar/oyun-ekle?courseId=${course.id}&sectionId=${section.id}`}
                                                  className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-amber-500/20 ml-1 animate-in zoom-in-95 duration-200"
                                                >
                                                  <Gamepad2 className="w-2.5 h-2.5" /> Oyun Ekle
                                                </Link>
                                              </div>
                                            </div>

                                            {(() => {
                                              const sectionExams = exams.filter(e => e.course_id === course.id && e.section_id === section.id);
                                              const hasLectures = section.lectures && section.lectures.length > 0;
                                              const hasExams = sectionExams.length > 0;

                                              if (!hasLectures && !hasExams) {
                                                return <div className="text-[9px] text-slate-600 italic pl-4">Bölüm altında ders veya sınav yok.</div>;
                                              }

                                              return (
                                                <div className="flex flex-col gap-2 pl-4">
                                                  {/* Lectures */}
                                                  {hasLectures && section.lectures.map((lecture: any) => {
                                                    const isLecDragging = draggingLectureInfo?.lectureId === lecture.id;
                                                    const isLecDraggedOver = draggedOverLectureId === lecture.id;
                                                    const styles = getItemStyles(lecture.type === "game" ? "game" : "video");
                                                    return (
                                                      <div 
                                                        key={lecture.id} 
                                                        draggable={true}
                                                        onDragStart={(e) => handleLectureDragStart(e, course.id, section.id, lecture.id)}
                                                        onDragEnd={handleLectureDragEnd}
                                                        onDragOver={handleDragOver}
                                                        onDragEnter={(e) => {
                                                          e.preventDefault();
                                                          e.stopPropagation();
                                                          if (draggingLectureInfo && draggingLectureInfo.courseId === course.id) {
                                                            setDraggedOverLectureId(lecture.id);
                                                          }
                                                        }}
                                                        onDragLeave={(e) => {
                                                          e.preventDefault();
                                                          e.stopPropagation();
                                                          setDraggedOverLectureId(null);
                                                        }}
                                                        onDrop={(e) => {
                                                          e.preventDefault();
                                                          e.stopPropagation();
                                                          handleLectureDrop(e, course.id, section.id, lecture.id);
                                                        }}
                                                        className={`flex flex-col gap-1 border-l relative transition-all duration-200 ${
                                                          isLecDragging 
                                                            ? `opacity-35 scale-95 ${styles.dragDashed}` 
                                                            : isLecDraggedOver
                                                              ? `${styles.dragOverClass} scale-[1.01] rounded-lg p-1`
                                                              : styles.borderClass
                                                        }`}
                                                      >
                                                        {styles.bulletElement}
                                                        <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                                                            <div className="cursor-grab active:cursor-grabbing text-slate-650 hover:text-slate-400 p-0.5" title="Dersi başka bölüme taşı">
                                                              <GripVertical className="w-3 h-3" />
                                                            </div>
                                                            {lecture.type === "game" ? "🎮" : "🎥"} {lecture.title}
                                                          </span>
                                                          <div className="flex items-center gap-2">
                                                            <button 
                                                              type="button"
                                                              onClick={() => handlePreviewContent(lecture, "lecture")}
                                                              className="p-1 text-cyan-400 hover:bg-cyan-500/10 rounded animate-in zoom-in-95 duration-200"
                                                              title="Önizle"
                                                            >
                                                              <Eye className="w-3 h-3" />
                                                            </button>
                                                            {lecture.type === "game" ? (
                                                              <Link 
                                                                href={`/yonetim/kurslar/oyun-ekle?courseId=${course.id}&sectionId=${section.id}&lectureId=${lecture.id}`}
                                                                className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200 flex items-center justify-center"
                                                                title="Oyunu Düzenle"
                                                              >
                                                                <Edit className="w-3 h-3" />
                                                              </Link>
                                                            ) : (
                                                              <button 
                                                                type="button"
                                                                onClick={() => handleEditLecture(course.id, section.id, lecture.id)}
                                                                className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                                title="Dersi Düzenle"
                                                              >
                                                                <Edit className="w-3 h-3" />
                                                              </button>
                                                            )}
                                                            <button 
                                                              type="button"
                                                              onClick={() => handleDeleteLecture(course.id, section.id, lecture.id)}
                                                              className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                              title="Dersi Sil"
                                                            >
                                                              <Trash2 className="w-3 h-3" />
                                                            </button>
                                                            {lecture.type === "game" ? (
                                                              <span className="text-[10.5px] font-mono font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20 flex items-center gap-0.5">
                                                                <Gamepad2 className="w-3 h-3" /> Oyun
                                                              </span>
                                                            ) : (
                                                              <span className="text-[10.5px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20 flex items-center gap-0.5">
                                                                <Video className="w-3 h-3" /> Video: {lecture.video}
                                                              </span>
                                                            )}
                                                          </div>
                                                        </div>
                                                      </div>
                                                    );
                                                  })}

                                                  {/* Exams */}
                                                  {hasExams && sectionExams.map((exam: any) => {
                                                    const styles = getItemStyles("exam");
                                                    return (
                                                      <div 
                                                        key={exam.id} 
                                                        className={`flex flex-col gap-1 border-l relative animate-in slide-in-from-top-1 duration-200 ${styles.borderClass}`}
                                                      >
                                                        {styles.bulletElement}
                                                        <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                          <span className="font-semibold text-slate-355 flex items-center gap-1.5">
                                                            <div className="cursor-grab active:cursor-grabbing text-slate-650 hover:text-slate-400 p-0.5" title="Sınavı başka bölüme taşı">
                                                              <GripVertical className="w-3 h-3" />
                                                            </div>
                                                            📝 {exam.title}
                                                          </span>
                                                          <div className="flex items-center gap-2">
                                                            <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20 flex items-center gap-0.5">
                                                              ⏱️ {exam.duration_minutes || exam.duration || 135} dk
                                                            </span>
                                                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-850 px-2 py-0.5 rounded-lg border border-slate-800">
                                                              🏷️ {exam.category || "Genel Deneme"}
                                                            </span>
                                                            <button 
                                                              type="button"
                                                              onClick={() => handlePreviewContent(exam, "exam")}
                                                              className="p-1 text-cyan-400 hover:bg-cyan-500/10 rounded animate-in zoom-in-95 duration-200"
                                                              title="Önizle"
                                                            >
                                                              <Eye className="w-3 h-3" />
                                                            </button>
                                                            <button 
                                                              type="button"
                                                              onClick={() => handleOpenEditExamModal(exam)}
                                                              className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                              title="Sınavı Düzenle"
                                                            >
                                                              <Edit className="w-3 h-3" />
                                                            </button>
                                                            <button 
                                                              type="button"
                                                              onClick={() => handleDeleteExam(exam.id)}
                                                              className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                              title="Sınavı Sil"
                                                            >
                                                              <Trash2 className="w-3 h-3" />
                                                            </button>
                                                            <span className="text-[10.5px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-lg border border-indigo-500/20 flex items-center gap-0.5 ml-1">
                                                              📝 Sınav
                                                            </span>
                                                          </div>
                                                        </div>
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              );
                                            })()}
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                </div>
                              )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </>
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-400">Ders Başlığı / Branş</label>
                    <button
                      type="button"
                      onClick={() => setShowAddSubjectInput(!showAddSubjectInput)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-0.5"
                    >
                      <Plus className="w-3 h-3" /> Yeni Branş Ekle
                    </button>
                  </div>
                  
                  {showAddSubjectInput ? (
                    <div className="flex gap-2 mb-1 bg-slate-950 p-2 rounded-xl border border-slate-800 animate-in slide-in-from-top-1">
                      <input 
                        type="text" 
                        placeholder="Ders Branşı Adı (Örn: COĞRAFYA)" 
                        value={newSubjectName} 
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <button 
                        type="button"
                        onClick={handleAddSubject}
                        disabled={addingSubject}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] disabled:opacity-50"
                      >
                        {addingSubject ? '...' : 'Ekle'}
                      </button>
                      <button 
                        type="button"
                        onClick={() => { setShowAddSubjectInput(false); setNewSubjectName(""); }}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-2 py-1 rounded-lg text-[10px]"
                      >
                        İptal
                      </button>
                    </div>
                  ) : (
                    <select 
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="">Ders Seçin...</option>
                      {subjectOptions.map(sub => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  )}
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
                      onChange={(e) => {
                        const newPlanId = e.target.value;
                        setSelectedPlanId(newPlanId);
                        // Clear selected teacher if they are not authorized for the new plan
                        if (newPlanId && newPlanId !== "free") {
                          const authorized = teachers.filter(t => {
                            const planStr = t.subscription_plan_id || "";
                            const authorizedPlans = planStr.split(',').map((id: string) => id.trim().toLowerCase());
                            return authorizedPlans.includes(newPlanId.toLowerCase());
                          });
                          if (!authorized.some(t => t.id === selectedTeacherId)) {
                            setSelectedTeacherId("");
                          }
                        }
                      }}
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
          {/* ADD EXAM MODAL - Kapsamlı Sınav & Soru Hazırlama Sayfası */}
        {showAddExamModal && (
          <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
            <form onSubmit={handleSaveExam} className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
              
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0 border-t-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      {editingExam ? "Kapsamlı Online Sınav Düzenleme Paneli (Yönetici)" : "Kapsamlı Online Sınav & Soru Oluşturma Paneli (Yönetici)"}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dinamik soruları ekleyin, doğru cevapları seçin ve açıklamalı çözümleri hazırlayın.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    type="button" 
                    className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    onClick={() => {
                      setShowAddExamModal(false);
                      setExamTitle("");
                      setEditingExam(null);
                    }}
                  >
                    İptal Et
                  </button>
                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer"
                  >
                    {editingExam ? "Değişiklikleri Kaydet" : "Sınavı Kaydet ve Bölüme Ata"}
                  </button>
                </div>
              </div>

              {/* Content Body - Tam Ekran Akış */}
              <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
                <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

                  {/* Collapsible Sınav Genel Ayarları */}
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                    <details className="group" open={!examTitle}>
                      <summary className="flex justify-between items-center cursor-pointer list-none select-none">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-black text-indigo-400 uppercase tracking-wider">⚙️ Sınav Genel Ayarları (Tıklayıp Düzenleyin)</span>
                          {examTitle && (
                            <span className="text-[10px] bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded font-mono font-bold">
                              Başlık: {examTitle}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-slate-400 font-bold group-open:hidden">Düzenlemek İçin Göster ▾</span>
                        <span className="text-xs text-slate-400 font-bold hidden group-open:inline">Gizle ▴</span>
                      </summary>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5 pt-5 border-t border-slate-800">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Hedef Kurs</label>
                          <select 
                            value={examCourseId}
                            onChange={(e) => {
                              const cId = e.target.value;
                              setExamCourseId(cId);
                              const course = courses.find(c => c.id === cId);
                              if (course && course.sections && course.sections.length > 0) {
                                setExamSectionId(course.sections[0].id);
                                setExamTitle(course.sections[0].title);
                              } else {
                                setExamSectionId("");
                                setExamTitle("");
                              }
                            }}
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                            required
                          >
                            <option value="">Kurs Seçin...</option>
                            {courses.map(c => (
                              <option key={c.id} value={c.id}>{c.title}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Müfredat Bölümü</label>
                          <select 
                            value={examSectionId}
                            onChange={(e) => {
                              const sId = e.target.value;
                              setExamSectionId(sId);
                              const sec = selectedCourse?.sections?.find((s: any) => s.id === sId);
                              if (sec) {
                                setExamTitle(sec.title);
                              }
                            }}
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold cursor-pointer"
                            required
                          >
                            <option value="">Bölüm Seçin...</option>
                            {selectedCourse?.sections?.map((s: any) => (
                              <option key={s.id} value={s.id}>{s.title}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Sınav Başlığı</label>
                          <input 
                            type="text" 
                            value={examTitle}
                            onChange={(e) => setExamTitle(e.target.value)}
                            placeholder="Örn: AYT Fizik Vektörler Genel Denemesi"
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-semibold"
                            required
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Branş / Kategori</label>
                          <input 
                            type="text" 
                            value={examCategory}
                            onChange={(e) => setExamCategory(e.target.value)}
                            placeholder="Örn: Fizik"
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-semibold"
                            required
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                          <input 
                            type="number" 
                            value={examDuration}
                            onChange={(e) => setExamDuration(e.target.value)}
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono font-bold"
                            required
                          />
                        </div>
                      </div>

                      <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-[11px] text-slate-400 leading-relaxed flex flex-col gap-1.5 mt-5">
                        <div className="flex items-center gap-1.5 text-indigo-400 font-bold uppercase tracking-wider">
                          <ShieldCheck className="w-4 h-4 animate-pulse" /> Yetkilendirme ve Kısıtlama Bilgisi
                        </div>
                        <p>Bu sınav, seçilen hedef kursun düzeyini ve abonelik paketi barajını otomatik olarak devralacaktır. Öğrenciler bu yetkilere göre online sınava erişebilecektir.</p>
                      </div>
                    </details>
                  </div>

                  {/* Soru Havuzu Bölümü */}
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3 mt-4">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">Soru Havuzu ({formQuestions.length} Soru)</h4>
                    <button 
                      type="button"
                      onClick={handleAddQuestionToForm}
                      className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Yeni Soru Ekle
                    </button>
                  </div>

                  {/* Soru Listesi */}
                  <div className="flex flex-col gap-6 pb-20">
                    {formQuestions.map((q, idx) => (
                      <div key={q.id} className="bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-2xl p-6 flex flex-col gap-5 relative animate-in slide-in-from-bottom-2 duration-200 text-left">
                        
                        {/* Soru Header */}
                        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-black text-white uppercase tracking-wider font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">Soru #{formQuestions.length - idx}</span>
                            <select
                              value={q.type || "multiple-choice"}
                              onChange={(e) => handleQuestionTypeChange(q.id, e.target.value as any)}
                              className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-[10px] font-bold text-indigo-400 focus:outline-none cursor-pointer"
                            >
                              <option value="multiple-choice">Çoktan Seçmeli (4 Şık)</option>
                              <option value="multiple-choice-image">Resimli Çoktan Seçmeli (4 Şık)</option>
                              <option value="true-false">Doğru / Yanlış</option>
                              <option value="open-ended">Açık Uçlu / Kısa Cevap</option>
                            </select>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestionFromForm(q.id)}
                            className="text-red-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                            title="Bu Soruyu Sil"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Soru İçeriği */}
                        <div className="flex flex-col">
                          <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1">Soru Metni / Soru İçeriği</label>
                          
                          {/* WordPress Tarzı Toolbar */}
                          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 p-2 rounded-t-xl border border-slate-700">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "<b>", "</b>")}
                                className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer"
                                title="Kalın"
                              >
                                B
                              </button>
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "<i>", "</i>")}
                                className="bg-slate-900 hover:bg-slate-800 text-slate-300 italic px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer"
                                title="İtalik"
                              >
                                I
                              </button>
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "<u>", "</u>")}
                                className="bg-slate-900 hover:bg-slate-800 text-slate-300 underline px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer"
                                title="Altı Çizili"
                              >
                                U
                              </button>
                              <span className="w-px h-3.5 bg-slate-800 mx-1" />
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "❓ ")}
                                className="bg-red-950/20 hover:bg-red-950/40 text-red-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-red-900/30 flex items-center gap-0.5 cursor-pointer"
                              >
                                ❓ Soru
                              </button>
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "💡 ")}
                                className="bg-amber-950/20 hover:bg-amber-950/40 text-amber-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-amber-900/30 flex items-center gap-0.5 cursor-pointer"
                              >
                                💡 İpucu
                              </button>
                              <button
                                type="button"
                                onClick={() => insertFormatting(q.id, "📌 ")}
                                className="bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-cyan-900/30 flex items-center gap-0.5 cursor-pointer"
                              >
                                📌 Not
                              </button>
                            </div>
                            <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest">WP Tarzı Editör</span>
                          </div>

                          <textarea
                            value={q.content}
                            onChange={(e) => handleUpdateQuestionInForm(q.id, "content", e.target.value)}
                            placeholder="Soru metnini buraya yazın..."
                            rows={3}
                            className="bg-slate-950 border border-slate-700 rounded-b-xl rounded-t-none p-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full resize-y border-t-0 font-semibold"
                            required
                          />
                        </div>

                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-700 flex flex-col gap-2 shadow-inner">
                          <span className="text-[8px] font-black text-indigo-400 uppercase tracking-wider">Canlı Önizleme (Öğrenci Ekranı)</span>
                          <div 
                            className="text-xs text-white leading-relaxed font-semibold min-h-[30px]" 
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(q.content || '<span class="text-slate-500 italic">Soru içeriği yazılmadı...</span>') }} 
                          />
                          {q.qImageUrl && (
                            <img src={q.qImageUrl} alt="Soru Görseli Önizleme" className="max-h-32 object-contain rounded-lg mt-1.5 border border-white/10 bg-slate-900/50 p-1 w-max" />
                          )}
                        </div>

                        {/* Görsel Ekleme Seçenekleri Toggles - Yalnızca Resimli Çoktan Seçmeli (4 Şık) seçilince çıksın */}
                        {q.type === "multiple-choice-image" && (
                          <div className="flex flex-wrap items-center gap-4 bg-slate-900/50 p-3 rounded-xl border border-slate-700 animate-in fade-in duration-200">
                            <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mr-2">Görsel Seçenekleri:</span>
                            <label className="flex items-center gap-2 text-xs font-semibold text-white cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!q.qImageUrl || q.showQImage === true}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  handleUpdateQuestionInForm(q.id, "showQImage", checked);
                                  if (!checked) {
                                    handleUpdateQuestionInForm(q.id, "qImageUrl", "");
                                  }
                                }}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                              />
                              <span>Soruya Resim Ekle</span>
                            </label>

                            <label className="flex items-center gap-2 text-xs font-semibold text-white cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={(q.optImageUrls && q.optImageUrls.some(url => !!url)) || q.showOptImages === true}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  handleUpdateQuestionInForm(q.id, "showOptImages", checked);
                                  if (!checked) {
                                    handleUpdateQuestionInForm(q.id, "optImageUrls", ["", "", "", ""]);
                                  }
                                }}
                                className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                              />
                              <span>Şıklara Resim Ekle</span>
                            </label>
                          </div>
                        )}

                        {/* Soru Görseli Yükleme (Resim Yükle - Sadece Açıkken) */}
                        {q.type === "multiple-choice-image" && (!!q.qImageUrl || q.showQImage === true) && (
                          <div className="flex flex-col gap-2 bg-slate-950/40 p-4 rounded-xl border border-slate-700 animate-in fade-in duration-200">
                            <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">📷 Soru Görseli (Resim Yükle)</label>
                            <div className="flex flex-wrap items-center gap-3">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const allowedExtensions = ["jpg", "jpeg", "png", "webp", "gif"];
                                    const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
                                    const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

                                    if (
                                      !allowedExtensions.includes(fileExtension) ||
                                      !allowedMimeTypes.includes(file.type) ||
                                      file.type.includes("svg") ||
                                      fileExtension === "svg"
                                    ) {
                                      alert("Geçersiz dosya formatı. Sadece JPG, JPEG, PNG, WEBP ve GIF formatındaki görseller yüklenebilir (SVG kabul edilmez).");
                                      return;
                                    }

                                    // Magic bytes verification
                                    const isSignatureValid = await verifyFileSignature(file);
                                    if (!isSignatureValid) {
                                      alert("Güvenlik Engeli: Dosya içeriği (magic bytes) geçerli bir görsel formatı ile eşleşmiyor!");
                                      return;
                                    }

                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      handleUpdateQuestionInForm(q.id, "qImageUrl", reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="text-xs text-white file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-indigo-950/40 file:text-indigo-400 hover:file:bg-indigo-900/30 file:border file:file:border-indigo-850/20 cursor-pointer"
                              />
                              {q.qImageUrl && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateQuestionInForm(q.id, "qImageUrl", "")}
                                  className="text-red-500 hover:text-red-400 text-[10px] font-bold cursor-pointer"
                                >
                                  Görseli Kaldır
                                </button>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Çoktan Seçmeli Şıkları */}
                        {(q.type === "multiple-choice" || q.type === "multiple-choice-image" || !q.type) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {q.options.map((opt, oIdx) => {
                              const optImgs = q.optImageUrls || ["", "", "", ""];
                              const optImgVal = optImgs[oIdx] || "";
                              const isOptImageEnabled = q.type === "multiple-choice-image" && ((q.optImageUrls && q.optImageUrls.some(url => !!url)) || q.showOptImages === true);

                              return (
                                <div key={oIdx} className="flex flex-col gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-700 text-left">
                                  <label className="text-[9px] font-bold text-slate-200 uppercase tracking-wider">Seçenek {String.fromCharCode(65 + oIdx)}</label>
                                  <div className="relative text-left">
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => handleUpdateQuestionOptionInForm(q.id, oIdx, e.target.value)}
                                      placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)} metni...`}
                                      className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 pl-8 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full font-semibold text-left"
                                      required
                                    />
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-mono">
                                      {String.fromCharCode(65 + oIdx)}:
                                    </span>
                                  </div>

                                  {/* Seçenek Resmi Yükle (Sadece Açıkken) */}
                                  {isOptImageEnabled && (
                                    <div className="animate-in fade-in duration-200">
                                      <div className="flex items-center gap-2 mt-1">
                                        <input
                                          type="file"
                                          accept="image/*"
                                          onChange={async (e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                              const isSignatureValid = await verifyFileSignature(file);
                                              if (!isSignatureValid) {
                                                alert("Güvenlik Engeli: Dosya içeriği (magic bytes) geçerli bir görsel formatı ile eşleşmiyor!");
                                                return;
                                              }
                                              const allowedExtensions = ["jpg", "jpeg", "png", "webp", "gif"];
                                              const fileExtension = file.name.split(".").pop()?.toLowerCase() || "";
                                              const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

                                              if (
                                                !allowedExtensions.includes(fileExtension) ||
                                                !allowedMimeTypes.includes(file.type) ||
                                                file.type.includes("svg") ||
                                                fileExtension === "svg"
                                              ) {
                                                alert("Geçersiz dosya formatı. Sadece JPG, JPEG, PNG, WEBP ve GIF formatındaki görseller yüklenebilir (SVG kabul edilmez).");
                                                return;
                                              }

                                              const reader = new FileReader();
                                              reader.onloadend = () => {
                                                const nextImgs = [...optImgs];
                                                nextImgs[oIdx] = reader.result as string;
                                                handleUpdateQuestionInForm(q.id, "optImageUrls", nextImgs);
                                              };
                                              reader.readAsDataURL(file);
                                            }
                                          }}
                                          className="text-[9px] text-white file:mr-2 file:py-1 file:px-2 file:rounded-lg file:border-0 file:text-[9px] file:font-bold file:bg-slate-900 file:text-slate-300 hover:file:bg-slate-800 cursor-pointer"
                                        />
                                        {optImgVal && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const nextImgs = [...optImgs];
                                              nextImgs[oIdx] = "";
                                              handleUpdateQuestionInForm(q.id, "optImageUrls", nextImgs);
                                            }}
                                            className="text-red-500 hover:text-red-400 text-[9px] font-bold cursor-pointer"
                                          >
                                            Resmi Kaldır
                                          </button>
                                        )}
                                      </div>
                                      {optImgVal && (
                                        <img src={optImgVal} alt="Seçenek Önizleme" className="w-16 h-16 object-cover rounded-lg mt-1 border border-white/10" />
                                      )}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Doğru Cevap ve Çözüm Açıklaması */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start text-left">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Doğru Cevap</label>
                            {q.type === "open-ended" ? (
                              <input
                                type="text"
                                value={q.correctAnswer}
                                onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                                placeholder="Doğru cevabı yazın..."
                                className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full font-semibold"
                                required
                              />
                            ) : (
                              <select
                                value={q.correctAnswer}
                                onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                                className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 w-full font-semibold cursor-pointer"
                                required
                              >
                                {q.options.map((opt, oIdx) => (
                                  <option key={oIdx} value={opt}>
                                    {q.type === "true-false" ? opt : `Şık ${String.fromCharCode(65 + oIdx)}: ${opt.substring(0, 20)}...`}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          <div className="flex flex-col gap-1 md:col-span-2">
                            <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Çözüm Açıklaması (Sınav Sonrası Analiz)</label>
                            <input
                              type="text"
                              value={q.solution}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "solution", e.target.value)}
                              placeholder="Sınavdan sonra öğrencinin göreceği detaylı çözüm adımları..."
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full font-semibold"
                              required
                            />
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

      {/* ADD LECTURE / VIDEO MODAL */}
      {showAddLectureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <form onSubmit={handleSaveNewLecture} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-5 shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-450" /> Yeni Ders / Video Ekle
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setShowAddLectureModal(false);
                  setAddLectureCourseId("");
                  setAddLectureSectionId("");
                  setAddLectureTitle("");
                  setAddLectureVideo("video_kaydi_1080p.mp4");
                }} 
                className="text-slate-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Ders Başlığı</label>
                <input 
                  type="text" 
                  required
                  value={addLectureTitle}
                  onChange={(e) => setAddLectureTitle(e.target.value)}
                  placeholder="Örn: 2. Dereceden Denklemler Giriş"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Video Dosya İsmi / Yolu</label>
                <input 
                  type="text" 
                  required
                  value={addLectureVideo}
                  onChange={(e) => setAddLectureVideo(e.target.value)}
                  placeholder="Örn: giris_videosu_1080p.mp4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all font-mono text-xs font-bold"
                />
              </div>

              {/* Developer / Integration Roadmap Notice */}
              <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl text-[11px] text-slate-400 leading-relaxed flex flex-col gap-1.5 mt-1">
                <span className="text-amber-450 font-bold uppercase tracking-wider block">📡 Video Entegrasyon Altyapısı</span>
                <p>İleride bu ekleme paneline; doğrudan sürükle-bırak dosya yükleme (Supabase/S3 Storage), YouTube/Vimeo iframe eşleştirme veya HLS (.m3u8) video yayın akışı altyapısı kolaylıkla eklenebilir. Şu an için prototip amaçlı video dosya ismi ile kayıt yapılmaktadır.</p>
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button 
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-550 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Dersi Kaydet
              </button>
              <button 
                type="button"
                onClick={() => {
                  setShowAddLectureModal(false);
                  setAddLectureCourseId("");
                  setAddLectureSectionId("");
                  setAddLectureTitle("");
                  setAddLectureVideo("video_kaydi_1080p.mp4");
                }}
                className="bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold py-3 px-5 rounded-xl text-xs uppercase tracking-wider transition-colors"
              >
                İptal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EDIT LECTURE MODAL */}
      {showEditLectureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <form onSubmit={handleSaveLecture} className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-5 shadow-2xl animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Video className="w-5 h-5 text-indigo-400 animate-pulse" /> Ders / Video Detaylarını Düzenle
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setShowEditLectureModal(false);
                  setEditLectureCourseId("");
                  setEditLectureSectionId("");
                  setEditLectureId("");
                  setEditLectureTitle("");
                  setEditLectureVideo("");
                }} 
                className="text-slate-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Ders Başlığı</label>
                <input 
                  type="text" 
                  required
                  value={editLectureTitle}
                  onChange={(e) => setEditLectureTitle(e.target.value)}
                  placeholder="Örn: 1. Dereceden Denklemler Soru Çözümü"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all font-semibold"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Video Dosya İsmi</label>
                <input 
                  type="text" 
                  required
                  value={editLectureVideo}
                  onChange={(e) => setEditLectureVideo(e.target.value)}
                  placeholder="Örn: ders_videosu_1080p.mp4"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all font-mono text-xs font-bold"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button 
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-550 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Değişiklikleri Kaydet
              </button>
              <button 
                type="button"
                onClick={() => {
                  setShowEditLectureModal(false);
                  setEditLectureCourseId("");
                  setEditLectureSectionId("");
                  setEditLectureId("");
                  setEditLectureTitle("");
                  setEditLectureVideo("");
                }}
                className="bg-slate-850 hover:bg-slate-800 text-slate-300 font-bold py-3 px-5 rounded-xl text-xs uppercase tracking-wider transition-colors"
              >
                İptal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && previewItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200" onClick={() => setShowPreviewModal(false)}>
          <div className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            
            {/* Header */}
            <div className="bg-slate-950 p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 text-indigo-400">
                  {previewType === "exam" ? <FileText className="w-4 h-4" /> : previewItem.type === "game" ? <Gamepad2 className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">{previewItem.title}</h3>
                  <span className="text-[10px] font-black text-slate-400 block mt-0.5 uppercase tracking-widest">
                    {previewType === "exam" ? "📄 Sınav Önizleme" : previewItem.type === "game" ? "🎮 HTML5 Oyun Önizleme" : "🎥 Ders Videosu Önizleme"}
                  </span>
                </div>
              </div>
              
              <button 
                onClick={() => setShowPreviewModal(false)}
                className="p-1.5 bg-slate-900 border border-slate-800 text-slate-500 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 bg-slate-950/40 flex flex-col gap-4 min-h-[350px]">
              
              {/* Information Row */}
              {previewType === "lecture" && previewItem.description && (
                <div className="bg-slate-900/60 p-4 border border-white/5 rounded-2xl text-xs text-slate-300 leading-relaxed text-left">
                  <strong>Oyun Yönergesi/Açıklama:</strong> {previewItem.description}
                </div>
              )}

              {/* Content Visualizer */}
              <div className="w-full flex-1 flex rounded-2xl overflow-hidden border border-white/5 bg-slate-950 min-h-[320px]">
                
                {previewType === "lecture" ? (
                  previewItem.type === "game" ? (
                    /* Game Preview Frame */
                    previewItem.code ? (
                      <iframe 
                        srcDoc={previewItem.code} 
                        title={previewItem.title} 
                        className="w-full h-full border-none min-h-[320px] bg-transparent"
                        sandbox="allow-scripts"
                      />
                    ) : (
                      <iframe 
                        src={previewItem.gameUrl || "https://quick-math-challenge.vercel.app"} 
                        title={previewItem.title} 
                        className="w-full h-full border-none min-h-[320px] bg-transparent"
                        sandbox="allow-scripts"
                      />
                    )
                  ) : (
                    /* Video Preview */
                    <div className="w-full flex flex-col items-center justify-center p-4">
                      <video 
                        src="https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-his-computer-34287-large.mp4" 
                        controls 
                        className="w-full max-h-[260px] rounded-xl shadow-lg border border-white/10"
                      />
                      <span className="text-[10px] font-mono text-slate-500 mt-3 block">Simüle Edilen Dosya: {previewItem.video}</span>
                    </div>
                  )
                ) : (
                  /* Exam Preview */
                  <div className="w-full p-4 flex flex-col gap-4 text-left">
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded">
                        ⏱️ {previewItem.duration_minutes || previewItem.duration || 135} Dakika
                      </span>
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-850 px-2.5 py-0.5 rounded border border-slate-800">
                        🏷️ {previewItem.category || "Genel Deneme"}
                      </span>
                    </div>
                    
                    <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                      {previewItem.questions && previewItem.questions.length > 0 ? (
                        previewItem.questions.map((q: any, qIdx: number) => (
                          <div key={q.id || qIdx} className="bg-slate-900/60 p-3 rounded-xl border border-slate-850/60 text-xs">
                            <span className="font-bold text-amber-400 block mb-1">Soru {qIdx + 1}:</span>
                            <p className="text-white mb-2 leading-relaxed">{q.content}</p>
                            {q.options && q.options.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 pl-2">
                                {q.options.map((opt: string, oIdx: number) => (
                                  <div key={oIdx} className={`p-1.5 rounded-lg border text-[10px] ${opt === q.correctAnswer ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-slate-950 border-slate-850 text-slate-400'}`}>
                                    {String.fromCharCode(65 + oIdx)}: {opt}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="text-slate-500 italic text-xs p-4 text-center">Bu sınavda soru bulunmamaktadır.</div>
                      )}
                    </div>
                  </div>
                )}

              </div>

            </div>

            {/* Footer */}
            <div className="bg-slate-950 p-4 border-t border-white/5 flex justify-end">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 hover:border-slate-700 px-5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Kapat
              </button>
            </div>

          </div>
        </div>
      )}

      </div>
    </main>
  );
}
