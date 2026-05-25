"use client";
import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  BookOpen, Plus, UserPlus, Eye, EyeOff, Tag, ArrowRight, 
  FolderPlus, FilePlus, Video, ChevronDown, ChevronRight, 
  Trash2, Edit, CheckCircle, Search, HelpCircle, Loader2, X, AlertCircle, ThumbsUp, ThumbsDown, GripVertical
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function CoursesPage() {
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dbError, setDbError] = useState(false);
  
  const [activeTab, setActiveTab] = useState<"all" | "pending">("all");
  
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

  // Drag & Drop State Hooks
  const [draggedOverPlanId, setDraggedOverPlanId] = useState<string | null>(null);
  const [draggingCourseId, setDraggingCourseId] = useState<string | null>(null);
  const [draggedOverSectionId, setDraggedOverSectionId] = useState<string | null>(null);
  const [draggingLectureInfo, setDraggingLectureInfo] = useState<{ courseId: string, sectionId: string, lectureId: string } | null>(null);
  const [draggingSectionInfo, setDraggingSectionInfo] = useState<{ courseId: string, sectionId: string } | null>(null);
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
      approval_status: "approved",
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
          .select('id, full_name, subscription_plan_id')
          .or('role.eq.teacher,role.eq.ogretmen,role.eq.Öğretmen');

        if (teachersData) setTeachers(teachersData);

        // Fetch subscription plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('id, name, price')
          .eq('status', 'active');
        if (plansData && plansData.length > 0) {
          setPlans(plansData);
        } else {
          setPlans([
            { id: "plan-tyt", name: "TYT Hazırlık Paketi", price: 499 },
            { id: "plan-ayt", name: "AYT Uzmanlık Paketi", price: 599 },
            { id: "plan-vip", name: "VIP Birebir Koçluk", price: 2499 },
            { id: "plan-camp", name: "Canlı Soru Çözüm Kampı", price: 799 },
            { id: "plan-premium", name: "Premium Sınırsız Sistem", price: 4999 }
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
              approval_status: c.approval_status || (c.is_published ? "approved" : "draft"),
              sections: c.sections || []
            };
          });
          setCourses(mapped);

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
      } catch (err) {
        console.error("General database fetch error:", err);
        setDbError(true);
        setCourses(mockCourses);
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

  const handleDrop = async (e: React.DragEvent, targetPlanId: string) => {
    e.preventDefault();
    setDraggedOverPlanId(null);
    const courseId = e.dataTransfer.getData("text/plain");
    if (!courseId) return;

    const course = courses.find(c => c.id === courseId);
    if (!course) return;

    const currentPlanId = course.subscription_plan_id || "free";
    if (currentPlanId === targetPlanId) return;

    const dbPlanId = targetPlanId === "free" ? null : targetPlanId;
    const p = plans.find(pl => pl.id === dbPlanId);
    const newGrade = targetPlanId === "free" ? course.grade : getGradeForPlan(targetPlanId, p?.name || "");

    // Persist to database
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId);
    if (isUuid && !dbError) {
      try {
        const { error } = await supabase
          .from('courses')
          .update({
            subscription_plan_id: dbPlanId,
            grade: newGrade
          })
          .eq('id', courseId);
        if (error) throw error;
      } catch (err) {
        console.error("Failed to update course plan on drop:", err);
        alert("Kurs paketi güncellenirken veritabanı hatası oluştu.");
        return;
      }
    }

    setCourses(prev => prev.map(c => c.id === courseId ? {
      ...c,
      subscription_plan_id: dbPlanId,
      subscription_plan_name: dbPlanId ? (p?.name || "Paket Atanmadı") : "Serbest / Ücretsiz",
      grade: newGrade
    } : c));

    setSuccessMsg(`"${course.title}" dersi başarıyla "${dbPlanId ? (p?.name || "Paket") : "Serbest Dersler"}" grubuna taşındı.`);
    setTimeout(() => setSuccessMsg(""), 3000);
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

  const handleLectureDrop = async (e: React.DragEvent, targetCourseId: string, targetSectionId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggedOverSectionId(null);
    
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

      // LECTURE MOVE BETWEEN SECTIONS
      const { courseId, sectionId, lectureId } = data;
      if (!courseId || !sectionId || !lectureId) return;

      if (courseId !== targetCourseId) return;
      if (sectionId === targetSectionId) return;

      const course = courses.find(c => c.id === courseId);
      if (!course) return;

      const sourceSection = course.sections.find((s: any) => s.id === sectionId);
      const targetSection = course.sections.find((s: any) => s.id === targetSectionId);
      if (!sourceSection || !targetSection) return;

      const lecture = sourceSection.lectures.find((l: any) => l.id === lectureId);
      if (!lecture) return;

      const updatedSections = course.sections.map((s: any) => {
        if (s.id === sectionId) {
          return {
            ...s,
            lectures: s.lectures.filter((l: any) => l.id !== lectureId)
          };
        }
        if (s.id === targetSectionId) {
          return {
            ...s,
            lectures: [...(s.lectures || []), lecture]
          };
        }
        return s;
      });

      setCourses(prev => prev.map(c => c.id === courseId ? {
        ...c,
        sections: updatedSections
      } : c));

      await saveCourseSections(courseId, updatedSections);

      setSuccessMsg(`"${lecture.title}" ders kaydı başarıyla "${targetSection.title}" bölümüne taşındı.`);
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
  const handleEditLecture = async (courseId: string, sectionId: string, lectureId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const section = course.sections.find((s: any) => s.id === sectionId);
    if (!section) return;
    const lecture = section.lectures.find((l: any) => l.id === lectureId);
    if (!lecture) return;

    const title = prompt("Ders başlığını düzenleyin:", lecture.title);
    if (!title) return;
    const video = prompt("Video dosya ismini düzenleyin:", lecture.video) || lecture.video;

    let updatedSections: any[] = [];
    setCourses(prev => {
      return prev.map(c => {
        if (c.id === courseId) {
          updatedSections = c.sections.map((s: any) => {
            if (s.id === sectionId) {
              const newLectures = s.lectures.map((l: any) => {
                if (l.id === lectureId) {
                  return { ...l, title, video };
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
      await saveCourseSections(courseId, updatedSections);
    }, 100);

    setSuccessMsg("Ders detayları güncellendi.");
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
    const matchesTab = activeTab === "all" || c.approval_status === "pending";
    return matchesSearch && matchesTab;
  });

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

        {/* Search & Tabs */}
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

          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 self-stretch md:self-auto">
            <button
              onClick={() => setActiveTab("all")}
              className={`flex-1 md:flex-initial px-4 py-2 text-xs font-black uppercase rounded-lg transition-all cursor-pointer ${
                activeTab === "all" 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Tüm Dersler
            </button>
            <button
              onClick={() => setActiveTab("pending")}
              className={`flex-1 md:flex-initial px-4 py-2 text-xs font-black uppercase rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 relative ${
                activeTab === "pending" 
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/50" 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Onay Bekleyenler
              {courses.filter(c => c.approval_status === "pending").length > 0 && (
                <>
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded text-[9px] font-black border border-amber-500/30">
                    {courses.filter(c => c.approval_status === "pending").length}
                  </span>
                </>
              )}
            </button>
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
                if (planCourses.length === 0 && activeTab === "pending") return null;
                const isPlanCollapsed = collapsedPlanIds.includes(plan.id);

                return (
                  <div 
                    key={plan.id} 
                    onDragOver={handleDragOver}
                    onDragEnter={(e) => handleDragEnter(e, plan.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, plan.id)}
                    className={`border rounded-3xl p-6 backdrop-blur-sm flex flex-col gap-4 transition-all duration-300 ${
                      draggedOverPlanId === plan.id 
                        ? "bg-indigo-500/10 border-indigo-500/50 scale-[1.01] shadow-[0_0_25px_rgba(99,102,241,0.2)] border-dashed border-2" 
                        : "bg-slate-900/40 border-white/5"
                    }`}
                  >
                    {/* Paket Başlığı Fiyat ve Durumu */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                      <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => togglePlanCollapse(plan.id)}>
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
                          <p className="text-xs text-slate-400 mt-0.5">Bu pakete kayıtlı tüm alt müfredat dersleri ve eğitmenleri.</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        {/* Plan Teacher Selection */}
                        <div className="flex items-center gap-1.5 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800" onClick={(e) => e.stopPropagation()}>
                          <span className="text-[10px] font-bold text-indigo-400 uppercase">Eğitmen:</span>
                          <select
                            value={planTeachers[plan.id] || ""}
                            onChange={async (e) => {
                              const newTeacherId = e.target.value;
                              await handleUpdatePlanTeacher(plan.id, newTeacherId);
                            }}
                            className="bg-transparent border-none text-xs font-semibold text-white focus:outline-none cursor-pointer"
                          >
                            <option value="" className="bg-slate-950 text-slate-400">Seçilmedi</option>
                            {(() => {
                              const filteredTeachers = teachers.filter(tr => {
                                const planStr = tr.subscription_plan_id || "";
                                const authorizedPlans = planStr.split(',').map((id: string) => id.trim().toLowerCase());
                                return authorizedPlans.includes(plan.id.toLowerCase());
                              });
                              return filteredTeachers.map(tr => (
                                <option key={tr.id} value={tr.id} className="bg-slate-950 text-white">{tr.full_name}</option>
                              ));
                            })()}
                          </select>
                        </div>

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
                            return (
                              <div 
                                key={course.id} 
                                draggable={true}
                                onDragStart={(e) => handleDragStart(e, course.id)}
                                onDragEnd={handleDragEnd}
                                className={`bg-slate-950/40 border rounded-2xl overflow-hidden flex flex-col transition-all hover:border-white/10 hover:shadow-lg hover:shadow-indigo-500/5 ${
                                  isDragging ? "opacity-30 border-dashed border-indigo-500/30 scale-95" : "border-white/5"
                                }`}
                              >
                                {/* Course Row */}
                                <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                  <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-1.5 transition-colors animate-pulse" title="Sürükle bırak ile paketini değiştir">
                                    <GripVertical className="w-4 h-4 shrink-0" />
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                      {course.approval_status === "approved" ? (
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> ONAYLANDI & YAYINDA
                                        </span>
                                      ) : course.approval_status === "pending" ? (
                                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1 animate-pulse">
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-450" /> ONAY BEKLİYOR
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
                                    {course.approval_status === "pending" && (
                                      <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-850">
                                        <button 
                                          type="button"
                                          onClick={() => handleApproveCourse(course.id)}
                                          className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-black cursor-pointer transition-colors"
                                          title="Müfredatı Onayla ve Yayınla"
                                        >
                                          <CheckCircle className="w-3.5 h-3.5" /> Onayla
                                        </button>
                                        <button 
                                          type="button"
                                          onClick={() => handleRejectCourse(course.id)}
                                          className="flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-[10px] font-black cursor-pointer transition-colors"
                                          title="Müfredatı Reddet ve Düzeltmeye Gönder"
                                        >
                                          <X className="w-3.5 h-3.5" /> Reddet
                                        </button>
                                      </div>
                                    )}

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

                                {/* Curriculum Tree */}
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
                                                    className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-cyan-500/20 ml-1"
                                                  >
                                                    <FilePlus className="w-2.5 h-2.5" /> Ders/Video Ekle
                                                  </button>
                                                </div>
                                              </div>

                                              {(!section.lectures || section.lectures.length === 0) ? (
                                                <div className="text-[9px] text-slate-600 italic pl-4">Bölüm altında ders yok.</div>
                                              ) : (
                                                section.lectures.map((lecture: any) => {
                                                  const isLecDragging = draggingLectureInfo?.lectureId === lecture.id;
                                                  return (
                                                    <div 
                                                      key={lecture.id} 
                                                      draggable={true}
                                                      onDragStart={(e) => handleLectureDragStart(e, course.id, section.id, lecture.id)}
                                                      onDragEnd={handleLectureDragEnd}
                                                      className={`flex flex-col gap-1 pl-4 border-l border-amber-500/20 relative transition-all ${
                                                        isLecDragging ? "opacity-35 scale-95" : ""
                                                      }`}
                                                    >
                                                      <div className="absolute top-2 left-0 w-1 h-1 rounded-full bg-amber-500 -translate-x-[2px]" />
                                                      <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                        <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                                                          <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-0.5" title="Dersi başka bölüme taşı">
                                                            <GripVertical className="w-3 h-3" />
                                                          </div>
                                                          📄 {lecture.title}
                                                        </span>
                                                        <div className="flex items-center gap-2">
                                                          <button 
                                                            type="button"
                                                            onClick={() => handleEditLecture(course.id, section.id, lecture.id)}
                                                            className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                            title="Dersi Düzenle"
                                                          >
                                                            <Edit className="w-3 h-3" />
                                                          </button>
                                                          <button 
                                                            type="button"
                                                            onClick={() => handleDeleteLecture(course.id, section.id, lecture.id)}
                                                            className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                            title="Dersi Sil"
                                                          >
                                                            <Trash2 className="w-3 h-3" />
                                                          </button>
                                                          <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 flex items-center gap-0.5">
                                                            <Video className="w-2.5 h-2.5" /> Video: {lecture.video}
                                                          </span>
                                                        </div>
                                                      </div>
                                                    </div>
                                                  );
                                                })
                                              )}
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
                      {/* Free Plan Teacher Selection */}
                      <div className="flex items-center gap-1.5 bg-slate-950 px-3.5 py-1.5 rounded-xl border border-slate-800" onClick={(e) => e.stopPropagation()}>
                        <span className="text-[10px] font-bold text-emerald-400 uppercase">Eğitmen:</span>
                        <select
                          value={planTeachers["free"] || ""}
                          onChange={async (e) => {
                            const newTeacherId = e.target.value;
                            await handleUpdatePlanTeacher("free", newTeacherId);
                          }}
                          className="bg-transparent border-none text-xs font-semibold text-white focus:outline-none cursor-pointer"
                        >
                          <option value="" className="bg-slate-950 text-slate-400">Seçilmedi</option>
                          {teachers.map(tr => (
                            <option key={tr.id} value={tr.id} className="bg-slate-950 text-white">{tr.full_name}</option>
                          ))}
                        </select>
                      </div>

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
                        return (
                          <div 
                            key={course.id} 
                            draggable={true}
                            onDragStart={(e) => handleDragStart(e, course.id)}
                            onDragEnd={handleDragEnd}
                            className={`bg-slate-950/40 border rounded-2xl overflow-hidden flex flex-col transition-all hover:border-white/10 hover:shadow-lg hover:shadow-emerald-500/5 ${
                              isDragging ? "opacity-30 border-dashed border-emerald-500/30 scale-95" : "border-white/5"
                            }`}
                          >
                              <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-1.5 transition-colors animate-pulse" title="Sürükle bırak ile paketini değiştir">
                                  <GripVertical className="w-4 h-4 shrink-0" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                    {course.approval_status === "approved" ? (
                                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> ONAYLANDI & YAYINDA
                                      </span>
                                    ) : course.approval_status === "pending" ? (
                                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1 animate-pulse">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-450" /> ONAY BEKLİYOR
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
                                  {course.approval_status === "pending" && (
                                    <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-850">
                                      <button 
                                        type="button"
                                        onClick={() => handleApproveCourse(course.id)}
                                        className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[10px] font-black cursor-pointer transition-colors"
                                        title="Müfredatı Onayla ve Yayınla"
                                      >
                                        <CheckCircle className="w-3.5 h-3.5" /> Onayla
                                      </button>
                                      <button 
                                        type="button"
                                        onClick={() => handleRejectCourse(course.id)}
                                        className="flex items-center gap-1 px-2.5 py-1 bg-red-650 hover:bg-red-600 text-white rounded text-[10px] font-black cursor-pointer transition-colors"
                                        title="Müfredatı Reddet ve Düzeltmeye Gönder"
                                      >
                                        <X className="w-3.5 h-3.5" /> Reddet
                                      </button>
                                    </div>
                                  )}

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
                                                className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold px-2 py-0.5 rounded text-[9px] flex items-center gap-0.5 border border-cyan-500/20 ml-1"
                                              >
                                                <FilePlus className="w-2.5 h-2.5" /> Ders/Video Ekle
                                              </button>
                                            </div>
                                          </div>

                                          {(!section.lectures || section.lectures.length === 0) ? (
                                            <div className="text-[9px] text-slate-600 italic pl-4">Bölüm altında ders yok.</div>
                                          ) : (
                                            section.lectures.map((lecture: any) => {
                                              const isLecDragging = draggingLectureInfo?.lectureId === lecture.id;
                                              return (
                                                <div 
                                                  key={lecture.id} 
                                                  draggable={true}
                                                  onDragStart={(e) => handleLectureDragStart(e, course.id, section.id, lecture.id)}
                                                  onDragEnd={handleLectureDragEnd}
                                                  className={`flex flex-col gap-1 pl-4 border-l border-amber-500/20 relative transition-all ${
                                                    isLecDragging ? "opacity-35 scale-95" : ""
                                                  }`}
                                                >
                                                  <div className="absolute top-2 left-0 w-1.5 h-1.5 rounded-full bg-cyan-500 -translate-x-[3px]" />
                                                  <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all">
                                                    <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                                                      <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-0.5" title="Dersi başka bölüme taşı">
                                                        <GripVertical className="w-3 h-3" />
                                                      </div>
                                                      📄 {lecture.title}
                                                    </span>
                                                    <div className="flex items-center gap-2">
                                                      <button 
                                                        type="button"
                                                        onClick={() => handleEditLecture(course.id, section.id, lecture.id)}
                                                        className="p-1 text-slate-400 hover:text-white rounded animate-in zoom-in-95 duration-200"
                                                        title="Dersi Düzenle"
                                                      >
                                                        <Edit className="w-3 h-3" />
                                                      </button>
                                                      <button 
                                                        type="button"
                                                        onClick={() => handleDeleteLecture(course.id, section.id, lecture.id)}
                                                        className="p-1 text-red-400 hover:bg-red-500/10 rounded mr-1 animate-in zoom-in-95 duration-200"
                                                        title="Dersi Sil"
                                                      >
                                                        <Trash2 className="w-3 h-3" />
                                                      </button>
                                                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 flex items-center gap-0.5">
                                                        <Video className="w-2.5 h-2.5" /> Video: {lecture.video}
                                                      </span>
                                                    </div>
                                                  </div>
                                                </div>
                                              );
                                            })
                                          )}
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

      </div>
    </main>
  );
}
