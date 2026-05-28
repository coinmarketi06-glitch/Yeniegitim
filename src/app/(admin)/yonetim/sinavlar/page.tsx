"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  FileText, Plus, Search, Eye, EyeOff, Trash2, Clock, 
  CheckCircle2, X, Loader2, ShieldCheck, Sparkles, Award, 
  ChevronDown, ChevronRight, BookOpen, GraduationCap, Video, Users, Download,
  FolderOpen, FolderPlus, GripVertical, Edit, Tag, User, BarChart3, HelpCircle, AlertCircle
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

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

interface Exam {
  id: string;
  title: string;
  type: string;
  duration: number;
  category: string;
  is_published: boolean;
  course_id?: string;
  section_id?: string;
  grade: string;
  required_plan_id?: string;
  solves_count: number;
  avg_score: string;
  created_by?: string;
  questions?: FormQuestion[];
  sort_order?: number;
}

const GRADES = [
  { id: "all", name: "Tüm Sınıflar", icon: "🌐", dbValue: "all" },
  { id: "1", name: "1. Sınıf", icon: "🌱", dbValue: "İlkokul 1. Sınıf" },
  { id: "2", name: "2. Sınıf", icon: "🍀", dbValue: "İlkokul 2. Sınıf" },
  { id: "3", name: "3. Sınıf", icon: "🌿", dbValue: "İlkokul 3. Sınıf" },
  { id: "4", name: "4. Sınıf", icon: "🌳", dbValue: "İlkokul 4. Sınıf" },
  { id: "5", name: "5. Sınıf", icon: "🎯", dbValue: "5. Sınıf" },
  { id: "6", name: "6. Sınıf", icon: "🚀", dbValue: "6. Sınıf" },
  { id: "7", name: "7. Sınıf", icon: "⚡", dbValue: "7. Sınıf" },
  { id: "8", name: "8. Sınıf (LGS)", icon: "🏆", dbValue: "8. Sınıf" },
  { id: "9", name: "9. Sınıf", icon: "📚", dbValue: "9. Sınıf" },
  { id: "10", name: "10. Sınıf", icon: "🧪", dbValue: "10. Sınıf" },
  { id: "11", name: "11. Sınıf", icon: "📐", dbValue: "11. Sınıf" },
  { id: "12", name: "12. Sınıf (YKS)", icon: "🎓", dbValue: "12. Sınıf" },
  { id: "mezun", name: "Mezun", icon: "🌟", dbValue: "Mezun" }
];

