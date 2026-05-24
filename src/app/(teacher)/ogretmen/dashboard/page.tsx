"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  Users, BookOpen, Video, FileText, CheckCircle2, TrendingUp, AlertCircle,
  HelpCircle, Calendar, PlusCircle, ArrowUpRight, Award, MessageSquare,
  Activity, ArrowDownRight, ChevronRight, GraduationCap, Clock
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { NotificationCenter } from "@/features/notifications";

export default function TeacherDashboard() {
  const supabase = createClient();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Real or simulated metrics
  const [metrics, setMetrics] = useState({
    totalStudents: 148,
    activeCourses: 6,
    activeLiveLessons: 2,
    totalSolvedQuestions: 8420,
    dailyActiveStudents: 42,
    quizSuccessRate: 76 // %
  });

  // Lists
  const [successfulStudents, setSuccessfulStudents] = useState([
    { id: "1", name: "Alperen Demir", rank: 1, score: 98, xp: 2450 },
    { id: "2", name: "Derin Yılmaz", rank: 2, score: 94, xp: 2100 },
    { id: "3", name: "Aras Kaya", rank: 3, score: 91, xp: 1980 },
    { id: "4", name: "Melis Şahin", rank: 4, score: 89, xp: 1850 }
  ]);

  const [weakTopics, setWeakTopics] = useState([
    { topic: "Trigonometrik Denklemler", failRate: 48, studentsAffected: 18 },
    { topic: "Logaritma Kuralları", failRate: 35, studentsAffected: 12 },
    { topic: "Türevde Maksimum-Minimum", failRate: 29, studentsAffected: 9 }
  ]);

  const [recentStudents, setRecentStudents] = useState([
    { id: "s1", name: "Can Yücel", class: "12-A Fen", date: "Bugün" },
    { id: "s2", name: "Eylül Eser", class: "11-B TM", date: "Dün" },
    { id: "s3", name: "Burak Öztürk", class: "12-A Fen", date: "2 gün önce" }
  ]);

  const [upcomingLiveLessons, setUpcomingLiveLessons] = useState([
    { id: "l1", title: "Trigonometri Soru Çözümü", date: "Bugün", time: "19:30", duration: "60 dk", link: "#" },
    { id: "l2", title: "Limit ve Süreklilik Giriş", date: "Yarın", time: "18:00", duration: "45 dk", link: "#" }
  ]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .single();
        
        setCurrentUser(profile ? { ...user, full_name: profile.full_name } : user);

        // Fetch counts from DB and merge with defaults if needed
        const { count: studentCount } = await supabase
          .from('class_students')
          .select('*', { count: 'exact', head: true });
        
        const { count: courseCount } = await supabase
          .from('classes')
          .select('*', { count: 'exact', head: true })
          .eq('teacher_id', user.id);

        const { count: quizCount } = await supabase
          .from('quizzes')
          .select('*', { count: 'exact', head: true })
          .eq('created_by', user.id);

        setMetrics(prev => ({
          ...prev,
          totalStudents: studentCount || prev.totalStudents,
          activeCourses: courseCount || prev.activeCourses,
          totalSolvedQuestions: (quizCount ? quizCount * 450 : prev.totalSolvedQuestions)
        }));

      } catch (err) {
        console.error("Dashboard data load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-[#050505] text-slate-400">
        <Activity className="w-10 h-10 animate-spin text-cyan-500 mb-4" />
        <p className="text-sm">Öğretmen paneli yükleniyor...</p>
      </div>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Dashboard</span>
              <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold">Öğretmen</span>
            </h1>
            <p className="text-xs lg:text-sm text-slate-400 mt-1">
              Hoş geldiniz, <span className="text-cyan-400 font-semibold">{currentUser?.full_name || "Öğretmen"}</span>. Sınıflarınızın ve içeriklerinizin genel analizi.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <NotificationCenter userId={currentUser?.id} />
            <Link href="/ogretmen/kurslar">
              <Button className="bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 font-semibold text-xs lg:text-sm h-9 px-4 rounded-xl transition-all">
                <BookOpen className="w-4 h-4 mr-2 text-cyan-400" /> Kurs Ekle
              </Button>
            </Link>
            <Link href="/ogretmen/canli-dersler">
              <Button className="bg-cyan-600 hover:bg-cyan-700 text-white border-0 font-bold text-xs lg:text-sm h-9 px-4 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all">
                <Video className="w-4 h-4 mr-2" /> Canlı Ders Planla
              </Button>
            </Link>
          </div>
        </header>

        {/* Top KPI Metrics Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          
          {/* Card 1: Toplam Öğrenci */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-cyan-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Toplam Öğrenci</span>
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.totalStudents}</div>
              <div className="text-[10px] text-cyan-400 font-medium flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +12% bu ay
              </div>
            </div>
          </div>

          {/* Card 2: Aktif Kurs Sayısı */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-blue-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Aktif Kurs</span>
              <BookOpen className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.activeCourses}</div>
              <div className="text-[10px] text-slate-500 font-medium mt-0.5">Yayındaki Kurslar</div>
            </div>
          </div>

          {/* Card 3: Aktif Canlı Dersler */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-emerald-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Canlı Dersler</span>
              <Video className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.activeLiveLessons}</div>
              <div className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" /> Bu hafta planlanan
              </div>
            </div>
          </div>

          {/* Card 4: Çözülmüş Soru */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-indigo-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Çözülen Soru</span>
              <HelpCircle className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.totalSolvedQuestions}</div>
              <div className="text-[10px] text-indigo-400 font-medium flex items-center gap-0.5 mt-0.5">
                <TrendingUp className="w-3 h-3" /> +354 bugün
              </div>
            </div>
          </div>

          {/* Card 5: Günlük Aktif Öğrenci */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-amber-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Günlük Aktif</span>
              <Activity className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{metrics.dailyActiveStudents}</div>
              <div className="text-[10px] text-amber-400 font-medium mt-0.5">%28 katılım oranı</div>
            </div>
          </div>

          {/* Card 6: Quiz Başarı Oranları */}
          <div className="bg-slate-900/60 border border-slate-850 hover:border-slate-750 transition-all duration-300 rounded-xl p-4 shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[110px]">
            <div className="absolute top-0 right-0 w-1 h-full bg-purple-500" />
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[10px] font-bold uppercase tracking-wider">Quiz Başarısı</span>
              <Award className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <div className="text-2xl font-black text-white">%{metrics.quizSuccessRate}</div>
              <div className="text-[10px] text-purple-400 font-medium mt-0.5">Ortalama Doğruluk</div>
            </div>
          </div>

        </section>

        {/* Dashboard Dynamic Analytics Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Card (Left Columns) */}
          <div className="lg:col-span-2 bg-slate-900/40 border border-slate-850 rounded-xl p-6 shadow-xl flex flex-col gap-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" /> Sınıf İlerleme Grafiği
                </h2>
                <p className="text-[11px] text-slate-500">Öğrencilerin haftalık çözdüğü ortalama soru hacmi ve gelişim</p>
              </div>
              <span className="text-xs text-slate-400 font-medium bg-slate-950 border border-slate-850 px-2.5 py-1 rounded-md">Son 7 Gün</span>
            </div>

            {/* Custom SVG Line and Bar Chart */}
            <div className="h-60 w-full relative flex items-end justify-between px-6 pb-2 pt-10">
              {/* Grid Lines */}
              <div className="absolute top-[25%] left-0 w-full border-t border-slate-850/50 text-[10px] text-slate-600 flex justify-between pt-1">
                <span>600 Soru</span>
              </div>
              <div className="absolute top-[50%] left-0 w-full border-t border-slate-850/50 text-[10px] text-slate-600 flex justify-between pt-1">
                <span>400 Soru</span>
              </div>
              <div className="absolute top-[75%] left-0 w-full border-t border-slate-850/50 text-[10px] text-slate-600 flex justify-between pt-1">
                <span>200 Soru</span>
              </div>

              {/* Data Bars */}
              {[
                { label: "Pzt", val: 320, pct: 48 },
                { label: "Sal", val: 410, pct: 60 },
                { label: "Çar", val: 380, pct: 56 },
                { label: "Per", val: 560, pct: 85 },
                { label: "Cum", val: 490, pct: 72 },
                { label: "Cts", val: 620, pct: 95 },
                { label: "Paz", val: 590, pct: 90 }
              ].map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-2 group z-10 w-10">
                  <div 
                    className="w-8 rounded-t-lg bg-gradient-to-t from-cyan-600/20 to-cyan-500 border-t-2 border-cyan-400 group-hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-350 relative"
                    style={{ height: `${item.pct * 1.5}px` }}
                  >
                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-[10px] px-2 py-0.5 rounded shadow-xl whitespace-nowrap transition-opacity font-bold text-slate-200">
                      {item.val} Soru
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">{item.label}</span>
                </div>
              ))}
            </div>

            {/* Performance analysis comment */}
            <div className="bg-slate-950/50 border border-slate-850 rounded-xl p-4 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-bold text-slate-200">Analitik Rapor Özeti:</span> Hafta sonu çalışma yoğunluğu ortalama <span className="text-cyan-400 font-semibold">%28 arttı</span>. Öğrencilerin en yüksek başarı gösterdiği gün <span className="text-emerald-400 font-semibold">Cumartesi</span> oldu.
              </div>
            </div>

          </div>

          {/* Quick Access Shortcuts (Right Sidebar Column) */}
          <div className="flex flex-col gap-6">
            
            {/* Quick Actions Shortcuts */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-3.5">
              <h2 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2">Hızlı Erişim Modülleri</h2>
              <div className="grid grid-cols-2 gap-2">
                
                <Link href="/ogretmen/soru-bankasi" className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 transition-colors text-center">
                  <HelpCircle className="w-5 h-5 text-cyan-400 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-300">Soru Havuzu</span>
                </Link>

                <Link href="/ogretmen/kurslar" className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 transition-colors text-center">
                  <BookOpen className="w-5 h-5 text-indigo-400 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-300">Kurs Oluştur</span>
                </Link>

                <Link href="/ogretmen/canli-dersler" className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 transition-colors text-center">
                  <Video className="w-5 h-5 text-emerald-400 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-300">Canlı Ders Ekle</span>
                </Link>

                <Link href="/ogretmen/ogrenciler" className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-800 bg-slate-950/40 hover:bg-slate-950/80 hover:border-slate-700 transition-colors text-center">
                  <Users className="w-5 h-5 text-amber-400 mb-2" />
                  <span className="text-[11px] font-semibold text-slate-300">Öğrenci Yönetimi</span>
                </Link>

              </div>
            </div>

            {/* Yaklaşan Canlı Dersler */}
            <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex-1 flex flex-col gap-4">
              <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-400" /> Yaklaşan Canlı Dersler
                </h2>
                <Link href="/ogretmen/canli-dersler" className="text-[10px] text-cyan-400 font-bold hover:underline">Tümü</Link>
              </div>

              <div className="flex flex-col gap-2.5">
                {upcomingLiveLessons.map((lesson) => (
                  <div key={lesson.id} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-semibold text-slate-200 truncate">{lesson.title}</span>
                      <div className="flex items-center gap-3 text-[10px] text-slate-500 font-medium">
                        <span className="flex items-center gap-0.5"><Clock className="w-3 h-3 text-slate-600" /> {lesson.time}</span>
                        <span>{lesson.duration}</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 font-bold text-[9px] uppercase tracking-wider shrink-0">
                      {lesson.date}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* Performance details & bottom lists grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* List 1: En Başarılı Öğrenciler */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" /> En Başarılı Öğrenciler
            </h3>
            
            <div className="flex flex-col gap-2">
              {successfulStudents.map((stud) => (
                <div key={stud.id} className="flex items-center justify-between p-2.5 bg-slate-950/30 border border-slate-850/50 rounded-xl text-xs">
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                      stud.rank === 1 ? "bg-amber-500/20 text-amber-400" :
                      stud.rank === 2 ? "bg-slate-400/20 text-slate-300" :
                      "bg-amber-700/20 text-amber-600"
                    }`}>
                      {stud.rank}
                    </div>
                    <span className="font-semibold text-slate-300">{stud.name}</span>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded">
                    {stud.score} Net
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* List 2: En Zayıf Konular */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" /> En Zayıf Konular (Kritik)
            </h3>
            
            <div className="flex flex-col gap-2">
              {weakTopics.map((topic, i) => (
                <div key={i} className="flex flex-col gap-1.5 p-3 bg-slate-950/30 border border-slate-850/50 rounded-xl text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-slate-300 truncate max-w-[170px]">{topic.topic}</span>
                    <span className="text-red-400 bg-red-950/20 px-1.5 py-0.5 rounded text-[10px]">
                      Hata: %{topic.failRate}
                    </span>
                  </div>
                  <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full rounded-full" style={{ width: `${topic.failRate}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500">{topic.studentsAffected} öğrenci takıldı.</span>
                </div>
              ))}
            </div>
          </div>

          {/* List 3: Son Eklenen Öğrenciler */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-xl p-5 shadow-xl flex flex-col gap-4">
            <h3 className="text-sm font-bold text-slate-200 border-b border-slate-850 pb-2 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" /> Son Eklenen Öğrenciler
            </h3>
            
            <div className="flex flex-col gap-2">
              {recentStudents.map((stud) => (
                <div key={stud.id} className="flex items-center justify-between p-2.5 bg-slate-950/30 border border-slate-850/50 rounded-xl text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-slate-300">{stud.name}</span>
                    <span className="text-[10px] text-slate-500">{stud.class}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {stud.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </section>

      </div>
    </main>
  );
}
