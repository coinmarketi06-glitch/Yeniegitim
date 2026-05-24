"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  Users, UserCheck, CreditCard, DollarSign, HelpCircle, 
  Play, Calendar, Percent, BookOpen, AlertTriangle, ArrowUpRight, 
  ArrowDownRight, TrendingUp, CalendarDays, ArrowRight, Activity, 
  CheckCircle2, Sparkles, MessageSquare, ShieldAlert
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [dateFilter, setDateFilter] = useState<"bugun" | "7gun" | "buay" | "tum">("buay");
  const [activeChartTab, setActiveChartTab] = useState<"ciro" | "aktiflik">("ciro");
  const [hoveredDataIndex, setHoveredDataIndex] = useState<number | null>(null);

  // Dynamic values that change with date filter
  const getMetrics = () => {
    switch (dateFilter) {
      case "bugun":
        return {
          dau: "1,240",
          studentCount: "4,820",
          teacherCount: "184",
          activeSubscriptions: "1,420",
          dailySales: "₺18,450",
          monthlyRevenue: "₺342,000",
          solvedQuestions: "28,450",
          videoDuration: "142 saat",
          activeLiveLessons: "8",
          retentionRate: "%94.2",
          conversionRate: "%4.1",
        };
      case "7gun":
        return {
          dau: "1,180 avg",
          studentCount: "4,820",
          teacherCount: "184",
          activeSubscriptions: "1,420",
          dailySales: "₺122,800",
          monthlyRevenue: "₺342,000",
          solvedQuestions: "184,200",
          videoDuration: "980 saat",
          activeLiveLessons: "42",
          retentionRate: "%93.8",
          conversionRate: "%3.9",
        };
      case "tum":
        return {
          dau: "940 avg",
          studentCount: "4,820",
          teacherCount: "184",
          activeSubscriptions: "1,420",
          dailySales: "₺1,452,000",
          monthlyRevenue: "₺1,452,000",
          solvedQuestions: "1,842,000",
          videoDuration: "11,400 saat",
          activeLiveLessons: "680",
          retentionRate: "%91.5",
          conversionRate: "%3.2",
        };
      case "buay":
      default:
        return {
          dau: "1,350 avg",
          studentCount: "4,820",
          teacherCount: "184",
          activeSubscriptions: "1,420",
          dailySales: "₺28,450",
          monthlyRevenue: "₺342,000",
          solvedQuestions: "450,200",
          videoDuration: "2,420 saat",
          activeLiveLessons: "124",
          retentionRate: "%94.8",
          conversionRate: "%4.3",
        };
    }
  };

  const m = getMetrics();

  // SVG Area Chart Data points (X: Day, Y1: Ciro, Y2: Aktiflik)
  const chartData = [
    { label: "1 May", ciro: 12000, aktiflik: 800, text: "₺12,000 Ciro / 800 Aktif Üye" },
    { label: "5 May", ciro: 19000, aktiflik: 950, text: "₺19,000 Ciro / 950 Aktif Üye" },
    { label: "10 May", ciro: 15000, aktiflik: 900, text: "₺15,000 Ciro / 900 Aktif Üye" },
    { label: "15 May", ciro: 28000, aktiflik: 1100, text: "₺28,000 Ciro / 1,100 Aktif Üye" },
    { label: "20 May", ciro: 24000, aktiflik: 1250, text: "₺24,000 Ciro / 1,250 Aktif Üye" },
    { label: "25 May", ciro: 32000, aktiflik: 1400, text: "₺32,000 Ciro / 1,400 Aktif Üye" },
    { label: "31 May", ciro: 29000, aktiflik: 1350, text: "₺29,000 Ciro / 1,350 Aktif Üye" }
  ];

  // List data
  const topStudents = [
    { name: "Yusuf Demir", solved: "1,420 soru", performance: "%98.2 Başarı", avatar: "YD" },
    { name: "Zeynep Kaya", solved: "1,290 soru", performance: "%96.5 Başarı", avatar: "ZK" },
    { name: "Ömer Aslan", solved: "1,210 soru", performance: "%95.8 Başarı", avatar: "ÖA" }
  ];

  const topTeachers = [
    { name: "Ahmet Yılmaz", branch: "Matematik", rate: "4.9/5 Yıldız", lessons: "48 Canlı Ders" },
    { name: "Mustafa Kaya", branch: "Fizik", rate: "4.8/5 Yıldız", lessons: "42 Canlı Ders" },
    { name: "Elif Şahin", branch: "Kimya", rate: "4.8/5 Yıldız", lessons: "38 Canlı Ders" }
  ];

  const topExams = [
    { title: "Fetih AYT Genel Deneme-3", solvedCount: "2,480 kez", avgScore: "62.4 Net" },
    { title: "TYT Matematik Kamp Sonu Sınavı", solvedCount: "1,980 kez", avgScore: "28.5 Net" },
    { title: "AYT Fizik Modern Fizik Tarama", solvedCount: "1,450 kez", avgScore: "9.2 Net" }
  ];

  const weakTopics = [
    { topic: "Parabol ve Dereceden Fonksiyonlar", correctRate: "%42 Doğruluk Oranı", risk: "Kritik Seviye" },
    { topic: "Elektromanyetik İndüksiyon", correctRate: "%48 Doğruluk Oranı", risk: "Kritik Seviye" },
    { topic: "Organik Kimya Adlandırmalar", correctRate: "%54 Doğruluk Oranı", risk: "Orta Risk" }
  ];

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative bg-[#050505] text-slate-200">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Upper Header and Date Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Merkez Karargah
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-wide uppercase">Yönetim Kontrol Paneli</h1>
            <p className="text-slate-400 text-sm">Tüm eğitim, satış, aktiflik ve sistem metriklerinin canlı izleme merkezi.</p>
          </div>

          <div className="flex bg-slate-950 border border-slate-800 p-1 rounded-xl">
            <button 
              onClick={() => setDateFilter("bugun")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${dateFilter === "bugun" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Bugün
            </button>
            <button 
              onClick={() => setDateFilter("7gun")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${dateFilter === "7gun" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Son 7 Gün
            </button>
            <button 
              onClick={() => setDateFilter("buay")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${dateFilter === "buay" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Bu Ay
            </button>
            <button 
              onClick={() => setDateFilter("tum")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${dateFilter === "tum" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-400 hover:text-slate-200"}`}
            >
              Tüm Zamanlar
            </button>
          </div>
        </div>

        {/* 11 KPI Cards - Premium Neon Gradients */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {/* DAU */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-indigo-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-indigo-400 group-hover:scale-110 transition-transform">
              <Users className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Günlük Aktif</span>
            <span className="text-xl font-black text-white">{m.dau}</span>
            <span className="flex items-center text-[10px] text-emerald-400 font-semibold mt-1">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +8.4%
            </span>
          </div>

          {/* Toplam Öğrenci */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-cyan-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-cyan-400 group-hover:scale-110 transition-transform">
              <UserCheck className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Toplam Öğrenci</span>
            <span className="text-xl font-black text-white">{m.studentCount}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Aktif Öğrenme</span>
          </div>

          {/* Toplam Öğretmen */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-violet-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-violet-400 group-hover:scale-110 transition-transform">
              <Users className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Toplam Eğitmen</span>
            <span className="text-xl font-black text-white">{m.teacherCount}</span>
            <span className="text-emerald-400 text-[10px] font-semibold flex items-center mt-1">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +2 Onay
            </span>
          </div>

          {/* Aktif Abonelik */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-emerald-400 group-hover:scale-110 transition-transform">
              <CreditCard className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Aktif Abonelik</span>
            <span className="text-xl font-black text-white">{m.activeSubscriptions}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Premium Üye</span>
          </div>

          {/* Günlük Satış */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-amber-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-amber-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Günlük Satış</span>
            <span className="text-xl font-black text-amber-400">{m.dailySales}</span>
            <span className="flex items-center text-[10px] text-emerald-400 font-semibold mt-1">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +15.2%
            </span>
          </div>

          {/* Aylık Gelir */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-purple-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-purple-400 group-hover:scale-110 transition-transform">
              <DollarSign className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Aylık Toplam Ciro</span>
            <span className="text-xl font-black text-purple-400">{m.monthlyRevenue}</span>
            <span className="flex items-center text-[10px] text-emerald-400 font-semibold mt-1">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +9.1%
            </span>
          </div>

          {/* Çözülmüş Soru */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-pink-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-pink-400 group-hover:scale-110 transition-transform">
              <HelpCircle className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Çözülen Soru</span>
            <span className="text-xl font-black text-white">{m.solvedQuestions}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Soru Pratiği</span>
          </div>

          {/* İzlenen Video */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-orange-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-orange-400 group-hover:scale-110 transition-transform">
              <Play className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">İzlenen Video</span>
            <span className="text-xl font-black text-white">{m.videoDuration}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Ders Süresi</span>
          </div>

          {/* Aktif Canlı Ders */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-red-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-red-400 group-hover:scale-110 transition-transform">
              <Calendar className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Aktif Canlı Ders</span>
            <span className="text-xl font-black text-red-500 animate-pulse">{m.activeLiveLessons}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Canlı Odalar</span>
          </div>

          {/* Retention */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-rose-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-rose-400 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Retention Oranı</span>
            <span className="text-xl font-black text-white">{m.retentionRate}</span>
            <span className="block text-[10px] text-emerald-400 mt-1 font-semibold flex items-center">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> +0.2%
            </span>
          </div>

          {/* Premium Dönüşüm */}
          <div className="bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl relative overflow-hidden group hover:border-teal-500/30 transition-all">
            <div className="absolute top-0 right-0 p-2 opacity-5 text-teal-400 group-hover:scale-110 transition-transform">
              <Percent className="w-12 h-12" />
            </div>
            <span className="block text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Dönüşüm Oranı</span>
            <span className="text-xl font-black text-white">{m.conversionRate}</span>
            <span className="block text-[10px] text-slate-400 mt-1">Ziyaretçi {`->`} Premium</span>
          </div>

          {/* Hızlı Erişim Düğmesi */}
          <div className="bg-indigo-600/10 border border-indigo-500/30 p-4 rounded-2xl relative flex flex-col justify-center items-center text-center group hover:bg-indigo-600/20 transition-all cursor-pointer">
            <span className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-1">HIZLI İŞLEM</span>
            <span className="text-xs text-white font-bold flex items-center gap-1 group-hover:underline">
              Sistem Durumu <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>

        {/* Interactive Chart Section */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 shadow-2xl relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Gelişim & Aktivite Çizelgesi</h2>
              <p className="text-xs text-slate-400 mt-1">Platformun günlük finansal akışı ve öğrenci katılım verileri.</p>
            </div>

            <div className="flex bg-slate-900 p-1 rounded-xl border border-white/5">
              <button 
                onClick={() => setActiveChartTab("ciro")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeChartTab === "ciro" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
              >
                <DollarSign className="w-3.5 h-3.5" /> Gelir & Satış (₺)
              </button>
              <button 
                onClick={() => setActiveChartTab("aktiflik")}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all ${activeChartTab === "aktiflik" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"}`}
              >
                <Activity className="w-3.5 h-3.5" /> Günlük Aktiflik
              </button>
            </div>
          </div>

          {/* Interactive SVG Line/Area Graph */}
          <div className="relative w-full h-[280px] bg-slate-950/40 rounded-2xl border border-slate-900 p-4">
            <svg viewBox="0 0 1000 280" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="gradient-ciro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0"/>
                </linearGradient>
                <linearGradient id="gradient-aktiflik" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="50" y1="40" x2="950" y2="40" stroke="#1e293b" strokeDasharray="5,5" strokeWidth="1" />
              <line x1="50" y1="100" x2="950" y2="100" stroke="#1e293b" strokeDasharray="5,5" strokeWidth="1" />
              <line x1="50" y1="160" x2="950" y2="160" stroke="#1e293b" strokeDasharray="5,5" strokeWidth="1" />
              <line x1="50" y1="220" x2="950" y2="220" stroke="#1e293b" strokeDasharray="5,5" strokeWidth="1" />

              {/* Y Axis Labels */}
              <text x="15" y="45" fill="#64748b" className="text-[10px] font-bold font-mono">MAX</text>
              <text x="15" y="130" fill="#64748b" className="text-[10px] font-bold font-mono">MID</text>
              <text x="15" y="225" fill="#64748b" className="text-[10px] font-bold font-mono">MIN</text>

              {/* Chart Plotting */}
              {activeChartTab === "ciro" ? (
                <>
                  {/* Area */}
                  <path 
                    d="M 50 220 L 180 180 L 320 200 L 460 120 L 600 140 L 740 80 L 880 100 L 950 100 L 950 220 Z" 
                    fill="url(#gradient-ciro)" 
                  />
                  {/* Line */}
                  <path 
                    d="M 50 220 L 180 180 L 320 200 L 460 120 L 600 140 L 740 80 L 880 100 L 950 100" 
                    fill="none" 
                    stroke="#6366f1" 
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_4px_10px_rgba(99,102,241,0.5)]"
                  />
                </>
              ) : (
                <>
                  {/* Area */}
                  <path 
                    d="M 50 220 L 180 190 L 320 180 L 460 150 L 600 130 L 740 100 L 880 110 L 950 110 L 950 220 Z" 
                    fill="url(#gradient-aktiflik)" 
                  />
                  {/* Line */}
                  <path 
                    d="M 50 220 L 180 190 L 320 180 L 460 150 L 600 130 L 740 100 L 880 110 L 950 110" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_4px_10px_rgba(16,185,129,0.5)]"
                  />
                </>
              )}

              {/* Data Interactive Dots */}
              {chartData.map((d, index) => {
                const x = 50 + index * 140;
                // scale values roughly to fit between 40 and 220
                const y = activeChartTab === "ciro" 
                  ? 220 - (d.ciro / 35000) * 160
                  : 220 - (d.aktiflik / 1500) * 160;

                return (
                  <g key={d.label} className="cursor-pointer" 
                     onMouseEnter={() => setHoveredDataIndex(index)}
                     onMouseLeave={() => setHoveredDataIndex(null)}>
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={hoveredDataIndex === index ? "8" : "5"} 
                      fill={activeChartTab === "ciro" ? "#6366f1" : "#10b981"} 
                      stroke="#ffffff" 
                      strokeWidth="2.5"
                      className="transition-all"
                    />
                    <text x={x} y="255" fill="#64748b" textAnchor="middle" className="text-[10px] font-bold font-mono">
                      {d.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip Info */}
            {hoveredDataIndex !== null && (
              <div className="absolute top-4 right-4 bg-slate-900/90 border border-slate-800 backdrop-blur-xl px-4 py-2.5 rounded-xl text-xs font-mono font-semibold text-white animate-in fade-in zoom-in-95 duration-100">
                <span className="block text-indigo-400 mb-0.5">{chartData[hoveredDataIndex].label} Gelişimi</span>
                <span className="block text-[11px] text-slate-300">{chartData[hoveredDataIndex].text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Access Modules & Core Actions */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 shadow-2xl">
          <h2 className="text-lg font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-400" /> Hızlı Erişim Yönetim Modülleri
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Link href="/yonetim/veliler?openNewModal=true" className="p-4 bg-slate-950 border border-slate-900 rounded-2xl hover:border-indigo-500/40 text-center hover:bg-slate-900 transition-colors">
              <span className="block text-slate-400 text-xs font-medium">Veli-Öğrenci Bağlantısı</span>
              <span className="block text-white text-xs font-black mt-2">Yeni Veli Bağla →</span>
            </Link>
            <Link href="/yonetim/kurslar?create=true" className="p-4 bg-slate-950 border border-slate-900 rounded-2xl hover:border-cyan-500/40 text-center hover:bg-slate-900 transition-colors">
              <span className="block text-slate-400 text-xs font-medium">Eğitim Programları</span>
              <span className="block text-white text-xs font-black mt-2">Kurs Oluştur →</span>
            </Link>
            <Link href="/yonetim/kuponlar" className="p-4 bg-slate-950 border border-slate-900 rounded-2xl hover:border-amber-500/40 text-center hover:bg-slate-900 transition-colors">
              <span className="block text-slate-400 text-xs font-medium">Kampanyalar</span>
              <span className="block text-white text-xs font-black mt-2">Kupon Tanımla →</span>
            </Link>
            <Link href="/yonetim/soru-bankasi" className="p-4 bg-slate-950 border border-slate-900 rounded-2xl hover:border-emerald-500/40 text-center hover:bg-slate-900 transition-colors">
              <span className="block text-slate-400 text-xs font-medium">Soru Onay Havuzu</span>
              <span className="block text-white text-xs font-black mt-2">Soru İncele →</span>
            </Link>
            <Link href="/yonetim/ayarlar" className="p-4 bg-red-950/20 border border-red-900/30 rounded-2xl hover:border-red-500/40 text-center hover:bg-red-950/30 transition-colors">
              <span className="block text-red-400/80 text-xs font-medium">Sistem Bakım Modu</span>
              <span className="block text-red-500 text-xs font-black mt-2">Durumu Yönet →</span>
            </Link>
          </div>
        </div>

        {/* Details Grid: Top Students, Teachers, Exams, Weak Subjects */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Top Students */}
          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" /> En Aktif Öğrenciler
            </h3>
            <div className="flex flex-col gap-3">
              {topStudents.map((item, i) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-900">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400 text-xs font-mono">
                      {item.avatar}
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-white">{item.name}</span>
                      <span className="block text-[10px] text-slate-500">{item.solved}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    {item.performance}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Teachers */}
          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-400" /> En Aktif Öğretmenler
            </h3>
            <div className="flex flex-col gap-3">
              {topTeachers.map((item) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-900">
                  <div>
                    <span className="block text-xs font-bold text-white">{item.name}</span>
                    <span className="block text-[10px] text-slate-500">{item.branch}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] font-bold text-amber-400">{item.rate}</span>
                    <span className="block text-[9px] text-slate-400">{item.lessons}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Solved Exams */}
          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" /> En Çok Çözülen Sınavlar
            </h3>
            <div className="flex flex-col gap-3">
              {topExams.map((item) => (
                <div key={item.title} className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-900">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="block text-xs font-bold text-white truncate" title={item.title}>{item.title}</span>
                    <span className="block text-[10px] text-slate-500">{item.solvedCount} çözüldü</span>
                  </div>
                  <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md shrink-0">
                    {item.avgScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Weak Topics */}
          <div className="bg-[#0a0a0a] border border-white/5 p-6 rounded-3xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-900 pb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 animate-pulse" /> En Zayıf Konular (Sistem)
            </h3>
            <div className="flex flex-col gap-3">
              {weakTopics.map((item) => (
                <div key={item.topic} className="flex items-center justify-between p-2 rounded-xl bg-slate-950/40 border border-slate-900">
                  <div className="min-w-0 flex-1 pr-2">
                    <span className="block text-xs font-bold text-white truncate" title={item.topic}>{item.topic}</span>
                    <span className="block text-[10px] text-slate-500">{item.correctRate}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                    item.risk === "Kritik Seviye" ? "bg-red-500/10 text-red-400 border border-red-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {item.risk}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
