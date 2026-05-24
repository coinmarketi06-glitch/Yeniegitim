"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  BarChart3, 
  TrendingUp, 
  Flame, 
  Award, 
  AlertTriangle, 
  PlayCircle, 
  Users, 
  ArrowUpRight, 
  Filter,
  CheckCircle,
  HelpCircle,
  HelpCircleIcon
} from "lucide-react";

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");

  // Metrics Data Mock
  const dau = { count: "2,480", change: "+14.2%", positive: true };
  const retention = { rate: "78.4%", change: "+2.1%", positive: true };
  const conversion = { rate: "16.8%", change: "+4.5%", positive: true };

  const hardTopics = [
    { name: "Trigonometri (Yarım Açı)", course: "Matematik", successRate: 34, attempts: 2450 },
    { name: "Organik Kimya (Alkenler)", course: "Kimya", successRate: 41, attempts: 1890 },
    { name: "Elektriksel Alan ve Potansiyel", course: "Fizik", successRate: 44, attempts: 2100 },
    { name: "Cümle Öğeleri (Yapı Bilgisi)", course: "Türkçe", successRate: 52, attempts: 3200 },
    { name: "Mitoz & Mayoz Hücre Bölünmesi", course: "Biyoloji", successRate: 58, attempts: 1400 }
  ];

  const mostFailedQuestions = [
    { id: "Q-948", topic: "Matematik - Logaritma", difficulty: "Zor", errorRate: 72, correctOption: "C", timesSolved: 1240 },
    { id: "Q-852", topic: "Fizik - Kepler Yasaları", difficulty: "Zor", errorRate: 68, correctOption: "E", timesSolved: 980 },
    { id: "Q-741", topic: "Kimya - Entalpi Değişimi", difficulty: "Orta", errorRate: 61, correctOption: "A", timesSolved: 1650 }
  ];

  const successfulTeachers = [
    { name: "Dr. Selim Hakan", branch: "Matematik", score: 4.95, reviews: 240, activeHours: 120 },
    { name: "Fatma Betül", branch: "Fizik", score: 4.88, reviews: 185, activeHours: 95 },
    { name: "Melis Şen", branch: "Kimya", score: 4.82, reviews: 154, activeHours: 88 }
  ];

  const activeStudents = [
    { name: "Caner Yıldız", streak: 42, solved: 1850, xp: 9500, avatar: "CY" },
    { name: "Buse Demir", streak: 35, solved: 1420, xp: 7200, avatar: "BD" },
    { name: "Mert Karaca", streak: 28, solved: 1290, xp: 6800, avatar: "MK" }
  ];

  const topVideos = [
    { title: "Türev Sıfırdan Başlangıç Kampı", duration: "42:15", views: 4200, watchTime: "168,000 dk" },
    { title: "TYT Paragraf Çözüm Taktikleri", duration: "28:40", views: 3890, watchTime: "108,920 dk" },
    { title: "Newton Hareket Yasaları Pratik Soru Çözümü", duration: "35:10", views: 2900, watchTime: "95,700 dk" }
  ];

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <BarChart3 className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">İleri Düzey Analitik</h1>
              <p className="text-slate-400 text-sm">Platformun kullanım verileri, başarı oranları, zorlu konular ve öğretmen/öğrenci KPI'ları.</p>
            </div>
          </div>

          <div className="flex bg-slate-900 border border-white/5 rounded-xl p-1">
            <button 
              onClick={() => setTimeRange("7d")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeRange === "7d" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              7 Gün
            </button>
            <button 
              onClick={() => setTimeRange("30d")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeRange === "30d" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              30 Gün
            </button>
            <button 
              onClick={() => setTimeRange("90d")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                timeRange === "90d" ? "bg-indigo-600 text-white shadow-md" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              90 Gün
            </button>
          </div>
        </div>

        {/* Global Core Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-900/40 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
              <Users className="w-24 h-24 text-indigo-500" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Günlük Aktif Kullanıcı (DAU)</h3>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-black text-white">{dau.count}</span>
              <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> {dau.change}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-semibold mt-2.5">Haftalık ortalama 2.2K aktif üye.</div>
          </div>

          <div className="bg-slate-900/40 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-24 h-24 text-emerald-500" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Kullanıcı Retention Oranı</h3>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-black text-white">{retention.rate}</span>
              <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> {retention.change}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-semibold mt-2.5">Öğrencilerin haftalık geri gelme frekansı yüksek.</div>
          </div>

          <div className="bg-slate-900/40 border border-white/5 p-6 rounded-3xl relative overflow-hidden group backdrop-blur-sm">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
              <Award className="w-24 h-24 text-amber-500" />
            </div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Premium Dönüşüm (Conversion)</h3>
            <div className="flex items-end gap-3">
              <span className="text-4xl font-black text-white">{conversion.rate}</span>
              <span className="flex items-center text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" /> {conversion.change}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-semibold mt-2.5">Kaydolan ücretsiz velilerin premium satın alma yüzdesi.</div>
          </div>
        </div>

        {/* Visual Charts Row (SVG) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* User Retention Trend */}
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-bold text-white uppercase tracking-wider">Haftalık Retention Trendi</h3>
              <span className="text-xs text-slate-500">Nisan - Mayıs 2026</span>
            </div>
            
            <div className="w-full h-64 relative flex items-end">
              <svg className="w-full h-full" viewBox="0 0 500 200">
                <defs>
                  <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="90" x2="500" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                <line x1="0" y1="140" x2="500" y2="140" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />

                {/* Path Area */}
                <path 
                  d="M 10 180 Q 80 120 150 90 T 300 80 T 450 45 L 450 200 L 10 200 Z" 
                  fill="url(#chart-grad)"
                />
                
                {/* Chart Line */}
                <path 
                  d="M 10 180 Q 80 120 150 90 T 300 80 T 450 45" 
                  fill="none" 
                  stroke="#6366f1" 
                  strokeWidth="3.5" 
                  className="animate-dash" 
                />

                {/* Circles for values */}
                <circle cx="10" cy="180" r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2" />
                <circle cx="110" cy="115" r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2" />
                <circle cx="210" cy="85" r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2" />
                <circle cx="310" cy="78" r="4.5" fill="#fff" stroke="#6366f1" strokeWidth="2" />
                <circle cx="450" cy="45" r="5" fill="#22c55e" stroke="#fff" strokeWidth="2" />
              </svg>
              
              <div className="absolute left-0 bottom-0 right-0 flex justify-between text-[10px] text-slate-500 font-bold px-2 mt-4">
                <span>1. Hafta</span>
                <span>2. Hafta</span>
                <span>3. Hafta</span>
                <span>4. Hafta</span>
                <span>Son Durum (%78.4)</span>
              </div>
            </div>
          </div>

          {/* Conversion Funnel */}
          <div className="bg-slate-900/50 border border-white/5 rounded-3xl p-6 backdrop-blur-md flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider mb-6">SaaS Dönüşüm Hunisi (Funnel)</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>1. Ziyaretçi & İnceleme</span>
                    <span>100K Kullanıcı (%100)</span>
                  </div>
                  <div className="w-full bg-slate-950 h-5.5 rounded-xl border border-white/5 overflow-hidden">
                    <div className="bg-indigo-500/25 h-full flex items-center pl-3 text-[10px] font-black text-indigo-300" style={{ width: "100%" }}>
                      ZIYARET
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>2. Ücretsiz Kayıt & Profil Oluşturma</span>
                    <span>42K Kullanıcı (%42)</span>
                  </div>
                  <div className="w-full bg-slate-950 h-5.5 rounded-xl border border-white/5 overflow-hidden">
                    <div className="bg-purple-500/30 h-full flex items-center pl-3 text-[10px] font-black text-purple-300" style={{ width: "42%" }}>
                      KAYIT
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>3. Aktif Soru Bankası & Ders Kullanımı</span>
                    <span>18K Kullanıcı (%18)</span>
                  </div>
                  <div className="w-full bg-slate-950 h-5.5 rounded-xl border border-white/5 overflow-hidden">
                    <div className="bg-pink-500/35 h-full flex items-center pl-3 text-[10px] font-black text-pink-300" style={{ width: "18%" }}>
                      AKTIF ERISIM
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                    <span>4. Premium Abonelik Satın Alma</span>
                    <span>3K Satın Alım (%3.0 global / %16.8 kayıtlı)</span>
                  </div>
                  <div className="w-full bg-slate-950 h-5.5 rounded-xl border border-white/5 overflow-hidden">
                    <div className="bg-emerald-500/40 h-full flex items-center pl-3 text-[10px] font-black text-emerald-300" style={{ width: "10%" }}>
                      SATIN ALIM (PREMIUM)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tables & Ranking */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* En Zor Konular */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400" /> En Çok Zorlanılan Konular (Başarı &lt; %60)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-bold">
                    <th className="py-2.5">Konu Adı</th>
                    <th className="py-2.5">Branş</th>
                    <th className="py-2.5">Deneme Sayısı</th>
                    <th className="py-2.5 text-right">Başarı Oranı</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hardTopics.map((topic, i) => (
                    <tr key={i} className="hover:bg-slate-800/20">
                      <td className="py-3 font-bold text-white">{topic.name}</td>
                      <td className="py-3 text-slate-400">{topic.course}</td>
                      <td className="py-3 font-semibold text-slate-300">{topic.attempts} kez</td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded font-black ${
                          topic.successRate < 40 ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}>
                          %{topic.successRate}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* En Çok Yanlış Yapılan Sorular */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-indigo-400" /> En Çok Yanlış İşaretlenen Sorular
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-bold">
                    <th className="py-2.5">Soru ID</th>
                    <th className="py-2.5">Kategori / Konu</th>
                    <th className="py-2.5">Doğru Şık</th>
                    <th className="py-2.5 text-right">Hata Yüzdesi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {mostFailedQuestions.map((q, i) => (
                    <tr key={i} className="hover:bg-slate-800/20">
                      <td className="py-3 font-mono font-bold text-indigo-400">{q.id}</td>
                      <td className="py-3 text-white font-semibold">{q.topic}</td>
                      <td className="py-3"><span className="bg-slate-950 px-2 py-0.5 rounded text-white font-bold">{q.correctOption}</span></td>
                      <td className="py-3 text-right">
                        <span className="bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded font-black border border-rose-500/20">
                          %{q.errorRate} Hata
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Teachers & Students Leaders */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* En Başarılı Öğretmenler */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-400" /> En Başarılı Öğretmenler (Öğrenci Puanı)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-bold">
                    <th className="py-2.5">Eğitmen</th>
                    <th className="py-2.5">Branş</th>
                    <th className="py-2.5">Toplam Yorum</th>
                    <th className="py-2.5 text-right">Memnuniyet Skoru</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {successfulTeachers.map((t, i) => (
                    <tr key={i} className="hover:bg-slate-800/20">
                      <td className="py-3 font-bold text-white">{t.name}</td>
                      <td className="py-3 text-slate-400">{t.branch}</td>
                      <td className="py-3 text-slate-300 font-semibold">{t.reviews} Değerlendirme</td>
                      <td className="py-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black border border-emerald-500/20">
                          ★ {t.score}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* En Aktif Öğrenciler */}
          <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" /> En Aktif Öğrenciler (Haftalık XP/Streak)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 font-bold">
                    <th className="py-2.5">Öğrenci</th>
                    <th className="py-2.5">Çözülen Soru</th>
                    <th className="py-2.5">Aktif Gün Seri (Streak)</th>
                    <th className="py-2.5 text-right">Kazanılan Puan (XP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {activeStudents.map((s, i) => (
                    <tr key={i} className="hover:bg-slate-800/20">
                      <td className="py-3 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30 text-[10px] font-bold text-indigo-300">
                          {s.avatar}
                        </div>
                        <span className="font-bold text-white">{s.name}</span>
                      </td>
                      <td className="py-3 text-slate-300 font-semibold">{s.solved} soru</td>
                      <td className="py-3 text-amber-400 font-bold">🔥 {s.streak} Gün</td>
                      <td className="py-3 text-right font-black text-white">{s.xp} XP</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* En Çok İzlenen Ders Videoları */}
        <div className="bg-slate-900/40 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
          <h3 className="text-base font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-pink-400" /> En Çok İzlenen Ders Videoları
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 font-bold">
                  <th className="py-2.5">Video / Ders Başlığı</th>
                  <th className="py-2.5">Video Süresi</th>
                  <th className="py-2.5">Görüntülenme Sayısı</th>
                  <th className="py-2.5 text-right">Toplam İzlenme Süresi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {topVideos.map((v, i) => (
                  <tr key={i} className="hover:bg-slate-800/20">
                    <td className="py-3 flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-md bg-pink-500/10 flex items-center justify-center text-pink-400 border border-pink-500/20">
                        <PlayCircle className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-bold text-white">{v.title}</span>
                    </td>
                    <td className="py-3 text-slate-400 font-semibold">{v.duration}</td>
                    <td className="py-3 text-slate-300 font-bold">{v.views} kez izlendi</td>
                    <td className="py-3 text-right text-pink-400 font-black">{v.watchTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </main>
  );
}
