"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Plus, Target, CheckCircle2, AlertCircle, BarChart3, 
  Trash2, Edit, Play, Save, X, Eye, TrendingUp, HelpCircle, Loader2, ShieldAlert,
  ChevronDown, ChevronRight, BookOpen, GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/Button";

interface Exam {
  id: string;
  title: string;
  category: string;
  type: "LGS" | "YKS";
  duration: number; // minutes
  status: "Yayında" | "Taslak";
  course_id: string;
  section_id: string;
  avgScore: number;
  completedCount: number;
  questionAnalysis: { qNo: number; successRate: number; topic: string }[];
}

export default function TeacherExamsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<Exam[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);

  // Modal/Add states
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"settings" | "questions">("settings");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Matematik");
  const [formType, setFormType] = useState<"LGS" | "YKS">("YKS");
  const [formDuration, setFormDuration] = useState(135);
  const [formStatus, setFormStatus] = useState<"Yayında" | "Taslak">("Taslak");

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

  // Accordion expands
  const [expandedCourseIds, setExpandedCourseIds] = useState<string[]>([]);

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
      avgScore: 0,
      completedCount: 0,
      questionAnalysis: []
    },
    {
      id: "ex-3",
      title: "TYT Fizik Madde ve Özellikleri Tarama",
      category: "Fizik",
      type: "LGS",
      duration: 45,
      status: "Yayında",
      course_id: "c-2",
      section_id: "s-3",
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

        // 2. Fetch quizzes/exams from Supabase
        const { data: quizData } = await supabase
          .from('exams')
          .select('*');

        const dbMapped: Exam[] = (quizData || []).map((q: any) => ({
          id: q.id,
          title: q.title,
          category: q.category || "Matematik",
          type: q.exam_type || "YKS",
          duration: q.duration_minutes || 135,
          status: q.is_published ? "Yayında" : "Taslak",
          course_id: q.course_id || mappedCourses[0]?.id || "c-1",
          section_id: q.section_id || (mappedCourses.find(c => c.id === q.course_id)?.sections?.[0]?.id) || "s-1",
          avgScore: 72.5,
          completedCount: 42,
          questionAnalysis: [
            { qNo: 1, successRate: 88, topic: "Temel Kavramlar" }
          ]
        }));

        // Fetch from shared localStorage dynamic list (Admin & Teacher sync)
        const localEx = localStorage.getItem("dyn_exams");
        const parsedLocal = localEx ? JSON.parse(localEx) : [];
        const localMapped: Exam[] = parsedLocal.map((q: any) => ({
          id: q.id,
          title: q.title,
          category: q.category || "Genel Deneme",
          type: q.type || "YKS",
          duration: q.duration || 135,
          status: q.is_published ? "Yayında" : "Taslak",
          course_id: q.course_id || mappedCourses[0]?.id || "c-1",
          section_id: q.section_id || "s-1",
          avgScore: 68.2,
          completedCount: 15,
          questionAnalysis: [
            { qNo: 1, successRate: 80, topic: "Giriş Konusu" }
          ]
        }));

        const merged = [...dbMapped, ...localMapped, ...mockExams];
        const unique = merged.filter((val, index, self) => 
          index === self.findIndex(t => t.title === val.title)
        );

        setExams(unique);
        if (unique.length > 0) {
          setSelectedExam(unique[0]);
        }
      } catch (err) {
        console.error("Error loading exams:", err);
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

  const handleCreateExam = async () => {
    if (!formTitle || !selectedCourseId || !selectedSectionId) {
      alert("Lütfen tüm alanları doldurun.");
      return;
    }

    const matchedCourse = courses.find(c => c.id === selectedCourseId);
    const newExam: any = {
      id: `ex-${Date.now()}`,
      title: formTitle,
      category: formCategory,
      type: formType,
      duration: formDuration,
      status: formStatus,
      course_id: selectedCourseId,
      section_id: selectedSectionId,
      avgScore: 0,
      completedCount: 0,
      questionAnalysis: [],
      questions: formQuestions // custom dynamic questions packed!
    };

    // Try Supabase Insert
    try {
      const { error } = await supabase
        .from('exams')
        .insert({
          title: formTitle,
          exam_type: formType,
          duration_minutes: formDuration,
          category: formCategory,
          is_published: formStatus === "Yayında",
          course_id: selectedCourseId,
          section_id: selectedSectionId,
          grade: matchedCourse ? matchedCourse.grade : "12. Sınıf",
          required_plan_id: matchedCourse ? matchedCourse.subscription_plan_id : "plan-tyt",
          questions: formQuestions
        });

      if (error) throw error;
    } catch (err) {
      console.warn("DB insert event error, falling back to local state sync:", err);
      const localEx = localStorage.getItem("dyn_exams");
      const list = localEx ? JSON.parse(localEx) : [];
      list.unshift(newExam);
      localStorage.setItem("dyn_exams", JSON.stringify(list));
    }

    setExams([newExam, ...exams]);
    setFormTitle("");
    setFormDuration(135);
    setFormStatus("Taslak");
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
    setShowAddModal(false);
    setSelectedExam(newExam);

    if (!expandedCourseIds.includes(selectedCourseId)) {
      setExpandedCourseIds(prev => [...prev, selectedCourseId]);
    }
  };

  const handleToggleStatus = async (id: string) => {
    let nextStatus: "Yayında" | "Taslak" = "Taslak";
    setExams(exams.map(ex => {
      if (ex.id === id) {
        nextStatus = ex.status === "Yayında" ? "Taslak" : "Yayında";
        return { ...ex, status: nextStatus };
      }
      return ex;
    }));

    if (selectedExam?.id === id) {
      setSelectedExam(prev => prev ? { ...prev, status: prev.status === "Yayında" ? "Taslak" : "Yayında" } : null);
    }

    // Supabase
    if (!id.startsWith("ex-")) {
      try {
        await supabase
          .from('exams')
          .update({ is_published: nextStatus === "Yayında" })
          .eq('id', id);
      } catch (err) {
        console.error(err);
      }
    } else {
      // LocalStorage
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const updated = list.map((e: any) => e.id === id ? { ...e, is_published: nextStatus === "Yayında" } : e);
        localStorage.setItem("dyn_exams", JSON.stringify(updated));
      }
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (confirm("Bu sınavı tamamen silmek istediğinize emin misiniz?")) {
      setExams(exams.filter(ex => ex.id !== id));
      if (selectedExam?.id === id) setSelectedExam(null);

      // Supabase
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
        // LocalStorage
        const localEx = localStorage.getItem("dyn_exams");
        if (localEx) {
          const list = JSON.parse(localEx);
          const filtered = list.filter((e: any) => e.id !== id);
          localStorage.setItem("dyn_exams", JSON.stringify(filtered));
        }
      }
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

  const handleOpenAddForSection = (courseId: string, sectionId: string) => {
    setSelectedCourseId(courseId);
    setSelectedSectionId(sectionId);
    const course = courses.find(c => c.id === courseId);
    const section = course?.sections?.find((s: any) => s.id === sectionId);
    if (section) {
      setFormTitle(section.title);
    } else {
      setFormTitle("");
    }
    setShowAddModal(true);
  };

  // Find active course matching selection for modal
  const selectedCourse = courses.find(c => c.id === selectedCourseId);

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex justify-between items-center border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight uppercase">Sınav Havuzu (Eğitmen)</h1>
            <p className="text-xs text-slate-400 mt-1">Oluşturduğunuz veya atandığınız kursların müfredat bölümlerine sınavlar ekleyin, başarı analitiklerini izleyin.</p>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Courses Accordions with Exams List grouped by syllabus sections */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Aktif Kurs Sınavları</h2>
            
            <div className="flex flex-col gap-4">
              {courses.map((course) => {
                const courseExams = exams.filter(e => e.course_id === course.id);
                const isExpanded = expandedCourseIds.includes(course.id);

                return (
                  <div key={course.id} className="bg-slate-900/40 border border-slate-850 rounded-2xl overflow-hidden shadow-lg hover:border-slate-800 transition-all">
                    {/* Course Accordion Trigger Head */}
                    <div 
                      onClick={() => toggleCourseExpand(course.id)}
                      className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-900/60 border-b border-slate-855"
                    >
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase font-bold text-cyan-400 tracking-wider bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-900/20">
                          {course.grade || "12. Sınıf"}
                        </span>
                        <h3 className="text-xs font-bold text-white mt-1.5 truncate uppercase">{course.title}</h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleOpenAddForCourse(course.id); }}
                          className="bg-cyan-650 hover:bg-cyan-700 text-white font-bold p-1 rounded-lg text-xs"
                          title="Bu Kursun Altına Yeni Sınav Ekle"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                      </div>
                    </div>

                    {/* Accordion list of sections and exams inside the course */}
                    {isExpanded && (
                      <div className="p-3 bg-slate-950/20 flex flex-col gap-4 animate-in slide-in-from-top-1 duration-200">
                        {(!course.sections || course.sections.length === 0) ? (
                          <div className="text-[10px] text-slate-600 italic text-center py-4">Bu kursun müfredat bölümleri henüz tanımlanmamış.</div>
                        ) : (
                          course.sections.map((section: any, sIdx: number) => {
                            const sectionExams = courseExams.filter(e => e.section_id === section.id);

                            return (
                              <div key={section.id} className="flex flex-col gap-2 bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                                {/* Section Header */}
                                <div className="flex justify-between items-center px-1 border-b border-slate-850 pb-1.5">
                                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-wide truncate max-w-[130px]" title={section.title}>
                                    Bölüm {sIdx + 1}: {section.title}
                                  </span>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleOpenAddForSection(course.id, section.id); }}
                                    className="text-[9px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/30 px-1.5 py-0.5 rounded border border-cyan-900/30 flex items-center gap-0.5"
                                  >
                                    <Plus className="w-2.5 h-2.5" /> Ekle
                                  </button>
                                </div>

                                {/* Section Exams List */}
                                {sectionExams.length === 0 ? (
                                  <div className="text-[9px] text-slate-600 italic pl-1 py-1">Bu bölüme sınav eklenmedi</div>
                                ) : (
                                  <div className="flex flex-col gap-1.5">
                                    {sectionExams.map((exam) => (
                                      <div 
                                        key={exam.id}
                                        onClick={() => setSelectedExam(exam)}
                                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                                          selectedExam?.id === exam.id 
                                            ? "bg-cyan-950/25 border-cyan-500/50 text-white" 
                                            : "bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-350"
                                        }`}
                                      >
                                        <div className="min-w-0 flex items-center">
                                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border mr-1.5 shrink-0 ${
                                            exam.type === "TYT" || exam.type === "YKS"
                                              ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                                              : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                          }`}>
                                            {exam.type}
                                          </span>
                                          <span className="font-bold truncate" title={exam.title}>{exam.title}</span>
                                        </div>

                                        <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                                          <span className={`text-[8px] font-bold px-1 py-0.2 rounded border ${
                                            exam.status === "Yayında" ? "bg-emerald-950 text-emerald-400 border-emerald-900" : "bg-slate-900 text-slate-500 border-slate-800"
                                          }`}>
                                            {exam.status === "Yayında" ? "Y" : "T"}
                                          </span>
                                          <button 
                                            onClick={(e) => { e.stopPropagation(); handleDeleteExam(exam.id); }}
                                            className="text-red-500 hover:text-red-400 p-0.5"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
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

          {/* Right Column: Statistics & Question-by-question correctness analysis */}
          <div className="lg:col-span-2">
            {selectedExam ? (
              <div className="bg-slate-900/40 border border-slate-850 rounded-2xl p-6 shadow-xl flex flex-col gap-6">
                
                {/* Exam Title Block */}
                <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider">{selectedExam.category} • {selectedExam.type} Sınavı</span>
                    <h2 className="text-lg font-black text-white mt-1 uppercase tracking-wide">{selectedExam.title}</h2>
                    <p className="text-xs text-slate-400 mt-1.5">Süre: {selectedExam.duration} dakika | Durum: <span className="font-semibold text-cyan-400">{selectedExam.status}</span></p>
                  </div>
                  <Button 
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-805 text-slate-350 text-xs shrink-0 cursor-pointer"
                    onClick={() => handleToggleStatus(selectedExam.id)}
                  >
                    Yayın Durumunu Değiştir
                  </Button>
                </div>

                {/* Score & analytics cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Katılan Öğrenci</span>
                    <div className="text-2xl font-black text-white">{selectedExam.completedCount || 12}</div>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ortalama Başarı</span>
                    <div className="text-2xl font-black text-emerald-400">%{selectedExam.avgScore || 65}</div>
                  </div>

                  <div className="bg-slate-950/60 border border-slate-855 rounded-xl p-4 flex flex-col justify-between min-h-[90px]">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Otomatik Puanlama</span>
                    <span className="text-[10px] text-cyan-400 font-bold bg-cyan-950/30 border border-cyan-900/40 px-2 py-0.5 rounded mt-1.5 w-max">
                      Aktif (Anlık)
                    </span>
                  </div>
                </div>

                {/* Soru Bazlı Analiz */}
                <div className="flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-cyan-400" /> Soru Bazlı Doğruluk Analizi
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

                        {/* Correctness progress bar */}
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
              <div className="h-full flex flex-col items-center justify-center py-20 text-center bg-slate-900/10 border border-dashed border-slate-850 rounded-2xl p-6">
                <FileText className="w-12 h-12 text-slate-700 mb-3" />
                <h3 className="text-sm font-bold text-slate-300">Sınav Seçilmedi</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1.5">Süre barajı, ortalama netler ve soru analizlerini incelemek       {/* Add Exam Modal - Tam Ekran Sınav Hazırlama Sayfası */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
          <div className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Kapsamlı Online Sınav & Soru Oluşturma Paneli</h3>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Dinamik soruları ekleyin, doğru cevapları seçin ve açıklamalı çözümleri hazırlayın.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-slate-400 hover:text-white text-xs font-bold"
                  onClick={() => setShowAddModal(false)}
                >
                  İptal Et
                </Button>
                <Button 
                  size="sm" 
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-black uppercase tracking-wider text-xs px-4 py-2 rounded-xl shadow-lg shadow-cyan-600/15"
                  onClick={handleCreateExam}
                >
                  Sınavı Kaydet ve Yayına Al
                </Button>
              </div>
            </div>

            {/* Content Body - Tam Ekran Akış */}
            <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
              <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">
                
                {/* Collapsible Sınav Genel Ayarları */}
                <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                  <details className="group" open={!formTitle}>
                    <summary className="flex justify-between items-center cursor-pointer list-none select-none">
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-black text-cyan-400 uppercase tracking-wider">⚙️ Sınav Genel Ayarları (Tıklayıp Düzenleyin)</span>
                        {formTitle && (
                          <span className="text-[10px] bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded font-mono font-bold">
                            Başlık: {formTitle}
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
                          value={selectedCourseId}
                          onChange={(e) => {
                            const cId = e.target.value;
                            setSelectedCourseId(cId);
                            const course = courses.find(c => c.id === cId);
                            if (course && course.sections && course.sections.length > 0) {
                              setSelectedSectionId(course.sections[0].id);
                              setFormTitle(course.sections[0].title);
                            } else {
                              setSelectedSectionId("");
                              setFormTitle("");
                            }
                          }}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-cyan-500 font-semibold"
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
                              setFormTitle(sec.title);
                            }
                          }}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-cyan-500 font-semibold"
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
                          value={formTitle}
                          onChange={(e) => setFormTitle(e.target.value)}
                          placeholder="Örn: AYT Fizik Vektörler Genel Denemesi"
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-semibold"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Branş / Kategori</label>
                        <input 
                          type="text" 
                          value={formCategory}
                          onChange={(e) => setFormCategory(e.target.value)}
                          placeholder="Örn: Fizik"
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-semibold"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                        <input 
                          type="number" 
                          value={formDuration}
                          onChange={(e) => setFormDuration(Number(e.target.value))}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono font-bold"
                          required
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Durum</label>
                        <select 
                          value={formStatus}
                          onChange={(e) => setFormStatus(e.target.value as any)}
                          className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-cyan-500 font-semibold"
                        >
                          <option value="Taslak">Taslak (Hazırlanıyor)</option>
                          <option value="Yayında">Yayında (Yayına Al)</option>
                        </select>
                      </div>
                    </div>

                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl text-[11px] text-slate-400 leading-relaxed flex flex-col gap-1.5 mt-5">
                      <div className="flex items-center gap-1.5 text-cyan-400 font-bold uppercase tracking-wider">
                        <ShieldAlert className="w-4 h-4 animate-pulse" /> Yetkilendirme ve Kısıtlama Bilgisi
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
                    className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97]"
                  >
                    <Plus className="w-4 h-4" /> Yeni Soru Ekle
                  </button>
                </div>

                {/* Soru Listesi */}
                <div className="flex flex-col gap-6 pb-20">
                  {formQuestions.map((q, idx) => (
                    <div key={q.id} className="bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-2xl p-6 flex flex-col gap-5 relative animate-in slide-in-from-bottom-2 duration-200">
                      
                      {/* Soru Header */}
                      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-black text-white uppercase tracking-wider font-mono bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">Soru #{formQuestions.length - idx}</span>
                          <select
                            value={q.type || "multiple-choice"}
                            onChange={(e) => handleQuestionTypeChange(q.id, e.target.value as any)}
                            className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-[10px] font-bold text-cyan-400 focus:outline-none"
                          >
                            <option value="multiple-choice">Çoktan Seçmeli (4 Şık)</option>
                            <option value="multiple-choice-image">Resimli Çoktan Seçmeli (4 Şık)</option>
                            <option value="true-false">Doğru / Yanlış</option>
                            <option value="open-ended">Açık Uçlu / Kısa Cevap</option>
                          </select>
                        </div>         <option value="true-false">Doğru / Yanlış</option>
                              <option value="open-ended">Açık Uçlu / Kısa Cevap</option>
                            </select>
                          </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveQuestionFromForm(q.id)}
                          className="text-red-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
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
                              className="bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded text-[10px] border border-slate-700"
                              title="Kalın"
                            >
                              B
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting(q.id, "<i>", "</i>")}
                              className="bg-slate-900 hover:bg-slate-800 text-slate-300 italic px-2 py-0.5 rounded text-[10px] border border-slate-700"
                              title="İtalik"
                            >
                              I
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting(q.id, "<u>", "</u>")}
                              className="bg-slate-900 hover:bg-slate-800 text-slate-300 underline px-2 py-0.5 rounded text-[10px] border border-slate-700"
                              title="Altı Çizili"
                            >
                              U
                            </button>
                            <span className="w-px h-3.5 bg-slate-800 mx-1" />
                            <button
                              type="button"
                              onClick={() => insertFormatting(q.id, "❓ ")}
                              className="bg-red-950/20 hover:bg-red-950/40 text-red-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-red-900/30 flex items-center gap-0.5"
                            >
                              ❓ Soru
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting(q.id, "💡 ")}
                              className="bg-amber-950/20 hover:bg-amber-950/40 text-amber-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-amber-900/30 flex items-center gap-0.5"
                            >
                              💡 İpucu
                            </button>
                            <button
                              type="button"
                              onClick={() => insertFormatting(q.id, "📌 ")}
                              className="bg-cyan-950/20 hover:bg-cyan-950/40 text-cyan-400 font-black px-1.5 py-0.5 rounded text-[8px] border border-cyan-900/30 flex items-center gap-0.5"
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
                          className="bg-slate-950 border border-slate-700 rounded-b-xl rounded-t-none p-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-full resize-y border-t-0 font-semibold"
                          required
                        />
                      </div>
                      
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-700 flex flex-col gap-2 shadow-inner">
                        <span className="text-[8px] font-black text-cyan-400 uppercase tracking-wider">Canlı Önizleme (Öğrenci Ekranı)</span>
                        <div 
                          className="text-xs text-white leading-relaxed font-semibold min-h-[30px]" 
                          dangerouslySetInnerHTML={{ __html: q.content || '<span class="text-slate-500 italic">Soru içeriği yazılmadı...</span>' }} 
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
                              className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-0 focus:ring-offset-0"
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
                              className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-0 focus:ring-offset-0"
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
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    handleUpdateQuestionInForm(q.id, "qImageUrl", reader.result as string);
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="text-xs text-white file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-cyan-950/40 file:text-cyan-400 hover:file:bg-cyan-900/30 file:border file:file:border-cyan-850/20 cursor-pointer"
                            />
                            {q.qImageUrl && (
                              <button
                                type="button"
                                onClick={() => handleUpdateQuestionInForm(q.id, "qImageUrl", "")}
                                className="text-red-500 hover:text-red-400 text-[10px] font-bold"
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
                              <div key={oIdx} className="flex flex-col gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-700">
                                <label className="text-[9px] font-bold text-slate-200 uppercase tracking-wider">Seçenek {String.fromCharCode(65 + oIdx)}</label>
                                <div className="relative">
                                  <input
                                    type="text"
                                    value={opt}
                                    onChange={(e) => handleUpdateQuestionOptionInForm(q.id, oIdx, e.target.value)}
                                    placeholder={`Seçenek ${String.fromCharCode(65 + oIdx)} metni...`}
                                    className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 pl-8 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-full font-semibold"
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
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) {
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
                                          className="text-red-500 hover:text-red-400 text-[9px] font-bold"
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
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] font-bold text-slate-300 uppercase tracking-wider">Doğru Cevap</label>
                          {q.type === "open-ended" ? (
                            <input
                              type="text"
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                              placeholder="Doğru cevabı yazın..."
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-full font-semibold"
                              required
                            />
                          ) : (
                            <select
                              value={q.correctAnswer}
                              onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                              className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 w-full font-semibold"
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
                            className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-full font-semibold"
                            required
                          />
                        </div>
                      </div>

                    </div>
                  ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </main>
  );
}
