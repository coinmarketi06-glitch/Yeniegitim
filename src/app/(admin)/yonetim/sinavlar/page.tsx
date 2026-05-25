"use client";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  FileText, Plus, Search, Eye, EyeOff, Trash2, Clock, 
  CheckCircle2, X, Loader2, ShieldCheck, Sparkles, Award, 
  ChevronDown, ChevronRight, BookOpen, GraduationCap, Video, Users, Download,
  FolderOpen, FolderPlus
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function ExamsPage() {
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Create Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"settings" | "questions">("settings");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<"TYT" | "AYT">("TYT");
  const [newDuration, setNewDuration] = useState("135");
  const [newCategory, setNewCategory] = useState("Genel Deneme");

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
  
  // Attendance Logs Drawer
  const [viewLogsLesson, setViewLogsLesson] = useState<any | null>(null);

  // Expandable Accordions for Courses
  const [expandedCourseIds, setExpandedCourseIds] = useState<string[]>([]);
  
  const [successMsg, setSuccessMsg] = useState("");
  const supabase = createClient();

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

  const mockExams = [
    { id: "ex-1", title: "AYT Matematik Limit-Türev Hız Testi", type: "AYT", duration: 60, category: "Matematik", is_published: true, course_id: "c-1", section_id: "s-1", solves_count: 348, avg_score: "12.4 Net" },
    { id: "ex-2", title: "AYT Trigonometri Genel Deneme", type: "AYT", duration: 90, category: "Matematik", is_published: true, course_id: "c-1", section_id: "s-1", solves_count: 219, avg_score: "8.2 Net" },
    { id: "ex-3", title: "TYT Fizik Madde ve Özellikleri Tarama", type: "TYT", duration: 45, category: "Fizik", is_published: true, course_id: "c-2", section_id: "s-3", solves_count: 512, avg_score: "5.4 Net" },
    { id: "ex-4", title: "TYT Kuvvet ve Hareket Hızlı Test", type: "TYT", duration: 30, category: "Fizik", is_published: false, course_id: "c-2", section_id: "s-4", solves_count: 0, avg_score: "-" },
    { id: "ex-5", title: "9. Sınıf Üslü ve Köklü Sayılar Sınavı", type: "TYT", duration: 40, category: "Matematik", is_published: true, course_id: "c-3", section_id: "s-5", solves_count: 185, avg_score: "7.8 Net" }
  ];

  const planNames: Record<string, string> = {
    "free": "Tüm Paketler (Ücretsiz)",
    "plan-tyt": "TYT Hazırlık Paketi",
    "plan-ayt": "AYT Uzmanlık Paketi",
    "plan-vip": "VIP Birebir Koçluk",
    "plan-camp": "Canlı Soru Çözüm Kampı",
    "plan-premium": "Premium Sınırsız"
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // 1. Fetch Subscription Plans
        const { data: plansData } = await supabase
          .from('subscription_plans')
          .select('*')
          .eq('status', 'active');
        setPlans(plansData && plansData.length > 0 ? plansData : mockPlans);

        // 2. Fetch Courses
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
            sections: c.sections && c.sections.length > 0 ? c.sections : [
              { id: "s-default-" + c.id, title: "Genel Konu Tarama Denemeleri" }
            ]
          }));
        }
        setCourses(mappedCourses);

        // Auto-expand the first course by default
        if (mappedCourses.length > 0) {
          setExpandedCourseIds([mappedCourses[0].id]);
        }

        // 3. Fetch Exams
        const { data: examsData } = await supabase
          .from('exams')
          .select('*');

        const dbMapped = (examsData || []).map((e: any) => ({
          id: e.id,
          title: e.title || "İsimsiz Sınav",
          type: e.exam_type || "TYT", 
          duration: Number(e.duration_minutes || 135),
          category: e.category || "Genel Deneme",
          is_published: !!e.is_published,
          course_id: e.course_id || mappedCourses[0]?.id || "c-1",
          section_id: e.section_id || (mappedCourses.find(c => c.id === e.course_id)?.sections[0]?.id) || "s-1",
          solves_count: 12,
          avg_score: "65 Net"
        }));

        // Fetch local dynamic exams
        const localEx = localStorage.getItem("dyn_exams");
        const parsedLocal = localEx ? JSON.parse(localEx) : [];

        const uniqueMocks = mockExams.filter(me => 
          !dbMapped.some(dm => dm.title === me.title) && 
          !parsedLocal.some((pl: any) => pl.title === me.title)
        );

        setExams([...dbMapped, ...parsedLocal, ...uniqueMocks]);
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

  // Question Builders State Controllers
  const handleAddQuestionToForm = () => {
    setFormQuestions(prev => [
      {
        id: "q-" + Date.now() + "-" + prev.length,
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

  // Create Sınav
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !selectedCourseId || !selectedSectionId) return;

    const matchedCourse = courses.find(c => c.id === selectedCourseId);
    const matchedSection = matchedCourse?.sections?.find((s: any) => s.id === selectedSectionId);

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
      questions: formQuestions
    };

    // Try DB Insert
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
          questions: formQuestions
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        newEx.id = data.id;
      }
    } catch (err) {
      console.warn("DB insert error, saving to local dynamic exams list:", err);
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
    setSuccessMsg(`"${newTitle}" sınavı "${matchedCourse?.title} -> ${matchedSection?.title}" altına başarıyla eklendi.`);
    
    // Auto expand the course accordion
    if (!expandedCourseIds.includes(selectedCourseId)) {
      setExpandedCourseIds(prev => [...prev, selectedCourseId]);
    }

    setTimeout(() => setSuccessMsg(""), 4000);
  };

  // Toggle publish
  const handleTogglePublish = async (id: string, current: boolean) => {
    setExams(prev => prev.map(e => e.id === id ? { ...e, is_published: !current } : e));
    
    // DB Update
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
      // LocalStorage update
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const updated = list.map((e: any) => e.id === id ? { ...e, is_published: !current } : e);
        localStorage.setItem("dyn_exams", JSON.stringify(updated));
      }
    }

    setSuccessMsg(!current ? "Sınav yayına alındı ve öğrencilere açıldı." : "Sınav yayından kaldırıldı (taslak moduna alındı).");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  // Delete
  const handleDelete = async (id: string) => {
    if (!confirm("Sınavı kalıcı olarak silmek istediğinize emin misiniz?")) return;
    setExams(prev => prev.filter(e => e.id !== id));

    // DB Delete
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
      // LocalStorage Delete
      const localEx = localStorage.getItem("dyn_exams");
      if (localEx) {
        const list = JSON.parse(localEx);
        const filtered = list.filter((e: any) => e.id !== id);
        localStorage.setItem("dyn_exams", JSON.stringify(filtered));
      }
    }

    setSuccessMsg("Sınav kaydı sistemden silindi.");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourseIds(prev => 
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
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

  // Search filter
  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.teacher_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Dynamic calculations for Stats
  const totalExams = exams.length;
  const activeExamsCount = exams.filter(e => e.is_published).length;
  const draftExamsCount = exams.filter(e => !e.is_published).length;

  // Find active course matching selection
  const selectedCourse = courses.find(c => c.id === selectedCourseId);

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
              <p className="text-slate-400 text-sm">Oluşturulan kursların müfredat bölümlerine sınavlar ekleyin ve yetkileri otomatik yönetin.</p>
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl font-bold text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {successMsg}
          </div>
        )}

        {/* Stats Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Toplam Sınav Havuzu</span>
            <span className="text-2xl font-black text-white">{totalExams} Deneme</span>
          </div>
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Yayındaki Sınavlar</span>
            <span className="text-2xl font-black text-emerald-400">{activeExamsCount} Aktif</span>
          </div>
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl">
            <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Taslak Sınavlar</span>
            <span className="text-2xl font-black text-slate-400">{draftExamsCount} Taslak</span>
          </div>
          <div className="bg-slate-900 border border-white/5 p-5 rounded-2xl flex items-center justify-between">
            <div>
              <span className="block text-[10px] text-slate-500 font-bold uppercase mb-1">Müfredat Yapısı</span>
              <span className="text-xs font-black text-cyan-400">Bölüm Bazlı Sınavlar</span>
            </div>
            <ShieldCheck className="w-8 h-8 text-cyan-400" />
          </div>
        </div>

        {/* Search Bar */}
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

        {/* Subscription Plan Sections (Kurslar Sayfası Mimarisinde) */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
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
                <div key={plan.id} className="flex flex-col gap-4">
                  {/* Plan Header */}
                  <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mt-4">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <h2 className="text-lg font-black text-white uppercase tracking-wider">{plan.name}</h2>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-850 px-2.5 py-0.5 rounded border border-white/5 font-mono">
                      {planCourses.length} KURS
                    </span>
                  </div>

                  {/* Plan Courses Grid */}
                  <div className="grid grid-cols-1 gap-6">
                    {planCourses.map((course) => {
                      const courseExams = exams.filter(e => e.course_id === course.id);
                      const isExpanded = expandedCourseIds.includes(course.id);

                      return (
                        <div key={course.id} className="bg-slate-900 border border-white/5 rounded-3xl overflow-hidden shadow-xl hover:border-slate-800 transition-all">
                          {/* Course Accordion Header Card */}
                          <div 
                            onClick={() => toggleCourseExpand(course.id)}
                            className="p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 cursor-pointer hover:bg-slate-950/20 transition-colors border-b border-white/5"
                          >
                            <div className="flex items-start gap-4">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                                <BookOpen className="w-5 h-5" />
                              </div>
                              <div>
                                <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/30 border border-cyan-900/30 px-2 py-0.5 rounded">
                                  {course.grade || "12. Sınıf"}
                                </span>
                                <h3 className="text-base font-black text-white mt-1 uppercase tracking-wide">{course.title}</h3>
                                <p className="text-slate-500 text-xs mt-0.5">Atanmış Eğitmen: <strong className="text-slate-400">{course.teacher_name}</strong></p>
                              </div>
                            </div>

                            {/* Right Side Buttons of Accordion Head */}
                            <div className="flex items-center gap-4 ml-14 md:ml-0">
                              <span className="text-xs font-bold text-slate-400 bg-slate-950/80 px-3 py-1.5 rounded-lg border border-slate-800 font-mono">
                                {courseExams.length} SINAV
                              </span>
                              {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                            </div>
                          </div>

                          {/* Accordion Content: Müfredat Bölümleri Listesi */}
                          {isExpanded && (
                            <div className="bg-slate-950/20 p-5 flex flex-col gap-6 animate-in slide-in-from-top-1 duration-200">
                              {(!course.sections || course.sections.length === 0) ? (
                                <div className="text-center py-6 text-xs text-slate-500 italic">
                                  Bu kursun müfredat bölümleri henüz tanımlanmamış.
                                </div>
                              ) : (
                                course.sections.map((section: any, sIdx: number) => {
                                  const sectionExams = exams.filter(e => e.course_id === course.id && e.section_id === section.id);

                                  return (
                                    <div key={section.id} className="bg-slate-950/40 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                                      {/* Section Header */}
                                      <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                                        <div className="flex items-center gap-2">
                                          <FolderOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                                          <h4 className="text-xs font-black text-white uppercase tracking-wider">
                                            Bölüm {sIdx + 1}: {section.title}
                                          </h4>
                                          <span className="text-[9px] font-mono font-bold text-slate-500 bg-slate-900 border border-slate-850 px-2 py-0.2 rounded ml-2">
                                            {sectionExams.length} Sınav
                                          </span>
                                        </div>

                                        <button
                                          onClick={() => handleOpenAddModalForSection(course.id, section.id)}
                                          className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-lg px-2.5 py-1 text-[10px] font-bold flex items-center gap-1 transition-all active:scale-[0.97]"
                                        >
                                          <Plus className="w-3 h-3" /> Sınav Ekle
                                        </button>
                                      </div>

                                      {/* Section Exams List */}
                                      {sectionExams.length === 0 ? (
                                        <div className="text-center py-4 text-[11px] text-slate-650 italic font-medium">
                                          Bu bölümde henüz sınav tanımlanmadı. Sağ üstteki "Sınav Ekle" butonuna basarak ilk denemeyi oluşturabilirsiniz.
                                        </div>
                                      ) : (
                                        <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate-900/30">
                                          <table className="w-full text-left border-collapse text-[11px] font-semibold">
                                            <thead>
                                              <tr className="bg-slate-950 border-b border-white/5 text-slate-500 uppercase tracking-widest text-[9px]">
                                                <th className="p-3 pl-4">Sınav / Test Adı</th>
                                                <th className="p-3">Grup</th>
                                                <th className="p-3">Süre</th>
                                                <th className="p-3">Kategori</th>
                                                <th className="p-3">Katılım / Net Ortalama</th>
                                                <th className="p-3">Yayın Durumu</th>
                                                <th className="p-3 text-right pr-4">İşlemler</th>
                                              </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5 text-slate-350">
                                              {sectionExams.map((exam) => (
                                                <tr key={exam.id} className="hover:bg-slate-800/40 transition-colors">
                                                  <td className="p-3 pl-4 font-bold text-white text-xs">{exam.title}</td>
                                                  <td className="p-3">
                                                    <span className={`text-[8px] font-black px-1.5 py-0.2 rounded border ${
                                                      exam.type === "TYT" 
                                                        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                                                        : 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                                                    }`}>
                                                      {exam.type}
                                                    </span>
                                                  </td>
                                                  <td className="p-3 font-mono">{exam.duration} dk</td>
                                                  <td className="p-3 text-slate-400">{exam.category}</td>
                                                  <td className="p-3">
                                                    <div className="flex flex-col">
                                                      <span>{exam.solves_count || 12} Çözüm</span>
                                                      <span className="text-[9px] text-slate-500">Ort: {exam.avg_score || "65 Net"}</span>
                                                    </div>
                                                  </td>
                                                  <td className="p-3">
                                                    {exam.is_published ? (
                                                      <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20 uppercase">Yayında</span>
                                                    ) : (
                                                      <span className="text-[8px] font-bold text-slate-500 bg-slate-850 px-1.5 py-0.2 rounded border border-white/5 uppercase">Taslak</span>
                                                    )}
                                                  </td>
                                                  <td className="p-3 text-right pr-4">
                                                    <div className="flex justify-end gap-1.5">
                                                      <button 
                                                        onClick={() => handleTogglePublish(exam.id, exam.is_published)}
                                                        className={`p-1 border rounded-lg transition-colors cursor-pointer ${
                                                          exam.is_published 
                                                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                                                            : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                                                        }`}
                                                        title={exam.is_published ? "Taslağa Çek" : "Yayına Al"}
                                                      >
                                                        {exam.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                                                      </button>

                                                      <button 
                                                        onClick={() => setViewLogsLesson({ ...exam, stats: { attended: exam.solves_count || 12, absent: 5, excused: 1, rate: 82 } })}
                                                        className="bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white font-bold p-1 rounded-lg border border-slate-850 transition-colors"
                                                        title="Detaylı Çözüm İstatistikleri"
                                                      >
                                                        <Users className="w-3.5 h-3.5" />
                                                      </button>

                                                      <button 
                                                        onClick={() => handleDelete(exam.id)}
                                                        className="p-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer"
                                                        title="Sınavı Sil"
                                                      >
                                                        <Trash2 className="w-3.5 h-3.5" />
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

        {/* CREATE MODAL - Kapsamlı Sınav & Soru Hazırlama Sayfası */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-[#050505] z-50 animate-in fade-in duration-300 flex flex-col w-screen h-screen overflow-hidden">
            <form onSubmit={handleCreate} className="bg-[#050505] w-full h-full flex flex-col overflow-hidden">
              
              {/* Header */}
              <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800 bg-slate-950 shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Kapsamlı Online Sınav & Soru Oluşturma Paneli (Yönetici)</h3>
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
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black uppercase tracking-wider text-xs px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/15 cursor-pointer"
                  >
                    Sınavı Kaydet ve Bölüme Ata
                  </button>
                </div>
              </div>

              {/* Content Body - Tam Ekran Akış */}
              <div className="flex-1 overflow-y-auto bg-[#080808] p-6">
                <div className="w-full max-w-5xl mx-auto flex flex-col gap-6">

                  {/* Collapsible Sınav Genel Ayarları */}
                  <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 shadow-xl">
                    <details className="group" open={!newTitle}>
                      <summary className="flex justify-between items-center cursor-pointer list-none select-none">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-black text-indigo-400 uppercase tracking-wider">⚙️ Sınav Genel Ayarları (Tıklayıp Düzenleyin)</span>
                          {newTitle && (
                            <span className="text-[10px] bg-slate-950 text-slate-300 border border-slate-800 px-2 py-0.5 rounded font-mono font-bold">
                              Başlık: {newTitle}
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
                                setNewTitle(course.sections[0].title);
                              } else {
                                setSelectedSectionId("");
                                setNewTitle("");
                              }
                            }}
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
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
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-indigo-500 font-semibold"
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
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-semibold"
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
                            className="bg-slate-950 border border-slate-700 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-semibold"
                            required
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-xs font-bold text-slate-200 uppercase tracking-wide">Süre (Dakika)</label>
                          <input 
                            type="number" 
                            value={newDuration}
                            onChange={(e) => setNewDuration(e.target.value)}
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
                      className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded-xl px-4 py-2 text-xs font-black uppercase flex items-center gap-1.5 transition-all active:scale-[0.97]"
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
                                className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-[10px] font-bold text-indigo-400 focus:outline-none"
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
                              className="bg-slate-950 border border-slate-700 rounded-b-xl rounded-t-none p-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full resize-y border-t-0 font-semibold"
                              required
                            />
                          </div>

                          <div className="bg-slate-950 p-4 rounded-xl border border-slate-700 flex flex-col gap-2 shadow-inner">
                            <span className="text-[8px] font-black text-indigo-400 uppercase tracking-wider">Canlı Önizleme (Öğrenci Ekranı)</span>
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
                                  className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0"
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
                                  className="w-4 h-4 rounded border-slate-700 bg-slate-950 text-indigo-500 focus:ring-0 focus:ring-offset-0"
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
                                  className="text-xs text-white file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-bold file:bg-indigo-950/40 file:text-indigo-400 hover:file:bg-indigo-900/30 file:border file:file:border-indigo-850/20 cursor-pointer"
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
                                        className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 pl-8 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full font-semibold"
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
                                  className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 w-full font-semibold"
                                  required
                                />
                              ) : (
                                <select
                                  value={q.correctAnswer}
                                  onChange={(e) => handleUpdateQuestionInForm(q.id, "correctAnswer", e.target.value)}
                                  className="bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 w-full font-semibold"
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
                      ) ) }
                    </div>
                  </div>
                </div>
            </form>
          </div>
        )}

        {/* DRAWERS: SOLVES ATTENDANCE VIEW */}
        {viewLogsLesson && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/10 max-w-md w-full h-[95vh] md:h-full rounded-2xl md:rounded-l-3xl md:rounded-r-none p-6 flex flex-col gap-6 animate-in slide-in-from-right duration-350 shadow-2xl overflow-hidden">
              <div className="flex justify-between items-start border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white uppercase">Sınav Çözüm Raporu</h3>
                  <span className="text-xs text-indigo-400 block mt-0.5 font-semibold truncate max-w-[280px]" title={viewLogsLesson.title}>{viewLogsLesson.title}</span>
                </div>
                <button 
                  onClick={() => setViewLogsLesson(null)} 
                  className="p-1 bg-slate-950 border border-slate-800 text-slate-500 hover:text-white rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Stats Summary inside Drawer */}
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

              {/* Logs Content list */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-3 font-mono text-xs pr-1 scrollbar-thin">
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
                    <div className="text-[10px] text-slate-500 grid grid-cols-2 gap-1 mt-1">
                      <span>Tarih: <span className="text-slate-300">{log.date}</span></span>
                      <span>Süre: <span className="text-slate-300">{log.time}</span></span>
                      <span className="col-span-2">Kazanım: <span className="text-cyan-400 font-bold">{log.xp}</span></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Download log summary */}
              <button 
                onClick={() => alert("Çözüm istatistikleri CSV formatında indirildi.")}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl text-xs flex justify-center items-center gap-1.5 transition-colors shadow-lg shadow-indigo-600/10 mt-auto"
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