export default function ExamsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);

  // Reassignment Modal States
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [selectedItemToReassign, setSelectedItemToReassign] = useState<{ id: string; title: string; type: "exam"; created_by?: string } | null>(null);
  const [targetTeacherId, setTargetTeacherId] = useState("");

  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("TYT");
  const [newDuration, setNewDuration] = useState("135");
  const [newCategory, setNewCategory] = useState("Genel Deneme");
  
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
  
  // Solves Report Drawer
  const [viewLogsLesson, setViewLogsLesson] = useState<any | null>(null);
  const [expandedCourseIds, setExpandedCourseIds] = useState<string[]>([]);
  
  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourseIds(prev => 
      prev.includes(courseId) 
        ? prev.filter(id => id !== courseId) 
        : [...prev, courseId]
    );
  };

  const [successMsg, setSuccessMsg] = useState("");

  // Drag & Drop plan states
  const [draggedOverPlanId, setDraggedOverPlanId] = useState<string | null>(null);
  const [draggingCourseId, setDraggingCourseId] = useState<string | null>(null);
  const [draggedOverSectionId, setDraggedOverSectionId] = useState<string | null>(null);
  const [draggingExamId, setDraggingExamId] = useState<string | null>(null);
  const [draggedOverExamId, setDraggedOverExamId] = useState<string | null>(null);
  const [draggingSectionInfo, setDraggingSectionInfo] = useState<{ courseId: string, sectionId: string } | null>(null);
  const [draggedOverCourseId, setDraggedOverCourseId] = useState<string | null>(null);
  const [draggingPlanId, setDraggingPlanId] = useState<string | null>(null);
  const [draggedOverPlanIdForPlanSort, setDraggedOverPlanIdForPlanSort] = useState<string | null>(null);

  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  const mockPlans = [
    { id: "plan-tyt", name: "TYT Hazırlık Paketi", price: 499 },
    { id: "plan-ayt", name: "AYT Uzmanlık Paketi", price: 599 },
    { id: "plan-vip", name: "VIP Birebir Koçluk", price: 2499 },
    { id: "plan-camp", name: "Canlı Soru Çözüm Kampı", price: 799 },
    { id: "plan-premium", name: "Premium Sınırsız Sistem", price: 4999 }
  ];

  const mockCourses = [
    { 
      id: "c-1", 
      title: "Sıfırdan AYT Matematik Kampı", 
      teacher_name: "Ahmet Yılmaz", 
      subscription_plan_id: "plan-ayt", 
      grade: "12. Sınıf",
      sections: [
        { id: "s-1", title: "Fonksiyonlar ve Uygulamaları" },
        { id: "s-2", title: "Parabol ve Polinomlar" }
      ]
    },
    { 
      id: "c-2", 
      title: "TYT Fizik Kampı (Full Konu Anlatımı)", 
      teacher_name: "Mustafa Kaya", 
      subscription_plan_id: "plan-tyt", 
      grade: "12. Sınıf",
      sections: [
        { id: "s-3", title: "Madde ve Özellikleri" },
        { id: "s-4", title: "Kuvvet, Hareket ve Enerji" }
      ]
    },
    { 
      id: "c-3", 
      title: "9. Sınıf Matematik Destek Programı", 
      teacher_name: "Elif Şahin", 
      subscription_plan_id: "plan-tyt", 
      grade: "9. Sınıf",
      sections: [
        { id: "s-5", title: "Temel Sayı Sistemleri" }
      ]
    }
  ];

  const mockExams: Exam[] = [
    { id: "ex-1", title: "AYT Matematik Limit-Türev Hız Testi", type: "AYT", duration: 60, category: "Matematik", is_published: true, course_id: "c-1", section_id: "s-1", solves_count: 348, avg_score: "12.4 Net", grade: "12. Sınıf", created_by: "baed138d-e6a6-4f15-84df-88d21a43a122" },
    { id: "ex-2", title: "AYT Trigonometri Genel Deneme", type: "AYT", duration: 90, category: "Matematik", is_published: true, course_id: "c-1", section_id: "s-1", solves_count: 219, avg_score: "8.2 Net", grade: "12. Sınıf", created_by: "a20af019-4eb1-486e-b852-8f5079f3cbc3" },
    { id: "ex-3", title: "TYT Fizik Madde ve Özellikleri Tarama", type: "TYT", duration: 45, category: "Fizik", is_published: true, course_id: "c-2", section_id: "s-3", solves_count: 512, avg_score: "5.4 Net", grade: "12. Sınıf", created_by: "baed138d-e6a6-4f15-84df-88d21a43a122" },
    { id: "ex-4", title: "TYT Kuvvet ve Hareket Hızlı Test", type: "TYT", duration: 30, category: "Fizik", is_published: false, course_id: "c-2", section_id: "s-4", solves_count: 0, avg_score: "-", grade: "12. Sınıf", created_by: "a88740a2-f903-4239-86e1-b30c5f1032bc" },
    { id: "ex-5", title: "9. Sınıf Üslü ve Köklü Sayılar Sınavı", type: "TYT", duration: 40, category: "Matematik", is_published: true, course_id: "c-3", section_id: "s-5", solves_count: 185, avg_score: "7.8 Net", grade: "9. Sınıf", created_by: "baed138d-e6a6-4f15-84df-88d21a43a122" }
  ];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // 1. Fetch Subscription Plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('status', 'active');
        
        if (plansData && plansData.length > 0) {
          const sortedPlans = plansData.map((p: any) => ({
            ...p,
            sort_order: Number(p.sort_order || 0)
          })).sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
          setPlans(sortedPlans);
        } else {
          setPlans(mockPlans.map((p, i) => ({ ...p, sort_order: i + 1 })));
        }

        // 2. Fetch Teachers
        const { data: teachersData } = await supabase
          .from('profiles')
          .select('id, full_name, role')
          .in('role', ['teacher', 'ogretmen', 'öğretmen']);
        
        if (teachersData && teachersData.length > 0) {
          setTeachers(teachersData);
        } else {
          setTeachers([
            { id: "baed138d-e6a6-4f15-84df-88d21a43a122", full_name: "Test Öğretmen", role: "teacher" },
            { id: "a20af019-4eb1-486e-b852-8f5079f3cbc3", full_name: "ögretmen ahmet", role: "teacher" },
            { id: "a88740a2-f903-4239-86e1-b30c5f1032bc", full_name: "ögrencideneme", role: "teacher" }
          ]);
        }

        // 3. Fetch Courses
        const { data: coursesData } = await supabase
          .from('courses')
          .select('*');
        
        let mappedCourses = mockCourses;
        if (coursesData && coursesData.length > 0) {
          mappedCourses = coursesData.map((c: any) => ({
            id: c.id,
            title: c.title || "İsimsiz Kurs",
            teacher_name: c.teacher_name || "Eğitmen Atanmadı",
            subscription_plan_id: c.subscription_plan_id || "free",
            grade: c.grade || "12. Sınıf",
            sort_order: Number(c.sort_order || 0),
            sections: c.sections && c.sections.length > 0 ? c.sections : [
              { id: "s-default-" + c.id, title: "Genel Konu Tarama Denemeleri" }
            ]
          })).sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0));
        }
        setCourses(mappedCourses);

        if (mappedCourses.length > 0) {
          setExpandedCourseIds([mappedCourses[0].id]);
        }

        // 4. Fetch Exams
        let dbMapped: Exam[] = [];
        try {
          const { data: examsData } = await supabase.from('exams').select('*');
          if (examsData) {
            dbMapped = examsData.map((e: any) => ({
              id: e.id,
              title: e.title || "İsimsiz Sınav",
              type: e.exam_type || "TYT", 
              duration: Number(e.duration_minutes || 135),
              category: e.category || "Genel Deneme",
              is_published: !!e.is_published,
              course_id: e.course_id || (mappedCourses[0]?.id || "c-1"),
              section_id: e.section_id || "s-1",
              grade: e.grade || "12. Sınıf",
              solves_count: 12,
              avg_score: "65 Net",
              created_by: e.created_by,
              sort_order: Number(e.sort_order || 0)
            }));
          }
        } catch (e) {
          console.warn("Exams table query failed:", e);
        }

        const localEx = localStorage.getItem("dyn_exams");
        const parsedLocal = localEx ? JSON.parse(localEx) : [];
        const localMapped: Exam[] = parsedLocal.map((q: any) => ({
          id: q.id,
          title: q.title,
          type: q.type || "YKS",
          duration: q.duration || 135,
          category: q.category || "Genel Deneme",
          is_published: !!q.is_published,
          course_id: q.course_id || "c-1",
          section_id: q.section_id || "s-1",
          grade: q.grade || "12. Sınıf",
          solves_count: 0,
          avg_score: "-",
          created_by: q.created_by
        }));

        const uniqueMocks = mockExams.filter(me => 
          !dbMapped.some(dm => dm.title === me.title) && 
          !localMapped.some((pl: any) => pl.title === me.title)
        );

        setExams([...dbMapped, ...localMapped, ...uniqueMocks].sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0)));

      } catch (err) {
        console.error(err);
        setPlans(mockPlans);
        setCourses(mockCourses);
        setExams(mockExams);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [supabase]);

  const getTeacherName = (createdByUuid: string | undefined) => {
    if (!createdByUuid) return "Sistem / Atanmamış";
    const matched = teachers.find(t => t.id === createdByUuid);
    return matched ? matched.full_name : "Sistem / Atanmamış";
  };

  const getTeacherStats = () => {
    const stats: Record<string, { exams: number }> = {};
    
    teachers.forEach(t => {
      stats[t.id] = { exams: 0 };
    });

    exams.forEach(ex => {
      if (ex.created_by && stats[ex.created_by]) {
        stats[ex.created_by].exams++;
      }
    });

    return Object.entries(stats).map(([id, val]) => {
      const teacher = teachers.find(t => t.id === id);
      return {
        id,
        name: teacher ? teacher.full_name : "Bilinmeyen Eğitmen",
        exams: val.exams,
        total: val.exams
      };
    }).sort((a, b) => b.total - a.total);
  };

  const handleReassignTeacher = async () => {
    if (!selectedItemToReassign) return;
    const itemId = selectedItemToReassign.id;
    const matchedTeacher = teachers.find(t => t.id === targetTeacherId);
    const teacherName = matchedTeacher ? matchedTeacher.full_name : "Bilinmeyen Eğitmen";

    try {
      setExams(prev => prev.map(ex => ex.id === itemId ? { ...ex, created_by: targetTeacherId } : ex));
      
      if (!itemId.startsWith("ex-")) {
        const { error } = await supabase
          .from('exams')
          .update({ created_by: targetTeacherId })
          .eq('id', itemId);
        if (error) throw error;
      } else {
        const localEx = localStorage.getItem("dyn_exams");
        if (localEx) {
          const list = JSON.parse(localEx);
          const updated = list.map((e: any) => e.id === itemId ? { ...e, created_by: targetTeacherId } : e);
          localStorage.setItem("dyn_exams", JSON.stringify(updated));
        }
      }
      setSuccessMsg(`Sınav başarıyla "${teacherName}" isimli eğitmene atandı.`);
      setShowReassignModal(false);
      setSelectedItemToReassign(null);
      setTimeout(() => setSuccessMsg(""), 3500);
    } catch (err: any) {
      console.error("Reassign error:", err);
      alert("Atama işlemi sırasında veritabanı hatası oluştu: " + err.message);
    }
  };

  const handleAddQuestionToForm = () => {
    setFormQuestions(prev => [
      {
        id: "q-initial",
        type: "multiple-choice",
        subject: newCategory || "Genel Konu",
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedCourseId || !selectedSectionId) return;

    const matchedCourse = courses.find(c => c.id === selectedCourseId);
    const matchedSection = matchedCourse?.sections?.find((s: any) => s.id === selectedSectionId);
    
    const { data: { user } } = await supabase.auth.getUser();

    const newEx = {
      id: "ex-" + Math.random().toString(36).substr(2, 9),
      title: newTitle,
      type: newType,
      duration: Number(newDuration),
      category: newCategory,
      is_published: false,
      course_id: selectedCourseId,
      section_id: selectedSectionId,
      grade: matchedCourse ? matchedCourse.grade : "12. Sınıf",
      required_plan_id: matchedCourse ? matchedCourse.subscription_plan_id : "plan-tyt",
      solves_count: 0,
      avg_score: "-",
      questions: formQuestions,
      created_by: user ? user.id : undefined
    };

    try {
      const { data, error } = await supabase
        .from('exams')
        .insert({
          title: newTitle,
          exam_type: newType,
          duration_minutes: Number(newDuration),
          category: newCategory,
          is_published: false,
          course_id: selectedCourseId,
          section_id: selectedSectionId,
          grade: newEx.grade,
          required_plan_id: newEx.required_plan_id,
          questions: formQuestions,
          created_by: user ? user.id : null
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        newEx.id = data.id;
      }
    } catch (err) {
      console.warn("DB insert error, saving to local:", err);
      const localEx = localStorage.getItem("dyn_exams");
      const list = localEx ? JSON.parse(localEx) : [];
      list.unshift(newEx);
      localStorage.setItem("dyn_exams", JSON.stringify(list));
    }

    setExams(prev => [newEx, ...prev]);
    setShowCreateModal(false);
    setNewTitle("");
    setFormQuestions([
      {
        id: "q-initial",
        subject: "Matematik",
        content: "f(x) = 3x - 5 fonksiyonunun tersi nedir?",
        options: ["(x + 5)/3", "(x - 3)/5", "3x + 5", "x/3 + 5"],
        correctAnswer: "(x + 5)/3",
        solution: "y = 3x - 5 ise y + 5 = 3x ve x = (y + 5)/3 olur. Değişkenleri değiştirirsek tersi (x + 5)/3'tür."
      }
    ]);
    setSuccessMsg(`"${newTitle}" sınavı başarıyla eklendi.`);
    
    if (!expandedCourseIds.includes(selectedCourseId)) {
      setExpandedCourseIds(prev => [...prev, selectedCourseId]);
    }

    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, is_published: !current } : e));
    
    if (!id.startsWith("ex-")) {
      try {
        await supabase
          .from('exams')
          .update({ is_published: !current })
          .eq('id', id);
      } catch (err) {
        console.error(err);
      }
    } else {
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const updated = list.map((e: any) => e.id === id ? { ...e, is_published: !current } : e);
        localStorage.setItem("dyn_exams", JSON.stringify(updated));
      }
    }

    setSuccessMsg(!current ? "Sınav yayına alındı." : "Sınav taslağa çekildi.");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu sınavı silmek istediğinize emin misiniz? (Bu işlem geri alınamaz)")) return;
    setExams(prev => prev.filter(e => e.id !== id));

    if (!id.startsWith("ex-")) {
      try {
        await supabase
          .from('exams')
          .delete()
          .eq('id', id);
      } catch (err) {
        console.error(err);
      }
    } else {
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const filtered = list.filter((e: any) => e.id !== id);
        localStorage.setItem("dyn_exams", JSON.stringify(filtered));
      }
    }

    setSuccessMsg("Sınav silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleOpenAddModalForSection = (courseId: string, sectionId: string) => {
    setSelectedCourseId(courseId);
    setSelectedSectionId(sectionId);
    const course = courses.find(c => c.id === courseId);
    const section = course?.sections?.find((s: any) => s.id === sectionId);
    if (section) {
      setNewTitle(section.title);
    } else {
      setNewTitle("");
    }
    setShowCreateModal(true);
  };

  // Drag & Drop Handlers
  const handlePlanDragStart = (e: React.DragEvent, id: string) => {
    e.stopPropagation();
    setDraggingPlanId(id);
  };

  const handlePlanDragEnd = () => {
    setDraggingPlanId(null);
    setDraggedOverPlanIdForPlanSort(null);
  };

  const handlePlanDrop = async (e: React.DragEvent, targetPlanId: string) => {
    e.preventDefault();
    if (!draggingPlanId || draggingPlanId === targetPlanId) return;

    const sourcePlanIdx = plans.findIndex(p => p.id === draggingPlanId);
    const targetPlanIdx = plans.findIndex(p => p.id === targetPlanId);

    if (sourcePlanIdx === -1 || targetPlanIdx === -1) return;

    const updatedPlans = [...plans];
    const [movedPlan] = updatedPlans.splice(sourcePlanIdx, 1);
    updatedPlans.splice(targetPlanIdx, 0, movedPlan);

    const mappedPlans = updatedPlans.map((p, i) => ({
      ...p,
      sort_order: i + 1
    }));

    setPlans(mappedPlans);

    try {
      await Promise.all(
        mappedPlans.map(async (p) => {
          await supabase
            .from('subscription_plans')
            .update({ sort_order: p.sort_order })
            .eq('id', p.id);
        })
      );
    } catch (err) {
      console.error("Failed to update plan sort order:", err);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.stopPropagation();
    setDraggingCourseId(id);
  };

  const handleDragEnd = () => {
    setDraggingCourseId(null);
    setDraggedOverPlanId(null);
    setDraggedOverCourseId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent, id: string) => {
    e.preventDefault();
    if (draggingCourseId) {
      setDraggedOverPlanId(id);
    }
  };

  const handleDragLeave = () => {
    setDraggedOverPlanId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetPlanId: string, targetCourseId?: string) => {
    e.preventDefault();
    if (!draggingCourseId) return;

    const courseId = draggingCourseId;
    const dbPlanId = targetPlanId === "free" ? null : targetPlanId;

    const sourceIdx = courses.findIndex(c => c.id === courseId);
    if (sourceIdx === -1) return;

    const updatedCourses = [...courses];
    const [movedCourse] = updatedCourses.splice(sourceIdx, 1);
    movedCourse.subscription_plan_id = dbPlanId;

    let insertIdx = updatedCourses.length;
    if (targetCourseId) {
      insertIdx = updatedCourses.findIndex(c => c.id === targetCourseId);
      if (insertIdx === -1) insertIdx = updatedCourses.length;
    }

    updatedCourses.splice(insertIdx, 0, movedCourse);

    const reassignedCourses = updatedCourses.map((c, i) => ({
      ...c,
      sort_order: i + 1
    }));

    setCourses(reassignedCourses);

    try {
      const { error } = await supabase
        .from('courses')
        .update({ 
          subscription_plan_id: dbPlanId,
          sort_order: movedCourse.sort_order 
        })
        .eq('id', courseId);
      if (error) throw error;

      await Promise.all(
        reassignedCourses.map(async (c) => {
          await supabase
            .from('courses')
            .update({ sort_order: c.sort_order })
            .eq('id', c.id);
        })
      );
    } catch (err) {
      console.error("Failed to save course move/reorder:", err);
    }
  };

  const handleSectionDragStart = (e: React.DragEvent, courseId: string, sectionId: string) => {
    e.stopPropagation();
    setDraggingSectionInfo({ courseId, sectionId });
  };

  const handleSectionDragEnd = () => {
    setDraggingSectionInfo(null);
    setDraggedOverSectionId(null);
  };

  const handleSectionDragEnter = (e: React.DragEvent, courseId: string, sectionId: string) => {
    e.preventDefault();
    if (draggingSectionInfo && draggingSectionInfo.courseId === courseId) {
      setDraggedOverSectionId(sectionId);
    }
  };

  const handleSectionDragLeave = () => {
    setDraggedOverSectionId(null);
  };

  const handleSectionDrop = async (courseId: string, targetSectionId: string) => {
    if (!draggingSectionInfo || draggingSectionInfo.courseId !== courseId) return;

    const sourceSectionId = draggingSectionInfo.sectionId;
    if (sourceSectionId === targetSectionId) return;

    const course = courses.find(c => c.id === courseId);
    if (!course || !course.sections) return;

    const sections = [...course.sections];
    const sourceIdx = sections.findIndex(s => s.id === sourceSectionId);
    const targetIdx = sections.findIndex(s => s.id === targetSectionId);

    if (sourceIdx === -1 || targetIdx === -1) return;

    const [movedSection] = sections.splice(sourceIdx, 1);
    sections.splice(targetIdx, 0, movedSection);

    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, sections } : c));

    try {
      const { error } = await supabase
        .from('courses')
        .update({ sections })
        .eq('id', courseId);
      if (error) throw error;
    } catch (err) {
      console.error("Failed to save section reorder:", err);
    }
  };

  const handleExamDragStart = (e: React.DragEvent, examId: string) => {
    e.stopPropagation();
    setDraggingExamId(examId);
  };

  const handleExamDragEnd = () => {
    setDraggingExamId(null);
    setDraggedOverExamId(null);
    setDraggedOverSectionId(null);
  };

  const handleExamDrop = async (e: React.DragEvent, targetCourseId: string, targetSectionId: string, targetExamId?: string) => {
    e.preventDefault();
    if (!draggingExamId) return;

    const examId = draggingExamId;
    const currentExam = exams.find(ex => ex.id === examId);
    if (!currentExam) return;

    const updatedExams = exams.map(ex => {
      if (ex.id === examId) {
        return { ...ex, course_id: targetCourseId, section_id: targetSectionId };
      }
      return ex;
    });

    const targetSectionExams = updatedExams.filter(ex => ex.course_id === targetCourseId && ex.section_id === targetSectionId && ex.id !== examId);
    const movedExam = { ...currentExam, course_id: targetCourseId, section_id: targetSectionId };

    let insertIdx = targetSectionExams.length;
    if (targetExamId) {
      insertIdx = targetSectionExams.findIndex(ex => ex.id === targetExamId);
      if (insertIdx === -1) insertIdx = targetSectionExams.length;
    }

    targetSectionExams.splice(insertIdx, 0, movedExam);

    const sortedTargetExams = targetSectionExams.map((ex, i) => ({
      ...ex,
      sort_order: i + 1
    }));

    const finalExamsList = updatedExams.map(ex => {
      if (ex.course_id === targetCourseId && ex.section_id === targetSectionId) {
        const sortedMatch = sortedTargetExams.find(se => se.id === ex.id);
        return sortedMatch || ex;
      }
      return ex;
    });

    setExams(finalExamsList);

    if (!examId.startsWith("ex-")) {
      try {
        const { error } = await supabase
          .from('exams')
          .update({ 
            course_id: targetCourseId,
            section_id: targetSectionId,
            sort_order: movedExam.sort_order 
          })
          .eq('id', examId);
        if (error) throw error;

        await Promise.all(
          sortedTargetExams.map(async (ex) => {
            await supabase
              .from('exams')
              .update({ sort_order: ex.sort_order })
              .eq('id', ex.id);
          })
        );
      } catch (err) {
        console.error("Failed to save exam drag/reorder:", err);
      }
    } else {
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const updatedList = list.map((ex: any) => {
          if (ex.id === examId) {
            return { ...ex, course_id: targetCourseId, section_id: targetSectionId, sort_order: movedExam.sort_order };
          }
          const sortedMatch = sortedTargetExams.find(se => se.id === ex.id);
          if (sortedMatch) {
            return { ...ex, sort_order: sortedMatch.sort_order };
          }
          return ex;
        });
        localStorage.setItem("dyn_exams", JSON.stringify(updatedList));
      }
    }

    setSuccessMsg("Sınav konumu başarıyla güncellendi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const getUpcomingCountForGrade = (gradeDbValue: string) => {
    if (gradeDbValue === "all") {
      return exams.length;
    }
    return exams.filter(l => {
      const targetClassLower = (l.grade || "").toLowerCase();
      const dbValLower = gradeDbValue.toLowerCase();
      return targetClassLower.includes(dbValLower);
    }).length;
  };

  const filteredExams = exams.filter(l => {
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          l.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (selectedGradeFilter === "all") return true;

    const gradeObj = GRADES.find(g => g.id === selectedGradeFilter);
    if (!gradeObj) return true;

    const dbValLower = gradeObj.dbValue.toLowerCase();
    const targetClassLower = (l.grade || "").toLowerCase();
    
    return targetClassLower.includes(dbValLower);
  });

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#040806] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-6 pb-32">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-emerald-950 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.35)]">
              <FileText className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Yönetici Sınav Takip Havuzu</span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider mt-0.5 font-sans">Sınav Havuzu</h1>
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Toplam Sınav Havuzu</span>
            <span className="text-2xl font-black text-white">{exams.length} Deneme</span>
          </div>
          <div className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Yayındaki Sınavlar</span>
            <span className="text-2xl font-black text-emerald-400">{exams.filter(e => e.is_published).length} Aktif</span>
          </div>
          <div className="bg-slate-900/60 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Katkı Sağlayan Eğitmen</span>
            <span className="text-2xl font-black text-emerald-400">{teachers.length} Öğretmen</span>
          </div>
        </div>

        {/* Contribution Stats */}
        <div className="bg-slate-900/40 border border-white/5 p-6 rounded-3xl flex flex-col gap-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" /> Eğitmen Katkı İstatistikleri (Sınav Havuzu)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {getTeacherStats().map((tStat) => (
              <div key={tStat.id} className="bg-slate-950/60 border border-white/5 p-4 rounded-2xl flex flex-col justify-between">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">{tStat.name}</span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold">
                    {tStat.exams} Sınav
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade categories cards grid slider */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-emerald-400" /> Sınıf Seviyesine Göre Süzgeç
            </h2>
            {selectedGradeFilter !== "all" && (
              <button 
                onClick={() => setSelectedGradeFilter("all")} 
                className="text-xs font-bold text-emerald-400 hover:underline cursor-pointer"
              >
                Filtreyi Sıfırla
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {GRADES.map((grade) => {
              const isSelected = selectedGradeFilter === grade.id;
              const count = getUpcomingCountForGrade(grade.dbValue);
              
              return (
                <button
                  key={grade.id}
                  onClick={() => setSelectedGradeFilter(grade.id)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:scale-[1.03] cursor-pointer ${
                    isSelected 
                      ? "bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.15)]" 
                      : "bg-slate-900/30 border-white/5 hover:border-slate-800 hover:bg-slate-900/50"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 to-teal-500" />
                  )}

                  <div className="flex justify-between items-center gap-2">
                    <span className="text-xl shrink-0 group-hover:animate-bounce">{grade.icon}</span>
                    {count > 0 && (
                      <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                        isSelected ? "bg-emerald-500 text-slate-950" : "bg-slate-850 text-emerald-450"
                      }`}>
                        {count}
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <h4 className="text-xs font-black text-white truncate">{grade.name}</h4>
                    <p className="text-[9px] text-slate-500 mt-0.5 font-bold uppercase tracking-wider">
                      {count > 0 ? `${count} Aktif Sınav` : 'Sınav Yok'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search */}
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Müfredat Sınav Listesi</h2>
          <div className="relative">
            <input 
              type="text"
              placeholder="Sınav veya branş ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900/50 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 w-48"
            />
          </div>
        </div>

        {/* Sınav Listesi Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
            <span className="font-semibold text-sm">Veriler yükleniyor...</span>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            {[...plans, { id: "free", name: "Serbest / Ücretsiz Dersler" }].map((plan) => {
              const planCourses = filteredCourses.filter(c => 
                plan.id === "free" 
                  ? (!c.subscription_plan_id || c.subscription_plan_id === "free")
                  : c.subscription_plan_id === plan.id
              );

              if (planCourses.length === 0) return null;

              return (
                <div 
                  key={plan.id}
                  onDragOver={(e) => { if (draggingPlanId) e.preventDefault(); else handleDragOver(e); }}
                  onDragEnter={(e) => { if (draggingPlanId && draggingPlanId !== plan.id) setDraggedOverPlanIdForPlanSort(plan.id); else handleDragEnter(e, plan.id); }}
                  onDragLeave={() => { if (draggingPlanId) setDraggedOverPlanIdForPlanSort(null); else handleDragLeave(); }}
                  onDrop={(e) => { if (draggingPlanId) handlePlanDrop(e, plan.id); else handleDrop(e, plan.id); }}
                  className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 flex flex-col gap-6"
                >
                  {/* Plan Header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center border bg-emerald-500/10 border-emerald-500/20 text-emerald-400">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-white tracking-wide uppercase">{plan.name}</h2>
                      </div>
                    </div>
                  </div>

                  {/* Plan Courses Grid */}
                  <div className="flex flex-col gap-4">
                    {planCourses.map((course) => {
                      const courseExams = filteredExams.filter(e => e.course_id === course.id);
                      const isExpanded = expandedCourseIds.includes(course.id);

                      return (
                        <div 
                          key={course.id}
                          className="bg-slate-950/40 border border-white/5 rounded-2xl overflow-hidden flex flex-col"
                        >
                          {/* Course Accordion Header Card */}
                          <div className="p-4 flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-white/5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                                <BookOpen className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wide">{course.title}</h3>
                                <p className="text-slate-550 text-xs mt-0.5">Atanmış Eğitmen: <strong className="text-slate-400">{course.teacher_name}</strong></p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 ml-14 md:ml-0">
                              <span className="text-[10px] font-black text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-850 font-mono">
                                {courseExams.length} SINAV
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleCourseExpand(course.id)}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-white font-bold rounded-lg text-[10px] border border-white/5 flex items-center gap-1 cursor-pointer"
                              >
                                Sınavlar {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                              </button>
                            </div>
                          </div>

                          {/* Accordion Content */}
                          {isExpanded && (
                            <div className="p-4 bg-slate-950 border-t border-white/5 flex flex-col gap-4">
                              {(!course.sections || course.sections.length === 0) ? (
                                <div className="text-center py-6 text-xs text-slate-500 italic">Müfredat bölümleri tanımlanmamış.</div>
                              ) : (
                                course.sections.map((section: any, sIdx: number) => {
                                  const sectionExams = courseExams.filter(e => e.section_id === section.id);

                                  return (
                                    <div key={section.id} className="flex flex-col gap-2 pl-4 border-l relative mt-1 border-cyan-500/20">
                                      <div className="absolute top-2 left-0 w-1.5 h-1.5 rounded-full bg-cyan-500 -translate-x-[3px]" />
                                      
                                      <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/40">
                                        <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                                          📂 Bölüm {sIdx + 1}: {section.title}
                                        </span>
                                        <button
                                          onClick={() => handleOpenAddModalForSection(course.id, section.id)}
                                          className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg px-2.5 py-1 text-[9px] font-bold flex items-center gap-1 transition-all active:scale-[0.97] cursor-pointer"
                                        >
                                          <Plus className="w-3 h-3" /> Sınav Ekle
                                        </button>
                                      </div>

                                      {/* Section Exams List */}
                                      {sectionExams.length === 0 ? (
                                        <div className="text-[10px] text-slate-650 italic pl-4">Sınav yok.</div>
                                      ) : (
                                        <div className="flex flex-col gap-2 pl-4">
                                          {sectionExams.map((exam) => (
                                            <div key={exam.id} className="flex flex-col gap-1 pl-4 border-l relative border-amber-500/20">
                                              <div className="absolute top-2 left-0 w-1 h-1 rounded-full bg-amber-500 -translate-x-[2px]" />
                                              <div className="bg-slate-950 p-2 rounded border border-slate-900 text-[11px] flex justify-between items-center hover:border-slate-850 hover:bg-slate-900/25 transition-all animate-in fade-in duration-200">
                                                <span className="font-bold text-slate-200">📝 {exam.title}</span>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                  <span className="text-[8px] font-mono font-bold text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">⏱️ {exam.duration} dk</span>
                                                  <span className="text-[8px] font-mono font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">⚡ {exam.type}</span>
                                                  <span className="text-[8px] font-mono font-bold text-slate-400 bg-slate-850 px-2 py-0.5 rounded border border-slate-800">🏷️ {exam.category}</span>
                                                  <span className="text-[8px] font-mono font-bold text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">👤 Eğitmen: {getTeacherName(exam.created_by)}</span>

                                                  <div className="flex gap-0.5 bg-slate-900 p-0.5 rounded border border-slate-800 ml-1">
                                                    <button 
                                                      type="button"
                                                      onClick={() => handleTogglePublish(exam.id, exam.is_published)}
                                                      className={`p-1 border-none rounded hover:text-white transition-all cursor-pointer ${
                                                        exam.is_published ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-450 hover:bg-slate-800'
                                                      }`}
                                                      title={exam.is_published ? "Taslağa Çek" : "Yayına Al"}
                                                    >
                                                      {exam.is_published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                                    </button>

                                                    <button 
                                                      type="button"
                                                      onClick={() => {
                                                        setSelectedItemToReassign({ id: exam.id, title: exam.title, type: "exam", created_by: exam.created_by });
                                                        setTargetTeacherId(exam.created_by || "");
                                                        setShowReassignModal(true);
                                                      }}
                                                      className="p-1 border-none rounded text-amber-400 hover:text-white hover:bg-amber-500/10 transition-colors cursor-pointer"
                                                      title="Eğitmen Değiştir / Ata"
                                                    >
                                                      <User className="w-3 h-3" />
                                                    </button>

                                                    <button 
                                                      type="button"
                                                      onClick={() => setViewLogsLesson({ ...exam, stats: { attended: exam.solves_count || 12, absent: 5, excused: 1, rate: 82 } })}
                                                      className="p-1 border-none rounded text-slate-450 hover:text-white hover:bg-slate-850 transition-colors cursor-pointer"
                                                      title="Detaylı Çözüm Raporu"
                                                    >
                                                      <Users className="w-3 h-3" />
                                                    </button>

                                                    <button 
                                                      type="button"
                                                      onClick={() => handleDelete(exam.id)}
                                                      className="p-1 border-none bg-transparent text-red-400 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                                                      title="Sınavı Sil"
                                                    >
                                                      <Trash2 className="w-3 h-3" />
                                                    </button>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          ))}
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
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL: REASSIGN TEACHER */}
        {showReassignModal && selectedItemToReassign && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full rounded-3xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200 shadow-2xl">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white uppercase flex items-center gap-2">
                  <User className="w-5 h-5 text-emerald-400" /> Eğitmen Ata / Değiştir
                </h3>
                <button 
                  onClick={() => { setShowReassignModal(false); setSelectedItemToReassign(null); }} 
                  className="text-slate-500 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-white/5">
                <div className="font-bold text-white uppercase tracking-wider mb-1">Seçilen Sınav:</div>
                <div className="text-emerald-400 font-black text-sm truncate uppercase">{selectedItemToReassign.title}</div>
                <div className="text-slate-500 mt-2">Şu anki Eğitmen: <strong className="text-slate-350">{getTeacherName(selectedItemToReassign.created_by)}</strong></div>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-bold text-slate-400">Yeni Atanacak Eğitmen (Öğretmen)</label>
                <select 
                  value={targetTeacherId}
                  onChange={(e) => setTargetTeacherId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
                >
                  <option value="">Atamayı Kaldır (Sistem Sınavı Yap)</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 mt-4 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowReassignModal(false); setSelectedItemToReassign(null); }}
                  className="flex-1 bg-slate-950 hover:bg-slate-850 text-slate-400 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="button"
                  onClick={handleReassignTeacher}
                  className="flex-1 bg-emerald-650 hover:bg-emerald-500 text-slate-950 py-3 rounded-xl text-xs font-black uppercase transition-all cursor-pointer shadow-lg shadow-emerald-600/10"
                >
                  Atamayı Onayla
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CREATE MODAL */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
            <form onSubmit={handleCreate} className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Kapsamlı Sınav & Soru Hazırlama Paneli</h3>
                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dinamik soruları ekleyin, doğru cevapları seçin ve açıklamalı çözümleri hazırlayın.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    type="button" 
                    className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                    onClick={() => setShowCreateModal(false)}
                  >
                    İptal Et
                  </button>
                  <button 
                    type="submit" 
                    className="bg-emerald-650 hover:bg-emerald-500 text-slate-950 font-black uppercase tracking-wider text-xs px-4 py-2 rounded-xl shadow-lg shadow-emerald-600/15 cursor-pointer"
                  >
                    Sınavı Kaydet ve Bölüme Ata
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
                <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

                  {/* Sınav Genel Ayarları */}
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Hedef Kurs</label>
                        <select 
                          value={selectedCourseId}
                          onChange={(e) => {
                            const cId = e.target.value;
                            setSelectedCourseId(cId);
                            const course = courses.find(c => c.id === cId);
                            if (course && course.sections && course.sections.length > 0) {
                              setSelectedSectionId(course.sections[0].id);
                              setNewTitle(course.sections[0].title);
                            }
                          }}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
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
                          value={selectedSectionId}
                          onChange={(e) => {
                            const sId = e.target.value;
                            setSelectedSectionId(sId);
                            const sec = selectedCourse?.sections?.find((s: any) => s.id === sId);
                            if (sec) {
                              setNewTitle(sec.title);
                            }
                          }}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold cursor-pointer"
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
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Örn: AYT Fizik Vektörler Genel Denemesi"
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-semibold"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Branş / Kategori</label>
                        <input 
                          type="text" 
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          placeholder="Örn: Fizik"
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-semibold"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                        <input 
                          type="number" 
                          value={newDuration}
                          onChange={(e) => setNewDuration(e.target.value)}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Soru Havuzu Bölümü */}
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3 mt-4">
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">Soru Havuzu ({formQuestions.length} Soru)</h4>
                    <button 
                      type="button"
                      onClick={handleAddQuestionToForm}
                      className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Yeni Soru Ekle
                    </button>
                  </div>

                  {/* Soru Listesi */}
                  <div className="flex flex-col gap-6 pb-20">
                    {formQuestions.map((q, idx) => (
                      <div key={q.id} className="bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-2xl p-6 flex flex-col gap-5 relative animate-in slide-in-from-bottom-2 duration-200">
                        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                          <span className="text-xs font-black text-white uppercase tracking-wider font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">Soru #{formQuestions.length - idx}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveQuestionFromForm(q.id)}
                            className="text-red-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-col">
                          <textarea
                            value={q.content}
                            onChange={(e) => handleUpdateQuestionInForm(q.id, "content", e.target.value)}
                            placeholder="Soru metnini buraya yazın..."
                            rows={3}
                            className="bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-405 focus:outline-none focus:border-emerald-500 w-full resize-y font-semibold"
                            required
                          />
                        </div>

                        {/* Çoktan Seçmeli Şıkları */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex flex-col gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-700">
                              <label className="text-[9px] font-bold text-slate-200 uppercase tracking-wider">Seçenek {String.fromCharCode(65 + oIdx)}</label>
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => handleUpdateQuestionOptionInForm(q.id, oIdx, e.target.value)}
                                placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)} metni...`}
                                className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 w-full font-semibold"
                                required
                              />
                            </div>
                          ))}
                        </div>

                        {/* Doğru Cevap ve Çözüm Açıklaması */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start font-sans">
                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Doğru Cevap</label>
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-emerald-500 w-full font-semibold cursor-pointer"
                              required
                            >
                              {q.options.map((opt, oIdx) => (
                                <option key={oIdx} value={opt}>
                                  Şık {String.fromCharCode(65 + oIdx)}: {opt.substring(0, 20)}...
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex flex-col gap-1 md:col-span-2">
                            <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Çözüm Açıklaması</label>
                            <input
                              type="text"
                              value={q.solution || ""}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "solution", e.target.value)}
                              placeholder="Detaylı çözüm adımları..."
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-emerald-500 w-full font-semibold"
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

        {/* DRAWERS: SOLVES ATTENDANCE VIEW */}
        {viewLogsLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full h-full rounded-l-3xl p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-300 shadow-2xl">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">Sınav Çözüm Raporu</h3>
                  <span className="text-xs text-emerald-400 block mt-0.5 font-semibold truncate max-w-[280px]" title={viewLogsLesson.title}>{viewLogsLesson.title}</span>
                </div>
                <button 
                  onClick={() => setViewLogsLesson(null)} 
                  className="p-1 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {viewLogsLesson.stats && (
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3.5 rounded-xl border border-white/5 text-center text-xs">
                  <div className="flex flex-col">
                    <span className="text-slate-500 font-bold text-[9px] uppercase">TOPLAM ÇÖZÜM</span>
                    <span className="text-emerald-400 font-black text-sm">{viewLogsLesson.stats.attended} Öğrenci</span>
                  </div>
                  <div className="flex flex-col border-l border-white/5">
                    <span className="text-slate-500 font-bold text-[9px] uppercase">BAŞARI ORTALAMASI</span>
                    <span className="text-cyan-400 font-black text-sm">% {viewLogsLesson.stats.rate} (Net)</span>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto flex flex-col gap-3 font-mono text-xs pr-1">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-2 mb-1">Çözen Öğrenciler ({viewLogsLesson.stats?.attended})</div>
                
                {[
                  { name: "Alperen Demir", score: "78.4 Puan", date: "2026-05-24 19:35", time: "12 dk", xp: "+120 XP" },
                  { name: "Derin Yılmaz", score: "92.0 Puan", date: "2026-05-24 18:10", time: "10 dk", xp: "+150 XP" },
                  { name: "Aras Kaya", score: "64.5 Puan", date: "2026-05-23 20:45", time: "14 dk", xp: "+90 XP" },
                  { name: "Yusuf Demir", score: "88.0 Puan", date: "2026-05-23 15:30", time: "11 dk", xp: "+130 XP" },
                  { name: "Zeynep Kaya", score: "72.2 Puan", date: "2026-05-22 17:15", time: "13 dk", xp: "+110 XP" }
                ].slice(0, Math.min(viewLogsLesson.stats?.attended || 5, 5)).map((log: any, i: number) => (
                  <div key={i} className="bg-slate-950 p-3 rounded-xl border border-white/5 flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-white text-xs">{log.name}</span>
                      <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md font-bold uppercase border border-emerald-500/20">{log.score}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => alert("Çözüm istatistikleri indirildi.")}
                className="bg-emerald-650 hover:bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl text-xs flex justify-center items-center gap-1.5 transition-colors shadow-lg shadow-emerald-600/10 mt-auto cursor-pointer"
              >
                <Download className="w-4 h-4" /> Çözüm Raporu İndir (CSV)
              </button>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
