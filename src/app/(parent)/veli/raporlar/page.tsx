"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { FileText, Printer, Download, CalendarDays, TrendingUp, CheckCircle2, AlertTriangle, Sparkles, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/Button";

import { useState, useEffect } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { FileText, Printer, CalendarDays, TrendingUp, Sparkles, BrainCircuit, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/utils/supabase/client";

const months = [
  { id: 1, name: "Mayıs 2026", status: "active" },
  { id: 2, name: "Nisan 2026", status: "past" },
  { id: 3, name: "Mart 2026", status: "past" }
];

function generateAIEvaluation(categoriesList: any[], overallSuccess: number, studentName: string) {
  const strong = categoriesList.filter(c => c.score >= 70).map(c => c.name);
  const weak = categoriesList.filter(c => c.score < 70).map(c => c.name);

  let strongText = strong.length > 0 ? strong.join(" ve ") : "";
  let weakText = weak.length > 0 ? weak.join(" ve ") : "";

  if (overallSuccess >= 80) {
    return `${studentName} bu ay platformda olağanüstü bir azim ve konsantrasyon sergiledi. ` +
      (strongText ? `Özellikle ${strongText} konularında gösterdiği üstün başarı takdire şayandır. ` : "") +
      `Soru çözümlerinde yakaladığı yüksek başarı oranı akademik potansiyelinin en büyük kanıtıdır. ` +
      `Önümüzdeki dönemde bu ivmesini koruması ve yeni konularla seviyesini daha da yukarı taşıması önerilir. Harika bir gelişim süreci!`;
  } else if (overallSuccess >= 60) {
    return `${studentName} bu ay dengeli ve düzenli bir çalışma programı yürüttü. ` +
      (strongText ? `Özellikle ${strongText} branşlarında güçlü bir performans ortaya koydu. ` : "") +
      (weakText ? `Ancak ${weakText} derslerinde bazı konu eksiklikleri göze çarpıyor. ` : "") +
      `Bu eksikleri gidermek adına önümüzdeki haftalarda hedeflenmiş telafi testleri çözmesi ve yanlış yaptığı soruları tekrar incelemesi faydalı olacaktır. Genel gidişat oldukça olumludur.`;
  } else {
    return `${studentName} bu ay platformda çalışma alışkanlıklarını güçlendirme aşamasındaydı. ` +
      (weakText ? `Bilhassa ${weakText} konularında zorlandığı ve ek pratik yapması gerektiği görülüyor. ` : "") +
      (strongText ? `Diğer yandan ${strongText} alanındaki çabası umut vericidir. ` : "") +
      `Akademik başarısını artırmak için önümüzdeki dönemde sayısal branşlarda konu tekrarlarına odaklanması, düzenli soru çözmesi ve gerekirse rehberlik servisimizden birebir görüşme talep etmesi önemle tavsiye edilir.`;
  }
}

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [student, setStudent] = useState<any>({
    name: "Ali Yılmaz",
    grade: "9. Sınıf / Sayısal",
    league: "Altın Lig",
    streak: 14,
    level: 10
  });

  const [stats, setStats] = useState<any>({
    questionsSolved: 1240,
    platformHours: "32 Saat",
    successRate: 78
  });

  const [categoriesList, setCategoriesList] = useState<any[]>([
    { name: "Tarih", score: 95, colorClass: "bg-emerald-500", textClass: "text-emerald-600" },
    { name: "Matematik", score: 65, colorClass: "bg-amber-500", textClass: "text-amber-600" },
    { name: "Fizik", score: 40, colorClass: "bg-red-500", textClass: "text-red-600" }
  ]);

  const [aiEvaluation, setAiEvaluation] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function loadReportData() {
      setIsLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        const { data: currentProfile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        let targetStudent = null;
        if (currentProfile) {
          if (currentProfile.role === 'student' || currentProfile.role === 'Öğrenci' || currentProfile.role === 'ogrenci') {
            targetStudent = currentProfile;
          } else {
            const { data: students } = await supabase
              .from('profiles')
              .select('*')
              .in('role', ['student', 'Öğrenci', 'ogrenci'])
              .limit(1);
            if (students && students.length > 0) {
              targetStudent = students[0];
            }
          }
        }

        if (targetStudent) {
          const studentInfo = {
            name: targetStudent.full_name || "Ali Yılmaz",
            grade: targetStudent.grade || "9. Sınıf / Sayısal",
            league: targetStudent.league || (targetStudent.xp > 5000 ? "Altın Lig" : "Gümüş Lig"),
            streak: targetStudent.streak || 14,
            level: targetStudent.level || Math.max(1, Math.floor((targetStudent.xp || 0) / 1000) + 1)
          };
          setStudent(studentInfo);

          const { data: quizAttempts } = await supabase
            .from('quiz_attempts')
            .select('*')
            .eq('user_id', targetStudent.id);

          if (quizAttempts && quizAttempts.length > 0) {
            const totalSeconds = quizAttempts.reduce((sum, att) => sum + (att.time_spent_seconds || 0), 0);
            const hours = Math.round(totalSeconds / 3600);
            const displayHours = hours > 0 ? `${hours} Saat` : "1 Saat";

            const attemptIds = quizAttempts.map(a => a.id);
            const { data: answers } = await supabase
              .from('answers')
              .select('is_correct, question_id')
              .in('attempt_id', attemptIds);

            if (answers && answers.length > 0) {
              const totalSolved = answers.length;
              const correctCount = answers.filter(a => a.is_correct).length;
              const successRatio = Math.round((correctCount / totalSolved) * 100);

              setStats({
                questionsSolved: totalSolved,
                platformHours: displayHours,
                successRate: successRatio
              });

              // Kategori ve ders eşleşmesi
              const [ { data: categories }, { data: topics }, { data: quizzes }, { data: questions } ] = await Promise.all([
                supabase.from('categories').select('id, name'),
                supabase.from('topics').select('id, category_id'),
                supabase.from('quizzes').select('id, topic_id'),
                supabase.from('questions').select('id, quiz_id')
              ]);

              if (categories && topics && quizzes && questions) {
                const quizToCategoryId = quizzes.reduce((acc: any, q: any) => {
                  const topic = topics.find((t: any) => t.id === q.topic_id);
                  acc[q.id] = topic ? topic.category_id : null;
                  return acc;
                }, {});

                const questionToCategoryName = questions.reduce((acc: any, q: any) => {
                  const catId = quizToCategoryId[q.quiz_id];
                  const cat = categories.find((c: any) => c.id === catId);
                  acc[q.id] = cat ? cat.name : 'Genel Alan';
                  return acc;
                }, {});

                const categoryStats: any = {};
                answers.forEach((ans: any) => {
                  const catName = questionToCategoryName[ans.question_id] || 'Genel Alan';
                  if (!categoryStats[catName]) {
                    categoryStats[catName] = { correct: 0, total: 0 };
                  }
                  categoryStats[catName].total += 1;
                  if (ans.is_correct) {
                    categoryStats[catName].correct += 1;
                  }
                });

                const formattedCats = Object.keys(categoryStats).map((catName) => {
                  const s = categoryStats[catName];
                  const score = Math.round((s.correct / s.total) * 100);
                  let colorClass = "bg-indigo-500";
                  let textClass = "text-indigo-600";
                  if (score >= 80) {
                    colorClass = "bg-emerald-500";
                    textClass = "text-emerald-600";
                  } else if (score >= 50) {
                    colorClass = "bg-amber-500";
                    textClass = "text-amber-600";
                  } else {
                    colorClass = "bg-red-500";
                    textClass = "text-red-600";
                  }
                  return { name: catName, score, colorClass, textClass };
                });

                const finalCats = formattedCats.length > 0 ? formattedCats : [
                  { name: "Tarih", score: 95, colorClass: "bg-emerald-500", textClass: "text-emerald-600" },
                  { name: "Matematik", score: 65, colorClass: "bg-amber-500", textClass: "text-amber-600" },
                  { name: "Fizik", score: 40, colorClass: "bg-red-500", textClass: "text-red-600" }
                ];
                setCategoriesList(finalCats);
                setAiEvaluation(generateAIEvaluation(finalCats, successRatio, studentInfo.name));
              } else {
                useFallbackEvaluation(successRatio, studentInfo.name);
              }
            } else {
              useFallbackEvaluation(78, studentInfo.name);
            }
          } else {
            useFallbackEvaluation(78, studentInfo.name);
          }
        }
      } catch (error) {
        console.error("Error loading report metrics:", error);
      } finally {
        setIsLoading(false);
      }

      function useFallbackEvaluation(overall: number, name: string) {
        const fallCats = [
          { name: "Tarih", score: 95, colorClass: "bg-emerald-500", textClass: "text-emerald-600" },
          { name: "Matematik", score: 65, colorClass: "bg-amber-500", textClass: "text-amber-600" },
          { name: "Fizik", score: 40, colorClass: "bg-red-500", textClass: "text-red-600" }
        ];
        setAiEvaluation(generateAIEvaluation(fallCats, overall, name));
      }
    }

    loadReportData();
  }, [supabase]);

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[80vh] text-slate-400">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-400 mb-4" />
        <p className="font-semibold text-lg animate-pulse">Gelişim Raporları Hazırlanıyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505]">
      
      {/* TopHeader hidden on print */}
      <div className="print:hidden">
        <TopHeader role="parent" />
      </div>

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col md:flex-row gap-8 pb-32 print:p-0 print:pb-0">
        
        {/* Left Sidebar: Archive (Hidden on Print) */}
        <div className="w-full md:w-80 shrink-0 print:hidden flex flex-col gap-6">
          
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <FileText className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Karneler</h1>
              <p className="text-slate-400 text-sm">Gelişim Raporu Arşivi</p>
            </div>
          </div>

          <div className="bg-slate-900 border border-white/5 rounded-3xl p-6 shadow-xl">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Rapor Dönemleri</h3>
            <div className="space-y-3">
              {months.map((month) => (
                <button
                  key={month.id}
                  onClick={() => setSelectedMonth(month.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
                    selectedMonth === month.id 
                    ? 'bg-indigo-900/30 border-indigo-500 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                    : 'bg-slate-950 border-white/5 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <CalendarDays className="w-5 h-5" />
                    <span className="font-bold">{month.name}</span>
                  </div>
                  {month.status === "active" && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <Button 
            onClick={handlePrint}
            className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold uppercase tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.3)]"
          >
            <Printer className="w-5 h-5 mr-3" /> Raporu PDF Kaydet
          </Button>
          <p className="text-xs text-slate-500 text-center px-4">
            "Kaydet" butonuna bastıktan sonra hedef olarak "PDF olarak kaydet" seçeneğini işaretleyiniz.
          </p>

        </div>

        {/* Right Area: A4 Printable Report Page */}
        <div className="flex-1 flex justify-center print:w-full print:block">
          
          {/* A4 Canvas Container */}
          <div className="w-full max-w-[210mm] min-h-[297mm] bg-white text-slate-900 p-10 md:p-14 shadow-2xl rounded-sm print:shadow-none print:m-0 print:p-0 print:w-[100%]">
            
            {/* Report Header */}
            <div className="border-b-4 border-indigo-900 pb-6 mb-8 flex justify-between items-end print:pb-4 print:mb-6">
              <div>
                <h2 className="text-4xl font-black text-indigo-950 uppercase tracking-tighter mb-2">Fetih Akademi</h2>
                <h3 className="text-2xl font-bold text-slate-600">Aylık Gelişim Karnesi</h3>
              </div>
              <div className="text-right">
                <span className="block font-bold text-slate-400 uppercase tracking-widest text-sm mb-1">Dönem</span>
                <span className="text-xl font-black text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-lg border border-indigo-100">
                  {months.find(m => m.id === selectedMonth)?.name || "Mayıs 2026"}
                </span>
              </div>
            </div>

            {/* Student Identity */}
            <div className="flex gap-8 mb-10 bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <div className="flex-1">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Öğrenci Adı Soyadı</span>
                <span className="text-xl font-black text-slate-800">{student.name}</span>
              </div>
              <div className="flex-1">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Sınıf & Şube</span>
                <span className="text-xl font-black text-slate-800">{student.grade}</span>
              </div>
              <div className="flex-1">
                <span className="block text-xs font-bold text-slate-400 uppercase mb-1">Güncel Lig</span>
                <span className="text-xl font-black text-amber-600 flex items-center gap-1">{student.league}</span>
              </div>
            </div>

            {/* Performance Grid */}
            <h4 className="text-lg font-black text-indigo-950 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-200 pb-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> Genel İstatistikler
            </h4>
            
            <div className="grid grid-cols-3 gap-6 mb-12">
              <div className="text-center p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                <span className="block text-3xl font-black text-emerald-600 mb-2">{stats.questionsSolved}</span>
                <span className="text-sm font-bold text-emerald-800">Çözülen Soru</span>
              </div>
              <div className="text-center p-6 bg-cyan-50 rounded-2xl border border-cyan-100">
                <span className="block text-3xl font-black text-cyan-600 mb-2">{stats.platformHours}</span>
                <span className="text-sm font-bold text-cyan-800">Platform Süresi</span>
              </div>
              <div className="text-center p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
                <span className="block text-3xl font-black text-indigo-600 mb-2">%{stats.successRate}</span>
                <span className="text-sm font-bold text-indigo-800">Genel Başarı</span>
              </div>
            </div>

            {/* Subject Details */}
            <h4 className="text-lg font-black text-indigo-950 uppercase tracking-widest mb-4 flex items-center gap-2 border-b border-slate-200 pb-2">
              <BrainCircuit className="w-5 h-5 text-indigo-600" /> Ders Bazlı Analiz
            </h4>
            
            <div className="space-y-4 mb-12">
              {categoriesList.map((cat, index) => (
                <div key={index} className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200">
                  <span className="w-32 font-bold text-slate-700">{cat.name}</span>
                  <div className="flex-1 h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full ${cat.colorClass}`} style={{ width: `${cat.score}%` }} />
                  </div>
                  <span className={`font-black w-12 text-right ${cat.textClass}`}>%{cat.score}</span>
                </div>
              ))}
            </div>

            {/* AI Academic Evaluation */}
            <div className="bg-indigo-50/50 p-8 rounded-3xl border-2 border-indigo-100 relative">
              <div className="absolute top-0 right-0 -mr-4 -mt-4 w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center border-4 border-white">
                <Sparkles className="w-6 h-6 text-indigo-600" />
              </div>
              <h4 className="text-xl font-black text-indigo-900 mb-4">Akademik Değerlendirme (Yapay Zeka)</h4>
              <p className="text-slate-700 leading-relaxed font-medium">
                {aiEvaluation}
              </p>
            </div>

            {/* Footer */}
            <div className="mt-16 pt-8 border-t border-slate-200 text-center text-slate-400 text-xs font-semibold uppercase tracking-widest print:absolute print:bottom-10 print:left-0 print:right-0">
              Bu karne Fetih Akademi Eğitim Algoritmaları tarafından otomatik oluşturulmuştur.
            </div>

          </div>

        </div>

      </div>
    </main>
  );
}
