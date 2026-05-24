"use client";

import { useState } from "react";
import { TopHeader } from "@/components/layout/TopHeader";
import { 
  FileText, 
  Download, 
  Sparkles, 
  FileSpreadsheet, 
  Users, 
  Coins, 
  Trophy, 
  ChevronRight, 
  Loader2, 
  CheckCircle,
  Calendar
} from "lucide-react";

interface ReportType {
  id: string;
  title: string;
  description: string;
  category: "student" | "teacher" | "revenue" | "academic";
  lastGenerated: string;
  fileSize: string;
}

export default function RaporlarPage() {
  const [reports, setReports] = useState<ReportType[]>([
    { id: "rep-1", title: "Öğrenci Gelişim ve Aktivite Karnesi", description: "Öğrencilerin günlük çalışma süreleri, çözdükleri soru sayıları ve başarı trendleri.", category: "student", lastGenerated: "Bugün, 11:30", fileSize: "4.2 MB" },
    { id: "rep-2", title: "Eğitmen Performans ve Değerlendirme Çizelgesi", description: "Öğretmenlerin puanları, açtıkları canlı ders sayıları ve izlenme oranları.", category: "teacher", lastGenerated: "Dün, 18:00", fileSize: "1.8 MB" },
    { id: "rep-3", title: "Finansal Gelir ve Fatura İcmal Raporu", description: "Abonelik paketlerinin, iyzico ve havale ödemelerinin net muhasebe kırılımları.", category: "revenue", lastGenerated: "15 Mayıs 2026", fileSize: "5.1 MB" },
    { id: "rep-4", title: "Akademik Sınav ve TYT/AYT Başarı Dağılımı", description: "Kurum geneli TYT-AYT ortalamaları, zayıf konular ve soru bankası analiz verileri.", category: "academic", lastGenerated: "10 Mayıs 2026", fileSize: "3.5 MB" }
  ]);

  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [generationFormat, setGenerationFormat] = useState<"pdf" | "excel">("pdf");
  const [genStep, setGenStep] = useState("");

  const showToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleGenerateReport = (report: ReportType, format: "pdf" | "excel") => {
    setGeneratingId(report.id);
    setGenerationFormat(format);
    
    // Simulate compilation steps
    const steps = [
      "Büyük veri havuzu taranıyor...",
      "SaaS veritabanı sorguları çalıştırılıyor...",
      "Dosya formatı dönüştürülüyor...",
      "PDF grafik motoru optimize ediliyor...",
      "Derleme başarıyla tamamlandı!"
    ];

    let currentStep = 0;
    setGenStep(steps[currentStep]);

    const interval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setGenStep(steps[currentStep]);
      } else {
        clearInterval(interval);
        setGeneratingId(null);
        showToast(
          `"${report.title}" isimli rapor başarıyla ${format.toUpperCase()} formatında indirildi!`,
          "success"
        );
        
        // Update last generated time
        setReports(prev => prev.map(r => r.id === report.id ? { ...r, lastGenerated: "Şimdi", fileSize: format === "pdf" ? "2.9 MB" : "1.2 MB" } : r));
      }
    }, 900);
  };

  return (
    <main className="flex-1 flex flex-col h-full overflow-y-auto relative scroll-smooth bg-[#050505] text-white">
      <TopHeader role="admin" />

      {/* Glass Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`p-4 rounded-2xl border backdrop-blur-xl shadow-2xl flex items-center gap-3 max-w-md ${
            toast.type === "success" 
              ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-emerald-500/10" 
              : "bg-indigo-500/20 border-indigo-500/50 text-indigo-300 shadow-indigo-500/10"
          }`}>
            <Sparkles className="w-5 h-5 flex-shrink-0 text-emerald-400" />
            <div className="text-xs font-bold">{toast.message}</div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full p-4 md:p-8 flex flex-col gap-8 pb-32">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <FileText className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white uppercase tracking-wider">Rapor Dışa Aktarma</h1>
              <p className="text-slate-400 text-sm">Platform verilerinin filtreli PDF karneleri ve Excel tabloları halinde muhasebe/yönetim dışa aktarımı.</p>
            </div>
          </div>
        </div>

        {/* Dynamic Generating Loader Overlay */}
        {generatingId && (
          <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-6 flex flex-col items-center justify-center text-center py-12 animate-in fade-in duration-300">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
            <h4 className="text-lg font-black text-white uppercase tracking-widest mb-2">Rapor Dosyası Hazırlanıyor</h4>
            <p className="text-xs text-indigo-300 bg-indigo-550/10 px-4 py-1.5 rounded-full border border-indigo-500/25 mb-1 animate-pulse">
              {genStep}
            </p>
            <span className="text-[10px] text-slate-500 font-bold">Lütfen tarayıcınızı veya sekmeyi kapatmayınız.</span>
          </div>
        )}

        {/* Reports Hub Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reports.map((report) => (
            <div 
              key={report.id}
              className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl flex flex-col justify-between backdrop-blur-md hover:border-slate-800/80 transition-all duration-300 hover:shadow-2xl"
            >
              <div>
                {/* Header Icon Category */}
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-2xl border ${
                    report.category === "student" ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" :
                    report.category === "teacher" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" :
                    report.category === "revenue" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                    "bg-amber-500/10 border-amber-500/20 text-amber-400"
                  }`}>
                    {report.category === "student" && <Users className="w-6 h-6" />}
                    {report.category === "teacher" && <Users className="w-6 h-6" />}
                    {report.category === "revenue" && <Coins className="w-6 h-6" />}
                    {report.category === "academic" && <Trophy className="w-6 h-6" />}
                  </div>

                  <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                    Kategori: {report.category === "student" ? "Öğrenci" : report.category === "teacher" ? "Eğitmen" : report.category === "revenue" ? "Finans" : "Akademik"}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 leading-snug">{report.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-6">{report.description}</p>
              </div>

              {/* Action and generation data */}
              <div className="border-t border-white/5 pt-4 flex flex-col gap-4">
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                  <span>Son Güncelleme: <strong className="text-slate-350">{report.lastGenerated}</strong></span>
                  <span>Önceki Boyut: <strong className="text-slate-350">{report.fileSize}</strong></span>
                </div>

                <div className="flex gap-2">
                  <button 
                    disabled={generatingId !== null}
                    onClick={() => handleGenerateReport(report, "pdf")}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs border border-white/5 transition-all"
                  >
                    <Download className="w-4 h-4 text-emerald-400" /> PDF Rapor Al
                  </button>
                  
                  <button 
                    disabled={generatingId !== null}
                    onClick={() => handleGenerateReport(report, "excel")}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs border border-white/5 transition-all"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Excel Export
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Global Filter Parameters card */}
        <div className="bg-slate-900/30 border border-white/5 rounded-3xl p-6 backdrop-blur-sm mt-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" /> Özel Zaman Filtreleme & Toplu İndirme
          </h3>
          <p className="text-xs text-slate-400 mb-4">Yukarıdaki tüm raporları son 1 yıllık muhasebe dönemi veya özel bir tarih aralığı seçerek tek hamlede ZIP paketi olarak derleyebilirsiniz.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Başlangıç Tarihi</label>
              <input type="date" defaultValue="2026-01-01" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bitiş Tarihi</label>
              <input type="date" defaultValue="2026-05-31" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500" />
            </div>
            <div className="flex items-end">
              <button 
                onClick={() => showToast("Özel tarih filtreli ZIP raporu derleniyor...", "info")}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs border border-indigo-500 transition-all shadow-[0_0_15px_rgba(99,102,241,0.25)]"
              >
                Seçili Tarihleri Paketle (ZIP)
              </button>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}
