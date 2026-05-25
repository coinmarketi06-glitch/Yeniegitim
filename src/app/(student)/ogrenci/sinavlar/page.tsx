"use client";

import { useState, useEffect } from "react";
import { 
  FileText, Clock, Award, Shield, CheckCircle, XCircle, ChevronLeft, 
  ChevronRight, Bookmark, ArrowLeft, RefreshCw, BarChart3, AlertCircle, BookOpen, Lock, Sparkles,
  ChevronDown, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";
import { createClient } from "@/utils/supabase/client";

const MOCK_QUESTIONS = [
  {
    id: "q1",
    subject: "Tarih",
    content: "Osmanlı Devleti'nde tımar sahiplerinin beslemek zorunda olduğu atlı askerlere ne ad verilirdi?",
    options: ["Cebelü", "Yeniçeri", "Sipahi", "Lağımcı"],
    correctAnswer: "Cebelü",
    solution: "Tımar sahiplerinin gelirlerinin her 3000 akçesi için yetiştirmek zorunda oldukları tam teçhizatlı atlı askere Cebelü denir."
  },
  {
    id: "q2",
    subject: "Coğrafya",
    content: "Aşağıdakilerden hangisi Türkiye'nin genç oluşumlu bir jeolojik yapıya sahip olduğunun kanıtı değildir?",
    options: [
      "Sık sık depremlerin yaşanması",
      "Linyit ve jeotermal kaynakların bulunması",
      "Kalıcı kar sınırının yüksek olması",
      "Ortalama yükseltinin fazla olması"
    ],
    correctAnswer: "Kalıcı kar sınırının yüksek olması",
    solution: "Kalıcı kar sınırının yüksek olması enlem ve sıcaklık dereceleri ile ilgilidir, ülkenin jeolojik yaşı ile bir bağı yoktur."
  },
  {
    id: "q3",
    subject: "Matematik",
    content: "f(x) = 2x + 3 fonksiyonu veriliyor. f(x+1) fonksiyonunun f(x) cinsinden eşiti nedir?",
    options: ["f(x) + 2", "2f(x)", "f(x) - 1", "2f(x) + 1"],
    correctAnswer: "f(x) + 2",
    solution: "f(x+1) = 2(x+1) + 3 = 2x + 5 olur. f(x) = 2x + 3 olduğuna göre f(x+1) = f(x) + 2'dir."
  },
  {
    id: "q4",
    subject: "Matematik",
    content: "İki basamaklı en büyük asal sayı ile iki basamaklı en küçük asal sayının toplamı kaçtır?",
    options: ["108", "104", "110", "106"],
    correctAnswer: "108",
    solution: "İki basamaklı en büyük asal sayı 97, iki basamaklı en küçük asal sayı ise 11'dir. Toplamı: 97 + 11 = 108'dir."
  }
];

export default function StudentExamsPage() {
  const supabase = createClient();
  const addXP = useProgressionStore((state) => state.addXP);
  const subscriptionPlanId = useProgressionStore((state) => state.subscriptionPlanId);

  // States
  const [loading, setLoading] = useState(true);
  const [exams, setExams] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [studentPlan, setStudentPlan] = useState("free");
  const [studentGrade, setStudentGrade] = useState("12. Sınıf");

  const [activeExam, setActiveExam] = useState<any>(null);
  const [examStarted, setExamStarted] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(0); // seconds

  const [result, setResult] = useState<any>(null);
  const [activeQuestions, setActiveQuestions] = useState<any[]>(MOCK_QUESTIONS);

  // Accordion Expand State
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

  const mockExams = [
    { id: "ex-1", title: "AYT Matematik Limit-Türev Hız Testi", duration: 15, questionsCount: 4, points: 100, difficulty: "Orta", course_id: "c-1", section_id: "s-1" },
    { id: "ex-2", title: "AYT Trigonometri Genel Deneme", duration: 30, questionsCount: 10, points: 250, difficulty: "Zor", course_id: "c-1", section_id: "s-1" },
    { id: "ex-3", title: "TYT Fizik Madde ve Özellikleri Tarama", duration: 15, questionsCount: 4, points: 100, difficulty: "Orta", course_id: "c-2", section_id: "s-3" },
    { id: "ex-4", title: "9. Sınıf Üslü ve Köklü Sayılar Sınavı", duration: 15, questionsCount: 4, points: 100, difficulty: "Orta", course_id: "c-3", section_id: "s-5" }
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
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // Fetch student profile details (grade & plan)
        const { data: profile } = await supabase
          .from('profiles')
          .select('subscription_plan_id, grade')
          .eq('id', user.id)
          .single();

        let plan = subscriptionPlanId || "free";
        let grade = "12. Sınıf";
        if (profile) {
          plan = profile.subscription_plan_id || subscriptionPlanId || "free";
          grade = profile.grade || "12. Sınıf";
        }
        setStudentPlan(plan);
        setStudentGrade(grade);

        // Fetch courses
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

        // Auto expand first course
        const studentCourses = mappedCourses.filter(c => c.grade === grade);
        if (studentCourses.length > 0) {
          setExpandedCourseIds([studentCourses[0].id]);
        }

        // Fetch published exams from DB
        const { data: dbExams } = await supabase
          .from('exams')
          .select('*')
          .eq('is_published', true);

        const dbMapped = (dbExams || []).map((e: any) => ({
          id: e.id,
          title: e.title,
          duration: e.duration_minutes || 15,
          questionsCount: 4,
          points: 100,
          difficulty: "Orta",
          course_id: e.course_id || "c-1",
          section_id: e.section_id || (mappedCourses.find(c => c.id === e.course_id)?.sections?.[0]?.id) || "s-1"
        }));

        // Fetch from shared localStorage dynamic list (Admin & Student sync)
        const localEx = localStorage.getItem("dyn_exams");
        const parsedLocal = localEx ? JSON.parse(localEx) : [];
        const localMapped = parsedLocal
          .filter((e: any) => e.is_published)
          .map((e: any) => ({
            id: e.id,
            title: e.title,
            duration: e.duration || 15,
            questionsCount: 4,
            points: 100,
            difficulty: "Orta",
            course_id: e.course_id || "c-1",
            section_id: e.section_id || "s-1"
          }));

        const merged = [...dbMapped, ...localMapped, ...mockExams];
        const unique = merged.filter((val, index, self) => 
          index === self.findIndex(t => t.title === val.title)
        );

        setExams(unique);
      } catch (err) {
        console.error("Error loading exams on student side:", err);
        setCourses(mockCourses);
        setExams(mockExams);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Timer Effect
  useEffect(() => {
    if (!examStarted || examFinished) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFinishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [examStarted, examFinished]);

  // Subscription Eligibility Checking
  const checkCourseEligibility = (reqPlanId: string) => {
    if (!reqPlanId || reqPlanId === "free" || reqPlanId === "all") return true;
    if (studentPlan === "plan-premium" || studentPlan === "plan-vip") return true;
    if (studentPlan === "plan-ayt" && (reqPlanId === "plan-tyt" || reqPlanId === "plan-ayt")) return true;
    if (studentPlan === "plan-tyt" && reqPlanId === "plan-tyt") return true;
    if (studentPlan === "plan-camp" && reqPlanId === "plan-camp") return true;
    return studentPlan === reqPlanId;
  };

  const handleStartExam = (exam: any) => {
    setActiveExam(exam);
    
    // Resolve dynamic questions from loaded exam state
    const fullExam = exams.find(e => e.id === exam.id);
    const dynamicQs = (fullExam?.questions && fullExam.questions.length > 0) 
      ? fullExam.questions 
      : (exam.questions && exam.questions.length > 0)
        ? exam.questions
        : MOCK_QUESTIONS;

    const mappedQs = dynamicQs.map((q: any, i: number) => ({
      id: q.id || `q-${i}`,
      type: q.type || "multiple-choice",
      subject: q.subject || exam.category || "Genel Konu",
      content: q.content,
      qImageUrl: q.qImageUrl || null,
      optImageUrls: q.optImageUrls || null,
      options: q.options || ["A", "B", "C", "D"],
      correctAnswer: q.correctAnswer,
      solution: q.solution || "Detaylı çözüm açıklaması öğretmen tarafından eklenmiştir."
    }));

    setActiveQuestions(mappedQs);
    setExamStarted(true);
    setExamFinished(false);
    setCurrentIdx(0);
    setAnswers({});
    setFlagged([]);
    setTimeLeft(exam.duration * 60);
  };

  const toggleFlag = (id: string) => {
    setFlagged(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectOption = (option: string) => {
    setAnswers(prev => ({ ...prev, [activeQuestions[currentIdx].id]: option }));
  };

  const handleFinishExam = () => {
    setExamFinished(true);
    let correct = 0;
    let wrong = 0;
    let blank = 0;

    activeQuestions.forEach(q => {
      const ans = answers[q.id];
      const qType = q.type || "multiple-choice";
      if (!ans || ans.trim() === "") blank++;
      else if (qType === "open-ended") {
        if (ans.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()) correct++;
        else wrong++;
      } else {
        if (ans === q.correctAnswer) correct++;
        else wrong++;
      }
    });

    const successRate = Math.round((correct / activeQuestions.length) * 100);
    const xpEarned = correct * 25;
    addXP(xpEarned);

    setResult({
      correct,
      wrong,
      blank,
      successRate,
      xpEarned,
      pointsEarned: correct * 10
    });
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const toggleCourseExpand = (courseId: string) => {
    setExpandedCourseIds(prev => 
      prev.includes(courseId) ? prev.filter(id => id !== courseId) : [...prev, courseId]
    );
  };

  // Filter courses by student's grade first
  const studentFilteredCourses = courses.filter(course => course.grade === studentGrade);

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[180px] opacity-15 pointer-events-none bg-indigo-500" />

      {/* Show regular layout if exam hasn't started */}
      {!examStarted && <TopHeader role="student" />}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* VIEW 1: Available Exams Selection */}
        {!examStarted && (
          <>
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  <FileText className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-white uppercase tracking-wider">Sınav Merkezi</h1>
                  <p className="text-slate-400 text-sm">Kaydolduğunuz derslere ait deneme sınavlarına katılın, düzeyinizdeki yerinizi alın.</p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-[#0b0f24] border border-white/5 p-2.5 rounded-2xl text-xs text-slate-350">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Sınıf Seviyeniz: <strong className="text-white">{studentGrade}</strong></span>
              </div>
            </div>

            {/* Warning / Recommendations Card */}
            <div className="bg-indigo-500/10 border border-indigo-500/25 p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-white text-sm uppercase tracking-wider">Önemli Sınav Kuralları</h4>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1 font-semibold">
                    Süre başladığı andan itibaren duraklatılamaz. Sınav esnasında sekme değiştirmek veya kapatmak sınavınızı iptal edebilir. Lütfen hazırlıklı bir şekilde başlayın.
                  </p>
                </div>
              </div>
            </div>

            {/* Course Accordion list on Student Side */}
            <div className="flex flex-col gap-6">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">{studentGrade} Aktif Kurs Denemeleri</h3>
              
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
                  <span className="text-xs font-semibold">Kurslar yükleniyor...</span>
                </div>
              ) : studentFilteredCourses.length === 0 ? (
                <div className="text-center py-12 bg-[#0b0f24] border border-white/5 rounded-3xl text-slate-500 font-bold text-xs">
                  Şu an için sınıf seviyenizde tanımlanmış aktif bir kurs bulunmuyor.
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {studentFilteredCourses.map(course => {
                    const isEligible = checkCourseEligibility(course.subscription_plan_id);
                    const courseExams = exams.filter(e => e.course_id === course.id);
                    const isExpanded = expandedCourseIds.includes(course.id);

                    return (
                      <div 
                        key={course.id} 
                        className={`bg-[#0b0f24] border rounded-3xl overflow-hidden transition-all shadow-2xl relative ${
                          isEligible ? 'border-white/5' : 'border-red-500/10'
                        }`}
                      >
                        {/* Access Gate Lock Overlay for entire Course */}
                        {!isEligible && (
                          <div className="absolute inset-0 bg-black/85 backdrop-blur-[4px] z-20 flex flex-col items-center justify-center text-center p-6 animate-in fade-in duration-300">
                            <div className="w-12 h-12 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 mb-3 shadow-lg shadow-red-500/10">
                              <Lock className="w-5 h-5" />
                            </div>
                            <h4 className="font-extrabold text-white text-sm uppercase tracking-wide">KURS SINAVLARI KİLİTLİ</h4>
                            <p className="text-xs text-slate-400 max-w-[320px] mt-1.5 leading-relaxed font-semibold">
                              <strong>"{course.title}"</strong> sınavlarına katılmak için <strong className="text-cyan-400">{planNames[course.subscription_plan_id]}</strong> sahibi olmalısınız.
                            </p>
                            <a href="/ogrenci/abonelik" className="mt-4">
                              <Button className="bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs uppercase px-5 py-2.5 rounded-xl shadow-lg shadow-indigo-600/15 flex items-center gap-1.5">
                                ⚡ Aboneliği Yükselt
                              </Button>
                            </a>
                          </div>
                        )}

                        {/* Accordion Head */}
                        <div 
                          onClick={() => toggleCourseExpand(course.id)}
                          className="p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 cursor-pointer hover:bg-slate-900/40 transition-colors border-b border-white/5"
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5 animate-pulse">
                              <BookOpen className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[9px] font-black bg-cyan-950/20 text-cyan-400 border border-cyan-800/30 px-2 py-0.5 rounded uppercase tracking-wider">
                                {course.grade}
                              </span>
                              <h3 className="text-sm font-black text-white mt-1 uppercase tracking-wide">{course.title}</h3>
                              <p className="text-slate-500 text-xs mt-0.5">Öğretmen: <span className="text-slate-400 font-semibold">{course.teacher_name}</span></p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 ml-14 md:ml-0">
                            <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-950/30 px-3 py-1.5 rounded-lg border border-indigo-900/30">
                              {courseExams.length} SINAV MEVCUT
                            </span>
                            {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-500" /> : <ChevronRight className="w-5 h-5 text-slate-500" />}
                          </div>
                        </div>

                        {/* Accordion Content: Müfredat Bölümleri bazlı sınav listesi */}
                        {isExpanded && (
                          <div className="p-6 bg-slate-950/30 flex flex-col gap-6 animate-in slide-in-from-top-1 duration-200">
                            {(!course.sections || course.sections.length === 0) ? (
                              <div className="text-center py-6 text-xs text-slate-500 italic">
                                Bu ders için henüz aktif bir müfredat planı veya sınav bulunmuyor.
                              </div>
                            ) : (
                              course.sections.map((section: any) => {
                                const sectionExams = courseExams.filter(e => e.section_id === section.id);
                                return (
                                  <div key={section.id} className="bg-[#050814]/65 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
                                    {/* Section title */}
                                    <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest border-b border-white/5 pb-2">
                                      📁 {section.title}
                                    </h4>

                                    {/* Section Exams */}
                                    {sectionExams.length === 0 ? (
                                      <div className="text-[10px] text-slate-600 italic py-2">
                                        Bu konu başlığı altında henüz sınav tanımlanmadı.
                                      </div>
                                    ) : (
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {sectionExams.map(exam => (
                                          <div key={exam.id} className="bg-[#050814] border border-white/5 hover:border-indigo-500/20 rounded-2xl p-4 flex flex-col justify-between transition-all group shadow-md">
                                            <div>
                                              <div className="flex justify-between items-center mb-3">
                                                <span className="text-[8px] font-black bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full uppercase tracking-widest">
                                                  {exam.type} FORMATI
                                                </span>
                                                <span className="text-[9px] text-slate-500 font-bold flex items-center gap-1">
                                                  <Clock className="w-3 h-3" /> {exam.duration} Dakika
                                                </span>
                                              </div>
                                              <h5 className="font-extrabold text-white text-xs uppercase tracking-wide leading-tight group-hover:text-indigo-400 transition-colors">{exam.title}</h5>
                                              
                                              <div className="flex items-center gap-2.5 text-[9px] font-bold text-slate-500 mt-2 mb-4">
                                                <span>{exam.questionsCount || 4} Soru</span>
                                                <span className="w-1 h-1 rounded-full bg-slate-700" />
                                                <span>{exam.points || 100} Puan</span>
                                                <span className="w-1 h-1 rounded-full bg-slate-700" />
                                                <span className="text-[8px] text-cyan-400">{exam.category || "Matematik"}</span>
                                              </div>
                                            </div>

                                            <Button 
                                              onClick={() => handleStartExam(exam)}
                                              className="w-full py-2.5 text-[10px] font-black uppercase tracking-widest bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer"
                                            >
                                              Sınavı Başlat
                                            </Button>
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
              )}
            </div>
          </>
        )}

        {/* VIEW 2: Active Timed Testing HUD */}
        {examStarted && !examFinished && (
          <div className="flex flex-col gap-6 -mt-8">
            
            {/* Exam Header HUD */}
            <div className="bg-[#0a0f24]/90 backdrop-blur-xl border border-white/10 p-5 rounded-3xl flex justify-between items-center shadow-2xl relative z-20">
              <div>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Aktif Deneme</span>
                <h3 className="font-extrabold text-white text-base md:text-lg leading-tight">{activeExam.title}</h3>
              </div>

              {/* Countdown counter */}
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/25 px-5 py-3 rounded-2xl">
                <Clock className="w-5 h-5 text-red-500 animate-pulse" />
                <span className="text-lg font-black font-mono text-white">{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Test Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Left Column: Solved Question Area (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 flex flex-col justify-between min-h-[360px]">
                  
                  {/* Subject and bookmark */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-3 py-1.5 rounded-full border border-indigo-500/20">
                      Konu: {activeQuestions[currentIdx].subject}
                    </span>
                    <button 
                      onClick={() => toggleFlag(activeQuestions[currentIdx].id)}
                      className={`flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border transition-all ${
                        flagged.includes(activeQuestions[currentIdx].id) 
                          ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' 
                          : 'bg-slate-950/80 border-white/5 text-slate-500'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" /> İşaretle / Kaldır
                    </button>
                  </div>

                  {/* Question Content */}
                  <div className="flex-1 mb-8">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">Soru {currentIdx + 1} / {activeQuestions.length}</span>
                    <h2 className="text-lg md:text-xl font-bold text-white mt-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: activeQuestions[currentIdx].content }} />
                    {activeQuestions[currentIdx].qImageUrl && (
                      <img src={activeQuestions[currentIdx].qImageUrl} alt="Soru Görseli" className="max-h-64 object-contain rounded-2xl border border-white/10 mt-4 shadow-2xl bg-slate-950/40 p-2" />
                    )}
                  </div>

                  {/* Option Buttons or Open-ended Input */}
                  {(activeQuestions[currentIdx].type === "open-ended") ? (
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Cevabınızı Klavyeden Yazın</label>
                      <input 
                        type="text"
                        value={answers[activeQuestions[currentIdx].id] || ""}
                        onChange={(e) => handleSelectOption(e.target.value)}
                        placeholder="Cevabınızı buraya yazın..."
                        className="bg-slate-950 border border-white/10 rounded-2xl p-5 text-white font-semibold text-sm focus:outline-none focus:border-indigo-500 w-full shadow-inner"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeQuestions[currentIdx].options.map((option: string, idx: number) => {
                        const isSelected = answers[activeQuestions[currentIdx].id] === option;
                        const optImages = activeQuestions[currentIdx].optImageUrls;
                        const optImg = optImages && optImages[idx];
                        return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(option)}
                            className={`w-full p-5 rounded-2xl border-2 text-left font-bold text-sm transition-all duration-200 flex flex-col justify-between gap-3 ${
                              isSelected 
                                ? 'bg-indigo-500/10 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.2)] text-indigo-400 scale-[1.01]' 
                                : 'bg-slate-950 border-white/5 text-slate-300 hover:border-white/20'
                            }`}
                          >
                            {optImg && (
                              <img src={optImg} alt={`Seçenek ${String.fromCharCode(65 + idx)} Görseli`} className="w-full h-32 object-cover rounded-xl border border-white/10 mb-2" />
                            )}
                            <div className="flex justify-between items-center w-full">
                              <span>{option}</span>
                              <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/10 shrink-0 flex items-center justify-center text-[10px] font-bold text-slate-500">
                                {String.fromCharCode(65 + idx)}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* Question Nav Buttons */}
                <div className="flex justify-between items-center">
                  <Button 
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx(prev => prev - 1)}
                    className="border-slate-800 text-slate-400"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" /> Önceki Soru
                  </Button>
                  
                  {currentIdx === activeQuestions.length - 1 ? (
                    <Button 
                      onClick={handleFinishExam}
                      className="bg-red-600 hover:bg-red-700 shadow-xl shadow-red-600/10"
                    >
                      Sınavı Bitir
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => setCurrentIdx(prev => prev + 1)}
                    >
                      Sonraki Soru <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Right Column: Question Navigator Matrix */}
              <Card padding="md" className="bg-[#0b0f24] border-white/5 shadow-2xl flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6">Sınav Navigasyonu</h3>
                  
                  <div className="grid grid-cols-4 gap-3">
                    {activeQuestions.map((q, idx) => {
                      const isAnswered = !!answers[q.id];
                      const isFlagged = flagged.includes(q.id);
                      const isCurrent = currentIdx === idx;
                      
                      let btnBg = "bg-slate-950 border-white/5 text-slate-500";
                      if (isCurrent) btnBg = "bg-indigo-500/20 border-indigo-500 text-indigo-400";
                      else if (isFlagged) btnBg = "bg-amber-500/20 border-amber-500/30 text-amber-400";
                      else if (isAnswered) btnBg = "bg-emerald-500/20 border-emerald-500/30 text-emerald-400";

                      return (
                        <button
                          key={q.id}
                          onClick={() => setCurrentIdx(idx)}
                          className={`aspect-square rounded-xl font-mono font-black text-xs border flex items-center justify-center transition-all ${btnBg}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-6 mt-8 space-y-3 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-emerald-500/20 border border-emerald-500/30" />
                    <span>Çözüldü</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-amber-500/20 border border-amber-500/30" />
                    <span>İşaretlendi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded bg-slate-950 border border-white/5" />
                    <span>Boş</span>
                  </div>
                </div>
              </Card>

            </div>

          </div>
        )}

        {/* VIEW 3: Final Results Analysis Dashboard */}
        {examStarted && examFinished && result && (
          <div className="flex flex-col gap-10">
            
            {/* Header Result Card */}
            <div className="bg-slate-900/60 border border-white/5 p-8 rounded-3xl text-center relative overflow-hidden shadow-2xl flex flex-col items-center">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-20 bg-emerald-500 pointer-events-none" />
              
              <Award className="w-20 h-20 text-emerald-400 mb-6 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase tracking-widest mb-2">SINAV TAMAMLANDI!</h1>
              <p className="text-slate-400 text-sm font-semibold max-w-lg mb-8">
                Performans raporunuz yapay zeka tarafından işlendi. Kazanılan puanlar profilinize yansıtıldı.
              </p>

              {/* Stats Block */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-3xl mb-8">
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Başarı Oranı</span>
                  <span className="text-xl font-black text-emerald-400">% {result.successRate}</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Kazanılan XP</span>
                  <span className="text-xl font-black text-cyan-400">+{result.xpEarned} XP</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Doğru / Yanlış</span>
                  <span className="text-xl font-black text-white">{result.correct} D / {result.wrong} Y</span>
                </div>
                <div className="bg-slate-950 p-4 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">Boş Soru</span>
                  <span className="text-xl font-black text-amber-400">{result.blank} Boş</span>
                </div>
              </div>

              <div className="flex gap-4">
                <Button 
                  onClick={() => setExamStarted(false)} 
                  variant="outline" 
                  className="border-slate-800 text-slate-400"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Sınav Merkezine Dön
                </Button>
                
                <Button 
                  onClick={() => handleStartExam(activeExam)}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <RefreshCw className="w-4 h-4 mr-2" /> Tekrar Çöz
                </Button>
              </div>
            </div>

            {/* solutions */}
            <div>
              <h3 className="text-xl font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Sınav Soruları Çözüm Analizleri
              </h3>
              
              <div className="space-y-6">
                {activeQuestions.map((q, idx) => {
                  const studentAns = answers[q.id];
                  const qType = q.type || "multiple-choice";
                  const isCorrect = qType === "open-ended"
                    ? (studentAns?.trim().toLowerCase() === q.correctAnswer?.trim().toLowerCase())
                    : (studentAns === q.correctAnswer);
                  
                  return (
                    <div key={q.id} className="bg-slate-900/30 border border-white/5 rounded-3xl p-6 md:p-8">
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <div>
                          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">SORU {idx + 1} - {q.subject}</span>
                          <h4 className="font-bold text-white text-base md:text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: q.content }} />
                          {q.qImageUrl && (
                            <img src={q.qImageUrl} alt="Soru Görseli" className="max-h-48 object-contain rounded-xl border border-white/10 mt-3 shadow-lg bg-slate-950/40 p-2" />
                          )}
                        </div>
                        {isCorrect ? (
                          <span className="text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                            <CheckCircle className="w-3.5 h-3.5" /> DOĞRU
                          </span>
                        ) : (
                          <span className="text-[10px] font-black bg-red-500/10 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-full shrink-0 flex items-center gap-1 uppercase tracking-widest">
                            <XCircle className="w-3.5 h-3.5" /> YANLIŞ / BOŞ
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="p-4 bg-slate-950/60 rounded-2xl border border-white/5 text-xs font-bold">
                          <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">Cevabınız</span>
                          <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{studentAns || "Boş Bırakıldı"}</span>
                        </div>
                        <div className="p-4 bg-slate-950/60 rounded-2xl border border-white/5 text-xs font-bold">
                          <span className="text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">Doğru Cevap</span>
                          <span className="text-emerald-400">{q.correctAnswer}</span>
                        </div>
                      </div>

                      <div className="bg-indigo-500/5 border border-indigo-500/15 p-5 rounded-2xl text-xs font-semibold leading-relaxed">
                        <span className="text-indigo-400 font-black uppercase tracking-wider text-[10px] block mb-2">Çözüm Açıklaması</span>
                        <p className="text-slate-300">{q.solution}</p>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </main>
  );
}
