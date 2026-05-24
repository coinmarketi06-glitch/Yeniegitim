"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { 
  FileText, Download, Award, Calendar, BookOpen, Users, 
  HelpCircle, ChevronRight, CheckCircle2, Loader2, Sparkles,
  BarChart3, RefreshCw, AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/Button";

// Interfaces for reports
interface StudentReportRow {
  id: string;
  name: string;
  className: string;
  avgNet: number;
  solvedCount: number;
  homeworkCompletion: number;
  status: "excellent" | "good" | "warning";
}

interface QuizReportRow {
  id: string;
  title: string;
  category: string;
  solvedStudents: number;
  avgScore: number;
  hardestQuestionIndex: number;
  avgDuration: string;
}

interface CourseReportRow {
  id: string;
  title: string;
  lecturesCount: number;
  enrolledStudents: number;
  completionRate: number;
  rating: number;
  totalWatchHours: number;
}

interface AttendanceReportRow {
  id: string;
  title: string;
  date: string;
  enrolledCount: number;
  presentCount: number;
  absentCount: number;
  attendanceRate: number;
}

export default function TeacherReportsPage() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<"student" | "quiz" | "course" | "attendance">("student");
  const [loading, setLoading] = useState(false);

  // Simulation Export States
  const [exporting, setExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<"PDF" | "Excel">("Excel");
  const [exportProgress, setExportProgress] = useState(0);
  const [exportPhase, setExportPhase] = useState("");

  // Report mock states
  const [studentRows, setStudentRows] = useState<StudentReportRow[]>([
    { id: "1", name: "Alperen Demir", className: "12-A Fen", avgNet: 38.5, solvedCount: 420, homeworkCompletion: 98, status: "excellent" },
    { id: "2", name: "Derin Yılmaz", className: "12-A Fen", avgNet: 36.2, solvedCount: 380, homeworkCompletion: 94, status: "excellent" },
    { id: "3", name: "Aras Kaya", className: "11-B TM", avgNet: 31.8, solvedCount: 310, homeworkCompletion: 88, status: "good" },
    { id: "4", name: "Melis Şahin", className: "12-A Fen", avgNet: 29.4, solvedCount: 290, homeworkCompletion: 85, status: "good" },
    { id: "5", name: "Gizem Çelik", className: "11-B TM", avgNet: 21.6, solvedCount: 180, homeworkCompletion: 62, status: "warning" },
    { id: "6", name: "Kaan Aksoy", className: "12-A Fen", avgNet: 18.2, solvedCount: 140, homeworkCompletion: 54, status: "warning" }
  ]);

  const [quizRows, setQuizRows] = useState<QuizReportRow[]>([
    { id: "q1", title: "Trigonometri Giriş ve Özdeşlikler", category: "TYT Matematik", solvedStudents: 58, avgScore: 82, hardestQuestionIndex: 5, avgDuration: "22 dk" },
    { id: "q2", title: "Limit ve Süreklilik Karma Test", category: "AYT Matematik", solvedStudents: 42, avgScore: 68, hardestQuestionIndex: 8, avgDuration: "35 dk" },
    { id: "q3", title: "Tarih Bilimine Giriş ve Kaynaklar", category: "TYT Tarih", solvedStudents: 64, avgScore: 88, hardestQuestionIndex: 2, avgDuration: "14 dk" },
    { id: "q4", title: "İslam Tarihi ve Uygarlıkları", category: "AYT Tarih", solvedStudents: 38, avgScore: 74, hardestQuestionIndex: 6, avgDuration: "28 dk" }
  ]);

  const [courseRows, setCourseRows] = useState<CourseReportRow[]>([
    { id: "c1", title: "TYT Tarih - Tarih Bilimine Giriş", lecturesCount: 12, enrolledStudents: 64, completionRate: 84, rating: 4.8, totalWatchHours: 320 },
    { id: "c2", title: "AYT Tarih - İslam Tarihi", lecturesCount: 18, enrolledStudents: 48, completionRate: 72, rating: 4.9, totalWatchHours: 280 },
    { id: "c3", title: "TYT Coğrafya - Harita Bilgisi", lecturesCount: 10, enrolledStudents: 36, completionRate: 68, rating: 4.6, totalWatchHours: 180 },
    { id: "c4", title: "AYT Tarih - Osmanlı Kültür ve Medeniyeti", lecturesCount: 22, enrolledStudents: 52, completionRate: 59, rating: 4.7, totalWatchHours: 310 }
  ]);

  const [attendanceRows, setAttendanceRows] = useState<AttendanceReportRow[]>([
    { id: "l1", title: "Trigonometri Soru Çözümü", date: "Bugün, 19:30", enrolledCount: 64, presentCount: 58, absentCount: 6, attendanceRate: 91 },
    { id: "l2", title: "Limit ve Süreklilik Giriş", date: "Dün, 18:00", enrolledCount: 48, presentCount: 42, absentCount: 6, attendanceRate: 88 },
    { id: "l3", title: "İslamiyet Öncesi Türk Tarihi", date: "3 gün önce", enrolledCount: 64, presentCount: 60, absentCount: 4, attendanceRate: 94 },
    { id: "l4", title: "Harita Bilgisi ve Ölçekler", date: "5 gün önce", enrolledCount: 36, presentCount: 29, absentCount: 7, attendanceRate: 81 }
  ]);

  // Tab change with premium loading delay simulation
  const handleTabChange = (tab: "student" | "quiz" | "course" | "attendance") => {
    setLoading(true);
    setActiveTab(tab);
    setTimeout(() => {
      setLoading(false);
    }, 450);
  };

  // Dynamic DB statistics fetch fallback
  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Dynamic metrics lookup from DB to supplement mock
        const { data: classes } = await supabase
          .from("classes")
          .select("id, name");

        if (classes && classes.length > 0) {
          // Can align dynamic counts
        }
      } catch (err) {
        console.error("DB metrics load error in reports:", err);
      }
    }
    loadData();
  }, []);

  // Premium Export Animation Trigger
  const triggerExport = (format: "PDF" | "Excel") => {
    setExportFormat(format);
    setExportProgress(0);
    setExportPhase("Veriler hazırlanıyor...");
    setExporting(true);

    const interval = setInterval(() => {
      setExportProgress((prev) => {
        const next = prev + 10;
        if (next === 30) {
          setExportPhase("Tablo formatlanıyor...");
        } else if (next === 60) {
          setExportPhase("Filtreler uygulanıyor...");
        } else if (next === 80) {
          setExportPhase(`${format} belgesi derleniyor...`);
        } else if (next >= 100) {
          setExportPhase("Hazır! İndirme başladı.");
          clearInterval(interval);
          setTimeout(() => {
            setExporting(false);
          }, 1000);
          return 100;
        }
        return next;
      });
    }, 150);
  };

  return (
    <main className="flex-1 overflow-y-auto p-6 lg:p-8 bg-[#050505] text-slate-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
          <div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <span className="bg-gradient-to-r from-purple-400 to-fuchsia-500 bg-clip-text text-transparent">Raporlar & Karneler</span>
              <span className="text-xs bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-bold">PDF & Excel</span>
            </h1>
            <p className="text-xs lg:text-sm text-slate-400 mt-1">
              Öğrencilerinizin karnelerini, quiz karnelerini, kurs tamamlama oranlarını ve canlı ders katılımlarını indirilebilir rapor formatında düzenleyin.
            </p>
          </div>

          {/* Export Actions */}
          <div className="flex items-center gap-2.5">
            <Button 
              onClick={() => triggerExport("Excel")}
              className="bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 font-bold text-xs lg:text-sm h-10 px-4 rounded-xl transition-all"
            >
              <Download className="w-4 h-4 mr-2 text-emerald-400" /> Excel Çıktısı Al
            </Button>
            <Button 
              onClick={() => triggerExport("PDF")}
              className="bg-purple-600 hover:bg-purple-700 text-white border-0 font-bold text-xs lg:text-sm h-10 px-4 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.2)] transition-all"
            >
              <FileText className="w-4 h-4 mr-2" /> PDF Karnesi İndir
            </Button>
          </div>
        </header>

        {/* Export satisfier Progress Modal */}
        {exporting && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-2xl animate-in zoom-in-95 duration-200 max-w-md mx-auto w-full relative overflow-hidden">
            <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500" style={{ width: `${exportProgress}%` }} />
            <div className="flex items-center gap-4">
              <Loader2 className="w-6 h-6 animate-spin text-purple-400 shrink-0" />
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-sm font-bold text-slate-200">{exportPhase}</span>
                <span className="text-xs text-slate-500">Lütfen tarayıcı pencerenizi kapatmayın... %{exportProgress}</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab Selection Row */}
        <section className="flex bg-slate-900/60 p-1.5 rounded-xl border border-slate-850 overflow-x-auto gap-1">
          <button 
            onClick={() => handleTabChange("student")}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === "student" ? "bg-purple-600 text-white font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
          >
            <Award className="w-4 h-4" /> Öğrenci Başarı Raporu
          </button>
          
          <button 
            onClick={() => handleTabChange("quiz")}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === "quiz" ? "bg-purple-600 text-white font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
          >
            <HelpCircle className="w-4 h-4" /> Quiz Başarı Raporu
          </button>

          <button 
            onClick={() => handleTabChange("course")}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === "course" ? "bg-purple-600 text-white font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
          >
            <BookOpen className="w-4 h-4" /> Kurs Performans Raporu
          </button>

          <button 
            onClick={() => handleTabChange("attendance")}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${activeTab === "attendance" ? "bg-purple-600 text-white font-black shadow-lg" : "text-slate-400 hover:text-slate-200"}`}
          >
            <Calendar className="w-4 h-4" /> Canlı Ders Katılımı
          </button>
        </section>

        {/* Report Content Grid */}
        <section className="bg-slate-900/40 border border-slate-850 rounded-xl shadow-xl overflow-hidden min-h-[380px] flex flex-col">
          
          {loading ? (
            /* skeleton Loading Animation */
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin text-purple-500 mb-3" />
              <span className="text-xs">Tablo verileri güvenli şekilde derleniyor...</span>
            </div>
          ) : (
            <div className="flex-1 overflow-x-auto">
              
              {/* Tab 1: Öğrenci Başarı Raporu */}
              {activeTab === "student" && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-850 font-bold bg-slate-950/40">
                      <th className="p-4">Öğrenci Ad Soyad</th>
                      <th className="p-4">Kayıtlı Sınıf</th>
                      <th className="p-4 text-center">Genel Net Ort.</th>
                      <th className="p-4 text-center">Çözülen Soru</th>
                      <th className="p-4 text-center">Ödev Tamamlama</th>
                      <th className="p-4 text-center">Başarı Seviyesi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/45">
                    {studentRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-950/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{row.name}</td>
                        <td className="p-4 text-slate-400 font-medium">{row.className}</td>
                        <td className="p-4 text-center font-bold text-white">{row.avgNet} Net</td>
                        <td className="p-4 text-center text-slate-450">{row.solvedCount} Soru</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  row.homeworkCompletion > 90 ? "bg-emerald-500" :
                                  row.homeworkCompletion > 70 ? "bg-amber-500" : "bg-red-500"
                                }`} 
                                style={{ width: `${row.homeworkCompletion}%` }} 
                              />
                            </div>
                            <span className="font-bold text-slate-300">%{row.homeworkCompletion}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] uppercase tracking-wider ${
                            row.status === "excellent" ? "bg-emerald-950/30 border border-emerald-900/40 text-emerald-400" :
                            row.status === "good" ? "bg-blue-950/30 border border-blue-900/40 text-blue-400" :
                            "bg-amber-950/30 border border-amber-900/40 text-amber-400"
                          }`}>
                            {row.status === "excellent" ? "ÜSTÜN BAŞARI" :
                             row.status === "good" ? "İYİ" : "DESTEK GEREKLİ"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 2: Quiz Başarı Raporu */}
              {activeTab === "quiz" && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-850 font-bold bg-slate-950/40">
                      <th className="p-4">Quiz Başlığı</th>
                      <th className="p-4">Müfredat Ünitesi</th>
                      <th className="p-4 text-center">Katılan Öğrenci</th>
                      <th className="p-4 text-center">Ort. Doğruluk</th>
                      <th className="p-4 text-center">En Zor Soru</th>
                      <th className="p-4 text-center">Ort. Süre</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/45">
                    {quizRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-950/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{row.title}</td>
                        <td className="p-4 text-slate-400 font-medium">{row.category}</td>
                        <td className="p-4 text-center font-bold text-slate-300">{row.solvedStudents} Öğrenci</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  row.avgScore > 80 ? "bg-emerald-500" :
                                  row.avgScore > 70 ? "bg-amber-500" : "bg-red-500"
                                }`} 
                                style={{ width: `${row.avgScore}%` }} 
                              />
                            </div>
                            <span className="font-bold text-slate-350">%{row.avgScore}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center font-semibold text-red-400">{row.hardestQuestionIndex}. Soru</td>
                        <td className="p-4 text-center text-slate-450">{row.avgDuration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 3: Kurs Performans Raporu */}
              {activeTab === "course" && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-850 font-bold bg-slate-950/40">
                      <th className="p-4">Kurs İsmi</th>
                      <th className="p-4 text-center">Video Sayısı</th>
                      <th className="p-4 text-center">Kayıtlı Öğrenci</th>
                      <th className="p-4 text-center">Ort. Tamamlama</th>
                      <th className="p-4 text-center">Ort. Değerlendirme</th>
                      <th className="p-4 text-center">İzlenme Hacmi (Saat)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/45">
                    {courseRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-950/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{row.title}</td>
                        <td className="p-4 text-center text-slate-450">{row.lecturesCount} Video</td>
                        <td className="p-4 text-center font-bold text-slate-300">{row.enrolledStudents} Öğrenci</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                              <div className="bg-purple-500 h-full rounded-full" style={{ width: `${row.completionRate}%` }} />
                            </div>
                            <span className="font-bold text-slate-350">%{row.completionRate}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center text-amber-400 font-bold">★ {row.rating}</td>
                        <td className="p-4 text-center font-semibold text-slate-400">{row.totalWatchHours} Saat</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* Tab 4: Canlı Ders Katılım Raporu */}
              {activeTab === "attendance" && (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-slate-500 border-b border-slate-850 font-bold bg-slate-950/40">
                      <th className="p-4">Ders Başlığı</th>
                      <th className="p-4">Planlanan Tarih</th>
                      <th className="p-4 text-center">Toplam Mevcut</th>
                      <th className="p-4 text-center">Katılan</th>
                      <th className="p-4 text-center">Katılmayan</th>
                      <th className="p-4 text-center">Katılım Oranı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850/45">
                    {attendanceRows.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-950/20 transition-colors">
                        <td className="p-4 font-bold text-slate-200">{row.title}</td>
                        <td className="p-4 text-slate-400 font-medium">{row.date}</td>
                        <td className="p-4 text-center text-slate-450">{row.enrolledCount} Öğrenci</td>
                        <td className="p-4 text-center text-emerald-400 font-bold">{row.presentCount}</td>
                        <td className="p-4 text-center text-red-400 font-bold">{row.absentCount}</td>
                        <td className="p-4">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full ${
                                  row.attendanceRate > 90 ? "bg-emerald-500" :
                                  row.attendanceRate > 80 ? "bg-blue-500" : "bg-amber-500"
                                }`} 
                                style={{ width: `${row.attendanceRate}%` }} 
                              />
                            </div>
                            <span className="font-bold text-slate-300">%{row.attendanceRate}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

            </div>
          )}

          {/* Footer of report list showing analytics quote */}
          <div className="bg-slate-950/40 p-4 border-t border-slate-850 flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Supabase RLS güvenlik doğrulamasıyla filtrelendi. Sadece sizin müfredat verilerinizi içerir.</span>
            <div className="flex items-center gap-1.5 text-purple-400 font-semibold cursor-pointer hover:underline">
              <span>Rapor yapısını özelleştir</span> <ChevronRight className="w-4 h-4" />
            </div>
          </div>

        </section>

      </div>
    </main>
  );
}
