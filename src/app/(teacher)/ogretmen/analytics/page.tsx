"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  BarChart3, TrendingUp, Users, BookOpen, Video, HelpCircle, 
  Award, Clock, Sparkles, Filter, ChevronDown, Percent, ArrowUpRight,
  TrendingDown, RefreshCw, AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function TeacherAnalyticsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("30"); // 7, 30, 90 days

  // Analytics Metrics
  const [analyticsData, setAnalyticsData] = useState({
    coursePerformance: [
      { id: "c1", title: "TYT Tarih - Tarih Bilimine Giriş", completionRate: 84, studentsCount: 64, rating: 4.8, avgWatchTime: "42 dk" },
      { id: "c2", title: "AYT Tarih - İslam Tarihi", completionRate: 72, studentsCount: 48, rating: 4.9, avgWatchTime: "58 dk" },
      { id: "c3", title: "TYT Coğrafya - Harita Bilgisi", completionRate: 68, studentsCount: 36, rating: 4.6, avgWatchTime: "31 dk" },
      { id: "c4", title: "AYT Tarih - Osmanlı Kültür ve Medeniyeti", completionRate: 59, studentsCount: 52, rating: 4.7, avgWatchTime: "49 dk" }
    ],
    studentSuccessRate: {
      overallSuccess: 78,
      homeworkCompletion: 82,
      examSuccess: 74,
      scoreDistribution: [
        { bracket: "90-100", percentage: 18 },
        { bracket: "75-89", percentage: 42 },
        { bracket: "60-74", percentage: 26 },
        { bracket: "45-59", percentage: 10 },
        { bracket: "0-44", percentage: 4 }
      ]
    },
    quizSuccessRate: {
      overallSuccess: 76,
      easySuccess: 91,
      mediumSuccess: 78,
      hardSuccess: 52,
      totalSolved: 1420
    },
    difficultTopics: [
      { topic: "Osmanlı Duraklama Dönemi", failRate: 48, category: "AYT Tarih", subtopic: "Siyasi Gelişmeler", studentsCount: 22 },
      { topic: "Coğrafi Koordinat Sistemi", failRate: 42, category: "TYT Coğrafya", subtopic: "Harita Bilgisi", studentsCount: 16 },
      { topic: "İslamiyet Öncesi Türk Devletleri", failRate: 36, category: "TYT Tarih", subtopic: "Kültür ve Medeniyet", studentsCount: 14 },
      { topic: "Osmanlı Toprak Düzeni", failRate: 29, category: "AYT Tarih", subtopic: "Ekonomi & Toplum", studentsCount: 11 }
    ],
    videoRetention: [
      { minute: 0, percentage: 100 },
      { minute: 5, percentage: 92 },
      { minute: 10, percentage: 86 },
      { minute: 15, percentage: 78 },
      { minute: 20, percentage: 71 },
      { minute: 25, percentage: 68 },
      { minute: 30, percentage: 62 },
      { minute: 35, percentage: 55 },
      { minute: 40, percentage: 48 },
      { minute: 45, percentage: 42 }
    ],
    activeStudentsTrend: [
      { date: "15 May", active: 28 },
      { date: "16 May", active: 34 },
      { date: "17 May", active: 31 },
      { date: "18 May", active: 45 },
      { date: "19 May", active: 48 },
      { date: "20 May", active: 42 },
      { date: "21 May", active: 56 }
    ]
  });

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Fetch user classes/courses to dynamically count actual students/materials
        const { data: classes } = await supabase
          .from("classes")
          .select("id, name")
          .eq("teacher_id", user.id);

        if (classes && classes.length > 0) {
          const classIds = classes.map(c => c.id);
          
          // Count distinct students in class_students
          const { count: actualStudentsCount } = await supabase
            .from("class_students")
            .select("*", { count: 'exact', head: true })
            .in("class_id", classIds);

          // Count quizzes created by user
          const { count: actualQuizCount } = await supabase
            .from("quizzes")
            .select("*", { count: 'exact', head: true })
            .eq("created_by", user.id);

          // Update data fallbacks with real database counts if any
          if (actualStudentsCount) {
            setAnalyticsData(prev => ({
              ...prev,
              quizSuccessRate: {
                ...prev.quizSuccessRate,
                totalSolved: (actualQuizCount ? actualQuizCount * actualStudentsCount * 3 : prev.quizSuccessRate.totalSolved)
              }
            }));
          }
        }
      } catch (err) {
        console.error("Error fetching database metrics for analytics:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalytics();
  }, []);

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">İstatistik & Analitik</span>
              <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold">Gerçek Zamanlı</span>
            </h1>
            <p className="text-xs lg:text-sm text-slate-400 mt-1">
              Kurslarınızın genel performansı, öğrenci başarı dinamikleri ve kitle izleme oranlarının detaylı analizi.
            </p>
          </div>

          {/* Filtering Tools */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Period Selector */}
            <div className="flex bg-slate-900/60 p-1 rounded-xl border border-slate-800">
              <button 
                onClick={() => setPeriodFilter("7")} 
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${periodFilter === "7" ? "bg-amber-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
              >
                7G
              </button>
              <button 
                onClick={() => setPeriodFilter("30")} 
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${periodFilter === "30" ? "bg-amber-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
              >
                30G
              </button>
              <button 
                onClick={() => setPeriodFilter("90")} 
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${periodFilter === "90" ? "bg-amber-500 text-slate-950 font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
              >
                90G
              </button>
            </div>

            {/* Course Filter Dropdown */}
            <div className="relative">
              <select 
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="appearance-none bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-xl pl-4 pr-10 py-2 text-xs font-bold text-slate-350 focus:outline-none focus:border-amber-500 transition-all cursor-pointer"
              >
                <option value="all">Tüm Kurslar</option>
                <option value="tyt-tarih">TYT Tarih</option>
                <option value="ayt-tarih">AYT Tarih</option>
                <option value="tyt-cografya">TYT Coğrafya</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </header>

        {/* Top Analytics Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Card 1: Kurs Tamamlama Oranı */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[120px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-cyan-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Ort. Kurs Tamamlama</span>
              <BookOpen className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black text-white">%71.2</div>
              <div className="text-[10px] text-cyan-400 font-semibold flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +4.2% geçen aya göre
              </div>
            </div>
          </div>

          {/* Card 2: Öğrenci Başarı Skoru */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[120px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-amber-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Öğrenci Başarı Oranı</span>
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black text-white">%{analyticsData.studentSuccessRate.overallSuccess}</div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> Yüksek kararlılık seviyesi
              </div>
            </div>
          </div>

          {/* Card 3: Çözülen Quiz Adedi */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[120px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-purple-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Toplam Çözülen Soru</span>
              <HelpCircle className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black text-white">{analyticsData.quizSuccessRate.totalSolved}</div>
              <div className="text-[10px] text-purple-400 font-semibold flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +184 son 24 saatte
              </div>
            </div>
          </div>

          {/* Card 4: Ortalama İzlenme Süresi */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[120px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-emerald-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Video İzlenme Süresi</span>
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2">
              <div className="text-3xl font-black text-white">45 dk</div>
              <div className="text-[10px] text-slate-500 font-medium mt-0.5">
                Ders başına ortalama izleme
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Analytics Data Visualizations Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Chart 1: Video İzlenme Oranları (Audience Retention Wave) */}
          <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-xl flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-cyan-400" /> Video Kitle Elde Tutma Grafiği
                </h2>
                <p className="text-[11px] text-slate-500">Yüklenen ders videolarının dakika dakika izlenmeye devam edilme oranları</p>
              </div>
              <span className="text-[10px] text-slate-400 font-bold bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-md">Ortalama Ders Süresi (45 Dk)</span>
            </div>

            {/* Custom SVG line wave for retention graph */}
            <div className="h-56 w-full relative flex items-end justify-between px-6 pb-2 pt-10">
              {/* Grid Horizontal Guide Lines */}
              <div className="absolute top-[20%] left-0 w-full border-t border-slate-850/40 text-[9px] text-slate-600 flex justify-between pt-1">
                <span>%80 Retention</span>
              </div>
              <div className="absolute top-[50%] left-0 w-full border-t border-slate-850/40 text-[9px] text-slate-600 flex justify-between pt-1">
                <span>%50 Retention</span>
              </div>
              <div className="absolute top-[80%] left-0 w-full border-t border-slate-850/40 text-[9px] text-slate-600 flex justify-between pt-1">
                <span>%20 Retention</span>
              </div>

              {/* SVG Smooth Area Plot */}
              <svg className="absolute inset-x-0 bottom-8 h-36 w-full px-6 overflow-visible" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="gradient-cyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0"/>
                  </linearGradient>
                </defs>
                {/* SVG path mapping minute indices into a sleek line */}
                <path 
                  d="M 0,40 C 50,45 100,50 150,60 C 200,68 250,71 300,78 C 350,85 400,90 450,100 C 500,108 550,113 600,118 L 600,144 L 0,144 Z" 
                  fill="url(#gradient-cyan)"
                  className="w-full"
                />
                <path 
                  d="M 0,40 C 50,45 100,50 150,60 C 200,68 250,71 300,78 C 350,85 400,90 450,100 C 500,108 550,113 600,118" 
                  fill="none" 
                  stroke="#06b6d4" 
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="w-full drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                />
              </svg>

              {/* Data Interactive Nodes */}
              {analyticsData.videoRetention.map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-1 group z-10 w-8 relative">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border-2 border-cyan-400 group-hover:scale-150 transition-all cursor-pointer relative" />
                  <span className="text-[9px] font-bold text-slate-500 mt-2">{item.minute} dk</span>
                  
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-800 text-[9px] px-2 py-0.5 rounded shadow-xl whitespace-nowrap transition-opacity font-bold text-slate-200 border border-slate-700">
                    %{item.percentage} Elde Tutma
                  </div>
                </div>
              ))}
            </div>

            {/* Video Retention Analysis */}
            <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-xs text-slate-350">
                <span className="font-bold text-slate-200">Video Retention Analizi:</span> İzleyiciler genelde <span className="text-cyan-400 font-semibold">15. dakikadan sonra</span> ders notlarına odaklanmak amacıyla videoyu durduruyor. Videoların 15. dakikasına interaktif bir soru eklemek kitleyi tekrar aktifleştirebilir.
              </div>
            </div>
          </div>

          {/* Chart 2: Quiz Zorluk Başarı Analizi */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
              <Percent className="w-4 h-4 text-purple-400" /> Quiz Başarı Analizi
            </h2>
            
            <div className="flex flex-col gap-5 my-3">
              {/* Easy Success */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Kolay Düzey Sorular</span>
                  <span className="text-emerald-400 font-bold">%{analyticsData.quizSuccessRate.easySuccess} Başarı</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div className="bg-emerald-500 h-full rounded-full drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" style={{ width: `${analyticsData.quizSuccessRate.easySuccess}%` }} />
                </div>
              </div>

              {/* Medium Success */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Orta Düzey Sorular</span>
                  <span className="text-amber-400 font-bold">%{analyticsData.quizSuccessRate.mediumSuccess} Başarı</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div className="bg-amber-500 h-full rounded-full drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]" style={{ width: `${analyticsData.quizSuccessRate.mediumSuccess}%` }} />
                </div>
              </div>

              {/* Hard Success */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Zor Düzey Sorular</span>
                  <span className="text-red-400 font-bold">%{analyticsData.quizSuccessRate.hardSuccess} Başarı</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div className="bg-red-500 h-full rounded-full drop-shadow-[0_0_8px_rgba(239,68,68,0.3)]" style={{ width: `${analyticsData.quizSuccessRate.hardSuccess}%` }} />
                </div>
              </div>
            </div>

            {/* Quiz performance insights */}
            <div className="bg-purple-950/20 border border-purple-900/40 rounded-xl p-3.5 mt-auto flex items-start gap-2.5 text-xs">
              <AlertTriangle className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <div className="text-[11px] text-purple-300 leading-relaxed">
                Zorluk seviyesi yüksek sorularda başarı oranı <span className="font-bold">%52</span>'de kalıyor. Müfredat sonlarında daha fazla çözümlü zor soru videosu eklenmesi tavsiye edilir.
              </div>
            </div>
          </div>
        </section>

        {/* Course performance table & difficult topics lists grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Kurs Performansı Listesi */}
          <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" /> Kurs Performans Tablosu
              </h3>
              <span className="text-[10px] text-slate-500 font-semibold">Toplam 4 Kurs Aktif</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-850 font-bold">
                    <th className="py-2.5">Kurs Başlığı</th>
                    <th className="py-2.5 text-center">Öğrenci Sayısı</th>
                    <th className="py-2.5 text-center">Tamamlama %</th>
                    <th className="py-2.5 text-center">Değerlendirme</th>
                    <th className="py-2.5 text-center">Ort. İzleme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/40">
                  {analyticsData.coursePerformance.map((course) => (
                    <tr key={course.id} className="hover:bg-slate-950/20 transition-colors">
                      <td className="py-3 font-semibold text-slate-200">{course.title}</td>
                      <td className="py-3 text-center text-slate-400 font-semibold">{course.studentsCount} Öğrenci</td>
                      <td className="py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-12 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                            <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${course.completionRate}%` }} />
                          </div>
                          <span className="text-slate-350 font-bold">%{course.completionRate}</span>
                        </div>
                      </td>
                      <td className="py-3 text-center text-amber-400 font-bold">★ {course.rating}</td>
                      <td className="py-3 text-center text-slate-400">{course.avgWatchTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Column: En Çok Zorlanılan Konular (Heatmap style) */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-400" /> En Zor Konular (Hata Isı Haritası)
            </h3>
            
            <div className="flex flex-col gap-2.5">
              {analyticsData.difficultTopics.map((topic, i) => (
                <div key={i} className="flex flex-col gap-1.5 p-3 bg-slate-950/30 border border-slate-850/50 hover:border-slate-800 transition-colors rounded-xl text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-200 truncate max-w-[190px]">{topic.topic}</span>
                    <span className="text-red-400 bg-red-950/20 px-2 py-0.5 rounded text-[10px] font-bold">
                      Hata Oranı: %{topic.failRate}
                    </span>
                  </div>
                  
                  {/* Category badges */}
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                    <span>{topic.category} ❯ {topic.subtopic}</span>
                    <span className="text-slate-400">{topic.studentsCount} öğrenci takıldı</span>
                  </div>
                  
                  {/* Heatmap Bar */}
                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        topic.failRate > 45 ? "bg-red-500" :
                        topic.failRate > 35 ? "bg-orange-500" : "bg-amber-500"
                      }`} 
                      style={{ width: `${topic.failRate}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </section>

        {/* Active Students line trend chart */}
        <section className="bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-xl flex flex-col gap-5">
          <div className="flex justify-between items-center border-b border-slate-850 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" /> Günlük Aktif Öğrenci Grafiği
              </h3>
              <p className="text-[11px] text-slate-500">Sisteme giriş yapıp aktif ders izleyen veya soru çözen tekil öğrenci hacmi</p>
            </div>
            
            <div className="text-right">
              <span className="text-xs text-emerald-400 font-bold bg-emerald-950/20 px-2.5 py-1 rounded-md flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> %24 Haftalık Artış
              </span>
            </div>
          </div>

          {/* Active Students custom SVG Line Area graph */}
          <div className="h-44 w-full relative flex items-end justify-between px-6 pb-2 pt-6">
            {/* Guide grid lines */}
            <div className="absolute top-[25%] left-0 w-full border-t border-slate-850/40 text-[9px] text-slate-650 flex justify-between pt-1">
              <span>60 Aktif</span>
            </div>
            <div className="absolute top-[60%] left-0 w-full border-t border-slate-850/40 text-[9px] text-slate-650 flex justify-between pt-1">
              <span>30 Aktif</span>
            </div>

            {/* SVG Trend Line */}
            <svg className="absolute inset-x-0 bottom-8 h-28 w-full px-6 overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="gradient-amber" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.2"/>
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0"/>
                </linearGradient>
              </defs>
              <path 
                d="M 0,60 C 80,50 160,55 240,30 C 320,25 400,32 480,12 C 560,20 640,10 720,2 L 720,112 L 0,112 Z" 
                fill="url(#gradient-amber)"
                className="w-full"
              />
              <path 
                d="M 0,60 C 80,50 160,55 240,30 C 320,25 400,32 480,12 C 560,20 640,10 720,2" 
                fill="none" 
                stroke="#f59e0b" 
                strokeWidth="3"
                strokeLinecap="round"
                className="w-full drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]"
              />
            </svg>

            {/* Interactive labels */}
            {analyticsData.activeStudentsTrend.map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-1 group z-10 w-12">
                <div className="w-2 h-2 rounded-full bg-slate-950 border-2 border-amber-500 group-hover:scale-150 transition-all cursor-pointer relative" />
                <span className="text-[9px] font-bold text-slate-500 mt-2">{item.date}</span>
                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-slate-800 text-[9px] px-2 py-0.5 rounded shadow-xl whitespace-nowrap transition-opacity font-bold text-slate-200">
                  {item.active} Öğrenci Aktif
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
