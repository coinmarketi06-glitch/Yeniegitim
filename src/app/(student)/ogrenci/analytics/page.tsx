"use client";

import { useState, useEffect } from "react";
import { 
  BarChart3, BrainCircuit, Sparkles, TrendingUp, Clock, Zap, BookOpen, ChevronRight, Target
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TopHeader } from "@/components/layout/TopHeader";
import { useProgressionStore } from "@/features/progression";

// Monthly study minutes for GitHub-style heatmap (53 columns x 7 rows)
// We will mock dynamic grids representing daily question solves or hours.
// Will be generated dynamically on client to avoid hydration mismatch

const SUBJECTS_MASTERY = [
  { name: "Matematik", rate: 58, color: "bg-orange-500", icon: "📐", totalQuestions: 480 },
  { name: "Tarih", rate: 85, color: "bg-emerald-500", icon: "📜", totalQuestions: 350 },
  { name: "Fizik", rate: 42, color: "bg-red-500", icon: "⚡", totalQuestions: 180 },
  { name: "Edebiyat", rate: 90, color: "bg-indigo-500", icon: "📚", totalQuestions: 240 },
  { name: "Coğrafya", rate: 72, color: "bg-cyan-500", icon: "🌍", totalQuestions: 150 }
];

export default function StudentAnalyticsPage() {
  const level = useProgressionStore((state) => state.level);
  const xp = useProgressionStore((state) => state.xp);
  const streak = useProgressionStore((state) => state.streak);

  const [activeTab, setActiveTab] = useState("week"); // week, month
  const [heatmapData, setHeatmapData] = useState<number[][]>(() => {
    const weeks = 28;
    const grid = [];
    for (let w = 0; w < weeks; w++) {
      grid.push(new Array(7).fill(0));
    }
    return grid;
  });

  useEffect(() => {
    // Generate actual random intensity only on the client side
    const weeks = 28;
    const grid = [];
    for (let w = 0; w < weeks; w++) {
      const weekDays = [];
      for (let d = 0; d < 7; d++) {
        const intensity = Math.random() > 0.35 ? Math.floor(Math.random() * 5) : 0;
        weekDays.push(intensity);
      }
      grid.push(weekDays);
    }
    setHeatmapData(grid);
  }, []);

  // Weekly study trend metrics (Custom SVG Chart)
  const studyTrend = [
    { label: "Pzt", val: 50 },
    { label: "Sal", val: 75 },
    { label: "Çar", val: 90 },
    { label: "Per", val: 45 },
    { label: "Cum", val: 80 },
    { label: "Cmt", val: 120 },
    { label: "Paz", val: 75 }
  ];

  // Intensity color map
  const getIntensityClass = (lvl: number) => {
    switch (lvl) {
      case 1: return "bg-emerald-900/40 border border-emerald-500/10";
      case 2: return "bg-emerald-700/60 border border-emerald-500/20";
      case 3: return "bg-emerald-500/80 border border-emerald-400/30";
      case 4: return "bg-emerald-400 border border-emerald-300/40 shadow-[0_0_10px_rgba(52,211,153,0.3)]";
      default: return "bg-slate-950 border border-white/5";
    }
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050814]">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-indigo-500" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[200px] opacity-15 pointer-events-none bg-emerald-500" />

      <TopHeader role="student" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-12 flex flex-col gap-10 pb-32 relative z-10">
        
        {/* Page Title */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 flex items-center justify-center border border-teal-500/50 shadow-[0_0_15px_rgba(20,184,166,0.3)]">
            <BarChart3 className="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white uppercase tracking-wider">İleri Analitik</h1>
            <p className="text-slate-400 text-sm">Gelişim trendleri, zayıf/güçlü konu analizleri ve yıllık çalışma yoğunluğu haritası.</p>
          </div>
        </div>

        {/* Top KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-teal-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Genel Başarı Oranı</span>
                <span className="text-2xl font-black text-white">% 74.8 <span className="text-xs text-emerald-400 font-bold">↑ %4.2</span></span>
              </div>
            </div>
          </div>
          {/* Card 2 */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-amber-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Toplam Çözülen Soru</span>
                <span className="text-2xl font-black text-white">1,480 Soru</span>
              </div>
            </div>
          </div>
          {/* Card 3 */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-cyan-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Toplam Çalışma Süresi</span>
                <span className="text-2xl font-black text-white">45s 12dk</span>
              </div>
            </div>
          </div>
          {/* Card 4 */}
          <div className="bg-[#0a0f24]/60 border border-white/5 p-6 rounded-3xl relative overflow-hidden group hover:border-indigo-500/30 transition-all">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Aktif Seviye / Sıra</span>
                <span className="text-2xl font-black text-white">Lvl {level} / İlk %8</span>
              </div>
            </div>
          </div>
        </div>

        {/* GitHub Style Heatmap Card */}
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex justify-between items-center mb-8 relative z-10">
            <div>
              <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2.5 text-white">
                <Sparkles className="w-5 h-5 text-emerald-400" /> Günlük Çalışma Yoğunluk Haritası
              </h3>
              <p className="text-xs text-slate-400 mt-1">Son 6 aydaki günlük soru çözme ve çalışma sürelerine göre renk yoğunluğu.</p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-slate-500 bg-slate-950 px-3 py-1.5 rounded-lg border border-white/5">
              <span>Az</span>
              <div className="w-2.5 h-2.5 bg-slate-950 border border-white/5 rounded" />
              <div className="w-2.5 h-2.5 bg-emerald-900/40 border border-emerald-500/10 rounded" />
              <div className="w-2.5 h-2.5 bg-emerald-700/60 border border-emerald-500/20 rounded" />
              <div className="w-2.5 h-2.5 bg-emerald-500/80 border border-emerald-400/30 rounded" />
              <div className="w-2.5 h-2.5 bg-emerald-400 rounded" />
              <span>Çok</span>
            </div>
          </div>

          {/* Map Grid */}
          <div className="w-full overflow-x-auto scrollbar-hide py-2">
            <div className="flex gap-1.5 min-w-[500px] justify-between">
              {heatmapData.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1.5 shrink-0">
                  {week.map((dayLvl, dIdx) => (
                    <div 
                      key={dIdx} 
                      className={`w-3.5 h-3.5 rounded-sm transition-all duration-300 hover:scale-[1.2] cursor-pointer ${getIntensityClass(dayLvl)}`}
                      title={`Hafta ${wIdx + 1}, Gün ${dIdx + 1}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 mt-4 uppercase tracking-widest px-1">
            <span>Aralık</span>
            <span>Ocak</span>
            <span>Şubat</span>
            <span>Mart</span>
            <span>Nisan</span>
            <span>Mayıs (Bugün)</span>
          </div>
        </div>

        {/* Dual Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Column 1: Subject Mastery Completion bars (Span 2) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl">
              <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2 text-white mb-6">
                <BrainCircuit className="w-5 h-5 text-teal-400" /> Konu Detay Hakimiyet Barları
              </h3>
              
              <div className="space-y-6">
                {SUBJECTS_MASTERY.map((sub, idx) => (
                  <div key={idx} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center shrink-0 border border-white/5 text-xl">
                      {sub.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-end mb-2 text-xs font-bold">
                        <span className="text-slate-200">{sub.name} <span className="text-slate-500 font-semibold">({sub.totalQuestions} Soru)</span></span>
                        <span className="text-teal-400">% {sub.rate} Başarı</span>
                      </div>
                      <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-white/5 relative">
                        <div 
                          className={`absolute top-0 bottom-0 left-0 rounded-full ${sub.color} transition-all duration-1000 shadow-[0_0_10px_currentColor]`}
                          style={{ width: `${sub.rate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom SVG Trend Graph */}
            <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl">
              <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2 text-white mb-6">
                <TrendingUp className="w-5 h-5 text-indigo-400" /> Günlük Çalışma Saati Dağılımı
              </h3>

              <div className="w-full h-48 relative mt-4">
                <svg className="w-full h-full" viewBox="0 0 500 150" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  <line x1="30" y1="20" x2="470" y2="20" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                  <line x1="30" y1="75" x2="470" y2="75" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />
                  <line x1="30" y1="130" x2="470" y2="130" stroke="rgba(255,255,255,0.02)" strokeWidth="1" />

                  {/* Graph Line */}
                  <path
                    d={`M 30 ${130 - (studyTrend[0].val / 130) * 110} 
                       L 103 ${130 - (studyTrend[1].val / 130) * 110} 
                       L 176 ${130 - (studyTrend[2].val / 130) * 110} 
                       L 249 ${130 - (studyTrend[3].val / 130) * 110} 
                       L 322 ${130 - (studyTrend[4].val / 130) * 110} 
                       L 395 ${130 - (studyTrend[5].val / 130) * 110} 
                       L 468 ${130 - (studyTrend[6].val / 130) * 110}`}
                    fill="none"
                    stroke="url(#graphTeal)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Gradient Area below line */}
                  <path
                    d={`M 30 130
                       L 30 ${130 - (studyTrend[0].val / 130) * 110} 
                       L 103 ${130 - (studyTrend[1].val / 130) * 110} 
                       L 176 ${130 - (studyTrend[2].val / 130) * 110} 
                       L 249 ${130 - (studyTrend[3].val / 130) * 110} 
                       L 322 ${130 - (studyTrend[4].val / 130) * 110} 
                       L 395 ${130 - (studyTrend[5].val / 130) * 110} 
                       L 468 ${130 - (studyTrend[6].val / 130) * 110}
                       L 468 130 Z`}
                    fill="url(#graphGradientArea)"
                  />

                  {/* Definitions */}
                  <defs>
                    <linearGradient id="graphTeal" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </linearGradient>
                    <linearGradient id="graphGradientArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* X labels */}
                <div className="flex justify-between px-6 pt-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  {studyTrend.map((t, i) => <span key={i}>{t.label}</span>)}
                </div>
              </div>
            </div>

          </div>

          {/* Column 2: AI Coach report (Span 1) */}
          <div className="flex flex-col gap-6">
            <Card padding="md" className="bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-500/20 relative overflow-hidden group shadow-2xl">
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl" />
              
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-indigo-400">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                </div>
                <h3 className="font-extrabold text-indigo-400 uppercase tracking-widest text-xs">Yapay Zeka Antrenör Raporu</h3>
              </div>

              <div className="space-y-4 text-xs font-bold leading-relaxed text-slate-300">
                <p>
                  Tebrikler! Tarih ve Edebiyat alanlarında başarı oranınız %85'in üzerinde. Güçlü ezber beceriniz var.
                </p>
                <p className="border-l-2 border-orange-500/50 pl-3 py-1 bg-orange-500/5 rounded-r-xl">
                  <strong>Zayıf Alan Uyarısı:</strong> Fizik - Sığalar ve Matematik - Parabol konularında başarı oranınız %42 seviyelerinde kalıyor.
                </p>
                <p>
                  <strong>Önerilen Aksiyon Planı:</strong> Bu hafta en az 3 adet Matematik - Parabol quizi çözün ve Tekrar Sisteminde bekleyen 2 hatalı sorunuzu tamamlayın.
                </p>
              </div>

              <Link href="/ogrenci/tekrar-sistemi" className="mt-8 block">
                <Button size="sm" className="w-full py-4 text-[10px] font-black bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl uppercase tracking-widest">
                  Önerilen Tekrarları Başlat <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </Link>
            </Card>

            {/* Performance target badge */}
            <Card padding="md" className="bg-[#0b0f24] border-white/5 flex flex-col justify-between shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest mb-6">
                <Target className="w-4 h-4 text-cyan-400" /> YKS Hedef Durumu
              </div>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-1.5">
                    <span>TYT Matematik Net Hedefi</span>
                    <span className="text-cyan-400">32 / 40 Net</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-cyan-400 rounded-full" style={{ width: "80%" }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs font-bold text-slate-300 mb-1.5">
                    <span>AYT Fizik Net Hedefi</span>
                    <span className="text-cyan-400">9 / 14 Net</span>
                  </div>
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: "64%" }} />
                  </div>
                </div>
              </div>
            </Card>
          </div>

        </div>

      </div>
    </main>
  );
}
