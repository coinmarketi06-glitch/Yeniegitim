"use client";

import { BarChart3, TrendingUp, BrainCircuit, Sparkles } from "lucide-react";
import Link from "next/link";
import { useAnalyticsData } from "../api/queries";
import { Card, CardContent } from "@/components/ui/Card";
import { StatWidget } from "@/features/dashboard";

export function AnalyticsDashboard() {
  const { data, isLoading, error } = useAnalyticsData();

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-12 h-12 animate-spin rounded-full border-4 border-cyan-500 border-t-transparent" />
        <p className="font-bold text-lg animate-pulse tracking-wide text-cyan-300">
          Kişisel Performans Analizi Hesaplanıyor...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return <div className="text-center text-red-500 mt-20">Veriler yüklenirken hata oluştu.</div>;
  }

  const { overallSuccess, totalSolved, totalStudyTime, rankPercentile, subjects, recentExams, aiCoach } = data;

  return (
    <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32">
      {/* Page Title */}
      <div className="flex items-center gap-4 mb-2">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 flex items-center justify-center border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-wider">Performans Analizi</h1>
          <p className="text-slate-400 text-sm">Yapay zeka destekli detaylı gelişim raporun.</p>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatWidget 
          title="Genel Başarı" 
          value={`%${overallSuccess}`} 
          icon={<TrendingUp />} 
          colorTheme="emerald" 
        />
        <StatWidget 
          title="Çözülen Soru" 
          value={totalSolved.toLocaleString('tr-TR')} 
          icon={<BrainCircuit />} 
          colorTheme="amber" 
        />
        <StatWidget 
          title="Çalışma Süresi" 
          value={totalStudyTime} 
          icon={<BarChart3 />} 
          colorTheme="cyan" 
        />
        <StatWidget 
          title="Türkiye Geneli" 
          value={rankPercentile} 
          icon={<Sparkles />} 
          colorTheme="indigo" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Subjects Progress Bar Chart */}
        <Card padding="lg" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold uppercase tracking-wider flex items-center gap-2 text-white">
              <BrainCircuit className="w-5 h-5 text-cyan-400" /> Konu Hakimiyeti
            </h3>
          </div>
          
          <div className="space-y-6">
            {subjects.map((subject: any, idx: number) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-white/5 shadow-inner">
                  <span className="text-xl">{subject.icon}</span>
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-bold text-slate-200">{subject.name}</span>
                    <span className="text-xs font-bold text-slate-400">% {subject.score}</span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-white/5 relative">
                    <div 
                      className={`absolute top-0 bottom-0 left-0 rounded-full ${subject.color} transition-all duration-1000 shadow-[0_0_15px_currentColor]`} 
                      style={{ width: `${subject.score}%` }} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* AI Insights & Recent Exams */}
        <div className="flex flex-col gap-6">
          
          {/* Warning / Focus Card */}
          <Card padding="md" className="bg-orange-500/10 border-orange-500/30 hover:border-orange-500/50 relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-orange-500/20 rounded-full blur-2xl" />
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
              </div>
              <h3 className="font-bold text-orange-400 uppercase tracking-widest text-sm">{aiCoach.title}</h3>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed mb-6 relative z-10">
              {aiCoach.message}
            </p>
            <Link 
              href={aiCoach.quizId ? `/ogrenci/savas?quizId=${aiCoach.quizId}` : `/ogrenci/savas`}
              className="inline-flex items-center justify-center w-full px-4 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold uppercase tracking-widest transition-all duration-300 shadow-[0_4px_20px_rgba(249,115,22,0.3)] hover:shadow-[0_4px_25px_rgba(249,115,22,0.5)] active:scale-95 animate-bounce-subtle relative z-10"
            >
              Telafi Görevini Başlat
            </Link>
          </Card>

          {/* Exams History */}
          <Card padding="md" className="flex-1 flex flex-col">
            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">Son Denemeler</h3>
            
            <div className="space-y-4 flex-1">
              {recentExams.map((exam: any) => (
                <div key={exam.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/40 border border-white/5 hover:bg-slate-900/80 hover:border-white/10 transition-all duration-300">
                  <div>
                    <span className="block font-bold text-slate-200 text-sm mb-1">{exam.name}</span>
                    <span className="text-xs text-slate-500">{exam.date}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-black text-sm ${exam.trend === 'up' ? 'text-emerald-400' : 'text-orange-400'}`}>
                      {exam.score}
                    </span>
                    {exam.trend === 'up' ? (
                      <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                        <TrendingUp className="w-3 h-3 text-emerald-400" />
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center border border-orange-500/30">
                        <TrendingUp className="w-3 h-3 text-orange-400 rotate-180" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}
