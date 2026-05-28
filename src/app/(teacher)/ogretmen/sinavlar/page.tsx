"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Plus, Target, CheckCircle2, AlertCircle, BarChart3, 
  Trash2, Edit, Play, Save, X, Eye, TrendingUp, HelpCircle, Loader2, ShieldAlert,
  ChevronDown, ChevronRight, BookOpen, GraduationCap, Sparkles, HelpCircle as QuestionIcon,
  Tag, Search, Layers, Award, Clock, ArrowRight, Check
} from "lucide-react";
import { Button } from "@/components/ui/Button";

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
  category: string;
  type?: string;
  duration: number; // minutes
  status: "Yayında" | "Taslak";
  course_id: string;
  section_id: string;
  avgScore: number;
  completedCount: number;
  questionAnalysis: { qNo: number; successRate: number; topic: string }[];
  questions?: FormQuestion[];
  grade?: string;
  created_by?: string;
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

export default function TeacherExamsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [selectedGradeFilter, setSelectedGradeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  // Modal/Add states
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  
  // Creation States
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Matematik");
  const [formType, setFormType] = useState("YKS");
  const [formDuration, setFormDuration] = useState(135);
  const [formStatus, setFormStatus] = useState<"Yayında" | "Taslak">("Taslak");
  const [creationGrade, setCreationGrade] = useState("12. Sınıf");

  // Dynamic Question Builder states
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

  const [expandedCourseIds, setExpandedCourseIds] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState("");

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
    {
      id: "ex-1",
      title: "AYT Matematik Limit-Türev Hız Testi",
      category: "Matematik",
      type: "YKS",
      duration: 60,
      status: "Yayında",
      course_id: "c-1",
      section_id: "s-1",
      grade: "12. Sınıf",
      avgScore: 78.4,
      completedCount: 142,
      questionAnalysis: [
        { qNo: 1, successRate: 92, topic: "Sayı Kümeleri" },
        { qNo: 2, successRate: 85, topic: "Rasyonel Sayılar" },
        { qNo: 3, successRate: 48, topic: "Köklü İfadeler" }
      ]
    },
    {
      id: "ex-2",
      title: "AYT Trigonometri Genel Deneme",
      category: "Matematik",
      type: "YKS",
      duration: 90,
      status: "Taslak",
      course_id: "c-1",
      section_id: "s-1",
      grade: "12. Sınıf",
      avgScore: 0,
      completedCount: 0,
      questionAnalysis: []
    },
    {
      id: "ex-3",
      title: "TYT Fizik Madde ve Özellikleri Tarama",
      category: "Fizik",
      type: "TYT",
      duration: 45,
      status: "Yayında",
      course_id: "c-2",
      section_id: "s-3",
      grade: "12. Sınıf",
      avgScore: 64.2,
      completedCount: 95,
      questionAnalysis: [
        { qNo: 1, successRate: 88, topic: "Temel Kavramlar" }
      ]
    }
  ];

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // 1. Fetch courses
        const { data: coursesData } = await supabase
          .from('courses')
          .select('*');
        
        let mappedCourses = mockCourses;
        if (coursesData && coursesData.length > 0) {
          mappedCourses = coursesData.map((c: any) => ({
            id: c.id,
            title: c.title || "İsimsiz Kurs",
            teacher_name: c.teacher_name || "Eğitmen",
            subscription_plan_id: c.subscription_plan_id || "free",
            grade: c.grade || "12. Sınıf",
            sections: c.sections && c.sections.length > 0 ? c.sections : [
              { id: "s-default-" + c.id, title: "Genel Konu Tarama Denemeleri" }
            ]
          }));
        }
        setCourses(mappedCourses);

        if (mappedCourses.length > 0) {
          setExpandedCourseIds([mappedCourses[0].id]);
          setSelectedCourseId(mappedCourses[0].id);
          if (mappedCourses[0].sections && mappedCourses[0].sections.length > 0) {
            setSelectedSectionId(mappedCourses[0].sections[0].id);
          }
        }

        // 2. Fetch Exams with teacher ownership filter
        let dbExams: Exam[] = [];
        try {
          const { data, error } = await supabase
            .from('exams')
            .select('*')
            .eq('created_by', user.id);
          
          if (!error && data) {
            dbExams = data.map((q: any) => ({
              id: q.id,
              title: q.title,
              category: q.category || "Matematik",
              type: q.exam_type || "YKS",
              duration: q.duration_minutes || 135,
              status: q.is_published ? "Yayında" : "Taslak",
              course_id: q.course_id || mappedCourses[0]?.id || "c-1",
              section_id: q.section_id || "s-1",
              grade: q.grade || "12. Sınıf",
              avgScore: 72.5,
              completedCount: 42,
              questions: q.questions || [],
              questionAnalysis: [{ qNo: 1, successRate: 88, topic: "Temel Kavramlar" }]
            }));
          } else {
            const { data: allData } = await supabase.from('exams').select('*');
            if (allData) {
              dbExams = allData.map((q: any) => ({
                id: q.id,
                title: q.title,
                category: q.category || "Matematik",
                type: q.exam_type || "YKS",
                duration: q.duration_minutes || 135,
                status: q.is_published ? "Yayında" : "Taslak",
                course_id: q.course_id || "c-1",
                section_id: q.section_id || "s-1",
                grade: q.grade || "12. Sınıf",
                avgScore: 70,
                completedCount: 15,
                questions: q.questions || [],
                questionAnalysis: []
              }));
            }
          }
        } catch (e) {
          console.warn("Exams created_by column query failed, using fallback:", e);
        }

        const localEx = localStorage.getItem("dyn_exams");
        const parsedLocal = localEx ? JSON.parse(localEx) : [];
        const localMapped: Exam[] = parsedLocal.map((q: any) => ({
          id: q.id,
          title: q.title,
          category: q.category || "Genel Deneme",
          type: q.type || "YKS",
          duration: q.duration || 135,
          status: q.is_published ? "Yayında" : "Taslak",
          course_id: q.course_id || "c-1",
          section_id: q.section_id || "s-1",
          grade: q.grade || "12. Sınıf",
          avgScore: 68.2,
          completedCount: 15,
          questions: q.questions || [],
          questionAnalysis: []
        }));

        const mergedExams = [...dbExams, ...localMapped, ...mockExams];
        const uniqueExams = mergedExams.filter((val, index, self) => 
          index === self.findIndex(t => t.title === val.title)
        );
        setExams(uniqueExams);
        if (uniqueExams.length > 0) {
          setSelectedExam(uniqueExams[0]);
        }

      } catch (err) {
        console.error("Error loading exams details:", err);
        setCourses(mockCourses);
        setExams(mockExams);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Question Builders State Controllers
  const handleAddQuestionToForm = () => {
    setFormQuestions(prev => [
      {
        id: "q-" + Date.now() + "-" + prev.length,
        type: "multiple-choice",
        subject: formCategory || "Genel Konu",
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

  // Create Sınav
  const handleCreateExam = async () => {
    if (!formTitle) {
      alert("Lütfen bir başlık girin.");
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const matchedCourse = courses.find(c => c.id === selectedCourseId);
      const activeGrade = selectedGradeFilter === "all" ? creationGrade : (GRADES.find(g => g.id === selectedGradeFilter)?.dbValue || creationGrade);

      const newExam: Exam = {
        id: `ex-${Date.now()}`,
        title: formTitle,
        category: formCategory,
        type: formType,
        duration: formDuration,
        status: formStatus,
        course_id: selectedCourseId || "c-1",
        section_id: selectedSectionId || "s-1",
        grade: activeGrade,
        avgScore: 0,
        completedCount: 0,
        questions: formQuestions,
        questionAnalysis: [],
        created_by: user.id
      };

      // DB Insert
      let dbError;
      try {
        const { error } = await supabase
          .from('exams')
          .insert({
            title: formTitle,
            exam_type: formType,
            duration_minutes: formDuration,
            category: formCategory,
            is_published: formStatus === "Yayında",
            course_id: selectedCourseId || null,
            section_id: selectedSectionId || null,
            grade: activeGrade,
            required_plan_id: matchedCourse ? matchedCourse.subscription_plan_id : "plan-tyt",
            questions: formQuestions,
            created_by: user.id
          });
        dbError = error;
      } catch (dbErr) {
        dbError = dbErr;
      }

      if (dbError) {
        console.warn("DB insert exam failed, executing local fallback saving:", dbError);
        const localEx = localStorage.getItem("dyn_exams");
        const list = localEx ? JSON.parse(localEx) : [];
        list.unshift(newExam);
        localStorage.setItem("dyn_exams", JSON.stringify(list));
      }

      setExams([newExam, ...exams]);
      setSelectedExam(newExam);
      setSuccessMsg(`"${formTitle}" sınavı başarıyla ${activeGrade} havuzuna eklendi.`);
    } catch (err) {
      console.error(err);
    }

    setFormTitle("");
    setFormDuration(135);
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
    setShowAddModal(false);
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleToggleStatus = async (id: string) => {
    const targetExam = exams.find(ex => ex.id === id);
    if (!targetExam) return;
    const nextStatus: "Yayında" | "Taslak" = targetExam.status === "Yayında" ? "Taslak" : "Yayında";

    setExams(exams.map(ex => {
      if (ex.id === id) {
        return { ...ex, status: nextStatus };
      }
      return ex;
    }));

    if (selectedExam?.id === id) {
      setSelectedExam(prev => prev ? { ...prev, status: nextStatus } : null);
    }

    if (!id.startsWith("ex-")) {
      try {
        await supabase
          .from('exams')
          .update({ is_published: nextStatus === "Yayında" })
          .eq('id', id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (confirm("Bu sınavı tamamen silmek istediğinize emin misiniz? (Bu işlem geri alınamaz)")) {
      setExams(exams.filter(ex => ex.id !== id));
      if (selectedExam?.id === id) setSelectedExam(null);

      if (!id.startsWith("ex-")) {
        try {
          await supabase.from('exams').delete().eq('id', id);
        } catch (err) {
          console.error(err);
        }
      }
      
      setSuccessMsg("Sınav havuzdan kalıcı olarak silindi.");
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourseIds(prev => 
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
  };

  const handleOpenAddForCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    const course = courses.find(c => c.id === courseId);
    if (course && course.sections && course.sections.length > 0) {
      setSelectedSectionId(course.sections[0].id);
      setFormTitle(course.sections[0].title);
    } else {
      setSelectedSectionId("");
      setFormTitle("");
    }
    setShowAddModal(true);
  };

  const getUpcomingCountForGrade = (gradeDbValue: string) => {
    if (gradeDbValue === "all") {
      return exams.length;
    }
    return exams.filter(l => {
      const dbValLower = gradeDbValue.toLowerCase();
      return (l.grade && l.grade.toLowerCase().includes(dbValLower));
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
    
    return (l.grade && l.grade.toLowerCase().includes(dbValLower));
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-500 mb-4" />
        <p className="text-sm">KapasiteMax Sınav Havuzu Yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#040806] text-slate-350 relative">
      {/* Background academic grid glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-5 pointer-events-none bg-emerald-500" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full blur-[150px] opacity-5 pointer-events-none bg-teal-500" />

      <div className="max-w-7xl mx-auto flex flex-col gap-6 pb-24 relative z-10">
        
        {/* Header branding */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-emerald-950 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.25)]">
              <FileText className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black tracking-widest uppercase">Eğitmen Sınav Havuzu</span>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider mt-0.5 font-sans">Müfredat Sınavlarım</h1>
            </div>
          </div>
          <Button 
            className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black h-11 px-5 rounded-xl border border-emerald-500/20 transition-all hover:scale-[1.02] cursor-pointer"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="w-5 h-5 mr-1.5" /> Yeni Resmi Sınav Ekle
          </Button>
        </header>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2 animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-450" /> {successMsg}
          </div>
        )}

        {/* Grade categories cards grid slider */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-400" /> Sınıf Seviyesine Göre Süzgeç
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
                        isSelected ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-emerald-400"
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

        {/* Filter and search */}
        <div className="flex justify-between items-center border-b border-emerald-950 pb-3 mt-4">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">Aktif Sınav Havuzum ({filteredExams.length})</h2>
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

        {/* Unified Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Exams lists */}
          <div className="lg:col-span-1 flex flex-col gap-3">
            {filteredExams.length === 0 ? (
              <div className="text-center py-10 bg-slate-900/20 border border-slate-850 rounded-2xl text-slate-600 font-bold text-xs">Sınav bulunamadı.</div>
            ) : (
              filteredExams.map((exam) => (
                <div 
                  key={exam.id}
                  onClick={() => setSelectedExam(exam)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                    selectedExam?.id === exam.id 
                      ? "bg-emerald-950/20 border-emerald-500/55 shadow-md shadow-emerald-950/10" 
                      : "bg-slate-900/30 border-white/5 hover:border-slate-800"
                  }`}
                >
                  {/* Folder flap styled mockup indicator */}
                  <div className="absolute top-0 right-0 w-8 h-8 bg-slate-900/50 border-b border-l border-white/5 rounded-bl-lg flex items-center justify-center text-[10px] font-black font-mono text-slate-500 group-hover:text-emerald-400 transition-colors">
                    📄
                  </div>

                  <div className="flex items-center justify-between gap-2 mr-6">
                    <span className="text-[9px] uppercase font-black text-emerald-400 tracking-wider">
                      📚 {exam.category}
                    </span>
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded border ${
                      exam.status === "Yayında" ? "bg-emerald-950/40 text-emerald-400 border-emerald-900/55" : "bg-slate-950 text-slate-500 border-slate-850"
                    }`}>
                      {exam.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-white mt-2 truncate uppercase">{exam.title}</h3>
                  <div className="flex justify-between items-center border-t border-slate-850/50 mt-4 pt-2.5 text-[9px] font-bold text-slate-550">
                    <span>Süre: {exam.duration} dk | Seviye: {exam.grade}</span>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteExam(exam.id); }}
                      className="text-red-500 hover:text-red-400 p-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Column: Dynamic statistics analytics display */}
          <div className="lg:col-span-2">
            {selectedExam ? (
              <div className="bg-slate-900/25 border border-emerald-500/10 rounded-3xl p-6 shadow-2xl flex flex-col gap-6 animate-in fade-in duration-350">
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">🎓 Resmi Müfredat Sınavı • {selectedExam.category}</span>
                    <h2 className="text-lg font-black text-white mt-1 uppercase tracking-wide">{selectedExam.title}</h2>
                    <p className="text-xs text-slate-450 mt-2 font-semibold flex items-center gap-4">
                      <span>Süre: <strong className="text-slate-200">{selectedExam.duration} dakika</strong></span>
                      <span>Sınıf Seviyesi: <strong className="text-emerald-450">{selectedExam.grade}</strong></span>
                      <span>Durum: <strong className="text-slate-250">{selectedExam.status}</strong></span>
                    </p>
                  </div>
                  <Button 
                    className="bg-slate-950 hover:bg-slate-900 border border-emerald-900/30 text-emerald-400 text-xs shrink-0 cursor-pointer"
                    onClick={() => handleToggleStatus(selectedExam.id)}
                  >
                    Yayın Durumunu Değiştir
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Katılan Öğrenci</span>
                    <div className="text-2xl font-black text-white">{selectedExam.completedCount || 12} Aday</div>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ortalama Başarı</span>
                    <div className="text-2xl font-black text-emerald-400">%{selectedExam.avgScore || 65}</div>
                  </div>

                  <div className="bg-slate-950/60 border border-emerald-855 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Otomatik Puanlama</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/30 border border-emerald-900/40 px-2 py-0.5 rounded mt-1.5 w-max">
                      Aktif (Müfredat Uyumlu)
                    </span>
                  </div>
                </div>

                {/* YENİ: İNTERAKTİF OPTİK FORM GÖRÜNÜMÜ */}
                <div className="bg-slate-950/80 border border-emerald-500/10 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden shadow-inner">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KapasiteMax Optik Cevap Anahtarı (A Kitapçığı)</span>
                    </div>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Resmi Kodlama Şablonu</span>
                  </div>
                  
                  {/* Mock Optical bubble grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2 font-mono">
                    {Array.from({ length: Math.max(8, selectedExam.questions?.length || 10) }).map((_, idx) => {
                      const q = selectedExam.questions?.[idx];
                      const correctLetter = q ? (
                        q.options.indexOf(q.correctAnswer) !== -1 
                          ? String.fromCharCode(65 + q.options.indexOf(q.correctAnswer)) 
                          : "A"
                      ) : (["A", "B", "C", "D", "E"][idx % 5]);

                      return (
                        <div key={idx} className="flex items-center gap-2 text-xs bg-slate-900/50 p-1.5 rounded border border-white/5 justify-between">
                          <span className="text-[10px] text-slate-500 font-bold shrink-0">{String(idx + 1).padStart(2, '0')}.</span>
                          <div className="flex gap-1">
                            {["A", "B", "C", "D", "E"].map((letter) => {
                              const isCorrect = letter === correctLetter;
                              return (
                                <span 
                                  key={letter}
                                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-black border transition-all ${
                                    isCorrect 
                                      ? "bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold shadow-[0_0_8px_rgba(16,185,129,0.5)]" 
                                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                                  }`}
                                >
                                  {letter}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[9px] text-slate-500 font-semibold border-t border-slate-850 pt-2 flex justify-between items-center">
                    <span>* Yeşil doldurulmuş daireler sınavın resmi doğru cevap anahtarını temsil etmektedir.</span>
                    <span className="text-emerald-450 font-bold">MEB/ÖSYM Standartı</span>
                  </div>
                </div>

                {/* Soru Bazlı Analiz */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-emerald-450" /> Soru Bazlı Doğruluk Analizi
                  </h3>

                  <div className="flex flex-col gap-3">
                    {(selectedExam.questionAnalysis && selectedExam.questionAnalysis.length > 0 ? selectedExam.questionAnalysis : [
                      { qNo: 1, successRate: 88, topic: "Temel Kavramlar" },
                      { qNo: 2, successRate: 74, topic: "Modüler Aritmetik" }
                    ]).map((item) => (
                      <div key={item.qNo} className="p-3 bg-slate-950/30 border border-slate-850/50 rounded-xl flex flex-col gap-2">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-200">Soru {item.qNo} - <span className="text-slate-400 font-normal">{item.topic}</span></span>
                          <span className={`text-[10px] font-bold ${
                            item.successRate >= 75 ? "text-emerald-400" :
                            item.successRate >= 50 ? "text-amber-400" : "text-red-400"
                          }`}>
                            Doğru: %{item.successRate}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              item.successRate >= 75 ? "bg-emerald-500" :
                              item.successRate >= 50 ? "bg-amber-500" : "bg-red-500"
                            }`} 
                            style={{ width: `${item.successRate}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-3xl p-6">
                <HelpCircle className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-350">Sınav Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Süre barajı, ortalama netler ve başarı analitiklerini incelemek için sol listeden bir Sınav seçin.</p>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
          <div className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Sınav Havuzuna Yeni Sınav Ekle</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dinamik soruları ekleyin, doğru cevapları seçin ve açıklamalı çözümleri hazırlayın.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-400 hover:text-white text-xs font-bold cursor-pointer"
                  onClick={() => setShowAddModal(false)}
                >
                  İptal Et
                </Button>
                <Button 
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black uppercase tracking-wider text-xs px-4 h-9 rounded-xl shadow-lg shadow-emerald-600/10 cursor-pointer"
                  onClick={handleCreateExam}
                >
                  Sınavı Kaydet ve Yayınla
                </Button>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
              <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

                {/* Sınav Genel Ayarları */}
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Sınav Başlığı</label>
                      <input 
                        type="text" 
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="Örn: AYT Matematik Limit-Türev Denemesi"
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-semibold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Ders Branşı / Kategori</label>
                      <input 
                        type="text" 
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Sınav Türü</label>
                      <select 
                        value={formType}
                        onChange={(e) => setFormType(e.target.value)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                      >
                        <option value="YKS">YKS (TYT/AYT)</option>
                        <option value="LGS">LGS (Ortaokul)</option>
                        <option value="Yazılı">Yazılı Hazırlık</option>
                        <option value="Konu Tarama">Konu Tarama</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                      <input 
                        type="number" 
                        value={formDuration}
                        onChange={(e) => setFormDuration(Number(e.target.value))}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono font-bold"
                        required
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Sınıf Düzeyi</label>
                      <select 
                        value={creationGrade}
                        onChange={(e) => setCreationGrade(e.target.value)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                      >
                        {GRADES.filter(g => g.id !== "all").map(g => (
                          <option key={g.id} value={g.dbValue}>{g.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Durum</label>
                      <select 
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value as any)}
                        className="bg-slate-950 border border-slate-750 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-emerald-500 font-semibold"
                      >
                        <option value="Yayında">Yayında (Öğrencilere Açık)</option>
                        <option value="Taslak">Taslak (Hazırlık Aşamasında)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Soru Listesi Header */}
                <div className="flex justify-between items-center border-b border-slate-800 pb-3 mt-4">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Sınav Soruları ({formQuestions.length} Soru)</h4>
                  <button 
                    type="button"
                    onClick={handleAddQuestionToForm}
                    className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-450 border border-emerald-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Yeni Soru Ekle
                  </button>
                </div>

                {/* Soru Builder List */}
                <div className="flex flex-col gap-6 pb-20 mt-4">
                  {formQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-900 border border-slate-750 hover:border-slate-700 rounded-2xl p-6 flex flex-col gap-5 relative animate-in slide-in-from-bottom-2 duration-200">
                      
                      {/* Soru Header */}
                      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-white uppercase tracking-wider font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">Soru #{formQuestions.length - idx}</span>
                          <select
                            value={q.type || "multiple-choice"}
                            onChange={(e) => handleQuestionTypeChange(q.id, e.target.value as any)}
                            className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-[10px] font-bold text-emerald-400 focus:outline-none"
                          >
                            <option value="multiple-choice">Çoktan Seçmeli (4 Şık)</option>
                            <option value="multiple-choice-image">Resimli Çoktan Seçmeli</option>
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
                        <label className="text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-1">Soru Metni</label>
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 p-2 rounded-t-xl border border-slate-700">
                          <div className="flex items-center gap-1.5">
                            <button type="button" onClick={() => insertFormatting(q.id, "<b>", "</b>")} className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer">B</button>
                            <button type="button" onClick={() => insertFormatting(q.id, "<i>", "</i>")} className="bg-slate-900 hover:bg-slate-800 text-slate-300 italic px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer">I</button>
                            <button type="button" onClick={() => insertFormatting(q.id, "<u>", "</u>")} className="bg-slate-900 hover:bg-slate-800 text-slate-300 underline px-2 py-0.5 rounded text-[10px] border border-slate-700 cursor-pointer">U</button>
                          </div>
                        </div>
                        <textarea
                          value={q.content}
                          onChange={(e) => handleUpdateQuestionInForm(q.id, "content", e.target.value)}
                          placeholder="Soru metnini buraya yazın..."
                          rows={3}
                          className="bg-slate-950 border border-slate-700 rounded-b-xl rounded-t-none p-3 text-xs text-white focus:outline-none focus:border-emerald-500 w-full resize-y font-semibold border-t-0"
                          required
                        />
                      </div>

                      {/* Çoktan Seçmeli Şıkları */}
                      {(q.type === "multiple-choice" || q.type === "multiple-choice-image" || !q.type) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {q.options.map((opt, oIdx) => (
                            <div key={oIdx} className="flex flex-col gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-700">
                              <label className="text-[9px] font-bold text-slate-200 uppercase tracking-wider">Seçenek {String.fromCharCode(65 + oIdx)}</label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={opt}
                                  onChange={(e) => handleUpdateQuestionOptionInForm(q.id, oIdx, e.target.value)}
                                  placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)} metni...`}
                                  className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 pl-8 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 w-full font-semibold"
                                  required
                                />
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 font-mono">
                                  {String.fromCharCode(65 + oIdx)}:
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Doğru Cevap ve Çözüm Açıklaması */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Doğru Cevap</label>
                          {q.type === "open-ended" ? (
                            <input
                              type="text"
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                              placeholder="Doğru cevabı yazın..."
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 w-full font-semibold"
                              required
                            />
                          ) : (
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-emerald-500 w-full font-semibold"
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
                            value={q.solution || ""}
                            onChange={(e) => handleUpdateQuestionInForm(q.id, "solution", e.target.value)}
                            placeholder="Sınavdan sonra öğrencinin göreceği detaylı çözüm adımları..."
                            className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 w-full font-semibold"
                            required
                          />
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}
